// LIGHT-FAMILIES: the closed form's light levels for a turn on one direction (TURN-ONE's T-ONE: every sub-step of axis 0
// turned by 1 + eps), on the mirror modes (k_0 = 0 mod 2 pi, branch C base). On a mirror mode the beat's phase is even
// in k_0, so the copies' phases have no term first order in the turn; to second order they are
//     theta_J = (2 pi^2 / 9) eps^2 d2 (J^2 - 6 J) + const,  d2 = d^2 theta / d k_0^2,
// a quadratic ladder, with the ties J = 1, 5 and J = 2, 4 (the mirror pairs). LightFamilies.tie_share_zero: the two odd
// combinations take nothing through the heavy copy; the three even levels take
//     gamma_k Gamma_h = 4 / sum_J (1/6) (theta_J - mu_k)^-2,  mu_k the roots of sum_J (1/6) / (theta_J - mu) = 0.
//   node lf_turnone.mjs ladder                      the pure numbers of the quadratic ladder (J^2 - 6J, weights 1,2,2,1 / 6)
//   node lf_turnone.mjs modes <file.flev> <L> <eps> <t>   the copies' phases on each mode of the file, their fit to
//       alpha J + beta J^2, and the closed form's levels over the heavy rate (the heavy rate from G-HEAVY's closed form)
import { readFileSync } from 'node:fs';
const med = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const e = (x) => x.toExponential(6);
// closed-form levels (times Gamma_h) for phases th with weights w (sum 1), distinct values only
const levels = (vals, w) => {
  const f = (mu) => vals.reduce((s, x, i) => s + w[i] / (x - mu), 0);
  const idx = vals.map((_, i) => i).sort((a, b) => vals[a] - vals[b]); const ts = idx.map((i) => vals[i]);
  const out = [];
  for (let i = 0; i + 1 < ts.length; i++) { let a = ts[i], b = ts[i + 1]; const d = (b - a) * 1e-15; a += d; b -= d;
    for (let it = 0; it < 200; it++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; }
    const mu = (a + b) / 2; out.push({ mu, g: 4 / vals.reduce((s, x, i2) => s + w[i2] / (x - mu) ** 2, 0) }); }
  return out;
};
const MODE = process.argv[2];
if (MODE === 'ladder') {
  const vals = [0, -5, -8, -9], w = [1 / 6, 2 / 6, 2 / 6, 1 / 6];
  const L3 = levels(vals, w).map((x) => x.g).sort((a, b) => a - b);
  const mean = vals.reduce((s, x, i) => s + w[i] * x, 0), vr = vals.reduce((s, x, i) => s + w[i] * (x - mean) ** 2, 0);
  console.log(`quadratic ladder J^2 - 6J on J = 0..5: distinct values 0, -5 (x2), -8 (x2), -9`);
  console.log(`three even levels, gamma Gamma_h in units of ((2 pi^2/9) eps^2 d2)^2: ${L3.map(e).join(' ')}; sum ${e(L3.reduce((s, x) => s + x, 0))} against 4 Var = ${e(4 * vr)}`);
  console.log(`ratios: lowest/highest ${e(L3[0] / L3[2])}, middle/highest ${e(L3[1] / L3[2])}, lowest/middle ${e(L3[0] / L3[1])}`);
} else if (MODE === 'modes') {
  const F = process.argv[3], L = Number(process.argv[4]), EPS = Number(process.argv[5]), TP = Number(process.argv[6]);
  const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], SUBS = orders.flatMap(([a, b, c]) => [[a, 3], [b, 3], [c, 6], [b, 3], [a, 3]]);
  const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
  const rot = (a, t) => { const q = [Math.cos(t), 0, 0, 0]; q[a + 1] = Math.sin(t); return q; };
  const EV = [EPS, 0, 0];
  const beat = (k) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = qmul(rot(a, k[a] * s * (1 + EV[a]) / 2), acc); return acc; };
  const two = 2 * Math.PI, cc = 1 - Math.sqrt(1 - TP), wq = 3 / L;
  const Gh = -Math.log((1 - cc * wq) ** 2 + TP * wq * wq / 3);
  const keys = [...new Set(readFileSync(F, 'utf8').split('\n').filter(Boolean).map((l) => Number(l.split(' ')[0])))];
  const quad = [], lin = [], rat = [], hi = [], lo3 = [], odd = [];
  for (const key of keys) {
    const n1 = Math.floor(key / (L * L)), n2 = Math.floor(key / L) % L, n3 = key % L; const kb = [n1, n2, n3].map((n) => two * n / L - two);
    const th = [0, 1, 2, 3, 4, 5].map((J) => { const q = beat(kb.map((x) => x + two * J / 3)), n = Math.hypot(q[1], q[2], q[3]); return -Math.atan2(n, q[0]); });
    const d = th.map((x) => x - th[0]);
    // least squares d_J = alpha J + beta J^2
    let s11 = 0, s12 = 0, s22 = 0, b1 = 0, b2 = 0; for (let J = 0; J < 6; J++) { s11 += J * J; s12 += J ** 3; s22 += J ** 4; b1 += J * d[J]; b2 += J * J * d[J]; }
    const det = s11 * s22 - s12 * s12, al = (b1 * s22 - b2 * s12) / det, be = (s11 * b2 - s12 * b1) / det;
    quad.push(al / be); lin.push(Math.max(...[0, 1, 2, 3, 4, 5].map((J) => Math.abs(d[J] - al * J - be * J * J))) / Math.abs(be * 9));
    // closed form on the exact phases: merge ties within 1e-9 of the spread
    const spread = Math.max(...th) - Math.min(...th); const vals = [], w = [];
    for (const x of th) { const i = vals.findIndex((v) => Math.abs(v - x) <= 1e-9 * spread); if (i < 0) { vals.push(x); w.push(1 / 6); } else w[i] += 1 / 6; }
    const L3 = levels(vals, w).map((x) => x.g / (Gh * Gh)).sort((a, b) => a - b);
    odd.push(6 - 1 - L3.length); hi.push(L3[L3.length - 1]); lo3.push(L3[0]); rat.push(L3.map((x) => x / L3[L3.length - 1]));
  }
  console.log(`lf_turnone modes ${F.split('/').slice(-2).join('/')} L ${L} eps ${EPS} t ${TP}: ${keys.length} modes; Gamma_h ${e(Gh)}`);
  console.log(`  alpha/beta of the phases' fit (the ladder J^2 - 6J has -6): median ${e(med(quad))} (${e(Math.min(...quad))} to ${e(Math.max(...quad))}); largest residual over 9 beta: median ${e(med(lin))}`);
  console.log(`  light levels through the heavy copy: ${med(odd)} of 5 take nothing (median); the highest over Gamma_h median ${e(med(hi))}, the lowest ${e(med(lo3))}`);
  const r0 = rat.filter((r) => r.length === 3);
  if (r0.length) console.log(`  three even levels, over the highest: lowest ${e(med(r0.map((r) => r[0])))}, middle ${e(med(r0.map((r) => r[1])))} (${r0.length} modes with three)`);
}
