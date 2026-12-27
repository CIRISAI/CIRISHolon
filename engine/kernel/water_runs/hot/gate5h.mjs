// Line hot (issue #552): the one gate of the hot slabs' readers. A line a test, and a last line with the count.
//
//   node gate5h.mjs [--reader FILE] [--runs DIR] [--no-runs]      (from engine/kernel/water_runs/hot)
//
// H1 real water's two densities: equal push and equal Gibbs energy; one atmosphere at 373.124 K
// H2 the universal law's reader on real water at 590, 610, 625 and 635 K: within 3 K of 647.096 K (HOT.md, task 2)
// H3 the reader on a declared law: its own numbers back, and its stated error is the scatter of 400 draws
// H4 the profile's reader on a declared slab: its five numbers back, and under a declared scatter
// H5 the bins: a declared count is its density
// H6 the walked slabs: the kernel's own bins against the oxygens', the two gauges, the two halves of each read
// H7 the slab of twice the molecules against the slab of 5 cells at its temperature
// Bars: H1 1e-9 and 0.1%; H2 3 K; H3 1e-9 and a ratio of 0.7 to 1.4; H4 1e-7 and 3 of the scatter's own errors;
// H5 1e-12; H6 2% for the bins, for they are counted by two sites, and 3 errors for the rest; H7 3 errors.
// plants5h.mjs plants a fault in a copy of read5h.mjs and runs this whole gate on it.
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import fs from 'node:fs';

const HERE = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const R = await import(pathToFileURL(resolve(flag('--reader', join(HERE, 'read5h.mjs')))));
const RUNS = resolve(flag('--runs', join(HERE, 'runs'))), WALKED = !argv.includes('--no-runs');
let tests = 0, green = 0;
function test(name, body) {
  tests++;
  let red = [], text = '';
  try { text = body((ok, why) => { if (!ok) red.push(why); }); } catch (e) { red = [`it threw: ${e.message}`]; }
  if (!red.length) green++;
  console.log(`${name}: ${red.length ? `RED: ${red.slice(0, 3).join('; ')}` : text}`);
}
// a seeded draw, uniform and then normal
let seed = 0x2545F491;
const uni = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return (seed + 0.5) / 4294967296; };
const normal = () => Math.sqrt(-2.0 * Math.log(uni())) * Math.cos(2.0 * Math.PI * uni());
const mean = (v) => v.reduce((a, b) => a + b, 0.0) / v.length, sd = (v) => { const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + ((x - m) ** 2), 0.0) / (v.length - 1)); };
const TEMPS = [590, 610, 625, 635];

