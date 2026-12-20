// G-W-ARITH (SPEC_WGSL.md section 5): every operation of f64e.wgsl against the CPU, EXACT, and its plants.
// Referee: WebAssembly in V8 (arith_ref.wat, one-instruction exports on i64 bit patterns, batch loops over memory;
// the truncations one call each, catching the trap); for fma, exact BigInt arithmetic and Rust's f64::mul_add
// (fma_ref/), which must agree with each other. Test sets (a) edges, (a') integer edges, (b) short mantissas,
// (c) cancellation, (d) overflow and underflow, (e) 2^20 uniform random bit patterns, (f) 2^20 random finite values.
// usage: node gate_arith.mjs <outdir> [--plants] [--ops name,...] [--scale k]   (k divides the random set sizes; the
//        certified run is k = 1)
// exit 0: every operation EXACT and (with --plants) every plant convicted; 1 otherwise.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import * as H from './host.mjs';

const args = process.argv.slice(2);
const outDir = args[0] && !args[0].startsWith('--') ? args[0] : join(H.here, 'build/arith');
mkdirSync(outDir, { recursive: true });
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const SCALE = Number(opt('--scale', '1'));
const log = []; const say = (s) => { console.log(s); log.push(s); };

// ---------------------------------------------------------------- the operations (ids as arith_main.wgsl)
// kind: f2 (f64,f64->f64 arithmetic), f1, f3 (fma), fb (bit op, exact bits), fc (compare -> i32), ci32/ci64 (int -> f64),
// t32/t64 (f64 -> int, traps), i64b (i64,i64->i64), i64c (->i32), i64u (unary), i32b, i32c, i32u
const OPS = [
  ['f64.add', 'f2', 'f64.add'], ['f64.sub', 'f2', 'f64.sub'], ['f64.mul', 'f2', 'f64.mul'], ['f64.div', 'f2', 'f64.div'],
  ['f64.sqrt', 'f1', 'f64.sqrt'], ['fma', 'f3', null], ['f64.nearest', 'f1r', 'f64.nearest'], ['f64.floor', 'f1r', 'f64.floor'],
  ['f64.ceil', 'f1r', 'f64.ceil'], ['f64.trunc', 'f1r', 'f64.trunc'], ['f64.abs', 'fb1', 'f64.abs'], ['f64.neg', 'fb1', 'f64.neg'],
  ['f64.copysign', 'fb2', 'f64.copysign'], ['f64.eq', 'fc', 'f64.eq'], ['f64.ne', 'fc', 'f64.ne'], ['f64.lt', 'fc', 'f64.lt'],
  ['f64.le', 'fc', 'f64.le'], ['f64.gt', 'fc', 'f64.gt'], ['f64.ge', 'fc', 'f64.ge'],
  ['f64.convert_i32_s', 'ci32', 'f64.convert_i32_s'], ['f64.convert_i32_u', 'ci32', 'f64.convert_i32_u'],
  ['f64.convert_i64_s', 'ci64', 'f64.convert_i64_s'], ['f64.convert_i64_u', 'ci64', 'f64.convert_i64_u'],
  ['i32.trunc_f64_s', 't32', 'i32.trunc_f64_s'], ['i32.trunc_f64_u', 't32', 'i32.trunc_f64_u'],
  ['i64.trunc_f64_s', 't64', 'i64.trunc_f64_s'], ['i64.trunc_f64_u', 't64', 'i64.trunc_f64_u'],
  ...['add', 'sub', 'mul', 'and', 'or', 'xor', 'shl', 'shr_u', 'shr_s'].map((o) => [`i64.${o}`, 'i64b', `i64.${o}`]),
  ...['eq', 'ne', 'lt_s', 'lt_u', 'le_s', 'le_u', 'gt_s', 'gt_u', 'ge_s', 'ge_u'].map((o) => [`i64.${o}`, 'i64c', `i64.${o}`]),
  ['i64.eqz', 'i64z', 'i64.eqz'], ['i64.extend_i32_s', 'i64x', 'i64.extend_i32_s'], ['i64.extend_i32_u', 'i64x', 'i64.extend_i32_u'],
  ['i32.wrap_i64', 'i64w', 'i32.wrap_i64'],
  ...['add', 'sub', 'mul', 'and', 'or', 'xor', 'shl', 'shr_u', 'shr_s'].map((o) => [`i32.${o}`, 'i32b', `i32.${o}`]),
  ...['eq', 'ne', 'lt_s', 'lt_u', 'le_s', 'le_u', 'gt_s', 'gt_u', 'ge_s', 'ge_u'].map((o) => [`i32.${o}`, 'i32c', `i32.${o}`]),
  ['i32.eqz', 'i32z', 'i32.eqz'],
  // SPEC_WGSL amendment 3: appended, so the earlier ids do not move
  ['f64.min', 'fm', 'f64.min'], ['f64.max', 'fm', 'f64.max'], ['f32.demote_f64', 'dm', 'f32.demote_f64'],
];
const OP_ID = Object.fromEntries(OPS.map((o, i) => [o[0], i]));
// NaN rule (section 1.2): arithmetic results are NaN-checked by (referee NaN) and (device bits = 0x7FF8000000000000)
const ARITH_F = new Set(['f2', 'f1', 'f1r', 'f3', 'ci32', 'ci64', 'fm']);

