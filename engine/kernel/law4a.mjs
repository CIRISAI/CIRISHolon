// The law of two N2 and the gas's second virial coefficient (briefs/NITROGEN.md, choice 5, B5 and B6), for run4a.mjs,
// the gate and the planted faults. Lengths here are in angstrom and energies in kJ/mol. Nothing here reads a module.
//
// A molecule is five points on its axis: its two atoms at the half length h, two at 1.35 h, and the middle. The law
// is linear in its 24 numbers. Each of the six kinds of two points, one a molecule, has exp(-2.4 r), exp(-3.4 r) and
// -r^-6; the three kinds without an added point have -r^-8 as well; both powers are damped at 2.2 r by Tang and
// Toennies's sum. The last three are products of two charge patterns, each without a charge as a whole: +1 on both
// atoms and -2 on the middle, and +1 on both added points and -2 on the middle.
import { BOHR, LENGTH, centre, upTo } from './scripts4a.mjs';

export const OUT = 1.35, RATES = [2.4, 3.4], DAMP = 2.2;
const HALF = LENGTH * BOHR / 2;
// the five points of a molecule: how far along its axis, and their kind, 0 an atom, 1 an added point, 2 the middle
export const POINTS = [[-1, 0], [1, 0], [-OUT, 1], [OUT, 1], [0, 2]].map(([s, kind]) => ({ s: s * HALF, kind }));
const KIND = [[0, 1, 2], [1, 3, 4], [2, 4, 5]];        // atom-atom, atom-added, atom-middle, added-added, ...
const EIGHT = new Map([[0, 0], [2, 1], [5, 2]]);        // the kinds that have r^-8
const CHARGE = [[1, 0], [0, 1], [-2, -2]];              // the two patterns' charge on a kind of point
export const MANY = 24, KINDS = 6;
export const NAMES = [...upTo(KINDS, (k) => ['atom-atom', 'atom-added', 'atom-middle', 'added-added', 'added-middle',
  'middle-middle'][k]).flatMap((n) => [...RATES.map((b) => `${n} exp(-${b} r)`), `${n} -1/r^6`]),
...['atom-atom', 'atom-middle', 'middle-middle'].map((n) => `${n} -1/r^8`),
'charges atom atom', 'charges atom added', 'charges added added'];

// ---- a pair of points: the value, the first and the second slope along r of each function that its kind has
const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
function damped(r, n) {
  const x = DAMP * r, e = Math.exp(-x);
  let sum = 0;
  for (let k = n; k >= 0; k--) sum += x ** k / FACT[k];
  const f = 1 - e * sum, f1 = e * x ** n / FACT[n], f2 = e * x ** (n - 1) / FACT[n - 1] - f1, p = r ** -n;
  return [-f * p, -(DAMP * f1 - n * f / r) * p,
    -(DAMP * DAMP * f2 - 2 * n * DAMP * f1 / r + n * (n + 1) * f / (r * r)) * p];
}
const push = (r, b) => { const e = Math.exp(-b * r); return [e, -b * e, b * b * e]; };
// the law's places of a pair of points of the kinds p and q, each with its factor
const PLAN = CHARGE.map((cp, p) => CHARGE.map((cq, q) => {
  const k = KIND[p][q], eight = EIGHT.get(k);
  return { k, eight, charge: [cp[0] * cq[0], cp[0] * cq[1] + cp[1] * cq[0], cp[1] * cq[1]] };
}));
export function functionsAt(p, q, r) {
  const { k, eight, charge } = PLAN[p][q], c = [1 / r, -1 / (r * r), 2 / (r * r * r)];
  const out = [...RATES.map((b, i) => [3 * k + i, push(r, b)]), [3 * k + 2, damped(r, 6)]];
  if (eight !== undefined) out.push([18 + eight, damped(r, 8)]);
  charge.forEach((w, i) => { if (w) out.push([21 + i, c.map((v) => w * v)]); });
  return out;
}

// ---- two molecules by their middles, `apart` = the second's less the first's, and their axes a and b, of length 1
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function placed(at) {
  const axis = (p, q) => { const d = q.map((v, k) => v - p[k]), n = Math.hypot(...d); return d.map((v) => v / n); };
  const [m, n] = [centre(at.slice(0, 2)), centre(at.slice(2, 4))];
  return { apart: n.map((v, k) => BOHR * (v - m[k])), a: axis(at[0], at[1]), b: axis(at[2], at[3]) };
}
const between = (P, Q, { apart, a, b }) => apart.map((v, k) => v + Q.s * b[k] - P.s * a[k]);
// the 24 columns of a place
export function columns(place) {
  const out = new Array(MANY).fill(0);
  for (const P of POINTS) for (const Q of POINTS) {
    for (const [k, [v]] of functionsAt(P.kind, Q.kind, Math.hypot(...between(P, Q, place)))) out[k] += v;
  }
  return out;
}
export const energy = (c, place) => columns(place).reduce((s, v, k) => s + v * c[k], 0);

