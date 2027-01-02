// Where what a thing at rest gives off sits, by whole turn: how far the light's wave is from a wave of whole cells
// (2 pi a cell on some axes, which the walker's own waves cannot tell from none), and the walker's phase after.
// usage: node where.mjs [points]
import { PI, AX, levels, light, giveBeat, turnsAt, ways, spread, spreadPoints, between } from '../whole_turn/walk.mjs';
const n = +process.argv[2] || 200000, next = spreadPoints(3, 0.5), T = turnsAt(0, 3);
const by = [0, 0, 0, 0], near = [0, 0, 0, 0], rec = [0, 0, 0, 0], onAxis = [0, 0, 0, 0];
for (let p = 0; p < n; p++) {
  const x = next(), l = AX.map((a) => 4 * PI * (x[a] - 0.5)), g = light(l), W = 6 * g.w;
  const { J, V } = giveBeat([0, 0, 0], l, g.w, T), q = levels(V); let up = 0;
  for (const i of [[1, 0, 0, 0], [0, 0, 1, 0]]) up += ways(J.map((A) => between(q.up, A, i)), g);
  const t = Math.round((q.w + W) / (2 * PI)); if (t > 3) continue;
  const c = up / 2 * spread(q.w + W, 64);
  // distance to the nearest wave of whole cells, none left out but the still wave
  const d = AX.map((a) => Math.abs(l[a] - 2 * PI * Math.round(l[a] / (2 * PI)))), whole = AX.some((a) => Math.round(l[a] / (2 * PI)) !== 0);
  by[t] += c; rec[t] += c * q.w / PI; if (whole && Math.max(...d) < PI / 4) near[t] += c;
  if (AX.filter((a) => Math.abs(l[a]) > PI / 6).length === 1) onAxis[t] += c;
}
const sh = (a) => a.map((x, i) => by[i] ? (x / by[i]).toFixed(3) : '-').join(', ');
console.log(`points ${n}; by whole turn 0 to 3: ${by.map((x) => (x / n).toFixed(3)).join(', ')}`);
console.log(`the walker's mean phase after, as a share of half a turn: ${sh(rec)}`);
console.log(`share within an eighth of a turn a cell of a wave of whole cells: ${sh(near)} (that box holds ${(7 / 64).toFixed(3)} of all waves)`);
console.log(`share with a part over a twelfth of a turn a cell on one axis only: ${sh(onAxis)}`);
