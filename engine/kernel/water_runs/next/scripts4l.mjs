// The words that the hosts, the gate and the planted faults of the space's limit share (briefs/LIMIT.md, B2, B6): the
// scenes, the calls that solve a place, what l_part reads, the rule in a host's own arithmetic, the lines that
// run4l.mjs keeps, and the pins with the record after a call (PINS4L_SHAPE.md).
// Lengths are in bohr and energies in hartree unless a name says kJ/mol. A molecule is O, H, H.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOHR, KJ, bits, f64, lay, levels, nuclei, upTo, waters } from './run4b.mjs';

export { BOHR, KJ, bits, digest, f64, lay, levels, load, nuclei, pairBy, thirdBy, upTo, used, waters } from
  './run4b.mjs';
export const here = dirname(fileURLToPath(import.meta.url));

// ---- the scenes. Every water has the shape that kernel_s4b.wasm finds in aug-cc-pVDZ, 1.8264 bohr and 103.94
// degrees
// one bond, its oxygens 2.92 angstrom apart
export const BOND = [0, 0, 0, -0.1750526824029371, 0, 1.8179916166978154, -1.7222779147547278, 0, -0.6078616161167827,
  0, 0, 5.518000283907249, 0.9284156782203399, 1.4386338855649732, 6.1536997661619495, 0.9284156782203399,
  -1.4386338855649732, 6.1536997661619495];
// three waters in a ring, their oxygens 5.5 bohr apart, each a third of a turn about z from the one before
const FIRST = [3.175, 0, 0, 2.1916841834602447, 1.5346248151115114, -0.11796316443414046, 4.20146131754658,
  0.24870505503361007, 1.4901079107091095];
const onward = ([x, y, z]) => [-0.5 * x - Math.sqrt(0.75) * y, Math.sqrt(0.75) * x - 0.5 * y, z];
const turned = (x) => waters(x)[0].map(onward).flat();
export const RING = [FIRST, turned(FIRST), turned(turned(FIRST))].flat();

// ---- distances, in angstrom
const between = (x, a, b) => BOHR * Math.hypot(...upTo(3, (c) => x[9 * a + c] - x[9 * b + c]));
export const oxygens = (x) => between(x, 0, 1);
export const middle = (x) => [between(x, 0, 1), between(x, 0, 2), between(x, 1, 2)].sort((a, b) => a - b)[1];
export const REACH = 14.0 * BOHR;   // a pair's oxygens past it take no shift (choice 2)
export const BOUND = -6.0;          // kJ/mol, a pair at its limit is bound from here down

// ---- the solve of a place, and what l_part says of it: 12 numbers after a pair, 3 after a three, hartree
export const PARTS = { pair: 12, third: 3 };
export function solved(X, kind, x) {
  X.b_basis(1);
  X.b_reach(1);
  lay(X, kind === 'pair' ? 'p' : 't', waters(x).map(nuclei));
  const why = X[`l_${kind}`]() === 1 ? 0 : X.p_why();
  return why ? { why } : { why, said: upTo(PARTS[kind], (k) => X.l_part(k)), columns: [X.l_squares(0),
    X.l_squares(1)] };
}
// The parts by their names. After a pair the numbers from 4 on are the field and the correlation as solved, then in
// the pair's functions, first in aug-cc-pVDZ and then in aug-cc-pVTZ.
export function named(kind, v) {
  if (kind === 'third') return { third: v[0], field: v[1], correlation: v[2] };
  const way = (k) => ({ field: v[k], correlation: v[k + 1] });
  const space = (k) => ({ solved: way(k), both: way(k + 2) });
  return { shift: v[0], limit: v[1], cubes: { solved: v[2], both: v[3] }, narrow: space(4), wide: space(8) };
}
export const whole = ({ field, correlation }) => field + correlation;
// the rule and the cube rule from the eight numbers of two spaces, in this file's own arithmetic (choice 3)
export function ruled({ narrow, wide }) {
  const cube = (way) => whole(wide[way]) + (8 / 19) * (wide[way].correlation - narrow[way].correlation);
  const limit = (wide.solved.field + wide.both.field) / 2 + wide.both.correlation
    + 0.75 * (wide.both.correlation - narrow.both.correlation);
  return { shift: limit - whole(narrow.solved), limit, cubes: { solved: cube('solved'), both: cube('both') } };
}
// the levels that p_solve(4) leaves as the two ways of a pair, and those of t_solve as a third by second order
export function ways(X) {
  const l = levels(X, 5), by = (a, b) => ({ field: l[2][0] - l[a][0] - l[b][0],
    correlation: (l[2][1] - l[2][0]) - (l[a][1] - l[a][0]) - (l[b][1] - l[b][0]) });
  return { solved: by(0, 1), both: by(3, 4) };
}

