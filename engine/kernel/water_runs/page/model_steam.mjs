// The model's steam at the own water's weights. The kernel's own water boils at a lower heat than real water, so its
// steam is heavier than real water's at the same heat. Where that steam is too thin for the kernel's box the page
// shows the model (cube-atoms.js, TIP4P/2005) at the own steam's weight, 5% over its line beside its liquid. These runs
// say that the model stays a gas there: 512 molecules, PS picoseconds after the settling, the largest clump looked for
// every 0.1 ps (bar: it never holds half the molecules, the rule of cube-molecules.js, RANGES).
//   node model_steam.mjs --only T     one state, printed;   node model_steam.mjs --join F1 F2 …   writes model_steam.txt
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const A5 = await import(new URL('../../../../docs/water-cube/cube-atoms.js', import.meta.url)), M = await import(new URL('../../../../docs/water-cube/cube-molecules.js', import.meta.url));
const a = process.argv.slice(2), PS = 40, line = M.RANGES.ownSteam.line;
export const HEATS = [250, 300, 350, 366, 400, 450, 475, line[line.length - 1][0] - 3];
if (a[0] === '--only') {
  const T = Number(a[1]), rho = M.steamMost(T, true), { A, settle } = A5.begin({ phase: 'steam', T, rho, seed: 1 }); A.step(settle); let most = 0, alone = 0, n = 0;
  for (let t = 0; t < PS / A.dt; t += 50) { A.step(50); A.centre(); const g = A5.groups(A, 3.5); most = Math.max(most, g.largest); alone += g.alone; n++; }
  console.log(`${most < 0.5 ? 'ok  ' : 'MISS'}  ${T} K, ${rho.toPrecision(3)} kg/m3, ${PS} ps: the largest clump held ${Math.round(most * A.nm)} of ${A.nm} molecules, and ${(100 * alone / n).toFixed(0)}% flew alone`);
} else if (a[0] === '--join') { const l = a.slice(1).map((f) => readFileSync(f, 'utf8').trim()).sort((x, y) => parseFloat(x.slice(6)) - parseFloat(y.slice(6))); writeFileSync(fileURLToPath(new URL('model_steam.txt', import.meta.url)), l.join('\n') + '\n'); console.log(l.join('\n')); process.exit(l.every((x) => x.startsWith('ok')) ? 0 : 1); }
