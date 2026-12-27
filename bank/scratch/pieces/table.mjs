// One table of the small pieces heard on law 7's kept places.   node table.mjs  (reads heard/*.jsonl, heard_w15.json, heard_two.json, doubt.json)
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import * as L from './lib.mjs';
import { readPieces } from './read.mjs';
const { dens, out } = readPieces(readdirSync(L.HEARD).filter((f) => f.endsWith('.jsonl') && f !== 'doubt.jsonl' && f !== 'w15.jsonl').map((f) => `${L.HEARD}${f}`));
const J = (f) => (existsSync(`${L.HERE}${f}`) ? JSON.parse(readFileSync(`${L.HERE}${f}`, 'utf8')) : null), w15 = J('heard_w15.json'), two = J('heard_two.json'), doubt = J('doubt.json');
const m = (x, k) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(k)}`, pm = (x, e, k, e2) => `${m(x, k)} ± ${e.toFixed(k)}${e2 !== undefined ? ` ± ${e2.toFixed(k)}` : ''}`;
const rows = [
  ["W15's pairs, the inner electrons and the light", 'W15 pairs, both', w15, 'no', 'the walk by a new forming (the record stands); the sheet holds it too'],
  ['  of it the inner electrons', 'W15 pairs, inner', null, 'no', ''],
  ['  of it the light', 'W15 pairs, light', null, 'no', ''],
  ["the arms' words of pairs", "arms' words of pairs (P1)", null, 'yes', 'in the walk'],
  ["the arms' words of triples", "arms' words of triples (W3 + O)", null, 'yes', 'in the walk'],
  ['  of them two pair pulls together', "arms' words of triples, the pair pulls together (W3)", null, 'yes', ''],
  ['  of them the own part', "arms' words of triples, the own part (O)", null, 'yes', ''],
  ['the arms, the answer to every pair pull at once', 'arms, the answer to every pair pull at once (P1 + W3 + R3)', null, 'but for R3', 'the walk: one answer a water in the stead of two words'],
  ['  of it past two pulls together', 'arms, all pair pulls at once past two (R3)', null, 'no', 'neither needs it alone; it comes with the one answer'],
  ['the arms, the rest shape moved (pair pulls)', 'arms, the rest shape moved (D)', null, 'no', 'the sheet for the energy; the walk at the next forming of the words'],
  ["two waters' arms at once", null, two, 'no', 'the walk by a new forming (the record stands); the rule is rough'],
  ["law 7's map formed with W15's rule in its pairs' rows (the whole box)", "W15's pairs in the pairs' lines of the map", null, 'a new record', 'record_w15.bin, ready to walk'],
  ["  the same with the rule of two waters' arms beside it", "W15's pairs and two waters' arms at once in the pairs' lines of the map", null, 'a new record', 'record_w15_two.bin, ready to walk'],
  ['the arms, every pair and own pull at once, past the words', 'arms, all at once past the words of pairs and triples (four waters and more)', null, 'no', 'the walk alone: first order does not hold it'],
];
console.log('| piece | in law 7 | energy, kJ/mol a molecule | push kept, MPa | density at one pressure, % | at still places, MPa | share kept | second order, kJ/mol | bend, errors | frames, boxes | enters |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|');
for (const [label, piece, rule, inLaw, verdict] of rows) {
  const r = piece ? out[piece] : null;
  if (piece && !r) { console.log(`| ${label} | ${inLaw} | not heard | | | | | | | | ${verdict} |`); continue; }
  if (r) console.log(`| ${label} | ${inLaw} | ${pm(r.u, r.eu, 4, rule?.du)} | ${pm(r.push, r.epush, 1, rule?.dpush)} | ${pm(r.move, r.emove, 2, rule?.dmove)} | ${Number.isFinite(r.still) ? pm(r.still, r.estill, 1, rule?.dstill) : 'n/a'} | ${Number.isFinite(r.still) ? (r.push / r.still).toFixed(2) : 'n/a'} | ${m(r.second, 4)} | ${Number.isFinite(r.off) ? r.off.toFixed(1) : 'n/a'} | ${r.frames}, ${r.boxes} | ${verdict} |`);
  else if (rule) console.log(`| ${label} | ${inLaw} | ${pm(rule.u, rule.eu, 4, rule.du)} | ${pm(rule.push, rule.epush, 1, rule.dpush)} | ${pm(rule.move, rule.emove, 2, rule.dmove)} | ${pm(rule.still, rule.estill, 1, rule.dstill)} | ${(rule.push / rule.still).toFixed(2)} | ${Number.isFinite(rule.second) ? m(rule.second, 4) : ''} | ${Number.isFinite(rule.off) ? rule.off.toFixed(1) : ''} | ${rule.frames}${rule.boxes ? `, ${rule.boxes}` : ''} | ${verdict} |`);
}
if (doubt) for (const [w, name] of [['both', "the forming's own doubt, a fold of pairs and of triples left out"], ['pairs', '  a fold of the pairs alone'], ['thirds', '  a fold of the triples alone']]) { const d = doubt[w]; if (d) console.log(`| ${name} | | ± ${d.u.doubt.toFixed(4)} | ± ${d.push.doubt.toFixed(1)} | ± ${d.move.doubt.toFixed(2)} | | | | | ${d.frames}, ${d.boxes} | ${w === 'both' ? "the sheet's own error; new triples lower it" : ''} |`); }
const st = out["the walls' push, MPa (its slope is the stiffness)"]; if (st) console.log(`\nthe walls' own stiffness ${st.slope.toFixed(0)} ± ${st.eslope.toFixed(0)} MPa on ${st.boxes} boxes; the sets: ${L.SETS.map((s) => { const v = Object.values(dens).filter((d) => d.set === s); return `${L.mean(v.map((d) => d.rho)).toFixed(4)} ± ${L.sem(v.map((d) => d.rho)).toFixed(4)} g/cm3 (${v.length} boxes)`; }).join(', ')}`);
