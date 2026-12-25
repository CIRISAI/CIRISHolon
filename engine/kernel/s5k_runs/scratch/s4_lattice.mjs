// Scratch: energy of the kernel's ice slab against the lattice's a at a low temperature.
//   node s4_lattice.mjs <T> <ps> <a1> <a2> ...
import { iceSlab, fromSites } from './ice.mjs';
const T = +process.argv[2], ps = +process.argv[3], REPS = process.argv[4].split(',').map(Number), as = process.argv.slice(5).map(Number);
for (const a of as) {
  const S = iceSlab({ a, reps: REPS }), { X, n } = S;
  X.m_set_bath(1, T, 0.5);
  const nb = Math.round(ps / 0.0025);
  for (let k = 0; k < nb; k += 400) X.m_advance(400);
  let sE = 0, sP = 0, sT = 0, c = 0;
  for (let k = 0; k < nb; k += 100) { X.m_advance(100); sE += X.m_e_pot() + X.m_e_kin(); sP += X.m_e_pot(); sT += X.m_temp(); c++; }
  const f = fromSites(S);
  // the slab's thickness now: z of the oxygens, the 5th and 95th of a hundred
  const z = []; for (let m = 0; m < n; m++) z.push(S.pos(m, 0, 2)); z.sort((p, q) => p - q);
  console.log(`a ${a.toFixed(3)} side ${S.L.toFixed(3)} n ${n}: <T> ${(sT / c).toFixed(1)}, <E>/n ${(sE / c / n).toFixed(4)}, <epot>/n ${(sP / c / n).toFixed(4)} kJ/mol; from sites ${f.msd.toFixed(3)} A^2, ${f.far} past 1.5 A, stretch in z ${(100 * f.stretch).toFixed(2)}%, order ${f.order.toFixed(3)}; z ${z[0].toFixed(2)} to ${z[n - 1].toFixed(2)} (start thickness ${S.thick.toFixed(2)})`);
}
process.exit(0);
