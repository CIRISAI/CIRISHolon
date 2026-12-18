// The record of gate G-W1's electron clause (HAND5_STAKE section 3): delta_f(0) at level 3 against 0.0205139 within b / 3,
// with Route R's level-3 record beside it and P-W9b's expected number (amendment 1 section 8), written before the plant runs.
// usage: node record_gw1.mjs <runs dir> <out file>
import { readFileSync, writeFileSync } from 'node:fs';
const [R, outFile] = process.argv.slice(2);
const r3 = JSON.parse(readFileSync(R + '/L3_lam0/record.json', 'utf8'));
const r2 = JSON.parse(readFileSync(R + '/L2_lam0/record.json', 'utf8'));
if (r3.lam !== 0 || r3.level !== 3 || r3.plants !== 0) throw new Error('not the lambda = 0 level-3 run');
const anchor = 0.0205139, b = 2e-5, bar = b / 3, rec3 = [0.0205132497, 0.0205132448, 0.0205132440], pv3 = -6.1355135115;
const tp3 = (2 * Math.PI) ** 3;
let s = 'HAND-5 stake, gate G-W1, the electron clause: |delta_f(0) - 0.0205139| <= b / 3 = 6.667e-6 (b = 2e-5): Route R on the four-band carrier at lambda = 0, level 3, read on the device (SPEC_HAND5_ELECTRON with amendments 1 and 2)\n';
s += `kernel_h5e.wasm ${r3.kernel_digest}; h5egpu ${r3.gpu_digest}\n`;
s += `level 3: ${r3.dirs} of ${r3.ndir} directions, ${r3.points} points, 32 slices, error flags ${r3.error_flags}, device seconds ${r3.secs_device.toFixed(1)}; slice 30 ran slow (2,611.5 points/s, 723 s, flags 0: the card paused hot); the other slices 9,900 to 52,300 points/s\n`;
s += `audit (L2G7): coverage, every direction's volume against l2_vol_dir, quadrupole [${r3.quad.map((x) => x.toExponential(2))}], ${r3.audit.sample.directions} resampled directions recomputed by the WASM kernel: ${r3.audit.ok ? 'GREEN' : 'RED'}; volume of F ${r3.vol}\n`;
for (let j = 0; j < 3; j++) s += `X_${j}(level 3) = ${r3.x[j]}   Route R's level-3 record ${rec3[j].toFixed(10)}   difference ${(r3.x[j] - rec3[j]).toExponential(2)}\n`;
s += `PV_0 = ${r3.pv[0]}   record ${pv3}   difference ${(r3.pv[0] - pv3).toExponential(2)}\n`;
const d = r3.x_mean - anchor;
s += `delta_f(0) = the axis mean ${r3.x_mean}; |delta_f(0) - 0.0205139| = ${Math.abs(d).toExponential(3)} against b / 3 = ${bar.toExponential(3)}: ${Math.abs(d) <= bar ? 'GREEN' : 'RED'} (${(Math.abs(d) / bar).toFixed(4)} of the bound)\n`;
s += `the axes at level 3: max - min of X_j = ${(Math.max(...r3.x) - Math.min(...r3.x)).toExponential(2)}\n`;
s += `level 2 beside it (ELECTRON_L2_lam0_speed.txt): delta_f = ${r2.x_mean}; |level 3 - level 2| = ${Math.abs(r3.x_mean - r2.x_mean).toExponential(2)} (the record's step from 2 to 3: 4.4e-5)\n`;
const exp = r3.int_b.map((x) => (2 * Math.abs(x)) / tp3);
s += `P-W9b, its expected number written before the plant runs (amendment 1 section 8): |X(P-W9b) - X(lambda = 0)| = 2 (2 pi)^-3 |Int B_j| = [${exp.map((x) => x.toFixed(6))}], from Int B_j = tot_j - tot_7 = [${r3.int_b}]\n`;
writeFileSync(outFile, s);
console.log(s);