// ---------------------------------------------------------------- the referee module (written, compared, built)
function refWat() {
  const A = '(i64.load (local.get $p))', B = '(i64.load offset=8 (local.get $p))';
  const F = (x) => `(f64.reinterpret_i64 ${x})`; const W = (x) => `(i32.wrap_i64 ${x})`;
  const L = ['(module', '  (memory (export "memory") 520)'];
  OPS.forEach(([name, kind, ins], id) => {
    if (!ins) return;
    let e;
    switch (kind) {
      case 'f2': case 'fb2': case 'fm': e = `(i64.reinterpret_f64 (${ins} ${F(A)} ${F(B)}))`; break;
      case 'dm': e = `(i64.extend_i32_u (i32.reinterpret_f32 (${ins} ${F(A)})))`; break;
      case 'f1': case 'f1r': case 'fb1': e = `(i64.reinterpret_f64 (${ins} ${F(A)}))`; break;
      case 'fc': e = `(i64.extend_i32_u (${ins} ${F(A)} ${F(B)}))`; break;
      case 'ci32': e = `(i64.reinterpret_f64 (${ins} ${W(A)}))`; break;
      case 'ci64': e = `(i64.reinterpret_f64 (${ins} ${A}))`; break;
      case 'i64b': e = `(${ins} ${A} ${B})`; break;
      case 'i64c': e = `(i64.extend_i32_u (${ins} ${A} ${B}))`; break;
      case 'i64z': e = `(i64.extend_i32_u (${ins} ${A}))`; break;
      case 'i64x': e = `(${ins} ${W(A)})`; break;
      case 'i64w': e = `(i64.extend_i32_u (${ins} ${A}))`; break;
      case 'i32b': case 'i32c': e = `(i64.extend_i32_u (${ins} ${W(A)} ${W(B)}))`; break;
      case 'i32z': e = `(i64.extend_i32_u (${ins} ${W(A)}))`; break;
      case 't32': L.push(`  (func (export "t${id}") (param $x i64) (result i64) (i64.extend_i32_u (${ins} ${F('(local.get $x)')})))`); return;
      case 't64': L.push(`  (func (export "t${id}") (param $x i64) (result i64) (${ins} ${F('(local.get $x)')}))`); return;
      default: throw new Error(kind);
    }
    // r<id>(n, out): case k at 24 k (a, b, c), result k at out + 8 k
    L.push(`  (func (export "r${id}") (param $n i32) (param $out i32) (local $p i32) (local $q i32) (local $k i32)`);
    L.push(`    (block $done (loop $next (br_if $done (i32.ge_u (local.get $k) (local.get $n)))`);
    L.push(`      (local.set $p (i32.mul (local.get $k) (i32.const 24))) (local.set $q (i32.add (local.get $out) (i32.shl (local.get $k) (i32.const 3))))`);
    L.push(`      (i64.store (local.get $q) ${e})`);
    L.push(`      (local.set $k (i32.add (local.get $k) (i32.const 1))) (br $next))))`);
  });
  L.push(')');
  return L.join('\n') + '\n';
}
const watPath = join(H.here, 'arith_ref.wat');
const wat = refWat();
if (readFileSync(watPath, 'utf8') !== wat) { console.error('arith_ref.wat differs from the gate\'s table; regenerate it (--write-ref) and commit'); if (!args.includes('--write-ref')) process.exit(2); writeFileSync(watPath, wat); }
const refWasm = execFileSync('wasm-tools', ['parse', watPath]);
const REF = new WebAssembly.Instance(new WebAssembly.Module(refWasm), {}).exports;

