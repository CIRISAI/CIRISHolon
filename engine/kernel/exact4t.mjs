// Three waters solved together in the kernel: what each pair of them adds, what the third adds that no sum of pairs
// holds, and the time it took (briefs/THIRD.md, part 1).
// usage: node exact4t.mjs                     three waters in a ring, in a row, and as ice holds them
//        node exact4t.mjs ring | row | ice    one of them
//        node exact4t.mjs O 0 0 0 H 1.45 0 1.29 H -1.45 0 1.29 + O 0 0 6 ... + ...
//                                             any three molecules: a symbol, hydrogen to neon, and its place x y z
//                                             in bohr, a nucleus after a nucleus, a + between two molecules
//        --kernel path                        another build of the module
// Every energy is coupled cluster's with single and double excitations in STO-3G, every electron in it; the mean
// field's third stands beside it. Times are this process's own, after a warm start.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), k = args.indexOf('--kernel');
const path = k < 0 ? join(dirname(fileURLToPath(import.meta.url)), 'kernel_s4t.wasm') : args.splice(k, 2)[1];
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(path)), {}).exports;

// S3's ten nuclei, from the module's own table: Z and A of a row of 32 bytes
const NUC3 = 0x1E20000, SYMBOLS = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'];
const table = new DataView(X.memory.buffer), i32 = (at) => table.getInt32(NUC3 + at, true);
const NUCLEI = Object.fromEntries(SYMBOLS.map((s, i) => [s, [i32(64 + 32 * i), i32(68 + 32 * i)]]));
const KJ = 2625.49964, BOHR = 0.529177210903; // kJ/mol a hartree; angstrom a bohr
const WHY = { 1: 'the words do not close to such a nucleus', 2: 'no element of the basis',
              3: 'nine nuclei stand already', 5: 'no nucleus',
              4: 'a place that is no number, or a nucleus within 0.01 bohr of another',
              6: 'the three are past 21 orbitals', 7: 'the functions are not independent',
              8: 'the sweeps or the turns do not settle', 10: 'an electron without its pair' };
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const stop = (why) => { console.log(`refused, code ${why}: ${WHY[why]}`); process.exit(1); };

// Three waters, an oxygen 2.9 angstrom from the next along a bond, 2.79 in ice, each oxygen before its hydrogens, in
// bohr: the scenes of the pins' script "waters".
const waters = (...places) => [0, 3, 6].map((i) => places.slice(i, i + 3).map((r, j) => [j ? 'H' : 'O', ...r]));
const SCENES = {
  // each gives one bond and takes one, all in one plane; every arm lies on its line of oxygens, so the hydrogens
  // of two waters stand 1.6 angstrom apart, and the pairs push
  ring: waters([0, 0, 0], [1.943574011, 0, 0], [-0.2287084164, -1.9300705678, 0],
    [5.4802057614, 0, 0], [4.5084187559, 1.6831844677, 0], [7.2660501124, 0.7669679852, 0],
    [2.7401028807, 4.7459974074, 0], [1.7683158752, 3.0628129397, 0], [1.1829669461, 5.9090999899, 0]),
  // the first gives to the second, the second to the third
  row: waters([0, 0, 0], [0, 0, 1.943574011], [1.9300705678, 0, -0.2287084164],
    [0, 0, 5.4802057614], [1.4529266448, 0, 6.7711295008], [-1.4529266448, 0, 6.7711295008],
    [4.0967500722, 0, 9.1201637328], [5.0617853561, -1.4529266448, 9.9775965301],
    [5.0617853561, 1.4529266448, 9.9775965301]),
  // the first takes a bond from the second and gives one to the third, at the angle of ice
  ice: waters([0, 0, 0], [0, -0.4471114313, -1.8914468811], [0, 1.9309190604, -0.2214306174],
    [-4.2896783029, -1.7873659595, 2.4766469229], [-5.7426049477, -1.0319099825, 1.4298564148],
    [-2.8367516581, -1.0319099825, 1.4298564148], [0, -1.7873659595, -4.9532938458],
    [-1.4529266448, -1.0319099825, -6.0000843539], [1.4529266448, -1.0319099825, -6.0000843539]),
};
const NAMES = { ring: 'three waters in a ring', row: 'three waters in a row', ice: 'three waters as ice holds them' };

