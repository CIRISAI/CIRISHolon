// chain.mjs -- the hand chain: a whole bit read after every step, with the position made incoherent at every step.
// Branch s = +1, -1 (A = s). A step (a, n): the part along sigma_a = d has weight (1 + s d / sqrt 3) / 2 and moves d n / 2
// cells; the read then finds branch s' with weight (1 + s' d / sqrt 3) / 2. This is the exact mode channel with the
// momentum averaged at every step in place of once (the exact walk keeps k through the beat).
import { HOPS, R3 } from './rw_lib.mjs';
function step(q, a, n) { // 2x2 complex T[s'][s] = sum_d P(s'|d) P(d|s) exp(-i q_a d n / 2)
  const T = [[[0, 0], [0, 0]], [[0, 0], [0, 0]]];
  for (const [si, s] of [[0, 1], [1, -1]]) for (const [ti, t] of [[0, 1], [1, -1]]) for (const d of [1, -1]) {
    const w = (1 + s * d * R3) / 2 * (1 + t * d * R3) / 2, ph = -q[a] * d * n / 2;
    T[ti][si][0] += w * Math.cos(ph); T[ti][si][1] += w * Math.sin(ph);
  }
  return T;
}
const mul = (A, B) => [0, 1].map((i) => [0, 1].map((j) => { const x = [0, 0]; for (let m = 0; m < 2; m++) { x[0] += A[i][m][0] * B[m][j][0] - A[i][m][1] * B[m][j][1]; x[1] += A[i][m][0] * B[m][j][1] + A[i][m][1] * B[m][j][0]; } return x; }));
function nq(q, T) { let M = [[[1, 0], [0, 0]], [[0, 0], [1, 0]]]; for (const [a, n] of HOPS) M = mul(step(q, a, n), M); let v = [[0.5, 0], [0.5, 0]]; const out = [1];
  for (let t = 1; t <= T; t++) { v = [0, 1].map((i) => { const x = [0, 0]; for (let m = 0; m < 2; m++) { x[0] += M[i][m][0] * v[m][0] - M[i][m][1] * v[m][1]; x[1] += M[i][m][0] * v[m][1] + M[i][m][1] * v[m][0]; } return x; }); out.push(v[0][0] + v[1][0]); }
  return out; }
const h = 5e-4, T = 12; const n0 = nq([0, 0, 0], T);
const ax = [0, 1, 2].map((a) => { const q = [0, 0, 0]; q[a] = h; const n = nq(q, T); return n.map((v, t) => 2 * (n0[t] - v) / (h * h)); });
const xy = (() => { const n = nq([h, h, 0], T); return n.map((v, t) => (2 * (n0[t] - v) / (h * h) - ax[0][t] - ax[1][t]) / 2); })();
for (const t of [1, 2, 3, 6, 12]) console.log(`beat ${t}: <x^2> <y^2> <z^2> = ${ax.map((m) => m[t].toFixed(5)).join(' ')}  <xy> ${xy[t].toFixed(5)}  D_slope mean ${((ax[0][t] + ax[1][t] + ax[2][t] - ax[0][t - 1] - ax[1][t - 1] - ax[2][t - 1]) / 18).toFixed(6)} cells^2/frame; D_xy slope ${((xy[t] - xy[t - 1]) / 6).toFixed(6)}`);
