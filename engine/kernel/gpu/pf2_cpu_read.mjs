// PRICE-FORM-2's read in one command (amendment 3). Runs the stake's branch code (holon-unify examples/price_form2.rs,
// `read`, `plants`, `controls`), reads the gates that code leaves to their own records (G-ORDER, G-OLD, G-PLANTS), and
// prints one branch in the stake's order: any instrument gate red or absent is NOT READ; otherwise the branch the stake's
// code prints. It prints no branch until every cell of P's grid is on disk.
// usage: node pf2_cpu_read.mjs <price_form2 binary>
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = process.argv[2];
const D = join(dirname(fileURLToPath(import.meta.url)), '../../../conformance/unify/price_form2');
const sh = (f, ...a) => execFileSync(f, a, { cwd: D, maxBuffer: 1 << 28 }).toString();
const rd = sh(bin, 'read', D), pl = sh(bin, 'plants');
process.stdout.write(rd + pl);
const gates = [];
const gate = (n, ok, d) => { gates.push([n, ok]); console.log(`GATE ${n} ${ok ? 'PASS' : 'RED'}  ${d}`); };

const lines = rd.split('\n');
const chk = lines.find((l) => l.startsWith('instrument gate checks'));
const [g, n] = chk.match(/(\d+) of (\d+) green/).slice(1).map(Number);
gate('G-TIER, G-COUNT, G-AUDIT, G-VOL (cells on disk)', g === n, `${g} of ${n} checks green`);
const cal = lines.filter((l) => /^(G-CAL2|HELDOUT) /.test(l));
gate('G-CAL2', cal.length === 12 && cal.every((l) => / PASS\b/.test(l)), `${cal.filter((l) => / PASS\b/.test(l)).length} of ${cal.length} clauses green`);
// G-ORDER: PRICE-FORM-1's L2 amendment, the freeze, the level-5 and level-6 record with its branch, the first cell beyond row A
const ts = ['0cf508a3', 'c71748fd', '561d2e57', '1ad67b9d'].map((c) => Number(sh('git', 'show', '-s', '--format=%ct', c)));
gate('G-ORDER', ts.every((t, i) => i === 0 || ts[i - 1] < t), `commit times ${ts.join(' < ')}`);
// G-OLD
const J = (f) => JSON.parse(readFileSync(join(D, f), 'utf8'));
let old = true;
const PV = { 2: [-6.1246849596, -6.1246861892, -6.1246851683], 3: [-6.1355135115, -6.1355123082, -6.1355120920], 4: [-6.1356494973, -6.1356482939, -6.1356480778] };
const X = { 2: [0.0204695950, 0.0204696000, 0.0204695958], 3: [0.0205132497, 0.0205132448, 0.0205132440], 4: [0.0205137979, 0.0205137930, 0.0205137922] };
const near = (a, b, t) => a.every((v, i) => Math.abs(v - b[i]) <= t);
for (const k of [2, 3, 4]) {
  const a = J(`gates/gold/rule2_L${k}.json`), b = J(`gates/gold/level_L${k}.json`);
  old &&= JSON.stringify(a.tot) === JSON.stringify(b.tot) && a.gpu_digest === b.gpu_digest && near(a.pv, PV[k], 1e-8) && near(a.x, X[k], 1e-10) && Math.abs(a.vol - 4.95968318) <= 1e-8;
}
for (const [f, v] of [['arm_FP_coarse', [-6.1368170089, -6.1368169530, -6.1368165756]], ['arm_FP_refined', [-6.1369249016, -6.1369240452, -6.1369237415]],
  ['arm_FPdir_ng8', [-6.1354771591, -6.1354771637, -6.1354768253]], ['rule2_L3', PV[3]]]) old &&= near(J(`gates/gold/${f}.json`).pv, v, 1e-8);
gate('G-OLD', old, 'levels 2, 3, 4 by both paths equal in 24 totals; the record and the four arm values within the bars');
// G-PLANTS: P1 to P19
const want = Array.from({ length: 19 }, (_, i) => 'P' + (i + 1)), pf = join(D, 'run3/plants_device.txt');
const all = (rd + pl + (existsSync(pf) ? readFileSync(pf, 'utf8') : '')).split('\n').filter((l) => /^(PLANT )?P\d+ /.test(l));
const st = Object.fromEntries(want.map((p) => {
  const m = all.filter((l) => l.replace('PLANT ', '').split(' ')[0] === p);
  return [p, m.length === 0 ? 'absent' : m.every((l) => /reads as stated/.test(l)) ? 'ok' : 'MISSED'];
}));
const badp = want.filter((p) => st[p] !== 'ok');
gate('G-PLANTS', badp.length === 0, `${19 - badp.length} of 19 read as stated${badp.length ? '; ' + badp.map((p) => `${p} ${st[p]}`).join(', ') : ''}`);

process.stdout.write(sh(bin, 'controls', D));
const b = lines.find((l) => l.startsWith('BRANCH'));
if (!b) console.log('NO BRANCH: ' + chk.slice(chk.indexOf('cells missing')));
else {
  const red = gates.filter((x) => !x[1]).map((x) => x[0]);
  console.log(`BRANCH: ${red.length ? 'NOT READ (red: ' + red.join('; ') + ')' : b.split(': ')[1]}`);
}
