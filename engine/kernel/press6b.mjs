// The walks of the pressed sheet (briefs/PRESSED.md, P1 and P8): a slab of the kernel's own waters between the walk's
// two walls, which move until they push with the pressure that is asked. One host for every kind of unit. The law is
// the final one, digest 0xaa5b41eeeec36cc5. Every number of a walk stands in its unit's line of units6b.json, so a
// unit is walked again by the bits.
//
//   node press6b.mjs UNIT [options]         walks the unit of that name (from engine/kernel)
//   node press6b.mjs --list                 the units, a line each: the kind, the waters and the numbers
//   node press6b.mjs --again FILE [--ps N]  walks the unit of a kept file again for N ps of its rows, 1, and says
//                                           whether they are the kept ones by the bits; the exit is 1 where not
//
// The kinds of unit. Every row is read on the spread walk, which holds the nuclei's own motion:
//   ice      ice VI or ice VII
//   front    ice VII with its upper half molten, the melt on the ice
//   front6   ice VI with its upper half molten
//   on6      a front6 taken further from its last places. In 16 ps ice VI grows too little to tell where it melts
//   core     ice VII between two layers of its own melt
//   core6    ice VI between two layers of its own melt. The crystal of a front stands on a wall, which takes order
//            from it at every temperature, so a front's order falls where its face to the melt stands still. A core
//            touches no wall, and both of its faces are fronts
//   thick    a core of ice VII with thick layers of melt, some 20 angstrom each where a core's have 12. A core's ice
//            stands near the walls, and a thick one says what that does to its melting
//   thick6   a core of ice VI with thick layers of melt. The module takes 1,200 waters at the most, so the box of a
//            slab this high is narrower than a core6's, and its sides stand turned to the crystal's (`turn`)
//   size     a core of ice VII in a box of another width, with melts or an ice of another thickness, or with two
//            melts that are not alike. These cores part what the box's width does to the melting from what the
//            thickness of the melts and of the ice does. What is held is the unit's own: `keep` is its share of all
//            waters, and `at` the share of all waters that lies below its middle, a half where the unit does not
//            say it
//   oncore   a core taken further from its last places
//   oncore6  a core6 taken further
//   onthick  a thick taken further
//   onthick6 a thick6 taken further
//   onsize   a size taken further. A core of any kind whose crystal has molten whole by its last row has no second
//            stage
//   liquid   a liquid's first stage: ice VII molten at 1,500 K, then settled at the unit's own temperature
//   on       a liquid's second stage: it goes on from the first's last places with a gentler steering of the walls.
//            The first moves the walls of a thick slab, and of a thin one at a low push, by over twice what the
//            waters that touch them give back at once, and the push swings from one beat to the next. Its rows read
//            every second beat and miss the push's mean, so a liquid is read from its second stage alone
// options:
//   --out DIR      the folder of UNIT.json and of its log, UNIT.txt; build/pressed, which git leaves out
//   --ps N         ends a walk after N ps of its rows
//   --units FILE   another list of units
//
// A file of DIR holds the unit's numbers, a line a row (COLUMNS), and in `r` the waters' last places, angstrom, nine
// a water. A kept file, water_runs/pressed/UNIT.json, holds in their place the sha256 of their text. A second stage,
// whose kind begins with `on`, takes the first one's places from DIR. Where DIR has none the first is walked before
// it, whole. A file's name has _ for each colon.
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as E from './kept5e.mjs';
import * as G from './grow5s.mjs';
import * as L from './law5e.mjs';
import * as S from './scripts5g.mjs';
import { TERM5 } from './scripts5x.mjs';

const HERE = fileURLToPath(new URL('.', import.meta.url)), RUNS = join(HERE, 'water_runs');
export const KEPT = join(RUNS, 'pressed'), UNITS = join(KEPT, 'units6b.json'), OUT = join(HERE, 'build', 'pressed');

// ---- the choices --------------------------------------------------------------------------------------------------
// the walls' spring on a water's middle, its centre of mass, kJ/mol/angstrom^2. The kernel's own is 40
export const WALL = 300.0;
// The walls move every BEAT ps, by at most `most` angstrom, towards the push p that is asked, GPa. There are two
// steerings. By the first the gap gives the share GIVE of what the push misses, over the slab's stiffness a + b p,
// GPa. By the second it gives the share `give` of the move that undoes the miss at once, by the springs of the waters
// that touch the walls, `least` of them at the least
export const BEAT = 0.025, GIVE = 0.1;
export const STIFF = { liquid: { a: 3, b: 6, most: 0.15 }, crystal: { a: 22, b: 4, most: 0.05 } };
export const TOUCH = { give: 0.3, least: 6, most: 0.05 };
// the stretch of the box's two sides, either way, by which the push on them is read
export const STRAIN = 0.002;
// the steps, ps, of a warming or a melting and of a settling (a unit's `tau` is the step of its rows); the walk's
// bath, ps; the walls' first distance past the outermost waters, angstrom
const HOT = 0.001, SETTLING = 0.0025, BATH = 0.05, FIRST = 0.5;
// the baths that warm a crystal from its places as laid to T, [K, ps]
const warming = (T) => [[Math.min(50, T), 0.1], ...(T > 150 ? [[150, 0.1]] : []), [Math.min(300, T), 0.2],
  ...(T > 300 ? [[T, 0.2]] : [])];
