// docs/water-cube/cube-zoom.js: the water cube page's zoom, from the whole cube down to the molecules.
//
// The zoom is one number, lam: the picture shows a part of the cube 3^lam times smaller than the cube. Three engines
// carry it, each over its own stretch.
//   lam 0 to 3        the cube's own engine (walk-engine.js), drawn closer: a box around the focus, from the whole
//                     cube (1.58 km) down to a 27th of it (58 m).
//   lam 3 to 23       the kernel's heat clock, engine/kernel/kernel_s5t.wasm (engine/kernel/briefs/CLOCK.md): heat and
//                     ordinary ice on a mesh that is fine around the focus and coarser away from it. The view is 27
//                     cells a side. For each 1 of lam the page asks the kernel to place the mesh one level finer
//                     (c_place): every new cell takes the value of the cell it lies in, and the kernel's ledger of
//                     energy stays exact. One tick of a level is 9 times shorter than one of the level above, and the
//                     page runs the same number of ticks a second at every level, so the water's time slows 9 times
//                     for each level down.
//   lam 23 to the end the molecules (cube-molecules.js), started from the clock's finest cell at the focus. A gas's
//                     box of molecules is wider than that cell, so for steam and air the clock stops at a coarser
//                     level and the molecules come sooner (molGate).
// The clock is started from the cube's engine (Mesh.begin): each of its 27 x 27 x 27 cells of the whole cube takes the
// ice and the temperature of the cube's cell its middle lies in (energyOf), and each held face its temperature; the
// kernel hands that down three levels; then each of the view's own 27 x 27 x 27 cells takes the cube's cell its middle
// lies in. From there down every value is the kernel's, but for one rule of this page's: after a hand-down, a partly
// frozen cell that holds the ice's edge has its 27 new cells' energies dealt again into three slabs, ice first from
// its icy side, with the group's sum unchanged to the kernel's last unit (Mesh.sharpen). The clock knows heat and
// one ice and nothing else: no flow, no steam, no air, no pressure. Which ice, and how it holds and passes heat, is the
// row the clock is given (c_law): its declared row WATER where the ice at the focus's pressure is ordinary ice, and
// for a heavier ice the row the cube's engine reads from the sheet of water's phases at that pressure (lawFor). The
// page goes past lam 3 only where cube-molecules.js's molVerdict lets molecules be shown at the focus. A place that
// holds steam or no water is given to the clock as water or ice at that place's temperature. Where the view holds a
// place with no water, it is marked dry and drawn as nothing (Mesh.markDry).
//
// This file computes no heat. It makes the kernel's calls, reads the kernel's own readings (c_ice, c_temp, c_h) and
// does the zoom's arithmetic of addresses and boxes. Every change it makes to a cell's energy is a c_paint, which
// the kernel books, so the kernel's ledger closes. docs/water-cube/smoke.mjs runs it with no browser.

// ---- the kernel's cube (SPEC_S5.md Amendment 26 item 9) and the clock's scene ----
export const STACK_M = 6.210328e-10;             // a stack across, in metres; a layer is 4 stacks tall
export const NX = 3 ** 26, NZ = 3 ** 25;         // stacks across the cube, layers up it
export const CUBE_W = NX * STACK_M, CUBE_H = NZ * 4 * STACK_M;
export const WATER = [115.0, 14.0, 6.0, 0.0375, 0.075, 273.0];   // the clock's declared row (CLOCK.md section 2)
export const FO = 1 / 12, KZ = 0.5625;           // the tick's size, and a cell's (width / height) squared
export const P = 3, N = 27;                      // the view: 27 cells a side
export const F_TOP = 24, F_MIN = 2;              // at level 24 the view is the whole cube; level 2 is the clock's finest
export const K_MESH = 3;                         // the clock takes over here: its cells are of level 24 - 3 = 21
export const K_MOL = F_TOP - F_MIN + 1;          // 23: past the clock's finest view, the molecules
export const HEAT_RATE = 2.0e10;                 // seconds of heat a second in the cube's engine (cube_ctl.mjs RHEAT)
export const KERNEL = Object.freeze({ file: 'kernel_s5t.wasm', size: 80704, sha256: 'f7b3a19ae08661b1181466e8385cc0e6ddc9426463573cb8a823ec0c82f55ebc' });
// every call the page makes of the kernel
export const CALLS = ['c_law', 'c_begin', 'c_face', 'c_paint', 'c_place', 'c_tick', 'c_h', 'c_ice', 'c_temp', 'c_reg', 'c_rem', 'c_book', 'c_wall', 'c_leaves', 'c_ticks', 'c_refusals', 'c_why'];
const TWO40 = 1099511627776;                     // the kernel's unit of energy is 2^-40 kJ/mol

export const edge = (f) => 3 ** (f - 1) * STACK_M;                         // a cell of level f across, in metres
// one tick of level f, in seconds of the water: the kernel's tick is counted in the faster of the row's two heat spreads (CLOCK.md B2, B4)
export const tickSeconds = (f, law = WATER) => FO * edge(f) * edge(f) / (Math.max(law[0], law[1]) * 1e-8);
// The cube's engine runs heat HEAT_RATE times faster than real time. With 27 cells across the cube that is this many
// of the clock's ticks a second, and the page keeps that number at every level.
export const ticksASecond = (law = WATER) => HEAT_RATE / tickSeconds(F_TOP, law);
export const TICKS_A_SECOND = ticksASecond();
export const secondsASecond = (f, law = WATER) => ticksASecond(law) * tickSeconds(f, law);      // = HEAT_RATE * 9^(f - 24)
export const leavesAt = (f) => N ** 3 + 26 * (27 - f - P);                 // cells the clock keeps (CLOCK.md B8)
export const fineLevel = (lam, fMin = F_MIN) => Math.max(fMin, Math.min(F_TOP, F_TOP - Math.floor(lam)));
// the last of lam: the window is the molecules' box, boxA angstroms wide (the clock's finest view is 27 stacks wide)
const STACK_A = STACK_M * 1e10;
export const lamEnd = (boxA) => K_MOL + Math.log(27 * STACK_A / boxA) / Math.log(3);
export const LAM_MAX = lamEnd(25);               // where the window is the molecules' box; a box of 512 molecules is 24.6 to 25.2 angstroms
export const LAM_OVER = 0.6;                     // past the box the picture goes on a little, into the molecules
export const LAM_TOP = LAM_MAX + LAM_OVER;       // the slider's end
// The molecules' gate for a box boxA angstroms wide: the last whole lam at which the window is still 3 boxes wide or
// more (23 for a box of ice or liquid; less for a gas, whose box is wider). The clock's finest level on that dive is
// fMinFor: at the gate the window is 9 of its cells across.
export const molGate = (boxA) => Math.max(K_MESH + 2, Math.min(K_MOL, Math.floor(25 - Math.log(boxA / STACK_A) / Math.log(3) + 1e-9)));
export const fMinFor = (kGate) => F_TOP + 1 - kGate;