// ---------------------------------------------------------------- generator (xoshiro128**, fixed seed per op and set)
function rng(seed) {
  let a = 0x9e3779b9 ^ seed, b = 0x243f6a88 + seed * 7, c = 0xb7e15162 ^ (seed << 5), d = 0x5be0cd19 + seed;
  const next = () => { const r = Math.imul(((Math.imul(b, 5) << 7) | (Math.imul(b, 5) >>> 25)), 9) >>> 0; const t = b << 9; c ^= a; d ^= b; b ^= c; a ^= d; c ^= t; d = (d << 11) | (d >>> 21); return r; };
  for (let i = 0; i < 16; i++) next();
  return next;
}
const dv = new DataView(new ArrayBuffer(8));
const wordsOf = (x) => { dv.setFloat64(0, x, true); return [dv.getUint32(0, true), dv.getUint32(4, true)]; };
const numOf = (lo, hi) => { dv.setUint32(0, lo, true); dv.setUint32(4, hi, true); return dv.getFloat64(0, true); };
const B64 = (lo, hi) => (BigInt(hi >>> 0) << 32n) | BigInt(lo >>> 0);
const W2 = (b) => [Number(b & 0xffffffffn), Number((b >> 32n) & 0xffffffffn)];
const nextUpW = ([lo, hi]) => W2(BigInt.asUintN(64, B64(lo, hi) + 1n));
const nextDnW = ([lo, hi]) => W2(BigInt.asUintN(64, B64(lo, hi) - 1n));
const negW = ([lo, hi]) => [lo, (hi ^ 0x80000000) >>> 0];

// edge values (words)
const NANS = [[0, 0x7ff80000], [0, 0xfff80000], [1, 0x7ff80000], [1, 0x7ff00000]];
function edgeList() {
  const base = [];
  const pm = (w) => { base.push(w, negW(w)); };
  pm([0, 0]); pm([1, 0]); pm([0xffffffff, 0xfffff]); pm([0, 0x100000]); pm(nextUpW([0, 0x100000])); pm(nextDnW([0, 0x100000]));
  for (const x of [1, 1 - 2 ** -53, 2 ** 52, 2 ** 52 - 0.5, 2 ** 52 - 1.5, 2 ** 53 - 1, 2 ** 53 + 2, 0.5, 1.5, 2.5, 3, 0.1]) pm(wordsOf(x));
  pm(nextUpW(wordsOf(1))); pm(nextDnW(wordsOf(1)));
  pm([0xffffffff, 0x7fefffff]); pm([0, 0x7ff00000]);
  return base;
}
function convEdges() {
  const out = [];
  for (const x of [2 ** 31, 2 ** 31 + 1, -(2 ** 31) - 2 ** -21, -(2 ** 31) - 1, -(2 ** 31), 2 ** 32, 2 ** 63, -(2 ** 63), -(2 ** 63) - 2048, 2 ** 64, -1, -(1 - 2 ** -53), 1 - 2 ** -53, -0.5, 4294967295.5]) {
    const w = wordsOf(x); out.push(w, nextUpW(w), nextDnW(w), negW(w));
  }
  return out;
}
const EDGES = [...edgeList(), ...NANS];
// amendment 3: the binary32 edges, each with its binary64 neighbours and its negation
function demoteEdges() {
  const out = [];
  const F32MAX = (2 - 2 ** -23) * 2 ** 127;
  for (const x of [F32MAX, F32MAX + 2 ** 103, 2 ** 128, 2 ** -126, 2 ** -126 - 2 ** -150, 2 ** -149, 2 ** -150, 3 * 2 ** -150, 1 + 2 ** -24, 1 - 2 ** -25, 1 + 3 * 2 ** -24, 255, 0.5 + 2 ** -25]) {
    const w = wordsOf(x); out.push(w, nextUpW(w), nextDnW(w), negW(w));
  }
  return out;
}
const IEDGES = (() => {
  const v = [0n, 1n, -1n, 0x7fffffffn, -0x80000000n, 0x80000000n, 0xffffffffn, (1n << 31n) + 1n, (1n << 31n) - 1n, (1n << 32n) + 1n, (1n << 32n) - 1n, 1n << 32n,
    (1n << 53n) + 1n, (1n << 53n) - 1n, (1n << 63n) - 1n, -(1n << 63n), 0n - (1n << 53n) - 1n, 31n, 32n, 33n, 63n, 64n, 65n, 2n, 0x123456789abcdefn];
  return v.map((x) => W2(BigInt.asUintN(64, x)));
})();

