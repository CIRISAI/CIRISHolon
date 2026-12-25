// s2_count_rule.mjs -- scratch read 2: the record as a field. A molecule's energy against all the others; the
// energy a removal takes away and an insertion brings, by rule, on the record's columns.
import { fresh, begin, genColumns } from './lib.mjs';
import { field, columnAt, keyOf } from './draw.mjs';
const s = begin(fresh());
const F = field(s), G = genColumns(s);
const es = Array.from(F.eint).sort((a, b) => a - b);
const mean = es.reduce((a, b) => a + b, 0) / es.length, sd = Math.sqrt(es.reduce((a, b) => a + (b - mean) ** 2, 0) / es.length);
console.log(`a record molecule's energy against the rest: mean ${mean.toFixed(2)} kJ/mol, sd ${sd.toFixed(2)}, least ${es[0].toFixed(2)}, most ${es.at(-1).toFixed(2)}, quartiles ${es[324].toFixed(2)} ${es[648].toFixed(2)} ${es[972].toFixed(2)}; half the sum (the potential energy a molecule) ${(mean / 2).toFixed(2)}`);
const key = keyOf(1, 4n, 4n, 0n, 0);
const cols = []; { const seen = new Set(); for (let c = 0; c < 81 && cols.length < 9; c++) { const sig = c % 3 + 3 * (Math.floor(c / 9) % 3); if (!seen.has(sig)) { seen.add(sig); cols.push(c); } } }
const stat = (a) => a.length ? `mean ${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1)} (from ${Math.min(...a).toFixed(1)} to ${Math.max(...a).toFixed(1)})` : 'none';
for (const [name, rule] of [
  ['removal by the seed', { rem: 'seed' }], ['removal of the least bound', { rem: 'least' }], ['removal nearest -60', { rem: 'target', estar: -60 }],
]) {
  const first = [], second = [];
  for (const c of cols) { const r = columnAt(s, c, G.count[c] - 2, rule, key); first.push(r.removedE[0]); second.push(r.removedE[1]); }
  console.log(`${name}: first ${stat(first)}; second ${stat(second)}`);
}
for (const [name, rule] of [
  ['insertion at the largest cavity under z = 6', { ins: 'cavity', ztop: 6.0 }], ['insertion at the least energy, 2.5 A clear', { ins: 'min', dmin: 2.5 }],
  ['insertion at the least energy, 2.3 A clear', { ins: 'min', dmin: 2.3 }], ['insertion nearest -60, 2.5 A clear', { ins: 'target', estar: -60, dmin: 2.5 }],
]) {
  const first = [], second = [], zs = [];
  const t0 = performance.now();
  for (const c of cols) { const r = columnAt(s, c, G.count[c] + 2, rule, key); first.push(r.insertedE[0]); second.push(r.insertedE[1]); zs.push(r.rows.at(-2).r[2].toFixed(1)); }
  console.log(`${name}: first ${stat(first)}; second ${stat(second)}; z of the first ${zs.join(' ')}`);
}
process.exit(0);
