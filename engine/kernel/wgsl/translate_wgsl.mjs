// translate_wgsl.mjs -- SPEC_WGSL.md section 2: the translator's WGSL backend. The kernel's functions, reachable
// from the roots, translated instruction for instruction into WGSL on f64e.wgsl.
//
// Input: a built kernel (`.wasm`), printed flat by `wasm-tools print`. Output: one WGSL text of functions `k_<name>`,
// one per reachable function, plus `export_<name>` for each `export:` root. Every WebAssembly instruction is one
// statement on a fresh `let` temporary; every f64, i64 and i32 operation is one call into f64e.wgsl (section 1.2's
// table); constants are vec2<u32> of their bits. Control flow (WGSL has no goto): every block, loop and if is a
// `loop { ... break; }` wrapper; a branch sets the function's `br` register to the target frame and breaks; after
// each wrapper, its own number is cleared (and, for a loop, the loop restarts), any other number is carried outward.
// br_table is an if/else chain. The trap flag `fl` (f64e.wgsl) is tested after every call and every truncation.
// With --mem <W> (SPEC_WGSL amendment 2), the loads and stores S0 uses go to the memory map, under the CUDA lanes' guard.
// Refused: recursion, any load or store (without --mem), a mutable global, call_indirect, memory.*, i32/i64 div and rem,
// block parameters, and every instruction not in the table.
//
// The front end (the float parser, the module reader, reachability) is s1x/translate.mjs's lines 60 to 165, copied
// verbatim below; s1x/translate.mjs itself is not edited (its outputs are pinned by digest).
// usage: node translate_wgsl.mjs <kernel.wasm> <out.wgsl> <root>[,<root>...] [--mem <W>] [--plant XP22-W|XP26-W|XM-OFF|XM-GUARD]
// Prints the counts of f64 instructions by kind (the source gate compares them with the text).
import { writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const plant = args.includes('--plant') ? args[args.indexOf('--plant') + 1] : '';
if (plant && !['XP22-W', 'XP26-W', 'XM-OFF', 'XM-GUARD'].includes(plant)) { console.error('unknown plant ' + plant); process.exit(2); }
// SPEC_WGSL amendment 2: --mem <W> turns on the memory map (an instance window of W bytes in the storage buffer `mem`)
const MEM = args.includes('--mem') ? Number(args[args.indexOf('--mem') + 1]) : 0;
if (args.includes('--mem') && !(Number.isInteger(MEM) && MEM > 0 && MEM % 8 === 0 && MEM <= 2 ** 32)) { console.error('refused: a bad --mem'); process.exit(2); }
if ((plant === 'XM-OFF' || plant === 'XM-GUARD') && !MEM) { console.error('refused: ' + plant + ' needs --mem'); process.exit(2); }
const MEM_GUARD = plant === 'XM-GUARD' ? 0x10000 : MEM; // the plant XM-GUARD: the guard's bound 0x10000 in place of W
const [wasmPath, outPath, rootList] = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && (args[i - 1] === '--plant' || args[i - 1] === '--mem')));
if (!wasmPath || !outPath || !rootList) { console.error('usage: translate_wgsl.mjs <kernel.wasm> <out.wgsl> <roots>'); process.exit(2); }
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


// ---- emission (WGSL)
const WT = { i32: 'u32', i64: 'vec2<u32>', f64: 'vec2<u32>', ...(MEM ? { f32: 'u32' } : {}) }; // an f32 is its 32 bits (amendments 2 and 3)
const zeroOf = (t) => (t === 'i32' ? '0u' : 'vec2<u32>(0u, 0u)');
const kname = (n) => 'k_' + n.replace(/[^A-Za-z0-9_]/g, '_');
const vname = (n) => 'v_' + n.replace(/[^A-Za-z0-9_]/g, '_');
function refuse(what) { throw new Error('translator refused: ' + what); }
const u2 = (b) => `vec2<u32>(0x${(b & 0xffffffffn).toString(16)}u, 0x${((b >> 32n) & 0xffffffffn).toString(16)}u)`;
const structs = new Map(); // result tuple -> struct name
const structOf = (results) => { const k = results.join('_'); if (!structs.has(k)) structs.set(k, 'R_' + k); return structs.get(k); };
const counts = {}; // f64 instruction kind -> count (the source gate's denominator)
const count = (k) => { counts[k] = (counts[k] || 0) + 1; };

