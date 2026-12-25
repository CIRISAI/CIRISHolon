// s5_null.mjs -- scratch read 5: how far the cost between two kept-member ensembles moves by which members
// are in each, from the readings s4_match.mjs saved. 400 splits of the 144 kept members into two of 72.
import { readFileSync } from 'node:fs';
const SCALE = [8.0, 0.5, 0.5, 0.175];
function assign(cost) {
  const n = cost.length, u = new Array(n + 1).fill(0), v = new Array(n + 1).fill(0), p = new Array(n + 1).fill(0), way = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0; const minv = new Array(n + 1).fill(Infinity), used = new Array(n + 1).fill(false);
    do {
      used[j0] = true; const i0 = p[j0]; let delta = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) if (!used[j]) { const cur = cost[i0 - 1][j - 1] - u[i0] - v[j]; if (cur < minv[j]) { minv[j] = cur; way[j] = j0; } if (minv[j] < delta) { delta = minv[j]; j1 = j; } }
      for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  let total = 0; for (let j = 1; j <= n; j++) total += cost[p[j] - 1][j - 1];
  return total;
}
const dist = (a, b) => a.reduce((t, x, k) => t + Math.abs(x - b[k]) / SCALE[k], 0);
const cost = (A, B) => assign(A.map((a) => B.map((b) => dist(a.o, b.o)))) / A.length;
let z = 0x9E3779B97F4A7C15n;
const rnd = () => { z = (z + 0x9E3779B97F4A7C15n) & 0xFFFFFFFFFFFFFFFFn; let x = z; x = ((x ^ (x >> 30n)) * 0xBF58476D1CE4E5B9n) & 0xFFFFFFFFFFFFFFFFn; x = ((x ^ (x >> 27n)) * 0x94D049BB133111EBn) & 0xFFFFFFFFFFFFFFFFn; x ^= x >> 31n; return Number(x >> 11n) / 2 ** 53; };
for (const f of process.argv.slice(2)) {
  const E = JSON.parse(readFileSync(f, 'utf8')), kept = [...E.R, ...E.R2];
  const fl = [], dr = [], pl = [];
  for (let t = 0; t < 400; t++) {
    const idx = kept.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    const A = idx.slice(0, 72).map((i) => kept[i]), B = idx.slice(72).map((i) => kept[i]);
    fl.push(cost(A, B)); if (E.D) dr.push(cost(E.D, B)); if (E.P) pl.push(cost(E.P, B));
  }
  const st = (a) => { const s = a.slice().sort((x, y) => x - y), m = s.reduce((x, y) => x + y, 0) / s.length; return `mean ${m.toFixed(4)}, from ${s[0].toFixed(4)} to ${s.at(-1).toFixed(4)}, 5th to 95th of a hundred ${s[Math.floor(0.05 * s.length)].toFixed(4)} to ${s[Math.floor(0.95 * s.length)].toFixed(4)}`; };
  console.log(`${f}: as run, cost(R2, R) ${cost(E.R2, E.R).toFixed(4)}${E.D ? `, cost(D, R) ${cost(E.D, E.R).toFixed(4)}` : ''}${E.P ? `, cost(P, R) ${cost(E.P, E.R).toFixed(4)}` : ''}`);
  console.log(`  two kept halves: ${st(fl)}`);
  if (E.D) console.log(`  the drawn ensemble against a kept half: ${st(dr)}`);
  if (E.P) console.log(`  the planted fault against a kept half: ${st(pl)}`);
}
