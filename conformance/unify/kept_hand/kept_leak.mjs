// KEPT-HAND task 1 host: the kept reader's leak per beat (forms FORMS.md K1 to K6, committed alone at b108edc8).
// One reader kept across the beat; the quarter turn shared among the fifteen hops by their sizes (theta_i = (pi/4) w_i / 18);
// read along colour's axis n = (1,1,1)/sqrt 3; W_+- = E_15 R_15 ... E_1 R_1; L = (1/2) sum_+- |n x v_+-|^2.
// usage: node kept_leak.mjs
const PI = Math.PI;
const FR = [[[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]], [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]], [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
const subsFrom = (r) => [...FR[r % 3], ...FR[(r + 1) % 3], ...FR[(r + 2) % 3]];
const N3 = [1, 1, 1].map((x) => x / Math.sqrt(3));
const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
  p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const rotQ = (a, th) => { const q = [Math.cos(th), 0, 0, 0]; q[1 + a] = Math.sin(th); return q; };
const readQ = (sg, th, n = N3) => [Math.cos(th), -sg * Math.sin(th) * n[0], -sg * Math.sin(th) * n[1], -sg * Math.sin(th) * n[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const n2 = (a) => a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
const TOTAL = PI / 4, SIZE = 18;
function Wq(k, sg, start = 0, opt = {}) {
  let A = [1, 0, 0, 0];
  for (const [a, w] of subsFrom(start)) { A = qmul(rotQ(a, w * k[a] / 2), A); A = qmul(readQ(sg, (opt.total ?? TOTAL) * w / SIZE), A); }
  return A;
}
function leak(k, start = 0, opt = {}) { let s = 0; for (const sg of [1, -1]) { const W = Wq(k, sg, start, opt); s += n2(cross(N3, [W[1], W[2], W[3]])); } return s / 2; }
// record's K_b at strength 1 on colour's axis
const Kb = (k) => 1 - subsFrom(0).reduce((P, [a, w]) => P * (1 - (2 / 3) * Math.sin(w * k[a] / 2) ** 2), 1);
console.log('KEPT-HAND task 1 (forms b108edc8)');
// K4 exact quadratic form
function M_exact(start, orient) {
  const subs = subsFrom(start); let S = 0; const Z = { 1: [[0, 0], [0, 0], [0, 0]], [-1]: [[0, 0], [0, 0], [0, 0]] };
  for (const [a, w] of subs) {
    for (const sg of [1, -1]) { const ph = orient * 2 * PI * a / 3 - sg * PI * S / 36; Z[sg][a][0] += w * Math.cos(ph); Z[sg][a][1] += w * Math.sin(ph); }
    S += w;
  }
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const sg of [1, -1]) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[a][b] += (Z[sg][a][0] * Z[sg][b][0] + Z[sg][a][1] * Z[sg][b][1]) / 12;
  return M;
}
function M_fd(start, h = 1e-4) {
  const e = (a) => { const v = [0, 0, 0]; v[a] = h; return v; };
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let a = 0; a < 3; a++) M[a][a] = leak(e(a), start) / (h * h);
  for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) { const v = [0, 0, 0]; v[a] = h; v[b] = h; M[a][b] = M[b][a] = (leak(v, start) / (h * h) - M[a][a] - M[b][b]) / 2; }
  return M;
}
const fmtM = (M) => M.map((r) => r.map((x) => x.toFixed(8)).join(' ')).join(' | ');
const quad = (M, u) => { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += u[a] * M[a][b] * u[b]; return s; };
function eig3sym(M) { // Jacobi
  let A = M.map((r) => r.slice()); for (let it = 0; it < 100; it++) { let p = 0, q = 1; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (Math.abs(A[i][j]) > Math.abs(A[p][q])) { p = i; q = j; }
    if (Math.abs(A[p][q]) < 1e-15) break; const th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(th), s = Math.sin(th);
    const B = A.map((r) => r.slice()); for (let k = 0; k < 3; k++) { B[k][p] = c * A[k][p] - s * A[k][q]; B[k][q] = s * A[k][p] + c * A[k][q]; }
    const C = B.map((r) => r.slice()); for (let k = 0; k < 3; k++) { C[p][k] = c * B[p][k] - s * B[q][k]; C[q][k] = s * B[p][k] + c * B[q][k]; } A = C; }
  return [A[0][0], A[1][1], A[2][2]].sort((x, y) => x - y);
}
for (const start of [0, 1, 2]) {
  const Mf = M_fd(start), Mp = M_exact(start, 1), Mm = M_exact(start, -1);
  const dp = Math.max(...Mf.flat().map((x, i) => Math.abs(x - Mp.flat()[i]))), dm = Math.max(...Mf.flat().map((x, i) => Math.abs(x - Mm.flat()[i])));
  const M = dp < dm ? Mp : Mm;
  console.log(`K4 start ${start}: exact M (orientation ${dp < dm ? '+' : '-'}, |exact - FD| ${Math.min(dp, dm).toExponential(2)}): ${fmtM(M)}`);
  const x = [1, 0, 0], y = [0, 1, 0], z = [0, 0, 1];
  const perp1 = [1, -1, 0].map((v) => v / Math.SQRT2), perp2 = [1, 1, -2].map((v) => v / Math.sqrt(6));
  console.log(`    along x, y, z: ${[x, y, z].map((u) => quad(M, u).toFixed(8)).join(', ')}; along n: ${quad(M, N3).toExponential(6)}; trace across n: ${(quad(M, perp1) + quad(M, perp2)).toFixed(8)}; eigenvalues ${eig3sym(M).map((v) => v.toPrecision(8)).join(', ')}; record 4/3 = 1.33333333`);
}
// K5: turning the axes: L(T k) at start 0 against L(k) at the other starts
let t1 = 0, t2 = 0, alike = 0;
let seed = 12345n; const rnd = () => { seed = (seed * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n); return Number(seed >> 11n) / 2 ** 53; };
for (let i = 0; i < 2000; i++) { const k = [0, 1, 2].map(() => PI * (2 * rnd() - 1)); const Tk = [k[1], k[2], k[0]]; const TTk = [k[2], k[0], k[1]];
  t1 = Math.max(t1, Math.abs(leak(Tk, 0) - leak(k, 1)), Math.abs(leak(Tk, 0) - leak(k, 2)));
  t2 = Math.min(Math.abs(leak(Tk, 0) - leak(k, 1)), Math.abs(leak(Tk, 0) - leak(k, 2)));
  alike = Math.max(alike, Math.abs(leak(k, 0) - leak(k, 1))); }
