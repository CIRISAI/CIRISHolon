// The words that the hosts, the gate and the planted faults of a pair's step in the wider space share
// (briefs/NATURAL.md, B2 to B7): the module, a place solved by d_pair and in the narrow space, what d_part says, the
// lines that run4n.mjs keeps, and the record after a call (PINS4N_SHAPE.md).
// Lengths are in bohr and energies in hartree unless a name says kJ/mol. A molecule is O, H, H, and a place is two of
// them, 18 coordinates. The step is what CCSD(T) adds to second order.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { FIELDS as OLDER, bits, f64, here, hex, key, lay, levels, load, nuclei, record as older, told as olderTold,
  cleared as olderCleared, upTo, waters } from './scripts4l.mjs';

export { BOHR, BOND, KJ, bits, digest, energies, f64, here, hex, key, lay, levels, load, mean, most, nuclei, oxygens,
  rms, upTo, used, waters } from './scripts4l.mjs';

export const KERNEL = join(here, 'kernel_s4n.wasm');
export const RUNS = join(here, 's4n_runs');
// a pair that no hydrogen joins, its oxygens 3.93 angstrom apart, from a walk of the liquid
export const APART = [0, 0, 0, 1.5386, -0.6217, 0.7629, -1.2367, -0.1265, 1.3381,
  -2.3757, -4.9276, 5.011, -2.6359, -5.8953, 3.484, -2.9969, -3.2629, 4.588];

// ---- the solve of a place: what d_part says after d_pair, and what a solve of the pair leaves beside it. The bar is
// d_bar's number: 0 keeps every empty orbital, k those that hold more than 2^-k of an electron
export const SAID = 12;
const place = (X, x) => lay(X, 'p', waters(x).map(nuclei));
export function solved(X, x, bar = 0) {
  X.b_basis(1);
  X.b_reach(1);
  X.d_bar(bar);
  place(X, x);
  const why = X.d_pair() === 1 ? 0 : X.p_why();
  return why ? { why } : { why, said: upTo(SAID, (k) => X.d_part(k)), functions: X.e_orbitals(),
    columns: [X.l_squares(0), X.l_squares(1)], kept: X.d_part(5) };
}
export const named = (v) => ({ step: v[0], ways: { solved: v[1], both: v[2] }, ccsd: { solved: v[3], both: v[4] },
  kept: v[5], lost: v[6], second: { solved: v[7], both: v[8] }, inside: { solved: v[9], both: v[10] } });
// The parts of a pair from the five solves of p_solve(4), by this file's own arithmetic: a row a level, each less the
// one before it, the pair as solved and in the functions of both.
export const parts = (l) => upTo(4, (m) => {
  const e = l.map((v) => v[m] - (m ? v[m - 1] : 0));
  return [e[2] - e[0] - e[1], e[2] - e[3] - e[4]];
});
export const steps = (l) => {
  const [, , c, t] = parts(l), [solved, both] = upTo(2, (w) => c[w] + t[w]);
  return { step: (solved + both) / 2, ways: { solved, both } };
};
// the same step in the narrow space, aug-cc-pVDZ
export function narrow(X, x, bar = 0) {
  X.b_basis(1);
  X.b_reach(3);
  X.d_bar(bar);
  place(X, x);
  return X.p_solve(4) === 1 ? { why: 0, ...steps(levels(X, 5)) } : { why: X.p_why() };
}

// ---- the lines of run4n.mjs
// A places file is {"pairs": [[..., x 18], ...]}, a row's last 18 numbers its place, or a list of rows {i, at} or
// {i, c}. i is a place's number, its row's from 0 where the file names none.
export function placesOf(path) {
  const j = JSON.parse(readFileSync(path, 'utf8'));
  return (j.pairs ?? j).map((r, i) => (Array.isArray(r) ? { i, x: r.slice(-18) }
    : { i: r.i ?? i, x: r.at ?? r.c ?? r.x }));
}
// every line of a folder, those cut short left out
export function lines(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.startsWith('pairs_') && f.endsWith('.jsonl')).sort()
    .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').flatMap((l) => {
      let r;
      try { r = l && JSON.parse(l); } catch { return []; }
      return r && r.part === 'pairs' ? [{ ...r, said: r.said && f64(r.said) }] : [];
    }));
}
// the solved ones of a module at one bar, a place once; a line that names no bar kept every orbital
export const kept = (dir, module, bar = 0) => new Map(lines(dir)
  .filter((l) => l.why === 0 && l.module === module && (l.bar ?? 0) === bar).map((l) => [key(l.x), l]));

// ---- the pins and the record after a call, in the order of PINS4N_SHAPE.md: S4l's 89 fields, then 15 reals by their
// bits and ten digests
export const pinsAt = (name) => {
  const path = join(here, name);
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
};
export const FIELDS = [...OLDER, 'kept', 'left out', 'e2 kept', ...upTo(SAID, (k) => `step ${k}`),
  ...upTo(10, (k) => `stage ${k + 8}`)];
const REALS = [OLDER.length, OLDER.length + 3 + SAID];
export const record = (X, ret) => [...older(X, ret), ...bits([...upTo(3, (k) => X.d_kept(k)),
  ...upTo(SAID, (k) => X.d_part(k))]), ...upTo(10, (k) => hex(X.b_stage(k + 8)))];
const mine = (j) => j >= REALS[0] && j < REALS[1];
export const told = (j, v) => (mine(j) && v ? f64(v) : olderTold(j, v));
export const cleared = (j) => (mine(j) ? bits(0) : olderCleared(j));
export const fresh = (path = KERNEL) => load(path);