// operand makers on a generator g
const r32 = (g) => g();
function finite(g, eLo, eHi, sign = true) { // biased exponent in [eLo, eHi] (0 = subnormal)
  const E = eLo + (g() % (eHi - eLo + 1)); const s = sign && (g() & 1) ? 0x80000000 : 0;
  return [g(), (s | (E << 20) | (g() & 0xfffff)) >>> 0];
}
function short(g, E, sign = true) { // 1 to 27 significant bits
  const k = 1 + (g() % 27); const s = sign && (g() & 1) ? 0x80000000 : 0;
  // frac's top (k - 1) bits random, the rest 0
  let fr = (BigInt(g() & 0xfffff) << 32n) | BigInt(g()); fr &= ((1n << 52n) - 1n) ^ ((1n << BigInt(53 - k)) - 1n);
  const [lo, hiF] = W2(fr);
  return [lo, (s | (E << 20) | hiF) >>> 0];
}
const clampE = (E) => Math.max(1, Math.min(2046, E));

// the cases of one operation: Uint32Array of 6 per case; also the count per set
function casesOf(name, kind, id) {
  const sets = {}; const list = [];
  const put = (set, a, b = [0, 0], c = [0, 0]) => { list.push(a[0], a[1], b[0], b[1], c[0], c[1]); sets[set] = (sets[set] || 0) + 1; };
  const NR = Math.floor((1 << 20) / SCALE); const NS = Math.floor((1 << 18) / SCALE);
  const g = rng(1000 + id);
  const fl = ['f2', 'f1', 'f1r', 'f3', 'fb1', 'fb2', 'fc', 't32', 't64', 'fm', 'dm'].includes(kind);
  const two = ['f2', 'fb2', 'fc', 'fm'].includes(kind); const one = ['f1', 'f1r', 'fb1', 't32', 't64', 'dm'].includes(kind);
  if (fl) {
    const E = kind === 't32' || kind === 't64' ? [...EDGES, ...convEdges()] : (kind === 'f1r' ? [...EDGES, ...convEdges()] : (kind === 'dm' ? [...EDGES, ...demoteEdges()] : EDGES));
    if (two) for (const a of E) for (const b of E) put('a', a, b);
    else if (one) for (const a of E) put('a', a);
    else { const R = EDGES.filter((_, i) => i % 2 === 0 || i < 6); for (const a of R) for (const b of R) for (const c of R) put('a', a, b, c); }
    // (b) short mantissas
    for (let i = 0; i < NS; i++) {
      if (kind === 'dm') { const k = 1 + (g() % 30); const E = 1023 - 160 + (g() % 291); const sg = (g() & 1) ? 0x80000000 : 0;
        let fr = (BigInt(g() & 0xfffff) << 32n) | BigInt(g()); fr &= ((1n << 52n) - 1n) ^ ((1n << BigInt(53 - k)) - 1n);
        const [lo, hiF] = W2(fr); put('b', [lo, (sg | (E << 20) | hiF) >>> 0]); continue; }
      if (kind === 'f2' || kind === 'fc' || kind === 'fb2' || kind === 'fm') {
        const Ea = 1 + (g() % 2046); const d = (g() % 61) - 30;
        const a = short(g, Ea); const b = short(g, (name === 'f64.add' || name === 'f64.sub' || kind === 'fc') ? clampE(Ea + d) : 1 + (g() % 2046));
        put('b', a, b);
      } else if (kind === 'f3') {
        const a = short(g, 900 + (g() % 248)); const b = short(g, 900 + (g() % 248));
        const ep = ((a[1] >>> 20) & 0x7ff) + ((b[1] >>> 20) & 0x7ff) - 1023;
        put('b', a, b, short(g, clampE(ep + (g() % 121) - 60)));
      } else if (kind === 'f1r' || kind === 't32' || kind === 't64') put('b', short(g, 1023 - 2 + (g() % 70)));
      else put('b', short(g, 1 + (g() % 2046)));
    }
    // (c) cancellation
    if (name === 'f64.add' || name === 'f64.sub' || kind === 'f3') {
      for (let i = 0; i < NS; i++) {
        const d = g() % 61; const delta = (BigInt(g()) << 32n | BigInt(g())) & ((1n << BigInt(d)) - 1n);
        if (kind === 'f3') {
          const a = finite(g, 700, 1300); const b = finite(g, 700, 1300);
          const p = numOf(...a) * numOf(...b); const pw = wordsOf(-p);
          const cb = BigInt.asUintN(64, B64(...pw) + ((g() & 1) ? delta : -delta));
          put('c', a, b, W2(cb));
        } else {
          const a = finite(g, 1, 2046);
          const bb = BigInt.asUintN(64, B64(...a) + ((g() & 1) ? delta : -delta));
          const b = W2(bb); put('c', a, name === 'f64.add' ? negW(b) : b);
        }
      }
    }
    // (d) overflow and underflow
    if (kind === 'dm') {
      for (let i = 0; i < NS; i++) { const t = g() % 3; const E = [1151, 897, 874][t] + (g() % 129) - 64; put('d', finite(g, E, E)); }
    }
    if (kind === 'f2' || kind === 'f3' || kind === 'f1') {
      for (let i = 0; i < NS; i++) {
        const t = g() % 3; // 0 near 2^1024, 1 near 2^-1022, 2 near 2^-1074
        const target = [2047, 1, -52][t] + (g() % 129) - 64; // biased exponent of the result
        let a, b, c = [0, 0];
        if (name === 'f64.add' || name === 'f64.sub') { const lo = t === 0 ? 2040 : 0; const hi = t === 0 ? 2046 : 2; a = finite(g, lo, hi); b = finite(g, lo, hi); }
        else if (name === 'f64.mul' || kind === 'f3') { const Ea = 1 + (g() % 2046); const Eb = target - Ea + 1023; if (Eb < 1 || Eb > 2046) { i--; continue; } a = (g() & 1) ? short(g, Ea) : finite(g, Ea, Ea); b = (g() & 1) ? short(g, Eb) : finite(g, Eb, Eb); if (kind === 'f3') c = (g() & 1) ? [0, 0] : finite(g, 0, Math.max(0, Math.min(2046, target))); }
        else if (name === 'f64.div') { const Eb = 1 + (g() % 2046); const Ea = target + Eb - 1023; if (Ea < 1 || Ea > 2046) { i--; continue; } a = (g() & 1) ? short(g, Ea) : finite(g, Ea, Ea); b = (g() & 1) ? short(g, Eb) : finite(g, Eb, Eb); }
        else { a = finite(g, 0, 0, false); b = [0, 0]; }
        put('d', a, b, c);
      }
    }
    // (e) uniform random bit patterns
    for (let i = 0; i < NR; i++) put('e', [g(), g()], two || kind === 'f3' ? [g(), g()] : [0, 0], kind === 'f3' ? [g(), g()] : [0, 0]);
    // (f) random finite values
    for (let i = 0; i < NR; i++) {
      if (kind === 'dm') put('f', finite(g, 1023 - 160, 1023 + 130));
      else if (name === 'f64.add' || name === 'f64.sub' || kind === 'fc' || kind === 'fb2' || kind === 'fm') { const a = finite(g, 0, 2046); const Ea = (a[1] >>> 20) & 0x7ff; put('f', a, finite(g, clampE(Ea - 32), clampE(Ea + 32))); }
      else if (kind === 'f3') { const a = finite(g, 0, 2046); const b = finite(g, 0, 2046); const ep = ((a[1] >>> 20) & 0x7ff) + ((b[1] >>> 20) & 0x7ff) - 1023; put('f', a, b, finite(g, clampE(ep - 64), clampE(ep + 64))); }
      else if (kind === 'f1r' || kind === 't32' || kind === 't64') put('f', finite(g, 1000, 1090));
      else put('f', finite(g, 0, 2046), two ? finite(g, 0, 2046) : [0, 0]);
    }
  } else {
    // integer operands: (a') integer edges, all pairs; 2^20 random; 2^18 short magnitudes (for the conversions, the rounding)
    const bin = ['i64b', 'i64c', 'i32b', 'i32c'].includes(kind);
    if (bin) for (const a of IEDGES) for (const b of IEDGES) put("a'", a, b);
    else for (const a of IEDGES) put("a'", a);
    for (let i = 0; i < NR; i++) put('e', [g(), g()], [g(), g()]);
    for (let i = 0; i < NS; i++) {
      const k = g() % 64; let v = (BigInt(g()) << 32n | BigInt(g())) & ((1n << BigInt(k + 1)) - 1n);
      if (g() & 1) v = BigInt.asUintN(64, -v);
      const k2 = g() % 70; put('b', W2(v), [k2, 0]);
    }
  }
  return { cases: new Uint32Array(list), sets };
}

