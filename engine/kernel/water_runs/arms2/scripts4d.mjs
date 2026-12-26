// What the gate, the planted faults, the runs and the demo of the arms share (briefs/ARMS.md; PINS4D_SHAPE.md): the
// record after a call, a script of the pins, a water with its arms moved, and the calls of a lone water, of a pair
// and of a third, each from a function that solves one place.
// The arms' calls stand on `V`, a module with the exports v_*. A function that solves is the host's: it lays nuclei
// on kernel_s4b.wasm or on kernel_s4d.wasm, whose solves are the same bits, or it reads a line that a run has kept.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bits, f64, lay, nuclei, upTo, waters } from './run4b.mjs';

export { BOHR, DEBYE, H, KJ, O, bits, digest, f64, laid, lay, levels, load, nuclei, upTo, used, waters }
  from './run4b.mjs';
export const here = dirname(fileURLToPath(import.meta.url));
export const CM = 219474.6313705, DEGREES = 180 / Math.PI; // a hartree in one over cm; a radian in degrees
// how many places each kind of body has, and how many energies the calls keep in all
export const PLACES = [16, 16, 201, 13, 19, 13, 13, 13], EVEN = 196;
// the pairs of three waters by their kind, 5 to 7: which two they hold
export const TWO = [[0, 1], [0, 2], [1, 2]];
export const WHY = { 1: 'a place past its list', 2: 'a curve, a water or a function is not whole',
  3: 'a number that is none', 4: 'a mean place over two widths off' };

// ---- the exports of the arms, and those that return an f64
export const CALLS = ['init', 'put', 'curve', 'lone', 'answer', 'water', 'pair', 'third', 'held', 'charge', 'row',
  'form', 'part', 'place', 'page', 'refusals', 'why', 'stands', 'step', 'mean', 'width', 'level', 'const', 'number',
  'left', 'stage'].map((s) => `v_${s}`);
const REAL = new Set(['answer', 'water', 'pair', 'third', 'held', 'form', 'part', 'place'].map((s) => `v_${s}`));

// ---- the record after a call, in the order of PINS4D_SHAPE.md
export const FIELDS = ['return', 'refusals', 'why', ...upTo(7, (k) => `stands ${k}`), 'width 0', 'width 1', 'level',
  ...upTo(10, (k) => `step ${k}`), ...upTo(3, (k) => `mean ${k}`), ...upTo(6, (k) => `const ${k}`),
  ...upTo(10, (k) => `stage ${k}`)];
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
export const record = (V, ret) => [ret, V.v_refusals(), V.v_why(), ...upTo(7, (k) => V.v_stands(k)),
  ...bits([V.v_width(0), V.v_width(1), V.v_level(2, 0), ...upTo(10, (k) => V.v_step(k)),
    ...upTo(3, (k) => V.v_mean(k)), ...upTo(6, (k) => V.v_const(k))]), ...upTo(10, (k) => hex(V.v_stage(k)))];

// the page: a pair's 18 coordinates, O H H O H H, bohr
export function page(V, c) {
  const at = new DataView(V.memory.buffer, V.v_page(), 144);
  c.forEach((x, i) => at.setFloat64(8 * i, x, true));
}
// a call of the pins, made: its return as the record holds it
export function call(V, [name, ...args]) {
  const a = args.map((x) => (typeof x === 'string' ? f64(x) : x));
  if (name === '@page') { page(V, a); return 0; }
  if (name === '@row') { page(V, a.slice(0, 18)); return V.v_row(a[18], a[19]); }
  if (name === '@list') return a.slice(2).reduce((s, e, n) => s + V.v_put(a[0], a[1] + n, e), 0);
  const ret = V[name](...a);
  return REAL.has(name) ? bits(ret) : ret;
}
export const pinned = () => JSON.parse(readFileSync(join(here, 'pins4d.json'), 'utf8'));

// ---- a water with its arms moved: it keeps its oxygen, its bisector and its plane
export function frame([o, h, g]) {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = (a) => { const s = 1 / Math.sqrt(dot(a, a)); return a.map((v) => v * s); };
  const [u, v] = [h, g].map((r) => unit(r.map((c, k) => c - o[k])));
  const along = unit(u.map((c, k) => c + v[k])), slant = u.map((c, k) => c - v[k]), s = dot(slant, along);
  return { o, along, across: unit(slant.map((c, k) => c - s * along[k])) };
}
// the arms r + x and r + y, the angle th + t; an arm at rest ends at (+-a, b) in the water's frame
export function moved(water, [a, b], [x, y, t] = [0, 0, 0]) {
  const { o, along, across } = frame(water), r = Math.hypot(a, b), half = Math.atan2(a, b) + t / 2;
  const [sin, cos] = [Math.sin(half), Math.cos(half)];
  const end = (length, s) => o.map((c, k) => c + length * (s * sin * across[k] + cos * along[k]));
  return [o, end(r + x, 1), end(r + y, -1)];
}
// a water in its own frame: its oxygen at the origin, its bisector along z, its plane that of x and z
export const FLAT = [[0, 0, 0], [1, 0, 1], [-1, 0, 1]];

