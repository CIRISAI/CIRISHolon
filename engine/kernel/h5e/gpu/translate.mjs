// SPEC_L2_AMEND1 section 2: the kernel on the GPU, by mechanical translation of the kernel's own operations.
// Reads kernel.wasm (printed flat by `wasm-tools print`), takes every function reachable from the L2 tier's roots, and
// writes CUDA device code in which every WebAssembly instruction is one C statement on a fresh temporary:
//   f64 add/sub/mul/div/sqrt  -> inline PTX add.rn.f64 / sub.rn.f64 / mul.rn.f64 / div.rn.f64 / sqrt.rn.f64
//   f64.nearest/floor/ceil     -> inline PTX cvt.rni / cvt.rmi / cvt.rpi .f64.f64
//   f64.abs/neg, reinterpret   -> bit operations (inline PTX mov.b64)
//   loads and stores           -> the instance's memory map (l2map below), traps -> the instance's error flag
// No CUDA math API function is named. Also writes the constants tables (c1_table_l2.wat's GL bits and the other L2_
// globals, 98_table4.wat's EXP4 bytes) as __constant__ arrays, copied by bits from the fragments.
// usage: node translate.mjs <kernel.wasm> <outdir> [--plant NAME]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [wasmPath, outDir] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });
const text = execFileSync('wasm-tools', ['print', wasmPath], { maxBuffer: 1 << 28 }).toString();
const lines = text.split('\n');

// ---- hex float -> 64-bit pattern (exact; the printer's form is [-]0x1.<hex>p<exp>, 0x0p+0, inf, nan)
function f64bits(s) {
  s = s.trim();
  let neg = false;
  if (s[0] === '-') { neg = true; s = s.slice(1); } else if (s[0] === '+') s = s.slice(1);
  let bits;
  if (s === 'inf') bits = 0x7ff0000000000000n;
  else if (s.startsWith('nan')) {
    const m = s.match(/^nan(?::0x([0-9a-f]+))?$/);
    bits = 0x7ff0000000000000n | (m && m[1] ? BigInt('0x' + m[1]) : 0x8000000000000n);
  } else {
    const m = s.match(/^0x([0-9a-f]*)(?:\.([0-9a-f]*))?p([+-]?\d+)$/i);
    if (!m) throw new Error('bad hex float ' + s);
    const ip = m[1] || '0', fp = (m[2] || '');
    let mant = BigInt('0x' + (ip + fp || '0'));
    let e = Number(m[3]) - 4 * fp.length;
    if (mant === 0n) bits = 0n;
    else {
      // normalise to 53 bits exactly (the printer never emits an inexact literal)
      let nb = mant.toString(2).length;
      let e2 = e + nb - 1; // value = 1.xxx * 2^e2
      if (e2 >= -1022) {
        const sh = nb - 53;
        let m53 = sh >= 0 ? mant >> BigInt(sh) : mant << BigInt(-sh);
        if (sh > 0 && (m53 << BigInt(sh)) !== mant) throw new Error('inexact ' + s);
        bits = (BigInt(e2 + 1023) << 52n) | (m53 & 0xfffffffffffffn);
      } else {
        // subnormal: value = mant * 2^e ; frac = value / 2^-1074
        const sh = e + 1074;
        let fr = sh >= 0 ? mant << BigInt(sh) : mant >> BigInt(-sh);
        if (sh < 0 && (fr << BigInt(-sh)) !== mant) throw new Error('inexact ' + s);
        bits = fr;
      }
    }
  }
  if (neg) bits |= 0x8000000000000000n;
  return bits;
}
const hex64 = (b) => '0x' + b.toString(16).padStart(16, '0') + 'ULL';

