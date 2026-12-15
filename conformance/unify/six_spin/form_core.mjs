// CROSS-RATE-1 (conformance/unify/CROSS_RATE1_STAKE.md): the six-spin form at one mode, as a function. The arithmetic of
// sixspin_box.mjs form (the levels of H = (1 - c G) diag(z_c), Durand-Kerner with one refinement, the content weights by
// inverse iteration), taken out of its table loop so that the strength and the turn can be varied at one mode. The spin
// vectors u_J of the six copies come from the beat at eps_spin; every other beat (the copies' levels z_J and the block's
// other momenta) from eps_lev; with eps_spin = eps_lev it is sixspin_box's form exactly.
export const c = (re, im = 0) => [re, im];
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
export const beat = (k, eps) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = qmul(rot(a, k[a] * s * (a === 0 ? 1 + eps : 1) / 2), acc); return acc; };
const su2 = ([w, x, y, z]) => [[c(w, -z), c(-y, -x)], [c(y, -x), c(w, z)]];
const up = (v) => { const [x, y, z] = v; if (z > -0.5) { const s = Math.sqrt(2 * (1 + z)); return [c((1 + z) / s), c(x / s, y / s)]; } const s = Math.sqrt(2 * (1 - z)); return [c(x / s, -y / s), c((1 - z) / s)]; };
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const frac = (L, tok) => { const p = (tok / 2) % L; if (p === 0) return [0, 1]; const g = gcd(p, L); return [p / g, L / g]; };
const two = 2 * Math.PI;
// the mirror modes, as br3ref mirror enumerates them: (0, n2, n3), exactly one of n2, n3 a multiple of L/3, off V-C's cone
export const mirrorModes = (L) => { const third = L / 3, out = []; for (let n2 = 0; n2 < L; n2++) for (let n3 = 0; n3 < L; n3++) { if ((n2 % third === 0) === (n3 % third === 0)) continue; const q = beat([0, two * n2 / L, two * n3 / L], 0); if (Math.hypot(q[1], q[2], q[3]) <= 1e-12) continue; out.push(n2 * L + n3); } return out; };
// the copies' spin vectors and levels at a mode and turn (branch C): angles between u_c and u_-c for c = 1, 2, and the splits E_c - E_0
export const copies = (L, key, eps) => { const TH3 = L / 3, n2 = Math.floor(key / L), n3 = key % L; const kb = [0, two * n2 / L, two * n3 / L].map((x) => x - two);
  const u = [], E = []; for (let J = 0; J < 6; J++) { const q = beat(kb.map((x) => x + two * TH3 * J / L), eps); const n = Math.hypot(q[1], q[2], q[3]); u.push(up([q[1] / n, q[2] / n, q[3] / n])); E.push(Math.atan2(n, q[0])); }
  const ang = (a, b) => { const p = ip(u[a], u[b]); return 2 * Math.acos(Math.min(1, Math.sqrt(abs2(p)))); };
  return { theta1: ang(4, 2), theta2: ang(5, 1), D1: Math.abs(E[4] - E[3]), D2: Math.abs(E[5] - E[3]) }; };
// the six levels at a mode: [{ rate, w: [pair 1 even, pair 1 odd, pair 2 even, pair 2 odd, middle, edge] }] in rate order
export const levels = (L, tok, key, epsSpin, epsLev, t, opts = {}) => {
  const NQ = 2 * L, TH3 = L / 3, [TPN, TPD] = frac(L, tok), SG = opts.pole ? 1 : -1, cc = 1 - Math.sqrt(1 - t);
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
    const h = 0.5, w = [abs2(add(x[4], x[2])) * h, abs2(sub(x[4], x[2])) * h, abs2(add(x[5], x[1])) * h, abs2(sub(x[5], x[1])) * h, abs2(x[3]), abs2(x[0])];
    return { rate: -Math.log(abs2(r0)), w }; }).sort((p, q) => p.rate - q.rate);
};
// amendment 1's name of a level: the class of largest weight when it clears the second by m
export const CLS = ['p1e', 'p1o', 'p2e', 'p2o', 'mid', 'edge'];
export const nameOf = (w, m) => { const o = w.map((x, q) => [x, q]).sort((a, b) => b[0] - a[0]); return o[0][0] - o[1][0] > m ? CLS[o[0][1]] : null; };
// the rate of the named level among the five light ones (the heaviest level is the heavy copy's), or null
export const namedRate = (lv, name, m) => { const light = lv.slice(0, 5).filter((l) => nameOf(l.w, m) === name); return light.length === 1 ? light[0].rate : null; };
export const heavyRate = (lv) => lv[5].rate;
