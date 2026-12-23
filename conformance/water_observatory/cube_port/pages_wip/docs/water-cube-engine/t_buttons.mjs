// Scratch: the page's buttons through the controls (the medium follows the pressure slider, the bath the temperature slider).
//   node t_buttons.mjs <button> [cells a side = 15] [cube seconds = 150] [REFLUX=0 lets steam out]
// FACES=all (or top, floor, wall, none) runs this on the cube's faces; without it the heat is the bath's, the rule this file's logs were read on.
import { Cube, ATM } from './cube_ctl.mjs';
import { EMPTY, UNDER, FULL } from './flow3.mjs';
const B = { liquid: [300, 1], freeze: [213, 1], boil: [466, 1], triple: [273.16, 0.006], ice6: [305, 12000], ice7: [440, 50000], sc: [665, 260], thaw: [295, 1] };
const name = process.argv[2] || 'boil', n = +(process.argv[3] || 15), span = +(process.argv[4] || 150);
const C = new Cube(n, { faces: process.env.FACES || 'bath', ...(process.env.REFLUX === '0' ? { reflux: false } : {}) }); const F = C.F; const w0 = performance.now();
if (name === 'thaw') { C.set({ tempK: 213, pressAtm: 1 }); C.advance(90); }
if (name === 'slosh') C.shove(24 * 0.3, 16 * 0.3, 0); else C.set({ tempK: B[name][0], pressAtm: B[name][1] });
let worst = 0, big = 0, lastT = -1e9;
const line = () => { const s = C.stats(); let top = 0; for (let k = n - 1; k >= 0 && !top; k--) for (let q = 0; q < n * n; q++) if (F.ST[k * n * n + q] !== EMPTY) { top = k + 1; break; }
  console.log(`t ${F.time.toFixed(0).padStart(4)} s  medium ${(s.p / ATM).toExponential(2)} atm  most ${(s.pMax / ATM).toExponential(2)} atm  T ${s.tMin.toFixed(1)}..${s.tMax.toFixed(1)} mean ${s.tMean.toFixed(1)} K  ice ${(100 * s.ice).toFixed(1)}% (${s.rhoIce.toFixed(0)} kg/m3)  steam ${(100 * s.vapour).toFixed(3)}%  left ${(100 * s.left).toFixed(2)}%  lid ${(100 * s.lid).toFixed(2)}%  cells E/U/F ${s.cells.join('/')}  top row ${top}  tick ${(s.dt * 1e3).toFixed(2)} ms  guards ${s.guards}  off ${s.off}`); };
line();
while (F.time < span) { C.advance(Math.min(span / 10, span - F.time + 1e-9)); const s = C.stats(); const e = Math.abs(F.kept()); if (e > big) big = e; if (Math.abs(s.gap) > worst) worst = Math.abs(s.gap); line(); if (s.off > 0) break; }
const s = C.stats(), wall = (performance.now() - w0) / 1e3;
console.log(`${name}, ${n} cubed: ${C.ticks} ticks, ${wall.toFixed(0)} s of wall clock (${(F.time / wall).toFixed(2)} of real time); off the sheet ${s.off}; isobar reads that failed ${s.isoFail}; worst energy gap ${worst.toExponential(2)} J (${(worst / big).toExponential(1)} of the most held); lid heat ${s.lidHeat.toExponential(3)} J`);
