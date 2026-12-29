// docs/water-cube/cube-own.js: the molecules of the kernel's own water, moved by the kernel.
//
// The far end of the zoom under "The kernel's own water". The molecules' law, their step and their places are the
// kernel's: kernel_s5g.wasm (engine/kernel/kernel_s5g.wasm, byte for byte) under the numbers of own-law.bin, one
// record of 25,376 bytes that stands in the module's memory at LAW_AT. Another law is another record. This file lays
// the box, calls the steps and reads the places; it computes no push. Places are classical: each molecule is at one
// place, and the spread walk of the same module, which the own water's sheet is walked with, costs 2.2 times as much.
//
// The box. The kernel's molecules stand between two soft walls, one below and one above, and come round on the other
// four sides. A wall pushes back a molecule whose centre has passed it. So:
//   ice     360 molecules of ordinary ice, as the kernel itself lays them (k_column), at the ice's weight in the
//           cube's cell. Its top and its bottom are free faces;
//   ice VI  480 molecules, 4 by 4 cells and 3 cells high, and ice VII 432, 6 by 6 cells and 6 high. The crystal and
//           its hydrogens are cube-atoms.js's (crystal), laid on the arm and the angle of this law. Ice VI's cell has
//           the measured crystal's proportions, 5.698 to 6.181, and its molecules begin at the measured places. Ice
//           VII is a cube. Such an ice stands only under a push. So its sides and its layers give it the cell's
//           weight, and the two walls stand closer than it is high, by squeezeOf(crystal, T, rho), where they hold it
//           at that weight. Its molecules at the walls have lost half of their bonds, and at its lightest more and
//           more of the quarter next to each wall leave their sites, for 20 ps and longer. Its inner half stays: of
//           the 216 of ice VII one at the most left its site in 30 ps;
//   water   360 molecules begun from a saved liquid (own-liquid.bin, walked by this law; make_own_liquid.mjs). Beside
//           a wall a liquid is thinner than inside, the more so the hotter it is. So the walls stand gapOf(T, rho)
//           farther apart than the cell's weight asks for, and the weight is read in the middle half of the liquid.
//           Under a push they stand closer than that. The saved liquid is laid into no flatter a box than OPEN of its
//           own height, and for a heavier liquid the walls close on it in the first CLOSING steps of its settling;
//   fluid   over the critical point the water's box, begun from the same liquid, with walls closer to it;
//   steam   360, 240 or 120 molecules put by chance, as many as the module's box takes at that weight.
// plan(d) says which box a start asks for, or why the kernel holds none: the module takes at most 2,048 waves of the
// far charges, which is a cube of LMOST angstroms a side (71 stops it, and a tall thin box of that room too;
// molecules rise 2 past each soft wall, and at 68 that stops it), and this file lays no crystal of ice II, III or V.
// ownRange(part, src) says which states of the cube's cells were run (engine/kernel/water_runs/page/own_runs.mjs, and
// own_runs.txt beside it).
//
// Heat: the kernel's own bath, which scales the velocities. The kernel reads the heat half a step off the places, and
// on a step of 5 femtoseconds that stands some kelvins over the heat at the places. The bath's mark is moved so that
// the places stand at the cell's temperature (OwnAtoms.steer).
//
// Units: angstrom, picosecond, atomic mass unit, kJ/mol, kelvin.
import { Runner, CrystalWatch, CRYSTALS, ICE_OF, KB, ACC, NA, rng, gas, crystal, serve } from "./cube-atoms.js";

