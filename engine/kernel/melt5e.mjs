// Where the kernel's own ice melts under the spread, by the free energies (briefs/KEPT.md, choice 11): what the
// spread adds to the ice's free energy less what it adds to the liquid's, from the units F of row5e.mjs, laid on law
// 7's classical melting.
// usage: node melt5e.mjs [--row DIR] [--write]     (from engine/kernel)
//   --row DIR   the pass's folder, water_runs/sheet/pass
//   --write     writes <row>/melt.json, which row5e.mjs read and readings5e.mjs take
// A phase's part at a temperature is half the sum of V_s - V on the classical walk and on the spread walk, and the
// count's own part on the spread walk, a molecule (kept5e.mjs, freeAdded). D(T) is the ice's less the liquid's, a
// line through the temperatures walked. The classical ice's free energy over the liquid's is l (T - Tc)/Tc, with Tc
// and l law 7's classical 284 K and 7.08 kJ/mol (s5s_runs/row/row.json). The melting is the zero of the sum. Its
// error is the error of what the spread moves it by; the classical Tc's own 4 K stands beside it.
// No number of this file is read from water.
import fs from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { freeAdded } from './kept5e.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
export const CLASSICAL = { Tc: 284.0, err: 4.0, ell: 7.08 };
export function melting(dir) {
  const get = (u) => {
    const f = join(dir, `${u.replaceAll(':', '_')}.json`);
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).row : null;
  };
  const temps = [...new Set(fs.readdirSync(dir).map((f) => /^F_ice_(\d+)_s\.json$/.exec(f)?.[1]).filter(Boolean))]
    .map(Number).sort((a, b) => a - b);
  const rows = temps.map((T) => {
    const part = (phase) => {
      const [s, c] = ['s', 'c'].map((w) => get(`F:${phase}:${T}:${w}`));
      if (!s || !c) return null;
      return { add: freeAdded(c.gap[0], s.gap[0], s.phi[0]), err: Math.hypot(0.5 * c.gap[1], 0.5 * s.gap[1], s.phi[1]),
        t: s.t[0], gap: [c.gap, s.gap], phi: s.phi, K: s.K, four: [c.four, s.four] };
    };
    const [ice, liq] = [part('ice'), part('liq')];
    if (!ice || !liq) return null;
    // the walk's own temperature of the two spread walks
    const t = 0.5 * (ice.t + liq.t), D = ice.add - liq.add, err = Math.hypot(ice.err, liq.err);
    return { T, t, ice, liq, D, D_err: err, d: ((CLASSICAL.ell * (t - CLASSICAL.Tc)) / CLASSICAL.Tc) + D, err };
  }).filter(Boolean);
  if (rows.length < 2) return { rows, T: null };
  // the zero of l (T - Tc)/Tc + D(T), D a line through the first and the last row
  const [a, b] = [rows[0], rows.at(-1)], slope = (b.D - a.D) / (b.t - a.t), k = CLASSICAL.ell / CLASSICAL.Tc;
  const zero = (Da, Db) => {
    const s = (Db - Da) / (b.t - a.t);
    return ((k * CLASSICAL.Tc) - Da + (s * a.t)) / (k + s);
  };
  const T = zero(a.D, b.D), err = Math.hypot(zero(a.D + a.D_err, b.D) - T, zero(a.D, b.D + b.D_err) - T);
  return { rows, T, err, slope, moved: T - CLASSICAL.Tc };
}
const me = fileURLToPath(import.meta.url);
if (process.argv[1] === me) {
  const dir = resolve(flag('--row', join(here, 'water_runs', 'sheet', 'pass'))), m = melting(dir), fx = (x, k) => x.toFixed(k);
  for (const r of m.rows) {
    console.log(`${r.T} K, the walk's own ${fx(r.t, 1)} K: the spread adds ${fx(r.ice.add, 3)} ± ${fx(r.ice.err, 3)} `
      + `kJ/mol to a molecule of ice and ${fx(r.liq.add, 3)} ± ${fx(r.liq.err, 3)} to one of the liquid; the ice's `
      + `free energy over the liquid's ${fx(r.d, 3)} ± ${fx(r.err, 3)} kJ/mol`);
  }
  if (m.T === null) console.log('melt5e: two temperatures with their four units each are needed');
  else {
    console.log(`the ice melts at ${fx(m.T, 1)} ± ${fx(m.err, 1)} K by the free energies, ${fx(m.moved, 1)} K from law `
      + `7's classical ${CLASSICAL.Tc} ± ${CLASSICAL.err} K`);
    if (argv.includes('--write')) {
      fs.writeFileSync(join(dir, 'melt.json'), `${JSON.stringify({ unit: 'melt', scale: 1, T: m.T, err: m.err,
        how: `the free energies: what the spread adds to ice less what it adds to the liquid, on law 7's classical `
          + `${CLASSICAL.Tc} ± ${CLASSICAL.err} K; the error is that of the spread's move`,
        moved: m.moved, classical: CLASSICAL, rows: m.rows.map((r) => ({ T: r.t, d: r.d, err: r.err })),
        parts: m.rows })}\n`);
    }
  }
}
