// Scratch: the 144-molecule film cooled to T; energy and how far a molecule moves.
//   node s3_cold.mjs <T> <ps of bath> <ps measured>
import { open, wrap } from './klib.mjs';
const T = +process.argv[2], pb = +(process.argv[3] || 40), pm = +(process.argv[4] || 40);
const S = open(1), { X, n, L } = S;
X.m_set_bath(1, T, 0.5);
const nb = Math.round(pb / 0.0025), nm = Math.round(pm / 0.0025);
for (let k = 0; k < nb; k += 400) X.m_advance(400);
const o0 = []; for (let m = 0; m < n; m++) o0.push([S.pos(m, 0, 0), S.pos(m, 0, 1), S.pos(m, 0, 2)]);
let sE = 0, sP = 0, sT = 0, c = 0; const msd = [];
for (let k = 0; k < nm; k += 400) {
  X.m_advance(400);
  sE += X.m_e_pot() + X.m_e_kin(); sP += X.m_e_pot(); sT += X.m_temp(); c++;
  let q = 0, qxy = 0; for (let m = 0; m < n; m++) { const dx = S.pos(m, 0, 0) - o0[m][0], dy = S.pos(m, 0, 1) - o0[m][1], dz = S.pos(m, 0, 2) - o0[m][2]; q += dx * dx + dy * dy + dz * dz; qxy += dx * dx + dy * dy; }
  msd.push([(k + 400) * 0.0025, q / n, qxy / n]);
}
const h = msd[Math.floor(msd.length / 2) - 1], e = msd[msd.length - 1];
const Dxy = (e[2] - h[2]) / (4 * (e[0] - h[0]));
// the film's span in z
let zmin = Infinity, zmax = -Infinity; for (let m = 0; m < n; m++) { const z = S.pos(m, 0, 2); zmin = Math.min(zmin, z); zmax = Math.max(zmax, z); }
console.log(`T ${T}: <T> ${(sT / c).toFixed(1)} K, <E>/n ${(sE / c / n).toFixed(3)}, <epot>/n ${(sP / c / n).toFixed(3)} kJ/mol; msd ${e[1].toFixed(2)} A^2 in ${e[0].toFixed(0)} ps; D in the plane ${Dxy.toFixed(4)} A^2/ps; z of oxygens ${zmin.toFixed(1)} to ${zmax.toFixed(1)}`);
process.exit(0);