// ---- the triples of the command line
const read = (words) => upTo(Math.ceil(words.length / 4), (i) => {
  const [s, ...r] = words.slice(4 * i, 4 * i + 4), place = r.map(Number);
  if (NUCLEI[s] && place.length === 3 && place.every(Number.isFinite)) return [s, ...place];
  console.log(`no nucleus in "${[s, ...r].join(' ')}": a symbol of ${SYMBOLS.join(' ')} and three numbers in bohr`);
  return process.exit(2);
});
let todo = Object.keys(SCENES).map((name) => [NAMES[name], SCENES[name]]);
if (args.length === 1 && SCENES[args[0]]) todo = [[NAMES[args[0]], SCENES[args[0]]]];
else if (args.length) {
  const three = args.join(' ').split('+').map((m) => m.trim().split(/\s+/));
  if (three.length !== 3) { console.log('ring, row or ice; or three molecules, a + between two'); process.exit(2); }
  todo = [['the three molecules', three.map(read)]];
}

// ---- a triple solved. The time is the median of its runs in a quarter of a second, or of its one run.
const solve = (sides) => {
  X.t_init();
  sides.forEach((m, side) => m.forEach(([s, ...r]) => {
    if (X.t_atom(side, ...NUCLEI[s], ...r) < 0) stop(X.t_why());
  }));
  const all = [];
  for (let spent = 0; spent < 0.25; spent += all.at(-1)) {
    const s = performance.now();
    if (X.t_solve() !== 1) stop(X.t_why());
    all.push((performance.now() - s) / 1000);
  }
  return all.sort((p, q) => p - q)[all.length >> 1];
};
const took = (s) => (s < 0.9995 ? `${(1000 * s).toFixed(1)} ms` : `${s.toFixed(2)} s`);
const kj = (x) => { const s = (KJ * x).toFixed(3); return (+s > 0 ? `+${s}` : s).padStart(12); };

solve(todo[0][1]); // a warm start
for (const [name, sides] of todo) {
  const time = solve(sides);
  const adds = (f) => {
    const [a, b, c, ab, ac, bc, abc] = upTo(7, f), pairs = [ab - a - b, bc - b - c, ac - a - c];
    const held = pairs[0] + pairs[1] + pairs[2], all = abc - a - b - c;
    return [...pairs, held, all - held, all];
  };
  const best = adds((i) => X.t_energy(i)), mean = adds((i) => X.t_mean(i));
  // the first nuclei of two molecules, how far apart
  const far = (p, q) => {
    const [[s, ...a], [t, ...b]] = [sides[p][0], sides[q][0]];
    return `${s} to ${t} ${(BOHR * Math.hypot(...a.map((v, i) => v - b[i]))).toFixed(2)} angstrom`;
  };
  console.log(`${name}: ${X.t_atoms()} nuclei, ${X.t_electrons()} electrons, ${X.t_orbitals()} orbitals`);
  const row = (what, i, note = '') => {
    console.log(`  ${what.padEnd(34)}${kj(best[i])}${kj(mean[i])}  ${note}`.trimEnd());
  };
  console.log(`  ${'kJ/mol'.padEnd(34)}${'solved'.padStart(12)}${'mean field'.padStart(12)}`);
  row('the first and the second', 0, far(0, 1));
  row('the second and the third', 1, far(1, 2));
  row('the first and the third', 2, far(0, 2));
  row('the three pairs, added', 3);
  row('what the third adds', 4, `${(100 * best[4] / best[3]).toFixed(0)}% of the pairs' sum`);
  row('the whole, over the three alone', 5);
  console.log(`  the seven energies in ${took(time)}: ${X.t_sweeps()} sweeps of the mean field, ${X.t_turns()} turns `
    + `of the amplitudes, ${X.t_resid().toExponential(1)} left`);
}
