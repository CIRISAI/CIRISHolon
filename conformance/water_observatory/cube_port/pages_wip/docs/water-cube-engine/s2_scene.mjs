// Scratch: the scenes of the page's buttons on the slice.  node s2_scene.mjs <scene> [cells a side] [seconds]
import { Flow, pool, settle, picture, A, AZ, maxAbs, sheet, sound, FULL, UNDER, EMPTY } from './flow2.mjs';
const name = process.argv[2] || 'dam', nx = +(process.argv[3] || 81), nz = nx;
const dx = 81 * A / nx, dz = 81 * AZ / nz, H = nz * dz, L = nx * dx, ATM = 101325;
const SC = {
  dam:    { h: (i) => (i < 0.4 * nx ? 0.75 * H : 0), run: 90 },
  slosh:  { h: (i) => 0.5 * H + 60 * Math.cos(Math.PI * (i + 0.5) / nx), run: 115 },
  boil:   { h: () => 0.5 * H, bathT: 466, tau: 20, openTop: true, run: 120 },
  triple: { h: () => 0.5 * H, pT: 0.006 * ATM, ramp: 10, bathT: 273.16, tau: 10, openTop: true, run: 120 },
  ice6:   { h: () => 0.5 * H, pT: 12000 * ATM, ramp: 20, bathT: 305, tau: 10, run: 150 },
  ice7:   { h: () => 0.5 * H, pT: 50000 * ATM, ramp: 30, bathT: 440, tau: 10, run: 150 },
  sc:     { h: () => 0.25 * H, pT: 260 * ATM, ramp: 10, bathT: 665, tau: 20, openTop: true, run: 150 },
  freeze: { h: () => 0.5 * H, bathT: 0.78 * 273.15, tau: 20, run: 150 },
  triple0: { h: () => 0.5 * H, pT: 0.006 * ATM, ramp: 10, bathT: 273.16, tau: 10, openTop: true, g: 0, run: 60 },
  pump:   { h: () => 0.5 * H, pT: 0.006 * ATM, ramp: 10, openTop: true, run: 120 },
  pumplow: { h: () => 0.5 * H, pT: 0.006 * ATM, ramp: 10, openTop: true, g: 0.0098, run: 120 },
}[name];
const run = +(process.argv[4] || SC.run), T0 = 300, p0 = ATM;
const F = new Flow(nx, nz, dx, dz, { pamb: p0, openTop: !!SC.openTop, g: process.env.GRAV !== undefined ? 9.80665 * +process.env.GRAV : (SC.g ?? 9.80665) });
const RIP = +(process.env.RIPPLE || 0);
pool(F, T0, (i) => SC.h(i) + RIP * Math.cos(3 * Math.PI * (i + 0.5) / nx) + 0.37 * RIP * Math.cos(7 * Math.PI * (i + 0.5) / nx));
// the tick: from the fastest sound the scene meets
let cs = 1560; const pT = SC.pT || p0;
for (const [T, p] of [[T0, p0], [SC.bathT || T0, pT], [T0 + 40, pT], [(SC.bathT || T0) + 30, pT]]) { const s = sheet.stateTP(T, p); if (s) { const c = sound(s.v, s.u); if (c > cs) cs = c; } }
const dt = 0.45 / (cs * Math.sqrt(1 / dx ** 2 + 1 / dz ** 2)); F.cs = cs;
console.log(`${name}: grid ${nx} x ${nz}, cells ${dx.toFixed(2)} x ${dz.toFixed(2)} m, fastest sound ${cs.toFixed(0)} m/s, tick ${(dt * 1e3).toFixed(3)} ms`);
settle(F, dt, 600);
if (SC.bathT) { F.bathT = SC.bathT; F.bathTau = SC.tau; }
// kept by a closed cube at a steady medium pressure: stored energy, plus the medium's pressure times the full cells' volume, plus height energy
const kept = () => F.kept();
const st0 = F.totals(), b0 = { ...F.book }, pe0 = F.potential(), I0 = kept(), B0 = F.booked(); F.time = 0;
const nsteps = Math.round(run / dt), every = Math.round(nsteps / 12); let cmax = 0, frames = 0, wall = 0;
const row = () => {
  const { M, T, P, ST, XV, XI, FL, FI, FV } = F; let tmin = 1e9, tmax = 0, pmax = 0, mi = 0, zi = 0, ml = 0, zl = 0, mv = 0, two = 0, fly = 0, top = 0;
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const c = k * nx + i; if (ST[c] === EMPTY) continue; const z = (k + 0.5) * dz; if (T[c] < tmin) tmin = T[c]; if (T[c] > tmax) tmax = T[c]; if (P[c] > pmax) pmax = P[c];
    const a = M[c] * XI[c], v = M[c] * XV[c], l = M[c] - a - v; mi += a; zi += a * z; ml += l; zl += l * z; mv += v; if ((XV[c] > 1e-9) + (XI[c] > 1e-9) + (1 - XV[c] - XI[c] > 1e-9) > 1) two++; if (ST[c] === UNDER && !F.SET[c]) fly++; if (k > top) top = k; }
  const all = mi + ml + mv;
  return `t ${F.time.toFixed(1).padStart(6)} s  p ${F.pamb.toExponential(3)} Pa  T ${tmin.toFixed(2)}..${tmax.toFixed(2)} K  Pmax ${pmax.toExponential(3)}  liquid ${(100 * ml / st0.m).toFixed(2)}% at ${(zl / (ml || 1)).toFixed(0)} m  ice ${(100 * mi / st0.m).toFixed(3)}% at ${(zi / (mi || 1)).toFixed(0)} m  vapour ${(100 * mv / st0.m).toFixed(4)}%  out ${(100 * F.book.outM / st0.m).toFixed(3)}%  mixed ${two}  flying ${fly}  top row ${top}  E/U/F ${F.count()}  off ${F.off}  cour ${cmax.toFixed(3)}`;
};
console.log(row());
const tA = performance.now(); let front = [], runup = 0;
for (let n = 1; n <= nsteps; n++) {
  if (SC.pT) F.setPamb(F.time < SC.ramp ? p0 * Math.pow(SC.pT / p0, Math.min(1, (F.time + dt) / SC.ramp)) : SC.pT);
  F.step(dt); if (F.courant > cmax) cmax = F.courant;
  if (name === 'dam' && n % 200 === 0) { let xf = 0; for (let i = 0; i < nx; i++) if (F.height(i) > 5) xf = i; front.push([F.time, (xf + 1) * dx]); const hr = F.height(nx - 1); if (hr > runup) runup = hr; }
  if (n % every === 0) { console.log(row()); picture(F, `out/s2_${name}${process.env.TAG || ''}_${frames++}.png`, Math.max(1, Math.round(486 / nx))); }
  if (!(F.off < 2000)) { console.log('stopped: off the sheet', F.off, F.lastOff); break; }
}
wall = performance.now() - tA;
const en = F.totals();
console.log(`mass: change ${(en.m / st0.m - 1).toExponential(3)}, left through the top ${(F.book.outM / st0.m).toExponential(3)}, lost to the empty threshold ${(F.book.lostM / st0.m).toExponential(2)}`);
{ const dI = kept() - I0, dB = F.booked() - B0, b = F.book, dPE = F.potential() - pe0; const big = Math.max(Math.abs(dPE), Math.abs(b.bath - b0.bath), Math.abs(b.vdp - b0.vdp), Math.abs(b.outE - b0.outE), 1);
  console.log(`energy (stores + medium + height): change ${dI.toExponential(6)} J; across the books ${dB.toExponential(6)} J (bath ${(b.bath - b0.bath).toExponential(3)}, out the top ${(-(b.outE - b0.outE) - (b.outH - b0.outH)).toExponential(3)}, medium's pressure moving ${(b.vdp - b0.vdp).toExponential(3)}, outside pushes ${(b.ext - b0.ext).toExponential(3)}, empty threshold ${(-(b.lostE - b0.lostE) - (b.lostH - b0.lostH)).toExponential(2)}); gap ${(dI - dB).toExponential(3)} J, ${((dI - dB) / big).toExponential(2)} of the largest term; height energy moved ${dPE.toExponential(4)} J`); }
