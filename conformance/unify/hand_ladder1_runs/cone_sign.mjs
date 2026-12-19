// B1b, G-SIGN: the closing weights' signs on F5, from the beat's U(k) and Gamma's gradient.
// The cone of a node: V = (J; grad m^T) / 3 (HAND6_STAKE.md section 5), J = dv/dk with U = s exp(-i v.sigma);
// shares as HAND1_AMEND1.md: electric s G_jj / |det V|, magnetic s (G_jj G_aa - G_ja^2) / |det V|, G = V^T V,
// |det V| = sqrt(det G). The orbit's weight returns with (-1)^n at a closing.
// Usage: node cone_sign.mjs [--plant-sign | --plant-sign2]
// P-SIGN: the response's sign at (2pi/3) e_a taken as U = -1. P-SIGN2: the gradient's row turned one axis on,
// (g0, g1, g2) -> (g2, g0, g1), and taken as 3 grad m in place of grad m / 3. Along the node's own axis no size of the row
// flips a sign (the sign is that of tr G - e2(G), and a row c h adds c^2 (tr G - h.G.h - 1) to e2 - tr, negative
// for h = e_a at (2pi/3) e_a, where tr G - G_aa = 0.5).
const plant = process.argv[2] || '';
const qm = (p, q) => {
  const [a, b0, b1, b2] = p, [c, d0, d1, d2] = q;
  return [a * c - (b0 * d0 + b1 * d1 + b2 * d2),
    a * d0 + c * b0 + (b1 * d2 - b2 * d1), a * d1 + c * b1 + (b2 * d0 - b0 * d2), a * d2 + c * b2 + (b0 * d1 - b1 * d0)];
};
const pal5 = (o) => [[o[0], .5], [o[1], .5], [o[2], 1], [o[1], .5], [o[0], .5]];
const SUBS = [...pal5([2, 0, 1]), ...pal5([1, 2, 0]), ...pal5([0, 1, 2])];
const SUBW = SUBS.map(([a, al]) => [a, 2 * al]);
const U = (k) => SUBS.reduce((M, [ax, al]) => {
  const h = [0, 0, 0]; h[ax] = Math.sin(al * k[ax]); return qm(M, [Math.cos(al * k[ax]), ...h]);
}, [1, 0, 0, 0]);
const vec = (M, s) => {
  const a = s * M[0], b = M.slice(1).map((x) => s * x), nb = Math.hypot(...b);
  const phi = Math.atan2(nb, a); return b.map((x) => (nb > 0 ? (phi * x) / nb : 0));
};
const H = 1e-6;
const J = (k0, s) => {
  const cols = [0, 1, 2].map((j) => {
    const kp = [...k0], km = [...k0]; kp[j] += H; km[j] -= H;
    const vp = vec(U(kp), s), vm = vec(U(km), s); return vp.map((x, i) => (x - vm[i]) / (2 * H));
  });
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => cols[j][i]));
};
const det3 = (G) => G[0][0] * (G[1][1] * G[2][2] - G[1][2] * G[2][1]) - G[0][1] * (G[1][0] * G[2][2] - G[1][2] * G[2][0])
  + G[0][2] * (G[1][0] * G[2][1] - G[1][1] * G[2][0]);
// sU: the node's U, used to read v; sR: the response's sign; g: the mass gradient (or null)
function share(k0, sU, sR, g) {
  const V = J(k0, sU).map((r) => r.map((x) => x / 3));
  if (g) V.push((plant === '--plant-sign2' ? [g[2], g[0], g[1]].map((x) => 3 * x) : g.map((x) => x / 3)));
  const G = [0, 1, 2].map((i) => [0, 1, 2].map((j) => V.reduce((acc, r) => acc + r[i] * r[j], 0)));
  const d = Math.sqrt(det3(G));
  let E = 0, B = 0;
  for (let j = 0; j < 3; j++) { E += (sR * G[j][j]) / d / 3; for (let a = 0; a < 3; a++) if (a !== j) B += (sR * (G[j][j] * G[a][a] - G[j][a] ** 2)) / d / 6; }
  return { E, B, det: d };
}
const Gam = (lam, k) => -SUBW.reduce((acc, [a, w]) => acc + Math.log(1 - (lam * (1 - Math.cos(w * k[a]))) / 3), 0);
const grad = (f, k) => [0, 1, 2].map((j) => { const kp = [...k], km = [...k]; kp[j] += H; km[j] -= H; return (f(kp) - f(km)) / (2 * H); });
const closing = (k, n) => { let lo = 0, hi = 1; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Gam(m, k) < n * Math.PI) lo = m; else hi = m; } return lo; };
const th = Math.asin((Math.sqrt(5) - 1) / 2), pi = Math.PI;
console.log(`# cone_sign.mjs ${plant || '(no plant)'}`);
console.log('## HAND1_AMEND1.md table, no gradient (electric, magnetic, |det V|)');
for (const [name, k, s] of [['(2pi/3) e_a', [2 * pi / 3, 0, 0], 1], ['(pi/3) e_a', [pi / 3, 0, 0], -1], ['pi e_a', [pi, 0, 0], -1],
  ['(pi,pi,0)', [pi, pi, 0], 1], ['(pi,pi,pi)', [pi, pi, pi], -1], ['theta eps', [th, th, -th], -1], ['(pi - theta) eps', [pi - th, pi - th, th - pi], -1]]) {
  const r = share(k, s, s, null); console.log(`${name}\t${r.E.toFixed(4)}\t${r.B.toFixed(4)}\t${r.det.toFixed(6)}`);
}
console.log('## F5 closings with the gradient: lambda_c, n, |grad Gamma|, w, sign');
const rows = [['(2pi/3) e_a', [2 * pi / 3, 0, 0], 1, 6, 1], ['(pi - theta) eps', [pi - th, pi - th, th - pi], -1, 4, 1],
  ['(pi - theta) eps', [pi - th, pi - th, th - pi], -1, 4, 2], ['(pi - theta) eps', [pi - th, pi - th, th - pi], -1, 4, 3]];
const signs = [];
for (const [name, k, s, count, n] of rows) {
  const lc = closing(k, n), g = grad((q) => Gam(lc, q), k);
  const sR = plant === '--plant-sign' && name === '(2pi/3) e_a' ? -s : s;
  const r = share(k, s, sR, g);
  const w = (-1) ** n * count * (r.E - r.B); signs.push(w > 0 ? '+' : '-');
  console.log(`${name}\t${lc.toFixed(7)}\t${n}\t${Math.hypot(...g).toFixed(4)}\t${w.toFixed(4)}\t${w > 0 ? '+' : '-'}`);
}
const want = ['-', '+', '-', '+'];
console.log(`## G-SIGN: signs ${signs.join(' ')} against ${want.join(' ')}: ${signs.join('') === want.join('') ? 'EQUAL' : 'DIFFER'}`);
