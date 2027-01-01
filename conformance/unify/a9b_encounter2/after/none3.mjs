// After the read, on the independent reader's finding 1: is the three readers' joint record owed to the meeting at three?
// encounter2.mjs with SET's factor at three taken out and its meetings of two kept (three exact replacements, each checked),
// on the twenty staked inputs; K and B_k against run 1's. No rule of the stake uses it.
// From conformance/unify/a9b_encounter2/: node after/none3.mjs <an empty work directory> > after/none3.txt
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
const W = process.argv[2]; if (!W) { console.error('usage: node after/none3.mjs <work directory>'); process.exit(2); }
fs.mkdirSync(W, { recursive: true }); fs.copyFileSync('rules.mjs', path.join(W, 'rules.mjs'));
let s = fs.readFileSync('encounter2.mjs', 'utf8');
const swap = (a, b) => { if (s.split(a).length !== 2) throw new Error('not found once: ' + a); s = s.replace(a, () => b); };
swap("SET: [...F('x', '+'), 'g:1:+'],", "SET: F('x', '+'),"); // the meeting of exactly two stays, the meeting at three goes
swap('if (KEYS.length !== 42)', 'if (KEYS.length !== 41)'); // one operator fewer
swap('for (const n of order(INPUTS)) {', 'for (const n of JSON.parse(process.env.ONLY)) {');
swap('const GATES = {};', "fs.writeFileSync(path.join(OUT, 'cert.csv'), [...cert.m.keys()].map((k) => { const q = cert.get(k); return `${k},${q.d},${q.r1},${q.r2}`; }).join('\\n') + '\\n'); process.exit(0);\nconst GATES = {};");
fs.writeFileSync(path.join(W, 'none3.mjs'), s);
const parts = [0, 1, 2, 3].map((i) => Array.from({ length: 5 }, (_, j) => 4 * j + i));
await Promise.all(parts.map((ns, i) => new Promise((ok, no) => { const c = spawn('node', [path.join(W, 'none3.mjs'), '--all', '--out', path.join(W, 'out' + i)], { env: { ...process.env, ONLY: JSON.stringify(ns) }, stdio: ['ignore', 'ignore', 'inherit'] }); c.on('exit', (x) => (x === 0 ? ok() : no(new Error('part ' + i + ' exit ' + x)))); })));
const load = (p, skip) => fs.readFileSync(p, 'utf8').trim().split(/\r?\n/).slice(skip).map((l) => { const q = l.replaceAll('"', '').split(','), r = q.splice(-3); return [q.join(','), { d: +r[0], r1: r[1], r2: r[2] }]; });
const A = new Map(load('run1/cert.csv', 1)), N = new Map(parts.flatMap((_, i) => load(path.join(W, 'out' + i, 'cert.csv'), 0)));
const un = [...A.keys()].filter((k) => !/SET/.test(k) && !k.startsWith('R')), same = un.filter((k) => N.get(k) && A.get(k).r1 === N.get(k).r1 && A.get(k).r2 === N.get(k).r2).length;
console.log(`rows that name neither SET nor a record difference: ${same} of ${un.length} equal to run 1's at both primes`);
for (const q of ['K', 'B']) { const ks = [...A.keys()].filter((k) => k.startsWith(q + ',') && /,SET/.test(k)), nz = ks.filter((k) => N.get(k).r1 !== '0' && N.get(k).r2 !== '0').length;
  const rat = (o) => ks.map((k) => N.get(k).d / A.get(o(k)).d), S = rat((k) => k), P = rat((k) => k.replace('SET', 'PAIR')), f = (v) => `${Math.min(...v).toFixed(3)} to ${Math.max(...v).toFixed(3)}`;
  console.log(`${q}, no meeting at three: ${nz} of ${ks.length} nonzero at both primes; its size over SET's ${f(S)}, over PAIR's ${f(P)}`); }
const all = [...Array(20).keys()].filter((n) => [1, 2, 3].every((i) => N.get(`B,${n},SET,${i}`).r1 !== '0' && N.get(`B,${n},SET,${i}`).r2 !== '0')).length;
console.log(`inputs where B_1, B_2 and B_3 are all nonzero: ${all} of 20`); if (same !== un.length) process.exitCode = 1;
