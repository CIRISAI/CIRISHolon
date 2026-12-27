// The rows of line cold 290 from the walks' lines beside this file (notes/VALUES.md).
// usage: node cold_table.mjs GROUP [--dir DIR] [--ps 200]
//   GROUP is c290 or s290. The walk's second half is read. An error is the spread of the four walks' own means
//   over the root of four. A walk's slope is by least squares on its lines of the part read.
//   At rest is: the two halves of the part read agree in density within two joint errors, and the potential's
//   slope over the part read is within two of its errors of zero.
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { groupsOf } from '../../../walk5g.mjs';

const argv = process.argv.slice(2), here = dirname(fileURLToPath(import.meta.url));
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const dir = resolve(flag('--dir', here)), name = argv[0], ps = Number(flag('--ps', 200));
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
const say = (v, k) => `${mean(v).toFixed(k)} ± ${sem(v).toFixed(k)}`;
const g = groupsOf(dir, 0).get(name);
if (!g) { console.log(`${name}: no ended walks in ${dir}`); process.exit(1); }
const walks = g.walks.map((w) => w.filter((l) => l[0] <= ps));
const part = (a, b, c) => walks.map((w) => mean(w.filter((l) => l[0] > a && l[0] <= b).map((l) => l[c])));
const slope = (w, c) => {
  const t0 = mean(w.map((l) => l[0])), y0 = mean(w.map((l) => l[c]));
  return w.reduce((s, l) => s + ((l[0] - t0) * (l[c] - y0)), 0) / w.reduce((s, l) => s + ((l[0] - t0) ** 2), 0);
};
const half = ps / 2, read = (c) => part(half, ps, c);
const slopes = walks.map((w) => slope(w.filter((l) => l[0] > half), 2));
const rhoSlopes = walks.map((w) => slope(w.filter((l) => l[0] > half), 1));
console.log(`${name}: ${g.n} molecules of ${g.law}, ${g.mode}, ${g.kelvin} K, ${walks.length} walks of ${ps} ps, `
  + `${half} ps left out and ${ps - half} ps read`);
console.log('| walk | density, g/cm3 | potential, kJ/mol | slope, kJ/mol a ps | heats: travel, x, y, z, K '
  + '| places, K | V_s - V, kJ/mol | widths: A, rad, rad, rad | density by quarters, g/cm3 |');
console.log('|---|---|---|---|---|---|---|---|---|');
const q = [0, 1, 2, 3].map((i) => part((i * ps) / 4, ((i + 1) * ps) / 4, 1));
walks.forEach((w, i) => {
  console.log(`| ${name}_${i + 1} | ${read(1)[i].toFixed(4)} | ${read(2)[i].toFixed(3)} | ${slopes[i].toFixed(5)} | `
    + `${[5, 6, 7, 8].map((c) => read(c)[i].toFixed(2)).join(' ')} | ${read(4)[i].toFixed(2)} | `
    + `${read(9)[i].toFixed(4)} | ${[10, 11, 12, 13].map((c) => read(c)[i].toFixed(4)).join(' ')} | `
    + `${q.map((x) => x[i].toFixed(4)).join(' ')} |`);
});
console.log(`| the four | ${say(read(1), 4)} | ${say(read(2), 3)} | ${say(slopes, 5)} | `
  + `${[5, 6, 7, 8].map((c) => say(read(c), 2)).join(', ')} | ${say(read(4), 2)} | ${say(read(9), 4)} | `
  + `${[10, 11, 12, 13].map((c) => say(read(c), 4)).join(', ')} | ${q.map((x) => say(x, 4)).join(', ')} |`);
console.log(`the springs' own counts: ${say(read(14), 4)} kJ/mol a molecule; the temperature ${say(read(3), 2)} K`);
const [h1, h2] = [q[2], q[3]], joint = Math.hypot(sem(h1), sem(h2)), apart = mean(h2) - mean(h1);
const rhoRest = Math.abs(apart) <= 2 * joint, potRest = Math.abs(mean(slopes)) <= 2 * sem(slopes);
console.log(`the two halves of the part read: ${say(h1, 4)} and ${say(h2, 4)} g/cm3, apart by ${apart.toFixed(4)} `
  + `against two joint errors of ${(2 * joint).toFixed(4)}: ${rhoRest ? 'agree' : 'do not agree'}`);
console.log(`the potential's slope over the part read: ${say(slopes, 5)} kJ/mol a ps: `
  + `${potRest ? 'within' : 'not within'} two errors of zero`);
console.log(`the density's slope over the part read: ${say(rhoSlopes, 6)} g/cm3 a ps`);
console.log(`at rest: ${rhoRest && potRest ? 'yes' : 'no'}; the bar, the density's error at most 0.0010 g/cm3: `
  + `${sem(read(1)) <= 0.0010 ? 'met' : 'missed'} at ${sem(read(1)).toFixed(4)}`);