export const OWN_KERNEL = { file: "kernel_s5g.wasm", size: 1819241, sha256: "315221ec2f2fcb800d3206a2c657de9526f83b40f086327a21bd24ed559ecc2b" };
// the law's record, its digest, and the sheet it goes with in that sheet's own words (waters.js, own.law). lay.sh
// --law writes this line.
export const LAW = { file: "own-law.bin", size: 25376, at: 0xAF60000, digest: "0xaa5b41eeeec36cc5", of: "the law 0xaa5b41eeeec36cc5 on the module 78f55aabf1a8, the spread walk" };
// what the sheet weighs, [K, kg/m3] (waters.js, own.states, whose words are in live5h/waters.mjs). set_law.mjs writes it.
export const SHEET = {"fluid":{"tc":649.2,"tLo":658,"T":667,"tHi":685,"rho":506},"ice":[[205,919.7],[230,917.3],[268.4,913.6]],"heavy":954.5,"water":[[266,1020.7],[300,1012],[414,932.2],[450,898],[473,873.3],[523,808.9],[565,735.9]],"pressed":[[270,1197.5],[300,1241.2],[450,1456.5],[527,1539.7],[640,1511.8]],"ice6":{"tLo":205,"tHi":383,"rhoLo":1316.8,"rhoHi":1516.5,"light":[[205,1322.7],[230,1316.8],[270,1343.3],[330,1397.9],[383,1463.2]]},"ice7":{"tLo":205,"tHi":527,"rhoLo":1564.2,"rhoHi":1760.3,"light":[[205,1609.3],[385,1564.6],[527,1680.3]]},"dense":114.6};
export const OWN_LIQUID = "own-liquid.bin";
export const OWN_DT = 0.005, LMOST = 65, SIDE_WATER = 21.0, OWN_SETTLE = { ice: 200, water: 400, steam: 400 };
const K_R = 0x1E90000, K_V = 0x1EAA000, K_TYPE = 0x1E8F900, K_ICE = 0x49B2000, K_COUNT = 640, K_FLOOR = 656, K_CEIL = 664, K_WALL = 0x1E60150, WALL = 40;
export const HEAVY_A3 = 1000 * 18.0154 / NA;      // kg/m3 times the room of one molecule, angstrom^3
const RISE = Math.sqrt(3) / 5, BATH_TAU = 0.05, OPEN = 0.9, CLOSING = 300;

