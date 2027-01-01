// A9b-2 ENCOUNTER-2: the six rules read on run 1's certificate (conformance/unify/A9B_ENCOUNTER2_STAKE.md: the block,
// sections 5, 6 and 9). The classes, the controls and the answers are rules.mjs's, the code gate G9 convicts its plants on.
// Usage: node read_rules.mjs GATES_GREEN [--sector 1]
//   GATES_GREEN is the caller's word that every gate of section 7 is green. The verdicts on disk are read as well, and a
//   missing or red one gives NOT-READ for every rule with no value printed.
// Writes logs/reads.txt and reads.csv (with --sector 1: logs/sector1_reads.txt and sector1_reads.csv).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EPS3, WALKERS, PAIRS, INPUTS, RULES, RESTS_ON_ZERO, CONTROL_NAMES, controls, rule, cls, residueOnly, parseCert } from './rules.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const at = (...p) => path.join(HERE, ...p), read = (f) => (fs.existsSync(at(f)) ? fs.readFileSync(at(f), 'utf8') : '');
const SECTOR = process.argv.includes('--sector') ? Number(process.argv[process.argv.indexOf('--sector') + 1]) : 0;
const P = SECTOR ? 'sector1_' : '', R1 = P + 'run1', R2 = P + 'run2';
const out = [], say = (s = '') => out.push(s), csv = ['rule,quantity,class,double,residue_p1,residue_p2,at,members,nonzero,z2,undecided'];
const finish = () => { fs.mkdirSync(at('logs'), { recursive: true }); fs.writeFileSync(at('logs', P + 'reads.txt'), out.join('\n') + '\n'); fs.writeFileSync(at(P + 'reads.csv'), csv.join('\n') + '\n'); console.log(out.join('\n')); };

// ---- the gates, by their verdicts on disk
const green = {};
for (const g of ['G1', 'G2', 'G3']) green[g] = new RegExp(`^${g} GREEN`, 'm').test(read(`logs/${g.toLowerCase()}.txt`));
for (const g of ['G4', 'G6', 'G7', 'G8', 'G9']) green[g] = [R1, R2].every((r) => new RegExp(`^${g} GREEN$`, 'm').test(read(`${r}/gates.txt`)));
for (const g of ['G5', 'G10']) green[g] = new RegExp(`^${g} GREEN`, 'm').test(read(`logs/${P}compare.txt`));
const names = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8', 'G9', 'G10'], all = names.every((g) => green[g]) && process.argv.includes('GATES_GREEN');
say(`A9b-2 ENCOUNTER-2, the rules read${SECTOR ? ' on the second sector, total momentum (1,0,0)' : ', total momentum (0,0,0)'}`);
say(`gates on disk: ${names.map((g) => `${g} ${green[g] ? 'GREEN' : 'RED'}`).join(', ')}; the caller's word: ${process.argv.includes('GATES_GREEN') ? 'GATES_GREEN' : 'not given'}`);
if (!all) { for (const r of RULES) say(`ANSWER ${r}: NOT-READ`); finish(); process.exit(1); }

const C = parseCert(read(`${R1}/cert.csv`)), get = (n) => C.get(n);
const ties = new Map(); { const a = parseCert(read('../a9b_encounter/run1/cert.csv')); for (let n = 0; n <= 16; n++) ties.set(n, a.get(`pair,${n},RULE,J2`)); }
const alikeLists = SECTOR ? { 12: [0, 5, 10, 15, 17, 19], 13: [2, 3], 23: [8, 12] } : { 12: [0, 5, 10, 15, 17, 19], 13: [0, 1, 10, 11, 19], 23: [0, 4, 10, 14, 19] };
const ALIKE = PAIRS.flatMap((t) => alikeLists[t].map((n) => [n, t]));

say(); say('CONTROLS (section 5)');
const c = controls(get, INPUTS, ties, ALIKE);
for (const name of CONTROL_NAMES) { const v = c.vals.filter((q) => q.control === name), f = v.filter((q) => q.fail), m = v.reduce((a, b) => (Math.abs(b.d) > Math.abs(a.d) ? b : a)); say(`  ${name}: ${v.length} values, ${f.length ? 'FAILS at ' + f.map((q) => q.name).join('; ') : 'holds at every one'}; largest |double| ${Math.abs(m.d).toExponential(3)} at ${m.name} (bar ${m.bar.toExponential(4)})`); }
say(`  ${c.vals.length - c.failing.length} of ${c.vals.length} hold`);