// ---------------------------------------------------------------- referees
const CH = 1 << 20; // cases per chunk in the referee's memory
function referee(id, kind, cases) {
  const n = cases.length / 6; const out = new BigUint64Array(n); const trap = new Uint8Array(n);
  if (kind === 't32' || kind === 't64') {
    const f = REF['t' + id];
    for (let k = 0; k < n; k++) {
      try { out[k] = BigInt.asUintN(64, f(BigInt.asIntN(64, B64(cases[6 * k], cases[6 * k + 1])))); } catch (e) { if (!(e instanceof WebAssembly.RuntimeError)) throw e; trap[k] = 1; }
    }
    return { out, trap };
  }
  const mem = new Uint32Array(REF.memory.buffer); const f = REF['r' + id];
  for (let s = 0; s < n; s += CH) {
    const m = Math.min(CH, n - s);
    mem.set(cases.subarray(6 * s, 6 * (s + m)), 0);
    const OUT = CH * 24; f(m, OUT);
    out.set(new BigUint64Array(REF.memory.buffer, OUT, m), s);
  }
  return { out, trap };
}
// exact rational fma in BigInt, rounded once (independent of every other code here)
function bigOf(lo, hi) { // finite: [sign, mantissa, exponent of the last bit]
  const E = (hi >>> 20) & 0x7ff; const s = hi >>> 31; const fr = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo >>> 0);
  return E === 0 ? [s, fr, -1074] : [s, fr | (1n << 52n), E - 1075];
}
function roundBig(N, e) { // N * 2^e, N != 0 (signed BigInt) -> 64 bits
  const s = N < 0n ? 1n : 0n; let M = N < 0n ? -N : N;
  const L = M.toString(2).length; let q = Math.max(e + L - 53, -1074);
  if (q <= e) M <<= BigInt(e - q);
  else {
    const sh = BigInt(q - e); const rem = M & ((1n << sh) - 1n); const half = 1n << (sh - 1n); M >>= sh;
    if (rem > half || (rem === half && (M & 1n))) M += 1n;
    if (M === (1n << 53n)) { M >>= 1n; q += 1; }
  }
  if (M < (1n << 52n)) return (s << 63n) | M; // subnormal (q = -1074) or zero
  const E = q + 1075; if (E > 2046) return (s << 63n) | 0x7ff0000000000000n;
  return (s << 63n) | (BigInt(E) << 52n) | (M - (1n << 52n));
}
function fmaBig(a, b, c) {
  const NAN = 0x7ff8000000000000n;
  const cls = ([lo, hi]) => { const E = (hi >>> 20) & 0x7ff; const z = ((hi & 0xfffff) | lo) === 0; return E === 0x7ff ? (z ? 'inf' : 'nan') : (E === 0 && z ? 'zero' : 'fin'); };
  const [ka, kb, kc] = [cls(a), cls(b), cls(c)]; const sa = a[1] >>> 31, sb = b[1] >>> 31, sc = c[1] >>> 31; const sp = sa ^ sb;
  if (ka === 'nan' || kb === 'nan' || kc === 'nan') return NAN;
  if (ka === 'inf' || kb === 'inf') { if (ka === 'zero' || kb === 'zero') return NAN; if (kc === 'inf' && sc !== sp) return NAN; return (BigInt(sp) << 63n) | 0x7ff0000000000000n; }
  if (kc === 'inf') return B64(...c);
  if (ka === 'zero' || kb === 'zero') { if (kc === 'zero') return BigInt(sp & sc) << 63n; return B64(...c); }
  const [, ma, ea] = bigOf(...a); const [, mb, eb] = bigOf(...b);
  let P = ma * mb; if (sp) P = -P; const ep = ea + eb;
  if (kc === 'zero') return roundBig(P, ep);
  const [, mc0, ec] = bigOf(...c); const mc = sc ? -mc0 : mc0;
  const e = Math.min(ep, ec); const S = (P << BigInt(ep - e)) + (mc << BigInt(ec - e));
  if (S === 0n) return 0n;
  return roundBig(S, e);
}
function fmaReferee(cases) {
  const n = cases.length / 6; const big = new BigUint64Array(n);
  const tri = new BigUint64Array(3 * n);
  for (let k = 0; k < n; k++) {
    const a = [cases[6 * k], cases[6 * k + 1]], b = [cases[6 * k + 2], cases[6 * k + 3]], c = [cases[6 * k + 4], cases[6 * k + 5]];
    big[k] = fmaBig(a, b, c); tri[3 * k] = B64(...a); tri[3 * k + 1] = B64(...b); tri[3 * k + 2] = B64(...c);
  }
  const tdir = process.env.WGSL_FMA_IO || '/Users/macmini/CIRISHolon-wt/wgsl-target/fma_io'; mkdirSync(tdir, { recursive: true });
  const ip = join(tdir, 'in.bin'), op = join(tdir, 'out.bin');
  writeFileSync(ip, Buffer.from(tri.buffer));
  execFileSync(process.env.WGSL_FMA_REF || '/Users/macmini/CIRISHolon-wt/wgsl-target/release/wgsl-fma-ref', [ip, op]);
  const rust = new BigUint64Array(new Uint8Array(readFileSync(op)).buffer);
  rmSync(tdir, { recursive: true });
  let disagree = 0; let first = null;
  for (let k = 0; k < n; k++) if (big[k] !== rust[k]) { disagree++; if (!first) first = k; }
  return { out: big, trap: new Uint8Array(n), disagree, first };
}