// What the two walls stand apart past a liquid's own height, angstrom. A hotter liquid is thinner beside a wall, and
// beside its steam the walls stand up to 10.5 farther apart than it is high. A push closes the thin layers first. Then
// it drives the molecules' centres to the walls and into their springs, and half of each outermost molecule stands
// past them: so the walls end 4.6 closer than a pressed liquid is high. Fitted on 11 walks of 12 ps, at 300 to 640 K
// and 1,000 to 1,546 kg/m3, in which the walls followed the weight of the liquid's middle until it was the cell's
// (own_runs.mjs --walls reads such a place, and --gap the weight at a given one). The rule stands within 0.3 of each.
const light = (T) => { const L = SHEET.water; let i = 1; while (i < L.length - 1 && T > L[i][0]) i++; const [a, u] = L[i - 1], [b, v] = L[i]; return u + (v - u) * (Math.max(T, a) - a) / (b - a); };
// The one fluid over the critical point leaves a wall too, the more so the lighter and the nearer that point it is:
// 36 walks of 16 ps at 658, 667 and 685 K read 10.2, 8.2 and 7.3 angstroms at 445, 506 and 445 kg/m3, and 4 at 668.
const F = SHEET.fluid || null, isOne = (T) => !!F && T >= F.tc;
const besideOf = (T) => 1.5 + 0.034 * Math.max(0, T - 300);
export const gapOf = (T, rho) => isOne(T) ? Math.max(0.3, 9.2 - (rho - 445) / 40 - 0.08 * (T - 667)) : besideOf(T) - (besideOf(T) + 4.6) * (1 - Math.exp(-Math.max(0, rho - light(T)) / (145 + 0.4 * Math.max(0, T - 450))));
// Ice VI and ice VII: cells across and up, and the walls' push, kJ/mol a square angstrom. The module's own WALL gives
// way by an angstrom under 6 GPa, and a wall of 300 by 0.13. k_column takes a side of 18.7 angstrom or more. A crystal
// loosens from its two walls inward, so a tall box holds a hot one better: at 440 K and 1,650 kg/m3 ice VII of 7 by 7
// by 4 cells was lost in 12 ps, and 6 by 6 by 6 held.
export const PRESSED = { VI: { reps: [4, 4, 3], wall: 300 }, VII: { reps: [6, 6, 6], wall: 300 } };
// What the two walls stand closer than the crystal is high, angstrom. Fitted on walks of 4 to 6 ps in which the walls
// followed the crystal's weight until it was the cell's (own_runs.mjs --squeeze reads such a place): nine of ice VI
// at 240 to 350 K, from 0.41 to 2.04 angstrom, and six of ice VII at 240 to 440 K, from 1.31 to 1.86. The rule stands
// within 0.12 of the first and 0.03 of the second.
export const squeezeOf = (kind, T, rho) => { const u = kind === "VI" ? rho - 1400 + 0.4 * (T - 300) : rho - 1650 + 0.25 * (T - 300); return kind === "VI" ? 1.61 + 0.0073 * u - 3e-5 * u * u : 1.64 + 0.0023 * u - 6.7e-6 * u * u; };
function pressed(kind, T, rho) {
  const { cell, frac } = CRYSTALS[kind], [a, b, c] = PRESSED[kind].reps, k = Math.cbrt(frac.length * HEAVY_A3 / (rho * cell[0] * cell[1] * cell[2])), high = c * k * cell[2];
  return { n: a * b * c * frac.length, side: a * k * cell[0], high, tall: high - squeezeOf(kind, T, rho) };
}
// The states that were run, K and kg/m3 (own_runs.mjs). The corners lie a little outside what the sheet weighs, for a
// cell holds its own weight and a mean of phases. light and heavy are lines, read straight between their points: the
// least and the most weight that was run, by the heat. rhoLo and rhoHi hold at every heat
const iceEnd = SHEET.ice[2], last = SHEET.water[SHEET.water.length - 1], push = SHEET.pressed;
const along = (L, T) => { let i = 1; while (i < L.length - 1 && T > L[i][0]) i++; const [a, u] = L[i - 1], [b, v] = L[Math.min(i, L.length - 1)]; return b > a ? u + (v - u) * (Math.min(b, Math.max(a, T)) - a) / (b - a) : v; };
// ice VI and ice VII between the walls, as far as the sheet has them inside the page's sliders: from half a percent
// lighter than the sheet has them, for its light line is read to that. The walls cannot pull a crystal apart, and by
// Newton's law alone ice VI at its lightest is heavier than on the sheet: 1% under it, at 205 K and 1,309 kg/m3, its
// inside weighed 1,335, 2.0% over the cell. On its melting line ice VII loosens from its two walls inward: at 467,
// 487 and 507 K there 44 to 75 of its 432 molecules left their sites within 12 ps, some of the inside among them. So
// it is shown from `under` kelvins under that line on: the points of its light line from the least weight on are the
// melting line's, and they are laid that much colder
const ofIce = (S, under = 0) => { const turn = S.light.reduce((a, p) => (p[1] < a[1] ? p : a))[0]; return { tLo: S.tLo, tHi: S.tHi - under, light: S.light.map(([t, r]) => [t < turn ? t : t - under, Math.floor(0.995 * r)]), rhoHi: Math.ceil(1.01 * S.rhoHi) }; };
export const OWN_RANGES = { ice: { tLo: 205, tHi: Math.round(iceEnd[0] + 1.7), rhoLo: Math.floor(iceEnd[1] - 6), rhoHi: Math.ceil(SHEET.heavy + 5) },
  // the liquid: from beside its steam, to 565 K, up to beside its ice or under the page's most air. Hotter than 565 K
  // it was run under pressure alone, for there it is light only near its critical point
  water: { tLo: SHEET.water[0][0], tHi: push[push.length - 1][0], light: [[last[0], Math.floor(0.98 * last[1])], [push[push.length - 1][0], 1000]], heavy: push.map(([t, r]) => [t, Math.ceil(r + 10)]) },
  steam: { tLo: 400, tHi: 640, rhoLo: 13.1, rhoHi: Math.ceil(1.05 * SHEET.dense) },
  // the one fluid: the scene's cells weigh 0.89 to 1.09 of their mean, and up to 1.29 under some 690 atm
  ...(F ? { fluid: { tLo: F.tLo, tHi: F.tHi, rhoLo: Math.floor(0.88 * F.rho), rhoHi: Math.ceil(1.32 * F.rho) } } : {}),
  ...(SHEET.ice6 ? { ice6: ofIce(SHEET.ice6) } : {}), ...(SHEET.ice7 ? { ice7: ofIce(SHEET.ice7, 40) } : {}) };
