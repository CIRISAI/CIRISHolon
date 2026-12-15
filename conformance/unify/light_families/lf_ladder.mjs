// LIGHT-FAMILIES (campaign 131): the light levels of the six-spin form for six copy phases on an even ladder,
// theta_J = (J - 5/2) Delta, J = 0..5 (the ladder TURN-SPREAD-1's alike turn gives; lf_closed.mjs prints the phases).
// With y = mu / Delta the five light roots are the critical points of P(y) = (y^2 - 1/4)(y^2 - 9/4)(y^2 - 25/4):
// y = 0 and y^2 = (35/2 -+ sqrt 112) / 6 (LightFamilies.lean, ladder_deriv). Each light level is
//     gamma_k Gamma_h = 4 / ((1/6) sum_J (theta_J - mu_k)^-2) = Delta^2 c_k ,
// and sum_k c_k = 4 Var(theta) / Delta^2 = 35 / 3 (LightFamilies.lean, ladder_var).
//   node lf_ladder.mjs [<L> <turn> <file.flev>]   with a level file: the median of (theta_(J+1) - theta_J) / turn over modes
import { readFileSync } from 'node:fs';
const a = [0, 1, 2, 3, 4, 5].map((J) => J - 2.5);
const s1 = (35 / 2 - Math.sqrt(112)) / 6, s2 = (35 / 2 + Math.sqrt(112)) / 6;
const ys = [-Math.sqrt(s2), -Math.sqrt(s1), 0, Math.sqrt(s1), Math.sqrt(s2)];
const ck = ys.map((y) => 4 / (a.reduce((s, x) => s + 1 / (x - y) ** 2, 0) / 6));
const P = (y) => (y * y - 0.25) * (y * y - 2.25) * (y * y - 6.25);
const P2 = (y) => 30 * y ** 4 - 105 * y * y + 259 / 8; // P'' of y^6 - (35/4) y^4 + (259/16) y^2 - 225/64
const viaP = ys.map((y) => -24 * P(y) / P2(y));
const f = (y) => a.reduce((s, x) => s + 1 / (x - y), 0);
const sorted = [...ck].sort((p, q) => p - q);
const e = (x) => x.toExponential(8);
console.log(`critical points y_k: ${ys.map(e).join(' ')}; sum_J 1/(a_J - y_k): ${ys.map((y) => f(y).toExponential(2)).join(' ')}`);
console.log(`c_k = gamma_k Gamma_h / Delta^2: ${ck.map(e).join(' ')}; by -24 P / P'': ${viaP.map(e).join(' ')}`);
console.log(`sum c_k ${e(ck.reduce((s, x) => s + x, 0))} against 35/3 = ${e(35 / 3)}`);
console.log(`ascending: ${sorted.map(e).join(' ')}; lowest / highest ${e(sorted[0] / sorted[4])}; middle pair / highest ${e(sorted[2] / sorted[4])}; r = lowest / median(other four) ${e(sorted[0] / ((sorted[2] + sorted[3]) / 2))}`);
if (process.argv[2]) {
  const L = Number(process.argv[2]), EPS = Number(process.argv[3]);
  const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], SUBS = orders.flatMap(([p, q, r]) => [[p, 3], [q, 3], [r, 6], [q, 3], [p, 3]]);
  const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
  const rot = (ax, t) => { const q = [Math.cos(t), 0, 0, 0]; q[ax + 1] = Math.sin(t); return q; };
  const beat = (k) => { let acc = [1, 0, 0, 0]; for (const [ax, s] of SUBS) acc = qmul(rot(ax, k[ax] * s * (1 + EPS) / 2), acc); return acc; };
  const two = 2 * Math.PI, out = [], spread = [];
  for (const line of readFileSync(process.argv[4], 'utf8').split('\n').filter(Boolean)) {
    const key = Number(line.split(' ')[0]), n1 = Math.floor(key / (L * L)), n2 = Math.floor(key / L) % L, n3 = key % L;
    const kb = [n1, n2, n3].map((n) => two * n / L - two);
    const th = [0, 1, 2, 3, 4, 5].map((J) => { const q = beat(kb.map((x) => x + two * J / 3)), n = Math.hypot(q[1], q[2], q[3]); return -Math.atan2(n, q[0]); });
    const d = th.slice(1).map((x, i) => x - th[i]); const m = d.reduce((s, x) => s + x, 0) / 5;
    out.push(Math.abs(m) / EPS); spread.push(Math.max(...d.map((x) => Math.abs(x - m))) / Math.abs(m));
  }
  out.sort((p, q) => p - q); spread.sort((p, q) => p - q);
  console.log(`L ${L} turn ${EPS}: |Delta| / turn median ${e(out[out.length >> 1])} (${e(out[0])} to ${e(out[out.length - 1])}) against 6 pi = ${e(6 * Math.PI)}; largest step's departure from the mean step, over the mean: median ${e(spread[spread.length >> 1])}, largest ${e(spread[spread.length - 1])}`);
}
