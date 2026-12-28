// on trial: the level of a water's arms in ice at 240 K and its colours, with the pulls of pairs (P) and the triples' own (O) made larger by a share; its slope in ln density
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import * as L from './lone6.mjs';
import * as W from './whole6.mjs';
import * as O from './own6.mjs';
const KJ = 2625.499639479163, runs = join(O.here, 'runs'), name = process.argv[2] ?? 'ice240', every = +(process.argv[3] ?? 4);
const rows = readdirSync(runs).filter((f) => f.startsWith(name + '_') && f.endsWith('.jsonl')).flatMap((f) => readFileSync(join(runs, f), 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
const lone = L.loneStates(), tool = W.opened(), rest = tool.rest;
const id = (r) => `${r.frame}.${r.w}`, ids = [...new Set(rows.filter((r) => r.ln === 0).map(id))].filter((_, i) => i % every === 0), set = new Set(ids);
const lns = [...new Set(rows.map((r) => r.ln))].sort((a, b) => a - b); console.log(rows.length, 'lines', ids.length, 'molecules read, ln', lns.join(' '));
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
for (const [a, b, what] of [[1, 1, 'as they are'], [1, 1.2, "the triples' own x 1.2"], [1.2, 1, "the pairs' x 1.2"], [1.1, 1.1, 'both x 1.1'], [1.2, 1.2, 'both x 1.2']]) {
  const at = {}, col = [];
  for (const r of rows) { if (!set.has(id(r))) continue; const all = r.P.map((x, i) => ((a * x) + (b * r.O[i])) / KJ), s = L.pulled(lone, all, rest, 120); (at[r.ln] ??= []).push(KJ * s.a); if (r.ln === 0) { const c = L.coloursOf(lone, s); col.push(0.5 * (c[1] + c[2])); } }
  const lo = mean(at[lns[0]]), hi = mean(at[lns[lns.length - 1]]), slope = (hi - lo) / (lns[lns.length - 1] - lns[0]) / 3;
  console.log(what.padEnd(26), 'level', mean(at[0]).toFixed(3), 'kJ/mol; stretch', mean(col).toFixed(1), 'a cm; slope in ln(density)', (lns.length > 1 ? (hi - lo) / (lns[lns.length - 1] - lns[0]) : NaN).toFixed(2), 'a unit of that key');
}
