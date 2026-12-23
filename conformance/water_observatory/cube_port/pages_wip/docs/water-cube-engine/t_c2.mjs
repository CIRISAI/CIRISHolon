// Scratch: the element's own sound speed against a small squeeze read twice from the sheet.
import { loadSheet } from './sheet2.mjs';
const sh = loadSheet(process.argv[2] || 'sheet4.json'); const { OUT, EK, EA, EB } = sh;
let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const names = ['vapour', 'liquid', 'ice Ih', 'ice V', 'ice VI', 'ice VII', 'ice II', 'ice III'];
const stat = new Map(); const add = (k, r, c) => { const q = stat.get(k) || { n: 0, worst: 0, cmin: Infinity, cmax: 0, neg: 0 }; q.n++; if (r > q.worst) q.worst = r; if (c < q.cmin) q.cmin = c; if (c > q.cmax) q.cmax = c; stat.set(k, q); return q; };
let n = 0, bad = 0;
while (n < 200000) {
  const T = 205 + 590 * rnd(), p = Math.exp(Math.log(50) + rnd() * Math.log(6.0e9 / 50));
  const s = sh.stateTP(T, p); if (!s) continue;
  // a state inside the element (and for lenses, a random share): take a random energy near
  const h = s.h + (rnd() - 0.5) * 4e5; const e = sh.readPH(p, h, -1); if (e < 0) continue;
  const v = OUT[2], u = h - p * v, t = OUT[4], sx = OUT[3];
  if (!(t > 0.02 && t < 0.98 && sx > 0.02 && sx < 0.98)) continue;   // away from the element's edges
  const e1 = sh.readVU(v, u, e); if (e1 !== e) continue; const p1 = OUT[1];
  const c2 = sh.c2(e);
  const dv = -1e-6 * v; const e2 = sh.readVU(v + dv, u - p1 * dv, e); if (e2 !== e) continue;
  const c2fd = -v * v * (OUT[1] - p1) / dv;
  const k = EK[e] === 0 ? names[EA[e]] : EK[e] === 1 ? names[EA[e]] + ' with ' + names[EB[e]] : 'three phases';
  const c = Math.sqrt(Math.max(0, c2)); const r = Math.abs(c2 - c2fd) / Math.max(Math.abs(c2fd), 1e-9);
  const q = add(k, r, c); if (c2 < 0) q.neg++; if (r > 1e-3) bad++; n++;
}
console.log('kind                      states   sound m/s (least .. most)   worst gap to the squeeze   negative');
for (const [k, q] of [...stat].sort()) console.log(`${k.padEnd(24)} ${String(q.n).padStart(7)}   ${q.cmin.toFixed(2).padStart(9)} .. ${q.cmax.toFixed(1).padStart(8)}   ${q.worst.toExponential(2)}   ${q.neg}`);
console.log(`${n} states; ${bad} with a gap over 1e-3: ${bad === 0 ? 'PASS' : 'FAIL'}`);
