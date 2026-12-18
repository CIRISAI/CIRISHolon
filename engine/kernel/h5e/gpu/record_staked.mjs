// The record of the staked read (HAND5_STAKE sections 3 and 6, the electron's side): delta_f(1) at levels 3 and 4 on the
// device, gate G-W5's electron clause (|X_4 - X_3| < b / 3) and G-W7's (the three axes within b / 3), the audit. No d is
// formed and no outcome named: light's side is another agent's, the outcome the lead session's.
// usage: node record_staked.mjs <runs dir> <out file> [lam (default 1)] [tag]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const [R, outFile, lamArg, tagArg] = process.argv.slice(2);
const tag = tagArg ?? '';
const lam = lamArg ?? '1';
const bar = 2e-5 / 3;
const get = (lv) => { const f = `${R}/L${lv}_lam${lam}${tag}/record.json`; return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null; };
const r3 = get(3), r4 = get(4);
let s = `HAND-5, the electron's deficit delta_f at lambda = ${lam} on the four-band carrier (Route R, readout Q, SPEC_HAND5_ELECTRON with amendments 1 and 2), on the device${tag ? ` (run tag ${tag}: HAND-8's mass form, SPEC_HAND8_MASS)` : ''}\n`;
for (const [lv, r] of [[3, r3], [4, r4]]) {
  if (!r) { s += `level ${lv}: not yet run\n`; continue; }
  if (String(r.lam) !== String(Number(lam)) || r.plants !== 0 || r.level !== lv) throw new Error('wrong run at level ' + lv);
  const spread = Math.max(...r.x) - Math.min(...r.x);
  if (tag) s += `level ${lv}: form ${r.form}, kernel file ${r.wasm}\n`;
  s += `level ${lv}: X_j = [${r.x}], delta_f = ${r.x_mean}; ${r.points} points, ${r.dirs} directions, flags ${r.error_flags}, audit ${r.audit && r.audit.ok ? 'GREEN' : 'RED'} (${r.audit ? r.audit.sample.directions : 0} resampled directions equal in bits), device seconds ${r.secs_device.toFixed(1)}; kernel ${r.kernel_digest.slice(0, 8)}, device ${r.gpu_digest.slice(0, 8)}\n`;
  s += `  G-W7 (electron): the three axes, max - min = ${spread.toExponential(3)} against b / 3 = ${bar.toExponential(3)}: ${spread <= bar ? 'GREEN' : 'RED'}; quadrupole [${r.quad.map((x) => x.toExponential(2))}]; volume of F ${r.vol}\n`;
}
if (r3 && r4) {
  const step = r4.x_mean - r3.x_mean;
  const steps = r4.x.map((x, j) => x - r3.x[j]);
  s += `G-W5 (electron): |X_4 - X_3| = ${Math.abs(step).toExponential(3)} (axes [${steps.map((x) => x.toExponential(3))}]) against b / 3 = ${bar.toExponential(3)}: ${Math.abs(step) < bar && steps.every((x) => Math.abs(x) < bar) ? 'GREEN' : 'RED'}\n`;
  s += `delta_f(${lam}) = ${r4.x_mean} (level 4), its error the level step ${Math.abs(step).toExponential(3)}\n`;
}
writeFileSync(outFile, s);
console.log(s);