test('H1 real water', (want) => {
  let worst = 0.0;
  for (const T of TEMPS) { const s = R.saturation(T); worst = Math.max(worst, s.dp, s.dg); want(s.rhoL > s.rhoV && s.rhoV > 0, `no two densities at ${T} K`); }
  want(worst <= 1e-9, `push or Gibbs energy ${worst.toExponential(1)} apart`);
  const atm = R.saturation(373.124).p;
  want(Math.abs(atm - 0.101325) <= 1e-3 * 0.101325, `${atm} MPa at 373.124 K`);
  return `two densities with push and Gibbs energy within ${worst.toExponential(1)} (bar 1e-9); ${atm.toFixed(6)} MPa at 373.124 K (bar 0.1% of 0.101325)`;
});
test('H2 the law on real water', (want) => {
  const c = R.critical(R.waterRows(TEMPS));
  want(Math.abs(c.Tc - 647.096) <= 3.0, `Tc ${c.Tc.toFixed(2)} K, ${Math.abs(c.Tc - 647.096).toFixed(2)} K from 647.096`);
  return `from ${TEMPS.join(', ')} K it reads ${c.Tc.toFixed(2)} K, ${Math.abs(c.Tc - 647.096).toFixed(2)} K from 647.096 (bar 3 K); ${c.rhoc.toFixed(1)} kg/m³ and ${c.pc.toFixed(2)} MPa beside 322 and 22.064`;
});
test('H3 a declared law', (want) => {
  const Tc = 655.0, B = 1100.0, rc = 300.0, k = -0.9, a = 12.0, b = -4800.0;
  const rows = (noise) => TEMPS.map((T) => {
    const gap = B * ((1.0 - (T / Tc)) ** R.BETA), mid = rc + (k * (T - Tc)), n = () => (noise ? noise * normal() : 0.0);
    return { T, rhoL: [mid + (0.5 * gap) + n(), noise || 1.0], rhoV: [mid - (0.5 * gap) + n(), noise || 1.0], p: [Math.exp(a + (b / T)), 0.1] };
  });
  const c = R.critical(rows(0)), off = Math.max(Math.abs(c.Tc - Tc) / Tc, Math.abs(c.rhoc - rc) / rc, Math.abs(c.B - B) / B, Math.abs(c.pc - Math.exp(a + (b / Tc))) / c.pc);
  want(off <= 1e-9, `its own numbers ${off.toExponential(1)} off`);
  const draws = Array.from({ length: 400 }, () => R.critical(rows(4.0))), scatter = sd(draws.map((d) => d.Tc)), said = mean(draws.map((d) => d.Tc_err)), ratio = said / scatter;
  const rs = sd(draws.map((d) => d.rhoc)), rsaid = mean(draws.map((d) => d.rhoc_err));
  want(ratio >= 0.7 && ratio <= 1.4, `the stated error ${said.toFixed(2)} K, the draws' scatter ${scatter.toFixed(2)} K`);
  want(rsaid / rs >= 0.7 && rsaid / rs <= 1.4, `the density's stated error ${rsaid.toFixed(2)}, the draws' scatter ${rs.toFixed(2)}`);
  want(Math.abs(mean(draws.map((d) => d.Tc)) - Tc) <= (3.0 * scatter) / 20.0 + 0.05 * scatter, `the draws' mean ${mean(draws.map((d) => d.Tc)).toFixed(2)} K`);
  // one draw with errors of its own, by the gate's own normal equations
  const one = rows(4.0).map((r, i) => ({ ...r, rhoL: [r.rhoL[0], 1.0 + (2.0 * i)], rhoV: [r.rhoV[0], 5.0 - i] })), got = R.critical(one);
  let S0 = 0, S1 = 0, S2 = 0, Sy = 0, Sxy = 0;
  for (const r of one) { const g = r.rhoL[0] - r.rhoV[0], y = g ** (1.0 / R.BETA), e = (y / (R.BETA * g)) * Math.hypot(r.rhoL[1], r.rhoV[1]), w = 1.0 / (e * e); S0 += w; S1 += w * r.T; S2 += w * r.T * r.T; Sy += w * y; Sxy += w * r.T * y; }
  const slope = ((S0 * Sxy) - (S1 * Sy)) / ((S0 * S2) - (S1 * S1)), cut = (Sy - (slope * S1)) / S0, mine = -cut / slope;
  want(Math.abs(got.Tc - mine) <= 1e-9 * mine, `a draw's Tc ${got.Tc} K, the gate's own ${mine} K`);
  return `its own numbers back within ${off.toExponential(1)} (bar 1e-9); a draw with errors of its own within ${(Math.abs(got.Tc - mine) / mine).toExponential(1)} of the gate's own line (bar 1e-9); over 400 draws of 4 kg/m³ the stated error is ${ratio.toFixed(2)} of the scatter of ${scatter.toFixed(2)} K, the density's ${(rsaid / rs).toFixed(2)} (bars 0.7 to 1.4)`;
});
test('H4 a declared slab', (want) => {
  const p = [0.55, 0.12, 38.0, 82.0, 4.5], z = Array.from({ length: 103 }, (_, i) => 8.5 + i), own = (x) => p[1] + (0.5 * (p[0] - p[1]) * (Math.tanh((x - p[2]) / p[4]) - Math.tanh((x - p[3]) / p[4]))), exact = R.profile(z, z.map(own));
  const off = Math.max(Math.abs(exact.rhoL - p[0]), Math.abs(exact.rhoV - p[1]), Math.abs(exact.z1 - p[2]), Math.abs(exact.z2 - p[3]), Math.abs(exact.w - p[4]));
  want(off <= 1e-7, `its five numbers ${off.toExponential(1)} off`);
  const fits = Array.from({ length: 60 }, () => R.profile(z, z.map((x) => own(x) + (0.02 * normal()))));
  const l = fits.map((f) => f.rhoL), v = fits.map((f) => f.rhoV), el = sd(l) / Math.sqrt(60), ev = sd(v) / Math.sqrt(60);
  want(Math.abs(mean(l) - p[0]) <= 3.0 * el && Math.abs(mean(v) - p[1]) <= 3.0 * ev, `under scatter liquid ${mean(l).toFixed(4)} ± ${el.toFixed(4)}, steam ${mean(v).toFixed(4)} ± ${ev.toFixed(4)}`);
  want(Math.abs(mean(fits.map((f) => f.thick)) - 44.0) <= 3.0 * (sd(fits.map((f) => f.thick)) / Math.sqrt(60)), 'the thickness under scatter');
  return `its five numbers back within ${off.toExponential(1)} (bar 1e-7); under a scatter of 0.02 g/cm³ a bin, 60 draws: liquid ${(mean(l) - p[0]).toExponential(1)} ± ${el.toExponential(1)}, steam ${(mean(v) - p[1]).toExponential(1)} ± ${ev.toExponential(1)} g/cm³ off (bar 3 errors)`;
});
test('H5 the bins', (want) => {
  // 1 g/cm³ is 6.02214076e23 amu a cm³, 0.602214076 amu an Å³: 33.4563375... molecules of 18 amu in 1,000 Å³
  const count = 602214076, got = R.gram(count, 1e6, 100.0, 180.0, 18.0), mine = (count * 18.0) / (1e6 * 100.0 * 100.0 * 180.0 * 0.602214076);
  want(Math.abs(got - 0.01) <= 1e-12 && Math.abs(mine - 0.01) <= 1e-12, `${got} g/cm³ for a declared 0.01`);
  return `602,214,076 molecules of 18 amu counted over 1e6 takes in 1.8e6 Å³ read ${got.toFixed(12)} g/cm³ (0.01, bar 1e-12)`;
});
if (WALKED) {
  const S = fs.existsSync(RUNS) ? R.runsOf(RUNS) : [];
  test('H6 the walked slabs', (want) => {
    want(S.filter((s) => s.cells === 5).length >= 4, `${S.length} slabs stand in ${RUNS}`);
    let bins = 0.0, gaps = 0.0, halves = 0.0;
    for (const s of S) {
      const b = Math.abs((s.kernel_mid / s.oxygen_mid) - 1.0), g = Math.abs(s.walls.mean - s.molecules.mean) / Math.hypot(s.walls.err, s.molecules.err);
      const h = Math.max(...['rhoL', 'rhoV'].map((k) => Math.abs(s.halves[k][0].mean - s.halves[k][1].mean) / Math.hypot(s.halves[k][0].err, s.halves[k][1].err)));
      bins = Math.max(bins, b); gaps = Math.max(gaps, g); halves = Math.max(halves, h);
      want(b <= 0.02, `${s.unit}: the kernel's bins ${s.kernel_mid.toFixed(4)}, the oxygens' ${s.oxygen_mid.toFixed(4)} g/cm³`);
      want(g <= 3.0, `${s.unit}: the two gauges ${g.toFixed(1)} errors apart`);
      want(h <= 3.0, `${s.unit}: the halves ${h.toFixed(1)} errors apart`);
      want(s.rhoL.mean > s.rhoV.mean && s.rhoV.mean > 0.0, `${s.unit}: no two densities`);
    }
    R.critical(R.rowsOf(S.filter((s) => s.cells === 5)));
    return `${S.length} slabs: the kernel's bins within ${(100 * bins).toFixed(2)}% of the oxygens' (bar 2%), the gauges ${gaps.toFixed(1)} errors apart at the most, the halves ${halves.toFixed(1)} (bars 3)`;
  });
  test('H7 twice the molecules', (want) => {
    const two = S.filter((s) => s.cells === 10);
    want(two.length >= 1, 'no slab of 10 cells stands');
    let worst = 0.0; const said = [];
    for (const t of two) {
      const o = S.find((s) => s.cells === 5 && s.T === t.T);
      want(Boolean(o), `no slab of 5 cells at ${t.T} K`);
      for (const k of ['rhoL', 'rhoV', 'walls']) { const d = Math.abs(t[k].mean - o[k].mean) / Math.hypot(t[k].err, o[k].err); worst = Math.max(worst, d); want(d <= 3.0, `${t.unit}: ${k} ${t[k].mean.toFixed(4)} beside ${o[k].mean.toFixed(4)}, ${d.toFixed(1)} errors`); }
      said.push(`at ${t.T} K liquid ${(t.rhoL.mean - o.rhoL.mean).toFixed(4)} ± ${Math.hypot(t.rhoL.err, o.rhoL.err).toFixed(4)}, steam ${(t.rhoV.mean - o.rhoV.mean).toFixed(4)} ± ${Math.hypot(t.rhoV.err, o.rhoV.err).toFixed(4)} g/cm³, push ${(t.walls.mean - o.walls.mean).toFixed(2)} ± ${Math.hypot(t.walls.err, o.walls.err).toFixed(2)} MPa`);
    }
    return `twice the molecules less the slab of 5 cells: ${said.join('; ')}; ${worst.toFixed(1)} errors at the most (bar 3)`;
  });
}
console.log(`hot gate: ${green}/${tests}${WALKED ? '' : ', the walked slabs not read'}`);
process.exit(green === tests ? 0 : 1);
