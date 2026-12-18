// The HAND-1 stage A2 kernel gate (SPEC_HAND1_READ.md section 7): the read inside light's loop at one point.
// Bit for bit against pins_hand1_read.json (written by holon-kernel-ref examples/pin_hand1_read.rs): every call of
// h1_read_eval_args and h1_pair_sum in the pins, the refusals, the special points; HAND3_STAKE.md's pointwise gates
// G-R1, G-R2, G-R3 read on the kernel; the plants P-R1, P-R1b, P-R2, P-R2b (kernel), P-R3 (this gate's own sum cut at
// 10 beats) and P-A2 (one pinned output with its lowest bit changed). Pointwise only: no integral is taken.
// usage: node gate_hand1_read.mjs [path/to/kernel.wasm]
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const wasmPath = args.find((a) => !a.startsWith('--') && a.endsWith('.wasm')) ?? join(here, 'kernel.wasm');
const pinsRaw = readFileSync(join(here, 'pins_hand1_read.json'));
const pins = JSON.parse(pinsRaw.toString('utf8'));
const pinsSha = createHash('sha256').update(pinsRaw).digest('hex');
const wantSha = readFileSync(join(here, 'pins_hand1_read.sha256'), 'utf8').split(/\s+/)[0];

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
const bits = (x) => { ff[0] = x; return bb[0]; };

