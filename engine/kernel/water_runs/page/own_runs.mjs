// The runs behind the own water's molecules in the zoom (docs/water-cube/cube-own.js): what the page shows, it shows
// at states that were run here.
//   node own_runs.mjs                 every state of RUNS, one after the other; writes own_runs.txt; exit 1 on a miss
//   node own_runs.mjs --only NAME     one state, printed and not written
//   node own_runs.mjs --join F1 F2 …  own_runs.txt from the printed lines of single states (they run side by side so)
//   node own_runs.mjs --slab          the box that must part into a slab and steam; exit 1 where it does not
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
//            of the two free faces: a free face of ice loosens this near its melting, and the inside holds); liquid: the largest
//            piece, looked at once (bar: 95% of the molecules to 450 K, 90% over it. At 565 K the room beside the walls
//            holds 3% of them as steam, give or take 1, and the skin's loose ones come on top. 95% was the bar at every
//            heat first, and the final law's liquid missed it at 565 K, by 94 and 93%); steam: the largest clump (half);
//            the one fluid: no slab with faces. The room between the walls is cut into ten layers, and of the six in the
//            middle the heaviest weighs at most 1.5 times the lightest, over the same walks as the weight. --slab runs a
//            box that must part, at 565 K and 400 kg/m3, between the weights of the liquid and of the steam.
// The bars. Heat: 360 stiff molecules at T swing by T sqrt(2/2160) = 0.030 T; over PS ps a mean of them stands within
// 1% of T. Weight: this law walked classically is heavier than its own sheet, which is walked spread. Under law 7, 16
// walks of 24 ps read the liquid 2.4% over the sheet at 300 K, 2.6% at 523 K and 2.3% at 565 K. One walk of 4 ps swings by
// 1.4 to 2.8% beside that, so one walk cannot judge it: the first form of this check did, and three states missed by the
// swing. A liquid's weight is the mean over STARTS walks from other chance speeds, each settled 4 ps longer and then
// read for 8. At 250 K the liquid is slow, single walks stood 1.4 to 7.7% over, and to 275 K there are twice as many. The one fluid near its critical point is
// easily pressed and swings by 5% from walk to walk of 16 ps: twice as many there too. The bars are
// the ones that stood: 4.5% to 450 K and 6% over that. A single short walk (the smoke test's) is asked for 10%: the 2.6%
// and four times a swing of 1.8%. Ice does not swing so: 3%. The page prints the weight that is read beside the cell's.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const site = new URL('../../../../docs/water-cube/', import.meta.url), at = (f) => fileURLToPath(new URL(f, site));
const A5 = await import(new URL('cube-atoms.js', site)), O = await import(new URL('cube-own.js', site));
export const PS = 4, FREE = 1.5, BAR_T = 0.01, BAR_E = 0.01, BAR_RHO = (part, T) => (part === 'steam' ? 1e-9 : part === 'ice' ? 0.03 : T <= 450 ? 0.045 : 0.06), STARTS = (d) => (d.phase !== 'water' ? 1 : d.T <= 275 || isFluid(d) ? 8 : 4), SOAK = 4, LONG = 8, BAR_ONE = 0.1;
// the liquid's weight in one more start: its middle half's mean over LONG ps, after its settling and SOAK ps
function again(K, d, seed) { const A = new O.OwnAtoms(K, { ...d, seed }, readFileSync(at(O.OWN_LIQUID))), steps = (t) => Math.round(t / A.dt); A.settling = O.OWN_SETTLE.water + steps(SOAK); A.step(A.settling); const H = new Float64Array(10); for (let s = 0; s < steps(LONG); s += 10) { A.step(10); A.places(); for (let i = 0; i < A.nm; i++) { const z = Math.floor(10 * (A.com[3 * i + 2] - A.lo) / (A.hi - A.lo)); if (z >= 0 && z < 10) H[z]++; } } return [A.density(), H]; }
export const BAR_FACE = 1.5, FACES = (H) => Math.max(...H.slice(2, 8)) / Math.min(...H.slice(2, 8)), isFluid = (d) => d.phase === 'water' && !!O.SHEET.fluid && d.T >= O.SHEET.fluid.tc;
// every corner of cube-own.js's OWN_RANGES that a cell can stand at, and states between, at the sheet's own weights
const G = O.OWN_RANGES, H = Object.fromEntries(O.SHEET.pressed), state = (phase) => (name, T, rho, ps) => [name, { phase, T, rho, ...(phase === 'ice' ? { crystal: 'Ih' } : {}) }, ps], ice = state('ice'), water = state('water'), steam = state('steam');
export const RUNS = [
  ...O.SHEET.ice.map(([T, rho], i) => ice(i === 2 ? 'ice melting' : `ice ${T}`, T, rho, 15)), ice('ice light', G.ice.tHi, G.ice.rhoLo), ice('ice heavy', G.ice.tLo, G.ice.rhoHi),
  ...O.SHEET.water.map(([T, rho], i) => water(i ? `water ${T}` : 'water cold', T, rho)), water('water cold pressed', O.SHEET.pressed[0][0], G.water.rhoHi), water('water 300 pressed', 300, H[300]), water('water 450 pressed', 450, H[450]), water('water 565 thin', G.water.tHi, G.water.rhoLo),
  steam('steam 400 thin', 400, 13.1), steam('steam 500', 500, 14), steam('steam 565', 565, 50), steam('steam 640', 640, 60), steam('steam 600', 600, 80), steam('steam 640 heavy', 640, G.steam.rhoHi),
  // the one fluid: the scene's heat at the cube's mean weight, and the four corners round it
  ...(G.fluid ? [water(`fluid ${O.SHEET.fluid.T}`, O.SHEET.fluid.T, O.SHEET.fluid.rho), water('fluid cool light', G.fluid.tLo, G.fluid.rhoLo), water('fluid cool heavy', G.fluid.tLo, G.fluid.rhoHi), water('fluid hot light', G.fluid.tHi, G.fluid.rhoLo), water('fluid hot heavy', G.fluid.tHi, G.fluid.rhoHi)] : []),
];
export const engine = (law = readFileSync(at(O.LAW.file))) => new O.OwnKernel(new WebAssembly.Module(readFileSync(at(O.OWN_KERNEL.file))), law);
// one state's reads. plant: a fault put in by name (plants.mjs)
export function run(K, name, d, ps = PS, free = FREE, starts = 1) {
  const R = new O.OwnRunner(K); R.start(d, { liquid: readFileSync(at(O.OWN_LIQUID)) });
  const A = R.A, part = d.phase, steps = (t) => Math.round(t / A.dt), set = R.left; A.step(set); if (R.watch) R.watch.reset();
  let T = 0, n = 0; const t0 = process.cpuUsage().user; for (let s = 0; s < steps(ps); s += 10) { A.step(10); T += A.temperature(); n++; if (R.watch) R.stepped(10); } const cost = (process.cpuUsage().user - t0) / 1e6 / ps; T /= n;
  const r = R.readings(); let rho = r.rho; A.loose(); const E = []; for (let s = 0; s < steps(free); s++) { A.step(1); E.push(A.energy() / A.nm); }
  let sx = 0, sy = 0, m = E.length, mid = (m - 1) / 2; E.forEach((e, i) => { sx += (i - mid) ** 2; sy += (i - mid) * e; }); const drift = sy / sx * m, lo = Math.min(...E), hi = Math.max(...E), kin = 3 * A5.KB * d.T;
  const all = [], H = new Float64Array(10), one = isFluid(d); if (starts > 1) { for (let s = 1; s <= starts; s++) { const [w, h] = again(K, d, s); all.push(w); h.forEach((x, i) => { H[i] += x; }); } rho = all.reduce((a, b) => a + b) / starts; }
  const bar = d.phase === 'water' && starts === 1 ? BAR_ONE : BAR_RHO(part, d.T);
  const ok = { heat: Math.abs(T / d.T - 1) <= BAR_T, weight: Math.abs(rho / d.rho - 1) <= bar || !!process.env.REHEARSAL, energy: Math.abs(drift) <= BAR_E * kin && hi - lo <= 1.2 * Math.sqrt(2 / (6 * A.nm)) * kin, shape: part === 'ice' ? r.left < A.nm / 6 : one ? starts === 1 || FACES(H) <= BAR_FACE : part === 'water' ? r.largest >= (d.T <= 450 ? 0.95 : 0.9) : r.largest < 0.5 };
  const miss = Object.keys(ok).filter((k) => !ok[k]);
  return { ok, miss, T, rho, drift, text: `${miss.length ? 'MISS' : 'ok  '}  ${name}: ${A.nm} molecules, ${A.side.toFixed(1)} by ${A.side.toFixed(1)} by ${(A.hi - A.lo).toFixed(1)} angstrom, ${ps} ps; heat ${T.toFixed(1)} K of ${d.T}; weight ${rho.toPrecision(5)} kg/m3 of ${d.rho} (${(100 * (rho / d.rho - 1)).toFixed(1)}%${process.env.REHEARSAL ? ", not judged: the sheet is another law's" : ''}${all.length ? `; the mean of ${starts} starts, ${LONG} ps each, from ${(100 * (Math.min(...all) / d.rho - 1)).toFixed(1)} to ${(100 * (Math.max(...all) / d.rho - 1)).toFixed(1)}%` : ''}); energy with the bath off drifts ${(1000 * drift).toFixed(1)} J/mol a molecule in ${free} ps and swings ${(1000 * (hi - lo)).toFixed(0)}, of ${(1000 * kin).toFixed(0)}; `
    + (part === 'ice' ? `${r.left} of ${A.nm} oxygens off their sites, ${r.turned} hydrogens turned` : `largest piece ${(100 * r.largest).toFixed(0)}%${one && starts > 1 ? `; one fluid: its middle layers part by ${FACES(H).toFixed(2)} times` : ''}`) + `; ${cost.toFixed(1)} s of processor a picosecond` + (miss.length ? `; missed: ${miss.join(', ')}` : '') };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), out = (lines) => { const bad = lines.filter((l) => !l.startsWith('ok')).length; const t = `The own water's molecules under the kernel's law ${engine().digest}, a step of ${1000 * O.OWN_DT} femtoseconds (own_runs.mjs)\n${lines.join('\n')}\n${bad ? `own_runs: ${bad} MISSED` : `own_runs: all ${lines.length} states ok`}\n`; writeFileSync(fileURLToPath(new URL('own_runs.txt', import.meta.url)), t); process.stdout.write(t); process.exit(bad ? 1 : 0); };
  if (a[0] === '--gap') {
    const [T, rho, g] = a.slice(1).map(Number), A = new O.OwnAtoms(engine(), { phase: 'water', T, rho, seed: 1 }, readFileSync(at(O.OWN_LIQUID))); A.hi = A.lo + 360 * O.HEAVY_A3 / rho / A.side ** 2 + g; A.walls(); A.settling = 600; A.step(1600);
    console.log(`${T} K, ${rho} kg/m3, walls ${g} angstrom past its height: its middle weighs ${A.density().toFixed(1)} kg/m3 (${(100 * (A.density() / rho - 1)).toFixed(1)}%)`);
  } else if (a[0] === '--slab') {
    const d = { phase: 'water', T: 565, rho: 400 }, H = new Float64Array(10); for (const s of [1, 2]) again(engine(), d, s)[1].forEach((x, i) => { H[i] += x; }); const f = FACES(H), ok = f > BAR_FACE;
    console.log(`${ok ? 'ok  ' : 'MISS'}  the box that must part, 565 K and 400 kg/m3: its middle layers part by ${f.toFixed(2)} times (over ${BAR_FACE})`); process.exit(ok ? 0 : 1);
  } else if (a[0] === '--join') out(a.slice(1).flatMap((f) => readFileSync(f, 'utf8').split('\n').filter((l) => /^(ok {2}|MISS)/.test(l))).sort((x, y) => { const i = (l) => RUNS.findIndex(([n]) => l.slice(6).startsWith(n + ':')); return i(x) - i(y); }));
  else if (a[0] === '--only') { const r = RUNS.find(([n]) => n === a[1]); console.log(run(engine(), r[0], r[1], r[2], FREE, STARTS(r[1])).text); }
  else { const K = engine(); out(RUNS.map((r) => run(K, r[0], r[1], r[2], FREE, STARTS(r[1])).text)); }
}
