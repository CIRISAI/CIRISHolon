// KEPT-HAND node host with exports (HAND-9 review item 11): the kept leak's functions as a module, and the 36 x 3 node
// masses of the staked placement (STEP, pi/60 a hop) and of SIZE at lambda = 1, printed as a record.
// usage: node kept_nodes.mjs        (as a module: import { leak, W, PLACE, subsFrom } from './kept_nodes.mjs')
const PI = Math.PI;
const FR = [[[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]], [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]], [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
export const subsFrom = (r) => [...FR[r % 3], ...FR[(r + 1) % 3], ...FR[(r + 2) % 3]];
const N3 = [1, 1, 1].map((x) => x / Math.sqrt(3));
const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
  p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const rotQ = (a, th) => { const q = [Math.cos(th), 0, 0, 0]; q[1 + a] = Math.sin(th); return q; };
const readQ = (sg, th) => [Math.cos(th), -sg * Math.sin(th) * N3[0], -sg * Math.sin(th) * N3[1], -sg * Math.sin(th) * N3[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const n2 = (a) => a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
// th[0] before hop 1, th[i] after hop i (i = 1..15)
export const PLACE = {
  SIZE: (subs) => [0, ...subs.map(([, w]) => (PI / 4) * w / 18)],
  STEP: () => [0, ...Array(15).fill(PI / 60)],
  END: () => [0, ...Array.from({ length: 15 }, (_, i) => ((i + 1) % 5 === 0 ? PI / 12 : 0))],
  START: () => { const t = Array(16).fill(0); t[0] = PI / 12; t[5] = PI / 12; t[10] = PI / 12; return t; },
};
export function W(k, sg, start, place, lam = 1) {
  const subs = subsFrom(start), th = PLACE[place](subs).map((t) => lam * t); let A = readQ(sg, th[0]);
  subs.forEach(([a, w], i) => { A = qmul(rotQ(a, w * k[a] / 2), A); A = qmul(readQ(sg, th[i + 1]), A); });
  return A;
}
export const leak = (k, start, place, lam = 1) => [1, -1].reduce((s, sg) => { const q = W(k, sg, start, place, lam); return s + n2(cross(N3, [q[1], q[2], q[3]])) / 2; }, 0);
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

import { fileURLToPath } from 'url';
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nodes = [['origin', [0, 0, 0]]];
  for (let a = 0; a < 3; a++) for (const sg of [1, -1]) { const k1 = [0, 0, 0]; k1[a] = sg * PI / 3; nodes.push(['(pi/3) e_a', k1]); const k2 = [0, 0, 0]; k2[a] = sg * 2 * PI / 3; nodes.push(['(2pi/3) e_a', k2]); }
  for (let m = 0; m < 8; m++) { const e = [m & 1 ? 1 : -1, m & 2 ? 1 : -1, m & 4 ? 1 : -1], pr = e[0] * e[1] * e[2]; nodes.push([pr > 0 ? '(pi/2)^3 +' : '(pi/2)^3 -', e.map((x) => x * PI / 2)]); if (pr < 0) { nodes.push(['theta eps', e.map((x) => x * th0)]); nodes.push(['(pi-theta) eps', e.map((x) => x * (PI - th0))]); } }
  for (const k of [[PI, 0, 0], [0, PI, 0], [0, 0, PI]]) nodes.push(['pi e_a', k]); for (const k of [[PI, PI, 0], [0, PI, PI], [PI, 0, PI]]) nodes.push(['(pi,pi,0)', k]); nodes.push(['(pi,pi,pi)', [PI, PI, PI]]);
  console.log('# the kept leak at the 36 nodes, lambda = 1; columns: orbit, k/pi, STEP start 0, 1, 2, SIZE start 0, 1, 2 (hex of STEP start 0 last)');
  for (const [n, k] of nodes) { const v = [0, 1, 2].map((s) => leak(k, s, 'STEP')), w = [0, 1, 2].map((s) => leak(k, s, 'SIZE'));
    const buf = new DataView(new ArrayBuffer(8)); buf.setFloat64(0, v[0]); const hex = [...Array(8)].map((_, i) => buf.getUint8(i).toString(16).padStart(2, '0')).join('');
    console.log(`${n.padEnd(16)} ${k.map((x) => (x / PI).toFixed(6)).join(',')}  ${v.map((x) => x.toExponential(12)).join(' ')}  ${w.map((x) => x.toExponential(12)).join(' ')}  ${hex}`); }
}
