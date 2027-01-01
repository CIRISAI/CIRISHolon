// One reader kept for good: the beat is then one reversible step, a walk of its own for each of the reader's two marks.
// Where is that step massless, and with which hands? usage: node forgood.mjs [plant]   (plants: sheet, sea)
import { W } from '../kept_hand/kept_nodes.mjs';
const PI = Math.PI, plant = process.argv[2] || '', N = 20;
const vec = (k, sg, lam) => { const q = W(k, sg, 0, 'STEP', lam); return [q[1], q[2], q[3], q[0]]; };
const det = (V) => V[0][0] * (V[1][1] * V[2][2] - V[1][2] * V[2][1]) - V[0][1] * (V[1][0] * V[2][2] - V[1][2] * V[2][0]) + V[0][2] * (V[1][0] * V[2][1] - V[1][1] * V[2][0]);
const jac = (k, sg, lam, h = 1e-5) => { const J = [[], [], []]; for (let j = 0; j < 3; j++) { const a = k.slice(), b = k.slice(); a[j] += h; b[j] -= h; const u = vec(a, sg, lam), v = vec(b, sg, lam); for (let i = 0; i < 3; i++) J[i][j] = (u[i] - v[i]) / (2 * h); } return J; };
const solve = (J, r) => { const D = det(J), c = (j) => det(J.map((row, i) => row.map((x, l) => l === j ? r[i] : x))) / D; return [c(0), c(1), c(2)]; };
const off = (u) => Math.hypot(u[0], u[1], u[2]);
// Newton's steps to a place where the step is plus or minus one.
const zero = (k, sg, lam) => { let x = k.slice(); for (let it = 0; it < 60; it++) { const u = vec(x, sg, lam); if (off(u) < 1e-13) return x; const J = jac(x, sg, lam); if (Math.abs(det(J)) < 1e-9) return null; const d = solve(J, u), n = Math.hypot(...d), t = n > 0.1 ? 0.1 / n : 1; x = x.map((v, i) => v - t * d[i]); } return off(vec(x, sg, lam)) < 1e-9 ? x : null; };
const same = (a, b) => a.every((v, i) => { const d = Math.abs(v - b[i]) % (2 * PI); return Math.min(d, 2 * PI - d) < 1e-5; });
const find = (sg, lam) => { const got = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) { const k = [i, j, l].map((t) => -PI + 2 * PI * (t + 0.37) / N); if (off(vec(k, sg, lam)) > 6.4 * PI / N) continue;
  const x = zero(k, sg, lam); if (x && !got.some((g) => same(g, x))) got.push(x); } return plant === 'sheet' ? got.filter((x) => vec(x, sg, lam)[3] > 0) : got; };
const run = (k, sg, lam) => { const V = jac(k, sg, lam).map((r) => r.map((t) => t / 3)), D = Math.abs(det(V)), s = plant === 'sea' ? 1 : Math.sign(vec(k, sg, lam)[3]); let sq = 0, mn = 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = (i + 1) % 3, b = (i + 2) % 3, p = (j + 1) % 3, q = (j + 2) % 3; sq += V[i][j] ** 2; mn += (V[a][p] * V[b][q] - V[a][q] * V[b][p]) ** 2; } return s * (sq - mn) / (3 * D); };
let bad = 0; const must = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'MISS'} ${name}: ${got}, want ${want} within ${tol}`); };
console.log('One reader kept for good, turned pi/60 a hop times the strength: the massless places of the step, for each of its marks');
const counts = []; let first = 0;
for (const lam of [0, 0.25, 0.5, 0.75, 1]) for (const sg of lam === 0 ? [1] : [1, -1]) { const z = find(sg, lam), even = z.filter((x) => vec(x, sg, lam)[3] > 0).length, hand = z.reduce((t, x) => t + Math.sign(det(jac(x, sg, lam))), 0), light = z.reduce((t, x) => t + run(x, sg, lam), 0);
  if (lam === 0) first = light; counts.push([z.length, even, hand]); console.log(`   strength ${lam.toFixed(2)}, mark ${sg > 0 ? '+' : '-'}: ${z.length} massless places, ${even} where the step is +1 and ${z.length - even} where it is -1; hands add to ${hand}; light's price from them all ${(light / (24 * PI * PI)).toFixed(4)} per unit of coupling and factor of e`); }
must('fewest massless places at any strength', Math.min(...counts.map((c) => c[0])), 36, 0); must('most', Math.max(...counts.map((c) => c[0])), 36, 0);
must('places where the step is +1, fewest', Math.min(...counts.map((c) => c[1])), 14, 0); must('the hands, largest sum', Math.max(...counts.map((c) => Math.abs(c[2]))), 0, 0);
must('the 36 cones\' electric less magnetic shares at strength zero, added (HAND1)', +first.toFixed(4), -218.5695, 1e-3);
console.log(bad ? `${bad} MISSED` : 'all as recorded'); process.exit(bad ? 1 : 0);
