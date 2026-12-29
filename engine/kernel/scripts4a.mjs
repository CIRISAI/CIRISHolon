// The words that the hosts, the gate and the planted faults of two nitrogen molecules share (briefs/NITROGEN.md, B1
// to B7): the two modules, a place solved in both, its parts by their names, a lone molecule, the lines that
// run4a.mjs keeps, and the records of the pins (PINS4A_SHAPE.md).
// Lengths are in bohr and energies in hartree unless a name says angstrom or kJ/mol. A place is four nuclei, the
// first two the first molecule: 12 coordinates.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { BOHR, FIELDS as LIMIT, KJ, bits, f64, here, hex, key, lay, levels, load, most, record as limitRecord,
  told as limitTold, upTo } from './scripts4l.mjs';

export { BOHR, EMPTY, KJ, bits, digest, f64, here, hex, key, lay, levels, load, mean, most, rms, upTo, used } from
  './scripts4l.mjs';
export { pinsAt } from './scripts4n.mjs';

// ---- the two modules: `wide` gives second order in the two wide spaces, `step` what CCSD(T) adds to it
export const KERNELS = { wide: join(here, 'kernel_s4a.wasm'), step: join(here, 'kernel_s4k.wasm') };
export const RUNS = join(here, 's4a_runs');
export const PLACES = ['pairs', 'far'].map((k) => join(here, 'water_runs', 'air', `${k}_N2_N2.json`));

// ---- molecules
export const N = [7, 14];
export const LENGTH = 2.0851240;     // bohr, choice 4
export const nucleus = (r) => [...N, ...r];
export const sidesOf = (at) => [at.slice(0, 2), at.slice(2, 4)].map((m) => m.map(nucleus));
export const lone = (length = LENGTH) => [[0, 0, -length / 2], [0, 0, length / 2]];
export const placesOf = (path) => JSON.parse(readFileSync(path, 'utf8')).places;
export const centre = ([p, q]) => p.map((v, k) => (v + q[k]) / 2);
export const middles = (at) => {
  const [a, b] = [centre(at.slice(0, 2)), centre(at.slice(2, 4))];
  return BOHR * Math.hypot(...a.map((v, k) => v - b[k]));
};
// two N2 crossed, their middles `apart` angstrom from each other: the demo's place
export const crossed = (apart, h = LENGTH / 2) => [[-h, 0, 0], [h, 0, 0], [0, -h, apart / BOHR],
  [0, h, apart / BOHR]];

// ---- a place. The first module gives l_part's twelve numbers after h_pair; the second the levels of five solves, A,
// B, both, then A and B in the functions of both: the mean field, second order, CCSD, CCSD(T), in hartree
export function widePair(X, sides) {
  lay(X, 'p', sides);
  if (X.h_pair() !== 1) return { why: X.p_why() };
  return { why: 0, said: upTo(12, (k) => X.l_part(k)), columns: [X.l_squares(0), X.l_squares(1)] };
}
export function stepPair(X, sides) {
  X.b_basis(1);
  X.b_reach(3);
  lay(X, 'p', sides);
  if (X.p_solve(4) !== 1) return { why: X.p_why() };
  return { why: 0, level: levels(X, 5) };
}
// ---- its parts, each a pair less its two in the pair's own functions (choice 2), hartree. T is aug-cc-pVTZ, Q
// aug-cc-pVQZ and D aug-cc-pVDZ
export const CUBE = 27 / 37;
export const LEVELS = ['field', 'second', 'ccsd', 'triples'];
export function partsOf(said, level) {
  const T = { field: said[6], correlation: said[7] }, Q = { field: said[10], correlation: said[11] };
  const by = upTo(4, (k) => level[2][k] - level[3][k] - level[4][k]);
  const D = { field: by[0], correlation: by[1] - by[0], ccsd: by[2] - by[1], triples: by[3] - by[2] };
  const cubes = Q.correlation - T.correlation, carried = CUBE * cubes;
  const limit = said[1], step = by[3] - by[1];
  return { limit, step, whole: limit + step, carried, T, Q, D };
}
export const wholeOf = (line) => KJ * partsOf(line.said, line.level).whole;

// ---- a lone N2: the field and the correlation of a wide space, and the four levels of the step's
export function wideAlone(X, space, at) {
  X.b_basis(space);
  X.b_reach(1);
  lay(X, 'e', [at.map(nucleus)]);
  if (X.e_solve() !== 1) return { why: X.p_why() };
  const [[field, all]] = levels(X, 1);
  return { why: 0, said: [field, all - field] };
}
export function stepAlone(X, space, at) {
  X.b_basis(space);
  X.b_reach(3);
  lay(X, 'e', [at.map(nucleus)]);
  if (X.e_solve() !== 1) return { why: X.p_why() };
  return { why: 0, level: levels(X, 1)[0] };
}

// ---- the lines of run4a.mjs: { part, i, modules, x, why, said, columns, level, seconds }, those cut short left out
export function lines(dir, part) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.startsWith(`${part}_`) && f.endsWith('.jsonl')).sort()
    .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').flatMap((l) => {
      let r;
      try { r = l && JSON.parse(l); } catch { return []; }
      return r && r.part === part ? [{ ...r, said: r.said && f64(r.said), level: r.level && f64(r.level) }] : [];
    }));
}
// the solved ones of two modules, a place once
export const kept = (dir, part, modules) => new Map(lines(dir, part)
  .filter((l) => l.why === 0 && key(l.modules) === key(modules)).map((l) => [key(l.x), l]));
export const same = (a, b) => bits(a).join() === bits(b).join();

// ---- the records of the pins. The first module's is S4l's, with l_part; the second's is S4b's, with twelve stages
const STAGES = LIMIT.indexOf('part 0');
export const FIELDS = { wide: LIMIT, step: [...LIMIT.slice(0, STAGES), ...upTo(12, (k) => `stage ${k}`)] };
const older = { l_part: () => 0, l_squares: () => 0 };
export const recordOf = { wide: limitRecord,
  step: (X, ret) => [...limitRecord({ ...X, ...older }, ret).slice(0, STAGES),
    ...upTo(12, (k) => hex(X.b_stage(k)))] };
export const told = (which, j, v) => (FIELDS[which][j]?.startsWith('stage') ? v : limitTold(j, v));
export const fresh = (path) => load(path);
export const run = (X, [f, ...a]) => X[f](...a.map((x) => (typeof x === 'string' ? f64(x) : x)));
