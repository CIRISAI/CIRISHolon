// unstaked arithmetic: MIRROR-1's odd pair. Measured rate (kernel tables) against (i) the amplitude iterated beat by beat with K0 = 1 - c P alone,
// and (ii) the closed form from the rank-two secular equation.
import { readFileSync } from 'node:fs';
const D = process.argv[2], TAG = process.argv[3] ?? '0', EPS = Number(process.argv[4] ?? 2 ** -10), TP = Number(process.argv[5] ?? 0.5); const T = 512, L = 21, NQ = 42;
const dv = new DataView(new ArrayBuffer(8));
const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const lines = (f) => readFileSync(f, 'utf8').split('\n').filter(Boolean);
const lsq = (xs, ys) => { let sx = 0, sy = 0, sxx = 0, sxy = 0; const m = xs.length; for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; } return (m * sxy - sx * sy) / (m * sxx - sx * sx); };
const G = (F, a = 64, b = T) => { const xs = [], ys = []; for (let t = a; t <= b; t++) { xs.push(t); ys.push(Math.log(F[t - 1])); } return -lsq(xs, ys); };
const table = (f) => { const m = new Map(); for (const line of lines(f)) { const i = line.indexOf(' '); const [, key, st] = line.slice(0, i).split('|'); if (!m.has(key)) m.set(key, []); m.get(key)[Number(st)] = line.slice(i + 1).trim().split(' ').map(fx); } return m; };
// complex helpers
const c = (re, im = 0) => [re, im], add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mulc = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], conj = (a) => [a[0], -a[1]];
const inv = (a) => { const d = a[0] * a[0] + a[1] * a[1]; return [a[0] / d, -a[1] / d]; };
const m2mul = (A, B) => [[add(mulc(A[0][0], B[0][0]), mulc(A[0][1], B[1][0])), add(mulc(A[0][0], B[0][1]), mulc(A[0][1], B[1][1]))], [add(mulc(A[1][0], B[0][0]), mulc(A[1][1], B[1][0])), add(mulc(A[1][0], B[0][1]), mulc(A[1][1], B[1][1]))]];
const m2inv = (A) => { const d = inv(sub(mulc(A[0][0], A[1][1]), mulc(A[0][1], A[1][0]))); return [[mulc(A[1][1], d), mulc([-A[0][1][0], -A[0][1][1]], d)], [mulc([-A[1][0][0], -A[1][0][1]], d), mulc(A[0][0], d)]]; };
const m2v = (A, v) => [add(mulc(A[0][0], v[0]), mulc(A[0][1], v[1])), add(mulc(A[1][0], v[0]), mulc(A[1][1], v[1]))];
const ip = (a, b) => add(mulc(conj(a[0]), b[0]), mulc(conj(a[1]), b[1]));
// the walk
const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
const SUBS = orders.flatMap(([a, b, cc]) => [[a, 3], [b, 3], [cc, 6], [b, 3], [a, 3]]);
const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const rot = (a, t) => { const q = [Math.cos(t), 0, 0, 0]; q[a + 1] = Math.sin(t); return q; };
const beat = (k, eps) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = qmul(rot(a, k[a] * s * (a === 0 ? 1 + eps : 1) / 2), acc); return acc; };
const su2 = ([w, x, y, z]) => [[c(w, -z), c(-y, -x)], [c(y, -x), c(w, z)]];
const up = (v) => { const [x, y, z] = v; if (z > -0.5) { const s = Math.sqrt(2 * (1 + z)); return [c((1 + z) / s), c(x / s, y / s)]; } const s = Math.sqrt(2 * (1 - z)); return [c(x / s, -y / s), c((1 - z) / s)]; };
const tab = table(`${D}/C${TAG}.tab`), cc = 1 - Math.sqrt(1 - TP), two = 2 * Math.PI;
const res = [];
for (const [key, v] of tab) {
  const n2 = Math.floor(Number(key) / L), n3 = Number(key) % L; const kb = [0, two * n2 / L, two * n3 / L].map((x) => x - two);
  const Q = [], B = [], th = [];
  for (let m = 0; m < NQ; m++) { const q = two * m / L; Q.push(beat(kb.map((x) => x + q), EPS)); B.push(su2(Q[m])); th.push(two * m * 2 / 7); }
  const U = (J) => { const q = Q[7 * J], n = Math.hypot(q[1], q[2], q[3]); return up([q[1] / n, q[2] / n, q[3] / n]); };
  const out = { key, meas: [G(v[1]), G(v[2])], it: [], form: [] };
  for (const j of [1, 2]) {
    const up_ = U(3 + j), um = U(3 - j);
    // (i) iterate the amplitude: psi <- W (1 - c P_b) psi, P_b on phi_b(m) = e^{-i b th_m} / sqrt(42)
    let psi = Array.from({ length: NQ }, () => [c(0), c(0)]); const r2 = Math.SQRT1_2;
    psi[7 * (3 + j)] = up_.map((x) => [x[0] * r2, x[1] * r2]); psi[7 * (3 - j)] = um.map((x) => [-x[0] * r2, -x[1] * r2]);
    const o = psi.map((x) => x.map((y) => [...y])); const F = [];
    for (let b = 0; b < T; b++) {
      const ph = th.map((t) => c(Math.cos(-b * t), Math.sin(-b * t)));
      let s = [c(0), c(0)]; for (let m = 0; m < NQ; m++) for (const a of [0, 1]) s[a] = add(s[a], mulc(conj(ph[m]), psi[m][a]));
      for (let m = 0; m < NQ; m++) { for (const a of [0, 1]) psi[m][a] = sub(psi[m][a], mulc(ph[m], [s[a][0] * cc / NQ, s[a][1] * cc / NQ])); psi[m] = m2v(B[m], psi[m]); }
      let a_ = c(0); for (let m = 0; m < NQ; m++) a_ = add(a_, ip(o[m], psi[m])); F.push(a_[0] * a_[0] + a_[1] * a_[1]);
    }
    out.it.push(G(F));
    // (ii) the closed form: the root of det(1 - c R(z)) = 0 next to z0, R(z) = (1/42) sum_m X_m (X_m - z)^-1, X_m = e^{i th_m} B_m
    const q = Q[7 * (3 + j)], w = Math.hypot(q[1], q[2], q[3]); const z0 = c(q[0], -w);
    const proj = (u) => [[mulc(u[0], conj(u[0])), mulc(u[0], conj(u[1]))], [mulc(u[1], conj(u[0])), mulc(u[1], conj(u[1]))]];
    const sc = (M, x) => M.map((row) => row.map((y) => mulc(y, x))); const madd = (M, N) => M.map((row, a) => row.map((y, b) => add(y, N[a][b])));
    const one = [[c(1), c(0)], [c(0), c(1)]];
    const Pi0 = sc(madd(proj(up_), proj(um)), c(1 / NQ));
    const Rreg = (z) => { let R = [[c(0), c(0)], [c(0), c(0)]];
      for (let m = 0; m < NQ; m++) { const e = c(Math.cos(th[m]), Math.sin(th[m]));
        if (m === 7 * (3 + j) || m === 7 * (3 - j)) { const u = m === 7 * (3 + j) ? up_ : um; const zb = conj(z0); R = madd(R, sc(madd(one, sc(proj(u), c(-1))), mulc(mulc(zb, inv(sub(zb, z))), c(1 / NQ)))); continue; }
        const X = sc(B[m], e); const Xz = [[sub(X[0][0], z), X[0][1]], [X[1][0], sub(X[1][1], z)]]; R = madd(R, sc(m2mul(X, m2inv(Xz)), c(1 / NQ))); }
      return R; };
    let zeta = c(0), first = null;
    for (let it = 0; it < 30; it++) { const z = mulc(z0, sub(c(1), zeta)); const A = madd(one, sc(Rreg(z), c(-cc))); const N = sc(m2mul(m2inv(A), Pi0), c(cc));
      const tr = add(N[0][0], N[1][1]), det = sub(mulc(N[0][0], N[1][1]), mulc(N[0][1], N[1][0]));
      // the smaller root of mu^2 - tr mu + det = 0, as det / (larger root); the larger is tr - det / tr to this order, iterated
      let big = tr; for (let r = 0; r < 20; r++) big = sub(tr, mulc(det, inv(big))); zeta = mulc(det, inv(big)); if (it === 0) first = zeta; }
    const zf = sub(c(1), zeta); out.form.push(-Math.log(zf[0] * zf[0] + zf[1] * zf[1])); out.bare = (out.bare ?? []).concat(2 * first[0]);
  }
  res.push(out);
}
const stat = (name, f) => { const r = res.flatMap((x) => [0, 1].map((j) => f(x, j))).sort((a, b) => a - b); console.log(`${name}: min ${r[0].toFixed(6)} median ${r[Math.floor(r.length / 2)].toFixed(6)} max ${r[r.length - 1].toFixed(6)} (${r.length} values)`); };
console.log(`table C${TAG}, turn ${EPS}, strength ${TP}, c = ${cc.toFixed(6)}`);
stat('iterated amplitude / measured', (x, j) => x.it[j] / x.meas[j]);
stat('closed form / measured', (x, j) => x.form[j] / x.meas[j]);
stat('closed form / iterated amplitude', (x, j) => x.form[j] / x.it[j]);
stat('first pass of the form (z = z0 in R) / measured', (x, j) => x.bare[j] / x.meas[j]);
res.filter((_, i) => i % 12 === 0).forEach((x) => console.log(x.key, 'meas', x.meas.map((y) => y.toExponential(5)).join(' '), 'iter', x.it.map((y) => y.toExponential(5)).join(' '), 'form', x.form.map((y) => y.toExponential(5)).join(' ')));