// the instruction table: WebAssembly -> [library function, argument types, result type]
const F2 = (n) => [`f64e_${n}`, ['f64', 'f64'], 'f64'];
const TABLE = {
  'f64.add': F2('add'), 'f64.sub': F2('sub'), 'f64.mul': F2('mul'), 'f64.div': F2('div'), 'f64.copysign': F2('copysign'),
  'f64.sqrt': ['f64e_sqrt', ['f64'], 'f64'], 'f64.abs': ['f64e_abs', ['f64'], 'f64'], 'f64.neg': ['f64e_neg', ['f64'], 'f64'],
  'f64.nearest': [plant === 'XP26-W' ? 'f64e_nearest_away' : 'f64e_nearest', ['f64'], 'f64'], 'f64.floor': ['f64e_floor', ['f64'], 'f64'],
  'f64.ceil': ['f64e_ceil', ['f64'], 'f64'], 'f64.trunc': ['f64e_trunc', ['f64'], 'f64'],
  'f64.eq': ['f64e_eq', ['f64', 'f64'], 'i32'], 'f64.ne': ['f64e_ne', ['f64', 'f64'], 'i32'], 'f64.lt': ['f64e_lt', ['f64', 'f64'], 'i32'],
  'f64.le': ['f64e_le', ['f64', 'f64'], 'i32'], 'f64.gt': ['f64e_gt', ['f64', 'f64'], 'i32'], 'f64.ge': ['f64e_ge', ['f64', 'f64'], 'i32'],
  'f64.convert_i32_s': ['f64e_convert_i32_s', ['i32'], 'f64'], 'f64.convert_i32_u': ['f64e_convert_i32_u', ['i32'], 'f64'],
  'f64.convert_i64_s': ['f64e_convert_i64_s', ['i64'], 'f64'], 'f64.convert_i64_u': ['f64e_convert_i64_u', ['i64'], 'f64'],
  'i32.trunc_f64_s': ['f64e_i32_trunc_f64_s', ['f64'], 'i32', true], 'i32.trunc_f64_u': ['f64e_i32_trunc_f64_u', ['f64'], 'i32', true],
  'i64.trunc_f64_s': ['f64e_i64_trunc_f64_s', ['f64'], 'i64', true], 'i64.trunc_f64_u': ['f64e_i64_trunc_f64_u', ['f64'], 'i64', true],
  'f64.reinterpret_i64': [null, ['i64'], 'f64'], 'i64.reinterpret_f64': [null, ['f64'], 'i64'],
  'i64.eqz': ['i64e_eqz', ['i64'], 'i32'], 'i64.extend_i32_s': ['i64e_extend_i32_s', ['i32'], 'i64'], 'i64.extend_i32_u': ['i64e_extend_i32_u', ['i32'], 'i64'],
  'i32.wrap_i64': ['i64e_wrap', ['i64'], 'i32'], 'i32.eqz': ['i32e_eqz', ['i32'], 'i32'],
};
// SPEC_WGSL amendment 3: f64.min, f64.max; f32.demote_f64 (an f32 is its u32 bits; only with the memory map, which stores it)
TABLE['f64.min'] = F2('min'); TABLE['f64.max'] = F2('max');
if (MEM) TABLE['f32.demote_f64'] = ['f64e_demote', ['f64'], 'f32'];
for (const o of ['add', 'sub', 'mul', 'and', 'or', 'xor', 'shl', 'shr_u', 'shr_s']) { TABLE['i64.' + o] = [`i64e_${o}`, ['i64', 'i64'], 'i64']; TABLE['i32.' + o] = [`i32e_${o}`, ['i32', 'i32'], 'i32']; }
for (const o of ['eq', 'ne', 'lt_s', 'lt_u', 'le_s', 'le_u', 'gt_s', 'gt_u', 'ge_s', 'ge_u']) { TABLE['i64.' + o] = [`i64e_${o}`, ['i64', 'i64'], 'i32']; TABLE['i32.' + o] = [`i32e_${o}`, ['i32', 'i32'], 'i32']; }

