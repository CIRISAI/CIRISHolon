// What a water's arms answer to one neighbour, in a few lines (briefs/ARMS.md): how far the arm that gives the bond
// grows, how its water's colours move, and the energy that the two waters' counts give back.
// usage: node arms4d.mjs             the lowest pair of s4d_runs/places4d.json
//        node arms4d.mjs I           the pair whose i is I
//        --small                     in STO-3G and at its own shape, half a second of a processor
//        --kernel path               another build of the module
// In aug-cc-pVDZ by CCSD(T), the space of the runs, a solve that a run has kept is read, and one that is missing is
// solved and kept in s4d_runs: 238 solves of one water, about a minute of a processor, and 12 of the pair, 7 s each.
import * as S from './scripts4d.mjs';
import { BOHR, DEGREES, H, KJ, O, f64, moved, solved, upTo, with1 } from './scripts4d.mjs';
import { energy, lone, opened, options, pairOf } from './run4d.mjs';

const args = process.argv.slice(2), run = options(args), small = args.includes('--small');
const pairs = S.places().pairs, i = args.find((a) => !a.startsWith('--'));
const p = i === undefined ? pairs.reduce((a, b) => (energy(b) < energy(a) ? b : a)) : pairs.find((q) => q.i === +i);
if (!p) { console.log(`no pair ${i} in s4d_runs/places4d.json`); process.exit(1); }

const V = S.load(run.wasm);
let arm, answer, bound;
if (small) {
  V.b_basis(0);
  V.e_init();
  if (V.e_bent(...O, ...H, 1.5, 1) !== 1) throw new Error(`the shape is refused, code ${V.e_why()}`);
  arm = [V.e_arm_x(), V.e_arm_z()];
  const one = (by) => solved(V, 'e', [moved(S.FLAT, arm, by)])[0][3], body = S.body(p.c, arm);
  S.lone(V, arm, (_, __, by) => one(by));
  answer = () => S.pair(V, (_, by, w) => solved(V, 'p', with1(body, arm, w, by))[2][3]);
  bound = solved(V, 'p', body).reduce((s, l, j) => s + (j === 2 ? l[3] : -l[3]), 0);
} else {
  const book = opened({ runs: run.runs, solver: run.solver, file: 'arms_1of1.jsonl' });
  lone(book, V);
  arm = book.arm;
  answer = () => pairOf(book, V, p);
  bound = energy(p);
}
const read = () => ({ mean: upTo(3, (k) => V.v_mean(k)), colours: S.colours(V) });
const alone = read(), whole = KJ * answer();
// the arm whose hydrogen stands nearest the other water's oxygen gives the bond
const ws = S.body(p.c, arm), gives = [0, 1].flatMap((w) => [0, 1].map((k) => ({ w, k,
  r: Math.hypot(...ws[w][k + 1].map((v, c) => v - ws[1 - w][0][c])) }))).reduce((a, b) => (b.r < a.r ? b : a));
const by = [0, 1].map((w) => ({ a: KJ * V.v_water(3, w), ...read() })), giver = by[gives.w], taker = by[1 - gives.w];
const say = (c) => c.map((v) => v.toFixed(0)).join(', ');
const plus = (v, n) => `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(n)}`;
const longer = (w, k) => plus(BOHR * (w.mean[k] - alone.mean[k]), 4), arm0 = BOHR * Math.hypot(...arm);
const apart = BOHR * Math.hypot(...ws[0][0].map((v, c) => v - ws[1][0][c]));
console.log(`Pair ${p.i}, ${small ? 'STO-3G' : 'aug-cc-pVDZ'}, by CCSD(T): oxygens ${apart.toFixed(2)} angstrom `
  + `apart, the arms held ${(KJ * bound).toFixed(2)} kJ/mol.`);
console.log(`One water alone swings at ${say(alone.colours)} a cm; in its lowest state its arms stand `
  + `${plus(BOHR * alone.mean[0], 4)} angstrom off ${arm0.toFixed(4)}.`);
console.log(`The arm that gives the bond grows by ${longer(giver, gives.k)} angstrom, its other arm by `
  + `${longer(giver, 1 - gives.k)}, and their angle moves by ${plus(DEGREES * (giver.mean[2] - alone.mean[2]), 2)} `
  + 'degrees.');
console.log(`Its water swings at ${say(giver.colours)} a cm: ${giver.colours.map((v, k) =>
  plus(v - alone.colours[k], 0)).join(', ')}. The water that takes it swings at ${say(taker.colours)}.`);
console.log(`The two counts answer ${plus(giver.a, 3)} and ${plus(taker.a, 3)} kJ/mol, ${plus(whole, 3)} together.`);
