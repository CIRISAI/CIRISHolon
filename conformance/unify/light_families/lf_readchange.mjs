// LIGHT-FAMILIES, the mixing from the read's change over one frame (campaign 135). The up and the down word of one colour are
// read at one place; the up word's read takes its width from the frame one ahead (frame_sixteen.rs, width(k + 3 b)). With
// the width changing by a fraction delta over a frame, the up form is the six-spin form at h (1 + delta) and the down form
// the form at h, at the same mode and place, in one copy basis (so the level vectors' overlaps need no phase rule).
// This host builds the form exactly as six_spin/sixspin_axes.mjs `lev` does (branch C, place 0, token step 54; code copied
// from unify/turn-spread1-run 45cf984f..), takes the six right eigenvectors at the refined roots by inverse iteration, and
// prints V_kl = <x_k(h (1 + delta)) | x_l(h)> over |delta|: the first-order mixing per unit change of the read's width.
//   node lf_readchange.mjs <file.flev (the modes)> <L> <turn: number (alike on three axes) or JSON> <t> <delta> [tok=54]
// Rows per mode, and the medians over modes of: the largest light-light |V_kl| (k != l, levels 1..5 by rate), the largest
// and second largest heavy-light |V_6l|, and the largest |Im(V_ik V_jl conj(V_il) conj(V_jk))| over the six, each over delta
// (the last over delta^2).
import { readFileSync } from 'node:fs';
const [F, Ls, EPSs, TPs, Ds] = process.argv.slice(2);
const opt = (n) => process.argv.slice(7).find((o) => o.startsWith(n + '='))?.slice(n.length + 1);
const L = Number(Ls), EPS = EPSs.startsWith('[') ? JSON.parse(EPSs) : [Number(EPSs), Number(EPSs), Number(EPSs)], TP0 = Number(TPs), DELTA = Number(Ds), TOK = Number(opt('tok') ?? 54);
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const frac = (L, tok) => { const p = (tok / 2) % L; if (p === 0) return [0, 1]; const g = gcd(p, L); return [p / g, L / g]; };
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
const NQ = 2 * L, TH3 = L / 3, [TPN, TPD] = frac(L, TOK), SG = -1, two = 2 * Math.PI, EV = EPS;
const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
const SUBS = orders.flatMap(([a, b, cc]) => [[a, 3], [b, 3], [cc, 6], [b, 3], [a, 3]]);
const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const rot = (a, t) => { const q = [Math.cos(t), 0, 0, 0]; q[a + 1] = Math.sin(t); return q; };
const beat = (k, ev) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = qmul(rot(a, k[a] * s * (1 + ev[a]) / 2), acc); return acc; };
const su2 = ([w, x, y, z]) => [[c(w, -z), c(-y, -x)], [c(y, -x), c(w, z)]];
const up = (v) => { const [x, y, z] = v; if (z > -0.5) { const s = Math.sqrt(2 * (1 + z)); return [c((1 + z) / s), c(x / s, y / s)]; } const s = Math.sqrt(2 * (1 - z)); return [c(x / s, -y / s), c((1 - z) / s)]; };
const solve = (M0, b0) => { const n = 6, M = M0.map((r, i) => [...r.map((x) => [...x]), [...b0[i]]]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (abs2(M[r][i]) > abs2(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; if (abs2(M[i][i]) === 0) M[i][i] = c(1e-300);
    const iv = inv(M[i][i]); for (let r = 0; r < n; r++) if (r !== i) { const fct = mulc(M[r][i], iv); for (let k = i; k <= n; k++) M[r][k] = sub(M[r][k], mulc(fct, M[i][k])); } }
  return M.map((r, i) => mulc(r[n], inv(r[i]))); };
const med = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const dv = new DataView(new ArrayBuffer(8)); const fx = (w) => { dv.setBigUint64(0, BigInt("0x" + w)); return dv.getFloat64(0); };
const FL = new Map(readFileSync(F, "utf8").split("\n").filter(Boolean).map((l) => { const w = l.split(" "); return [Number(w[0]), w.slice(1, 7).map(fx)]; }));
const keys = [...FL.keys()]; const PIN = []; // the down form's six rates against the level file's (the same form at t)
const levels = (key, tp) => {
  const cc = 1 - Math.sqrt(1 - tp);
  const n1 = Math.floor(key / (L * L)), n2 = Math.floor(key / L) % L, n3 = key % L; const kb = [two * n1 / L, two * n2 / L, two * n3 / L].map((x) => x - two);
  const Q = [], B = [], th = [];
  for (let m = 0; m < NQ; m++) { const q = two * m / L; Q.push(beat(kb.map((x) => x + q), EV)); B.push(su2(Q[m])); th.push(two * m * TPN / TPD); }
  const u = [], z = [];
  for (let J = 0; J < 6; J++) { const q = Q[TH3 * J], n = Math.hypot(q[1], q[2], q[3]); u.push(up([q[1] / n, q[2] / n, q[3] / n])); z.push(c(q[0], -n)); }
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
  return rt.map((r0) => { const Hm = Hof(r0).map((row, a) => row.map((x, b) => (a === b ? sub(x, r0) : x)));
    let x = Array.from({ length: 6 }, (_, i) => c(1 + 0.1 * i, 0.05 * i)); for (let it = 0; it < 6; it++) { x = solve(Hm, x); const nn = Math.sqrt(x.reduce((q, y) => q + abs2(y), 0)); x = x.map((y) => [y[0] / nn, y[1] / nn]); }
    return { rate: -Math.log(abs2(r0)), x }; }).sort((p, q) => p.rate - q.rate);
};
const hOf = (tp) => -Math.log(1 - tp), tpOf = (h) => 1 - Math.exp(-h);
const US = [], CB = [], UB = [], JJ = [], DIAG = [];
for (const key of keys) {
  const dn = levels(key, TP0), upw = levels(key, tpOf(hOf(TP0) * (1 + DELTA)));
  // the change of the overlaps from the down form's own (its right vectors are not orthogonal: the form is not normal)
  const ov = (P, Q) => P.map((a) => Q.map((b) => a.x.reduce((q, y, J) => add(q, mulc(conj(y), b.x[J])), c(0))));
  const V0 = ov(dn, dn), V1 = ov(upw, dn);
  const V = V1.map((r, k) => r.map((y, l) => (k === l ? y : sub(y, V0[k][l]))));
  for (let k = 0; k < 6; k++) PIN.push(Math.abs(dn[k].rate / FL.get(key)[k] - 1));
  const A = V.map((r) => r.map((y) => Math.sqrt(abs2(y))));
  let us = 0; for (let k = 0; k < 5; k++) for (let l = 0; l < 5; l++) if (k !== l) us = Math.max(us, A[k][l]);
  const hl = [0, 1, 2, 3, 4].map((l) => Math.max(A[5][l], A[l][5])).sort((p, q) => q - p);
  let jm = 0; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = 0; k < 6; k++) for (let l = k + 1; l < 6; l++) { const qv = mulc(mulc(V[i][k], V[j][l]), conj(mulc(V[i][l], V[j][k]))); jm = Math.max(jm, Math.abs(qv[1])); }
  US.push(us / DELTA); CB.push(hl[0] / DELTA); UB.push(hl[1] / DELTA); JJ.push(jm / (DELTA * DELTA)); DIAG.push(Math.min(...[0, 1, 2, 3, 4, 5].map((k) => A[k][k])));
}
const e = (x) => x.toExponential(4);
console.log(`lf_readchange ${F.split('/').slice(-2).join('/')} L ${L} turn ${JSON.stringify(EV)} t ${TP0} delta ${DELTA}: ${keys.length} modes`);
console.log(`  US/delta median ${e(med(US))} max ${e(Math.max(...US))}; CB/delta median ${e(med(CB))} max ${e(Math.max(...CB))}; UB/delta median ${e(med(UB))} max ${e(Math.max(...UB))}; J6/delta^2 median ${e(med(JJ))} max ${e(Math.max(...JJ))}; least |V_kk| ${e(Math.min(...DIAG))}`);
console.log(`  the down form's rates against the level file: largest relative difference ${e(Math.max(...PIN))}`);
