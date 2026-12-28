// docs/water-cube/beat-engine.js: the water cube page's engine (walk-engine.js) on the kernel's beats, for either
// water. It answers the same messages with the same two drawn pictures, and a few more (engine/kernel/live5h/
// README.md). It is edited by hand, and engine/kernel/live5h/check.mjs checks it against walk-engine.js.
// The water is the kernel's: this script starts the module (engine/kernel/kernel_s5h.wasm), hands it a water's sheet
// of phases and its six numbers, and changes the water through the module's calls alone. It holds no flow and no
// reader of the sheet of its own. The flow is a declared model, and the page claims no certified result.
// It runs in a worker (new Worker('beat-engine.js')) or on the page's thread (self.walkEngine(post, scope)). Its
// first message is { t: 'init', kernel: <the bytes of kernel_s5h.wasm>, sheet: <the bytes of the water's sheet>,
// water: <the water's entry of waters.js>, n, T, slice, pace, whole }. A true whole keeps the box from folding.
'use strict';
(function (root) {
// a triple point's name, from the set of its three phase numbers (0 vapour, 1 liquid, 2 ice Ih, 3 V, 4 VI, 5 VII, 6
// II, 7 III)
const TRIPLE_NAMES = { '0,1,2': 'Ih-L-V', '1,3,4': 'V-VI-L', '1,4,5': 'VI-VII-L', '3,4,6': 'II-V-VI', '2,6,7': 'Ih-II-III', '3,6,7': 'II-III-V', '1,2,7': 'Ih-III-L', '1,3,7': 'III-V-L' };
// the sheet's triple points, read from its bytes: each one's temperature (kelvin) and pressure (pascals)
function triplesOf(b) {
  const dv = new DataView(b.buffer, b.byteOffset, b.length), nn = dv.getUint32(8, true), ne = dv.getUint32(12, true), E0 = 16 + 32 * nn, out = {};
  for (let e = 0; e < ne; e++) { const o = E0 + 36 * e; if (dv.getUint8(o + 16) !== 2) continue;
    const name = TRIPLE_NAMES[[dv.getInt8(o + 17), dv.getInt8(o + 18), dv.getInt8(o + 19)].sort((x, y) => x - y).join(',')], n0 = 16 + 32 * dv.getInt32(o, true);
    if (name) out[name] = [dv.getFloat64(n0 + 16, true), dv.getFloat64(n0 + 24, true)]; }
  return out;
}
// X: the module's exports with the sheet booted. TRIPLE: the point where ordinary ice, water and steam meet. WATER:
// the water's entry of waters.js. pools: how many pools the page has asked for before this one.
function defineEngine(X, TRIPLE, WATER, pools, postMessage) {
// The cube on the kernel: the water cube page's controls on the kernel's flow and its beats
// (engine/kernel/kernel_s5h.wasm, its briefs engine/kernel/briefs/FLOW.md and CELLS.md). The water is the module's.
// Every change to it is one of the module's calls, and what the page reads it reads in the module's own memory, where
// the brief says each array stands (B1, B2). The page gives a temperature, a pressure, a gravity and a tilt; this
// file turns them into calls at declared rates:
//   the pressure medium moves toward the slider by at most PRATE decades a second of the cube's time (f_medium);
//   heat comes in and goes out through the cube's six faces: a face is insulated or held at a temperature, and the
//   temperature slider is the temperature of the held ones (f_face). Where the water has a faceRate, the held faces
//   move toward the slider by that many kelvins a second of the cube's time. Heat is conducted on a clock RHEAT times
//   faster than the waves' (f_heat);
//   gravity and tilt act at once (f_pull, f_push), and so does a shove, which dies away over about a second and a
// half;
//   the lid lets no water through: steam pressing on it above the medium's pressure is condensed there and falls back
//   (the module's lid 1, which f_begin sets).
// A step is the module's own beat (f_beats): the sound keeps its tick, and the rest moves once a beat of 1 to 8
// ticks.
const ATM = 101325, G0 = 9.80665, PRATE = 0.2, PTOP = WATER.ptop, PBOT = 1e-3 * ATM, TLO = WATER.tlo, THI = WATER.thi, TILTMAX = 60;
// Heat's clock: seconds of heat's time in a second of the cube's (the flow's scenes run at this rate: FLOW.md B13).
const RHEAT = 2.0e10;
// the guards: a composite that passes one is held there, and the heat is booked apart
const [GUARD_HOT, GUARD_COLD] = WATER.guards, FACE_RATE = WATER.faceRate || Infinity;
// for the page's zoom: a mole of water in kg, the kelvins a phase's heat is read over (row), and the top of the scan
// for the vapour's line
const M_WATER = 0.0180153, DT_ROW = 10, P_CRIT_SCAN = 0.9925 * WATER.crit[1];
// which faces the slider holds: sides 0 x-, 1 x+, 2 y-, 3 y+, 4 the floor, 5 the top (the flow's numbering)
const HELD = { all: [1, 1, 1, 1, 1, 1], top: [0, 0, 0, 0, 0, 1], floor: [0, 0, 0, 0, 1, 0], wall: [1, 0, 0, 0, 0, 0], none: [0, 0, 0, 0, 0, 0] };
const SIDES = ['wall x-', 'wall x+', 'wall y-', 'wall y+', 'floor', 'top'];
const EMPTY = 0, UNDER = 1, FULL = 2;
// the edge of a composite of level 24, as the flow's scripts write it (engine/kernel/scripts5f.mjs): 58.47 m
const A24 = 94143178827.0 * 6.210328e-10;
// a push under this is no push (m/s2): the shove's tail is cut here, so that a still cube is told nothing
const PUSH_END = 1e-4;
// the kernel's units: a composite's mass is kept in 2^-40 kg for each cubic metre, its energy and the accounts of
// energy in 2^-18 J for each cubic metre (FLOW.md B0)
const R40 = 2 ** -40, R18 = 2 ** -18, W32 = 4294967296, W64 = W32 * W32;
// the flow's constants the zoom's row is told (FLOW.md B0): the conduction of ice and of the liquid, W/m/K, and their
// heat, J/kg/K
const [K_ICE, K_LIQ, C_ICE, C_LIQ] = WATER.heats;
// where the flow keeps its arrays, in bytes from f_base() (FLOW.md B1): 53 arrays of 8 bytes an entry, then two of
// 4 bytes, then five of one byte
const A_FIRST = 0x10000, A_STEP = 0x28000, BYTES_AT = 0x880000, BYTE_STEP = 0x5000;
const ARRAYS = ['M', 'E', 'PX', 'PY', 'PZ', 'UX', 'UY', 'UZ', 'FMX', 'FMY', 'FMZ', 'FEX', 'FEY', 'FEZ', 'DPX', 'DPY', 'DPZ', 'WVX', 'WVY', 'WVZ', 'CRX', 'CRY', 'CRZ', 'TH', 'P', 'PT', 'PL', 'Q', 'T', 'VS',
  'PHI', 'VW', 'KS', 'FL', 'FI', 'FV', 'XV', 'XI', 'XL', 'VL', 'UL', 'XH', 'VH', 'UH', 'ML', 'MH', 'KC', 'CC', 'HH', 'HQ', 'IX', 'IY', 'IZ'];
const BYTE_ARRAYS = ['ST', 'ST0', 'SET', 'ICE', 'LPH'];
// the accounts the page reads (FLOW.md B2)
const ACC = { outM: 0, lostM: 1, lidM: 2, guard: 6, face: 7, lid: 13 };
// the words of the flow the page reads and no call returns (FLOW.md B2), in bytes from f_base()
const W_NX = 12, W_NY = 16, W_OFFC = 44, W_C2MAX = 168, W_PMAX = 176;
// the beat's readings (f_cell, CELLS.md B8), and the most beats that are asked for in one call
const C_NEXT = 0, C_FOLD = 3, C_BEATS = 4, C_STICKS = 5, RUN_MAX = 4096;
// where the surface passes from one layer of composites to the next: a composite filled to within NEAR of nothing or
// of all, and moving by more than MOVES of itself a tick, holds the beats at one tick for the LOUD ticks that follow
const NEAR = 0.2, MOVES = 1e-4, LOUD = 16;

// X: the module's exports, with the sheet booted (p_boot). One cube at a time lives in a module.
class Cube {
  constructor(X, n = 15, o = {}) {
    this.X = X; this.n = n; const dx = 27.0 * A24 / n, dz = dx * 4.0 / 3.0; this.dx = dx; this.dz = dz; this.V = dx * dx * dz;
    const { faces = 'all', heatRate = RHEAT, log = null } = o; this.faces0 = faces; this.heatRate = heatRate; this.log = log;
    this.push = [0, 0, 0]; this.beatMs = 0; this.whole = !!o.whole; this.vapLine = null; this.lineP = -1; this.atTriple = null; this.triple = o.triple || null;
    this.reset(300);
  }
  // one of the module's calls that change the water; a refusal stops the page's engine with the call's name and code
  call(name, ...a) {
    const r = this.X[name](...a);
    if (this.log) this.log.push([name, ...a]);
    if (r < 0) throw new Error(`the kernel refused ${name}(${a.join(', ')}) with code ${this.X.f_why()}`);
    return r;
  }
  // The module's memory, and the page's own arrays beside it. While the box is folded (f_cell(3) not 0) the module's
  // arrays hold one slice, packed to their front, so the page reads arrays of its own, which sync() fills for the
  // whole box. The views are of the whole box's length; they are taken again after a reset.
  views() {
    const X = this.X, n = this.n, NC = n * n * n, buf = X.memory.buffer, base = X.f_base(), F = {}, src = {};
    for (const nm of ['T', 'PT', 'PHI', 'FL', 'FI', 'FV', 'XV', 'XI']) { src[nm] = new Float64Array(buf, base + A_FIRST + ARRAYS.indexOf(nm) * A_STEP, NC); F[nm] = new Float64Array(NC); }
    for (const nm of ['ST', 'SET', 'ICE']) { src[nm] = new Uint8Array(buf, base + BYTES_AT + BYTE_ARRAYS.indexOf(nm) * BYTE_STEP, NC); F[nm] = new Uint8Array(NC); }
    this.askAt = X.v_base() + 65536 + 0x3C0010 - base;
    this.src = src; this.names = Object.keys(src); this.slice = new Float64Array(NC);
    this.m32 = new Uint32Array(buf, base + A_FIRST + ARRAYS.indexOf('M') * A_STEP, 2 * NC);
    this.words = new DataView(buf, base);
    F.M = new Float64Array(NC);           // each composite's mass in kg
    F.V = this.V; F.nx = n; F.ny = n; F.nz = n; F.dz = this.dz;
    this.F = F; this.st0 = new Uint8Array(NC); this.phi0 = new Float64Array(NC); this.laid = 0; this.loud = 0;
  }
  // an account of the flow as a number (two 64-bit words, the low one first)
  acc(i) { const X = this.X; return Number(X.f_acc(i, 1)) * W64 + Number(BigInt.asUintN(64, X.f_acc(i, 0))); }
  ledger(i) { const X = this.X; return Number(X.f_book(i, 1)) * W64 + Number(BigInt.asUintN(64, X.f_book(i, 0))); }
  // One of the module's arrays laid over the whole box by f_at's rule: composite (i, j, k) stands at (k*ny + j)*nx +
  // i of the box as laid, with i or j 0 along a folded direction. It opens nothing, so the fold stands for the next
  // beat.
  spread(to, from, nx, ny) {
    const n = this.n, SZ = n * n;
    if (nx === n && ny === n) { to.set(from); return; }
    if (nx === 1 && ny === 1) { for (let k = 0; k < n; k++) to.fill(from[k], k * SZ, (k + 1) * SZ); return; }
    for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) {
      const a = (k * ny + (ny === 1 ? 0 : j)) * nx, o = k * SZ + j * n;
      if (nx === 1) to.fill(from[a], o, o + n); else for (let i = 0; i < n; i++) to[o + i] = from[a + i];
    }
  }
  // what the page reads that a beat changes: the whole box's arrays, the time and the counts
  sync() {
    const F = this.F, X = this.X, m = this.m32, k = R40 * this.V, nx = this.words.getInt32(W_NX, true), ny = this.words.getInt32(W_NY, true), NC = nx * ny * this.n, M = this.slice;
    let neg = 0;
    for (let c = 0, q = 0; c < NC; c++, q += 2) { M[c] = (m[q] + m[q + 1] * W32) * k; if (m[q + 1] >= 0x80000000) neg++; }
    this.spread(F.M, M, nx, ny); for (const nm of this.names) this.spread(F[nm], this.src[nm], nx, ny);
    F.neg = neg * this.n * this.n / (nx * ny);   // composites whose mass, a signed 64-bit integer, reads under 0: the state is no longer water's
    F.time = X.f_time(); F.off = Number(X.f_count(1)); F.guards = Number(X.f_count(2)); F.isoFail = Number(X.f_count(3)); F.bad = Number(X.f_count(4));
    F.pamb = this.pamb; F.g = this.gz; F.fold = X.f_cell(C_FOLD); F.lastOff = this.words.getInt32(W_OFFC, true);
    this.stale = false; return F;
  }
  get time() { return this.X.f_time(); }
  get beats() { return this.X.f_cell(C_BEATS); }
  get ticks() { return this.X.f_cell(C_STICKS); }
  reset(T = 300, fill = 0.5) {
    const n = this.n, H = n * this.dz;
    this.call('f_law', ...WATER.six);
    this.call('f_begin', n, n, n, this.dx, this.dx, this.dz, ATM, G0);
    this.call('f_guard', GUARD_HOT, GUARD_COLD);
    this.call('f_pool', T, fill * H);
    this.call('f_settle', 300, 1700.0);
    this.call('f_heat', this.heatRate); this.heatSent = this.heatRate;
    this.pamb = ATM; this.gz = G0; this.gx = 0; this.gy = 0; this.push = [0, 0, 0];
    this.sent = [[-1, 0], [-1, 0], [-1, 0], [-1, 0], [-1, 0], [-1, 0]]; this.heat0 = [0, 0, 0, 0, 0, 0]; this.pow = [0, 0, 0, 0, 0, 0]; this.powAt = null;
    this.ctl = { T, p: ATM, g: G0, tx: 0, ty: 0, faces: this.faces0 }; this.faceT = T;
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
  hold(D = 0) {
    const c = this.ctl, h = HELD[c.faces], far = c.T - this.faceT;
    this.faceT = Math.abs(far) <= FACE_RATE * D || FACE_RATE === Infinity ? c.T : this.faceT + Math.sign(far) * FACE_RATE * D;
    if (this.heatSent !== this.heatRate) { this.call('f_heat', this.heatRate); this.heatSent = this.heatRate; }
    for (let s = 0; s < 6; s++) {
      const kind = h[s], T = kind ? this.faceT : 0, was = this.sent[s];
      if (was[0] === kind && was[1] === T) continue;
      // heat0: each face's heat when it was last switched between held and insulated (faceStats counts `since` from
      // there)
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
  // The kernel's looks read a composite's temperature, density and pressure. They do not foresee a composite that
  // fills to its top or runs empty, and a beat of two ticks over that moves the wave (live5h/README.md). This reads it from
  // the fills: `loud` counts the ticks for which a beat is held at one. A layer that is alike throughout has no wave,
  // so a folded box and the same box held whole keep one clock.
  watch(ticks) {
    const nx = this.words.getInt32(W_NX, true), SZ = nx * this.words.getInt32(W_NY, true), NC = SZ * this.n, { ST, PHI } = this.src, { st0, phi0 } = this, known = this.laid === NC, least = MOVES * ticks;
    this.laid = NC; if (SZ === 1) { this.loud = 0; return; }
    let near = false;
    for (let k = 0; k < NC; k += SZ) {
      let alike = true, passes = false; const s1 = ST[k], p1 = PHI[k];
      for (let c = k; c < k + SZ; c++) {
        const s = ST[c], p = PHI[c];
        if (s !== s1 || p !== p1) alike = false;
        if (s !== st0[c] || (s === UNDER && (p > 1 - NEAR || p < NEAR) && Math.abs(p - phi0[c]) > least)) passes = true;
        st0[c] = s; phi0[c] = p;
      }
      if (passes && !alike) near = true;
    }
    this.loud = known && near ? LOUD : Math.max(0, this.loud - ticks);
  }
  // One beat, or up to `many` where nothing moves from outside. The beat ends at `end` at the latest. It holds the
  // kernel's own pick of ticks, one where the surface passes a layer, or fewer where fewer already reach `end`. The
  // medium moves by the length of the beat to come, which is f_next() or what CELLS.md's B3 cuts it to before `end`;
  // so do the faces, the pull and the push. A run stops short of `end`, by 12 ticks for a beat of 8 at most, so that
  // the last beats are laid one by one and the water does not depend on how many went in a call.
  step(end = Infinity, many = 1) {
    const X = this.X, c = this.ctl, q = this.push, t0 = X.f_time(), dt = X.f_dt(), pick = X.f_cell(C_NEXT), left = end - t0, m = this.loud ? 1 : Math.min(pick, Math.max(1, Math.ceil(left / dt))), k0 = this.ticks;
    const D = left <= m * dt ? left : left < 2 * m * dt ? left / 2 : m === pick ? X.f_next() : m * dt;
    if (this.pamb !== c.p) { const want = Math.log10(c.p / this.pamb), lim = PRATE * D; this.pamb = Math.abs(want) <= lim ? c.p : this.pamb * Math.pow(10, Math.sign(want) * lim); this.call('f_medium', this.pamb); }
    this.hold(D);
    let gz = c.g * Math.cos(c.tx) * Math.cos(c.ty) - q[2]; if (!(gz > 0)) gz = 0;
    const gx = c.g * Math.sin(c.tx) + q[0] + 0, gy = q[1] - c.g * Math.cos(c.tx) * Math.sin(c.ty) + 0;
    if (gz !== this.gz) { this.call('f_pull', gz); this.gz = gz; }
    if (gx !== this.gx || gy !== this.gy) { this.call('f_push', gx, gy); this.gx = gx; this.gy = gy; }
    if (this.whole) this.words.setInt32(this.askAt, 0, true);   // the box is not folded: the beat's word ask is laid 0 (CELLS.md B1)
    const shoved = q[0] !== 0 || q[1] !== 0 || q[2] !== 0, single = shoved || this.pamb !== c.p || this.faceT !== c.T || this.laid !== this.n, run = single ? 1 : Math.max(1, Math.min(many, Math.floor(left / (12 * dt)) - 1)), made = this.call('f_beats', run, m === pick ? 0 : m, end);
    this.stale = true; this.watch(this.ticks - k0);
    if (shoved) { const d = Math.exp(-(X.f_time() - t0) / 1.5); for (let a = 0; a < 3; a++) { q[a] *= d; if (Math.abs(q[a]) < PUSH_END) q[a] = 0; } }
    return made;
  }
  // run to the cube's time t, or until the wall-clock budget is spent. A run of beats in one call is as long as the
  // budget holds by the last beats' cost, so a still or folded cube crosses to the module a few times a slice.
  advanceTo(t, budgetMs = Infinity) {
    const X = this.X, w0 = performance.now(); let n = 0;
    while (X.f_time() < t) {
      const w1 = performance.now(), room = budgetMs - (w1 - w0); if (n && room <= 0) break;
      const many = budgetMs === Infinity ? RUN_MAX : this.beatMs > 0 ? Math.max(1, Math.min(RUN_MAX, Math.floor(room / this.beatMs))) : 1, made = this.step(t, many); if (!made) break;
      n += made; const each = (performance.now() - w1) / made; this.beatMs = this.beatMs > 0 ? 0.8 * this.beatMs + 0.2 * each : each;
    }
    return n;
  }
  // Where the medium's isobar crosses water's lines, from the kernel's reader (p_lens: PHASES.md B10): the
  // temperature at which steam meets the dense phase (not a number where the sheet has no such place at that
  // pressure), the one at which ice meets the liquid, and the heat of that melting, a mass.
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
  // the two heats (kJ/mol and kJ/mol/K) and the melting temperature. null where the isobar holds no ice beside the
  // liquid.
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
  // the answer is read between them (straight in 1/T and the pressure's logarithm, and on the same line below the
  // lowest).
  vapour(T) {
    if (!this.vapLine) { const L = []; for (let i = 0; i <= 56; i++) { const p = PBOT * Math.pow(P_CRIT_SCAN / PBOT, i / 56), tb = this.scan(p).tb; if (tb === tb && (!L.length || tb > L[L.length - 1][0])) L.push([tb, Math.log(p)]); } this.vapLine = L; }
    const L = this.vapLine; if (L.length < 2) return NaN;
    let i = 1; while (i < L.length - 1 && T > L[i][0]) i++;
    const [t0, y0] = L[i - 1], [t1, y1] = L[i];
    return Math.exp(y0 + (y1 - y0) * (1 / T - 1 / t0) / (1 / t1 - 1 / t0));
  }
  // the boiling and the melting temperature at the medium's pressure. Below the pressure of the point where ice,
  // water and steam meet no isobar holds ice beside the liquid; there the melting temperature and heat are that
  // point's own.
  lines() {
    if (this.lineP !== this.pamb) { this.lineP = this.pamb; const { tb, tm, lm } = this.linesAt(this.pamb); this.tBoil = tb; this.tMelt = tm; this.latMelt = lm; }
    return this;
  }
  linesAt(p) {
    let { tb, tm, lm } = this.scan(p); const PT = this.triple;
    if (!(tm === tm) && PT && p <= PT[1]) { if (!this.atTriple) this.atTriple = this.scan(PT[1] * 1.0005); tm = PT[0]; lm = this.atTriple.lm; }
    return { tb, tm, lm };
  }
  // the same two temperatures at the pressure the slider asks for, which the medium moves toward
  asked() {
    if (this.askP !== this.ctl.p) { this.askP = this.ctl.p; this.askLines = this.linesAt(this.askP); }
    return this.askLines;
  }
  // the composite that holds the top of the water in a column (the flow's rule for its top face: FLOW.md B9), -1 for
  // none
  surface(q) {
    const F = this.F, n = this.n, SZ = n * n, t = (n - 1) * SZ + q;
    if (F.ST[t] === FULL) return t;
    for (let c = t; c >= 0; c -= SZ) if (F.ST[c] !== EMPTY && F.FL[c] + F.FI[c] >= 0.05) return c;
    return -1;
  }
  // each face: held or not and at what temperature, the heat coming into the water through it (pow: watts of the
  // cube's time, over the time since the page last asked; heat: joules since the start; since: joules since the face
  // was last switched between held and insulated), and the mean temperature of the water that touches it (not a
  // number where none does).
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

// Scratch (not for the repository): what the page draws, filled from the engine's cells.
// The page's raymarcher reads two fields of 64 x 64 x 64 voxels over the cube, x fastest, then y, then z (z is up):
//   phase  r liquid by volume, g ice by volume, b the ice's damage (here: the liquid mixed into icy cells), a
// temperature in K
//   air    r vapour haze (drawn where it passes 0.30), g a cloud of drops, b a cloud of ice crystals, a vapour inside
// liquid A cell at the water's surface is drawn with its dense part lying in its lower share, so the surface sits
// where the cell's fill puts it and not at a cell boundary. A partly frozen cell says how much ice it holds, not
// where the ice is. Where such a cell stands alone between a neighbour that is all ice and one that is all liquid, it
// holds the edge of the ice: the picture puts its ice against the icy neighbour (cdir below), so that the edge sits
// inside the cell where the cell's share of ice puts it. Where partly frozen cells lie side by side (slush), the
// picture leaves the ice spread, as the engine holds it. The page's zoom reads the same choice (walk_worker_tail.js
// hands it on).
const NF = 64;
// a cell is partly frozen between these two shares of ice; under the first it is all liquid, over the second all ice
const MUSH_LO = 0.001, MUSH_HI = 0.999;

function makeFields(nx, ny, nz) {
  const NC = nx * ny * nz, NP = nx * ny * NF;
  const B = { nx, ny, nz, phase: new Float32Array(NF * NF * NF * 4), air: new Float32Array(NF * NF * NF * 4),
    cd: new Float32Array(NC), clf: new Float32Array(NC), cdir: new Int8Array(NC), clay: new Uint8Array(NC), cfilm: new Uint8Array(NC), csa: new Float32Array(NC), chz: new Float32Array(NC), chi: new Float32Array(NC), cbub: new Float32Array(NC),
    pw: new Float32Array(NP), pi: new Float32Array(NP), pd: new Float32Array(NP), pt: new Float32Array(NP), pv: new Float32Array(NP), pc: new Float32Array(NP), pk: new Float32Array(NP), pb: new Float32Array(NP),
    x0: new Int32Array(NF), x1: new Int32Array(NF), xf: new Float32Array(NF), y0: new Int32Array(NF), y1: new Int32Array(NF), yf: new Float32Array(NF) };
  const taps = (n, a0, a1, af) => { for (let q = 0; q < NF; q++) { let u = q / (NF - 1) * n - 0.5; if (u < 0) u = 0; if (u > n - 1) u = n - 1; const f = Math.floor(u); a0[q] = f; a1[q] = Math.min(n - 1, f + 1); af[q] = u - f; } };
  taps(nx, B.x0, B.x1, B.xf); taps(ny, B.y0, B.y1, B.yf);
  return B;
}

// S: the engine's cells { nx, ny, nz, V, g, M, T, FL, FI, FV, PHI, XV, XI, ST, SET, ICE }
function fill(S, B) { profiles(S, B); return spread(B); }
// the same, written straight into the WebGL2 page's two 512 x 512 pictures (slice z is tile (z mod 8, z div 8))
function fillAtlas(S, B, phaseAtlas, airAtlas) {
  profiles(S, B);
  const { nx, pw, pi, pd, pt, pv, pc, pk, pb, x0, x1, xf, y0, y1, yf } = B, AT = NF * 8;
  for (let z = 0; z < NF; z++) {
    const tx = (z % 8) * NF, ty = ((z / 8) | 0) * NF;
    for (let y = 0; y < NF; y++) {
      let o = ((ty + y) * AT + tx) * 4; const fy = yf[y], ya = y0[y] * nx, yb = y1[y] * nx;
      for (let x = 0; x < NF; x++, o += 4) {
        const fx = xf[x], w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
        const a = (ya + x0[x]) * NF + z, b = (ya + x1[x]) * NF + z, c = (yb + x0[x]) * NF + z, d = (yb + x1[x]) * NF + z;
        phaseAtlas[o] = w00 * pw[a] + w10 * pw[b] + w01 * pw[c] + w11 * pw[d];
        phaseAtlas[o + 1] = w00 * pi[a] + w10 * pi[b] + w01 * pi[c] + w11 * pi[d];
        phaseAtlas[o + 2] = w00 * pd[a] + w10 * pd[b] + w01 * pd[c] + w11 * pd[d];
        let ts = 0, tw = 0; { const t0 = pt[a], t1 = pt[b], t2 = pt[c], t3 = pt[d]; if (t0 > 0) { ts += w00 * t0; tw += w00; } if (t1 > 0) { ts += w10 * t1; tw += w10; } if (t2 > 0) { ts += w01 * t2; tw += w01; } if (t3 > 0) { ts += w11 * t3; tw += w11; } }
        phaseAtlas[o + 3] = tw > 0 ? ts / tw : 0;
        airAtlas[o] = w00 * pv[a] + w10 * pv[b] + w01 * pv[c] + w11 * pv[d];
        airAtlas[o + 1] = w00 * pc[a] + w10 * pc[b] + w01 * pc[c] + w11 * pc[d];
        airAtlas[o + 2] = w00 * pk[a] + w10 * pk[b] + w01 * pk[c] + w11 * pk[d];
        airAtlas[o + 3] = w00 * pb[a] + w10 * pb[b] + w01 * pb[c] + w11 * pb[d];
      }
    }
  }
}
// each cell's dense share (cd) and whether that dense part lies in the cell's lower share (clay), then each column at
// the page's 64 heights. The page's zoom reads cd and clay too (walk_worker_tail.js, cells).
function profiles(S, B) {
  const { nx, ny, nz } = B, SZ = nx * ny, { M, T, FL, FI, FV, PHI, XV, XI, ST, SET, ICE } = S, V = S.V, grav = S.g > 0;
  const { cd, clf, cdir, clay, cfilm, csa, chz, chi, cbub } = B, dzm = S.dz || 0;
  // each cell: its dense share, the liquid's part of that, whether the dense part lies in the lower share, and what
  // its vapour space shows
  for (let c = 0; c < SZ * nz; c++) {
    const st = ST[c];
    cfilm[c] = 0;
    if (st === EMPTY) { cd[c] = 0; clf[c] = 1; clay[c] = 0; csa[c] = 0; chz[c] = 0; chi[c] = 0; cbub[c] = 0; continue; }
    const fl = FL[c] < 1 ? FL[c] : 1, fi = FI[c] < 1 ? FI[c] : 1; let d = fl + fi; if (d > 1) d = 1;
    cd[c] = d; clf[c] = d > 0 ? fl / (fl + fi) : 1;
    const k = (c / SZ) | 0, up = c + SZ, dn = c - SZ;
    let lay = 0;
    if (st === UNDER) lay = SET[c] ? 1 : 0;
    else if (grav && FV[c] > 0.02 && d > 0) {
      const above = k === nz - 1 || ST[up] === EMPTY || (FL[up] + FI[up]) < 0.5;
      const below = k === 0 || (ST[dn] === FULL && (FL[dn] + FI[dn]) >= 0.5);
      lay = above && below ? 1 : 0;
    }
    clay[c] = lay;
    // a film on the dry floor thinner than the page's voxels can show (more than a metre of water) is drawn as a thin
    // sheet
    if (lay && st === UNDER && k === 0 && d * dzm > 1) cfilm[c] = 1;
    const rho = M[c] / V, rv = rho * XV[c], rdrop = rho * (1 - XV[c] - XI[c]), rice = rho * XI[c];
    csa[c] = FV[c] > 0 ? Math.min(1, 0.3 * Math.log10(1 + 10 * rv)) : 0;
    let hz = 0, hi = 0;
    if (st === FULL && !lay && FV[c] > 0.5) { const s = Math.min(1, (FV[c] - 0.5) / 0.3); hz = s * Math.min(1, 0.3 * Math.log10(1 + 1000 * rdrop)); hi = s * Math.min(1, 0.3 * Math.log10(1 + 1000 * rice)); }
    if (st === UNDER && !lay && d < 0.22) hz = Math.max(hz, Math.min(0.5, 2.5 * d));         // spray
    chz[c] = hz; chi[c] = hi;
    cbub[c] = st === FULL && !lay && d >= 0.5 ? FV[c] : 0;
  }
  // Where the ice is inside each partly frozen cell (cdir): 0 where it is left spread evenly; else the axis (1 x, 2
  // y, 3 z), plus where the ice is at the cell's high side and minus where it is at the low side. The ice is given a
  // side where, along one axis, one neighbour is all ice and the other all liquid: against the icy one. Up and down
  // is looked at first, then deep, then across. A cell with a face of the cube (or, upward, the water's surface) on
  // one side: with all ice on its other side its ice joins that ice; with all liquid on its other side its ice is at
  // the face, save at the water's surface, where only ordinary ice (the sheet's phase 2, which floats) is put at the
  // top.
  const wet = (c) => ST[c] !== EMPTY && cd[c] > 0, allIce = (c) => 1 - clf[c] >= MUSH_HI, allLiq = (c) => 1 - clf[c] <= MUSH_LO;
  for (let c = 0; c < SZ * nz; c++) {
    cdir[c] = 0; if (!wet(c)) continue;
    const x = 1 - clf[c]; if (!(x > MUSH_LO && x < MUSH_HI)) continue;
    const i = c % nx, j = ((c / nx) | 0) % ny, k = (c / SZ) | 0;
    let dir = 0;
    for (let ax = 3; ax >= 1 && !dir; ax--) {
      const q = ax === 3 ? k : ax === 2 ? j : i, n = ax === 3 ? nz : ax === 2 ? ny : nx, st = ax === 3 ? SZ : ax === 2 ? nx : 1;
      const lo = q > 0 && wet(c - st) ? c - st : -1, hi = q < n - 1 && wet(c + st) ? c + st : -1;
      if (lo >= 0 && hi >= 0) { if (allIce(hi) && allLiq(lo)) dir = ax; else if (allIce(lo) && allLiq(hi)) dir = -ax; }
      else if (hi < 0 && lo >= 0 && (q === n - 1 || ax === 3)) {           // the cube's high face, or the water's surface
        if (allIce(lo)) dir = -ax; else if (allLiq(lo) && (ax !== 3 || !ICE || ICE[c] === 2)) dir = ax;
      } else if (lo < 0 && hi >= 0 && q === 0) {                           // the cube's low face (the floor, for up and down)
        if (allIce(hi)) dir = ax; else if (allLiq(hi)) dir = -ax;
      }
    }
    cdir[c] = dir;
  }
  // a cell whose ice has a place up the column: no water, all ice, all liquid, or partly frozen with its ice at the
  // top or the bottom
  const placed = (c) => { if (ST[c] === EMPTY) return true; const x = 1 - clf[c]; return x <= MUSH_LO || x >= MUSH_HI || cdir[c] === 3 || cdir[c] === -3; };
  // each column at the page's 64 heights
  const { pw, pi, pd, pt, pv, pc, pk, pb } = B;
  for (let q = 0; q < SZ; q++) for (let z = 0; z < NF; z++) {
    let lo = (z - 0.5) / (NF - 1) * nz, hi = (z + 0.5) / (NF - 1) * nz; if (lo < 0) lo = 0; if (hi > nz) hi = nz; const th = hi - lo;
    let dn = 0, va = 0, cl = 0, ci = 0, bu = 0, lq = 0;
    const k0 = Math.floor(lo), k1 = Math.min(nz - 1, Math.ceil(hi) - 1);
    for (let k = k0; k <= k1; k++) {
      const c = k * SZ + q, a = lo > k ? lo : k, b = hi < k + 1 ? hi : k + 1, ov = b - a; if (!(ov > 0)) continue;
      const d = cd[c]; let od;
      if (clay[c]) { const t = k + d; od = (b < t ? b : t) - a; if (od < 0) od = 0; if (cfilm[c] && od > 0 && od < 0.3 * th) od = Math.min(ov, 0.3 * th); } else od = ov * d;
      dn += od; bu += od * cbub[c];
      // the liquid's part of that dense share, with the cell's ice at the top or the bottom of its dense part where
      // cdir says so
      if (od > 0) {
        const x = 1 - clf[c], dir = cdir[c];
        if (dir === 3 || dir === -3) {
          const top = clay[c] ? d : 1, den = clay[c] ? 1 : d, edge = k + top * (dir === 3 ? 1 - x : x);   // the edge of the ice, up the column
          const la = dir === 3 ? a : (a > edge ? a : edge), lb = dir === 3 ? (b < edge ? b : edge) : (b < k + top ? b : k + top);
          if (lb > la) lq += (lb - la) * den;
        } else lq += od * clf[c];
      }
      const os = ov - od; va += os * csa[c]; cl += os * chz[c]; ci += os * chi[c];
    }
    const o = q * NF + z;
    // The liquid's part of the dense share. Where the two cells whose middles the height lies between both have their
    // ice placed up the column, it is what was added up above: the edge of the ice sits where the cell's share puts
    // it. Otherwise it runs as a straight line between the middles of the cells that hold water.
    let lf = 1; { const zc = z / (NF - 1) * nz - 0.5; let ka = Math.floor(zc), kb = ka + 1; const f = zc - ka; if (ka < 0) ka = 0; if (kb > nz - 1) kb = nz - 1;
      const ea = ST[ka * SZ + q] !== EMPTY, eb = ST[kb * SZ + q] !== EMPTY;
      if (placed(ka * SZ + q) && placed(kb * SZ + q)) lf = dn > 0 ? lq / dn : (ea ? clf[ka * SZ + q] : eb ? clf[kb * SZ + q] : 1);
      else lf = ea && eb ? clf[ka * SZ + q] * (1 - f) + clf[kb * SZ + q] * f : ea ? clf[ka * SZ + q] : eb ? clf[kb * SZ + q] : 1; }
    const dd = dn / th;
    pw[o] = dd * lf; pi[o] = dd * (1 - lf); pd[o] = lf; pv[o] = 0.30 * (va > 0 ? 1 : 0) + 0.35 * va / th; pc[o] = 0.35 * cl / th; pk[o] = 0.35 * ci / th; pb[o] = bu / th;
    let kc = Math.floor(z / (NF - 1) * nz); if (kc > nz - 1) kc = nz - 1; let tt = T[kc * SZ + q];
    if (ST[kc * SZ + q] === EMPTY) { tt = 0; for (let k = kc - 1; k >= 0; k--) if (ST[k * SZ + q] !== EMPTY) { tt = T[k * SZ + q]; break; } }
    pt[o] = tt;
  }
}
function spread(B) {
  // between columns: straight lines
  const { nx, pw, pi, pd, pt, pv, pc, pk, pb, phase, air, x0, x1, xf, y0, y1, yf } = B;
  for (let y = 0; y < NF; y++) for (let x = 0; x < NF; x++) {
    const fx = xf[x], fy = yf[y], w00 = (1 - fx) * (1 - fy), w10 = fx * (1 - fy), w01 = (1 - fx) * fy, w11 = fx * fy;
    const a = (y0[y] * nx + x0[x]) * NF, b = (y0[y] * nx + x1[x]) * NF, c = (y1[y] * nx + x0[x]) * NF, d = (y1[y] * nx + x1[x]) * NF;
    for (let z = 0; z < NF; z++) {
      const o = ((z * NF + y) * NF + x) * 4;
      phase[o] = w00 * pw[a + z] + w10 * pw[b + z] + w01 * pw[c + z] + w11 * pw[d + z];
      phase[o + 1] = w00 * pi[a + z] + w10 * pi[b + z] + w01 * pi[c + z] + w11 * pi[d + z];
      phase[o + 2] = w00 * pd[a + z] + w10 * pd[b + z] + w01 * pd[c + z] + w11 * pd[d + z];
      // temperature: of the columns that hold water there
      let ts = 0, tw = 0; { const t0 = pt[a + z], t1 = pt[b + z], t2 = pt[c + z], t3 = pt[d + z]; if (t0 > 0) { ts += w00 * t0; tw += w00; } if (t1 > 0) { ts += w10 * t1; tw += w10; } if (t2 > 0) { ts += w01 * t2; tw += w01; } if (t3 > 0) { ts += w11 * t3; tw += w11; } }
      phase[o + 3] = tw > 0 ? ts / tw : 0;
      air[o] = w00 * pv[a + z] + w10 * pv[b + z] + w01 * pv[c + z] + w11 * pv[d + z];
      air[o + 1] = w00 * pc[a + z] + w10 * pc[b + z] + w01 * pc[c + z] + w11 * pc[d + z];
      air[o + 2] = w00 * pk[a + z] + w10 * pk[b + z] + w01 * pk[c + z] + w11 * pk[d + z];
      air[o + 3] = w00 * pb[a + z] + w10 * pb[b + z] + w01 * pb[c + z] + w11 * pb[d + z];
    }
  }
  return B;
}

// The WebGL2 page packs the 64 slices of a field as 8 x 8 tiles of one 512 x 512 picture: slice z is tile (z mod 8, z
// div 8).
function toAtlas(field, atlas) {
  const AT = NF * 8;
  for (let z = 0; z < NF; z++) { const tx = (z % 8) * NF, ty = ((z / 8) | 0) * NF;
    for (let y = 0; y < NF; y++) { const src = ((z * NF + y) * NF) * 4; atlas.set(field.subarray(src, src + NF * 4), ((ty + y) * AT + tx) * 4); } }
  return atlas;
}

// ---- the engine's loop: the page asks for cube time, the engine gives what it can, and hands back the two pictures
// ---- X is the kernel's module with the sheet booted, TRIPLE the sheet's point where ice, water and steam meet
// (kelvin, pascals); both come from the start (build_engine.mjs). The water is the module's: the loop changes it
// through the cube's calls alone (cube_k.mjs) and reads the rest. A picture is due every FRAME_MS, or later where the
// pictures would take more than a third of the engine's time.
const ATLAS_FLOATS = 512 * 512 * 4, GOAL_AHEAD = 0.25, FRAME_MS = 33, PUSH_MAX = 12, BUFS = 4;
let SLICE_MS = 12;   // how long the engine runs before it looks at its messages again
const [T_CRIT, P_CRIT] = WATER.crit;   // the water's critical point, of its sheet's fluid
let cube = null, B = null, S = null, goal = 0, paused = false, lastFrame = 0, bufs = [], rate = 0, rateT = 0, rateW = 0, asked = 0, askedT = 0, dirty = true, failed = false, started = false, stopped = false, whole = false, every = 0, pace = null, paceAt = 0, frameMs = FRAME_MS, lastRun = 0, reach = 0, beatT = 0, ticksBeat = 0, tick0 = 0, wSync = 0, nSync = 0, syncMs = 0, wTick = 0, nTick = 0, wFill = 0, nFill = 0, tickMs = 0, fillMs = 0, loops = 0, loopsS = 0, lidPrev = 0, timePrev = 0, lidRate = 0;
const chan = new MessageChannel(); chan.port1.onmessage = () => loop();
function make(n, T) {
  cube = new Cube(X, n, { triple: TRIPLE, whole }); if (T && T !== 300) cube.reset(T);
  B = makeFields(n, n, n); link(); pools++; tick0 = 0;
  goal = 0; rateT = 0; askedT = 0; rateW = performance.now(); failed = false;
}
// The picture's builder reads the cube's own arrays. A fresh pool lays them again, so the link is made again after
// each. fresh() fills them from the module where beats were made since they were last filled.
function fresh() { if (!cube.stale) return; const w0 = performance.now(); cube.sync(); wSync += performance.now() - w0; nSync++; }
function link() {
  const F = cube.F, n = cube.n;
  S = { nx: n, ny: n, nz: n, V: F.V, g: F.g, dz: cube.dz, M: F.M, T: F.T, FL: F.FL, FI: F.FI, FV: F.FV, PHI: F.PHI, XV: F.XV, XI: F.XI, ST: F.ST, SET: F.SET, ICE: F.ICE };
  dirty = true;
}
// For the page's zoom into the molecules: the cell that holds the most ice, the one that holds the most liquid and
// the one that holds the most steam (each by its share of the cell's volume; among cells that hold the same, the one
// nearest the cube's upright axis, then the lowest). For each: the cell's temperature and pressure, that part's own
// density there, its share of the cell, the kind of the ice (the sheet's number of the phase) and where the cell is.
// A part that fills under a fiftieth of its best cell is not given. air: the place over the water. The engine keeps
// the air as a pressure and nothing more, so the page is given what its own rule needs (cube-molecules.js): the first
// cell with no water over the top water of a column (the column on the cube's upright axis; where that column is
// water to the lid, the column nearest the axis that is not), or where that top cell is the last under the lid and is
// not full, that cell; the temperature of the top water under it; the air's pressure; and xw, the share of the air's
// molecules that are water vapour when the air has stood over water at that temperature (the vapour's pressure from
// the sheet over the air's pressure, 1 at most).
function parts() {
  const F = cube.F, n = cube.n, SZ = n * n, V = F.V, mid = (n - 1) / 2, out = { ice: null, water: null, steam: null };
  let bi = 0, bl = 0, bv = 0, ci = -1, cl = -1, cv = -1;
  for (let c = 0; c < F.M.length; c++) {
    if (F.ST[c] === 0) continue;
    const near = 1 - 1e-3 * Math.hypot(c % n - mid, ((c / n) | 0) % n - mid) / n;
    const si = F.FI[c] * near, sl = F.FL[c] * near, sv = F.FV[c] * near;
    if (si > bi) { bi = si; ci = c; }
    if (sl > bl) { bl = sl; cl = c; }
    if (sv > bv) { bv = sv; cv = c; }
  }
  const at = (c, share, mass, kind) => ({ T: F.T[c], p: F.PT[c], rho: mass / (share * V), share, kind, cell: [c % n, ((c / n) | 0) % n, (c / SZ) | 0] });
  if (ci >= 0 && F.FI[ci] > 0.02) out.ice = at(ci, F.FI[ci], F.M[ci] * F.XI[ci], F.ICE[ci]);
  if (cl >= 0 && F.FL[cl] > 0.02) out.water = at(cl, F.FL[cl], F.M[cl] * (1 - F.XI[cl] - F.XV[cl]), 1);
  if (cv >= 0 && F.FV[cv] > 0.02 && F.XV[cv] > 0) out.steam = at(cv, F.FV[cv], F.M[cv] * F.XV[cv], 0);
  out.air = airPart();
  return out;
}
let airKey = '', airXw = 0;
function airPart() {
  const F = cube.F, n = cube.n, SZ = n * n, m = (n - 1) >> 1;
  const top = (q) => { let k = n - 1; while (k >= 0 && F.ST[k * SZ + q] === 0) k--; return k; };
  const over = (q) => { const k = top(q); if (k < 0) return null; if (k < n - 1) return [k + 1, k]; return F.ST[k * SZ + q] === 1 && F.FL[k * SZ + q] + F.FI[k * SZ + q] < 0.9 ? [k, k] : null; };
  let q = m * n + m, hit = over(q);
  if (!hit) { let best = 1e9; for (let c = 0; c < SZ; c++) { const h = over(c); if (!h) continue; const d = Math.hypot(c % n - m, ((c / n) | 0) - m); if (d < best) { best = d; q = c; hit = h; } } }
  if (!hit) return null;
  const T = F.T[hit[1] * SZ + q], key = T.toFixed(1) + '|' + F.pamb.toPrecision(4);
  if (key !== airKey) { airKey = key; const pv = cube.vapour(T); airXw = pv === pv ? Math.min(1, pv / F.pamb) : 0; }
  return { T, p: F.pamb, rho: 0, share: 1, kind: -1, cell: [q % n, (q / n) | 0, hit[0]], xw: airXw };
}
// For the page's zoom past the cube: every cell as the cube holds it now. T: temperature; XI, XV: the ice's and the
// vapour's share of the cell's mass; ST: 0 where the cell holds no water; ICE: the kind of its ice (the sheet's
// number of the phase); RI, RL: the ice's and the liquid's own density there (0 where under a fiftieth of the cell is
// that); PT: the pressure. RV, FV: the vapour's own density there and its share of the cell's volume (RV 0 where
// under a fiftieth of the cell is vapour). pamb: the air's pressure. Three of the picture's own readings of the cell
// (cube_fields.mjs): D, the share of the cell's volume that is liquid or ice; LAY, 1 where that dense part lies in
// the cell's lower share with the vapour above it; IV, the ice's part of the dense share by volume; DIR, where the
// ice is inside a partly frozen cell (cdir). tMeltZ: for each layer, the temperature at which the sheet melts ice
// under the pressure of that layer's cell on the cube's upright axis (under the air's pressure where that cell holds
// no water). lawZ, iceZ: for each layer, water's heat row at that pressure as the kernel's clock takes one
// (cube_k.mjs, row: six numbers) and the ice that row melts (the sheet's number of the phase; 0 and no numbers where
// that isobar holds no ice beside the liquid).
const meltAt = new Map(), rowAt = new Map();
function cells() {
  fresh();
  const F = cube.F, n = cube.n, NC = F.M.length, V = F.V, mid = (n - 1) >> 1;
  const o = { n, time: F.time, tMean: cube.stats().tMean, T: new Float32Array(NC), XI: new Float32Array(NC), XV: new Float32Array(NC), ST: new Uint8Array(NC), ICE: new Uint8Array(NC),
    RI: new Float32Array(NC), RL: new Float32Array(NC), PT: new Float32Array(NC), D: new Float32Array(NC), LAY: new Uint8Array(NC), IV: new Float32Array(NC), DIR: new Int8Array(NC), tMeltZ: new Float32Array(n),
    RV: new Float32Array(NC), FV: new Float32Array(NC), pamb: F.pamb, lawZ: new Float64Array(6 * n).fill(NaN), iceZ: new Uint8Array(n) };
  S.g = F.g; profiles(S, B); o.D.set(B.cd); o.LAY.set(B.clay); o.DIR.set(B.cdir);
  for (let c = 0; c < NC; c++) o.IV[c] = F.ST[c] !== 0 && B.cd[c] > 0 ? 1 - B.clf[c] : 0;
  for (let c = 0; c < NC; c++) {
    o.ST[c] = F.ST[c]; if (F.ST[c] === 0) continue;
    o.T[c] = F.T[c]; o.XI[c] = F.XI[c]; o.XV[c] = F.XV[c]; o.ICE[c] = F.ICE[c]; o.PT[c] = F.PT[c];
    o.RI[c] = F.FI[c] > 0.02 ? F.M[c] * F.XI[c] / (F.FI[c] * V) : 0;
    o.RL[c] = F.FL[c] > 0.02 ? F.M[c] * (1 - F.XI[c] - F.XV[c]) / (F.FL[c] * V) : 0;
    o.FV[c] = F.FV[c]; o.RV[c] = F.FV[c] > 0.02 ? F.M[c] * F.XV[c] / (F.FV[c] * V) : 0;
  }
  for (let k = 0; k < n; k++) {
    const c = (k * n + mid) * n + mid, p = F.ST[c] !== 0 ? F.PT[c] : F.pamb, key = Math.round(2000 * Math.log(p));   // pressures within a 2000th of each other share one reading
    if (!meltAt.has(key)) { if (meltAt.size > 4000) meltAt.clear(); meltAt.set(key, cube.scan(p).tm); }
    o.tMeltZ[k] = meltAt.get(key);
    if (!rowAt.has(key)) { if (rowAt.size > 4000) rowAt.clear(); rowAt.set(key, cube.row(p)); }
    const r = rowAt.get(key); if (r) { o.iceZ[k] = r.ice; o.lawZ.set(r.law, 6 * k); }
  }
  return o;
}
function stats() {
  fresh();
  const s = cube.stats(), L = cube.lines(), A = cube.asked(), F = cube.F; let ph = [0, 0, 0, 0, 0, 0, 0, 0], liq = 0, liqV = 0, vapV = 0, vvol = 0, bub = 0, dense = 0;
  for (let c = 0; c < F.M.length; c++) { if (F.ST[c] === 0) continue; if (F.XI[c] > 0) ph[F.ICE[c]] += F.M[c] * F.XI[c]; liq += F.M[c] * (1 - F.XI[c] - F.XV[c]); vvol += F.FV[c] * F.PHI[c]; liqV += F.FL[c] * F.V; if (F.XV[c] > 0) vapV += F.FV[c] * F.V;
    const d = F.FL[c] + F.FI[c]; if (F.ST[c] === 2 && d >= 0.5) { dense++; bub += F.FV[c]; } }
  let top = 0, tm = 0; for (let q = 2; q < 8; q++) if (ph[q] > tm) { tm = ph[q]; top = q; }
  return { ...s, tBoil: L.tBoil, tMelt: L.tMelt, rate, asked, iceKind: top, liquid: liq / (s.mass || 1), steamVol: vvol / F.M.length, bubbles: dense ? bub / dense : 0, dx: cube.dx, dz: cube.dz,
    supercrit: s.p >= P_CRIT && s.tMean >= T_CRIT, paused, failed, pools, tickMs, fillMs, loopsS, lidRate, parts: parts(), tCrit: T_CRIT, pCrit: P_CRIT,
    boilSet: A.tb, meltSet: A.tm, rhoLiq: liqV > 0 ? liq / liqV : 0, rhoVap: vapV > 0 ? s.steamMass / vapV : 0, water: WATER.name, limits: { tlo: TLO, thi: THI, ptop: PTOP / ATM }, pace, reach, beats: cube.beats, beatMs: cube.beatMs, ticksBeat, fold: F.fold, syncMs, frameMs };
}
function post() { fresh(); const a = bufs.pop(), b = bufs.pop(); S.g = cube.F.g; const w0 = performance.now(); fillAtlas(S, B, a, b); wFill += performance.now() - w0; nFill++; postMessage({ t: 'frame', a, b, s: stats() }, [a.buffer, b.buffer]); dirty = false; }
// The page asks for time in one of two ways: by asks for seconds (add), or by a pace, so many seconds of the water a
// second of the host's clock, or Infinity for as fast as it goes. Under a pace the engine moves the goal itself.
function setPace(x) {
  const was = pace; pace = x === null || x === undefined ? null : x === 'max' || x === Infinity ? Infinity : Math.max(0, +x || 0);
  if (pace !== was) { goal = cube.time; paceAt = performance.now(); rate = 0; rateT = 0; askedT = 0; rateW = paceAt; dirty = true; }
}
function paced(now) {
  if (pace === null) return goal;
  const w = (now - paceAt) / 1000; paceAt = now;
  if (pace === Infinity) return Infinity;
  if (!paused && !failed) { goal += pace * w; const cap = cube.time + Math.max(GOAL_AHEAD, 0.2 * pace); if (goal > cap) goal = cap; askedT += pace * w; }
  return goal;
}
function loop() {
  if (stopped) return;
  try {
    let busy = false; const start = performance.now(), end = paced(start), time = cube.time;
    // The engine runs to a time: it beats while the cube's time is under the goal. A goal nearer than the kernel's
    // next beat waits for the next picture, so that a picture costs one beat and no more.
    if (!paused && !failed && time < end && (end - time >= cube.X.f_next() || start - lastRun >= frameMs)) {
      const w0 = performance.now(); lastRun = w0; nTick += cube.advanceTo(end, SLICE_MS); wTick += performance.now() - w0; const made = cube.time - time; rateT += made; beatT += made; dirty = true; busy = cube.time < end;
      // The stop. The kernel counts an amount it refused to move (bad), and a composite's mass can read under 0
      // (neg): from either on, what the module holds is no longer water's state, and the cube's time stands until a
      // fresh pool. A read that left the sheet (off) is no stop: the kernel keeps that composite as it was, and the
      // page shows the count.
      if (Number(cube.X.f_count(4)) > 0) fresh();
    }
    if (!failed && !cube.stale && (cube.F.bad > 0 || cube.F.neg > 0)) { failed = true; postMessage({ t: 'error', msg: 'The water left what the engine can hold at ' + cube.F.time.toFixed(2) + ' s of the cube: the kernel refused ' + cube.F.bad + ' amounts, and ' + cube.F.neg + ' cells read a mass under 0. Press Start again.' }); }
    const now = performance.now(); loops++;
    if (now - rateW > 1000) { const w = (now - rateW) / 1000; rate = rate > 0 ? 0.6 * rate + 0.4 * rateT / w : rateT / w; asked = 0.6 * asked + 0.4 * askedT / w; rateT = 0; askedT = 0; rateW = now; dirty = true;   // smoothed over a few seconds
      { const lidM = cube.lidMass(), t = cube.time, dtc = t - timePrev; if (dtc > 0) lidRate = 0.6 * lidRate + 0.4 * (lidM - lidPrev) / dtc / cube.m0; else if (dtc < 0) lidRate = 0; lidPrev = lidM; timePrev = t; }   // the share of the water the lid condenses each second
      // reach: how many times real time the beats alone ran in this window, by the host's clock, apart from the
      // pictures
      if (nTick) { reach = 1000 * beatT / Math.max(wTick, 1e-3); const ticks = cube.ticks; ticksBeat = (ticks - tick0) / nTick; tick0 = ticks; }
      tickMs = nTick ? wTick / nTick : 0; fillMs = nFill ? wFill / nFill : 0; syncMs = nSync ? wSync / nSync : 0; frameMs = Math.max(FRAME_MS, 3 * (fillMs + syncMs)); loopsS = loops / w; wTick = 0; nTick = 0; beatT = 0; wFill = 0; nFill = 0; wSync = 0; nSync = 0; loops = 0; }
    if (dirty && now - lastFrame >= Math.max(frameMs, every) && bufs.length >= 2) { lastFrame = now; post(); }
    if (busy) chan.port2.postMessage(0); else setTimeout(loop, 8);
  } catch (e) { failed = true; postMessage({ t: 'error', msg: String((e && e.stack) || e) }); setTimeout(loop, 50); }
}
// the page's messages. `cells` asks for every cell as it stands (the zoom's hand-down). `set` carries the controls:
// tempK (the held faces' temperature), pressAtm, gravG, tiltXDeg, tiltYDeg and faces (which faces are held: all, top,
// floor, wall, none). `state` asks for the kernel's digest of the water, its counts and the cube's numbers as they
// stand, without a picture.
const answer = (ev) => {
  const m = ev.data;
  try {
    switch (m.t) {
      case 'init': if (m.slice) SLICE_MS = m.slice; whole = !!m.whole; make(m.n || 15, m.T || 300); for (let i = 0; i < BUFS; i++) bufs.push(new Float32Array(ATLAS_FLOATS)); if (m.pace !== undefined) setPace(m.pace); postMessage({ t: 'ready', n: cube.n, water: WATER.name }); if (!started) { started = true; loop(); } break;
      case 'set': cube.set(m); break;
      case 'shove': { cube.shove(m.ax, m.ay, m.az || 0); const q = cube.push; for (let a = 0; a < 3; a++) q[a] = Math.min(PUSH_MAX, Math.max(-PUSH_MAX, q[a])); break; }
      case 'reset': if (m.n && m.n !== cube.n) make(m.n, m.T || 300); else { cube.reset(m.T || 300); link(); pools++; tick0 = 0; failed = false; } goal = 0; paceAt = performance.now(); break;
      case 'pace': setPace(m.x); break;
      // how often a picture goes back at most (milliseconds; 0 for the engine's own rate), and the engine's turn: a
      // cube that the page runs and does not draw sends a few pictures a second
      case 'draw': every = m.every || 0; if (m.slice) SLICE_MS = m.slice; dirty = true; break;
      // An ask moves the goal. The goal stands at most a quarter second of the cube ahead of the cube's time, or two
      // of the page's asks where those are more. One ask for whole seconds from a fresh pool sets the goal to that
      // time exactly, so such a run ends on the same tick on every machine.
      case 'add': if (pace !== null) break; askedT += m.dt; if (!paused) { goal += m.dt; const cap = cube.time + Math.max(GOAL_AHEAD, 2 * m.dt); if (goal > cap) goal = cap; } break;
      case 'pause': paused = !!m.on; dirty = true; break;   // a picture of the cube as it stands follows
      case 'cells': postMessage({ t: 'cells', id: m.id, c: cells() }); break;
      case 'state': { fresh(); const F = cube.F; postMessage({ t: 'state', id: m.id, n: cube.n, digest: cube.digest(), time: F.time, ticks: cube.ticks, beats: cube.beats, goal, counts: { off: F.off, isoFail: F.isoFail, bad: F.bad, neg: F.neg, guards: F.guards }, ledgers: [0, 1, 2, 3, 4].map((i) => cube.ledger(i)), s: stats() }); break; }
      case 'buf': if (bufs.length <= BUFS - 2) bufs.push(m.a, m.b); break;
    }
  } catch (e) { postMessage({ t: 'error', msg: String((e && e.stack) || e) }); }
};
return { answer, stop() { stopped = true; chan.port1.close(); return pools; }, get pools() { return pools; }, get grid() { return cube.n; }, get pace() { return pace; } };

}
// The start. The first message carries the module, the sheet and the water. The module is instantiated with no
// imports, the sheet is written where the module says it reads it (p_base) and booted (p_boot). Messages that come
// before the module stands wait their turn. After that every message goes to the engine. A later { t: 'water', sheet,
// water, n, T } lays the other water: a fresh instance of the same module and a fresh pool, at the pace that stood.
function walkEngine(postMessage, self) {
  let engine = null, starting = false, code = null; const waiting = [];
  const fail = (e) => { starting = false; postMessage({ t: 'error', msg: String((e && e.stack) || e) }); };
  const start = (m) => {
    if (!m.sheet || !m.water || !(m.kernel || code)) throw new Error('the engine starts with the kernel, a sheet and its water');
    starting = true;
    (code ? Promise.resolve(code) : WebAssembly.compile(m.kernel)).then((mod) => { code = mod; return WebAssembly.instantiate(mod, {}); }).then((made) => {
      const X = made.exports, bytes = new Uint8Array(m.sheet);
      new Uint8Array(X.memory.buffer).set(bytes, X.p_base());
      const took = X.p_boot(bytes.length);
      if (!(took > 0)) throw new Error('the kernel did not take the sheet of water\'s phases (p_boot gave ' + took + ')');
      const was = engine, first = { n: was ? was.grid : 15, pace: was ? was.pace : null, ...m, t: 'init' };
      engine = defineEngine(X, triplesOf(bytes)['Ih-L-V'] || null, m.water, was ? was.stop() : 0, postMessage);
      starting = false; engine.answer({ data: first });
      while (waiting.length && !starting) take(waiting.shift());
    }).catch(fail);
  };
  const take = (ev) => { const m = ev.data; if (!engine || (m && m.t === 'water')) start(m || {}); else engine.answer(ev); };
  self.onmessage = (ev) => { try { if (starting) waiting.push(ev); else take(ev); } catch (e) { fail(e); } };
}
root.walkEngine = walkEngine;
if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) walkEngine(root.postMessage.bind(root), root);
})(typeof self !== 'undefined' ? self : globalThis);
