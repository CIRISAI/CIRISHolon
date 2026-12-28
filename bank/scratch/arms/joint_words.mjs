// the words of the drawn molecules (joint_places.mjs), for the line that carries the joint answer on pairs and triples
import { readFileSync, writeFileSync } from 'node:fs';
import * as R from '../../scripts4r.mjs';
import * as O from './own6.mjs';
import * as L from './lone6.mjs';
import * as W from './whole6.mjs';
const { BOHR } = R, tool = W.opened(), out = []; Object.assign(tool, { said: O.reader(O.readForm()), lone: L.loneStates() });
function spread(r, s) { const mo = 15.9949146196, mh = 1.00782503223, to = Float64Array.from(r);
  for (let i = 0; i < r.length; i += 9) for (let c = 0; c < 3; c++) { const mid = ((mo * r[i + c]) + (mh * (r[i + 3 + c] + r[i + 6 + c]))) / (mo + (2.0 * mh)); for (const a of [0, 3, 6]) to[i + a + c] += (s - 1.0) * mid; } return to; }
for (const ph of ['ice', 'liq']) { const P = JSON.parse(readFileSync(`${process.argv[2]}/joint_${ph}.json`)).places, F = JSON.parse(readFileSync(new URL(`./runs/${ph === 'ice' ? 'ice240' : 'liq300'}.json`, import.meta.url)));
  for (const p of P) { const s = Math.exp(p.ln), r = spread(Float64Array.from(F.frames[p.frame].r, (x) => x / BOHR), s), [g] = W.frameOf(tool, r, (F.side * s) / BOHR, [p.w]); out.push({ name: p.name, frame: p.frame, w: p.w, ln: p.ln, whole: g.whole, pairs: g.pairs, both: g.both, own: g.own, built: g.built, P: g.P, O: g.O }); } }
writeFileSync(`${process.argv[2]}/joint_words.json`, JSON.stringify(out)); console.log(out.length, 'places');
