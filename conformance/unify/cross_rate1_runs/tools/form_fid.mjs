// CROSS-RATE-1, after G-ONE red at strength 1/8 (logs/gcells.txt, 6a2719d9): e_2's fidelity as the six-spin form gives it,
// read with G-ONE's own half-rates, beside the walk's. The form is a formula; no kernel job is made.
//   node form_fid.mjs <data root> <out file> <L/tag> [<L/tag> ...]      e.g. 21/C18 21/C0x18 21/C2x18 27/C18 ...
// At each mode of a cell (box L, the cell's turn eps from the referee's .ref, strength from the tag):
//  - the form's six levels z_k and right vectors x_k, from the arithmetic of form_core.mjs `levels` (copied here whole, with
//    z and x returned; a development check holds its rates equal to form_core's to the bit at every mode);
//  - e_2's start as br3ref mirror builds it: the copies' levels E_j - E_mid from the .ref, each pair's two set to their mean,
//    the eigenvectors of P diag(E) P off b = (1,..,1)/sqrt 6 (Helmert basis, Jacobi, as br3ref `light`), the odd pair
//    removed, the even three largest eigenvalue first, e_2 the second; its coefficients sit on |j, u_j>, j the form's J;
//  - the form's sum of levels with their weights: s = sum_k a_k x_k (a solved from the six x_k), the amplitude
//    A(t) = sum_k a_k <s|x_k> z_k^t, F(t) = |A(t)|^2, t = 1 .. 512 beats;
//  - G-ONE's reading of F: G over beats 64 to 512, its halves 64 to 288 and 288 to 512, one rate when they differ by at most
//    0.125 of the larger; the same reading of the walk's e_2 series (start 4 of the cell's table).
// Per cell: medians of the walk's and the form's two half-rates and their relative gap, the count of modes where the form is
// one rate, and the count where each of the form's half-rates lies within ln 1.125 of the walk's.
import { readFileSync, writeFileSync } from 'node:fs';
import { levels as levelsCore } from '../../six_spin/form_core.mjs';
const T = 512, HALF = 288, TOK = 54;
const dv = new DataView(new ArrayBuffer(8)); const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const lsq = (xs, ys) => { let sx = 0, sy = 0, sxx = 0, sxy = 0; const m = xs.length; for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; } return (m * sxy - sx * sy) / (m * sxx - sx * sx); };
const G = (F, a = 64, b = T) => { const xs = [], ys = []; for (let t = a; t <= b; t++) { xs.push(t); ys.push(Math.log(F[t - 1])); } return -lsq(xs, ys); };
const median = (v) => { const s = [...v].sort((a, b) => a - b), m = s.length; return m === 0 ? NaN : m % 2 ? s[(m - 1) / 2] : 0.5 * (s[m / 2 - 1] + s[m / 2]); };
const gap = (a, b) => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b));
const STR = { 78: 0.875, 34: 0.75, 12: 0.5, 14: 0.25, 18: 0.125 };
const sfxOf = (tag) => (/^C[012]$/.test(tag) ? '12' : tag.includes('x') ? tag.split('x')[1] : tag.slice(1));