let red = 0;
const say = (name, ok, text) => { if (!ok) red++; console.log(`${name}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

say('A2G0 pins', pinsSha === wantSha, `sha256 ${pinsSha.slice(0, 16)}.. against pins_hand1_read.sha256`);

let module, inst;
try {
  module = new WebAssembly.Module(readFileSync(wasmPath));
  inst = await WebAssembly.instantiate(module, {});
} catch (e) {
  console.log(`A2G1 regime: FAIL (instantiate with empty imports: ${e.message})`);
  process.exit(1);
}
const X = inst.exports;
const REQUIRED = ['memory', 'h1_init', 'h1_in_ptr', 'h1_out_ptr', 'h1_refusals', 'h1_eval', 'h1_eval_args', 'h1_pair_sum', 'h1_read_eval_args'];
const missing = REQUIRED.filter((n) => !(n in X));
const imports = WebAssembly.Module.imports(module).length;
const pagesBefore = X.memory.buffer.byteLength / 65536;
if (missing.length) {
  console.log(`A2G1 regime: FAIL (missing exports ${missing.join(', ')})`);
  process.exit(1);
}
const OUT = X.h1_out_ptr();
const dv = new DataView(X.memory.buffer);
const out = () => [dv.getFloat64(OUT, true), dv.getFloat64(OUT + 8, true)];
X.h1_init();

// an eval row: [list, field, plants, q0, q1, q2, k0, k1, k2, delta, eps, weight, rplants, rc, re, im]
const callEval = (r) => {
  const rc = X.h1_read_eval_args(r[0], r[1], r[2], F(r[3]), F(r[4]), F(r[5]), F(r[6]), F(r[7]), F(r[8]), F(r[9]), F(r[10]), r[11], r[12]);
  return [rc, ...out()];
};
// a sum row: [phi1, phi2, eps, zre, zim, weight, rplants, rc, re, im]
const callSum = (r) => {
  const rc = X.h1_pair_sum(F(r[0]), F(r[1]), F(r[2]), F(r[3]), F(r[4]), r[5], r[6]);
  return [rc, ...out()];
};
const same = (got, r, at) => got[0] === r[at] && bits(got[1]) === BigInt(r[at + 1]) && bits(got[2]) === BigInt(r[at + 2]);
const replay = (rows, call, at) => { let d = 0; for (const r of rows) if (!same(call(r), r, at)) d++; return d; };
const hyp = (a, b) => Math.hypot(a, b);

// ---- bit for bit: every pinned call
const sets = [['points', callEval, 13], ['special', callEval, 13], ['gr1', callEval, 13], ['plants', callEval, 13], ['pr2b', callEval, 13],
  ['sums', callSum, 7], ['gr2', callSum, 7], ['gr3', callSum, 7], ['pr1b', callSum, 7]];
let total = 0, differ = 0, notFinite = 0;
for (const [name, call, at] of sets) {
  const d = replay(pins[name], call, at);
  total += pins[name].length;
  differ += d;
  notFinite += pins[name].filter((r) => r[at] === 2).length;
  say(`A2G2 ${name}`, d === 0, `${pins[name].length} calls, ${d} differing`);
}
say('A2G2 all', differ === 0, `${total} calls bit for bit, ${differ} differing; ${notFinite} of them return 2 (not finite) on both sides`);

// ---- refusals, in order after h1_init
X.h1_init();
let bad = 0;
for (const r of pins.refuse) {
  const rc = X.h1_read_eval_args(r[0], r[1], r[2], F(r[3]), F(r[4]), F(r[5]), F(r[6]), F(r[7]), F(r[8]), F(r[9]), F(r[10]), r[11], r[12]);
  const o = out();
  if (rc !== r[13] || X.h1_refusals() !== r[14] || bits(o[0]) !== 0n || bits(o[1]) !== 0n) bad++;
}
say('A2G3 refusals of the integrand', bad === 0, `${pins.refuse.length} calls, ${bad} wrong`);
X.h1_init();
bad = 0;
for (const r of pins.sum_refuse) {
  const rc = X.h1_pair_sum(F(r[0]), F(r[1]), F(r[2]), F(r[3]), F(r[4]), r[5], r[6]);
  const o = out();
  if (rc !== r[7] || X.h1_refusals() !== r[8] || bits(o[0]) !== 0n || bits(o[1]) !== 0n) bad++;
}
say('A2G3 refusals of the sum', bad === 0, `${pins.sum_refuse.length} calls, ${bad} wrong`);
X.h1_init();

// ---- G-R1: with delta = 0 the kernel's read is HAND-1's integrand (h = 0 and h = 0.02), and P-R1 breaks it
for (const weight of [0, 1]) {
  let worst = 0, planted = 0, n = 0;
  for (const r of pins.gr1) {
    if (r[11] !== weight) continue;
    const rc = X.h1_eval_args(r[0], r[1], r[2], F(r[3]), F(r[4]), F(r[5]), F(r[6]), F(r[7]), F(r[8]));
    const b = out();
    const g = callEval(r);
    if (rc !== 1 || g[0] !== 1) { worst = Infinity; continue; }
    const d = hyp(g[1] - b[0], g[2] - b[1]) / (1 + hyp(b[0], b[1]));
    if (r[12] === 0) { worst = Math.max(worst, d); n++; } else planted = Math.max(planted, d);
  }
  say(`G-R1 weight ${weight}`, worst <= 1e-13, `read off against HAND-1's integrand on the kernel, ${n} points on the beat: largest difference over 1 + |value| ${worst.toExponential(3)} (bar 1e-13)`);
  say(`P-R1 weight ${weight}`, planted > 1e-3, `the same with the sum's first term scaled: ${planted.toExponential(3)} (must exceed 1e-3)`);
}

// ---- G-R2: two unturned things keep everything, S = 1 / (1 - z); P-R2 breaks it
for (const weight of [0, 1]) {
  let worst = 0, planted = 0;
  for (const r of pins.gr2) {
    if (r[5] !== weight) continue;
    const g = callSum(r);
    const [zr, zi] = [F(r[3]), F(r[4])];
    const nn = (1 - zr) * (1 - zr) + zi * zi;
    const d = hyp(g[1] - (1 - zr) / nn, g[2] - zi / nn);
    if (r[6] === 0) worst = Math.max(worst, d); else planted = Math.max(planted, d);
  }
  say(`G-R2 weight ${weight}`, worst <= 1e-12, `two unturned things, 20 read strengths: |S - 1 / (1 - z)| at most ${worst.toExponential(3)} (bar 1e-12)`);
  say(`P-R2 weight ${weight}`, planted > 1e-2, `the same with the keep applied along n as well: ${planted.toExponential(3)} (must exceed 1e-2)`);
}

// ---- G-R3: the closed form against the beats summed here; P-R3 cuts the sum at 10 beats
const N = [Math.sin(Math.PI / 3), 0, Math.cos(Math.PI / 3)];
const beat = (phi, eps) => {
  const [c, s] = [Math.cos(phi), Math.sin(phi)];
  const rz = [[c, -s, 0], [s, c, 0], [0, 0, 1]];
  const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let l = 0; l < 3; l++) m[i][j] += ((1 - eps) * N[i] * N[l] + (i === l ? eps : 0)) * rz[l][j];
  return m;
};
const ap = (m, v) => [0, 1, 2].map((a) => m[a][0] * v[0] + m[a][1] * v[1] + m[a][2] * v[2]);
const dot = (v) => N[0] * v[0] + N[1] * v[1] + N[2] * v[2];
const summed = (r, beats) => {
  const [p1, p2, eps, zr, zi, weight] = [F(r[0]), F(r[1]), F(r[2]), F(r[3]), F(r[4]), r[5]];
  const [m1, m2] = [beat(p1, eps), beat(p2, eps)];
  let [v1, v2, tr, ti, sr, si] = [N, N, 1, 0, 0, 0];
  for (let t = 0; t < beats; t++) {
    const w = weight === 0 ? dot(v1) * dot(v2) : dot(v1);
    sr += tr * w; si += ti * w;
    v1 = ap(m1, v1); v2 = ap(m2, v2);
    [tr, ti] = [tr * zr - ti * zi, tr * zi + ti * zr];
  }
  return [sr, si];
};
for (const weight of [0, 1]) {
  let worst = 0, cut = 0;
  for (const r of pins.gr3) {
    if (r[5] !== weight) continue;
    const g = callSum(r);
    const a = summed(r, 4000), b = summed(r, 10);
    worst = Math.max(worst, hyp(g[1] - a[0], g[2] - a[1]));
    cut = Math.max(cut, hyp(g[1] - b[0], g[2] - b[1]));
  }
  say(`G-R3 weight ${weight}`, worst <= 1e-9, `the closed form against 4,000 beats summed, 10 cases: largest difference ${worst.toExponential(3)} (bar 1e-9)`);
  say(`P-R3 weight ${weight}`, cut > 1e-2, `the same against 10 beats: ${cut.toExponential(3)} (must exceed 1e-2)`);
}

