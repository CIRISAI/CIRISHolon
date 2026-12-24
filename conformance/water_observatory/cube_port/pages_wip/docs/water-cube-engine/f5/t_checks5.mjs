// Scratch: the scenes' tests on the JavaScript reference.  node t_checks5.mjs <scene> ...
import { bootSheet } from './flow5.mjs';
import { SHEET } from './paths.mjs';
import { FlowModel, ACCOUNTS } from './flow_model.mjs';
import { SCRIPTS, run } from '../../../../../../../engine/kernel/scripts5f.mjs';
import { xCentre } from '../../../../../../../engine/kernel/scenes5f.mjs';
import { CHECKS } from '../../../../../../../engine/kernel/checks5f.mjs';
const ph = bootSheet(SHEET);
let red = 0;
for (const name of process.argv.slice(2)) {
  const K = new FlowModel(ph); const snaps = [], series = []; const t0 = performance.now(); let env = null;
  const view = (F, copy) => { const V = { nx: F.nx, ny: F.ny, nz: F.nz, dx: F.dx, dz: F.dz }; for (const a of ['M', 'T', 'PT', 'XI', 'XV', 'XL', 'ST', 'ICE', 'PX', 'PY', 'PZ']) V[a] = copy ? F[a].slice() : F[a]; return V; };
  run(K, SCRIPTS[name], (label) => { const F = K.F; env = { dx: F.dx, dz: F.dz }; const acc = {}; ACCOUNTS.forEach((n, i) => { acc[n] = K.f_acc(i); });
    snaps.push({ label, time: F.time, ticks: F.ticks, pamb: F.pamb, V: view(F, true), acc, counts: [0, 1, 2, 3, 4].map((i) => Number(K.f_count(i))) }); },
  name.startsWith('wave') ? () => { const F = K.F; series.push([F.time, xCentre(view(F, false))]); } : null);
  console.log(`== ${name}: ${K.F.ticks} ticks, ${((performance.now() - t0) / 1e3).toFixed(1)} s of the host`);
  for (const [what, ok, read] of CHECKS[name](snaps, series, env)) { if (!ok) red++; console.log(`   ${ok ? 'green' : 'RED  '} ${what}: ${read}`); }
}
console.log(red ? `${red} RED` : 'all green'); process.exit(0);
