// The law's own answer at the places of rings17.json where an arm or the angle of the held water moves: what the sixteen others pull, by pairs and by triples
// usage: node arms17.mjs     kJ/mol; a line a water and volume: slopes (e+ - e-)/2h and curves (e+ + e- - 2 e0)/h^2 of S4r's pairs, of the triples' own form, and the level that they give
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as W from '../arms/whole6.mjs';
import * as O from '../arms/own6.mjs';
import * as L from '../arms/lone6.mjs';
import * as R from '../../scripts4r.mjs';
const here = dirname(fileURLToPath(import.meta.url)), KJ = R.KJ, { places } = JSON.parse(readFileSync(join(here, 'springv', 'rings17.json'), 'utf8'));
const tool = W.opened(), lone = L.loneStates(), form = O.readForm(join(O.here, 'own6.json')); Object.assign(tool, { said: O.reader(form), lone });
const out = [];
for (const p of places) {
  if (!/^(rest|turn)/.test(p.move)) continue;
  for (const n of [5, 17]) {
    const r = Float64Array.from(p.x.slice(0, 9 * n)), [f] = W.frameOf(tool, r, 0, [0]);
    out.push({ id: p.id, water: p.water, strain: p.strain, move: p.move, n, P: f.P, O: f.O, level: f.whole343, ten: f.whole, words: f.pairs + f.both + f.own, low: f.low, high: f.high, bend: f.bend });
  }
}
writeFileSync(join(here, 'springv', 'arms17_law.json'), `${JSON.stringify({ what: 'arms17.mjs: the law\'s pulls on the held water, kJ/mol and bohr', rows: out })}\n`);
const f = (a, d = 1) => a.map((x) => x.toFixed(d).padStart(7)).join(' ');
console.log('water vol  n  | pairs: g1 g2 gt | c1 c2 ct || triples\' own: g1 g2 gt | c1 c2 ct || level343, words, stretch mean');
for (const o of out.filter((x) => x.move === 'rest')) console.log(`${o.water} ${String(o.strain).padStart(5)} ${String(o.n).padStart(2)} | ${f(o.P)} || ${f(o.O)} || ${o.level.toFixed(3)} ${o.words.toFixed(3)} ${(0.5 * (o.low + o.high)).toFixed(1)}`);