// ---- P-R1b: the hole's turn used for both things, at the stake's point (rows come in pairs: the two turns, the hole's for both)
for (let w = 0; w < 2; w++) {
  const a = callSum(pins.pr1b[2 * w]), b = callSum(pins.pr1b[2 * w + 1]);
  const d = hyp(a[1] - b[1], a[2] - b[2]);
  say(`P-R1b weight ${w}`, d > 1e-4, `S at k = (0.3, -0.7, 1.1), q = (0.4, 0, 0), h = 0.02, delta = 0.03 moves by ${d.toExponential(3)} (must exceed 1e-4)`);
}

// ---- P-R2b: the read's axis put along z, at 20 points (rows come in pairs: unplanted, planted)
for (const weight of [0, 1]) {
  let lo = Infinity, hi = 0, over = 0, n = 0;
  for (let i = 0; i < pins.pr2b.length; i += 2) {
    if (pins.pr2b[i][11] !== weight) continue;
    const a = callEval(pins.pr2b[i]), b = callEval(pins.pr2b[i + 1]);
    const d = hyp(a[1] - b[1], a[2] - b[2]);
    lo = Math.min(lo, d); hi = Math.max(hi, d); n++;
    if (d > 1e-4) over++;
  }
  say(`P-R2b weight ${weight}`, hi > 1e-4, `the read's axis along z at ${n} points with h = 0.02, delta = 0.03: ${over} of ${n} move by more than 1e-4, smallest ${lo.toExponential(3)}, largest ${hi.toExponential(3)} (must exceed 1e-4)`);
}

// ---- the plant bits on 240 points: the kernel equals the referee with the bit (A2G2 plants), and the bit changes the value
for (const [bit, name] of [[1, 'P-R1'], [2, 'P-R1b'], [4, 'P-R2'], [8, 'P-R2b']]) {
  let moved = 0, n = 0;
  for (let i = 0; i < pins.plants.length; i += 5) {
    const base = pins.plants[i];
    const pl = pins.plants.slice(i, i + 5).find((r) => r[12] === bit);
    n++;
    if (base[14] !== pl[14] || base[15] !== pl[15]) moved++;
  }
  say(`A2G4 ${name} bit`, moved >= 1, `${moved} of ${n} points change under the bit`);
}

// ---- P-A2: one pinned output with its lowest bit changed turns the comparison red
{
  const r = pins.points[4242].slice();
  r[14] = '0x' + (BigInt(r[14]) ^ 1n).toString(16).padStart(16, '0');
  const d = replay([r], callEval, 13);
  say('P-A2', d === 1, `a pinned output with its lowest bit changed: ${d} differing (must be 1)`);
}

const pagesAfter = X.memory.buffer.byteLength / 65536;
say('A2G1 regime', imports === 0 && pagesBefore === 1786 && pagesAfter === 1786, `${imports} imports, ${pagesBefore} pages before and ${pagesAfter} after`);
console.log(red === 0 ? 'STAGE A2 GATE: GREEN' : `STAGE A2 GATE: RED (${red} failing)`);
process.exit(red === 0 ? 0 : 1);
