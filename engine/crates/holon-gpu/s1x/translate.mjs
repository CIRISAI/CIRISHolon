// SPEC_S1X section 5: the kernel's leaf functions translated to device C, instruction for instruction.
//
// Input: a built kernel (`.wasm`), printed flat by `wasm-tools print` (the fragments' text, as the parser holds it).
// Output: one CUDA header of `__device__` functions, one per reachable function, in which every WebAssembly
// instruction is one C statement on a fresh temporary, by section 5's table and nothing else:
//   f64 add/sub/mul/div       -> + - * / on double, one statement each
//   f64 sqrt/abs/neg          -> sqrt, fabs, unary minus
//   f64.nearest               -> rint (never round)   [plant XP26 emits round]
//   f64 floor/ceil/trunc      -> floor, ceil, trunc
//   f64 comparisons           -> the C comparisons (ne true on NaN)
//   select, if/block/loop/br/br_if/br_table/return -> both operands evaluated then a ternary; jumps (goto)
//   f64.const / global.get    -> a hexadecimal float literal of the same bits
//   reinterpret               -> a bit copy
//   integer ops               -> on unsigned types; shr_s on signed types
//   truncations               -> casts, guarded: out of range or NaN sets the thread's flag and returns
//   multi-value results       -> out-parameters
//   unreachable               -> sets the thread's flag and returns
// Anything else (any load, any store, a mutable global, call_indirect, memory.*, f64.min/max, copysign, ...) is refused:
// the translator stops with an error naming the instruction.
//
// SPEC_S1X amendment 2 (lane R), with --slot: the row added to section 5's table, and section 5's read-only table row.
//   a load or store at $SLOT + e (any address not taken from a named table) -> slot[e / 8] (or / 4) on the thread's own slot
//     pointer sl (a hidden parameter after fl, passed down every call); $SLOT is HEADR (0x1FC0000) in the kernel's addresses, so
//     e = addr + offset - HEADR in uint32 arithmetic. Guarded: e outside [0, SLOT_BYTES) or misaligned sets the flag and returns.
//     Forms: f64.load, f64.store, i32.load, i32.store; any other load or store is refused.
//   a load whose address is a named read-only table's global plus the leaf's own integer arithmetic (EXP4) -> an index into a
//     __device__ const array of that table's bytes, read from the built kernel's memory; guarded likewise. A store there is refused.
//   i32/i64 rem and div -> on the C types, a zero divisor (and div_s's overflow) sets the flag and returns, as WebAssembly traps;
//     rem_s by -1 is 0, as WebAssembly defines it.
//   Without --slot the output is byte for byte what it was (lane M's leaves).
// SPEC_S1X amendment 7 (lanes C and D): two arguments to the slot row, --slot-base (default 0x1FC0000, lane R's HEADR) and
//   --slot-bytes (default 0x110000); a load or store between them goes to the thread's own slot, under amendment 2's guard. Two
//   named read-only tables join EXP4: SC_POW3 (81 f64) and SD_KTAB (864 f64), both data segments. A table is emitted only when a
//   translated leaf reads it, so with neither argument given the output is byte for byte what it was (gate XC0t). --slot-base and
//   --slot-bytes need --slot, and --slot-base is refused together with --ts.
// SPEC_GOLDWORM section 10 (lane GW), with --gw: a fourth mode, refused together with --slot, --slot-base or --ts.
//   f32 add/sub/mul/div/sqrt -> __fadd_rn, __fsub_rn, __fmul_rn, __fdiv_rn, __fsqrt_rn (never merged into a fused multiply-add)
//   f32.neg -> unary minus; f32.floor -> floorf; f32.const -> __int_as_float of the same bits; f32 comparisons -> C (ne true
//   on NaN); reinterpret -> __int_as_float, __float_as_int; i32.trunc_f32_s -> a cast, guarded (NaN or out of [-2^31, 2^31)
//   sets the flag and returns); i64.rem_u and rem_s take --slot's guarded rows.
//   The core table row, f32.load only, tested at run time: d = addr + offset - CORE (CORE = $HEADGW + 0x250000), uint32; if
//   d < 4 len it reads tb[d >> 2], guarded by d & 3 == 0. The GW slot row: every other load or store (f32.load, f32.store,
//   i32.load, i32.store) -> sl[e] with e = addr + offset - $HEADGW, uint32, guarded by e < 0x250000 and alignment 4.
//   Hidden parameters after fl: sl, tb, len, passed down every call.
// usage: node translate.mjs <kernel.wasm> <out.cuh> <root>[,<root>...] [--slot [--slot-base <a>] [--slot-bytes <n>]] [--gw] [--plant XP26|XR-P17|XR-P18|XR-P20|GWP5|GWP8|GWP11]
// A root is a function name ($ omitted) or `export:<name>`.
import { writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const plant = args.includes('--plant') ? args[args.indexOf('--plant') + 1] : '';
const SLOT = args.includes('--slot');
const GW = args.includes('--gw');
if (GW && (SLOT || args.includes('--slot-base') || args.includes('--slot-bytes') || args.includes('--ts'))) { console.error('refused: --gw with --slot, --slot-base, --slot-bytes or --ts'); process.exit(2); }
const [wasmPath, outPath, rootList] = args;
const argOf = (k, d) => (args.includes(k) ? Number(args[args.indexOf(k) + 1]) : d);
if ((args.includes('--slot-base') || args.includes('--slot-bytes')) && !SLOT) { console.error('refused: --slot-base and --slot-bytes need --slot'); process.exit(2); }
if (args.includes('--slot-base') && args.includes('--ts')) { console.error('refused: --slot-base with --ts'); process.exit(2); }
const HEADR = argOf('--slot-base', 0x1FC0000), SLOT_BYTES = argOf('--slot-bytes', 0x110000);
if (!Number.isInteger(HEADR) || !Number.isInteger(SLOT_BYTES) || HEADR < 0 || SLOT_BYTES <= 0 || HEADR % 8 || SLOT_BYTES % 8 || HEADR + SLOT_BYTES > 2 ** 32) {
  console.error('refused: a bad --slot-base or --slot-bytes'); process.exit(2);
}
// the named read-only tables: name -> byte length (EXP4, lane R: 64 bytes of constants, then 128 rows of (T, Tlo); SC_POW3, lane C:
// 3^i for i in [-40, 40]; SD_KTAB, lane D: the frame kernel, both rules, 2 x 3 x 18 entries of 8 f64)
const TABLES = { EXP4: 64 + 128 * 16, SC_POW3: 81 * 8, SD_KTAB: 2 * 3 * 18 * 8 * 8 };
const usedTables = new Set();
if (!wasmPath || !outPath || !rootList) { console.error('usage: translate.mjs <kernel.wasm> <out.cuh> <roots>'); process.exit(2); }
const text = execFileSync('wasm-tools', ['print', wasmPath], { maxBuffer: 1 << 28 }).toString();
const lines = text.split('\n');

// ---- a printed hexadecimal float -> its 64 bits (exact; refused if inexact)
export function f64bits(s0) {
  let s = s0.trim(); let neg = false;
  if (s[0] === '-') { neg = true; s = s.slice(1); } else if (s[0] === '+') s = s.slice(1);
  let bits;
  if (s === 'inf') bits = 0x7ff0000000000000n;
  else if (s.startsWith('nan')) throw new Error('refused: a NaN constant ' + s0);
  else {
    const m = s.match(/^0x([0-9a-f]*)(?:\.([0-9a-f]*))?p([+-]?\d+)$/i);
    if (!m) throw new Error('bad hex float ' + s0);
    const ip = m[1] || '0'; const fp = m[2] || '';
    const mant = BigInt('0x' + (ip + fp));
    const e = Number(m[3]) - 4 * fp.length; // value = mant * 2^e
    if (mant === 0n) bits = 0n;
    else {
      const nb = mant.toString(2).length;
      const e2 = e + nb - 1;
      if (e2 >= -1022) {
        if (e2 > 1023) throw new Error('overflow ' + s0);
        const sh = nb - 53;
        const m53 = sh >= 0 ? mant >> BigInt(sh) : mant << BigInt(-sh);
        if (sh > 0 && (m53 << BigInt(sh)) !== mant) throw new Error('inexact ' + s0);
        bits = (BigInt(e2 + 1023) << 52n) | (m53 & 0xfffffffffffffn);
      } else {
        const sh = e + 1074;
        const fr = sh >= 0 ? mant << BigInt(sh) : mant >> BigInt(-sh);
        if (sh < 0 && (fr << BigInt(-sh)) !== mant) throw new Error('inexact ' + s0);
        bits = fr;
      }
    }
  }
  if (neg) bits |= 0x8000000000000000n;
  return bits;
}
// ---- 64 bits -> a C hexadecimal float literal of exactly those bits (finite, or +-inf)
export function cHex(bits) {
  const neg = (bits >> 63n) & 1n; const ex = Number((bits >> 52n) & 0x7ffn); const fr = bits & 0xfffffffffffffn;
  const sg = neg ? '-' : '';
  if (ex === 0x7ff) { if (fr !== 0n) throw new Error('refused: NaN bits'); return sg + 'CUDART_INF'; }
  if (ex === 0) return `${sg}0x0.${fr.toString(16).padStart(13, '0')}p-1022`;
  return `${sg}0x1.${fr.toString(16).padStart(13, '0')}p${ex - 1023}`;
}

// ---- module structure from the printed text
const types = [];
const globals = {};
const funcs = {};
const exportOf = {};
const funcByIndex = {};
const tyList = (s) => s.trim().split(/\s+/).filter(Boolean);
for (const line of lines) {
  let m;
  if ((m = line.match(/^  \(type (?:\$\S+ )?\(;(\d+);\) \(func(.*)\)\)$/))) {
    types[Number(m[1])] = {
      params: [...m[2].matchAll(/\(param ([^)]*)\)/g)].flatMap((x) => tyList(x[1])),
      results: [...m[2].matchAll(/\(result ([^)]*)\)/g)].flatMap((x) => tyList(x[1])),
    };
  } else if ((m = line.match(/^  \(global \$(\S+) \(;(\d+);\) (\(mut (\w+)\)|(\w+)) (\S+) (\S+)/))) {
    const mut = !!m[4]; const ty = m[4] || m[5]; const op = m[6]; const val = m[7].replace(/\)+$/, '');
    globals[m[1]] = { ty, mut, op, val };
  } else if ((m = line.match(/^  \(export "([^"]+)" \(func (\d+|\$\S+)\)\)/))) {
    exportOf[m[1]] = m[2];
  }
}
{
  let cur = null;
  for (const line of lines) {
    let m;
    if ((m = line.match(/^  \(func (?:\$(\S+) )?\(;(\d+);\) \(type (\d+)\)(.*)$/))) {
      const idx = Number(m[2]);
      const ty = types[Number(m[3])];
      const params = [...m[4].matchAll(/\(param \$(\S+) (\w+)\)/g)].map((x) => ({ name: x[1], type: x[2] }));
      if (params.length !== ty.params.length) {
        // unnamed parameters: name them by index
        params.length = 0; ty.params.forEach((t, i) => params.push({ name: String(i), type: t }));
      }
      cur = { name: m[1] || ('f' + idx), idx, params, results: ty.results, locals: [], body: [] };
      funcs[cur.name] = cur; funcByIndex[idx] = cur;
      continue;
    }
    if (!cur) continue;
    if (line === '  )') { cur = null; continue; }
    let t = line.replace(/\(;[^;]*;\)/g, '').replace(/;;.*$/, '').trim();
    if (!t) continue;
    if (t.startsWith('(local ')) {
      for (const x of t.matchAll(/\(local (?:\$(\S+) )?(\w+)\)/g)) cur.locals.push({ name: x[1] ?? String(cur.params.length + cur.locals.length), type: x[2] });
      continue;
    }
    cur.body.push(t);
  }
}
const resolveRoot = (r) => {
  if (r.startsWith('export:')) { const i = exportOf[r.slice(7)]; if (i === undefined) throw new Error('no export ' + r); return i.startsWith('$') ? i.slice(1) : funcByIndex[Number(i)].name; }
  if (!funcs[r]) throw new Error('no function ' + r);
  return r;
};
const roots = rootList.split(',').map(resolveRoot);
const reach = []; const seen = new Set(); const st = [...roots];
while (st.length) {
  const f = st.pop(); if (seen.has(f)) continue; seen.add(f); reach.push(f);
  for (const l of funcs[f].body) {
    const m = l.match(/^call (\S+)/);
    if (m) { const callee = m[1].startsWith('$') ? m[1].slice(1) : funcByIndex[Number(m[1])].name; st.push(callee); }
  }
}

// ---- emission
const CT = { i32: 'uint32_t', i64: 'uint64_t', f64: 'double', ...(GW ? { f32: 'float' } : {}) };
const GW_SLOT_BYTES = plant === 'GWP8' ? 0x7D0000 : 0x250000; // GWP8: the slot guard reaching into CORE
const cname = (n) => 'sx_' + n.replace(/[^A-Za-z0-9_]/g, '_');
const vname = (n) => 'v_' + n.replace(/[^A-Za-z0-9_]/g, '_');
function signature(f) {
  const ps = ['uint32_t &fl', ...(SLOT ? ['uint8_t *sl'] : []), ...(GW ? ['uint8_t *sl', 'const float *tb', 'uint32_t len'] : []), ...f.params.map((p) => `${CT[p.type] || refuse('param type ' + p.type)} ${vname(p.name)}`)];
  let rt = 'void';
  if (f.results.length === 1) rt = CT[f.results[0]];
  else f.results.forEach((t, i) => ps.push(`${CT[t]} *o${i}`));
  // SX_INLINE: the placement of code only (every operation is the same); SX_INLINE=all marks every leaf __forceinline__
  return `__device__ ${process.env.SX_INLINE === 'all' ? '__forceinline__' : '__noinline__'} ${rt} ${cname(f.name)}(${ps.join(', ')})`;
}
function refuse(what) { throw new Error('translator refused: ' + what); }
const zeroOf = (t) => (t === 'f64' ? '0.0' : t === 'f32' ? '0.0f' : '0u');
// ---- a printed f32 constant -> its 32 bits (exact; refused if the value is not an f32)
function f32bits(s0) {
  const b = f64bits(s0);
  const d = new Float64Array(new BigUint64Array([b]).buffer)[0];
  if (Math.fround(d) !== d) throw new Error('refused: f32 constant not exact ' + s0);
  return new Uint32Array(new Float32Array([d]).buffer)[0];
}
const hidden = () => (SLOT ? ['sl'] : GW ? ['sl', 'tb', 'len'] : []);

function translate(f) {
  const out = [];
  const localTy = {};
  for (const p of f.params) localTy[p.name] = p.type;
  for (const l of f.locals) localTy[l.name] = l.type;
  let tn = 0; let ln = 0;
  const stack = []; // {n: cname, t: type}
  const ctl = [{ kind: 'func', label: null, height: 0, results: f.results, resVars: null, end: null }];
  let dead = false; let deadDepth = 0;
  const emit = (s) => out.push('  ' + s);
  const decls = []; // every temporary is declared at the top of the function, so no jump passes an initialisation
  const declare = (t, n) => decls.push(`  ${CT[t]} ${n} = ${zeroOf(t)};`);
  const fresh = (t, expr, tag) => { const n = 't' + (tn++); declare(t, n); emit(`${n} = ${expr};`); stack.push(tag ? { n, t, tag } : { n, t }); return n; };
  const localTag = {};
  const popv = (t) => { const v = stack[stack.length - 1]; pop(t); return v; };
  const pop = (t) => { const v = stack.pop(); if (!v) refuse('stack underflow in ' + f.name); if (t && v.t !== t) refuse(`type ${v.t} for ${t} in ${f.name}`); return v.n; };
  const retStmt = () => (f.results.length === 1 ? `return ${zeroOf(f.results[0])};` : 'return;');
  const doReturn = () => {
    const vals = f.results.map(() => null);
    for (let i = f.results.length - 1; i >= 0; i--) vals[i] = pop(f.results[i]);
    if (f.results.length === 1) emit(`return ${vals[0]};`);
    else { vals.forEach((v, i) => emit(`*o${i} = ${v};`)); emit('return;'); }
  };
  const frameAt = (tok) => {
    if (/^\d+$/.test(tok)) return ctl[ctl.length - 1 - Number(tok)];
    const name = tok.startsWith('$') ? tok.slice(1) : tok;
    for (let i = ctl.length - 1; i >= 0; i--) if (ctl[i].label === name) return ctl[i];
    refuse('label ' + tok);
  };
  // copy the top values into a frame's result variables (stack untouched)
  const assignTo = (fr) => {
    if (fr.kind === 'loop') return; // a branch to a loop carries no values (no block parameters here)
    const k = fr.results.length;
    for (let i = 0; i < k; i++) {
      const v = stack[stack.length - k + i]; if (!v) refuse('stack underflow at branch');
      emit(`${fr.resVars[i]} = ${v.n};`);
    }
  };
  const jumpTo = (fr) => {
    if (fr.kind === 'func') {
      const k = f.results.length; const vals = stack.slice(stack.length - k).map((v) => v.n);
      if (k === 1) emit(`return ${vals[0]};`); else { vals.forEach((v, i) => emit(`*o${i} = ${v};`)); emit('return;'); }
      return;
    }
    assignTo(fr);
    emit(`goto ${fr.kind === 'loop' ? fr.start : fr.end};`);
  };
  const blockType = (rest) => {
    let m;
    if ((m = rest.match(/\(type (\d+)\)/))) { const ty = types[Number(m[1])]; if (ty.params.length) refuse('block parameters'); return ty.results; }
    if (/\(param/.test(rest)) refuse('block parameters');
    return [...rest.matchAll(/\(result ([^)]*)\)/g)].flatMap((x) => tyList(x[1]));
  };
  const openFrame = (kind, rest) => {
    const lm = rest.match(/^\$(\S+)/);
    const results = blockType(rest);
    const id = ln++;
    const fr = { kind, label: lm ? lm[1] : null, height: stack.length, results, end: `L${id}_end`, start: `L${id}_top`, els: `L${id}_else`, resVars: results.map((t, i) => `b${id}_${i}`), hasElse: false };
    fr.resVars.forEach((v, i) => declare(results[i], v));
    return fr;
  };

  const bin = (t, op, rt = t) => { const b = pop(t); const a = pop(t); fresh(rt, `${a} ${op} ${b}`); };
  const sgn = { i32: 'int32_t', i64: 'int64_t' };
  for (const ins of f.body) {
    const [op, ...restArr] = ins.split(/\s+/); const rest = restArr.join(' ');
    if (dead) {
      if (op === 'block' || op === 'loop' || op === 'if') { deadDepth++; continue; }
      if (op === 'end' && deadDepth > 0) { deadDepth--; continue; }
      if (op === 'else' && deadDepth > 0) continue;
      if (op !== 'end' && op !== 'else') continue;
    }
    switch (op) {
      case 'local.get': { const n = rest.replace(/^\$/, ''); fresh(localTy[n] || refuse('local ' + n), vname(n), localTag[n] || undefined); break; }
      case 'local.set': case 'local.tee': {
        const n = rest.replace(/^\$/, ''); const v = stack[stack.length - 1];
        const was = n in localTag ? localTag[n] : null; const now = (v && v.tag && v.tag !== 'ONE') ? v.tag : '';
        if (was !== null && was !== now) refuse(`local ${n} set from two address classes in ${f.name}`);
        localTag[n] = now;
        if (op === 'local.set') emit(`${vname(n)} = ${pop(localTy[n])};`); else emit(`${vname(n)} = ${v.n};`);
        break;
      }
      case 'global.get': {
        const g = globals[rest.replace(/^\$/, '')] || refuse('global ' + rest);
        if (g.mut) refuse('mutable global ' + rest);
        if (SLOT && TABLES[rest.replace(/^\$/, '')] !== undefined && g.op === 'i32.const') { usedTables.add(rest.replace(/^\$/, '')); fresh('i32', `${BigInt.asUintN(32, BigInt(g.val))}u`, rest.replace(/^\$/, '')); break; }
        if (g.op === 'f64.const') fresh('f64', cHex(f64bits(g.val)));
        else if (g.op === 'i32.const') fresh('i32', `${BigInt.asUintN(32, BigInt(g.val))}u`);
        else if (g.op === 'i64.const') fresh('i64', `0x${BigInt.asUintN(64, BigInt(g.val)).toString(16)}ull`);
        else refuse('global init ' + g.op);
        break;
      }
      case 'f64.const': { const bb = f64bits(rest); fresh('f64', cHex(bb), bb === 0x3ff0000000000000n ? 'ONE' : undefined); break; }
      case 'i32.const': fresh('i32', `${BigInt.asUintN(32, BigInt(rest))}u`); break;
      case 'i64.const': fresh('i64', `0x${BigInt.asUintN(64, BigInt(rest)).toString(16)}ull`); break;
      case 'f64.add': bin('f64', '+'); break;
      case 'f64.sub': bin('f64', '-'); break;
      case 'f64.mul': bin('f64', '*'); break;
      case 'f64.div': {
        // amendment 3: the divisions of the constant 1.0 are counted (the PTX gate allows rcp.rn.f64 only if there is one)
        const one = (stack[stack.length - 2] || {}).tag === 'ONE';
        if (one) divOne++;
        if (plant === 'XR-P21' && one && f.name === 'xr_div') { const b = pop('f64'); pop('f64'); const n = 't' + (tn++); declare('f64', n); emit(`asm("rcp.approx.ftz.f64 %0, %1;" : "=d"(${n}) : "d"(${b}));`); stack.push({ n, t: 'f64' }); break; }
        if (plant === 'XR-P22' && !one && f.name === 'xr_div') { const b = pop('f64'); const a = pop('f64'); fresh('f64', `${a} * __drcp_rn(${b})`); break; }
        bin('f64', '/'); break;
      }
      case 'f64.sqrt': fresh('f64', `sqrt(${pop('f64')})`); break;
      case 'f64.abs': fresh('f64', `fabs(${pop('f64')})`); break;
      case 'f64.neg': fresh('f64', `-${pop('f64')}`); break;
      case 'f64.nearest': fresh('f64', `${plant === 'XP26' ? 'round' : 'rint'}(${pop('f64')})`); break;
      case 'f64.floor': fresh('f64', `floor(${pop('f64')})`); break;
      case 'f64.ceil': fresh('f64', `ceil(${pop('f64')})`); break;
      case 'f64.trunc': fresh('f64', `trunc(${pop('f64')})`); break;
      case 'f64.eq': bin('f64', '==', 'i32'); break;
      case 'f64.ne': bin('f64', '!=', 'i32'); break;
      case 'f64.lt': bin('f64', '<', 'i32'); break;
      case 'f64.le': bin('f64', '<=', 'i32'); break;
      case 'f64.gt': bin('f64', '>', 'i32'); break;
      case 'f64.ge': bin('f64', '>=', 'i32'); break;
      case 'f64.reinterpret_i64': fresh('f64', `__longlong_as_double((long long)${pop('i64')})`); break;
      case 'i64.reinterpret_f64': fresh('i64', `(uint64_t)__double_as_longlong(${pop('f64')})`); break;
      case 'f64.convert_i32_s': fresh('f64', `(double)(int32_t)${pop('i32')}`); break;
      case 'f64.convert_i64_s': fresh('f64', `(double)(int64_t)${pop('i64')}`); break;
      case 'i32.trunc_f64_s': case 'i64.trunc_f64_s': {
        const a = pop('f64'); const t = op.slice(0, 3);
        const lo = t === 'i32' ? '-0x1.00000002p+31' : '-0x1p+63'; const hi = t === 'i32' ? '0x1p+31' : '0x1p+63';
        const loOp = t === 'i32' ? '>' : '>=';
        emit(`if (!(${a} ${loOp} ${lo} && ${a} < ${hi})) { fl = 1u; ${retStmt()} }`);
        fresh(t, `(${CT[t]})(${sgn[t]})${a}`);
        break;
      }
      case 'i32.wrap_i64': fresh('i32', `(uint32_t)${pop('i64')}`); break;
      case 'i64.extend_i32_s': fresh('i64', `(uint64_t)(int64_t)(int32_t)${pop('i32')}`); break;
      case 'i64.extend_i32_u': fresh('i64', `(uint64_t)${pop('i32')}`); break;
      case 'i32.eqz': fresh('i32', `(uint32_t)(${pop('i32')} == 0u)`); break;
      case 'i64.eqz': fresh('i32', `(uint32_t)(${pop('i64')} == 0ull)`); break;
      case 'select': {
        const c = pop('i32'); const b = stack.pop(); const a = stack.pop();
        if (!a || !b || a.t !== b.t) refuse('select types');
        fresh(a.t, `${c} ? ${a.n} : ${b.n}`); break;
      }
      case 'drop': pop(); break;
      case 'nop': break;
      case 'block': ctl.push(openFrame('block', rest)); break;
      case 'loop': { const fr = openFrame('loop', rest); ctl.push(fr); emit(`${fr.start}:;`); break; }
      case 'if': { const c = pop('i32'); const fr = openFrame('if', rest); fr.height = stack.length; ctl.push(fr); emit(`if (!${c}) goto ${fr.els};`); break; }
      case 'else': {
        const fr = ctl[ctl.length - 1]; if (fr.kind !== 'if') refuse('else outside if');
        if (!dead) { assignTo(fr); emit(`goto ${fr.end};`); }
        emit(`${fr.els}:;`); fr.hasElse = true; stack.length = fr.height; dead = false; deadDepth = 0; break;
      }
      case 'end': {
        const fr = ctl.pop();
        if (fr.kind === 'func') refuse('stray end');
        if (!dead) assignTo(fr);
        if (fr.kind === 'if' && !fr.hasElse) emit(`${fr.els}:;`);
        emit(`${fr.end}:;`);
        stack.length = fr.height; dead = false; deadDepth = 0;
        fr.results.forEach((t, i) => fresh(t, fr.resVars[i]));
        break;
      }
      case 'br': jumpTo(frameAt(rest)); dead = true; break;
      case 'br_if': { const c = pop('i32'); emit(`if (${c}) {`); jumpTo(frameAt(rest)); emit('}'); break; }
      case 'br_table': {
        const idx = pop('i32'); const tg = rest.split(/\s+/);
        emit(`switch (${idx}) {`);
        tg.slice(0, -1).forEach((t, i) => { emit(`case ${i}u: {`); jumpTo(frameAt(t)); emit('}'); });
        emit('default: {'); jumpTo(frameAt(tg[tg.length - 1])); emit('}');
        emit('}'); dead = true; break;
      }
      case 'return': doReturn(); dead = true; break;
      case 'unreachable': emit(`fl = 1u; ${retStmt()}`); dead = true; break;
      case 'f32.const': {
        if (!GW) refuse(`${ins} (in ${f.name})`);
        const bb = f32bits(rest); fresh('f32', `__int_as_float(0x${bb.toString(16).padStart(8, '0')})`, bb === 0x3f800000 ? 'ONE' : undefined); break;
      }
      case 'f32.add': case 'f32.sub': case 'f32.mul': case 'f32.div': {
        if (!GW) refuse(`${ins} (in ${f.name})`);
        const o = op.slice(4);
        if (o === 'div' && (stack[stack.length - 2] || {}).tag === 'ONE') divOne++;
        const b = pop('f32'); const a = pop('f32');
        if (plant === 'GWP5' && (o === 'add' || o === 'mul')) fresh('f32', o === 'add' ? `${a} + ${b}` : `${a} * ${b}`);
        else fresh('f32', `__f${o}_rn(${a}, ${b})`);
        break;
      }
      case 'f32.sqrt': if (!GW) refuse(ins); fresh('f32', `__fsqrt_rn(${pop('f32')})`); break;
      case 'f32.neg': if (!GW) refuse(ins); fresh('f32', `-${pop('f32')}`); break;
      case 'f32.floor': if (!GW) refuse(ins); fresh('f32', `floorf(${pop('f32')})`); break;
      case 'f32.eq': case 'f32.ne': case 'f32.lt': case 'f32.le': case 'f32.gt': case 'f32.ge': {
        if (!GW) refuse(ins);
        bin('f32', { eq: '==', ne: '!=', lt: '<', le: '<=', gt: '>', ge: '>=' }[op.slice(4)], 'i32'); break;
      }
      case 'f32.reinterpret_i32': if (!GW) refuse(ins); fresh('f32', `__int_as_float((int)${pop('i32')})`); break;
      case 'i32.reinterpret_f32': if (!GW) refuse(ins); fresh('i32', `(uint32_t)__float_as_int(${pop('f32')})`); break;
      case 'i32.trunc_f32_s': {
        if (!GW) refuse(ins);
        const a = pop('f32');
        emit(`if (!(${a} >= -0x1p+31f && ${a} < 0x1p+31f)) { fl = 1u; ${retStmt()} }`);
        fresh('i32', `(uint32_t)(int32_t)${a}`);
        break;
      }
      case 'f32.load': case 'f32.store': case 'i32.load': case 'i32.store':
        if (GW) {
          const om = rest.match(/offset=(\d+)/); const off = om ? Number(om[1]) : 0;
          if (!/^(offset=\d+)?\s*(align=4)?$/.test(rest.trim())) refuse('load/store form ' + ins);
          const isF = op.startsWith('f32'); const st = op.endsWith('store');
          const val = st ? pop(isF ? 'f32' : 'i32') : null;
          const a = pop('i32');
          const head = Number(BigInt.asUintN(32, BigInt((globals.HEADGW || refuse('no $HEADGW')).val)));
          const e = 't' + (tn++); declare('i32', e);
          emit(`${e} = (uint32_t)(${a} + ${off}u - ${head}u);`);
          if (isF && !st) {
            // the core table row, tested at run time
            const d = 't' + (tn++); declare('i32', d);
            const r = 't' + (tn++); declare('f32', r);
            emit(`${d} = (uint32_t)(${a} + ${off}u - ${head + 0x250000}u);`);
            emit(`if (${plant === 'GWP11' ? '1' : `${d} < 4u * len`}) { if ((${d} & 3u) != 0u) { fl = 1u; ${retStmt()} } ${r} = tb[${d} >> 2]; } else {`);
            emit(`if (!(${e} < ${GW_SLOT_BYTES}u && (${e} & 3u) == 0u)) { fl = 1u; ${retStmt()} }`);
            emit(`${r} = ((const float *)sl)[${e} >> 2]; }`);
            fresh('f32', r);
            break;
          }
          emit(`if (!(${e} < ${GW_SLOT_BYTES}u && (${e} & 3u) == 0u)) { fl = 1u; ${retStmt()} }`);
          if (st) emit(isF ? `((float *)sl)[${e} >> 2] = ${val};` : `((uint32_t *)sl)[${e} >> 2] = ${val};`);
          else fresh('i32', `((const uint32_t *)sl)[${e} >> 2]`);
          break;
        }
        if (op.startsWith('f32')) refuse(`${ins} (in ${f.name})`);
        // fall through: lane R's i32 rows
      // eslint-disable-next-line no-fallthrough
      case 'f64.load': case 'f64.store': {
        if (!SLOT) refuse(`${ins} (in ${f.name})`);
        const om = rest.match(/offset=(\d+)/); const off = om ? Number(om[1]) : 0;
        if (/align=/.test(rest) && !/^(offset=\d+\s*)?(align=(8|4))?$/.test(rest.trim())) refuse('load/store form ' + ins);
        const isF = op.startsWith('f64'); const st = op.endsWith('store'); const w = isF ? 8 : 4;
        const val = st ? pop(isF ? 'f64' : 'i32') : null;
        const a = popv('i32');
        const e = 't' + (tn++); declare('i32', e);
        if (a.tag) {
          if (st) refuse(`a store to the read-only table ${a.tag} (in ${f.name})`);
          if (!isF) refuse('an i32 load from a table');
          const base = Number(BigInt.asUintN(32, BigInt(globals[a.tag].val)));
          emit(`${e} = (uint32_t)(${a.n} + ${off}u - ${base}u);`);
          emit(`if (!(${e} < ${TABLES[a.tag]}u && (${e} & 7u) == 0u)) { fl = 1u; ${retStmt()} }`);
          fresh('f64', `__longlong_as_double((long long)TAB_${a.tag}[${e} >> 3])`);
          break;
        }
        emit(`${e} = (uint32_t)(${a.n} + ${off}u - ${HEADR}u);`);
        const guard = `if (!(${e} < ${SLOT_BYTES}u && (${e} & ${w - 1}u) == 0u)) { fl = 1u; ${retStmt()} }`;
        if (plant !== 'XR-P18') emit(guard);
        const P = isF ? 'long long' : 'uint32_t'; const sh = isF ? 3 : 2;
        if (st) {
          const rhs = isF ? `__double_as_longlong(${val})` : val;
          if (plant === 'XR-P17' && f.name === 'x0_op' && isF && off === 0) emit(`((${P} *)(sl + ${SLOT_BYTES}u))[${e} >> ${sh}] = ${rhs};`);
          else emit(`((${P} *)sl)[${e} >> ${sh}] = ${rhs};`);
        } else fresh(isF ? 'f64' : 'i32', isF ? `__longlong_as_double(((const long long *)sl)[${e} >> 3])` : `((const uint32_t *)sl)[${e} >> 2]`);
        break;
      }
      case 'call': {
        const callee = rest.startsWith('$') ? funcs[rest.slice(1)] : funcByIndex[Number(rest)];
        if (!callee) refuse('call ' + rest);
        const a = callee.params.map(() => null);
        for (let i = callee.params.length - 1; i >= 0; i--) a[i] = pop(callee.params[i].type);
        if (callee.results.length === 1) {
          const n = fresh(callee.results[0], `${cname(callee.name)}(${['fl', ...hidden(), ...a].join(', ')})`); void n;
        } else {
          const outs = callee.results.map((t) => { const n = 't' + (tn++); declare(t, n); return { n, t }; });
          emit(`${cname(callee.name)}(${['fl', ...hidden(), ...a, ...outs.map((o) => '&' + o.n)].join(', ')});`);
          outs.forEach((o) => stack.push(o));
        }
        emit(`if (fl) ${retStmt()}`);
        break;
      }
      default: {
        let m;
        if ((m = op.match(/^(i32|i64)\.(add|sub|mul|and|or|xor|shl|shr_u|shr_s|eq|ne|lt_s|lt_u|le_s|le_u|gt_s|gt_u|ge_s|ge_u)$/))) {
          const tb = (stack[stack.length - 1] || {}).tag; const ta = (stack[stack.length - 2] || {}).tag;
          if ((ta || tb) && !(m[2] === 'add' && !(ta && tb))) refuse(`${op} on a table address (in ${f.name})`);
          const t = m[1]; const o = m[2]; const b = pop(t); const a = pop(t); const w = t === 'i32' ? 31 : 63;
          const S = sgn[t]; const U = CT[t];
          const C = { add: '+', sub: '-', mul: '*', and: '&', or: '|', xor: '^' };
          if (C[o]) fresh(t, `(${U})(${a} ${C[o]} ${b})`, ta || tb);
          else if (o === 'shl') fresh(t, `(${U})(${a} << (${b} & ${w}u))`);
          else if (o === 'shr_u') fresh(t, `(${U})(${a} >> (${b} & ${w}u))`);
          else if (o === 'shr_s') fresh(t, `(${U})((${S})${a} >> (${b} & ${w}u))`);
          else {
            const cmp = { eq: '==', ne: '!=', lt: '<', le: '<=', gt: '>', ge: '>=' }[o.replace(/_[su]$/, '')];
            const signed = o.endsWith('_s');
            fresh('i32', signed ? `(uint32_t)((${S})${a} ${cmp} (${S})${b})` : `(uint32_t)(${a} ${cmp} ${b})`);
          }
          break;
        }
        if ((SLOT || GW) && (m = op.match(/^(i32|i64)\.(rem|div)_([su])$/))) {
          const t = m[1]; const b = pop(t); const a = pop(t); const S = sgn[t]; const U = CT[t];
          emit(`if (${b} == 0) { fl = 1u; ${retStmt()} }`);
          const minv = t === 'i32' ? '0x80000000u' : '0x8000000000000000ull'; const m1 = t === 'i32' ? '0xffffffffu' : '0xffffffffffffffffull';
          if (m[2] === 'div' && m[3] === 's') emit(`if (${a} == ${minv} && ${b} == ${m1}) { fl = 1u; ${retStmt()} }`);
          const o = m[2] === 'rem' ? '%' : '/';
          if (m[3] === 'u') fresh(t, `(${U})(${a} ${o} ${b})`);
          else if (m[2] === 'rem') fresh(t, `(${b} == ${m1}) ? (${U})0 : (${U})((${S})${a} % (${S})${b})`);
          else fresh(t, `(${U})((${S})${a} / (${S})${b})`);
          break;
        }
        refuse(`${ins} (in ${f.name})`);
      }
    }
  }
  // fall-through end of the function body
  if (!dead) doReturn();
  return [...decls, ...out];
}

const parts = [
  '// GENERATED by engine/crates/holon-gpu/s1x/translate.mjs from ' + wasmPath.split('/').pop() + '. Do not edit.',
  `// roots: ${roots.join(', ')}; plant: ${plant || 'none'}`,
  '#pragma once',
  '#include <stdint.h>',
  '#include <math_constants.h>',
];
let count = 0;
let divOne = 0;
const bodies = [];
for (const n of reach) {
  const body = translate(funcs[n]);
  count += body.length;
  const f = funcs[n];
  const decl = f.locals.map((l) => `  ${CT[l.type] || refuse('local type ' + l.type)} ${vname(l.name)} = ${zeroOf(l.type)};`);
  bodies.push(signature(f) + ' {', ...decl, ...body, '}');
}
if (SLOT) {
  const KM = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasmPath)), {}).exports;
  for (const [name, len] of Object.entries(TABLES)) {
    if (!globals[name] || !usedTables.has(name)) continue;
    const base = Number(BigInt.asUintN(32, BigInt(globals[name].val)));
    const dv = new DataView(KM.memory.buffer, base, len);
    const w = []; for (let i = 0; i < len / 8; i++) w.push(dv.getBigUint64(8 * i, true));
    if (plant === 'XR-P20') w[8 + 2 * 64] += 1n; // one EXP4 entry moved one ulp: T of row 64
    parts.push(`// ${name}: ${len} bytes at 0x${base.toString(16)}, read from the built kernel${plant === 'XR-P20' ? ' (PLANT XR-P20: row 64 T + 1 ulp)' : ''}`);
    parts.push(`__device__ const uint64_t TAB_${name}[${len / 8}] = {${w.map((x) => '0x' + x.toString(16) + 'ull').join(', ')}};`);
  }
}
for (const n of reach) parts.push(signature(funcs[n]) + ';');
for (const r of rootList.split(',')) if (r.startsWith('export:')) parts.push(`#define SX_EXPORT_${r.slice(7).replace(/[^A-Za-z0-9_]/g, '_')} ${cname(resolveRoot(r))}`);
parts.push(...bodies);
writeFileSync(outPath, parts.join('\n') + '\n');
console.log(`translated ${reach.length} functions (${reach.join(', ')}), ${count} statements`);
console.log(`div_one_sites=${divOne}`);
