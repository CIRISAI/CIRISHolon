// What the warm line's groups of walks read (notes/VALUES.md): a group's second half, each number with its error
// over the group's slabs, and whether the group is at rest.
// usage: node read.mjs [DIR] [--part a,b]       (DIR is ./walks; --part is the part read, as shares of the walk)
//   A group is the walks NAME_1 to NAME_4 that have ended. A walk's lines past half its length are read.
//   At rest is: the two halves of the part read agree in density within two joint errors, and the potential's
//   slope over the part read is within two of its errors of zero. A slope is each walk's own line of least squares
//   through its lines; its error is over the walks. Where a walk tells the push on its sides, the pull of a face
//   is told too, with the two halves of the part read.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const argv = process.argv.slice(2), flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const dir = argv[0] && !argv[0].startsWith('--') ? argv[0] : join(dirname(fileURLToPath(import.meta.url)), 'walks');
const [lo, hi] = flag('--part', '0.5,1').split(',').map(Number);
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
const LINE = new RegExp('^\\s*(\\d+\\.\\d) ps {2}(\\S+) g/cm3 {2}(\\S+) kJ/mol {2}(\\S+) K {2}places at (\\S+) K {2}'
  + 'heats (\\S+) (\\S+) (\\S+) (\\S+) K {2}gap (\\S+) kJ/mol {2}widths (\\S+) (\\S+) (\\S+) (\\S+) {2}'
  + 'springs (\\S+) kJ/mol(?: {2}push (\\S+) MPa {2}thick (\\S+) A {2}pull (\\S+) mN/m)?'
  + '(?: {2}at strains (\\S+) (\\S+) (\\S+) pulls (\\S+) (\\S+) (\\S+) mN/m)?');
// the columns of a line: 0 ps, 1 density, 2 potential, 3 temperature, 4 the places' own, 5 to 8 heats, 9 the gap,
// 10 to 13 widths, 14 springs, 15 push, 16 thickness, 17 pull, 18 to 20 three strains, 21 to 23 their pulls
const slopeOf = (w, c) => {
  const t0 = mean(w.map((l) => l[0])), y0 = mean(w.map((l) => l[c]));
  return w.reduce((s, l) => s + ((l[0] - t0) * (l[c] - y0)), 0) / w.reduce((s, l) => s + ((l[0] - t0) ** 2), 0);
};
const groups = new Map();
for (const f of existsSync(dir) ? readdirSync(dir).filter((x) => /_\d+\.txt$/.test(x)).sort() : []) {
  const text = readFileSync(join(dir, f), 'utf8'), name = f.replace(/_\d+\.txt$/, '');
  if (!text.includes('ended')) { console.log(`${f} has not ended and is left out`); continue; }
  const lines = text.split('\n').map((l) => LINE.exec(l)).filter(Boolean).map((l) => l.slice(1).map(Number));
  const ps = lines.at(-1)[0], g = groups.get(name) ?? { head: text.split('\n')[0], walks: [], ps };
  g.walks.push(lines.filter((l) => l[0] > lo * ps + 1e-9 && l[0] <= hi * ps + 1e-9)); groups.set(name, g);
}
const say = (v, k) => `${v[0].toFixed(k)} ± ${v[1].toFixed(k)}`;
for (const [name, g] of groups) {
  const of = (f) => { const v = g.walks.map(f); return [mean(v), v.length > 1 ? sem(v) : NaN]; };
  const col = (c, part = (w) => w) => of((w) => mean(part(w).map((l) => l[c])));
  const first = (w) => w.slice(0, Math.floor(w.length / 2)), last = (w) => w.slice(Math.floor(w.length / 2));
  const quarter = (q) => (w) => w.slice(Math.floor((q * w.length) / 4), Math.floor(((q + 1) * w.length) / 4));
  const [a, b] = [col(1, first), col(1, last)], slope = of((w) => 1000 * slopeOf(w, 2));
  const still = Math.abs(a[0] - b[0]) <= 2 * Math.hypot(a[1], b[1]), flat = Math.abs(slope[0]) <= 2 * slope[1];
  console.log(`${name}: ${g.head.split(', the gap')[0]}`);
  console.log(`  ${g.walks.length} walks of ${g.ps} ps, ${(lo * g.ps).toFixed(0)} ps left out and `
    + `${((hi - lo) * g.ps).toFixed(0)} ps read, ${g.walks[0].length} lines a walk`);
  console.log(`  density ${say(col(1), 4)} g/cm3; by walk ${g.walks.map((w) => mean(w.map((l) => l[1])).toFixed(4))
    .join(' ')}; by quarter of the part read ${[0, 1, 2, 3].map((q) => col(1, quarter(q))[0].toFixed(4)).join(' ')}`);
  console.log(`  potential ${say(col(2), 3)} kJ/mol a molecule; V_s - V ${say(col(9), 4)} kJ/mol; springs `
    + `${say(col(14), 4)} kJ/mol`);
  console.log(`  heats ${[5, 6, 7, 8].map((c) => say(col(c), 2)).join(', ')} K; temperature ${say(col(3), 2)} K; `
    + `places at ${say(col(4), 2)} K`);
  console.log(`  widths ${say(col(10), 5)} A, ${[11, 12, 13].map((c) => say(col(c), 4)).join(', ')} rad`);
  console.log(`  halves ${say(a, 4)} and ${say(b, 4)} g/cm3: ${still ? 'agree' : 'differ'} within two joint errors; `
    + `the potential's slope ${say(slope, 2)} J/mol a ps: ${flat ? 'within' : 'past'} two errors of zero; `
    + `${still && flat ? 'at rest' : 'not at rest'}`);
  if (Number.isFinite(g.walks[0][0][17])) {
    console.log(`  push on the sides ${say(col(15), 2)} MPa; thickness ${say(col(16), 3)} A; pull of a face `
      + `${say(col(17), 2)} mN/m; by walk ${g.walks.map((w) => mean(w.map((l) => l[17])).toFixed(2)).join(' ')}; `
      + `halves ${say(col(17, first), 2)} and ${say(col(17, last), 2)} mN/m`);
    if (Number.isFinite(g.walks[0][0][23])) {
      const s = g.walks[0][0].slice(18, 21), less = (c) => of((w) => mean(w.map((l) => l[c] - l[21])));
      console.log(`  at every fifth look, strains ${s.join(', ')}: pulls ${[21, 22, 23].map((c) => say(col(c), 2))
        .join(', ')} mN/m; less the first, ${say(less(22), 2)} and ${say(less(23), 2)} mN/m`);
    }
  }
}
