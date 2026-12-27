// A row of the cold 260 line: what a group of four walks reads, as VALUES.md asks it told.
// usage: node row.mjs GROUP [--out DIR]     GROUP is c260 or s260; DIR is the walks' folder, ./walks
// The second half of a walk is read. Every error is the spread of the four walks' own means. The row tells the
// density of each quarter of the walk, the two halves of the part read, and the potential's slope over the part read
// by a least-squares line a walk. At rest is: the halves agree within two joint errors and the slope is within two
// of its errors of zero.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { groupsOf } from '../../../walk5g.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const dir = flag('--out', join(here, 'walks')), name = argv[0];
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
const g = groupsOf(dir, 0).get(name);
if (!g) { console.log(`${name}: no group of ended walks in ${dir}`); process.exit(1); }
const ps = g.ps, say = (v, k) => `${v[0].toFixed(k)} ± ${v[1].toFixed(k)}`;
// a column's mean over the lines in (a, b] ps: the four walks' mean and its error
const over = (c, a, b) => {
  const v = g.walks.map((w) => mean(w.filter((l) => l[0] > a && l[0] <= b).map((l) => l[c])));
  return [mean(v), sem(v), v];
};
// the slope of a column by time over (a, b], a walk at a time
const slope = (c, a, b) => {
  const v = g.walks.map((w) => {
    const l = w.filter((x) => x[0] > a && x[0] <= b), t0 = mean(l.map((x) => x[0])), y0 = mean(l.map((x) => x[c]));
    return l.reduce((s, x) => s + ((x[0] - t0) * (x[c] - y0)), 0) / l.reduce((s, x) => s + ((x[0] - t0) ** 2), 0);
  });
  return [mean(v), sem(v), v];
};
const h = ps / 2, rho = over(1, h, ps), e = over(2, h, ps), gap = over(9, h, ps);
console.log(`${name}: ${g.n} molecules of ${g.law}, ${g.mode}, ${g.kelvin} K, ${g.walks.length} walks of ${ps} ps, `
  + `${h} ps left out and ${h} ps read`);
console.log(`  density ${say(rho, 4)} g/cm3; the four walks ${rho[2].map((x) => x.toFixed(4)).join(' ')}`);
console.log(`  potential ${say(e, 3)} kJ/mol a molecule; V_s - V ${say(gap, 4)} kJ/mol a molecule`);
const sl = slope(2, h, ps), sr = slope(1, h, ps);
console.log(`  the potential's slope ${(1000 * sl[0]).toFixed(3)} ± ${(1000 * sl[1]).toFixed(3)} J/mol a ps; the `
  + `density's slope ${(1e6 * sr[0]).toFixed(1)} ± ${(1e6 * sr[1]).toFixed(1)} e-6 g/cm3 a ps`);
console.log(`  the four heats ${[5, 6, 7, 8].map((c) => say(over(c, h, ps), 2)).join(', ')} K`);
console.log(`  the temperature ${say(over(3, h, ps), 2)} K; the places stand at ${say(over(4, h, ps), 2)} K`);
console.log(`  the mean own widths ${say(over(10, h, ps), 5)} angstrom, `
  + `${[11, 12, 13].map((c) => say(over(c, h, ps), 5)).join(', ')} rad; the springs' own counts `
  + `${say(over(14, h, ps), 4)} kJ/mol a molecule`);
const q = [0, 1, 2, 3].map((i) => over(1, (i * ps) / 4, ((i + 1) * ps) / 4));
const qe = [0, 1, 2, 3].map((i) => over(2, (i * ps) / 4, ((i + 1) * ps) / 4));
console.log(`  the density by quarters of ${ps / 4} ps: ${q.map((x) => say(x, 4)).join(', ')} g/cm3`);
console.log(`  the potential by quarters: ${qe.map((x) => say(x, 3)).join(', ')} kJ/mol a molecule`);
const apart = Math.abs(q[3][0] - q[2][0]), joint = Math.hypot(q[2][1], q[3][1]);
const halves = apart <= 2 * joint, flat = Math.abs(sl[0]) <= 2 * sl[1];
console.log(`  the two halves of the part read differ by ${apart.toFixed(4)} g/cm3, joint error ${joint.toFixed(4)}: `
  + `${halves ? 'within' : 'outside'} two; the potential's slope is ${(Math.abs(sl[0]) / sl[1]).toFixed(2)} of its `
  + `errors from zero: ${flat ? 'within' : 'outside'} two`);
console.log(`  at rest: ${halves && flat ? 'yes' : 'no'}; the bar of 0.0010 g/cm3 on the density's error: `
  + `${rho[1] <= 0.0010 ? 'met' : 'missed'} at ${rho[1].toFixed(4)}`);
