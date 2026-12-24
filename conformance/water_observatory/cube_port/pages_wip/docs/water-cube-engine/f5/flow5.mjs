// Brief 4's reference (engine/kernel/briefs/FLOW.md): the flow on whole numbers, run once in JavaScript before the
// referee and the kernel are written from the brief. Work in progress: no certified result.
// A composite's stores are integers: M counts 2^-40 kg/m3 of its mean density, E counts 2^-18 J/m3 of its energy (heat,
// motion, height and, where it shares the composite with the medium, the medium's pressure times the water's volume),
// and each face's momentum P counts 2^-30 kg/m2/s. Every change of a store is one integer taken from one place and put
// in another, or booked to a named account. The integers are held in doubles (all under 2^53).
import fs from 'node:fs';
import { Phases } from '../k5/phases_model.mjs';

export const EMPTY = 0, SHARED = 1, FULL = 2;
const S40 = 2 ** 40, S18 = 2 ** 18, S30 = 2 ** 30, R40 = 2 ** -40, R18 = 2 ** -18, R30 = 2 ** -30, R10 = 2 ** -10, R22 = 2 ** -22, U10 = 1024;
export const MMIN = 2 ** 20;                       // a composite with fewer units of mass is emptied: 9.5e-7 kg/m3
// f64.nearest: to the nearest integer, ties to even
export function nearest(x) { const r = Math.round(x); return (r - x === 0.5 && r % 2 !== 0) ? r - 1 : r; }
// an account: an integer of any size (the module holds it in two 64-bit words)
export class Acc { constructor() { this.b = 0n; this.l = 0; } add(x) { const l = this.l + x; if (l > 1125899906842624 || l < -1125899906842624) { this.b += BigInt(this.l) + BigInt(x); this.l = 0; } else this.l = l; } get v() { return this.b + BigInt(this.l); } zero() { this.b = 0n; this.l = 0; } }
const A6 = () => [new Acc(), new Acc(), new Acc(), new Acc(), new Acc(), new Acc()], A3 = () => [new Acc(), new Acc(), new Acc()];
const BAD = { n: 0 };
const NAMES = ["a full composite turns empty", "thin face x with momentum", "thin face y with momentum", "thin face z with momentum", "x courant clipped", "y courant clipped", "z: a shared composite falls whole", "z: a layer falls from a shared composite", "z: down out of a full composite", "z courant clipped", "z: up out of a full composite", "z: flying water rises", "the limiter acts", "x flux limited", "y flux limited", "z flux limited", "wet share x under 0", "wet share x over 1", "wet share x between", "wet share y between", "wet share z under 0", "wet share z over 1", "wet share z between", "z momentum carried sideways", "water leaves a full composite for a shared one", "water enters a full composite from a shared one", "a thin composite is emptied", "(no rule)", "full stays full: pressure at or over the medium", "full stays full: closed in under the medium pressure", "full turns shared", "full turns shared, its own read off the sheet", "full under the medium pressure stays full: the water does not fit", "full under the medium pressure, no isobar state", "(no rule 2)", "isobar read fails (was full)", "isobar read fails (was shared)", "empty turns shared", "shared stays shared", "empty turns full", "shared turns full", "turns full with no isobar state", "(no rule 3)", "off the sheet", "the squeeze term acts", "shared and settled", "shared and not settled", "a full composite turns not full: its upper half joins its lower face", "the same at the floor", "the same at the lid", "a composite turns full: its upper half leaves its lower face", "turns full at the floor", "turns full at the lid", "a composite turns empty", "the medium moves on a shared composite", "the medium moves on a full composite", "the pull changes", "a level face held", "a level face too thin to kick", "a held or thin level face with the medium term", "a push along a level axis", "a level kick with the medium term", "a z face too thin to kick", "a thin z face with the medium term", "a z kick with the medium term", "the settle damps a z face", "vapour leaves at its cap speed", "vapour: the face already rises", "vapour capped by what the composite holds", "vapour capped by the composite above", "vapour rises into a full composite", "vapour rises into a composite not full", "the lid condenses and returns", "the lid vents", "the lid has no dense phase to return: the vapour leaves", "light and heavy trade places", "the trade with a shared composite above", "the trade capped by the light phase", "the trade capped by the heavy phase", "heat between two composites", "heat between two composites capped", "heat through a face capped", "heat up into a settled shared composite", "the top face meets a full composite", "the top face meets the surface below", "the top face meets nothing", "the hot guard", "the cold guard", "the pool: a top layer too thin is left empty", "the pool: a shared top layer", "heat through face 0", "heat through face 1", "heat through face 2", "heat through face 3", "heat through face 4", "heat through face 5"];
export const CV = new Float64Array(NAMES.length), FACE0 = 90, FULLEMPTY = 0;
export const coverage = () => NAMES.map((n, i) => [n, CV[i]]);

const N = (x) => { if (!(Math.abs(x) < 4611686018427387904)) { BAD.n++; return 0; } return nearest(x); };

export function bootSheet(path) { const M = new Phases(); const q = M.boot(new Uint8Array(fs.readFileSync(path))); if (q < 0) throw new Error('the sheet is refused: ' + M.why); return M; }