// ---- addresses ----
// An address is a stack and a layer of the cube: [X, Y, Z], X and Y under 3^26, Z under 3^25. A composite of level L
// is 3^(L - 1) stacks across and 3^(L - 2) layers tall; level 27 is the cube.
export const blockIndex = (a, L) => [Math.floor(a[0] / 3 ** (L - 1)), Math.floor(a[1] / 3 ** (L - 1)), Math.floor(a[2] / 3 ** (L - 2))];
// which of its parent's 3 x 3 x 3 children the composite of level L around the address is
export const digits = (a, L) => blockIndex(a, L).map((i) => i % 3);
const whole = (x, n) => Math.max(0, Math.min(n - 1, Math.floor(x)));
// the address of a place given as parts of the cube's width, depth and height (each 0 to 1)
export const addressOf = (p) => [whole(p[0] * NX, NX), whole(p[1] * NX, NX), whole(p[2] * NZ, NZ)];

// ---- the window ----
// The box the picture shows at lam, given inside the composite of level 27 - k around the address, in that
// composite's widths (off: its low corner, size: its three sides). k is floor(lam), and kGate (the molecules' gate:
// 23, or molGate of a gas's box) past the clock's finest view. At lam = k the window is that composite. At k + 1 it is
// the composite's child around the address. Past the gate it goes on to the molecules' box (boxA angstroms a side,
// around the middle of the clock's finest cell at the address), which it reaches at lamEnd(boxA). Past that it
// shrinks on around the box's middle. The window's width falls by 3 for each 1 of lam.
export function windowAt(a, lam, boxA = 25, kGate = K_MOL) {
  let k = Math.floor(lam), t = lam - k, inOff, inSize, r, over = 0;
  if (k < kGate) { const d = digits(a, 26 - k); inOff = [d[0] / 3, d[1] / 3, d[2] / 3]; inSize = [1 / 3, 1 / 3, 1 / 3]; r = 1 / 3; }
  else {
    k = kGate; const end = lamEnd(boxA); t = Math.max(0, Math.min(end, lam) - kGate); over = Math.max(0, lam - end);
    // the composite of level 27 - kGate: 3^(26 - kGate) stacks across and 3^(25 - kGate) layers, of 4 stacks each, up
    const c = molMiddle(a, kGate), b = boxA / (3 ** (26 - kGate) * STACK_A), bz = boxA / (3 ** (25 - kGate) * 4 * STACK_A);
    inSize = [b, b, bz]; inOff = c.map((x, i) => x - inSize[i] / 2); r = b;
  }
  if (t === 0) return { k, off: [0, 0, 0], size: [1, 1, 1] };
  const s = Math.min(1, (1 - Math.pow(3, -t)) / (1 - r)), g = Math.pow(3, -over);
  const size = inSize.map((z) => 1 - (1 - z) * s), off = inOff.map((o) => o * s);
  return { k, off: off.map((o, i) => o + size[i] * (1 - g) / 2), size: size.map((z) => z * g) };
}
// the middle of the molecules' box, in the widths of the composite of level 27 - kGate around the address (level 4
// for ice and liquid): the middle of the clock's finest cell there (level 2 for ice and liquid)
export const molMiddle = (a, kGate = K_MOL) => { const f = fMinFor(kGate), d3 = digits(a, f + 1), d2 = digits(a, f); return [0, 1, 2].map((i) => (d3[i] * 3 + d2[i] + 0.5) / 9); };
// which of the window's six sides are the cube's own sides (x-, x+, y-, y+, floor, top): a plate or the floor's tiles
// are drawn only there
export function windowSides(a, w) {
  const i = blockIndex(a, 27 - w.k), q = 3 ** w.k, out = [];
  for (let x = 0; x < 3; x++) { out.push(i[x] === 0 && w.off[x] < 1e-9); out.push(i[x] === q - 1 && w.off[x] + w.size[x] > 1 - 1e-9); }
  return out;
}
// the same window in parts of the whole cube (for the cube's own engine, lam under 3)
export function windowInCube(a, w) {
  const i = blockIndex(a, 27 - w.k), q = 3 ** w.k;
  return { lo: [0, 1, 2].map((x) => (i[x] + w.off[x]) / q), size: w.size.map((z) => z / q) };
}
// the same window in the clock's cells of level f: low corner and sides, counted in cells from the fine block's corner
export function windowInCells(a, w, f) {
  const L = f + P;                                   // the fine block is the composite of this level
  let off = w.off.slice(), size = w.size.slice();
  for (let M = 27 - w.k; M < L; M++) { const d = digits(a, M); off = off.map((o, x) => (d[x] + o) / 3); size = size.map((z) => z / 3); }   // the window's composite lies inside the block
  if (27 - w.k > L) throw new Error('the window is wider than the clock\'s view');
  return { lo: off.map((o) => o * N), size: size.map((z) => z * N) };
}
// the cell of the fine block at a place of the window (u: three numbers 0 to 1 across the window)
export function cellAt(wc, u) {
  const q = [0, 1, 2].map((x) => Math.max(0, Math.min(N - 1, Math.floor(wc.lo[x] + u[x] * wc.size[x]))));
  return (q[2] * N + q[1]) * N + q[0];
}
// the window's sides in metres: across, and up
export function windowMetres(w) {
  const q = 3 ** w.k;
  return [CUBE_W * w.size[0] / q, CUBE_H * w.size[2] / q];
}

