// Water in a wide space, solved by the kernel: one molecule's shape, dipole and bending beside S4e's and real
// water's, one hydrogen bond, a ring of three, and the time each took (briefs/WIDE.md, part 1).
// usage: node wide4b.mjs                 the molecule, the bond, the ring
//        node wide4b.mjs molecule | bond | ring     one of them; the last two begin with the molecule's shape
//        --kernel path                   another build of the module
// The space is aug-cc-pVDZ, 41 functions a water, each oxygen's 1s frozen. The molecule and the bond are solved by
// CCSD(T), the ring by CCSD. The bond is the record's, two oxygens 2.9 angstrom apart; its waters and the ring's keep
// their oxygens, bisectors and planes and take the shape found here. Real water's numbers are read by this print
// alone: the kernel has none of them. Times are this process's own, seconds by the clock.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOHR, DEBYE, H, KJ, O, gainBy, laid, lay, levels, load, nuclei, pairBy, shape, thirdBy, upTo,
  waters } from './run4b.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), k = args.indexOf('--kernel');
const X = load(k < 0 ? join(here, 'kernel_s4b.wasm') : args.splice(k, 2)[1]), what = args[0] ?? 'all';
if (!['all', 'molecule', 'bond', 'ring'].includes(what)) {
  console.log(`"${what}" is none of molecule, bond, ring`);
  process.exit(2);
}
const WHY = { 1: 'the words do not close to such a nucleus', 2: 'neither hydrogen nor oxygen', 3: 'no such side',
  4: 'a place that is no number, or a nucleus within 0.01 bohr of another', 5: 'no electron',
  7: 'the functions are not independent', 9: 'the steps do not end in a shape', 11: 'past a limit',
  12: 'the mean field does not settle', 13: 'the amplitudes do not settle' };
const stop = (why) => { console.log(`refused, code ${why}: ${WHY[why]}`); process.exit(1); };
const timed = (f) => {
  const start = performance.now();
  if (f() !== 1) stop(X.p_why());
  return `${((performance.now() - start) / 1000).toFixed(1)} s`;
};
const row = (name, ...cells) => console.log(`${name.padEnd(34)}${cells.map((c) => String(c).padStart(14)).join('')}`);

// ---- the molecule. S4e's shape and dipole are kernel_s4e.wasm's; the bending in S4e's space is this module's.
const angle = ([x, z]) => Math.atan2(x, z) * 360 / Math.PI;
const molecule = (basis) => {
  X.b_basis(basis);
  X.e_init();
  const time = timed(() => X.e_bent(...O, ...H, 1.5, 1));
  return { arm: [X.e_arm_x(), X.e_arm_z()], r: upTo(7, (i) => X.b_response(i)), q: X.e_charge(), solves: X.e_solves(),
    level: levels(X, 1)[0], time };
};
const small = molecule(0), wide = molecule(1), E = load(join(here, 'kernel_s4e.wasm'));
E.e_init();
if (E.e_bent(...O, ...H, 1.5, 1) !== 1) stop(E.e_why());
const exact = [E.e_arm_x(), E.e_arm_z()], mean = (r) => (r[1] + r[2] + r[3]) / 3;
console.log(`one water: ${wide.solves} solves of its electrons, ${wide.time}`);
row('', 'S4e, STO-3G', 'aug-cc-pVDZ', 'real water');
row('the arm, bohr', Math.hypot(...exact).toFixed(4), Math.hypot(...wide.arm).toFixed(4), '1.8088');
row('the angle, degrees', angle(exact).toFixed(2), angle(wide.arm).toFixed(2), '104.52');
row('the dipole, D', (DEBYE * E.e_dipole(2)).toFixed(3), (DEBYE * wide.r[0]).toFixed(3), '1.855');
row('the charge of a hydrogen, e', E.e_charge().toFixed(4), wide.q.toFixed(4));
row('the bending, bohr^3', mean(small.r).toFixed(2), mean(wide.r).toFixed(2), '9.63, 9.83');
[['across the arms, x', 1], ['out of the plane, y', 2], ['along the bisector, z', 3]].forEach(([name, i]) => {
  row(`  ${name}`, small.r[i].toFixed(2), wide.r[i].toFixed(2));
});
[['the mean field, hartree', 0], ['second order', 1], ['CCSD', 2], ['CCSD(T)', 3]].forEach(([name, i]) => {
  row(name, small.level[i].toFixed(6), wide.level[i].toFixed(6));
});
row('  exact, S4e', E.e_energy().toFixed(6));

// ---- the molecules of a scene at the new shape
const place = (list) => waters(list).map((w) => nuclei(laid(w, wide.arm)));
// how far the oxygens of the first two stand apart, in angstrom
const angstrom = ([[p], [q]]) => (BOHR * Math.hypot(...[2, 3, 4].map((c) => p[c] - q[c]))).toFixed(2);
const kj = (v) => (KJ * v).toFixed(2);
X.b_basis(1);
if (what === 'all' || what === 'bond') {
  const bond = place([0, 0, 0, 0, 0, 1.94357384, 1.9300704789, 0, -0.2287077129, 0, 0, 5.4802057614, 1.4529262884, 0,
    6.7711296445, -1.4529262884, 0, 6.7711296445]);
  lay(X, 'p', bond);
  const time = timed(() => X.p_solve(4)), l = levels(X, 5), pair = pairBy(l), gain = gainBy(l);
  console.log(`\none hydrogen bond, oxygens ${angstrom(bond)} angstrom apart, waters of ${shape(wide.arm)}: `
    + `${X.e_orbitals()} functions, five solves, ${time}`);
  row('kJ/mol', 'the pair', 'the gain', 'less the gain');
  ['the mean field', 'second order', 'CCSD', 'CCSD(T)'].forEach((name, i) => {
    row(name, kj(pair[i]), kj(gain[i]), kj(pair[i] + gain[i]));
  });
  console.log('the gain is what the two waters win alone by standing in each other\'s functions; it is in the pair');
}
if (what === 'all' || what === 'ring') {
  // each a third of a turn about z from the one before, one arm of each along the ring
  const turn = ([x, y, z]) => [-0.5 * x - Math.sqrt(0.75) * y, Math.sqrt(0.75) * x - 0.5 * y, z];
  const [one] = waters([3.175, 0, 0, 2.2, 1.68, 0, 4.2, 0.4, 1.6]), two = one.map(turn), three = two.map(turn);
  const ring = place([one, two, three].flat(2));
  lay(X, 't', ring);
  const time = timed(() => X.t_solve()), l = levels(X, 7), third = thirdBy(l);
  const pairs = upTo(3, (i) => l[3][i] + l[4][i] + l[5][i] - 2 * (l[0][i] + l[1][i] + l[2][i]));
  console.log(`\nthree waters in a ring, oxygens ${angstrom(ring)} angstrom apart: ${X.e_orbitals()} `
    + `functions, seven solves, ${time}`);
  row('kJ/mol', 'three pairs', 'the third', 'all three');
  ['the mean field', 'second order', 'CCSD'].forEach((name, i) => {
    row(name, kj(pairs[i]), kj(third[i]), kj(pairs[i] + third[i]));
  });
}
