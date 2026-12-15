// KEPT-HAND task 3 host (forms FORMS.md K8, committed alone at a817c98e): where the kept carrier is massless, at each strength.
// usage: node kept_prices.mjs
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
function W(k, sg, start, place, lam = 1) {
  const subs = subsFrom(start), th = PLACE[place](subs).map((t) => lam * t); let A = readQ(sg, th[0]);
  subs.forEach(([a, w], i) => { A = qmul(rotQ(a, w * k[a] / 2), A); A = qmul(readQ(sg, th[i + 1]), A); });
  return A;
}
const leak = (k, start, place, lam = 1) => [1, -1].reduce((s, sg) => { const q = W(k, sg, start, place, lam); return s + n2(cross(N3, [q[1], q[2], q[3]])) / 2; }, 0);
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

console.log('KEPT-HAND task 3 (forms a817c98e)');
const corners = []; for (let m = 0; m < 8; m++) corners.push([0, 1, 2].map((b) => ((m >> b) & 1) ? PI : 0));
for (const lam of [0.3, 0.6, 0.946455, 1]) console.log(`END lambda ${lam}: the leak at the eight corners, largest ${Math.max(...corners.map((k) => leak(k, 0, 'END', lam))).toExponential(2)}`);
const N = 48;
for (const place of ['SIZE', 'STEP', 'END']) for (const lam of [0.3, 0.6, 1]) {
  let zeros = [], mx = 0, mn = Infinity;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) { const k = [i, j, l].map((m) => -PI + m * 2 * PI / N); const v = leak(k, 0, place, lam); mx = Math.max(mx, v); if (v < 1e-12) zeros.push(k.map((x) => (x / PI).toFixed(2)).join(',')); else mn = Math.min(mn, v); }
  console.log(`${place.padEnd(4)} lambda ${lam}: zeros on 48^3 ${zeros.length} (${zeros.join(' ')}); least nonzero ${mn.toExponential(3)}; largest ${mx.toFixed(5)} (< pi)`);
}
const w57 = -3.5556 / (12 * PI * PI);
console.log(`share 57 over 12 pi^2: ${w57.toFixed(7)}; with the partners (3/2): ${(1.5 * w57).toFixed(7)}  (the forms' -0.0300203 and -0.0450305 were slips in the last digits)`);
console.log(`all 36 with the partners: ${(1.5 * -1.845477).toFixed(6)}`);
