// Light's price at first order with a filled sea, read two ways on flat walks of their own. None of them is the record's
// walk, and no number here is a read of the record's.
//
// A step is a list of hops along x and y and turns about z; its hops along x add to N cells, its hops along y to N cells.
// Light is polarised along y and runs along x.
//   way 1  the sea's electric and magnetic answers to a slow, long wave: price = (electric - magnetic) / 2.
//   way 2  a wave that goes at the hops' own speed: what it loses to the sea less what the sea gives it. For each place k
//          of the zone, N q - E(k + q) - E(k) never falls as q grows, so it meets a whole turn exactly N times in a round.
//          Each meeting is a pair on the wave; it weighs cos(q/2) / (4 sin(q/2)^3) |amplitude|^2 / (N - speed).
//          A pair at q > 0 is a loss, a pair at q < 0 a gain.
// usage: node sea_line.mjs <steps> <turn at the step's end> <grid> [the slow wave's size, 0.02] [plant]
//        with `plant` the sea's gifts are left out of way 2, which must then miss way 1
const [steps, ms, ns, hs, plant] = process.argv.slice(2), m = +ms, n = +ns, PI = Math.PI, T = 2 * PI;
const mv = steps.split(',').map((s) => [s[0], +s.slice(1)]), N = mv.reduce((a, [x, w]) => a + (x === 'x' ? w : 0), 0);
if (N !== mv.reduce((a, [x, w]) => a + (x === 'y' ? w : 0), 0)) throw new Error('the two axes take different reaches');
// A rotation is a quaternion (a, x, y, z): a - i (x sx + y sy + z sz). The step is one, and so is each part of it.
const mul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
  p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const turn = (ax, s) => { const r = [Math.cos(s), 0, 0, 0]; r[ax] = Math.sin(s); return r; };
function run(kx, ky) { let V = [1, 0, 0, 0], X = 0; const P = [];
  for (const [a, w] of mv) { if (a === 'x') { V = mul(turn(1, w * kx), V); X += w; } else if (a === 'z') V = mul(turn(3, w), V);
    else { P.push([V, w, X]); V = mul(turn(2, w * ky), V); } }
  return [mul(turn(3, m), V), P]; }
const phase = (U) => Math.acos(Math.max(-1, Math.min(1, U[0]))), axis = (U) => { const s = Math.hypot(U[1], U[2], U[3]); return [U[1] / s, U[2] / s, U[3] / s]; };
// The push at a hop: (V1)^dagger (w sy) V0 = V1^dagger V0 turned: a complex quaternion, kept as scalar and vector parts.
const con = (p) => [p[0], -p[1], -p[2], -p[3]];
function push(V1, V0, w) { // w sy = i w (0,0,1,0) as a quaternion (a - i x.s), so the product is i w times a real quaternion
  const q = mul(con(V1), mul([0, 0, 1, 0], V0)); return q.map((c) => w * c); } // the matrix is i (a - i v.s) = v.s + i a
// |<n1| sum_j c_j K_j |n0>|^2 with n1, n0 the states along the unit axes b1, b0: trace of P(b1) K P(b0) K^dagger.
// K = v.s + i a with v, a complex after the phases.
function size(K, b1, b0) { // K = { a: [re, im], v: [[re, im] x 3] } meaning K = A + B.s with A = i a, B = v
  const A = [-K.a[1], K.a[0]], B = K.v, d = (p, q) => [p[0] * q[0] + p[1] * q[1], p[1] * q[0] - p[0] * q[1]]; // p conj(q)
  // trace formula: 1/4 tr[(1 + b1.s)(A + B.s)(1 + b0.s)(A* + B*.s)]
  const M = (u) => { // (A + B.s) applied to spinor u (complex pairs)
    const bx = B[0], by = B[1], bz = B[2], c = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], s = (p, q) => [p[0] + q[0], p[1] + q[1]];
    const Apz = s(A, bz), Amz = [A[0] - bz[0], A[1] - bz[1]], off = [bx[0] + by[1], bx[1] - by[0]], off2 = [bx[0] - by[1], bx[1] + by[0]];
    return [s(c(Apz, u[0]), c(off, u[1])), s(c(off2, u[0]), c(Amz, u[1]))]; };
  const st = (b) => (b[2] > 0 ? [[1 + b[2], 0], [b[0], b[1]]] : [[b[0], -b[1]], [1 - b[2], 0]]).map((z) => z.map((x) => x / Math.sqrt(2 * (1 + Math.abs(b[2])))));
  const w = M(st(b0)), u = st(b1); const r = [0, 0]; for (let i = 0; i < 2; i++) { const z = d(w[i], u[i]); r[0] += z[0]; r[1] += z[1]; }
  return r; }