// ---------------------------------------------------------------- the device
const lib = readFileSync(join(H.here, 'f64e.wgsl'), 'utf8'); const main = readFileSync(join(H.here, 'arith_main.wgsl'), 'utf8');
const plantLib = (p) => { const t = lib.replace('const PLANT: u32 = 0u;', `const PLANT: u32 = ${p}u;`); if (p && t === lib) throw new Error('plant hook'); return t; };
const { dev, info } = await H.device();
const pipes = {};
async function devRun(plant, id, cases) {
  if (!pipes[plant]) pipes[plant] = await H.pipeline(dev, plantLib(plant) + main);
  const n = cases.length / 6; const cb = H.storage(dev, cases); const rb = H.storage(dev, n * 12);
  const ms = await H.dispatch(dev, pipes[plant], [cb, rb], [{ groups: Math.min(65535, Math.ceil(n / 256)), uniforms: [id, n, 0, 0] }], 2);
  const r = new Uint32Array((await H.readback(dev, rb, n * 12)).buffer); cb.destroy(); rb.destroy();
  return { r, ms };
}
const NANB = 0x7ff8000000000000n;
function isNaNBits(b) { return ((b >> 52n) & 0x7ffn) === 0x7ffn && (b & 0xfffffffffffffn) !== 0n; }
function compare(kind, cases, ref, d) {
  const n = cases.length / 6; let diffs = 0; let first = null;
  const intOut = !['f2', 'f1', 'f1r', 'f3', 'fb1', 'fb2', 'fm', 'ci32', 'ci64', 'i64b', 'i64x', 't64'].includes(kind);
  for (let k = 0; k < n; k++) {
    const dbits = B64(d.r[3 * k], d.r[3 * k + 1]); const dfl = d.r[3 * k + 2]; const rb = ref.out[k]; const rt = ref.trap[k];
    let ok;
    if (rt || dfl) ok = !!rt === !!dfl && (rt ? true : dbits === rb);
    else if (ARITH_F.has(kind) && isNaNBits(rb)) ok = dbits === NANB;
    else if (kind === 'dm' && (rb & 0x7f800000n) === 0x7f800000n && (rb & 0x7fffffn) !== 0n) ok = dbits === 0x7fc00000n; // a binary32 NaN by class
    else if (intOut) ok = dbits === (rb & 0xffffffffn) && d.r[3 * k + 1] === 0;
    else ok = dbits === rb;
    if (!ok) { diffs++; if (!first) first = { k, a: B64(cases[6 * k], cases[6 * k + 1]).toString(16), b: B64(cases[6 * k + 2], cases[6 * k + 3]).toString(16), c: B64(cases[6 * k + 4], cases[6 * k + 5]).toString(16), ref: rt ? 'trap' : rb.toString(16), dev: dfl ? 'trap' : dbits.toString(16) }; }
  }
  return { diffs, first };
}