export class Flow5 {
  constructor(ph, nx, ny, nz, dx, dy, dz, o = {}) {
    Object.assign(this, { ph, nx, ny, nz, dx, dy, dz, g: 9.80665, gx: 0, gy: 0, pamb: 101325, damp: 0, hold: false, slip: 0.35, cq: 2, cl: 0.3, lid: 1, guardHot: 0, guardCold: 0, cG: 4186,
      heatRate: 0, kIce: 2.2, kLiq: 0.6, kVap: 0.03, cIce: 2100, cLiq: 4186, cVap: 1900, heatLim: 0.125, surfMin: 0.05, cfl: 0.45, sfloor: 300 }, o);
    const NC = nx * ny * nz, NX = (nx + 1) * ny * nz, NY = nx * (ny + 1) * nz, NZ = nx * ny * (nz + 1);
    this.NC = NC; this.SZ = nx * ny; this.OUT = ph.OUT;
    for (const n of ['M', 'E', 'P', 'PT', 'PL', 'Q', 'T', 'VS', 'PHI', 'FL', 'FI', 'FV', 'WD', 'TH', 'KS', 'VW', 'XL', 'VL', 'UL', 'XH', 'VH', 'UH', 'XV', 'XI', 'ML', 'MH', 'KC', 'CC', 'HH', 'HQ', 'IX', 'IY', 'IZ']) this[n] = new Float64Array(NC);
    this.ST = new Uint8Array(NC); this.ST0 = new Uint8Array(NC); this.SET = new Uint8Array(NC); this.ICE = new Uint8Array(NC); this.LPH = new Int8Array(NC);
    this.ELV = new Int32Array(NC).fill(-1); this.ELP = new Int32Array(NC).fill(-1); this.LPH.fill(-1); this.WD.fill(1);
    this.faceKind = new Int8Array(6); this.faceT = new Float64Array(6);
    for (const n of ['PX', 'UX', 'FMX', 'FEX', 'DPX', 'WVX', 'CRX']) this[n] = new Float64Array(NX);
    for (const n of ['PY', 'UY', 'FMY', 'FEY', 'DPY', 'WVY', 'CRY']) this[n] = new Float64Array(NY);
    for (const n of ['PZ', 'UZ', 'FMZ', 'FEZ', 'DPZ', 'WVZ', 'CRZ']) this[n] = new Float64Array(NZ);
    this.GZ = new Float64Array(nz); for (let k = 0; k < nz; k++) this.GZ[k] = this.g * dz * (k + 0.5);
    this.kk = Math.sqrt(1 / (dx * dx) + 1 / (dy * dy) + 1 / (dz * dz));
    BAD.n = 0; this.bad = 0; this.time = 0; this.ticks = 0; this.off = 0; this.guards = 0; this.isoFail = 0; this.sig = 0; this.c2max = 0; this.pmax = 0;
    this.QV = N(this.pamb * S18); this.medium();
    // the accounts, integers
    this.acc = { outM: new Acc(), lostM: new Acc(), lidM: new Acc(), ext: new Acc(), vdp: new Acc(), guard: new Acc(), face: A6(), lid: new Acc(), outE: new Acc(), lostE: new Acc(), dampE: new Acc(), flow: new Acc(),
      pw: A6(), aw: A3(), gp: A3(), tp: A3(), dp: new Acc() };
    this.base = { m: 0n, e: 0n, px: 0n, py: 0n, pz: 0n };
  }
  // what follows the medium's pressure: the dense phase's enthalpy where it meets its vapour (the lid's condenser)
  medium() {
    const ph = this.ph, O = ph.OUT, p = this.pamb;
    this.hasRet = false; this.hRet = 0; if (ph.lens(p, 0) >= 0) { this.hasRet = true; this.hRet = O[12] + p * O[9]; }
  }
  velocities() {
    const { nx, ny, nz, SZ, M, PX, PY, PZ, UX, UY, UZ, WD } = this; const X = nx + 1, tp = this.acc.tp;
    for (let r = 0; r < ny * nz; r++) for (let i = 1; i < nx; i++) {
      const f = r * X + i, c = r * nx + i, m = 0.5 * (M[c - 1] + M[c]);
      if (m > MMIN) UX[f] = PX[f] / m * U10; else { UX[f] = 0; if (PX[f] !== 0) CV[1]++; tp[0].add(PX[f]); PX[f] = 0; }
    }
    for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = (k * ny + j) * nx + i, f = c + k * nx, m = 0.5 * (M[c - nx] + M[c]);
      if (m > MMIN) UY[f] = PY[f] / m * U10; else { UY[f] = 0; if (PY[f] !== 0) CV[2]++; tp[1].add(PY[f]); PY[f] = 0; }
    }
    for (let f = SZ; f < nz * SZ; f++) {
      const b = f - SZ, m = (1 - WD[b]) * M[b] + WD[f] * M[f];
      if (m > MMIN) UZ[f] = PZ[f] / m * U10; else { UZ[f] = 0; if (PZ[f] !== 0) CV[3]++; tp[2].add(PZ[f]); PZ[f] = 0; }
    }
  }
  transport(dt) {
    const { nx, ny, nz, SZ, dx, dy, dz, M, E, PX, PY, PZ, UX, UY, UZ, FMX, FEX, FMY, FEY, FMZ, FEZ, DPX, DPY, DPZ, ST, SET, WD, VS, TH, pamb, acc } = this;
    const X = nx + 1, NR = ny * nz, dtx = dt / dx, dty = dt / dy, dtz = dt / dz, aw = acc.aw; let cmax = 0;
    for (let r = 0; r < NR; r++) for (let i = 1; i < nx; i++) {
      const f = r * X + i, c = r * nx + i; let nu = UX[f] * dtx; const an = Math.abs(nu); if (an > cmax) cmax = an;
      if (nu > 0.5) { nu = 0.5; CV[4]++; } else if (nu < -0.5) { nu = -0.5; CV[4]++; }
      const d = nu > 0 ? c - 1 : c; FMX[f] = N(nu * M[d]); FEX[f] = N(nu * E[d]);
    }
    for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = (k * ny + j) * nx + i, f = c + k * nx; let nu = UY[f] * dty; const an = Math.abs(nu); if (an > cmax) cmax = an;
      if (nu > 0.5) { nu = 0.5; CV[5]++; } else if (nu < -0.5) { nu = -0.5; CV[5]++; }
      const d = nu > 0 ? c - nx : c; FMY[f] = N(nu * M[d]); FEY[f] = N(nu * E[d]);
    }
    for (let f = SZ; f < nz * SZ; f++) {
      const b = f - SZ; const nu = UZ[f] * dtz; const an = Math.abs(nu); if (an > cmax) cmax = an;
      let F = 0, d = b;
      if (nu < 0 && ST[f] !== EMPTY) { d = f; if (ST[f] === SHARED) { const q = N(-nu / VS[f] * S40); if (M[f] < q) CV[6]++; else CV[7]++; F = -(M[f] < q ? M[f] : q); } else { CV[8]++; if (!(nu > -0.5)) CV[9]++; F = N((nu > -0.5 ? nu : -0.5) * M[f]); } }
      else if (ST[b] === FULL) { if (nu > 0) { CV[10]++; if (!(nu < 0.5)) CV[9]++; F = N((nu < 0.5 ? nu : 0.5) * M[b]); } }
      else if (ST[b] === SHARED && !SET[b]) { const w = UZ[b] * dtz; if (w > 0) { CV[11]++; F = N((w < 0.5 ? w : 0.5) * M[b]); if (w > cmax) cmax = w; } }   // flying water rises at its own speed
      FMZ[f] = F; FEZ[f] = M[d] > 0 ? N(F * E[d] / M[d]) : 0;
    }
    // no composite gives more than it holds
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const r = k * ny + j, c = r * nx + i, fl = c + r, fy = c + k * nx; let out = 0;
      if (FMX[fl] < 0) out -= FMX[fl]; if (FMX[fl + 1] > 0) out += FMX[fl + 1];
      if (FMY[fy] < 0) out -= FMY[fy]; if (FMY[fy + nx] > 0) out += FMY[fy + nx];
      if (FMZ[c] < 0) out -= FMZ[c]; if (FMZ[c + SZ] > 0) out += FMZ[c + SZ];
      if (out > M[c]) CV[12]++; TH[c] = out > M[c] ? M[c] / out : 1;
    }
    for (let r = 0; r < NR; r++) for (let i = 1; i < nx; i++) { const f = r * X + i, c = r * nx + i; const th = TH[FMX[f] > 0 ? c - 1 : c]; if (th < 1) { CV[13]++; FMX[f] = N(th * FMX[f]); FEX[f] = N(th * FEX[f]); } }
    for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const c = (k * ny + j) * nx + i, f = c + k * nx; const th = TH[FMY[f] > 0 ? c - nx : c]; if (th < 1) { CV[14]++; FMY[f] = N(th * FMY[f]); FEY[f] = N(th * FEY[f]); } }
    for (let f = SZ; f < nz * SZ; f++) { const th = TH[FMZ[f] > 0 ? f - SZ : f]; if (th < 1) { CV[15]++; FMZ[f] = N(th * FMZ[f]); FEZ[f] = N(th * FEZ[f]); } }
    // the wet share of each face this tick
    const { WVX, WVY, WVZ } = this;
    for (let r = 0; r < NR; r++) for (let i = 1; i < nx; i++) { const f = r * X + i, c = r * nx + i; const sw = UX[f] * dtx;
      if (sw === 0) { WVX[f] = 1; continue; } const q = FMX[f] * R40 * VS[FMX[f] > 0 ? c - 1 : c] / sw; if (q < 0) CV[16]++; else if (q > 1) CV[17]++; else if (q > 0 && q < 1) CV[18]++; WVX[f] = q < 0 ? 0 : q > 1 ? 1 : q; }
    for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const c = (k * ny + j) * nx + i, f = c + k * nx; const sw = UY[f] * dty;
      if (sw === 0) { WVY[f] = 1; continue; } const q = FMY[f] * R40 * VS[FMY[f] > 0 ? c - nx : c] / sw; if (q > 0 && q < 1) CV[19]++; WVY[f] = q < 0 ? 0 : q > 1 ? 1 : q; }
    for (let f = SZ; f < nz * SZ; f++) { const sw = UZ[f] * dtz;
      if (sw === 0) { WVZ[f] = ST[f] === FULL && ST[f - SZ] === FULL ? 1 : 0; continue; } const q = FMZ[f] * R40 * VS[FMZ[f] > 0 ? f - SZ : f] / sw; if (q < 0) CV[20]++; else if (q > 1) CV[21]++; else if (q > 0 && q < 1) CV[22]++; WVZ[f] = q < 0 ? 0 : q > 1 ? 1 : q; }
    DPX.fill(0); DPY.fill(0); DPZ.fill(0);
    // momentum along x
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
      const r = k * ny + j;
      for (let i = 0; i < nx; i++) {
        const fl = r * X + i, fr = fl + 1; const G = 0.5 * (FMX[fl] + FMX[fr]); const flux = N(G * (G > 0 ? UX[fl] : UX[fr]) * R10);
        if (i > 0) DPX[fl] -= flux; else aw[0].add(-(flux));
        if (i < nx - 1) DPX[fr] += flux; else aw[0].add(flux);
      }
      if (k > 0) for (let i = 1; i < nx; i++) {
        const c = r * nx + i; const G = 0.5 * (FMZ[c - 1] + FMZ[c]); const flux = N(G * (G > 0 ? UX[(r - ny) * X + i] : UX[r * X + i]) * R10);
        DPX[r * X + i] += flux; DPX[(r - ny) * X + i] -= flux;
      }
      if (j > 0) for (let i = 1; i < nx; i++) {
        const fy = r * nx + i + k * nx; const G = 0.5 * (FMY[fy - 1] + FMY[fy]); const flux = N(G * (G > 0 ? UX[(r - 1) * X + i] : UX[r * X + i]) * R10);
        DPX[r * X + i] += flux; DPX[(r - 1) * X + i] -= flux;
      }
    }
    // momentum along y
    if (ny > 1) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const r = k * ny + j, c = r * nx + i, ff = c + k * nx, fb = ff + nx;
      { const G = 0.5 * (FMY[ff] + FMY[fb]); const flux = N(G * (G > 0 ? UY[ff] : UY[fb]) * R10);
        if (j > 0) DPY[ff] -= flux; else aw[1].add(-(flux));
        if (j < ny - 1) DPY[fb] += flux; else aw[1].add(flux); }
      if (j > 0) {
        if (k > 0) { const G = 0.5 * (FMZ[c - nx] + FMZ[c]); const flux = N(G * (G > 0 ? UY[ff - SZ - nx] : UY[ff]) * R10); DPY[ff] += flux; DPY[ff - SZ - nx] -= flux; }
        if (i > 0) { const fx = c + r; const G = 0.5 * (FMX[fx - X] + FMX[fx]); const flux = N(G * (G > 0 ? UY[ff - 1] : UY[ff]) * R10); DPY[ff] += flux; DPY[ff - 1] -= flux; }
      }
    }
    // momentum along z: a composite's mass rides its two z faces by the shares WD and 1 - WD
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const r = k * ny + j, c = r * nx + i, lo = c, up = c + SZ;
      const G = WD[c] * FMZ[up] + (1 - WD[c]) * FMZ[lo]; const flux = N(G * (G > 0 ? UZ[lo] : UZ[up]) * R10);
      if (k > 0) DPZ[lo] -= flux; else aw[2].add(-(flux));
      if (k < nz - 1) DPZ[up] += flux; else aw[2].add(flux);
      for (let side = 0; side < 2; side++) {
        if (side === 0 ? !(i > 0) : !(j > 0)) continue;
        const F = side === 0 ? FMX[c + r] : FMY[c + k * nx], st = side === 0 ? 1 : nx; if (F === 0) continue;
        const D = F > 0 ? c - st : c, A = F > 0 ? c : c - st, aF = Math.abs(F);
        const dl = WD[D] * UZ[D], du = (1 - WD[D]) * UZ[D + SZ], ub = dl + du;
        CV[23]++; const L1 = N(aF * dl * R10), L2 = N(aF * du * R10), G1 = N(aF * ub * WD[A] * R10), G2 = L1 + L2 - G1;
        if (k > 0) { DPZ[D] -= L1; DPZ[A] += G1; } else aw[2].add(G1 - L1);
        if (k < nz - 1) { DPZ[D + SZ] -= L2; DPZ[A + SZ] += G2; } else aw[2].add(G2 - L2);
      }
    }
    // water crossing between a full composite and a shared one takes or leaves the medium's term
    const { CRX, CRY, CRZ } = this;
    const cr = (D, R, F) => { if ((ST[R] !== FULL) !== (ST[D] !== FULL)) { if (ST[D] === FULL) CV[24]++; else CV[25]++; } return N(((ST[R] !== FULL ? pamb : 0) - (ST[D] !== FULL ? pamb : 0)) * VS[D] * (Math.abs(F) * R22)); };
    for (let r = 0; r < NR; r++) for (let i = 1; i < nx; i++) { const f = r * X + i, c = r * nx + i, F = FMX[f]; CRX[f] = F === 0 ? 0 : F > 0 ? cr(c - 1, c, F) : cr(c, c - 1, F); }
    for (let k = 0; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++) { const c = (k * ny + j) * nx + i, f = c + k * nx, F = FMY[f]; CRY[f] = F === 0 ? 0 : F > 0 ? cr(c - nx, c, F) : cr(c, c - nx, F); }
    for (let f = SZ; f < nz * SZ; f++) { const F = FMZ[f]; CRZ[f] = F === 0 ? 0 : F > 0 ? cr(f - SZ, f, F) : cr(f, f - SZ, F); }
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const r = k * ny + j, c = r * nx + i, fl = c + r, fy = c + k * nx;
      const a = FMX[fl], b = FMX[fl + 1], ya = FMY[fy], yb = FMY[fy + nx], d = FMZ[c], e = FMZ[c + SZ];
      const corr = (a > 0 ? CRX[fl] : 0) + (b < 0 ? CRX[fl + 1] : 0) + (ya > 0 ? CRY[fy] : 0) + (yb < 0 ? CRY[fy + nx] : 0) + (d > 0 ? CRZ[c] : 0) + (e < 0 ? CRZ[c + SZ] : 0);
      M[c] += a - b + ya - yb + d - e;
      E[c] += FEX[fl] - FEX[fl + 1] + FEY[fy] - FEY[fy + nx] + FEZ[c] - FEZ[c + SZ] + corr; acc.flow.add(corr);
      if (M[c] < MMIN) { if (M[c] !== 0) CV[26]++; acc.lostM.add(M[c]); acc.lostE.add(E[c]); M[c] = 0; E[c] = 0; }
    }
    for (let f = 0; f < PX.length; f++) PX[f] += DPX[f];
    for (let f = 0; f < PY.length; f++) PY[f] += DPY[f];
    for (let f = 0; f < PZ.length; f++) PZ[f] += DPZ[f];
  }
  // what the composite holds, from the read in OUT; v is its volume a mass
  fractions(c, e, v) {
    const O = this.OUT, ph = this.ph;
    let fv = 0, fl = 0, fi = 0, ice = 0, xv = 0, xi = 0, xl = 0, vl = 0, ul = 0, pl = -1, xh = 0, vh = Infinity, uh = 0;
    for (let j = 0; j < 3; j++) {
      const p = j === 0 ? ph.EA[e] : j === 1 ? ph.EB[e] : ph.EC[e]; if (p < 0) continue;
      const x = O[5 + j]; if (!(x > 1e-12)) continue; const vp = O[8 + j], up = O[11 + j];
      const f = x * vp / v; if (p === 0) { fv += f; xv += x; } else if (p === 1) fl += f; else { fi += f; xi += x; if (f > 1e-9) ice = p; }
      if (vp > vl) { vl = vp; xl = x; ul = up; pl = p; }
      if (vp < vh) { vh = vp; xh = x; uh = up; }
    }
    this.FV[c] = fv; this.FL[c] = fl; this.FI[c] = fi; this.ICE[c] = ice; this.XV[c] = xv; this.XI[c] = xi;
    this.XL[c] = xl; this.VL[c] = vl; this.UL[c] = ul; this.LPH[c] = pl; this.XH[c] = xh; this.VH[c] = vh; this.UH[c] = uh;
  }
  isobar(h, hint) { if (!(h - h === 0)) { this.isoFail++; return -1; } const e = this.ph.ph(this.pamb, h, hint); if (e < 0) { this.isoFail++; return -1; } return e; }
  readVU(v, u, hint) { if (!(v - v === 0 && u - u === 0)) return -1; return this.ph.vu(v, u, hint); }
  readAll() {
    const { nx, ny, nz, SZ, dx, dy, dz, M, E, PZ, UX, UY, UZ, P, PL, Q, T, VS, PHI, ST, SET, WD, ELV, ELP, VW, KS, GZ, pamb, g, acc, ph } = this; const O = this.OUT, QV = this.QV;
    this.ST0.set(ST); const SS = this.ST0;
    let c2max = 0, pmx = 0, smax = 0;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const r = k * ny + j, c = r * nx + i, lo = c, up = c + SZ;
      let wd = 1;
      const ST0c = ST[c]; if (!(M[c] > MMIN)) { if (ST0c === FULL) { acc.lostE.add(QV); CV[FULLEMPTY]++; } ST[c] = EMPTY; SET[c] = 0; P[c] = PL[c] = pamb; Q[c] = 0; PHI[c] = 0; VW[c] = 0; if (ST0c !== EMPTY) CV[53]++; this.FV[c] = this.FL[c] = this.FI[c] = 0; this.ICE[c] = 0; this.XL[c] = this.XH[c] = this.XV[c] = this.XI[c] = 0; this.ML[c] = this.MH[c] = 0; this.LPH[c] = -1; }
      else {
        const m = M[c] * R40, fl = c + r, fy = c + k * nx;
        const K = 0.25 * m * (UX[fl] * UX[fl] + UX[fl + 1] * UX[fl + 1]) + 0.25 * m * (UY[fy] * UY[fy] + UY[fy + nx] * UY[fy + nx]) + 0.5 * m * (WD[c] * UZ[lo] * UZ[lo] + (1 - WD[c]) * UZ[up] * UZ[up]);
        const e0 = (E[c] * R18 - K) / m - GZ[k], v = 1 / m, pv = pamb * v; KS[c] = K / m;
        const was = ST[c];
        let st = -1, eF = -1, eU = -1;
        if (was === FULL) {
          const openTop = k === nz - 1 || ST[up] === EMPTY || (ST[up] === SHARED && (!SET[up] || PHI[up] < 0.02));
          const open = openTop || (k > 0 && ST[c - SZ] !== FULL) || (i > 0 && SS[c - 1] !== FULL) || (i < nx - 1 && SS[c + 1] !== FULL) || (j > 0 && SS[c - nx] !== FULL) || (j < ny - 1 && SS[c + nx] !== FULL);
          eF = this.readVU(v, e0, ELV[c]); const P0 = eF >= 0 ? O[1] : pamb;
          if (eF >= 0 && (P0 >= pamb || !open)) { st = FULL; if (P0 >= pamb) CV[28]++; else CV[29]++; }
          else {
            const h = e0 + pv; eU = this.isobar(h, ELP[c]); if (eU < 0) CV[35]++;
            if (eU >= 0 && O[2] < (openTop ? v : 0.9 * v)) { st = SHARED; CV[30]++; if (eF < 0) CV[31]++; E[c] += QV; }
            else if (eF >= 0) { CV[32]++; if (eU < 0) CV[33]++; eF = this.readVU(v, e0, eF); st = FULL; }
          }
        } else {
          eU = this.isobar(e0, ELP[c]); if (eU < 0) CV[36]++;
          if (eU >= 0 && O[2] < v) { st = SHARED; if (was === EMPTY) CV[37]++; else CV[38]++; }
          else { eF = this.readVU(v, e0 - pv, ELV[c]); if (eF >= 0) { st = FULL; if (was === EMPTY) CV[39]++; else CV[40]++; if (eU < 0) CV[41]++; E[c] -= QV; } }
        }
        if (st < 0) { CV[43]++; this.off++; this.lastOff = [i, j, k, v, e0, M[c], was]; wd = WD[c]; }
        else if (st === FULL) {
          const div = (UX[fl + 1] - UX[fl]) / dx + (UY[fy + nx] - UY[fy]) / dy + (UZ[up] - UZ[lo]) / dz; let qv = 0;
          const c2 = ph.c2(); if (c2 > c2max) c2max = c2; if (O[1] > pmx) pmx = O[1];
          const cs = c2 > 0 ? Math.sqrt(c2) : 0;
          if (div < 0) { CV[44]++; const du = -div * dx; qv = m * du * (this.cq * du + this.cl * cs); }
          const Qs = div < 0 ? this.cl * cs - this.cq * div * dx : 0;
          let um = Math.abs(UX[fl]); let a = Math.abs(UX[fl + 1]); if (a > um) um = a; a = Math.abs(UY[fy]); if (a > um) um = a; a = Math.abs(UY[fy + nx]); if (a > um) um = a; a = Math.abs(UZ[lo]); if (a > um) um = a; a = Math.abs(UZ[up]); if (a > um) um = a;
          const sg = Qs + Math.sqrt(Qs * Qs + (c2 > 0 ? c2 : 0)) + um; if (sg > smax) smax = sg;
          wd = 0.5; ELV[c] = eF; ST[c] = FULL; SET[c] = 0; T[c] = O[0]; const p = O[1] + qv; this.PT[c] = O[1]; P[c] = PL[c] = Q[c] = p; VS[c] = v; PHI[c] = 1; VW[c] = 1; this.fractions(c, eF, v); this.ML[c] = this.XL[c] * m; this.MH[c] = this.XH[c] * m;
        } else {
          const c2 = ph.c2(); if (c2 > c2max) c2max = c2;
          let um = Math.abs(UX[fl]); let a = Math.abs(UX[fl + 1]); if (a > um) um = a; a = Math.abs(UY[fy]); if (a > um) um = a; a = Math.abs(UY[fy + nx]); if (a > um) um = a; a = Math.abs(UZ[lo]); if (a > um) um = a; a = Math.abs(UZ[up]); if (a > um) um = a;
          const sg = (c2 > 0 ? Math.sqrt(c2) : 0) + um; if (sg > smax) smax = sg;
          ELP[c] = eU; ST[c] = SHARED; T[c] = O[0]; VS[c] = O[2]; const phi = O[2] / v; PHI[c] = phi < 1 ? phi : 1; VW[c] = O[2] * m; this.fractions(c, eU, v); this.ML[c] = this.XL[c] * m; this.MH[c] = this.XH[c] * m;
          const sup = g > 0 && (k === 0 || ST[c - SZ] === FULL); if (sup) CV[45]++; else CV[46]++; SET[c] = sup ? 1 : 0;
          P[c] = pamb; this.PT[c] = pamb; Q[c] = 0; PL[c] = sup ? pamb + 0.5 * g * PHI[c] * m * dz : pamb;
        }
      }
      if (wd !== WD[c]) {                          // the composite's upper half joins or leaves its lower face
        if (wd === 1) { CV[47]++; if (k === 0) CV[48]++; if (k === nz - 1) CV[49]++; const amt = k < nz - 1 ? N(0.5 * M[c] * UZ[up] * R10) : 0; if (k < nz - 1) PZ[up] -= amt; if (k > 0) PZ[lo] += amt; else acc.aw[2].add(amt); }
        else { CV[50]++; if (k === 0) CV[51]++; if (k === nz - 1) CV[52]++; const amt = k > 0 ? N(0.5 * M[c] * UZ[lo] * R10) : 0; if (k > 0) PZ[lo] -= amt; if (k < nz - 1) PZ[up] += amt; else acc.aw[2].add(amt); }
        WD[c] = wd;
      }
    }
    this.c2max = c2max; this.sig = smax; this.pmax = pmx;
  }
  // the medium's pressure moves: water it holds gains its volume times the step
  setPamb(p) {
    const dp = p - this.pamb; if (dp === 0) return; const { E, VW, ST, acc } = this; const QV1 = N(p * S18);
    for (let c = 0; c < E.length; c++) { if (ST[c] === SHARED) { CV[54]++; const x = N(VW[c] * dp * S18); E[c] += x; acc.vdp.add(x); } else if (ST[c] === FULL) { CV[55]++; acc.vdp.add(QV1 - this.QV); } }
    this.pamb = p; this.QV = QV1; this.medium();
  }
  // the pull along z moves: every composite's height energy changes, by the outside's doing
  setG(g) {
    if (g === this.g) return; const { nz, SZ, dz, M, E, GZ, acc } = this;
    for (let k = 0; k < nz; k++) { const g1 = g * dz * (k + 0.5), d = g1 - GZ[k]; for (let q = 0; q < SZ; q++) { const c = k * SZ + q; if (M[c] > 0) { CV[56]++; const x = N(d * (M[c] * R22)); E[c] += x; acc.ext.add(x); } } GZ[k] = g1; }
    this.g = g;
  }
  kick(dt) {
    const { nx, ny, nz, SZ, dx, dy, dz, g, gx, gy, M, E, PX, PY, PZ, P, PL, Q, WD, CRX, CRY, CRZ, WVX, WVY, WVZ, acc } = this; const X = nx + 1, dtx = dt / dx, dty = dt / dy, dtz = dt / dz;
    const { pw, gp, tp } = acc; const { IX, IY, IZ } = this;
    for (let c = 0; c < this.NC; c++) { IX[c] = N(dtx * PL[c] * S30); IY[c] = N(dty * PL[c] * S30); IZ[c] = N(dtz * P[c] * S30); }
    const lateral = (f, b, a, PA, CR, WV, dta, ga, ax, I) => {
      const mc = 0.5 * (M[b] + M[a]); const Ib = I[b], Ia = I[a];
      if (!(mc > 0)) { tp[ax].add(PA[f] + Ib - Ia); PA[f] = 0; return; }
      const hb = 0.5 * M[b] / mc, cr = CR[f];
      if (!(mc > MMIN) || this.hold) { if (this.hold) CV[57]++; else CV[58]++; if (cr !== 0) CV[59]++; tp[ax].add(PA[f] + Ib - Ia); PA[f] = 0; const Xb = N(hb * -cr); E[b] += Xb; E[a] += -cr - Xb; acc.flow.add(-(cr)); return; }
      if (ga !== 0) CV[60]++; if (cr !== 0) CV[61]++; const m = mc * R40, G = N(dt * ga * m * S30), J = Ib - Ia + G;
      const u0 = PA[f] * R30 / m; PA[f] += J; gp[ax].add(G);
      const jj = J * R30, um = u0 + 0.5 * jj / m, dK = um * jj, dKg = um * (G * R30), w = um * dta * WV[f];
      const H = -(dK - dKg - (Q[b] - Q[a]) * w) - cr * R18;
      const Xg = N(dKg * S18), Xb = N((hb * (dK + H) - Q[b] * w) * S18);
      E[b] += Xb; E[a] += Xg - cr - Xb; acc.ext.add(Xg); acc.flow.add(-(cr));
    };
    for (let r = 0; r < ny * nz; r++) {
      for (let i = 1; i < nx; i++) lateral(r * X + i, r * nx + i - 1, r * nx + i, PX, CRX, WVX, dtx, gx, 0, IX);
      pw[0].add(IX[r * nx]); pw[1].add(IX[r * nx + nx - 1]);
    }
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      for (let j = 1; j < ny; j++) { const a = (k * ny + j) * nx + i; lateral(a + k * nx, a - nx, a, PY, CRY, WVY, dty, gy, 1, IY); }
      pw[2].add(IY[k * SZ + i]); pw[3].add(IY[k * SZ + (ny - 1) * nx + i]);
    }
    for (let f = SZ; f < nz * SZ; f++) {
      const a = f, b = f - SZ; const mbc = (1 - WD[b]) * M[b], mc = mbc + WD[a] * M[a], mt = M[b] + M[a];
      const Ib = IZ[b], Ia = IZ[a];
      if (!(mt > 0)) { tp[2].add(PZ[f] + Ib - Ia); PZ[f] = 0; continue; }
      const hb = M[b] / mt, cr = CRZ[f];
      if (!(mc > MMIN)) { CV[62]++; if (cr !== 0) CV[63]++; tp[2].add(PZ[f] + Ib - Ia); PZ[f] = 0; const Xb = N(hb * -cr); E[b] += Xb; E[a] += -cr - Xb; acc.flow.add(-(cr)); continue; }
      if (cr !== 0) CV[64]++; const m = mc * R40, G = N(dt * g * m * S30), J = Ib - Ia - G;
      const u0 = PZ[f] * R30 / m; PZ[f] += J; gp[2].add(-(G));
      const jj = J * R30, um = u0 + 0.5 * jj / m, dK = um * jj, sb = mbc / mc, w = um * dtz * WVZ[f];
      const H = -(dK - (Q[b] - Q[a]) * w) - cr * R18;
      const Xb = N((sb * dK - Q[b] * w + hb * H) * S18);
      E[b] += Xb; E[a] += -cr - Xb; acc.flow.add(-(cr));
      if (this.damp) { CV[65]++; const p0 = PZ[f], p1 = N(p0 * (1 - this.damp)); PZ[f] = p1; acc.dp.add(p0 - p1); const dKd = 0.5 * (p1 * R30 * (p1 * R30) - p0 * R30 * (p0 * R30)) / m;
        const Xd = N(dKd * S18), Xbd = N(sb * dKd * S18); E[b] += Xbd; E[a] += Xd - Xbd; acc.dampE.add(Xd); }
    }
    for (let q = 0; q < SZ; q++) { pw[4].add(IZ[q]); pw[5].add(IZ[(nz - 1) * SZ + q]); }
  }
  exchange(dt) {
    const { nx, ny, nz, SZ, dx, dz, g, M, E, ST, XL, VL, UL, XH, VH, UH, ML, MH, LPH, KS, VS, PT, FV, XV, UZ, GZ, pamb, acc } = this; const dtz = dt / dz;
    for (let b = 0; b < nz * SZ; b++) {
      if (ST[b] !== FULL) continue;
      const kb = (b / SZ) | 0, top = kb === nz - 1, a = b + SZ, pb = PT[b];
      if (LPH[b] === 0 && (top ? this.lid !== 0 : true)) {
        const vv = VL[b], full = !top && ST[a] === FULL, share = full ? FV[a] : 1;
        const dP = pb - (full ? PT[a] + 0.5 * g * dz / vv : pamb);
        if (dP > 0 && share > 0) {
          let w = Math.sqrt(2 * dP * vv); const cs = Math.sqrt(1.3 * pb * vv); if (w > cs) { w = cs; CV[66]++; }
          const ub = top ? 0 : UZ[a]; if (ub > 0) { w -= ub; CV[67]++; }
          if (w > 0) {
            let dm = share * w * dtz / vv; const r = dP / pb, cap = ML[b] * (r < 0.5 ? r : 0.5); if (dm > cap) { dm = cap; CV[68]++; }
            if (full) { const cap2 = 0.25 * (M[a] * R40) * XV[a] * dP / PT[a]; if (dm > cap2) { dm = cap2; CV[69]++; } }
            const Dm = N(dm * S40), dmr = Dm * R40, De = N(dmr * (UL[b] + pb * vv + KS[b] + GZ[kb]) * S18);
            if (!top) { if (full) CV[70]++; else CV[71]++; M[b] -= Dm; M[a] += Dm; E[b] -= De; E[a] += De; }
            else if (this.lid === 1 && this.hasRet) { CV[72]++; const Dr = N(dmr * (this.hRet + KS[b] + GZ[kb]) * S18); E[b] += Dr - De; acc.lid.add(De - Dr); acc.lidM.add(Dm); }
            else { if (this.lid === 2) CV[73]++; else CV[74]++; M[b] -= Dm; E[b] -= De; acc.outM.add(Dm); acc.outE.add(De); }
          }
        }
      }
      if (top || !(g > 0) || ST[a] === EMPTY) continue;
      const vl = VL[b], vh = VH[a]; if (!(vl > vh * 1.02)) continue;
      const al = XL[b] * vl / VS[b], ah = XH[a] * vh / VS[a];
      let dV = this.slip * Math.sqrt(g * dx * (1 - vh / vl)) * dtz * al * ah;
      const capl = 0.25 * ML[b] * vl, caph = 0.25 * MH[a] * vh; CV[75]++; if (ST[a] === SHARED) CV[76]++; if (dV > capl) { dV = capl; CV[77]++; } if (dV > caph) { dV = caph; CV[78]++; }
      const Mu = N(dV / vl * S40), Md = N(dV / vh * S40);
      const Eu = N(Mu * R40 * (UL[b] + KS[b] + GZ[kb]) * S18), Ed = N(Md * R40 * (UH[a] + KS[a] + GZ[kb + 1]) * S18);
      M[b] += Md - Mu; M[a] += Mu - Md; E[b] += Ed - Eu; E[a] += Eu - Ed;
    }
  }
  conduct(dt) {
    const tau = this.heatRate * dt; if (!(tau > 0)) return;
    const { nx, ny, nz, SZ, dx, dy, dz, M, E, T, ST, SET, PHI, FL, FI, FV, XI, XV, KC, CC, HH, HQ, kIce, kLiq, kVap, cIce, cLiq, cVap, faceKind, faceT, acc } = this;
    const lim = this.heatLim, NC = this.NC;
    for (let c = 0; c < NC; c++) {
      HQ[c] = 0;
      if (ST[c] === EMPTY) { KC[c] = 0; CC[c] = 0; HH[c] = 0; continue; }
      const s = FL[c] + FI[c] + FV[c]; KC[c] = s > 0 ? (FL[c] * kLiq + FI[c] * kIce + FV[c] * kVap) / s : 0;
      CC[c] = M[c] * R40 * (XI[c] * cIce + XV[c] * cVap + (1 - XI[c] - XV[c]) * cLiq);
      HH[c] = ST[c] === FULL ? 1 : PHI[c];
    }
    const pair = (a, b, geo, da, db) => {
      const ka = KC[a], kb = KC[b]; if (!(ka > 0 && kb > 0 && geo > 0)) return;
      const dT = T[a] - T[b]; if (dT === 0) return;
      let q = tau * geo * dT / (da / ka + db / kb);
      const cap = lim * Math.abs(dT) * CC[a] * CC[b] / (CC[a] + CC[b]); CV[79]++; if (q > cap) { q = cap; CV[80]++; } else if (q < -cap) { q = -cap; CV[80]++; }
      const x = N(q * S18); HQ[a] -= x; HQ[b] += x;
    };
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const c = (k * ny + j) * nx + i; if (ST[c] === EMPTY) continue;
      if (i > 0 && ST[c - 1] !== EMPTY) pair(c - 1, c, (HH[c - 1] < HH[c] ? HH[c - 1] : HH[c]) / dx, 0.5 * dx, 0.5 * dx);
      if (j > 0 && ST[c - nx] !== EMPTY) pair(c - nx, c, (HH[c - nx] < HH[c] ? HH[c - nx] : HH[c]) / dy, 0.5 * dy, 0.5 * dy);
      if (k > 0 && ST[c - SZ] === FULL && (ST[c] === FULL || SET[c])) { if (ST[c] !== FULL) CV[82]++; } if (k > 0 && ST[c - SZ] === FULL && (ST[c] === FULL || SET[c])) pair(c - SZ, c, 1 / dz, 0.5 * dz, 0.5 * HH[c] * dz);
    }
    const touch = (s, c, geo, d) => {
      const kc = KC[c]; if (!(kc > 0 && geo > 0 && d > 0)) return;
      const dT = faceT[s] - T[c]; if (dT === 0) return;
      let q = tau * geo * kc * dT / d;
      const cap = lim * Math.abs(dT) * CC[c]; CV[FACE0 + s]++; if (q > cap) { q = cap; CV[81]++; } else if (q < -cap) { q = -cap; CV[81]++; }
      const x = N(q * S18); HQ[c] += x; acc.face[s].add(x);
    };
    if (faceKind[0] || faceKind[1]) for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
      const r = (k * ny + j) * nx;
      if (faceKind[0] && ST[r] !== EMPTY) touch(0, r, HH[r] / dx, 0.5 * dx);
      if (faceKind[1] && ST[r + nx - 1] !== EMPTY) touch(1, r + nx - 1, HH[r + nx - 1] / dx, 0.5 * dx);
    }
    if (faceKind[2] || faceKind[3]) for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) {
      const a = k * SZ + i, b = a + (ny - 1) * nx;
      if (faceKind[2] && ST[a] !== EMPTY) touch(2, a, HH[a] / dy, 0.5 * dy);
      if (faceKind[3] && ST[b] !== EMPTY) touch(3, b, HH[b] / dy, 0.5 * dy);
    }
    if (faceKind[4]) for (let q = 0; q < SZ; q++) if (ST[q] !== EMPTY) touch(4, q, (ST[q] === FULL || SET[q] ? 1 : HH[q]) / dz, 0.5 * HH[q] * dz);
    if (faceKind[5]) for (let q = 0; q < SZ; q++) { const c = this.surface(q); if (c >= 0) touch(5, c, 1 / dz, 0.5 * HH[c] * dz); }
    for (let c = 0; c < NC; c++) if (HQ[c] !== 0) E[c] += HQ[c];
  }
  surface(q) {
    const { nz, SZ, ST, FL, FI, surfMin } = this; const t = (nz - 1) * SZ + q;
    if (ST[t] === FULL) { CV[83]++; return t; }
    for (let c = t; c >= 0; c -= SZ) if (ST[c] !== EMPTY && FL[c] + FI[c] >= surfMin) { CV[84]++; return c; }
    CV[85]++; return -1;
  }
  guardsStep() {
    const { M, E, T, ST, cG, guardHot, guardCold, acc } = this; if (!(guardHot > 0 || guardCold > 0)) return;
    for (let c = 0; c < M.length; c++) if (ST[c] !== EMPTY) { const t = T[c];
      const q = guardHot > 0 && t > guardHot ? M[c] * R40 * cG * (guardHot - t) : guardCold > 0 && t < guardCold ? M[c] * R40 * cG * (guardCold - t) : 0;
      if (q !== 0) { if (q < 0) CV[86]++; else CV[87]++; const x = N(q * S18); E[c] += x; acc.guard.add(x); this.guards++; } }
  }
  init() { this.velocities(); this.readAll(); this.velocities(); }
  step(dt) {
    this.velocities(); this.transport(dt); this.velocities(); this.readAll(); this.kick(dt); this.exchange(dt); if (this.heatRate > 0) this.conduct(dt); this.guardsStep();
    this.time += dt; this.ticks++; this.bad = BAD.n;
  }
  dtNow() { const cm = this.sig > this.sfloor ? this.sig : this.sfloor; return this.cfl / (cm * this.kk); }
  // a pool: water at T under the medium, every column filled to the height h, at rest on its weight
  pool(T, h) {
    const { nx, ny, nz, SZ, dz, g, pamb, M, E, ST, VS, WD, GZ, ph } = this; const O = this.OUT;
    if (ph.tp(T, pamb) < 0) throw new Error('no state at the pool temperature and the medium pressure'); const tv = O[2], tu = ph.tph - pamb * O[2];
    const hh = h < 0 ? 0 : h > nz * dz ? nz * dz : h; let ks = Math.floor(hh / dz); if (ks > nz - 1) ks = nz - 1; const phi = hh / dz - ks;
    const cm = new Float64Array(nz), ce = new Float64Array(nz), cs = new Uint8Array(nz); let pAbove = pamb, mAbove = 0, wAbove = 1;
    for (let k = nz - 1; k >= 0; k--) {
      if (k > ks || (k === ks && phi < 1e-6)) { if (k === ks) CV[88]++; cm[k] = 0; ce[k] = 0; cs[k] = EMPTY; continue; }
      if (k === ks && phi < 1 - 1e-6) { CV[89]++; const m = phi / tv; cm[k] = N(m * S40); ce[k] = N(m * (tu + pamb * tv + GZ[k]) * S18); cs[k] = SHARED; mAbove = m; wAbove = 1; pAbove = pamb; continue; }
      let p = pAbove + g * dz * (0.5 / tv + wAbove * mAbove), v = tv, u = tu;
      for (let it = 0; it < 4; it++) { if (ph.tp(T, p) < 0) throw new Error('the pool leaves the sheet'); v = O[2]; u = ph.tph - p * O[2]; if (it < 3) p = pAbove + g * dz * (0.5 / v + wAbove * mAbove); }
      const m = 1 / v; cm[k] = N(m * S40); ce[k] = N(m * (u + GZ[k]) * S18); cs[k] = FULL; pAbove = p; mAbove = m; wAbove = 0.5;
    }
    for (let k = 0; k < nz; k++) for (let q = 0; q < SZ; q++) { const c = k * SZ + q; M[c] = cm[k]; E[c] = ce[k]; ST[c] = cs[k]; VS[c] = tv; WD[c] = cs[k] === FULL ? 0.5 : 1; }
    this.PX.fill(0); this.PY.fill(0); this.PZ.fill(0); this.ELV.fill(-1); this.ELP.fill(-1);
    this.init(); this.rebase();
  }
  settle(dt, steps, damp = 0.05) {
    this.hold = true; this.damp = damp;
    for (let n = 0; n < steps; n++) this.step(dt);
    this.hold = false; this.damp = 0; const tp = this.acc.tp;
    for (let f = 0; f < this.PX.length; f++) { tp[0].add(this.PX[f]); this.PX[f] = 0; } for (let f = 0; f < this.PY.length; f++) { tp[1].add(this.PY[f]); this.PY[f] = 0; } for (let f = 0; f < this.PZ.length; f++) { tp[2].add(this.PZ[f]); this.PZ[f] = 0; }
    this.velocities();
  }
  // the books: each of the five numbers is 0 when the integers close
  sums() { let m = 0n, e = 0n, px = 0n, py = 0n, pz = 0n, nf = 0n; for (const x of this.M) m += BigInt(x); for (const x of this.E) e += BigInt(x); for (const x of this.PX) px += BigInt(x); for (const x of this.PY) py += BigInt(x); for (const x of this.PZ) pz += BigInt(x); for (const s of this.ST) if (s === FULL) nf++; return { m, e, px, py, pz, nf }; }
  rebase() { const a = this.acc; for (const k of Object.keys(a)) { if (Array.isArray(a[k])) for (const x of a[k]) x.zero(); else a[k].zero(); }
    const s = this.sums(); this.base = { m: s.m, e: s.e + BigInt(this.QV) * s.nf, px: s.px, py: s.py, pz: s.pz }; }
  // the books: each of the five numbers is 0 when the integers close
  books() {
    const s = this.sums(), a = this.acc, b = this.base, f = a.face;
    return {
      mass: s.m + a.outM.v + a.lostM.v - b.m,
      energy: s.e + BigInt(this.QV) * s.nf - b.e - (a.flow.v + a.ext.v + a.vdp.v + a.guard.v + f[0].v + f[1].v + f[2].v + f[3].v + f[4].v + f[5].v - a.lid.v - a.outE.v - a.lostE.v + a.dampE.v),
      px: s.px - b.px - (a.gp[0].v + a.pw[0].v - a.pw[1].v - a.aw[0].v - a.tp[0].v),
      py: s.py - b.py - (a.gp[1].v + a.pw[2].v - a.pw[3].v - a.aw[1].v - a.tp[1].v),
      pz: s.pz - b.pz - (a.gp[2].v + a.pw[4].v - a.pw[5].v - a.aw[2].v - a.tp[2].v - a.dp.v),
    };
  }
  // FNV-1a 64 over the stores, the states, the words a tick hands the next, the accounts and the scalars
  digest() {
    const { NC, M, E, PX, PY, PZ, ST, SET, ELV, ELP, PHI, VS, VW, T, acc } = this;
    const buf = new ArrayBuffer(8), dv = new DataView(buf), by = new Uint8Array(buf); let hl = 0x84222325, hh = 0xcbf29ce4;
    // h <- (h xor byte) * 0x100000001b3 mod 2^64, in two halves of 32 bits
    const eat = (n) => { for (let i = 0; i < n; i++) { hl = (hl ^ by[i]) >>> 0; const lo = (hl & 0xffff) * 0x1b3, mid = (hl >>> 16) * 0x1b3 + (lo >>> 16); const nl = ((mid & 0xffff) << 16 | (lo & 0xffff)) >>> 0;
      hh = (Math.imul(hh, 0x1b3) + (mid >>> 16) + ((hl << 8) >>> 0)) >>> 0; hl = nl; } };
    const i64 = (x) => { dv.setBigInt64(0, BigInt(x), true); eat(8); }, f64 = (x) => { dv.setFloat64(0, x, true); eat(8); }, i32 = (x) => { dv.setInt32(0, x, true); eat(4); }, u8 = (x) => { by[0] = x; eat(1); };
    const big = (a) => { const v = a.v; dv.setBigUint64(0, BigInt.asUintN(64, v), true); eat(8); dv.setBigInt64(0, BigInt.asIntN(64, v >> 64n), true); eat(8); };
    for (let c = 0; c < NC; c++) i64(M[c]); for (let c = 0; c < NC; c++) i64(E[c]);
    for (const x of PX) i64(x); for (const x of PY) i64(x); for (const x of PZ) i64(x);
    for (let c = 0; c < NC; c++) u8(ST[c]); for (let c = 0; c < NC; c++) u8(SET[c]);
    for (let c = 0; c < NC; c++) i32(ELV[c]); for (let c = 0; c < NC; c++) i32(ELP[c]);
    for (let c = 0; c < NC; c++) f64(PHI[c]); for (let c = 0; c < NC; c++) f64(VS[c]); for (let c = 0; c < NC; c++) f64(VW[c]); for (let c = 0; c < NC; c++) f64(T[c]);
    for (const a of [acc.outM, acc.lostM, acc.lidM, acc.flow, acc.ext, acc.vdp, acc.guard, ...acc.face, acc.lid, acc.outE, acc.lostE, acc.dampE, ...acc.pw, ...acc.aw, ...acc.gp, ...acc.tp, acc.dp]) big(a);
    f64(this.time); i64(this.ticks); f64(this.pamb); f64(this.g); f64(this.gx); f64(this.gy); i64(this.QV); i64(this.off); i64(this.guards); i64(this.isoFail); i64(this.bad); f64(this.sig);
    return (BigInt(hh) << 32n) | BigInt(hl);
  }
  count() { const n = [0, 0, 0]; for (const s of this.ST) n[s]++; return n; }
}
