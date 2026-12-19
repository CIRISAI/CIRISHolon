// psl_gates.mjs (SPEC_PARTNER_SPEED_L section 4): tier PSL's gates on the kernel, through its exports, on the processor.
//   node psl_gates.mjs [kernel_psl.wasm] [pins_psl.json]
// G-BIT and P-BIT (the kernel's raw f64 words against the referee's pins), G-K0 and P-K0, G-CHARGE and P-CHARGE (beside it,
// deciding nothing: W0^dagger OUT_0 = -i c_w 1, c_w = 3), G-WARD and P-WARD. F3 at lambda = 1. One line per gate.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(HERE, 'kernel_psl.wasm');
const pinsPath = process.argv[3] ?? join(HERE, 'pins_psl.json');
const { instance } = await WebAssembly.instantiate(readFileSync(wasmPath), {});
const X = instance.exports;
X.psl_init();
const OUT = X.psl_out_ptr(), MATS = X.psl_mats_ptr(), PEN = X.psl_pen_ptr();
const dv = () => new DataView(X.memory.buffer);
const f64 = (p, i) => dv().getFloat64(p + 8 * i, true);
const bits = (p, i) => dv().getBigUint64(p + 8 * i, true);
const hexF = (h) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + h)); return d.getFloat64(0); };
const FORM = 3, LAM = 1.0;
const SELP_PK0 = 0x01, SELP_PCHARGE = 0x02, PLANT_PW2 = 0x01;

// x = (1103515245 x + 12345) mod 2^31, u = x / 2^31
class Lcg {
  constructor(seed) { this.x = BigInt(seed); }
  u() { this.x = (1103515245n * this.x + 12345n) % 2147483648n; return Number(this.x) / 2147483648; }
  k() { return [(2 * this.u() - 1) * Math.PI, (2 * this.u() - 1) * Math.PI, (2 * this.u() - 1) * Math.PI]; }
}
const cabs = (re, im) => Math.abs(re) + Math.abs(im);

// ---- G-BIT: the driver's 13 momenta of HAND-6's step rule on each field, j = 13 f + c
const HMAX = 0.0009765625;
function step(k) { const r = Math.sqrt((k[0] * k[0] + k[1] * k[1]) + k[2] * k[2]); const h = r / 64; return h < HMAX ? h : HMAX; }
function call(j, h) {
  const f = Math.floor(j / 13), c = j % 13, q = [0, 0, 0];
  if (c > 0) { const x = Math.floor((c - 1) / 4), s = (c - 1) % 4, h2 = h * 0.5; q[x] = [h, -h, h2, -h2][s]; }
  return [f, q];
}
function bitPoints(list) {
  let words = 0, diff = 0, rcBad = 0;
  for (const e of list) {
    const k = e.k.map(hexF), h = step(k);
    for (let j = 0; j < 52; j++) {
      const [f, q] = call(j, h);
      if (X.psl_eval_args(f, e.pl, e.sp, e.f, LAM, q[0], q[1], q[2], k[0], k[1], k[2]) !== 1) rcBad++;
      words++; if (bits(OUT, 0) !== BigInt('0x' + e.I[j])) diff++;
      if (j === 1 || j === 14) {
        const o = j === 1 ? 0 : 6;
        for (let i = 0; i < 6; i++) { words++; if (bits(OUT, 1 + i) !== BigInt('0x' + e.cs[o + i])) diff++; }
      }
    }
  }
  return { words, diff, rcBad };
}
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
{
  const a = bitPoints(pins.point), b = bitPoints(pins.vars);
  let mw = 0, md = 0, pw = 0, pd = 0, rcBad = a.rcBad + b.rcBad;
  for (const e of pins.mats) {
    const q = e.q.map(hexF), k = e.k.map(hexF);
    if (X.psl_mats_args(e.field, 0, 0, FORM, LAM, q[0], q[1], q[2], k[0], k[1], k[2]) !== 1) rcBad++;
    const got = [];
    for (let i = 0; i < 32; i++) got.push(bits(MATS, i));
    for (let i = 0; i < 6; i++) got.push(bits(MATS, 32 + i));
    for (let i = 0; i < 32; i++) got.push(bits(MATS, 64 + i));
    got.forEach((g, i) => { mw++; if (g !== BigInt('0x' + e.out[i])) md++; });
  }
  for (const e of pins.pen) {
    const k = e.k.map(hexF);
    if (X.psl_pencil_args(e.sp, FORM, LAM, hexF(e.phi), k[0], k[1], k[2]) !== 1) rcBad++;
    for (let i = 0; i < 5; i++) { pw++; if (bits(PEN, i) !== BigInt('0x' + e.out[i])) pd++; }
  }
  const words = a.words + b.words + mw + pw, diff = a.diff + b.diff + md + pd;
  // the refusal rule: each of these is refused, its output zero
  const r0 = X.psl_refusals();
  const refuse = [
    () => X.psl_eval_args(4, 0, 0, FORM, LAM, 0, 0, 0, 0.1, 0.2, 0.3), () => X.psl_eval_args(-1, 0, 0, FORM, LAM, 0, 0, 0, 0.1, 0.2, 0.3),
    () => X.psl_eval_args(1, 2, 0, FORM, LAM, 0, 0, 0, 0.1, 0.2, 0.3), () => X.psl_eval_args(1, 0, 4, FORM, LAM, 0, 0, 0, 0.1, 0.2, 0.3),
    () => X.psl_eval_args(1, 0, 0, 4, LAM, 0, 0, 0, 0.1, 0.2, 0.3), () => X.psl_eval_args(1, 0, 0, FORM, 4.5, 0, 0, 0, 0.1, 0.2, 0.3),
    () => X.psl_eval_args(1, 0, 0, FORM, NaN, 0, 0, 0, 0.1, 0.2, 0.3), () => X.psl_eval_args(0, 0, 0, FORM, LAM, 16, 0, 0, 0.1, 0.2, 0.3),
    () => X.psl_eval_args(2, 0, 0, FORM, LAM, 0, 0, 0, 0.1, -16, 0.3), () => X.psl_mats_args(1, 0, 8, FORM, LAM, 0, 0, 0, 0.1, 0.2, 0.3),
    () => X.psl_pencil_args(0, FORM, LAM, 1.0, 0.1, 0.2, 0.3), () => X.psl_pencil_args(0, 7, LAM, 0.1, 0.1, 0.2, 0.3),
  ];
  let refusedOk = 0;
  for (const fn of refuse) { if (fn() === 0 && f64(OUT, 0) === 0 && f64(MATS, 0) === 0 && f64(PEN, 0) === 0) refusedOk++; }
  const refusals = X.psl_refusals() - r0;
  const green = diff === 0 && rcBad === 0 && refusedOk === refuse.length && refusals === refuse.length;
  console.log(`G-BIT: ${words} f64 words against the referee's pins (point ${a.words}, variants ${b.words}, mats ${mw}, pencil ${pw}), ${diff} differ; ` +
    `${rcBad} calls refused that the referee accepts; refusal rule ${refusedOk} of ${refuse.length} refused with zero output (count ${refusals}); ${green ? 'GREEN' : 'RED'}`);
  const p = bitPoints(pins.pbit);
  console.log(`  P-BIT (the referee's pins with one ulp in K_b): ${p.diff} of ${p.words} words differ; convicts ${p.diff > 0}`);
}