const rel = []; for (let i = 0; i < 2000; i++) { const k = [0, 1, 2].map(() => PI * (2 * rnd() - 1)); const Tk = [k[1], k[2], k[0]]; rel.push([Math.abs(leak(Tk, 0) - leak(k, 1)), Math.abs(leak(Tk, 0) - leak(k, 2))]); }
console.log(`K5  max |L(Tk, start 0) - L(k, start 1)| = ${Math.max(...rel.map((r) => r[0])).toExponential(2)}; against start 2: ${Math.max(...rel.map((r) => r[1])).toExponential(2)}; max |L(k,0) - L(k,1)| = ${alike.toExponential(3)}`);
// K2: zero set on a 48^3 grid
const N = 48; let zeros = 0, minOff = Infinity, argmin = null;
for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) { const k = [i, j, l].map((m) => -PI + m * 2 * PI / N); const v = leak(k); if (v < 1e-12) zeros++; if (Math.hypot(...k) > 1e-9 && v < minOff) { minOff = v; argmin = k; } }
console.log(`K2  48^3 grid (with the origin): points with L < 1e-12: ${zeros}; least L off the origin ${minOff.toExponential(4)} at k/pi = ${argmin.map((x) => (x / PI).toFixed(4)).join(',')}`);
// K6: the 36 nodes by orbit
const th = Math.asin((Math.sqrt(5) - 1) / 2);
const orbits = [['origin', [[0, 0, 0]]], ['(pi/3) e_a', []], ['(2pi/3) e_a', []], ['pi e_a', []], ['(pi,pi,0)', []], ['(pi,pi,pi)', [[PI, PI, PI]]], ['(pi/2)^3 prod+', []], ['(pi/2)^3 prod-', []], ['theta eps', []], ['(pi-theta) eps', []]];
for (let a = 0; a < 3; a++) for (const sg of [1, -1]) { const k1 = [0, 0, 0]; k1[a] = sg * PI / 3; orbits[1][1].push(k1); const k2 = [0, 0, 0]; k2[a] = sg * 2 * PI / 3; orbits[2][1].push(k2); const k3 = [0, 0, 0]; k3[a] = PI; if (sg > 0) orbits[3][1].push(k3); }
orbits[4][1].push([PI, PI, 0], [0, PI, PI], [PI, 0, PI]);
for (let m = 0; m < 8; m++) { const e = [m & 1 ? 1 : -1, m & 2 ? 1 : -1, m & 4 ? 1 : -1], pr = e[0] * e[1] * e[2]; orbits[pr > 0 ? 6 : 7][1].push(e.map((x) => x * PI / 2)); if (pr < 0) { orbits[8][1].push(e.map((x) => x * th)); orbits[9][1].push(e.map((x) => x * (PI - th))); } }
let cnt = 0, lo = Infinity, hi = -Infinity;
for (const [name, ks] of orbits) { const ls = ks.map((k) => leak(k)), kb = ks.map(Kb); cnt += ks.length;
  if (name !== 'origin') { lo = Math.min(lo, ...ls); hi = Math.max(hi, ...ls); }
  console.log(`K6  ${name.padEnd(16)} ${String(ks.length).padStart(2)} nodes: L ${Math.min(...ls).toPrecision(8)} to ${Math.max(...ls).toPrecision(8)}; record K_b(1) ${Math.min(...kb).toPrecision(6)} to ${Math.max(...kb).toPrecision(6)}`); }
