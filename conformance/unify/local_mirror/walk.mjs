// The thing and its mirror, hop by hop on a wave, with meetings on the spot between hops. Shared by the checks in this folder.
import { subsFrom } from '../kept_hand/kept_nodes.mjs';
export const BEAT = subsFrom(0);                                            // the record's beat: [axis, half cells]
export const from = (l, s) => [...l.slice(s), ...l.slice(0, s)];
// A hop is [axis, half cells, way]. The mirror is the beat's image in the plane x = y: two axes change places and every hop goes the other way.
export const thing = from(BEAT, 1).map(([a, w]) => [a, w, 1]);
export const mirror = from(BEAT, 11).map(([a, w]) => [[1, 0, 2][a], w, -1]);
export const PLACES = [1, 7, 13, 15];
export const counts = (l) => { const o = [[0, 0, 0]]; for (const [a, w] of l) { const c = [...o.at(-1)]; c[a] += w; o.push(c); } return o; };
export const sameCells = (t, v) => { const a = counts(t), b = counts(v), o = []; for (let i = 0; i <= 15; i++) if (a[i].every((x, j) => x === b[i][j])) o.push(i); return o; };
// 4x4 complex matrices, row major, real and imaginary part side by side. Basis: thing up, thing down, mirror up, mirror down.
export const one = () => { const M = new Float64Array(32); for (let i = 0; i < 4; i++) M[10 * i] = 1; return M; };
export const mul = (A, B, C = new Float64Array(32)) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let r = 0, m = 0;
  for (let k = 0; k < 4; k++) { const p = 2 * (4 * i + k), q = 2 * (4 * k + j); r += A[p] * B[q] - A[p + 1] * B[q + 1]; m += A[p] * B[q + 1] + A[p + 1] * B[q]; } C[2 * (4 * i + j)] = r; C[2 * (4 * i + j) + 1] = m; } return C; };
// Rows r0 and r0 + 1 of B from the left by exp(-i g sigma_a), c = cos g, s = sin g.
function hop(B, r0, a, c, s) { for (let j = 0; j < 4; j++) { const p = 2 * (4 * r0 + j), q = p + 8, x = B[p], X = B[p + 1], y = B[q], Y = B[q + 1];
  if (a === 0) { B[p] = c * x + s * Y; B[p + 1] = c * X - s * y; B[q] = c * y + s * X; B[q + 1] = c * Y - s * x; }
  else if (a === 1) { B[p] = c * x - s * y; B[p + 1] = c * X - s * Y; B[q] = c * y + s * x; B[q + 1] = c * Y + s * X; }
  else { B[p] = c * x + s * X; B[p + 1] = c * X - s * x; B[q] = c * y - s * Y; B[q + 1] = c * Y + s * y; } } }
// A meeting: exp(-i F (a + b n.sigma)), F the change of the thing into the mirror and back, n a unit vector.
export function meet(a, b, n) { const M = new Float64Array(32), put = (i, j, r, m) => { M[2 * (4 * i + j)] += r; M[2 * (4 * i + j) + 1] += m; };
  for (const [s, x] of [[1, a + b], [-1, a - b]]) { const c = Math.cos(x), d = Math.sin(x);             // the spin along n, up and down
    const P = [[[(1 + s * n[2]) / 2, 0], [s * n[0] / 2, -s * n[1] / 2]], [[s * n[0] / 2, s * n[1] / 2], [(1 - s * n[2]) / 2, 0]]];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const [r, m] = P[i][j]; put(i, j, c * r, c * m); put(i + 2, j + 2, c * r, c * m); put(i, j + 2, d * m, -d * r); put(i + 2, j, d * m, -d * r); } }
  return M; }
