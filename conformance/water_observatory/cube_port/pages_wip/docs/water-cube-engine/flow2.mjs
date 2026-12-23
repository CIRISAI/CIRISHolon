// Scratch feasibility prototype v2 (not for the repository): a vertical slice of the cube.
// Totals: the water's mass M and total energy E in each cell, its momentum on each face.
// The water stands under a pressure medium that has no mass: where the water does not fill a cell, the medium does.
//   FULL   the water fills the cell; its pressure is read from (volume, energy)
//   UNDER  the water is held at the medium's pressure and fills part of the cell; read from (pressure, energy)
//          settled (a full cell or the floor below): a layer lying on the cell's floor
//          not settled: falling or flying water
//   EMPTY  no water
// A full cell keeps energy (inner plus motion). A cell the medium shares keeps energy plus the medium's pressure times
// the water's volume, so heat taken in at that pressure and water moving through it need no volume ledger.
// One step: transport (one set of mass fluxes for mass, energy and momentum), read, kick (pressure and weight),
// exchange (light phases rise through heavy ones; vapour leaves an open surface), sources (the bath).
import fs from 'node:fs';
import zlib from 'node:zlib';
import { loadSheet } from './sheet2.mjs';

export const sheet = loadSheet(new URL('./' + (process.env.SHEET || 'sheet4.json'), import.meta.url).pathname);
const { OUT, EA, EB, EC } = sheet;
export const EMPTY = 0, UNDER = 1, FULL = 2;

