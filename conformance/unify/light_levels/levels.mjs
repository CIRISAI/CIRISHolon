// LIGHT-LEVELS (campaign 131, GANTT C3): the light levels of the six-copy form, exactly and at second order, set beside the
// record's own form (six_spin/sixspin_axes.mjs: the same walk, block, read and copies; conformance/unify/SIX_SPIN_FORM.md).
//   node levels.mjs law                 the exact law, backwards: a level and the copies are drawn, the law gives the read's share,
//                                       and the form's own determinant must vanish there (one spin vector; then two)
//   node levels.mjs cells [plant=<name>] the second order on the record's 27 cells (boxes 15, 21, 27; three turns alike on the
//                                       three axes; strengths 3/4, 1/2, 1/4), every mirror mode, all five levels
// plants: cells coth (the heavy channel as 4 / Gamma_h), spin (the copies' second spin part left out), sign (the cross term turned over),
//   second (the spin part squared left out, the cross term kept), heavy (the heavy rate taken at the heavy level's own place);
//   law share (the read's own matrix alone), half (the half-angle left whole)
import { readFileSync } from 'node:fs';
const c = (re, im = 0) => [re, im], add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], conj = (a) => [a[0], -a[1]], abs2 = (a) => a[0] * a[0] + a[1] * a[1];
const inv = (a) => { const d = abs2(a); return [a[0] / d, -a[1] / d]; }, abs = (a) => Math.hypot(a[0], a[1]), smul = (s, a) => [s * a[0], s * a[1]];
const m2mul = (A, B) => [0, 1].map((i) => [0, 1].map((j) => add(mul(A[i][0], B[0][j]), mul(A[i][1], B[1][j]))));
const det2 = (A) => sub(mul(A[0][0], A[1][1]), mul(A[0][1], A[1][0]));
const m2inv = (A) => { const d = inv(det2(A)), n = ([x, y]) => [-x, -y]; return [[mul(A[1][1], d), mul(n(A[0][1]), d)], [mul(n(A[1][0]), d), mul(A[0][0], d)]]; };
const m2v = (A, v) => [add(mul(A[0][0], v[0]), mul(A[0][1], v[1])), add(mul(A[1][0], v[0]), mul(A[1][1], v[1]))];
const ip = (a, b) => add(mul(conj(a[0]), b[0]), mul(conj(a[1]), b[1]));
const sc = (M, x) => M.map((row) => row.map((y) => mul(y, x))), madd = (M, N) => M.map((row, a) => row.map((y, b) => add(y, N[a][b])));
const proj = (u) => [[mul(u[0], conj(u[0])), mul(u[0], conj(u[1]))], [mul(u[1], conj(u[0])), mul(u[1], conj(u[1]))]];
const one = [[c(1), c(0)], [c(0), c(1)]], two = 2 * Math.PI, six = [0, 1, 2, 3, 4, 5];
const med = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
// the walk, as the record's script has it
const SUBS = [[0, 1, 2], [1, 2, 0], [2, 0, 1]].flatMap(([a, b, d]) => [[a, 3], [b, 3], [d, 6], [b, 3], [a, 3]]);
const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const rot = (a, t) => { const q = [Math.cos(t), 0, 0, 0]; q[a + 1] = Math.sin(t); return q; };
const beat = (k, e) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = qmul(rot(a, k[a] * s * (1 + e[a]) / 2), acc); return acc; };
const su2 = ([w, x, y, z]) => [[c(w, -z), c(-y, -x)], [c(y, -x), c(w, z)]];
const up = ([x, y, z]) => { if (z > -0.5) { const s = Math.sqrt(2 * (1 + z)); return [c((1 + z) / s), c(x / s, y / s)]; } const s = Math.sqrt(2 * (1 - z)); return [c(x / s, -y / s), c((1 - z) / s)]; };
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

