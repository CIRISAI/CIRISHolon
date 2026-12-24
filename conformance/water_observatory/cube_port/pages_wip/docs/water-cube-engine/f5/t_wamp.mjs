import { bootSheet } from './flow5.mjs';
import { SHEET } from './paths.mjs';
import { FlowModel } from './flow_model.mjs';
import { SCRIPTS, run, G0 } from '../../../../../../../engine/kernel/scripts5f.mjs';
import { xCentre, sloshPeriod, periods } from '../../../../../../../engine/kernel/scenes5f.mjs';
const ph = bootSheet(SHEET);
for (const name of process.argv.slice(2)) {
  const K = new FlowModel(ph); const series = [];
  const view = (F) => ({ nx: F.nx, ny: F.ny, nz: F.nz, dx: F.dx, dz: F.dz, M: F.M, T: F.T, PT: F.PT, XI: F.XI, XV: F.XV, ST: F.ST, ICE: F.ICE });
  run(K, SCRIPTS[name], () => {}, () => { const F = K.F; series.push([F.time, xCentre(view(F))]); });
  const F = K.F, T0 = sloshPeriod(F.nx * F.dx, 0.5 * F.nz * F.dz, G0); const L = F.nx * F.dx, H = 0.5 * F.nz * F.dz;
  const xeq = 0.5 / G0 * L * L / (12 * H), th = 2 * Math.PI * 8 / T0, pred = xeq * (96 / Math.PI ** 4) * Math.sqrt(2 * (1 - Math.cos(th)));
  const amps = []; for (let w = 8; w + T0 <= 300; w += T0) { let a = 0; for (const [t, x] of series) if (t >= w && t < w + T0 && Math.abs(x) > a) a = Math.abs(x); amps.push(a); }
  console.log(name, 'theory period', T0.toFixed(3), 'tilt', xeq.toFixed(3), 'predicted swing', pred.toFixed(3), 'swing by period', amps.map((a) => a.toFixed(3)).join(' '), 'last/first', (amps[amps.length - 1] / amps[0]).toFixed(4));
}
process.exit(0);
