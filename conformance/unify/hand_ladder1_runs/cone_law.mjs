// The node cones of the beat and the trapezoid grid's error on light's zone integral, in closed form.
// A library: it prints nothing, forms no zone integral and reads no price. Its inputs are the 36 nodes' places, velocity
// matrices, masses and mass gradients. Node v22. Units: a frame. G = V^T V / 9, V = (J; grad m^T) a beat's 4 by 3 velocity
// matrix (HAND_LADDER1_STAKE.md section 2); near a gapped node E^2 = g^2 + p^T G p, p = k - c.
import { leak } from '../kept_hand/kept_nodes.mjs';
export const pi = Math.PI;
const BEAT = [[2, 0, 1], [1, 2, 0], [0, 1, 2]].flatMap(([a, b, c]) => [[a, 0.5], [b, 0.5], [c, 1], [b, 0.5], [a, 0.5]]);
const qmul = ([a, b, c, d], [e, f, g, h]) => [a * e - b * f - c * g - d * h, a * f + b * e + c * h - d * g, a * g - b * h + c * e + d * f, a * h + b * g - c * f + d * e];
/** the beat U(k) = s 1 - i v . sigma as the quaternion (s, v) */
export const U = (k) => BEAT.reduce((q, [ax, al]) => { const r = [Math.cos(al * k[ax]), 0, 0, 0]; r[1 + ax] = Math.sin(al * k[ax]); return qmul(q, r); }, [1, 0, 0, 0]);
/** the record's masses at a strength: F0 first order, F3 and F5 compounded (HAND-CARRIER-1), K9 the kept reader's (HAND-9) */
export const MASS = {
  F0: (lam, k) => lam / 3 * BEAT.reduce((s, [ax, al]) => s + 1 - Math.cos(2 * al * k[ax]), 0),
  F3: (lam, k) => 1 - BEAT.reduce((s, [ax, al]) => s * (1 - lam * (1 - Math.cos(2 * al * k[ax])) / 3), 1),
  F5: (lam, k) => -BEAT.reduce((s, [ax, al]) => s + Math.log(1 - lam * (1 - Math.cos(2 * al * k[ax])) / 3), 0),
  K9: (lam, k) => leak(k, 0, 'STEP', lam) };
export const grad = (f, k, h = 1e-3) => [0, 1, 2].map((b) => { const at = (t) => f(k.map((x, i) => x + (i === b ? t : 0)));
  return (45 * (at(h) - at(-h)) - 9 * (at(2 * h) - at(-2 * h)) + at(3 * h) - at(-3 * h)) / (60 * h); });
const th = Math.asin((Math.sqrt(5) - 1) / 2);
/** the 36 nodes, the origin first */
export const NODES = [['0', [0, 0, 0]], ['(pi,pi,pi)', [pi, pi, pi]]];
for (let a = 0; a < 3; a++) { for (const n of [1, 2]) for (const s of [1, -1]) { const v = [0, 0, 0]; v[a] = s * n * pi / 3; NODES.push([`(${n}pi/3)e`, v]); }
  const v = [0, 0, 0]; v[a] = pi; NODES.push(['pi e', v]); const w = [pi, pi, pi]; w[a] = 0; NODES.push(['(pi,pi,0)', w]); }
for (let b = 0; b < 8; b++) { const e = [1 - 2 * (b >> 2), 1 - 2 * ((b >> 1) & 1), 1 - 2 * (b & 1)], odd = e[0] * e[1] * e[2] < 0;
  NODES.push([odd ? 'pi/2 odd' : 'pi/2 even', e.map((x) => x * pi / 2)]); if (odd) { NODES.push(['theta', e.map((x) => x * th)]); NODES.push(['pi-theta', e.map((x) => x * (pi - th))]); } }
