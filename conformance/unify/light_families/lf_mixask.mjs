// LIGHT-FAMILIES / MIXING (campaign 135): what turn the measured mixing asks, from the next order's closed forms
// (conformance/unify/NEXT_ORDER_MIXING_NOTE.md, committed at 6aa92157 before this script).
//
// FIXED BEFORE ANY RUN.
//  * Modes: every mirror mode of the level file given (TURN-SPREAD-1's T0s0x12 files: the boxes of 15, 21, 27, 72, 108, 108
//    modes), branch C, place 0, token step 54; the turn alike on the three axes at the rung eps_0(L) = 21 x 2^-16 / L (and
//    a second run at twice it to check that K does not depend on the turn); strength t = 1/2.
//  * The words: the down word's read has width h = -ln(1 - t); the up word's, one beat later, h (1 + d), the read changing
//    by 3 / n* of itself a beat. K is taken with d_num = 1e-3 and 1e-4 (linearity check) and scaled to d = 1.
//  * The form at each mode (NEXT_ORDER_MIXING_NOTE, items 1 to 4): G_ab = <u_a| (1 - c R_reg(z_mid))^-1 |u_b>, read as the
//    rank-one a b^T with a_J = G_J3 / G_33, b_J = G_3J / G_33 (copy 3 the base); theta_J = arg(z_J / z_mid); the light
//    roots mu of sum_J a_J b_J / (theta_J - mu) = 0 (complex Newton from the real roots at a = b = 1); right light vectors
//    a_J / (theta_J - mu), the heavy vector a; all normalised; levels ordered by Re of 1 / sum_J a_J b_J / (theta_J - mu)^2.
//    V_kl = <x_k(up) | x_l(down)>, light k = 1..5 by rate, heavy 6.
//  * The pairing. The record leaves open which light levels are the families (SIX_SPIN_FORM.md, MIXING_MIRROR.md), so each
//    line takes the largest entry of its kind, which bounds every pairing's entry: US = max |V_kl - delta_kl| over light
//    k != l; CB = max over light l of max(|V_6l|, |V_l6|); UB = the second largest of those; J6 = max |Im V_ik V_jl
//    conj(V_il) conj(V_jk)| over the six. Per unit eps d: K_us = US / (eps d), K_cb, K_ub likewise, K_J = J6 / (eps d)^2.
//    The turn each measured entry asks is then the least any pairing asks: eps >= target / (d_beat K), d_beat = 3 / n*.
//  * Measured (the lead's numbers): |V_us| = 0.22431, |V_cb| = 0.0411, |V_ub| = 0.00382; J = 3.12e-5 (PDG 2024, Eq. 12.28).
//    n* = 3.25e4 frames per Hubble time at tan beta 51.9 (TABLE_ROWS2), d_beat = 3 / n*. The families' turn the record
//    has an ask for: 1.88e-4 (charm over top, box 21, t = 1/2; LIGHT_FAMILIES_NOTE.md).
//   node lf_mixask.mjs <file.flev> <L> <eps> <d_num>
import { readFileSync } from 'node:fs';
const [F, Ls, Es, Ds] = process.argv.slice(2);
const L = Number(Ls), EPS = Number(Es), DN = Number(Ds), TP = 0.5, TOK = 54;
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
const NQ = 2 * L, TH3 = L / 3, [TPN, TPD] = frac(L, TOK), two = 2 * Math.PI, EV = [EPS, EPS, EPS];
const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1]], SUBS = orders.flatMap(([a, b, cc]) => [[a, 3], [b, 3], [cc, 6], [b, 3], [a, 3]]);
const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const rot = (a, t) => { const q = [Math.cos(t), 0, 0, 0]; q[a + 1] = Math.sin(t); return q; };
const beat = (k) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = qmul(rot(a, k[a] * s * (1 + EV[a]) / 2), acc); return acc; };
const su2 = ([w, x, y, z]) => [[c(w, -z), c(-y, -x)], [c(y, -x), c(w, z)]];
const up = (v) => { const [x, y, z] = v; if (z > -0.5) { const s = Math.sqrt(2 * (1 + z)); return [c((1 + z) / s), c(x / s, y / s)]; } const s = Math.sqrt(2 * (1 - z)); return [c(x / s, -y / s), c((1 - z) / s)]; };
const div = (a, b) => mulc(a, inv(b)), cabs = (a) => Math.sqrt(abs2(a));
const med = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const keys = [...new Set(readFileSync(F, 'utf8').split('\n').filter(Boolean).map((l) => Number(l.split(' ')[0])))];
// the form's vectors for one word (width h) at one mode
const vectors = (key, h) => {
  const tp = 1 - Math.exp(-h), cc = 1 - Math.sqrt(1 - tp);
  const n1 = Math.floor(key / (L * L)), n2 = Math.floor(key / L) % L, n3 = key % L; const kb = [n1, n2, n3].map((n) => two * n / L - two);
  const Q = [], B = [], th = [];
  for (let m = 0; m < NQ; m++) { const q = two * m / L; Q.push(beat(kb.map((x) => x + q))); B.push(su2(Q[m])); th.push(two * m * TPN / TPD); }
  const u = [], z = [];
  for (let J = 0; J < 6; J++) { const q = Q[TH3 * J], n = Math.hypot(q[1], q[2], q[3]); u.push(up([q[1] / n, q[2] / n, q[3] / n])); z.push(c(q[0], -n)); }
  const zmid = z[3];
  let R = [[c(0), c(0)], [c(0), c(0)]];
  for (let m = 0; m < NQ; m++) { const e = c(Math.cos(th[m]), Math.sin(th[m]));
    if (m % TH3 === 0) { const J = m / TH3, zb = conj(z[J]); R = madd(R, sc(madd(one, sc(proj(u[J]), c(-1))), mulc(mulc(zb, inv(sub(zb, zmid))), c(1 / NQ)))); continue; }
    const X = sc(B[m], e); const Xz = [[sub(X[0][0], zmid), X[0][1]], [X[1][0], sub(X[1][1], zmid)]]; R = madd(R, sc(m2mul(X, m2inv(Xz)), c(1 / NQ))); }
  const Ai = m2inv(madd(one, sc(R, c(-cc))));
  const G = u.map((ua) => u.map((ub) => ip(ua, m2v(Ai, ub))));
  const a = [0, 1, 2, 3, 4, 5].map((J) => div(G[J][3], G[3][3])), b = [0, 1, 2, 3, 4, 5].map((J) => div(G[3][J], G[3][3]));
  const thz = z.map((x) => { const r = div(x, zmid); return Math.atan2(r[1], r[0]); });
  const w = a.map((x, J) => mulc(x, b[J]));
  const f = (mu) => w.reduce((s, x, J) => add(s, div(x, sub(c(thz[J]), mu))), c(0));
  const fp = (mu) => w.reduce((s, x, J) => { const d = sub(c(thz[J]), mu); return add(s, div(x, mulc(d, d))); }, c(0));
  // real roots at w = 1, between neighbouring phases, then Newton on the complex weights
  const ts = [...thz].sort((p, q) => p - q), f0 = (mu) => thz.reduce((s, x) => s + 1 / (x - mu), 0), roots = [];
  for (let i = 0; i < 5; i++) { let lo = ts[i], hi = ts[i + 1]; const dd = (hi - lo) * 1e-15; lo += dd; hi -= dd; for (let it = 0; it < 200; it++) { const m = (lo + hi) / 2; if (f0(m) < 0) lo = m; else hi = m; }
    let mu = c((lo + hi) / 2); for (let it = 0; it < 60; it++) { const st = div(f(mu), fp(mu)); mu = sub(mu, st); if (abs2(st) < 1e-60) break; } roots.push(mu); }
  const norm = (v) => { const s = Math.sqrt(v.reduce((q, y) => q + abs2(y), 0)); return v.map((y) => [y[0] / s, y[1] / s]); };
  const light = roots.map((mu) => ({ rate: inv(fp(mu))[0], x: norm(a.map((x, J) => div(x, sub(c(thz[J]), mu)))) })).sort((p, q) => p.rate - q.rate);
  return [...light.map((l) => l.x), norm(a)];
};
const h0 = -Math.log(1 - TP);
const US = [], CB = [], UB = [], JJ = [];
for (const key of keys) {
  const dn = vectors(key, h0), upw = vectors(key, h0 * (1 + DN));
  // the change from the down word's own overlaps: the form is not normal, so its right vectors overlap at d = 0, by a part
  // first order in eps and zero order in d (the first run, before this fix, read that part: K_us d constant over d_num)
  const ov = (P2, Q2) => P2.map((p) => Q2.map((q) => p.reduce((s, y, J) => add(s, mulc(conj(y), q[J])), c(0))));
  const V0 = ov(dn, dn), V1 = ov(upw, dn);
  const V = V1.map((r, k) => r.map((y, l) => (k === l ? y : sub(y, V0[k][l]))));
  const A = V.map((r, k) => r.map((y, l) => (k === l ? Math.abs(cabs(y) - 1) : cabs(y))));
  let us = 0; for (let k = 0; k < 5; k++) for (let l = 0; l < 5; l++) if (k !== l) us = Math.max(us, A[k][l]);
  const hl = [0, 1, 2, 3, 4].map((l) => Math.max(A[5][l], A[l][5])).sort((p, q) => q - p);
  let jm = 0; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) for (let k = 0; k < 6; k++) for (let l = k + 1; l < 6; l++) { const qv = mulc(mulc(V[i][k], V[j][l]), conj(mulc(V[i][l], V[j][k]))); jm = Math.max(jm, Math.abs(qv[1])); }
  const s = EPS * DN; US.push(us / s); CB.push(hl[0] / s); UB.push(hl[1] / s); JJ.push(jm / (s * s));
}
const nstar = 3.25e4, dbeat = 3 / nstar, ask = 1.88e-4;
const e = (x) => x.toExponential(4);
const kus = med(US), kcb = med(CB), kub = med(UB), kj = med(JJ);
console.log(`lf_mixask ${F.split('/').slice(-2).join('/')} L ${L} eps ${EPS} d_num ${DN}: ${keys.length} modes`);
console.log(`  K (medians over modes; max): us ${e(kus)} (${e(Math.max(...US))}), cb ${e(kcb)} (${e(Math.max(...CB))}), ub ${e(kub)} (${e(Math.max(...UB))}), J ${e(kj)} (${e(Math.max(...JJ))})`);
const eus = 0.22431 / (dbeat * kus), ecb = 0.0411 / (dbeat * kcb), eub = 0.00382 / (dbeat * kub), ej = Math.sqrt(3.12e-5 / kj) / dbeat;
console.log(`  eps asked (d_beat = 3/n* = ${e(dbeat)}): V_us ${e(eus)}, V_cb ${e(ecb)}, V_ub ${e(eub)}, J ${e(ej)}; over the charm-over-top ask ${e(ask)}: ${e(eus / ask)}, ${e(ecb / ask)}, ${e(eub / ask)}, ${e(ej / ask)}`);