// The melting, [K, ps]: a liquid's, and its way down. A front's and a core's is a hundred turns of 10 fs. The waters
// that are held go back to their places after each, and the walls are steered at every third
const MELT = [1500, 0.8], DOWN = [800, 0.3], TURN = [1500, 0.01], TURNS = 100, THIRD = 3;
// the spread: coins, each water's own widths kept over 200 steps, four baths held over 1 ps that draw at 10 and 40 a
// ps, and a third look at every 20th step
const SPREAD = { kind: 1, widths: 'own', keep: 200, hold: 1, every: 20, bath: [10, 40] };
// ps of an ice's settling on the law's own walk before the spread begins; the warming of a second stage, whose waters
// start at rest: its ps, and its bath, ps
const PLAIN = 0.5, WAKING = [0.3, 0.02];
// the readings of a row: at every 2nd beat, by the second steering at every one, and the push on the sides at every
// 10th; the share of a slab's height at each face that is no inside; the slices of the height by which the order is
// read at a row's end, and the finer ones of a core, read at every 2nd beat
const READ = 2, SIDES = 10, FACE = 0.2, SLICES = 10, FINE = 24;
// What a kind asks for: its module (SHA), the steering of its walls, whether its rows read the push on the sides, and
// `held`, the waters that stay a crystal while the others melt. They stand from the one share of all waters to the
// other, counted from the floor up: the lower half of a front, and the inner share of a core. A size has its share on
// its own line. Every digit of a share counts: a thick6 holds 389 of its 1,170 waters by 0.3333, where a third would
// hold 390, and a size holds 511 of 1,152 by 0.4444444, where four ninths would hold 512
const HALF_HELD = [0, 0.5], inner = (share, at = 0.5) => [at - (0.5 * share), at + (0.5 * share)];
const KIND = {
  ice: { module: 'sums', steer: STIFF.crystal, sides: true },
  front: { module: 'law', steer: STIFF.crystal, sides: false, held: HALF_HELD },
  front6: { module: 'law', steer: TOUCH, sides: false, held: HALF_HELD },
  on6: { module: 'law', steer: TOUCH, sides: false },
  core: { module: 'law', steer: TOUCH, sides: false, held: inner(0.42) },
  core6: { module: 'law', steer: TOUCH, sides: false, held: inner(0.42) },
  thick: { module: 'law', steer: TOUCH, sides: false, held: inner(0.3125) },
  thick6: { module: 'law', steer: TOUCH, sides: false, held: inner(0.3333) },
  size: { module: 'law', steer: TOUCH, sides: false },
  oncore: { module: 'law', steer: TOUCH, sides: false },
  oncore6: { module: 'law', steer: TOUCH, sides: false },
  onthick: { module: 'law', steer: TOUCH, sides: false },
  onthick6: { module: 'law', steer: TOUCH, sides: false },
  onsize: { module: 'law', steer: TOUCH, sides: false },
  liquid: { module: 'law', steer: STIFF.liquid, sides: true },
  on: { module: 'law', steer: TOUCH, sides: true },
};

// ---- the numbers that are not choices -----------------------------------------------------------------------------
// GPa of a kJ/mol/angstrom^3; g/cm3 of a water in an angstrom^3
const { KB } = E, GPA = 1.66053906717, HEAVY = 18.015 * 1.66053907;
// the masses, amu, by which this host places a water's middle. The module's own are 16, 1 and 1
const MASS = [15.9994, 1.00794, 1.00794], TOT = MASS[0] + (2 * MASS[1]);
// the module's own shape of a water: its arm, angstrom, and half its angle
const OH = 0.9665126781437391, HALF = (103.93659596153364 / 2) * Math.PI / 180;
// the module's words of a scene, the waters, the floor and the ceiling, and the spring in the walls' row of TERM5
const N5 = 640, FLOOR = 656, CEIL = 664, SPRING = TERM5 + (2 * 64) + 16;

const XYZ = [0, 1, 2], sum = (v) => v.reduce((s, x) => s + x, 0), mean = (v) => sum(v) / v.length;
const dot = (x, y) => (x[0] * y[0]) + (x[1] * y[1]) + (x[2] * y[2]);
const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };

// ---- the two modules ----------------------------------------------------------------------------------------------
// Both hold the final law's numbers. Fronts, cores and liquids walk in kernel_s5a.wasm as it stands. The ices walk
// in the kept sheet's module, which sums the motion's energy K, with the law's record laid in it as `law5e.mjs lay`
// lays it. It is made in memory. A module of another sha256 is refused
export const SHA = { law: '28a8d1de7a14a06c55d6e8c64c923d6794dabe8cdb009079b182daa735f9e192',
  sums: '78f55aabf1a8106720aff1aef6fe1f361145e42d80b8b43edbccbf3484ed6c18' };
const made = {};
export function moduleOf(kind) {
  const name = KIND[kind].module;
  if (made[name]) return made[name];
  const law = readFileSync(join(HERE, 'kernel_s5a.wasm')), old = join(RUNS, 'sheet', 'kernel_row5e.wasm');
  const bytes = name === 'law' ? law : L.laid(readFileSync(old), L.recordOf(law)).bytes, has = L.shaOf(bytes);
  if (has !== SHA[name]) throw new Error(`the module is refused: its sha256 is ${has}, and ${SHA[name]} is asked`);
  made[name] = new WebAssembly.Module(bytes);
  return made[name];
}

