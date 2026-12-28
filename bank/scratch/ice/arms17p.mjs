// as arms17.mjs, with the pairs' pull by parts: 0 second order alone, 0 + 1 with CCSD(T)'s step, all with the limit; and the triples' own at second order (over s)
// usage: node arms17p.mjs    kJ/mol, bohr: the slopes and curves of the two arms and the angle at the rest places of rings17.json
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as W from '../arms/whole6.mjs';
import * as O from '../arms/own6.mjs';
import * as L from '../arms/lone6.mjs';
import * as R from '../../scripts4r.mjs';
const here = dirname(fileURLToPath(import.meta.url)), KJ = R.KJ, { places } = JSON.parse(readFileSync(join(here, 'springv', 'rings17.json'), 'utf8'));
const lone = L.loneStates(), form = O.readForm(join(O.here, 'own6.json')), out = [];
console.log('own6', JSON.stringify(form.json).slice(0, 600));
for (const [name, from] of [['second order', 10], ['with the step', 16], ['all', 22]]) {
  const tool = W.opened(); Object.assign(tool, { said: O.reader(form), lone });
  if (from < 22) { const [a] = R.numbersOf(from), b = 9124; for (let i = a; i < b; i++) tool.m.d.setFloat64(R.RNUM4 + 8 * i, 0.0, true); }
  for (const p of places) {
    if (p.move !== 'rest') continue;
    for (const n of [5, 17]) { const [f] = W.frameOf(tool, Float64Array.from(p.x.slice(0, 9 * n)), 0, [0]); out.push({ part: name, water: p.water, strain: p.strain, n, P: f.P, O: f.O, level: f.whole343, ten: f.whole, words: f.pairs + f.both + f.own, low: f.low, high: f.high, bend: f.bend }); }
  }
}
writeFileSync(join(here, 'springv', 'arms17_parts.json'), `${JSON.stringify({ what: 'arms17p.mjs', rows: out })}\n`);
const f = (a, d = 1) => a.map((x) => x.toFixed(d).padStart(7)).join(' ');
for (const o of out.filter((x) => x.strain === 0)) console.log(`${o.part.padEnd(14)} ${o.water} ${String(o.n).padStart(2)} | ${f(o.P)} || ${f(o.O)} || ${o.level.toFixed(3)} ${(0.5 * (o.low + o.high)).toFixed(1)}`);