// ---- form_core.mjs `levels`, whole, returning z and x as well ----
const c = (re, im = 0) => [re, im];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mulc = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], conj = (a) => [a[0], -a[1]], abs2 = (a) => a[0] * a[0] + a[1] * a[1];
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
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const frac = (L, tok) => { const p = (tok / 2) % L; if (p === 0) return [0, 1]; const g = gcd(p, L); return [p / g, L / g]; };
const two = 2 * Math.PI;
const levels = (L, tok, key, epsSpin, epsLev, t) => {
  const NQ = 2 * L, TH3 = L / 3, [TPN, TPD] = frac(L, tok), SG = -1, cc = 1 - Math.sqrt(1 - t);
  const n2 = Math.floor(key / L), n3 = key % L; const kb = [0, two * n2 / L, two * n3 / L].map((x) => x - two);
  const Q = [], B = [], th = [];
  for (let m = 0; m < NQ; m++) { const q = two * m / L; Q.push(beat(kb.map((x) => x + q), epsLev)); B.push(su2(Q[m])); th.push(two * m * TPN / TPD); }
  const u = [], z = [];
  for (let J = 0; J < 6; J++) { const qs = epsSpin === epsLev ? Q[TH3 * J] : beat(kb.map((x) => x + two * TH3 * J / L), epsSpin); const ns = Math.hypot(qs[1], qs[2], qs[3]); u.push(up([qs[1] / ns, qs[2] / ns, qs[3] / ns])); const q = Q[TH3 * J], n = Math.hypot(q[1], q[2], q[3]); z.push(c(q[0], -n)); }
  const Rreg = (zz) => { let R = [[c(0), c(0)], [c(0), c(0)]];
    for (let m = 0; m < NQ; m++) { const e = c(Math.cos(th[m]), Math.sin(th[m]));
      if (m % TH3 === 0) { const J = m / TH3, zb = conj(z[J]); R = madd(R, sc(madd(one, sc(proj(u[J]), c(-1))), mulc(mulc(zb, inv(sub(zb, zz))), c(1 / NQ)))); continue; }
      const X = sc(B[m], e); const Xz = [[sub(X[0][0], zz), X[0][1]], [X[1][0], sub(X[1][1], zz)]]; R = madd(R, sc(m2mul(X, m2inv(Xz)), c(1 / NQ))); }
    return R; };
  const zmid = z[3];
  const Hof = (zz) => { const Ai = m2inv(madd(one, sc(Rreg(zz), c(-cc)))); const H = [];
    for (let a = 0; a < 6; a++) { H.push([]); for (let b = 0; b < 6; b++) { const g = ip(u[a], m2v(Ai, u[b])); let h = [SG * cc * g[0] / NQ, SG * cc * g[1] / NQ]; if (a === b) h = add(h, c(1)); H[a].push(mulc(h, z[b])); } } return H; };
  const s = 1e-3;
  const roots = (H) => { const Hs = H.map((row, a) => row.map((x, b) => { const y = a === b ? sub(x, zmid) : x; return [y[0] / s, y[1] / s]; }));
    const p = (ze) => det(Hs.map((row, a) => row.map((x, b) => (a === b ? sub(ze, x) : [-x[0], -x[1]]))));
    let r = Array.from({ length: 6 }, (_, i) => { const a = 0.4 + two * i / 6; return c(30 * Math.cos(a), 30 * Math.sin(a)); });
    for (let it = 0; it < 3000; it++) { const old = r.map((x) => [...x]); let mv = 0; for (let i = 0; i < 6; i++) { let den = c(1); for (let j = 0; j < 6; j++) if (j !== i) den = mulc(den, sub(r[i], old[j])); const st = mulc(p(r[i]), inv(den)); r[i] = sub(r[i], st); mv = Math.max(mv, abs2(st)); } if (mv < 1e-40) break; }
    return r.map((ze) => add(zmid, [ze[0] * s, ze[1] * s])); };
  let rt = roots(Hof(zmid));
  rt = rt.map((r0) => { const cand = roots(Hof(r0)); let best = cand[0]; for (const x of cand) if (abs2(sub(x, r0)) < abs2(sub(best, r0))) best = x; return best; });
  const solve = (M0, b0) => { const n = 6, M = M0.map((r, i) => [...r.map((x) => [...x]), [...b0[i]]]);
    for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (abs2(M[r][i]) > abs2(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; if (abs2(M[i][i]) === 0) M[i][i] = c(1e-300);
      const iv = inv(M[i][i]); for (let r = 0; r < n; r++) if (r !== i) { const fct = mulc(M[r][i], iv); for (let k = i; k <= n; k++) M[r][k] = sub(M[r][k], mulc(fct, M[i][k])); } }
    return M.map((r, i) => mulc(r[n], inv(r[i]))); };
  return rt.map((r0) => { const Hm = Hof(r0).map((row, a) => row.map((x, b) => (a === b ? sub(x, r0) : x)));
    let x = Array.from({ length: 6 }, () => c(1)); for (let it = 0; it < 3; it++) { x = solve(Hm, x); const nn = Math.sqrt(x.reduce((q, y) => q + abs2(y), 0)); x = x.map((y) => [y[0] / nn, y[1] / nn]); }
    return { rate: -Math.log(abs2(r0)), z: r0, x }; }).sort((p, q) => p.rate - q.rate);
};
// ---- e_2's start, as br3ref mirror builds it (mid = 3: pairs (4, 2) and (5, 1); the middle 3 and the edge 0) ----
const evenStarts = (de) => {
  const NC = 6, n = 5, h = Array.from({ length: n }, () => new Array(NC).fill(0));
  for (let i = 0; i < n; i++) { const nn = Math.sqrt((i + 1) * (i + 2)); for (let j = 0; j <= i; j++) h[i][j] = 1 / nn; h[i][i + 1] = -(i + 1) / nn; }
  const a = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, k) => { let s = 0; for (let j = 0; j < NC; j++) s += h[i][j] * de[j] * h[k][j]; return s; }));
  const v = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, k) => (i === k ? 1 : 0)));
  for (let sw = 0; sw < 100; sw++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] * a[p][q]; if (off === 0) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (a[p][q] === 0) continue; const th = 0.5 * Math.atan2(2 * a[p][q], a[q][q] - a[p][p]); const cs = Math.cos(th), sn = Math.sin(th);
      for (let k = 0; k < n; k++) { const akp = a[k][p], akq = a[k][q]; a[k][p] = cs * akp - sn * akq; a[k][q] = sn * akp + cs * akq; }
      for (let k = 0; k < n; k++) { const apk = a[p][k], aqk = a[q][k]; a[p][k] = cs * apk - sn * aqk; a[q][k] = sn * apk + cs * aqk; }
      for (let k = 0; k < n; k++) { const vkp = v[k][p], vkq = v[k][q]; v[k][p] = cs * vkp - sn * vkq; v[k][q] = sn * vkp + cs * vkq; } } }
  const idx = [...Array(n).keys()].sort((x, y) => a[y][y] - a[x][x]);
  const out = idx.map((i) => Array.from({ length: NC }, (_, j) => { let s = 0; for (let k = 0; k < n; k++) s += v[k][i] * h[k][j]; return s; }));
  const pairs = [[4, 2], [5, 1]]; const isOdd = (w) => Math.abs(w[3]) + Math.abs(w[0]) < 1e-6 && pairs.every(([p, q]) => Math.abs(w[p] + w[q]) < 1e-6);
  return out.filter((w) => !isOdd(w));
};
const e2Start = (dm) => { const de = [...dm]; for (const [p, q] of [[4, 2], [5, 1]]) { const m = 0.5 * (de[p] + de[q]); de[p] = m; de[q] = m; } const ev = evenStarts(de); return ev.length === 3 ? ev[1] : null; };
// the form's sum of levels with their weights for the start s
const formF = (lv, s) => {
  const X = lv.map((l) => l.x); const n = 6; const M = Array.from({ length: n }, (_, j) => [...X.map((x) => [...x[j]]), c(s[j])]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (abs2(M[r][i]) > abs2(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; const iv = inv(M[i][i]); for (let r = 0; r < n; r++) if (r !== i) { const fct = mulc(M[r][i], iv); for (let k = i; k <= n; k++) M[r][k] = sub(M[r][k], mulc(fct, M[i][k])); } }
  const a = M.map((r, i) => mulc(r[n], inv(r[i])));
  const wt = lv.map((l, k) => { let o = c(0); for (let j = 0; j < n; j++) o = add(o, mulc(c(s[j]), l.x[j])); return mulc(a[k], o); });
  const F = new Array(T); const zp = lv.map(() => c(1));
  for (let t = 1; t <= T; t++) { let A = c(0); for (let k = 0; k < n; k++) { zp[k] = mulc(zp[k], lv[k].z); A = add(A, mulc(wt[k], zp[k])); } F[t - 1] = abs2(A); }
  return F;
};
const ROOT = process.argv[2], OUT = process.argv[3], CELLS = process.argv.slice(4);
const out = []; const say = (s) => { console.log(s); out.push(s); };
let devOk = true;
for (const cell of CELLS) {
  const [Ls, tag] = cell.split('/'); const L = Number(Ls), t = STR[sfxOf(tag)], D = `${ROOT}/L${L}`;
  const ref = new Map(readFileSync(`${D}/${tag}.req.ref`, 'utf8').split('\n').filter(Boolean).map((l) => { const w = l.split(' '); return [w[1], { eps: fx(w[2]), dm: w.slice(4, 10).map(fx) }]; }));
  const walk = new Map(); for (const l of readFileSync(`${D}/${tag}.tab`, 'utf8').split('\n').filter(Boolean)) { const i = l.indexOf(' '); const [, key, st] = l.slice(0, i).split('|'); if (st === '4') walk.set(key, l.slice(i + 1).trim().split(' ').map(fx)); }
  const wa = [], wb = [], fa = [], fb = [], wg = [], fg = []; let fOne = 0, wOne = 0, within = 0, n = 0, noStart = 0;
  for (const [key, r] of ref) {
    const Fw = walk.get(key); if (!Fw) continue; const s = e2Start(r.dm); if (!s) { noStart++; continue; }
    const lv = levels(L, TOK, Number(key), r.eps, r.eps, t);
    const core = levelsCore(L, TOK, Number(key), r.eps, r.eps, t); if (core.some((l, k) => l.rate !== lv[k].rate)) devOk = false;
    const Ff = formF(lv, s);
    const [a1, b1, a2, b2] = [G(Fw, 64, HALF), G(Fw, HALF, T), G(Ff, 64, HALF), G(Ff, HALF, T)];
    n++; wa.push(a1); wb.push(b1); fa.push(a2); fb.push(b2); wg.push(gap(a1, b1)); fg.push(gap(a2, b2));
    if (gap(a1, b1) <= 0.125) wOne++; if (gap(a2, b2) <= 0.125) fOne++;
    if (Math.abs(Math.log(a2 / a1)) <= Math.log(1.125) && Math.abs(Math.log(b2 / b1)) <= Math.log(1.125)) within++;
  }
  const e = (x) => x.toExponential(4), f = (x) => x.toFixed(4);
  say(`box ${L} ${tag} (t = ${t}): ${n} modes (no start ${noStart}); walk half-rates ${e(median(wa))}, ${e(median(wb))}, gap ${f(median(wg))}, one rate at ${wOne}; form half-rates ${e(median(fa))}, ${e(median(fb))}, gap ${f(median(fg))}, one rate at ${fOne}; both form half-rates within ln 1.125 of the walk's at ${within} of ${n}`);
}
say(`development check: form_fid's levels equal form_core's rates to the bit at every mode: ${devOk ? 'yes' : 'NO'}`);
writeFileSync(OUT, out.join('\n') + '\n'); console.log('DONE form_fid');