// ---- G-K0: K0 = kappa 1, kappa = 2 c, at 500 points, field 1, q = (0.1, 0, 0)
function gk0(selp) {
  const r = new Lcg(0x4B30);
  let worst = 0, worstK = 0;
  for (let i = 0; i < 500; i++) {
    const k = r.k();
    X.psl_mats_args(1, 0, selp, FORM, LAM, 0.1, 0, 0, k[0], k[1], k[2]);
    const [a0, a1, b0, b1, c0, c1, d0, d1] = [0, 1, 2, 3, 4, 5, 6, 7].map(j => f64(MATS, j));
    const res = Math.max(cabs(b0, b1), cabs(c0, c1), cabs(d0 - a0, d1 - a1), Math.abs(a1));
    const rk = Math.abs(a0 - 2 * f64(MATS, 32));
    worst = Math.max(worst, res, rk); worstK = Math.max(worstK, rk);
  }
  return { worst, worstK };
}
{
  const g = gk0(0), p = gk0(SELP_PK0);
  console.log(`G-K0: K0 = kappa 1 at 500 points (field 1, q = (0.1, 0, 0)), worst residual ${g.worst.toExponential(3)} (kappa = 2 c: ${g.worstK.toExponential(3)}) against 1e-13: ${g.worst <= 1e-13 ? 'GREEN' : 'RED'}`);
  console.log(`  P-K0 (the Hermitian part dropped): worst ${p.worst.toExponential(3)}; convicts ${p.worst > 1e-13}`);
}

