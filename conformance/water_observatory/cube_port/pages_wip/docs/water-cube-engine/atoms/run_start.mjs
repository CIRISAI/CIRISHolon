// One start of the water cube page's molecule engine (docs/water-cube/cube-atoms.js) held at its temperature and read
// window by window.
//   node run_start.mjs '<start as JSON>' <picoseconds> [window, ps]
// The start is what the page hands the engine (begin): { phase: ice | water | steam | air, T, rho, crystal, p, xw }.
// A line a window: the mean temperature and pressure (the model's own), hydrogen bonds a molecule (each bond counted
// for both its molecules), then
//   for a crystal: how many oxygens are off their sites and how many hydrogens point at another molecule than at the
//     start, both read from the window's mean places (CrystalWatch);
//   for a fluid: the fewest and the most molecules in 27 equal parts of the box, the share of the molecules in the
//     largest group (centres within 3.5 angstroms, read every 10th look) and the number of groups at the window's end.
// The last line gives the run's means and the worst of every window. For air it adds each kind's mean speed against
// the speed its temperature gives, sqrt(8 k T / pi m).
// ATOMS=<file> runs another copy of the engine (the planted faults of check_runs.mjs).
import fs from 'node:fs';
const here = (p) => new URL(p, import.meta.url);
const M = await import(process.env.ATOMS ? new URL(process.env.ATOMS, 'file://' + process.cwd() + '/').href : here('../../../../../../../docs/water-cube/cube-atoms.js').href);
const d = JSON.parse(process.argv[2]), ps = Number(process.argv[3] || 20), win = Number(process.argv[4] || 4);
d.energies = true; d.settle = 0;
const liquid = d.phase === 'water' ? fs.readFileSync(here('../../../../../../../docs/water-cube/water300.bin')) : null;
const { A, C, counts } = M.begin(d, liquid), W = C ? new M.CrystalWatch(A, C) : null, N = A.nm;
const V = A.box[0] * A.box[1] * A.box[2], ideal = N * M.KB * d.T / V * M.BAR / 1.01325;
console.log('start', JSON.stringify(d), '| molecules', N, '(water, nitrogen, oxygen, argon:', counts.join(', ') + ')', '| box', Array.from(A.box, (v) => v.toFixed(2)).join(' x '), 'A | density', A.density().toPrecision(5), 'kg/m3 | cut', A.rc.toFixed(2), 'A | an ideal gas here would press', ideal.toPrecision(4), 'atm');
const parts = () => { const c = new Int32Array(27); for (let i = 0; i < N; i++) { const q = [0, 1, 2].map((k) => { const u = A.com[3 * i + k] / A.box[k]; return Math.min(2, Math.floor(3 * (u - Math.floor(u)))); }); c[(q[2] * 3 + q[1]) * 3 + q[0]]++; } return [Math.min(...c), Math.max(...c)]; };
const speeds = () => M.SPECIES.map((S, sp) => { let s = 0, c = 0; for (let i = 0; i < N; i++) if (A.sp[i] === sp) { let px = 0, py = 0, pz = 0; for (let a = A.a0[i]; a < A.a0[i + 1]; a++) { px += A.m[a] * A.v[3 * a]; py += A.m[a] * A.v[3 * a + 1]; pz += A.m[a] * A.v[3 * a + 2]; } s += Math.hypot(px, py, pz) / S.mass; c++; } return c ? 100 * s / c : 0; });   // angstroms a picosecond to metres a second
const per = Math.round(win / A.dt), every = d.phase === 'ice' || d.phase === 'water' ? 10 : 50, wins = Math.round(ps / win);
const E = { t: 0, p: 0, left: 0, turned: 0, hbLo: 9, hbHi: 0, lo: N, hi: 0, big: 0, small: 1, sp: [0, 0, 0, 0], looks: 0 };
for (let w = 0; w < wins; w++) {
  if (W) W.reset(); let pS = 0, tS = 0, c = 0, lo = N, hi = 0, big = 0;
  for (let s = 0; s < per; s += every) { A.step(every); pS += A.pressure(); tS += A.temperature(); c++;
    if (W) W.add(); else if (s % (10 * every) === 0) { const q = parts(); lo = Math.min(lo, q[0]); hi = Math.max(hi, q[1]); big = Math.max(big, M.groups(A, 3.5).largest); }
    if (d.phase === 'air' && s % (10 * every) === 0) { const v = speeds(); for (let k = 0; k < 4; k++) E.sp[k] += v[k]; E.looks++; } }
  const hb = counts[0] ? 2 * M.hbonds(A).length / counts[0] : 0, P = pS / c / 1.01325;
  let line = `t ${A.time.toFixed(0)} ps | T ${(tS / c).toFixed(1)} K | P ${P.toPrecision(5)} atm (${(P / ideal).toFixed(4)} of the ideal gas's) | hydrogen bonds a molecule ${hb.toFixed(2)}`;
  E.t += tS / c; E.p += P; E.hbLo = Math.min(E.hbLo, hb); E.hbHi = Math.max(E.hbHi, hb);
  if (W) { const r = W.read(); line += ` | oxygens off their sites ${r.left} of ${N} | hydrogens turned ${r.turned} of ${2 * N} | oxygens' rms from their sites ${r.rms.toFixed(3)} A (nearest site ${r.nearest.toFixed(3)} A)`; E.left = Math.max(E.left, r.left); E.turned = Math.max(E.turned, r.turned); }
  else { const g = M.groups(A, 3.5); line += ` | 27 parts hold ${lo}..${hi} (mean ${(N / 27).toFixed(1)}) | largest group ${(100 * big).toFixed(1)}% in the stretch, ${(100 * g.largest).toFixed(1)}% now | groups ${g.count}`; E.lo = Math.min(E.lo, lo); E.hi = Math.max(E.hi, hi); E.big = Math.max(E.big, big); E.small = Math.min(E.small, big); }
  console.log(line);
}
let end = `end ${A.time.toFixed(0)} ps | T mean ${(E.t / wins).toFixed(1)} K | P mean ${(E.p / wins).toPrecision(5)} atm (${(E.p / wins / ideal).toFixed(4)} of the ideal gas's) | hydrogen bonds a molecule ${E.hbLo.toFixed(2)}..${E.hbHi.toFixed(2)}`;
if (W) end += ` | oxygens off their sites at most ${E.left} of ${N} | hydrogens turned at most ${E.turned} of ${2 * N}`;
else end += ` | 27 parts hold ${E.lo}..${E.hi} | largest group ${(100 * E.small).toFixed(1)}%..${(100 * E.big).toFixed(1)}% of the molecules`;
if (d.phase === 'air') end += ' | mean speeds, m/s (the temperature\'s): ' + M.SPECIES.map((S, k) => counts[k] ? `${S.name} ${(E.sp[k] / E.looks).toFixed(0)} (${Math.sqrt(8 * 8.314462618 * d.T / (Math.PI * S.mass / 1000)).toFixed(0)})` : '').filter(Boolean).join(', ');
console.log(end);
process.exit(0);
