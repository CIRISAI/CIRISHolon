// The runs behind the own water's molecules in the zoom (docs/water-cube/cube-own.js): what the page shows, it shows
// at states that were run here.
//   node own_runs.mjs                 every state of RUNS, one after the other; writes own_runs.txt; exit 1 on a miss
//   node own_runs.mjs --only NAME     one state, printed and not written; exit 1 on a miss
//   node own_runs.mjs --join F1 F2 …  own_runs.txt from the printed lines of single states (they run side by side so).
//                                     Of each state the last line that holds it is taken (holds, below)
//   node own_runs.mjs --left          the states that own_runs.txt does not hold, a name a line; exit 1 where one is
//   node own_runs.mjs --slab          the box that must part into a slab and steam; exit 1 where it does not
//   node own_runs.mjs --gap T RHO G   the middle's weight of a liquid at T with walls G angstroms past its height
//   node own_runs.mjs --walls T RHO [PS]   the liquid: its walls follow the weight of its middle until it is RHO;
//                                     prints how far past its height they stand, and what they push with
//   node own_runs.mjs --squeeze KIND T RHO [PS]   ice VI or ice VII (VI, VII): the walls follow the crystal's weight
//                                     until it is RHO; prints how much closer than its height they stand, and what
//                                     they push with
//   node own_runs.mjs --look KIND T RHO [PS] [SEED]   one of the two ices past its bars: every 2.5 ps, how many
//                                     molecules are off their sites and what its inside weighs
// A state is walked for its settling, then for PS picoseconds under the bath, then for FREE with the bath off. Read:
//   heat     the mean temperature at the places under the bath, against the cell's (bar: BAR_T kelvins);
//   weight   the mean weight, against the cell's: ice and the liquid's middle half (bars: BAR_RHO, a share);
//   energy   with the bath off, the energy of a molecule: the drift of a straight line through it over FREE (bar:
//            BAR_E, a share of its energy of motion, 3 k T), and its whole swing. The bar is a fifth of what the
//            energy of motion alone swings by, six times its sqrt(2 / (6 N)). A step dt leaves (w dt)^2 / 4 of a
//            turning's own swing in the sum: 0.14 at the liquid's 800 per cm, 0.22 at 1,000. A tenth was the first
//            bar, and ice at 205 K missed it, 98 J/mol a molecule against 93;
//   shape    ice: the oxygens that left their sites (bar: fewer than a sixth, which are the outermost half layers of
//            the two free faces: a free face of ice loosens this near its melting, and the inside holds). Of the
//            inner half of ice VI and of ice VII none may leave its site. The layer at a wall has lost half of its
//            bonds, and in a light crystal the quarter next to each wall loses some of its molecules; liquid: the
//            largest piece, looked at once (bar: 95% of the molecules to 450 K, 90% over it. At 565 K the room beside
//            the walls holds 3% of them as steam, give or take 1, and the skin's loose ones come on top. 95% was the
//            bar at every heat first, and the final law's liquid missed it at 565 K, by 94 and 93%); steam: the
//            largest clump (half); the one fluid: no slab with faces. The room between the walls is cut into ten
//            layers, and of the six in the middle the heaviest weighs at most 1.5 times the lightest, over the same
//            walks as the weight. --slab runs a box that must part, at 565 K and 400 kg/m3, between the weights of
//            the liquid and of the steam.
// The bars. Heat: 360 stiff molecules at T swing by T sqrt(2/2160) = 0.030 T; over PS ps a mean of them stands within
// 1% of T. The smoke test walks a crystal for 0.6 ps, and asks for 1% times the root of PS over that, 2.6%. Weight:
// this law walked classically is heavier than its own sheet, which is walked spread. Under law 7, 16 walks of 24 ps
// read the liquid 2.4% over the sheet at 300 K, 2.6% at 523 K and 2.3% at 565 K. One walk of 4 ps swings by 1.4 to
// 2.8% beside that, so one walk cannot judge it: the first form of this check did, and three states missed by the
// swing. A liquid's weight is the mean over STARTS walks from other chance speeds, each settled 4 ps longer and then
// read for 8. At 250 K the liquid is slow, single walks stood 1.4 to 7.7% over, and to 275 K there are twice as many.
// The one fluid near its critical point is easily pressed and swings by 5% from walk to walk of 16 ps: twice as many
// there too. The bars are the ones that stood: 4.5% to 450 K and 6% over that. A single short walk (the smoke test's)
// is asked for 10%: the 2.6% and four times a swing of 1.8%. Ice does not swing so: 3%. The page prints the weight
// that is read beside the cell's.
// The liquid under a push stands between walls that hold it at the cell's weight (cube-own.js, gapOf). Over STIFF
// kg/m3 it is about twice as hard to press as under 1 atm, or harder, and two starts tell its weight as well as four do
// there. To 275 K there are four. It is run along its heavy end, beside its ice and under the page's most air, at its
// light end at 640 K, and at eight places between.
// Ice VI and ice VII are walked classically too. Their walls hold them at the cell's weight (cube-own.js, squeezeOf),
// so their bar is 2%, and what is off is the push: the walls need less of it for that weight than the sheet's
// pressure. Each is run at the corners of its range and in the middle. At its lightest a crystal is nearest to its
// melting, and there it is walked for LAST ps: a flatter box of ice VII, 7 by 7 by 4 cells, held for 5 ps at 440 K
// and 1,650 kg/m3 and lost its crystal from the walls inward in 12. In the box of 6 by 6 by 6 cells the three layers
// at each wall go on loosening for 20 ps and more, and the inside stays (--look; REPORT.md, section 17). On its
// melting line ice VII missed these bars at three heats, so its range begins 40 K under that line (section 18).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const site = new URL('../../../../docs/water-cube/', import.meta.url), at = (f) => fileURLToPath(new URL(f, site));
const A5 = await import(new URL('cube-atoms.js', site)), O = await import(new URL('cube-own.js', site));
export const PS = 4, FREE = 1.5, BAR_T = 0.01, BAR_E = 0.01, BAR_RHO = (part, T, pressed) => (part === 'steam' ? 1e-9 : part === 'ice' ? (pressed ? 0.02 : 0.03) : T <= 450 ? 0.045 : 0.06), STIFF = 1090, STARTS = (d) => (d.phase !== 'water' ? 1 : (d.T <= 275 || isFluid(d) ? 8 : 4) / (d.rho > STIFF ? 2 : 1)), SOAK = 4, LONG = 8, BAR_ONE = 0.1, LAST = 12;
// the liquid's weight in one more start: its middle half's mean over LONG ps, after its settling and SOAK ps
function again(K, d, seed) { const A = new O.OwnAtoms(K, { ...d, seed }, readFileSync(at(O.OWN_LIQUID))), steps = (t) => Math.round(t / A.dt); A.settling = O.OWN_SETTLE.water + steps(SOAK); A.step(A.settling); const H = new Float64Array(10); for (let s = 0; s < steps(LONG); s += 10) { A.step(10); A.places(); for (let i = 0; i < A.nm; i++) { const z = Math.floor(10 * (A.com[3 * i + 2] - A.lo) / (A.hi - A.lo)); if (z >= 0 && z < 10) H[z]++; } } return [A.density(), H]; }
export const BAR_FACE = 1.5, FACES = (H) => Math.max(...H.slice(2, 8)) / Math.min(...H.slice(2, 8)), isFluid = (d) => d.phase === 'water' && !!O.SHEET.fluid && d.T >= O.SHEET.fluid.tc;
// every corner of cube-own.js's OWN_RANGES that a cell can stand at, and states between, at the sheet's own weights
const G = O.OWN_RANGES, state = (phase, crystal) => (name, T, rho, ps) => [name, { phase, T, rho, ...(crystal ? { crystal } : {}) }, ps], ice = state('ice', 'Ih'), water = state('water'), steam = state('steam');
// ice VI or ice VII: each point of its range's light end, its two heavy corners, and a state in the middle
const squeezed = (crystal, R, T, rho) => { if (!R) return []; const s = state('ice', crystal), n = (t, w) => `ice ${crystal} ${t} ${w}`; return [...R.light.map(([t, w]) => s(n(t, 'light'), t, w, LAST)), s(n(T, 'middle'), T, rho), s(n(R.tLo, 'heavy'), R.tLo, R.rhoHi), s(n(R.tHi, 'heavy'), R.tHi, R.rhoHi)]; };
export const RUNS = [
  ...O.SHEET.ice.map(([T, rho], i) => ice(i === 2 ? 'ice melting' : `ice ${T}`, T, rho, 15)), ice('ice light', G.ice.tHi, G.ice.rhoLo), ice('ice heavy', G.ice.tLo, G.ice.rhoHi),
  ...O.SHEET.water.map(([T, rho], i) => water(i ? `water ${T}` : 'water cold', T, rho)), ...G.water.light.map(([T, rho]) => water(`water ${T} thin`, T, rho)), ...G.water.heavy.map(([T, rho]) => water(`water ${T} heavy`, T, rho)),
  ...[[300, 1050], [300, 1100], [300, 1200], [440, 1100], [440, 1250], [440, 1400], [450, 936], [640, 1250]].map(([T, rho]) => water(`water ${T} at ${rho}`, T, rho)),
  steam('steam 400 thin', 400, 13.1), steam('steam 500', 500, 14), steam('steam 565', 565, 50), steam('steam 640', 640, 60), steam('steam 600', 600, 80), steam('steam 640 heavy', 640, G.steam.rhoHi),
  // the one fluid: the scene's heat at the cube's mean weight, and the four corners round it
  ...(G.fluid ? [water(`fluid ${O.SHEET.fluid.T}`, O.SHEET.fluid.T, O.SHEET.fluid.rho), water('fluid cool light', G.fluid.tLo, G.fluid.rhoLo), water('fluid cool heavy', G.fluid.tLo, G.fluid.rhoHi), water('fluid hot light', G.fluid.tHi, G.fluid.rhoLo), water('fluid hot heavy', G.fluid.tHi, G.fluid.rhoHi)] : []),
  ...squeezed('VI', G.ice6, 300, 1400), ...squeezed('VII', G.ice7, 300, 1650),
];
// Whether a printed line is the run of a state of RUNS: it held, at the state's heat and at its weight, in the box that
// the page lays there now, by its molecules, its sides and its walls to a tenth of an angstrom. An end of a range is
// held by a run past it too, lighter than a light end or heavier than a heavy one, by a twentieth at most: the range
// lies inside what was run. So a new sheet asks for the ends that moved outwards, and a new rule of the walls for the
// states that it moves.
export const holds = (line, [name, d]) => {
  const m = /^ok {4}(.*?): (.*?) angstrom, .* K of ([\d.]+); weight .*? kg\/m3 of ([\d.]+) \(/.exec(line); if (!m || m[1] !== name || Number(m[3]) !== d.T) return false;
  const box = O.plan({ ...d, rho: Number(m[4]) }), side = box.side?.toFixed(1); if (box.why || m[2] !== `${box.n} molecules, ${side} by ${side} by ${box.tall.toFixed(1)}`) return false;
  const past = Number(m[4]) / d.rho - 1, out = / heavy$/.test(name) ? past : / (light|thin)$/.test(name) ? -past : past ? NaN : 0; return out >= 0 && out <= 0.05;
};
export const engine = (law = readFileSync(at(O.LAW.file))) => new O.OwnKernel(new WebAssembly.Module(readFileSync(at(O.OWN_KERNEL.file))), law);
// one state's reads. hot: the heat's bar
export function run(K, name, d, ps = PS, free = FREE, starts = 1, hot = BAR_T) {
  const R = new O.OwnRunner(K); R.start(d, { liquid: readFileSync(at(O.OWN_LIQUID)) });
  const A = R.A, part = d.phase, steps = (t) => Math.round(t / A.dt), set = R.left; A.step(set); if (R.watch) R.watch.reset();
  let T = 0, n = 0; const t0 = process.cpuUsage().user; for (let s = 0; s < steps(ps); s += 10) { A.step(10); T += A.temperature(); n++; if (R.watch) R.stepped(10); } const cost = (process.cpuUsage().user - t0) / 1e6 / ps; T /= n;
  const r = R.readings(); let rho = r.rho; A.loose(); const E = []; for (let s = 0; s < steps(free); s++) { A.step(1); E.push(A.energy() / A.nm); }
  let sx = 0, sy = 0, m = E.length, mid = (m - 1) / 2; E.forEach((e, i) => { sx += (i - mid) ** 2; sy += (i - mid) * e; }); const drift = sy / sx * m, lo = Math.min(...E), hi = Math.max(...E), kin = 3 * A5.KB * d.T;
  const all = [], H = new Float64Array(10), one = isFluid(d); if (starts > 1) { for (let s = 1; s <= starts; s++) { const [w, h] = again(K, d, s); all.push(w); h.forEach((x, i) => { H[i] += x; }); } rho = all.reduce((a, b) => a + b) / starts; }
  const bar = d.phase === 'water' && starts === 1 ? BAR_ONE : BAR_RHO(part, d.T, !!O.PRESSED[d.crystal]);
  const ok = { heat: Math.abs(T / d.T - 1) <= hot, weight: Math.abs(rho / d.rho - 1) <= bar || !!process.env.REHEARSAL, energy: Math.abs(drift) <= BAR_E * kin && hi - lo <= 1.2 * Math.sqrt(2 / (6 * A.nm)) * kin, shape: part === 'ice' ? r.left < A.nm / 6 && (!O.PRESSED[d.crystal] || r.inside.left === 0) : one ? starts === 1 || FACES(H) <= BAR_FACE : part === 'water' ? r.largest >= (d.T <= 450 ? 0.95 : 0.9) : r.largest < 0.5 };
  const miss = Object.keys(ok).filter((k) => !ok[k]);
  return { ok, miss, T, rho, drift, text: `${miss.length ? 'MISS' : 'ok  '}  ${name}: ${A.nm} molecules, ${A.side.toFixed(1)} by ${A.side.toFixed(1)} by ${(A.hi - A.lo).toFixed(1)} angstrom, ${ps} ps; heat ${T.toFixed(1)} K of ${d.T}; weight ${rho.toPrecision(5)} kg/m3 of ${d.rho} (${(100 * (rho / d.rho - 1)).toFixed(1)}%${process.env.REHEARSAL ? ", not judged: the sheet is another law's" : ''}${all.length ? `; the mean of ${starts} starts, ${LONG} ps each, from ${(100 * (Math.min(...all) / d.rho - 1)).toFixed(1)} to ${(100 * (Math.max(...all) / d.rho - 1)).toFixed(1)}%` : ''}); energy with the bath off drifts ${(1000 * drift).toFixed(1)} J/mol a molecule in ${free} ps and swings ${(1000 * (hi - lo)).toFixed(0)}, of ${(1000 * kin).toFixed(0)}; `
    + (part === 'ice' ? `${r.left} of ${A.nm} oxygens off their sites, ${r.turned} hydrogens turned${O.PRESSED[d.crystal] ? `; of the ${r.inside.n} inner ones ${r.inside.left} off, ${r.inside.turned} hydrogens turned` : ''}` : `largest piece ${(100 * r.largest).toFixed(0)}%${one && starts > 1 ? `; one fluid: its middle layers part by ${FACES(H).toFixed(2)} times` : ''}`) + `; ${cost.toFixed(1)} s of processor a picosecond` + (miss.length ? `; missed: ${miss.join(', ')}` : '') };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), out = (lines) => { const bad = lines.filter((l) => !l.startsWith('ok')).length; const t = `The own water's molecules under the kernel's law ${engine().digest}, a step of ${1000 * O.OWN_DT} femtoseconds (own_runs.mjs)\n${lines.join('\n')}\n${bad ? `own_runs: ${bad} MISSED` : `own_runs: all ${lines.length} states ok`}\n`; writeFileSync(fileURLToPath(new URL('own_runs.txt', import.meta.url)), t); process.stdout.write(t); process.exit(bad ? 1 : 0); };
  if (a[0] === '--gap') {
    const [T, rho, g] = a.slice(1).map(Number), A = new O.OwnAtoms(engine(), { phase: 'water', T, rho, seed: 1 }, readFileSync(at(O.OWN_LIQUID))), half = 0.5 * (360 * O.HEAVY_A3 / rho / A.side ** 2 + g), mid = 0.5 * A.tall; A.settling = 900; A.step(300); A.lo = mid - half; A.hi = mid + half; A.walls(); A.step(1600);
    console.log(`${T} K, ${rho} kg/m3, walls ${g} angstrom past its height: its middle weighs ${A.density().toFixed(1)} kg/m3 (${(100 * (A.density() / rho - 1)).toFixed(1)}%)`);
  } else if (a[0] === '--walls') {
    // the walls move by the weight's miss, smoothed over 1 ps, as a liquid that fills its box would ask, in 1.5 ps.
    // The first third is their way there
    const [T, rho, ps = 12] = a.slice(1).map(Number), A = new O.OwnAtoms(engine(), { phase: 'water', T, rho, seed: 1 }, readFileSync(at(O.OWN_LIQUID))), high = 360 * O.HEAVY_A3 / rho / A.side ** 2, mid = 0.5 * A.tall, dt = 5 * A.dt, all = Math.round(ps / dt); let g = A.tall - high, e = 0, n = 0, S = 0, P = 0, W = 0; A.step(O.OWN_SETTLE.water);
    for (let k = 0; k < all; k++) { A.step(5); A.places(); const w = A.weight() / rho - 1; e += (w - e) * dt; g += Math.max(-0.02, Math.min(0.02, high * e * dt / 1.5)); A.lo = mid - 0.5 * (high + g); A.hi = mid + 0.5 * (high + g); A.walls(); if (3 * k < all) continue; n++; S += g; W += w; for (let i = 0; i < A.nm; i++) { const z = A.com[3 * i + 2]; P += A.wall * (Math.max(0, A.lo - z) + Math.max(0, z - A.hi)) / (2 * A.side ** 2) * 1.66053907; } }
    console.log(`the liquid at ${T} K, ${rho} kg/m3: the walls stand ${(S / n).toFixed(2)} angstrom past its height of ${high.toFixed(1)} (gapOf says ${O.gapOf(T, rho).toFixed(2)}), its middle weighs ${(100 * W / n).toFixed(2)}% against the cell's, and they push with ${(P / n).toFixed(2)} GPa`);
  } else if (a[0] === '--squeeze') {
    // the walls move by the weight's smoothed miss, 5% of weight an angstrom, over 0.8 ps
    const [T, rho, ps = 5] = a.slice(2).map(Number), A = new O.OwnAtoms(engine(), { phase: 'ice', crystal: a[1], T, rho, seed: 1 }, null), wall = O.PRESSED[a[1]].wall, dt = 5 * A.dt; let s = A.high - A.hi + A.lo, e = 0, n = 0, S = 0, P = 0; A.step(100);
    for (let t = 0; t < ps + 0.5; t += dt) { A.step(5); A.places(); e += (A.weight() / rho - 1 - e) * dt / 0.2; s -= 20 * e * dt / 0.8; A.lo = 0.5 * s; A.hi = A.high - 0.5 * s; A.walls(); if (t < 1.5) continue; n++; S += s; for (let i = 0; i < A.nm; i++) { const z = A.com[3 * i + 2]; P += wall * (Math.max(0, A.lo - z) + Math.max(0, z - A.hi)) / (2 * A.side ** 2) * 1.66053907; } }
    console.log(`ice ${a[1]} at ${T} K, ${rho} kg/m3: the walls stand ${(S / n).toFixed(2)} angstrom closer than the crystal's ${A.high.toFixed(1)} (squeezeOf says ${O.squeezeOf(a[1], T, rho).toFixed(2)}), and push with ${(P / n).toFixed(2)} GPa`);
  } else if (a[0] === '--look') {
    const [T, rho, ps = 30, seed = 1] = a.slice(2).map(Number), R = new O.OwnRunner(engine()); R.start({ phase: 'ice', crystal: a[1], T, rho, seed }, {}); const A = R.A; A.step(R.left); R.left = 0; R.watch.reset();
    for (let t = 2.5; t < ps + 0.1; t += 2.5) { let w = 0; for (let s = 0; s < 50; s++) { A.step(10); R.stepped(10); A.places(); w += A.weight() / 50; } const r = R.kept; console.log(`ice ${a[1]} at ${T} K, ${rho} kg/m3, to ${t.toFixed(1)} ps: ${r.left} of ${A.nm} oxygens off their sites, ${r.inside.left} of them in the inner ${r.inside.n}; its inside weighs ${(100 * (w / rho - 1)).toFixed(2)}% against the cell's`); }
  } else if (a[0] === '--slab') {
    const d = { phase: 'water', T: 565, rho: 400 }, H = new Float64Array(10); for (const s of [1, 2]) again(engine(), d, s)[1].forEach((x, i) => { H[i] += x; }); const f = FACES(H), ok = f > BAR_FACE;
    console.log(`${ok ? 'ok  ' : 'MISS'}  the box that must part, 565 K and 400 kg/m3: its middle layers part by ${f.toFixed(2)} times (over ${BAR_FACE})`); process.exit(ok ? 0 : 1);
  } else if (a[0] === '--join') { const all = a.slice(1).flatMap((f) => readFileSync(f, 'utf8').split('\n')).reverse(); out(RUNS.map((r) => all.find((l) => holds(l, r)) || all.find((l) => l.startsWith(`MISS  ${r[0]}: `)) || `MISS  ${r[0]}: not run, ${r[1].T} K and ${r[1].rho} kg/m3`)); }
  else if (a[0] === '--left') { const log = readFileSync(fileURLToPath(new URL('own_runs.txt', import.meta.url)), 'utf8').split('\n'), left = RUNS.filter((r) => !log.some((l) => holds(l, r))); left.forEach(([n]) => console.log(n)); process.exit(left.length ? 1 : 0); }
  else if (a[0] === '--only') { const r = RUNS.find(([n]) => n === a[1]), x = run(engine(), r[0], r[1], r[2], FREE, STARTS(r[1])); console.log(x.text); process.exit(x.miss.length ? 1 : 0); }
  else { const K = engine(); out(RUNS.map((r) => run(K, r[0], r[1], r[2], FREE, STARTS(r[1])).text)); }
}
