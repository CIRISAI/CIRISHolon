#!/usr/bin/env node
// The known answers of CERTIFY.md part 4, rows B2, B3, B4 and C1, formed here so that each has an instrument in the
// repository: the least damped Landau root of a Maxwellian, the largest growth of two equal cold streams, the Weibel
// growth of a bi-Maxwellian, and the Schwinger boson's mass. Units: the plasma frequency 1, the Debye length 1
// (rows B2, B3), the speed of light 1 (row B4). Each root carries the size of its own equation at the root, and the
// plasma function Z is formed twice, by its series and by its differential equation.
//   node plasma_roots.mjs
const C = (re, im = 0) => [re, im];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const scale = (a, s) => [a[0] * s, a[1] * s], abs = (a) => Math.hypot(a[0], a[1]);
const cexp = (a) => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
const SQPI = Math.sqrt(Math.PI);

// Z(z) = exp(-z^2) (i sqrt(pi) - 2 sum_n z^(2n+1) / (n! (2n+1))): entire, so it is Landau's continuation below the axis.
function Z(z) {
  const z2 = mul(z, z); let t = z, s = [0, 0];
  for (let n = 0; n < 400; n++) {
    s = add(s, scale(t, 1 / (2 * n + 1)));
    t = scale(mul(t, z2), 1 / (n + 1));
    if (abs(t) < 1e-18 * Math.max(abs(s), 1e-300)) break;
  }
  return mul(cexp(scale(z2, -1)), sub([0, SQPI], scale(s, 2)));
}
// The same by Z' = -2 (1 + z Z) from Z(0) = i sqrt(pi), fourth-order steps along the straight line to z.
function Zode(z, steps = 4000) {
  const f = (t, y) => mul(z, scale(add([1, 0], mul(scale(z, t), y)), -2));   // dZ/dt along z t, t from 0 to 1
  let y = [0, SQPI]; const h = 1 / steps;
  for (let i = 0; i < steps; i++) {
    const t = i * h, k1 = f(t, y), k2 = f(t + h / 2, add(y, scale(k1, h / 2))), k3 = f(t + h / 2, add(y, scale(k2, h / 2))), k4 = f(t + h, add(y, scale(k3, h)));
    y = add(y, scale(add(add(k1, scale(k2, 2)), add(scale(k3, 2), k4)), h / 6));
  }
  return y;
}
const onePlus = (z, Zf = Z) => add([1, 0], mul(z, Zf(z)));                    // 1 + z Z(z)
const dOnePlus = (z) => { const Zz = Z(z); return add(Zz, mul(z, scale(add([1, 0], mul(z, Zz)), -2))); };   // d/dz of it

function newton(f, df, w, it = 80) { for (let i = 0; i < it; i++) { const s = div(f(w), df(w)); w = sub(w, s); if (abs(s) < 1e-16 * abs(w)) break; } return w; }
const p = (x, n = 12) => x.toPrecision(n), e = (x) => x.toExponential(1);
let red = 0; const out = [];
const row = (name, value, check, ok) => { out.push(`${ok ? "green" : "RED  "}  ${name.padEnd(34)} ${value.padEnd(40)} ${check}`); if (!ok) red++; };

// B2. D(w) = 1 + (1 + z Z(z)) / kap^2, z = w / (sqrt 2 kap), kap = k times the Debye length.
const B2 = { 0.3: [1.1598465, -0.0126204], 0.4: [1.2850570, -0.0661280], 0.5: [1.4156619, -0.1533595] };
for (const kap of [0.3, 0.4, 0.5]) {
  const zeta = (w) => scale(w, 1 / (Math.SQRT2 * kap));
  const D = (w, Zf = Z) => add([1, 0], scale(onePlus(zeta(w), Zf), 1 / (kap * kap)));
  const dD = (w) => scale(dOnePlus(zeta(w)), 1 / (kap * kap) / (Math.SQRT2 * kap));
  const w = newton(D, dD, [Math.sqrt(1 + 3 * kap * kap), -0.05]);     // from the Bohm-Gross root
  const t = B2[kap], d = Math.max(Math.abs(w[0] - t[0]), Math.abs(w[1] - t[1]));
  row(`B2 Landau root, k = ${kap}`, `${p(w[0], 13)} ${w[1] < 0 ? "-" : "+"} ${p(Math.abs(w[1]), 13)} i`,
    `size of D ${e(abs(D(w)))}; with Z by its equation ${e(abs(D(w, Zode)))}; off the table ${e(d)}`, abs(D(w)) < 1e-12 && abs(D(w, Zode)) < 1e-10 && d < 6e-8);
}

