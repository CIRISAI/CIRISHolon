// The forming's own doubt read: ten laws without one fold each, heard on the kept places.   node doubt_read.mjs [--json OUT]
// A reading t (an energy, a push kept, a density's move) has ten values t_k, each the change from law 7 where fold k is left out.
// The doubt of law 7's own reading is the jackknife's: sqrt(9/10 sum (t_k - mean)^2). The mean itself, times nine, is the jackknife's bias.
import { writeFileSync } from 'node:fs';
import * as L from './lib.mjs';
import { readPieces, pm } from './read.mjs';
const { out } = readPieces([L.heardFile('doubt')]), G = 10, res = {};
for (const w of ['both', 'pairs', 'thirds']) {
  const v = Array.from({ length: G }, (_, k) => out[`${w} ${k}`]); if (v.some((x) => !x)) continue;
  const of = (key) => { const t = v.map((x) => x[key]), m = L.mean(t); return { mean: m, doubt: L.jack(t), each: t }; };
  res[w] = { u: of('u'), push: of('push'), move: of('move'), places: { u: L.mean(v.map((x) => x.eu)), push: L.mean(v.map((x) => x.epush)), move: L.mean(v.map((x) => x.emove)) }, frames: v[0].frames, boxes: v[0].boxes };
  const r = res[w], name = { both: 'a fold of the pairs and of the triples', pairs: 'a fold of the pairs alone', thirds: 'a fold of the triples alone' }[w];
  console.log(`${name} left out, ten times, heard on ${r.frames} frames of ${r.boxes} boxes (the whole box a molecule):`);
  console.log(`  the energy at 1.0119 g/cm3: doubt ± ${r.u.doubt.toFixed(4)} kJ/mol a molecule (a fold's mean change ${r.u.mean.toFixed(4)}; the places give each ± ${r.places.u.toFixed(4)})`);
  console.log(`  the push kept: doubt ± ${r.push.doubt.toFixed(2)} MPa (mean change ${r.push.mean.toFixed(2)}; the places give each ± ${r.places.push.toFixed(2)}); the density at one pressure: doubt ± ${r.move.doubt.toFixed(3)} % (mean change ${r.move.mean.toFixed(3)})`);
  console.log(`  the ten pushes kept, MPa: ${r.push.each.map((x) => x.toFixed(2)).join(' ')}`);
}
const to = process.argv.includes('--json') ? process.argv[process.argv.indexOf('--json') + 1] : null; if (to) writeFileSync(to, JSON.stringify(res, null, 1));