// ---- the crystals -------------------------------------------------------------------------------------------------
// a small generator of numbers from 0 to 1
export const draws = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
// The hydrogens of a crystal by the ice rules: one on each bond, two with each water, and the least dipole. A net is
// each water's four bonds, `of`, and the bonds { p, q, way, to }: its two waters, the way from p to q as the dipole
// sums it, and that way at length one. A 1 on a bond says that p gives its hydrogen to q. A bond is turned where that
// leaves no more waters with other than two hydrogens. Then loops of bonds that point one after another are turned
// where the dipole does not grow by it: 30 loops a water at the least, and on until its square is not over `enough`
// or `most` loops a water have been tried
export function ruled(net, u) {
  const { of, bonds, enough, most } = net, n = of.length, m = bonds.length, out = new Int32Array(n);
  const dir = new Uint8Array(m).map(() => (u() < 0.5 ? 1 : 0)), sign = (k) => (dir[k] ? 1 : -1);
  const bad = (x) => Math.abs(x - 2);
  bonds.forEach(({ p, q }, k) => { out[dir[k] ? p : q]++; });
  let left = out.reduce((s, x) => s + bad(x), 0);
  while (left > 0) {
    const k = Math.floor(u() * m), { p, q } = bonds[k], [has, gets] = dir[k] ? [p, q] : [q, p];
    const more = (bad(out[has] - 1) + bad(out[gets] + 1)) - (bad(out[has]) + bad(out[gets]));
    if (more <= 0) { out[has]--; out[gets]++; dir[k] ^= 1; left += more; }
  }
  let dipole = XYZ.map((x) => bonds.reduce((s, { way }, k) => s + (sign(k) * way[x]), 0));
  for (let tries = 0; (dot(dipole, dipole) > enough || tries < 30 * n) && tries < most * n; tries++) {
    const seen = new Map(), path = [];
    let v = Math.floor(u() * n);
    while (!seen.has(v)) {
      seen.set(v, path.length);
      const k = given(net, dir, v)[u() < 0.5 ? 0 : 1];
      path.push(k); v = bonds[k].p === v ? bonds[k].q : bonds[k].p;
    }
    const loop = path.slice(seen.get(v));
    const next = dipole.map((s, x) => s + loop.reduce((t, k) => t - (2 * sign(k) * bonds[k].way[x]), 0));
    if (dot(next, next) <= dot(dipole, dipole) + 1e-12) { for (const k of loop) dir[k] ^= 1; dipole = next; }
  }
  return dir;
}
// the two bonds on which water v gives its hydrogens
const given = ({ of, bonds }, dir, v) => of[v].filter((k) => (bonds[k].p === v) === !!dir[k]);
// water v of a net laid as water w of the places r: its oxygen at o, its hydrogens by the two bonds that it gives on
function put(r, w, o, net, dir, v) {
  const [p, q] = given(net, dir, v).map((k) => net.bonds[k].to.map((x) => (net.bonds[k].p === v ? x : -x)));
  const up = unit(p.map((x, k) => x + q[k])), over = unit(p.map((x, k) => x - q[k]));
  r.set(o, 9 * w);
  [1, -1].forEach((sg, h) => o.forEach((x, k) => {
    r[(9 * w) + 3 + (3 * h) + k] = x + (OH * ((Math.cos(HALF) * up[k]) + (sg * Math.sin(HALF) * over[k])));
  }));
}
// Ice VII: cubes of side a with a water at the corner and one in the middle, four bonds from each to the other kind.
// A corner's four: the middle's cell less the corner's, and the way there in halves of a. Each of the four ways has
// na na nz bonds. Where that number is odd no draw is without a dipole, and the least one is left
const BONDS7 = [[[0, 0, 0], [1, 1, 1]], [[0, -1, -1], [1, -1, -1]], [[-1, 0, -1], [-1, 1, -1]],
  [[-1, -1, 0], [-1, -1, 1]]];
function ice7({ a, na, nz, stacks, seed }) {
  const nc = na * na * nz, bonds = [], of = Array.from({ length: 2 * nc }, () => []);
  const at = (i, j, k) => (((((k + nz) % nz) * na) + ((j + na) % na)) * na) + ((i + na) % na);
  for (let c = 0; c < nc; c++) for (const [[x, y, z], way] of BONDS7) {
    const q = nc + at((c % na) + x, (Math.floor(c / na) % na) + y, Math.floor(c / (na * na)) + z);
    of[c].push(bonds.length); of[q].push(bonds.length); bonds.push({ p: c, q, way, to: unit(way) });
  }
  const net = { of, bonds, enough: 0, most: 2000 }, dir = ruled(net, draws(seed));
  const r = new Float64Array(18 * nc * stacks);
  let w = 0;
  for (let s = 0; s < stacks; s++) for (let k = 0; k < nz; k++) for (const half of [0, 1]) {
    for (let j = 0; j < na; j++) for (let i = 0; i < na; i++) {
      const o = [i, j, k + (s * nz)].map((x) => (x + (0.5 * half)) * a);
      put(r, w, o, net, dir, (half * nc) + at(i, j, k)); w++;
    }
  }
  return r;
}
// Ice VI: ten waters in a cell of sides a, a and c, two networks through each other, a water bonded to its four
// nearest, all under NEAR angstrom. Y and Z place eight of the ten, by the published structure to two figures. They
// are a start alone: the walk takes the waters where the law rests them
const Y = 0.2755, Z = 0.377, NEAR = 3.2;
const SITES6 = [[0, 0, 0], [0.5, 0.5, 0.5], [0, Y, Z], [0, -Y, Z], [0.5 - Y, 0.5, Z + 0.5], [0.5 + Y, 0.5, Z + 0.5],
  [0.5, 0.5 + Y, 0.5 - Z], [0.5, 0.5 - Y, 0.5 - Z], [Y, 0, -Z], [-Y, 0, -Z]]
  .map((s) => s.map((x) => x - Math.floor(x))).sort((p, q) => p[2] - q[2]);
