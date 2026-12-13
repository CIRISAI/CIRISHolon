// unstaked arithmetic: the six copies with their spin. The kept branch's one-beat map on the block is W (1 - c P), P the plane's projector on both
// spin states; its eigenvalues next to the six copies' levels are those of H = (1 - c G) diag(z_c), G_cc' = <u_c| A^-1 |u_c'> / 42,
// A = 1 - c R_reg(z). Compare -2 ln|z| of H's six eigenvalues with the kernel's measured rates.
import { readFileSync } from 'node:fs';
const D = process.argv[2], TAG = process.argv[3] ?? '0', EPS = Number(process.argv[4] ?? 2 ** -10), TP = Number(process.argv[5] ?? 0.5); const T = 512, L = 21, NQ = 42;
// branch C (default): the block built on the base moved back 3 copies, tables C*; branch Z (6th argument Z): built on the base, tables Y*
const BR = process.argv[6] ?? 'C';
const dv = new DataView(new ArrayBuffer(8));
const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const lines = (f) => readFileSync(f, 'utf8').split('\n').filter(Boolean);
const lsq = (xs, ys) => { let sx = 0, sy = 0, sxx = 0, sxy = 0; const m = xs.length; for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; } return (m * sxy - sx * sy) / (m * sxx - sx * sx); };
const G = (F, a = 64, b = T) => { const xs = [], ys = []; for (let t = a; t <= b; t++) { xs.push(t); ys.push(Math.log(F[t - 1])); } return -lsq(xs, ys); };
const table = (f) => { const m = new Map(); for (const line of lines(f)) { const i = line.indexOf(' '); const [, key, st] = line.slice(0, i).split('|'); if (!m.has(key)) m.set(key, []); m.get(key)[Number(st)] = line.slice(i + 1).trim().split(' ').map(fx); } return m; };
const c = (re, im = 0) => [re, im], add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mulc = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], conj = (a) => [a[0], -a[1]], abs2 = (a) => a[0] * a[0] + a[1] * a[1];
const inv = (a) => { const d = abs2(a); return [a[0] / d, -a[1] / d]; };
const m2mul = (A, B) => [[add(mulc(A[0][0], B[0][0]), mulc(A[0][1], B[1][0])), add(mulc(A[0][0], B[0][1]), mulc(A[0][1], B[1][1]))], [add(mulc(A[1][0], B[0][0]), mulc(A[1][1], B[1][0])), add(mulc(A[1][0], B[0][1]), mulc(A[1][1], B[1][1]))]];
const m2inv = (A) => { const d = inv(sub(mulc(A[0][0], A[1][1]), mulc(A[0][1], A[1][0]))); return [[mulc(A[1][1], d), mulc([-A[0][1][0], -A[0][1][1]], d)], [mulc([-A[1][0][0], -A[1][0][1]], d), mulc(A[0][0], d)]]; };
const m2v = (A, v) => [add(mulc(A[0][0], v[0]), mulc(A[0][1], v[1])), add(mulc(A[1][0], v[0]), mulc(A[1][1], v[1]))];
const ip = (a, b) => add(mulc(conj(a[0]), b[0]), mulc(conj(a[1]), b[1]));
const sc = (M, x) => M.map((row) => row.map((y) => mulc(y, x))); const madd = (M, N) => M.map((row, a) => row.map((y, b) => add(y, N[a][b])));
const proj = (u) => [[mulc(u[0], conj(u[0])), mulc(u[0], conj(u[1]))], [mulc(u[1], conj(u[0])), mulc(u[1], conj(u[1]))]];
const one = [[c(1), c(0)], [c(0), c(1)]];
const det = (M0) => { const M = M0.map((r) => r.map((x) => [...x])); const n = M.length; let d = c(1); for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (abs2(M[r][i]) > abs2(M[p][i])) p = r; if (p !== i) { [M[i], M[p]] = [M[p], M[i]]; d = [-d[0], -d[1]]; } d = mulc(d, M[i][i]); if (abs2(M[i][i]) === 0) return c(0); const iv = inv(M[i][i]); for (let r = i + 1; r < n; r++) { const f = mulc(M[r][i], iv); for (let k = i; k < n; k++) M[r][k] = sub(M[r][k], mulc(f, M[i][k])); } } return d; };
const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
const SUBS = orders.flatMap(([a, b, cc]) => [[a, 3], [b, 3], [cc, 6], [b, 3], [a, 3]]);
const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const rot = (a, t) => { const q = [Math.cos(t), 0, 0, 0]; q[a + 1] = Math.sin(t); return q; };
const beat = (k, eps) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = qmul(rot(a, k[a] * s * (a === 0 ? 1 + eps : 1) / 2), acc); return acc; };
const su2 = ([w, x, y, z]) => [[c(w, -z), c(-y, -x)], [c(y, -x), c(w, z)]];
const up = (v) => { const [x, y, z] = v; if (z > -0.5) { const s = Math.sqrt(2 * (1 + z)); return [c((1 + z) / s), c(x / s, y / s)]; } const s = Math.sqrt(2 * (1 - z)); return [c(x / s, -y / s), c((1 - z) / s)]; };
const tab = table(`${D}/${BR === 'Z' ? 'Y' : 'C'}${TAG}.tab`), cc = 1 - Math.sqrt(1 - TP), two = 2 * Math.PI;
const res = [];
for (const [key, v] of tab) {
  const n2 = Math.floor(Number(key) / L), n3 = Number(key) % L; const kb = [0, two * n2 / L, two * n3 / L].map((x) => (BR === 'Z' ? x : x - two));
  const Q = [], B = [], th = [];
  for (let m = 0; m < NQ; m++) { const q = two * m / L; Q.push(beat(kb.map((x) => x + q), EPS)); B.push(su2(Q[m])); th.push(two * m * 2 / 7); }
  const u = [], z = [];
  for (let J = 0; J < 6; J++) { const q = Q[7 * J], n = Math.hypot(q[1], q[2], q[3]); u.push(up([q[1] / n, q[2] / n, q[3] / n])); z.push(c(q[0], -n)); }
  const Rreg = (zz) => { let R = [[c(0), c(0)], [c(0), c(0)]];
    for (let m = 0; m < NQ; m++) { const e = c(Math.cos(th[m]), Math.sin(th[m]));
      if (m % 7 === 0) { const J = m / 7, zb = conj(z[J]); R = madd(R, sc(madd(one, sc(proj(u[J]), c(-1))), mulc(mulc(zb, inv(sub(zb, zz))), c(1 / NQ)))); continue; }
      const X = sc(B[m], e); const Xz = [[sub(X[0][0], zz), X[0][1]], [X[1][0], sub(X[1][1], zz)]]; R = madd(R, sc(m2mul(X, m2inv(Xz)), c(1 / NQ))); }
    return R; };
  const zmid = z[BR === 'Z' ? 0 : 3]; // the base copy
  const Hof = (zz) => { const Ai = m2inv(madd(one, sc(Rreg(zz), c(-cc)))); const H = [];
    for (let a = 0; a < 6; a++) { H.push([]); for (let b = 0; b < 6; b++) { const g = ip(u[a], m2v(Ai, u[b])); let h = [-cc * g[0] / NQ, -cc * g[1] / NQ]; if (a === b) h = add(h, c(1)); H[a].push(mulc(h, z[b])); } } return H; };
  // roots of det(zeta - (H - zmid) / s) by Durand-Kerner, s the scale
  const s = 1e-3;
  const roots = (H) => { const Hs = H.map((row, a) => row.map((x, b) => { const y = a === b ? sub(x, zmid) : x; return [y[0] / s, y[1] / s]; }));
    const p = (ze) => det(Hs.map((row, a) => row.map((x, b) => (a === b ? sub(ze, x) : [-x[0], -x[1]]))));
    let r = Array.from({ length: 6 }, (_, i) => { const a = 0.4 + two * i / 6; return c(30 * Math.cos(a), 30 * Math.sin(a)); });
    for (let it = 0; it < 3000; it++) { const old = r.map((x) => [...x]); let mv = 0; for (let i = 0; i < 6; i++) { let den = c(1); for (let j = 0; j < 6; j++) if (j !== i) den = mulc(den, sub(r[i], old[j])); const st = mulc(p(r[i]), inv(den)); r[i] = sub(r[i], st); mv = Math.max(mv, abs2(st)); } if (mv < 1e-40) break; }
    return r.map((ze) => add(zmid, [ze[0] * s, ze[1] * s])); };
  let rt = roots(Hof(zmid));
  // one refinement: G at each root
  rt = rt.map((r0) => { const cand = roots(Hof(r0)); let best = cand[0]; for (const x of cand) if (abs2(sub(x, r0)) < abs2(sub(best, r0))) best = x; return best; });
  const rates = rt.map((x) => -Math.log(abs2(x))).sort((a, b) => a - b);
  res.push({ key, meas: [1, 2, 3, 4, 5].map((i) => G(v[i])), gb: -Math.log(v[0][0]), rates });
}
// match: each measured light rate against the nearest root's rate (in ratio)
const near = (x, rs) => rs.reduce((b, r) => (Math.abs(Math.log(r / x)) < Math.abs(Math.log(b / x)) ? r : b), rs[0]);
const names = BR === 'Z' ? ['z_1', 'z_2', 'z_3', 'z_4', 'z_5'] : ['o_1', 'o_2', 'e_1', 'e_2', 'e_3'];
console.log(`table ${BR === 'Z' ? 'Y' : 'C'}${TAG}, turn ${EPS}, strength ${TP}`);
for (let i = 0; i < 5; i++) { const r = res.map((x) => near(x.meas[i], x.rates.slice(0, 5)) / x.meas[i]).sort((a, b) => a - b); const in1 = r.filter((y) => Math.abs(y - 1) < 0.01).length, in10 = r.filter((y) => Math.abs(y - 1) < 0.1).length; console.log(`${names[i]}: nearest light root / measured: min ${r[0].toFixed(4)} median ${r[54].toFixed(5)} max ${r[107].toFixed(4)}; within 1 %: ${in1} of 108; within 10 %: ${in10} of 108`); }
{ const r = res.map((x) => x.rates[5] / x.gb).sort((a, b) => a - b); console.log(`heavy root's rate / (-ln F_b(1)): min ${r[0].toFixed(5)} median ${r[54].toFixed(5)} max ${r[107].toFixed(5)}`); }
res.filter((_, i) => i % 18 === 0).forEach((x) => console.log(x.key, 'meas', x.meas.map((y) => y.toExponential(3)).join(' '), '| roots', x.rates.map((y) => y.toExponential(3)).join(' ')));