export class Flow {
  constructor(nx, nz, dx, dz, o = {}) {
    Object.assign(this, { nx, nz, dx, dz, g: 9.80665, gx: 0, pamb: 101325, bathT: 0, bathTau: 10, bathC: 4186, openTop: false, damp: 0, holdX: false, slip: 0.35, cs: 1560, cq: 2, cl: 0.3 }, o);
    const NC = nx * nz, NX = (nx + 1) * nz, NZ = nx * (nz + 1);
    this.V = dx * dz;
    for (const n of ['M', 'E', 'P', 'PT', 'PL', 'Q', 'T', 'VS', 'PHI', 'FL', 'FI', 'FV', 'WD', 'TH', 'KS', 'VW', 'XL', 'VL', 'UL', 'XH', 'VH', 'UH', 'XV', 'XI', 'ML', 'MH']) this[n] = new Float64Array(NC);
    this.ST = new Uint8Array(NC); this.SET = new Uint8Array(NC); this.ICE = new Uint8Array(NC); this.LPH = new Int8Array(NC);
    this.ELV = new Int32Array(NC).fill(-1); this.ELP = new Int32Array(NC).fill(-1);
    this.WD.fill(1);
    for (const n of ['PX', 'UX', 'MX', 'FMX', 'FEX', 'DPX', 'WVX', 'CRX']) this[n] = new Float64Array(NX);
    for (const n of ['PZ', 'UZ', 'MZ', 'FMZ', 'FEZ', 'DPZ', 'WVZ', 'CRZ']) this[n] = new Float64Array(NZ);
    this.MMIN = 1e-9 * this.V * 1000;
    this.time = 0; this.steps = 0; this.off = 0; this.courant = 0; this.isoFail = 0; this.reads = 0; this.eIso = -1; this.ladders = 0;
    this.book = { ext: 0, bath: 0, wallPz: 0, wallPx: 0, lostM: 0, lostE: 0, lostH: 0, outM: 0, outE: 0, outH: 0, damp: 0, flow: 0, turn: 0, vdp: 0 };
  }
  velocities() {
    const { nx, nz, M, PX, PZ, UX, UZ, MX, MZ, WD, MMIN } = this; const X = nx + 1;
    for (let k = 0; k < nz; k++) for (let i = 1; i < nx; i++) {
      const f = k * X + i, c = k * nx + i, m = 0.5 * (M[c - 1] + M[c]); MX[f] = m;
      if (m > MMIN) UX[f] = PX[f] / m; else { UX[f] = 0; PX[f] = 0; }
    }
    for (let k = 1; k < nz; k++) for (let i = 0; i < nx; i++) {
      const f = k * nx + i, b = f - nx, m = (1 - WD[b]) * M[b] + WD[f] * M[f]; MZ[f] = m;
      if (m > MMIN) UZ[f] = PZ[f] / m; else { UZ[f] = 0; PZ[f] = 0; }
    }
  }
  transport(dt) {
    const { nx, nz, dx, dz, V, M, E, PX, PZ, UX, UZ, FMX, FEX, FMZ, FEZ, DPX, DPZ, ST, SET, WD, VS, TH, pamb } = this;
    const X = nx + 1; let cmax = 0;
    for (let k = 0; k < nz; k++) for (let i = 1; i < nx; i++) {
      const f = k * X + i, c = k * nx + i; let nu = UX[f] * dt / dx; const an = Math.abs(nu); if (an > cmax) cmax = an;
      if (nu > 0.5) nu = 0.5; else if (nu < -0.5) nu = -0.5;
      const d = nu > 0 ? c - 1 : c; FMX[f] = nu * M[d]; FEX[f] = nu * E[d];
    }
    for (let k = 1; k < nz; k++) for (let i = 0; i < nx; i++) {
      const f = k * nx + i, b = f - nx; const nu = UZ[f] * dt / dz; const an = Math.abs(nu); if (an > cmax) cmax = an;
      let F = 0, d = b;
      if (nu < 0 && ST[f] !== EMPTY) { d = f; if (ST[f] === UNDER) F = -Math.min(M[f], -nu * V / VS[f]); else F = Math.max(nu, -0.5) * M[f]; }
      else if (ST[b] === FULL) { if (nu > 0) F = Math.min(nu, 0.5) * M[b]; }
      else if (ST[b] === UNDER && !SET[b]) { const w = UZ[b] * dt / dz; if (w > 0) { F = Math.min(w, 0.5) * M[b]; if (w > cmax) cmax = w; } }   // flying water rises at its own speed
      FMZ[f] = F; FEZ[f] = M[d] > 0 ? F * E[d] / M[d] : 0;
    }
    // the open top: what the top face carries upward leaves the cube
    if (this.openTop) for (let i = 0; i < nx; i++) {
      const f = nz * nx + i, c = f - nx; const nu = UZ[f] * dt / dz;
      const F = nu > 0 && !(ST[c] === UNDER && SET[c]) ? Math.min(nu, 0.5) * M[c] : 0;
      FMZ[f] = F; FEZ[f] = M[c] > 0 ? F * (E[c] + this.Q[c] * V) / M[c] : 0;   // Q is 0 in a shared cell: its store holds the term already
    }
    this.courant = cmax;
    // no cell gives more than it holds: where the fluxes out of a cell add up to more, they are scaled together
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      const c = k * nx + i, fl = k * X + i; let out = 0;
      if (FMX[fl] < 0) out -= FMX[fl]; if (FMX[fl + 1] > 0) out += FMX[fl + 1]; if (FMZ[c] < 0) out -= FMZ[c]; if (FMZ[c + nx] > 0) out += FMZ[c + nx];
      TH[c] = out > M[c] ? M[c] / out : 1;
    }
    for (let k = 0; k < nz; k++) for (let i = 1; i < nx; i++) { const f = k * X + i, c = k * nx + i; const th = TH[FMX[f] > 0 ? c - 1 : c]; if (th < 1) { FMX[f] *= th; FEX[f] *= th; } }
    for (let k = 1; k <= nz; k++) for (let i = 0; i < nx; i++) { const f = k * nx + i; if (k === nz && !this.openTop) continue; const th = TH[FMZ[f] > 0 ? f - nx : f]; if (th < 1) { FMZ[f] *= th; FEZ[f] *= th; } }
    // the wet share of each face this step: the water volume it carried over the volume it swept;
    // pressure does its work on the wet share
    const { WVX, WVZ } = this;
    for (let k = 0; k < nz; k++) for (let i = 1; i < nx; i++) { const f = k * X + i, c = k * nx + i; const sw = UX[f] * dt * dz;
      if (sw === 0) { WVX[f] = 1; continue; } const r = FMX[f] * VS[FMX[f] > 0 ? c - 1 : c] / sw; WVX[f] = r < 0 ? 0 : r > 1 ? 1 : r; }
    for (let k = 1; k < nz; k++) for (let i = 0; i < nx; i++) { const f = k * nx + i; const sw = UZ[f] * dt * dx;
      if (sw === 0) { WVZ[f] = ST[f] === FULL && ST[f - nx] === FULL ? 1 : 0; continue; } const r = FMZ[f] * VS[FMZ[f] > 0 ? f - nx : f] / sw; WVZ[f] = r < 0 ? 0 : r > 1 ? 1 : r; }
    DPX.fill(0); DPZ.fill(0);
    for (let k = 0; k < nz; k++) {
      for (let i = 0; i < nx; i++) {
        const fl = k * X + i, fr = fl + 1; const G = 0.5 * (FMX[fl] + FMX[fr]); const flux = G * (G > 0 ? UX[fl] : UX[fr]);
        if (i > 0) DPX[fl] -= flux; else this.book.wallPx -= flux;
        if (i < nx - 1) DPX[fr] += flux; else this.book.wallPx += flux;
      }
      if (k > 0) for (let i = 1; i < nx; i++) {
        const G = 0.5 * (FMZ[k * nx + i - 1] + FMZ[k * nx + i]); const flux = G * (G > 0 ? UX[(k - 1) * X + i] : UX[k * X + i]);
        DPX[k * X + i] += flux; DPX[(k - 1) * X + i] -= flux;
      }
    }
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      const c = k * nx + i, lo = c, up = c + nx;
      const G = WD[c] * FMZ[up] + (1 - WD[c]) * FMZ[lo]; const flux = G * (G > 0 ? UZ[lo] : UZ[up]);
      if (k > 0) DPZ[lo] -= flux; else this.book.wallPz -= flux;
      if (k < nz - 1) DPZ[up] += flux; else this.book.wallPz += flux;
      if (i > 0) {                               // the x face between (i-1, k) and (i, k) carries z momentum with its mass
        const F = FMX[k * X + i]; if (F !== 0) {
          const D = F > 0 ? c - 1 : c, A = F > 0 ? c : c - 1, aF = Math.abs(F);
          const dl = WD[D] * UZ[D], du = (1 - WD[D]) * UZ[D + nx], ub = dl + du;
          if (k > 0) { DPZ[D] -= aF * dl; DPZ[A] += aF * ub * WD[A]; } else this.book.wallPz += aF * (ub * WD[A] - dl);
          if (k < nz - 1) { DPZ[D + nx] -= aF * du; DPZ[A + nx] += aF * ub * (1 - WD[A]); } else this.book.wallPz += aF * (ub * (1 - WD[A]) - du);
        }
      }
    }
    // water crossing between a full cell and a shared one takes or leaves the medium's pressure times its volume:
    // the shared cell's store holds that term, the full cell's does not. CRX, CRZ: what the taker's store gains.
    const { CRX, CRZ } = this;
    for (let k = 0; k < nz; k++) for (let i = 1; i < nx; i++) { const f = k * X + i, c = k * nx + i, F = FMX[f]; if (F === 0) { CRX[f] = 0; continue; }
      const D = F > 0 ? c - 1 : c, R = F > 0 ? c : c - 1; CRX[f] = ((ST[R] !== FULL ? pamb : 0) - (ST[D] !== FULL ? pamb : 0)) * VS[D] * Math.abs(F); }
    for (let k = 1; k < nz; k++) for (let i = 0; i < nx; i++) { const f = k * nx + i, F = FMZ[f]; if (F === 0) { CRZ[f] = 0; continue; }
      const D = F > 0 ? f - nx : f, R = F > 0 ? f : f - nx; CRZ[f] = ((ST[R] !== FULL ? pamb : 0) - (ST[D] !== FULL ? pamb : 0)) * VS[D] * Math.abs(F); }
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      const c = k * nx + i, fl = k * X + i; const a = FMX[fl], b = FMX[fl + 1], d = FMZ[c], e = FMZ[c + nx];
      const corr = (a > 0 ? CRX[fl] : 0) + (b < 0 ? CRX[fl + 1] : 0) + (d > 0 ? CRZ[c] : 0) + (e < 0 && k < nz - 1 ? CRZ[c + nx] : 0);
      M[c] += a - b + d - e;
      E[c] += FEX[fl] - FEX[fl + 1] + FEZ[c] - FEZ[c + nx] + corr; this.book.flow += corr;
      if (M[c] < this.MMIN) { this.book.lostM += M[c]; this.book.lostE += E[c]; this.book.lostH += M[c] * this.g * dz * (k + 0.5); M[c] = 0; E[c] = 0; }
    }
    for (let f = 0; f < PX.length; f++) PX[f] += DPX[f];
    for (let f = 0; f < PZ.length; f++) PZ[f] += DPZ[f];
    if (this.openTop) for (let i = 0; i < nx; i++) { this.book.outM += FMZ[nz * nx + i]; this.book.outE += FEZ[nz * nx + i]; this.book.outH += FMZ[nz * nx + i] * this.g * dz * (nz - 0.5); }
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
  // The state at the medium's pressure whose energy plus pressure times volume is h: one read. Leaves the state in OUT
  // and its energy in this.uSol.
  isobar(h, vg, hint) { const e = sheet.readPH(this.pamb, h, hint); if (e < 0) { this.isoFail++; return -1; } this.reads++; this.uSol = h - this.pamb * OUT[2]; return e; }
  readAll() {
    const { nx, nz, dx, V, M, E, PZ, UX, UZ, P, PL, Q, T, VS, PHI, ST, SET, WD, ELV, ELP, VW, KS, pamb, g, MMIN } = this; const X = nx + 1;
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const c = k * nx + i, m = M[c], lo = c, up = c + nx;
      let wd = 1;                                  // an empty or under-filled cell rides whole on its lower face
      if (!(m > MMIN)) { ST[c] = EMPTY; SET[c] = 0; P[c] = PL[c] = pamb; Q[c] = 0; PHI[c] = 0; VW[c] = 0; this.FV[c] = this.FL[c] = this.FI[c] = 0; this.ICE[c] = 0; this.XL[c] = this.XH[c] = this.XV[c] = this.XI[c] = 0; this.ML[c] = this.MH[c] = 0; this.LPH[c] = -1; }
      else {
        const fl = k * X + i;
        const K = 0.25 * m * (UX[fl] * UX[fl] + UX[fl + 1] * UX[fl + 1]) + 0.5 * m * (WD[c] * UZ[lo] * UZ[lo] + (1 - WD[c]) * UZ[up] * UZ[up]);
        const e0 = (E[c] - K) / m, v = V / m, pv = pamb * v; KS[c] = K / m;
        const was = ST[c];
        let st = -1, eF = -1, eU = -1;
        if (was === FULL) {
          // the medium comes into a full cell from above once no settled layer lies on it; through a side or from below
          // only when the cell has plainly drained (a sound wave's dip below the medium's pressure does not let it in)
          const openTop = k === nz - 1 || ST[c + nx] === EMPTY || (ST[c + nx] === UNDER && (!SET[c + nx] || PHI[c + nx] < 0.02));
          const open = openTop || (k > 0 && ST[c - nx] !== FULL) || (i > 0 && ST[c - 1] !== FULL) || (i < nx - 1 && ST[c + 1] !== FULL);
          eF = sheet.readVU(v, e0, ELV[c]); const P0 = eF >= 0 ? OUT[1] : pamb;
          if (eF >= 0 && (P0 >= pamb || !open)) st = FULL;
          else {
            // the medium comes in: all the work it does on the water, its pressure times the volume it takes, stays in the water
            const h = e0 + pv; eU = this.isobar(h, v, ELP[c]);
            if (eU >= 0 && OUT[2] < (openTop ? v : 0.9 * v)) { st = UNDER; const dE = m * (h - e0); E[c] += dE; this.book.turn += dE; }
            else if (eF >= 0) { eF = sheet.readVU(v, e0, eF); st = FULL; }
            else if (eU >= 0) { st = UNDER; const dE = m * (h - e0); E[c] += dE; this.book.turn += dE; }
          }
        } else {
          let vg = VS[c];
          if (was !== UNDER) { vg = 1e-3; if (k > 0 && ST[c - nx] !== EMPTY) vg = VS[c - nx]; else if (i > 0 && ST[c - 1] !== EMPTY) vg = VS[c - 1]; else if (i < nx - 1 && ST[c + 1] !== EMPTY) vg = VS[c + 1]; else if (k < nz - 1 && ST[c + nx] !== EMPTY) vg = VS[c + nx]; if (vg > v) vg = v; }
          eU = this.isobar(e0, vg, ELP[c]);
          if (eU >= 0 && OUT[2] < v) st = UNDER;
          else {
            // the water fills the cell and the medium is out of it: its term leaves the store
            const u1 = e0 - pv;
            eF = sheet.readVU(v, u1, ELV[c]);
            if (eF >= 0) { st = FULL; const dE = m * (u1 - e0); E[c] += dE; this.book.turn += dE; }
            else if (eU >= 0) { eU = this.isobar(e0, VS[c] || 1e-3, eU); if (eU >= 0) st = UNDER; }
          }
        }
        if (st < 0) { this.off++; this.lastOff = [i, k, v, e0, m, was]; }
        else if (st === FULL) {
          // a cell being squeezed pushes back harder (von Neumann and Richtmyer): sound waves' fronts turn to heat, not to ringing
          const div = (UX[fl + 1] - UX[fl]) / dx + (UZ[up] - UZ[lo]) / this.dz; let qv = 0;
          if (div < 0) { const du = -div * dx, c2 = sheet.c2(eF); qv = (m / V) * du * (this.cq * du + this.cl * (c2 > 0 ? Math.sqrt(c2) : 0)); }
          wd = 0.5; ELV[c] = eF; ST[c] = FULL; SET[c] = 0; T[c] = OUT[0]; const p = OUT[1] + qv; this.PT[c] = OUT[1]; P[c] = PL[c] = Q[c] = p; VS[c] = v; PHI[c] = 1; VW[c] = V; this.fractions(c, eF, v); this.ML[c] = this.XL[c] * m; this.MH[c] = this.XH[c] * m;
        } else {
          ELP[c] = eU; ST[c] = UNDER; T[c] = OUT[0]; VS[c] = OUT[2]; const phi = OUT[2] / v; PHI[c] = phi < 1 ? phi : 1; VW[c] = OUT[2] * m; this.fractions(c, eU, v); this.ML[c] = this.XL[c] * m; this.MH[c] = this.XH[c] * m;
          const sup = g > 0 && (k === 0 || ST[c - nx] === FULL); SET[c] = sup ? 1 : 0;
          P[c] = pamb; this.PT[c] = pamb; Q[c] = 0; PL[c] = sup ? pamb + 0.5 * g * PHI[c] * m / dx : pamb;
        }
      }
      if (wd !== WD[c]) {                          // the cell's upper half joins or leaves its lower face
        if (wd === 1) { const amt = k < nz - 1 ? 0.5 * m * UZ[up] : 0; if (k < nz - 1) PZ[up] -= amt; if (k > 0) PZ[lo] += amt; else this.book.wallPz += amt; }
        else { const amt = k > 0 ? 0.5 * m * UZ[lo] : 0; if (k > 0) PZ[lo] -= amt; if (k < nz - 1) PZ[up] += amt; else this.book.wallPz += amt; }
        WD[c] = wd;
      }
    }
  }
  // the medium's pressure moves: water it holds gains its volume times the step
  setPamb(p) {
    const dp = p - this.pamb; if (dp === 0) return; const { E, VW, ST } = this; let s = 0;
    for (let c = 0; c < E.length; c++) { if (ST[c] === UNDER) E[c] += VW[c] * dp; if (ST[c] !== EMPTY) s += VW[c] * dp; }
    this.book.vdp += s; this.pamb = p;
  }
  // Forces move the faces. A store holds inner energy and motion together, so energy is kept by flux: it crosses a face
  // with the mass (transport) and as pressure times the volume the face sweeps wet, and the height energy of the mass
  // that crossed comes out of the two cells. Each face first gets what the force form gives (the motion gained, by the
  // shares of the face's mass; the squeeze of a full cell, its pressure times the wet volume); what is then left to the
  // flux form is heat, shared by the two cells' masses.
  kick(dt) {
    const { nx, nz, dx, dz, g, gx, M, E, PX, PZ, P, PL, Q, WD, MMIN, CRX, CRZ, FMZ } = this; const X = nx + 1; let ext = 0;
    for (let k = 0; k < nz; k++) for (let i = 1; i < nx; i++) {
      const f = k * X + i, a = k * nx + i, b = a - 1; const m = 0.5 * (M[b] + M[a]);
      if (!(m > 0)) { PX[f] = 0; continue; }
      const hb = 0.5 * M[b] / m;
      if (!(m > MMIN) || this.holdX) { PX[f] = 0; const H = -CRX[f]; E[b] += hb * H; E[a] += (1 - hb) * H; continue; }
      const F = dz * (PL[b] - PL[a]) + gx * m; const u0 = PX[f] / m; PX[f] += dt * F; const um = u0 + 0.5 * dt * F / m;
      const dK = um * dt * F, dKg = um * dt * gx * m, w = um * dz * dt * this.WVX[f];
      const H = -(dK - dKg - (Q[b] - Q[a]) * w) - CRX[f];
      E[b] += hb * (dK + H) - Q[b] * w; E[a] += (1 - hb) * (dK + H) + Q[a] * w; ext += dKg;
    }
    for (let k = 1; k < nz; k++) for (let i = 0; i < nx; i++) {
      const f = k * nx + i, a = f, b = f - nx; const mb = (1 - WD[b]) * M[b], m = mb + WD[a] * M[a], mt = M[b] + M[a];
      if (!(mt > 0)) { PZ[f] = 0; continue; }
      const hb = M[b] / mt, gh = CRZ[f] + g * dz * FMZ[f];
      if (!(m > MMIN)) { PZ[f] = 0; E[b] -= hb * gh; E[a] -= (1 - hb) * gh; continue; }
      const F = dx * (P[b] - P[a]) - g * m; const u0 = PZ[f] / m; PZ[f] += dt * F; const um = u0 + 0.5 * dt * F / m;
      const dK = um * dt * F, sb = mb / m, w = um * dx * dt * this.WVZ[f];
      const H = -(dK - (Q[b] - Q[a]) * w) - gh;
      E[b] += sb * dK - Q[b] * w + hb * H; E[a] += (1 - sb) * dK + Q[a] * w + (1 - hb) * H;
      if (this.damp) { const p0 = PZ[f]; PZ[f] *= 1 - this.damp; const dKd = 0.5 * (PZ[f] * PZ[f] - p0 * p0) / m; E[b] += sb * dKd; E[a] += (1 - sb) * dKd; this.book.damp += dKd; }
    }
    if (this.openTop) for (let i = 0; i < nx; i++) {   // the top face: the medium outside, the top cell inside
      const f = nz * nx + i, b = f - nx; const m = (1 - WD[b]) * M[b];
      if (!(m > MMIN)) { PZ[f] = 0; this.UZ[f] = 0; continue; }
      const F = dx * (P[b] - this.pamb) - g * m; PZ[f] += dt * F; if (PZ[f] < 0) PZ[f] = 0;
      this.UZ[f] = PZ[f] / m;                          // what leaves takes its store and its pressure times volume with it in transport
    }
    this.book.ext += ext;
  }
  // light phases rise through heavy ones at the speed of a slug as wide as a cell (Dumitrescu; Davies and Taylor);
  // vapour at a surface the medium reaches leaves on its own pressure head, at most at the speed of sound
  exchange(dt) {
    const { nx, nz, dx, dz, g, M, E, ST, P, XL, VL, UL, XH, VH, UH, ML, MH, LPH, KS, VS, pamb, book } = this;   // ML, MH: the masses of a cell's lightest and heaviest phase as read
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      const b = k * nx + i; if (ST[b] !== FULL) continue;
      const top = k === nz - 1, a = b + nx;
      const pb = this.PT[b];
      if (LPH[b] === 0 && (top ? this.openTop : true)) {
        // The sink: the medium, or the vapour space of a full cell above (by the share of that cell its vapour fills,
        // and against the weight of the vapour lifted half a cell). The bulk flow already carries what moves with the face.
        const vv = VL[b], full = !top && ST[a] === FULL, share = full ? this.FV[a] : 1;
        const dP = pb - (full ? this.PT[a] + 0.5 * g * dz / vv : pamb);
        if (dP > 0 && share > 0) {
          let w = Math.sqrt(2 * dP * vv); const cs = Math.sqrt(1.3 * pb * vv); if (w > cs) w = cs;
          const ub = this.UZ[a]; if (ub > 0) w -= ub;
          if (w > 0) {
            let dm = dx * share * w * dt / vv; const cap = ML[b] * Math.min(0.5, dP / pb); if (dm > cap) dm = cap;
            if (full) { const cap2 = 0.25 * M[a] * this.XV[a] * dP / this.PT[a]; if (dm > cap2) dm = cap2; }
            const de = dm * (UL[b] + pb * vv + KS[b]);
            M[b] -= dm; E[b] -= de; if (top) { book.outM += dm; book.outE += de; book.outH += dm * g * dz * (nz - 0.5); } else { M[a] += dm; E[a] += de - dm * g * dz; }
          }
        }
      }
      if (top || !(g > 0) || ST[a] === EMPTY) continue;
      const vl = VL[b], vh = VH[a]; if (!(vl > vh * 1.02)) continue;
      const al = XL[b] * vl / VS[b], ah = XH[a] * vh / VS[a];
      let dV = dx * this.slip * Math.sqrt(g * dx * (1 - vh / vl)) * dt * al * ah;
      const capl = 0.25 * ML[b] * vl, caph = 0.25 * MH[a] * vh; if (dV > capl) dV = capl; if (dV > caph) dV = caph;
      const mu = dV / vl, md = dV / vh, eu = mu * (UL[b] + KS[b]), ed = md * (UH[a] + KS[a]), w = g * dz * (md - mu);
      M[b] += md - mu; M[a] += mu - md; E[b] += ed - eu + w; E[a] += eu - ed;
    }
  }
  sources(dt) {
    if (this.bathT > 0) { const { M, E, T, ST, bathT, bathC } = this; const r = dt / this.bathTau; let s = 0;
      for (let c = 0; c < M.length; c++) if (ST[c] !== EMPTY) { const q = M[c] * bathC * (bathT - T[c]) * r; E[c] += q; s += q; }
      this.book.bath += s; }
  }
  init() { this.velocities(); this.readAll(); this.velocities(); }
  step(dt) {
    this.velocities(); this.transport(dt); this.velocities(); this.readAll(); this.kick(dt); this.exchange(dt); this.sources(dt);
    this.time += dt; this.steps++;
  }
  totals() { let m = 0, e = 0, px = 0, pz = 0; for (const x of this.M) m += x; for (const x of this.E) e += x; for (const x of this.PX) px += x; for (const x of this.PZ) pz += x; return { m, e, px, pz }; }
  height(i) { let h = 0; for (let k = 0; k < this.nz; k++) { const c = k * this.nx + i; h += (this.FL[c] + this.FI[c]) * this.dz; } return h; }
  // the height energy, each cell's mass at the cell's middle
  potential() { const { nx, nz, dz, M, g } = this; let s = 0; for (let k = 0; k < nz; k++) { let r = 0; for (let i = 0; i < nx; i++) r += M[k * nx + i]; s += r * g * dz * (k + 0.5); } return s; }
  // what is kept: the stores, the medium's pressure times the volume of every full cell, and the height energy
  kept() { let e = 0, n = 0; for (let c = 0; c < this.E.length; c++) { e += this.E[c]; if (this.ST[c] === FULL) n++; } return e + this.pamb * this.V * n + this.potential(); }
  // what crossed the books: the bath, the open top, the medium's pressure moving, outside pushes, the settle's drag, the empty threshold
  booked() { const b = this.book; return b.bath - b.outE - b.outH + b.vdp + b.ext + b.damp - b.lostE - b.lostH; }
  count() { const n = [0, 0, 0]; for (const s of this.ST) n[s]++; return n; }
  masses() { let v = 0, i = 0, t = 0; const { M, XV, XI } = this; for (let c = 0; c < M.length; c++) { t += M[c]; v += M[c] * XV[c]; i += M[c] * XI[c]; } return { vapour: v, ice: i, liquid: t - v - i, all: t }; }
}

