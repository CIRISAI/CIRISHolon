// What a balanced set does to one more walker and to the shared reader, over the record's beat (READ_CHARGE_NOTE.md, section 3).
// The box of ENCOUNTER-1, 3 cells a side and periodic: fifteen hops, every walker hopping, then the pairs' meeting, then the read.
// One reader bit for all the walkers, kept across the beat: in its two marks the walk is two walks with no reader (CrewReader.walk_inMarks).
// A thing (charge -1) and its antiparticle (+1) start on one cell with one spin; a third thing starts apart. Printed: how far the third
// thing's own state, and the reader's, are from what they are with the pair absent, at the read's angle and at half and a quarter of it.
// usage: node beat.mjs            (no input; 3 seconds)
const BEAT = '0,1;1,1;2,2;1,1;0,1;1,1;2,1;0,2;2,1;1,1;2,1;0,1;1,2;0,1;2,1'.split(';').map((s) => s.split(',').map(Number)), L = 3, V = L ** 3, D = 2 * V;
const c = (re, im = 0) => [re, im], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], conj = (a) => [a[0], -a[1]];
const SIG = [[[c(0), c(1)], [c(1), c(0)]], [[c(0), c(0, -1)], [c(0, 1), c(0)]], [[c(1), c(0)], [c(0), c(-1)]]];
// colour's basis: the two states along (1,1,1)/sqrt 3, value +1 first
const r3 = Math.sqrt(3), up = [c(Math.sqrt((1 + 1 / r3) / 2)), c(0)]; { const s = 1 / (r3 * 2 * up[0][0]); up[1] = c(s, s); } const dn = [conj(up[1]).map((x) => -x), c(up[0][0])], B = [up, dn];
const inner = (a, M, b) => { let t = c(0); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) t = add(t, mul(mul(conj(a[i]), M[i][j]), b[j])); return t; };
const P = SIG.map((S) => [1, -1].map((s) => { const M = S.map((r, i) => r.map((z, j) => [((i === j ? 1 : 0) + s * z[0]) / 2, s * z[1] / 2])); return B.map((a) => B.map((b) => inner(a, M, b))); }));
const site = (x, y, z) => ((x % L + L) % L) * 9 + ((y % L + L) % L) * 3 + (z % L + L) % L, sA = [1, -1];
const from = (a, m) => Array.from({ length: V }, (_, i) => { const p = [Math.floor(i / 9), Math.floor(i / 3) % 3, i % 3]; p[a] -= m; return site(...p); });
/** walker k of n hops by w cells on axis a; the state is a list of (place, spin) indices, walker 0 slowest */
function hop([re, im], n, k, a, w) { const st = D ** (n - 1 - k), out = [new Float64Array(re.length), new Float64Array(re.length)], F = [from(a, w), from(a, -w)];
  for (let i = 0; i < re.length; i++) { const d = Math.floor(i / st) % D, x = d >> 1, s = d & 1, base = i - d * st; let R = 0, I = 0;
    for (let g = 0; g < 2; g++) for (let t = 0; t < 2; t++) { const [pr, pi] = P[a][g][s][t], j = base + (2 * F[g][x] + t) * st; R += pr * re[j] - pi * im[j]; I += pr * im[j] + pi * re[j]; } out[0][i] = R; out[1][i] = I; } return out; }
function run(q, start, th, g, m, hops = BEAT) { const n = q.length, N = D ** n; let S = [new Float64Array(N), new Float64Array(N)];
  const one = start.map(([x, chi]) => { const v = Array.from({ length: D }, () => c(0)), no = Math.hypot(...chi.flat()); for (let s = 0; s < 2; s++) v[2 * site(...x) + s] = add(mul(conj(B[s][0]), chi[0]), mul(conj(B[s][1]), chi[1])).map((z) => z / no); return v; });
  const dig = (i) => Array.from({ length: n }, (_, k) => Math.floor(i / D ** (n - 1 - k)) % D), C = new Float64Array(N), Z = new Float64Array(N);
  for (let i = 0; i < N; i++) { const d = dig(i); let z = c(1), ph = 0; for (let k = 0; k < n; k++) { z = mul(z, one[k][d[k]]); ph += m * th * q[k] * sA[d[k] & 1]; for (let j = 0; j < k; j++) if (d[j] >> 1 === d[k] >> 1) ph += th * g(q[j], q[k]) * sA[d[j] & 1] * sA[d[k] & 1]; }
    S[0][i] = z[0]; S[1][i] = z[1]; C[i] = Math.cos(ph); Z[i] = -Math.sin(ph); }
  for (const [a, w] of hops) { for (let k = 0; k < n; k++) S = hop(S, n, k, a, w); for (let i = 0; i < N; i++) { const a0 = S[0][i], b0 = S[1][i]; S[0][i] = a0 * C[i] - b0 * Z[i]; S[1][i] = a0 * Z[i] + b0 * C[i]; } } return S; }
