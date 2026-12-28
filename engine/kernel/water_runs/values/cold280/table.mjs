// The rows of line cold 280 (notes/VALUES.md), from the lines that walk5g.mjs writes. No file of the tier is changed.
// usage: node table.mjs GROUP [--from ps] [--dir DIR]
//   GROUP is c280 or s280: the walks GROUP_1 to GROUP_4 of DIR, walks/ beside this file. The part read is past
//   --from ps, half the walk where the flag is not given. An error is the spread of the four walks' own means over
//   the root of four. A walk's own error is of its blocks of 10 ps.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { groupsOf } from '../../../walk5g.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const dir = flag('--dir', join(here, 'walks')), group = argv[0];
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
const say = (v, k) => `${mean(v).toFixed(k)} ± ${sem(v).toFixed(k)}`;
// the slope of a column over a walk's lines by least squares, a ps
const slope = (w, c) => {
  const [t0, y0] = [mean(w.map((l) => l[0])), mean(w.map((l) => l[c]))];
  return w.reduce((s, l) => s + ((l[0] - t0) * (l[c] - y0)), 0) / w.reduce((s, l) => s + ((l[0] - t0) ** 2), 0);
};
const all = groupsOf(dir, 0).get(group);
if (!all) { console.log(`no ended walks of ${group} in ${dir}`); process.exit(1); }
const ps = all.ps, from = Number(flag('--from', ps / 2)), g = groupsOf(dir, from).get(group);
const col = (w, c) => mean(w.map((l) => l[c])), of = (c) => g.walks.map((w) => col(w, c));
const part = (w, a, b) => w.filter((l) => l[0] > a && l[0] <= b);
const blocks = (w, c) => {
  const per = Math.round(10 / (w[1][0] - w[0][0]));
  return Array.from({ length: Math.floor(w.length / per) }, (_, i) => col(w.slice(per * i, per * (i + 1)), c));
};
const sha = (i) => {
  const f = join(here, 'logs', `${group}_${i}.sha256`);
  return existsSync(f) ? readFileSync(f, 'utf8').slice(0, 64) : 'not kept';
};
console.log(`${group}: ${g.n} molecules of ${g.law}, ${g.mode}, ${g.kelvin} K, ${g.walks.length} walks of ${ps} ps, `
  + `${from} ps left out and ${ps - from} ps read`);
console.log(`module sha256, walk 1: ${sha(1)}`);
console.log('| walk | density, g/cm3 | potential, kJ/mol | slope, kJ/mol a ps | heats: travel, x, y, z, K | places, K '
  + '| V_s - V, kJ/mol | springs, kJ/mol |');
console.log('|---|---|---|---|---|---|---|---|');
g.walks.forEach((w, i) => console.log(`| ${group}_${i + 1} | ${say(blocks(w, 1), 4)} | ${say(blocks(w, 2), 3)} | `
  + `${slope(w, 2).toFixed(5)} | ${[5, 6, 7, 8].map((c) => col(w, c).toFixed(2)).join(' ')} | `
  + `${col(w, 4).toFixed(2)} | ${say(blocks(w, 9), 4)} | ${col(w, 14).toFixed(4)} |`));
console.log(`| the four | ${say(of(1), 4)} | ${say(of(2), 3)} | ${say(g.walks.map((w) => slope(w, 2)), 5)} | `
  + `${[5, 6, 7, 8].map((c) => say(of(c), 2)).join(', ')} | ${say(of(4), 2)} | ${say(of(9), 4)} | ${say(of(14), 4)} |`);
console.log(`mean own widths: travel ${say(of(10), 4)} angstrom; turnings about x, y, z ${say(of(11), 4)}, `
  + `${say(of(12), 4)}, ${say(of(13), 4)} rad`);
console.log(`the temperature of the walk ${say(of(3), 2)} K`);
// the quarters of the whole walk, and the halves of the part read
const quarters = [0, 1, 2, 3].map((q) => all.walks.map((w) => col(part(w, (q * ps) / 4, ((q + 1) * ps) / 4), 1)));
console.log(`density by quarters of the walk, g/cm3: ${quarters.map((v) => say(v, 4)).join('; ')}`);
const quartE = [0, 1, 2, 3].map((q) => all.walks.map((w) => col(part(w, (q * ps) / 4, ((q + 1) * ps) / 4), 2)));
console.log(`potential by quarters of the walk, kJ/mol: ${quartE.map((v) => say(v, 3)).join('; ')}`);
all.walks.forEach((w, i) => console.log(`  ${group}_${i + 1} by quarters, g/cm3: `
  + `${[0, 1, 2, 3].map((q) => col(part(w, (q * ps) / 4, ((q + 1) * ps) / 4), 1).toFixed(4)).join(' ')}`));
const mid = (from + ps) / 2, h = [[from, mid], [mid, ps]].map(([a, b]) => g.walks.map((w) => col(part(w, a, b), 1)));
const joint = Math.hypot(sem(h[0]), sem(h[1])), apart = mean(h[1]) - mean(h[0]);
const sl = g.walks.map((w) => slope(w, 2));
const halves = Math.abs(apart) <= 2 * joint, flat = Math.abs(mean(sl)) <= 2 * sem(sl);
console.log(`halves of the part read: ${say(h[0], 4)} and ${say(h[1], 4)} g/cm3, apart by ${apart.toFixed(4)} with `
  + `a joint error of ${joint.toFixed(4)}: ${halves ? 'agree' : 'do not agree'} within two joint errors`);
console.log(`the potential's slope ${say(sl, 5)} kJ/mol a ps: ${flat ? 'within' : 'not within'} two errors of zero`);
console.log(`at rest: ${halves && flat ? 'yes' : 'no'}`);
console.log(`the bar, an error of at most 0.0010 g/cm3: ${sem(of(1)) <= 0.0010 ? 'met' : 'missed'} at `
  + `${sem(of(1)).toFixed(4)}`);
