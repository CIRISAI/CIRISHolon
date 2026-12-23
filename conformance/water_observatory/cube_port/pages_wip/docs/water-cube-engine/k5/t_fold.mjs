// Scratch: every four-corner element's four corner areas (the Jacobian of (s, t) -> (v, u) at its corners).
import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync(process.argv[2] || 'sheet5.json', 'utf8')), N = S.nodes, E = S.els;
const by = {};
for (let e = 0; e < E.length; e++) { const el = E[e]; if (el.n[3] < 0) continue; const P = el.n.map((i) => N[i]);
  const same = (i, j) => P[i][0] === P[j][0] && P[i][1] === P[j][1]; const key = `kind ${el.k} ${S.phases[el.a]}${el.k === 1 ? ' with ' + S.phases[el.b] : ''}`;
  const o = by[key] || (by[key] = { four: 0, three: 0, folded: 0, least: 1 });
  if (same(0, 3) || same(1, 2)) { o.three++; continue; } o.four++;
  const cr = (i, j, k) => (P[j][0] - P[i][0]) * (P[k][1] - P[i][1]) - (P[j][1] - P[i][1]) * (P[k][0] - P[i][0]);
  const c = [cr(0, 1, 3), cr(1, 2, 0), cr(2, 3, 1), cr(3, 0, 2)], big = Math.max(...c.map(Math.abs)), small = Math.min(...c);
  if (!(small > 0)) o.folded++; if (small / big < o.least) o.least = small / big; }
let tot = 0; for (const k of Object.keys(by).sort()) { const o = by[k]; tot += o.folded; console.log(`${k.padEnd(34)} four corners ${String(o.four).padStart(6)}, three ${String(o.three).padStart(4)}, folded ${o.folded}, smallest corner as a share of the largest ${o.least.toFixed(4)}`); }
console.log('folded in all: ' + tot);