// A box can stand turned to the crystal. By the turn [p, q] its side is p cells along one axis of the crystal and q
// along the other. Then p² + q² cells fill its square, the crystal is whole across it, and `na` is the root of that
// number, so the side is na a in every box. A straight box has the turn [na, 0]. `turned` gives a way of the crystal
// in the box's own directions, and `cellsOf` the cells of a layer by their numbers along the crystal's axes
const turned = ([p, q], [x, y]) => {
  const l = Math.hypot(p, q), [co, si] = [p / l, q / l];
  return [(x * co) + (y * si), (y * co) - (x * si)];
};
function cellsOf([p, q]) {
  const cells = [], within = (x) => x >= 0 && x < (p * p) + (q * q);
  for (let j = -q; j <= p + q; j++) for (let i = -q; i <= p + q; i++) {
    if (within((i * p) + (j * q)) && within((j * p) - (i * q))) cells.push([i, j]);
  }
  return cells;
}
function ice6({ a, c, na, nz, stacks, seed, turn = [na, 0] }) {
  const at = [], bonds = [], side = na * a, box = [side, side, nz * c], cells = cellsOf(turn);
  const inside = (x) => x - (side * Math.floor((x / side) + 1e-9));
  for (let k = 0; k < nz; k++) for (const s of SITES6) for (const [i, j] of cells) {
    at.push([...turned(turn, [i + s[0], j + s[1]]).map((x) => inside(x * a)), (k + s[2]) * c]);
  }
  const n = at.length, of = at.map(() => []);
  at.forEach((p, i) => {
    const near = [];
    at.forEach((q, j) => {
      const d = q.map((x, k) => { const by = x - p[k]; return by - (box[k] * Math.round(by / box[k])); });
      const l = Math.hypot(...d);
      if (j !== i && l < NEAR) near.push([l, j, d]);
    });
    for (const [l, j, d] of near.sort((x, y) => x[0] - y[0]).slice(0, 4)) if (i < j) {
      const way = d.map((x) => x / l);
      of[i].push(bonds.length); of[j].push(bonds.length); bonds.push({ p: i, q: j, way, to: way });
    }
  });
  if (!of.every((x) => x.length === 4)) throw new Error('a water of ice VI has other than four bonds');
  const net = { of, bonds, enough: 1e-3 * n, most: 3000 }, dir = ruled(net, draws(seed));
  const one = new Float64Array(9 * n), r = new Float64Array(9 * n * stacks);
  at.forEach((o, v) => put(one, v, o, net, dir, v));
  for (let s = 0; s < stacks; s++) {
    one.forEach((x, i) => { r[(9 * n * s) + i] = x + (i % 3 === 2 ? s * nz * c : 0); });
  }
  return r;
}
// a unit's crystal as laid, nine coordinates a water: its cells drawn once and stood on themselves `stacks` times
export function crystalOf(u) {
  if (u.crystal === 'vii' && u.c !== u.a) throw new Error(`${u.unit}: a cell of ice VII is a cube, and c is not a`);
  if (u.turn && (u.crystal !== 'vi' || u.na !== Math.hypot(...u.turn))) throw new Error(`${u.unit}: no turned box`);
  return { vi: ice6, vii: ice7 }[u.crystal](u);
}
// the cells of a layer, and a slab's waters
const layerOf = ({ na, turn }) => (turn ? (turn[0] ** 2) + (turn[1] ** 2) : na * na);
export const watersOf = (u) => ({ vi: 10, vii: 2 })[u.crystal] * layerOf(u) * u.nz * u.stacks;

// ---- a slab between its walls -------------------------------------------------------------------------------------
// An instance with the waters r in a box of a side, periodic to its sides. The module lays a column of ice with room
// for as many waters, and r takes their place
export function laid(mod, r, side, walls) {
  const m = G.start(mod, 7), n = r.length / 9;
  G.column(m, Math.ceil(n / 120), side, 10.0);
  m.d.setInt32(N5, n, true);
  if (m.d.getFloat64(SPRING, true) !== 40.0) throw new Error('the walls\' row of the terms is not where it was');
  m.d.setFloat64(SPRING, WALL, true);
  return relaid(m, r, walls);
}
// the waters r at rest in the place of those that stand, the walls where they are asked, and one pass over them
export function relaid(m, r, walls) {
  S.lay(m, S.R5, r); S.lay(m, S.V5, new Float64Array(r.length));
  m.d.setFloat64(FLOOR, walls[0], true); m.d.setFloat64(CEIL, walls[1], true);
  return G.passAt(m);
}
// the waters' middles along an axis
const middles = (f, k) => Array.from({ length: f.length / 9 }, (_, q) => ((MASS[0] * f[(9 * q) + k])
  + (MASS[1] * (f[(9 * q) + 3 + k] + f[(9 * q) + 6 + k]))) / TOT);
const energy = (m) => m.X.m_e_pot() / m.X.m_n();

