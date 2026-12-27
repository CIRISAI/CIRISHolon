// A row of the line cold 270 (notes/VALUES.md): a group of four walks, its second half read.
// usage: node rows.mjs GROUP PS [--out DIR]
//   GROUP is c270 or s270, PS the walk's length. The part read is past PS / 2. Every error is the spread of the four
//   walks' own means. The row tells the density, the potential, V_s - V, the potential's slope, the four heats, the
//   places' temperature, the mean own widths and the springs' own counts, then the density of each quarter of the
//   walk and of the two halves of the part read, and whether the walks are at rest.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { groupsOf } from '../../../walk5g.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const [name, ps] = [argv[0], Number(argv[1])], out = flag('--out', join(here, 'walks'));
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
const say = (v, k) => `${mean(v).toFixed(k)} ± ${sem(v).toFixed(k)}`;
// the walks' own means of column c over the lines with lo < ps <= hi
const all = groupsOf(out, 0).get(name);
if (!all || all.walks.length !== 4) { console.log(`${name}: four ended walks are not in ${out}`); process.exit(1); }
const part = (c, lo, hi) => all.walks.map((w) => mean(w.filter((l) => l[0] > lo && l[0] <= hi).map((l) => l[c])));
// a walk's slope of column c by time over lo < ps <= hi, by least squares
const slope = (c, lo, hi) => all.walks.map((w) => {
  const l = w.filter((x) => x[0] > lo && x[0] <= hi), t0 = mean(l.map((x) => x[0])), y0 = mean(l.map((x) => x[c]));
  return l.reduce((s, x) => s + ((x[0] - t0) * (x[c] - y0)), 0) / l.reduce((s, x) => s + ((x[0] - t0) ** 2), 0);
});
const from = ps / 2, read = (c) => part(c, from, ps);
console.log(`${name}: ${all.n} molecules of ${all.law}, ${all.mode}, ${all.kelvin} K, four walks of ${ps} ps, `
  + `${from} ps left out and ${ps - from} ps read`);
console.log(`  density ${say(read(1), 4)} g/cm3; the four walks ${read(1).map((x) => x.toFixed(4)).join(' ')}`);
console.log(`  potential ${say(read(2), 3)} kJ/mol a molecule`);
console.log(`  V_s - V ${say(read(9), 4)} kJ/mol a molecule`);
const sl = slope(2, from, ps).map((x) => 100 * x);
console.log(`  the potential's slope ${say(sl, 3)} kJ/mol a molecule a 100 ps`);
console.log(`  the four heats ${[5, 6, 7, 8].map((c) => say(read(c), 2)).join(', ')} K`);
console.log(`  temperature ${say(read(3), 2)} K, the places' ${say(read(4), 2)} K`);
console.log(`  mean own widths ${say(read(10), 4)} A, ${[11, 12, 13].map((c) => say(read(c), 4)).join(', ')} rad`);
console.log(`  the springs' own counts ${say(read(14), 4)} kJ/mol a molecule`);
for (let q = 0; q < 4; q++) {
  const [lo, hi] = [(q * ps) / 4, ((q + 1) * ps) / 4];
  console.log(`  quarter ${q + 1}, ${lo} to ${hi} ps: ${say(part(1, lo, hi), 4)} g/cm3, `
    + `${say(part(2, lo, hi), 3)} kJ/mol`);
}
const [a, b] = [part(1, from, (from + ps) / 2), part(1, (from + ps) / 2, ps)];
const apart = Math.abs(mean(a) - mean(b)), joint = Math.hypot(sem(a), sem(b));
const still = [apart <= 2 * joint, Math.abs(mean(sl)) <= 2 * sem(sl)];
console.log(`  the halves of the part read: ${say(a, 4)} and ${say(b, 4)} g/cm3, ${(apart / joint).toFixed(2)} joint `
  + `errors apart: ${still[0] ? 'agree' : 'differ'}`);
console.log(`  the slope is ${(Math.abs(mean(sl)) / sem(sl)).toFixed(2)} of its errors from zero: `
  + `${still[1] ? 'within two' : 'past two'}`);
console.log(`  at rest: ${still[0] && still[1] ? 'yes' : 'no'}; the bar of 0.0010 g/cm3 on the density's error: `
  + `${sem(read(1)) <= 0.0010 ? 'met' : 'missed'}`);
