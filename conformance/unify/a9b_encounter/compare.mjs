// A9b-1 ENCOUNTER-1: run comparisons and gate G5 (conformance/unify/A9B_ENCOUNTER1_STAKE.md, sections 6 and 7).
// Usage (from conformance/unify/a9b_encounter or with paths): node compare.mjs run1 run2 [run3]
//   run1, run2: the primary instrument in staked and reversed order (each a directory with rows.csv and cert.csv).
//     Reported: residues identical (exact), and each row's |run1 - run2| against 2 eps (eps_L lone, eps_P the rest).
//   run3: the second instrument's directory (second/), holding rows.csv in the sheet's formats. G5:
//     607 comparisons, count asserted; value clause |primary - second| <= 2 eps; class clauses on derived edges
//     (primary double above 3 eps => second above eps; primary class Z2 => second below 3 eps); plant P-SI: the
//     second's rows with pair,0,FREE,J1 + 20 eps_P and lone,100,0,IKF + 20 eps_L must be reported as differences.
//   Without run3 (or with run3 missing), G5 is NOT RUNNABLE, which counts red.
// Writes the report to stdout; the caller keeps it in a committed log.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const U = 2 ** -53, EPS_L = 20000 * U, EPS_P = 90000 * U;
const eps = k => (k.startsWith('lone,') ? EPS_L : EPS_P);
const res = d => (fs.existsSync(d) ? d : path.join(HERE, d));
function readRows(dir) {
  const f = path.join(res(dir), 'rows.csv'); if (!fs.existsSync(f)) return null;
  const m = new Map(); for (const line of fs.readFileSync(f, 'utf8').split('\n')) { const t = line.trim(); if (!t) continue; const i = t.lastIndexOf(','); m.set(t.slice(0, i), { v: Number(t.slice(i + 1)), s: t.slice(i + 1) }); }
  return m;
}
function readCert(dir) {
  const f = path.join(res(dir), 'cert.csv'); if (!fs.existsSync(f)) return null;
  const m = new Map(); const lines = fs.readFileSync(f, 'utf8').trim().split('\n').slice(1);
  for (const line of lines) { const p = line.split(','); const r2 = p.pop(), r1 = p.pop(), d = p.pop(); m.set(p.join(','), { d: Number(d), r1: Number(r1), r2: Number(r2) }); }
  return m;
}
const [a1, a2, a3] = process.argv.slice(2);
const out = [];
const say = s => out.push(s);
const R1 = readRows(a1), C1 = readCert(a1);
if (!R1 || !C1) { console.error(`compare: ${a1} lacks rows.csv or cert.csv`); process.exit(2); }
const names = [...R1.keys()];
say(`A9b-1 compare.mjs: primary ${a1} (${names.length} rows)`);

if (a2) {
  const R2 = readRows(a2), C2 = readCert(a2);
  if (!R2 || !C2) say(`run 2 ${a2}: missing`);
  else {
    let same = 0, within = 0, n = 0, maxRel = 0, maxAbs = 0, where = '', resSame = 0, resN = 0;
    for (const k of names) { const x = R1.get(k), y = R2.get(k); if (!y) continue; n++; if (x.s === y.s) same++; const d = Math.abs(x.v - y.v); if (d <= 2 * eps(k)) within++; if (d > maxAbs) { maxAbs = d; where = k; } }
    for (const [k, c] of C1) { const c2 = C2.get(k); if (!c2) continue; resN++; if (c.r1 === c2.r1 && c.r2 === c2.r2) resSame++; }
    say(`run 1 vs run 2 (${a2}): ${n} sheet rows compared; byte-identical ${same}; within 2 eps ${within} of ${n}; max |difference| ${maxAbs.toExponential(4)} at ${where || '-'}`);
    say(`run 1 vs run 2: certificate residues identical at both primes for ${resSame} of ${resN} quantities (residues are exact; any difference is a fault)`);
  }
}

function g5(R3, label, plant) {
  const rows = new Map(R3);
  if (plant) {
    const add = (k, e) => { const r = rows.get(k); if (r) rows.set(k, { v: r.v + 20 * e, s: '' }); };
    add('pair,0,FREE,J1', EPS_P); add('lone,100,0,IKF', EPS_L);
  }
  let n = 0, valOk = 0, c1n = 0, c1ok = 0, c2n = 0, c2ok = 0; const bad = []; const per = [];
  for (const k of names) {
    const x = C1.get(k), y = rows.get(k); if (!y) { bad.push(`${k}: missing in the second`); continue; } n++;
    const e = eps(k), d = Math.abs(x.d - y.v), v = d <= 2 * e; if (v) valOk++;
    const cls = (x.r1 !== 0 || x.r2 !== 0) ? 'NONZERO' : (x.d < e ? 'Z2' : 'UNDECIDED');
    let a = '-', b = '-';
    if (x.d > 3 * e) { c1n++; a = y.v > e ? 'ok' : 'FAIL'; if (a === 'ok') c1ok++; }
    if (cls === 'Z2') { c2n++; b = y.v < 3 * e ? 'ok' : 'FAIL'; if (b === 'ok') c2ok++; }
    per.push(`${k},primary=${x.d.toExponential(17)},second=${y.v.toExponential(17)},|d|=${d.toExponential(3)},value=${v ? 'ok' : 'DIFF'},class=${cls},edge3eps=${a},edgeZ2=${b}`);
    if (!v || a === 'FAIL' || b === 'FAIL') bad.push(`${k}: |d| = ${d.toExponential(4)} (2 eps = ${(2 * e).toExponential(4)}), edge3eps ${a}, edgeZ2 ${b}`);
  }
  return { n, valOk, c1n, c1ok, c2n, c2ok, bad, per, label };
}

if (!a3) { say('G5 SECOND INSTRUMENT: no second instrument given: NOT RUNNABLE (red)'); }
else {
  const R3 = readRows(a3);
  if (!R3) say(`G5 SECOND INSTRUMENT: ${a3}/rows.csv missing: NOT RUNNABLE (red)`);
  else {
    const g = g5(R3, 'G5', false);
    say(`G5 SECOND INSTRUMENT (${a3}): comparisons ${g.n} (named 607); value clause ok ${g.valOk}; edge "primary above 3 eps => second above eps" ok ${g.c1ok} of ${g.c1n}; edge "primary Z2 => second below 3 eps" ok ${g.c2ok} of ${g.c2n}`);
    for (const b of g.bad.slice(0, 50)) say(`  differs: ${b}`);
    const p = g5(R3, 'P-SI', true);
    const flagged = ['pair,0,FREE,J1', 'lone,100,0,IKF'].map(k => p.bad.some(b => b.startsWith(k + ':')));
    say(`  P-SI (pair,0,FREE,J1 + 20 eps_P; lone,100,0,IKF + 20 eps_L): reported as differences: ${flagged.map((f, i) => (i ? 'lone,100,0,IKF ' : 'pair,0,FREE,J1 ') + (f ? 'yes' : 'NO')).join(', ')}: ${flagged.every(Boolean) ? 'CONVICTED' : 'NOT CONVICTED'}`);
    const green = g.n === 607 && g.valOk === 607 && g.c1ok === g.c1n && g.c2ok === g.c2n && g.bad.length === 0 && flagged.every(Boolean);
    say(`G5 ${green ? 'GREEN' : 'RED'}`);
    fs.writeFileSync(path.join(res(a3), 'g5_rows.csv'), g.per.join('\n') + '\n');
  }
}
console.log(out.join('\n'));