const EXPECTED = { 'TRIPLE-DIFF': 'READINGS-DIFFER', 'TRIPLE-SEEN': 'SEEN-BY-ONE', 'READERS-THREE-PAIR': 'JOINED-ACROSS-EVERY-CUT', 'READERS-THREE-SET': 'JOINED-ACROSS-EVERY-CUT', 'RECORD-SEEN': 'RECORD-DIFFERS-IN-ONE', 'SET-SIGN': 'SIGN-SEEN-BY-ONE' };
const e = (x) => x.toExponential(12), env = { gates: true, controls: c.holds }, answers = [], surprises = [];
if (!c.holds) surprises.push(`controls failing: ${c.failing.map((q) => q.name).join('; ')}`);
for (const r of RULES) {
  const a = rule(r, get, INPUTS, env); say(); say(r);
  for (const [q, ms] of Object.entries(a.parts)) {
    const nz = ms.filter((m) => m.c === 'NONZERO'), z = ms.filter((m) => m.c === 'Z2'), u = ms.filter((m) => m.c === 'UNDECIDED'), top = ms.reduce((x, y) => (y.d > x.d ? y : x)), low = nz.length ? nz.reduce((x, y) => (Math.abs(y.d) < Math.abs(x.d) ? y : x)) : null, ro = ms.filter(residueOnly), k = u.length ? 'UNDECIDED' : nz.length ? 'NONZERO' : 'Z2';
    say(`  ${q}: ${k}; ${ms.length} members: ${nz.length} NONZERO, ${z.length} Z2, ${u.length} undecided`);
    say(`     largest ${e(top.d)} at ${top.n}, interval [${e(top.d - EPS3)}, ${e(top.d + EPS3)}], residues ${top.r1} and ${top.r2}`);
    if (low) say(`     smallest NONZERO ${e(low.d)} at ${low.n}, residues ${low.r1} and ${low.r2}`);
    if (z.length && z.length <= 24) say(`     Z2 at: ${z.map((m) => m.n).join('; ')}`);
    if (ro.length) say(`     resting on their residues alone (double below 3 eps_3): ${ro.length}: ${ro.slice(0, 24).map((m) => m.n).join('; ')}`);
    if (u.length) { say(`     undecided: ${u.map((m) => `${m.n} (${e(m.d)})`).join('; ')}`); surprises.push(`${r}: undecided members ${u.map((m) => m.n).join('; ')}`); }
    if (nz.length && ro.length === nz.length) say('     every NONZERO member of this quantity rests on its residues alone');
    csv.push([r, q, k, top.d.toExponential(17), top.r1, top.r2, `"${top.n}"`, ms.length, nz.length, z.length, u.length].join(','));
  }
  if (a.checked) say(`  lines that cannot happen: ${a.impossible.length} found in ${a.checked} looked at${a.impossible.length ? ': ' + a.impossible.slice(0, 12).join('; ') : ''}`);
  if (a.impossible.length) surprises.push(`${r}: impossible lines ${a.impossible.join('; ')}`);
  const where = INPUTS.filter((n) => rule(r, get, [n], env).answer === a.answer), other = {};
  for (const n of INPUTS) { const w = rule(r, get, [n], env).answer; if (w !== a.answer) (other[w] = other[w] || []).push(n); }
  say(`  ANSWER ${r}: ${a.answer}; holds at ${where.length} of ${INPUTS.length} inputs taken alone${Object.keys(other).length ? '; the others: ' + Object.entries(other).map(([w, l]) => `${w} at ${l.join(',')}`).join('; ') : ''}`);
  say(`  forecast ${EXPECTED[r]}: ${a.answer === EXPECTED[r] ? 'met' : 'NOT MET'}${RESTS_ON_ZERO.includes(a.answer) ? '; the answer rests on a zero: the second sector is read before it is reported (section 9)' : ''}`);
  if (a.answer !== EXPECTED[r]) surprises.push(`${r}: forecast ${EXPECTED[r]}, answer ${a.answer}`);
  answers.push([r, a.answer, where.length]);
}

// ---- printed beside, read by no rule: the sizes at each input
say(); say('SIZES AT EACH INPUT (doubles; read by no answer beyond the rules above)');
say('  input  D(PAIR,SET)        max S_i           max P_ij          R3(PAIR,SET)      K(PAIR)           K(SET)            D(SET,SETM)');
const f = (x) => x.toExponential(8).padEnd(18);
for (const n of INPUTS) say(`  ${String(n).padStart(5)}  ${f(get(`D,${n},PAIR,SET`).d)}${f(Math.max(...WALKERS.map((i) => get(`S,${n},PAIR,SET,${i}`).d)))}${f(Math.max(...PAIRS.map((t) => get(`P,${n},PAIR,SET,${t}`).d)))}${f(get(`R3,${n}`).d)}${f(get(`K,${n},PAIR`).d)}${f(get(`K,${n},SET`).d)}${f(get(`D,${n},SET,SETM`).d)}`);

const und = [...C].filter(([, q]) => cls(q) === 'UNDECIDED').map(([n]) => n);
say(); say(`undecided among all ${C.size} rows: ${und.length}${und.length ? ': ' + und.join('; ') : ''}`);
say('SURPRISES (section 9): ' + (surprises.length ? '' : 'none')); for (const s of surprises) say('  ' + s);
say('ANSWERS: ' + answers.map(([r, a, k]) => `${r} ${a} (${k} of ${INPUTS.length} inputs)`).join('; '));
finish();
