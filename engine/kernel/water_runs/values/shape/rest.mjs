// Line shape: is a group of walks at rest (water_runs/notes/VALUES.md)? usage: node rest.mjs DIR [--from ps]
//   The two halves of the part read agree in density within two joint errors, and the potential's slope over the
//   part read is within two of its errors of zero. Of four walks, a half's density and the slope are the mean of the
//   walks' own and their error the walks' spread over the root of four. Of one walk, a half's error is the spread of
//   its lines over the root of their count, and the slope's error is that of the line of least squares.
import { groupsOf } from '../../../walk5g.mjs';

const argv = process.argv.slice(2), from = argv.includes('--from') ? Number(argv[argv.indexOf('--from') + 1]) : 10;
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
// the slope of column c by least squares and its error from what the line leaves
function slopeOf(w, c) {
  const [x0, y0] = [mean(w.map((l) => l[0])), mean(w.map((l) => l[c]))];
  const sxx = w.reduce((s, l) => s + ((l[0] - x0) ** 2), 0);
  const b = w.reduce((s, l) => s + ((l[0] - x0) * (l[c] - y0)), 0) / sxx;
  const left = w.reduce((s, l) => s + ((l[c] - y0 - (b * (l[0] - x0))) ** 2), 0);
  return [b, Math.sqrt(left / ((w.length - 2) * sxx))];
}
for (const [name, g] of groupsOf(argv[0], from)) {
  if (!g) continue;
  const halves = [0, 1].map((h) => g.walks.map((w) => w.slice(h * (w.length / 2), (h + 1) * (w.length / 2))));
  const four = g.walks.length >= 4;
  const half = halves.map((ws) => (four ? [mean(ws.map((w) => mean(w.map((l) => l[1])))),
    sem(ws.map((w) => mean(w.map((l) => l[1]))))] : [mean(ws[0].map((l) => l[1])), sem(ws[0].map((l) => l[1]))]));
  const slopes = g.walks.map((w) => slopeOf(w, 2));
  const slope = four ? [mean(slopes.map((s) => s[0])), sem(slopes.map((s) => s[0]))] : slopes[0];
  const apart = half[1][0] - half[0][0], joint = Math.hypot(half[0][1], half[1][1]);
  const rest = Math.abs(apart) <= 2 * joint && Math.abs(slope[0]) <= 2 * slope[1];
  console.log(`${name}: halves ${half.map((h) => `${h[0].toFixed(4)} ± ${h[1].toFixed(4)}`).join(' and ')} g/cm3, `
    + `apart by ${(apart / joint).toFixed(1)} joint errors; the potential's slope ${slope[0].toFixed(4)} ± `
    + `${slope[1].toFixed(4)} kJ/mol a ps; ${rest ? 'at rest' : 'NOT at rest'}`);
}