console.log(`K6  ${cnt} nodes; the 35 off the origin: L from ${lo.toPrecision(6)} to ${hi.toPrecision(6)}`);
// K4 in cosines: M_ab = (1/6) cos(2 pi (a - b)/3) sum_{i in a, j in b} w_i w_j cos(pi (S_{i-1} - S_{j-1}) / 36)
{
  const subs = subsFrom(0); const Sb = []; let S = 0; for (const [, w] of subs) { Sb.push(S); S += w; }
  const Mc = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  subs.forEach(([a, wi], i) => subs.forEach(([b, wj], j) => { C[a][b] += wi * wj * Math.cos(PI * (Sb[i] - Sb[j]) / 36); }));
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) Mc[a][b] = (a === b ? 1 : -0.5) * C[a][b] / 6;
  const Me = M_exact(0, -1); const d = Math.max(...Mc.flat().map((x, i) => Math.abs(x - Me.flat()[i])));
  console.log(`K4  cosine form against the exact Z form: ${d.toExponential(2)}; C_ab = ${C.map((r) => r.map((x) => x.toFixed(10)).join(' ')).join(' | ')}`);
  const avg = [0, 1, 2].map((r) => M_exact(r, -1)).reduce((A, M) => A.map((row, a) => row.map((x, b) => x + M[a][b] / 3)), [[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
  console.log(`K5  M averaged over the three starts: diagonal ${avg[0][0].toFixed(8)}, off-diagonal ${avg[0][1].toFixed(8)}; across n ${(avg[0][0] - avg[0][1]).toFixed(8)}, along n ${(avg[0][0] + 2 * avg[0][1]).toExponential(6)}`);
  // the exact interaction identity (K3 + K4): L = (1/2) sum |x_perp|^2 with X = P_15^-1 W, at random k
  let dmax = 0;
  for (let t = 0; t < 500; t++) { const k = [0, 1, 2].map(() => PI * (2 * rnd() - 1)); let s = 0;
    for (const sg of [1, -1]) { const W = Wq(k, sg, 0); const Pinv = readQ(-sg, TOTAL); const X = qmul(Pinv, W); const x = [X[1], X[2], X[3]]; const d = x[0] * N3[0] + x[1] * N3[1] + x[2] * N3[2]; s += n2(x.map((v, i) => v - d * N3[i])); }
    dmax = Math.max(dmax, Math.abs(s / 2 - leak(k))); }
  console.log(`K3  exact: L = (1/2) sum |x_perp|^2, X = P_15^-1 W, at 500 modes: max difference ${dmax.toExponential(2)}`);
}
