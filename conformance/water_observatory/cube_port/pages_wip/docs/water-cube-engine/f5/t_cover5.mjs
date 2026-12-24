// Scratch: which rules of the flow the scripts reach. node t_cover5.mjs <script> ...  (prints every counter, by script)
import { bootSheet, coverage, CV } from './flow5.mjs';
import { SHEET } from './paths.mjs';
import { FlowModel } from './flow_model.mjs';
import { SCRIPTS, run } from '../../../../../../../engine/kernel/scripts5f.mjs';
const names = process.argv.slice(2); const ph = bootSheet(SHEET);
const per = {}; const tot = new Float64Array(CV.length);
for (const name of names) { CV.fill(0); const K = new FlowModel(ph); run(K, SCRIPTS[name], () => {}, null); per[name] = Array.from(CV); for (let i = 0; i < CV.length; i++) tot[i] += CV[i];
  console.log(`${name}: ticks ${K.F.ticks} off ${K.F.off} isoFail ${K.F.isoFail} guards ${K.F.guards} bad ${K.F.bad} books ${[0, 1, 2, 3, 4].map((i) => K.f_book(i)).join(' ')}`); }
const cov = coverage();
for (let i = 0; i < cov.length; i++) { if (cov[i][0].startsWith('(no rule')) continue; const hit = names.filter((n) => per[n][i] > 0); console.log(`${tot[i] === 0 ? 'NEVER' : String(tot[i]).padStart(9)}  ${cov[i][0]}${tot[i] === 0 ? '' : '   [' + hit.slice(0, 6).join(' ') + (hit.length > 6 ? ' +' + (hit.length - 6) : '') + ']'}`); }
process.exit(0);