// ---------------------------------------------------------------- run
const PLANTS = { 'PA-TIE': [1, ['f64.add', 'f64.sub', 'f64.mul', 'f64.div', 'fma', 'f64.convert_i64_s']], 'PA-FTZ': [2, ['f64.add', 'f64.mul', 'f64.div', 'fma']],
  'PA-STICKY': [3, ['f64.add', 'f64.sub', 'f64.mul', 'fma']], 'PA-DIV': [4, ['f64.div']], 'PA-SQRT': [5, ['f64.sqrt']], 'PA-ZERO': [6, ['f64.add', 'f64.sub']],
  'PA-NEAR': [7, ['f64.nearest']], 'PA-FMA': [8, ['fma']], 'PA-TRUNC': [9, ['i32.trunc_f64_s']], 'PA-I64': [10, ['i64.mul']],
  'PA-SHIFT': [11, ['i64.shl', 'i64.shr_u', 'i64.shr_s']], 'PA-CMP': [12, ['f64.lt']],
  'PA-DEMOTE': [13, ['f32.demote_f64']], 'PA-MINZ': [14, ['f64.min', 'f64.max']] }; // the last two: amendment 3
const only = opt('--ops', null)?.split(',');
const record = { gate: 'G-W-ARITH', date: new Date().toISOString(), adapter: info, node: process.version, wasm_tools: execFileSync('wasm-tools', ['--version']).toString().trim(),
  f64e_sha256: H.sha256(lib), arith_main_sha256: H.sha256(main), arith_ref_wat_sha256: H.sha256(wat), scale: SCALE, ops: {}, plants: {} };
