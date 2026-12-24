// Scratch (not for the repository): the cube engine under the page's controls.
// The page gives a temperature, a pressure, a gravity and a tilt; the engine follows them at declared rates:
//   the pressure medium moves toward the slider by at most PRATE decades a second;
//   heat comes in and goes out through the cube's six faces: a face is insulated or held at a temperature, and the
//   temperature slider is the temperature of the held ones (which faces are held is the page's choice: all six, the
//   top, the floor, one wall, none); heat is conducted on a clock RHEAT times faster than the waves';
//   (faces: 'bath' is the rule this took the place of: every cell trades heat with a bath at the slider's temperature,
//   with the time constant TAU, wherever the cell is in the cube);
//   gravity and tilt act at once (the work they do is booked as the outside's);
//   the lid lets no water through; steam pressing on it above the medium's pressure is condensed there and falls back
//   (reflux: false lets that steam out instead, and above the critical pressure the fluid leaves either way).
// The tick follows the fastest signal among the cells (sound, stiffened by the squeeze term, plus the flow), with a floor
// of 300 m/s: the long-wave speed sqrt(g H) of a full cube at the gravity slider's top (3 G) is 249 m/s.
import { Flow3, pool, settle, sheet, A24, EMPTY, UNDER, FULL } from './flow3.mjs';
export const ATM = 101325, G0 = 9.80665, PRATE = 0.2, TAU = 15, PTOP = 6.0e4 * ATM, PBOT = 1e-3 * ATM, TLO = 205, THI = 690, TILTMAX = 60, SEEDTAU = 4;
// Heat's clock: seconds of heat's time in a second of the cube's. An ice sheet under a top face 60 K below melting is
// sqrt(2 k dT t / (rho L)) thick after the time t: 1,052 m of water at its melting point freeze through in 48,000 years,
// which is 76 seconds of the cube at 2e10 (634 years a second). At 27 cells a side that rate is 0.85 of the most the
// step's limit lets through between two cells of ice, so the three grids conduct alike.
export const RHEAT = 2.0e10;
// for the page's zoom: a mole of water in kg, the kelvins a phase's heat is read over (row), and the top of the scan for the vapour's line
export const M_WATER = 0.0180153, DT_ROW = 10, P_CRIT_SCAN = 21.9e6;
// which faces the slider holds: sides 0 x-, 1 x+, 2 y-, 3 y+, 4 the floor, 5 the top (the coarse clock's numbering)
export const HELD = { all: [1, 1, 1, 1, 1, 1], top: [0, 0, 0, 0, 0, 1], floor: [0, 0, 0, 0, 1, 0], wall: [1, 0, 0, 0, 0, 0], none: [0, 0, 0, 0, 0, 0] };
export const SIDES = ['wall x-', 'wall x+', 'wall y-', 'wall y+', 'floor', 'top'];
export class Cube {
  constructor(n = 27, o = {}) {
    this.n = n; const dx = 27 * A24 / n, dz = dx * 4 / 3; this.dx = dx; this.dz = dz;
    const { faces = 'all', heatRate = RHEAT, ...fo } = o; this.faces0 = faces; this.heatRate = heatRate;
    this.F = new Flow3(n, n, n, dx, dx, dz, { pamb: ATM, openTop: true, lid: true, reflux: true, scan: true, guardHot: 780, guardCold: 208, ...fo });
    this.k = Math.sqrt(2 / dx ** 2 + 1 / dz ** 2); this.cfl = 0.45; this.push = [0, 0, 0]; this.ticks = 0; this.seeds = [];
    this.reset(300);
  }
  reset(T = 300, fill = 0.5) {
    const F = this.F, H = this.n * this.dz;
    F.pamb = ATM; F.g = G0; F.gx = 0; F.gy = 0; F.bathT = 0; F.heatRate = 0;
    F.faceKind.fill(0); F.faceT.fill(0); F.wall.fill(0); F.facePow.fill(0); this.heat0 = [0, 0, 0, 0, 0, 0];
    for (const k of Object.keys(F.book)) F.book[k] = 0; F.off = 0; F.isoFail = 0;
    pool(F, T, () => fill * H);
    this.dt = this.cfl / (1700 * this.k); settle(F, this.dt, 300); F.time = 0; F.steps = 0;
    this.ctl = { T, p: ATM, g: G0, tx: 0, ty: 0, faces: this.faces0 }; F.bathTau = TAU; this.hold();
    this.m0 = F.totals().m; this.I0 = F.kept(); this.B0 = F.booked(); this.push = [0, 0, 0]; this.seeds = [];
  }
  // the page's sliders: kelvin, atmospheres, Earth gravities, degrees
  set({ tempK, pressAtm, gravG, tiltXDeg, tiltYDeg, faces, heatRate }) {
    const c = this.ctl;
    if (faces !== undefined && (faces === 'bath' || HELD[faces])) c.faces = faces;
    if (heatRate !== undefined && heatRate >= 0) this.heatRate = heatRate;
    if (tempK !== undefined) c.T = Math.min(THI, Math.max(TLO, tempK));
    if (pressAtm !== undefined) c.p = Math.min(PTOP, Math.max(PBOT, pressAtm * ATM));
    if (gravG !== undefined) c.g = Math.max(0, gravG) * G0;
    if (tiltXDeg !== undefined) c.tx = Math.min(TILTMAX, Math.max(-TILTMAX, tiltXDeg)) * Math.PI / 180;
    if (tiltYDeg !== undefined) c.ty = Math.min(TILTMAX, Math.max(-TILTMAX, tiltYDeg)) * Math.PI / 180;
  }
  // the faces as the controls have them: the held ones at the slider's temperature, the others insulated
  hold() {
    const F = this.F, c = this.ctl;
    if (c.faces === 'bath') { F.bathT = c.T; F.heatRate = 0; F.faceKind.fill(0); return; }
    F.bathT = 0; F.heatRate = this.heatRate; const h = HELD[c.faces];
    // heat0: each face's heat when it was last switched between held and insulated (faceStats counts `since` from there)
    for (let s = 0; s < 6; s++) { if (F.faceKind[s] !== h[s]) this.heat0[s] = this.faceHeat(s); F.faceKind[s] = h[s]; F.faceT[s] = h[s] ? c.T : 0; }
  }
  // the heat that has come into the water through a face since the start. The lid's condenser is at the top face: the
  // heat it takes from the steam it turns back is in the top face's number.
  faceHeat(s) { return this.F.wall[s] - (s === 5 ? this.F.book.lid : 0); }
  // a shove: metres a second squared along x, y and up, dying away over about a second and a half
  shove(ax, ay, az = 0) { this.push[0] += ax; this.push[1] += ay; this.push[2] += az; }
  tick() {
    const F = this.F, c = this.ctl, dt = this.dt;
    if (F.pamb !== c.p) { const want = Math.log10(c.p / F.pamb), lim = PRATE * dt; F.setPamb(Math.abs(want) <= lim ? c.p : F.pamb * Math.pow(10, Math.sign(want) * lim)); }
    this.hold();
    const gz = c.g * Math.cos(c.tx) * Math.cos(c.ty) - this.push[2]; F.setG(gz > 0 ? gz : 0);
    F.gx = c.g * Math.sin(c.tx) + this.push[0]; F.gy = -c.g * Math.cos(c.tx) * Math.sin(c.ty) + this.push[1];
    if (this.seeds.length) { this.lines(); this.chill(dt); }
    F.step(dt); this.ticks++;
    const d = Math.exp(-dt / 1.5); this.push[0] *= d; this.push[1] *= d; this.push[2] *= d;
    const cm = F.sig > 300 ? F.sig : 300; this.dt = this.cfl / (cm * this.k);
  }
  // Where the medium's isobar crosses water's lines: the temperature at which steam meets the dense phase (not a number
  // above the critical pressure), the one at which ice meets the liquid, and the heat of that melting, a mass. Below the
  // pressure of the point where ice, water and steam meet no isobar holds ice beside the liquid; there the melting
  // temperature and heat are that point's own. Found again when the medium's pressure has moved. Call between ticks.
  scan(p) {
    let tb = NaN, tm = NaN, lm = 0; const B = sheet.bounds, { EK, EA, EB, OUT } = sheet;
    for (let i = 0; i <= 512; i++) {
      const e = sheet.readPH(p, B.hmin + (B.hmax - B.hmin) * i / 512, -1); if (e < 0 || EK[e] !== 1) continue; const a = EA[e], b = EB[e];
      if (a === 0) tb = OUT[0];
      else if ((a === 1 && b >= 2) || (b === 1 && a >= 2)) { tm = OUT[0]; lm = Math.abs((OUT[12] + p * OUT[9]) - (OUT[11] + p * OUT[8])); }
    }
    return { tb, tm, lm };
  }
  // Water's heat row at a pressure, for the page's zoom (the kernel's clock takes such a row: CLOCK.md B7). From the
  // sheet: the temperature at which ice meets the liquid there, which ice it is (the sheet's number of the phase), the
  // heat of melting, each of the two's density at that point and its heat to warm it one kelvin (read over DT_ROW
  // kelvins on its own side of the melting point; where the sheet holds another phase that near, over a shorter
  // stretch; with none, this engine's own constant). `law` is the row as the clock takes it: the ice's and the
  // liquid's heat spread (this engine's conduction over the density and that heat, in 1e-8 m2/s), the heat of
  // melting, the two heats (kJ/mol and kJ/mol/K) and the melting temperature. null where the isobar holds no ice
  // beside the liquid.
  row(p) {
    const B = sheet.bounds, { EK, EA, EB, OUT } = sheet, F = this.F; let got = null;
    for (let i = 0; i <= 512; i++) {
      const e = sheet.readPH(p, B.hmin + (B.hmax - B.hmin) * i / 512, -1); if (e < 0 || EK[e] !== 1) continue; const a = EA[e], b = EB[e];
      if (!((a === 1 && b >= 2) || (b === 1 && a >= 2))) continue;
      const h0 = OUT[11] + p * OUT[8], h1 = OUT[12] + p * OUT[9], liq0 = h0 > h1;        // the liquid is the one that holds more heat
      got = { tm: OUT[0], ice: a === 1 ? b : a, lm: Math.abs(h1 - h0), hs: liq0 ? h1 : h0, hl: liq0 ? h0 : h1, rhoS: 1 / (liq0 ? OUT[9] : OUT[8]), rhoL: 1 / (liq0 ? OUT[8] : OUT[9]) };
    }
    if (!got) return null;
    const heat = (sign, phase, h0, c0) => { for (const dT of [DT_ROW, 0.5 * DT_ROW, 0.2 * DT_ROW]) { const q = sheet.stateTP(got.tm + sign * dT, p); if (q && EK[q.e] === 0 && EA[q.e] === phase) return sign * (q.h - h0) / dT; } return c0; };
    got.cs = heat(-1, got.ice, got.hs, F.cIce); got.cl = heat(1, 1, got.hl, F.cLiq);
    got.law = [1e8 * F.kIce / (got.rhoS * got.cs), 1e8 * F.kLiq / (got.rhoL * got.cl), got.lm * M_WATER / 1000, got.cs * M_WATER / 1000, got.cl * M_WATER / 1000, got.tm];
    return got;
  }
  // The pressure of water's vapour over water or ice at a temperature, from the sheet: the isobars from PBOT to the
  // critical pressure are scanned once for the temperature at which steam meets the dense phase, and the answer is
  // read between them (straight in 1/T and the pressure's logarithm, and on the same line below the lowest).
  vapour(T) {
    if (!this.vapLine) { const L = []; for (let i = 0; i <= 56; i++) { const p = PBOT * Math.pow(P_CRIT_SCAN / PBOT, i / 56), tb = this.scan(p).tb; if (tb === tb && (!L.length || tb > L[L.length - 1][0])) L.push([tb, Math.log(p)]); } this.vapLine = L; }
    const L = this.vapLine; if (L.length < 2) return NaN;
    let i = 1; while (i < L.length - 1 && T > L[i][0]) i++;
    const [t0, y0] = L[i - 1], [t1, y1] = L[i];
    return Math.exp(y0 + (y1 - y0) * (1 / T - 1 / t0) / (1 / t1 - 1 / t0));
  }
  lines() {
    const F = this.F;
    if (this.lineP !== F.pamb) {
      this.lineP = F.pamb; let { tb, tm, lm } = this.scan(F.pamb); const PT = sheet.S.triples['Ih-L-V'];
      if (!(tm === tm) && F.pamb <= PT[1]) { if (!this.atTriple) this.atTriple = this.scan(PT[1] * 1.0005); tm = PT[0]; lm = this.atTriple.lm; }
      this.tBoil = tb; this.tMelt = tm; this.latMelt = lm;
    }
    return this;
  }
  // The page's ice seed. In this engine ice needs no seed (water is whatever the sheet says its totals are), so the button
  // takes heat out of a patch of the pool's surface: enough to bring its two top cells of water to the melting point and
  // freeze half of them, taken over SEEDTAU seconds from whichever cells are then the top of the water there. No cell is
  // cooled more than two kelvin below melting. The top face's book takes the heat (the bath's, under faces: 'bath').
  // Returns the columns seeded.
  seed(xn, yn) {
    const F = this.F, n = this.n; this.lines(); if (!(this.tMelt === this.tMelt)) return 0;
    const ci = Math.min(n - 1, Math.max(0, Math.floor(xn * n))), cj = Math.min(n - 1, Math.max(0, Math.floor(yn * n))), r = Math.max(1, Math.round(n / 9)); let done = 0;
    for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
      if (i < 0 || j < 0 || i >= n || j >= n || (i - ci) ** 2 + (j - cj) ** 2 > r * r) continue;
      let left = 2, q = 0;
      for (let k = n - 1; k >= 0 && left > 0; k--) {
        const c = (k * n + j) * n + i; if (F.ST[c] === EMPTY || F.FL[c] + F.FI[c] < 0.05) continue; left--;   // steam and spray above the pool are passed over
        if (F.XI[c] > 0.4 || F.T[c] < this.tMelt - 1) continue;
        const dT = F.T[c] - this.tMelt; q += F.M[c] * (0.5 * this.latMelt + (dT > 0 ? 4186 * dT : 0));
      }
      if (q > 0) { this.seeds.push({ col: j * n + i, left: q, rate: q / SEEDTAU, idle: 0 }); done++; }
    }
    return done;
  }
  // one tick of the seeds' heat
  chill(dt) {
    const F = this.F, n = this.n, SZ = n * n; let w = 0;
    for (const sd of this.seeds) {
      let dq = sd.rate * dt; if (dq > sd.left) dq = sd.left; let took = false;
      for (let k = n - 1, seen = 0; k >= 0 && seen < 2; k--) {
        const c = k * SZ + sd.col; if (F.ST[c] === EMPTY || F.FL[c] + F.FI[c] < 0.05) continue; seen++;
        if (F.XI[c] > 0.9 || F.T[c] < this.tMelt - 2) continue;
        F.E[c] -= dq; if (F.heatRate > 0) { F.wall[5] -= dq; F.book.faces -= dq; } else F.book.bath -= dq; sd.left -= dq; took = true; break;
      }
      sd.idle = took ? 0 : sd.idle + dt;
      if (sd.left > 1e-9 * sd.rate && sd.idle < 10) this.seeds[w++] = sd;     // a seed that finds no cell to cool for ten seconds is dropped
    }
    this.seeds.length = w;
  }
  // run for a span of the cube's time, or until the wall-clock budget is spent
  advance(seconds, budgetMs = Infinity) { const F = this.F, t1 = F.time + seconds, w0 = performance.now(); let n = 0; while (F.time < t1) { this.tick(); n++; if (budgetMs < Infinity && performance.now() - w0 > budgetMs) break; if (F.off > 0) break; } return n; }
  // each face: held or not and at what temperature, the heat coming into the water through it (pow: watts of the cube's
  // time; heat: joules since the start; since: joules since the face was last switched between held and insulated), and
  // the mean temperature of the water that touches it (not a number where none does).
  faceStats() {
    const F = this.F, { nx, ny, nz, SZ, T, ST, HH } = F, out = []; const tw = [0, 0, 0, 0, 0, 0], ww = [0, 0, 0, 0, 0, 0];
    const add = (s, c, w) => { if (c >= 0 && ST[c] !== EMPTY && w > 0) { tw[s] += w * T[c]; ww[s] += w; } };
    const h = (c) => ST[c] === FULL ? 1 : F.PHI[c];
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) { const r = (k * ny + j) * nx; add(0, r, h(r)); add(1, r + nx - 1, h(r + nx - 1)); }
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const a = k * SZ + i, b = a + (ny - 1) * nx; add(2, a, h(a)); add(3, b, h(b)); }
    for (let q = 0; q < SZ; q++) { add(4, q, 1); add(5, F.surface(q), 1); }
    for (let s = 0; s < 6; s++) { const q = this.faceHeat(s); out.push({ kind: F.faceKind[s], T: F.faceT[s], pow: F.facePow[s], heat: q, since: q - this.heat0[s], water: ww[s] > 0 ? tw[s] / ww[s] : NaN }); }
    return out;
  }
  stats() {
    const F = this.F, { M, T, XV, XI, FI, ST, V } = F; let tm = 0, mm = 0, mi = 0, mv = 0, vi = 0, tmin = 1e9, tmax = 0, n = [0, 0, 0];
    for (let q = 0; q < M.length; q++) { n[ST[q]]++; if (ST[q] === EMPTY) continue; const m = M[q]; mm += m; tm += m * T[q]; mi += m * XI[q]; mv += m * XV[q]; vi += FI[q] * V; if (T[q] < tmin) tmin = T[q]; if (T[q] > tmax) tmax = T[q]; }
    return { time: F.time, ticks: this.ticks, dt: this.dt, n: this.n, g: F.g, iceVol: vi, steamMass: mv, p: F.pamb, pSet: this.ctl.p, tSet: this.ctl.T, tMean: tm / (mm || 1), tMin: tmin, tMax: tmax, mass: mm, left: mm / this.m0, ice: mi / (mm || 1), vapour: mv / (mm || 1), rhoIce: vi > 0 ? mi / vi : 0,
      out: F.book.outM / this.m0, lid: F.book.lidM / this.m0, lidHeat: F.book.lid, faces: this.faceStats(), facesSet: this.ctl.faces, heatRate: F.heatRate, gap: (F.kept() - this.I0) - (F.booked() - this.B0), off: F.off, isoFail: F.isoFail, guards: F.guards, guardHeat: F.book.bath, cmax: F.cmax, pMax: F.pmaxNow, cells: n };
  }
}