export class Slab {
  constructor(u, r, walls) {
    Object.assign(this, { u, n: r.length / 9, side: u.na * u.a, mod: moduleOf(u.kind), spread: false });
    this.m = laid(this.mod, r, this.side, walls); this.area = this.side * this.side; this.twins = new Map();
  }
  get walls() { return [FLOOR, CEIL].map((at) => this.m.d.getFloat64(at, true)); }
  places() { return S.nine(this.m, S.R5); }
  // the waters' pushes on the floor and on the ceiling, GPa, by their middles' heights z
  pushes(z) {
    const [lo, hi] = this.walls;
    let [p, q] = [0, 0];
    for (const x of z) { if (x < lo) p += WALL * (lo - x); if (x > hi) q += WALL * (x - hi); }
    return [p, q].map((x) => (x / this.area) * GPA);
  }
  // the walls' energy, kJ/mol a water
  pressed(z) {
    const [lo, hi] = this.walls;
    let e = 0;
    for (const x of z) {
      if (x < lo) e += 0.5 * WALL * ((lo - x) ** 2);
      if (x > hi) e += 0.5 * WALL * ((x - hi) ** 2);
    }
    return e / this.n;
  }
  // ps in a bath at kelvin by steps of tau. The spread goes by the clock and the baths that it began with
  beat(ps, kelvin, tau, bath = BATH) {
    const { m, m: { X } } = this;
    if (!this.spread) { S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, kelvin, bath); X.k_hold(0); }
    S.need(X.k_steps(Math.max(1, Math.round(ps / tau))) === 0, 'k_steps', m);
  }
  // how far the gap opens for the pushes p and q on the walls, by the middles' heights z
  opens(z, p, q) {
    const { u: { kind, gpa }, walls: [lo, hi], area } = this, { a, b, give, least, most } = KIND[kind].steer;
    const miss = (0.5 * (p + q)) - gpa, touching = z.filter((x) => x < lo || x > hi).length;
    const by = give ? (give * miss * 4 * area) / (WALL * GPA * Math.max(least, touching))
      : (GIVE / (a + (b * gpa))) * miss * (hi - lo);
    return Math.max(-most, Math.min(most, by));
  }
  steer(z, [p, q] = this.pushes(z)) {
    const [lo, hi] = this.walls, half = 0.5 * this.opens(z, p, q);
    this.m.d.setFloat64(CEIL, hi + half, true); this.m.d.setFloat64(FLOOR, lo - half, true);
  }
  run(ps, kelvin, tau, bath) {
    for (let i = 0; i < Math.round(ps / BEAT); i++) {
      this.beat(BEAT, kelvin, tau, bath); this.steer(middles(this.places(), 2));
    }
  }
  // the spread begins at the places that stand
  begin() {
    const { m, m: { X }, u } = this;
    S.need(X.o_beat(u.tau, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, u.kelvin, BATH); X.k_hold(0);
    S.spread(m, { ...SPREAD, seed: u.seed, kelvin: u.kelvin, mode: 1 });
    this.spread = true;
  }
  // The push on the box's two sides, GPa: two thirds of the travel's heat less the energy's slope by a stretch of the
  // two sides, over twice the volume at the density rho. Two instances beside the slab's hold its waters in the
  // stretched boxes, each water carried whole by its middle, the heights and the spread's widths held
  sides(rho) {
    const { m, n, side, walls } = this, e = [-STRAIN, STRAIN].map((s) => {
      if (!this.twins.has(s)) this.twins.set(s, laid(this.mod, this.places(), side * (1 + s), walls));
      const twin = this.twins.get(s);
      return [1, -1].map((sg) => {
        S.need(m.X.g_side(sg, 1 + s) === n, 'g_side', m);
        return energy(relaid(twin, S.region(m, S.SIDE, 9), walls));
      }).reduce((x, y) => 0.5 * (x + y));
    });
    return (((2 * KB * this.u.kelvin) - ((e[1] - e[0]) / (2 * STRAIN))) / (2 * (HEAVY / rho))) * GPA;
  }
}

// ---- what a row reads ---------------------------------------------------------------------------------------------
// The columns of a row by its unit's kind: a name, its unit, and the decimals that a log tells. A walk's row begins
// with its end, ps, and the others are means over it. The names:
//   walls, sides    the pushes on the walls and on the box's sides
//   middle, layers  the density in the middle half of the slab's height, and by the mean heights of ice VII's planes
//   density         by the stretch of an ice's heights over the laid ones
//   gap             the distance between the walls
//   energy          the walk's potential with the walls' in it; V and wall are its two parts
//   K, whole        the motion's energy that the spread holds, and V + wall + 3RT + K
//   far, turn       the mean square of a water's distance from its place, and the mean cosine of its axis with the
//                   laid one, both of the ice's inner three fifths
//   adds, phi       V_s − V, and the count's own part of the free energy (kept5e.mjs)
//   order           at the row's end, in ten slices from the floor up: 1 in ice VII as laid, and 0.74 in ice VI
//   fine            a core's order in 24 slices, the mean of the row's looks at it
// A front reads no push on the sides, and one of ice VI no layers. A core reads neither
const SLAB = [['ps', 'ps', 1], ['walls', 'GPa', 3], ['sides', 'GPa', 3], ['middle', 'g/cm3', 4],
  ['layers', 'g/cm3', 4], ['gap', 'angstrom', 3], ['energy', 'kJ/mol', 3], ['temp', 'K', 1], ['order', '', 2]];