say(`G-W-ARITH on ${info.device} (${info.description}), Dawn npm ${info.dawn_npm}, f64e.wgsl ${record.f64e_sha256.slice(0, 16)}, scale ${SCALE}`);
let green = true; let total = 0;
const wantPlants = args.includes('--plants');
for (const [name, kind] of OPS) {
  if (only && !only.includes(name)) continue;
  const id = OP_ID[name];
  const { cases, sets } = casesOf(name, kind, id);
  const n = cases.length / 6; total += n;
  const t0 = performance.now();
  const ref = kind === 'f3' ? fmaReferee(cases) : referee(id, kind, cases);
  const tr = performance.now() - t0;
  if (ref.disagree) { say(`${name}: the two fma referees disagree on ${ref.disagree} cases (first ${ref.first}); gate stopped`); process.exit(1); }
  const d = await devRun(0, id, cases);
  const c = compare(kind, cases, ref, d);
  const traps = ref.trap.reduce((a, v) => a + v, 0);
  green = green && c.diffs === 0;
  record.ops[name] = { n, sets, traps, diffs: c.diffs, first: c.first, device_ms: +d.ms.toFixed(1), referee_ms: +tr.toFixed(1), fma_referees_agree: kind === 'f3' ? n : undefined };
  say(`${name.padEnd(18)} ${String(n).padStart(8)} cases ${JSON.stringify(sets)}${traps ? ` traps ${traps}` : ''}${kind === 'f3' ? ' (BigInt = mul_add on all)' : ''}: ${c.diffs} differ ${c.diffs ? 'RED first ' + JSON.stringify(c.first) : 'EXACT'}`);
  if (wantPlants) {
    for (const [pn, [pid, pops]] of Object.entries(PLANTS)) {
      if (!pops.includes(name)) continue;
      const pd = compare(kind, cases, ref, await devRun(pid, id, cases));
      record.plants[pn] = record.plants[pn] || {}; record.plants[pn][name] = pd.diffs;
      say(`   plant ${pn} on ${name}: ${pd.diffs} differ`);
    }
  }
}
if (wantPlants) {
  for (const [pn, [, pops]] of Object.entries(PLANTS)) {
    const hits = record.plants[pn] || {}; const conv = pops.filter((o) => (!only || only.includes(o))).every((o) => hits[o] > 0);
    record.plants[pn] = { ...hits, convicted: conv }; green = green && conv;
    say(`plant ${pn}: ${conv ? 'CONVICTED' : 'MISSED'} ${JSON.stringify(hits)}`);
  }
}
record.total_cases = total; record.verdict = green ? 'GREEN' : 'RED';
say(`G-W-ARITH ${record.verdict}: ${total} cases over ${Object.keys(record.ops).length} operations`);
writeFileSync(join(outDir, 'arith_record.json'), JSON.stringify(record, null, 1));
writeFileSync(join(outDir, 'arith_record.txt'), log.join('\n') + '\n');
process.exit(green ? 0 : 1);
