// The words that the hosts, the gate and the planted faults of a pair in the next space share (briefs/NEXT.md, B2 to
// B6): the module, a place solved by h_pair and in aug-cc-pVDZ beside it, what l_part says, the two rules in a
// host's own arithmetic, a lone water at a shape, the lines that run4h.mjs keeps, and the pins (PINS4H_SHAPE.md).
// Lengths are in bohr and energies in hartree unless a name says angstrom or kJ/mol. A molecule is O, H, H, and a
// place is two of them, 18 coordinates.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BOHR, bits, f64, here, key, lay, levels, nuclei, ruled, upTo, waters, ways, whole } from './scripts4l.mjs';

export { BOHR, BOND, EMPTY, FIELDS, KJ, bits, cleared, digest, f64, here, hex, key, lay, levels, load, mean, most,
  nuclei, oxygens, record, rms, told, upTo, used, waters, ways, whole } from './scripts4l.mjs';
export { pinsAt, placesOf } from './scripts4n.mjs';

export const KERNEL = join(here, 'kernel_s4h.wasm');
export const RUNS = join(here, 's4h_runs');
export const SPACES = ['STO-3G', 'aug-cc-pVDZ', 'aug-cc-pVTZ', 'aug-cc-pVQZ'];

// ---- a pair is bonded where its nearest O to H is under 2.45 angstrom (part 2)
export const BONDED = 2.45;
export const nearest = (x) => {
  const [a, b] = waters(x), off = (p, q) => BOHR * Math.hypot(...upTo(3, (c) => p[c] - q[c]));
  return Math.min(off(a[0], b[1]), off(a[0], b[2]), off(b[0], a[1]), off(b[0], a[2]));
};
export const bonded = (x) => nearest(x) < BONDED;

// ---- the solve of a place: l_part's twelve numbers after h_pair, and the pair in aug-cc-pVDZ, the field and the
// correlation as solved and then in the pair's functions, for LIMIT.md's rule and for its cube ways
export const SAID = 12;
const refused = (X) => ({ why: X.p_why() });
export function nextOf(X, sides) {
  lay(X, 'p', sides);
  if (X.h_pair() !== 1) return refused(X);
  return { why: 0, said: upTo(SAID, (k) => X.l_part(k)), columns: [X.l_squares(0), X.l_squares(1)] };
}
// the two ways of a pair in one space, by second order
export function spaceOf(X, space, sides) {
  X.b_basis(space);
  X.b_reach(1);
  lay(X, 'p', sides);
  if (X.p_solve(4) !== 1) return refused(X);
  const { solved, both } = ways(X);
  return { why: 0, numbers: [solved, both].flatMap((w) => [w.field, w.correlation]) };
}
export const sidesOf = (x) => waters(x).map(nuclei);

// ---- the parts by their names: T is aug-cc-pVTZ and Q is aug-cc-pVQZ, D is aug-cc-pVDZ where a line has it
const space = (v, k = 0) => ({ solved: { field: v[k], correlation: v[k + 1] },
  both: { field: v[k + 2], correlation: v[k + 3] } });
export const named = (said, narrower) => ({ shift: said[0], limit: said[1],
  cubes: { solved: said[2], both: said[3] }, T: space(said, 4), Q: space(said, 8),
  ...(narrower ? { D: space(narrower) } : {}) });
// the twelve numbers' first four from the other eight, by this file's own arithmetic, in the referee's order
// (PINS4H_SHAPE.md): one rounding is one rounding, so they are met by their bits
export function nextRule({ T, Q }) {
  const cube = (way) => Q[way].field + (Q[way].correlation + (27 / 37) * (Q[way].correlation - T[way].correlation));
  const limit = cube('both');
  return [limit - (T.solved.field + T.solved.correlation), limit, cube('solved'), limit];
}
// LIMIT.md's rule and its cube ways, from aug-cc-pVDZ and aug-cc-pVTZ
export const olderRule = ({ D, T }) => ruled({ narrow: D, wide: T });
export const gapOf = (cubes) => Math.abs(cubes.solved - cubes.both);

// ---- a lone water: its arm in angstrom and its angle in degrees; the field and the correlation in a space
export const waterAt = (arm, angle) => {
  const r = arm / BOHR, half = angle * Math.PI / 360, x = r * Math.sin(half), z = r * Math.cos(half);
  return [0, 0, 0, x, 0, z, -x, 0, z];
};
export function aloneOf(X, space, x) {
  X.b_basis(space);
  X.b_reach(1);
  lay(X, 'e', sidesOf(x));
  if (X.e_solve() !== 1) return { why: X.e_why() };
  const [[field, all]] = levels(X, 1);
  return { why: 0, said: [field, all - field], columns: [X.l_squares(0), X.l_squares(1)] };
}

// ---- the lines of run4h.mjs, a part's by the head of its files' names, those cut short left out
export function lines(dir, part) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.startsWith(`${part}_`) && f.endsWith('.jsonl')).sort()
    .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').flatMap((l) => {
      let r;
      try { r = l && JSON.parse(l); } catch { return []; }
      return r && r.part === part ? [{ ...r, file: f, said: r.said && f64(r.said),
        narrower: r.narrower && f64(r.narrower) }] : [];
    }));
}
// the solved ones of a module, a place once, and a lone water once a space
export const keyOf = (l) => (l.space === undefined ? key(l.x) : `${l.space} ${key(l.x)}`);
export const kept = (dir, part, module) => new Map(lines(dir, part)
  .filter((l) => l.why === 0 && l.module === module).map((l) => [keyOf(l), l]));
export const same = (a, b) => bits(a).join() === bits(b).join();