// ---- least squares with a ridge (B5). A place's weight is by its own energy; every column is brought to size 1 over
// the weighed places, and the ridge is on those sizes
export const RIDGE = 1e-8, MOST = 40, TURNED = 10;
export const weigh = (far, e) => (far ? 1 / (0.0002 + 0.02 * Math.abs(e))
  : 1 / (e < 0 ? 0.003 + 0.01 * -e : 0.003 + 0.03 * e));
export function solve(M, y) {
  const n = y.length, A = M.map((r, i) => [...r, y[i]]);
  for (let i = 0; i < n; i++) {
    let at = i;
    for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[at][i])) at = j;
    [A[i], A[at]] = [A[at], A[i]];
    for (let j = 0; j < n; j++) {
      const f = j === i ? 0 : A[j][i] / A[i][i];
      if (f) A[j] = A[j].map((w, k) => w - f * A[i][k]);
    }
  }
  return A.map((r, i) => r[n] / r[i]);
}
// rows of { a: the columns, e: the energy, far }; Householder's turns on the rows and the ridge's rows below them,
// for the squares of the columns would lose half of the digits
export function formed(rows, ridge = RIDGE) {
  const held = rows.map((r) => ({ a: r.a, w: weigh(r.far, r.e), e: r.e }));
  const size = upTo(MANY, (k) => Math.sqrt(held.reduce((s, r) => s + (r.w * r.a[k]) ** 2, 0)));
  const A = [...held.map((r) => [...r.a.map((v, k) => r.w * v / size[k]), r.w * r.e]),
    ...upTo(MANY, (k) => upTo(MANY + 1, (j) => (j === k ? Math.sqrt(ridge) : 0)))];
  for (let k = 0; k < MANY; k++) {
    let s = 0;
    for (let i = k; i < A.length; i++) s += A[i][k] * A[i][k];
    const top = A[k][k] > 0 ? -Math.sqrt(s) : Math.sqrt(s), v = A.slice(k).map((r) => r[k]);
    v[0] -= top;
    const vv = v.reduce((t, x) => t + x * x, 0);
    for (let j = k; j <= MANY; j++) {
      let t = 0;
      for (let i = 0; i < v.length; i++) t += v[i] * A[k + i][j];
      t *= 2 / vv;
      for (let i = 0; i < v.length; i++) A[k + i][j] -= t * v[i];
    }
  }
  const c = new Array(MANY).fill(0);
  for (let k = MANY - 1; k >= 0; k--) {
    let left = A[k][MANY];
    for (let j = k + 1; j < MANY; j++) left -= A[k][j] * c[j];
    c[k] = left / A[k][k];
  }
  return c.map((v, k) => v / size[k]);
}

