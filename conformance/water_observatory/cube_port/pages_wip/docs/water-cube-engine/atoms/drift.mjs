// The molecule engine with its thermostat off: does the energy hold?
//   node drift.mjs '<start as JSON>' [step, ps] [picoseconds]
// The start is what the page hands the engine (run_start.mjs). The engine settles for 1 ps at its temperature, the
// thermostat is switched off, and the sum of the energy of position and the energy of motion is read 20 times. A
// line a reading: how far the sum is from its start, in kJ/mol of the whole box and as a share of the energy of
// motion at the start, and the temperature.
import fs from 'node:fs';
const here = (p) => new URL(p, import.meta.url);
const M = await import(here('../../../../../../../docs/water-cube/cube-atoms.js').href);
const d = JSON.parse(process.argv[2]), dt = Number(process.argv[3] || M.DT), ps = Number(process.argv[4] || 4);
d.energies = true; d.settle = 0;
const liquid = d.phase === 'water' ? fs.readFileSync(here('../../../../../../../docs/water-cube/water300.bin')) : null;
const { A } = M.begin(d, liquid);
A.step(500); A.thermostat = false; A.dt = dt; A.forces();
const n = Math.round(ps / dt / 20), E0 = A.total(), K0 = A.kinetic(), t0 = A.time; let worst = 0;
console.log('start', JSON.stringify(d), '| molecules', A.nm, '| step', dt, 'ps | thermostat off after 1 ps | energy of motion', K0.toFixed(2), 'kJ/mol of the box | T', A.temperature().toFixed(1), 'K');
for (let k = 1; k <= 20; k++) { A.step(n); const dE = A.total() - E0; worst = Math.max(worst, Math.abs(dE / K0));
  console.log('t', (A.time - t0).toFixed(2), 'ps | sum less its start', dE.toFixed(3), 'kJ/mol |', (100 * dE / K0).toFixed(4) + '% of the energy of motion | T', A.temperature().toFixed(1), 'K'); }
console.log('end | the sum stayed within', (100 * worst).toFixed(4) + '% of the energy of motion through', ps, 'ps');
process.exit(0);
