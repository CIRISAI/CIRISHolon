// TURN-ONE-1 (conformance/unify/TURN_ONE1_STAKE.md, section 3): six_spin/sixspin_axes.mjs (45cf984f) with its lev mode taking
// a turn of 15 entries (one per sub-step position, operator order) or 3 (one per axis), and writing each level's six content
// weights and its weight on b after the convergence flag: rows `<key> rate_1 .. rate_6 <conv> (w_1 .. w_7) x 6 levels`, by rate.
// The form, kept and zero modes are sixspin_axes.mjs's, unchanged.
// TURN-SPREAD-1 (conformance/unify/TURN_SPREAD1_STAKE.md, section 3): six_spin/sixspin_box.mjs (cb7971e7..) with one size of
// turn per axis (the turn argument a number eps, read as (eps, 0, 0), or a JSON list [e0, e1, e2]), and a mode `lev` that writes
// the form's six rates at any listed modes and any place in the beat; with a number for the turn, form, kept and zero print what
// sixspin_box.mjs prints (gate G-FORM-PIN).
// TURN-ONE-2 (conformance/unify/TURN_ONE2_STAKE.md, section 2; amendment 3): vec=1 returns each level as a converged eigenpair of
// the form, H(z_k) x_k = z_k x_k. From the record's root (Durand-Kerner, one fixed-point step) each level is polished by the
// two-sided Rayleigh quotient with H re-evaluated at every step: x and the left vector y by three inverse iterations of H(z) - z
// and its adjoint, then z += y^H (H(z) - z) x / (y^H x); it stops when the residual ||(H(z) - z) x|| / ||x|| is at or under
// 2 b_P (b_P = 16 L 2^-52 + 2 x 216 x 2^-52 x 1e-3 x 30) or after 40 steps. The row's rates, weights and labels are then the
// polished levels' (sorted by rate), and its convergence column is 1 when every level's residual is at or under 2 b_P. After the
// weights it appends, for each level in rate order, x_k (12 hex), the residual, the step count, and the residual of level k+1's
// vector at level k (P-VEC; level 1's at level 6); then the six copy spinors u_J (4 hex each): 15 x 6 + 24 hex.
// plant=onestep (G-CONV's plant): every level's polish stops after one step. With no vec the rows are the record's, byte for byte.
// Amendment 3 (TURN_ONE2_AMEND3.md): the vec tail is, per level in rate order, x_k (12 hex), the residual, the step count, z_k (re,
// im), the residuals of the other five levels' vectors at this level (in level order, this level skipped; G-DISTINCT, P-VEC), and the
// index of the record's level (record rate order) whose vector overlaps x_k most (G-ASSIGN): 22 a level; then the six spinors (24
// hex), then the Durand-Kerner flag. plant=nopolish (P-CONV): no level polished. plant=dup (P-DISTINCT, P-ASSIGN): the record's
// second level's polish starts from the first level's root.
//   node sixspin_one.mjs lev <ref-or-lev file> <tag> <turn> <t> <L> <tok> <out> [place=<p>] [plant=pole] [convdiv=<n>] [vec=1]
//       the modes are the keys of the file's lines (key = n1 L^2 + n2 L + n3, branch C); place p: the beat started at frame p;
//       rows `<key> rate_1 .. rate_6 (ascending, hex) <converged 0|1>`
// What follows is sixspin_box.mjs's own header.
// RANK-RATIO-1 (conformance/unify/RANK_RATIO1_STAKE.md, section 3): the form's script at any box. A copy of six_spin/sixspin.mjs
// (3e1e3882..2d34) and six_spin/kept_branch.mjs (2610b768..2b2b) with the box L, the block's momentum count 2L and the read's
// token step taken as arguments in place of L = 21, NQ = 42 and the phase 2 pi (2 m / 7); at L = 21, token step 54, it prints
// what they print (gate G-FORM-PIN). The copies sit at m = (L/3) J; the plane moves (tok/2 mod L) cells a beat, so the phase of
// momentum m a beat is 2 pi m p / q with p / q that fraction of L in lowest terms.
//   node sixspin_box.mjs form <dir> <tag> <eps> <t> <C|Z> <L> <tok> [rows=<file>] [plant=pole|nq]
//   node sixspin_box.mjs kept <dir> <tag> <eps> <t> <L> <tok> [plant=nq]
//   node sixspin_box.mjs zero <dir> <sfx> <t> <L> <tok> <out>    at eps = 0, branch C: for each mode of Z<sfx>.tab, w = <b|P|b>
//       and s = <u| n.sigma |u> of b = B_0 at beat 0, and F_pred = (1 - c w)^2 + t |<b|P S|b>|^2; rows `key w s F_pred` in hex
// plant=pole: the form with a plus for the minus in the cluster form (P-FORM); plant=nq: the momentum count 2L + 1 (P-FORM-PIN).
import { readFileSync, appendFileSync, writeFileSync } from 'node:fs';
const MODE = process.argv[2];
const opt = (n) => process.argv.slice(3).find((o) => o.startsWith(n + '='))?.slice(n.length + 1);
const PLANT = opt('plant'), ROWS = opt('rows');
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const frac = (L, tok) => { const p = (tok / 2) % L; if (p === 0) return [0, 1]; const g = gcd(p, L); return [p / g, L / g]; };
const hx = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0).toString(16); };
const T = 512;
if (MODE === 'form') {
  const D = process.argv[3], TAG = process.argv[4], EPS = process.argv[5].startsWith('[') ? JSON.parse(process.argv[5]) : Number(process.argv[5]), TP = Number(process.argv[6]), BR = process.argv[7];
  const L = Number(process.argv[8]), TOK = Number(process.argv[9]);
  const NQ = PLANT === 'nq' ? 2 * L + 1 : 2 * L, TH3 = L / 3, [TPN, TPD] = frac(L, TOK), SG = PLANT === 'pole' ? 1 : -1;
  if (ROWS) writeFileSync(ROWS, '');
  // branch C (default): the block built on the base moved back 3 copies, tables C*; branch Z (6th argument Z): built on the base, tables Y*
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
  const EV = Array.isArray(EPS) ? EPS : [EPS, 0, 0];
  const beat = (k, ev) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = qmul(rot(a, k[a] * s * (1 + ev[a]) / 2), acc); return acc; };
  const su2 = ([w, x, y, z]) => [[c(w, -z), c(-y, -x)], [c(y, -x), c(w, z)]];
  const up = (v) => { const [x, y, z] = v; if (z > -0.5) { const s = Math.sqrt(2 * (1 + z)); return [c((1 + z) / s), c(x / s, y / s)]; } const s = Math.sqrt(2 * (1 - z)); return [c(x / s, -y / s), c((1 - z) / s)]; };
  const tab = table(`${D}/${BR === 'Z' ? 'Y' : 'C'}${TAG}.tab`), NM = tab.size, MID = Math.floor(NM / 2), LAST = NM - 1, cc = 1 - Math.sqrt(1 - TP), two = 2 * Math.PI;
  const res = [];
  for (const [key, v] of tab) {
    const n2 = Math.floor(Number(key) / L), n3 = Number(key) % L; const kb = [0, two * n2 / L, two * n3 / L].map((x) => (BR === 'Z' ? x : x - two));
    const Q = [], B = [], th = [];
    for (let m = 0; m < NQ; m++) { const q = two * m / L; Q.push(beat(kb.map((x) => x + q), EV)); B.push(su2(Q[m])); th.push(two * m * TPN / TPD); }
    const u = [], z = [];
    for (let J = 0; J < 6; J++) { const q = Q[TH3 * J], n = Math.hypot(q[1], q[2], q[3]); u.push(up([q[1] / n, q[2] / n, q[3] / n])); z.push(c(q[0], -n)); }
    const Rreg = (zz) => { let R = [[c(0), c(0)], [c(0), c(0)]];
      for (let m = 0; m < NQ; m++) { const e = c(Math.cos(th[m]), Math.sin(th[m]));
        if (m % TH3 === 0) { const J = m / TH3, zb = conj(z[J]); R = madd(R, sc(madd(one, sc(proj(u[J]), c(-1))), mulc(mulc(zb, inv(sub(zb, zz))), c(1 / NQ)))); continue; }
        const X = sc(B[m], e); const Xz = [[sub(X[0][0], zz), X[0][1]], [X[1][0], sub(X[1][1], zz)]]; R = madd(R, sc(m2mul(X, m2inv(Xz)), c(1 / NQ))); }
      return R; };
    const zmid = z[BR === 'Z' ? 0 : 3]; // the base copy
    const Hof = (zz) => { const Ai = m2inv(madd(one, sc(Rreg(zz), c(-cc)))); const H = [];
      for (let a = 0; a < 6; a++) { H.push([]); for (let b = 0; b < 6; b++) { const g = ip(u[a], m2v(Ai, u[b])); let h = [SG * cc * g[0] / NQ, SG * cc * g[1] / NQ]; if (a === b) h = add(h, c(1)); H[a].push(mulc(h, z[b])); } } return H; };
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
    if (ROWS) {
      // amendment 1: each level's eigenvector of H(z) by inverse iteration at its refined root, and its six content weights
      // (pair 1 even, pair 1 odd, pair 2 even, pair 2 odd, middle, edge) for the mirror c -> -c, J = c + 3; levels in rate order
      const solve = (M0, b0) => { const n = 6, M = M0.map((r, i) => [...r.map((x) => [...x]), [...b0[i]]]);
        for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (abs2(M[r][i]) > abs2(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; if (abs2(M[i][i]) === 0) M[i][i] = c(1e-300);
          const iv = inv(M[i][i]); for (let r = 0; r < n; r++) if (r !== i) { const fct = mulc(M[r][i], iv); for (let k = i; k <= n; k++) M[r][k] = sub(M[r][k], mulc(fct, M[i][k])); } }
        return M.map((r, i) => mulc(r[n], inv(r[i]))); };
      const lv = rt.map((r0) => { const Hm = Hof(r0).map((row, a) => row.map((x, b) => (a === b ? sub(x, r0) : x)));
        let x = Array.from({ length: 6 }, () => c(1)); for (let it = 0; it < 3; it++) { x = solve(Hm, x); const nn = Math.sqrt(x.reduce((s, y) => s + abs2(y), 0)); x = x.map((y) => [y[0] / nn, y[1] / nn]); }
        const h = 0.5, w = [abs2(add(x[4], x[2])) * h, abs2(sub(x[4], x[2])) * h, abs2(add(x[5], x[1])) * h, abs2(sub(x[5], x[1])) * h, abs2(x[3]), abs2(x[0])];
        return { rate: -Math.log(abs2(r0)), w }; }).sort((p, q) => p.rate - q.rate);
      appendFileSync(ROWS, `${key} ${rates.map(hx).join(' ')} ${lv.map((l) => l.w.map(hx).join(' ')).join(' ')}\n`);
    }
  }
  // match: each measured light rate against the nearest root's rate (in ratio)
  const near = (x, rs) => rs.reduce((b, r) => (Math.abs(Math.log(r / x)) < Math.abs(Math.log(b / x)) ? r : b), rs[0]);
  const names = BR === 'Z' ? ['z_1', 'z_2', 'z_3', 'z_4', 'z_5'] : ['o_1', 'o_2', 'e_1', 'e_2', 'e_3'];
  console.log(`table ${BR === 'Z' ? 'Y' : 'C'}${TAG}, turn ${EPS}, strength ${TP}`);
  for (let i = 0; i < 5; i++) { const r = res.map((x) => near(x.meas[i], x.rates.slice(0, 5)) / x.meas[i]).sort((a, b) => a - b); const in1 = r.filter((y) => Math.abs(y - 1) < 0.01).length, in10 = r.filter((y) => Math.abs(y - 1) < 0.1).length; console.log(`${names[i]}: nearest light root / measured: min ${r[0].toFixed(4)} median ${r[MID].toFixed(5)} max ${r[LAST].toFixed(4)}; within 1 %: ${in1} of ${NM}; within 10 %: ${in10} of ${NM}`); }
  { const r = res.map((x) => x.rates[5] / x.gb).sort((a, b) => a - b); console.log(`heavy root's rate / (-ln F_b(1)): min ${r[0].toFixed(5)} median ${r[MID].toFixed(5)} max ${r[LAST].toFixed(5)}`); }
  res.filter((_, i) => i % 18 === 0).forEach((x) => console.log(x.key, 'meas', x.meas.map((y) => y.toExponential(3)).join(' '), '| roots', x.rates.map((y) => y.toExponential(3)).join(' ')));
} else if (MODE === 'lev') {
  const REF = process.argv[3], TAG = process.argv[4], EPS = process.argv[5].startsWith('[') ? JSON.parse(process.argv[5]) : Number(process.argv[5]), TP = Number(process.argv[6]), BR = 'C';
  const L = Number(process.argv[7]), TOK = Number(process.argv[8]), OUT = process.argv[9], PLACE = Number(opt('place') ?? 0), CONVDIV = Number(opt('convdiv') ?? 1); // convdiv: plant P-CONV
  const NQ = PLANT === 'nq' ? 2 * L + 1 : 2 * L, TH3 = L / 3, [TPN, TPD] = frac(L, TOK), SG = PLANT === 'pole' ? 1 : -1;
  // branch C (default): the block built on the base moved back 3 copies, tables C*; branch Z (6th argument Z): built on the base, tables Y*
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
  const SUBS0 = orders.flatMap(([a, b, cc]) => [[a, 3], [b, 3], [cc, 6], [b, 3], [a, 3]]);
  const SUBS = SUBS0.map((_, i) => SUBS0[(i + 5 * PLACE) % 15]); // the beat started at frame PLACE
  const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
  const rot = (a, t) => { const q = [Math.cos(t), 0, 0, 0]; q[a + 1] = Math.sin(t); return q; };
  // TURN-ONE-1: the turn as 15 entries, one per sub-step position in operator order, or 3, one per axis; each sub-step at its
  // size times 1 + e, the factor carried with its sub-step when the beat starts at frame PLACE
  const F15 = Array.isArray(EPS) && EPS.length === 15 ? EPS : null, EVA = Array.isArray(EPS) ? (EPS.length === 3 ? EPS : null) : [EPS, 0, 0];
  const FAC = SUBS0.map((_, i) => { const j = (i + 5 * PLACE) % 15; return F15 ? 1 + F15[j] : 1 + EVA[SUBS0[j][0]]; });
  const EV = null;
  const beat = (k) => { let acc = [1, 0, 0, 0]; SUBS.forEach(([a, s], i) => { acc = qmul(rot(a, k[a] * s * FAC[i] / 2), acc); }); return acc; };
  const su2 = ([w, x, y, z]) => [[c(w, -z), c(-y, -x)], [c(y, -x), c(w, z)]];
  const up = (v) => { const [x, y, z] = v; if (z > -0.5) { const s = Math.sqrt(2 * (1 + z)); return [c((1 + z) / s), c(x / s, y / s)]; } const s = Math.sqrt(2 * (1 - z)); return [c(x / s, -y / s), c((1 - z) / s)]; };
  const keys = [...new Set(lines(REF).map((l) => Number(l.split(' ')[1])))], cc = 1 - Math.sqrt(1 - TP), two = 2 * Math.PI;
  const out = [];
  const res = [];
  for (const key of keys) {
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
    const zmid = z[BR === 'Z' ? 0 : 3]; // the base copy
    const Hof = (zz) => { const Ai = m2inv(madd(one, sc(Rreg(zz), c(-cc)))); const H = [];
      for (let a = 0; a < 6; a++) { H.push([]); for (let b = 0; b < 6; b++) { const g = ip(u[a], m2v(Ai, u[b])); let h = [SG * cc * g[0] / NQ, SG * cc * g[1] / NQ]; if (a === b) h = add(h, c(1)); H[a].push(mulc(h, z[b])); } } return H; };
    // roots of det(zeta - (H - zmid) / s) by Durand-Kerner, s the scale
    const s = 1e-3;
    const roots = (H) => { const Hs = H.map((row, a) => row.map((x, b) => { const y = a === b ? sub(x, zmid) : x; return [y[0] / s, y[1] / s]; }));
      const p = (ze) => det(Hs.map((row, a) => row.map((x, b) => (a === b ? sub(ze, x) : [-x[0], -x[1]]))));
      let r = Array.from({ length: 6 }, (_, i) => { const a = 0.4 + two * i / 6; return c(30 * Math.cos(a), 30 * Math.sin(a)); });
      let last = 0; for (let it = 0; it < 3000; it++) { const old = r.map((x) => [...x]); let mv = 0; for (let i = 0; i < 6; i++) { let den = c(1); for (let j = 0; j < 6; j++) if (j !== i) den = mulc(den, sub(r[i], old[j])); const st = mulc(p(r[i]), inv(den)); r[i] = sub(r[i], st); mv = Math.max(mv, abs2(st)); } if (it >= 2990) last = Math.max(last, Math.sqrt(mv)); if (mv < 1e-40) { last = Math.sqrt(mv); break; } }
      // amendment 1: converged when the largest step over the last 10 steps is at or under 216 x 2^-52 x max(1, max |r|) (scaled coordinates)
      { const rmax = Math.max(1, ...r.map((x) => Math.sqrt(abs2(x)))); if (!(last <= 216 * 2 ** -52 * rmax / CONVDIV)) allConv = false; }
      return r.map((ze) => add(zmid, [ze[0] * s, ze[1] * s])); };
    let allConv = true;
    let rt = roots(Hof(zmid));
    // one refinement: G at each root
    rt = rt.map((r0) => { const cand = roots(Hof(r0)); let best = cand[0]; for (const x of cand) if (abs2(sub(x, r0)) < abs2(sub(best, r0))) best = x; return best; });
        // each level's eigenvector of H(z) by inverse iteration at its root (RANK-RATIO-1 amendment 1's), its six content weights
    // (pair 1 even, pair 1 odd, pair 2 even, pair 2 odd, middle, edge; J = c + 3) and its weight on b (the uniform vector); by rate
    const solve = (M0, b0) => { const n = 6, M = M0.map((r, i) => [...r.map((x) => [...x]), [...b0[i]]]);
      for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (abs2(M[r][i]) > abs2(M[p][i])) p = r; [M[i], M[p]] = [M[p], M[i]]; if (abs2(M[i][i]) === 0) M[i][i] = c(1e-300);
        const iv = inv(M[i][i]); for (let r = 0; r < n; r++) if (r !== i) { const fct = mulc(M[r][i], iv); for (let k = i; k <= n; k++) M[r][k] = sub(M[r][k], mulc(fct, M[i][k])); } }
      return M.map((r, i) => mulc(r[n], inv(r[i]))); };
    const VEC = !!opt('vec'), BAR = 2 * (16 * L * 2 ** -52 + 2 * 216 * 2 ** -52 * 1e-3 * 30), NPOL = PLANT === 'onestep' ? 1 : PLANT === 'nopolish' ? 0 : 40;
    const nrm = (v) => { const nn = Math.sqrt(v.reduce((q, y) => q + abs2(y), 0)); return v.map((y) => [y[0] / nn, y[1] / nn]); };
    const resid = (M, x) => Math.sqrt(M.reduce((q, rw) => q + abs2(rw.reduce((acc, m, b) => add(acc, mulc(m, x[b])), c(0))), 0)) / Math.sqrt(x.reduce((q, y) => q + abs2(y), 0));
    // amendment 3: the record's order and vectors (inverse iteration at the record's roots), for G-ASSIGN; plant=dup starts
    // the record's second level from the record's first level's root (P-DISTINCT, P-ASSIGN)
    const recOrder = rt.map((r, i) => [-Math.log(abs2(r)), i]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
    const ivec = (r) => { const M = Hof(r).map((row, a) => row.map((v, b) => (a === b ? sub(v, r) : v))); let v = Array.from({ length: 6 }, () => c(1)); for (let it = 0; it < 3; it++) { v = solve(M, v); const nn = Math.sqrt(v.reduce((q, y) => q + abs2(y), 0)); v = v.map((y) => [y[0] / nn, y[1] / nn]); } return v; };
    const xrec = VEC ? recOrder.map((i) => ivec(rt[i])) : null;
    const starts = rt.map((r, i) => (VEC && PLANT === 'dup' && i === recOrder[1] ? rt[recOrder[0]] : r));
    const lv = starts.map((r00) => { let r0 = r00, Hm = Hof(r0).map((row, a) => row.map((x, b) => (a === b ? sub(x, r0) : x)));
      let x = Array.from({ length: 6 }, () => c(1)); for (let it = 0; it < 3; it++) { x = solve(Hm, x); const nn = Math.sqrt(x.reduce((s, y) => s + abs2(y), 0)); x = x.map((y) => [y[0] / nn, y[1] / nn]); }
      let steps = 0, res = resid(Hm, x);
      if (VEC) { let y = Array.from({ length: 6 }, () => c(1));
        while (!(res <= BAR) && steps < NPOL) { const HmH = Hm.map((row, a) => row.map((_, b) => conj(Hm[b][a])));
          for (let it = 0; it < 3; it++) { x = nrm(solve(Hm, x)); y = nrm(solve(HmH, y)); }
          let num = c(0), den = c(0); for (let a = 0; a < 6; a++) { let hxv = c(0); for (let b = 0; b < 6; b++) hxv = add(hxv, mulc(Hm[a][b], x[b])); num = add(num, mulc(conj(y[a]), hxv)); den = add(den, mulc(conj(y[a]), x[a])); }
          r0 = add(r0, mulc(num, inv(den))); steps++;
          Hm = Hof(r0).map((row, a) => row.map((v, b) => (a === b ? sub(v, r0) : v))); for (let it = 0; it < 2; it++) x = nrm(solve(Hm, x)); res = resid(Hm, x); } }
      const h = 0.5, w = [abs2(add(x[4], x[2])) * h, abs2(sub(x[4], x[2])) * h, abs2(add(x[5], x[1])) * h, abs2(sub(x[5], x[1])) * h, abs2(x[3]), abs2(x[0])];
      const sb = x.reduce((s, y) => add(s, y), c(0)); w.push(abs2(sb) / 6);
      return { rate: -Math.log(abs2(r0)), w, x, Hm, res, steps, z: r0 }; }).sort((p, q) => p.rate - q.rate);
    const convCol = VEC ? (lv.every((l) => l.res <= BAR) ? 1 : 0) : (allConv ? 1 : 0);
    let row = `${key} ${lv.map((l) => hx(l.rate)).join(' ')} ${convCol} ${lv.map((l) => l.w.map(hx).join(' ')).join(' ')}`;
    if (VEC) { const ov = (a, b) => abs2(a.reduce((q, y, i) => add(q, mulc(conj(y), b[i])), c(0)));
      row += ' ' + lv.map((l, k) => { const cross = [0, 1, 2, 3, 4, 5].filter((j) => j !== k).map((j) => hx(resid(l.Hm, lv[j].x))); let best = 0; for (let j = 1; j < 6; j++) if (ov(xrec[j], l.x) > ov(xrec[best], l.x)) best = j;
        return [...l.x.flatMap((y) => [hx(y[0]), hx(y[1])]), hx(l.res), String(l.steps), hx(l.z[0]), hx(l.z[1]), ...cross, String(best)].join(' '); }).join(' ') + ' ' + u.map((uu) => [uu[0][0], uu[0][1], uu[1][0], uu[1][1]].map(hx).join(' ')).join(' ') + ' ' + (allConv ? 1 : 0); }
    out.push(row);
  }
  writeFileSync(OUT, out.join('\n') + '\n');
  console.log(`sixspin_one lev: tag ${TAG}, L ${L}, turn ${JSON.stringify(EPS)}, strength ${TP}, place ${PLACE}, ${keys.length} modes, ${out.filter((l) => l.split(' ')[7] === '1').length} converged`);
} else if (MODE === 'kept') {
  const D = process.argv[3], TAG = process.argv[4], EPS = process.argv[5].startsWith('[') ? JSON.parse(process.argv[5]) : Number(process.argv[5]), TP = Number(process.argv[6]);
  const L = Number(process.argv[7]), TOK = Number(process.argv[8]);
  const NQ = PLANT === 'nq' ? 2 * L + 1 : 2 * L, TH3 = L / 3, [TPN, TPD] = frac(L, TOK);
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
  const EV = Array.isArray(EPS) ? EPS : [EPS, 0, 0];
  const beat = (k, ev) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = qmul(rot(a, k[a] * s * (1 + ev[a]) / 2), acc); return acc; };
  const su2 = ([w, x, y, z]) => [[c(w, -z), c(-y, -x)], [c(y, -x), c(w, z)]];
  const up = (v) => { const [x, y, z] = v; if (z > -0.5) { const s = Math.sqrt(2 * (1 + z)); return [c((1 + z) / s), c(x / s, y / s)]; } const s = Math.sqrt(2 * (1 - z)); return [c(x / s, -y / s), c((1 - z) / s)]; };
  const tab = table(`${D}/C${TAG}.tab`), cc = 1 - Math.sqrt(1 - TP), two = 2 * Math.PI;
  const res = [];
  for (const [key, v] of tab) {
    const n2 = Math.floor(Number(key) / L), n3 = Number(key) % L; const kb = [0, two * n2 / L, two * n3 / L].map((x) => x - two);
    const Q = [], B = [], th = [];
    for (let m = 0; m < NQ; m++) { const q = two * m / L; Q.push(beat(kb.map((x) => x + q), EV)); B.push(su2(Q[m])); th.push(two * m * TPN / TPD); }
    const U = (J) => { const q = Q[TH3 * J], n = Math.hypot(q[1], q[2], q[3]); return up([q[1] / n, q[2] / n, q[3] / n]); };
    const out = { key, meas: [G(v[1]), G(v[2])], it: [], form: [] };
    for (const j of [1, 2]) {
      const up_ = U(3 + j), um = U(3 - j);
      // (i) iterate the amplitude: psi <- W (1 - c P_b) psi, P_b on phi_b(m) = e^{-i b th_m} / sqrt(42)
      let psi = Array.from({ length: NQ }, () => [c(0), c(0)]); const r2 = Math.SQRT1_2;
      psi[TH3 * (3 + j)] = up_.map((x) => [x[0] * r2, x[1] * r2]); psi[TH3 * (3 - j)] = um.map((x) => [-x[0] * r2, -x[1] * r2]);
      const o = psi.map((x) => x.map((y) => [...y])); const F = [];
      for (let b = 0; b < T; b++) {
        const ph = th.map((t) => c(Math.cos(-b * t), Math.sin(-b * t)));
        let s = [c(0), c(0)]; for (let m = 0; m < NQ; m++) for (const a of [0, 1]) s[a] = add(s[a], mulc(conj(ph[m]), psi[m][a]));
        for (let m = 0; m < NQ; m++) { for (const a of [0, 1]) psi[m][a] = sub(psi[m][a], mulc(ph[m], [s[a][0] * cc / NQ, s[a][1] * cc / NQ])); psi[m] = m2v(B[m], psi[m]); }
        let a_ = c(0); for (let m = 0; m < NQ; m++) a_ = add(a_, ip(o[m], psi[m])); F.push(a_[0] * a_[0] + a_[1] * a_[1]);
      }
      out.it.push(G(F));
      // (ii) the closed form: the root of det(1 - c R(z)) = 0 next to z0, R(z) = (1/42) sum_m X_m (X_m - z)^-1, X_m = e^{i th_m} B_m
      const q = Q[TH3 * (3 + j)], w = Math.hypot(q[1], q[2], q[3]); const z0 = c(q[0], -w);
      const proj = (u) => [[mulc(u[0], conj(u[0])), mulc(u[0], conj(u[1]))], [mulc(u[1], conj(u[0])), mulc(u[1], conj(u[1]))]];
      const sc = (M, x) => M.map((row) => row.map((y) => mulc(y, x))); const madd = (M, N) => M.map((row, a) => row.map((y, b) => add(y, N[a][b])));
      const one = [[c(1), c(0)], [c(0), c(1)]];
      const Pi0 = sc(madd(proj(up_), proj(um)), c(1 / NQ));
      const Rreg = (z) => { let R = [[c(0), c(0)], [c(0), c(0)]];
        for (let m = 0; m < NQ; m++) { const e = c(Math.cos(th[m]), Math.sin(th[m]));
          if (m === TH3 * (3 + j) || m === TH3 * (3 - j)) { const u = m === TH3 * (3 + j) ? up_ : um; const zb = conj(z0); R = madd(R, sc(madd(one, sc(proj(u), c(-1))), mulc(mulc(zb, inv(sub(zb, z))), c(1 / NQ)))); continue; }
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
} else if (MODE === 'zero') {
  const D = process.argv[3], SFX = process.argv[4], TP = Number(process.argv[5]), L = Number(process.argv[6]), TOK = Number(process.argv[7]), OUT = process.argv[8];
  const NQ = 2 * L, TH3 = L / 3;
  const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
  const SUBS = orders.flatMap(([a, b, cc]) => [[a, 3], [b, 3], [cc, 6], [b, 3], [a, 3]]);
  const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
  const rot = (a, t) => { const q = [Math.cos(t), 0, 0, 0]; q[a + 1] = Math.sin(t); return q; };
  const beat = (k) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = qmul(rot(a, k[a] * s / 2), acc); return acc; };
  const up = (v) => { const [x, y, z] = v; if (z > -0.5) { const s = Math.sqrt(2 * (1 + z)); return [[(1 + z) / s, 0], [x / s, y / s]]; } const s = Math.sqrt(2 * (1 - z)); return [[x / s, -y / s], [(1 - z) / s, 0]]; };
  const keys = [...new Set(readFileSync(`${D}/Z${SFX}.tab`, 'utf8').split('\n').filter(Boolean).map((l) => l.slice(0, l.indexOf(' ')).split('|')[1]))];
  const cc = 1 - Math.sqrt(1 - TP), two = 2 * Math.PI, r3 = 1 / Math.sqrt(3), out = [];
  for (const key of keys) {
    const n2 = Math.floor(Number(key) / L), n3 = Number(key) % L; const kb = [0, two * n2 / L, two * n3 / L].map((x) => x - two);
    // v = sum_J u_J / sqrt 6, the plane's read of b at beat 0 (every phase one); w = |v|^2 / NQ, S = n.sigma, n = (1,1,1)/sqrt 3
    let v = [[0, 0], [0, 0]];
    for (let J = 0; J < 6; J++) { const q = beat(kb.map((x) => x + two * TH3 * J / L)); const n = Math.hypot(q[1], q[2], q[3]); const u = up([q[1] / n, q[2] / n, q[3] / n]); v = [[v[0][0] + u[0][0] / Math.sqrt(6), v[0][1] + u[0][1] / Math.sqrt(6)], [v[1][0] + u[1][0] / Math.sqrt(6), v[1][1] + u[1][1] / Math.sqrt(6)]]; }
    const nv = v[0][0] ** 2 + v[0][1] ** 2 + v[1][0] ** 2 + v[1][1] ** 2, w = nv / NQ;
    // S v with S = r3 [[1, 1 - i], [1 + i, -1]]
    const Sv = [[r3 * (v[0][0] + v[1][0] + v[1][1]), r3 * (v[0][1] + v[1][1] - v[1][0])], [r3 * (v[0][0] - v[0][1] - v[1][0]), r3 * (v[0][1] + v[0][0] - v[1][1])]];
    const re = v[0][0] * Sv[0][0] + v[0][1] * Sv[0][1] + v[1][0] * Sv[1][0] + v[1][1] * Sv[1][1];
    const im = v[0][0] * Sv[0][1] - v[0][1] * Sv[0][0] + v[1][0] * Sv[1][1] - v[1][1] * Sv[1][0];
    const x = Math.hypot(re, im) / NQ, s = x / w, F = (1 - cc * w) ** 2 + TP * x * x;
    out.push(`${key} ${hx(w)} ${hx(s)} ${hx(F)}`);
  }
  writeFileSync(OUT, out.join('\n') + '\n');
  console.log(`sixspin_box zero: Z${SFX}, L ${L}, ${keys.length} modes`);
} else { console.error('usage: sixspin_axes.mjs form|kept|zero|lev ...'); process.exit(2); }