// one mode of the block: the copies' levels z_J and spin vectors u_J, and the read's small matrix A(w) = 1 - c R_reg(w)
function block(key, L, strength, e) {
  const N = 2 * L, T3 = L / 3, pr = 27 % L, g = gcd(pr, L) || 1, share = 1 - Math.sqrt(1 - strength);
  const kb = [0, two * Math.floor(key / L) / L, two * (key % L) / L].map((x) => x - two), Q = [], B = [], th = [];
  for (let m = 0; m < N; m++) { Q.push(beat(kb.map((x) => x + two * m / L), e)); B.push(su2(Q[m])); th.push(pr === 0 ? 0 : two * m * (pr / g) / (L / g)); }
  const u = [], z = [], ph = [];
  for (const J of six) { const q = Q[T3 * J], n = Math.hypot(q[1], q[2], q[3]); u.push(up([q[1] / n, q[2] / n, q[3] / n])); z.push(c(q[0], -n)); ph.push(-Math.atan2(n, q[0])); }
  const A = (w) => { let R = [[c(0), c(0)], [c(0), c(0)]];
    for (let m = 0; m < N; m++) {
      if (m % T3 === 0) { const zb = conj(z[m / T3]); R = madd(R, sc(madd(one, sc(proj(u[m / T3]), c(-1))), smul(1 / N, mul(zb, inv(sub(zb, w)))))); continue; }
      const X = sc(B[m], c(Math.cos(th[m]), Math.sin(th[m]))); R = madd(R, sc(m2mul(X, m2inv([[sub(X[0][0], w), X[0][1]], [X[1][0], sub(X[1][1], w)]])), c(1 / N)));
    }
    return madd(one, sc(R, c(-share))); };
  return { N, share, u, z, ph, A };
}
// the mirror modes of a box: (0, n2, n3) with one of n2, n3 a multiple of L/3, off the corner lines (RANK_RATIO1_STAKE.md section 2)
function mirror(L) { const T3 = L / 3, out = []; for (let n2 = 0; n2 < L; n2++) for (let n3 = 0; n3 < L; n3++) { if ((n2 % T3 === 0) === (n3 % T3 === 0)) continue;
  const q = beat([0, two * n2 / L, two * n3 / L], [0, 0, 0]); if (Math.hypot(q[1], q[2], q[3]) <= 1e-9) continue; out.push(n2 * L + n3); } return out; }

// the form's own level next to a start, by secant steps on its small determinant: det (A(w) - (c/N) sum_J u_J u_J^+ z_J / (z_J - w))
const small = (M, w, A) => { let S = A ?? M.A(w); for (const J of six) S = madd(S, sc(proj(M.u[J]), smul(-M.share / M.N, mul(M.z[J], inv(sub(M.z[J], w)))))); return S; };
function level(M, w0, scale, A) {
  const f = (w) => { let d = det2(small(M, w, A)); for (const J of six) d = mul(d, smul(1 / scale, sub(M.z[J], w))); return d; };
  let a = w0, b = add(w0, c(scale * 1e-3, scale * 1e-3)), fa = f(a), fb = f(b);
  for (let it = 0; it < 60; it++) { const d = sub(fb, fa); if (abs2(d) === 0) break; const st = mul(fb, mul(sub(b, a), inv(d))); a = b; fa = fb; b = sub(b, st); fb = f(b); if (abs(st) < 1e-15) break; }
  return b;
}
// the same levels by the form itself, det (H(w) - w), H = (1 - c G) Z, G_ab = u_a^+ A(w)^-1 u_b / N, 6 by 6
const det6 = (M0) => { const A = M0.map((q) => q.map((x) => [...x])); let d = c(1); for (const i of six) { let p = i; for (let q = i + 1; q < 6; q++) if (abs2(A[q][i]) > abs2(A[p][i])) p = q; if (p !== i) { [A[i], A[p]] = [A[p], A[i]]; d = smul(-1, d); }
  if (abs2(A[i][i]) === 0) return c(0); d = mul(d, A[i][i]); const iv = inv(A[i][i]); for (let q = i + 1; q < 6; q++) { const f = mul(A[q][i], iv); for (let k = i; k < 6; k++) A[q][k] = sub(A[q][k], mul(f, A[i][k])); } } return d; };
