// Line shape: a row a group for the report, by walk5g.mjs's own reading of the lines. usage: node rows.mjs DIR
//   [--from ps] [--until ps]. --until leaves out the lines past it, so that a walk of 120 ps tells its first 60.
//   An error is over the four walks where four stand, and else over the walk's blocks of 10 ps.
import { groupsOf, told, atRest } from '../../../walk5g.mjs';

const argv = process.argv.slice(2), num = (f, or) => (argv.includes(f) ? Number(argv[argv.indexOf(f) + 1]) : or);
const from = num('--from', 10), until = num('--until', Infinity);
const say = (v, k) => `${v[0].toFixed(k)} ± ${v[1].toFixed(k)}`;
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
function slopeOf(w, c) {
  const [x0, y0] = [mean(w.map((l) => l[0])), mean(w.map((l) => l[c]))];
  const sxx = w.reduce((s, l) => s + ((l[0] - x0) ** 2), 0);
  const b = w.reduce((s, l) => s + ((l[0] - x0) * (l[c] - y0)), 0) / sxx;
  const left = w.reduce((s, l) => s + ((l[c] - y0 - (b * (l[0] - x0))) ** 2), 0);
  return [b, Math.sqrt(left / ((w.length - 2) * sxx))];
}
console.log('| walks | read, ps | density, g/cm3 | its halves | potential, kJ/mol | its slope, kJ/mol a ps | '
  + 'at rest | V_s - V, kJ/mol | heats: travel, x, y, z, K | places at, K | own widths: A; rad x, y, z | '
  + 'push, MPa |');
console.log('|---|---|---|---|---|---|---|---|---|---|---|---|');
const ices = new Map();
for (const [name, g0] of groupsOf(argv[0], from)) {
  if (!g0) continue;
  const cut = (w) => w.filter((l) => l[0] <= until + 1e-9);
  const g = { ...g0, walks: g0.walks.map(cut), blocks: g0.blocks.filter((b) => b.at(-1)[0] <= until + 1e-9) };
  const four = g.walks.length >= 4, to = g.walks[0].at(-1)[0];
  const halves = [0, 1].map((h) => g.walks.map((w) => w.slice(h * (w.length / 2), (h + 1) * (w.length / 2))));
  const half = halves.map((ws) => (four ? [mean(ws.map((w) => mean(w.map((l) => l[1])))),
    sem(ws.map((w) => mean(w.map((l) => l[1]))))] : [mean(ws[0].map((l) => l[1])), sem(ws[0].map((l) => l[1]))]));
  const slopes = g.walks.map((w) => slopeOf(w, 2));
  const slope = four ? [mean(slopes.map((s) => s[0])), sem(slopes.map((s) => s[0]))] : slopes[0];
  const apart = half[1][0] - half[0][0], joint = Math.hypot(half[0][1], half[1][1]);
  const rest = Math.abs(apart) <= 2 * joint && Math.abs(slope[0]) <= 2 * slope[1];
  const push = Number.isFinite(g.walks[0][0][15]) ? say(told(g, 15), 0) : '';
  console.log(`| ${name}, ${g.walks.length} of ${g.n} | ${from} to ${to} | ${say(told(g, 1), 4)} | `
    + `${half.map((h) => say(h, 4)).join(', ')} | ${say(told(g, 2), 3)} | ${say(slope, 4)} | `
    + `${rest ? 'yes' : 'no'} | `
    + `${say(told(g, 9), 4)} | ${[5, 6, 7, 8].map((c) => told(g, c)[0].toFixed(2)).join(' ')} | `
    + `${say(told(g, 4), 2)} | `
    + `${[10, 11, 12, 13].map((c) => told(g, c)[0].toFixed(4)).join(' ')} | ${push} |`);
  if (push) {
    const key = `${g.mode}, ${g.kelvin} K${/L$/.test(name) ? ', long' : ''}`;
    ices.set(key, [...(ices.get(key) ?? []), g]);
  }
}
for (const [key, all] of ices) {
  if (all.length < 2) continue;
  const r = atRest(all);
  console.log(`\nthe ice, ${key}: nothing pushes at a side of ${say(r.side, 3)} A, ${say(r.rho, 4)} g/cm3, `
    + `${say(r.e, 3)} kJ/mol a molecule`);
}
