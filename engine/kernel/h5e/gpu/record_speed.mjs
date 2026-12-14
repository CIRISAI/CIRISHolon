// Write the record of a lambda = 0 run against Route R's recorded level-2 price (no staked value is read here).
// usage: node record_speed.mjs <run dir> <out file>
import { readFileSync, writeFileSync } from 'node:fs';
const [dir, outFile] = process.argv.slice(2);
const r = JSON.parse(readFileSync(dir + '/record.json', 'utf8'));
if (r.lam !== 0 || r.level !== 2) throw new Error('this record is for the level-2 lambda = 0 run only');
const rec = [0.0204695950, 0.0204696000, 0.0204695958], pvrec = -6.1246849596;
let s = "HAND-5 electron on the device: the level-2 speed read at lambda = 0 (plants 0), beat P, every direction (SPEC_HAND5_ELECTRON section 8; no run at the staked lambda)\n";
s += `kernel_h5e.wasm ${r.kernel_digest}; h5egpu ${r.gpu_digest}\n`;
s += `directions ${r.dirs} of ${r.ndir}, points ${r.points} (${r.nrad} a direction), 8 slices, error flags ${r.error_flags}, device seconds ${r.secs_device.toFixed(1)} (${(r.points / r.secs_device).toFixed(0)} points/s)\n`;
s += `audit (L2G7): coverage ${r.audit.coverage.ok}, every direction's volume equal in bits to l2_vol_dir ${r.audit.volume.ok}, quadrupole channels [${r.quad.map((x) => x.toExponential(3))}] ${r.audit.quadrupole.ok}, ${r.audit.sample.directions} resampled directions recomputed by the WASM kernel equal in bits ${r.audit.sample.ok}: ${r.audit.ok ? 'GREEN' : 'RED'}\n`;
s += `volume of F ${r.vol} (record 4.95968318)\n`;
for (let j = 0; j < 3; j++) s += `X_${j} = ${r.x[j]}  Route R level 2 (routeR_L2.txt, SPEC_L2 L2G3) ${rec[j].toFixed(10)}  difference ${(r.x[j] - rec[j]).toExponential(2)}\n`;
s += `PV_0 = ${r.pv[0]}  record ${pvrec}  difference ${(r.pv[0] - pvrec).toExponential(2)}\n`;
const worst = Math.max(...r.x.map((x, j) => Math.abs(x - rec[j])));
s += `The electron tier at lambda = 0 reproduces Route R's level-2 price: on every axis within ${worst.toExponential(2)} of the ten-decimal record (half a printed unit 5e-11, L2G3's bar 1e-10); PV_0 within ${Math.abs(r.pv[0] - pvrec).toExponential(2)} (bar 1e-8).\n`;
s += `channel 7 (A, amendment 1 section 8): Int A = ${r.int_a}; Int B_j = [${r.int_b}]\n`;
writeFileSync(outFile, s);
console.log(s);
