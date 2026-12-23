// Scratch: a random walk of the page's sliders. Every read must land on the sheet and the books must close.
//   node t_walk.mjs [cells a side] [cube seconds] [seed]
// FACES=all (or top, floor, wall, none) runs this on the cube's faces; without it the heat is the bath's, the rule this file's logs were read on.
import { Cube, ATM, TLO, THI, PTOP, PBOT } from './cube_ctl.mjs';
const n = +(process.argv[2] || 9), span = +(process.argv[3] || 600), seed0 = +(process.argv[4] || 1);
let seed = seed0 >>> 0; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const C = new Cube(n, { faces: process.env.FACES || 'bath', ...(process.env.REFLUX === '0' ? { reflux: false } : {}) }); const F = C.F; let next = 0, moves = 0, worstGap = 0, big = 0, worstRel = 0, tBase = 0, refills = 0, lidM = 0; const w0 = performance.now(); let lastLog = 0;
const now = () => tBase + F.time;
const BUTTONS = [[300, 1], [213, 1], [466, 1], [273.16, 0.006], [305, 12000], [440, 50000], [665, 260]];
while (now() < span) {
  if (now() >= next) {
    let T, p; const r = rnd();
    if (r < 0.4) { const b = BUTTONS[Math.floor(rnd() * BUTTONS.length)]; T = b[0]; p = b[1]; }           // a button of the page
    else { T = TLO + (THI - TLO) * rnd(); p = Math.pow(10, Math.log10(PBOT / ATM) + rnd() * Math.log10(PTOP / PBOT)); }   // anywhere on the sliders
    const g = rnd() < 0.15 ? [0, 0.05, 3][Math.floor(rnd() * 3)] : 1;
    C.set({ tempK: T, pressAtm: p, gravG: g, tiltXDeg: rnd() < 0.2 ? 40 * (rnd() - 0.5) : 0, tiltYDeg: rnd() < 0.2 ? 40 * (rnd() - 0.5) : 0 });
    if (rnd() < 0.3) C.shove(12 * (rnd() - 0.5), 12 * (rnd() - 0.5), 0);
    next = now() + 5 + 35 * rnd(); moves++;
    if (process.env.VERBOSE) console.log(`  t ${now().toFixed(1)}: to ${T.toFixed(1)} K, ${p.toExponential(2)} atm, ${g} G`);
  }
  C.advance(Math.min(2, next - now() + 1e-9));
  const s = C.stats(); const e = Math.abs(F.kept()); if (e > big) big = e; if (Math.abs(s.gap) > worstGap) worstGap = Math.abs(s.gap); if (Math.abs(s.gap) / e > worstRel) worstRel = Math.abs(s.gap) / e;
  if (s.off > 0 || !Number.isFinite(s.gap)) { console.log(`STOPPED at t ${now().toFixed(2)} s: off the sheet ${s.off}, last ${JSON.stringify(F.lastOff)}, p ${s.p.toExponential(3)} Pa (set ${s.pSet.toExponential(3)}), bath ${s.tSet.toFixed(1)} K, T ${s.tMin.toFixed(1)}..${s.tMax.toFixed(1)} K, g ${F.g.toFixed(2)}`); process.exit(1); }
  if (now() - lastLog >= span / 10) { lastLog = now(); console.log(`t ${now().toFixed(0).padStart(5)} s  p ${(s.p / ATM).toExponential(2)} atm  bath ${s.tSet.toFixed(0)} K  T ${s.tMin.toFixed(1)}..${s.tMax.toFixed(1)}  ice ${(100 * s.ice).toFixed(1)}%  vapour ${(100 * s.vapour).toFixed(2)}%  water left ${(100 * s.left).toFixed(2)}%  fastest sound ${s.cmax.toFixed(0)} m/s  tick ${(s.dt * 1e3).toFixed(2)} ms  gap ${s.gap.toExponential(2)} J`); }
  // the page's reset: when less than a fifth of the water is left the cube is filled again
  if (s.left < 0.2) { lidM += s.lid; tBase += F.time; const c = { ...C.ctl }; C.reset(300); C.ctl = c; refills++; }
}
const s = C.stats(), wall = performance.now() - w0; lidM += s.lid;
console.log(`${n} cubed, seed ${seed0}${process.env.REFLUX === '0' ? ', steam let out' : ''}: ${moves} slider moves in ${now().toFixed(0)} s of the cube (${C.ticks} ticks, ${(wall / 1e3).toFixed(0)} s of wall clock, ${(now() / (wall / 1e3)).toFixed(2)} of real time); off the sheet ${s.off}; isobar reads that failed ${s.isoFail}; guard acted ${s.guards} cell-ticks; worst energy gap ${worstGap.toExponential(2)} J (${(worstGap / big).toExponential(1)} of the most energy held); refills ${refills}; condensed at the lid ${lidM.toFixed(2)} cube fills; water left ${(100 * s.left).toFixed(2)}%  ${s.off === 0 && worstGap / big < 1e-9 ? 'PASS' : 'FAIL'}`);
