// The cube on the kernel: the water cube page's controls on the kernel's flow (engine/kernel/kernel_s5f.wasm, its
// brief engine/kernel/briefs/FLOW.md). The water is the module's. Every change to it is one of the module's calls,
// and what the page reads it reads in the module's own memory, where the brief says each array stands (B1, B2).
// The page gives a temperature, a pressure, a gravity and a tilt; this file turns them into calls at declared rates:
//   the pressure medium moves toward the slider by at most PRATE decades a second of the cube's time (f_medium);
//   heat comes in and goes out through the cube's six faces: a face is insulated or held at a temperature, and the
//   temperature slider is the temperature of the held ones (f_face); heat is conducted on a clock RHEAT times faster
//   than the waves' (f_heat);
//   gravity and tilt act at once (f_pull, f_push), and so does a shove, which dies away over about a second and a half;
//   the lid lets no water through: steam pressing on it above the medium's pressure is condensed there and falls back
//   (the module's lid 1, which f_begin sets).
// A tick is the module's own (f_ticks(1): its step follows the fastest signal among the composites, with a floor).
export const ATM = 101325, G0 = 9.80665, PRATE = 0.2, PTOP = 6.0e4 * ATM, PBOT = 1e-3 * ATM, TLO = 205, THI = 690, TILTMAX = 60;
// Heat's clock: seconds of heat's time in a second of the cube's (the flow's scenes run at this rate: FLOW.md B13).
export const RHEAT = 2.0e10;
// the guards the flow's scenes run under: a composite that passes 780 K or 208 K is held there, and the heat is booked apart
export const GUARD_HOT = 780.0, GUARD_COLD = 208.0;
// for the page's zoom: a mole of water in kg, the kelvins a phase's heat is read over (row), and the top of the scan for the vapour's line
export const M_WATER = 0.0180153, DT_ROW = 10, P_CRIT_SCAN = 21.9e6;
// which faces the slider holds: sides 0 x-, 1 x+, 2 y-, 3 y+, 4 the floor, 5 the top (the flow's numbering)
export const HELD = { all: [1, 1, 1, 1, 1, 1], top: [0, 0, 0, 0, 0, 1], floor: [0, 0, 0, 0, 1, 0], wall: [1, 0, 0, 0, 0, 0], none: [0, 0, 0, 0, 0, 0] };
export const SIDES = ['wall x-', 'wall x+', 'wall y-', 'wall y+', 'floor', 'top'];
export const EMPTY = 0, UNDER = 1, FULL = 2;
// the edge of a composite of level 24, as the flow's scripts write it (engine/kernel/scripts5f.mjs): 58.47 m
export const A24 = 94143178827.0 * 6.210328e-10;
// a push under this is no push (m/s2): the shove's tail is cut here, so that a still cube is told nothing
export const PUSH_END = 1e-4;
// the kernel's units: a composite's mass is kept in 2^-40 kg for each cubic metre, its energy and the accounts of
// energy in 2^-18 J for each cubic metre (FLOW.md B0)
const R40 = 2 ** -40, R18 = 2 ** -18, W32 = 4294967296, W64 = W32 * W32;
// the flow's constants the zoom's row is told (FLOW.md B0): the conduction of ice and of the liquid, W/m/K, and their heat, J/kg/K
const K_ICE = 2.2, K_LIQ = 0.6, C_ICE = 2100.0, C_LIQ = 4186.0;
// where the flow keeps its arrays, in bytes from f_base() (FLOW.md B1): 53 arrays of 8 bytes an entry, then two of
// 4 bytes, then five of one byte
const A_FIRST = 0x10000, A_STEP = 0x28000, BYTES_AT = 0x880000, BYTE_STEP = 0x5000;
const ARRAYS = ['M', 'E', 'PX', 'PY', 'PZ', 'UX', 'UY', 'UZ', 'FMX', 'FMY', 'FMZ', 'FEX', 'FEY', 'FEZ', 'DPX', 'DPY', 'DPZ', 'WVX', 'WVY', 'WVZ', 'CRX', 'CRY', 'CRZ', 'TH', 'P', 'PT', 'PL', 'Q', 'T', 'VS',
  'PHI', 'VW', 'KS', 'FL', 'FI', 'FV', 'XV', 'XI', 'XL', 'VL', 'UL', 'XH', 'VH', 'UH', 'ML', 'MH', 'KC', 'CC', 'HH', 'HQ', 'IX', 'IY', 'IZ'];
