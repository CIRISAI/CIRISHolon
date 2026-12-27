// A rule of the pairs' sums heard on the whole box (every pair under 9 A once, over all the waters), beside a record's own piece:
//   node whole_rule.mjs heard/record_X.jsonl RULE.json [RULE.json ...]     says how the map's pairs' lines hold the rule, frame by frame
import { readFileSync } from 'node:fs';
import * as L from './lib.mjs';
import { readPieces, pm } from './read.mjs';
import { wholeBox } from './form_rule.mjs';
const [recFile, ...files] = process.argv.slice(2), rules = files.map((f) => JSON.parse(readFileSync(f, 'utf8')));
const rec = new Map(readFileSync(recFile, 'utf8').split('\n').filter(Boolean).map((t) => JSON.parse(t)).map((l) => [`${l.box} ${l.q}`, Object.values(l.u)[0]])), t0 = L.cpu();
L.begin('whole_rule'); const diff = [];
for (const b of L.boxes()) L.framesOf(b).forEach((f, q) => {
  const u = wholeBox(rules, f), v = rec.get(`${b.name} ${q}`); diff.push(v - u);
  L.hear('whole_rule', { box: b.name, q, base: 0, u: { 'the rule, the whole box': u, 'the record': v, 'the record less the rule': v - u } });
});
const { out } = readPieces([L.heardFile('whole_rule')]), sd = Math.sqrt(diff.reduce((s, x) => s + ((x - L.mean(diff)) ** 2), 0) / (diff.length - 1));
for (const [p, r] of Object.entries(out)) console.log(`${p}: ${pm(r.u, r.eu, 4)} kJ/mol a molecule at 1.0119 g/cm3; the push kept ${pm(r.push, r.epush, 2)} MPa; the density's move ${pm(r.move, r.emove, 3)} %`);
console.log(`a frame's record less its rule: mean ${L.mean(diff).toExponential(1)}, scatter ${sd.toExponential(1)}, the furthest ${Math.max(...diff.map(Math.abs)).toExponential(1)} kJ/mol a molecule over ${diff.length} frames; ${(L.cpu() - t0).toFixed(0)} s of a processor`);