const ICE = [['ps', 'ps', 1], ['walls', 'GPa', 3], ['sides', 'GPa', 3], ['density', 'g/cm3', 4],
  ['gap', 'angstrom', 3], ['V', 'kJ/mol', 3], ['wall', 'kJ/mol', 3], ['K', 'kJ/mol', 3], ['whole', 'kJ/mol', 3],
  ['temp', 'K', 1], ['far', 'angstrom^2', 4], ['turn', '', 3], ['adds', 'kJ/mol', 3], ['phi', 'kJ/mol', 3]];
const CORE = [...SLAB, ['fine', '', 3]];
export const COLUMNS = { front: SLAB, front6: SLAB, on6: SLAB, core: CORE, core6: CORE, thick: CORE, thick6: CORE,
  size: CORE, oncore: CORE, oncore6: CORE, onthick: CORE, onthick6: CORE, onsize: CORE, liquid: SLAB, on: SLAB,
  ice: ICE };
// a row as a line of a log
const told = (kind, row) => COLUMNS[kind].map(([name, of, k], i) => {
  const x = [row[i]].flat().map((y) => (Number.isFinite(y) ? y.toFixed(k) : 'none')).join(' ');
  return i ? `${name} ${x}${of && ` ${of}`}` : `${x.padStart(6)} ${of}`;
}).join('  ');

// the middle half lies between the heights that a fiftieth of the waters stand under and over
function middle(z, area) {
  const n = z.length, s = [...z].sort((x, y) => x - y), lo = s[Math.floor(n * 0.02)], hi = s[Math.ceil(n * 0.98) - 1];
  const at = 0.5 * (lo + hi), half = 0.25 * (hi - lo), k = z.filter((x) => Math.abs(x - at) < half).length;
  return (k * HEAVY) / (2 * half * area);
}
function layers(z, na, area) {
  const per = na * na, all = z.length / per, lo = Math.ceil(all * FACE), hi = all - lo, at = (lo + hi - 1) / 2;
  const h = Array.from({ length: all }, (_, l) => mean(z.slice(l * per, (l + 1) * per))), hm = mean(h.slice(lo, hi));
  let [u, w] = [0, 0];
  for (let l = lo; l < hi; l++) { u += (l - at) * (h[l] - hm); w += (l - at) ** 2; }
  return (per * HEAVY) / (area * (u / w));
}
// a slice's order: the length of the mean of e^(i g (h x + k y)) over its waters' oxygens, g by the cell's side, and
// the mean of that over the ice's own waves [h, k]
const WAVES = { vii: [[1, 1], [1, -1]], vi: [[2, 2], [2, -2], [4, 0], [0, 4]] };
// the waves of a unit in its own box, [g, h, k] each
const wavesOf = ({ crystal, a, turn }) => {
  const g = (2 * Math.PI) / a;
  return WAVES[crystal].map((wave) => (turn ? [1, ...turned(turn, wave).map((x) => g * x)] : [g, ...wave]));
};
function order(f, u, slices = SLICES) {
  const z = middles(f, 2), lo = Math.min(...z), hi = Math.max(...z) + 1e-9, W = wavesOf(u);
  const c = Array.from({ length: slices }, () => ({ waters: 0, waves: W.map(() => [0, 0]) }));
  z.forEach((h, q) => {
    const b = c[Math.floor((slices * (h - lo)) / (hi - lo))];
    b.waters++;
    W.forEach(([g, i, k], w) => {
      const x = g * ((i * f[9 * q]) + (k * f[(9 * q) + 1]));
      b.waves[w][0] += Math.cos(x); b.waves[w][1] += Math.sin(x);
    });
  });
  return c.map(({ waters, waves }) => (waters ? sum(waves.map((x) => Math.hypot(...x))) / W.length / waters : 0));
}
// An ice beside its crystal r as laid: the density, far and turn of its places f. The stretch of the heights is a
// line through the inner waters'. The distances leave out the slab's own shift and that stretch
function beside({ u, n, side, area }, r) {
  const [x0, y0, h] = XYZ.map((k) => middles(r, k)), lo = Math.min(...h), hi = Math.max(...h), off = FACE * (hi - lo);
  const inner = [...h.keys()].filter((q) => h[q] > lo + off && h[q] < hi - off), k = inner.length;
  const over = (of) => sum(inner.map(of)), hm = over((q) => h[q]) / k, per = (u.nz * u.stacks * u.c * area) / n;
  const axis = (f, q) => unit(XYZ.map((x) => (0.5 * (f[(9 * q) + 3 + x] + f[(9 * q) + 6 + x])) - f[(9 * q) + x]));
  const axes = new Map(inner.map((q) => [q, axis(r, q)])), wrap = (x) => x - (side * Math.round(x / side));
  return (f) => {
    const [x, y, z] = XYZ.map((i) => middles(f, i)), zm = over((q) => z[q]) / k;
    const st = over((q) => (h[q] - hm) * (z[q] - zm)) / over((q) => (h[q] - hm) ** 2);
    const dx = over((q) => wrap(x[q] - x0[q])) / k, dy = over((q) => wrap(y[q] - y0[q])) / k;
    const far = over((q) => (wrap(x[q] - x0[q] - dx) ** 2) + (wrap(y[q] - y0[q] - dy) ** 2)
      + ((z[q] - zm - (st * (h[q] - hm))) ** 2));
    return [HEAVY / (per * st), far / k, over((q) => dot(axis(f, q), axes.get(q))) / k];
  };
}

