// The scripts of kernel tier S8b (briefs/STUFF.md): worlds with a stuff under every parcel, one call a line, in the
// form of scripts8a.txt. The referee and the kernel play the same lines (gate8b.mjs).
//   node scripts8b.mjs --write        prints them to scripts8b.txt
// The rows are those of engine/crates/holon-stuff-ref/src/table.rs, which a test of that crate holds to this file.
import fs from 'fs';
import { fileURLToPath } from 'url';
const NEVER = 50000;
export const STUFFS = {
  nickel: [8.9, 541, 620, 400, 1728, 3186, 297800, 6310000, 0, 0, 0, 0, 4e6, 60, 0.5, 0.4],
  gold: [19.3, 142, 149, 100, 1337.33, 3129, 63700, 1645000, 0, 0, 0, 0, 2e6, 60, 0.3, 0.4],
  iron: [7.87, 620, 824, 450, 1811, 3134, 247300, 6090000, 0, 0, 0, 0, 6e6, 60, 0.6, 0.4],
  granite: [2.65, 790, 1400, 1000, 1533, 3500, 400000, 6000000, 0, 0, 0, 0, 4e5, 30, 0.83, 0.6],
  glass: [2.5, 840, 1300, 1000, 1273, 2500, 100000, 6000000, 0, 0, 0, 0, 6e4, 20, 0.66, 0.4],
  oak: [0.705, 1630, 1630, 1630, NEVER, 60000, 100000, 1000000, 573, 18.0e6, 0.25, 0.03, 3e5, 30, 0.6, 0.5],
  cork: [0.2, 1500, 1500, 1500, NEVER, 60000, 100000, 1000000, 573, 26.0e6, 0.35, 0.03, 1e5, 30, 0.55, 0.6],
  rubber: [0.92, 1880, 1880, 1880, NEVER, 60000, 100000, 1000000, 623, 44.0e6, 0.15, 0.03, 1e7, 60, 0.85, 0.9],
  foam: [0.05, 1470, 2000, 1500, 513, 700, 100000, 900000, 623, 40.0e6, 0.5, 0.03, 2e4, 20, 0.5, 0.5],
  plastic: [0.95, 1700, 2300, 1700, 403, 720, 200000, 800000, 613, 43.0e6, 0.3, 0.03, 2e5, 30, 0.45, 0.3],
};
const NAMES = Object.keys(STUFFS), of = name => NAMES.indexOf(name) + 1, kind = (state, name) => state + 4 * of(name);
const LIQUID = 1, SOLID = 2, GAS = 3;
// the page's world: the unit of heat, the hottest, the glow, pieces on pieces, the bounds; then the rows
const begin = (nx, ny, nz, closed = 63) => [`begin ${nx} ${ny} ${nz} ${closed} 8`, 'law 34 16', 'law 35 6000', 'law 36 8e-9', 'law 37 1', 'law 38 1', ...NAMES.flatMap((n, s) => STUFFS[n].map((v, k) => `stuff ${s + 1} ${k} ${v}`)), 'lay'];
const pool = depth => [`part 15 0 1 64 64 ${2 + depth / 2} 64 64 ${depth / 2} 0`, 'fill 1 0 293 0.3'];
const ball = (name, label, r, x, t) => [`part 15 0 0 ${x.join(' ')} 0 0 0 ${r}`, `fill ${kind(SOLID, name)} ${label} ${t} 0`];
const block = (name, label, h, x, t) => [`part 15 0 1 ${x.join(' ')} ${h.join(' ')} 0`, `fill ${kind(SOLID, name)} ${label} ${t} 0`];
let seed = 0x2545f491; const die = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; }, between = (a, b) => +(a + (b - a) * die()).toFixed(3), pick = n => Math.min(n - 1, Math.floor(die() * n));
const thing = x => `thing 0 1.5 1 14.137 12.723 12.723 12.723 90.478 0.3 0.4 ${x.join(' ')} 0 0 0`;
const scripts = {
  // every stuff in every state at many heats, a torch and a cold spot: the rows, the heat's line, the tools' heats
  'lay.1': [...begin(16, 16, 16), ...NAMES.flatMap((n, s) => [LIQUID, SOLID, GAS].flatMap((st, j) => [25, 293, 900, 1800, 3300, 5900, 9000].map((t, i) => `put ${kind(st, n)} 0 ${3 + s} ${3 + j * 3 + i * 0.3} ${4 + i} 0 0 0 ${t}`))), 'put 1 0 8 8 8 0 0 0 293', 'put 2 0 8 8 9 0 0 0 250', 'put 3 0 8 8 10 0 0 0 400', 'tool 0 8 8 8 3 2e6 20 1700 0', 'tool 1 4 4 4 2 -2e6 250 6000 0', 'say'],
  'fall.1': [...begin(24, 24, 24), ...ball('nickel', 25, 2.2, [12, 12, 12], 293), ...ball('glass', 26, 1.8, [7, 8, 9], 293), 'go 120', 'say'],
  'float.1': [...begin(28, 28, 32), ...pool(10), ...ball('cork', 25, 2.4, [9, 14, 16], 293), ...ball('oak', 26, 2.2, [19, 14, 16], 293), ...block('plastic', 27, [2, 1.5, 1], [14, 21, 16], 293), 'go 180', 'say'],
  'sink.1': [...begin(28, 28, 32), ...pool(10), ...ball('gold', 25, 1.8, [9, 14, 16], 293), ...ball('iron', 26, 2.2, [19, 14, 16], 293), ...block('granite', 27, [2, 1.5, 1], [14, 21, 16], 293), 'go 180', 'say'],
  'melt.1': [...begin(24, 24, 20), ...ball('gold', 25, 2.2, [12, 12, 4.3], 293), 'go 20', 'tool 0 12 12 4 6 3e6 20 1700 0', 'go 200', 'tool 0 12 12 4 0 0 20 1700 0', 'tool 1 12 12 3 12 -3e6 250 6000 0', 'go 240', 'say'],
  'burn.1': [...begin(24, 24, 24), ...block('oak', 25, [2, 2, 1.5], [12, 12, 3.6], 293), ...ball('foam', 26, 1.6, [6, 6, 4], 293), 'tool 0 12 12 3.6 4 2e6 20 700 0', 'tool 1 6 6 4 3 2e6 20 800 0', 'go 100', 'tool 0 12 12 3.6 0 0 20 700 0', 'go 400', 'say'],
  'burn.2': [...begin(24, 24, 24), ...pool(6), ...block('oak', 25, [3, 3, 1], [12, 12, 12], 700), ...block('cork', 26, [2, 2, 1], [6, 6, 12], 650), ...ball('rubber', 27, 1.6, [18, 18, 12], 700), 'go 360', 'say'],
  'break.1': [...begin(28, 28, 28), 'pull 0 0 -2500 0 0', ...ball('glass', 25, 2.4, [14, 14, 16], 293), ...ball('iron', 26, 2.0, [7, 7, 16], 293), ...block('granite', 27, [2, 2, 1.2], [21, 21, 16], 293), 'go 30', 'pull 0 0 -98 0 0', 'go 90', 'say'],
  'break.2': [...begin(28, 28, 28), 'pull 0 0 -2500 0 0', ...block('iron', 25, [5, 5, 1], [14, 14, 3.2], 293), ...ball('glass', 26, 2.2, [14, 14, 14], 293), ...ball('foam', 27, 2.0, [14, 14, 20], 293), 'go 40', 'pull 0 0 -98 0 0', 'go 80', 'say'],
  'boil.1': [...begin(28, 28, 32), ...pool(10), ...ball('nickel', 25, 2.2, [14, 14, 17], 3000), 'go 240', 'say'],
  'boil.2': [...begin(28, 28, 32), ...pool(8), ...ball('iron', 25, 1.8, [9, 14, 15], 5900), ...ball('plastic', 26, 2, [19, 14, 15], 600), ...ball('gold', 27, 1.5, [14, 20, 15], 1500), 'go 240', 'say'],
  'freeze.1': [...begin(24, 24, 20), ...pool(5), ...ball('gold', 25, 1.8, [12, 12, 10], 1600), 'tool 0 12 12 4 5 -3e6 200 6000 40', 'go 300', 'say'],
  // hard things among the stuffs: a hot ball in a pool beside cork and plastic, a cold one in molten gold that sets on it, a held one
  // that knocks glass, a piece that is shoved and one that stands fast
  'thing.1': [...begin(28, 28, 32), ...pool(10), ...ball('cork', 25, 2, [9, 14, 14], 293), ...block('plastic', 26, [2, 1.5, 1], [19, 14, 14], 293), thing([14, 14, 9]), 'heat 1 1.2e6 1300 3000', 'go 240', 'say'],
  'thing.2': [...begin(24, 24, 20), 'part 15 0 0 12 12 5.5 0 0 0 3.4', `fill ${kind(LIQUID, 'gold')} 0 1500 0.2`, thing([12, 12, 12]), 'heat 1 4e6 80 100', 'go 300', 'say'],
  'thing.3': [...begin(28, 28, 28), ...ball('glass', 25, 2.4, [14, 14, 5], 293), ...block('oak', 26, [2, 2, 1], [7, 7, 3.2], 700), ...block('iron', 27, [3, 3, 1], [21, 21, 3.2], 293), 'anchor 27 1', thing([14, 14, 16]), 'heat 1 1e6 900 2000', 'drive 1 1 0 0 -40 0 0 0', 'go 14', 'drive 1 0 0 0 -40 0 0 0', 'shove 26 7 7 4 30 0 60', 'shove 27 21 21 4 0 0 900', 'go 120', 'anchor 27 0', 'lose 1', 'go 60', 'say'],
  // the law as it starts, with a stuff's row: no glow, no bounds, 256 to a J/kg. Cork warm in a pool under a torch
  'plain.1': ['begin 24 24 24 63 8', ...STUFFS.cork.map((v, k) => `stuff ${of('cork')} ${k} ${v}`), 'lay', ...pool(6), ...ball('cork', 25, 2, [12, 12, 10], 360), 'tool 0 12 12 8 4 1e6 20 500 0', 'go 90', 'say'],
  // a glass that the lightest blow would break, let down slower than glass ever breaks
  'slow.1': [...begin(20, 20, 16), `stuff ${of('glass')} 12 1`, 'pull 0 0 -60 0 0', ...ball('glass', 25, 2.4, [10, 10, 5.4], 293), 'go 60', 'say'],
  // loose bits of solid foam, cold by foam's own heat of melting and at rest: they become a piece
  'join.1': [...begin(20, 20, 16), 'part 15 0 1 10 10 3.5 3 3 1.5 0', `fill ${kind(SOLID, 'foam')} 0 293 0`, 'go 60', 'say'],
};
// rough worlds by a die: things of any stuff at any heat, in a pool or on a dry floor, under a torch and a cold spot, with open sides
for (let w = 1; w <= 16; w++) {
  const lines = begin(24, 24, 24, pick(3) ? 63 : pick(64)); if (pick(3)) lines.push(...pool(between(3, 11))); let label = 25;
  for (let k = 1 + pick(4); k > 0; k--) { const n = NAMES[pick(NAMES.length)], x = [between(6, 18), between(6, 18), between(5, 19)], t = pick(2) ? 293 : between(30, 5800); lines.push(...(pick(2) ? ball(n, label++, between(1.2, 2.6), x, t) : block(n, label++, [between(0.8, 2.4), between(0.8, 2.4), between(0.8, 2)], x, t))); }
  if (pick(2)) lines.push(thing([between(6, 18), between(6, 18), between(8, 20)]), `heat 1 ${between(2e5, 4e6)} ${between(60, 1600)} ${between(0, 4000)}`);
  if (pick(2)) lines.push(`tool 0 ${between(6, 18)} ${between(6, 18)} ${between(3, 12)} ${between(2, 6)} ${between(1e5, 4e7)} 20 ${between(400, 6000)} 0`); if (!pick(3)) lines.push(`tool 1 ${between(6, 18)} ${between(6, 18)} ${between(3, 12)} ${between(2, 6)} ${-between(1e5, 4e7)} ${between(20, 270)} 6000 0`);
  if (!pick(3)) lines.push(`pull ${between(-60, 60)} ${between(-60, 60)} ${between(-400, -40)} 0 0`); lines.push(`go ${60 + pick(120)}`); if (pick(2)) lines.push(`pour 200 12 12 18 2 0 0 -5 ${between(280, 370)}`, 'drain 300 12 12 4 6', 'go 40'); lines.push('say'); scripts[`rough.${w}`] = lines;
}
export const text = Object.entries(scripts).map(([name, lines]) => `script ${name}\n${lines.join('\n')}\n`).join('');
if (process.argv[1] === fileURLToPath(import.meta.url)) { if (process.argv.includes('--write')) { fs.writeFileSync(new URL('scripts8b.txt', import.meta.url), text); console.log(`scripts8b.txt: ${Object.keys(scripts).length} scripts, ${text.split('\n').length - 1} lines`); } else process.stdout.write(text); }