// the range of a part of the cube, and the least and the most weight that was run at a heat
export const rangeOf = (part, kind) => OWN_RANGES[part !== "ice" ? part : { Ih: "ice", VI: "ice6", VII: "ice7" }[ICE_OF[kind]]];
export const leastAt = (R, T) => (R.light ? along(R.light, T) : R.rhoLo), mostAt = (R, T) => (R.heavy ? along(R.heavy, T) : R.rhoHi);
const num = (x) => (x >= 10 ? Math.round(x).toLocaleString("en-US") : x.toPrecision(2));
export function ownRange(part, p) {
  const R = rangeOf(part, p.kind); if (!R) return { why: part === "ice" ? OTHER : "The kernel's module holds molecules of water and nothing else." };
  if (part === "steam" && p.rho < R.rhoLo) return { why: thin(p.rho) };
  if (part !== "ice" && isOne(p.T)) { const Q = OWN_RANGES.fluid; if (p.T >= Q.tLo && p.T <= Q.tHi && p.rho >= Q.rhoLo && p.rho <= Q.rhoHi) return { ok: true };
    return { why: `The kernel's own water is one fluid above ${F.tc.toFixed(0)} K. Its law was run for that fluid from ${Q.tLo} to ${Q.tHi} K, weighing ${Q.rhoLo} to ${Q.rhoHi} kg/m³. This cell is at ${p.T.toFixed(0)} K and weighs ${p.rho >= 10 ? p.rho.toFixed(0) : p.rho.toPrecision(2)} kg/m³.` }; }
  const at = Math.min(R.tHi, Math.max(R.tLo, p.T)), lo = leastAt(R, at), hi = mostAt(R, at); if (p.T === at && p.rho >= lo && p.rho <= hi) return { ok: true };
  const what = part === "water" ? "liquid" : part === "steam" ? "steam" : R.light ? `ice ${ICE_OF[p.kind]}` : "ice";
  return { why: `The kernel's law was run for ${what} from ${R.tLo} to ${R.tHi} K, weighing ${R.light ? num(lo) : lo.toLocaleString("en-US")} to ${num(hi)} kg/m³${R.light ? ` at ${at.toFixed(0)} K` : ""}. This cell's ${what} is at ${p.T.toFixed(0)} K and weighs ${num(p.rho)} kg/m³.` };
}
const OTHER = "The kernel's molecules are laid here as ordinary ice, as ice VI and as ice VII, and as no other crystal.";

// The box of a start: { n, side, tall }, with a crystal's own height as high, or { why } where the kernel's module
// holds none.
export function plan(d) {
  if (d.phase === "ice") {
    if (PRESSED[d.crystal]) return pressed(d.crystal, d.T, d.rho);
    if (d.crystal !== "Ih") return { why: OTHER };
    const side = Math.cbrt(120 * HEAVY_A3 / (d.rho * RISE)), high = 3 * RISE * side; return { n: 360, side, high, tall: high + 6 };
  }
  if (d.phase === "water") { const room = 360 * HEAVY_A3 / d.rho, side = Math.max(SIDE_WATER, Math.cbrt(room)); return { n: 360, side, tall: room / (side * side) + gapOf(d.T, d.rho) }; }
  if (d.phase === "steam") { for (const n of [360, 240, 120]) { const L = Math.cbrt(n * HEAVY_A3 / d.rho); if (L <= LMOST) return { n, side: Math.max(SIDE_WATER, L), tall: L * (L / Math.max(SIDE_WATER, L)) ** 2 }; } return { why: thin(d.rho) }; }
  return { why: "The kernel's module holds molecules of water and nothing else." };
}
const least = 120 * HEAVY_A3 / LMOST ** 3;
const thin = (rho) => `This steam weighs ${rho.toPrecision(2)} kg/m³. The kernel's module holds a box of at most ${LMOST / 10} nm a side, and in it steam of ${least.toFixed(1)} kg/m³ and more.`;
export const ownBox = (d) => { const p = plan(d); return p.why ? null : [p.side, p.side, p.tall]; };

const fnvOf = (u8, at, n) => { let h = 0xcbf29ce484222325n; for (let i = 0; i < n; i++) h = BigInt.asUintN(64, (h ^ BigInt(u8[at + i])) * 0x100000001b3n); return BigInt.asIntN(64, h); };

// The module with a law laid in it. module: a compiled WebAssembly.Module; law: the record's bytes, or null for the
// record that the module carries.
export class OwnKernel {
  constructor(module, law) {
    const X = this.X = new WebAssembly.Instance(module, {}).exports; this.u8 = new Uint8Array(X.memory.buffer); this.d = new DataView(X.memory.buffer); this.broken = false;
    if (law) { const b = new Uint8Array(law); if (b.length !== LAW.size) throw new Error(`the law's record is ${b.length} bytes, and ${LAW.size} are asked`); this.u8.set(b, LAW.at); }
    X.m_boot(); X.k_reset();
    const hash = X.s_hash(), says = this.d.getBigInt64(LAW.at + LAW.size - 8, true);
    if (hash !== says) throw new Error("the law's record does not hold its own digest");
    if (X.s_law(7, 0, hash) !== 0) throw new Error(`the kernel refuses the law: reason ${X.s_reason()}`);
    this.digest = "0x" + BigInt.asUintN(64, hash).toString(16).padStart(16, "0");
    this.ice = fnvOf(this.u8, K_ICE, 4096);
  }
}