const BYTE_ARRAYS = ['ST', 'ST0', 'SET', 'ICE', 'LPH'];
// the accounts the page reads (FLOW.md B2)
const ACC = { outM: 0, lostM: 1, lidM: 2, guard: 6, face: 7, lid: 13 };
// the words of the flow the page reads and no call returns (FLOW.md B2), in bytes from f_base()
const W_PAMB = 72, W_G = 80, W_GX = 88, W_GY = 96, W_SIG = 160, W_C2MAX = 168, W_PMAX = 176, W_OFFC = 44;

// X: the module's exports, with the sheet booted (p_boot). One cube at a time lives in a module.
export class Cube {
  constructor(X, n = 15, o = {}) {
    this.X = X; this.n = n; const dx = 27.0 * A24 / n, dz = dx * 4.0 / 3.0; this.dx = dx; this.dz = dz; this.V = dx * dx * dz;
    const { faces = 'all', heatRate = RHEAT, log = null } = o; this.faces0 = faces; this.heatRate = heatRate; this.log = log;
    this.push = [0, 0, 0]; this.ticks = 0; this.vapLine = null; this.lineP = -1; this.atTriple = null; this.triple = o.triple || null;
    this.reset(300);
  }
  // one of the module's calls that change the water; a refusal stops the page's engine with the call's name and code
  call(name, ...a) {
    const r = this.X[name](...a);
    if (this.log) this.log.push([name, ...a]);
    if (r < 0) throw new Error(`the kernel refused ${name}(${a.join(', ')}) with code ${this.X.f_why()}`);
    return r;
  }
  // the module's memory as the page reads it. The views are taken again after a reset: f_begin lays the same box, and
  // the memory never grows, but a view is of one size of box.
  views() {
    const X = this.X, n = this.n, NC = n * n * n, buf = X.memory.buffer, base = X.f_base(), F = {};
    for (const nm of ['T', 'PT', 'PHI', 'FL', 'FI', 'FV', 'XV', 'XI']) F[nm] = new Float64Array(buf, base + A_FIRST + ARRAYS.indexOf(nm) * A_STEP, NC);
    for (const nm of ['ST', 'SET', 'ICE']) F[nm] = new Uint8Array(buf, base + BYTES_AT + BYTE_ARRAYS.indexOf(nm) * BYTE_STEP, NC);
    this.m32 = new Uint32Array(buf, base + A_FIRST + ARRAYS.indexOf('M') * A_STEP, 2 * NC);
    this.words = new DataView(buf, base, 0x10000);
    F.M = new Float64Array(NC);           // each composite's mass in kg, filled by sync()
    F.V = this.V; F.nx = n; F.ny = n; F.nz = n; F.dz = this.dz;
    this.F = F;
  }
  // an account of the flow as a number (two 64-bit words, the low one first)
  acc(i) { const X = this.X; return Number(X.f_acc(i, 1)) * W64 + Number(BigInt.asUintN(64, X.f_acc(i, 0))); }
  ledger(i) { const X = this.X; return Number(X.f_book(i, 1)) * W64 + Number(BigInt.asUintN(64, X.f_book(i, 0))); }
  // what the page reads that a tick changes: each composite's mass in kg, the time and the counts
  sync() {
    const F = this.F, X = this.X, m = this.m32, M = F.M, k = R40 * this.V;
    let neg = 0;
    for (let c = 0, q = 0; c < M.length; c++, q += 2) { M[c] = (m[q] + m[q + 1] * W32) * k; if (m[q + 1] >= 0x80000000) neg++; }
    F.neg = neg;   // composites whose mass, a signed 64-bit integer, reads under 0: the state is no longer water's
    F.time = X.f_time(); F.off = Number(X.f_count(1)); F.guards = Number(X.f_count(2)); F.isoFail = Number(X.f_count(3)); F.bad = Number(X.f_count(4));
    F.pamb = this.pamb; F.g = this.gz; F.lastOff = this.words.getInt32(W_OFFC, true);
    return F;
  }
  reset(T = 300, fill = 0.5) {
    const n = this.n, H = n * this.dz;
    this.call('f_begin', n, n, n, this.dx, this.dx, this.dz, ATM, G0);
    this.call('f_guard', GUARD_HOT, GUARD_COLD);
    this.call('f_pool', T, fill * H);
    this.call('f_settle', 300, 1700.0);
    this.call('f_heat', this.heatRate); this.heatSent = this.heatRate;
    this.pamb = ATM; this.gz = G0; this.gx = 0; this.gy = 0; this.push = [0, 0, 0]; this.ticks = 0;
    this.sent = [[-1, 0], [-1, 0], [-1, 0], [-1, 0], [-1, 0], [-1, 0]]; this.heat0 = [0, 0, 0, 0, 0, 0]; this.pow = [0, 0, 0, 0, 0, 0]; this.powAt = null;
    this.ctl = { T, p: ATM, g: G0, tx: 0, ty: 0, faces: this.faces0 };
    this.views(); this.hold(); this.sync();
    let m = 0; for (const x of this.F.M) m += x; this.m0 = m;
  }
  // the page's sliders: kelvin, atmospheres, Earth gravities, degrees
  set({ tempK, pressAtm, gravG, tiltXDeg, tiltYDeg, faces, heatRate }) {
    const c = this.ctl;
    if (faces !== undefined && HELD[faces]) c.faces = faces;
    if (heatRate !== undefined && heatRate >= 0) this.heatRate = heatRate;
    if (tempK !== undefined) c.T = Math.min(THI, Math.max(TLO, tempK));
    if (pressAtm !== undefined) c.p = Math.min(PTOP, Math.max(PBOT, pressAtm * ATM));
    if (gravG !== undefined) c.g = Math.max(0, gravG) * G0;
    if (tiltXDeg !== undefined) c.tx = Math.min(TILTMAX, Math.max(-TILTMAX, tiltXDeg)) * Math.PI / 180;
    if (tiltYDeg !== undefined) c.ty = Math.min(TILTMAX, Math.max(-TILTMAX, tiltYDeg)) * Math.PI / 180;
  }
  // the faces as the controls have them: the held ones at the slider's temperature, the others insulated. The module
  // is told a face only when it changes.
  hold() {
    const c = this.ctl, h = HELD[c.faces];
    if (this.heatSent !== this.heatRate) { this.call('f_heat', this.heatRate); this.heatSent = this.heatRate; }
    for (let s = 0; s < 6; s++) {
      const kind = h[s], T = kind ? c.T : 0, was = this.sent[s];
      if (was[0] === kind && was[1] === T) continue;
      // heat0: each face's heat when it was last switched between held and insulated (faceStats counts `since` from there)
      if (was[0] !== kind && was[0] >= 0) this.heat0[s] = this.faceHeat(s);
      this.call('f_face', s, kind, T); this.sent[s] = [kind, T];
    }
  }
  // the water the lid has turned back from steam since the start, kg
  lidMass() { return this.acc(ACC.lidM) * R40 * this.V; }
  // the heat that has come into the water through a face since the start, joules. The lid's condenser is at the top
  // face: the heat it takes from the steam it turns back is in the top face's number.
  faceHeat(s) { return (this.acc(ACC.face + s) - (s === 5 ? this.acc(ACC.lid) : 0)) * R18 * this.V; }
  // a shove: metres a second squared along x, y and up, dying away over about a second and a half
  shove(ax, ay, az = 0) { this.push[0] += ax; this.push[1] += ay; this.push[2] += az; }
  tick() {
    const X = this.X, c = this.ctl, q = this.push, dt = X.f_dt();
    if (this.pamb !== c.p) { const want = Math.log10(c.p / this.pamb), lim = PRATE * dt; this.pamb = Math.abs(want) <= lim ? c.p : this.pamb * Math.pow(10, Math.sign(want) * lim); this.call('f_medium', this.pamb); }
    this.hold();
    let gz = c.g * Math.cos(c.tx) * Math.cos(c.ty) - q[2]; if (!(gz > 0)) gz = 0;
    const gx = c.g * Math.sin(c.tx) + q[0] + 0, gy = q[1] - c.g * Math.cos(c.tx) * Math.sin(c.ty) + 0;
    if (gz !== this.gz) { this.call('f_pull', gz); this.gz = gz; }
    if (gx !== this.gx || gy !== this.gy) { this.call('f_push', gx, gy); this.gx = gx; this.gy = gy; }
    this.call('f_ticks', 1); this.ticks++;
    if (q[0] !== 0 || q[1] !== 0 || q[2] !== 0) { const d = Math.exp(-dt / 1.5); for (let a = 0; a < 3; a++) { q[a] *= d; if (Math.abs(q[a]) < PUSH_END) q[a] = 0; } }
  }
  // run until the cube's time is at or past t, or until the wall-clock budget is spent
  advanceTo(t, budgetMs = Infinity) {
    const X = this.X, w0 = performance.now(); let n = 0;
    while (X.f_time() < t) { this.tick(); n++; if (budgetMs < Infinity && performance.now() - w0 > budgetMs) break; }
    this.sync(); return n;
  }
  // Where the medium's isobar crosses water's lines, from the kernel's reader (p_lens: PHASES.md B10): the temperature
  // at which steam meets the dense phase (not a number where the sheet has no such place at that pressure), the one at
  // which ice meets the liquid, and the heat of that melting, a mass.
  scan(p) {
    const X = this.X; let tb = NaN, tm = NaN, lm = 0;
    if (X.p_lens(p, 0) >= 0) tb = X.p_out(0);
    if (X.p_lens(p, 1) >= 0) { tm = X.p_out(0); lm = Math.abs((X.p_out(12) + p * X.p_out(9)) - (X.p_out(11) + p * X.p_out(8))); }
    return { tb, tm, lm };
  }
  // Water's heat row at a pressure, for the page's zoom (the kernel's clock takes such a row: CLOCK.md B7). From the
  // kernel's reader: the temperature at which ice meets the liquid there, which ice it is (the sheet's number of the
  // phase), the heat of melting, each of the two's density at that point and its heat to warm it one kelvin (read
  // over DT_ROW kelvins on its own side of the melting point; where the sheet holds another phase that near, over a
  // shorter stretch; with none, the flow's own constant). `law` is the row as the clock takes it: the ice's and the
  // liquid's heat spread (the flow's conduction over the density and that heat, in 1e-8 m2/s), the heat of melting,
  // the two heats (kJ/mol and kJ/mol/K) and the melting temperature. null where the isobar holds no ice beside the liquid.
  row(p) {
    const X = this.X;
    if (X.p_lens(p, 1) < 0) return null;
    const a = X.p_phase(0), b = X.p_phase(1), h0 = X.p_out(11) + p * X.p_out(8), h1 = X.p_out(12) + p * X.p_out(9), liq0 = h0 > h1;   // the liquid is the one that holds more heat
    const got = { tm: X.p_out(0), ice: a === 1 ? b : a, lm: Math.abs(h1 - h0), hs: liq0 ? h1 : h0, hl: liq0 ? h0 : h1, rhoS: 1 / (liq0 ? X.p_out(9) : X.p_out(8)), rhoL: 1 / (liq0 ? X.p_out(8) : X.p_out(9)) };
    const heat = (sign, phase, hAt, c0) => { for (const dT of [DT_ROW, 0.5 * DT_ROW, 0.2 * DT_ROW]) { if (X.p_tp(got.tm + sign * dT, p) >= 0 && X.p_kind() === 0 && X.p_phase(0) === phase) return sign * (X.p_tph() - hAt) / dT; } return c0; };
    got.cs = heat(-1, got.ice, got.hs, C_ICE); got.cl = heat(1, 1, got.hl, C_LIQ);
    got.law = [1e8 * K_ICE / (got.rhoS * got.cs), 1e8 * K_LIQ / (got.rhoL * got.cl), got.lm * M_WATER / 1000, got.cs * M_WATER / 1000, got.cl * M_WATER / 1000, got.tm];
    return got;
  }
  // The pressure of water's vapour over water or ice at a temperature, from the kernel's reader: the isobars from
  // PBOT to near the critical pressure are read once for the temperature at which steam meets the dense phase, and
  // the answer is read between them (straight in 1/T and the pressure's logarithm, and on the same line below the lowest).
  vapour(T) {
    if (!this.vapLine) { const L = []; for (let i = 0; i <= 56; i++) { const p = PBOT * Math.pow(P_CRIT_SCAN / PBOT, i / 56), tb = this.scan(p).tb; if (tb === tb && (!L.length || tb > L[L.length - 1][0])) L.push([tb, Math.log(p)]); } this.vapLine = L; }
    const L = this.vapLine; if (L.length < 2) return NaN;
    let i = 1; while (i < L.length - 1 && T > L[i][0]) i++;
    const [t0, y0] = L[i - 1], [t1, y1] = L[i];
    return Math.exp(y0 + (y1 - y0) * (1 / T - 1 / t0) / (1 / t1 - 1 / t0));
  }
  // the boiling and the melting temperature at the medium's pressure. Below the pressure of the point where ice, water
  // and steam meet no isobar holds ice beside the liquid; there the melting temperature and heat are that point's own.
  lines() {
    if (this.lineP !== this.pamb) {
      this.lineP = this.pamb; let { tb, tm, lm } = this.scan(this.pamb); const PT = this.triple;
      if (!(tm === tm) && PT && this.pamb <= PT[1]) { if (!this.atTriple) this.atTriple = this.scan(PT[1] * 1.0005); tm = PT[0]; lm = this.atTriple.lm; }
      this.tBoil = tb; this.tMelt = tm; this.latMelt = lm;
    }
    return this;
  }
  // the composite that holds the top of the water in a column (the flow's rule for its top face: FLOW.md B9), -1 for none
  surface(q) {
    const F = this.F, n = this.n, SZ = n * n, t = (n - 1) * SZ + q;
    if (F.ST[t] === FULL) return t;
    for (let c = t; c >= 0; c -= SZ) if (F.ST[c] !== EMPTY && F.FL[c] + F.FI[c] >= 0.05) return c;
    return -1;
  }
  // each face: held or not and at what temperature, the heat coming into the water through it (pow: watts of the cube's
  // time, over the time since the page last asked; heat: joules since the start; since: joules since the face was last
  // switched between held and insulated), and the mean temperature of the water that touches it (not a number where
  // none does).
  faceStats() {
    const F = this.F, n = this.n, SZ = n * n, { T, ST, PHI } = F, out = [], tw = [0, 0, 0, 0, 0, 0], ww = [0, 0, 0, 0, 0, 0];
    const add = (s, c, w) => { if (c >= 0 && ST[c] !== EMPTY && w > 0) { tw[s] += w * T[c]; ww[s] += w; } };
    const h = (c) => ST[c] === FULL ? 1 : PHI[c];
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) { const r = (k * n + j) * n; add(0, r, h(r)); add(1, r + n - 1, h(r + n - 1)); }
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) { const a = k * SZ + i, b = a + (n - 1) * n; add(2, a, h(a)); add(3, b, h(b)); }
    for (let q = 0; q < SZ; q++) { add(4, q, 1); add(5, this.surface(q), 1); }
    const heat = [0, 1, 2, 3, 4, 5].map((s) => this.faceHeat(s)), now = F.time, was = this.powAt;
    if (was && now > was.t) { for (let s = 0; s < 6; s++) this.pow[s] = (heat[s] - was.heat[s]) / (now - was.t); this.powAt = { t: now, heat }; }
    else if (!was || now < was.t) { this.powAt = { t: now, heat }; this.pow = [0, 0, 0, 0, 0, 0]; }
    for (let s = 0; s < 6; s++) out.push({ kind: this.sent[s][0], T: this.sent[s][1], pow: this.pow[s], heat: heat[s], since: heat[s] - this.heat0[s], water: ww[s] > 0 ? tw[s] / ww[s] : NaN });
    return out;
  }
  stats() {
    const F = this.F, X = this.X, { M, T, XV, XI, FI, ST } = F, V = this.V, w = this.words; let tm = 0, mm = 0, mi = 0, mv = 0, vi = 0, tmin = 1e9, tmax = 0, n = [0, 0, 0];
    for (let q = 0; q < M.length; q++) { n[ST[q]]++; if (ST[q] === EMPTY) continue; const m = M[q]; mm += m; tm += m * T[q]; mi += m * XI[q]; mv += m * XV[q]; vi += FI[q] * V; if (T[q] < tmin) tmin = T[q]; if (T[q] > tmax) tmax = T[q]; }
    const toKg = R40 * V, toJ = R18 * V, ledgers = [0, 1, 2, 3, 4].map((i) => this.ledger(i));
    return { time: F.time, ticks: this.ticks, dt: X.f_dt(), n: this.n, g: this.gz, iceVol: vi, steamMass: mv, p: this.pamb, pSet: this.ctl.p, tSet: this.ctl.T, tMean: tm / (mm || 1), tMin: tmin, tMax: tmax, mass: mm, left: mm / this.m0, ice: mi / (mm || 1), vapour: mv / (mm || 1), rhoIce: vi > 0 ? mi / vi : 0,
      out: this.acc(ACC.outM) * toKg / this.m0, lid: this.acc(ACC.lidM) * toKg / this.m0, lidHeat: this.acc(ACC.lid) * toJ, faces: this.faceStats(), facesSet: this.ctl.faces, heatRate: this.heatSent, ledgers, gap: ledgers[1] * toJ, off: F.off, isoFail: F.isoFail, bad: F.bad, neg: F.neg, guards: F.guards, guardHeat: this.acc(ACC.guard) * toJ,
      cmax: Math.sqrt(Math.max(0, w.getFloat64(W_C2MAX, true))), pMax: w.getFloat64(W_PMAX, true), cells: n };
  }
  // the kernel's digest of the flow's state (FLOW.md B12), 16 hex digits
  digest() { return BigInt.asUintN(64, this.X.f_digest()).toString(16).padStart(16, '0'); }
}