// ---- the hand-down from the cube's engine ----
// What the clock is told of one cell of the cube: its energy in kJ/mol, counted as the clock counts it (0: ice at the
// melting point; ell: water at the melting point). The cell is given by what it is and by its kelvins above or below
// its own melting point tMelt (the cube's table lowers that point under pressure; the clock's is 273.0 K everywhere):
//   ice and liquid together   ell times the liquid's share of the two
//   ice                       c_s times its kelvins below melting (never above 0)
//   liquid                    ell plus c_l times its kelvins above melting (never under ell)
//   steam alone, or no water  by its temperature alone: as ice below the melting point, as water above it
// xi, xv: the ice's and the vapour's share of the cell's mass (xv = 1 for a place with no water).
export function energyOf(T, xi, xv, tMelt, law = WATER) {
  const ell = law[2], cs = law[3], cl = law[4], xl = 1 - xi - xv, tm = tMelt === tMelt ? tMelt : law[5];
  if (xi > 1e-6 && xl > 1e-6) return ell * xl / (xi + xl);
  if (xi > 1e-6) return cs * Math.min(0, T - tm);
  if (xl > 1e-6) return ell + cl * Math.max(0, T - tm);
  return faceEnergy(T, tm, law);
}
// The clock's row for a dive whose focus lies in layer k of the cube's cells: the declared row WATER where the ice
// that melts at that layer's pressure is ordinary ice (or the isobar holds no ice beside the liquid), else the row the
// cube's engine reads from the sheet there (cells.lawZ: cube_ctl.mjs, row), with the heat of melting brought to the
// nearest 1024th of a kJ/mol, so that it is a whole number of the kernel's units and the page's sums of it are exact.
export function lawFor(cells, k) {
  const ice = cells.iceZ ? cells.iceZ[k] : 2; if (!(ice > 2)) return WATER;
  const r = Array.from(cells.lawZ.subarray(6 * k, 6 * k + 6)); if (!r.every((x) => x > 0 && x < 1e6)) return WATER;
  r[2] = Math.round(r[2] * 1024) / 1024; return r;
}
// a held face: ice-cold or warm, by its kelvins from the melting point
export function faceEnergy(T, tMelt, law = WATER) { return T <= tMelt ? law[3] * (T - tMelt) : law[2] + law[4] * (T - tMelt); }
// the cube's cell a part of the cube lies in (cells: the engine's answer to `cells`)
export function cellOf(cells, p) {
  const n = cells.n, q = p.map((x) => Math.max(0, Math.min(n - 1, Math.floor(x * n))));
  return (q[2] * n + q[1]) * n + q[0];
}
// the ice's share of a cell's ice and liquid, by volume (0 where it holds neither): the cube's own picture's reading (IV)
export const iceShare = (cells, c) => (cells.ST[c] === 0 ? 0 : cells.IV[c]);
// the temperature a cell stands for: its own, or where it holds no water the nearest water's in its column
function cellTemp(cells, c) {
  if (cells.ST[c] !== 0) return cells.T[c];
  const n = cells.n, SZ = n * n, q = c % SZ;
  for (let k = Math.floor(c / SZ) - 1; k >= 0; k--) if (cells.ST[k * SZ + q] !== 0) return cells.T[k * SZ + q];
  for (let k = Math.floor(c / SZ) + 1; k < n; k++) if (cells.ST[k * SZ + q] !== 0) return cells.T[k * SZ + q];
  return cells.tMean;
}

// ---- where the water is inside a cell that is not full ----
// The cube's engine gives each cell the share of its volume that is liquid or ice (D), and whether that dense part
// lies in the cell's lower share with the vapour above it (LAY): the cube's own picture reads a surface cell that way.
// denseTop: how far up the cell its dense part reaches (1 for a cell that is not layered).
export const denseTop = (cells, c) => (cells.LAY && cells.LAY[c] ? Math.max(1e-6, Math.min(1, cells.D[c])) : 1);
// whether a place (p: parts of the cube) inside cell c holds liquid or ice: under the surface in a layered cell; in
// any other cell, where half of the cell or more is dense
export function waterAt(cells, c, p) {
  if (cells.ST[c] === 0) return false;
  if (!cells.LAY) return true;
  if (cells.LAY[c]) { const n = cells.n; return p[2] * n - Math.floor(p[2] * n) < cells.D[c]; }
  return cells.D[c] >= 0.5;
}

// ---- where the ice is inside a partly frozen cell ----
// A partly frozen cell says how much ice it holds, not where the ice is. Where such a cell stands alone between a
// neighbour that is all ice and one that is all liquid, it holds the edge of the ice, and the cube's own picture puts
// its ice against the icy neighbour (cube_fields.mjs, cdir). The engine hands that choice to the page with the cells
// (DIR): 0 where the ice is left spread evenly (slush), else the axis (1 x, 2 y, 3 z), plus where the ice is at the
// high side. The zoom reads it, so the edge of the ice is at the same height in the cube's picture and in the zoom.
// Gives { axis (0 x, 1 y, 2 z), up }, or null.
// The clock's own cells are read by the same rule one level at a time (Mesh.sideOf), with the same two numbers:
export const MUSH_LO = 0.001, MUSH_HI = 0.999;   // a cell of the cube: under the first it is all liquid, over the second all ice
// The kernel counts energy in whole units, so a cell of the clock is read more finely: it is partly frozen when its
// share of ice lies between these two.
export const EDGE_LO = 1e-9, EDGE_HI = 1 - 1e-9;
// Which molecules the zoom ends in, from the ice's share of the clock's finest cell at the focus. A cell that is all
// ice gives ice and a cell that is all liquid gives water, whatever the dive. A cell that holds both holds the edge
// of the ice, and the dive's own part is shown: ice on a dive to the ice, water on a dive to the water. (The focus
// moves on to the solid ice beside the edge where that cell is in the finest view, Mesh.track; where the edge's cell
// is the view's last on its icy side, the focus stays in the edge's own cell.) A dive to steam or air gives that gas.
export function molKind(part, share) {
  if (part === 'steam' || part === 'air') return part;
  if (share >= EDGE_HI) return 'ice';
  if (share <= EDGE_LO) return 'water';
  return part === 'ice' ? 'ice' : 'water';
}
export function frontOf(cells, c) {
  const d = cells.DIR[c];
  return d ? { axis: Math.abs(d) - 1, up: d > 0 } : null;
}
// the ice's share of a small box inside a cell (p: its middle, half: half its sides, both in parts of the cube), with
// the cell's ice put as frontOf says: 1 and 0 on the two sides of the cell's edge of ice, the part that is ice where
// the edge passes through the box, and the cell's own share where the ice is spread evenly. In a layered cell the
// edge is counted inside the cell's dense part (up the cell, a place above the surface counts as the surface).
export function iceAt(cells, c, p, half = [0, 0, 0]) {
  const x = iceShare(cells, c), fr = frontOf(cells, c); if (!fr) return x;
  const n = cells.n, top = fr.axis === 2 ? denseTop(cells, c) : 1;
  const t = Math.min(1, (p[fr.axis] * n - Math.floor(p[fr.axis] * n)) / top), h = half[fr.axis] * n / top;   // t: 0 at the low side, 1 at the high side (or the surface)
  const mid = fr.up ? 1 - t : t;                                         // counted from the icy side
  return h > 0 ? Math.max(0, Math.min(1, (x - (mid - h)) / (2 * h))) : (mid < x ? 1 : 0);
}

