// Scratch: the scenes of the page's buttons on the whole cube.  [GRAV=<share>] [TAG=_x] node s3_scene.mjs <scene> [cells a side] [seconds]
import { Flow3, pool, settle, A24, maxAbs, sheet, FULL, UNDER, EMPTY } from './flow3.mjs';
import fs from 'node:fs';
const name = process.argv[2] || 'dam', n = +(process.argv[3] || 27), nx = n, ny = n, nz = n;
const dx = 27 * A24 / n, dz = dx * 4 / 3, H = nz * dz, L = nx * dx, ATM = 101325, { OUT } = sheet;
const sound = (v, u) => { const e = sheet.readVU(v, u, -1); if (e < 0) return NaN; const c2 = sheet.c2(e); return c2 > 0 ? Math.sqrt(c2) : 0; };
const cx = (i) => Math.cos(Math.PI * (i + 0.5) / n);
const SC = {
  dam:    { h: (i, j) => (i < 0.4 * n && j < 0.6 * n ? 0.75 * H : 0), run: 90 },
  slosh:  { h: (i, j) => 0.5 * H + 60 * cx(i) + 40 * cx(j), run: 115 },
  boil:   { h: () => 0.5 * H, bathT: 466, tau: 20, openTop: true, run: 120 },
  triple: { h: () => 0.5 * H, pT: 0.006 * ATM, ramp: 10, bathT: 273.16, tau: 10, openTop: true, run: 120 },
  ice6:   { h: () => 0.5 * H, pT: 12000 * ATM, ramp: 20, bathT: 305, tau: 10, run: 150 },
  ice7:   { h: () => 0.5 * H, pT: 50000 * ATM, ramp: 30, bathT: 440, tau: 10, run: 150 },
  sc:     { h: () => 0.25 * H, pT: 260 * ATM, ramp: 10, bathT: 665, tau: 20, openTop: true, run: 150 },
  freeze: { h: () => 0.5 * H, bathT: 0.78 * 273.15, tau: 20, run: 150 },
  pump:   { h: () => 0.5 * H, pT: 0.006 * ATM, ramp: 10, openTop: true, run: 120 },
}[name];
const run = +(process.argv[4] || SC.run), T0 = 300, p0 = ATM;
const F = new Flow3(nx, ny, nz, dx, dx, dz, { pamb: p0, openTop: !!SC.openTop, g: process.env.GRAV !== undefined ? 9.80665 * +process.env.GRAV : (SC.g ?? 9.80665) });
const RIP = name === 'dam' || name === 'slosh' ? 0 : +(process.env.RIPPLE || 10);
pool(F, T0, (i, j) => SC.h(i, j) + RIP * Math.cos(3 * Math.PI * (i + 0.5) / n) * Math.cos(2 * Math.PI * (j + 0.5) / n) + 0.37 * RIP * Math.cos(5 * Math.PI * (j + 0.5) / n));
let cs = 1560; const pT = SC.pT || p0;
for (const [T, p] of [[T0, p0], [SC.bathT || T0, pT], [T0 + 40, pT], [(SC.bathT || T0) + 30, pT]]) { const s = sheet.stateTP(T, p); if (s) { const c = sound(s.v, s.u); if (c > cs) cs = c; } }
const dt = 0.45 / (cs * Math.sqrt(2 / dx ** 2 + 1 / dz ** 2)); F.cs = cs;
console.log(`${name}: grid ${nx} x ${ny} x ${nz}, cells ${dx.toFixed(2)} x ${dx.toFixed(2)} x ${dz.toFixed(2)} m, fastest sound ${cs.toFixed(0)} m/s, tick ${(dt * 1e3).toFixed(3)} ms`);
settle(F, dt, 600);
if (SC.bathT) { F.bathT = SC.bathT; F.bathTau = SC.tau; }
const st0 = F.totals(), b0 = { ...F.book }, pe0 = F.potential(), I0 = F.kept(), B0 = F.booked(); F.time = 0;
const NFR = +(process.env.FRAMES || 12); const nsteps = Math.round(run / dt), every = Math.round(nsteps / NFR); let cmax = 0, frames = 0; const meta = { nx, ny, nz, V: F.V, g: F.g, dx, dz, frames: [] };
const row = () => {
  const { M, T, P, ST, XV, XI } = F; let tmin = 1e9, tmax = 0, pmax = 0, mi = 0, zi = 0, ml = 0, zl = 0, mv = 0, two = 0, fly = 0, top = 0;
  for (let k = 0; k < nz; k++) for (let q = 0; q < nx * ny; q++) { const c = k * nx * ny + q; if (ST[c] === EMPTY) continue; const z = (k + 0.5) * dz; if (T[c] < tmin) tmin = T[c]; if (T[c] > tmax) tmax = T[c]; if (P[c] > pmax) pmax = P[c];
    const a = M[c] * XI[c], v = M[c] * XV[c], l = M[c] - a - v; mi += a; zi += a * z; ml += l; zl += l * z; mv += v; if ((XV[c] > 1e-9) + (XI[c] > 1e-9) + (1 - XV[c] - XI[c] > 1e-9) > 1) two++; if (ST[c] === UNDER && !F.SET[c]) fly++; if (k > top) top = k; }
  return `t ${F.time.toFixed(1).padStart(6)} s  p ${F.pamb.toExponential(3)} Pa  T ${tmin.toFixed(2)}..${tmax.toFixed(2)} K  Pmax ${pmax.toExponential(3)}  liquid ${(100 * ml / st0.m).toFixed(2)}% at ${(zl / (ml || 1)).toFixed(0)} m  ice ${(100 * mi / st0.m).toFixed(3)}% at ${(zi / (mi || 1)).toFixed(0)} m  vapour ${(100 * mv / st0.m).toFixed(4)}%  out ${(100 * F.book.outM / st0.m).toFixed(3)}%  mixed ${two}  flying ${fly}  top row ${top}  side speeds ${maxAbs(F.UX).toFixed(1)} ${maxAbs(F.UY).toFixed(1)} up ${maxAbs(F.UZ).toFixed(1)} m/s  off ${F.off}`;
};
console.log(row());
const dump = process.env.FRAMES ? fs.openSync(`out/s3_${name}${process.env.TAG || ''}.bin`, 'w') : -1;
const save = () => { if (dump < 0) return; meta.frames.push({ t: F.time, p: F.pamb }); for (const f of ['FL', 'FI', 'FV', 'T', 'PHI', 'M', 'XV', 'XI']) fs.writeSync(dump, Buffer.from(new Float32Array(F[f]).buffer)); fs.writeSync(dump, Buffer.from(F.ST.buffer, F.ST.byteOffset, F.ST.length)); fs.writeSync(dump, Buffer.from(F.SET.buffer, F.SET.byteOffset, F.SET.length)); fs.writeSync(dump, Buffer.from(F.ICE.buffer, F.ICE.byteOffset, F.ICE.length)); };
save();
const tA = performance.now(); let runup = 0;
for (let s = 1; s <= nsteps; s++) {
  if (SC.pT) F.setPamb(F.time < SC.ramp ? p0 * Math.pow(SC.pT / p0, Math.min(1, (F.time + dt) / SC.ramp)) : SC.pT);
  F.step(dt); if (F.courant > cmax) cmax = F.courant;
  if (name === 'dam' && s % 50 === 0) { const hr = F.height(nx - 1, ny - 1); if (hr > runup) runup = hr; }
  if (s % every === 0) { console.log(row()); save(); frames++; }
  if (!(F.off < 2000)) { console.log('stopped: off the sheet', F.off, F.lastOff); break; }
}
const wall = performance.now() - tA; const en = F.totals(); if (dump >= 0) { fs.closeSync(dump); fs.writeFileSync(`out/s3_${name}${process.env.TAG || ''}.json`, JSON.stringify(meta)); }
console.log(`mass: change ${(en.m / st0.m - 1).toExponential(3)}, left through the top ${(F.book.outM / st0.m).toExponential(3)}, lost to the empty threshold ${(F.book.lostM / st0.m).toExponential(2)}`);
{ const dI = F.kept() - I0, dB = F.booked() - B0, b = F.book, dPE = F.potential() - pe0; const big = Math.max(Math.abs(dPE), Math.abs(b.bath - b0.bath), Math.abs(b.vdp - b0.vdp), Math.abs(b.outE - b0.outE), 1);
  console.log(`energy (stores + medium + height): change ${dI.toExponential(6)} J; across the books ${dB.toExponential(6)} J; gap ${(dI - dB).toExponential(3)} J (${((dI - dB) / big).toExponential(1)} of the largest term); height energy ${dPE.toExponential(3)} J; worst Courant ${cmax.toFixed(3)}`); }
if (name === 'dam') console.log(`dam: highest water in the far corner ${runup.toFixed(0)} m`);
console.log(`${F.steps} ticks in ${(wall / 1e3).toFixed(1)} s: ${(wall * 1e6 / nsteps / (nx * ny * nz)).toFixed(0)} ns a cell a tick; ${(wall / nsteps).toFixed(2)} ms a tick against a tick of ${(dt * 1e3).toFixed(2)} ms: ${(F.time / (wall / 1e3)).toFixed(2)} of real time; isobar reads that failed ${F.isoFail}`);
