// KEPT-HAND task 5 host (forms FORMS.md K9, committed alone at 764b9506): the kept form's hop derivatives against finite differences.
// usage: node kept_vertices.mjs
const PI = Math.PI;
const FR = [[[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]], [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]], [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
const subsFrom = (r) => [...FR[r % 3], ...FR[(r + 1) % 3], ...FR[(r + 2) % 3]];
const N3 = [1, 1, 1].map((x) => x / Math.sqrt(3));
const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
  p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const rotQ = (a, th) => { const q = [Math.cos(th), 0, 0, 0]; q[1 + a] = Math.sin(th); return q; };
const readQ = (sg, th) => [Math.cos(th), -sg * Math.sin(th) * N3[0], -sg * Math.sin(th) * N3[1], -sg * Math.sin(th) * N3[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const n2 = (a) => a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
// th[0] before hop 1, th[i] after hop i (i = 1..15)
const PLACE = {
  SIZE: (subs) => [0, ...subs.map(([, w]) => (PI / 4) * w / 18)],
  STEP: () => [0, ...Array(15).fill(PI / 60)],
  END: () => [0, ...Array.from({ length: 15 }, (_, i) => ((i + 1) % 5 === 0 ? PI / 12 : 0))],
  START: () => { const t = Array(16).fill(0); t[0] = PI / 12; t[5] = PI / 12; t[10] = PI / 12; return t; },
};
function W(k, sg, start, place) {
  const subs = subsFrom(start), th = PLACE[place](subs); let A = readQ(sg, th[0]);
  subs.forEach(([a, w], i) => { A = qmul(rotQ(a, w * k[a] / 2), A); A = qmul(readQ(sg, th[i + 1]), A); });
  return A;
}
const leak = (k, start, place) => [1, -1].reduce((s, sg) => { const q = W(k, sg, start, place); return s + n2(cross(N3, [q[1], q[2], q[3]])) / 2; }, 0);
function Mcos(start, place) {
  const subs = subsFrom(start), th = PLACE[place](subs); const Th = []; let T = th[0];
  for (let i = 0; i < 15; i++) { Th.push(T); T += th[i + 1]; }
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  subs.forEach(([a, wi], i) => subs.forEach(([b, wj], j) => { M[a][b] += (a === b ? 1 : -0.5) * wi * wj * Math.cos(2 * (Th[i] - Th[j])) / 6; }));
  return M;
}
function Mfd(start, place, h = 1e-5) {
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], e = (a) => { const v = [0, 0, 0]; v[a] = h; return v; };
  for (let a = 0; a < 3; a++) M[a][a] = leak(e(a), start, place) / h / h;
  for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) { const v = [0, 0, 0]; v[a] = h; v[b] = h; M[a][b] = M[b][a] = (leak(v, start, place) / h / h - M[a][a] - M[b][b]) / 2; }
  return M;
}
const quad = (M, u) => { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += u[a] * M[a][b] * u[b]; return s; };
function eig(M) { let A = M.map((r) => r.slice()); for (let it = 0; it < 200; it++) { let p = 0, q = 1; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (Math.abs(A[i][j]) > Math.abs(A[p][q])) { p = i; q = j; }
  if (Math.abs(A[p][q]) < 1e-15) break; const t = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(t), s = Math.sin(t);
  const B = A.map((r) => r.slice()); for (let k = 0; k < 3; k++) { B[k][p] = c * A[k][p] - s * A[k][q]; B[k][q] = s * A[k][p] + c * A[k][q]; }
  const C = B.map((r) => r.slice()); for (let k = 0; k < 3; k++) { C[p][k] = c * B[p][k] - s * B[q][k]; C[q][k] = s * B[p][k] + c * B[q][k]; } A = C; }
  return [A[0][0], A[1][1], A[2][2]].sort((x, y) => x - y); }
const th0 = Math.asin((Math.sqrt(5) - 1) / 2);
const ORB = [['(pi/3) e_a', [PI / 3, 0, 0]], ['(2pi/3) e_a', [2 * PI / 3, 0, 0]], ['pi e_a', [PI, 0, 0]], ['(pi,pi,0)', [PI, PI, 0]], ['(pi,pi,pi)', [PI, PI, PI]],
  ['(pi/2)^3 +', [PI / 2, PI / 2, PI / 2]], ['(pi/2)^3 -', [-PI / 2, -PI / 2, -PI / 2]], ['theta eps', [-th0, -th0, -th0]], ['(pi-theta) eps', [-(PI - th0), -(PI - th0), -(PI - th0)]]];

const pureQ = (a, c) => { const q = [0, 0, 0, 0]; q[1 + a] = c; return q; };
// W with insertions: ins[t] = quaternion multiplied on the left of R_t (or null)
function Wins(k, sg, place, ins) {
  const subs = subsFrom(0), th = PLACE[place](subs); let A = readQ(sg, th[0]);
  subs.forEach(([a, w], i) => { let R = rotQ(a, w * k[a] / 2); if (ins[i]) R = qmul(ins[i], R); A = qmul(R, A); A = qmul(readQ(sg, th[i + 1]), A); });
  return A;
}
const nx = (q) => cross(N3, [q[1], q[2], q[3]]);
const dotv = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function dm(k, place, t) { const subs = subsFrom(0); let s = 0; for (const sg of [1, -1]) { const ins = Array(15).fill(null); ins[t] = pureQ(subs[t][0], 0.5);
  s += dotv(nx(Wins(k, sg, place, Array(15).fill(null))), nx(Wins(k, sg, place, ins))); } return s; }
function ddm(k, place, t, u) { const subs = subsFrom(0); let s = 0; const none = Array(15).fill(null);
  for (const sg of [1, -1]) { const it = Array(15).fill(null); it[t] = pureQ(subs[t][0], 0.5); const iu = Array(15).fill(null); iu[u] = pureQ(subs[u][0], 0.5);
    let itu; if (t === u) { const W0 = Wins(k, sg, place, none); itu = W0.map((x) => -0.25 * x); } else { const b = Array(15).fill(null); b[t] = pureQ(subs[t][0], 0.5); b[u] = pureQ(subs[u][0], 0.5); itu = Wins(k, sg, place, b); }
    s += dotv(nx(Wins(k, sg, place, iu)), nx(Wins(k, sg, place, it))) + dotv(nx(Wins(k, sg, place, none)), nx(itu)); }
  return s; }
let seed = 777n; const rnd = () => { seed = (seed * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n); return Number(seed >> 11n) / 2 ** 53; };
console.log('KEPT-HAND task 5 (forms 764b9506)');
for (const place of ['END', 'SIZE', 'STEP']) {
  let e1 = 0, e2 = 0; const subs = subsFrom(0);
  for (let i = 0; i < 200; i++) { const k = [0, 1, 2].map(() => PI * (2 * rnd() - 1)); const a = i % 3; const h = 1e-4;
    const kp = k.slice(), km = k.slice(); kp[a] += h; km[a] -= h;
    const fd1 = (leak(kp, 0, place) - leak(km, 0, place)) / (2 * h), fd2 = (leak(kp, 0, place) - 2 * leak(k, 0, place) + leak(km, 0, place)) / (h * h);
    let m1 = 0, m2 = 0; const T = subs.map(([b, w], t) => [b, 2 * (w / 2), t]).filter(([b]) => b === a); // tw_t = 2 al_t = w
    for (const [, tw, t] of T) m1 -= tw * dm(k, place, t);
    for (const [, tw, t] of T) for (const [, tw2, u] of T) m2 += tw * tw2 * ddm(k, place, t, u);
    e1 = Math.max(e1, Math.abs(m1 + fd1)); e2 = Math.max(e2, Math.abs(m2 - fd2)); }
  console.log(`${place}: |m1_a(0,p) + d_a m| ${e1.toExponential(2)} (finite-difference step 1e-4); |m2_a(0,p) - d_a^2 m| ${e2.toExponential(2)}, over 200 modes`);
}
