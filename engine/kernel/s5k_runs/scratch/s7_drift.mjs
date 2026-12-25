// Scratch: the step's own energy drift at constant energy against the time step.
//   node s7_drift.mjs <scene> <T> <ps> <dt1> <dt2> ...
import { open } from './klib.mjs';
const scene = +process.argv[2], T = +process.argv[3], ps = +process.argv[4], dts = process.argv.slice(5).map(Number);
for (const dt of dts) {
  const S = open(scene), { X, n } = S;
  X.m_set_bath(1, T, 0.5); X.m_advance(scene === 6 ? 1200 : 8000);
  const ns = Math.round(ps / dt), CH = 40, pts = [];
  for (let k = 0; k < ns; k += CH) { X.m_run(dt, 1e30, CH); pts.push([(k + CH) * dt, X.m_e_pot() + X.m_e_kin()]); }
  let sx = 0, sy = 0, sxx = 0, sxy = 0; for (const [x, y] of pts) { sx += x; sy += y; sxx += x * x; sxy += x * y; } const c = pts.length, b = (c * sxy - sx * sy) / (c * sxx - sx * sx);
  console.log(`scene ${scene} n ${n} dt ${dt}: energy slope ${b.toFixed(4)} kJ/mol/ps = ${(b / n).toFixed(6)} a molecule (${(b / n / 0.088).toFixed(4)} K/ps); T at the end ${X.m_temp().toFixed(1)}`);
}
process.exit(0);