// the speed of sound at (v, u): a small squeeze without heat
export function sound(v, u) {
  const e = sheet.readVU(v, u, -1); if (e < 0) return NaN; const p1 = OUT[1]; const dv = -1e-4 * v;
  const e2 = sheet.readVU(v + dv, u - p1 * dv, e); if (e2 < 0) return NaN; const c2 = -v * v * (OUT[1] - p1) / dv; return c2 > 0 ? Math.sqrt(c2) : 0;
}
// a pool: water at temperature T under the medium, each column filled to the height hOf(i), at rest on its weight
export function pool(F, T, hOf) {
  const { nx, nz, dx, dz, V, g, pamb } = F;
  const top = sheet.stateTP(T, pamb); if (!top) throw new Error('no state at the pool temperature and the medium pressure');
  const pmax = pamb + 1.4 * g * nz * dz / top.v + 1e5; const NTB = 96; const tab = [];
  for (let j = 0; j <= NTB; j++) tab.push(sheet.stateTP(T, pamb + (pmax - pamb) * j / NTB));
  const at = (p) => { const x = Math.min(NTB - 1e-9, Math.max(0, (p - pamb) / (pmax - pamb) * NTB)); const j = Math.floor(x), f = x - j; return { v: tab[j].v + f * (tab[j + 1].v - tab[j].v), u: tab[j].u + f * (tab[j + 1].u - tab[j].u) }; };
  for (let i = 0; i < nx; i++) {
    const h = Math.max(0, Math.min(nz * dz, hOf(i))); const ks = Math.min(nz - 1, Math.floor(h / dz)); const phi = h / dz - ks;
    let pAbove = pamb, mAbove = 0, wAbove = 1;
    for (let k = nz - 1; k >= 0; k--) {
      const c = k * nx + i;
      if (k > ks || (k === ks && phi < 1e-6)) { F.M[c] = 0; F.E[c] = 0; F.ST[c] = EMPTY; continue; }
      if (k === ks && phi < 1 - 1e-6) { F.M[c] = phi * V / top.v; F.E[c] = F.M[c] * (top.u + pamb * top.v); F.ST[c] = UNDER; F.VS[c] = top.v; mAbove = F.M[c]; wAbove = 1; pAbove = pamb; continue; }
      let p = pAbove + g * (0.5 * V / top.v + wAbove * mAbove) / dx, q = at(p);
      for (let it = 0; it < 3; it++) { p = pAbove + g * (0.5 * V / q.v + wAbove * mAbove) / dx; q = at(p); }
      F.M[c] = V / q.v; F.E[c] = F.M[c] * q.u; F.ST[c] = FULL; pAbove = p; mAbove = F.M[c]; wAbove = 0.5;
    }
  }
  F.PX.fill(0); F.PZ.fill(0); for (let c = 0; c < F.M.length; c++) F.WD[c] = F.ST[c] === FULL ? 0.5 : 1; F.init();
}
export function settle(F, dt, steps, damp = 0.05) {
  F.holdX = true; F.damp = damp;
  for (let n = 0; n < steps; n++) F.step(dt);
  F.holdX = false; F.damp = 0; F.PZ.fill(0); F.PX.fill(0); F.velocities();
}
export const maxAbs = (a) => { let m = 0; for (const x of a) if (Math.abs(x) > m) m = Math.abs(x); return m; };
export const A = 3 ** 22 * 6.210328e-10, AZ = A * 4 / 3;     // a composite of level 23: 19.49 m across, 25.99 m tall