// ---- a walk -------------------------------------------------------------------------------------------------------
// what a unit holds while the rest melts: a size by its own line, any other by its kind
function heldOf({ unit, kind, keep, at }) {
  const own = kind === 'size', says = keep !== undefined || at !== undefined;
  if (own ? keep === undefined : says) throw new Error(`${unit}: a size says what it holds, and no other kind`);
  return own ? inner(keep, at) : KIND[kind].held;
}
// all but the held waters molten: after each turn the held ones go back to their places, at rest
function partMolten(w, held) {
  const { m, n } = w, at = w.places(), z = middles(at, 2), rising = [...z].sort((x, y) => x - y);
  const [from, to] = held.map((share) => rising[Math.floor(share * n)]);
  for (let i = 0; i < TURNS; i++) {
    w.beat(TURN[1], TURN[0], HOT);
    const r = w.places(), v = S.nine(m, S.V5);
    z.forEach((h, q) => {
      if (h >= from && h < to) { r.set(at.subarray(9 * q, (9 * q) + 9), 9 * q); v.fill(0, 9 * q, (9 * q) + 9); }
    });
    S.lay(m, S.R5, r); S.lay(m, S.V5, v);
    if (i % THIRD === 0) w.steer(middles(r, 2));
  }
  G.passAt(m);
}
// Where a unit starts, its waters and its walls. One that goes on from another starts at the last places of `first`.
// The others start as their crystal is laid, the walls past the outermost middles of an ice, and past the outermost
// oxygens of a front, a core or a liquid
function startOf(u, first) {
  if (u.from && first?.unit !== u.from) throw new Error(`${u.unit} goes on from the places of ${u.from}`);
  if (u.from) return [Float64Array.from(first.r), first.walls];
  const r = crystalOf(u), n = r.length / 9;
  const h = u.kind === 'ice' ? middles(r, 2) : Array.from({ length: n }, (_, q) => r[(9 * q) + 2]);
  return [r, [Math.min(...h) - FIRST, Math.max(...h) + FIRST]];
}
// A unit walked for ps of its rows: the unit with its waters, its side, its walls' last places, its rows and `r`.
// `first` is the result of the stage before it. `say` takes a line a row
export function walk(u, { first = null, ps = u.ps, say = () => {} } = {}) {
  if (u.mode !== 'spread') throw new Error(`${u.unit}: a unit's walk is the spread one`);
  const [start, walls] = startOf(u, first), w = new Slab(u, start, walls), { m, n, side, area } = w;
  const ice = u.kind === 'ice', core = COLUMNS[u.kind] === CORE, T = u.kelvin;
  const { steer, sides } = KIND[u.kind], held = heldOf(u);
  if (u.from) w.run(WAKING[0], T, SETTLING, WAKING[1]);
  else for (const [kelvin, t] of warming(T)) w.run(t, kelvin, HOT);
  if (u.kind === 'liquid') { w.run(MELT[1], MELT[0], HOT); w.run(DOWN[1], Math.max(T, DOWN[0]), SETTLING); }
  if (held) partMolten(w, held);
  const plain = ice ? Math.min(PLAIN, u.settle) : u.settle;
  w.run(plain, T, SETTLING); w.begin(); w.run(u.settle - plain, T, u.tau);
  // the module of the ices alone has the sums of the motion
  const look = ice && beside(w, start), body = ice && E.bodyOf(m.X), rows = [], every = u.every ?? 1;
  const read = steer === TOUCH ? 1 : READ, beats = Math.round(every / BEAT), looks = Math.floor(beats / READ);
  for (let q = 1; q <= Math.round(ps / every); q++) {
    const at = [], push = [], was = ice && E.mark(m.X), fine = Array(FINE).fill(0);
    for (let i = 1; i <= beats; i++) {
      w.beat(BEAT, T, u.tau);
      const f = w.places(), z = middles(f, 2), p = w.pushes(z);
      if (i % read === 0) {
        const [floor, ceil] = w.walls, both = 0.5 * (p[0] + p[1]), e = energy(m), wall = w.pressed(z);
        if (ice) {
          const [rho, far, turn] = look(f);
          at.push([both, rho, ceil - floor, e - wall, wall, m.X.m_temp(), far, turn]);
        } else {
          const planes = u.crystal === 'vii' && !core ? layers(z, u.na, area) : NaN;
          at.push([both, middle(z, area), planes, ceil - floor, e, m.X.m_temp()]);
        }
        if (sides && i % SIDES === 0) push.push(w.sides(at.at(-1)[1]));
      }
      if (core && i % READ === 0) order(f, u, FINE).forEach((x, b) => { fine[b] += x / looks; });
      w.steer(z, p);
    }
    const of = at[0].map((_, c) => mean(at.map((x) => x[c])));
    if (ice) {
      const [both, rho, gap, V, wall, temp, far, turn] = of, b = E.between(was, E.mark(m.X), n);
      rows.push([q * every, both, mean(push), rho, gap, V, wall, b.K, V + wall + (3 * KB * T) + b.K, temp, far, turn,
        b.gap, E.phi(b, body, T)]);
    } else rows.push([q * every, of[0], mean(push), ...of.slice(1), order(w.places(), u), ...(core ? [fine] : [])]);
    say(told(u.kind, rows.at(-1)));
  }
  return { ...u, ps, n, side, walls: w.walls, rows, r: Array.from(w.places(), (x) => Math.round(x * 1e6) / 1e6) };
}

