// the walls' push and the density, frame by frame: node look_push.mjs
import * as L from './lib.mjs';
for (const b of L.boxes()) {
  const fs = L.framesOf(b), lo = fs.map((f) => f.push[0]), hi = fs.map((f) => f.push[1]), both = fs.map((f) => 0.5 * (f.push[0] + f.push[1]));
  const sd = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - L.mean(v)) ** 2), 0) / (v.length - 1));
  const half = (v) => `${L.mean(v.slice(0, v.length / 2)).toFixed(1)}/${L.mean(v.slice(v.length / 2)).toFixed(1)}`;
  console.log(`${b.name.padEnd(7)} floor ${L.mean(lo).toFixed(1)} (sd ${sd(lo).toFixed(0)}) ceiling ${L.mean(hi).toFixed(1)} (sd ${sd(hi).toFixed(0)}) both ${L.mean(both).toFixed(1)} (sd ${sd(both).toFixed(0)}, halves ${half(both)}); rho10 ${L.mean(fs.map((f) => f.rho10)).toFixed(4)} (sd ${sd(fs.map((f) => f.rho10)).toFixed(4)}, halves ${half(fs.map((f) => 1000 * f.rho10))}); layer ${L.mean(fs.map((f) => L.middleOf(f).rho)).toFixed(4)}; e ${L.mean(fs.map((f) => f.e10)).toFixed(3)} halves ${half(fs.map((f) => f.e10))}; walls ${fs[0].walls.map((x) => x.toFixed(2))}; O from ${Math.min(...fs.map((f) => Math.min(...Array.from({ length: 600 }, (_, i) => f.r[9 * i + 2])))).toFixed(2)} to ${Math.max(...fs.map((f) => Math.max(...Array.from({ length: 600 }, (_, i) => f.r[9 * i + 2])))).toFixed(2)}`);
}