// ---- module structure
const types = []; // index -> {params, results}
const globals = {}; // name -> {type, mut, init (C literal)}
const funcs = {}; // name -> {params:[{name,type}], results:[types], locals:[{name,type}], body:[lines]}
const exportName = {}; // func index -> export name
const funcByIndex = {};
const parseTy = (s) => s.trim().split(/\s+/).filter(Boolean);
for (const line of lines) {
  let m;
  if ((m = line.match(/^  \(type \(;(\d+);\) \(func(.*)\)\)$/))) {
    const p = [...m[2].matchAll(/\(param ([^)]*)\)/g)].flatMap((x) => parseTy(x[1]));
    const r = [...m[2].matchAll(/\(result ([^)]*)\)/g)].flatMap((x) => parseTy(x[1]));
    types[Number(m[1])] = { params: p, results: r };
  } else if ((m = line.match(/^  \(global \$(\S+) \(;(\d+);\) (?:\(mut (i32|i64|f64|f32)\)|(i32|i64|f64|f32)) (\S+) ([^ ()]+)/))) {
    const [, name, , mt, it, op, val] = m; const mut = !!mt; const ty = mt || it;
    let init;
    if (op === 'f64.const') init = hex64(f64bits(val));
    else if (op === 'i32.const') init = String(Number(val) >>> 0) + 'u';
    else if (op === 'i64.const') init = hex64(BigInt.asUintN(64, BigInt(val)));
    else init = null;
    globals[name] = { ty, mut: !!mut, init, op };
  } else if ((m = line.match(/^  \(export "(\S+)" \(func (\d+)\)\)/))) {
    exportName[Number(m[2])] = m[1];
  }
}
{
  let cur = null;
  for (const line of lines) {
    let m;
    if ((m = line.match(/^  \(func (?:\$(\S+) )?\(;(\d+);\) \(type (\d+)\)(.*)$/))) {
      const idx = Number(m[2]);
      const name = m[1] || ('export_' + (exportName[idx] || ('f' + idx)));
      const rest = m[4];
      const params = [...rest.matchAll(/\(param \$(\S+) (\S+)\)/g)].map((x) => ({ name: x[1], type: x[2] }));
      const ty = types[Number(m[3])];
      if (params.length !== ty.params.length) throw new Error('unnamed params in ' + name);
      cur = { name, idx, params, results: ty.results, locals: [], body: [] };
      funcs[name] = cur; funcByIndex[idx] = cur;
      continue;
    }
    if (!cur) continue;
    if (line === '  )') { cur = null; continue; }
    const t = line.trim();
    if (t.startsWith('(local ')) {
      for (const x of t.matchAll(/\(local \$(\S+) (\S+)\)/g)) cur.locals.push({ name: x[1], type: x[2] });
      continue;
    }
    cur.body.push(t);
  }
}
for (const i in exportName) if (!funcByIndex[i]) throw new Error('export without func');

// ---- the roots: what the device calls
// HAND-5 electron fork (SPEC_HAND5_ELECTRON section 8): the point set's routines and this tier's two exports
const ROOTS = ['b2_consts', 'b2_dir', 'b2_fold', 'b2_gx', 'b2_gw', 'export_h5e_point', 'export_h5e_sigma', 'export_l2_vol_dir'];
const reach = []; const seen = new Set(); const st = [...ROOTS];
while (st.length) {
  const f = st.pop(); if (seen.has(f)) continue; seen.add(f);
  if (!funcs[f]) throw new Error('missing ' + f);
  reach.push(f);
  for (const l of funcs[f].body) { const m = l.match(/^call \$(\S+)/); if (m) st.push(m[1]); if (/^call \d/.test(l)) throw new Error('call by index'); }
}

// ---- C emission
const CT = { i32: 'uint32_t', i64: 'uint64_t', f64: 'double', f32: 'float' };
const cname = (f) => 'k_' + f.replace(/[^A-Za-z0-9_]/g, '_');
// --inline-max N: functions of at most N instructions are forceinline (L2DEV_I), the rest noinline (L2DEV); a choice of
// code placement only, no operation changes (L2G6 holds every build to the same bits)
const inlineMax = process.argv.includes('--inline-max') ? Number(process.argv[process.argv.indexOf('--inline-max') + 1]) : 0;
const qual = (f) => (f.body.length <= inlineMax ? 'L2DEV_I' : 'L2DEV');
const retStruct = (rs) => 'R_' + rs.join('_');
const structs = new Set();
function sig(f) {
  const ps = ['Ctx &c', ...f.params.map((p) => `${CT[p.type]} p_${p.name}`)].join(', ');
  let rt = 'void';
  if (f.results.length === 1) rt = CT[f.results[0]];
  else if (f.results.length > 1) { rt = retStruct(f.results); structs.add(f.results.join(',')); }
  return `${rt} ${cname(f.name)}(${ps})`;
}

function translate(f) {
  const out = [];
  const decl = new Map(); // var -> type
  let tn = 0;
  const tmp = (ty) => { const v = 't' + (tn++); decl.set(v, ty); return v; };
  const lty = {};
  for (const p of f.params) lty[p.name] = p.type;
  for (const l of f.locals) lty[l.name] = l.type;
  const L = (n) => 'v_' + n;
  // locals: zero at entry (WebAssembly), params copied into their variables
  const pre = [];
  for (const p of f.params) { decl.set(L(p.name), p.type); pre.push(`${L(p.name)} = p_${p.name};`); }
  for (const l of f.locals) { decl.set(L(l.name), l.type); pre.push(`${L(l.name)} = 0;`); }
  let stack = []; // {v, ty}
  const ctl = []; // {kind, name, label, results:[types], resVars:[v], height, elseSeen, num}
  let lab = 0;
  let dead = 0; // > 0: inside unreachable code, counting nested block depth opened while dead
  const push = (v, ty) => stack.push({ v, ty });
  const pop = () => { const x = stack.pop(); if (!x) throw new Error(`stack underflow in ${f.name}`); return x; };
  const emit = (s) => out.push('  '.repeat(ctl.length + 1) + s);
  const findLabel = (tok) => {
    if (/^\d+$/.test(tok)) return ctl[ctl.length - 1 - Number(tok)];
    const nm = tok.replace(/^\$/, '');
    for (let i = ctl.length - 1; i >= 0; i--) if (ctl[i].name === nm) return ctl[i];
    throw new Error('label ' + tok);
  };
  const branchTo = (c) => {
    // values for the target: a block/if takes its results; a loop takes none (no params here)
    if (c.kind === 'loop') return `goto ${c.label}_top;`;
    const n = c.results.length;
    const vals = stack.slice(stack.length - n);
    const as = vals.map((x, i) => `${c.resVars[i]} = ${x.v};`).join(' ');
    return `{ ${as} goto ${c.label}_end; }`;
  };
  const retStmt = () => {
    const n = f.results.length;
    const vals = stack.slice(stack.length - n).map((x) => x.v);
    if (n === 0) return 'return;';
    if (n === 1) return `return ${vals[0]};`;
    return `return ${retStruct(f.results)}{${vals.join(', ')}};`;
  };
  const blockType = (rest) => {
    const m = rest.match(/\(result ([^)]*)\)/);
    if (rest.match(/\(param/)) throw new Error('block params');
    if (rest.match(/\(type /)) throw new Error('block type index');
    return m ? parseTy(m[1]) : [];
  };
  const bin = (ty, expr) => { const b = pop(), a = pop(); const v = tmp(ty); emit(`${v} = ${expr(a.v, b.v)};`); push(v, ty); };
  const un = (ty, expr) => { const a = pop(); const v = tmp(ty); emit(`${v} = ${expr(a.v)};`); push(v, ty); };
  const memArg = (rest) => { const m = rest.match(/offset=(\d+)/); return m ? Number(m[1]) : 0; };

  for (const raw of f.body) {
    const ins = raw.replace(/\s*;;.*$/, '').replace(/\s*\(;[^;]*;\)/g, '').trim();
    if (!ins) continue;
    const [op, ...args] = ins.split(/\s+/);
    const rest = args.join(' ');
    if (dead) {
      if (op === 'block' || op === 'loop' || op === 'if') { dead++; continue; }
      if (op === 'end') { dead--; if (dead > 0) continue; }
      else if (op === 'else') { if (dead > 1) continue; dead = 0; }
      else continue;
      // fall through: this end/else closes the construct in which code became dead
    }
    switch (op) {
      case 'block': case 'loop': {
        const results = blockType(rest);
        const nm = (rest.match(/^\$(\S+)/) || [])[1] || null;
        const c = { kind: op, name: nm, label: `L${lab++}`, results, resVars: results.map((t) => tmp(t)), height: stack.length };
        if (op === 'loop') emit(`${c.label}_top: ;`);
        ctl.push(c);
        break;
      }
      case 'if': {
        const results = blockType(rest);
        const nm = (rest.match(/^\$(\S+)/) || [])[1] || null;
        const cond = pop();
        const c = { kind: 'if', name: nm, label: `L${lab++}`, results, resVars: results.map((t) => tmp(t)), height: stack.length };
        emit(`if (${cond.v}) {`);
        ctl.push(c);
        break;
      }
      case 'else': {
        const c = ctl[ctl.length - 1];
        if (c.kind !== 'if') throw new Error('else without if');
        if (!c.deadNow) {
          const vals = stack.slice(stack.length - c.results.length);
          vals.forEach((x, i) => emit(`${c.resVars[i]} = ${x.v};`));
        }
        stack.length = c.height;
        out.push('  '.repeat(ctl.length) + '} else {');
        c.elseSeen = true; c.deadNow = false;
        break;
      }
      case 'end': {
        const c = ctl.pop();
        if (!c) throw new Error('end without block in ' + f.name);
        if (!c.deadNow) {
          const vals = stack.slice(stack.length - c.results.length);
          vals.forEach((x, i) => out.push('  '.repeat(ctl.length + 2) + `${c.resVars[i]} = ${x.v};`));
        }
        stack.length = c.height;
        if (c.kind === 'if') out.push('  '.repeat(ctl.length + 1) + '}');
        out.push('  '.repeat(ctl.length + 1) + `${c.label}_end: ;`);
        c.resVars.forEach((v, i) => push(v, c.results[i]));
        break;
      }
      case 'br': { emit(branchTo(findLabel(args[0]))); dead = 1; markDead(); break; }
      case 'br_if': { const cnd = pop(); emit(`if (${cnd.v}) ${branchTo(findLabel(args[0]))}`); break; }
      case 'br_table': {
        const idx = pop();
        const targets = args.map(findLabel);
        const dflt = targets.pop();
        emit(`switch (${idx.v}) {`);
        targets.forEach((c, i) => emit(`  case ${i}u: ${branchTo(c)}`));
        emit(`  default: ${branchTo(dflt)}`);
        emit('}');
        dead = 1; markDead(); break;
      }
      case 'return': emit(retStmt()); dead = 1; markDead(); break;
      case 'unreachable': emit('l2_trap(c, 1);'); emit(retDefault()); dead = 1; markDead(); break;
      case 'drop': pop(); break;
      // HAND-5 electron fork: select (cond ? a : b), the value moved by bits whatever its type
      case 'select': { const c = pop(); const b = pop(); const a = pop(); const v = tmp(a.ty); emit(`${v} = ${c.v} ? ${a.v} : ${b.v};`); push(v, a.ty); break; }
      case 'local.get': { const n = args[0].slice(1); const v = tmp(lty[n]); emit(`${v} = ${L(n)};`); push(v, lty[n]); break; }
      case 'local.set': { const n = args[0].slice(1); const x = pop(); emit(`${L(n)} = ${x.v};`); break; }
      case 'local.tee': { const n = args[0].slice(1); const x = stack[stack.length - 1]; emit(`${L(n)} = ${x.v};`); break; }
      case 'global.get': {
        const g = globals[args[0].slice(1)];
        if (!g || g.mut || g.init === null) throw new Error('global ' + args[0]);
        const v = tmp(g.ty);
        if (g.ty === 'f64') emit(`${v} = l2_f64_of(${g.init});`); else emit(`${v} = ${g.init};`);
        push(v, g.ty); break;
      }
      case 'call': {
        const g = funcs[args[0].slice(1)];
        const as = g.params.map(() => pop()).reverse().map((x) => x.v);
        const call = `${cname(g.name)}(${['c', ...as].join(', ')})`;
        if (g.results.length === 0) emit(call + ';');
        else if (g.results.length === 1) { const v = tmp(g.results[0]); emit(`${v} = ${call};`); push(v, g.results[0]); }
        else {
          const s = tmp('S:' + retStruct(g.results));
          emit(`${s} = ${call};`);
          g.results.forEach((t, i) => { const v = tmp(t); emit(`${v} = ${s}.r${i};`); push(v, t); });
        }
        break;
      }
      case 'i32.const': { const v = tmp('i32'); emit(`${v} = ${(Number(args[0]) >>> 0)}u;`); push(v, 'i32'); break; }
      case 'i64.const': { const v = tmp('i64'); emit(`${v} = ${hex64(BigInt.asUintN(64, BigInt(args[0])))};`); push(v, 'i64'); break; }
      case 'f64.const': { const v = tmp('f64'); emit(`${v} = l2_f64_of(${hex64(f64bits(args[0]))});`); push(v, 'f64'); break; }
      // memory
      case 'f64.load': case 'i32.load': case 'i64.load': {
        const a = pop(); const ty = op.slice(0, 3); const v = tmp(ty);
        emit(`${v} = l2_ld_${ty}(c, (uint64_t)${a.v} + ${memArg(rest)}u);`); push(v, ty); break;
      }
      case 'f64.store': case 'i32.store': case 'i64.store': {
        const x = pop(), a = pop(); const ty = op.slice(0, 3);
        emit(`l2_st_${ty}(c, (uint64_t)${a.v} + ${memArg(rest)}u, ${x.v});`); break;
      }
      // f64 arithmetic: inline PTX, round to nearest even
      case 'f64.add': bin('f64', (a, b) => `l2_add(${a}, ${b})`); break;
      case 'f64.sub': bin('f64', (a, b) => `l2_sub(${a}, ${b})`); break;
      case 'f64.mul': bin('f64', (a, b) => `l2_mul(${a}, ${b})`); break;
      case 'f64.div': bin('f64', (a, b) => `l2_div(${a}, ${b})`); break;
      case 'f64.sqrt': un('f64', (a) => `l2_sqrt(${a})`); break;
      case 'f64.nearest': un('f64', (a) => `l2_rni(${a})`); break;
      case 'f64.floor': un('f64', (a) => `l2_rmi(${a})`); break;
      case 'f64.ceil': un('f64', (a) => `l2_rpi(${a})`); break;
      case 'f64.abs': un('f64', (a) => `l2_abs(${a})`); break;
      case 'f64.neg': un('f64', (a) => `l2_neg(${a})`); break;
      case 'f64.eq': bin('i32', (a, b) => `(uint32_t)(${a} == ${b})`); break;
      case 'f64.ne': bin('i32', (a, b) => `(uint32_t)(${a} != ${b})`); break;
      case 'f64.lt': bin('i32', (a, b) => `(uint32_t)(${a} < ${b})`); break;
      case 'f64.gt': bin('i32', (a, b) => `(uint32_t)(${a} > ${b})`); break;
      case 'f64.le': bin('i32', (a, b) => `(uint32_t)(${a} <= ${b})`); break;
      case 'f64.ge': bin('i32', (a, b) => `(uint32_t)(${a} >= ${b})`); break;
      case 'f64.convert_i32_s': un('f64', (a) => `l2_cvt_s32(${a})`); break;
      case 'f64.convert_i32_u': un('f64', (a) => `l2_cvt_u32(${a})`); break;
      case 'f64.reinterpret_i64': un('f64', (a) => `l2_f64_of(${a})`); break;
      case 'i64.reinterpret_f64': un('i64', (a) => `l2_bits_of(${a})`); break;
      case 'i64.trunc_f64_s': un('i64', (a) => `l2_trunc_s64(c, ${a})`); break;
      case 'i32.trunc_f64_s': un('i32', (a) => `l2_trunc_s32(c, ${a})`); break;
      // integers (two's complement, WebAssembly semantics)
      case 'i32.add': bin('i32', (a, b) => `(uint32_t)(${a} + ${b})`); break;
      case 'i32.sub': bin('i32', (a, b) => `(uint32_t)(${a} - ${b})`); break;
      case 'i32.mul': bin('i32', (a, b) => `(uint32_t)(${a} * ${b})`); break;
      case 'i32.and': bin('i32', (a, b) => `(${a} & ${b})`); break;
      case 'i32.or': bin('i32', (a, b) => `(${a} | ${b})`); break;
      case 'i32.xor': bin('i32', (a, b) => `(${a} ^ ${b})`); break;
      case 'i32.shl': bin('i32', (a, b) => `(uint32_t)(${a} << (${b} & 31u))`); break;
      case 'i32.shr_u': bin('i32', (a, b) => `(${a} >> (${b} & 31u))`); break;
      case 'i32.shr_s': bin('i32', (a, b) => `(uint32_t)((int32_t)${a} >> (${b} & 31u))`); break;
      case 'i32.div_u': bin('i32', (a, b) => `l2_divu(c, ${a}, ${b})`); break;
      case 'i32.rem_u': bin('i32', (a, b) => `l2_remu(c, ${a}, ${b})`); break;
      case 'i32.eqz': un('i32', (a) => `(uint32_t)(${a} == 0u)`); break;
      case 'i32.eq': bin('i32', (a, b) => `(uint32_t)(${a} == ${b})`); break;
      case 'i32.ne': bin('i32', (a, b) => `(uint32_t)(${a} != ${b})`); break;
      case 'i32.lt_s': bin('i32', (a, b) => `(uint32_t)((int32_t)${a} < (int32_t)${b})`); break;
      case 'i32.le_s': bin('i32', (a, b) => `(uint32_t)((int32_t)${a} <= (int32_t)${b})`); break;
      case 'i32.gt_s': bin('i32', (a, b) => `(uint32_t)((int32_t)${a} > (int32_t)${b})`); break;
      case 'i32.ge_s': bin('i32', (a, b) => `(uint32_t)((int32_t)${a} >= (int32_t)${b})`); break;
      case 'i32.lt_u': bin('i32', (a, b) => `(uint32_t)(${a} < ${b})`); break;
      case 'i32.le_u': bin('i32', (a, b) => `(uint32_t)(${a} <= ${b})`); break;
      case 'i32.gt_u': bin('i32', (a, b) => `(uint32_t)(${a} > ${b})`); break;
      case 'i32.ge_u': bin('i32', (a, b) => `(uint32_t)(${a} >= ${b})`); break;
      case 'i32.popcnt': throw new Error('popcnt not translated');
      case 'i32.wrap_i64': un('i32', (a) => `(uint32_t)${a}`); break;
      case 'i64.and': bin('i64', (a, b) => `(${a} & ${b})`); break;
      case 'i64.or': bin('i64', (a, b) => `(${a} | ${b})`); break;
      case 'i64.shr_u': bin('i64', (a, b) => `(${a} >> (${b} & 63ull))`); break;
      case 'i64.shl': bin('i64', (a, b) => `(${a} << (${b} & 63ull))`); break;
      case 'i64.eq': bin('i32', (a, b) => `(uint32_t)(${a} == ${b})`); break;
      case 'i64.ne': bin('i32', (a, b) => `(uint32_t)(${a} != ${b})`); break;
      case 'i64.extend_i32_u': un('i64', (a) => `(uint64_t)${a}`); break;
      case 'i64.extend_i32_s': un('i64', (a) => `(uint64_t)(int64_t)(int32_t)${a}`); break;
      default: throw new Error(`untranslated instruction '${op}' in ${f.name}`);
    }
  }
  if (ctl.length) throw new Error('unclosed blocks in ' + f.name);
  if (!dead) emit(retStmt());

  function markDead() { const c = ctl[ctl.length - 1]; if (c) c.deadNow = true; }
  function retDefault() {
    if (f.results.length === 0) return 'return;';
    if (f.results.length === 1) return 'return 0;';
    return `return ${retStruct(f.results)}{${f.results.map(() => '0').join(', ')}};`;
  }
  // a construct whose end is reached only by branches: after its end the code is live again (handled by 'end'),
  // and its deadNow flag stops the fall-through assignment
  const decls = [...decl.entries()].map(([v, t]) => t.startsWith('S:') ? `${t.slice(2)} ${v};` : `${CT[t]} ${v};`);
  return [`${qual(f)} ${sig(f)} {`, '  ' + decls.join(' '), ...pre.map((s) => '  ' + s), ...out, '}'].join('\n');
}

// the dead-code flag on control frames: when a br/return makes the rest of a frame dead, its 'end'/'else' must not
// read the (polymorphic) stack. markDead sets it; 'else' clears it for the else arm.

const plantArg = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : null;
let bodies = reach.map((n) => translate(funcs[n]));
if (plantArg === 'GP7') {
  // PLANT GP7: one instance (the one the glue marks) gives l1_sincos an argument with |x| >= 64
  bodies = bodies.map((b) => /^L2DEV(_I)? R_f64_f64 k_l1_sincos\(/.test(b) ? b.replace('  v_x = p_x;', '  v_x = p_x;\n#ifdef PLANT_GP7\n  if (c.gp7) v_x = l2_f64_of(0x4059000000000000ULL);\n#endif') : b);
}
if (plantArg === 'GP1' && false) {
  // PLANT GP1: one l1_sincos call site ($b2_step's) replaced by CUDA's sincos
  bodies = bodies.map((b) => /^L2DEV(_I)? void k_b2_step\(/.test(b) ? b.replace(/k_l1_sincos\(c, /, 'gp1_sincos(c, ') : b);
  bodies.unshift('L2DEV R_f64_f64 gp1_sincos(Ctx &c, double x) { double s, co; sincos(x, &s, &co); return R_f64_f64{s, co}; }');
}
const protos = reach.map((n) => `${qual(funcs[n])} ${sig(funcs[n])};`);
const structDefs = [...structs].map((s) => {
  const ts = s.split(',');
  return `struct ${retStruct(ts)} { ${ts.map((t, i) => `${CT[t]} r${i};`).join(' ')} };`;
});

// ---- constants tables, by bits, from the fragments
// the constants tables come from the kernel's own fragments (a planted kernel.wasm copy carries the same tables)
const srcDir = join(here, '..', '..', 'src');
const h5eDir = join(here, '..');
function watGlobals(file) {
  const t = readFileSync(file, 'utf8');
  return [...t.matchAll(/\(global \$(L2_\S+) f64 \(f64\.const (\S+)\)\)/g)].map((m) => ({ name: m[1], bits: f64bits(m[2]) }));
}
function watData(file) {
  const t = readFileSync(file, 'utf8');
  return [...t.matchAll(/\(data \(i32\.const (0x[0-9A-Fa-f]+|\d+)\) "((?:[^"\\]|\\.)*)"\)/g)].map((m) => {
    const bytes = []; const s = m[2];
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '\\') { bytes.push(parseInt(s.slice(i + 1, i + 3), 16)); i += 2; } else bytes.push(s.charCodeAt(i));
    }
    return { addr: Number(m[1]), bytes };
  });
}
const l2g = watGlobals(join(h5eDir, 'c1_table_l2.wat'));
const d4 = watData(join(srcDir, '98_table4.wat'));
const EXP4 = d4.find((d) => d.addr === 0x1E34000);
if (!EXP4) throw new Error('EXP4 segment');
const plant = process.argv.includes('--plant') ? process.argv[process.argv.indexOf('--plant') + 1] : null;
// GL table image, as $b2_glfill writes it from $S_C + 0x200: n = 4, 5, 6, 8 at words 0, 16, 32, 48 (8 nodes, 8 weights);
// SPEC_L2_AMEND3: n = 10, 12, 16 at words 64, 96, 128 (16 nodes, 16 weights)
const GLW = 160;
const gl = new Array(GLW).fill(0n);
for (const g of l2g) {
  const m = g.name.match(/^L2_G([XW])(\d+)_(\d+)$/);
  if (!m) continue;
  const n = Number(m[2]);
  const base = { 4: 0, 5: 16, 6: 32, 8: 48, 10: 64, 12: 96, 16: 128 }[n];
  gl[base + (m[1] === 'W' ? (n > 8 ? 16 : 8) : 0) + Number(m[3])] = g.bits;
}
if (plant === 'GP5') {
  // one constant of the GL table retyped from its decimal with the last digit dropped
  const b = gl[16 + 1]; const buf = Buffer.alloc(8); buf.writeBigUInt64LE(b); const x = buf.readDoubleLE(0);
  const s = String(x); const y = Number(s.slice(0, -1)); buf.writeDoubleLE(y); gl[16 + 1] = buf.readBigUInt64LE();
}
const exp4w = [];
for (let i = 0; i + 8 <= EXP4.bytes.length; i += 8) exp4w.push(Buffer.from(EXP4.bytes.slice(i, i + 8)).readBigUInt64LE());

const hdr = `// GENERATED by engine/kernel/gpu/translate.mjs from ${wasmPath.split('/').pop()} -- do not edit.
// ${reach.length} functions reachable from the L2 roots; every f64 operation is the kernel's own, in its order.
#pragma once
${structDefs.join('\n')}
// the kernel's immutable f64 globals by bits, for the native layout (gpu/native.cuh), which forms them by l2_f64_of
${Object.entries(globals).filter(([, g]) => g.ty === 'f64' && !g.mut && g.init).map(([n, g]) => `#define L2G_${n.replace(/[^A-Za-z0-9_]/g, '_')} ${g.init}`).join('\n')}
`;
writeFileSync(join(outDir, 'l2dev.cuh'), [hdr, ...protos, '', ...bodies, ''].join('\n'));
writeFileSync(join(outDir, 'l2const.cuh'), `// GENERATED by engine/kernel/gpu/translate.mjs, by bits from src/c1_table_l2.wat and src/98_table4.wat${plant ? ' (PLANT ' + plant + ')' : ''}
#pragma once
#define L2_GL_WORDS ${GLW}
__constant__ uint64_t L2_GL[${GLW}] = {
${gl.map((b) => '  ' + hex64(b)).join(',\n')}
};
#define L2_EXP4_WORDS ${exp4w.length}
__constant__ uint64_t L2_EXP4[${exp4w.length}] = {
${exp4w.map((b) => '  ' + hex64(b)).join(',\n')}
};
`);
console.log(`translated ${reach.length} functions: ${reach.join(' ')}`);
