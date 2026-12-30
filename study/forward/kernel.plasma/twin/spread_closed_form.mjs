#!/usr/bin/env node
// S1's coarse spread rate, V = the zone's mean of (d omega / d k_1)^2 with cos omega = cos k_1 cos k_2 cos k_3
// (engine/kernel/SPEC_S1.md 50), in closed form:
//
//     V = 1 - 2 K^2 / pi^2 - 1 / (2 K^2),   K = K(1/sqrt 2) = Gamma(1/4)^2 / (4 sqrt pi).
//
// The steps, each checked below by its own sum:
//   1. (d omega / d k_1)^2 = a sin^2 k_1 / (1 - a cos^2 k_1), a = cos^2 k_2 cos^2 k_3.
//   2. Its mean over k_1 is 1 - sqrt(1 - a), so V = 1 - < sqrt(1 - cos^2 x cos^2 y) >.
//   3. The mean over y is (2/pi) E(cos x), E the complete elliptic integral of the second kind of that modulus.
//   4. V = 1 - (4/pi^2) I, I = the integral of E(sin t) over t from 0 to pi/2.
//   5. I = K^2 / 2 + pi^2 / (8 K^2), the classical value.
// Three legs: the closed form; step 4's one integral; step 2's mean over two angles. The pin is the referee's
// Gauss-Legendre cubature of the three-angle integral at order 64 (engine/crates/holon-kernel-ref/src/kernel3.rs 17),
// as engine/kernel/S1P_RESULTS.md 24 prints it.
//   node spread_closed_form.mjs
const PIN = 0.1579474209528083, PI = Math.PI;

// K and E of modulus k by the arithmetic-geometric mean. kc is sqrt(1 - k^2), given by the caller where k is
// near 1, so that it is not lost to rounding.
function KE(k, kc = Math.sqrt(1 - k * k)) {
  let a = 1, b = kc, c = k, sum = 0.5 * c * c, p = 0.5;
  for (let n = 0; n < 60 && Math.abs(c) > 1e-17; n++) {
    const an = 0.5 * (a + b), bn = Math.sqrt(a * b);
    c = 0.5 * (a - b); a = an; b = bn; p *= 2; sum += p * c * c;
  }
  const K = PI / (2 * a);
  return [K, K * (1 - sum)];
}

// The tanh-sinh rule on (lo, hi): exact to rounding with a singular end.
function tanhSinh(f, lo, hi, h = 1 / 64, span = 6.5) {
  const half = 0.5 * (hi - lo), mid = 0.5 * (hi + lo);
  let s = 0;
  for (let t = -span; t <= span + 1e-12; t += h) {
    const u = 0.5 * PI * Math.sinh(t), x = Math.tanh(u), w = 0.5 * PI * Math.cosh(t) / (Math.cosh(u) ** 2);
    // the distance from the nearer end, formed without cancellation
    const d = half * Math.exp(-Math.abs(u)) / Math.cosh(u);
    const arg = x < 0 ? lo + d : hi - d;
    if (w > 0 && arg > lo && arg < hi) s += w * f(arg, x < 0 ? d : -d);
  }
  return s * h * half;
}

const [K] = KE(Math.SQRT1_2);
const closed = 1 - 2 * K * K / (PI * PI) - 1 / (2 * K * K);
const gamma14 = 3.625609908221908311930685;
const Kgamma = gamma14 * gamma14 / (4 * Math.sqrt(PI));

// Step 4: E(sin t). Near pi/2 the modulus and its complement are formed from the distance to pi/2.
const I = tanhSinh((t, d) => (d < 0 ? KE(Math.cos(-d), Math.sin(-d)) : KE(Math.sin(t), Math.cos(t)))[1], 0, PI / 2);
const viaI = 1 - 4 * I / (PI * PI);
const Iclosed = K * K / 2 + PI * PI / (8 * K * K);

// Step 2: the mean over two angles on the quarter zone; the cone is at the corner (0, 0).
const inner = (x) => tanhSinh((y, dy) => {
  const cx = Math.cos(x), cy = Math.cos(y);
  // 1 - cx^2 cy^2 = sin^2 x + cx^2 sin^2 y, formed without cancellation
  const sx = Math.sin(x), sy = dy > 0 ? Math.sin(dy) : Math.sin(y);
  return Math.sqrt(sx * sx + cx * cx * sy * sy);
}, 0, PI / 2, 1 / 32);
const J = tanhSinh((x, dx) => inner(dx > 0 ? dx : x), 0, PI / 2, 1 / 32) / (PI * PI / 4);
const viaJ = 1 - J;

// Step 1 and 2 at sample values of a: the mean over k_1 by the midpoint rule against 1 - sqrt(1 - a).
let worst12 = 0;
for (const a of [0.01, 0.2, 0.5, 0.9, 0.999]) {
  const N = 20000; let s = 0;
  for (let j = 0; j < N; j++) { const k = 2 * PI * (j + 0.5) / N, c = Math.cos(k), sn = Math.sin(k); s += a * sn * sn / (1 - a * c * c); }
  worst12 = Math.max(worst12, Math.abs(s / N - (1 - Math.sqrt(1 - a))));
}

const f = (x) => x.toFixed(16), e = (x) => x.toExponential(2);
const rows = [
  ["K(1/sqrt 2), by the mean", f(K)],
  ["K(1/sqrt 2), by Gamma(1/4)^2 / (4 sqrt pi)", f(Kgamma)],
  ["V, closed form", f(closed)],
  ["V, by the integral of E(sin t)", f(viaI)],
  ["V, by the mean over two angles", f(viaJ)],
  ["V, the pin", f(PIN)],
  ["pin - closed form", e(PIN - closed)],
  ["integral of E - (K^2/2 + pi^2/(8 K^2))", e(I - Iclosed)],
  ["one integral - closed form", e(viaI - closed)],
  ["two angles - closed form", e(viaJ - closed)],
  ["steps 1 and 2, worst of five values of a", e(worst12)],
];
for (const [a, b] of rows) console.log(a.padEnd(46), b);
const ok = Math.abs(K - Kgamma) < 5e-15 && Math.abs(viaI - closed) < 1e-13 && Math.abs(viaJ - closed) < 1e-11
  && Math.abs(PIN - closed) < 1e-13 && worst12 < 1e-12;
console.log(ok ? "GREEN: the closed form, the two integrals and the pin agree" : "RED");
process.exit(ok ? 0 : 1);
