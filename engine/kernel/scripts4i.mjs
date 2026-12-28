// The words that the hosts, the gate and the planted faults of the inner electrons and the light share
// (briefs/INNER.md, B2 to B6): the module, a place solved by i_pair, what i_part says, a lone water at a share of the
// light, the function that carries a pair's word, the lines that run4i.mjs keeps, and the pins (PINS4I_SHAPE.md).
// Lengths are in bohr and energies in hartree unless a name says angstrom or kJ/mol. A molecule is O, H, H, and a
// place is two of them, 18 coordinates.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BOHR, FIELDS as OLDER, bits, cleared as olderCleared, f64, here, key, lay, levels, record as older,
  told as olderTold, upTo, waters } from './scripts4l.mjs';
import { sidesOf } from './scripts4h.mjs';

export { BOHR, BOND, EMPTY, KJ, bits, digest, f64, here, hex, key, lay, levels, load, mean, most, nuclei, oxygens,
  rms, upTo, used, waters } from './scripts4l.mjs';
export { pinsAt, placesOf } from './scripts4n.mjs';
export { bonded, nearest, same, sidesOf, waterAt } from './scripts4h.mjs';

export const KERNEL = join(here, 'kernel_s4i.wasm');
export const RUNS = join(here, 's4i_runs');
export const SPACES = ['STO-3G', 'aug-cc-pVDZ', 'aug-cc-pwCVTZ on oxygen with aug-cc-pVDZ on hydrogen',
  'aug-cc-pwCVDZ on oxygen with aug-cc-pVDZ on hydrogen'];
// the space of i_pair, and its shares of the light
export const INNER = 2, SHARES = [0, 0.25, -0.25];

// ---- the solve of a place: i_part's eight numbers after i_pair
export const SAID = 8;
const refused = (X) => ({ why: X.p_why() });
export function innerOf(X, sides) {
  lay(X, 'p', sides);
  if (X.i_pair() !== 1) return refused(X);
  return { why: 0, said: upTo(SAID, (k) => X.i_part(k)), columns: [X.l_squares(0), X.l_squares(1)] };
}
// the parts by their names: each is the pair less its two waters in the pair's functions
export const named = (v) => ({ word: v[0], inner: v[1], light: v[2], slope: v[3], mean: v[4], field: v[5],
  outer: v[6], whole: v[7] });
// The eight numbers from the levels of the solves that i_pair is made of, by this file's own arithmetic, in the
// referee's order (PINS4I_SHAPE.md), a rounding for a rounding. `zero` are the five solves of p_solve(4) at no
// share, `plus` and `minus` the pair and each water in the pair's functions at the shares 1/4 and -1/4; a row is a
// solve's four levels
export function partsOf(zero, plus, minus) {
  const less = (l, k) => (l[0][k] - l[1][k]) - l[2][k];
  const gain = (l, k) => ((l[0][k] - l[0][0]) - (l[1][k] - l[1][0])) - (l[2][k] - l[2][0]);
  const pair = zero.slice(2), outer = gain(pair, 1), whole = gain(pair, 2), inner = whole - outer;
  const light = (less(plus, 2) - less(minus, 2)) * 2.0;
  return [inner + light, inner, light, (less(plus, 0) - less(minus, 0)) * 2.0, less(pair, 3), less(pair, 0), outer,
    whole];
}
// the same solves by the calls that a host has: p_solve(4) at no share, then at each share, the last three kept
export function byHand(X, sides) {
  X.b_basis(INNER);
  X.b_reach(1);
  const at = (share) => {
    lay(X, 'p', sides);
    X.b_light(share);
    if (X.p_solve(4) !== 1) throw new Error(`p_solve(4) refused at the share ${share}, code ${X.p_why()}`);
    return levels(X, 5);
  };
  const [zero, plus, minus] = SHARES.map(at);
  return partsOf(zero, plus.slice(2), minus.slice(2));
}

// ---- a lone water in a space at a share of the light: the field, what the outer sum and the whole sum add, the
// light's mean on the field's density, and that mean's two parts, the mass's and the contact's
export function aloneOf(X, space, x, share = 0) {
  X.b_basis(space);
  X.b_reach(1);
  lay(X, 'e', sidesOf(x));
  X.b_light(share);
  if (X.e_solve() !== 1) return { why: X.e_why() };
  const [[field, outer, whole, light]] = levels(X, 1);
  return { why: 0, said: [field, outer - field, whole - field, light, X.e_light(0), X.e_light(1)],
    columns: [X.l_squares(0), X.l_squares(1)] };
}

// ---- the function that carries a pair's word to a place that is not solved (choice 5): the four contacts of an
// oxygen with a hydrogen of the other water, and the oxygens, angstrom
export const RATE = 3.0, CONTACT = 2.0, OXYGENS = 3.0;
export function columnsOf(x) {
  const [a, b] = waters(x), off = (p, q) => BOHR * Math.hypot(...upTo(3, (c) => p[c] - q[c]));
  const contacts = [off(a[0], b[1]), off(a[0], b[2]), off(b[0], a[1]), off(b[0], a[2])];
  return [contacts.reduce((s, r) => s + Math.exp(-RATE * (r - CONTACT)), 0),
    Math.exp(-RATE * (off(a[0], b[0]) - OXYGENS))];
}
export const wordBy = (numbers, x) => columnsOf(x).reduce((s, v, k) => s + numbers[k] * v, 0);

// ---- the lines of run4i.mjs, a part's by the head of its files' names, those cut short left out
export function lines(dir, part) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.startsWith(`${part}_`) && f.endsWith('.jsonl')).sort()
    .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').flatMap((l) => {
      let r;
      try { r = l && JSON.parse(l); } catch { return []; }
      return r && r.part === part ? [{ ...r, file: f, said: r.said && f64(r.said) }] : [];
    }));
}
// the solved ones of a module, a place once, and a lone water once a share
export const keyOf = (l) => (l.share === undefined ? key(l.x) : `${l.share} ${key(l.x)}`);
export const kept = (dir, part, module) => new Map(lines(dir, part)
  .filter((l) => l.why === 0 && l.module === module).map((l) => [keyOf(l), l]));

// ---- the record after a call, in the order of PINS4I_SHAPE.md: S4l's 89 fields, i_part where S4l has l_part, then
// the light's two means by their bits
export const FIELDS = [...OLDER, 'light 0', 'light 1'];
const mine = (j) => j >= OLDER.length;
export const record = (X, ret) => [...older({ ...X, l_part: X.i_part }, ret), ...bits(upTo(2, (k) => X.e_light(k)))];
export const told = (j, v) => (mine(j) ? (v ? f64(v) : v) : olderTold(j, v));
export const cleared = (j) => (mine(j) ? bits(0) : olderCleared(j));