// ---- pictures ---------------------------------------------------------------------------------------------------
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcT[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function png(path, w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  fs.writeFileSync(path, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
const ICECOL = { 2: [236, 246, 255], 3: [196, 170, 255], 4: [255, 176, 214], 5: [255, 216, 120] };
export function colour(F, c, out) {
  const fl = Math.min(1, F.FL[c]), fi = Math.min(1, F.FI[c]), fv = Math.min(1, F.FV[c]);
  const hot = Math.max(0, Math.min(1, (F.T[c] - 285) / 300));
  const wr = 24 + 205 * hot, wg = 96 + 30 * hot, wb = 205 - 130 * hot;
  const ic = ICECOL[F.ICE[c]] || ICECOL[2];
  const rho = F.M[c] / F.V;                     // steam: the denser, the whiter
  const sa = fv * Math.min(1, 0.25 + 0.3 * Math.log10(1 + 10 * rho * F.XV[c]));
  // drops and ice crystals carried in steam show as white mist, by their mass in a cubic metre
  const hz = fv > 0.5 ? Math.min(1, (fv - 0.5) / 0.3) * Math.min(1, 0.3 * Math.log10(1 + 1000 * rho * (1 - F.XV[c]))) : 0;
  let r = 10, g = 14, b = 24, a;
  a = sa; r += (225 - r) * a; g += (228 - g) * a; b += (235 - b) * a;
  a = hz; r += (250 - r) * a; g += (252 - g) * a; b += (255 - b) * a;
  a = fl; r += (wr - r) * a; g += (wg - g) * a; b += (wb - b) * a;
  a = fi; r += (ic[0] - r) * a; g += (ic[1] - g) * a; b += (ic[2] - b) * a;
  out[0] = r; out[1] = g; out[2] = b;
}
export function picture(F, path, scale = 6) {
  const { nx, nz } = F; const sx = scale, sz = Math.round(scale * 4 / 3); const w = nx * sx, h = nz * sz; const rgb = Buffer.alloc(w * h * 3); const col = [0, 0, 0];
  for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
    colour(F, k * nx + i, col);
    for (let y = 0; y < sz; y++) for (let x = 0; x < sx; x++) { const o = (((nz - 1 - k) * sz + y) * w + i * sx + x) * 3; rgb[o] = col[0]; rgb[o + 1] = col[1]; rgb[o + 2] = col[2]; }
  }
  png(path, w, h, rgb);
}
