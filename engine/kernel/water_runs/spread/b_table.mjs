// Line spread B: a row a walk of a folder of walk5g.mjs's walks, past --from ps (10), by walk5g.mjs's own reading
// of the lines. usage: node b_table.mjs [--from ps] [--out DIR]
// A row: the name, the ps read, the density g/cm3, the potential kJ/mol, the four heats K, V_s - V kJ/mol, the four
// widths, the springs' own counts kJ/mol, the push MPa for ice, and the potential's slope over the ps read, kJ/mol
// a ps, by least squares on the lines. A mean's error is the spread of blocks of 10 ps over the root of their count.
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { groupsOf } from '../../walk5g.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const dir = flag('--out', join(here, 'b')), from = Number(flag('--from', 10));
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => (v.length > 1
  ? Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1))) : NaN);
const names = readdirSync(dir).filter((x) => /_\d+\.txt$/.test(x)).sort();
const groups = groupsOf(dir, from), seen = new Map();
for (const f of names) {
  const g = groups.get(f.replace(/_\d+\.txt$/, ''));
  if (!g || !groups.has(f.replace(/_\d+\.txt$/, '')) || groups.get(`${f} `) === null) continue;
  const i = seen.get(g) ?? 0, w = g.walks[i], per = Math.max(1, Math.round(10 / (w[1][0] - w[0][0])));
  seen.set(g, i + 1);
  const col = (c, k) => {
    const blocks = Array.from({ length: Math.floor(w.length / per) },
      (_, b) => mean(w.slice(per * b, per * (b + 1)).map((l) => l[c])));
    return `${mean(w.map((l) => l[c])).toFixed(k)} ± ${sem(blocks).toFixed(k)}`;
  };
  const t0 = mean(w.map((l) => l[0])), e0 = mean(w.map((l) => l[2]));
  const slope = w.reduce((s, l) => s + ((l[0] - t0) * (l[2] - e0)), 0) / w.reduce((s, l) => s + ((l[0] - t0) ** 2), 0);
  console.log(`${f.replace('.txt', '')}  ${g.mode} ${g.kelvin} K side ${g.side}  ${w.length * (w[1][0] - w[0][0])} ps  `
    + `${col(1, 4)} g/cm3  ${col(2, 3)} kJ/mol  heats ${[5, 6, 7, 8].map((c) => mean(w.map((l) => l[c])).toFixed(2)).join(' ')}`
    + ` K  V_s - V ${col(9, 4)}  widths ${[10, 11, 12, 13].map((c) => mean(w.map((l) => l[c])).toFixed(4)).join(' ')}  `
    + `springs ${col(14, 4)}${Number.isFinite(w[0][15]) ? `  push ${col(15, 0)} MPa` : ''}  slope `
    + `${slope.toFixed(4)} kJ/mol a ps`);
}