// ---- where the zoom goes ----
// The focus for a part of the cube ("ice", "water", "steam" or "air"), from the engine's cells and the cells it names
// (parts).
//   water   the middle of the cell that holds the most liquid.
//   ice     the edge of the ice under the named cell, where the engine holds one in that column: going down from the
//           named cell through solid ice, the first cell that is not solid. If that cell is partly frozen with its ice
//           at the top, the edge is inside it, as far down as its share of ice reaches. If it holds no ice, the edge is
//           the face between the two cells. The address is one layer of the kernel's cube above the edge, in the ice.
//           Ice that is solid down to the floor (a heavy ice sinks) is looked at the same way going up, for its upper
//           edge, and the address is one layer under that edge. With no edge found, the named cell's middle.
//   steam   the named cell's middle; where that cell is layered (its water below, its steam above), the middle of
//           its steam.
//   air     the named cell's middle; where that cell holds water (the last cell under the lid, not full), the middle
//           of the part above its water.
// Gives the address, the cube's cell it lies in, whether it is at an edge, and whether that edge is the ice's upper one.
export function pickFocus(cells, part, parts) {
  const p = parts && parts[part]; if (!p) return null;
  const n = cells.n, SZ = n * n, [i, j, k0] = p.cell, col = j * n + i;
  const mid = { part, cell: [i, j, k0], edge: false, up: false, address: addressOf([(i + 0.5) / n, (j + 0.5) / n, (k0 + 0.5) / n]) };
  if (part === 'steam' || part === 'air') {
    const c = k0 * SZ + col, wet = cells.ST[c] !== 0;
    if (wet && (part === 'air' || cells.LAY[c])) { const top = part === 'air' ? Math.min(1, cells.D[c]) : denseTop(cells, c); if (top < 1) mid.address = addressOf([(i + 0.5) / n, (j + 0.5) / n, (k0 + 0.5 * (1 + top)) / n]); }
    return mid;
  }
  if (part !== 'ice') return mid;
  const share = (k) => iceShare(cells, k * SZ + col);
  let k = k0; while (k >= 0 && cells.ST[k * SZ + col] !== 0 && share(k) >= MUSH_HI) k--;
  if (k >= 0 && cells.ST[k * SZ + col] !== 0) {                             // an edge under the ice
    const x = share(k), fr = frontOf(cells, k * SZ + col);
    let z = -1;                                                            // the edge's height, in parts of the cube
    if (x > MUSH_LO && fr && fr.axis === 2 && fr.up) z = (k + denseTop(cells, k * SZ + col) * (1 - x)) / n;   // inside the partly frozen cell
    else if (k < k0 && x <= MUSH_LO) z = (k + 1) / n;                      // the face between solid ice and water
    if (z < 0) return mid;
    const Z = Math.min(NZ - 1, Math.floor(z * NZ) + 1), kz = Math.min(n - 1, Math.floor(Z / NZ * n));
    return { part, cell: [i, j, kz], edge: true, up: false, address: [whole((i + 0.5) / n * NX, NX), whole((j + 0.5) / n * NX, NX), Z] };
  }
  if (k >= 0) return mid;                                                  // no water under the ice
  k = k0; while (k < n && cells.ST[k * SZ + col] !== 0 && share(k) >= MUSH_HI) k++;
  if (k >= n || cells.ST[k * SZ + col] === 0) return mid;                   // solid ice from the floor to the top of the water
  const x = share(k), fr = frontOf(cells, k * SZ + col);
  let z = -1;
  if (x > MUSH_LO && fr && fr.axis === 2 && !fr.up) z = (k + denseTop(cells, k * SZ + col) * x) / n;          // inside the partly frozen cell, its ice at the bottom
  else if (k > k0 && x <= MUSH_LO) z = k / n;                              // the face between solid ice and the water over it
  if (z < 0) return mid;
  const Z = Math.max(0, Math.ceil(z * NZ - 1e-9) - 2), kz = Math.max(0, Math.floor(Z / NZ * n));
  return { part, cell: [i, j, kz], edge: true, up: true, address: [whole((i + 0.5) / n * NX, NX), whole((j + 0.5) / n * NX, NX), Z] };
}
// what the zoom's later engines are started from at the focus: the cube's cell there, as cube-molecules.js's
// molVerdict reads a part (T, rho, kind), with its pressure and the melting point at its depth. Steam: the vapour's own
// density there. Air: the air's pressure and the temperature the cell stands for (cellTemp: the nearest water's in
// its column); the page adds the vapour's share from the engine's own part.
export function focusSource(cells, focus) {
  const n = cells.n, [i, j, k] = focus.cell, c = (k * n + j) * n + i, part = focus.part, base = { cell: [i, j, k], n, tMelt: cells.tMeltZ[k], share: iceShare(cells, c) };
  if (part === 'air') return { ...base, T: cellTemp(cells, c), p: cells.pamb, rho: 0, kind: -1 };
  if (part === 'steam') return { ...base, T: cells.T[c], p: cells.PT[c], rho: cells.RV[c], kind: 0, vapour: cells.FV[c] };
  const ice = part === 'ice';
  return { ...base, T: cells.T[c], p: cells.PT[c], rho: ice ? cells.RI[c] : cells.RL[c], kind: ice ? cells.ICE[c] : 1 };
}

