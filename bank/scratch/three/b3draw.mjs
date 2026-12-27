// Does the third virial coefficient of law 7 converge by evenly drawn trios? (on trial; a reading of reach, no result)
// Water 1 at the middle, waters 2 and 3 drawn evenly in a ball of RB angstrom about it, every turning even. The
// classical third cluster's term of a trio is
//   I3 = exp(-U123/kT) - e12 e13 - e12 e23 - e13 e23 + e12 + e13 + e23 - 1, e = exp(-u/kT), and C = -(1/3) V² <I3>.
// Two oxygens nearer than 2.2 A count as a wall. Printed: C with its error by 16 blocks, and the share of the sum of
// |I3| that the one largest trio carries.
//   node b3draw.mjs TRIOS SEED OUT.json [RB]
import { writeFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';
const [N_, SEED_, OUT, RB_ = '9'] = process.argv.slice(2), N = Number(N_), RB = Number(RB_), rnd = C.draws(Number(SEED_)), mod = T.moduleOf(), TS = [300, 400, 600, 800], t0 = T.cpu();
const m3 = T.lone(mod), e3 = T.cluster(m3, 3), r3 = new Float64Array(27), m2 = T.lone(mod), e2 = T.cluster(m2, 2), r2 = new Float64Array(18), body = m3.body, MID = [30, 30, 30];
const ball = () => { for (;;) { const v = [2 * rnd.u() - 1, 2 * rnd.u() - 1, 2 * rnd.u() - 1]; if (v[0] * v[0] + v[1] * v[1] + v[2] * v[2] <= 1) return v.map((x, k) => MID[k] + RB * x); } };
const oo = (i, j) => Math.hypot(r3[9 * i] - r3[9 * j], r3[9 * i + 1] - r3[9 * j + 1], r3[9 * i + 2] - r3[9 * j + 2]);
const I3 = TS.map(() => new Float64Array(N)); let walls = 0, low = Infinity;
for (let s = 0; s < N; s++) {
  T.put(body, MID, C.mat(rnd.unit(4)), r3, 0); T.put(body, ball(), C.mat(rnd.unit(4)), r3, 9); T.put(body, ball(), C.mat(rnd.unit(4)), r3, 18);
  const wall = [oo(0, 1) < 2.2, oo(0, 2) < 2.2, oo(1, 2) < 2.2], any = wall[0] || wall[1] || wall[2]; if (any) walls++;
  const u = [[0, 1], [0, 2], [1, 2]].map(([i, j], k) => { if (wall[k]) return Infinity; r2.set(r3.subarray(9 * i, 9 * i + 9), 0); r2.set(r3.subarray(9 * j, 9 * j + 9), 9); return e2(r2); });
  const U = any ? Infinity : e3(r3); if (U < low) low = U;
  TS.forEach((K, t) => { const b = 1 / (C.GAS * K), e = u.map((x) => Math.exp(-b * x)); I3[t][s] = Math.exp(-b * U) - e[0] * e[1] - e[0] * e[2] - e[1] * e[2] + e[0] + e[1] + e[2] - 1; });
}
const V = (4 / 3) * Math.PI * RB ** 3, unit = 0.602214076 ** 2, out = { trios: N, ball: RB, walls: walls / N, lowest: low, seconds: T.cpu() - t0, rows: [] };
TS.forEach((K, t) => {
  const est = C.jack(N, (lo, hi, a, b) => { let m = 0, s = 0; for (let i = lo; i < hi; i++) { if (i >= a && i < b) continue; m++; s += I3[t][i]; } return [-(1 / 3) * V * V * unit * s / m]; });
  let big = 0, sum = 0, s2 = 0, s1 = 0; for (let i = 0; i < N; i++) { const x = Math.abs(I3[t][i]); sum += x; if (x > big) big = x; s1 += I3[t][i]; s2 += I3[t][i] ** 2; }
  out.rows.push({ T: K, C: est[0], largest_share: big / sum, counts: (s1 * s1) / s2 });
  console.log(`${K} K: C = ${est[0][0].toExponential(3)} ± ${est[0][1].toExponential(2)} cm6/mol2 from ${N} evenly drawn trios (ball ${RB} A); the one largest trio carries ${(100 * big / sum).toFixed(1)}% of the sum; as many as ${((s1 * s1) / s2).toFixed(1)} trios count`);
});
writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(`${(T.cpu() - t0).toFixed(0)} s; at the wall ${(100 * walls / N).toFixed(2)}%; the lowest trio ${low.toFixed(1)} kJ/mol`);
