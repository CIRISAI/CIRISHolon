// Which of the twenty staked inputs are one start with the walkers relabelled, and whether their values agree exactly.
// Read after the run; no rule uses it. From conformance/unify/a9b_encounter2/: node same_starts.mjs > logs/same_starts.txt
import fs from 'node:fs';
const inputs = fs.readFileSync('run1/inputs.txt', 'utf8').trim().split(/\r?\n/).map((l) => l.split(','));
const cert = new Map(fs.readFileSync('run1/cert.csv', 'utf8').trim().split(/\r?\n/).slice(1).map((l) => { const q = l.replaceAll('"', '').split(','), r = q.splice(-3); return [q.join(','), r]; }));
const PERMS = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
const start = (q, p) => p.map((i) => q[2 * i - 1] + q[2 * i]).join(' '); // a line: number, then mode and spin of walkers 1, 2, 3
if (inputs.length !== 20 || inputs.some((q) => q.length !== 7) || cert.size !== 940) throw new Error(`inputs ${inputs.length} of ${inputs[0].length} fields, rows ${cert.size}`);
// the rows the six rules read, each with its walkers as the last field
const RULE = /^(D,\d+,(PAIR,SET|SET,SETM)|S,\d+,(PAIR,SET|SET,SETM),\d|P,\d+,(PAIR,SET|SET,SETM),\d\d|K,\d+,(PAIR|SET)|B,\d+,(PAIR|SET),\d|R1,\d+,\d|R2,\d+,\d\d|R3,\d+)$/;
const rows = [...cert.keys()].filter((k) => RULE.test(k)); let same = 0, all = 0; const first = [];
for (let n = 0; n < 20; n++) {
  let hit = null;
  for (const m of first) { const p = PERMS.find((p) => start(inputs[n], p) === start(inputs[m], [1, 2, 3])); if (p) { hit = [m, p]; break; } }
  if (!hit) { first.push(n); continue; }
  const [m, p] = hit; let s = 0, a = 0; // walker i of input m is walker p[i - 1] of input n
  for (const k of rows) { const q = k.split(','); if (+q[1] !== m) continue; const t = [...q]; t[1] = String(n);
    if (/^(S|B|R1)$/.test(q[0])) t[t.length - 1] = String(p[+q.at(-1) - 1]);
    if (/^(P|R2)$/.test(q[0])) t[t.length - 1] = [...q.at(-1)].map((c) => p[+c - 1]).sort().join('');
    const x = cert.get(k), y = cert.get(t.join(',')); a++; if (y && x[1] === y[1] && x[2] === y[2]) s++; }
  console.log(`input ${n} is input ${m} with walkers 1,2,3 taken as ${p.join(',')}: ${s} of ${a} rows equal at both primes`); same += s; all += a;
}
console.log(`different starts: ${first.length} of 20 (${first.join(', ')})`); console.log(`rows the rules read: ${rows.length}; compared with their copies: ${same} of ${all} equal at both primes`);
if (same !== all) process.exitCode = 1;
