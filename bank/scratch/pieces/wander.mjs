// how much the middle half's density wanders, by box and by frame.   node wander.mjs
import * as L from './lib.mjs';
import { densities } from './read.mjs';
const d = densities(), sd = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - L.mean(v)) ** 2), 0) / (v.length - 1));
for (const set of L.SETS) { const b = Object.values(d).filter((x) => x.set === set); console.log(`${set}: ${b.length} boxes; the boxes' means of ln rho stand ${(100 * sd(b.map((x) => x.X))).toFixed(2)} % apart (sd); a frame within its box ${(100 * L.mean(b.map((x) => sd(x.layer.map(Math.log))))).toFixed(2)} %; boxes from ${Math.min(...b.map((x) => x.rho)).toFixed(4)} to ${Math.max(...b.map((x) => x.rho)).toFixed(4)} g/cm3`); }
const all = Object.values(d); console.log(`all ${all.length} boxes: sd of X ${sd(all.map((x) => x.X)).toFixed(4)}; ${all.reduce((s, x) => s + x.n, 0)} frames`);