if (name === 'dam') { const f = front.filter((x) => x[1] < L - dx); const a = f[Math.floor(f.length * 0.2)], b = f[f.length - 1]; if (a && b && b !== a) console.log(`dam: front from ${a[1].toFixed(0)} m at ${a[0].toFixed(2)} s to ${b[1].toFixed(0)} m at ${b[0].toFixed(2)} s: ${((b[1] - a[1]) / (b[0] - a[0])).toFixed(1)} m/s; highest water at the far wall ${runup.toFixed(0)} m`); }
if (process.env.DUMP) { const i = +(process.env.DUMP); console.log('column ' + i + ':  k  state  T K   P Pa   vapour by mass  by volume  ice by mass  liquid vol  w m/s');
  for (let k = nz - 1; k >= 0; k -= (+process.env.DSTEP || 2)) { const c = k * nx + i; console.log(`  ${String(k).padStart(2)} ${'EUF'[F.ST[c]]}${F.SET[c]} ${F.T[c].toFixed(2)} ${F.P[c].toExponential(3)} ${F.XV[c].toExponential(2)} ${F.FV[c].toFixed(4)} ${F.XI[c].toExponential(2)} ${F.FL[c].toFixed(4)} ${F.UZ[c].toFixed(2)}`); } }
console.log(`${F.steps} ticks in ${(wall / 1e3).toFixed(1)} s: ${(wall * 1e6 / nsteps / (nx * nz)).toFixed(0)} ns a cell a tick; ${(F.time / (wall / 1e3)).toFixed(2)} of real time; reads: ${JSON.stringify(sheet.stats)}; isobar reads that failed ${F.isoFail}`);
