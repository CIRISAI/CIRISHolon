// The drift's test: a piece's push kept, read from the first halves of the boxes' kept times and from the second halves.  node halves.mjs FILE.jsonl piece...
import * as L from './lib.mjs';
import { densities, fitOf, told, pm } from './read.mjs';
import { readFileSync } from 'node:fs';
const [file, ...want] = process.argv.slice(2), dens = densities(), lines = readFileSync(file, 'utf8').split('\n').filter(Boolean).map((t) => JSON.parse(t)).filter((l) => dens[l.box]);
for (const p of want.length ? want : Object.keys(lines[0].u)) {
  const rowsOf = (half) => { const out = []; for (const [box, d] of Object.entries(dens)) { const h = d.n / 2, qs = Array.from({ length: d.n }, (_, q) => q).filter((q) => (half === 0 ? q < h : q >= h)), X = L.mean(qs.map((q) => Math.log(d.layer[q]))); for (const l of lines) if (l.box === box && qs.includes(l.q) && l.u[p] !== undefined) out.push({ box, set: d.set, X, dx: Math.log(d.layer[l.q]) - X, y: l.u[p] }); } return out; };
  const [a, b] = [0, 1].map((h) => told(fitOf(rowsOf(h)))), z = (b.push - a.push) / Math.hypot(a.epush, b.epush);
  console.log(`${p}: the push kept by the first halves ${pm(a.push, a.epush, 2)} MPa, by the second halves ${pm(b.push, b.epush, 2)} MPa; apart by ${z.toFixed(1)} of their errors; the energy ${pm(a.u, a.eu, 4)} and ${pm(b.u, b.eu, 4)} kJ/mol`);
}