// 120 to 480 waters in the kernel, with what the page's runner asks of an engine (cube-atoms.js, Atoms).
export class OwnAtoms {
  constructor(K, d, liquid) {
    const p = plan(d); if (p.why) throw new Error(p.why);
    const { X } = K, nz = Math.ceil(p.n / 120), N = p.n, held = d.phase === "ice" ? PRESSED[d.crystal] : null; this.K = K; this.d = d; this.T = d.T; this.dt = d.dt || OWN_DT; this.R = rng((d.seed || 1) + 100);
    this.nm = N; this.na = 3 * N; this.side = p.side; this.tall = p.tall; this.closing = 0; this.box = Float64Array.from([p.side, p.side, 1e9]);   // no image up or down: the walls are there
    this.sp = new Uint8Array(N); this.a0 = Int32Array.from({ length: N + 1 }, (_, i) => 3 * i); this.el = Uint8Array.from({ length: 3 * N }, (_, a) => (a % 3 ? 1 : 0));
    this.x = new Float64Array(9 * N); this.v = new Float64Array(9 * N); this.com = new Float64Array(3 * N); this.m = new Float64Array(3 * N);
    this.steps = 0; this.time = 0; this.settling = 0; this.said = 1; this.mark = d.T; this.rhoSum = 0; this.rhoN = 0; this.gate = null;
    // the crystal as the kernel lays it, in layers of 120; the places of a fluid, and those of ice VI and ice VII with
    // their number and their walls, are written over it
    const rise = d.phase === "ice" && !held ? RISE * p.side : 7.7; K.broken = true; K.d.setFloat64(K_WALL, WALL, true);
    if (X.k_column(nz, p.side, rise, 10.0, K.ice) !== 1) throw new Error(`the kernel refuses the box: reason ${X.k_why()}`);
    if (held) { K.d.setInt32(K_COUNT, N, true); K.d.setFloat64(K_WALL, held.wall, true); }
    this.wall = K.d.getFloat64(K_WALL, true);
    for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) this.m[3 * i + k] = K.d.getFloat64(K_TYPE + 32 + 8 * k, true);
    this.mass = K.d.getFloat64(K_TYPE + 64, true); this.places();
    const w = [0, 1, 2].map((k) => [0, 1, 2].map((c) => this.x[3 * k + c])), away = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    this.arm = away(w[0], w[1]); this.wide = away(w[1], w[2]);
    if (d.phase === "ice") {
      // the crystal's molecules in the order of their heights: the module has room for 320 partners of a molecule that
      // come after it, and the middle of a dense box has more than that round it
      if (held) { const C = crystal(d.crystal, d.rho, d.seed || 1, held.reps), z = C.sites.map((s) => s[2]), up = 0.5 * (p.high - Math.min(...z) - Math.max(...z)); this.order = z.map((_, i) => i).sort((a, b) => z[a] - z[b] || a - b); this.put(this.order.map((i) => C.mols[i]).map((q) => q.x.map((s) => [s[0], s[1], s[2] + up]))); }
      this.lo = 0.5 * (p.high - p.tall); this.hi = this.lo + p.tall; this.start = this.x.slice(); this.high = p.high;
    }
    else if (d.phase === "water") {
      const { list, tall } = fromSaved(liquid, p), past = 0.5 * (tall - p.tall); this.lo = 0 - past; this.hi = p.tall + past; if (past > 0) { this.closing = CLOSING; this.past = past; } this.put(list);
    } else { this.lo = 0; this.hi = p.tall; this.put(gas([N, 0, 0, 0], [p.side, p.side, p.tall], d.seed || 1).mols.map((q) => q.x)); }
    this.walls(); this.clock(this.dt); this.heat(d.T);
    X.m_set_bath(1, d.T, BATH_TAU); X.k_hold(1); K.broken = false;
  }
  // each water laid by its oxygen and the two ways its hydrogens point, on the law's own arm and angle
  put(list) {
    const { K, arm, wide } = this, up = Math.sqrt(arm * arm - 0.25 * wide * wide), F = new Float64Array(9 * this.nm);
    list.forEach((X, i) => {
      const a = [0, 1, 2].map((c) => X[1][c] - X[0][c]), b = [0, 1, 2].map((c) => X[2][c] - X[0][c]), s = a.map((t, c) => t + b[c]), p = a.map((t, c) => t - b[c]), ls = Math.hypot(...s), lp = Math.hypot(...p);
      for (let c = 0; c < 3; c++) { F[9 * i + c] = X[0][c]; F[9 * i + 3 + c] = X[0][c] + up * s[c] / ls + 0.5 * wide * p[c] / lp; F[9 * i + 6 + c] = X[0][c] + up * s[c] / ls - 0.5 * wide * p[c] / lp; }
    });
    K.u8.set(new Uint8Array(F.buffer), K_R); this.places();
  }
  walls() { this.K.d.setFloat64(K_FLOOR, this.lo, true); this.K.d.setFloat64(K_CEIL, this.hi, true); }
  // the step and its looks: every look a whole one. It asks a look at the places that stand
  clock(dt) { this.dt = dt; if (this.K.X.o_beat(dt, 1, 1) !== 0) throw new Error(`the kernel refuses a step of ${dt} ps: reason ${this.K.X.o_why()}`); }
  places() { const { K, x, com, m, mass } = this; x.set(new Float64Array(K.u8.buffer, K_R, x.length)); for (let i = 0; i < this.nm; i++) for (let c = 0; c < 3; c++) com[3 * i + c] = (m[0] * x[9 * i + c] + m[1] * x[9 * i + 3 + c] + m[2] * x[9 * i + 6 + c]) / mass; }
  centre() { this.places(); this.v.set(new Float64Array(this.K.u8.buffer, K_V, this.v.length)); }
  // velocities by chance at T: each molecule's travel, and its turning about its own three axes
  heat(T) {
    this.places(); const { K, x, com, m, mass, R } = this, V = new Float64Array(9 * this.nm), s = Math.sqrt(KB * T * ACC), P = [0, 0, 0];
    for (let i = 0; i < this.nm; i++) {
      const r = [0, 1, 2].map((k) => [0, 1, 2].map((c) => x[9 * i + 3 * k + c] - com[3 * i + c])), e = [[0, 1, 2].map((c) => r[1][c] - r[2][c]), [0, 1, 2].map((c) => r[1][c] + r[2][c] - 2 * r[0][c])].map((t) => t.map((q) => q / Math.hypot(...t)));
      e.push([e[0][1] * e[1][2] - e[0][2] * e[1][1], e[0][2] * e[1][0] - e[0][0] * e[1][2], e[0][0] * e[1][1] - e[0][1] * e[1][0]]);
      const w = [0, 0, 0]; for (const ax of e) { let I = 0; r.forEach((q, k) => { const along = q[0] * ax[0] + q[1] * ax[1] + q[2] * ax[2]; I += m[k] * (q[0] ** 2 + q[1] ** 2 + q[2] ** 2 - along * along); }); const o = R.g() * s / Math.sqrt(I); for (let c = 0; c < 3; c++) w[c] += o * ax[c]; }
      const t = [0, 1, 2].map(() => R.g() * s / Math.sqrt(mass)); for (let c = 0; c < 3; c++) P[c] += t[c] / this.nm;
      r.forEach((q, k) => { const o = 9 * i + 3 * k; V[o] = t[0] + w[1] * q[2] - w[2] * q[1]; V[o + 1] = t[1] + w[2] * q[0] - w[0] * q[2]; V[o + 2] = t[2] + w[0] * q[1] - w[1] * q[0]; });
    }
    for (let k = 0; k < V.length; k++) V[k] -= P[k % 3];
    K.u8.set(new Uint8Array(V.buffer), K_V);
  }
  temperature() { const { X } = this.K; return this.steps ? X.m_temp() * (2 + (X.m_e_test() - X.m_e_pot()) / X.m_e_kin()) / 3 : X.m_temp(); }   // at the places
  // kJ/mol of the whole box, places and motion together, both at one look (S5O_RESULTS.md: the step's own reading,
  // m_energy, takes the motion half a step late, and swings ten times as much)
  energy() { return this.K.X.o_level(); }
  density() { return this.d.phase === "steam" ? this.nm * HEAVY_A3 / (this.side * this.side * (this.hi - this.lo)) : this.rhoN ? this.rhoSum / this.rhoN : this.weight(); }
  // the weight now, kg/m3: of a liquid its middle half's, about the middle of its molecules; of ice by how far its
  // inner layers stand apart
  weight() {
    const { nm, com, side } = this;
    if (this.d.phase === "ice") { const s = this.start, tall = this.high; let n = 0, a = 0, b = 0; for (let i = 0; i < nm; i++) { const z = s[9 * i + 2]; if (z > 0.2 * tall && z < 0.8 * tall) { n++; a += z; b += this.x[9 * i + 2]; } } a /= n; b /= n; let u = 0, w = 0; for (let i = 0; i < nm; i++) { const z = s[9 * i + 2]; if (z > 0.2 * tall && z < 0.8 * tall) { u += (z - a) ** 2; w += (z - a) * (this.x[9 * i + 2] - b); } } return nm * HEAVY_A3 / (side * side * tall * w / u); }
    let mid = 0; for (let i = 0; i < nm; i++) mid += com[3 * i + 2] / nm; const half = 0.25 * nm * HEAVY_A3 / (this.d.rho * side * side); let k = 0; for (let i = 0; i < nm; i++) if (Math.abs(com[3 * i + 2] - mid) < half) k++;
    return k * HEAVY_A3 / (2 * half * side * side);
  }
  // the bath's mark, so that the places and not the half steps stand at the cell's temperature
  steer() { if (this.free) return; const { X } = this.K, r = X.m_temp() / Math.max(1, this.temperature()); if (r > 0.9 && r < 1.2) this.said += 0.05 * (r - this.said); X.m_set_bath(1, this.T * this.said, BATH_TAU); }
  // the bath and the hold taken off: Newton's law alone (the checks read the energy so)
  loose() { this.free = true; this.K.X.m_set_bath(0, this.T, BATH_TAU); this.K.X.k_hold(0); }
  step(n = 1) {
    const { K } = this; K.broken = true;
    for (let i = 0; i < n; i++) {
      if (this.closing > 0) { const past = this.past * --this.closing / CLOSING; this.lo = 0 - past; this.hi = this.tall + past; this.walls(); }
      if (K.X.k_steps(1) !== 0) throw new Error(`the kernel refuses a step: reason ${K.X.k_why()}`);
      this.steps++; this.time += this.dt; if (this.steps % 4 === 0) this.steer();
      if (this.steps % 5 === 0 && this.d.phase !== "steam") { this.places(); this.rhoSum += this.weight(); this.rhoN++; }
      if (this.settling > 0 && --this.settling === 0) { this.rhoSum = 0; this.rhoN = 0; }
    }
    K.broken = false;
  }
}
// the saved liquid laid to a box, or to one of OPEN of its own height round the middle of a flatter box: whole
// molecules, their centres moved apart or together. tall: the height it is laid to
function fromSaved(bytes, p) {
  const f = new Float32Array(bytes instanceof ArrayBuffer ? bytes : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)), n = f[0], tall = Math.max(p.tall, OPEN * f[2]), low = 0.5 * (p.tall - tall), kx = p.side / f[1], kz = tall / f[2], list = [];
  if (n !== p.n) throw new Error(`the saved liquid holds ${n} molecules, and ${p.n} are asked`);
  for (let i = 0; i < n; i++) { const o = 4 + 9 * i, d = [f[o] * (kx - 1), f[o + 1] * (kx - 1), f[o + 2] * (kz - 1) + low]; list.push([0, 1, 2].map((k) => [0, 1, 2].map((c) => f[o + 3 * k + c] + d[c]))); }
  return { list, tall };
}
// the crystal that stands, as the page's watch reads one (cube-atoms.js, CrystalWatch): the kernel's own sites, the
// molecules round each, and the two that its hydrogens point nearest to at the start
function crystalOf(A) {
  const N = A.nm, x = A.x, sites = Array.from({ length: N }, (_, i) => [x[9 * i], x[9 * i + 1], x[9 * i + 2]]), L = A.side, to = (a, b) => [0, 1, 2].map((c) => { const t = sites[b][c] - sites[a][c]; return c < 2 ? t - L * Math.round(t / L) : t; });
  let dmin = Infinity; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) dmin = Math.min(dmin, Math.hypot(...to(a, b)));
  const around = sites.map((_, a) => sites.map((_, b) => b).filter((b) => b !== a && Math.hypot(...to(a, b)) < 1.2 * dmin));
  const aim = sites.map((_, i) => [1, 2].map((h) => { const u = [0, 1, 2].map((c) => x[9 * i + 3 * h + c] - x[9 * i + c]); let best = -1, most = -Infinity; for (const j of around[i]) { const t = to(i, j), k = (u[0] * t[0] + u[1] * t[1] + u[2] * t[2]) / Math.hypot(...t); if (k > most) { most = k; best = j; } } return best; }));
  return { kind: A.d.crystal, sites, around, to: aim, dmin };
}
// The page's watch of a crystal (cube-atoms.js), and the same looks of its inner half alone, away from its faces, as
// inside: how many molecules, how many of them left their sites, and how many of their hydrogens point at another
// neighbour than at the start. The half's two bounds fall between layers of both crystals: 224 molecules of 480 and 216
// of 432.
export class OwnWatch extends CrystalWatch {
  read() {
    const r = super.read(), { A, C, pos, dir } = this, N = A.nm, k = 1 / this.n, L = A.side, drift = [0, 1, 2].map((c) => { let t = 0; for (let i = 0; i < N; i++) t += pos[3 * i + c] * k / N; return t; }), I = r.inside = { n: 0, left: 0, turned: 0 };
    for (let i = 0; i < N; i++) { const s = C.sites[i]; if (s[2] < 0.27 * A.high || s[2] > 0.73 * A.high) continue; I.n++;
      const d = [0, 1, 2].map((c) => pos[3 * i + c] * k - drift[c]), to = C.around[i].map((j) => C.sites[j].map((t, c) => { const q = t - s[c]; return c < 2 ? q - L * Math.round(q / L) : q; })), own = Math.hypot(...d);
      if (to.some((t) => Math.hypot(t[0] - d[0], t[1] - d[1], t[2] - d[2]) < own)) I.left++;
      for (let h = 6 * i; h < 6 * i + 6; h += 3) { let best = 0, most = -Infinity; to.forEach((t, j) => { const q = (dir[h] * t[0] + dir[h + 1] * t[1] + dir[h + 2] * t[2]) / Math.hypot(...t); if (q > most) { most = q; best = j; } }); if (!C.to[i].includes(C.around[i][best])) I.turned++; } }
    return r;
  }
}