if (NODES.length !== 36) throw new Error('nodes ' + NODES.length);
export const mv = (A, x) => A.map((r) => r[0] * x[0] + r[1] * x[1] + r[2] * x[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const det3 = (A) => A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
export const inv3 = (A) => { const d = det3(A), c = (i, j) => { const r = [0, 1, 2].filter((x) => x !== i), s = [0, 1, 2].filter((x) => x !== j);
  return ((i + j) % 2 ? -1 : 1) * (A[r[0]][s[0]] * A[r[1]][s[1]] - A[r[0]][s[1]] * A[r[1]][s[0]]); }; return [0, 1, 2].map((i) => [0, 1, 2].map((j) => c(j, i) / d)); };
function largest(G) { let v = [1, 0.7, 0.4]; for (let i = 0; i < 400; i++) { const w = mv(G, v), n = Math.hypot(...w); v = w.map((x) => x / n); } return dot(v, mv(G, v)); }
const DIST = (a, b) => Math.hypot(...a.map((x, i) => { const d = Math.abs(x - b[i]) % (2 * pi); return Math.min(d, 2 * pi - d); }));
/** the 35 gapped nodes' cones at a strength: sign, matrix, least gap g (a frame) and its place, half-gap a beat, ball radius
 *  R = min(0.25, half the distance to the nearest other node, dist(n, 0) - 0.9) (HAND9_STAKE.md section 3) */
export function cones(form, lam) { return NODES.slice(1).map(([name, k], i) => { const q = U(k), s = Math.sign(q[0]); if (Math.hypot(q[1], q[2], q[3]) > 1e-12) throw new Error('not a node ' + name);
  const J = [1, 2, 3].map((c) => grad((x) => U(x)[c], k).map((x) => x * s)), h = grad((x) => MASS[form](lam, x), k), m = MASS[form](lam, k), n = Math.round(m / pi), g0 = m - n * pi;
  const G = [0, 1, 2].map((a) => [0, 1, 2].map((b) => (J[0][a] * J[0][b] + J[1][a] * J[1][b] + J[2][a] * J[2][b] + h[a] * h[b]) / 9)), Gi = inv3(G), hf = h.map((x) => x / 3), w = mv(Gi, hf);
  const near = Math.min(...NODES.slice(1).filter((_, t) => t !== i).map(([, p]) => DIST(k, p)));
  return { name, k, c: w.map((x) => -g0 / 3 * x), s: s * (n % 2 ? -1 : 1), G, Gi, det: Math.sqrt(det3(G)), g: Math.abs(g0) / 3 * Math.sqrt(Math.max(0, 1 - dot(hf, w))), half: Math.abs(g0), v: Math.sqrt(largest(G)), R: Math.min(0.25, near / 2, DIST(k, [0, 0, 0]) - 0.9) }; }); }
/** a cone's static response S_(j,a) at k - node = (x, y, z), the six (j, a) of PAIRS into o: the massive cone's coefficient of
 *  q^2, the scalar's along a and the link a's along j */
export function cone6(c, x, y, z, o) { const G = c.G, p = x - c.c[0], q = y - c.c[1], r = z - c.c[2], k0 = G[0][0] * p + G[0][1] * q + G[0][2] * r, k1 = G[1][0] * p + G[1][1] * q + G[1][2] * r, k2 = G[2][0] * p + G[2][1] * q + G[2][2] * r;
  const E2 = c.g * c.g + p * k0 + q * k1 + r * k2, f = c.s / (E2 * E2 * Math.sqrt(E2)), K = [k0, k1, k2];
  for (let i = 0; i < 6; i++) { const j = PAIRS[i][0], a = PAIRS[i][1], A = G[a][a], J = G[j][j], M = G[j][a], ka = K[a], kj = K[j], a2 = ka * ka, j2 = kj * kj;
    o[i] = f * ((A * E2 - a2) / 4 - J * A * E2 / 2 + 0.75 * (J * a2 + A * j2) - 2.5 * a2 * j2 / E2 + 1.5 * M * ka * kj); } return o; }
export const PAIRS = [0, 1, 2].flatMap((j) => [0, 1, 2].filter((a) => a !== j).map((a) => [j, a]));
export const cone = (c, p, j, a) => cone6(c, p[0], p[1], p[2], [])[PAIRS.findIndex(([u, v]) => u === j && v === a)];
function K01(z) { const T = Math.acosh(1 + 745 / z), n = 400, h = T / n; let a = Math.exp(-z) / 2, b = a; for (let i = 1; i <= n; i++) { const c = Math.cosh(i * h), e = Math.exp(-z * c); a += e; b += e * c; } return [a * h, b * h]; }
/** its transform (2 pi)^-3 int S e^(i x p) d^3 p, the phase of c left out, for the six (j, a) at once */
export function hat(c, x) { const y = Math.sqrt(dot(x, mv(c.Gi, x))), z = c.g * y; if (z > 700) return PAIRS.map(() => 0); const [K0, K1] = K01(z), K2 = K0 + 2 * K1 / z;
  return PAIRS.map(([j, a]) => { const A = c.G[a][a], J = c.G[j][j], M = c.G[j][a];
    return c.s / c.det / (12 * pi * pi) * ((A - A * J + M * M) * K0 + (x[a] ** 2 - A * x[j] ** 2 - J * x[a] ** 2 + 2 * M * x[j] * x[a]) * c.g / (2 * y) * K1 - (x[j] * x[a]) ** 2 * (c.g / y) ** 2 * K2); }); }
export const MS = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) if (a || b || c) MS.push([a, b, c]);
const f0 = (n, j, a) => -0.25 + n[a] ** 2 / 2 + 0.75 * n[j] ** 2 - 2.5 * n[a] ** 2 * n[j] ** 2; // the origin's form (HAND6_STAKE.md section 2)
/** the partition's edges: (1 - psi) S, psi = erfc((r - r0)/sig)/2 on a sphere; the leading stationary phase at x = N m is
 *  |shape(x/|x|)| / (2 pi^2 x^2 r0^2) e^(-(sig x)^2/4), shape = r0^3 S on the sphere */
export const ORIGIN = { r0: 0.45, sig: 0.05, shape: (n, j, a) => Math.abs(f0(n, j, a)) };
export const ballEdge = (c) => { const r0 = c.R / 2; return { r0, sig: c.R / 9, shape: (n, j, a) => r0 ** 3 * Math.max(Math.abs(cone(c, n.map((x) => x * r0), j, a)), Math.abs(cone(c, n.map((x) => -x * r0), j, a))) }; };
/** what a balled node leaves outside its ball: the partition is a superposition of sharp cuts at r with the density
 *  e^(-((r - r0)/sig)^2) / (sig pi^(1/2)); outside a cut at r the node is the cone of gap (g^2 + (v_min r)^2)^(1/2) */
function slowest(c) { let v = [1, 0.7, 0.4]; for (let i = 0; i < 300; i++) { const w = mv(c.Gi, v), n = Math.hypot(...w); v = w.map((x) => x / n); } return Math.sqrt(dot(v, mv(c.G, v))); }
export const outside = (c) => { const e = ballEdge(c), vs = slowest(c), P = []; let t = 0; for (let i = -9; i <= 6; i++) { const u = i / 2, r = e.r0 + u * e.sig; if (r > 0) { const w = Math.exp(-u * u); t += w; P.push([w, { ...c, g: Math.hypot(c.g, vs * r) }]); } } return P.map(([w, q]) => [w / t, q]); };
/** one cone's and one edge's share of the grid's error, per (j, a), phases dropped */
export const coneAlias = (c, N) => MS.reduce((t, m) => { const h = hat(c, m.map((v) => N * v)); return t.map((x, i) => x + Math.abs(h[i])); }, PAIRS.map(() => 0));
export const edgeAlias = (e, N) => PAIRS.map(([j, a]) => MS.reduce((s, m) => { const l = Math.hypot(...m), x = N * l, d = (e.sig * x) ** 2 / 4; return d > 700 ? s : s + e.shape(m.map((v) => v / l), j, a) / (2 * pi * pi * x * x * e.r0 ** 2) * Math.exp(-d); }, 0));
const sumOf = (V) => V.reduce((t, v) => t.map((x, i) => x + v[i]), PAIRS.map(() => 0));
/** a balled node's whole share of the exterior grid's error: what it leaves outside, and its ball's edge */
export const balledAlias = (c, N) => sumOf([edgeAlias(ballEdge(c), N), ...outside(c).map(([w, q]) => coneAlias(q, N).map((x) => w * x))]);
/** the law: the grid N's error on D0(j, a), the largest of the six: cones left in the exterior, nodes balled, the origin's edge */
export const law = (out, balled, N, origin = true) => Math.max(...sumOf([...(origin ? [edgeAlias(ORIGIN, N)] : []), ...out.map((c) => coneAlias(c, N)), ...balled.map((c) => balledAlias(c, N))]));
export const E = (x, n = 3) => x.toExponential(n);