// ---- one place solved: the levels of a solve, a row a body, or an error with the code of the refusal. A field is
// the three numbers of an even one, in atomic units
export function solved(X, tier, sides, depth = 3, field = null) {
  lay(X, tier, sides.map(nuclei));
  if (field) X.b_field(...field, 0, 0, 0);
  if (X[`${tier}_solve`](...(tier === 'p' ? [depth] : [])) !== 1) {
    throw Object.assign(new Error(`${tier}_solve refused, code ${X[`${tier}_why`]()}`), { why: X[`${tier}_why`]() });
  }
  return upTo({ e: 1, p: 3, t: 7 }[tier], (j) => upTo(4, (k) => X.b_level(j, k)));
}

// ---- the calls of a body, each from solve(place, moves, water), whose answer is an energy or energies
const stood = (V, ok, what) => { if (!ok) throw new Error(`${what} refused, code ${V.v_why()}: ${WHY[V.v_why()]}`); };
export const moves = (V, kind, i) => upTo(3, (c) => V.v_place(kind, i, c));
const put = (V, kind, i, e) => stood(V, V.v_put(kind, i, e) === 1, `place ${i} of kind ${kind}`);
// the two curves, then the seven places of each together, then the five places of the bodies' own method
export function lone(V, arm, solve) {
  stood(V, V.v_init(...arm) === 1, 'the shape');
  for (const kind of [0, 1]) for (let i = 0; i < 16; i++) put(V, kind, i, solve(kind, i, moves(V, kind, i)));
  for (const k of [0, 1]) stood(V, V.v_curve(k) === 1, `curve ${k}`);
  for (let i = 0; i < PLACES[2]; i++) put(V, 2, i, solve(2, i, moves(V, 2, i)));
  stood(V, V.v_lone() === 1, 'the lone water');
}
// the lone water's five places of a method, in the place of those that stand
export function five(V, solve) {
  for (let i = EVEN; i < PLACES[2]; i++) put(V, 2, i, solve(2, i, moves(V, 2, i)));
}
// the colours of the water that was read last, a cm: its bend and its two stretches. The bend's second step stands
// among the four steps after the first; it is the one nearest to twice the first, and it is left out
export function colours(V) {
  const [bend, ...more] = upTo(5, (j) => CM * V.v_step(j + 1)), off = more.map((v) => Math.abs(v - 2 * bend));
  return [bend, ...more.filter((_, j) => j !== off.indexOf(Math.min(...off)))].slice(0, 3);
}
const at = (i) => (i ? Math.floor((i - 1) / 6) : 0);
export function pair(V, solve) {
  for (let i = 0; i < 13; i++) put(V, 3, i, solve(i, moves(V, 3, i), at(i)));
  const before = V.v_refusals(), a = V.v_pair();
  stood(V, V.v_refusals() === before, 'a pair');
  return a;
}
// solve gives the energies of the three and of their pairs AB, AC, BC
export function third(V, solve) {
  for (let i = 0; i < 19; i++) {
    const w = at(i), e = solve(i, moves(V, 4, i), w);
    put(V, 4, i, e[0]);
    TWO.forEach((two, p) => {
      if (i === 0) put(V, 5 + p, 0, e[1 + p]);
      else if (two.includes(w)) put(V, 5 + p, i - 6 * (w - two.indexOf(w)), e[1 + p]);
    });
  }
  const before = V.v_refusals(), a = V.v_third();
  stood(V, V.v_refusals() === before, 'a third');
  return a;
}
// a body's waters with water w moved
export const with1 = (body, arm, w, by) => body.map((m, k) => moved(m, arm, k === w ? by : [0, 0, 0]));

// ---- the function: the law's charge with the held dipole over the rigid one, the rows, and the fit
export function formed(V, { charge, held, rest }, rows) {
  stood(V, V.v_init(1, 1) === 1, 'the shape');
  stood(V, V.v_charge(charge, held, rest) === 1, 'the charge');
  for (const { e, a, c } of rows) { page(V, c); stood(V, V.v_row(e, a) >= 1, 'a row'); }
  const left = V.v_form();
  stood(V, V.v_stands(5) === 1, 'the function');
  return left;
}
export function part(V, c) {
  page(V, c);
  const before = V.v_refusals(), a = V.v_part();
  stood(V, V.v_refusals() === before, 'a part');
  return a;
}
export const places = () => JSON.parse(readFileSync(join(here, 's4d_runs', 'places4d.json'), 'utf8'));
export const body = (c, arm) => waters(c).map((w) => moved(w, arm));
export const rms = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length);