// The page's runner on the kernel: the runner of cube-atoms.js, with the kernel's box in the place of its own.
//   start(d, { module, law, liquid })
export class OwnRunner extends Runner {
  constructor(K = null) { super(); this.K = K; }
  start(d, parts) {
    // a kernel that stopped in the middle of a call is not asked again: a new one is made
    if (!this.K || this.K.broken) { this.K = null; this.K = new OwnKernel(parts.module, parts.law); }
    const A = this.A = new OwnAtoms(this.K, d, parts.liquid), C = this.C = d.phase === "ice" ? crystalOf(A) : null, N = A.nm;
    this.begun(d, A, C, [N, 0, 0, 0], d.settle === undefined ? OWN_SETTLE[d.phase] : d.settle); if (C) this.watch = new OwnWatch(A, C); A.settling = this.left; this.stride = 1;
    const sticks = []; for (let i = 0; i < N; i++) sticks.push(3 * i, 3 * i + 1, 3 * i, 3 * i + 2);
    return { atoms: A.na, molecules: N, box: [A.side, A.side, A.tall], el: A.el, sticks: Uint16Array.from(sticks), counts: this.counts, crystal: C ? C.kind : null, nearest: C ? C.dmin : 0, rc: 0, dt: A.dt, settle: this.of, density: A.density(), law: this.K.digest, own: true };
  }
  frame() {
    const A = this.A, P = this.pos, L = A.side, mid = 0.5 * (A.lo + A.hi); A.places();
    for (let i = 0; i < A.nm; i++) { const sx = -L * Math.floor(A.com[3 * i] / L) - 0.5 * L, sy = -L * Math.floor(A.com[3 * i + 1] / L) - 0.5 * L; for (let a = 9 * i; a < 9 * i + 9; a += 3) { P[a] = A.x[a] + sx; P[a + 1] = A.x[a + 1] + sy; P[a + 2] = A.x[a + 2] - mid; } }
    return P;
  }
  // what cube-atoms.js reads, and besides: the box as it stands, the weight (the mean since the settling), e, the
  // energy of a molecule, kJ/mol, and a crystal's inside
  readings() { this.A.centre(); const A = this.A, r = super.readings(); r.box = [A.side, A.side, A.tall]; r.rho = A.density(); r.e = A.energy() / A.nm; if (this.watch) r.inside = (this.kept || this.watch.read()).inside; return r; }
}
if (typeof WorkerGlobalScope !== "undefined" && typeof self !== "undefined" && self instanceof WorkerGlobalScope) serve(new OwnRunner());
