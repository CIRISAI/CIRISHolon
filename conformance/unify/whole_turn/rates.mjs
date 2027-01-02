// The chances of WHOLE_TURN_FORM.md. usage: node rates.mjs <checks|rest|grow|sea|meet|beside> [plant]
// Plants: path (C1), late (C2), weight (C3), line (C4), five (C5a), few (C5b), before (C6). Each must turn its check red.
import { BEAT, PI, TAU, AX, mul, add, times, dag, ONE, hop, give, beat, levels, between, light, giveBeat, turnsAt, ways, spread, spreadPoints, COLOUR } from './walk.mjs';
const what = process.argv[1]?.endsWith('rates.mjs') ? process.argv[2] || 'checks' : '', plant = process.argv[3] || '';
let red = 0;
const line = (ok, s) => { if (!ok) red++; console.log(`${ok ? 'green' : 'RED  '}  ${s}`); };
const e = (x) => x.toExponential(1), f = (x, n = 4) => x.toFixed(n);
let seed = 20270102; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
const wave = (h) => [rnd() * h, rnd() * h, rnd() * h], less = (k, l) => k.map((x, i) => x - l[i]), far = (A, B) => Math.max(...A.map((x, i) => Math.abs(x - B[i])));
const MID = turnsAt(0, 3);
// The plants' own forms.
const giveP = plant === 'path' ? (a, m, k, l) => m === 1 ? times(0, 1, add(times(Math.cos(k[a] / 2), -Math.sin(k[a] / 2), times(1, 0, [1, 0, 0, 0, 0, 0, 1, 0])), give(a, m, k, l))) : give(a, m, k, l) : give;
const weightOf = (w) => plant === 'weight' ? 1 / (4 * Math.sin(w / 2)) : 1 / (2 * Math.sin(w));

