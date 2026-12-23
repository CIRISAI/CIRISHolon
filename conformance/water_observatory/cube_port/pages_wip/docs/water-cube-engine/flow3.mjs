// Scratch feasibility prototype v3 (not for the repository): the whole cube, three directions.
// The same engine as flow2.mjs (a vertical slice), with a second level direction y. With ny = 1 and dy = 1 it is the
// slice, operation for operation.
// Totals: the water's mass M and total energy E in each cell, its momentum on each face.
// The water stands under a pressure medium that has no mass: where the water does not fill a cell, the medium does.
//   FULL   the water fills the cell; its pressure is read from (volume, energy)
//   UNDER  the water is held at the medium's pressure and fills part of the cell; read from (pressure, energy)
//          settled (a full cell or the floor below): a layer lying on the cell's floor
//          not settled: falling or flying water
//   EMPTY  no water
// One step: transport (one set of mass fluxes for mass, energy and momentum), read, kick (pressure and weight),
// exchange (light phases rise through heavy ones; vapour leaves an open surface), conduct (heat between cells that
// share a face and through the cube's six faces), sources (the bath, the guards).
// Heat has two ways in and out, and a run uses one. The bath (bathT > 0): every cell trades heat with one outside
// temperature, wherever it is in the cube. The faces (heatRate > 0), which are the coarse clock's (engine/kernel/briefs/
// CLOCK.md, B2 and B4): each of the cube's six faces is insulated or held at a temperature, heat is conducted between
// cells that share a face and between a held face and the water that touches it, and each face keeps a book of the heat
// that crossed it. Sides: 0 x-, 1 x+, 2 y-, 3 y+, 4 z- (the floor), 5 z+ (the top).
import { loadSheet } from './sheet2.mjs';

export const sheet = loadSheet(new URL('./' + (process.env.SHEET || 'sheet4.json'), import.meta.url).pathname);
const { OUT, EA, EB, EC, EK } = sheet;
export const EMPTY = 0, UNDER = 1, FULL = 2;

