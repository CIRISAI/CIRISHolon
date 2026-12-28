// The states of the air that the page shows (cube-molecules.js, RANGES.air), run under the law that the page holds:
// every corner, dry, and with as much water as the corner can hold. 512 molecules, PS picoseconds after the settling.
//   heat    the mean of the box's temperature within 2% of the cell's
//   gas     no clump ever holds half the molecules, looked for every 0.1 ps
//   near    no two atoms come nearer than 2 angstrom (the engine stops there)
// The pressure is printed beside the cell's: the box is laid as a thin gas's.
//   node air_runs.mjs --only NAME   one state;   node air_runs.mjs --join F1 F2 …   writes air_runs.txt
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const at = (f) => import(new URL('../../../../docs/water-cube/' + f, import.meta.url)), A5 = await at('cube-atoms.js'), M = await at('cube-molecules.js');
export const PS = 20, ATM = 101325, RUNS = [['208 1', 208, 1, 0], ['300 1', 300, 1, 0.035], ['373 1', 373.15, 1, 1], ['640 1', 640, 1, 0], ['208 100', 208, 100, 0], ['300 100', 300, 100, 0.00035], ['640 100', 640, 100, 0], ['640 100 wet', 640, 100, 0.5], ['208 thin', 208, 0.001, 0], ['640 thin', 640, 0.001, 0.5]];
const a = process.argv.slice(2);
if (a[0] === '--only') {
  const [name, T, p, xw] = RUNS.find(([n]) => n === a[1]); let text;
  try { const { A, settle } = A5.begin(M.startOf('air', { T, p: p * ATM, xw })); A.step(settle); let most = 0, t = 0, q = 0, n = 0;
    for (let i = 0; i < PS / A.dt; i += 50) { A.step(50); A.centre(); most = Math.max(most, A5.groups(A, 3.5).largest); t += A.temperature(); q += A.pressure(); n++; } t /= n; q /= n;
    text = `${most < 0.5 && Math.abs(t / T - 1) < 0.02 ? 'ok  ' : 'MISS'}  ${name}: ${T} K under ${p} atm, water ${Number((100 * xw).toPrecision(3))}% of the molecules, ${PS} ps; heat ${t.toFixed(1)} K; the largest clump held ${Math.round(most * A.nm)} of ${A.nm} molecules; pressure ${(q * 1e5 / ATM).toPrecision(3)} atm`;
  } catch (e) { text = `MISS  ${name}: ${e.message}`; }
  console.log(text);
} else if (a[0] === '--join') { const l = a.slice(1).map((f) => readFileSync(f, 'utf8').trim()); writeFileSync(fileURLToPath(new URL('air_runs.txt', import.meta.url)), l.join('\n') + '\n'); console.log(l.join('\n')); process.exit(l.length === RUNS.length && l.every((x) => x.startsWith('ok')) ? 0 : 1); }
