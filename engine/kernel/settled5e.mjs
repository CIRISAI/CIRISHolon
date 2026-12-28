// Whether a box or a slab of the liquid stood still while it was read (briefs/KEPT.md, part 9). Two tests, written
// before the walks they judge:
//   the push: the walls' and the molecules' readings stand within 2.5 joint errors;
//   the filling: the share of the molecules in the outer half of the box (a slab: in the outer twelve bins of forty at
//   either side) is the same in the reading's first half and in its second within 2.5 joint errors, a half's error
//   being the scatter of its three parts, and no less than what a half's mean of so few parts can tell, FLOOR.
// The liquid's columns stand free, with no walls to compare, and draw together where they are not still: at each
// temperature the tall ones' density inside is the short ones' within COLUMN, 0.02 g/cm3 (law 7's classical pass: 0.008
// at the most; the final law's first pass, which was not still: 0.03 to 0.07).
// The free energies' readings, L and F, are told by halves and are not judged: their drift goes beside the melting.
// usage: node settled5e.mjs DIR [unit ...]      prints a line a temperature; the exit is 1 where one is not still
import fs from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const JOINT = 2.5, FLOOR = 0.01, COLUMN = 0.02;
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const sem = (v) => { const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + ((x - m) ** 2), 0) / (v.length - 1) / v.length); };
const share = (b) => { const n = b.n.length, k = n === 4 ? 1 : 12, all = b.n.reduce((a, x) => a + x, 0); let s = 0; for (let i = 0; i < k; i++) s += b.n[i] + b.n[n - 1 - i]; return s / all; };
const three = (v) => [0, 1, 2].map((i) => mean(v.slice(Math.floor((i * v.length) / 3), Math.floor(((i + 1) * v.length) / 3))));
export function still(r) {
  const s = r.blocks.map(share), h = s.length >> 1, [a, b] = [three(s.slice(0, h)), three(s.slice(h))];
  const push = (r.walls.mean - r.molecules.mean) / Math.hypot(r.walls.err, r.molecules.err);
  const fill = (mean(b) - mean(a)) / Math.hypot(Math.max(sem(a), FLOOR), Math.max(sem(b), FLOOR));
  return { push, fill, a: mean(a), b: mean(b), ok: Math.abs(push) <= JOINT && Math.abs(fill) <= JOINT };
}
// a density inside of each temperature, the short columns' and the tall ones', from the records of R3
export function columns(records) {
  const at = new Map();
  for (const j of records) for (const t of j.temps) {
    if (!at.has(t.T)) at.set(t.T, { short: [], tall: [] });
    at.get(t.T)[j.unit.startsWith('R3:5:') ? 'short' : 'tall'].push(t.rho);
  }
  return [...at].filter(([, v]) => v.short.length && v.tall.length).sort((a, b) => b[0] - a[0])
    .map(([T, v]) => { const [short, tall] = [mean(v.short), mean(v.tall)]; return { T, short, tall, of: [v.short.length, v.tall.length], ok: Math.abs(tall - short) <= COLUMN }; });
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [dir, ...only] = process.argv.slice(2); let bad = 0, all = 0, short = 0;
  for (const f of fs.readdirSync(resolve(dir)).filter((x) => /^W[12]_[\d.]+\.json$/.test(x)).sort()) {
    const j = JSON.parse(fs.readFileSync(join(dir, f), 'utf8'));
    if (only.length && !only.includes(j.unit)) continue;
    // a trial's reading of under six blocks has no halves to compare; a whole pass's would be a miss
    if (j.scale !== 1 && j.rows.some((r) => r.blocks.length < 6)) { short += j.rows.length; continue; }
    for (const r of j.rows) { const q = still(r); all++; if (!q.ok) bad++; console.log(`${q.ok ? 'still    ' : 'NOT STILL'} ${j.unit.padEnd(9)} ${String(r.T).padStart(4)} K: the push ${q.push.toFixed(1)} joint errors apart, the outer share ${q.a.toFixed(3)} and ${q.b.toFixed(3)}, ${q.fill.toFixed(1)}`); }
  }
  const names = fs.readdirSync(resolve(dir)), load = (f) => JSON.parse(fs.readFileSync(join(dir, f), 'utf8'));
  if (short) console.log(`${short} rows of a trial are too short to tell`);
  if (!only.length) {
    for (const c of columns(names.filter((x) => /^R3_\d+_\d+(_[ab])?\.json$/.test(x)).map(load))) {
      all++; if (!c.ok) bad++;
      console.log(`${c.ok ? 'still    ' : 'NOT STILL'} R3 ${String(c.T).padStart(10)} K: ${c.tall.toFixed(3)} g/cm3 in ${c.of[1]} tall columns, ${c.short.toFixed(3)} in ${c.of[0]} short`);
    }
    for (const f of names.filter((x) => /^L_.*\.json$/.test(x)).sort()) {
      const j = load(f), v = j.row.apart_blocks, h = v.length >> 1, [a, b] = [v.slice(0, h), v.slice(h)];
      console.log(`told      ${j.unit.padEnd(11)}: the second half stands ${(mean(b) - mean(a)).toFixed(3)} kJ/mol over the first, ${((mean(b) - mean(a)) / Math.hypot(sem(a), sem(b))).toFixed(1)} joint errors`);
    }
  }
  console.log(`${all - bad} of ${all} stood still`); process.exit(bad ? 1 : 0);
}