// ---- the lines of run4l.mjs: { part, module, x, why, said, columns, seconds }, those cut short left out
export const RUNS = join(here, 's4l_runs');
export const key = (x) => JSON.stringify(x);
export function kept(dir, part, module) {
  if (!existsSync(dir)) return new Map();
  const files = readdirSync(dir).filter((f) => f.startsWith(`${part}_`) && f.endsWith('.jsonl'));
  return new Map(files.flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').flatMap((l) => {
    let line;
    try { line = l && JSON.parse(l); } catch { return []; }
    return line && line.why === 0 && line.module === module ? [[key(line.x), { ...line, said: f64(line.said) }]] : [];
  })));
}
export const rms = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length);
export const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
export const most = (v) => Math.max(0, ...v.map(Math.abs));

// ---- digests: FNV-1a 64 in two halves of 32 bits; its prime is 2^40 + 435
export const hex = (v) => `0x${BigInt.asUintN(64, v).toString(16).padStart(16, '0')}`;
export const fnv = (bytes) => {
  let hi = 0xcbf29ce4, lo = 0x84222325;
  for (const b of bytes) {
    lo = (lo ^ b) >>> 0;
    const p = lo * 435;
    hi = (hi * 435 + Math.floor(p / 2 ** 32) + ((lo << 8) >>> 0)) >>> 0;
    lo = p >>> 0;
  }
  return `0x${hi.toString(16).padStart(8, '0')}${lo.toString(16).padStart(8, '0')}`;
};
export const EMPTY = fnv([]);

// ---- the pins and the record after a call, in the order of PINS4L_SHAPE.md: 10 whole numbers, 69 reals by their
// bits, 2 whole numbers, 8 digests
export const pinned = () => JSON.parse(readFileSync(join(here, 'pins4l.json'), 'utf8'));
export const FIELDS = ['return', 'atoms', 'electrons', 'functions', 'solves', 'refusals', 'why', 'steps 0', 'steps 1',
  'passes', ...upTo(28, (i) => `level ${i >> 2} ${i & 3}`), ...upTo(7, (k) => `energy ${k}`), 'third', 'repulsion',
  'resid', 'dipole x', 'dipole y', 'dipole z', 'trace', 'arm x', 'arm z', 'slope x', 'slope z', 'charge',
  ...upTo(7, (k) => `response ${k}`), 'alpha x', 'alpha y', 'alpha z', ...upTo(12, (k) => `part ${k}`),
  'columns kept', 'members seen', ...upTo(8, (k) => `stage ${k}`)];
const REALS = [10, 79], DIGESTS = 81;
export const energies = (X) => upTo(7, (k) => X.t_energy(k));
export const record = (X, ret) => [ret ?? 0, X.p_atoms(), X.p_electrons(), X.e_orbitals(), X.e_solves(),
  X.p_refusals(), X.p_why(), X.b_steps(0), X.b_steps(1), X.p_passes(),
  ...bits([...levels(X, 7).flat(), ...energies(X), X.t_third(), X.e_repulsion(), X.e_resid(),
    ...upTo(3, (k) => X.e_dipole(k)), X.e_trace(), X.e_arm_x(), X.e_arm_z(), X.e_slope(0), X.e_slope(1), X.e_charge(),
    ...upTo(7, (k) => X.b_response(k)), ...upTo(3, (k) => X.t_alpha(k)), ...upTo(12, (k) => X.l_part(k))]),
  X.l_squares(0), X.l_squares(1), ...upTo(8, (k) => hex(X.b_stage(k)))];
// a field of a record as a person reads it, and what it is after an init
export const told = (j, v) => (j >= REALS[0] && j < REALS[1] && v ? f64(v) : v);
export const cleared = (j) => (j >= DIGESTS ? EMPTY : j >= REALS[0] && j < REALS[1] ? bits(0) : 0);