/** the last walker's own state, reader and the rest summed over, and the reader's off-diagonal */
function left(two) { const M = two[0][0].length / D, rho = [new Float64Array(D * D), new Float64Array(D * D)]; for (const [re, im] of two) for (let r = 0; r < M; r++) for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) { const a = r * D + i, b = r * D + j;
  rho[0][i * D + j] += (re[a] * re[b] + im[a] * im[b]) / 2; rho[1][i * D + j] += (im[a] * re[b] - re[a] * im[b]) / 2; }
  const [[a, b], [u, v]] = two; let R = 0, I = 0; for (let i = 0; i < a.length; i++) { R += u[i] * a[i] + v[i] * b[i]; I += u[i] * b[i] - v[i] * a[i]; } return { rho, off: [R / 2, I / 2] }; }
const FAR = [[1, 1, 1], [c(1), c(0.3, 0.2)]], far = (A, B2) => [Math.hypot(...A.rho[0].map((x, i) => x - B2.rho[0][i]), ...A.rho[1].map((x, i) => x - B2.rho[1][i])), Math.hypot(A.off[0] - B2.off[0], A.off[1] - B2.off[1])];
const pair = (chi, g, th, hops) => far(left([1, -1].map((m) => run([-1, 1, -1], [[[0, 0, 0], chi[0]], [[0, 0, 0], chi[1]], FAR], th, g, m, hops))), left([1, -1].map((m) => run([-1], [FAR], th, g, m, hops))));
const th = Math.PI / 60, Zp = [c(1), c(0)], Zm = [c(0), c(1)], e = (x) => x.toExponential(3);
console.log('a thing and its antiparticle on one cell, a third thing apart, one beat: how far the third thing and the reader are from what they are with the pair absent');
for (const [name, g] of [['strength, the product of the two charges', (a, b) => a * b], ['one strength for every pair', () => 1], ['strength, the sum of the two charges', (a, b) => a + b], ['no meeting, the shared reader alone', () => 0]]) {
  const o = [1, 2, 4].map((d) => pair([Zp, Zp], g, th / d)); console.log(`  ${name.padEnd(42)} the thing ${o.map((x) => e(x[0])).join(' ')}   the reader ${o.map((x) => e(x[1])).join(' ')}   at pi/60, pi/120, pi/240`); }
{ const o = [1, 2, 4].map((d) => pair([Zp, Zm], (a, b) => a * b, th / d)); console.log(`  the product, the pair's spins opposed       the thing ${o.map((x) => e(x[0])).join(' ')}   the reader ${o.map((x) => e(x[1])).join(' ')}`); }
{ const o = pair([up, up], (a, b) => a * b, th, [BEAT[0]]), w = pair([up, up], (a, b) => a * b, th, BEAT); console.log(`  the product, both spins along colour's line: after one hop ${o.map(e).join(' ')}; after the beat ${w.map(e).join(' ')}`); }
// no hop: the pair where it stands, one read. Its turn of the reader, as the distance of the two marks' overlap from one.
const still = (chi) => { let t = c(1); for (const [q, x] of [[-1, chi[0]], [1, chi[1]]]) { const p = [0, 1].map((s) => { const z = add(mul(conj(B[s][0]), x[0]), mul(conj(B[s][1]), x[1])); return z[0] ** 2 + z[1] ** 2; }); t = mul(t, [p[0] * Math.cos(2 * th * q) + p[1] * Math.cos(2 * th * q), -p[0] * Math.sin(2 * th * q) + p[1] * Math.sin(2 * th * q)]); } return Math.hypot(t[0] - 1, t[1]); };
console.log(`  no hop, one read: both along colour's line ${e(still([up, up]))}; both up, off that line ${e(still([Zp, Zp]))}; opposed along it ${e(still([up, dn]))}; one thing alone along it ${e(Math.hypot(Math.cos(2 * th) - 1, Math.sin(2 * th)))}`);
