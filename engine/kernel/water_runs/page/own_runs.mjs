// The runs behind the own water's molecules in the zoom (docs/water-cube/cube-own.js): what the page shows, it shows
// at states that were run here.
//   node own_runs.mjs                 every state of RUNS, one after the other; writes own_runs.txt; exit 1 on a miss
//   node own_runs.mjs --only NAME     one state, printed and not written
//   node own_runs.mjs --join F1 F2 …  own_runs.txt from the printed lines of single states (they run side by side so)
//   node own_runs.mjs --gap T RHO G   the middle's weight of a liquid at T with walls G angstroms past its height
// A state is walked for its settling, then for PS picoseconds under the bath, then for FREE with the bath off. Read:
//   heat     the mean temperature at the places under the bath, against the cell's (bar: BAR_T kelvins);
//   weight   the mean weight, against the cell's: ice and the liquid's middle half (bars: BAR_RHO, a share);
//   energy   with the bath off, the energy of a molecule: the drift of a straight line through it over FREE (bar:
//            BAR_E, a share of its energy of motion, 3 k T), and its whole swing. The bar is a fifth of what the
//            energy of motion alone swings by, six times its sqrt(2 / (6 N)). A step dt leaves (w dt)^2 / 4 of a
//            turning's own swing in the sum: 0.14 at the liquid's 800 per cm, 0.22 at 1,000. A tenth was the first
//            bar, and ice at 205 K missed it, 98 J/mol a molecule against 93;
//   shape    ice: the oxygens that left their sites (bar: fewer than a sixth, which are the outermost half layers
//            of the two free faces: a free face of ice loosens this near its melting, and the inside holds); liquid: the largest piece; steam: the largest clump.
// The bars. Heat: 360 stiff molecules at T swing by T sqrt(2/2160) = 0.030 T; over PS ps a mean of them stands within
// 1% of T. Weight: this law walked classically is 1.5% heavier than its own sheet, which is walked spread (300 K). The 180
// molecules of a liquid's middle half swing by 2 to 2.5% (the square root of the density times the heat times the
// stiffness's inverse, 0.1, over 180), and a mean over PS ps holds some 5 looks that do not know each other: 1%. So the
// bar is 1.5% and three times 1% for the liquid up to 450 K. Over that the liquid is softer and its skin at the walls
// thicker: 6%. Ice does not swing so: 3%. The page prints the weight that is read beside the cell's.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const site = new URL('../../../../docs/water-cube/', import.meta.url), at = (f) => fileURLToPath(new URL(f, site));
const A5 = await import(new URL('cube-atoms.js', site)), O = await import(new URL('cube-own.js', site));
export const PS = 4, FREE = 1.5, BAR_T = 0.01, BAR_E = 0.01, BAR_RHO = (part, T) => (part === 'steam' ? 1e-9 : part === 'ice' ? 0.03 : T <= 450 ? 0.045 : 0.06);
// every corner of cube-own.js's OWN_RANGES that a cell can stand at, and states between
export const RUNS = [
  ['ice 205', { phase: 'ice', crystal: 'Ih', T: 205, rho: 893 }, 15], ['ice 230', { phase: 'ice', crystal: 'Ih', T: 230, rho: 889.5 }, 15], ['ice 252', { phase: 'ice', crystal: 'Ih', T: 252, rho: 886 }, 15],
  ['ice 254 light', { phase: 'ice', crystal: 'Ih', T: 254, rho: 880 }], ['ice 205 heavy', { phase: 'ice', crystal: 'Ih', T: 205, rho: 905 }],
  ['water 250', { phase: 'water', T: 250, rho: 991 }], ['water 260 pressed', { phase: 'water', T: 260, rho: 1055 }], ['water 300', { phase: 'water', T: 300, rho: 991.6 }], ['water 300 pressed', { phase: 'water', T: 300, rho: 1032 }], ['water 450 pressed', { phase: 'water', T: 450, rho: 940 }],
  ['water 414', { phase: 'water', T: 413.7, rho: 915.4 }], ['water 473', { phase: 'water', T: 473.4, rho: 850.5 }], ['water 523', { phase: 'water', T: 523.4, rho: 781.3 }], ['water 565', { phase: 'water', T: 565, rho: 690 }],
  ['steam 400 thin', { phase: 'steam', T: 400, rho: 13.1 }], ['steam 500', { phase: 'steam', T: 500, rho: 14 }], ['steam 565', { phase: 'steam', T: 565, rho: 50 }], ['steam 640', { phase: 'steam', T: 640, rho: 60 }], ['steam 640 heavy', { phase: 'steam', T: 640, rho: 100 }],
];
export const engine = (law = readFileSync(at(O.LAW.file))) => new O.OwnKernel(new WebAssembly.Module(readFileSync(at(O.OWN_KERNEL.file))), law);
// one state's reads. plant: a fault put in by name (plants.mjs)
export function run(K, name, d, ps = PS, free = FREE) {
  const R = new O.OwnRunner(K); R.start(d, { liquid: readFileSync(at(O.OWN_LIQUID)) });
  const A = R.A, part = d.phase, steps = (t) => Math.round(t / A.dt), set = R.left; A.step(set); if (R.watch) R.watch.reset();
  let T = 0, n = 0; const t0 = process.cpuUsage().user; for (let s = 0; s < steps(ps); s += 10) { A.step(10); T += A.temperature(); n++; if (R.watch) R.stepped(10); } const cost = (process.cpuUsage().user - t0) / 1e6 / ps; T /= n;
  const r = R.readings(), rho = r.rho; A.loose(); const E = []; for (let s = 0; s < steps(free); s++) { A.step(1); E.push(A.energy() / A.nm); }
  let sx = 0, sy = 0, m = E.length, mid = (m - 1) / 2; E.forEach((e, i) => { sx += (i - mid) ** 2; sy += (i - mid) * e; }); const drift = sy / sx * m, lo = Math.min(...E), hi = Math.max(...E), kin = 3 * A5.KB * d.T;
  const ok = { heat: Math.abs(T / d.T - 1) <= BAR_T, weight: Math.abs(rho / d.rho - 1) <= BAR_RHO(part, d.T), energy: Math.abs(drift) <= BAR_E * kin && hi - lo <= 1.2 * Math.sqrt(2 / (6 * A.nm)) * kin, shape: part === 'ice' ? r.left < A.nm / 6 : part === 'water' ? r.largest >= 0.95 : r.largest < 0.5 };
  const miss = Object.keys(ok).filter((k) => !ok[k]);
  return { ok, miss, T, rho, drift, text: `${miss.length ? 'MISS' : 'ok  '}  ${name}: ${A.nm} molecules, ${A.side.toFixed(1)} by ${A.side.toFixed(1)} by ${(A.hi - A.lo).toFixed(1)} angstrom, ${ps} ps; heat ${T.toFixed(1)} K of ${d.T}; weight ${rho.toPrecision(5)} kg/m3 of ${d.rho} (${(100 * (rho / d.rho - 1)).toFixed(1)}%); energy with the bath off drifts ${(1000 * drift).toFixed(1)} J/mol a molecule in ${free} ps and swings ${(1000 * (hi - lo)).toFixed(0)}, of ${(1000 * kin).toFixed(0)}; `
    + (part === 'ice' ? `${r.left} of ${A.nm} oxygens off their sites, ${r.turned} hydrogens turned` : `largest piece ${(100 * r.largest).toFixed(0)}%`) + `; ${cost.toFixed(1)} s of processor a picosecond` + (miss.length ? `; missed: ${miss.join(', ')}` : '') };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), out = (lines) => { const bad = lines.filter((l) => !l.startsWith('ok')).length; const t = `The own water's molecules under the kernel's law ${engine().digest}, a step of ${1000 * O.OWN_DT} femtoseconds (own_runs.mjs)\n${lines.join('\n')}\n${bad ? `own_runs: ${bad} MISSED` : `own_runs: all ${lines.length} states ok`}\n`; writeFileSync(fileURLToPath(new URL('own_runs.txt', import.meta.url)), t); process.stdout.write(t); process.exit(bad ? 1 : 0); };
  if (a[0] === '--gap') {
    const [T, rho, g] = a.slice(1).map(Number), A = new O.OwnAtoms(engine(), { phase: 'water', T, rho, seed: 1 }, readFileSync(at(O.OWN_LIQUID))); A.hi = A.lo + 360 * O.HEAVY_A3 / rho / A.side ** 2 + g; A.walls(); A.settling = 600; A.step(1600);
    console.log(`${T} K, ${rho} kg/m3, walls ${g} angstrom past its height: its middle weighs ${A.density().toFixed(1)} kg/m3 (${(100 * (A.density() / rho - 1)).toFixed(1)}%)`);
  } else if (a[0] === '--join') out(a.slice(1).flatMap((f) => readFileSync(f, 'utf8').split('\n').filter((l) => /^(ok {2}|MISS)/.test(l))).sort((x, y) => { const i = (l) => RUNS.findIndex(([n]) => l.slice(6).startsWith(n + ':')); return i(x) - i(y); }));
  else if (a[0] === '--only') { const r = RUNS.find(([n]) => n === a[1]); console.log(run(engine(), ...r).text); }
  else { const K = engine(); out(RUNS.map((r) => run(K, ...r).text)); }
}
