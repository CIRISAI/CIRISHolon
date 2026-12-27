// The words that the hosts, the gate and the planted faults of the third in a wider space and past second order share
// (briefs/DEEP.md, B2 to B4): the two modules, the solve of a place in each, the lines that run4w.mjs keeps, the far
// pull's own third, its strength and its damping, and the record after a call (PINS4W_SHAPE.md).
// Lengths are in bohr and energies in hartree unless a name says kJ/mol. A molecule is O, H, H, and a place is three
// of them, 27 coordinates.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { laid } from './run4b.mjs';
import { FIELDS, bits, energies, f64, here, hex, lay, levels, mean, nuclei, record, rms, upTo, waters } from
  './scripts4l.mjs';

export { BOHR, EMPTY, KJ, RING, bits, cleared, digest, energies, f64, here, hex, lay, levels, load, mean, middle,
  most, nuclei, rms, told, upTo, used, waters } from './scripts4l.mjs';

// ---- the two modules: squares, by second order in two spaces; whole integrals, to CCSD(T) in aug-cc-pVDZ
export const KERNELS = { wide: join(here, 'kernel_s4w.wasm'), deep: join(here, 'kernel_s4c.wasm') };
export const RUNS = join(here, 's4w_runs');
export const METHODS = ['the field', 'second order', 'CCSD', 'CCSD(T)'];

// ---- the solve of a place
// what l_part says after w_third: the shift, the limit, then the third, the field's and the correlation's, a space
// after a space
export function wide(X, c) {
  X.b_basis(1);
  X.b_reach(1);
  lay(X, 't', waters(c).map(nuclei));
  const why = X.w_third() === 1 ? 0 : X.p_why();
  return why ? { why } : { why, said: upTo(8, (k) => X.l_part(k)), columns: [X.l_squares(0), X.l_squares(1)] };
}
export const named = (v) => {
  const space = (k) => ({ third: v[k], field: v[k + 1], correlation: v[k + 2] });
  return { shift: v[0], limit: v[1], narrow: space(2), wide: space(5) };
};
// the rule from the six numbers of the two spaces, in this file's own arithmetic (choice 2)
export const ruled = ({ narrow, wide: w }) => {
  const limit = w.field + w.correlation + 0.75 * (w.correlation - narrow.correlation);
  return { limit, shift: limit - narrow.third };
};
// the shape that kernel_s4b.wasm finds for one water in aug-cc-pVDZ, an arm's end (x, z); s4b_runs keeps its line
const shaped = () => f64(readFileSync(join(here, 's4b_runs/molecule_1of1.jsonl'), 'utf8').split('\n')
  .filter(Boolean).map((l) => JSON.parse(l)).find((l) => l.arm).arm);
// Each water keeps its oxygen, its bisector and its plane and is laid at that shape. A solve of seven parts leaves
// seven rows of four levels, and the third is formed of them by each method.
export const thirds = (l) => upTo(4, (m) => l[6][m] - l[3][m] - l[4][m] - l[5][m] + l[0][m] + l[1][m] + l[2][m]);
export function deep(X, c, reach = 3) {
  const arm = shaped();
  X.b_basis(1);
  X.b_reach(reach);
  lay(X, 't', waters(c).map((w) => nuclei(laid(w, arm))));
  if (X.w_solve() !== 1) return { why: X.t_why() };
  const level = levels(X, 7);
  return { why: 0, said: thirds(level), level };
}
export const SOLVES = { wide, deep };

// ---- the lines of run4w.mjs, of both kinds
// A places file is {"thirds": [[..., x 27], ...]}, a row's last 27 numbers its place, or a list of rows {i, c} or
// {i, at}. i is a place's number, its row's from 0 where the file names none.
export function placesOf(path) {
  const j = JSON.parse(readFileSync(path, 'utf8'));
  return (j.thirds ?? j).map((r, i) => (Array.isArray(r) ? { i, c: r.slice(-27) } : { i: r.i, c: r.c ?? r.at }));
}
// Every line that the files of a part hold, those cut short left out. A line's numbers are decimals or f64 by their
// bits. One without coordinates takes those of its number among the places.
const number = (v) => (typeof v === 'string' ? f64(v) : v);
export function lines(dir, part, places = []) {
  if (!existsSync(dir)) return [];
  const at = new Map(places.map(({ i, c }) => [i, c]));
  return readdirSync(dir).filter((f) => f.startsWith(`${part}_`) && f.endsWith('.jsonl')).sort()
    .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').flatMap((l) => {
      let r;
      try { r = l && JSON.parse(l); } catch { return []; }
      if (!r || r.part !== part) return [];
      return [{ ...r, c: r.c ?? at.get(r.i), said: r.said?.map(number), level: r.level?.map(f64) }];
    }));
}
// The solved ones of a module, a place once.
export function kept(dir, part, module, places) {
  const has = lines(dir, part, places).filter((l) => l.why === 0 && l.module === module);
  return [...new Map(has.map((l) => [l.c ? l.c.join() : `place ${l.i}`, l])).values()];
}