// B3. Two equal cold streams at +v and -v: 1 = (1/2) (1/(w - a)^2 + 1/(w + a)^2), a = k v. With x = w^2,
// x^2 - (2 a^2 + 1) x + a^4 - a^2 = 0, so the growing root has g^2 = (sqrt(8 a^2 + 1) - 2 a^2 - 1) / 2.
{
  const g2 = (a) => (Math.sqrt(8 * a * a + 1) - 2 * a * a - 1) / 2;
  let lo = 0.1, hi = 0.99; const phi = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 200; i++) { const m1 = hi - phi * (hi - lo), m2 = lo + phi * (hi - lo); if (g2(m1) < g2(m2)) lo = m1; else hi = m2; }
  const a = Math.sqrt(3 / 8), g = Math.sqrt(g2(a)), w = [0, g];
  const res = sub([1, 0], scale(add(div([1, 0], mul(sub(w, [a, 0]), sub(w, [a, 0]))), div([1, 0], mul(add(w, [a, 0]), add(w, [a, 0])))), 0.5));
  row("B3 two streams, largest growth", `${p(g, 15)} at k v = ${p(a, 15)}`,
    `1/(2 sqrt 2) = ${p(1 / (2 * Math.SQRT2), 15)}; size of the relation ${e(abs(res))}; a search gives k v = ${p((lo + hi) / 2, 8)}`,
    Math.abs(g - 1 / (2 * Math.SQRT2)) < 1e-15 && abs(res) < 1e-14 && Math.abs((lo + hi) / 2 - a) < 1e-6);
}

// B4. Weibel, k along x, the field's wave across it: w^2 = k^2 + 1 - A (1 + z Z(z)), A = (s2/s1)^2, z = w / (sqrt 2 k s1).
{
  const k = 1.25, s1 = 0.02 / Math.SQRT2, A = 12;
  const zeta = (w) => scale(w, 1 / (Math.SQRT2 * k * s1));
  const F = (w, Zf = Z) => sub(add(mul(w, w), scale(onePlus(zeta(w), Zf), A)), [k * k + 1, 0]);
  const dF = (w) => add(scale(w, 2), scale(dOnePlus(zeta(w)), A / (Math.SQRT2 * k * s1)));
  const w = newton(F, dF, [0, 0.03]);
  row("B4 Weibel growth", `${p(w[1], 13)} (real part ${e(Math.abs(w[0]))})`,
    `size of the relation ${e(abs(F(w)))}; with Z by its equation ${e(abs(F(w, Zode)))}; off the table ${e(Math.abs(w[1] - 0.0278371))}`,
    abs(F(w)) < 1e-12 && abs(F(w, Zode)) < 1e-10 && Math.abs(w[1] - 0.0278371) < 6e-8 && Math.abs(w[0]) < 1e-12);
}

// C1. The Schwinger boson: M / g = 1 / sqrt(pi).
{
  const x = 1 / SQPI;
  row("C1 Schwinger boson, M / g", p(x, 16), `pi x^2 - 1 = ${e(Math.abs(Math.PI * x * x - 1))}; off the table ${e(Math.abs(x - 0.5641896))}`, Math.abs(Math.PI * x * x - 1) < 1e-15 && Math.abs(x - 0.5641896) < 5e-8);
}

// Z against its own equation at the three Landau arguments.
{
  let worst = 0;
  for (const kap of [0.3, 0.4, 0.5]) { const t = B2[kap], z = scale(t, 1 / (Math.SQRT2 * kap)); worst = Math.max(worst, abs(sub(Z(z), Zode(z)))); }
  row("Z, series against its equation", e(worst), "the largest difference at the three Landau arguments", worst < 1e-12);
}
for (const l of out) console.log(l);
console.log(red ? `RED: ${red}` : "GREEN: every root solves its relation and agrees with the table to its printed digits");
process.exit(red ? 1 : 0);
