// The drift of the middle half's density: a box's kept time in halves and in quarters, by batch.   node drift.mjs
import * as L from './lib.mjs';
import { densities } from './read.mjs';
const dens = densities(), by = { first: [], second: [] }, q4 = { first: [[], [], [], []], second: [[], [], [], []] };
for (const [box, d] of Object.entries(dens)) {
  const b = d.n > 20 ? 'second' : 'first', x = d.layer.map(Math.log), h = d.n / 2, X = L.mean(x);
  by[b].push(L.mean(x.slice(h)) - L.mean(x.slice(0, h)));
  for (let k = 0; k < 4; k++) q4[b][k].push(L.mean(x.slice(k * d.n / 4, (k + 1) * d.n / 4)) - X);
}
for (const b of ['first', 'second']) console.log(`${b} batch (${by[b].length} boxes, ${b === 'first' ? 10 : 20} ps kept): the second half less the first ${(100 * L.mean(by[b])).toFixed(2)} ± ${(100 * L.sem(by[b])).toFixed(2)} %; by quarters ${q4[b].map((v) => `${(100 * L.mean(v)).toFixed(2)} ± ${(100 * L.sem(v)).toFixed(2)}`).join(', ')} %`);
const all = [...by.first, ...by.second]; console.log(`all ${all.length} boxes: ${(100 * L.mean(all)).toFixed(2)} ± ${(100 * L.sem(all)).toFixed(2)} %`);