// call graph: refuse recursion (WGSL has none); emit callees before callers
const calleesOf = (f) => funcs[f].body.map((l) => l.match(/^call (\S+)/)).filter(Boolean).map((m) => (m[1].startsWith('$') ? m[1].slice(1) : funcByIndex[Number(m[1])].name));
const order = []; const state = {};
const visit = (f, path) => {
  if (state[f] === 2) return; if (state[f] === 1) refuse('recursion: ' + [...path, f].join(' -> '));
  state[f] = 1; for (const c of calleesOf(f)) visit(c, [...path, f]); state[f] = 2; order.push(f);
};
for (const r of roots) visit(r, []);

function signature(f) {
  const ps = f.params.map((p) => `p_${p.name.replace(/[^A-Za-z0-9_]/g, '_')}: ${WT[p.type] || refuse('param type ' + p.type)}`);
  let rt = '';
  if (f.results.length === 1) rt = ` -> ${WT[f.results[0]]}`;
  else if (f.results.length > 1) rt = ` -> ${structOf(f.results)}`;
  return `fn ${kname(f.name)}(${ps.join(', ')})${rt}`;
}

function translate(f) {
  const out = []; const decls = [];
  const localTy = {};
  for (const p of f.params) localTy[p.name] = p.type;
  for (const l of f.locals) localTy[l.name] = l.type;
  let tn = 0; let fid = 0;
  const stack = []; // { n, t, mul?: [a, b] }
  const ctl = [{ kind: 'func', label: null, height: 0, results: f.results }];
  let dead = false; let deadDepth = 0;
  const ind = () => '  '.repeat(ctl.length);
  const emit = (s) => out.push(ind() + s);
  const fresh = (t, expr, extra) => { const n = 't' + (tn++); emit(`let ${n}: ${WT[t]} = ${expr};`); stack.push({ n, t, ...(extra || {}) }); return n; };
  const pop = (t) => { const v = stack.pop(); if (!v) refuse('stack underflow in ' + f.name); if (t && v.t !== t) refuse(`type ${v.t} for ${t} in ${f.name}`); return v; };
  const zeroRet = () => (f.results.length === 0 ? 'return;' : f.results.length === 1 ? `return ${zeroOf(f.results[0])};` : `return ${structOf(f.results)}(${f.results.map(zeroOf).join(', ')});`);
  const retVals = (vals) => (f.results.length === 0 ? 'return;' : f.results.length === 1 ? `return ${vals[0]};` : `return ${structOf(f.results)}(${vals.join(', ')});`);
  const frameAt = (tok) => {
    // a depth counts WebAssembly's frames only, not the translator's own wrappers (loopouter, ifwrap, plain)
    if (/^\d+$/.test(tok)) { const real = ctl.filter((c) => c.kind === 'func' || c.kind === 'block' || c.kind === 'loop' || c.kind === 'if'); return real[real.length - 1 - Number(tok)] || refuse('depth ' + tok); }
    const name = tok.startsWith('$') ? tok.slice(1) : tok;
    for (let i = ctl.length - 1; i >= 0; i--) if (ctl[i].label === name) return ctl[i];
    refuse('label ' + tok);
  };
  // copy the top values into a block/if frame's result variables (stack untouched)
  const assignTo = (fr) => {
    const k = fr.results.length;
    for (let i = 0; i < k; i++) { const v = stack[stack.length - k + i]; if (!v) refuse('stack underflow at branch'); emit(`${fr.resVars[i]} = ${v.n};`); }
  };
  const jumpTo = (fr) => {
    if (fr.kind === 'func') { const k = f.results.length; emit(retVals(stack.slice(stack.length - k).map((v) => v.n))); return; }
    if (fr.kind !== 'loop') assignTo(fr);
    emit(`br = ${fr.id}u; break;`);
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
    const id = ++fid;
    const fr = { kind, id, label: lm ? lm[1] : null, height: stack.length, results, resVars: results.map((t, i) => `b${id}_${i}`), hasElse: false };
    fr.resVars.forEach((v, i) => decls.push(`  var ${v}: ${WT[results[i]]};`));
    return fr;
  };
  const closeDispatch = (fr) => {
    // after the wrapper: this frame's number is cleared; another is carried outward if there is a wrapper outside
    // a loop: the frame, then its outer wrapper (loopouter), leave the control stack; the restart is the outer wrapper's
    if (fr.kind === 'loop') { ctl.pop(); emit(`if (br == ${fr.id}u) { br = 0u; continue; }`); emit('break;'); ctl.pop(); emit('}'); }
    else ctl.pop();
    if (fr.kind !== 'loop') emit(`if (br == ${fr.id}u) { br = 0u; }`);
    if (ctl.length > 1) emit('if (br != 0u) { break; }');
  };
  const call = (fn, argv, rt) => fresh(rt, `${fn}(${argv.join(', ')})`);

  for (const ins of f.body) {
    const [op, ...restArr] = ins.split(/\s+/); const rest = restArr.join(' ');
    if (dead) {
      if (op === 'block' || op === 'loop' || op === 'if') { deadDepth++; continue; }
      if (op === 'end' && deadDepth > 0) { deadDepth--; continue; }
      if (op === 'else' && deadDepth > 0) continue;
      if (op !== 'end' && op !== 'else') continue;
    }
    switch (op) {
      case 'local.get': { const n = rest.replace(/^\$/, ''); fresh(localTy[n] || refuse('local ' + n), vname(n)); break; }
      case 'local.set': { const n = rest.replace(/^\$/, ''); emit(`${vname(n)} = ${pop(localTy[n]).n};`); break; }
      case 'local.tee': { const n = rest.replace(/^\$/, ''); const v = stack[stack.length - 1]; if (!v || v.t !== localTy[n]) refuse('tee'); emit(`${vname(n)} = ${v.n};`); break; }
      case 'global.get': {
        const g = globals[rest.replace(/^\$/, '')] || refuse('global ' + rest);
        if (g.mut) refuse('mutable global ' + rest);
        if (g.op === 'f64.const') fresh('f64', u2(f64bits(g.val)));
        else if (g.op === 'i32.const') fresh('i32', `${BigInt.asUintN(32, BigInt(g.val))}u`);
        else if (g.op === 'i64.const') fresh('i64', u2(BigInt.asUintN(64, BigInt(g.val))));
        else refuse('global init ' + g.op);
        break;
      }
      case 'f64.const': fresh('f64', u2(f64bits(rest))); break;
      case 'i32.const': fresh('i32', `${BigInt.asUintN(32, BigInt(rest))}u`); break;
      case 'i64.const': fresh('i64', u2(BigInt.asUintN(64, BigInt(rest)))); break;
      case 'f64.reinterpret_i64': fresh('f64', pop('i64').n); count(op); break;
      case 'i64.reinterpret_f64': fresh('i64', pop('f64').n); count(op); break;
      case 'select': {
        const c = pop('i32'); const b = pop(); const a = pop();
        if (a.t !== b.t) refuse('select types');
        fresh(a.t, `select(${b.n}, ${a.n}, ${c.n} != 0u)`); break; // WGSL: select(false, true, cond)
      }
      case 'drop': pop(); break;
      case 'nop': break;
      case 'block': { const fr = openFrame('block', rest); emit('loop {'); ctl.push(fr); break; }
      case 'loop': { const fr = openFrame('loop', rest); if (fr.results.length) refuse('loop with results'); emit('loop {'); ctl.push({ kind: 'loopouter', id: fr.id }); emit('loop {'); ctl.push(fr); break; }
      case 'if': { const c = pop('i32'); const fr = openFrame('if', rest); fr.height = stack.length; emit('loop {'); ctl.push({ kind: 'ifwrap', id: fr.id }); emit(`if (${c.n} != 0u) {`); ctl.push(fr); break; }
      case 'else': {
        const fr = ctl[ctl.length - 1]; if (fr.kind !== 'if') refuse('else outside if');
        if (!dead) assignTo(fr);
        fr.thenLive = !dead;
        ctl.pop(); emit('} else {'); ctl.push(fr);
        fr.hasElse = true; stack.length = fr.height; dead = false; deadDepth = 0; break;
      }
      case 'end': {
        const fr = ctl[ctl.length - 1];
        if (fr.kind === 'func' || fr.kind === 'loopouter' || fr.kind === 'ifwrap') refuse('stray end in ' + f.name);
        if (!dead) { if (fr.kind !== 'loop') assignTo(fr); }
        // the wrapper's closing break only where the end is reachable (no dead statement for the compiler to warn on)
        const fall = (fr.kind === 'if' && !fr.hasElse) || !dead || (fr.kind === 'if' && fr.thenLive);
        if (fr.kind === 'if') { ctl.pop(); emit('}'); if (fall) emit('break;'); ctl.pop(); emit('}'); ctl.push(fr); closeDispatch(fr); }
        else { if (!dead) emit('break;'); ctl.pop(); emit('}'); ctl.push(fr); closeDispatch(fr); }
        stack.length = fr.height; dead = false; deadDepth = 0;
        fr.results.forEach((t, i) => fresh(t, fr.resVars[i]));
        break;
      }
      case 'br': jumpTo(frameAt(rest)); dead = true; break;
      case 'br_if': { const c = pop('i32'); emit(`if (${c.n} != 0u) {`); ctl.push({ kind: 'plain' }); jumpTo(frameAt(rest)); ctl.pop(); emit('}'); break; }
      case 'br_table': {
        const idx = pop('i32'); const tg = rest.split(/\s+/);
        // targets resolved against the frames as they stand before the if-chain (frameAt counts frames, not braces)
        const frames = tg.map((t) => frameAt(t));
        frames.forEach((fr, i) => {
          emit(i === 0 ? `if (${idx.n} == ${i}u) {` : (i < frames.length - 1 ? `} else if (${idx.n} == ${i}u) {` : '} else {'));
          ctl.push({ kind: 'plain' }); jumpTo(fr); ctl.pop();
        });
        if (frames.length === 1) { /* only a default */ }
        emit('}'); dead = true; break;
      }
      case 'return': { const k = f.results.length; const vals = []; for (let i = k - 1; i >= 0; i--) vals[i] = pop(f.results[i]).n; emit(retVals(vals)); dead = true; break; }
      case 'unreachable': emit(`fl = 1u; ${zeroRet()}`); dead = true; break;
      case 'i32.load': case 'i64.load': case 'f64.load': case 'i64.load8_u':
      case 'i32.store': case 'i64.store': case 'f64.store': case 'f32.store': case 'i32.store8': {
        // amendment 2: the memory map. e = a + o (u32); the guard e >= a, e <= W - w, e a multiple of 4 (amendment 4)
        if (!MEM) refuse(`${ins} (in ${f.name})`);
        const ty = op.slice(0, 3); const st = op.includes('store');
        const w = op.endsWith('8') || op.endsWith('8_u') ? 1 : (ty === 'i32' || ty === 'f32' ? 4 : 8);
        const mo = rest.trim().match(/^(?:offset=(\d+))?\s*(?:align=(\d+))?$/);
        if (!mo) refuse('load/store form ' + ins);
        if (mo[2] !== undefined && !(Number(mo[2]) <= w && [1, 2, 4, 8].includes(Number(mo[2])))) refuse('align ' + ins);
        let off = mo[1] ? Number(mo[1]) : 0;
        if (plant === 'XM-OFF' && f.name === 'step_fine' && op === 'f64.store' && !f.xmOff) { off += 8; f.xmOff = true; }
        const val = st ? pop(op === 'i32.store8' ? 'i32' : ty) : null;
        const a = pop('i32');
        const e = 't' + (tn++); const ix = 't' + (tn++);
        emit(`let ${e}: u32 = ${a.n} + ${off}u;`);
        // amendment 4: e <= W - w, and e a multiple of 4 for 4- and 8-byte accesses (WebAssembly does not trap on alignment)
        emit(`if (!(${e} >= ${a.n} && ${e} <= ${MEM_GUARD - w}u${w > 1 ? ` && (${e} & 3u) == 0u` : ''})) { fl = 1u; ${zeroRet()} }`);
        emit(`let ${ix}: u32 = mb + (${e} >> 2u);`);
        if (op === 'i32.store' || op === 'f32.store') emit(`mem[${ix}] = ${val.n};`);
        else if (op === 'i64.store' || op === 'f64.store') emit(`mem[${ix}] = ${val.n}.x; mem[${ix} + 1u] = ${val.n}.y;`);
        else if (op === 'i32.store8') emit(`mem[${ix}] = (mem[${ix}] & ~(0xffu << ((${e} & 3u) * 8u))) | ((${val.n} & 0xffu) << ((${e} & 3u) * 8u));`);
        else if (op === 'i32.load') fresh('i32', `mem[${ix}]`);
        else if (op === 'i64.load8_u') fresh('i64', `vec2<u32>((mem[${ix}] >> ((${e} & 3u) * 8u)) & 0xffu, 0u)`);
        else fresh(ty, `vec2<u32>(mem[${ix}], mem[${ix} + 1u])`);
        break;
      }
      case 'call': {
        const callee = rest.startsWith('$') ? funcs[rest.slice(1)] : funcByIndex[Number(rest)];
        if (!callee) refuse('call ' + rest);
        const a = callee.params.map(() => null);
        for (let i = callee.params.length - 1; i >= 0; i--) a[i] = pop(callee.params[i].type).n;
        const ex = `${kname(callee.name)}(${a.join(', ')})`;
        if (callee.results.length === 0) emit(`${ex};`);
        else if (callee.results.length === 1) fresh(callee.results[0], ex);
        else { const s = 't' + (tn++); emit(`let ${s} = ${ex};`); callee.results.forEach((t, i) => fresh(t, `${s}.r${i}`)); }
        emit(`if (fl != 0u) { ${zeroRet()} }`);
        break;
      }
      default: {
        const row = TABLE[op];
        if (!row || !row[0]) refuse(`${ins} (in ${f.name})`);
        const [fn, ats, rt, traps] = row;
        if (op.startsWith('f64.') || op === 'f32.demote_f64') count(op);
        const argv = []; for (let i = ats.length - 1; i >= 0; i--) argv[i] = pop(ats[i]);
        if (op === 'f64.add' && plant === 'XP22-W') {
          // the plant: an f64.mul whose result feeds this add directly becomes one fused operation
          const mi = argv.findIndex((v) => v.mul);
          if (mi >= 0) { const m = argv[mi].mul; const other = argv[1 - mi]; fresh('f64', `f64e_fma(${m[0]}, ${m[1]}, ${other.n})`); break; }
        }
        const n = call(fn, argv.map((v) => v.n), rt);
        if (op === 'f64.mul') stack[stack.length - 1].mul = [argv[0].n, argv[1].n];
        if (traps) emit(`if (fl != 0u) { ${zeroRet()} }`);
        void n;
      }
    }
  }
  if (!dead) { const k = f.results.length; const vals = []; for (let i = k - 1; i >= 0; i--) vals[i] = pop(f.results[i]).n; out.push('  ' + retVals(vals)); }
  else if (f.results.length) out.push('  ' + zeroRet()); // WGSL rejects a function whose end it can reach without a return
  if (ctl.length !== 1) refuse('unclosed blocks in ' + f.name);
  return [...decls, ...out];
}

