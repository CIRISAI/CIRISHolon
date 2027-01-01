// 1. Where light's price, taken N times for each time the electron's is taken, meets the electron's: on HAND-6's recorded
//    ladder (form F0, words only, `HAND6_RESULTS.md`). No new read: five recorded rungs and the recorded logarithm.
// 2. The speed of a level on 300 random causal walks against the sum of squares of `lean/CIRISHolon/NeverFaster.lean`.
// usage: node count.mjs [plant]   with `plant` the top place but one is left out of the sum, which must then miss
const lam = [0.82, 0.86, 0.90, 0.95, 1.0];
const dg = [-5.803916924e-2, -1.396986796e-2, 6.614754691e-3, 2.282753457e-2, 3.414723001e-2];
const df = [0.022291809484, 0.022116210827, 0.021923451550, 0.021659187058, 0.021369929538];
const w = -15.0582 / 1.5, L = (x) => (w / (24 * Math.PI ** 2)) * Math.log(1 / (x - 0.794481));
const through = (X, Y) => (x) => X.reduce((s, xi, i) => s + Y[i] * X.reduce((p, xj, j) => (j === i ? p : p * (x - xj) / (xi - xj)), 1), 0);
const flat = dg.map((d, i) => d - L(lam[i])), g5 = through(lam, flat), g4 = through(lam.slice(1), flat.slice(1)), f5 = through(lam, df);
const root = (f, a = 0.83, b = 1) => { const s = f(a) > 0; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (f(m) > 0 === s) a = m; else b = m; } return (a + b) / 2; };
const rows = [['one charged thing of two parts, as read', 1], ['the whole force, three sixteens', 16 / 15], ['the whole force, with the ten', 56 / 45],
  ['light alone, one whole electron', 2], ['light alone, one family', 16 / 3], ['light alone, three families', 16]];
console.log('1. times light\'s price is taken for each time the electron\'s is; where the two meet (cubic on four rungs); the difference at full strength');
for (const [name, N] of rows) { const r = (g) => root((x) => N * (g(x) + L(x)) - f5(x));
  console.log(`   ${name}: ${N.toFixed(4)}; ${r(g5).toFixed(5)} (${r(g4).toFixed(5)}); ${(N * dg[4] - df[4] > 0 ? '+' : '') + (N * dg[4] - df[4]).toFixed(5)}`); }
console.log(`   light's own price is zero at ${root((x) => g5(x) + L(x)).toFixed(5)} (${root((x) => g4(x) + L(x)).toFixed(5)})`);
// 2
let sd = 20270101; const rnd = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
const nrm = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const C = (a, b) => [a, b], ad = (p, q) => [p[0] + q[0], p[1] + q[1]], su = (p, q) => [p[0] - q[0], p[1] - q[1]], mu = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
const cj = (p) => [p[0], -p[1]], n2 = (v) => v.reduce((s, z) => s + z[0] ** 2 + z[1] ** 2, 0), dv = (p, q) => { const d = q[0] ** 2 + q[1] ** 2; return mu(p, [q[0] / d, -q[1] / d]); };
const mm = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, z, k) => ad(s, mu(z, B[k][j])), C(0, 0)))), mv = (A, v) => A.map((r) => r.reduce((s, z, k) => ad(s, mu(z, v[k])), C(0, 0)));
const ms = (A, B) => A.map((r, i) => r.map((z, j) => ad(z, B[i][j]))), sc = (c, A) => A.map((r) => r.map((z) => mu(c, z)));
function haar(m) { const V = []; for (let i = 0; i < m; i++) { let v = Array.from({ length: m }, () => C(nrm(), nrm()));
  for (let t = 0; t < 2; t++) for (const u of V) { const p = u.reduce((s, z, k) => ad(s, mu(cj(z), v[k])), C(0, 0)); v = v.map((z, k) => su(z, mu(p, u[k]))); }
  const s = Math.sqrt(n2(v)); V.push(v.map((z) => [z[0] / s, z[1] / s])); } return V; }
