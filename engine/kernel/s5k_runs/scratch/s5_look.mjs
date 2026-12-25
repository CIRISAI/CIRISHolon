// Scratch: look at the kernel's ice slab after a run: neighbours, layers, order by layer.
//   node s5_look.mjs <a> <reps> <T list, comma> <ps each>
import { iceSlab, fromSites } from './ice.mjs';
const a = +process.argv[2], REPS = process.argv[3].split(',').map(Number), Ts = process.argv[4].split(',').map(Number), ps = +process.argv[5];
const S = iceSlab({ a, reps: REPS }), { X, n, L } = S;
function look(tag) {
  const O = []; for (let m = 0; m < n; m++) O.push([S.pos(m, 0, 0), S.pos(m, 0, 1), S.pos(m, 0, 2)]);
  const hist = [0, 0, 0, 0, 0, 0, 0, 0]; let sumd = 0, cnt = 0; const nb = new Int32Array(n);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { let dx = O[i][0] - O[j][0], dy = O[i][1] - O[j][1]; const dz = O[i][2] - O[j][2]; dx -= L * Math.round(dx / L); dy -= L * Math.round(dy / L); const r2 = dx * dx + dy * dy + dz * dz; if (r2 < 3.3 * 3.3) { nb[i]++; nb[j]++; sumd += Math.sqrt(r2); cnt++; } }
  for (let i = 0; i < n; i++) hist[Math.min(nb[i], 7)]++;
  // by layer in z (the start's sites give each molecule's layer): order along x and the share with four neighbours
  const zs = S.site0.map((p) => p[2]), zmin = Math.min(...zs), cc = S.thick / (REPS[2] - 1 + 15 / 16 - 1 / 16) ; const layers = new Map();
  for (let m = 0; m < n; m++) { const l = Math.round((zs[m] - zmin) / (a * Math.sqrt(8 / 3) / 4) * 1) ; if (!layers.has(l)) layers.set(l, []); layers.get(l).push(m); }
  const ax = L / REPS[0]; const rows = [];
  for (const l of [...layers.keys()].sort((p, q) => p - q)) { const ms = layers.get(l); let re = 0, im = 0, four = 0, z = 0; for (const m of ms) { const ph = 4 * Math.PI * O[m][0] / ax; re += Math.cos(ph); im += Math.sin(ph); if (nb[m] === 4) four++; z += O[m][2]; } rows.push(`${l}:${ms.length}:z${(z / ms.length).toFixed(1)}:o${(Math.hypot(re, im) / ms.length).toFixed(2)}:f${(four / ms.length).toFixed(2)}`); }
  const f = fromSites(S);
  console.log(`${tag}: T ${X.m_temp().toFixed(1)}, E/n ${((X.m_e_pot() + X.m_e_kin()) / n).toFixed(3)}; neighbours within 3.3 A: ${hist.join(' ')}; mean bond ${(sumd / cnt).toFixed(3)} A; order ${f.order.toFixed(3)}, from sites ${f.msd.toFixed(3)}, stretch ${(100 * f.stretch).toFixed(2)}%`);
  console.log('  layers ' + rows.join(' '));
}
look('start');
for (const T of Ts) {
  X.m_set_bath(1, T, 0.5);
  const nb = Math.round(ps / 0.0025); let sE = 0, c = 0;
  for (let k = 0; k < nb; k += 200) { X.m_advance(200); if (k >= nb / 2) { sE += X.m_e_pot() + X.m_e_kin(); c++; } }
  look(`after ${ps} ps at ${T} K (<E>/n ${(sE / c / n).toFixed(3)})`);
}
process.exit(0);
