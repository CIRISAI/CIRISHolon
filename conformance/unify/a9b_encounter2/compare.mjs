// A9b-2 ENCOUNTER-2: gates G5 and G10 (conformance/unify/A9B_ENCOUNTER2_STAKE.md, section 7).
// Usage: node compare.mjs <run 1 dir> <run 2 dir> [<the second instrument's file of rows>]
//   G10 RUN AGAINST RUN: the certificate's 940 rows, residues identical (exact), doubles within 2 eps_3; plant P-RUN.
//   G5 SECOND INSTRUMENT: the sheet's 940 rows; |primary - second| <= 2 eps_3; a row the primary classes NONZERO with its
//     double above 3 eps_3 is above eps_3 in the second; a row it classes Z2 is below 3 eps_3 there; plant P-SI.
//     With no file of rows the gate is NOT RUNNABLE, which counts red.
// Prints counts, the largest difference and the gates' verdicts. It prints no value that a rule reads.
import fs from 'node:fs';
import path from 'node:path';
import { EPS3, cls, verdict, emptyIsRed, parseCert } from './rules.mjs';

const ROWS = 940;
const [a1, a2, a3] = process.argv.slice(2);
if (!a1 || !a2) { console.error('usage: node compare.mjs <run1> <run2> [<second rows.csv>]'); process.exit(2); }
const out = [], say = (s) => out.push(s);
const C1 = parseCert(fs.readFileSync(path.join(a1, 'cert.csv'), 'utf8')), C2 = parseCert(fs.readFileSync(path.join(a2, 'cert.csv'), 'utf8'));
const report = (name, v, note) => { say(`${name} ${v.green ? 'GREEN' : 'RED'}: ${v.good} of ${v.n} (named ${v.want}); plants convicted ${v.plants} of ${v.plantsOf}${note}`); return v.green; };

// ---- G10
function g10(X, Y) {
  let worst = 0, where = '', residues = 0, doubles = 0;
  const items = [...X].map(([k, x]) => { const y = Y.get(k); if (!y) return { name: k, ok: false }; const d = Math.abs(x.d - y.d), r = x.r1 === y.r1 && x.r2 === y.r2, w = d <= 2 * EPS3; if (r) residues++; if (w) doubles++; if (d > worst) { worst = d; where = k; } return { name: k, ok: r && w }; });
  return { items, worst, where, residues, doubles };
}
{
  const g = g10(C1, C2), planted = new Map(C2), key = 'D,16,PAIR,SET', q = C2.get(key);
  planted.set(key, { ...q, r1: q.r1 + 1 });
  const p = g10(C1, planted).items.filter((i) => !i.ok).map((i) => i.name), convicted = p.length === 1 && p[0] === key;
  say(`  residues identical at both primes: ${g.residues} of ${C1.size}; doubles within 2 eps_3: ${g.doubles} of ${C1.size}; largest difference ${g.worst.toExponential(3)}${g.where ? ' at ' + g.where : ''}; rows only in run 2: ${[...C2.keys()].filter((k) => !C1.has(k)).length}`);
  say(`  P-RUN (the residue of ${key} at the first prime raised by 1): reported as differing: ${p.join(' ') || 'none'}`);
  report('G10', verdict({ items: g.items, want: ROWS, plants: [{ convicted }, { convicted: emptyIsRed(ROWS) }] }), ` (${a1} against ${a2})`);
}

// ---- G5
function readRows(f) { const m = new Map(); for (const line of fs.readFileSync(f, 'utf8').split('\n')) { const t = line.trim(); if (!t) continue; const i = t.lastIndexOf(','), k = t.slice(0, i); if (m.has(k)) throw new Error('row twice: ' + k); m.set(k, Number(t.slice(i + 1))); } return m; }
function g5(S) {
  let worst = 0, where = '', high = 0, low = 0;
  const items = [...C1].map(([k, x]) => { const y = S.get(k); if (y === undefined || !Number.isFinite(y)) return { name: k, ok: false }; const d = Math.abs(x.d - y), c = cls(x); if (d > worst) { worst = d; where = k; }
    const big = c === 'NONZERO' && Math.abs(x.d) > 3 * EPS3, a = !big || Math.abs(y) > EPS3, b = c !== 'Z2' || Math.abs(y) < 3 * EPS3; if (big) high++; if (c === 'Z2') low++; return { name: k, ok: d <= 2 * EPS3 && a && b }; });
  return { items, worst, where, high, low };
}
if (!a3 || !fs.existsSync(a3)) { say('G5 RED: no second instrument\'s rows: NOT RUNNABLE'); } else {
  const S = readRows(a3), g = g5(S), keys = ['D,16,PAIR,SET', 'W,0,FREE,1'], planted = new Map(S);
  for (const k of keys) planted.set(k, S.get(k) + 20 * EPS3);
  const bad = g5(planted).items.filter((i) => !i.ok).map((i) => i.name), extra = [...S.keys()].filter((k) => !C1.has(k));
  say(`  rows in the second's file: ${S.size}; not among the primary's: ${extra.length}${extra.length ? ' (' + extra.slice(0, 4).join('; ') + ')' : ''}; largest difference ${g.worst.toExponential(3)}${g.where ? ' at ' + g.where : ''} (2 eps_3 = ${(2 * EPS3).toExponential(4)})`);
  say(`  rows the primary classes NONZERO with its double above 3 eps_3: ${g.high}; rows it classes Z2: ${g.low}`);
  const no = g.items.filter((i) => !i.ok); for (const i of no.slice(0, 40)) say(`  differs: ${i.name}`);
  say(`  P-SI (${keys.join(' and ')} of the second's offset by 20 eps_3): reported as differing: ${bad.join(' and ') || 'none'}`);
  const items = [...g.items, ...extra.map((name) => ({ name, ok: false }))];
  report('G5', verdict({ items, want: ROWS, plants: [{ convicted: keys.every((k) => bad.includes(k)) }, { convicted: emptyIsRed(ROWS) }] }), ` (${a1} against ${a3})`);
}
console.log(out.join('\n'));
