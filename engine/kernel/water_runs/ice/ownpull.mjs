// the triples' own pull on water 0's arms by own6's form, a triple a line: node ownpull.mjs WATER STRAIN [all]    writes springv/own_WATER_STRAIN.json
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as W from '../arms/whole6.mjs';
import * as O from '../arms/own6.mjs';
import * as L from '../arms/lone6.mjs';
import * as R from '../../scripts4r.mjs';
const here = dirname(fileURLToPath(import.meta.url)), { places } = JSON.parse(readFileSync(join(here, 'springv', 'rings17.json'), 'utf8')), [w, s] = process.argv.slice(2).map(Number);
const p = places.find((q) => q.water === w && q.strain === s && q.move === 'rest'), at = (k) => p.x.slice(9 * k, 9 * k + 9), d = (a, b) => 0.529177210903 * Math.hypot(...[0, 1, 2].map((i) => at(a)[i] - at(b)[i]));
const law = R.lawOf(R.readRows().json), said = O.reader(O.readForm(join(O.here, 'own6.json'))), rows = [];
for (let j = 1; j < 17; j++) for (let k = j + 1; k < 17; k++) {
  const { of } = O.gathers(law, Float64Array.from([...at(0), ...at(j), ...at(k)]), 0), o = said(of, 0, 1, 2);
  rows.push({ j, k, kind: j < 5 && k < 5 ? 'two of the four' : j < 5 && d(j, k) < 3.1 ? 'chain' : j < 5 ? 'one of the four' : 'none', d: [d(0, j), d(0, k), d(j, k)], o: o.map((x) => x * R.KJ) });
}
writeFileSync(join(here, 'springv', `own_${w}_${s}.json`), JSON.stringify(rows));
const f = (a) => a.map((x) => x.toFixed(2).padStart(7)).join(' ');
for (const kind of ['two of the four', 'chain', 'one of the four', 'none']) { const l = rows.filter((r) => r.kind === kind); console.log(kind.padEnd(16), String(l.length).padStart(4), f([0, 1, 2, 3, 4, 5].map((i) => l.reduce((a, r) => a + r.o[i], 0)))); }
for (const r of rows.filter((q) => q.kind === 'chain' || q.kind === 'two of the four')) console.log(r.kind.padEnd(16), r.j, r.k, f(r.o));
