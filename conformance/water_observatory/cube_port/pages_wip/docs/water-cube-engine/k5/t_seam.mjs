// Scratch: the pressure's step across the dense side of every vapour lens, at the side's middle, by band of temperature.
import { readFileSync } from 'node:fs';
import { pack, Phases } from './phases_model.mjs';
const S = JSON.parse(readFileSync(process.argv[2] || 'sheet5.json', 'utf8')); const M = new Phases(); M.boot(pack(S)); const { ne, EN, EK, EA, NV, NT, NP } = M;
const bands = [200, 230, 273.16, 300, 373.15, 473, 573, 640, 647.1], W = bands.map(() => [0, 0, 0]);
for (let e = 0; e < ne; e++) { if (EK[e] !== 1 || EA[e] !== 0) continue; const a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3];
  const pl = (0.5 * NP[a] * NV[a] + 0.5 * NP[b] * NV[b]) / (0.5 * NV[a] + 0.5 * NV[b]), pu = 0.5 * NP[d] + 0.5 * NP[c], g = Math.abs(pu - pl) / pu, T = 0.5 * (NT[a] + NT[b]);
  let k = 0; while (k + 1 < bands.length && T >= bands[k + 1]) k++; W[k][0]++; if (g > W[k][1]) { W[k][1] = g; W[k][2] = T; } }
bands.forEach((b, k) => { if (W[k][0]) console.log(`from ${b} K: ${W[k][0]} lenses, worst step ${W[k][1].toExponential(2)} of the pressure (at ${W[k][2].toFixed(2)} K)`); });
