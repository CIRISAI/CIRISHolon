// KEPT-HAND task 3 host 2 (forms FORMS.md K10, committed alone at 48d41a79): the corners and the soft direction, once a frame.
// usage: node kept_corners.mjs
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

console.log('KEPT-HAND task 3, corners (forms 48d41a79); placement END (one read a frame)');
const beatQ = (k) => subsFrom(0).reduce((A, [a, w]) => qmul(rotQ(a, w * k[a] / 2), A), [1, 0, 0, 0]);
function Mat(c, place, h = 1e-4) { const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], L0 = leak(c, 0, place);
  const at = (d) => leak(c.map((x, i) => x + d[i]), 0, place);
  for (let a = 0; a < 3; a++) { const e = [0, 0, 0]; e[a] = h; const f = [0, 0, 0]; f[a] = -h; M[a][a] = (at(e) + at(f) - 2 * L0) / (2 * h * h); }
  for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) { const e = [0, 0, 0]; e[a] = h; e[b] = h; const f = [0, 0, 0]; f[a] = -h; f[b] = -h; M[a][b] = M[b][a] = ((at(e) + at(f) - 2 * L0) / (2 * h * h) - M[a][a] - M[b][b]) / 2; }
  return M; }
for (let m = 0; m < 8; m++) { const c = [0, 1, 2].map((b) => ((m >> b) & 1) ? PI : 0); const U = beatQ(c);
  const M = Mat(c, 'END'); const ev = eig(M);
  console.log(`corner ${c.map((x) => (x / PI).toFixed(0)).join(',')}: beat U = (${U.map((x) => x.toFixed(12)).join(', ')}); M_c = ${M.map((r) => r.map((x) => x.toFixed(6)).join(' ')).join(' | ')}; eigenvalues ${ev.map((v) => v.toPrecision(7)).join(', ')}`); }
const ts = [0.02, 0.04, 0.08, 0.16, 0.2]; const Ls = ts.map((t) => leak(N3.map((x) => x * t), 0, 'END'));
console.log('soft direction, L(t n):', ts.map((t, i) => `t ${t}: ${Ls[i].toExponential(4)}`).join('  '));
console.log('    local order p:', ts.slice(1).map((t, i) => (Math.log(Ls[i + 1] / Ls[i]) / Math.log(t / ts[i])).toFixed(4)).join(', '));
const Ls2 = ts.map((t) => leak(N3.map((x) => -x * t), 0, 'END'));
console.log('    along -n:', ts.map((t, i) => Ls2[i].toExponential(4)).join(' '));
const WSH = { 'pi e_a': -8.8890, '(pi,pi,0)': 8.0001, '(pi,pi,pi)': -2.6667 }; const den = 24 * PI * PI; let s = 0;
for (const [k, w] of Object.entries(WSH)) { s += w; console.log(`orbit ${k}: share ${w}; in delta ${(w / den).toFixed(7)} ln(1/q); with the partners ${(1.5 * w / den).toFixed(7)}`); }
console.log(`all seven corners: ${(s / den).toFixed(7)} ln(1/q) (words), ${(1.5 * s / den).toFixed(7)} (with the partners); in D0 ${(2 * s / den).toFixed(7)}`);