const parts = [
  '// GENERATED by engine/kernel/wgsl/translate_wgsl.mjs from ' + wasmPath.split('/').pop() + '. Do not edit.',
  `// roots: ${roots.join(', ')}; plant: ${plant || 'none'}`,
];
if (MEM) parts.push(`// memory map (SPEC_WGSL amendment 2): instance windows of ${MEM} bytes; mb is the window's first word`,
  '@group(0) @binding(0) var<storage, read_write> mem: array<u32>;', 'var<private> mb: u32;');
const bodies = [];
let statements = 0;
for (const n of order) {
  const f = funcs[n];
  const body = translate(f);
  statements += body.length;
  const pre = f.params.map((p) => `  var ${vname(p.name)}: ${WT[p.type]} = p_${p.name.replace(/[^A-Za-z0-9_]/g, '_')};`);
  const loc = f.locals.map((l) => `  var ${vname(l.name)}: ${WT[l.type] || refuse('local type ' + l.type)};`);
  bodies.push(signature(f) + ' {', '  var br: u32 = 0u;', ...pre, ...loc, ...body, '}');
}
for (const [k, s] of structs) parts.push(`struct ${s} { ${k.split('_').map((t, i) => `r${i}: ${WT[t]}`).join(', ')} }`);
parts.push(...bodies);
for (const r of rootList.split(',')) if (r.startsWith('export:')) {
  const f = funcs[resolveRoot(r)]; const nm = r.slice(7).replace(/[^A-Za-z0-9_]/g, '_');
  const ps = f.params.map((p, i) => `a${i}: ${WT[p.type]}`).join(', ');
  const rt = f.results.length === 1 ? ` -> ${WT[f.results[0]]}` : (f.results.length ? ` -> ${structOf(f.results)}` : '');
  parts.push(`fn export_${nm}(${ps})${rt} { ${f.results.length ? 'return ' : ''}${kname(f.name)}(${f.params.map((_, i) => 'a' + i).join(', ')}); }`);
}
writeFileSync(outPath, parts.join('\n') + '\n');
console.log(`translated ${order.length} functions (${order.join(', ')}), ${statements} statements`);
console.log('f64_counts=' + JSON.stringify(counts));