const checks = () => {
  let w1 = 0, w2 = 0, w3 = 0, w3b = 0;
  for (let t = 0; t < 200; t++) {
    const k = wave(PI), l = wave(2 * PI), g = light(l), after = less(k, l);
    for (const [a, m] of BEAT) { const v = times(g.S[a][0], -g.S[a][1], giveP(a, m, k, l)); w1 = Math.max(w1, far(v, times(0, 1, add(hop(a, m, k), times(-1, 0, hop(a, m, after)))))); }
    // One way of light, across the line in the links' own read: any c with s* L^-1 c = 0.
    const c = AX.map(() => [rnd(), rnd()]); let re = 0, im = 0, d = 0;
    for (const a of AX) { re += (g.S[a][0] * c[a][0] + g.S[a][1] * c[a][1]) / g.L[a]; im += (g.S[a][0] * c[a][1] - g.S[a][1] * c[a][0]) / g.L[a]; d += (g.S[a][0] ** 2 + g.S[a][1] ** 2) / g.L[a]; }
    for (const a of AX) { c[a][0] -= (re * g.S[a][0] - im * g.S[a][1]) / d; c[a][1] -= (re * g.S[a][1] + im * g.S[a][0]) / d; }
    // C3: the step sends (c, E) to e^{-iw} of itself with E = (1 - e^{iw}) L^-1 c, and the pair's own product is i once c is of the weight's size.
    const size = AX.reduce((x, a) => x + (c[a][0] ** 2 + c[a][1] ** 2) / g.L[a], 0), r = Math.sqrt(weightOf(g.w) / size);
    for (const a of AX) { c[a][0] *= r; c[a][1] *= r; }
    const cw = Math.cos(g.w), sw = Math.sin(g.w), E = AX.map((a) => [((1 - cw) * c[a][0] + sw * c[a][1]) / g.L[a], ((1 - cw) * c[a][1] - sw * c[a][0]) / g.L[a]]);
    let pr = 0, pi = 0; for (const a of AX) { pr += c[a][0] * E[a][0] + c[a][1] * E[a][1]; pi += c[a][1] * E[a][0] - c[a][0] * E[a][1]; }
    w3 = Math.max(w3, Math.abs(2 * pi - 1));
    const cm = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]], cj = (x) => [x[0], -x[1]], sum = (x, y) => [x[0] + y[0], x[1] + y[1]], sc = (r2, x) => [r2 * x[0], r2 * x[1]];
    const E2 = AX.map((a) => AX.filter((b) => b !== a).reduce((x, b) => sum(x, sc(g.L[3 - a - b], cm(cj(g.S[b]), sum(cm(g.S[a], c[b]), sc(-1, cm(g.S[b], c[a])))))), E[a]));
    const c2 = AX.map((a) => sum(c[a], sc(g.L[a], E2[a]))), ph = [cw, -sw];
    for (const a of AX) { const x = cm(ph, c[a]), y = cm(ph, E[a]); w3b = Math.max(w3b, Math.hypot(x[0] - c2[a][0], x[1] - c2[a][1]), Math.hypot(y[0] - E2[a][0], y[1] - E2[a][1])); }
    // C2: one beat with one way of light, second order. J: given off. S: given off and taken back, and the hop's own second order.
    const T = turnsAt(t % 6, (t >> 2) % 6).map((x, i) => x), lo = T.map((x) => x);
    const gv = BEAT.map(([a, m]) => times(c[a][0], -c[a][1], give(a, m, k, l))), tk = BEAT.map(([a, m]) => times(c[a][0], c[a][1], give(a, m, after, l.map((x) => -x))));
    const R = (q) => { const r2 = [ONE]; for (let i = 14; i >= 0; i--) r2.unshift(mul(r2[0], hop(BEAT[i][0], BEAT[i][1], q))); return r2; }, rk = R(k), ra = R(after);
    let B = ONE, J = new Array(8).fill(0), A2 = new Array(8).fill(0), G = new Array(8).fill(0);
    BEAT.forEach(([a, m], i) => {
      const t1 = g.w * lo[i], h = hop(a, m, k), many = m === 1 ? 1 : 2 + 2 * Math.cos(l[a] / 2), c0 = (c[a][0] ** 2 + c[a][1] ** 2) * many / 2;
      A2 = add(A2, mul(rk[i + 1], add(times(-c0, 0, mul(h, B)), times(Math.cos(t1), -Math.sin(t1), mul(tk[i], G)))));
      const now = times(Math.cos(t1), Math.sin(t1), mul(gv[i], B));
      J = add(J, mul(ra[i + 1], plant === 'late' ? mul(gv[i], B) : now));
      G = add(mul(hop(a, m, after), G), now); B = mul(h, B);
    });
    const Z = mul(dag(B), A2), loss = add(add(Z, dag(Z)), mul(dag(J), J)), big = Math.max(1, ...J.map((x) => x * x));
    w2 = Math.max(w2, Math.max(...loss.map(Math.abs)) / big);
  }
  line(w1 < 1e-13, `C1 an angle added at the sites leaves only the end states' difference, every hop, 200 waves: worst ${e(w1)}`);
  line(w2 < 1e-12, `C2 one beat keeps the whole chance at second order, wave by wave, 200 waves: worst ${e(w2)}`);
  line(w3 < 1e-9 && w3b < 1e-9, `C3 light's modes: the pair's product is one (worst ${e(w3)}) and the step only turns them (worst ${e(w3b)})`);
};