// ---- the clock ----
export async function loadClock(bytes) {
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const lacks = CALLS.filter((c) => typeof instance.exports[c] !== 'function');
  if (lacks.length) throw new Error('the kernel module here lacks ' + lacks.join(', '));
  return instance.exports;
}
// One mesh on one instance of the kernel's module.
export class Mesh {
  constructor(X) { this.X = X; this.f = 0; this.a = null; this.A = null; this.shift = 0; this.law = WATER; this.fMin = F_MIN; this.ice = new Float64Array(N ** 3); this.temp = new Float32Array(N ** 3); this.dry = new Uint8Array(N ** 3);
    this.side = new Int8Array(N ** 3);                  // where the ice lies inside a partly frozen cell of the view: 0 not known, else as DIR
    this.cells = null; this.places = 0; this.sharpened = 0; this.follow = false; }
  // The clock, started from the engine's cells at an address: start, then descend.
  // tMeltFocus: the melting point at the focus's depth, for the faces and for the temperatures shown. follow: whether
  // the focus follows the ice's edge from level to level (track). law: the clock's row for this dive (lawFor).
  // fMin: the finest level this dive goes to (2, or coarser for a gas: fMinFor).
  begin(cells, address, faces, tMeltFocus, follow = false, law = WATER, fMin = F_MIN) { return this.start(cells, address, faces, tMeltFocus, follow, law, fMin).descend(); }
  // The whole cube from the engine's cells, 27 cells a side, and its held faces (the engine's: kind 1 is held).
  start(cells, address, faces, tMeltFocus, follow = false, law = WATER, fMin = F_MIN) {
    this.follow = !!follow; this.cells = cells; this.law = law; this.fMin = fMin;
    const X = this.X, tm = tMeltFocus === tMeltFocus ? tMeltFocus : law[5];
    if (X.c_law(...law) !== 1) throw new Error('the clock refused its row');
    this.a = address.slice(); this.A = address.map((v) => BigInt(v)); this.kernelA = this.a.slice();
    if (X.c_begin(this.A[0], this.A[1], this.A[2], F_TOP, P, FO, KZ, 0.0) !== N ** 3) throw new Error('the clock refused the scene (code ' + X.c_why() + ')');
    this.f = F_TOP; this.shift = tm - law[5]; this.places = 0; this.sharpened = 0;
    this.paint(cells);                                   // the whole cube, 27 cells a side
    if (faces) for (let s = 0; s < 6; s++) if (faces[s] && faces[s].kind === 1 && X.c_face(s, 1, faceEnergy(faces[s].T, tm, law)) !== 0) throw new Error('the clock refused a face');
    return this.read();
  }
  // Three hand-downs, to the level the page first shows. The kernel keeps the cube away from the address in coarser
  // cells (each the mean of the cells it takes the place of). Then the view's own 27 x 27 x 27 cells are given again,
  // each from the cube's cell it lies in.
  descend() {
    const X = this.X;
    while (this.f > F_TOP - K_MESH) {
      if (X.c_place(this.A[0], this.A[1], this.A[2], this.f - 1, P) !== leavesAt(this.f - 1)) throw new Error('the clock refused level ' + (this.f - 1) + ' (code ' + X.c_why() + ')');
      this.f--;
    }
    this.kernelA = this.a.slice();                       // the address the kernel's mesh is placed around (track() may move this.a inside the view)
    this.paint(this.cells);
    this.read(); this.track(); this.sharpened = 0; this.markDry();
    return this;
  }
  // every cell of the view takes the cube's cell its middle lies in (the kernel books each change of energy)
  paint(cells) {
    const X = this.X, f = this.f, n = cells.n, q = 3 ** (27 - f - P), b = blockIndex(this.a, f + P), half = [0.5 / N / q, 0.5 / N / q, 0.5 / N / q], law = this.law;
    this.side.fill(0);
    for (let jz = 0; jz < N; jz++) for (let jy = 0; jy < N; jy++) for (let jx = 0; jx < N; jx++) {
      const at = [(b[0] + (jx + 0.5) / N) / q, (b[1] + (jy + 0.5) / N) / q, (b[2] + (jz + 0.5) / N) / q], c = cellOf(cells, at), k = Math.floor(c / (n * n));
      const x = iceShare(cells, c), j = (jz * N + jy) * N + jx; let u;
      if (cells.ST[c] === 0) u = energyOf(cellTemp(cells, c), 0, 1, cells.tMeltZ[k], law);
      // A partly frozen cell is at the melting point. With its ice at one side: ice, water, or the edge's own cell
      // (which keeps the side). With its ice spread evenly: the cell's own share. (The share is by volume, as the
      // cube's picture reads it.)
      else if (x > MUSH_LO && x < MUSH_HI) {
        let v = x; if (cells.DIR[c]) { v = iceAt(cells, c, at, half); if (v > EDGE_LO && v < EDGE_HI) this.side[j] = cells.DIR[c]; }
        u = law[2] * (1 - v);
      } else {
        // A cell of the view that reaches up across the face between a cube cell that is all ice and one that is
        // all liquid holds the edge too: the part of it that lies in the icy cell is its ice.
        const zl = (at[2] - half[2]) * n, zh = (at[2] + half[2]) * n, kl = Math.floor(zl + 1e-9), kh = Math.floor(zh - 1e-9); let v = -1, code = 0;
        if (kh === kl + 1 && kh < n) {
          const cb = c + (kl - k) * n * n, ca = c + (kh - k) * n * n, xb = iceShare(cells, cb), xa = iceShare(cells, ca);
          if (cells.ST[cb] !== 0 && cells.ST[ca] !== 0 && ((xa >= MUSH_HI && xb <= MUSH_LO) || (xb >= MUSH_HI && xa <= MUSH_LO))) { const up = (zh - kh) / (zh - zl); code = xa >= MUSH_HI ? 3 : -3; v = code > 0 ? up : 1 - up; }
        }
        if (v > EDGE_LO && v < EDGE_HI) { u = law[2] * (1 - v); this.side[j] = code; }
        else u = energyOf(cells.T[c], x >= MUSH_HI ? 1 : 0, 0, cells.tMeltZ[k], law);
      }
      if (X.c_paint(f, j, u) !== 0) throw new Error('the clock refused a cell (code ' + X.c_why() + ')');
    }
  }
  // The clock knows no air: a place of the cube that holds no water is given to it as water or ice. The picture must
  // not show water there, so each cell of the view whose middle the cube's engine holds dry is marked (dry), and the
  // page draws nothing in it.
  markDry() {
    const cells = this.cells, f = this.f, q = 3 ** (27 - f - P), b = blockIndex(this.kernelA, f + P), dry = this.dry; let n = 0;
    for (let jz = 0; jz < N; jz++) for (let jy = 0; jy < N; jy++) for (let jx = 0; jx < N; jx++) {
      const at = [(b[0] + (jx + 0.5) / N) / q, (b[1] + (jy + 0.5) / N) / q, (b[2] + (jz + 0.5) / N) / q];
      const d = waterAt(cells, cellOf(cells, at), at) ? 0 : 1; dry[(jz * N + jy) * N + jx] = d; n += d;
    }
    this.dryCells = n; return n;
  }
  // The mesh one level finer or coarser: the kernel's hand-down or hand-up (c_place). Going finer, the view is read
  // and the address tracked to the edge as it stands now (track), so that the new view is placed on it; where the ice
  // of each partly frozen cell lies is read from the view before the hand-down (sides) and given to the cell's 27 new
  // cells after it (sharpen); and the address is tracked once more in the new view. Going coarser, the address stays,
  // so that the way out is the way in.
  place(f) {
    if (f === this.f) return false;
    const down = f < this.f; let plan;
    if (down) { this.read(); this.track(); plan = this.sides(); } else plan = this.sidesUp();
    if (this.X.c_place(this.A[0], this.A[1], this.A[2], f, P) !== leavesAt(f)) throw new Error('the clock refused level ' + f + ' (code ' + this.X.c_why() + ')');
    this.f = f; this.places++; this.kernelA = this.a.slice(); this.side.fill(0);
    if (down) { this.sharpened += this.sharpen(plan); this.track(); }
    else { this.read(); for (const [j, code] of plan) if (this.ice[j] > EDGE_LO && this.ice[j] < EDGE_HI) this.side[j] = code; }
    this.markDry();
    return true;
  }
  // step by step to level f, a level at a time: each step is one hand-down or one hand-up
  walkTo(f, most = 99) { let n = 0; while (this.f !== f && n < most) { this.place(this.f + (f < this.f ? -1 : 1)); n++; } return n; }
  tick(n) { if (n > 0) this.X.c_tick(BigInt(n)); }
  // the kernel's own readings of the view's cells: ice (0 to 1) and temperature (the clock's, moved to the cube's melting point)
  read() {
    const X = this.X, f = this.f, ice = this.ice, temp = this.temp, sh = this.shift;
    for (let j = 0; j < N ** 3; j++) { ice[j] = X.c_ice(f, j); temp[j] = X.c_temp(f, j) + sh; }
    return this;
  }
  // The ice's share of the place q (three counts of the view's cells; a count under 0 or over 26 is outside the view):
  // the view's own cell there, or outside the view the cell of the kernel's mesh that holds the place (a cell of a
  // coarser level: the mesh is coarser away from the view). null outside the cube. Reads the kernel (c_ice).
  iceNear(q) {
    if (q[0] >= 0 && q[0] < N && q[1] >= 0 && q[1] < N && q[2] >= 0 && q[2] < N) return this.ice[(q[2] * N + q[1]) * N + q[0]];
    const f = this.f, b = blockIndex(this.kernelA, f + P), g = q.map((v, x) => b[x] * N + v), n = 3 ** (27 - f);
    if (g.some((v) => v < 0 || v >= n)) return null;
    for (let L = f + P; L <= 26; L++) {
      const c = g.map((v) => Math.floor(v / 3 ** (L - f))), pa = blockIndex(this.kernelA, L + 1);
      if (c.every((v, x) => Math.floor(v / 3) === pa[x])) return this.X.c_ice(L, ((c[2] % 3) * 3 + (c[1] % 3)) * 3 + (c[0] % 3));
    }
    return null;
  }
  // Which side the ice lies at inside the partly frozen cell at q of the view, as DIR gives it (0: no side; else the
  // axis 1 x, 2 y, 3 z, plus where the ice is at the high side). A cell keeps the side it was given: by the cube's
  // engine at the start (paint), or by the level above (sharpen). A cell with none takes one by the rule the cube's
  // own picture uses (cube_fields.mjs): where, along one axis, one neighbour is all ice and the other all liquid, the
  // ice lies against the icy one; up and down is looked at first, then deep, then across.
  sideOf(q) {
    const j = (q[2] * N + q[1]) * N + q[0], me = this.ice[j]; if (!(me > EDGE_LO && me < EDGE_HI)) return 0;
    if (this.side[j]) return this.side[j];
    for (let ax = 2; ax >= 0; ax--) {
      const r = q.slice(); r[ax] = q[ax] - 1; const lo = this.iceNear(r); r[ax] = q[ax] + 1; const hi = this.iceNear(r);
      if (lo === null || hi === null) continue;
      if (hi >= EDGE_HI && lo <= EDGE_LO) return ax + 1;
      if (lo >= EDGE_HI && hi <= EDGE_LO) return -(ax + 1);
    }
    return 0;
  }
  // Before a hand-down: the next finer view is placed on 9 x 9 x 9 of this view's cells, those around the address.
  // For each of them that is partly frozen and has a side (sideOf): [x, y, z, side], x, y and z counted in those
  // 9 x 9 x 9 cells. It goes by the view as last read (read).
  sides() {
    const fc = this.focusCell, s = [fc % N, Math.floor(fc / N) % N, Math.floor(fc / (N * N))].map((v) => Math.floor(v / 9) * 9), plan = [];
    for (let z = 0; z < 9; z++) for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      const side = this.sideOf([s[0] + x, s[1] + y, s[2] + z]); if (side) plan.push([x, y, z, side]);
    }
    return plan;
  }
  // Before a hand-up: this view becomes 9 x 9 x 9 cells of the coarser view, each of them 27 of this view's cells.
  // Such a coarser cell takes the side of the first of its 27 that has one: [its place in the coarser view, side].
  sidesUp() {
    const d = digits(this.a, this.f + P), side = this.side, plan = [];
    for (let z = 0; z < 9; z++) for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
      let code = 0;
      for (let c = 0; c < 3 && !code; c++) for (let b = 0; b < 3 && !code; b++) for (let a = 0; a < 3 && !code; a++) code = side[((3 * z + c) * N + 3 * y + b) * N + 3 * x + a];
      if (code) plan.push([((9 * d[2] + z) * N + 9 * d[1] + y) * N + 9 * d[0] + x, code]);
    }
    return plan;
  }
  // After a hand-down the view's cells stand in 9 x 9 x 9 groups of 27, each group one cell of the level above, all
  // 27 alike. A group that is partly frozen says how much ice it holds, not where. For each group in the plan
  // (sides) this puts the group's ice against its side: of the group's three slabs of 9 cells, those nearest that
  // side become ice, those farthest water, and one slab between keeps what is left (and the side, for the next
  // level). The 27 energies add up to what they added up to before, to the kernel's last unit: every change is a
  // c_paint, which the kernel books. Gives the number of groups changed.
  sharpen(plan) {
    const X = this.X, f = this.f, HELL = BigInt(Math.round(this.law[2] * TWO40));   // ell in the kernel's units (6.0 x 2^40 for the declared row)
    let done = 0;
    for (const [x, y, z, code] of plan || []) {
      const axis = Math.abs(code) - 1, up = code > 0, js = []; let S = 0n;
      for (let c = 0; c < 3; c++) for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) { const j = ((3 * z + c) * N + 3 * y + b) * N + 3 * x + a; js.push([j, [a, b, c][axis]]); S += X.c_h(f, j); }
      if (S <= 0n || S >= 27n * HELL) continue;
      // slabs counted from the icy side: 0, 1, 2. Water fills the far slabs first.
      let left = S; const slabH = [0n, 0n, 0n];
      for (let r = 2; r >= 0; r--) { const take = left > 9n * HELL ? 9n * HELL : left; slabH[r] = take; left -= take; }
      for (let r = 0; r < 3; r++) {
        const each = slabH[r] / 9n; let extra = slabH[r] - each * 9n; const part = slabH[r] > 0n && slabH[r] < 9n * HELL;
        for (const [j, pos] of js) { if ((up ? 2 - pos : pos) !== r) continue; const h = each + (extra > 0n ? 1n : 0n); if (extra > 0n) extra--;
          if (X.c_paint(f, j, Number(h) / TWO40) !== 0) throw new Error('the clock refused a cell (code ' + X.c_why() + ')');
          if (part) this.side[j] = code; }
      }
      done++;
    }
    this.read();
    return done;
  }
  // The focus follows the ice's edge. It looks along the three lines of the view's cells through the focus (up,
  // deep and across) for a cell that holds the edge: a partly frozen cell with a side (sideOf). The address moves to
  // the nearest one, so that the next finer view is placed on the part of this view that holds the edge. (The finer
  // view is one of 27 fixed parts of this one, so the edge is anywhere in it.) At the finest level no finer view
  // follows, and the address moves on from the edge's cell to the cell next to it on its icy side, so that the
  // molecules are started from ice. With no cell that holds the edge it looks for the nearest place on those lines
  // where a cell that is all ice touches one that is all liquid, and moves to the icy one. (Such an edge lies on a
  // face of the mesh at this level and at every finer one, so no finer view reaches across it: the zoom stays in the
  // ice, with the edge on a face of the view.) The address stays inside the view, and the mesh is not touched: the
  // next place() uses it. Does nothing unless the mesh follows the ice (follow). Gives whether the address moved.
  track() {
    if (!this.follow) return false;
    const f = this.f, ice = this.ice, fc = this.focusCell, q0 = [fc % N, Math.floor(fc / N) % N, Math.floor(fc / (N * N))], step = [1, N, N * N];
    let at = -1, near = 1e9;
    for (let ax = 2; ax >= 0; ax--) {
      const base = fc - q0[ax] * step[ax];
      for (let i = 0; i < N; i++) {
        const far = Math.abs(i - q0[ax]); if (far >= near) continue;
        const q = q0.slice(); q[ax] = i; const side = this.sideOf(q); if (!side) continue;
        near = far; at = base + i * step[ax];
        if (f === this.fMin) {                                // on from the edge's cell to the ice beside it
          const sa = Math.abs(side) - 1, r = q.slice(); r[sa] += side > 0 ? 1 : -1;
          if (r[sa] >= 0 && r[sa] < N && ice[(r[2] * N + r[1]) * N + r[0]] >= EDGE_HI) at = (r[2] * N + r[1]) * N + r[0];
        }
      }
    }
    if (at < 0) {
      near = 1e9;
      for (let ax = 2; ax >= 0; ax--) {
        const base = fc - q0[ax] * step[ax];
        for (let i = 0; i + 1 < N; i++) {
          const lo = ice[base + i * step[ax]], hi = ice[base + (i + 1) * step[ax]];
          if (!((lo >= EDGE_HI && hi <= EDGE_LO) || (hi >= EDGE_HI && lo <= EDGE_LO))) continue;
          const pick = hi > lo ? i + 1 : i, far = Math.abs(pick - q0[ax]);
          if (far < near) { near = far; at = base + pick * step[ax]; }
        }
      }
    }
    if (at < 0 || at === fc) return false;
    const q = [at % N, Math.floor(at / N) % N, Math.floor(at / (N * N))], b = blockIndex(this.a, f + P);
    const wide = 3 ** (f - 1), high = 3 ** (f - 2);            // a cell of level f, in stacks and in layers
    this.a = [(b[0] * N + q[0]) * wide + Math.floor(wide / 2), (b[1] * N + q[1]) * wide + Math.floor(wide / 2), (b[2] * N + q[2]) * high + Math.floor(high / 2)];
    this.A = this.a.map((v) => BigInt(v));
    return true;
  }
  // Whether the focus's cell holds the ice's edge with its solid ice outside the view: a partly frozen cell that has a
  // side (sideOf) and is the view's last cell on that side. A dive to the ice ends there where the edge's cell is the
  // last, on its icy side, of the fixed part of the view before that the finest view is placed on (track).
  edgeAtViewsEnd() {
    const fc = this.focusCell, q = [fc % N, Math.floor(fc / N) % N, Math.floor(fc / (N * N))], side = this.sideOf(q); if (!side) return false;
    const v = q[Math.abs(side) - 1] + (side > 0 ? 1 : -1); return v < 0 || v >= N;
  }
  // Where the ice's edge is, on the three lines through the focus. 'in': inside the view (a partly frozen cell, or a
  // cell that is all ice touching one that is all liquid). Else the face of the view it lies on, as DIR (-3 the
  // bottom face, 3 the top, -1 and 1 the faces across, -2 and 2 the faces deep): the view's last cell on the line is
  // all ice and the mesh's cell outside it is all liquid, or the other way round. Else 0: no edge on these lines. A
  // finer view is one of 27 fixed parts of this one, so an edge on a face of the view is on a face of every finer
  // view. Reads the kernel (c_ice) for the cells outside the view.
  edgeWhere() {
    const ice = this.ice, fc = this.focusCell, q0 = [fc % N, Math.floor(fc / N) % N, Math.floor(fc / (N * N))], step = [1, N, N * N];
    const pure = (a, b) => (a >= EDGE_HI && b <= EDGE_LO) || (b >= EDGE_HI && a <= EDGE_LO);
    for (let ax = 2; ax >= 0; ax--) {
      const base = fc - q0[ax] * step[ax];
      for (let i = 0; i < N; i++) {
        const v = ice[base + i * step[ax]]; if (v > EDGE_LO && v < EDGE_HI) return 'in';
        if (i + 1 < N && pure(v, ice[base + (i + 1) * step[ax]])) return 'in';
      }
    }
    for (let ax = 2; ax >= 0; ax--) {
      const base = fc - q0[ax] * step[ax];
      for (const end of [0, N - 1]) {
        const q = q0.slice(); q[ax] = end === 0 ? -1 : N; const out = this.iceNear(q);
        if (out !== null && pure(ice[base + end * step[ax]], out)) return end === 0 ? -(ax + 1) : ax + 1;
      }
    }
    return 0;
  }
  // The kernel's ledger of energy (CLOCK.md, gate C3), added up here from the kernel's own readings, in units of
  // level 2: every cell's energy, every register, every remainder, less what was booked in from outside, plus what
  // passed the cube's faces. The scene starts from 0 everywhere, so the sum is 0 while the ledger holds.
  ledger() {
    const X = this.X, f = this.f; let total = 0n;
    for (let L = 2; L <= 26; L++) {
      let v = 0n;
      if (L === f) for (let j = 0; j < N ** 3; j++) v += X.c_h(L, j);
      else if (L >= f + P) { const d = digits(this.kernelA, L), skip = (d[2] * 3 + d[1]) * 3 + d[0]; for (let j = 0; j < 27; j++) if (j !== skip) v += X.c_h(L, j); }
      for (let s = 0; s < 6; s++) v += X.c_reg(L, s);
      v += X.c_rem(L) - X.c_book(L);
      total += v * 27n ** BigInt(L - 2);
    }
    let wall = 0n; for (let s = 0; s < 6; s++) wall += X.c_wall(s);
    return total + wall * 27n ** 25n;
  }
  // the cell of the fine block around the address
  get focusCell() { const L = this.f, q = [0, 1, 2].map((x) => blockIndex(this.a, L)[x] - blockIndex(this.a, L + P)[x] * N); return (q[2] * N + q[1]) * N + q[0]; }
}
// The view's cells into the page's phase picture (512 x 512 x 4 floats, slice z at tile (z mod 8, z div 8)): the cell
// (x, y, z) of the fine block at the picture's place (x, y, z). r water's share, g ice's share, b water's share again
// (the drawer reads it as the liquid mixed into icy places), a the temperature. A dry cell is written as nothing.
// ATLAS_ROWS: the rows of the picture the 27 slices take up.
export const ATLAS_ROWS = 3 * 64 + N;
export function cellsToAtlas(atlas, ice, temp, dry) {
  for (let z = 0; z < N; z++) {
    const tx = (z % 8) * 64, ty = Math.floor(z / 8) * 64;
    for (let y = 0; y < N; y++) {
      let o = ((ty + y) * 512 + tx) * 4, j = (z * N + y) * N;
      for (let x = 0; x < N; x++, o += 4, j++) {
        const g = ice[j], wet = dry && dry[j] ? 0 : 1;
        atlas[o] = wet * (1 - g); atlas[o + 1] = wet * g; atlas[o + 2] = 1 - g; atlas[o + 3] = temp[j];
      }
    }
  }
  return atlas;
}

// ---- words ----
const fix = (x) => (x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2));
export function lengthText(m) {
  if (m >= 1000) return `${fix(m / 1000)} km`;
  if (m >= 1) return `${fix(m)} m`;
  if (m >= 1e-3) return `${fix(m * 1e3)} mm`;
  if (m >= 1e-6) return `${fix(m * 1e6)} µm`;
  return `${fix(m * 1e9)} nm`;
}
export function timeText(s) {
  const Y = 3.156e7;
  if (s >= 2 * Y) return `${fix(s / Y)} years`;
  if (s >= 2 * 2.63e6) return `${fix(s / 2.63e6)} months`;
  if (s >= 2 * 86400) return `${fix(s / 86400)} days`;
  if (s >= 2 * 3600) return `${fix(s / 3600)} hours`;
  if (s >= 120) return `${fix(s / 60)} minutes`;
  if (s >= 1) return `${fix(s)} seconds`;
  if (s >= 1e-3) return `${fix(s * 1e3)} milliseconds`;
  if (s >= 1e-6) return `${fix(s * 1e6)} microseconds`;
  if (s >= 1e-9) return `${fix(s * 1e9)} nanoseconds`;
  return `${fix(s * 1e12)} picoseconds`;
}