// ---- G-CHARGE: the pencil's zeros at omega +- 3 phi; omega from the host's own beat walk and K_b
const BEAT = [];
for (const [o0, o1, o2] of [[2, 0, 1], [1, 2, 0], [0, 1, 2]]) BEAT.push([o0, 0.5], [o1, 0.5], [o2, 1.0], [o1, 0.5], [o0, 0.5]);
function cm2(a, b) { // 2 by 2 complex, [re, im] entries in row order
  const m = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]];
  const ad = (x, y) => [x[0] + y[0], x[1] + y[1]];
  return [ad(m(a[0], b[0]), m(a[1], b[2])), ad(m(a[0], b[1]), m(a[1], b[3])), ad(m(a[2], b[0]), m(a[3], b[2])), ad(m(a[2], b[1]), m(a[3], b[3]))];
}
function hostOmega(k) {
  let u = [[1, 0], [0, 0], [0, 0], [1, 0]];
  let prod = 1;
  for (const [a, al] of BEAT) {
    const co = Math.cos(al * k[a]), si = Math.sin(al * k[a]);
    const st = a === 0 ? [[co, 0], [0, -si], [0, -si], [co, 0]]
      : a === 1 ? [[co, 0], [-si, 0], [si, 0], [co, 0]]
        : [[co, -si], [0, 0], [0, 0], [co, si]];
    u = cm2(u, st);
    prod *= (2 + Math.cos(2 * al * k[a])) / 3;
  }
  const s = 0.5 * (u[0][0] + u[3][0]);
  const v0 = -0.5 * (u[1][1] + u[2][1]), v1 = 0.5 * (u[2][0] - u[1][0]), v2 = 0.5 * (u[3][1] - u[0][1]);
  const m = LAM * (1 - prod);
  const c = Math.cos(m) * s, sn = Math.sqrt((s * Math.sin(m)) ** 2 + (v0 * v0 + v1 * v1 + v2 * v2));
  return Math.atan2(sn, c);
}
const wrap = (x) => x - 2 * Math.PI * Math.round(x / (2 * Math.PI));
function gcharge(selp) {
  const r = new Lcg(0x4348);
  let worst = 0;
  for (let i = 0; i < 500; i++) {
    const k = r.k(), phi = (r.u() - 0.5) / 2;
    X.psl_pencil_args(selp, FORM, LAM, phi, k[0], k[1], k[2]);
    const w = hostOmega(k);
    worst = Math.max(worst, Math.abs(wrap(f64(PEN, 0) - (w + 3 * phi))), Math.abs(wrap(f64(PEN, 1) - (-w + 3 * phi))));
  }
  return { worst, r };
}
{
  const g = gcharge(0), p = gcharge(SELP_PCHARGE);
  console.log(`G-CHARGE: the pencil's zeros at +-omega + 3 phi at 500 points, worst ${g.worst.toExponential(3)} against 1e-12: ${g.worst <= 1e-12 ? 'GREEN' : 'RED'}`);
  console.log(`  P-CHARGE (the time link c = 1): worst ${p.worst.toExponential(3)}; convicts ${p.worst > 1e-12}`);
  // beside, deciding nothing: W0^dagger OUT_0 = -i c_w 1 at field 0, q = 0
  let worst = 0, lo = Infinity, hi = -Infinity;
  for (let i = 0; i < 100; i++) {
    const k = g.r.k();
    X.psl_mats_args(0, 0, 0, FORM, LAM, 0, 0, 0, k[0], k[1], k[2]);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      const re = f64(MATS, 64 + 2 * (4 * a + b)), im = f64(MATS, 64 + 2 * (4 * a + b) + 1);
      if (a === b) { const cw = -im; lo = Math.min(lo, cw); hi = Math.max(hi, cw); worst = Math.max(worst, Math.abs(re) + Math.abs(cw - 3)); }
      else worst = Math.max(worst, cabs(re, im));
    }
  }
  console.log(`  beside: W0^dagger OUT_0 = -i c_w 1 at 100 points (field 0, q = 0), worst ${worst.toExponential(3)}; c_w in [${lo}, ${hi}]`);
}

// ---- G-WARD: K1_0 = -d_a kappa 1, K2 = d_a^2 kappa 1 at q = 0, kappa = 2 c from the pencil, central differences at h = 1e-4
function gward(plants) {
  const r = new Lcg(0x5741), h = 1e-4;
  let worst = 0, n = 0;
  const kap = (p) => { X.psl_pencil_args(0, FORM, LAM, 0.0, p[0], p[1], p[2]); return 2 * f64(PEN, 2); };
  for (let i = 0; i < 200; i++) {
    const k = r.k();
    for (let a = 0; a < 3; a++) {
      X.psl_mats_args(a + 1, plants, 0, FORM, LAM, 0, 0, 0, k[0], k[1], k[2]);
      const k2 = [8, 9, 10, 11, 12, 13, 14, 15].map(j => f64(MATS, j));
      const k1 = [16, 17, 18, 19, 20, 21, 22, 23].map(j => f64(MATS, j));
      const kp = k.slice(), km = k.slice(); kp[a] += h; km[a] -= h;
      const fp = kap(kp), fm = kap(km), f0 = kap(k);
      const d1 = (fp - fm) / (2 * h), d2 = ((fp - 2 * f0) + fm) / (h * h);
      const dev = (m, x) => Math.max(cabs(m[0] - x, m[1]), cabs(m[2], m[3]), cabs(m[4], m[5]), cabs(m[6] - x, m[7]));
      worst = Math.max(worst, dev(k1, -d1), dev(k2, d2)); n += 2;
    }
  }
  return { worst, n };
}
{
  const g = gward(0), p = gward(PLANT_PW2);
  console.log(`G-WARD: K1 = -d kappa 1 and K2 = d^2 kappa 1 at q = 0, 200 points x 3 axes (${g.n} checks), worst ${g.worst.toExponential(3)} against 1e-6: ${g.worst <= 1e-6 ? 'GREEN' : 'RED'}`);
  console.log(`  P-WARD (the mass undressed, HAND-5's P-W2): worst ${p.worst.toExponential(3)}; convicts ${p.worst > 1e-6}`);
}
console.log(`refusals in all ${X.psl_refusals()}`);