// ---- the units and their files ------------------------------------------------------------------------------------
const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const written = (file, text) => { writeFileSync(`${file}.part`, text); renameSync(`${file}.part`, file); };
export const unitsOf = (list = UNITS) => read(list).units;
export function unitOf(name, list = UNITS) {
  const u = unitsOf(list).find((x) => x.unit === name);
  if (!u) throw new Error(`no unit ${name} stands in ${list}`);
  return u;
}
// what a unit's line holds
const NUMBERS = ['unit', 'kind', 'crystal', 'kelvin', 'gpa', 'ps', 'settle', 'a', 'c', 'na', 'turn', 'nz', 'stacks',
  'keep', 'at', 'seed', 'tau', 'mode', 'from', 'on', 'every'];
const other = (x, y) => JSON.stringify(x) !== JSON.stringify(y);
const lineOf = (u) => [`${u.unit.padEnd(24)} ${u.kind.padEnd(8)} ${String(watersOf(u)).padStart(5)} waters of ice`,
  `${u.crystal.toUpperCase()}, ${u.turn ? layerOf(u) : `${u.na} x ${u.na}`} x ${u.nz}`,
  `${u.stacks > 1 ? `x ${u.stacks} ` : ''}cells of ${u.a} and ${u.c} angstrom${u.turn ? `, turned ${u.turn}` : ''},`,
  `${u.keep ? `${u.keep} held${u.at ? ` at ${u.at}` : ''}, ` : ''}seed ${u.seed}${u.from ? `, from ${u.from}` : ''};`,
  `${u.kelvin} K, ${u.gpa} GPa,`,
  `${1000 * u.tau} fs, settled ${u.settle} ps, read ${u.ps} ps`].join(' ');
export const fileOf = (dir, name) => join(dir, `${name.replaceAll(':', '_')}.json`);
// a result in its kept form: the sha256 of the text of its places in their place
export const keptOf = ({ r, ...j }) => (r ? { ...j, places: L.shaOf(JSON.stringify(r)) } : j);
// a result as its file has it: its numbers on a line, a line a row, and its places on the last
export function textOf({ rows, r, ...j }) {
  const lines = rows.map((x) => JSON.stringify(x)).join(',\n'), last = r ? `,\n"r":${JSON.stringify(r)}` : '';
  return `${JSON.stringify(j).slice(0, -1)},\n"rows":[\n${lines}\n]${last}}\n`;
}
// The result of a first stage by its name, DIR's or walked here. DIR's has its places and all of the unit's numbers,
// so a kept file and a shortened walk are refused. Where a kept file of it stands its places are that file's
export function firstOf(name, { dir = OUT, list = UNITS } = {}) {
  const u = unitOf(name, list), at = fileOf(dir, name), kept = fileOf(KEPT, name);
  const j = existsSync(at) ? read(at) : walk(u);
  if (!j.r || NUMBERS.some((k) => other(j[k], u[k]))) throw new Error(`${at} is not ${name} whole`);
  if (existsSync(kept) && keptOf(j).places !== read(kept).places) throw new Error(`${name} is not as it is kept`);
  return j;
}
// a unit of any kind, done
export const done = (u, { ps, say, ...at } = {}) => walk(u, { first: u.from && firstOf(u.from, at), ps, say });
// The unit of a kept file walked again, and what is apart from the file by the bits. A walk of fewer ps than the
// file's is held to the file's first rows, and a whole one to every number of the file
export function again(file, ps = 1, at = {}) {
  const old = keptOf(read(file)), u = Object.fromEntries(NUMBERS.filter((k) => k in old).map((k) => [k, old[k]]));
  const is = keptOf(done(u, { ...at, ps: Math.min(ps, u.ps) })), whole = is.ps === old.ps;
  const apart = whole ? Object.keys(old).filter((k) => other(is[k], old[k]))
    : is.rows.flatMap((row, i) => (other(row, old.rows[i]) ? [`row ${i + 1}`] : []));
  return { unit: u.unit, whole, rows: is.rows.length, apart };
}

function main(argv) {
  const flag = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
  const list = flag('--units') ?? UNITS, dir = resolve(flag('--out') ?? OUT), at = { dir, list };
  const ps = flag('--ps') === undefined ? undefined : Number(flag('--ps'));
  const name = argv.find((x, i) => !x.startsWith('--') && !argv[i - 1]?.startsWith('--'));
  if (argv.includes('--list')) { for (const u of unitsOf(list)) console.log(lineOf(u)); return 0; }
  if (argv.includes('--again')) {
    const { unit: u, whole, rows, apart } = again(flag('--again'), ps, at), word = apart.length ? 'FAIL' : 'PASS';
    const held = whole ? 'the whole file' : rows === 1 ? 'its first row' : `its first ${rows} rows`;
    console.log(`${word} ${u}: ${held}, ${apart.join(', ') || 'nothing'} apart from the kept bits`);
    return apart.length ? 1 : 0;
  }
  if (!name) { console.log('usage: node press6b.mjs UNIT [options] | --list | --again FILE [--ps N]'); return 2; }
  const u = unitOf(name, list), file = fileOf(dir, name), log = file.replace(/json$/, 'txt');
  const say = (s) => { console.log(s); appendFileSync(log, `${s}\n`); };
  mkdirSync(dir, { recursive: true }); writeFileSync(log, ''); say(lineOf(u));
  written(file, textOf(done(u, { ...at, ps, say })));
  say(`ended, ${((process.cpuUsage().user + process.cpuUsage().system) / 1e6).toFixed(0)} s of processor`);
  return 0;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