function solve(A, b) { const m = b.length, M = A.map((r, i) => [...r.map((z) => [...z]), [...b[i]]]);
  for (let c = 0; c < m; c++) { let p = c; for (let r = c + 1; r < m; r++) if (Math.hypot(...M[r][c]) > Math.hypot(...M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; if (Math.hypot(...M[c][c]) < 1e-40) M[c][c] = [1e-40, 0];
    for (let r = c + 1; r < m; r++) { const f = dv(M[r][c], M[c][c]); for (let k = c; k <= m; k++) M[r][k] = su(M[r][k], mu(f, M[c][k])); } }
  const x = Array(m); for (let r = m - 1; r >= 0; r--) { let s = M[r][m]; for (let k = r + 1; k < m; k++) s = su(s, mu(M[r][k], x[k])); x[r] = dv(s, M[r][r]); } return x; }
function level(U, x) { let e = C(1, 0); // the level nearest the start: Rayleigh's iteration
  for (let t = 0; t < 40; t++) { const y = mv(U, x); e = x.reduce((s, z, k) => ad(s, mu(cj(z), y[k])), C(0, 0)); if (n2(y.map((z, k) => su(z, mu(e, x[k])))) < 1e-28) break;
    const v = solve(U.map((r, i) => r.map((z, j) => (i === j ? su(z, e) : z))), x), s = Math.sqrt(n2(v)); x = v.map((z) => [z[0] / s, z[1] / s]); } return [e, x]; }
let worst = 0, top = -9, seen = 0;
for (let t = 0; t < 300; t++) { const m = 2 + Math.floor(rnd() * 6), k = 1 + Math.floor(rnd() * 3); let parts = new Map([[0, Array.from({ length: m }, (_, i) => Array.from({ length: m }, (_, j) => C(i === j ? 1 : 0, 0)))]]), n = 0;
  for (let s = 0; s < k; s++) { const sh = Array.from({ length: m }, () => Math.floor(rnd() * 3) - 1); if (!sh.some((x) => x)) sh[0] = 1; n += Math.max(...sh.map(Math.abs)); const H = haar(m), nx = new Map();
    for (const [d, A] of parts) { const B = mm(H, A); for (const v of new Set(sh)) { const P = B.map((r, i) => (sh[i] === v ? r : r.map(() => C(0, 0)))); nx.set(d + v, nx.has(d + v) ? ms(nx.get(d + v), P) : P); } } parts = nx; }
  const U = (K) => [...parts].reduce((S, [d, A]) => { const B = sc([Math.cos(K * d), Math.sin(K * d)], A); return S ? ms(S, B) : B; }, null);
  const K = rnd() * 2 * Math.PI, h = 1e-4; let x0 = Array.from({ length: m }, () => C(nrm(), nrm())); const s0 = Math.sqrt(n2(x0)); x0 = x0.map((z) => [z[0] / s0, z[1] / s0]);
  const [, x] = level(U(K), x0), [e1, x1] = level(U(K + h), x), [e2, x2] = level(U(K - h), x), ov = (a, b) => n2([a.reduce((s, z, k) => ad(s, mu(cj(z), b[k])), C(0, 0))]);
  if (ov(x, x1) < 0.999 || ov(x, x2) < 0.999) continue; const q = dv(e1, e2), speed = Math.atan2(q[1], q[0]) / (2 * h); let lag = 0;
  for (let c = -n; c < n - (process.argv[2] ? 1 : 0); c++) { let v = Array.from({ length: m }, () => C(0, 0)); for (const [d, A] of parts) if (d <= c) { const y = mv(A, x), p = [Math.cos(K * d), Math.sin(K * d)]; v = v.map((z, i) => ad(z, mu(p, y[i]))); } lag += n2(v); }
  if (!Number.isFinite(speed + lag)) throw new Error('a level was not found');
  seen++; worst = Math.max(worst, Math.abs(n - speed - lag)); top = Math.max(top, speed - n); }
console.log(`2. ${seen} levels on 300 random causal walks: top speed less speed, against the sum of squares, worst gap ${worst.toExponential(1)}; fastest level less the top speed ${top.toExponential(1)}`);