// ---- the gas (B6). `u` and the two sums of second slopes that its quantum part has: over the middle's place, and
// over the turns of each axis, for each pair of points by its own r
const GAS = 0.00831446261815324, AVOGADRO = 0.602214076;     // kJ/mol a kelvin; cm^3/mol an angstrom^3
// hbar^2 in kJ/mol u angstrom^2, over two energies in kJ/mol:
// 1.054571817e-34^2 N_A / (1.66053906660e-27 1e-20) / 1000
export const HBAR2 = 1.054571817e-34 ** 2 * 6.02214076e23 / (1.66053906660e-27 * 1e-20) / 1000;
export const MASS = 28;                                       // u, by the count of the words (NUCLEUS.md)
const TURN = MASS * HALF * HALF;                              // u angstrom^2, a molecule's about its middle
export const INNER = 1.5, WALL = 16, END = 90, STEP = 0.02;
// Gauss's places and weights on -1 to 1
export function gauss(n) {
  return upTo(n, (i) => {
    let x = Math.cos(Math.PI * (i + 0.75) / (n + 0.5)), slope = 0;
    for (let turn = 0; turn < 60; turn++) {
      let [p, q] = [1, x];
      for (let k = 2; k <= n; k++) [p, q] = [q, ((2 * k - 1) * x * q - (k - 1) * p) / k];
      slope = n * (x * q - p) / (x * x - 1);
      const by = q / slope;
      x -= by;
      if (Math.abs(by) < 1e-15) break;
    }
    return [x, 2 / ((1 - x * x) * slope * slope)];
  });
}
// how two molecules stand to the line of their middles: 12 places a tilt by Gauss's rule, 8 even ones about the line
// in half a turn. A molecule turned end to end is itself, so half of each tilt's places stand for all
export function turns(tilts = 12, about = 8) {
  const T = gauss(tilts).filter(([x]) => x > 0);
  return T.flatMap(([p, v]) => T.flatMap(([q, w]) => upTo(about, (k) => {
    const [s, t] = [p, q].map((x) => Math.sqrt(1 - x * x)), f = Math.PI * (k + 0.5) / about;
    // both ends of the second one, for the other half of the turn about the line
    return { a: [s, 0, p], b: [t * Math.cos(f), t * Math.sin(f), q], w: v * w / about };
  })));
}
// u, the sum over the place and the sum over the turns at one place
export function sloped(c, { apart, a, b }) {
  let u = 0, place = 0, turn = 0;
  for (const P of POINTS) for (const Q of POINTS) {
    const d = between(P, Q, { apart, a, b }), r = Math.hypot(...d);
    let f = 0, f1 = 0, f2 = 0;
    for (const [k, v] of functionsAt(P.kind, Q.kind, r)) { f += c[k] * v[0]; f1 += c[k] * v[1]; f2 += c[k] * v[2]; }
    const lap = f2 + 2 * f1 / r;
    u += f;
    place += lap;
    // over a sphere of radius s: s^2 lap - 2 s (the slope along the axis) - s^2 (the second slope along it)
    for (const [s, along] of [[P.s, -dot(d, a)], [Q.s, dot(d, b)]]) {
      const x = along / r, one = f1 * x, two = f2 * x * x + f1 * (1 - x * x) / r;
      turn += s * s * (lap - two) - 2 * s * one;
    }
  }
  return { u, place, turn };
}
// B(T) in cm^3/mol at each temperature. Coming in along a line, the first place where u is over MOST, or where it
// turns down again from over TURNED, is the wall, and from there in u has no end. `quantum` is 0 where the nuclei are
// classical, and `spin` is 0 where the turns' part is left out
export function virial(c, temperatures, how = {}) {
  const { quantum = 1, tilts = 12, about = 8, step = STEP, tail = true, spin = 1 } = how;
  const places = [];
  for (let r = INNER + step / 2; r < WALL; r += step) places.push([r, step]);
  if (tail) {
    // from the wall's end to 90 angstrom in ln r, by Gauss's rule
    const [from, to] = [Math.log(places.at(-1)[0] + step / 2), Math.log(END)];
    for (const [x, w] of gauss(16)) {
      const r = Math.exp((from + to) / 2 + x * (to - from) / 2);
      places.push([r, w * r * (to - from) / 2]);
    }
  }
  places.sort((p, q) => q[0] - p[0]);
  const sums = temperatures.map(() => 0), kT = temperatures.map((t) => GAS * t);
  const T = turns(tilts, about), all = T.reduce((s, t) => s + t.w, 0);
  for (const { a, b, w } of T) {
    let wall = false, last = -Infinity;
    for (const [r, dr] of places) {
      let got;
      if (!wall) {
        got = sloped(c, { apart: [0, 0, r], a, b });
        wall = got.u > MOST || (last > TURNED && got.u < last);
        last = got.u;
      }
      for (let k = 0; k < kT.length; k++) {
        const q = wall ? 0 : quantum * HBAR2 / (24 * kT[k]) * (2 * got.place / MASS + spin * got.turn / TURN);
        sums[k] += w / all * dr * r * r * (wall ? -1 : Math.expm1(-(got.u + q) / kT[k]));
      }
    }
  }
  // from the middle to INNER the wall stands everywhere
  return sums.map((s) => -2 * Math.PI * AVOGADRO * (s - INNER ** 3 / 3));
}

// ---- the least of the law, by steps down from every place of `starts`: distance, two tilts, the turn about the line
export const stand = ([r, p, q, f]) => ({ apart: [0, 0, r], a: [Math.sin(p), 0, Math.cos(p)],
  b: [Math.sin(q) * Math.cos(f), Math.sin(q) * Math.sin(f), Math.cos(q)] });
export function least(c) {
  let best = { e: Infinity };
  const angles = [0, 0.4, 0.8, 1.2, Math.PI / 2];
  for (const p of angles) for (const q of angles.flatMap((v) => [v, -v])) for (const f of [0, 0.8, Math.PI / 2]) {
    let x = [4, p, q, f], e = energy(c, stand(x)), by = 0.2;
    while (by > 1e-6) {
      let went = false;
      for (let k = 0; k < 4; k++) for (const s of [by, -by]) {
        const y = x.map((v, i) => (i === k ? v + s : v));
        if (y[0] < 3 || y[0] > 8) continue;
        const now = energy(c, stand(y));
        if (now < e - 1e-13) { x = y; e = now; went = true; }
      }
      if (!went) by /= 2;
    }
    if (e < best.e) best = { e, x };
  }
  return best;
}
