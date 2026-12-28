// Line shape: what a group of walks' counts read. usage: node shape_read.mjs DIR [--table FILE]
//   A group is the walks NAME_1, NAME_2, ... of DIR/NAME_k.g.json (shape5g.mjs). For each set of places and each of
//   the three counts it tells the first peak's place and height, the first low's place and depth, the neighbours
//   inside the first low, and the second peak's place and height.
//   A walk's count is smoothed over five shells to find a peak or a low. The place and the height are then those of
//   the parabola of least squares through the walk's own shells within HALF of it: 0.10 angstrom for the first
//   peak, 0.20 for the low and the second peak. The first peak is the highest shell in the 1 angstrom past the first
//   shell over 0.3; the low the lowest in the 1.2 angstrom past the peak; the second peak the highest in the 1.6
//   angstrom past the low. The neighbours are a walk's plain count at the group's own low, by a line between shells.
//   A number's error is the spread of the walks' own numbers over the root of their count.
//   --table writes the group's mean counts, a line a shell. --md prints the rows as a table for the report.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
export const HALF = { peak: 0.10, low: 0.20, second: 0.20 };

// the parabola of least squares through the shells within half of shell k: its turning place and its height there
export function turnOf(g, bin, k, half) {
  const w = Math.round(half / bin), pts = [];
  for (let i = Math.max(0, k - w); i <= Math.min(g.length - 1, k + w); i++) pts.push([(i - k) * bin, g[i]]);
  const s = [0, 1, 2, 3, 4].map((p) => pts.reduce((a, [x]) => a + (x ** p), 0));
  const t = [0, 1, 2].map((p) => pts.reduce((a, [x, y]) => a + (y * (x ** p)), 0));
  // the normal equations of c0 + c1 x + c2 x^2
  const det = (m) => (m[0][0] * ((m[1][1] * m[2][2]) - (m[1][2] * m[2][1])))
    - (m[0][1] * ((m[1][0] * m[2][2]) - (m[1][2] * m[2][0])))
    + (m[0][2] * ((m[1][0] * m[2][1]) - (m[1][1] * m[2][0])));
  const A = [[s[0], s[1], s[2]], [s[1], s[2], s[3]], [s[2], s[3], s[4]]], d = det(A);
  const c = [0, 1, 2].map((j) => det(A.map((row, i) => row.map((x, q) => (q === j ? t[i] : x)))) / d);
  const x = Math.abs(c[2]) > 1e-12 ? -c[1] / (2 * c[2]) : 0.0;
  // a parabola that turns outside its shells, as on an ice's empty low, gives the shell's own place and its mean
  if (Math.abs(x) > half) return [(k + 0.5) * bin, mean(pts.map((p) => p[1]))];
  return [((k + 0.5) * bin) + x, c[0] + (c[1] * x) + (c[2] * x * x)];
}
// the four turnings of one count: { peak, low, second } each [place, height], and the shells they were found at
export function shapeOf(g, bin) {
  const smooth = g.map((_, i) => mean(g.slice(Math.max(0, i - 2), i + 3)));
  const best = (from, reach, sign) => {
    let k = from;
    for (let i = from; i < Math.min(g.length, from + Math.round(reach / bin)); i++) {
      if (sign * smooth[i] > sign * smooth[k]) k = i;
    }
    return k;
  };
  const rise = smooth.findIndex((x) => x > 0.3), k1 = best(rise, 1.0, 1), k2 = best(k1, 1.2, -1);
  const k3 = best(k2, 1.6, 1);
  return { peak: turnOf(g, bin, k1, HALF.peak), low: turnOf(g, bin, k2, HALF.low),
    second: turnOf(g, bin, k3, HALF.second) };
}
// a walk's plain count within r, by a line between two shells' outer edges
export function within(n, bin, r) {
  const x = (r / bin) - 1, k = Math.floor(x), t = x - k;
  return ((1 - t) * n[k]) + (t * n[k + 1]);
}
// the groups of a folder: name -> the walks' records
export function groupsOf(dir) {
  const groups = new Map();
  for (const f of readdirSync(dir).filter((x) => /_\d+\.g[\d-]*\.json$/.test(x)).sort()) {
    const [, base, part] = /^(.*)_\d+\.g([\d-]*)\.json$/.exec(f), name = part ? `${base} ${part} ps` : base;
    groups.set(name, [...(groups.get(name) ?? []), JSON.parse(readFileSync(join(dir, f), 'utf8'))]);
  }
  return groups;
}
// a group's rows: for each set and count, each number as [mean, error]
export function rowsOf(walks) {
  const rows = [], bin = walks[0].bin, of = (v) => [mean(v), v.length > 1 ? sem(v) : NaN];
  for (const set of Object.keys(walks[0].sets)) for (const kind of ['OO', 'OH', 'HH']) {
    const each = walks.map((w) => shapeOf(w.sets[set][kind].g, bin));
    const pooled = walks[0].sets[set][kind].g.map((_, i) => mean(walks.map((w) => w.sets[set][kind].g[i])));
    const low = shapeOf(pooled, bin).low[0];
    rows.push({ set, kind, low, pooled,
      peak: [0, 1].map((c) => of(each.map((e) => e.peak[c]))),
      lowAt: [0, 1].map((c) => of(each.map((e) => e.low[c]))),
      second: [0, 1].map((c) => of(each.map((e) => e.second[c]))),
      near: of(walks.map((w) => within(w.sets[set][kind].n, bin, low))),
      far: of(walks.map((w) => mean(w.sets[set][kind].g.slice(-25)))),
      density: of(walks.map((w) => w.sets[set].density)), frames: mean(walks.map((w) => w.sets[set].frames)) });
  }
  return rows;
}
function main(argv) {
  const dir = argv[0], table = argv.includes('--table') ? argv[argv.indexOf('--table') + 1] : null;
  const say = (v, k) => `${v[0].toFixed(k)} ± ${v[1].toFixed(k)}`, lines = [], md = argv.includes('--md');
  if (md) console.log('| walks | places | count | first peak, A | its height | first low, A | its depth | '
    + 'neighbours inside the low | second peak, A | its height |\n|---|---|---|---|---|---|---|---|---|---|');
  for (const [name, walks] of groupsOf(dir)) {
    const w = walks[0], rows = rowsOf(walks);
    if (md) {
      for (const r of rows) console.log(`| ${name}, ${walks.length} | ${r.set} | ${r.kind} | ${say(r.peak[0], 3)} | `
        + `${say(r.peak[1], 3)} | ${say(r.lowAt[0], 3)} | ${say(r.lowAt[1], 3)} | ${say(r.near, 3)} inside `
        + `${r.low.toFixed(3)} A | ${say(r.second[0], 3)} | `
        + `${say(r.second[1], 3)} |`);
      for (const r of rows) lines.push([name, r.set, r.kind, ...r.pooled.map((x) => x.toFixed(4))].join('\t'));
      continue;
    }
    console.log(`${name}: ${walks.length} walks, ${w.mode}, ${w.kelvin} K`
      + `${w.ice ? `, ice at a side of ${w.side}` : ''}`
      + `, ${w.kind === 1 ? 'coins' : 'three values'}, a frame every ${w.frame} ps past ${w.from} ps`
      + `${w.to ? ` to ${w.to} ps` : ''}`);
    for (const r of rows) {
      if (r.kind === 'OO') console.log(`  ${r.set}: ${r.frames} frames a walk, divided by ${say(r.density, 4)} `
        + 'g/cm3 in '
        + 'the middle third');
      console.log(`    ${r.kind}  first peak ${say(r.peak[0], 3)} A, ${say(r.peak[1], 3)}; first low `
        + `${say(r.lowAt[0], 3)} A, ${say(r.lowAt[1], 3)}; ${say(r.near, 3)} neighbours inside `
        + `${r.low.toFixed(3)} A; `
        + `second peak ${say(r.second[0], 3)} A, ${say(r.second[1], 3)}; ${say(r.far, 3)} from 5.5 to 6 A`);
      lines.push([name, r.set, r.kind, ...r.pooled.map((x) => x.toFixed(4))].join('\t'));
    }
  }
  if (table) {
    const bin = [...groupsOf(dir).values()][0][0].bin;
    writeFileSync(table, `${['group', 'set', 'count', ...lines[0].split('\t').slice(3)
      .map((_, i) => ((i + 0.5) * bin).toFixed(2))].join('\t')}\n${lines.join('\n')}\n`);
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
