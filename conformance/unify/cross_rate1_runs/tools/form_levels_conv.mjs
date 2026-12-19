// CROSS-RATE-1, the host check on the converged solve (the lead's ruling of 2026-12-15 after amendment 2's order check): form_levels.mjs
// (2cf6b304..) with each level polished to a converged eigenpair of H(z) x = z x, the solver of TURN-ONE-2's host change c1bf1178
// (unify/turn-one2-run, conformance/unify/six_spin/sixspin_one.mjs, lev vec=1), taken as its text: from the record's root
// (Durand-Kerner, one refinement, three inverse iterations) the two-sided Rayleigh quotient with H re-evaluated at every step,
// x and the left vector y by three inverse iterations of H(z) - z and its adjoint, z += y^H (H(z) - z) x / (y^H x), two more
// inverse iterations of x at the new z; it stops when ||(H(z) - z) x|| / ||x|| <= 2 b_P, b_P = 16 L 2^-52 + 2 x 216 x 2^-52 x
// 1e-3 x 30, or after 40 steps. Each level also returns its residual, step count and content weights w (form_core's six).
const T = 512;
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
export const levels = (L, tok, key, epsSpin, epsLev, t) => {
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
  const BAR = 2 * (16 * L * 2 ** -52 + 2 * 216 * 2 ** -52 * 1e-3 * 30);
  const nrm = (v) => { const nn = Math.sqrt(v.reduce((q, y) => q + abs2(y), 0)); return v.map((y) => [y[0] / nn, y[1] / nn]); };
  const resid = (M, x) => Math.sqrt(M.reduce((q, rw) => q + abs2(rw.reduce((acc, m, b) => add(acc, mulc(m, x[b])), c(0))), 0)) / Math.sqrt(x.reduce((q, y) => q + abs2(y), 0));
  return rt.map((r00) => { let r0 = r00, Hm = Hof(r0).map((row, a) => row.map((x, b) => (a === b ? sub(x, r0) : x)));
    let x = Array.from({ length: 6 }, () => c(1)); for (let it = 0; it < 3; it++) { x = solve(Hm, x); const nn = Math.sqrt(x.reduce((q, y) => q + abs2(y), 0)); x = x.map((y) => [y[0] / nn, y[1] / nn]); }
    let steps = 0, res = resid(Hm, x); let y = Array.from({ length: 6 }, () => c(1));
    while (!(res <= BAR) && steps < 40) { const HmH = Hm.map((row, a) => row.map((_, b) => conj(Hm[b][a])));
      for (let it = 0; it < 3; it++) { x = nrm(solve(Hm, x)); y = nrm(solve(HmH, y)); }
      let num = c(0), den = c(0); for (let a = 0; a < 6; a++) { let hxv = c(0); for (let b = 0; b < 6; b++) hxv = add(hxv, mulc(Hm[a][b], x[b])); num = add(num, mulc(conj(y[a]), hxv)); den = add(den, mulc(conj(y[a]), x[a])); }
      r0 = add(r0, mulc(num, inv(den))); steps++;
      Hm = Hof(r0).map((row, a) => row.map((v, b) => (a === b ? sub(v, r0) : v))); for (let it = 0; it < 2; it++) x = nrm(solve(Hm, x)); res = resid(Hm, x); }
    const h = 0.5, w = [abs2(add(x[4], x[2])) * h, abs2(sub(x[4], x[2])) * h, abs2(add(x[5], x[1])) * h, abs2(sub(x[5], x[1])) * h, abs2(x[3]), abs2(x[0])];
    return { rate: -Math.log(abs2(r0)), z: r0, x, w, res, steps, conv: res <= BAR }; }).sort((p, q) => p.rate - q.rate);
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
export const e2Start = (dm) => { const de = [...dm]; for (const [p, q] of [[4, 2], [5, 1]]) { const m = 0.5 * (de[p] + de[q]); de[p] = m; de[q] = m; } const ev = evenStarts(de); return ev.length === 3 ? ev[1] : null; };
// the form's sum of levels with their weights for the start s
export const formF = (lv, s) => {
  const X = lv.map((l) => l.x); const n = 6; const M = Array.from({ length: n }, (_, j) => [...X.map((x) => [...x[j]]), c(s[j])]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (abs2(M[r][i]) > abs2(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; const iv = inv(M[i][i]); for (let r = 0; r < n; r++) if (r !== i) { const fct = mulc(M[r][i], iv); for (let k = i; k <= n; k++) M[r][k] = sub(M[r][k], mulc(fct, M[i][k])); } }
  const a = M.map((r, i) => mulc(r[n], inv(r[i])));
  const wt = lv.map((l, k) => { let o = c(0); for (let j = 0; j < n; j++) o = add(o, mulc(c(s[j]), l.x[j])); return mulc(a[k], o); });
  const F = new Array(T); const zp = lv.map(() => c(1));
  for (let t = 1; t <= T; t++) { let A = c(0); for (let k = 0; k < n; k++) { zp[k] = mulc(zp[k], lv[k].z); A = add(A, mulc(wt[k], zp[k])); } F[t - 1] = abs2(A); }
  return F;
};
export const formWeights = (lv, s) => {
  const X = lv.map((l) => l.x); const n = 6; const M = Array.from({ length: n }, (_, j) => [...X.map((x) => [...x[j]]), c(s[j])]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (abs2(M[r][i]) > abs2(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; const iv = inv(M[i][i]); for (let r = 0; r < n; r++) if (r !== i) { const fct = mulc(M[r][i], iv); for (let k = i; k <= n; k++) M[r][k] = sub(M[r][k], mulc(fct, M[i][k])); } }
  const a = M.map((r, i) => mulc(r[n], inv(r[i])));
  return lv.map((l, k) => { let o = c(0); for (let j = 0; j < n; j++) o = add(o, mulc(c(s[j]), l.x[j])); return mulc(a[k], o); });
};
// the single dominant level of the sum: |w_k|^2 |z_k|^(2t), k the level of largest |w_k|
export const oneLevelF = (lv, s, T) => { const w = formWeights(lv, s); let b = 0; for (let k = 1; k < w.length; k++) if (abs2(w[k]) > abs2(w[b])) b = k; const a2 = abs2(w[b]), r2 = abs2(lv[b].z); const F = new Array(T); let p = 1; for (let t = 1; t <= T; t++) { p *= r2; F[t - 1] = a2 * p; } return F; };
