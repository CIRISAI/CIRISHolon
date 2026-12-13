// scratch arithmetic: the three-level law. H = diag(E) - (i/2) v v^T, v = (1,1,1)/sqrt 3, Gamma = 1. Rates = -2 Im(eigenvalue).
const C = (re, im = 0) => ({ re, im });
const add = (a, b) => C(a.re + b.re, a.im + b.im), sub = (a, b) => C(a.re - b.re, a.im - b.im), mulc = (a, b) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const div = (a, b) => { const d = b.re * b.re + b.im * b.im; return C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
function rates(E) {
  // det(H - z) = prod(E_j - z) - (i/6) sum_j prod_{l != j}(E_l - z)
  const p = (z) => { const d = E.map((e) => sub(C(e), z)); let pr = mulc(mulc(d[0], d[1]), d[2]); const s = add(add(mulc(d[1], d[2]), mulc(d[0], d[2])), mulc(d[0], d[1])); return sub(pr, mulc(C(0, 1 / 6), s)); };
  let z = [C(0.3, -0.4), C(-0.5, -0.1), C(0.9, -0.2)];
  for (let it = 0; it < 500; it++) z = z.map((zi, i) => { let den = C(-1); for (let j = 0; j < 3; j++) if (j !== i) den = mulc(den, sub(zi, z[j])); return sub(zi, div(p(zi), den)); });
  return z.map((x) => -2 * x.im).sort((a, b) => a - b);
}
console.log('pattern (0, D, 2D): x = D/Gamma, light rates over Gamma, their ratio, (4/3) x^2, heavy, sum');
for (const x of [1 / 64, 1 / 32, 1 / 16, 1 / 8, 1 / 4, 1 / 2, 1, 4, 16]) { const r = rates([0, x, 2 * x]); console.log(x.toFixed(6), r[0].toExponential(6), r[1].toExponential(6), (r[0] / r[1]).toFixed(6), (4 / 3 * x * x).toExponential(6), r[2].toFixed(6), (r[0] + r[1] + r[2]).toFixed(9)); }
console.log('with the curvature (0, D, 2D (1 + eta)): ratio of the two light rates');
for (const eta of [0.01, 0.03, 0.1]) { const r = rates([0, 1 / 16, 2 / 16 * (1 + eta)]); console.log(eta, (r[0] / r[1]).toFixed(6)); }
console.log('x at which a light rate over the heavy equals the measured second over third: up 3.7e-3, down 1.9e-2, lepton 5.9e-2');
for (const t of [3.7e-3, 1.9e-2, 5.9e-2]) { let lo = 1e-4, hi = 1; for (let i = 0; i < 60; i++) { const mid = Math.sqrt(lo * hi); const r = rates([0, mid, 2 * mid]); (r[1] / r[2] < t) ? lo = mid : hi = mid; } console.log(t, lo.toFixed(5), 'heavy direction turn 2|w|/Gamma =', (2 * Math.sqrt(2 / 3) * lo).toFixed(4)); }