export class Flow3 {
  constructor(nx, ny, nz, dx, dy, dz, o = {}) {
    Object.assign(this, { nx, ny, nz, dx, dy, dz, g: 9.80665, gx: 0, gy: 0, pamb: 101325, bathT: 0, bathTau: 10, bathC: 4186, openTop: false, damp: 0, holdX: false, slip: 0.35, cs: 1560, cq: 2, cl: 0.3, snap: true, lid: false, reflux: false, scan: false, guardHot: 0, guardCold: 0,
      heatRate: 0, kIce: 2.2, kLiq: 0.6, kVap: 0.03, cIce: 2100, cLiq: 4186, cVap: 1900, heatLim: 0.125, surfMin: 0.05 }, o);
    const NC = nx * ny * nz, NX = (nx + 1) * ny * nz, NY = nx * (ny + 1) * nz, NZ = nx * ny * (nz + 1);
    this.NC = NC; this.SZ = nx * ny;
    this.V = dx * dy * dz; this.AX = dy * dz; this.AY = dx * dz; this.AZ = dx * dy;
    for (const n of ['M', 'E', 'P', 'PT', 'PL', 'Q', 'T', 'VS', 'PHI', 'FL', 'FI', 'FV', 'WD', 'TH', 'KS', 'VW', 'XL', 'VL', 'UL', 'XH', 'VH', 'UH', 'XV', 'XI', 'ML', 'MH']) this[n] = new Float64Array(NC);
    this.ST = new Uint8Array(NC); this.ST0 = new Uint8Array(NC); this.SET = new Uint8Array(NC); this.ICE = new Uint8Array(NC); this.LPH = new Int8Array(NC);
    this.ELV = new Int32Array(NC).fill(-1); this.ELP = new Int32Array(NC).fill(-1);
    this.WD.fill(1);
    // the faces: kind 0 insulated, 1 held at faceT; wall[s] is the heat that has come into the water through side s (joules),
    // facePow[s] the same a second of the cube's time, smoothed over half a second
    this.faceKind = new Int8Array(6); this.faceT = new Float64Array(6); this.wall = new Float64Array(6); this.facePow = new Float64Array(6);
    for (const n of ['KC', 'CC', 'HH', 'HQ']) this[n] = new Float64Array(NC);
    for (const n of ['PX', 'UX', 'MX', 'FMX', 'FEX', 'DPX', 'WVX', 'CRX']) this[n] = new Float64Array(NX);
    for (const n of ['PY', 'UY', 'MY', 'FMY', 'FEY', 'DPY', 'WVY', 'CRY']) this[n] = new Float64Array(NY);
    for (const n of ['PZ', 'UZ', 'MZ', 'FMZ', 'FEZ', 'DPZ', 'WVZ', 'CRZ']) this[n] = new Float64Array(NZ);
    this.MMIN = 1e-9 * this.V * 1000;
    this.time = 0; this.steps = 0; this.off = 0; this.courant = 0; this.cmax = 0; this.sig = 0; this.pmaxNow = 0; this.guards = 0; this.isoFail = 0; this.edgeP = -1; this.hHot = Infinity; this.hCold = -Infinity; this.retP = -1; this.hRet = NaN; this.reads = 0; this.eIso = -1; this.ladders = 0;
    this.book = { ext: 0, bath: 0, wallPz: 0, wallPx: 0, wallPy: 0, lostM: 0, lostE: 0, lostH: 0, outM: 0, outE: 0, outH: 0, lid: 0, lidM: 0, damp: 0, flow: 0, turn: 0, vdp: 0, faces: 0 };
  }
  // cell (i, j, k) is c = (k ny + j) nx + i. Its x faces are c + (k ny + j) and that plus 1; its y faces c + k nx and
  // that plus nx; its z faces c and c + nx ny.
  velocities() {
    const { nx, ny, nz, SZ, M, PX, PY, PZ, UX, UY, UZ, MX, MY, MZ, WD, MMIN } = this; const X = nx + 1;
    for (let r = 0; r < ny * nz; r++) for (let i = 1; i < nx; i++) {
      const f = r * X + i, c = r * nx + i, m = 0.5 * (M[c - 1] + M[c]); MX[f] = m;
      if (m > MMIN) UX[f] = PX[f] / m; else { UX[f] = 0; PX[f] = 0; }
    }
    for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = (k * ny + j) * nx + i, f = c + k * nx, m = 0.5 * (M[c - nx] + M[c]); MY[f] = m;
      if (m > MMIN) UY[f] = PY[f] / m; else { UY[f] = 0; PY[f] = 0; }
    }
    for (let f = SZ; f < nz * SZ; f++) {
      const b = f - SZ, m = (1 - WD[b]) * M[b] + WD[f] * M[f]; MZ[f] = m;
      if (m > MMIN) UZ[f] = PZ[f] / m; else { UZ[f] = 0; PZ[f] = 0; }
    }
  }
  transport(dt) {
    const { nx, ny, nz, SZ, dx, dy, dz, V, AX, AY, AZ, M, E, PX, PY, PZ, UX, UY, UZ, FMX, FEX, FMY, FEY, FMZ, FEZ, DPX, DPY, DPZ, ST, SET, WD, VS, TH, pamb } = this;
    const X = nx + 1, NR = ny * nz, book = this.book; let cmax = 0;
    for (let r = 0; r < NR; r++) for (let i = 1; i < nx; i++) {
      const f = r * X + i, c = r * nx + i; let nu = UX[f] * dt / dx; const an = Math.abs(nu); if (an > cmax) cmax = an;
      if (nu > 0.5) nu = 0.5; else if (nu < -0.5) nu = -0.5;
      const d = nu > 0 ? c - 1 : c; FMX[f] = nu * M[d]; FEX[f] = nu * E[d];
    }
    for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = (k * ny + j) * nx + i, f = c + k * nx; let nu = UY[f] * dt / dy; const an = Math.abs(nu); if (an > cmax) cmax = an;
      if (nu > 0.5) nu = 0.5; else if (nu < -0.5) nu = -0.5;
      const d = nu > 0 ? c - nx : c; FMY[f] = nu * M[d]; FEY[f] = nu * E[d];
    }
    for (let f = SZ; f < nz * SZ; f++) {
      const b = f - SZ; const nu = UZ[f] * dt / dz; const an = Math.abs(nu); if (an > cmax) cmax = an;
      let F = 0, d = b;
      if (nu < 0 && ST[f] !== EMPTY) { d = f; if (ST[f] === UNDER) F = -Math.min(M[f], -nu * V / VS[f]); else F = Math.max(nu, -0.5) * M[f]; }
      else if (ST[b] === FULL) { if (nu > 0) F = Math.min(nu, 0.5) * M[b]; }
      else if (ST[b] === UNDER && !SET[b]) { const w = UZ[b] * dt / dz; if (w > 0) { F = Math.min(w, 0.5) * M[b]; if (w > cmax) cmax = w; } }   // flying water rises at its own speed
      FMZ[f] = F; FEZ[f] = M[d] > 0 ? F * E[d] / M[d] : 0;
    }
    // the open top: what the top face carries upward leaves the cube
    if (this.openTop && !this.lid) for (let q = 0; q < SZ; q++) {
      const f = nz * SZ + q, c = f - SZ; const nu = UZ[f] * dt / dz;
      const F = nu > 0 && !(ST[c] === UNDER && SET[c]) ? Math.min(nu, 0.5) * M[c] : 0;
      FMZ[f] = F; FEZ[f] = M[c] > 0 ? F * (E[c] + this.Q[c] * V) / M[c] : 0;   // Q is 0 in a shared cell: its store holds the term already
    }
    this.courant = cmax;
    // no cell gives more than it holds: where the fluxes out of a cell add up to more, they are scaled together
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const r = k * ny + j, c = r * nx + i, fl = c + r, fy = c + k * nx; let out = 0;
      if (FMX[fl] < 0) out -= FMX[fl]; if (FMX[fl + 1] > 0) out += FMX[fl + 1];
      if (FMY[fy] < 0) out -= FMY[fy]; if (FMY[fy + nx] > 0) out += FMY[fy + nx];
      if (FMZ[c] < 0) out -= FMZ[c]; if (FMZ[c + SZ] > 0) out += FMZ[c + SZ];
      TH[c] = out > M[c] ? M[c] / out : 1;
    }
    for (let r = 0; r < NR; r++) for (let i = 1; i < nx; i++) { const f = r * X + i, c = r * nx + i; const th = TH[FMX[f] > 0 ? c - 1 : c]; if (th < 1) { FMX[f] *= th; FEX[f] *= th; } }
    for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const c = (k * ny + j) * nx + i, f = c + k * nx; const th = TH[FMY[f] > 0 ? c - nx : c]; if (th < 1) { FMY[f] *= th; FEY[f] *= th; } }
    for (let f = SZ; f < (nz + 1) * SZ; f++) { if (f >= nz * SZ && !(this.openTop && !this.lid)) break; const th = TH[FMZ[f] > 0 ? f - SZ : f]; if (th < 1) { FMZ[f] *= th; FEZ[f] *= th; } }
    // the wet share of each face this step: the water volume it carried over the volume it swept;
    // pressure does its work on the wet share
    const { WVX, WVY, WVZ } = this;
    for (let r = 0; r < NR; r++) for (let i = 1; i < nx; i++) { const f = r * X + i, c = r * nx + i; const sw = UX[f] * dt * AX;
      if (sw === 0) { WVX[f] = 1; continue; } const q = FMX[f] * VS[FMX[f] > 0 ? c - 1 : c] / sw; WVX[f] = q < 0 ? 0 : q > 1 ? 1 : q; }
    for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const c = (k * ny + j) * nx + i, f = c + k * nx; const sw = UY[f] * dt * AY;
      if (sw === 0) { WVY[f] = 1; continue; } const q = FMY[f] * VS[FMY[f] > 0 ? c - nx : c] / sw; WVY[f] = q < 0 ? 0 : q > 1 ? 1 : q; }
    for (let f = SZ; f < nz * SZ; f++) { const sw = UZ[f] * dt * AZ;
      if (sw === 0) { WVZ[f] = ST[f] === FULL && ST[f - SZ] === FULL ? 1 : 0; continue; } const q = FMZ[f] * VS[FMZ[f] > 0 ? f - SZ : f] / sw; WVZ[f] = q < 0 ? 0 : q > 1 ? 1 : q; }
    DPX.fill(0); DPY.fill(0); DPZ.fill(0);
    // momentum along x: carried along x through the cells, and across by the z and y fluxes between rows of x faces
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
      const r = k * ny + j;
      for (let i = 0; i < nx; i++) {
        const fl = r * X + i, fr = fl + 1; const G = 0.5 * (FMX[fl] + FMX[fr]); const flux = G * (G > 0 ? UX[fl] : UX[fr]);
        if (i > 0) DPX[fl] -= flux; else book.wallPx -= flux;
        if (i < nx - 1) DPX[fr] += flux; else book.wallPx += flux;
      }
      if (k > 0) for (let i = 1; i < nx; i++) {
        const c = r * nx + i; const G = 0.5 * (FMZ[c - 1] + FMZ[c]); const flux = G * (G > 0 ? UX[(r - ny) * X + i] : UX[r * X + i]);
        DPX[r * X + i] += flux; DPX[(r - ny) * X + i] -= flux;
      }
      if (j > 0) for (let i = 1; i < nx; i++) {
        const fy = r * nx + i + k * nx; const G = 0.5 * (FMY[fy - 1] + FMY[fy]); const flux = G * (G > 0 ? UX[(r - 1) * X + i] : UX[r * X + i]);
        DPX[r * X + i] += flux; DPX[(r - 1) * X + i] -= flux;
      }
    }
    // momentum along y, the same way
    if (ny > 1) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const r = k * ny + j, c = r * nx + i, ff = c + k * nx, fb = ff + nx;
      { const G = 0.5 * (FMY[ff] + FMY[fb]); const flux = G * (G > 0 ? UY[ff] : UY[fb]);
        if (j > 0) DPY[ff] -= flux; else book.wallPy -= flux;
        if (j < ny - 1) DPY[fb] += flux; else book.wallPy += flux; }
      if (j > 0) {
        if (k > 0) { const G = 0.5 * (FMZ[c - nx] + FMZ[c]); const flux = G * (G > 0 ? UY[ff - SZ - nx] : UY[ff]); DPY[ff] += flux; DPY[ff - SZ - nx] -= flux; }
        if (i > 0) { const fx = c + r; const G = 0.5 * (FMX[fx - X] + FMX[fx]); const flux = G * (G > 0 ? UY[ff - 1] : UY[ff]); DPY[ff] += flux; DPY[ff - 1] -= flux; }
      }
    }
    // momentum along z: a cell's mass rides its two z faces by the shares WD and 1 - WD
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const r = k * ny + j, c = r * nx + i, lo = c, up = c + SZ;
      const G = WD[c] * FMZ[up] + (1 - WD[c]) * FMZ[lo]; const flux = G * (G > 0 ? UZ[lo] : UZ[up]);
      if (k > 0) DPZ[lo] -= flux; else book.wallPz -= flux;
      if (k < nz - 1) DPZ[up] += flux; else book.wallPz += flux;
      if (i > 0) {                               // the x face between (i-1) and (i) carries z momentum with its mass
        const F = FMX[c + r]; if (F !== 0) {
          const D = F > 0 ? c - 1 : c, A = F > 0 ? c : c - 1, aF = Math.abs(F);
          const dl = WD[D] * UZ[D], du = (1 - WD[D]) * UZ[D + SZ], ub = dl + du;
          if (k > 0) { DPZ[D] -= aF * dl; DPZ[A] += aF * ub * WD[A]; } else book.wallPz += aF * (ub * WD[A] - dl);
          if (k < nz - 1) { DPZ[D + SZ] -= aF * du; DPZ[A + SZ] += aF * ub * (1 - WD[A]); } else book.wallPz += aF * (ub * (1 - WD[A]) - du);
        }
      }
      if (j > 0) {                               // and the y face between (j-1) and (j)
        const F = FMY[c + k * nx]; if (F !== 0) {
          const D = F > 0 ? c - nx : c, A = F > 0 ? c : c - nx, aF = Math.abs(F);
          const dl = WD[D] * UZ[D], du = (1 - WD[D]) * UZ[D + SZ], ub = dl + du;
          if (k > 0) { DPZ[D] -= aF * dl; DPZ[A] += aF * ub * WD[A]; } else book.wallPz += aF * (ub * WD[A] - dl);
          if (k < nz - 1) { DPZ[D + SZ] -= aF * du; DPZ[A + SZ] += aF * ub * (1 - WD[A]); } else book.wallPz += aF * (ub * (1 - WD[A]) - du);
        }
      }
    }
    // water crossing between a full cell and a shared one takes or leaves the medium's pressure times its volume:
    // the shared cell's store holds that term, the full cell's does not. CRX, CRY, CRZ: what the taker's store gains.
    const { CRX, CRY, CRZ } = this;
    for (let r = 0; r < NR; r++) for (let i = 1; i < nx; i++) { const f = r * X + i, c = r * nx + i, F = FMX[f]; if (F === 0) { CRX[f] = 0; continue; }
      const D = F > 0 ? c - 1 : c, R = F > 0 ? c : c - 1; CRX[f] = ((ST[R] !== FULL ? pamb : 0) - (ST[D] !== FULL ? pamb : 0)) * VS[D] * Math.abs(F); }
    for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const c = (k * ny + j) * nx + i, f = c + k * nx, F = FMY[f]; if (F === 0) { CRY[f] = 0; continue; }
      const D = F > 0 ? c - nx : c, R = F > 0 ? c : c - nx; CRY[f] = ((ST[R] !== FULL ? pamb : 0) - (ST[D] !== FULL ? pamb : 0)) * VS[D] * Math.abs(F); }
    for (let f = SZ; f < nz * SZ; f++) { const F = FMZ[f]; if (F === 0) { CRZ[f] = 0; continue; }
      const D = F > 0 ? f - SZ : f, R = F > 0 ? f : f - SZ; CRZ[f] = ((ST[R] !== FULL ? pamb : 0) - (ST[D] !== FULL ? pamb : 0)) * VS[D] * Math.abs(F); }
    const g = this.g, MMIN = this.MMIN;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const r = k * ny + j, c = r * nx + i, fl = c + r, fy = c + k * nx;
      const a = FMX[fl], b = FMX[fl + 1], ya = FMY[fy], yb = FMY[fy + nx], d = FMZ[c], e = FMZ[c + SZ];
      const corr = (a > 0 ? CRX[fl] : 0) + (b < 0 ? CRX[fl + 1] : 0) + (ya > 0 ? CRY[fy] : 0) + (yb < 0 ? CRY[fy + nx] : 0) + (d > 0 ? CRZ[c] : 0) + (e < 0 && k < nz - 1 ? CRZ[c + SZ] : 0);
      M[c] += a - b + ya - yb + d - e;
      E[c] += FEX[fl] - FEX[fl + 1] + FEY[fy] - FEY[fy + nx] + FEZ[c] - FEZ[c + SZ] + corr; book.flow += corr;
      if (M[c] < MMIN) { book.lostM += M[c]; book.lostE += E[c]; book.lostH += M[c] * g * dz * (k + 0.5); M[c] = 0; E[c] = 0; }
    }
    for (let f = 0; f < PX.length; f++) PX[f] += DPX[f];
    for (let f = 0; f < PY.length; f++) PY[f] += DPY[f];
    for (let f = 0; f < PZ.length; f++) PZ[f] += DPZ[f];
    if (this.openTop && !this.lid) for (let q = 0; q < SZ; q++) { const f = nz * SZ + q; book.outM += FMZ[f]; book.outE += FEZ[f]; book.outH += FMZ[f] * g * dz * (nz - 0.5); }
  }
  // what the cell holds, from the read in OUT; v is the cell's volume a mass
  fractions(c, e, v) {
    let fv = 0, fl = 0, fi = 0, ice = 0, xv = 0, xi = 0, xl = 0, vl = 0, ul = 0, pl = -1, xh = 0, vh = Infinity, uh = 0;
    for (let j = 0; j < 3; j++) {
      const ph = j === 0 ? EA[e] : j === 1 ? EB[e] : EC[e]; if (ph < 0) continue;
      const x = OUT[5 + j]; if (!(x > 1e-12)) continue; const vp = OUT[8 + j], up = OUT[11 + j];
      const f = x * vp / v; if (ph === 0) { fv += f; xv += x; } else if (ph === 1) fl += f; else { fi += f; xi += x; if (f > 1e-9) ice = ph; }
      if (vp > vl) { vl = vp; xl = x; ul = up; pl = ph; }
      if (vp < vh) { vh = vp; xh = x; uh = up; }
    }
    this.FV[c] = fv; this.FL[c] = fl; this.FI[c] = fi; this.ICE[c] = ice; this.XV[c] = xv; this.XI[c] = xi;
    this.XL[c] = xl; this.VL[c] = vl; this.UL[c] = ul; this.LPH[c] = pl; this.XH[c] = xh; this.VH[c] = vh; this.UH[c] = uh;
  }
  // The state at the medium's pressure whose energy plus pressure times volume is h: one read.
  isobar(h, hint) { const e = sheet.readPH(this.pamb, h, hint); if (e < 0) { this.isoFail++; return -1; } this.reads++; return e; }
  // the guards on the medium's isobar: the enthalpy the sheet holds there at the two guard temperatures (found again when the
  // medium's pressure has moved). A read past one of them is brought back to it; the caller books the difference as the bath's.
  // what the dense phase holds (energy plus pressure times volume, a mass) where it meets its vapour at the medium's pressure;
  // not a number where the isobar crosses no such pair
  hReturn() {
    if (this.retP !== this.pamb) {
      this.retP = this.pamb; this.hRet = NaN; const B = sheet.bounds;
      for (let i = 256; i >= 0; i--) { const e = sheet.readPH(this.pamb, B.hmin + (B.hmax - B.hmin) * i / 256, -1); if (e >= 0 && EK[e] === 1 && EA[e] === 0) { this.hRet = OUT[12] + this.pamb * OUT[9]; break; } }
    }
    return this.hRet;
  }
  clampH(h) {
    if (this.edgeP !== this.pamb) { const a = this.guardHot > 0 ? sheet.stateTP(this.guardHot, this.pamb) : null, b = this.guardCold > 0 ? sheet.stateTP(this.guardCold, this.pamb) : null; this.hHot = a ? a.h : Infinity; this.hCold = b ? b.h : -Infinity; this.edgeP = this.pamb; }
    return h > this.hHot ? this.hHot : h < this.hCold ? this.hCold : h;
  }
  readAll() {
    const { nx, ny, nz, SZ, dx, dy, dz, V, AZ, M, E, PZ, UX, UY, UZ, P, PL, Q, T, VS, PHI, ST, SET, WD, ELV, ELP, VW, KS, pamb, g, MMIN } = this;
    // a cell looks at its side neighbours as the last step left them (snap), so the order of the sweep does not matter;
    // without snap it sees the ones already swept this step, as the slice engine does
    let SS = ST; if (this.snap) { this.ST0.set(ST); SS = this.ST0; }
    let c2max = 0, pmx = 0, smax = 0; const scan = this.scan;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const r = k * ny + j, c = r * nx + i, m = M[c], lo = c, up = c + SZ;
      let wd = 1;                                  // an empty or under-filled cell rides whole on its lower face
      if (!(m > MMIN)) { ST[c] = EMPTY; SET[c] = 0; P[c] = PL[c] = pamb; Q[c] = 0; PHI[c] = 0; VW[c] = 0; this.FV[c] = this.FL[c] = this.FI[c] = 0; this.ICE[c] = 0; this.XL[c] = this.XH[c] = this.XV[c] = this.XI[c] = 0; this.ML[c] = this.MH[c] = 0; this.LPH[c] = -1; }
      else {
        const fl = c + r, fy = c + k * nx;
        const K = 0.25 * m * (UX[fl] * UX[fl] + UX[fl + 1] * UX[fl + 1]) + 0.25 * m * (UY[fy] * UY[fy] + UY[fy + nx] * UY[fy + nx]) + 0.5 * m * (WD[c] * UZ[lo] * UZ[lo] + (1 - WD[c]) * UZ[up] * UZ[up]);
        const e0 = (E[c] - K) / m, v = V / m, pv = pamb * v; KS[c] = K / m;
        const was = ST[c];
        let st = -1, eF = -1, eU = -1;
        if (was === FULL) {
          // the medium comes into a full cell from above once no settled layer lies on it; through a side or from below
          // only when the cell has plainly drained (a sound wave's dip below the medium's pressure does not let it in)
          const openTop = k === nz - 1 || ST[up] === EMPTY || (ST[up] === UNDER && (!SET[up] || PHI[up] < 0.02));
          const open = openTop || (k > 0 && ST[c - SZ] !== FULL) || (i > 0 && SS[c - 1] !== FULL) || (i < nx - 1 && SS[c + 1] !== FULL) || (j > 0 && SS[c - nx] !== FULL) || (j < ny - 1 && SS[c + nx] !== FULL);
          eF = sheet.readVU(v, e0, ELV[c]); const P0 = eF >= 0 ? OUT[1] : pamb;
          if (eF >= 0 && (P0 >= pamb || !open)) st = FULL;
          else {
            // the medium comes in: all the work it does on the water, its pressure times the volume it takes, stays in the water
            const h = e0 + pv; eU = this.isobar(h, ELP[c]); let hg = h;
            // steam under a medium far above its own pressure is pressed hotter than the sheet reaches: the guard takes the rest
            if (eU < 0 && (this.guardHot > 0 || this.guardCold > 0)) { hg = this.clampH(h); if (hg !== h) { eU = this.isobar(hg, -1); if (eU >= 0) this.isoFail--; else hg = h; } }
            if (eU >= 0 && OUT[2] < (openTop ? v : 0.9 * v)) { st = UNDER; const dE = m * (h - e0); E[c] += dE; this.book.turn += dE; if (hg !== h) { const q = m * (hg - h); E[c] += q; this.book.bath += q; this.guards++; } }
            else if (eF >= 0) { eF = sheet.readVU(v, e0, eF); st = FULL; }
            else if (eU >= 0) { st = UNDER; const dE = m * (h - e0); E[c] += dE; this.book.turn += dE; if (hg !== h) { const q = m * (hg - h); E[c] += q; this.book.bath += q; this.guards++; } }
          }
        } else {
          let eh = e0; eU = this.isobar(eh, ELP[c]);
          if (eU < 0 && (this.guardHot > 0 || this.guardCold > 0)) { const hg = this.clampH(eh); if (hg !== eh) { eU = this.isobar(hg, -1); if (eU >= 0) { this.isoFail--; const q = m * (hg - eh); E[c] += q; this.book.bath += q; this.guards++; eh = hg; } } }
          if (eU >= 0 && OUT[2] < v) st = UNDER;
          else {
            // the water fills the cell and the medium is out of it: its term leaves the store
            const u1 = eh - pv;
            eF = sheet.readVU(v, u1, ELV[c]);
            if (eF >= 0) { st = FULL; const dE = m * (u1 - eh); E[c] += dE; this.book.turn += dE; }
            else if (eU >= 0) { eU = this.isobar(eh, eU); if (eU >= 0) st = UNDER; }
          }
        }
        if (st < 0) { this.off++; this.lastOff = [i, j, k, v, e0, m, was]; }
        else if (st === FULL) {
          // a cell being squeezed pushes back harder (von Neumann and Richtmyer): sound waves' fronts turn to heat, not to ringing
          const div = (UX[fl + 1] - UX[fl]) / dx + (UY[fy + nx] - UY[fy]) / dy + (UZ[up] - UZ[lo]) / dz; let qv = 0;
          let c2 = -1; if (scan) { c2 = sheet.c2(eF); if (c2 > c2max) c2max = c2; if (OUT[1] > pmx) pmx = OUT[1]; }
          if (div < 0) { const du = -div * dx; if (c2 < 0) c2 = sheet.c2(eF); qv = (m / V) * du * (this.cq * du + this.cl * (c2 > 0 ? Math.sqrt(c2) : 0)); }
          if (scan) {
            // the fastest signal a full cell carries: its sound, stiffened by the squeeze term (the step limit of a scheme with
            // that term: dx / (Q + sqrt(Q^2 + c^2)), Q = cl c + cq du while the cell is squeezed), plus the flow itself
            const cc = c2 > 0 ? c2 : 0, Qs = div < 0 ? this.cl * Math.sqrt(cc) - this.cq * div * dx : 0;
            let um = Math.abs(UX[fl]); let a = Math.abs(UX[fl + 1]); if (a > um) um = a; a = Math.abs(UY[fy]); if (a > um) um = a; a = Math.abs(UY[fy + nx]); if (a > um) um = a; a = Math.abs(UZ[lo]); if (a > um) um = a; a = Math.abs(UZ[up]); if (a > um) um = a;
            const sg = Qs + Math.sqrt(Qs * Qs + cc) + um; if (sg > smax) smax = sg;
          }
          wd = 0.5; ELV[c] = eF; ST[c] = FULL; SET[c] = 0; T[c] = OUT[0]; const p = OUT[1] + qv; this.PT[c] = OUT[1]; P[c] = PL[c] = Q[c] = p; VS[c] = v; PHI[c] = 1; VW[c] = V; this.fractions(c, eF, v); this.ML[c] = this.XL[c] * m; this.MH[c] = this.XH[c] * m;
        } else {
          if (scan) {
            const c2 = sheet.c2(eU); if (c2 > c2max) c2max = c2;
            let um = Math.abs(UX[fl]); let a = Math.abs(UX[fl + 1]); if (a > um) um = a; a = Math.abs(UY[fy]); if (a > um) um = a; a = Math.abs(UY[fy + nx]); if (a > um) um = a; a = Math.abs(UZ[lo]); if (a > um) um = a; a = Math.abs(UZ[up]); if (a > um) um = a;
            const sg = (c2 > 0 ? Math.sqrt(c2) : 0) + um; if (sg > smax) smax = sg;
          }
          ELP[c] = eU; ST[c] = UNDER; T[c] = OUT[0]; VS[c] = OUT[2]; const phi = OUT[2] / v; PHI[c] = phi < 1 ? phi : 1; VW[c] = OUT[2] * m; this.fractions(c, eU, v); this.ML[c] = this.XL[c] * m; this.MH[c] = this.XH[c] * m;
          const sup = g > 0 && (k === 0 || ST[c - SZ] === FULL); SET[c] = sup ? 1 : 0;
          P[c] = pamb; this.PT[c] = pamb; Q[c] = 0; PL[c] = sup ? pamb + 0.5 * g * PHI[c] * m / AZ : pamb;
        }
      }
      if (wd !== WD[c]) {                          // the cell's upper half joins or leaves its lower face
        if (wd === 1) { const amt = k < nz - 1 ? 0.5 * m * UZ[up] : 0; if (k < nz - 1) PZ[up] -= amt; if (k > 0) PZ[lo] += amt; else this.book.wallPz += amt; }
        else { const amt = k > 0 ? 0.5 * m * UZ[lo] : 0; if (k > 0) PZ[lo] -= amt; if (k < nz - 1) PZ[up] += amt; else this.book.wallPz += amt; }
        WD[c] = wd;
      }
    }
    if (scan) { this.cmax = Math.sqrt(c2max); this.sig = smax; this.pmaxNow = pmx; }
  }
  // the medium's pressure moves: water it holds gains its volume times the step
  setPamb(p) {
    const dp = p - this.pamb; if (dp === 0) return; const { E, VW, ST } = this; let s = 0;
    for (let c = 0; c < E.length; c++) { if (ST[c] === UNDER) E[c] += VW[c] * dp; if (ST[c] !== EMPTY) s += VW[c] * dp; }
    this.book.vdp += s; this.pamb = p;
  }
  // the pull along z moves (the gravity slider, a tilt): the water's height energy changes, by the outside's doing
  setG(g) { const dg = g - this.g; if (dg === 0) return; const { nz, SZ, dz, M } = this; let s = 0; for (let k = 0; k < nz; k++) { let r = 0; for (let q = 0; q < SZ; q++) r += M[k * SZ + q]; s += r * dz * (k + 0.5); } this.book.ext += dg * s; this.g = g; }
  // Forces move the faces. A store holds inner energy and motion together, so energy is kept by flux: it crosses a face
  // with the mass (transport) and as pressure times the volume the face sweeps wet, and the height energy of the mass
  // that crossed comes out of the two cells. Each face first gets what the force form gives; what is then left to the
  // flux form is heat, shared by the two cells' masses.
  kick(dt) {
    const { nx, ny, nz, SZ, dz, AX, AY, AZ, g, gx, gy, M, E, PX, PY, PZ, P, PL, Q, WD, MMIN, CRX, CRY, CRZ, FMZ, WVX, WVY, WVZ } = this; const X = nx + 1; let ext = 0;
    for (let r = 0; r < ny * nz; r++) for (let i = 1; i < nx; i++) {
      const f = r * X + i, a = r * nx + i, b = a - 1; const m = 0.5 * (M[b] + M[a]);
      if (!(m > 0)) { PX[f] = 0; continue; }
      const hb = 0.5 * M[b] / m;
      if (!(m > MMIN) || this.holdX) { PX[f] = 0; const H = -CRX[f]; E[b] += hb * H; E[a] += (1 - hb) * H; continue; }
      const F = AX * (PL[b] - PL[a]) + gx * m; const u0 = PX[f] / m; PX[f] += dt * F; const um = u0 + 0.5 * dt * F / m;
      const dK = um * dt * F, dKg = um * dt * gx * m, w = um * AX * dt * WVX[f];
      const H = -(dK - dKg - (Q[b] - Q[a]) * w) - CRX[f];
      E[b] += hb * (dK + H) - Q[b] * w; E[a] += (1 - hb) * (dK + H) + Q[a] * w; ext += dKg;
    }
    for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = (k * ny + j) * nx + i, f = a + k * nx, b = a - nx; const m = 0.5 * (M[b] + M[a]);
      if (!(m > 0)) { PY[f] = 0; continue; }
      const hb = 0.5 * M[b] / m;
      if (!(m > MMIN) || this.holdX) { PY[f] = 0; const H = -CRY[f]; E[b] += hb * H; E[a] += (1 - hb) * H; continue; }
      const F = AY * (PL[b] - PL[a]) + gy * m; const u0 = PY[f] / m; PY[f] += dt * F; const um = u0 + 0.5 * dt * F / m;
      const dK = um * dt * F, dKg = um * dt * gy * m, w = um * AY * dt * WVY[f];
      const H = -(dK - dKg - (Q[b] - Q[a]) * w) - CRY[f];
      E[b] += hb * (dK + H) - Q[b] * w; E[a] += (1 - hb) * (dK + H) + Q[a] * w; ext += dKg;
    }
    for (let f = SZ; f < nz * SZ; f++) {
      const a = f, b = f - SZ; const mb = (1 - WD[b]) * M[b], m = mb + WD[a] * M[a], mt = M[b] + M[a];
      if (!(mt > 0)) { PZ[f] = 0; continue; }
      const hb = M[b] / mt, gh = CRZ[f] + g * dz * FMZ[f];
      if (!(m > MMIN)) { PZ[f] = 0; E[b] -= hb * gh; E[a] -= (1 - hb) * gh; continue; }
      const F = AZ * (P[b] - P[a]) - g * m; const u0 = PZ[f] / m; PZ[f] += dt * F; const um = u0 + 0.5 * dt * F / m;
      const dK = um * dt * F, sb = mb / m, w = um * AZ * dt * WVZ[f];
      const H = -(dK - (Q[b] - Q[a]) * w) - gh;
      E[b] += sb * dK - Q[b] * w + hb * H; E[a] += (1 - sb) * dK + Q[a] * w + (1 - hb) * H;
      if (this.damp) { const p0 = PZ[f]; PZ[f] *= 1 - this.damp; const dKd = 0.5 * (PZ[f] * PZ[f] - p0 * p0) / m; E[b] += sb * dKd; E[a] += (1 - sb) * dKd; this.book.damp += dKd; }
    }
    if (this.openTop && !this.lid) for (let q = 0; q < SZ; q++) {   // the top face: the medium outside, the top cell inside
      const f = nz * SZ + q, b = f - SZ; const m = (1 - WD[b]) * M[b];
      if (!(m > MMIN)) { PZ[f] = 0; this.UZ[f] = 0; continue; }
      const F = AZ * (P[b] - this.pamb) - g * m; PZ[f] += dt * F; if (PZ[f] < 0) PZ[f] = 0;
      this.UZ[f] = PZ[f] / m;                          // what leaves takes its store and its pressure times volume with it in transport
    }
    this.book.ext += ext;
  }
  // light phases rise through heavy ones at the speed of a slug as wide as a cell (Dumitrescu; Davies and Taylor);
  // vapour at a surface the medium reaches leaves on its own pressure head, at most at the speed of sound
  exchange(dt) {
    const { nx, ny, nz, SZ, dx, dz, AZ, g, M, E, ST, XL, VL, UL, XH, VH, UH, ML, MH, LPH, KS, VS, PT, FV, XV, UZ, pamb, book } = this;   // ML, MH: the masses of a cell's lightest and heaviest phase as read
    for (let b = 0; b < nz * SZ; b++) {
      if (ST[b] !== FULL) continue;
      const top = b >= (nz - 1) * SZ, a = b + SZ;
      const pb = PT[b];
      if (LPH[b] === 0 && (top ? this.openTop : true)) {
        // The sink: the medium, or the vapour space of a full cell above (by the share of that cell its vapour fills,
        // and against the weight of the vapour lifted half a cell). The bulk flow already carries what moves with the face.
        const vv = VL[b], full = !top && ST[a] === FULL, share = full ? FV[a] : 1;
        const dP = pb - (full ? PT[a] + 0.5 * g * dz / vv : pamb);
        if (dP > 0 && share > 0) {
          let w = Math.sqrt(2 * dP * vv); const cs = Math.sqrt(1.3 * pb * vv); if (w > cs) w = cs;
          const ub = UZ[a]; if (ub > 0) w -= ub;
          if (w > 0) {
            let dm = AZ * share * w * dt / vv; const cap = ML[b] * Math.min(0.5, dP / pb); if (dm > cap) dm = cap;
            if (full) { const cap2 = 0.25 * M[a] * XV[a] * dP / PT[a]; if (dm > cap2) dm = cap2; }
            const de = dm * (UL[b] + pb * vv + KS[b]);
            M[b] -= dm; E[b] -= de;
            if (top) {
              // the lid's condenser: steam that would leave comes back into the cell as the dense phase it meets at the medium's
              // pressure (water, or ice below the triple point's pressure); the lid keeps the heat between the two. Above the
              // critical pressure there is no such pair and the fluid leaves.
              const hr = this.reflux ? this.hReturn() : NaN;
              if (hr === hr) { const dr = dm * (hr + KS[b]); M[b] += dm; E[b] += dr; book.outE += de - dr; book.lid += de - dr; book.lidM += dm; }
              else { book.outM += dm; book.outE += de; book.outH += dm * g * dz * (nz - 0.5); }
            } else { M[a] += dm; E[a] += de - dm * g * dz; }
          }
        }
      }
      if (top || !(g > 0) || ST[a] === EMPTY) continue;
      const vl = VL[b], vh = VH[a]; if (!(vl > vh * 1.02)) continue;
      const al = XL[b] * vl / VS[b], ah = XH[a] * vh / VS[a];
      let dV = AZ * this.slip * Math.sqrt(g * dx * (1 - vh / vl)) * dt * al * ah;
      const capl = 0.25 * ML[b] * vl, caph = 0.25 * MH[a] * vh; if (dV > capl) dV = capl; if (dV > caph) dV = caph;
      const mu = dV / vl, md = dV / vh, eu = mu * (UL[b] + KS[b]), ed = md * (UH[a] + KS[a]), w = g * dz * (md - mu);
      M[b] += md - mu; M[a] += mu - md; E[b] += ed - eu + w; E[a] += eu - ed;
    }
  }
  // Heat by conduction. heatRate is the seconds of heat's time that pass in a second of the flow's: conduction through
  // a hundred metres of water or ice takes centuries, so heat runs on a faster clock than the waves do, as the coarse
  // clock runs above the window. The law is the clock's B4 on this engine's cells: a flux between two cells that share
  // a face goes as the difference of their temperatures over the two half cells between their middles, each half cell
  // with its own cell's conductivity (its phases by volume); a held face stands half a cell from the middle of a cell
  // that touches it. Water that fills part of a cell under the medium is a layer on the cell's floor: it meets its
  // side neighbours over the height the two layers share, the cell below over the whole floor, and the cell above not
  // at all. The medium holds no heat and hinders none: the top face acts on the highest water of each column, steam
  // and spray passed over (radiation between two black faces at 213 K and 300 K carries 343 W a square metre, 460 times
  // what half a cell of water conducts at 15 cells a side). No flux takes a pair of cells more than heatLim of the way
  // to one temperature in a step, so a cell with little heat in it (steam) cannot overshoot. Every flux is read from
  // the temperatures of the last read and added at the end, so the order of the faces changes nothing.
  conduct(dt) {
    const tau = this.heatRate * dt; if (!(tau > 0)) return;
    const { nx, ny, nz, SZ, dx, dy, dz, AX, AY, AZ, M, E, T, ST, SET, PHI, FL, FI, FV, XI, XV, KC, CC, HH, HQ, kIce, kLiq, kVap, cIce, cLiq, cVap, faceKind, faceT, wall, facePow } = this;
    const lim = this.heatLim, NC = this.NC;
    for (let c = 0; c < NC; c++) {
      HQ[c] = 0;
      if (ST[c] === EMPTY) { KC[c] = 0; CC[c] = 0; HH[c] = 0; continue; }
      const s = FL[c] + FI[c] + FV[c]; KC[c] = s > 0 ? (FL[c] * kLiq + FI[c] * kIce + FV[c] * kVap) / s : 0;
      CC[c] = M[c] * (XI[c] * cIce + XV[c] * cVap + (1 - XI[c] - XV[c]) * cLiq);
      HH[c] = ST[c] === FULL ? 1 : PHI[c];
    }
    // between cells: a gives to b
    const pair = (a, b, A, da, db) => {
      const ka = KC[a], kb = KC[b]; if (!(ka > 0 && kb > 0 && A > 0)) return;
      const dT = T[a] - T[b]; if (dT === 0) return;
      let q = tau * A * dT / (da / ka + db / kb);
      const cap = lim * Math.abs(dT) * CC[a] * CC[b] / (CC[a] + CC[b]); if (q > cap) q = cap; else if (q < -cap) q = -cap;
      HQ[a] -= q; HQ[b] += q;
    };
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = (k * ny + j) * nx + i; if (ST[c] === EMPTY) continue;
      if (i > 0 && ST[c - 1] !== EMPTY) pair(c - 1, c, AX * (HH[c - 1] < HH[c] ? HH[c - 1] : HH[c]), 0.5 * dx, 0.5 * dx);
      if (j > 0 && ST[c - nx] !== EMPTY) pair(c - nx, c, AY * (HH[c - nx] < HH[c] ? HH[c - nx] : HH[c]), 0.5 * dy, 0.5 * dy);
      if (k > 0 && ST[c - SZ] === FULL && (ST[c] === FULL || SET[c])) pair(c - SZ, c, AZ, 0.5 * dz, 0.5 * HH[c] * dz);
    }
    // through the held faces: w is what comes into the water
    const W = [0, 0, 0, 0, 0, 0];
    const touch = (s, c, A, d) => {
      const kc = KC[c]; if (!(kc > 0 && A > 0 && d > 0)) return;
      const dT = faceT[s] - T[c]; if (dT === 0) return;
      let q = tau * A * kc * dT / d;
      const cap = lim * Math.abs(dT) * CC[c]; if (q > cap) q = cap; else if (q < -cap) q = -cap;
      HQ[c] += q; W[s] += q;
    };
    if (faceKind[0] || faceKind[1]) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
      const r = (k * ny + j) * nx;
      if (faceKind[0] && ST[r] !== EMPTY) touch(0, r, AX * HH[r], 0.5 * dx);
      if (faceKind[1] && ST[r + nx - 1] !== EMPTY) touch(1, r + nx - 1, AX * HH[r + nx - 1], 0.5 * dx);
    }
    if (faceKind[2] || faceKind[3]) for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      const a = k * SZ + i, b = a + (ny - 1) * nx;
      if (faceKind[2] && ST[a] !== EMPTY) touch(2, a, AY * HH[a], 0.5 * dy);
      if (faceKind[3] && ST[b] !== EMPTY) touch(3, b, AY * HH[b], 0.5 * dy);
    }
    if (faceKind[4]) for (let q = 0; q < SZ; q++) if (ST[q] !== EMPTY) touch(4, q, AZ * (ST[q] === FULL || SET[q] ? 1 : HH[q]), 0.5 * HH[q] * dz);
    if (faceKind[5]) for (let q = 0; q < SZ; q++) { const c = this.surface(q); if (c >= 0) touch(5, c, AZ, 0.5 * HH[c] * dz); }
    let sum = 0;
    for (let c = 0; c < NC; c++) if (HQ[c] !== 0) E[c] += HQ[c];
    const sm = 1 - Math.exp(-dt / 0.5);
    for (let s = 0; s < 6; s++) { wall[s] += W[s]; sum += W[s]; facePow[s] += (W[s] / dt - facePow[s]) * sm; }
    this.book.faces += sum;
  }
  // the cell of column q (= j nx + i) that the top face acts on: the top cell when the water fills it, otherwise the
  // highest cell that holds liquid or ice (steam and spray are passed over); -1 for a column with none
  surface(q) {
    const { nz, SZ, ST, FL, FI, surfMin } = this; const t = (nz - 1) * SZ + q;
    if (ST[t] === FULL) return t;
    for (let c = t; c >= 0; c -= SZ) if (ST[c] !== EMPTY && FL[c] + FI[c] >= surfMin) return c;
    return -1;
  }
  sources(dt) {
    if (this.bathT > 0) { const { M, E, T, ST, bathT, bathC, guardHot, guardCold } = this; const r = dt / this.bathTau; let s = 0;
      // the guards keep every cell on the sheet: past them the bath trades heat at once (squeezed steam heats fast, steam let out cools fast)
      for (let c = 0; c < M.length; c++) if (ST[c] !== EMPTY) { const t = T[c];
        const q = guardHot > 0 && t > guardHot ? M[c] * bathC * (guardHot - t) : guardCold > 0 && t < guardCold ? M[c] * bathC * (guardCold - t) : M[c] * bathC * (bathT - t) * r;
        E[c] += q; s += q; if (q !== 0 && (t > guardHot && guardHot > 0 || t < guardCold)) this.guards++; }
      this.book.bath += s; }
    else if (this.guardHot > 0 || this.guardCold > 0) { const { M, E, T, ST, bathC, guardHot, guardCold } = this; let s = 0;
      // with no bath the guards alone stand: a cell past one of them is brought back to it at once, and the heat is booked with the bath's
      for (let c = 0; c < M.length; c++) if (ST[c] !== EMPTY) { const t = T[c];
        const q = guardHot > 0 && t > guardHot ? M[c] * bathC * (guardHot - t) : guardCold > 0 && t < guardCold ? M[c] * bathC * (guardCold - t) : 0;
        if (q !== 0) { E[c] += q; s += q; this.guards++; } }
      this.book.bath += s; }
  }
  init() { this.velocities(); this.readAll(); this.velocities(); }
  step(dt) {
    this.velocities(); this.transport(dt); this.velocities(); this.readAll(); this.kick(dt); this.exchange(dt); if (this.heatRate > 0) this.conduct(dt); this.sources(dt);
    this.time += dt; this.steps++;
  }
  totals() { let m = 0, e = 0, px = 0, py = 0, pz = 0; for (const x of this.M) m += x; for (const x of this.E) e += x; for (const x of this.PX) px += x; for (const x of this.PY) py += x; for (const x of this.PZ) pz += x; return { m, e, px, py, pz }; }
  // the height of the dense phases standing in the column (i, j)
  height(i, j = 0) { let h = 0; for (let k = 0; k < this.nz; k++) { const c = (k * this.ny + j) * this.nx + i; h += (this.FL[c] + this.FI[c]) * this.dz; } return h; }
  // the height energy, each cell's mass at the cell's middle
  potential() { const { nz, SZ, dz, M, g } = this; let s = 0; for (let k = 0; k < nz; k++) { let r = 0; for (let q = 0; q < SZ; q++) r += M[k * SZ + q]; s += r * g * dz * (k + 0.5); } return s; }
  // what is kept: the stores, the medium's pressure times the volume of every full cell, and the height energy
  kept() { let e = 0, n = 0; for (let c = 0; c < this.E.length; c++) { e += this.E[c]; if (this.ST[c] === FULL) n++; } return e + this.pamb * this.V * n + this.potential(); }
  // what crossed the books: the bath, the faces, the open top, the medium's pressure moving, outside pushes, the settle's drag, the empty threshold
  booked() { const b = this.book; return b.bath + b.faces - b.outE - b.outH + b.vdp + b.ext + b.damp - b.lostE - b.lostH; }
  count() { const n = [0, 0, 0]; for (const s of this.ST) n[s]++; return n; }
  masses() { let v = 0, i = 0, t = 0; const { M, XV, XI } = this; for (let c = 0; c < M.length; c++) { t += M[c]; v += M[c] * XV[c]; i += M[c] * XI[c]; } return { vapour: v, ice: i, liquid: t - v - i, all: t }; }
}

