// The record of plants P-W9a and P-W9b (HAND5_AMEND1 section 2): each must turn G-W1's electron clause red,
// |delta_f(0) - 0.0205139| > b / 3 = 6.667e-6, at lambda = 0, level 3; P-W9b beside its expected number (written before
// the run in ELECTRON_GW1_lam0_L3.txt). Exits 0 when both are caught, 1 otherwise.
// usage: node record_pw9.mjs <runs dir> <out file>
import { readFileSync, writeFileSync } from 'node:fs';
const [R, outFile] = process.argv.slice(2);
const anchor = 0.0205139, bar = 2e-5 / 3, tp3 = (2 * Math.PI) ** 3;
const base = JSON.parse(readFileSync(R + '/L3_lam0/record.json', 'utf8'));
let s = 'HAND-5 plants P-W9a and P-W9b at lambda = 0, level 3, on the device: each must turn the G-W1 electron clause red (|delta_f(0) - 0.0205139| > b / 3 = 6.667e-6)\n';
let ok = true;
for (const [name, dir, bit] of [['P-W9a', 'L3_lam0_PW9A', 1], ['P-W9b', 'L3_lam0_PW9B', 2]]) {
  const r = JSON.parse(readFileSync(`${R}/${dir}/record.json`, 'utf8'));
  if (r.lam !== 0 || r.level !== 3 || r.plants !== bit) throw new Error('wrong run ' + dir);
  const d = Math.abs(r.x_mean - anchor);
  const caught = d > bar && !r.void;
  ok &&= caught;
  s += `${name} (plants 0x0${bit}): X_j = [${r.x}], delta_f = ${r.x_mean}; |delta_f - 0.0205139| = ${d.toExponential(4)} = ${(d / bar).toFixed(1)} b/3: ${caught ? 'CAUGHT' : 'MISSED'}; ${r.points} points, flags ${r.error_flags}, audit ${r.audit && r.audit.ok ? 'green' : 'RED'}, device seconds ${r.secs_device.toFixed(1)}\n`;
  if (name === 'P-W9b') {
    const exp = base.int_b.map((x) => (2 * Math.abs(x)) / tp3);
    s += `  P-W9b against its expected number: X(P-W9b) - X(lambda = 0) = [${r.x.map((x, j) => (x - base.x[j]).toFixed(6))}], expected magnitude [${exp.map((x) => x.toFixed(6))}]\n`;
  }
}
s += ok ? 'Both plants CAUGHT.\n' : 'A plant is MISSED: the staked read does not run.\n';
writeFileSync(outFile, s);
console.log(s);
process.exit(ok ? 0 : 1);