// ---- the far pull's own third (briefs/WHOLE.md, B8)
// The head of law 6, from its map as it stood at the first of these runs: q the charge of a hydrogen, bend the
// bending along x, y and z, the arm, the sine and the cosine of half the angle, seat the bent seat's place on the
// bisector from the oxygen, c6 the far pull. All in atomic units.
export const HEAD = { q: 0.5815963857874976, bend: [10.371595224962448, 8.741821948471625, 10.028433710153422],
  arm: 1.826444257670242, sin: 0.78766998466527, cos: 0.6160973910490234, seat: 0.4988419285376877, c6: 60.88 };
const alpha = mean(HEAD.bend), mu = 2 * HEAD.q * (HEAD.arm * HEAD.cos - HEAD.seat);
export const C9 = 0.75 * alpha * (HEAD.c6 - 2 * alpha * mu * mu);   // hartree bohr^9
const damped = (b, r) => {
  let term = 1, s = 1;
  for (let m = 1; m <= 6; m++) { term *= (b * r) / m; s += term; }
  return 1 - Math.exp(-b * r) * s;
};
// The third of a place at the strength 1, hartree: b is the damping a bohr, 0 for none.
export function far(c, b = 0) {
  const w = HEAD.seat / (2 * HEAD.arm * HEAD.cos);
  const at = waters(c).map(([o, h, g]) => o.map((v, k) => (1 - 2 * w) * v + w * (h[k] + g[k])));
  const r = [[0, 1], [0, 2], [1, 2]].map(([a, d]) => Math.hypot(...at[a].map((v, k) => v - at[d][k])));
  const [x, y, z] = r.map((v) => v * v), turn = ((x + y - z) * (x + z - y) * (y + z - x)) / (8 * x * y * z);
  return r.reduce((e, v) => (e * (b ? damped(b, v) : 1)) / v ** 3, C9 * (1 + 3 * turn));
}
// Least squares of what CCSD(T) adds past second order on the far third: of the strength at one damping, and of the
// damping by a scan from 0.2 to 20 a bohr, each step 1% wider; none stands where no step leaves less. left is what is
// left, rms, in the unit of `added`.
export function formed(places, added, { strength, damping }) {
  const at = (b) => {
    const f = places.map((c) => far(c, b)), square = f.reduce((s, v) => s + v * v, 0);
    const s = strength ? f.reduce((t, v, i) => t + v * added[i], 0) / square : 1;
    return { s, b, left: rms(added.map((v, i) => v - s * f[i])) };
  };
  const tried = damping ? [0, ...upTo(464, (k) => 0.2 * 1.01 ** k)] : [0];
  return tried.map(at).reduce((p, q) => (q.left < p.left * (1 - 1e-9) ? q : p));
}

// ---- the pins and the record after a call: a group a module, in the order of PINS4L_SHAPE.md and of
// PINS4B_SHAPE.md, whose 67 first fields are the same
export const pinsAt = (name) => {
  const path = join(here, name);
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
};
const SAME = 67;
export const RECORDS = {
  wide: { fields: FIELDS, stages: 81, of: record },
  deep: { fields: [...FIELDS.slice(0, SAME), ...upTo(12, (k) => `stage ${k}`)], stages: SAME,
    of: (X, ret) => [ret ?? 0, X.p_atoms(), X.p_electrons(), X.e_orbitals(), X.e_solves(), X.p_refusals(), X.p_why(),
      X.b_steps(0), X.b_steps(1), X.p_passes(),
      ...bits([...levels(X, 7).flat(), ...energies(X), X.t_third(), X.e_repulsion(), X.e_resid(),
        ...upTo(3, (k) => X.e_dipole(k)), X.e_trace(), X.e_arm_x(), X.e_arm_z(), X.e_slope(0), X.e_slope(1),
        X.e_charge(), ...upTo(7, (k) => X.b_response(k)), ...upTo(3, (k) => X.t_alpha(k))]),
      ...upTo(12, (k) => hex(X.b_stage(k)))] },
};