// a pool: water at temperature T under the medium, each column filled to the height hOf(i, j), at rest on its weight
export function pool(F, T, hOf) {
  const { nx, ny, nz, SZ, dz, V, AZ, g, pamb } = F;
  const top = sheet.stateTP(T, pamb); if (!top) throw new Error('no state at the pool temperature and the medium pressure');
  const pmax = pamb + 1.4 * g * nz * dz / top.v + 1e5; const NTB = 96; const tab = [];
  for (let j = 0; j <= NTB; j++) tab.push(sheet.stateTP(T, pamb + (pmax - pamb) * j / NTB));
  const at = (p) => { const x = Math.min(NTB - 1e-9, Math.max(0, (p - pamb) / (pmax - pamb) * NTB)); const j = Math.floor(x), f = x - j; return { v: tab[j].v + f * (tab[j + 1].v - tab[j].v), u: tab[j].u + f * (tab[j + 1].u - tab[j].u) }; };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const h = Math.max(0, Math.min(nz * dz, hOf(i, j))); const ks = Math.min(nz - 1, Math.floor(h / dz)); const phi = h / dz - ks;
    let pAbove = pamb, mAbove = 0, wAbove = 1;
    for (let k = nz - 1; k >= 0; k--) {
      const c = (k * ny + j) * nx + i;
      if (k > ks || (k === ks && phi < 1e-6)) { F.M[c] = 0; F.E[c] = 0; F.ST[c] = EMPTY; continue; }
      if (k === ks && phi < 1 - 1e-6) { F.M[c] = phi * V / top.v; F.E[c] = F.M[c] * (top.u + pamb * top.v); F.ST[c] = UNDER; F.VS[c] = top.v; mAbove = F.M[c]; wAbove = 1; pAbove = pamb; continue; }
      let p = pAbove + g * (0.5 * V / top.v + wAbove * mAbove) / AZ, q = at(p);
      for (let it = 0; it < 3; it++) { p = pAbove + g * (0.5 * V / q.v + wAbove * mAbove) / AZ; q = at(p); }
      F.M[c] = V / q.v; F.E[c] = F.M[c] * q.u; F.ST[c] = FULL; pAbove = p; mAbove = F.M[c]; wAbove = 0.5;
    }
  }
  F.PX.fill(0); F.PY.fill(0); F.PZ.fill(0); for (let c = 0; c < F.M.length; c++) F.WD[c] = F.ST[c] === FULL ? 0.5 : 1; F.init();
}
export function settle(F, dt, steps, damp = 0.05) {
  F.holdX = true; F.damp = damp;
  for (let n = 0; n < steps; n++) F.step(dt);
  F.holdX = false; F.damp = 0; F.PZ.fill(0); F.PX.fill(0); F.PY.fill(0); F.velocities();
}
export const maxAbs = (a) => { let m = 0; for (const x of a) if (Math.abs(x) > m) m = Math.abs(x); return m; };
export const A23 = 3 ** 22 * 6.210328e-10, A24 = 3 ** 23 * 6.210328e-10;   // composites of level 23 (19.49 m) and level 24 (58.48 m)
