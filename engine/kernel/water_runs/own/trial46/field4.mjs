// on trial: the field's answer of three waters in parts, as pulls on the arms and the angle of the first: six numbers a part (g0 g1 g2 c0 c1 c2), hartree and bohr
//   own    the first water bent by the one neighbour's field in the other's
//   first  each neighbour bent by the other's field, in the field of the first
//   rest   what all orders hold past these two
//   near   first, a neighbour's share weighed by exp(5.3 - r) with r the oxygens' distance to it
import { readFileSync } from 'node:fs';
const K = JSON.parse(readFileSync(new URL('./field4.json', import.meta.url))), { q0, d, AL, RS, arm, s: SS, c: CC, h, ht, CH, PL, BE } = K, QS = [-2 * q0, q0, q0];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const b1of = (r2) => { const r = Math.sqrt(r2); if (r < RS) { const u = r2 / (RS * RS); return (4.375 - (u * (5.25 - (1.875 * u)))) / (RS ** 3); } return 1 / (r2 * r); };
const b2of = (r2) => { const r = Math.sqrt(r2); if (r < RS) { const u = r2 / (RS * RS); return (10.5 - (7.5 * u)) / (RS ** 5); } return 3 / (r2 * r2 * r); };
const frame = (w) => { const x = [0, 1, 2].map((k) => (w[1][k] - w[2][k]) / (2 * arm * SS)), z = [0, 1, 2].map((k) => (w[1][k] + w[2][k] - (2 * w[0][k])) / (2 * arm * CC)); return [x, [(z[1] * x[2]) - (z[2] * x[1]), (z[2] * x[0]) - (z[0] * x[2]), (z[0] * x[1]) - (z[1] * x[0])], z]; };   // rows are the axes
const out3 = (A, v) => [0, 1, 2].map((k) => (A[0][k] * v[0]) + (A[1][k] * v[1]) + (A[2][k] * v[2]));     // from the water's axes to the room's
const turned = (A, B) => { const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let t = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) t += A[a][i] * B[a][b] * A[b][j]; M[i][j] = t; } return M; };
const by = (M, v) => [dot(M[0], v), dot(M[1], v), dot(M[2], v)];
const field = (at, src, q) => { const E = [0, 0, 0]; src.forEach((p, i) => { const v = sub(at, p), b = q[i] * b1of(dot(v, v)); E[0] += b * v[0]; E[1] += b * v[1]; E[2] += b * v[2]; }); return E; };
const tens = (a, b) => { const v = sub(a, b), r2 = dot(v, v), x = b1of(r2), y = b2of(r2); return [0, 1, 2].map((i) => [0, 1, 2].map((j) => (y * v[i] * v[j]) - (i === j ? x : 0))); };
export const pulls = (E) => [(E[2] - E[1]) / (2 * h), (E[4] - E[3]) / (2 * h), (E[6] - E[5]) / (2 * ht), (E[2] + E[1] - (2 * E[0])) / (h * h), (E[4] + E[3] - (2 * E[0])) / (h * h), (E[6] + E[5] - (2 * E[0])) / (ht * ht)];
// the energy of bent seats in fields: mu = a (F + T mu), solved by elimination; -1/2 F mu
function bent(a, T, F) {
  const n = a.length, N = 3 * n, M = Array.from({ length: N }, () => new Float64Array(N + 1));
  for (let i = 0; i < n; i++) for (let p = 0; p < 3; p++) { const row = M[(3 * i) + p]; row[(3 * i) + p] = 1; let f = 0; for (let k = 0; k < 3; k++) f += a[i][p][k] * F[i][k]; row[N] = f;
    for (let j = 0; j < n; j++) if (j !== i) for (let q = 0; q < 3; q++) { let t = 0; for (let k = 0; k < 3; k++) t += a[i][p][k] * T[i][j][k][q]; row[(3 * j) + q] -= t; } }
  for (let c = 0; c < N; c++) { let p = c; for (let r = c + 1; r < N; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; if (p !== c) { const t = M[p]; M[p] = M[c]; M[c] = t; }
    for (let r = c + 1; r < N; r++) { const f = M[r][c] / M[c][c]; if (f) for (let k = c; k <= N; k++) M[r][k] -= f * M[c][k]; } }
  const mu = new Float64Array(N); for (let r = N - 1; r >= 0; r--) { let t = M[r][N]; for (let k = r + 1; k < N; k++) t -= M[r][k] * mu[k]; mu[r] = t / M[r][r]; }
  let e = 0; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) e += F[i][k] * mu[(3 * i) + k]; return -0.5 * e;
}
// x: 27 numbers, O H H a water, bohr, the answering water first
export function parts(x) {
  const w = [0, 1, 2].map((q) => [0, 1, 2].map((a) => [0, 1, 2].map((k) => x[(9 * q) + (3 * a) + k] - x[k]))), A = w.map(frame), seat = [0, 1, 2].map((q) => [0, 1, 2].map((k) => w[q][0][k] + (d * A[q][2][k])));
  const src = [0, 1, 2].map((q) => [seat[q], w[q][1], w[q][2]]), al = [1, 2].map((q) => turned(A[q], [[AL[0], 0, 0], [0, AL[1], 0], [0, 0, AL[2]]]));
  const E0 = [1, 2].map((q) => field(seat[0], src[q], QS)), Eo = [field(seat[1], src[2], QS), field(seat[2], src[1], QS)], D = [by(al[0], Eo[0]), by(al[1], Eo[1])];
  const T01 = tens(seat[0], seat[1]), T02 = tens(seat[0], seat[2]), T12 = tens(seat[1], seat[2]), own = [], one = [], two = [], full = [];
  for (let n = 0; n < 7; n++) {
    const sites = PL[n].map((p) => out3(A[0], p)), a0 = turned(A[0], BE[n]), Eb = [1, 2].map((q) => field(seat[q], sites, CH[n]));
    own.push(-dot(E0[0], by(a0, E0[1]))); one.push(-dot(Eb[0], D[0])); two.push(-dot(Eb[1], D[1]));
    const F0 = [0, 1, 2].map((k) => E0[0][k] + E0[1][k]), F1 = [0, 1, 2].map((k) => Eb[0][k] + Eo[0][k]), F2 = [0, 1, 2].map((k) => Eb[1][k] + Eo[1][k]);
    full.push(bent([a0, al[0], al[1]], [[null, T01, T02], [T01, null, T12], [T02, T12, null]], [F0, F1, F2]) - bent([a0, al[0]], [[null, T01], [T01, null]], [E0[0], Eb[0]]) - bent([a0, al[1]], [[null, T02], [T02, null]], [E0[1], Eb[1]]));
  }
  const o = pulls(own), a = pulls(one), b = pulls(two), f = pulls(full), r = [1, 2].map((q) => Math.exp(5.3 - Math.sqrt(dot(w[q][0], w[q][0]))));
  return { own: o, first: a.map((v, k) => v + b[k]), rest: f.map((v, k) => v - o[k] - a[k] - b[k]), near: a.map((v, k) => (v * r[0]) + (b[k] * r[1])) };
}
