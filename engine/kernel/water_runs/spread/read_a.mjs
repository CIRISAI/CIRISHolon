// Spread A's readings beside walk5g.mjs's own `read` (notes/SPREADK.md, A4, A5, A7, A8).
// usage: node water_runs/spread/read_a.mjs [--from ps]    from engine/kernel
//   For every folder under water_runs/spread/a: each ended walk's four mean heats past --from ps, 10, with the
//   largest distance from the bath (A7), and its processor's seconds a ps, the median over its lines (A8).
//   Then the ices at rest of coins, three values, own widths and the classical walk, and A4's differences in joint
//   errors. The groups, their errors and the line through the sides are walk5g.mjs's own.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { atRest, groupsOf, told } from '../../walk5g.mjs';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, 'a'), argv = process.argv.slice(2);
const from = Number(argv.includes('--from') ? argv[argv.indexOf('--from') + 1] : 10);
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length, say = (v, k) => `${v[0].toFixed(k)} ± ${v[1].toFixed(k)}`;
const median = (v) => { const s = [...v].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const folders = existsSync(root) ? readdirSync(root).sort() : [], cost = new Map();

// A7 and A8, a walk a line
for (const d of folders) {
  for (const f of readdirSync(join(root, d)).filter((x) => /_\d+\.txt$/.test(x)).sort()) {
    const text = readFileSync(join(root, d, f), 'utf8');
    if (!text.includes('ended')) { console.log(`${d}/${f} has not ended`); continue; }
    const [, mode, kelvin] = /, (spread|classical), ([\d.]+) K/.exec(text), bath = Number(kelvin);
    const lines = text.split('\n').map((l) => /^\s*([\d.]+) ps .*heats (\S+) (\S+) (\S+) (\S+) K .* (\d+) s$/.exec(l))
      .filter(Boolean).map((l) => l.slice(1).map(Number));
    const past = lines.filter((l) => l[0] > from), heats = [1, 2, 3, 4].map((c) => mean(past.map((l) => l[c])));
    if (!past.length) continue;
    const off = Math.max(...heats.map((h) => Math.abs(h - bath)));
    const rate = median(lines.slice(1).map((l, i) => (l[5] - lines[i][5]) / (l[0] - lines[i][0])));
    const n = Number(/^(\d+) waters/.exec(text)[1]);
    if (n === 600 && lines.length >= 8) cost.set(`${d}, ${mode}`, [...(cost.get(`${d}, ${mode}`) ?? []), rate]);
    console.log(`${d}/${f.replace('.txt', '')}: ${mode}, ${lines.at(-1)[0]} ps, heats past ${from} ps `
      + `${heats.map((h) => h.toFixed(2)).join(' ')} K, at most ${off.toFixed(2)} K from ${bath} K, `
      + `${off <= 1.0 ? 'met' : 'MISSED'}; ${rate.toFixed(2)} s a ps`);
  }
}
for (const [k, v] of cost) console.log(`cost, ${k}: ${mean(v).toFixed(2)} s a ps, the mean of ${v.length} walks' medians`);

// the ices at rest
const rest = new Map();
for (const d of folders) {
  for (const mode of ['spread', 'classical']) {
    const all = [...groupsOf(join(root, d), from).values()].filter((g) => g && g.mode === mode && g.ps >= 30
      && Number.isFinite(g.walks[0][0][15]));
    if (all.length < 2) continue;
    const r = atRest(all), at = all.find((g) => g.side === 22.0);
    rest.set(`${d}, ${mode}`, { r, e220: at ? told(at, 2) : null, rho220: at ? told(at, 1) : null });
    console.log(`ice at rest, ${d}, ${mode}, sides ${all.map((g) => g.side).join(' ')}: ${say(r.side, 3)} A, `
      + `${say(r.rho, 4)} g/cm3, ${say(r.e, 3)} kJ/mol${at ? `; at 22.0 A ${say(told(at, 1), 4)} g/cm3, `
      + `${say(told(at, 2), 3)} kJ/mol, push ${say(told(at, 15), 1)} MPa` : ''}`);
  }
}
// A4: coins against three values, in joint errors
const [a, b, c] = ['coins, spread', 'three, spread', 'coins, classical'].map((k) => rest.get(k));
if (a && b) {
  const apart = (x, y) => [x[0] - y[0], Math.hypot(x[1], y[1])];
  const d = apart(a.r.rho, b.r.rho), e = apart(a.e220, b.e220);
  console.log(`A4: coins less three values: the density at rest ${d[0].toFixed(4)} ± ${d[1].toFixed(4)} g/cm3, `
    + `${(d[0] / d[1]).toFixed(2)} joint errors; the energy at 22.0 A ${e[0].toFixed(3)} ± ${e[1].toFixed(3)} kJ/mol, `
    + `${(e[0] / e[1]).toFixed(2)} joint errors`);
}
if (c) {
  for (const [k, x] of [['coins', a], ['three', b], ['own', rest.get('own, spread')]]) {
    if (!x) continue;
    const off = 100 * (1 - (x.r.rho[0] / c.r.rho[0]));
    const err = 100 * (x.r.rho[0] / c.r.rho[0]) * Math.hypot(x.r.rho[1] / x.r.rho[0], c.r.rho[1] / c.r.rho[0]);
    console.log(`${k}: the density at rest stands ${off.toFixed(2)} ± ${err.toFixed(2)}% under the classical walk's`);
  }
}
