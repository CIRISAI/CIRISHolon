// docs/water-cube/beat-engine.js: the water cube page's engine (walk-engine.js) on the kernel's beats, for either
// water. It answers the same messages and a few more (engine/kernel/live5h/README.md). It sends the numbers of its
// cells where walk-engine.js sends two drawn pictures: the page draws them with Holon-draw (smooth.js). It is edited
// by hand, and engine/kernel/live5h/check.mjs checks it against walk-engine.js.
// The water is the kernel's: this script starts the module (engine/kernel/kernel_s6c.wasm), hands it a water's sheet
// of phases and its six numbers, and changes the water through the module's calls alone. It holds no flow and no
// reader of the sheet of its own. The flow is a declared model, and the page claims no certified result.
// It runs in a worker (new Worker('beat-engine.js')) or on the page's thread (self.walkEngine(post, scope)). Its
// first message is { t: 'init', kernel: <the bytes of kernel_s6c.wasm>, sheet: <the bytes of the water's sheet>,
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
// (engine/kernel/kernel_s6c.wasm; its briefs are FLOW.md, CELLS.md, TOW.md and OPEN.md in engine/kernel/briefs). The
// water is the module's.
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
const C_NEXT = 0, C_FOLD = 3, C_BEATS = 4, C_STICKS = 5, C_COUR = 6, RUN_MAX = 4096;
// The shortest beat, as a share of a tick. The kernel divides what the pressure missed by the length of the beat
// before (CELLS.md B5), so a beat after a sliver of a second throws the pressures off, by hundreds of atmospheres in a
// strong wave. A time nearer than this share of a tick counts as reached, and no beat is made for it.
const SLIVER = 1 / 64;
// where the surface passes from one layer of composites to the next: a composite filled to within NEAR of nothing or
// of all, and moving by more than MOVES of itself a tick, holds the beats at one tick for the LOUD ticks that follow
const NEAR = 0.2, MOVES = 1e-4, LOUD = 16;
// THE WHITE OF WATER. Water, steam and ice are clear. Drops in air, bubbles in water and crystals of ice throw light
// aside at every face they have, and together they are white. The page draws a cell as white as the sizes and the
// shares below make it, and nothing else is white. These numbers are measured ones, declared here; none is fitted to
// a picture.
//   TURNED   of the light that one drop or bubble throws aside, the part that is turned back (1 less the mean cosine,
//            0.85 for the drops of a cloud); it blocks twice its own shadow (large spheres)
//   PULL     the pull of water's surface at 300 K, N/m (real water 0.0717, the kernel's own water 0.074 +- 0.003)
//   WEBER    a drop is torn where the air's push on it passes this many times the pull of its surface
//   RAIN     the air's push that carries the largest raindrops as they fall, Pa: 9 m/s in air of 1 atm. It is a
//            drop's own weight over its shadow, so it is the same in any air, and on no drop is the push less
//   MIST     a drop or a crystal in steam, m
//   BUBBLE   a bubble in water, m: the largest that the stirring at which froth begins does not tear (Hinze)
//   AIR      the air as a gas, J/kg/K
//   ROOM     the room that the air's molecules take themselves, m3/kg (van der Waals' b, by its 132.5 K and 3.77 MPa)
const TURNED = 0.15, PULL = 0.072, WEBER = 12, RAIN = 95, MIST = 2e-5, BUBBLE = 2e-3, AIR = 287.05, ROOM = 1.26e-3;
// THE FROTH. The flow holds the air as a pressure, so its water holds no air. It does say where water runs into
// water: there the energy of the jump of speed is lost to heat, and part of it carries air down.
//   LIFTS    the part of that energy spent against the lift of the air (4 to 50 in a hundred are measured)
//   HOLDS    the air's share of froth
//   RISE     how fast the bubbles rise out of it, m/s
//   STIRS    water slower than this everywhere makes no froth, m/s, and FROTH_STEP how often the stirring is read
const LIFTS = 0.1, HOLDS = 0.05, RISE = 0.25, STIRS = 4, FROTH_STEP = 0.25, RHO = 1000;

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
    this.faces3 = ['UX', 'UY', 'UZ'].map((nm) => new Float64Array(buf, base + A_FIRST + ARRAYS.indexOf(nm) * A_STEP, A_STEP / 8));
    this.u = [new Float64Array(NC), new Float64Array(NC), new Float64Array(NC)]; this.froth = new Froth(this);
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
  // Each composite's speed along x, y and z, m/s: the mean of its two faces'. A folded box holds one slice and has no
  // motion across the fold.
  speeds() {
    const n = this.n, nx = this.words.getInt32(W_NX, true), ny = this.words.getInt32(W_NY, true), [UX, UY, UZ] = this.faces3, [u, v, w] = this.u;
    for (let k = 0, c = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++, c++) {
      const a = nx === 1 ? 0 : i, b = ny === 1 ? 0 : j, x = (k * ny + b) * (nx + 1) + a, y = (k * (ny + 1) + b) * nx + a, z = (k * ny + b) * nx + a;
      u[c] = nx === 1 ? 0 : 0.5 * ((i ? UX[x] : 0) + (i < n - 1 ? UX[x + 1] : 0));
      v[c] = ny === 1 ? 0 : 0.5 * ((j ? UY[y] : 0) + (j < n - 1 ? UY[y + nx] : 0));
      w[c] = 0.5 * ((k ? UZ[z] : 0) + (k < n - 1 ? UZ[z + nx * ny] : 0));
    }
    return this.u;
  }
  // no water of the last beat was faster than this, m/s (cour: the most of a composite crossed in a tick)
  get fastest() { return this.X.f_cell(C_COUR) * this.dz / this.X.f_dt(); }
  get time() { return this.X.f_time(); }
  // the cube stands at the time t, or so near under it that the beat left would be a sliver
  reached(t) { return t - this.X.f_time() < SLIVER * this.X.f_dt(); }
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
    while (!this.reached(t)) {
      const w1 = performance.now(), room = budgetMs - (w1 - w0); if (n && room <= 0) break;
      const most = budgetMs === Infinity ? RUN_MAX : this.beatMs > 0 ? Math.max(1, Math.min(RUN_MAX, Math.floor(room / this.beatMs))) : 1;
      // while the water is fast a run is a quarter second at most, froth or none, so that the froth sees each crash
      const many = this.fastest < STIRS ? most : Math.max(1, Math.min(most, Math.floor(FROTH_STEP / X.f_next()))), made = this.step(t, many); if (!made) break;
      this.froth.go();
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

// The froth on the water: for each column of the cube, the metres of air held in the water under its surface. It is the
// picture's: the kernel's water neither knows of it nor feels it.
//   Where water runs into water at a face, the composite that takes it in shares its speed, and half the mass that
//   came in times the square of the jump is lost to heat (the donor-cell rule: FLOW.md B6). The jump is read after
//   each composite's own slope of speed, so that a smooth swing has none and a crash has all of it.
//   The loss in a column's top composite and the two over and under it, a square metre, is the stirring there. It
//   breaks the surface where it can lift the water against its weight and its surface's pull at one and the same size:
//   over (g^5 PULL / RHO)^(1/4), 1.6 W/kg at 1 g. What is over that spends LIFTS of itself on carrying air down.
//   A layer of froth that holds a metres of air is a / HOLDS deep, and holding it there costs RHO g a^2 / (2 HOLDS).
//   The bubbles rise out at RISE. The top water's level motion carries the froth along and gathers it.
class Froth {
  constructor(cube) {
    const n = cube.n, SZ = n * n, NC = SZ * n;
    this.cube = cube; this.t = cube.time; this.air = new Float32Array(SZ); this.next = new Float64Array(SZ); this.some = false;
    this.lost = new Float64Array(NC); this.slope = [new Float64Array(NC), new Float64Array(NC), new Float64Array(NC)]; this.mass = new Float64Array(NC); this.top = new Int32Array(SZ);
    // of the thrown water in each composite: 0 none seen, 1 on its way through, 2 through; how far its head and its tail
    // are, in parts of the way across; and the part between the two
    this.way = new Uint8Array(NC); this.was = new Uint8Array(NC); this.head = new Float32Array(NC); this.tail = new Float32Array(NC); this.seen = new Float32Array(NC);
  }
  // the pull down that the water feels, m/s2: weight and push together
  get weight() { const c = this.cube; return Math.max(Math.hypot(c.gx, c.gy, c.gz), 0.05 * G0); }
  // after a run of beats: the froth goes on by the time that passed
  go() {
    const c = this.cube, D = c.time - this.t, nx = c.words.getInt32(W_NX, true), ny = c.words.getInt32(W_NY, true);
    if (nx !== c.n || ny !== c.n) { this.t = c.time; if (this.some) { this.air.fill(0); this.some = false; } this.way.fill(0); this.seen.fill(0); return; }
    if (D < 0.8 * FROTH_STEP) return;
    this.t = c.time; this.fly(D);
    if (this.some || c.fastest >= STIRS) this.step(D);
  }
  // Thrown water is seen as far as its own speed has brought it. In each beat the flow hands on a part of all the water
  // of a composite, so a little of it runs ahead by a composite a beat, whatever its speed; and in the air a hundred
  // thousandth of water is seen already. So each composite with thrown water keeps a head and a tail. The head sets out
  // where water comes in from a composite that is crossed, at the height the water stands at there, and goes at the
  // speed of the fastest face. The tail sets out when less than half as fast a stream follows. What lies between the
  // two is seen, and the next composite has its share only when the head is through.
  fly(D) {
    const c = this.cube, n = c.n, n1 = n + 1, SZ = n * n, NC = SZ * n, { ST, SET, FL, FI } = c.src, [UX, UY, UZ] = c.faces3, { way, was, head, tail, seen } = this, X = D / c.dx, Z = D / c.dz;
    was.set(way);
    for (let q = 0, k = 0; k < n; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++, q++) {
      const st = ST[q], d = FL[q] + FI[q];
      if (st === EMPTY) { way[q] = 0; seen[q] = 0; continue; }
      if (st === FULL || SET[q] || d >= 0.5) { way[q] = 2; head[q] = 1; tail[q] = 0; seen[q] = 1; continue; }
      const x = (k * n + j) * n1 + i, y = (k * n1 + j) * n + i, z = (k * n + j) * n + i;
      const a = i ? UX[x] * X : 0, b = i < n - 1 ? -UX[x + 1] * X : 0, e = j ? UY[y] * X : 0, f = j < n - 1 ? -UY[y + n] * X : 0, g = k ? UZ[z] * Z : 0, h = k < n - 1 ? -UZ[z + SZ] * Z : 0;   // the way made in, through each face
      const goes = Math.max(Math.abs(a), Math.abs(b), Math.abs(e), Math.abs(f), Math.abs(g), Math.abs(h));
      let comes = 0; if (was[q - 1] === 2) comes = a; if (was[q + 1] === 2 && b > comes) comes = b; if (was[q - n] === 2 && e > comes) comes = e; if (was[q + n] === 2 && f > comes) comes = f; if (h > comes && was[q + SZ] === 2) comes = h;
      const under = g > comes && was[q - SZ] === 2; if (under) comes = g;
      if (!way[q]) {
        if (!(comes > 0)) { seen[q] = 0; continue; }
        way[q] = 1; tail[q] = 0; head[q] = under && SET[q - SZ] ? FL[q - SZ] + FI[q - SZ] - 1 : 0;
      }
      head[q] = Math.min(1, head[q] + goes); if (head[q] >= 1) way[q] = 2;
      const late = goes - 2 * comes; tail[q] = Math.max(0, tail[q] + (late > 0 ? late : -comes));
      if (tail[q] >= 1) { way[q] = 0; seen[q] = 0; } else seen[q] = Math.max(0, head[q] - tail[q]);
    }
  }
  step(D) {
    const c = this.cube, n = c.n, SZ = n * n, NC = SZ * n, m = c.m32, k40 = R40 * c.V, { mass, top, air, next } = this, { ST, SET, FL, FI } = c.src;
    for (let q = 0; q < NC; q++) mass[q] = (m[2 * q] + m[2 * q + 1] * W32) * k40;
    const u = c.speeds(), g = this.weight, fast = c.fastest >= STIRS;
    // the top of the water in each column, as the flow's own top face finds it
    for (let q = 0; q < SZ; q++) { let a = NC - SZ + q; while (a >= 0 && !(ST[a] !== EMPTY && (ST[a] === FULL || SET[a]) && FL[a] + FI[a] >= 0.05)) a -= SZ; top[q] = a; }
    if (fast) this.jumps(u);
    // the froth goes with the top water: what leaves a column comes to the one beside it
    let most = 0; for (let q = 0; q < SZ; q++) if (top[q] >= 0) most = Math.max(most, Math.abs(u[0][top[q]]) + Math.abs(u[1][top[q]]));
    const parts = Math.max(1, Math.ceil(most * D / (0.9 * c.dx)));
    for (let p = 0; p < parts; p++) {
      const by = D / parts / c.dx;
      for (let q = 0; q < SZ; q++) next[q] = air[q];
      for (let a = 0; a < 2; a++) for (let q = 0; q < SZ; q++) {
        if ((a ? (q / n) | 0 : q % n) === n - 1) continue;
        const r = q + (a ? n : 1); if (top[q] < 0 || top[r] < 0) continue;
        const v = 0.5 * (u[a][top[q]] + u[a][top[r]]), f = v * by * (v > 0 ? air[q] : air[r]); next[q] -= f; next[r] += f;
      }
      for (let q = 0; q < SZ; q++) air[q] = next[q] > 0 ? next[q] : 0;
    }
    const starts = Math.pow(g ** 5 * PULL / RHO, 0.25), area = c.dx * c.dx, W = this.lost, out = HOLDS * RISE * Math.sqrt(g / G0) * D; let some = false;
    for (let q = 0; q < SZ; q++) {
      const a = top[q]; let h = air[q] - out; if (!(h > 0)) h = 0;
      if (a < 0 || FI[a] > FL[a]) h = 0;   // no water here, or ice on top of it
      else if (fast && (a + SZ < NC || FL[a] < 0.999)) {
        const up = a + SZ < NC ? a + SZ : -1, dn = a >= SZ ? a - SZ : -1;
        const over = (W[a] + (up >= 0 ? W[up] : 0) + (dn >= 0 ? W[dn] : 0) - starts * (mass[a] + (dn >= 0 ? mass[dn] : 0))) / area;
        if (over > 0) h = Math.min(HOLDS * c.dz, Math.sqrt(h * h + 2 * HOLDS * LIFTS * over * D / (RHO * g)));
      }
      air[q] = h; if (h > 1e-6) some = true;
    }
    this.some = some;
  }
  // the energy lost each second where water runs into water, W, in the composite that takes it in
  jumps(u) {
    const c = this.cube, n = c.n, SZ = n * n, NC = SZ * n, M = this.mass, W = this.lost, S = this.slope, [UX, UY, UZ] = c.faces3, n1 = n + 1;
    W.fill(0);
    for (let a = 0; a < 3; a++) {
      const st = a === 0 ? 1 : a === 1 ? n : SZ, edge = a === 2 ? c.dz : c.dx;
      for (let b = 0; b < 3; b++) { const v = u[b], s = S[b];
        for (let q = 0; q < NC; q++) {
          if (!(M[q] > 0)) { s[q] = 0; continue; }
          const at = a === 0 ? q % n : a === 1 ? ((q / n) | 0) % n : (q / SZ) | 0, x = v[q];
          // a wall gives the speed back: turned round along the wall's own axis, as it is along the others
          let lo, hi;
          if (at === 0) lo = a === b ? -x : x; else if (M[q - st] > 0) lo = v[q - st]; else { s[q] = 0; continue; }
          if (at === n - 1) hi = a === b ? -x : x; else if (M[q + st] > 0) hi = v[q + st]; else { s[q] = 0; continue; }
          const p = x - lo, r = hi - x; s[q] = p * r <= 0 ? 0 : Math.abs(p) < Math.abs(r) ? p : r;
        }
      }
      for (let q = 0; q < NC; q++) {
        const i = q % n, j = ((q / n) | 0) % n, k = (q / SZ) | 0; if ((a === 0 ? i : a === 1 ? j : k) === n - 1) continue;
        const d = q + st; if (!(M[q] > 0 && M[d] > 0)) continue;
        const un = a === 0 ? UX[(k * n + j) * n1 + i + 1] : a === 1 ? UY[(k * n1 + j + 1) * n + i] : UZ[d]; if (un === 0) continue;
        let jump = 0; for (let b = 0; b < 3; b++) { const x = (u[b][d] - 0.5 * S[b][d]) - (u[b][q] + 0.5 * S[b][q]); jump += x * x; }
        W[un > 0 ? d : q] += 0.5 * Math.abs(un) / edge * M[un > 0 ? q : d] * jump;
      }
    }
    return W;
  }
}

// What the page draws of a cell. A cell at the water's surface is drawn with its dense part lying in its lower share.
// A partly frozen cell says how much ice it holds, not where the ice is. Where such a cell stands alone between a
// neighbour that is all ice and one that is all liquid, it holds the edge of the ice: its ice lies against the icy
// neighbour (cdir below), so that the edge sits inside the cell where the cell's share of ice puts it. Where partly
// frozen cells lie side by side (slush), the picture leaves the ice spread, as the engine holds it. The page's zoom
// reads the same choice (cells, below).
// a cell is partly frozen between these two shares of ice; under the first it is all liquid, over the second all ice
const MUSH_LO = 0.001, MUSH_HI = 0.999;

function makeFields(nx, ny, nz) {
  const NC = nx * ny * nz;
  return { nx, ny, nz, cd: new Float32Array(NC), clf: new Float32Array(NC), cdir: new Int8Array(NC), clay: new Uint8Array(NC),
    mist: new Float32Array(NC), thrown: new Float32Array(NC), bubs: new Float32Array(NC) };
}

// S: the engine's cells { nx, ny, nz, V, g, dx, p, M, T, FL, FI, FV, XV, XI, ST, SET, ICE }, their speeds u and the
// froth's air, and the part of each cell that its thrown water has reached
// A state for the page's picture: LANES numbers a cell, each for all cells, x fastest, then y, then z (z is up), as
// Holon-draw's smoother reads them (engine/crates/holon-draw-fluid): the liquid's and the ice's share of the cell; its
// temperature in K, 0 where it holds no water; how white the drops and the crystals in its steam make it; how white the
// water thrown into its air makes it; the metres of air in the froth of its column; how white the steam's bubbles in
// its water make it; and how its parts lie: 1 where the dense part lies in the lower share, plus twice the ice's side
// (0 none, else 1 to 6 for the low and the high side along x, y and z).
//   How white: the share of the light that a layer as deep as the cell is wide throws back, from 0 to 1. Spheres of
//   size d that fill the share f of a layer L deep turn w = 3/4 (3 TURNED f (1 - f) L / d) of the light, one after
//   another, and the layer throws back w / (1 + w) of it. A cell 105 m wide is half white with 6 parts of mist in ten
//   million, 6 of bubbles in 100,000, or 4 of drops at 20 m/s in 100,000.
const LANES = 8;
function pack(S, B, o) {
  profiles(S, B);
  const { cd, clf, cdir, clay, mist, thrown, bubs } = B, NC = cd.length, SZ = B.nx * B.ny, { T, ST } = S;
  for (let c = 0; c < NC; c++) {
    const d = cdir[c]; o[c] = cd[c] * clf[c]; o[NC + c] = cd[c] * (1 - clf[c]); o[2 * NC + c] = ST[c] === EMPTY ? 0 : T[c];
    o[7 * NC + c] = clay[c] + 2 * (d === 0 ? 0 : d < 0 ? -2 * d - 1 : 2 * d);
  }
  o.set(mist, 3 * NC); o.set(thrown, 4 * NC); o.set(bubs, 6 * NC);
  for (let k = 0; k < B.nz; k++) o.set(S.air, 5 * NC + k * SZ);
}
// each cell's dense share (cd), the liquid's part of it (clf), and whether that dense part lies in the cell's lower
// share (clay). The page's zoom reads them too (cells).
function profiles(S, B) {
  const { nx, ny, nz } = B, SZ = nx * ny, { T, FL, FI, FV, ST, SET, ICE } = S, grav = S.g > 0;
  const { cd, clf, cdir, clay, mist, thrown, bubs } = B, [ux, uy, uz] = S.u, deep = 0.75 * 3 * TURNED * S.dx, white = (x) => { const w = deep * x; return w / (1 + w); };
  // each cell: its dense share, the liquid's part of that, whether the dense part lies in the lower share, and how
  // white it is
  for (let c = 0; c < SZ * nz; c++) {
    const st = ST[c];
    mist[c] = 0; thrown[c] = 0; bubs[c] = 0;
    if (st === EMPTY) { cd[c] = 0; clf[c] = 1; clay[c] = 0; continue; }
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
    // more than half water is water with bubbles in it, less than half is drops: in steam a mist, in air what was thrown
    // or torn off, as large as the air's push at its speed leaves them
    if (st === FULL) { if (!lay) { if (d >= 0.5) bubs[c] = white(FV[c] * (1 - FV[c]) / BUBBLE); else mist[c] = white(d * (1 - d) / MIST); } }
    else if (!lay && d < 0.5) thrown[c] = S.seen[c] * white(d * (1 - d) * (RAIN + S.p / (AIR * T[c] + ROOM * S.p) * (ux[c] * ux[c] + uy[c] * uy[c] + uz[c] * uz[c])) / (WEBER * PULL));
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
}

// ---- the engine's loop: the page asks for cube time, the engine gives what it can, and hands back its cells ----
// X is the kernel's module with the sheet booted, TRIPLE the sheet's point where ice, water and steam meet (kelvin,
// pascals); both come from the start (build_engine.mjs). The water is the module's: the loop changes it through the
// cube's calls alone (cube_k.mjs) and reads the rest. A state is due every FRAME_MS, or later where the states would
// take more than a third of the engine's time; and at every step of the water that the page's picture asks for.
const GOAL_AHEAD = 0.25, FRAME_MS = 33, PUSH_MAX = 12, BUFS = 4;
let SLICE_MS = 12;   // how long the engine runs before it looks at its messages again
const [T_CRIT, P_CRIT] = WATER.crit;   // the water's critical point, of its sheet's fluid
let cube = null, B = null, S = null, goal = 0, paused = false, lastFrame = 0, bufs = [], rate = 0, rateT = 0, rateW = 0, asked = 0, askedT = 0, dirty = true, failed = false, started = false, stopped = false, whole = false, every = 0, pace = null, paceAt = 0, play = null, sent = 0, work = 0, wanted = false, lastEnd = 0, frameMs = FRAME_MS, lastRun = 0, reach = 0, beatT = 0, ticksBeat = 0, tick0 = 0, wSync = 0, nSync = 0, syncMs = 0, wTick = 0, nTick = 0, wFill = 0, nFill = 0, tickMs = 0, fillMs = 0, loops = 0, loopsS = 0, lidPrev = 0, timePrev = 0, lidRate = 0;
const chan = new MessageChannel(); chan.port1.onmessage = () => loop();
function make(n, T) {
  cube = new Cube(X, n, { triple: TRIPLE, whole }); if (T && T !== 300) cube.reset(T);
  B = makeFields(n, n, n); link(); pools++; tick0 = 0;
  bufs = Array.from({ length: BUFS }, () => new Float32Array(LANES * n * n * n)); goal = 0; sent = 0; play = null; rateT = 0; askedT = 0; rateW = performance.now(); failed = false;
}
// The picture's builder reads the cube's own arrays. A fresh pool lays them again, so the link is made again after
// each. fresh() fills them from the module where beats were made since they were last filled.
function fresh() { if (!cube.stale) return; const w0 = performance.now(); cube.sync(); wSync += performance.now() - w0; nSync++; }
function link() {
  const F = cube.F, n = cube.n;
  S = { nx: n, ny: n, nz: n, V: F.V, g: F.g, p: F.pamb, dx: cube.dx, u: cube.u, air: cube.froth.air, seen: cube.froth.seen, M: F.M, T: F.T, FL: F.FL, FI: F.FI, FV: F.FV, XV: F.XV, XI: F.XI, ST: F.ST, SET: F.SET, ICE: F.ICE };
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
  S.g = F.g; S.p = F.pamb; cube.speeds(); profiles(S, B); o.D.set(B.cd); o.LAY.set(B.clay); o.DIR.set(B.cdir);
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
function post(now) {
  fresh(); const cells = bufs.pop(); S.g = cube.F.g; S.p = cube.F.pamb; const w0 = performance.now(); cube.speeds(); pack(S, B, cells); wFill += performance.now() - w0; nFill++;
  postMessage({ t: 'frame', cells, time: cube.time, work: (work + now) / 1000, s: stats() }, [cells.buffer]); dirty = false; sent = cube.time;
}
// The page asks for time in one of two ways: by asks for seconds (add), or by a pace, so many seconds of the water a
// second of the host's clock, or Infinity for as fast as it goes. Under a pace the engine moves the goal itself, or
// takes it from the page where the page plays the water out by a clock of its own (play: the goal, and the step of the
// water from one state to the next).
function setPace(x) {
  const was = pace; pace = x === null || x === undefined ? null : x === 'max' || x === Infinity ? Infinity : Math.max(0, +x || 0);
  if (pace !== was) { goal = cube.time; paceAt = performance.now(); rate = 0; rateT = 0; askedT = 0; rateW = paceAt; dirty = true; }
}
function paced(now) {
  if (pace === null) return goal;
  const w = (now - paceAt) / 1000; paceAt = now;
  if (play) { if (!paused && !failed && pace < Infinity) askedT += pace * w; return goal = play.goal; }
  if (pace === Infinity) return Infinity;
  if (!paused && !failed) { goal += pace * w; const cap = cube.time + Math.max(GOAL_AHEAD, 0.2 * pace); if (goal > cap) goal = cap; askedT += pace * w; }
  return goal;
}
function loop() {
  if (stopped) return;
  try {
    let ran = false; const start = performance.now(), end = paced(start), time = cube.time, stop = play ? Math.min(end, sent + play.step) : end;
    if (wanted) work += start - lastEnd;   // the clock between two turns with water still to make
    // The engine runs to a time: it beats while the cube's time is under the goal. A goal nearer than the kernel's
    // next beat waits for the next picture, so that a picture costs one beat and no more.
    if (!paused && !failed && !cube.reached(stop) && (stop - time >= cube.X.f_next() || start - lastRun >= frameMs)) {
      const w0 = performance.now(); lastRun = w0; nTick += cube.advanceTo(stop, SLICE_MS); wTick += performance.now() - w0; const made = cube.time - time; rateT += made; beatT += made; dirty = true; ran = true;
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
    if (dirty && bufs.length && (now - lastFrame >= Math.max(frameMs, every) || (play && cube.reached(sent + play.step)))) { lastFrame = now; post(ran ? now - start : 0); }
    lastEnd = performance.now(); if (ran) work += lastEnd - start;
    wanted = ran && !failed && !cube.reached(end);
    if (wanted) chan.port2.postMessage(0); else setTimeout(loop, 8);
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
      case 'init': if (m.slice) SLICE_MS = m.slice; whole = !!m.whole; make(m.n || 15, m.T || 300); if (m.pace !== undefined) setPace(m.pace); postMessage({ t: 'ready', n: cube.n, water: WATER.name }); if (!started) { started = true; loop(); } break;
      case 'set': cube.set(m); break;
      case 'shove': { cube.shove(m.ax, m.ay, m.az || 0); const q = cube.push; for (let a = 0; a < 3; a++) q[a] = Math.min(PUSH_MAX, Math.max(-PUSH_MAX, q[a])); break; }
      case 'reset': if (m.n && m.n !== cube.n) make(m.n, m.T || 300); else { cube.reset(m.T || 300); link(); pools++; tick0 = 0; failed = false; } goal = 0; sent = 0; play = null; paceAt = performance.now(); break;
      case 'pace': setPace(m.x); break;
      // the page plays the water out: the water's time to run to and from one state to the next; no goal ends it
      case 'play': play = m.goal === null ? null : m; break;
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
      case 'buf': if (bufs.length < BUFS && m.cells.length === LANES * B.cd.length) bufs.push(m.cells); break;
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
