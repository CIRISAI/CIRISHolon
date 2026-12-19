#!/usr/bin/env node
// B16a CONE-WITHIN, gate G5: reads the `#check` output of named instances and reports, for each, the type S
// its matrices are indexed by and the number of members of S. 0 members is vacuous.
// Usage: node work_count.mjs <file holding the output of `lake env lean <a file of #check lines>`>
// Exit 0 when every instance has 1 or more members; exit 3 when one has 0 (vacuous); exit 2 when unreadable.
import { readFileSync } from 'node:fs';

const text = readFileSync(process.argv[2], 'utf8');
// A #check record starts at column 0 with a name and runs until the next such line.
const records = [];
for (const line of text.split('\n')) {
  if (/^[A-Za-z_][\w.']* (:|\(|\{|\[)/.test(line)) records.push(line);
  else if (records.length && /^\s/.test(line)) records[records.length - 1] += ' ' + line.trim();
}
function members(S) {
  let m;
  if ((m = /^Fin (\d+)$/.exec(S))) return Number(m[1]);
  if (S === 'Empty' || S === 'PEmpty' || S === 'False') return 0;
  if (S === 'Unit' || S === 'PUnit') return 1;
  if (S === 'Bool') return 2;
  return null;
}
let worst = 0;
if (records.length === 0) { console.log('work_count: no #check record found'); process.exit(2); }
for (const r of records) {
  const name = r.split(/[ (]/)[0];
  const m = /\(D : (.+?) → Matrix \(Fin 3\) \(Fin 3\) ℝ\)/.exec(r);
  if (!m) { console.log(`${name}: S not readable (no binder "(D : S → Matrix (Fin 3) (Fin 3) ℝ)")`); worst = Math.max(worst, 2); continue; }
  const n = members(m[1]);
  if (n === null) { console.log(`${name}: S = ${m[1]}, members not countable by this script`); worst = Math.max(worst, 2); continue; }
  console.log(`${name}: S = ${m[1]}, members = ${n}${n === 0 ? ', VACUOUS' : ''}`);
  if (n === 0) worst = Math.max(worst, 3);
}
process.exit(worst);