// R1 by way A: points l in the whole zone of half-cell links, side 4 pi. One set of points serves every N.
const NS = [8, 16, 32, 64];
const restA = (turns, n, { circle = true, band = false, start = 0.5 } = {}) => {
  const next = spreadPoints(3, start), sum = NS.map(() => 0), low = NS.map(() => 0);
  for (let p = 0; p < n; p++) {
    const x = next(), l = AX.map((a) => 4 * PI * (x[a] - 0.5)), g = light(l), W = 6 * g.w; if (band && W > PI) continue;
    const { J, V } = giveBeat([0, 0, 0], l, g.w, turns), q = levels(V); let up = 0, down = 0;
    for (const i of [[1, 0, 0, 0], [0, 0, 1, 0]]) { up += ways(J.map((A) => between(q.up, A, i)), g); down += ways(J.map((A) => between(q.down, A, i)), g); }
    NS.forEach((N, j) => { const K = (D) => circle || plant === 'line' ? spread(D, N) : Math.abs(D) < 1e-9 ? N : Math.sin(N * D / 2) ** 2 / (N * (D / 2) ** 2); sum[j] += up / 2 * K(q.w + W); low[j] += down / 2 * K(W - q.w); });
  }
  return { up: sum.map((x) => x / n), down: low.map((x) => x / n) };
};
// The same chance with no mode and no phase taken out: the walker and one light carried hop by hop, light as six numbers
// a wave, u on the three links and E beside it, each times a spin of two. Kicks of E are the hops'; the step is its own matrix.
const carried = (k, l, turns, N) => {
  const g = light(l), after = less(k, l), c = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]], cj = (x) => [x[0], -x[1]], pl = (x, y) => [x[0] + y[0], x[1] + y[1]], sc = (r, x) => [r * x[0], r * x[1]];
  const Mx = (X) => { const Y = X.map((v) => v.map((y) => y.slice()));
    for (const a of AX) for (const b of AX) if (a !== b) for (const i of [0, 1]) Y[3 + a][i] = pl(Y[3 + a][i], sc(g.L[3 - a - b], c(cj(g.S[b]), pl(c(g.S[a], X[b][i]), sc(-1, c(g.S[b], X[a][i]))))));
    for (const a of AX) for (const i of [0, 1]) Y[a][i] = pl(Y[a][i], sc(g.L[a], Y[3 + a][i])); return Y; };
  const act = (A, v) => [pl(c([A[0], A[1]], v[0]), c([A[2], A[3]], v[1])), pl(c([A[4], A[5]], v[0]), c([A[6], A[7]], v[1]))];
  const Ui = levels(beat(k)), Uf = levels(beat(after)), out = [];
  for (const s of ['up', 'down']) {
    let v = [[Ui[s][0], Ui[s][1]], [Ui[s][2], Ui[s][3]]], X = Array.from({ length: 6 }, () => [[0, 0], [0, 0]]);
    for (let n = 0; n < N; n++) BEAT.forEach(([a, m], i) => {
      for (let t = i ? turns[i - 1] : 0; t < turns[i]; t++) X = Mx(X);
      const kick = act(times(0, -1, give(a, m, k, l)), v); X = X.map((y) => act(hop(a, m, after), y)); X[3 + a] = X[3 + a].map((y, j) => pl(y, kick[j])); v = act(hop(a, m, k), v);
      if (i === 14) for (let t = turns[14]; t < 6; t++) X = Mx(X);
    });
    // Keep the part that turns by e^{-iw}: (M - e^{iw})(M - 1)^2 over its own value there.
    const z = [Math.cos(g.w), -Math.sin(g.w)], minus = (Y, t) => Mx(Y).map((v2, j) => v2.map((y, i) => pl(y, sc(-1, c(t, Y[j][i])))));
    let P = minus(minus(minus(X, cj(z)), [1, 0]), [1, 0]); const d = c(pl(z, sc(-1, cj(z))), c(pl(z, [-1, 0]), pl(z, [-1, 0]))), q = d[0] ** 2 + d[1] ** 2, inv = [d[0] / q, -d[1] / q];
    for (const r of ['up', 'down']) { let t = 0; for (const a of AX) { const on = (y) => pl(c(cj([Uf[r][0], Uf[r][1]]), y[0]), c(cj([Uf[r][2], Uf[r][3]]), y[1])), U = c(inv, on(P[a])), E = c(inv, on(P[3 + a])); t += 2 * (U[1] * E[0] - U[0] * E[1]); } out.push(t); }
  }
  return out;
};
const formula = (k, l, turns, N) => {
  const g = light(l), { J, U, V } = giveBeat(k, l, g.w, turns), i = levels(U), q = levels(V), W = (plant === 'five' ? 5 : 6) * g.w, out = [];
  for (const [s, a] of [['up', 1], ['down', -1]]) for (const [r, b] of [['up', 1], ['down', -1]]) { const D = b * q.w + W - a * i.w; out.push(ways(J.map((A) => between(q[r], A, i[s])), g) * N * spread(D, N)); }
  return out;
};
// The ruled meeting: each read by the other after every hop. Two walkers go from waves k1, k2 to k3, k4, k4 = k1 + k2 - k3.
// A spin is carried through the beat as its 15 values, after each hop.
const through = (k, v) => { const out = []; for (const [a, m] of BEAT) { const A = hop(a, m, k), w = [A[0] * v[0] - A[1] * v[1] + A[2] * v[2] - A[3] * v[3], A[0] * v[1] + A[1] * v[0] + A[2] * v[3] + A[3] * v[2], A[4] * v[0] - A[5] * v[1] + A[6] * v[2] - A[7] * v[3], A[4] * v[1] + A[5] * v[0] + A[6] * v[3] + A[7] * v[2]]; out.push(w); v = w; } return out; };
const joined = (f1, i1, f2, i2, s) => { const x = between(f1[s], COLOUR, i1[s]), y = between(f2[s], COLOUR, i2[s]); return [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]]; };
const meetOne = (i1, i2, f3, f4) => { let r = 0, j = 0; for (let s = 0; s < 15; s++) { const x = joined(f3, i1, f4, i2, s); r += x[0]; j += x[1]; } return [r, j]; };
// Walkers of one kind: the two ways of pairing, one taken from the other.
const meetTwo = (i1, i2, f3, f4) => { const a = meetOne(i1, i2, f3, f4), b = meetOne(i2, i1, f3, f4); return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; };
// The same from the one state two alike walkers on a site can share, on which the read is minus one. Nothing of colour's axis is left.
const wedge = (x, y) => [x[0] * y[2] - x[1] * y[3] - x[2] * y[0] + x[3] * y[1], x[0] * y[3] + x[1] * y[2] - x[2] * y[1] - x[3] * y[0]];
const meetShared = (i1, i2, f3, f4) => { let r = 0, j = 0; for (let s = 0; s < 15; s++) { const x = wedge(i1[s], i2[s]), y = wedge(f3[s], f4[s]); r += y[0] * x[0] + y[1] * x[1]; j += y[0] * x[1] - y[1] * x[0]; } return r * r + j * j; };
// C6: two walkers in a box of side 3, every wave, the turn at plus and minus 1e-4.
const inBox = () => {
  const L = 3, V = L ** 3, q = [...Array(V).keys()].map((n) => [n % 3, Math.floor(n / 3) % 3, Math.floor(n / 9)].map((x) => TAU * x / L)), K = [q[7], q[14]], tot = K[0].map((x, i) => x + K[1][i]);
  const v1 = [0.6, 0, 0.48, 0.64], v2 = [0.28, 0.96, 0, 0], start = q.map((_, n) => { const p = [[0, 0], [0, 0], [0, 0], [0, 0]]; if (n === 7) for (const a of [0, 1]) for (const b of [0, 1]) { const x = [v1[2 * a], v1[2 * a + 1]], y = [v2[2 * b], v2[2 * b + 1]]; p[2 * a + b] = [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]]; } return p; });
  const CC = (p) => { const o = [0, 1, 2, 3].map(() => [0, 0]); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) for (let d = 0; d < 2; d++) { const A = [COLOUR[4 * a + 2 * c], COLOUR[4 * a + 2 * c + 1]], B = [COLOUR[4 * b + 2 * d], COLOUR[4 * b + 2 * d + 1]], m = [A[0] * B[0] - A[1] * B[1], A[0] * B[1] + A[1] * B[0]], y = p[2 * c + d], z = o[2 * a + b]; z[0] += m[0] * y[0] - m[1] * y[1]; z[1] += m[0] * y[1] + m[1] * y[0]; } return o; };
  const two = (A, B, p) => { const o = [0, 1, 2, 3].map(() => [0, 0]); for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) for (let d = 0; d < 2; d++) { const x = [A[4 * a + 2 * c], A[4 * a + 2 * c + 1]], y = [B[4 * b + 2 * d], B[4 * b + 2 * d + 1]], m = [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]], w = p[2 * c + d], z = o[2 * a + b]; z[0] += m[0] * w[0] - m[1] * w[1]; z[1] += m[0] * w[1] + m[1] * w[0]; } return o; };
  const run = (t) => { let p = start.map((x) => x.map((y) => y.slice())); const read = () => { const m = [0, 1, 2, 3].map((i) => [p.reduce((x, y) => x + y[i][0], 0) / V, p.reduce((x, y) => x + y[i][1], 0) / V]), c = CC(m), d = m.map((x, i) => [(Math.cos(t) - 1) * x[0] + Math.sin(t) * c[i][1], (Math.cos(t) - 1) * x[1] - Math.sin(t) * c[i][0]]); p = p.map((x) => x.map((y, i) => [y[0] + d[i][0], y[1] + d[i][1]])); };
    for (const [a, m] of BEAT) { if (plant === 'before') read(); p = p.map((x, n) => two(hop(a, m, q[n]), hop(a, m, less(tot, q[n])), x)); if (plant !== 'before') read(); } return p; };
  const P = run(1e-4), M = run(-1e-4), i1 = through(K[0], v1), i2 = through(K[1], v2); let worst = 0, big = 0;
  q.forEach((k3, n) => { const k4 = less(tot, k3), g = P[n].map((x, i) => [(x[0] - M[n][i][0]) / 2e-4, (x[1] - M[n][i][1]) / 2e-4]);
    for (const a of [0, 1]) for (const b of [0, 1]) { // the amplitude into spins a, b after the beat: carry those back to the start of the beat
      const back = (k, s) => { const v = s ? [0, 0, 1, 0] : [1, 0, 0, 0], U = dag(beat(k)); return [U[0] * v[0] + U[2] * v[2], U[1] * v[0] + U[3] * v[2], U[4] * v[0] + U[6] * v[2], U[5] * v[0] + U[7] * v[2]]; };
      const x = meetOne(i1, i2, through(k3, back(k3, a)), through(k4, back(k4, b))), w = [x[1] / V, -x[0] / V], y = g[2 * a + b]; worst = Math.max(worst, Math.hypot(w[0] - y[0], w[1] - y[1])); big = Math.max(big, Math.hypot(...y)); } });
  return [worst / big, big];
};
if (what === 'checks') {
  checks();
  const c4 = restA(MID, 20000, { circle: false }); line(c4.up[3] * 64 < 1, `C4 on a line clock a thing at rest gives nothing off: after 64 beats ${f(c4.up[3] * 64, 4)} in all, ${f(c4.up[2] * 32, 4)} after 32`);
  let w5 = 0; for (let t = 0; t < 50; t++) { const k = t % 5 ? wave(PI) : [1e-4, 2e-4, -1e-4], l = wave(2 * PI), T = turnsAt(t % 6 > t % 4 ? t % 4 : t % 6, Math.max(t % 6, t % 4)), N = [1, 2, 7][t % 3], A = carried(k, l, T, N), B = formula(k, l, T, N), big = Math.max(...A.map(Math.abs)); w5 = Math.max(w5, far(A, B) / big); }
  line(w5 < 1e-9, `C5a the walker and one light carried hop by hop, 50 waves, 1, 2 and 7 beats, against the formula: worst ${e(w5)}`);
  // C5b is the long one: it is taken with no fault planted, and with its own.
  if (!plant || plant === 'few') { const n = plant ? 2000 : 800000, a = restA(MID, 800000).up[3], b = restA(MID, n, { start: 0.31 }).up[3]; line(Math.abs(a / b - 1) < 0.03, `C5b a thing at rest, two sets of 800,000 points: ${f(a)} and ${f(b)} a beat over 64 beats`); }
  const [w6, b6] = inBox(); line(w6 < 1e-6, `C6 two walkers in a box of side 3, every wave, against the meeting's formula: worst ${e(w6)} of the largest, ${f(b6)}`);
  console.log(red ? `${red} RED` : 'all green');
}
const START = [0.5, 0.17, 0.83], three = (g) => { const r = START.map(g), m = (r[0] + r[1] + r[2]) / 3; return [m, Math.sqrt(r.reduce((x, y) => x + (y - m) ** 2, 0) / 2 / 3)]; };
const say = ([m, d]) => `${m < 0.01 ? m.toExponential(2) : f(m)} +- ${d < 0.01 ? d.toExponential(1) : f(d, 2)}`, rule = ([m, d]) => m > 10 * d ? 'over ten times its error' : m < 3 * d ? 'UNDER THREE times its error' : 'between';
if (what === 'rest') {
  console.log('R1 a thing at rest gives one light off and ends in the upper levels: chance a beat per e^2, over 64 beats');
  console.log('   light\'s two steps before hops i, j of every frame, counted from 0 (5: after the last)');
  for (let i = 0; i <= 5; i++) for (let j = i; j <= 5; j++) { const t = turnsAt(i, j), r = three((x) => restA(t, 60000, { start: x }).up[3]); console.log(`   ${i} ${j}   ${say(r)}   ${rule(r)}`); }
}
if (what === 'grow') {
  const r = START.map((x) => restA(MID, 500000, { start: x }).up), m = NS.map((_, j) => (r[0][j] + r[1][j] + r[2][j]) / 3); console.log(`R1 at the places 0 3 over ${NS.join(', ')} beats: ${m.map((x) => f(x, 3)).join(', ')}`);
  const q = START.map((x) => restA(MID, 2000000, { start: x, band: true }).up), n = NS.map((N, j) => N * (q[0][j] + q[1][j] + q[2][j]) / 3); console.log(`R3 the same with light held to its first band, in all over ${NS.join(', ')} beats: ${n.map((x) => x.toExponential(2)).join(', ')}`);
}
// R2: a cell of the filled lower levels, one light given off and one walker lifted. k in the cells' zone, l in the half-cells'.
const sea = (n, start, band, N) => {
  const next = spreadPoints(6, start), side = band ? 1.12 : 2 * PI; let t = 0;
  for (let p = 0; p < n; p++) {
    const x = next(), k = AX.map((a) => TAU * (x[a] - 0.5)), l = AX.map((a) => 2 * side * (x[3 + a] - 0.5)), g = light(l); if (band && 6 * g.w > PI) continue;
    const { J, U, V } = giveBeat(k, l, g.w, MID), i = levels(U), q = levels(V); t += ways(J.map((A) => between(q.up, A, i.down)), g) * spread(q.w + i.w + 6 * g.w, N);
  }
  return t / n * (side / (2 * PI)) ** 3;
};
if (what === 'sea') {
  for (const [name, band, n] of [['R2 light\'s own step, the whole of it', false, 300000], ['R3 light held to its first band', true, 300000]]) { const r = [16, 32, 64].map((N) => three((x) => sea(n, x, band, N))); console.log(`${name}: chance a beat and cell per e^2 that the filled sea gives one light off, over 16, 32, 64 beats: ${r.map(say).join(', ')}   ${rule(r[2])}`); }
}
// R4 and R5: one meeting. Every wave in the cells' zone, per theta^2.
const lift = (n, start, N, rest) => {
  const next = spreadPoints(rest ? 6 : 9, start); let t = 0;
  for (let p = 0; p < n; p++) {
    const x = next(), z = (i) => AX.map((a) => TAU * (x[3 * i + a] - 0.5)), k2 = z(0), k3 = z(1), k1 = rest ? [0, 0, 0] : z(2), k4 = AX.map((a) => k1[a] + k2[a] - k3[a]);
    const [a2, a3, a4] = [k2, k3, k4].map((k) => levels(beat(k))), i2 = through(k2, a2.down), f3 = through(k3, a3.up), f4 = through(k4, a4.up);
    if (rest) { const K = spread(a2.w + a3.w + a4.w, N); for (const v of [[1, 0, 0, 0], [0, 0, 1, 0]]) t += meetTwo(through(k1, v), i2, f3, f4) / 2 * K / 2; }
    else { const a1 = levels(beat(k1)); t += meetTwo(through(k1, a1.down), i2, f3, f4) * spread(a1.w + a2.w + a3.w + a4.w, N) / 4; }
  }
  return t / n;
};
if (what === 'meet') {
  for (const [name, rest] of [['R4 a thing at rest lifts one walker out of the filled sea by one meeting: chance a beat per theta^2', true], ['R5 the filled sea lifts two walkers by one meeting: chance a beat and cell per theta^2', false]]) { const r = [16, 32, 64].map((N) => three((x) => lift(300000, x, N, rest))); console.log(`${name}, over 16, 32, 64 beats: ${r.map(say).join(', ')}   ${rule(r[2])}`); }
  let w = 0; for (let t = 0; t < 2000; t++) { const v = () => [rnd(), rnd(), rnd(), rnd()], k1 = wave(PI), k2 = wave(PI), k3 = wave(PI), a = through(k1, v()), b = through(k2, v()), c = through(k3, v()), d = through(AX.map((x) => k1[x] + k2[x] - k3[x]), v()); w = Math.max(w, Math.abs(meetTwo(a, b, c, d) - meetShared(a, b, c, d)) / Math.max(1, meetTwo(a, b, c, d))); }
  console.log(`beside: the same amplitude from the one state two alike walkers on a site can share, 2,000 sets of waves: worst ${e(w)}`);
}
if (what === 'beside') {
  // R1 by which whole turn the phases reach, and how far two lights of the first band reach.
  const next = spreadPoints(3), by = [0, 0, 0, 0], n = 800000;
  for (let p = 0; p < n; p++) { const x = next(), l = AX.map((a) => 4 * PI * (x[a] - 0.5)), g = light(l), { J, V } = giveBeat([0, 0, 0], l, g.w, MID), q = levels(V), D = q.w + 6 * g.w; let up = 0; for (const i of [[1, 0, 0, 0], [0, 0, 1, 0]]) up += ways(J.map((A) => between(q.up, A, i)), g); by[Math.min(3, Math.round(D / TAU))] += up / 2 * spread(D, 64) / n; }
  console.log(`R1 at the places 0 3 over 64 beats by the nearest whole turn, 0, 1, 2, 3: ${by.map((x) => f(x, 2)).join(', ')}`);
  const two = spreadPoints(6); let over = 0, all = 0, top = 0;
  for (let p = 0; p < 2000000; p++) { const x = two(), l = AX.map((a) => 2.24 * (x[a] - 0.5)), m = AX.map((a) => 2.24 * (x[3 + a] - 0.5)), u = 6 * light(l).w, v = 6 * light(m).w; if (u > PI || v > PI) continue; all++; const D = u + v + levels(beat(AX.map((a) => -l[a] - m[a]))).w; if (D > TAU) over++; top = Math.max(top, D); }
  console.log(`a thing at rest and two lights of the first band: the phases pass a whole turn on ${f(100 * over / all, 2)} % of the pairs of waves, and reach ${f(top / TAU, 3)} whole turns`);
}
export { restA, NS, MID };
