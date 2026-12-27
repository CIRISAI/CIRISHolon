// The lone water's whole surface as the kernel holds it (briefs/ARMS.md, B3 and B4; referee arms4.rs): the 343
// states that kernel_s4d.wasm forms on its 7 x 7 x 7 places, read out of its memory after v_lone, and a water's
// levels on them under a pull of three slopes and three curves. S4d keeps the ten lowest states of these; here all
// stand, or the lowest `keep` of them.
import { join } from 'node:path';
import * as D from '../../run4d.mjs';
import * as S4 from '../../scripts4d.mjs';

const BASE = 0x5F280000, M = 7, EVEN = 196, ODD = 147, WIDE = 148;
const CV = 832, EA = 6912, EC = 45328, OA = 83744, OC = 105500;   // arms4.rs, the memory's words
export const CM = S4.CM;
const both = (u) => { let a = 0, left = u; while (left >= M - a) { left -= M - a; a += 1; } return [a, a + left]; };
const apart = (u) => { let a = 0, left = u; while (left >= (M - 1) - a) { left -= (M - 1) - a; a += 1; }
  return [a, a + 1 + left]; };
// { levels, states, x }: the levels rising, hartree; state n on the 343 places, 49 a + 7 b + t; x the place's three
// coordinates, bohr, bohr and radians, from the rigid water. V is the module, for a caller that reads more of it
export function loneStates() {
  const V = S4.load(join(S4.here, 'kernel_s4d.wasm')), book = D.opened();
  D.lone(book, V);
  const d = new DataView(V.memory.buffer), f = (i) => d.getFloat64(BASE + (8 * i), true), half = Math.sqrt(0.5);
  const arm = Array.from({ length: M }, (_, a) => f(CV + 16 + a)), turn = arm.map((_, t) => f(CV + 128 + 16 + t));
  const all = [];
  for (let at = 0; at < EVEN; at++) {
    const u = new Float64Array(343);
    for (let i = 0; i < EVEN; i++) {
      const [a, b] = both(Math.floor(i / M)), t = i % M, v = f(EC + (EVEN * at) + i) * (a === b ? 1.0 : half);
      u[(49 * a) + (7 * b) + t] = v; u[(49 * b) + (7 * a) + t] = v;
    }
    all.push({ level: f(EA + (EVEN * at) + at), u, even: true });
  }
  for (let at = 0; at < ODD; at++) {
    const u = new Float64Array(343);
    for (let i = 0; i < ODD; i++) {
      const [a, b] = apart(Math.floor(i / M)), t = i % M, v = half * f(OC + (WIDE * at) + i);
      u[(49 * a) + (7 * b) + t] = v; u[(49 * b) + (7 * a) + t] = -v;
    }
    all.push({ level: f(OA + (WIDE * at) + at), u, even: false });
  }
  all.sort((p, q) => p.level - q.level);
  const x = Array.from({ length: 343 }, (_, g) => [arm[Math.floor(g / 49)], arm[Math.floor(g / 7) % 7], turn[g % 7]]);
  return { V, levels: all.map((s) => s.level), states: all.map((s) => s.u), even: all.map((s) => s.even), x };
}
// the levels and the states of a symmetric matrix, rising: Householder's three diagonals, then QL with shifts
export function levelsOf(A, n) {
  const a = Float64Array.from(A), d = new Float64Array(n), e = new Float64Array(n);
  for (let i = n - 1; i > 0; i--) {
    const l = i - 1; let h = 0.0, scale = 0.0;
    if (l > 0) {
      for (let k = 0; k <= l; k++) scale += Math.abs(a[(i * n) + k]);
      if (scale === 0.0) e[i] = a[(i * n) + l];
      else {
        for (let k = 0; k <= l; k++) { a[(i * n) + k] /= scale; h += a[(i * n) + k] ** 2; }
        let f = a[(i * n) + l]; const g = f >= 0.0 ? -Math.sqrt(h) : Math.sqrt(h);
        e[i] = scale * g; h -= f * g; a[(i * n) + l] = f - g; f = 0.0;
        for (let j = 0; j <= l; j++) {
          a[(j * n) + i] = a[(i * n) + j] / h; let s = 0.0;
          for (let k = 0; k <= j; k++) s += a[(j * n) + k] * a[(i * n) + k];
          for (let k = j + 1; k <= l; k++) s += a[(k * n) + j] * a[(i * n) + k];
          e[j] = s / h; f += e[j] * a[(i * n) + j];
        }
        const hh = f / (h + h);
        for (let j = 0; j <= l; j++) {
          const p = a[(i * n) + j], q = e[j] - (hh * p); e[j] = q;
          for (let k = 0; k <= j; k++) a[(j * n) + k] -= (p * e[k]) + (q * a[(i * n) + k]);
        }
      }
    } else e[i] = a[(i * n) + l];
    d[i] = h;
  }
  d[0] = 0.0; e[0] = 0.0;
  for (let i = 0; i < n; i++) {
    const l = i - 1;
    if (d[i]) for (let j = 0; j <= l; j++) {
      let s = 0.0;
      for (let k = 0; k <= l; k++) s += a[(i * n) + k] * a[(k * n) + j];
      for (let k = 0; k <= l; k++) a[(k * n) + j] -= s * a[(k * n) + i];
    }
    d[i] = a[(i * n) + i]; a[(i * n) + i] = 1.0;
    for (let j = 0; j <= l; j++) { a[(j * n) + i] = 0.0; a[(i * n) + j] = 0.0; }
  }
  for (let i = 1; i < n; i++) e[i - 1] = e[i];
  e[n - 1] = 0.0;
  for (let l = 0; l < n; l++) {
    for (let iter = 0; iter < 200; iter++) {
      let m = l;
      for (; m < n - 1; m++) { const dd = Math.abs(d[m]) + Math.abs(d[m + 1]); if (Math.abs(e[m]) <= 1e-17 * dd) break; }
      if (m === l) break;
      let g = (d[l + 1] - d[l]) / (2.0 * e[l]), r = Math.hypot(g, 1.0);
      g = (d[m] - d[l]) + (e[l] / (g + (g >= 0.0 ? Math.abs(r) : -Math.abs(r))));
      let s = 1.0, c = 1.0, p = 0.0, i = m - 1;
      for (; i >= l; i--) {
        let f = s * e[i]; const b = c * e[i];
        r = Math.hypot(f, g); e[i + 1] = r;
        if (r === 0.0) { d[i + 1] -= p; e[m] = 0.0; break; }
        s = f / r; c = g / r; g = d[i + 1] - p; r = ((d[i] - g) * s) + (2.0 * c * b); p = s * r; d[i + 1] = g + p;
        g = (c * r) - b;
        for (let k = 0; k < n; k++) {
          f = a[(k * n) + i + 1]; a[(k * n) + i + 1] = (s * a[(k * n) + i]) + (c * f);
          a[(k * n) + i] = (c * a[(k * n) + i]) - (s * f);
        }
      }
      if (r === 0.0 && i >= l) continue;
      d[l] -= p; e[l] = g; e[m] = 0.0;
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => d[p] - d[q]);
  return { levels: order.map((i) => d[i]), states: order.map((i) => Float64Array.from({ length: n }, (_, k) => (
    a[(k * n) + i]))) };
}
// A water under a pull on the lowest `keep` states of the lone one: { levels, states } rising, and with them
// `a`, the lowest level less the lone one's with the constant of the moved rest (PULLS.md, B6), hartree.
// p is g0, g1, g2, c0, c1, c2 in hartree a bohr, a radian and their squares; rest the rest's move
export function pulled(lone, p, rest = [0.0, 0.0, 0.0], keep = lone.levels.length) {
  const w = new Float64Array(343), A = new Float64Array(keep * keep);
  for (let g = 0; g < 343; g++) for (let k = 0; k < 3; k++) {
    const x = lone.x[g][k]; w[g] += ((p[k] + (p[3 + k] * rest[k])) * x) + (0.5 * p[3 + k] * x * x);
  }
  for (let m = 0; m < keep; m++) for (let n = 0; n <= m; n++) {
    let s = m === n ? lone.levels[m] : 0.0; const u = lone.states[m], v = lone.states[n];
    for (let g = 0; g < 343; g++) s += u[g] * v[g] * w[g];
    A[(m * keep) + n] = s; A[(n * keep) + m] = s;
  }
  const { levels, states } = levelsOf(A, keep);
  let k0 = 0.0;
  for (let k = 0; k < 3; k++) k0 += (p[k] * rest[k]) + (0.5 * p[3 + k] * rest[k] * rest[k]);
  return { levels, states, a: (levels[0] - lone.levels[0]) + k0 };
}
// The bend and the two stretches of a pulled water, a cm, as light would find them: the steps from its lowest state,
// each weighed by how far the step moves a coordinate. With d_a(i) the element of coordinate a between state i and
// the lowest, the bend is the mean step by d_angle squared over the steps of 1,000 to 2,400 a cm. The two stretches
// are the two levels of the same mean taken as a square of two rows, the two arms, over the steps of 2,400 to 4,600
// a cm: two arms that ring apart, one bonded and one free, are told apart, two that ring together give the lone
// water's two, and a stretch that the bend's second step shares stands at the middle of what the two hold
export function coloursOf(lone, { levels, states }) {
  const keep = states.length, zero = new Float64Array(343), M = [0, 0, 0], S = [0, 0, 0];
  for (let m = 0; m < keep; m++) { const c = states[0][m], u = lone.states[m]; for (let g = 0; g < 343; g++) zero[g] += c * u[g]; }
  const by = [0, 1, 2].map((a) => { const v = new Float64Array(keep);   // coordinate a on the lowest state, in the lone states
    for (let m = 0; m < keep; m++) { const u = lone.states[m]; let s = 0.0;
      for (let g = 0; g < 343; g++) s += u[g] * lone.x[g][a] * zero[g];
      v[m] = s; }
    return v; });
  let bend = 0.0, all = 0.0;
  for (let i = 1; i < keep; i++) {
    const e = CM * (levels[i] - levels[0]);
    if (e > 4600.0) break;
    const d = by.map((v) => { let s = 0.0; for (let m = 0; m < keep; m++) s += states[i][m] * v[m]; return s; });
    if (e > 1000.0 && e <= 2400.0) { bend += d[2] * d[2] * e; all += d[2] * d[2]; }
    if (e > 2400.0) [d[0] * d[0], d[0] * d[1], d[1] * d[1]].forEach((x, k) => { M[k] += x * e; S[k] += x; });
  }
  // the levels of M by S, two rows: det(M - x S) = 0
  const qa = (S[0] * S[2]) - (S[1] * S[1]), qb = -((M[0] * S[2]) + (M[2] * S[0])) + (2.0 * M[1] * S[1]);
  const qc = (M[0] * M[2]) - (M[1] * M[1]), root = Math.sqrt(Math.max(0.0, (qb * qb) - (4.0 * qa * qc)));
  return [bend / all, (-qb - root) / (2.0 * qa), (-qb + root) / (2.0 * qa)];
}