function level6(M, w0, scale) {
  const f = (w) => { const Ai = m2inv(M.A(w)), H = six.map((a) => six.map((b) => { const h = mul(add(smul(-M.share / M.N, ip(M.u[a], m2v(Ai, M.u[b]))), c(a === b ? 1 : 0)), M.z[b]); return smul(1 / scale, a === b ? sub(h, w) : h); })); return det6(H); };
  let a = w0, b = add(w0, c(scale * 1e-3, scale * 1e-3)), fa = f(a), fb = f(b), last = Infinity;
  for (let it = 0; it < 80; it++) { const d = sub(fb, fa); if (abs2(d) === 0) break; const st = mul(fb, mul(sub(b, a), inv(d))); a = b; fa = fb; b = sub(b, st); fb = f(b); last = abs(st); if (last < 1e-15) break; }
  return { w: b, ok: last < 1e-11 * scale };
}
// the second order: with theta_J the copies' phases, mu_k the five roots of sum_J 1/(theta_J - mu), K_k = sum_J 1/(theta_J - mu_k)^2,
//   b_k = sum_J s_J / (theta_J - mu_k), s_J copy J's part along the second spin vector, B = A - (c/2N) sum_J u_J u_J^+,
//   i ln(w / zeta) -> mu_k + i (N / c K_k) [ B_uu - (B_up + i (c/N) conj b_k) (B_pu + i (c/N) b_k) / B_pp ],  rate_k = 2 Im
// The first product gives the heavy copy's channel, (2 - c_h) / c_h per |k|^2; the b_k give the copies' own.
function second(M, plant) {
  const { N, share: s, ph } = M, mean = ph.reduce((t, x) => t + x, 0) / 6, th = ph.map((x) => x - mean), zeta = c(Math.cos(mean), Math.sin(mean));
  const u = M.u.map((v) => { const o = ip(M.u[3], v), n = abs(o), f = conj(smul(1 / n, o)); return v.map((x) => mul(x, f)); });
  let U = [0, 1].map((i) => u.reduce((t, v) => add(t, v[i]), c(0))); { const n = Math.sqrt(abs2(U[0]) + abs2(U[1])); U = U.map((x) => smul(1 / n, x)); }
  const P = [[-U[1][0], U[1][1]], [U[0][0], -U[0][1]]], bil = (a, X, b) => ip(a, m2v(X, b));
  let B = M.A(zeta); for (const v of u) B = madd(B, sc(proj(v), c(-s / (2 * N))));
  const Buu = bil(U, B, U), Bup = bil(U, B, P), Bpu = bil(P, B, U), ipp = inv(bil(P, B, P)), sp = u.map((v) => (plant === 'spin' ? c(0) : ip(P, v)));
  const srt = [...th].sort((a, b) => a - b), f = (mu) => th.reduce((t, x) => t + 1 / (x - mu), 0), out = [];
  const beta = sub(Buu, mul(mul(Bup, Bpu), ipp)), ch = inv(add(smul(N / (6 * s), beta), c(0.5))), Gh = -Math.log(abs2(sub(c(1), ch)));
  const wh = mul(zeta, sub(c(1), ch)), aH = bil(U, m2inv(M.A(wh)), U), bH = plant === 'heavy' ? sub(inv(aH), c(3 * s / N)) : beta; // the plant's share, at the heavy place
  for (let i = 0; i < 5; i++) { let a = srt[i], b = srt[i + 1]; const d = (b - a) * 1e-15; a += d; b -= d; for (let it = 0; it < 200; it++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; }
    const mu = (a + b) / 2, K = th.reduce((t, x) => t + 1 / (x - mu) ** 2, 0), bk = th.reduce((t, x, J) => add(t, smul(1 / (x - mu), sp[J])), c(0));
    const own = smul(plant === 'second' ? 0 : s * s / (N * N) * abs2(bk), ipp), cr = mul(mul(c(0, -s / N), add(mul(conj(bk), Bpu), mul(bk, Bup))), ipp), sg = plant === 'sign' ? -1 : 1;
    const heavy = plant === 'coth' ? c(12 * s / (N * Gh)) : plant === 'heavy' ? bH : beta, sum = add(heavy, add(own, smul(sg, cr)));
    out.push({ mu, w: mul(zeta, [Math.exp(-N / (s * K) * sum[0]) * Math.cos(mu - N / (s * K) * sum[1]), Math.exp(-N / (s * K) * sum[0]) * Math.sin(mu - N / (s * K) * sum[1])]), rate: 2 * N / (s * K) * sum[0], heavy: 2 * N / (s * K) * heavy[0], K }); }
  // the heavy level with the small matrix held at A: at no turn it is zeta (1 - c (6/N) (A^-1)_uu)
  const heavyAt = (A) => level(M, mul(zeta, sub(c(1), smul(6 * s / N, bil(U, m2inv(A), U)))), 1e-3, A);
  return { Gh, ch, zeta, heavyAt, spread: srt[5] - srt[0], lev: out };
}
const MODE = process.argv[2], PLANT = process.argv.find((o) => o.startsWith('plant='))?.slice(6);
const say = (v) => `${med(v).toFixed(5)} (${Math.min(...v).toFixed(4)} to ${Math.max(...v).toFixed(4)})`, up5 = (a, b) => a - b;
if (MODE === 'cells') {
  // the record's cells and its printed medians, light_families/lf_closed.txt: the record's closed form over the form's level, level by level
  const rec = readFileSync(new URL('../light_families/lf_closed.txt', import.meta.url), 'utf8').split('\n'), cells = [];
  for (let i = 0; i < rec.length; i++) { const h = /^lf_closed L (\d+) turn \[([^,]+),.*s0x(\d)(\d)\.flev: (\d+) modes/.exec(rec[i]); if (!h) continue;
    cells.push({ L: +h[1], e: +h[2], t: +h[3] / +h[4], n: +h[5], med: rec[i + 2].split('medians: ')[1].trim().split(' ').map(Number) }); }
  const rows = new Map(); let redR = 0, redC = 0;
  for (const { L, e, t, n, med: want } of cells) {
    const old = [[], [], [], [], []], miss = [], lone = [], ms = mirror(L); let small1 = 0;
    for (const key of ms) { const M = block(key, L, t, [e, e, e]), S = second(M, PLANT), form = [], rec1 = [];
      // the record's heavy rate: the heaviest level with the small matrix held at the copies' place, then once more with it held there
      const Gh = -Math.log(abs2(S.heavyAt(M.A(S.heavyAt(M.A(M.z[3])))))); small1 = Math.max(small1, S.spread / S.Gh);
      for (const l of S.lev) { const q = -Math.log(abs2(level(M, l.w, S.spread / 6))); form.push(q); miss.push(l.rate / q - 1); lone.push(l.heavy / q); rec1.push(24 / (Gh * l.K)); }
      form.sort(up5); rec1.sort(up5); for (let k = 0; k < 5; k++) old[k].push(rec1[k] / form[k]); }
    const off = Math.max(...old.map(med).map((x, k) => Math.abs(x / want[k] - 1))), okR = ms.length === n && off <= 2e-5; if (!okR) redR++;
    const key = `${L} ${t}`; if (!rows.has(key)) rows.set(key, []); rows.get(key).push({ m: miss, x: small1 });
    console.log(`box ${L} turn ${e.toExponential(3)} strength ${t}, ${ms.length} modes: the record's medians ${okR ? 'again' : 'NOT again'}, off by ${off.toExponential(1)}; over the form's level, the heavy copy's channel alone ${say(lone)}, both channels ${say(miss.map((x) => x + 1))}`);
  }
  // level by level, three turns each twice the one before take out the first and second order of the miss, and leave 8 times the third;
  // the expansion's small number is the copies' spread over the heavy rate, x, or the miss itself where that is larger
  for (const [key, [a, b, d]] of rows) { const z = Math.max(...a.m.map((q, i) => Math.abs((8 * q - 6 * b.m[i] + d.m[i]) / 3))), x = Math.max(a.x, ...a.m.map(Math.abs)), bar = 8 * x ** 3, ok = z <= bar; if (!ok) redC++;
    console.log(`box and strength ${key}: ${a.m.length} levels, largest miss at the three turns ${[a, b, d].map((q) => Math.max(...q.m.map(Math.abs)).toExponential(2)).join(' ')}; taken to no turn ${z.toExponential(1)} against 8 x ${x.toFixed(4)}^3 = ${bar.toExponential(1)}: ${ok ? 'green' : 'RED'}`); }
  console.log(`${cells.length} cells, ${redR} not the record's; ${rows.size} rows taken to no turn, ${redC} red`);
  process.exitCode = redR || redC ? 1 : 0;
}
if (MODE === 'law') {
  // the exact law at turns from 1e-5 to 0.3: a level w of the 6 by 6 form, found on det (H(w) - w) with no use of the law; x = -i ln w; then
  // sum_J u_J u_J^+ cot((x_J - x)/2) - i (2N A / c - sum_J u_J u_J^+) has no inverse
  let seed = 20270102; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647; let worst = 0, n = 0, lost = 0;
  const ccot = ([x, y]) => { const d = 2 * (Math.sin(x) ** 2 + Math.sinh(y) ** 2); return c(Math.sin(2 * x) / d, -Math.sinh(2 * y) / d); };
  for (let i = 0; i < 400; i++) { const L = [15, 21, 27][i % 3], ms = mirror(L), t = 0.05 + 0.9 * rnd(), e = 10 ** (-5 + 4.5 * rnd()), M = block(ms[Math.floor(rnd() * ms.length)], L, t, [e, e * (0.5 + rnd()), e * (0.5 + rnd())]);
    const srt = [...M.ph].sort(up5), sp = srt[5] - srt[0], k = Math.floor(rnd() * 5), x0 = (srt[k] + srt[k + 1]) / 2, { w, ok } = level6(M, c(Math.cos(x0), Math.sin(x0)), sp / 6);
    if (!ok || M.z.some((z) => abs(sub(z, w)) < 1e-5 * sp)) { lost++; continue; }
    const x = c(Math.atan2(w[1], w[0]), -Math.log(abs2(w)) / 2); let C = [[c(0), c(0)], [c(0), c(0)]], V = C;
    for (const J of six) { C = madd(C, sc(proj(M.u[J]), ccot(smul(PLANT === 'half' ? 1 : 0.5, sub(c(M.ph[J]), x))))); V = madd(V, proj(M.u[J])); }
    const X = madd(C, sc(madd(sc(M.A(w), c(2 * M.N / M.share)), sc(V, c(PLANT === 'share' ? 0 : -1))), c(0, -1)));
    // the scale: the same determinant with every entry and every copy's term taken at its size
    const T = (i1, j1) => six.reduce((q, J) => q + abs(mul(proj(M.u[J])[i1][j1], ccot(smul(0.5, sub(c(M.ph[J]), x))))), abs(smul(2 * M.N / M.share, M.A(w)[i1][j1]))); const big = T(0, 0) * T(1, 1) + T(0, 1) * T(1, 0);
    // rounding: a level and a phase are held to some 64 units of 2^-52 through fifteen turns and a 6 by 6 determinant, over the nearest copy
    n++; worst = Math.max(worst, abs(det2(X)) / big / (64 * 2 ** -52 / Math.min(...M.z.map((z) => abs(sub(z, w)))) + 64 * 2 ** -52)); }
  const bar = 1, ok = worst <= bar && n >= 300; console.log(`the exact law with spin: ${n} levels of the form, turns 1e-5 to 0.3, strengths 0.05 to 0.95 (${lost} draws gave no level); largest part left ${worst.toFixed(3)} of its rounding: ${ok ? 'green' : 'RED'}`);
  process.exitCode = ok ? 0 : 1;
}
