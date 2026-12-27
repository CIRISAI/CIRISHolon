// what the boxes say of themselves, a frame a line: the walls' push, law 7's own energy and its parts, the drift of the layer   -> heard/own.jsonl
import * as L from './lib.mjs';
L.begin('own'); const drift = [];
for (const b of L.boxes()) {
  const fs = L.framesOf(b), lay = fs.map((f) => Math.log(L.middleOf(f).rho)), h = fs.length / 2;
  drift.push({ name: b.name, d: L.mean(lay.slice(h)) - L.mean(lay.slice(0, h)), e: L.mean(fs.slice(h).map((f) => f.e10)) - L.mean(fs.slice(0, h).map((f) => f.e10)), p: L.mean(fs.slice(h).map((f) => 0.5 * (f.push[0] + f.push[1]))) - L.mean(fs.slice(0, h).map((f) => 0.5 * (f.push[0] + f.push[1]))) });
  fs.forEach((f, q) => L.hear('own', { box: b.name, q, u: { "the walls' push, MPa (its slope is the stiffness)": 0.5 * (f.push[0] + f.push[1]), "law 7's own energy": f.e10, 'its near part': f.parts[0], 'its bend': f.parts[1], 'its far part': f.parts[2], 'its charges': f.parts[3] } }));
}
const say = (k, unit, s = 1) => `${(s * L.mean(drift.map((x) => x[k]))).toFixed(4)} ± ${(s * L.sem(drift.map((x) => x[k]))).toFixed(4)} ${unit}`;
console.log(`${drift.length} boxes; a box's second half less its first: the layer's ln rho ${say('d', '')}, law 7's energy ${say('e', 'kJ/mol')}, the walls' push ${say('p', 'MPa')}`);
console.log(drift.map((x) => `${x.name} ${(100 * x.d).toFixed(2)}%`).join('  '));
