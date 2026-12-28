// Where a law's own ice melts under the spread, by the free energies (briefs/KEPT.md, choice 11 and part 8). Three
// terms stand on law 7's classical melting, each the ice's less the liquid's, a molecule, at 250 and 270 K:
//   D(T)  what the spread adds under law 7: half the sum of V_s - V on the classical walk and on the spread walk, and the
//         count's own part on the spread walk (units F, once for every law, in water_runs/sheet/root7)
//   X(T)  what the law adds over law 7 under the spread: half the sum of the mean of (the law less law 7) on law 7's
//         walk and on the law's own, at the same places (units L, in the law's folder; nothing for law 7 itself)
//   w     what law 7's classical ice gains where it is let go from the side of its melting's walks, 21.859 angstrom, to
//         the side where nothing pushes, 22.217: the push times the way, from s5s_runs/row/R1w.json
// usage: node melt5e.mjs [--row DIR] [--root DIR] [--write]     (from engine/kernel)
//   --row DIR   the law's folder, water_runs/sheet/pass        --root DIR   law 7's units F, water_runs/sheet/root7
//   --write     writes <row>/melt.json, which row5e.mjs read and readings5e.mjs take
// The classical ice's free energy over the liquid's is l (T - Tc)/Tc - w, with Tc and l law 7's classical 284 K and
// 7.08 kJ/mol (S5S_RESULTS.md). They stay under any law: law 7 is where the two paths start. D and X are lines through the
// temperatures walked. The melting is the zero of the sum. Its error is that of D and X; the classical Tc's own 4 K
// stands beside it. No number of this file is read from water.
import fs from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { freeAdded } from './kept5e.mjs';
import * as P5 from './pass5e.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
export const CLASSICAL = { Tc: 284.0, err: 4.0, ell: 7.08 }, T = [250, 270];
// the work of the ice from its first side to its own, kJ/mol a molecule: the push on the two sides over the change of
// the area at the cells' own rise, a line between the sides read
export function eased() {
  const get = (f) => JSON.parse(fs.readFileSync(join(here, 's5s_runs', 'row', f), 'utf8'));
  const { side: [to], sides } = get('R1w.json'), from = get('R1.json').side_star, [a, b] = sides;
  const line = (x, k) => a[k][0] + (((x - a.side) / (b.side - a.side)) * (b[k][0] - a[k][0]));
  let w = 0.0; const n = 200, d = (to - from) / n;
  for (let i = 0; i < n; i++) { const x = from + ((i + 0.5) * d); w += (line(x, 'push') * 2.0 * x * d * line(x, 'gap')) / 120.0; }
  return { w: w / 1660.53906717, from, to };
}
export function melting(dir, root = P5.ROOT) {
  const its = P5.getter(dir), base = P5.getter(root), folder = P5.folderOf(dir), own = folder?.digest === P5.LAW7;
  const missing = [], row = (get, u) => { const j = get(u); if (!j) missing.push(u); return j?.row; };
  const rows = T.map((t) => {
    const part = (phase) => {
      const [s, c] = ['s', 'c'].map((w) => row(base, `F:${phase}:${t}:${w}`));
      const [x7, xn] = own ? [{ apart: [0, 0] }, { apart: [0, 0] }] : ['7', 'n'].map((w) => row(its, `L:${phase}:${t}:${w}`));
      if (!s || !c || !x7 || !xn) return null;
      // on the law's own walk the other law heard is law 7, so the law less law 7 is its negative
      return { spread: freeAdded(c.gap[0], s.gap[0], s.phi[0]), spread_err: Math.hypot(0.5 * c.gap[1], 0.5 * s.gap[1], s.phi[1]),
        law: 0.5 * (x7.apart[0] - xn.apart[0]), law_err: 0.5 * Math.hypot(x7.apart[1], xn.apart[1]),
        ends: [x7.apart[0], -xn.apart[0]], gap: [c.gap, s.gap], phi: s.phi, four: [c.four, s.four, x7.four, xn.four] };
    };
    const [ice, liq] = [part('ice'), part('liq')];
    if (!ice || !liq) return null;
    const D = ice.spread - liq.spread, X = ice.law - liq.law;
    return { T: t, t, ice, liq, D, X, sum: D + X, err: Math.hypot(ice.spread_err, liq.spread_err, ice.law_err, liq.law_err) };
  }).filter(Boolean), ease = eased();
  if (rows.length < 2) return { rows, T: null, missing };
  const [a, b] = rows, k = CLASSICAL.ell / CLASSICAL.Tc;
  const zero = (Da, Db) => { const s = (Db - Da) / (b.t - a.t); return (CLASSICAL.ell + ease.w - Da + (s * a.t)) / (k + s); };
  rows.forEach((r) => { r.d = (k * (r.t - CLASSICAL.Tc)) - ease.w + r.sum; });
  const at = zero(a.sum, b.sum), err = Math.hypot(zero(a.sum + a.err, b.sum) - at, zero(a.sum, b.sum + b.err) - at);
  // and with no law's own part: where law 7's ice melts under the spread
  return { rows, T: at, err, missing, moved: at - CLASSICAL.Tc, seven: zero(a.D, b.D), eased: ease };
}
export const lines = (m) => {
  const fx = (x, k = 3) => x.toFixed(k), out = m.rows.map((r) => `${r.T} K: the spread adds ${fx(r.ice.spread)} ± ${fx(r.ice.spread_err)} `
    + `kJ/mol to a molecule of ice and ${fx(r.liq.spread)} ± ${fx(r.liq.spread_err)} to one of the liquid; the law over law 7 `
    + `${fx(r.ice.law)} ± ${fx(r.ice.law_err)} (${r.ice.ends.map((x) => fx(x)).join(' and ')}) and ${fx(r.liq.law)} ± ${fx(r.liq.law_err)} `
    + `(${r.liq.ends.map((x) => fx(x)).join(' and ')}); the ice's free energy over the liquid's ${fx(r.d)} ± ${fx(r.err)}`);
  if (m.T === null) out.push(`no melting by the free energies: none of ${m.missing.join(' ')}`);
  else out.push(`by the free energies the ice melts at ${fx(m.T, 1)} ± ${fx(m.err, 1)} K, ${fx(m.moved, 1)} K from law 7's classical `
    + `${CLASSICAL.Tc} ± ${CLASSICAL.err} K; law 7's under the spread ${fx(m.seven, 1)} K; the classical ice let go to its own side is `
    + `${fx(m.eased.w)} kJ/mol lower`);
  return out;
};
export const write = (dir, m, scale = 1) => fs.writeFileSync(join(dir, 'melt.json'), `${JSON.stringify({ unit: 'melt', scale, T: m.T, err: m.err,
  how: `the free energies: the spread's part and the law's own over law 7, on law 7's classical ${CLASSICAL.Tc} ± ${CLASSICAL.err} K; the `
    + 'error is that of the move', moved: m.moved, classical: CLASSICAL, eased: m.eased, seven: m.seven,
  rows: m.rows.map((r) => ({ T: r.t, d: r.d, err: r.err })), parts: m.rows })}\n`);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = resolve(flag('--row', join(P5.SHEET, 'pass'))), m = melting(dir, resolve(flag('--root', P5.ROOT)));
  lines(m).forEach((l) => console.log(l));
  if (m.T !== null && argv.includes('--write')) write(dir, m, P5.folderOf(dir)?.scale ?? 1);
}
