// The grid law of cone_law.mjs: its transform checked without it, and the law against the fourteen grid differences on record.
// From this directory: node grid_law.mjs > grid_law.out
import { pi, cone, cones, hat, inv3, det3, dot, law, PAIRS, E } from './cone_law.mjs';
// 1. a cone with a full matrix, off the grid's points: two grids a half step apart differ by twice the transform's odd aliases
{ const c = { c: [0.05, -0.02, 0.03], s: 1, g: 0.55, G: [[0.9, 0.2, 0.1], [0.2, 0.6, -0.15], [0.1, -0.15, 0.7]] }; c.Gi = inv3(c.G); c.det = Math.sqrt(det3(c.G));
  const h = 1.1, n = 30, w = (t) => { const u = (Math.abs(t) / h - 20) / 3, x = 1 / (1 + 0.3275911 * Math.abs(u)), y = x * (0.254829592 + x * (-0.284496736 + x * (1.421413741 + x * (-1.453152027 + x * 1.061405429)))) * Math.exp(-u * u); return (u >= 0 ? y : 2 - y) / 2; };
  const sum = (sh) => { const s = PAIRS.map(() => 0), P = []; for (let x = -n; x < n; x++) P.push((x + sh) * h); const W = P.map(w); for (let x = 0; x < 2 * n; x++) for (let y = 0; y < 2 * n; y++) for (let z = 0; z < 2 * n; z++) { const f = W[x] * W[y] * W[z]; if (f < 1e-13) continue; const p = [P[x], P[y], P[z]]; for (let i = 0; i < 6; i++) s[i] += f * cone(c, p, ...PAIRS[i]); } return s.map((v) => v * (h / (2 * pi)) ** 3); };
  const a = sum(0), b = sum(0.5), want = PAIRS.map(() => 0); const R = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
  for (const u of R) for (const v of R) for (const t of R) if ((u + v + t) & 1) { const x = [u, v, t].map((q) => 2 * pi * q / h), H = hat(c, x), f = 2 * Math.cos(dot(x, c.c)); H.forEach((q, i) => { want[i] += f * q; }); }
  console.log(`1. the transform against two shifted grids, a cone with a full matrix: largest difference ${E(Math.max(...want.map((v, i) => Math.abs(a[i] - b[i] - v))), 1)}, values up to ${E(Math.max(...want.map(Math.abs)), 2)}`); }
// 2. HAND6_RESULTS.md and HAND8's results: max |D0(N) - D0(N')|, read on the record
const ROWS = [['F0', 1, 288, [[256, 1.643e-10], [224, 2.764e-9]]], ['F0', 0.82, 160, [[128, 1.060e-9], [96, 1.960e-7]]], ['F0', 0.86, 128, [[96, 6.424e-8], [64, 1.640e-6]]], ['F0', 0.90, 160, [[128, 5.185e-11], [96, 7.078e-8]]],
  ['F0', 0.95, 160, [[128, 5.378e-10], [96, 1.581e-7]]], ['F3', 1, 128, [[96, 5.696e-8], [64, 1.514e-6]]], ['F5', 1, 224, [[192, 2.622e-9], [160, 5.275e-8]]]];
console.log('2. form strength   N   N\'   measured    law(N) + law(N\')  law / measured'); let least = Infinity, most = 0;
for (const [form, lam, N, d] of ROWS) { const c = cones(form, lam), L = law(c, [], N); for (const [Np, val] of d) { const w = L + law(c, [], Np), r = w / val; least = Math.min(least, r); most = Math.max(most, r);
  console.log(`   ${form}    ${lam.toFixed(2)}    ${N}  ${String(Np).padStart(3)}  ${E(val).padStart(9)}  ${E(w).padStart(11)}        ${r.toFixed(2).padStart(7)}`); } }
console.log(`   ${least >= 1 ? 'at or above all fourteen' : 'NOT above all fourteen'}: ${least.toFixed(2)} to ${most.toFixed(1)} times the measured difference`);
