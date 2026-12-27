// Law 7's ice at rest (grow5s.mjs --cold's rest: a column of 5 cells, 6 ps in a bath at 1 K), and from it a
// molecule of the middle cell with its four nearest neighbours. node ice.mjs SIDE OUT.json
import { writeFileSync } from 'node:fs';
import * as T from './lib.mjs';
const [SIDE_ = '21.85', OUT = 'ice5.json'] = process.argv.slice(2), side = Number(SIDE_), NZ = 5;
const mod = T.moduleOf(), G = T.G, t0 = T.cpu();
const m = G.column(G.opened(mod), NZ, side, G.rise(side)), n = m.X.m_n();
G.bathed(m, 1.0, 6.0, G.HOT);
const f = G.frameOf(m), r = f.r, e = m.X.m_e_pot() / n, tall = G.cellOf(f, NZ);
console.log(`ice at rest: ${n} molecules, side ${f.side}, a cell ${tall.toFixed(3)} A tall, ${e.toFixed(3)} kJ/mol a molecule (free ends in it), T ${m.X.m_temp().toFixed(2)} K, ${(T.cpu() - t0).toFixed(0)} s`);
const O = (i) => [r[9 * i], r[9 * i + 1], r[9 * i + 2]], img = (d) => d - side * Math.round(d / side);
// the middle cell's molecules (120 a cell, cells in order of height), the one nearest the axis and mid-height
const mid = Array.from({ length: 120 }, (_, k) => 120 * Math.floor(NZ / 2) + k), zs = mid.map((i) => O(i)[2]), zm = zs.reduce((a, b) => a + b, 0) / 120;
const cx = side / 2, d0 = (i) => { const o = O(i); return Math.hypot(img(o[0] - cx), img(o[1] - cx), o[2] - zm); };
const i0 = mid.reduce((b, i) => (d0(i) < d0(b) ? i : b), mid[0]), o0 = O(i0);
const near = Array.from({ length: n }, (_, j) => j).filter((j) => j !== i0).map((j) => { const o = O(j), s = [img(o[0] - o0[0]), img(o[1] - o0[1]), o[2] - o0[2]]; return { j, s, R: Math.hypot(...s) }; }).sort((a, b) => a.R - b.R);
const water = (j, shift) => Array.from({ length: 9 }, (_, k) => r[9 * j + k] + shift[k % 3]);
const zero = [0, 0, 0], out = { side, tall, e, i0, waters: [water(i0, zero)], R: [], kind: [], next: near.slice(4, 8).map((q) => q.R) };
for (const q of near.slice(0, 4)) {
  const o = O(q.j), sh = [o0[0] + q.s[0] - o[0], o0[1] + q.s[1] - o[1], 0], w = water(q.j, sh); out.waters.push(w); out.R.push(q.R);
  // who gives: the least O...H line, from 0's hydrogens to its oxygen (0 gives) or from its hydrogens to 0's oxygen
  const w0 = out.waters[0], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const gives = Math.min(d(w0.slice(3, 6), w.slice(0, 3)), d(w0.slice(6, 9), w.slice(0, 3))), takes = Math.min(d(w.slice(3, 6), w0.slice(0, 3)), d(w.slice(6, 9), w0.slice(0, 3)));
  out.kind.push(gives < takes ? 'takes 0\'s hydrogen' : 'gives 0 a hydrogen');
}
console.log(`molecule ${i0}: neighbours at ${out.R.map((x) => x.toFixed(4)).join(', ')} A (${out.kind.join('; ')}); the next four at ${out.next.map((x) => x.toFixed(3)).join(', ')}`);
writeFileSync(OUT, `${JSON.stringify(out)}\n`);