// The step of one beat. rule: a (blind to the spin) and b (feeling it along n), one of each at every place.
export function stepper({ a, b, n, one: t = thing, other = mirror, places = PLACES }) { const at = new Map(places.map((p, i) => [p, meet(a[i], b[i], n)])), T = new Float64Array(32);
  return (k, B = new Float64Array(32)) => { B.fill(0); for (let i = 0; i < 4; i++) B[10 * i] = 1;
    const c = [0, 1, 2].map((x) => [1, Math.cos(k[x] / 2), Math.cos(k[x])]), s = [0, 1, 2].map((x) => [0, Math.sin(k[x] / 2), Math.sin(k[x])]);
    for (let i = 0; i <= 15; i++) { const m = at.get(i); if (m) { mul(m, B, T); B.set(T); }
      if (i < 15) { const [x, w, g] = t[i], [y, u, h] = other[i]; hop(B, 0, x, c[x][w], g * s[x][w]); hop(B, 2, y, c[y][u], h * s[y][u]); } } return B; }; }
// The strengths that make light even, in closed form: 1 + 3 exp(2iv) = 4 cos^2(theta) exp(2iu). w is free.
export function evenRule(th, w = 2 * th) { const c = Math.cos(2 * th), v = Math.acos((2 * c * c + 4 * c - 3) / 3) / 2, u = Math.atan2(3 * Math.sin(2 * v), 1 + 3 * Math.cos(2 * v)) / 2;
  const A = [0, th, 0, -th, 0], B = [0, u, v, w, 0], s2 = Math.sin(th) ** 2;
  return { a: [0, 1, 2, 3].map((i) => A[i + 1] - A[i]), b: [0, 1, 2, 3].map((i) => B[i + 1] - B[i]), n: [0, 1, 0], u, v, w, speed: Math.sqrt(1 - 4 / 9 * s2 * (5 - 3 * s2)) }; }
// Is (W - z)^+ (W - z) - d2 positive, z = 1 or -1? By elimination with strict pivots: the distance of every level from z stands above sqrt(d2).
const H = new Float64Array(32);
export function above(W, z, d2) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let r = 0, m = 0; for (let k = 0; k < 4; k++) { const p = 2 * (4 * k + i), q = 2 * (4 * k + j), a = W[p] - (k === i ? z : 0), c = W[q] - (k === j ? z : 0);
    r += a * c + W[p + 1] * W[q + 1]; m += a * W[q + 1] - W[p + 1] * c; } H[2 * (4 * i + j)] = r - (i === j ? d2 : 0); H[2 * (4 * i + j) + 1] = m; }
  for (let p = 0; p < 4; p++) { const d = H[10 * p]; if (!(d > 1e-15)) return false; for (let i = p + 1; i < 4; i++) { const r = H[2 * (4 * i + p)] / d, m = H[2 * (4 * i + p) + 1] / d;
    for (let j = p + 1; j < 4; j++) { const x = H[2 * (4 * p + j)], y = H[2 * (4 * p + j) + 1]; H[2 * (4 * i + j)] -= r * x - m * y; H[2 * (4 * i + j) + 1] -= r * y + m * x; } } } return true; }
// The least distance of a level from rest (1) or from the other end (-1), by halving.
export const off = (W) => { let lo = 0, hi = 2; for (let i = 0; i < 46; i++) { const q = (lo + hi) / 2; if (above(W, 1, q * q) && above(W, -1, q * q)) lo = q; else hi = q; } return lo; };
let seed = 20270102; export const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed + 0.5) / 4294967296; };
export const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
export const way = () => { const e = [gauss(), gauss(), gauss()], r = Math.hypot(...e); return e.map((x) => x / r); };
export const tally = () => { let bad = 0; const line = (ok, s) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'MISS'} ${s}`); };
  return { must: (s, got, want, tol) => line(Math.abs(got - want) <= tol, `${s}: ${Number(got).toPrecision(6)}${tol ? ` (wanted ${Number(want).toPrecision(6)} within ${tol})` : ''}`), is: (s, got, want) => line(JSON.stringify(got) === JSON.stringify(want), `${s}: ${JSON.stringify(got)}`),
    holds: (s, ok) => line(ok, s), end: () => { console.log(bad ? `\n${bad} MISS` : '\nevery line holds'); process.exit(bad ? 1 : 0); } }; };