const neg = (b) => [-b[0], -b[1], -b[2]];
const amp = (P1, P0, b1, b0) => P1.map(([V1, w], j) => { const q = push(V1, P0[j][0], w); return size({ a: [q[0], 0], v: [[q[1], 0], [q[2], 0], [q[3], 0]] }, b1, b0); });
// way 1
const grid = (n) => Array.from({ length: n }, (_, i) => (i + 0.5) * T / n - PI);
function chi(w, q, n) { // the sea's whole answer at frequency w and momentum q along x, real part
  const g = grid(n); let R = 0;
  for (const kx of g) for (const ky of g) { const [U0, P0] = run(kx, ky), [U1, P1] = run(kx + q, ky), D = phase(U0) + phase(U1), b0 = axis(U0), b1 = axis(U1);
    const a = amp(P1, P0, b1, neg(b0)), b = amp(P1, P0, neg(b1), b0), X = P0.map((p) => p[2] / N);
    const sum = (v) => v.reduce((s, z, j) => { const c = Math.cos(w * X[j]), t = -Math.sin(w * X[j]); return [s[0] + c * z[0] - t * z[1], s[1] + c * z[1] + t * z[0]]; }, [0, 0]);
    const A = sum(a), B = sum(b), G = (x) => -0.5 / Math.tan(x / 2);
    R += (A[0] ** 2 + A[1] ** 2) * G(w - D) - (B[0] ** 2 + B[1] ** 2) * G(w + D);
    for (let j = 0; j < a.length; j++) for (let i = 0; i < j; i++) { // Re of i e^{i w (Xj - Xi)} (conj(aj) ai - conj(bj) bi)
      const re = a[j][0] * a[i][0] + a[j][1] * a[i][1] - b[j][0] * b[i][0] - b[j][1] * b[i][1], im = a[j][0] * a[i][1] - a[j][1] * a[i][0] - b[j][0] * b[i][1] + b[j][1] * b[i][0];
      const t = w * (X[j] - X[i]); R += -(Math.sin(t) * re + Math.cos(t) * im); } }
  return R / (n * n); }
const c0 = chi(0, 0, n), h = +(hs ?? 0.02), sec = (F, h) => (F(h) + F(-h) - 2 * c0) / (h * h), rich = (F) => (4 * sec(F, h) - sec(F, 2 * h)) / 3;
const El = rich((x) => chi(N * x, 0, n)) / 2, Ma = -rich((x) => chi(0, x, n)) / 2, direct = (El - Ma) / 2;
// way 2
function line(n) { const g = grid(n); let lose = 0, gain = 0, roots = 0, gap = 9;
  for (const kx of g) for (const ky of g) { const [U0, P0] = run(kx, ky), E0 = phase(U0), b0 = axis(U0), F = (q) => N * q - phase(run(kx + q, ky)[0]) - E0;
    gap = Math.min(gap, E0, PI - E0); const lo = F(-PI), hi = F(PI);
    for (let j = Math.ceil(lo / T - 1e-12); j * T < hi - 1e-12; j++) { let a = -PI, b = PI, fa = lo - j * T, fb = hi - j * T, q = 0;
      for (let it = 0; it < 60 && b - a > 1e-14; it++) { q = it % 3 === 2 ? (a + b) / 2 : Math.min(b, Math.max(a, a - fa * (b - a) / (fb - fa))); const f = F(q) - j * T; if (f < 0) { a = q; fa = f; } else { b = q; fb = f; } if (Math.abs(f) < 1e-14) break; }
      const d = 1e-4, v = (8 * (phase(run(kx + q + d, ky)[0]) - phase(run(kx + q - d, ky)[0])) - (phase(run(kx + q + 2 * d, ky)[0]) - phase(run(kx + q - 2 * d, ky)[0]))) / (12 * d);
      const [U1, P1] = run(kx + q, ky), am = amp(P1, P0, axis(U1), neg(b0)); let A = [0, 0];
      am.forEach((z, i) => { const c = Math.cos(q * P0[i][2]), t = -Math.sin(q * P0[i][2]); A = [A[0] + c * z[0] - t * z[1], A[1] + c * z[1] + t * z[0]]; });
      const s = Math.sin(q / 2), x = 0.5 * Math.cos(q / 2) / (4 * s * s * s) * (A[0] ** 2 + A[1] ** 2) / (N - v); if (q > 0) lose += x; else if (!plant) gain -= x; roots++; } }
  return { lose: lose / (n * n), gain: gain / (n * n), roots: roots / (n * n), gap }; }
const L = line(n), L2 = line(Math.round(n * 0.75));
console.log(`${steps} turn ${m}, grid ${n}, N = ${N}, nearest phase to a closing ${L.gap.toFixed(3)}; answer to a constant push ${c0.toExponential(1)}`);
console.log(`  slow wave: electric ${El.toFixed(8)} magnetic ${Ma.toFixed(8)} price ${direct.toFixed(8)}`);
console.log(`  hop-speed wave: pairs a place ${L.roots.toFixed(4)}; loses ${L.lose.toFixed(8)} gains ${L.gain.toFixed(8)} price ${(L.lose - L.gain).toFixed(8)} (grid ${Math.round(n * 0.75)}: ${(L2.lose - L2.gain).toFixed(8)}); the two ways differ by ${(L.lose - L.gain - direct).toExponential(1)}${plant ? ' (planted)' : ''}`);
