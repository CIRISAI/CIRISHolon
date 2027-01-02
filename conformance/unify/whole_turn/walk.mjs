// The bare beat, light's own step and the ruled meeting, as the amplitudes of one beat. WHOLE_TURN_FORM.md names them.
// A 2 by 2 matrix is eight numbers, [re, im] of 00, 01, 10, 11. Lengths are cells; a link is half a cell.
export const BEAT = '0,1;1,1;2,2;1,1;0,1;1,1;2,1;0,2;2,1;1,1;2,1;0,1;1,2;0,1;2,1'.split(';').map((h) => h.split(',').map(Number));
export const PI = Math.PI, TAU = 2 * PI, AX = [0, 1, 2];
export const mul = (A, B) => {
  const C = new Array(8);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const a = 4 * i, b = 2 * j;
    C[a + b] = A[a] * B[b] - A[a + 1] * B[b + 1] + A[a + 2] * B[4 + b] - A[a + 3] * B[5 + b];
    C[a + b + 1] = A[a] * B[b + 1] + A[a + 1] * B[b] + A[a + 2] * B[5 + b] + A[a + 3] * B[4 + b];
  }
  return C;
};
export const add = (A, B) => A.map((x, i) => x + B[i]);
export const times = (c, s, A) => { const C = new Array(8); for (let i = 0; i < 8; i += 2) { C[i] = c * A[i] - s * A[i + 1]; C[i + 1] = c * A[i + 1] + s * A[i]; } return C; };
export const dag = (A) => [A[0], -A[1], A[4], -A[5], A[2], -A[3], A[6], -A[7]];
export const ONE = [1, 0, 0, 0, 0, 0, 1, 0];
// Up and down along an axis.
const half = (x, y, z, s) => [(1 + s * z) / 2, 0, s * x / 2, -s * y / 2, s * x / 2, s * y / 2, (1 - s * z) / 2, 0];
export const UP = AX.map((a) => half(+(a === 0), +(a === 1), +(a === 2), 1)), DOWN = AX.map((a) => half(+(a === 0), +(a === 1), +(a === 2), -1));
// A hop of m half-cells: the up part goes forward, the down part back.
export const hop = (a, m, k) => { const t = m * k[a] / 2, c = Math.cos(t), s = Math.sin(t); return add(times(c, -s, UP[a]), times(c, s, DOWN[a])); };
// The same hop with one light of wave l given off on the way: each link it goes over carries the light's angle.
export const give = (a, m, k, l) => {
  const one = (kk) => { const p = (kk[a] - l[a]) / 2, q = kk[a] / 2; return times(0, 1, add(times(Math.cos(p), -Math.sin(p), UP[a]), times(-Math.cos(q), -Math.sin(q), DOWN[a]))); };
  const v = one(k); if (m === 1) return v;
  const after = k.map((x, i) => x - l[i]);
  return add(mul(hop(a, 1, after), v), mul(v, hop(a, 1, k)));
};
export const beat = (k) => BEAT.reduce((U, [a, m]) => mul(hop(a, m, k), U), ONE);
// The beat's levels at k: the phase w in [0, pi] and the two spins, upper first (phase factor e^{-iw}).
export const levels = (U) => {
  const c = (U[0] + U[6]) / 2, w = Math.acos(Math.max(-1, Math.min(1, c)));
  // U = c - i n.s with n real: n from the entries.
  const nz = -(U[1] - U[7]) / 2, nx = -(U[3] + U[5]) / 2, ny = (U[4] - U[2]) / 2, n = Math.hypot(nx, ny, nz) || 1;
  const x = nx / n, y = ny / n, z = nz / n;
  const spin = (s) => { const zz = s * z, r = Math.sqrt((1 + zz) / 2); return r > 1e-9 ? [r, 0, s * x / (2 * r), s * y / (2 * r)] : [0, 0, 1, 0]; };
  return { w, up: spin(1), down: spin(-1) };
};
// <f| A |i>
export const between = (f, A, i) => {
  const r0 = A[0] * i[0] - A[1] * i[1] + A[2] * i[2] - A[3] * i[3], j0 = A[0] * i[1] + A[1] * i[0] + A[2] * i[3] + A[3] * i[2];
  const r1 = A[4] * i[0] - A[5] * i[1] + A[6] * i[2] - A[7] * i[3], j1 = A[4] * i[1] + A[5] * i[0] + A[6] * i[3] + A[7] * i[2];
  return [f[0] * r0 + f[1] * j0 + f[2] * r1 + f[3] * j1, f[0] * j0 - f[1] * r0 + f[2] * j1 - f[3] * r1];
};
// Light's own step at wave l: its turn a step, the read of a line along each axis, and the difference along each link.
export const light = (l, q = 1 / 4) => {
  const s = l.map((x) => Math.sin(x / 4) ** 2), L = s.map((x) => 1 - 2 * q * x), S = l.map((x) => [Math.cos(x / 2) - 1, Math.sin(x / 2)]);
  const r = s[0] + s[1] + s[2] - 4 * q * (s[0] * s[1] + s[0] * s[2] + s[1] * s[2]) + 12 * q * q * s[0] * s[1] * s[2];
  return { s, L, S, w: 2 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, r)))) };
};
// One light given off in a beat, one matrix for each way a link lies. `turns`: how many of light's steps stand before each hop.
export const giveBeat = (k, l, w, turns) => {
  const after = k.map((x, i) => x - l[i]), before = [ONE]; for (const [a, m] of BEAT) before.push(mul(hop(a, m, k), before[before.length - 1]));
  const rest = [ONE]; for (let i = 14; i >= 0; i--) rest.unshift(mul(rest[0], hop(BEAT[i][0], BEAT[i][1], after)));
  const J = AX.map(() => new Array(8).fill(0));
  BEAT.forEach(([a, m], i) => { const t = w * turns[i], v = times(Math.cos(t), Math.sin(t), mul(rest[i + 1], mul(give(a, m, k, l), before[i]))); J[a] = add(J[a], v); });
  return { J, U: before[15], V: rest[0] };
};
// Light's two steps stand before hops i and j of every frame (5: after the last).
export const turnsAt = (i, j) => BEAT.map((_, n) => 2 * Math.floor(n / 5) + (n % 5 >= i) + (n % 5 >= j));
// The chance's weight, summed over light's two ways: e^2 / (2 sin w) times j* (L - s s*/(s* L^-1 s)) j, per e^2.
export const ways = (j, g) => {
  let a = 0, re = 0, im = 0, d = 0;
  for (const x of AX) { a += g.L[x] * (j[x][0] ** 2 + j[x][1] ** 2); re += g.S[x][0] * j[x][0] + g.S[x][1] * j[x][1]; im += g.S[x][0] * j[x][1] - g.S[x][1] * j[x][0]; d += (g.S[x][0] ** 2 + g.S[x][1] ** 2) / g.L[x]; }
  return (a - (re * re + im * im) / d) / (2 * Math.sin(g.w));
};
// The circle's delta after N beats: it adds to 2 pi over the circle.
export const spread = (D, N) => { const s = Math.sin(D / 2); return Math.abs(s) < 1e-9 ? N : Math.sin(N * D / 2) ** 2 / (N * s * s); };
// Evenly spread points in d directions (Roberts' sequence), from a start of its own.
export const spreadPoints = (d, start = 0.5) => {
  let p = 2; for (let i = 0; i < 60; i++) p = Math.pow(1 + p, 1 / (d + 1));
  const a = Array.from({ length: d }, (_, i) => Math.pow(1 / p, i + 1) % 1), x = a.map((_, i) => (start + 0.1234 * i) % 1);
  return () => { for (let i = 0; i < d; i++) x[i] = (x[i] + a[i]) % 1; return x; };
};
// Colour's axis, the ruled read's.
export const COLOUR = (() => { const r = 1 / Math.sqrt(3); return [r, 0, r, -r, r, r, -r, 0]; })();
