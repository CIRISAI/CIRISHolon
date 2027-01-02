// The game's side of the water: it holds the kernel, builds a world, does what fingers ask, steps, and says what there is
// to see and hear. No page and no clock in here, so that a test can play it too. side-worker.js runs it beside the page.
import { SHAPES, MEASURED, MATERIALS, KINDS, SIZES, WATERS, STUFFS, STUFF_NAMES, STUFF_LAW, changes, alive, stuffed, figures } from './stuff.js';
import { WORLDS } from './worlds.js';

export const STEP = 1 / 60, ICE0 = 25, LAST = 64;
const LEAP = 1.6, FLOATS = 24; // numbers a thing takes in the picture's list
const WATER = 1, ICE = 2, STEAM = 3, NAMES = Object.keys(SHAPES), MOST = 98304, TORCH = 1700, PER_BIT = 5; // TORCH: how hot a blow torch makes what it is held on, in K, where a world has the stuffs' rows
const len = v => Math.hypot(v[0], v[1], v[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const law = { TM: 5, TB: 6, CI: 7, CW: 8, CS: 9, LM: 10, LV: 11, ICEV: 12, UA: 15, TA: 16 };

export class Side {
  constructor(kernel) { this.k = kernel; this.held = this.held.bind(this); }

  // ---- the kernel's memory, seen as arrays. The views are made again if the memory ever moves.
  see() {
    const k = this.k, b = k.memory.buffer; if (this.buffer === b && this.seen === this.count) return; this.buffer = b; this.seen = this.count;
    const nc = k.w_num(24), at = i => k.w_at(i) >>> 0, most = 98304;
    this.F = new Float32Array(b, at(71), 96 * 64); this.I = new Int32Array(b, at(71), 96 * 64); this.B = new BigInt64Array(b, at(71), 48 * 64); this.px = new Float32Array(b, at(0), 4 * most); this.pv = new Float32Array(b, at(1), 4 * most); this.pk = new Uint8Array(b, at(4), most); this.pl = new Uint8Array(b, at(5), most); this.pt = new Float32Array(b, at(3), most);
    this.cc = new Float32Array(b, at(9), 4 * nc); this.fu = new Float32Array(b, at(6), 2 * nc); this.fv = new Float32Array(b, at(7), 2 * nc); this.ty = new Uint8Array(b, at(24), nc); this.hits = new Float32Array(b, at(68), 20 * 512); this.hitsI = new Int32Array(b, at(68), 20 * 512); this.blowsF = new Float32Array(b, at(70), 64); this.books = new BigInt64Array(b, at(75), 12); this.eyes = new Uint16Array(b, at(76), 4 * most);
  }

  // ---- a world
  /// Builds world `id`. `fine`: 0 for slow phones (half the parcels), 1 as meant.
  begin(id, fine = 1, water = 'real') {
    const w = this.world = WORLDS.find(w => w.id === id) || WORLDS[0], k = this.k; this.g = 1; this.rock = WORLDS.find(q => q.of === w.id) || null; this.handed = null; const [nx, ny, nz] = this.grid = w.grid; this.parcels = fine ? w.parcels : 4; this.count = (this.count || 0) + 1;
    if (!k.w_begin(nx, ny, nz, w.shut, this.parcels)) throw new Error('This world does not fit the kernel.'); this.water_is(water);
    // a world with a floor has the stuffs' rows: there a thing can melt, burn and break. A world as large as a planet keeps the law of water alone
    this.unit = 256; this.stuffy = false; this.nbits = 0; this.ashes = 0; this.fire = null; this.lattices ??= new Map(); if (stuffed(w)) { this.unit = STUFF_LAW[0][1]; for (const [i, v] of STUFF_LAW) k.w_law(i, v); STUFF_NAMES.forEach((n, st) => STUFFS[n].forEach((v, i) => k.w_stuff(st + 1, i, v))); }
    NAMES.forEach((n, s) => SHAPES[n].parts.forEach((p, i) => { const c = MEASURED[n].middle; k.w_part(s, i, p.b ? 1 : 0, p.a[0] - c[0], p.a[1] - c[1], p.a[2] - c[2], ...(p.b || [0, 0, 0]), p.r); }));
    if (w.pull) { this.down = null; k.w_pull(...w.pull.middle, w.pull.radius, w.pull.strength); } else { this.down = [0, 0, -98]; k.w_pull(0, 0, -98, 0, 0); }
    this.air(w.air); this.grounds = []; this.ground_of = new Map(); for (const p of w.still) if (!(p.of && this.unit !== 256) && k.w_world(p.way ? 2 : p.b ? 1 : 0, ...p.a, ...(p.way || p.b || [0, 0, 0]), p.r || 0) < 0) throw new Error('This world has too many still solids.'); k.w_lay();
    this.things = new Map(); this.order = []; this.label = ICE0 + 14; this.tool = null; this.grab = null; this.flying = []; this.back = 0; this.noises = []; this.wall = 0; this.waves = []; this.frame = 0; this.age = 0; this.dt = STEP; this.met = new Map();
    this.lost = 0; this.steam = 0; this.liquid = 0; this.quenched = 0; this.poured = 0; this.blows = 0; this.thrown = 0; this.done = new Set(); this.now = {}; this.marks = new Map(); this.tops = []; this.surge = -99; this.met_ground = new Set(); this.met_each = []; w.rules?.begin(this);
    if (w.wall) { const [x0, y0, , y1] = w.inside, at = this.home = x0 === 2 ? 2 : x0 + w.wall.thick + 0.1, high = w.shut === 16 ? w.wall.tall / 2 : nz; const b = k.w_thing(13, 1, 200, 1e4, 1e6, 1e6, 1e6, 1e6, 0.2, 0.2, at, (y0 + y1) / 2, w.shut === 16 ? 2 + high : nz / 2, 0, 0, 0); k.w_part(13, 0, 1, 0, 0, 0, w.wall.thick, w.shut === 16 ? (y1 - y0) / 2 - 0.1 : ny, high, 0.1); k.w_drive(b, 1, 0, 0, 0, 0, 0, 0); this.wall = b; }
    // ground of a stuff: a still solid that is laid as a piece of solid parcels and stands fast. It is drawn as the solid it was until it has lost a parcel
    w.still.forEach((p, at) => { if (!p.of || this.unit === 256) return; k.w_part(15, 0, p.b ? 1 : 0, ...p.a, ...(p.b || [0, 0, 0]), p.r); const label = k.w_free(), n = k.w_fill(ICE | (STUFF_NAMES.indexOf(p.of) + 1) << 2, label, w.air, 0); k.w_anchor(label, 1); const g = { label, n, at, gone: false }; this.grounds.push(g); this.ground_of.set(label, g); this.stuffy = true; });
    w.lay(this.builder()); this.begun = k.w_num(0); this.see(); this.look();
  }
  builder() {
    const k = this.k; const brush = parts => parts.forEach((p, i) => k.w_part(15, i, p.b ? 1 : 0, ...p.a, ...(p.b || [0, 0, 0]), p.r)); let last = 0, heat = 0;
    return {
      water: (t, ...parts) => { brush(parts); return k.w_fill(WATER, 0, t, 0.3); },
      ice: (t, fast, ...parts) => { brush(parts); last = k.w_free(); heat = t; const n = k.w_fill(ICE, last, t, 0); if (fast) k.w_anchor(last, 1); this.tops.push({ label: last, high: Math.max(...parts.map(p => p.a[2] + (p.b ? p.b[2] : p.r))), at: parts.map(p => p.a) }); return n; },
      more: (...parts) => { this.see(); brush(parts); k.w_fill(ICE, last, heat, 0); },
      name: () => k.w_free(), put: (kind, name, t, x) => k.w_put(kind, name, ...x, 0, 0, 0, t),
      thing: (id, x, o = {}) => this.thing(id, x, o.v || [0, 0, 0], { own: true, ...o }),
    };
  }
  /// Which water it is: its freezing and boiling points and its heats, from a sheet. Set before anything is laid.
  water_is(name) { const w = WATERS[name] || WATERS.real; for (const [k, v] of [['TM', w.melts], ['TB', w.boils], ['CI', w.ice], ['CW', w.water], ['CS', w.steam], ['LM', w.melting], ['LV', w.boiling], ['ICEV', w.swell]]) this.k.w_law(law[k], v); }
  held_fast(b) { return this.I[96 * b + 57] !== 0 || this.I[96 * b + 60] > (this.world.grip || 1e9); }
  // the farther from mild, the faster it takes heat, as if a wind blew. Thin air (`thin`, a share) takes less, and as much from half the parcels, which are twice as heavy.
  air(t) { this.outside = t; this.k.w_law(law.TA, t); this.k.w_law(law.UA, (8 + Math.min(120, Math.abs(t - 285) * 2)) * (this.world.thin ? this.world.thin * this.parcels / this.world.parcels : 1)); }

  /// A new thing in the world. `size`: times its middle size; `heat`: K; `up`: which way its top points.
  thing(id, x, v = [0, 0, 0], { size = 1, heat = this.outside, up = null, own = false } = {}) {
    const k = this.k, kind = KINDS.find(t => t.id === id) || KINDS[0], s = kind.size * size, f = figures(kind.shape, kind.of, s, this.parcels, this.unit), mass = kind.fixed ? 0 : f.mass;
    if (this.stuff_of(kind)) { const row = STUFFS[kind.of], fast = len(v); if (heat >= changes(kind.of) || kind.brittle || MATERIALS[kind.of].brittle || (fast >= row[13] && 0.5 * f.mass * fast * fast > row[12])) { const b = this.lay(kind, s, x, v, heat, up ? from_up(unit(up)) : [1, 0, 0, 0], [0, 0, 0], own); if (b >= 0) return b; heat = Math.min(heat, changes(kind.of) - 1); } }
    let b = k.w_thing(NAMES.indexOf(kind.shape), s, f.hold, mass, ...f.turning, f.skin, f.bounce, f.drag, ...x, ...v);
    if (b < 0) { const hard = this.order.filter(b => !this.things.get(b).piece), old = hard.find(b => this.things.get(b).kind.crumb && this.grab?.b !== b) ?? hard.find(b => !this.things.get(b).own && this.grab?.b !== b) ?? hard.find(b => this.grab?.b !== b); if (old === undefined) return -1; this.lose(old); b = k.w_thing(NAMES.indexOf(kind.shape), s, f.hold, mass, ...f.turning, f.skin, f.bounce, f.drag, ...x, ...v); }
    if (kind.fixed) k.w_drive(b, 1, 0, 0, 0, 0, 0, 0); k.w_heat(b, f.perKelvin, heat, f.toAir); if (up) k.w_turn(b, ...from_up(unit(up))); this.things.set(b, { b, kind, scale: s, mass: f.mass, f, own, p: x, v, wet: 0, T: heat, peak: heat, turned: 0, speed: len(v), root: b, grabbed: false, born: this.frame }); this.order.push(b); return b;
  }
  // ---- a thing as parcels (kernel tier S8b). A thing is a hard shape while nothing can change it. From the moment its stuff melts
  // or takes fire, or a throw is hard enough to break it, it is parcels of its stuff, and the kernel's own calls melt, burn and
  // break them. Until the first of them is gone it is one piece, and it is drawn and counted as the thing it was.
  /// The number of a thing's stuff in the kernel, 0 where this world or this thing has none.
  stuff_of(kind) { return this.unit !== 256 && alive(this.world, kind) ? STUFF_NAMES.indexOf(kind.of) + 1 : 0; }
  /// Where a thing's parcels lie about its middle, in its own axes: a lattice as fine as the water's, the deepest first, as many as weigh
  /// together what the thing weighs. A hollow thing, which is lighter than its stuff, keeps the outermost of those in it: a shell round air.
  lattice(kind, s) {
    const key = kind.id + ' ' + s + ' ' + this.parcels; let pts = this.lattices.get(key); if (pts) return pts;
    const parts = SHAPES[kind.shape].parts, c = MEASURED[kind.shape].middle, far = Math.ceil(2 * (MEASURED[kind.shape].hold * s + 1)), all = [], w = STUFFS[kind.of][0], rho = MATERIALS[kind.of].rho;
    const gap = x => { let g = 1e9; for (const p of parts) { const d = [0, 1, 2].map(a => x[a] / s - (p.a[a] - c[a])); let e; if (!p.b) e = len(d) - p.r; else { const q = d.map((v, a) => Math.abs(v) - p.b[a] + p.r); e = Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(q[0], q[1], q[2]), 0) - p.r; } if (e < g) g = e; } return g * s; };
    // half a cell apart, and where a cell has four parcels every other one: the kernel's own two lattices
    for (let i = -far; i < far; i++) for (let j = -far; j < far; j++) for (let l = -far; l < far; l++) { if (this.parcels !== 8 && (i + j + l) & 1) continue; const x = [(i + 0.5) / 2, (j + 0.5) / 2, (l + 0.5) / 2], g = gap(x); if (g <= 0.3) all.push([g, x]); }
    all.sort((a, b) => a[0] - b[0]); const want = Math.max(1, Math.round(MEASURED[kind.shape].volume * s ** 3 * rho * this.parcels / w)); const inner = all.filter(a => a[0] <= 0); pts = (rho < 0.9 * w ? inner.slice(Math.max(0, inner.length - want)) : all.slice(0, want)).map(a => a[1]);
    const mid = [0, 1, 2].map(a => pts.reduce((sum, x) => sum + x[a], 0) / pts.length); pts.mid = mid; this.lattices.set(key, pts); return pts;
  }
  /// Lays a thing as parcels of its stuff at `x`, with the turn `q` (1, i, j, k), the speed `v` and the spin `w`. Solid, they are one piece, and its name is
  /// said; over its melting point they are liquid at once, and 0 is said. -1: there is no room for them, no name, or a parcel would lie out of the kernel's box.
  lay(kind, s, x, v, heat, q = [1, 0, 0, 0], w = [0, 0, 0], own = false) {
    const k = this.k, pts = this.lattice(kind, s), st = this.stuff_of(kind), R = rows_of(q), top = this.grid, at = pts.map(p => add(x, turned(R, p))), solid = heat < STUFFS[kind.of][4];
    // a parcel that would lie just in the floor or a wall is laid at it; a thing that lies out of the kernel's box stays hard
    if (!st || k.w_num(0) + pts.length > MOST - 2048 || at.some(p => p.some((c, a) => !(c > 1.4 && c < top[a] - 1.4)))) return -1; for (const p of at) for (let a = 0; a < 3; a++) p[a] = Math.min(Math.max(p[a], 2.06), top[a] - 2.06); const b = solid && pts.length >= 12 ? k.w_free() : 0; if (solid && pts.length >= 12 && !b) return -1;
    for (const p of at) { const r = sub(p, x); k.w_put((solid ? ICE : WATER) | st << 2, b, ...p, v[0] + w[1] * r[2] - w[2] * r[1], v[1] + w[2] * r[0] - w[0] * r[2], v[2] + w[0] * r[1] - w[1] * r[0], heat); }
    this.stuffy = true; this.see(); if (!b) return 0; const f = figures(kind.shape, kind.of, s, this.parcels, this.unit);
    this.things.set(b, { b, kind, scale: s, mass: f.mass, f, own, p: x, v, wet: 0, T: heat, peak: heat, turned: 0, speed: len(v), root: b, grabbed: false, born: this.frame, piece: { n: pts.length, q, off: turned(R, pts.mid).map(c => -c), new: true } }); this.order.push(b); return b;
  }
  /// A hard thing has come to the heat at which its stuff changes: it is parcels from here on, where it is, as it moves and turns.
  hand_over(t) {
    const m = 96 * t.b, F = this.F, held = this.grab?.b === t.b, b = this.lay(t.kind, t.scale, [F[m], F[m + 1], F[m + 2]], [F[m + 4], F[m + 5], F[m + 6]], t.T, [F[m + 12], F[m + 13], F[m + 14], F[m + 15]], [F[m + 8], F[m + 9], F[m + 10]], t.own); if (b < 0) return false;
    this.lose(t.b); if (held) this.grab = null; return true;
  }
  /// Where a thing is and how it is turned: a hard one as its mover says, a piece by the place and the turn it was laid with.
  pose(t) {
    const m = 96 * t.b, F = this.F; if (!t.piece) return { p: [F[m], F[m + 1], F[m + 2]], q: [F[m + 12], F[m + 13], F[m + 14], F[m + 15]] }; if (t.piece.new) return { p: t.p, q: t.piece.q };
    const o = t.piece.off, a = [F[m + 12], F[m + 13], F[m + 14], F[m + 15]], b = t.piece.q; return { p: [0, 1, 2].map(l => F[m + l] + F[m + 16 + 4 * l] * o[0] + F[m + 17 + 4 * l] * o[1] + F[m + 18 + 4 * l] * o[2]),
      q: [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]] };
  }
  /// Reads the parcels that are not water's. A piece that has all its parcels is a thing still, and they tell its heat; one that has lost a parcel is
  /// no thing any more. All other parcels are the bits that the picture draws one by one. What burns is counted, and where.
  bits() {
    const n = this.k.w_num(0), { pk, pl, pt, px } = this, sum = this.sums ??= new Float64Array(2 * LAST); sum.fill(0); let list = this.bitsI ??= new Int32Array(4096), m = 0, hard = 0, hot = 0; const at = [0, 0, 0];
    for (let i = 0; i < n; i++) { const kd = pk[i]; if (kd < 4) continue; const l = pl[i], T = pt[i], row = ROWS[kd >> 2]; if ((kd & 3) === ICE && l) { hard++; sum[2 * l] += T; sum[2 * l + 1]++; } if (row && row[8] > 0 && T >= row[8] && (kd & 3) !== STEAM) { hot++; at[0] += px[4 * i]; at[1] += px[4 * i + 1]; at[2] += px[4 * i + 2]; }
      if (m === list.length) { const more = new Int32Array(2 * m); more.set(list); list = this.bitsI = more; } list[m++] = i; }
    let whole = 0; for (const g of this.grounds) if (!g.gone) { if (sum[2 * g.label + 1] < g.n) g.gone = true; else whole++; }
    for (const t of [...this.things.values()]) if (t.piece) { if (sum[2 * t.b + 1] < t.piece.n) this.lose(t.b); else { t.T = sum[2 * t.b] / t.piece.n; whole++; } }
    if (whole) { let q = 0; for (let j = 0; j < m; j++) { const i = list[j]; if ((pk[i] & 3) === ICE && (this.things.get(pl[i])?.piece || this.ground_of.get(pl[i])?.gone === false)) continue; list[q++] = i; } m = q; }
    this.nbits = m; this.hard = hard; const burnt = Number(this.books[11]), now = burnt - this.ashes; this.ashes = burnt; this.fire = hot ? { n: hot, x: at.map(c => c / hot), now } : null; if (!m && !hard) this.stuffy = false;
  }
  /// The bits as plain numbers, PER_BIT each: place, heat (K), and stuff + 16 * state (1 liquid, 2 solid, 3 gas). What burns is told as hot as a flame.
  bits_list() {
    const out = new Float32Array(PER_BIT * this.nbits), { pk, pt, px } = this, list = this.bitsI; for (let j = 0; j < this.nbits; j++) { const i = list[j], kd = pk[i], row = ROWS[kd >> 2], T = pt[i], q = PER_BIT * j; out[q] = px[4 * i]; out[q + 1] = px[4 * i + 1]; out[q + 2] = px[4 * i + 2]; out[q + 3] = row && row[8] > 0 && T >= row[8] && (kd & 3) !== STEAM ? Math.max(T, 1350) : T; out[q + 4] = (kd >> 2) + 16 * (kd & 3); } return out;
  }
  lose(b) { if (this.things.get(b)?.piece) { this.things.delete(b); this.order = this.order.filter(o => o !== b); if (this.grab?.b === b) this.grab = null; return; } this.k.w_lose(b); this.things.delete(b); this.order = this.order.filter(o => o !== b); if (this.grab?.b === b) this.grab = null; for (const [q] of this.marks) if (q.startsWith(b + ' ')) this.marks.delete(q); }

  // ---- what a finger's ray meets first: a thing, a piece of ice, water, the ground
  inside(o, d) { let a = 0, b = 1e9; const top = this.grid; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (o[i] < 2 || o[i] > top[i] - 2) return null; continue; } const p = (2.02 - o[i]) / d[i], q = (top[i] - 2.02 - o[i]) / d[i]; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } return b > a ? [a, b] : null; }
  /// Water is clear: what stands or lies in it is met before its skin is. `not` is a thing or a piece to look past, or says it of each thing. A drop
  /// in the air is no place to point at: its cell is not a third full. The wand (`deep`) also gets to ice that lies in water, so
  /// that it stays on a ball which is freezing in.
  pick(o, d, reach = 0.55, not = -1, deep = this.tool?.name === 'wand') {
    this.see(); let best = { t: 1e9, what: 'none' }, wet = { t: 1e9, what: 'water', b: 0 };
    for (const t of this.things.values()) { if (t.piece || (typeof not === 'function' ? not(t) : t.b === not || t.root === not)) continue; const h = this.ray_thing(t, o, d); if (h < best.t) best = { t: h, what: 'thing', b: t.b }; }
    const n = this.k.w_num(0), { px, pk, pl, cc } = this, r2 = reach * reach, [nx, ny] = this.grid, lone = i => { const c = 4 * ((px[4 * i] | 0) + nx * ((px[4 * i + 1] | 0) + ny * (px[4 * i + 2] | 0))); return cc[c] < 0.3 * cc[c + 2]; };
    for (let i = 0; i < n; i++) { const kind = pk[i] & 3; if (kind === STEAM || (kind === ICE && pl[i] === not)) continue; const x = px[4 * i] - o[0], y = px[4 * i + 1] - o[1], z = px[4 * i + 2] - o[2], t = x * d[0] + y * d[1] + z * d[2]; if (t <= 0 || t - reach > best.t) continue; const e = x * x + y * y + z * z - t * t; if (e > r2) continue; const h = t - Math.sqrt(r2 - e); if (kind === ICE && pl[i]) { if (h < best.t) { const o = this.things.get(pl[i]); if (!o || typeof not !== 'function' || !not(o)) best = { t: h, what: o ? 'thing' : 'ice', b: pl[i] }; } } else if (h < wet.t && !lone(i)) wet.t = h; }
    // the near walls of a pool are not drawn, so a finger reaches past them
    for (const p of this.world.still) { if (p.in && dot(d, p.in) > 0 || (p.of && this.grounds.length)) continue; const h = ray_part(p, o, d); if (h < best.t) best = { t: h, what: 'still', b: 0 }; }
    if (!this.world.open) { const io = this.inside(o, d); if (io && d[2] < 0) { const h = (2 - o[2]) / d[2]; if (h > 0 && h < best.t && h <= io[1] + 0.1) best = { t: h, what: 'ground', b: 0 }; } }
    if (wet.t < best.t && best.what !== 'thing' && !(deep && best.what === 'ice')) best = wet; if (best.what !== 'none') best.x = add(o, d, best.t); return best;
  }
  ray_thing(t, o, d) {
    // in the thing's own axes, part by part
    const m = 96 * t.b, F = this.F, c = MEASURED[t.kind.shape].middle, s = t.scale, q = sub(o, [F[m], F[m + 1], F[m + 2]]); const turn = v => [0, 1, 2].map(l => (F[m + 16 + l] * v[0] + F[m + 20 + l] * v[1] + F[m + 24 + l] * v[2]) / s); const a = turn(q), e = turn(d); let best = 1e9;
    for (const p of SHAPES[t.kind.shape].parts) { const h = ray_part({ a: sub(p.a, c), b: p.b, r: p.b ? p.r : p.r }, a, e, 0.25 / s); if (h < best) best = h; } return best;
  }

  // ---- fingers
  /// A finger went down along the ray `o`, `d`. With a thing to throw in hand it takes hold of what it meets; a tool goes to
  /// work. Says what it did: 'grab', 'tool' or 'free'.
  press(o, d, tool) {
    const h = this.pick(o, d, tool === 'throw' ? 0.75 : 0.55, -1, tool === 'wand'); this.ray = { o, d };
    if (tool !== 'throw') { if (h.what === 'none') return 'free'; this.tool = { name: tool, x: h.x, to: h.x, d, age: 0 }; return 'tool'; }
    return this.loose(h) ? this.take(h.b, h.x, h.t) : 'free';
  }
  /// Can a finger take what it met? Not the wall that makes the waves, not hot ground, and not ice that stands fast.
  loose(h) { return h.what === 'thing' ? h.b !== this.wall && !this.things.get(h.b)?.kind.fixed : h.what === 'ice' && !this.held_fast(h.b); }
  take(b, x, t) { const m = 96 * b, F = this.F, r = sub(x, [F[m], F[m + 1], F[m + 2]]); this.grab = { b, far: t, own: [0, 1, 2].map(l => F[m + 16 + l] * r[0] + F[m + 20 + l] * r[1] + F[m + 24 + l] * r[2]), ice: b >= ICE0, x, at: x, moved: false }; const o = this.things.get(b); if (o) o.grabbed = true; return 'grab'; }
  move(o, d) { this.ray = { o, d }; const g = this.grab; if (g) { g.moved = true; if (!g.d || dot(d, g.d) < 1 - 8e-6) { g.d = d; g.to = null; } } if (this.tool) { const h = this.pick(o, d); if (h.what !== 'none') this.tool.to = h.x; else { const p = this.tool.x; this.tool.to = add(o, d, dot(sub(p, o), d)); } this.tool.d = d; } }
  /// The finger went up. What it held flies on.
  release() { if (this.grab) { const o = this.things.get(this.grab.b); if (o) { o.grabbed = false; o.turned = 0; } } this.grab = null; this.tool = null; }
  /// Where something of radius `r` is to go that is meant for `h`. On the boat it goes into the hold.
  aim(h, r) {
    const t = h.what === 'thing' && this.things.get(h.b), room = t && t.kind.room; if (!room) return h.x; const m = 96 * t.b, F = this.F, s = t.scale, e = sub(h.x, t.p), own = l => F[m + 16 + l] * e[0] + F[m + 20 + l] * e[1] + F[m + 24 + l] * e[2], keep = l => { const most = Math.max(0, room[l] * s - r); return Math.min(Math.max(own(l), -most), most); }, to = [keep(0), keep(1), room[2] * s];
    return t.p.map((v, a) => v + F[m + 16 + 4 * a] * to[0] + F[m + 17 + 4 * a] * to[1] + F[m + 18 + 4 * a] * to[2]);
  }
  /// Throws a thing along the ray at what lies there. `power` 0 to 1.
  throw(o, d, id, { size = 1, heat = this.outside, power = 0.35 } = {}) {
    const kind = KINDS.find(t => t.id === id) || KINDS[0], s = SIZES[size], scale = kind.size * s, [slow, more] = kind.speeds || this.world.speeds || [34, 136], speed = slow + more * power, near = this.world.open && Math.max(6, dot(sub(this.world.pull.middle, o), d)), start = Math.max(6, near - (kind.from || this.world.from || 30));
    // on a large world a finger means the planet or what crosses the way there: what is nearer than the start is looked past, and what it sent there just before
    const large = this.world.rules, h = large ? this.pick(add(o, d, start), d, 0.55, t => !t.own && this.frame - t.born < 150 && t.speed > 5 && dot(t.v, d) > 0.7 * t.speed) : this.pick(o, d); const past = this.world.open && h.what === 'none'; let from, at;
    if (this.world.open) {
      at = past ? add(o, d, near + 1) : large ? add(o, d, start + Math.max(8, h.t)) : h.x; from = add(o, d, past ? near : start); if (large) {
        // and where the last one has not left its start, the next one flies beside it
        const e = Math.abs(d[2]) < 0.9 ? unit([d[1], -d[0], 0]) : unit([0, d[2], -d[1]]), f = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]], up = unit(sub(from, this.world.pull.middle)), full = x => [...this.things.values(), ...this.flying].some(t => t.scale && !t.kind?.fixed && len(sub(t.p || t.x, x)) < 1.05 * (scale + t.scale));
        let by = [0, 0, 0]; for (let i = 0; i < 6 && full(add(from, by)); i++) by = past ? up.map(v => v * 2.2 * scale * (i + 1)) : e.map((v, a) => (v * Math.cos(i * 2.0944) + f[a] * Math.sin(i * 2.0944)) * 2.2 * scale * (i < 3 ? 1 : -1)); from = add(from, by); at = add(at, by);
      }
    }
    else {
      // a finger beside the pool throws in from its side, and one on the front of a beach from over the sand
      const mid = this.world.view.at, gap = dot(sub(mid, o), d), hit = this.inside(o, d), io = hit || [gap, gap], r = scale * MEASURED[kind.shape].hold + 0.3; at = !hit ? mid : h.what === 'none' ? add(o, d, (io[0] + io[1]) / 2) : this.aim(h, r); from = add(o, d, io[0]); if (!hit) from[2] = this.grid[2] - 8; const n = this.world.inside; for (let a = 0; a < 3; a++) from[a] = Math.min(Math.max(from[a], (n && a < 2 ? n[a] : 2) + r), (n && a < 2 ? n[2 + a] : this.grid[a] - 2) - r); if (this.wall) from[0] = Math.max(from[0], 6 + r);
      const P = this.world.profile, i = P ? P.findIndex(p => p[0] >= from[0]) : 0; if (i > 0) from[2] = Math.max(from[2], 2 + P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (from[0] - P[i - 1][0]) / (P[i][0] - P[i - 1][0]) + r);
    }
    const way = sub(at, from), t = Math.max(0.05, len(way) / speed), g = this.down || this.pull_at(add(from, way, 0.6)); let v = [0, 1, 2].map(a => way[a] / t - 0.5 * g[a] * t);
    // over the distances of a large world the pull bends the way: it is gone through, and gone through again until it ends where the finger points. What flies there is met where it will be by then
    if (this.world.rules && !past) { const o = h.what === 'thing' && this.things.get(h.b), mark = o && o.speed > 2 && !(o.wet > 0.02) && !this.met_ground.has(o.b) && o, goal = s => mark ? this.path(mark.p, mark.v, s) : at; let s = t; for (let i = 0; i < 5; i++) s = Math.max(0.05, len(sub(goal(s), from)) / speed); const to = goal(s); v = sub(to, from).map((c, a) => c / s - 0.5 * g[a] * s); for (let i = 0; i < 6; i++) v = add(v, sub(to, this.path(from, v, s)), 1 / s); }
    // past the planet it is let go where it is nearest, by the speed of a round orbit there: a tap has just that, and the hardest throw never comes back
    if (past) { const c = this.world.pull.middle, room = this.world.moons ? (this.world.pull.land || this.world.pull.radius) + scale * MEASURED[kind.shape].hold + 1 : 0, was = len(sub(from, c)), r = Math.max(was, room); if (r > was) from = add(c, sub(from, c), r / was); // a moon flies past and not along the skin
      v = d.map(a => a * Math.sqrt(len(this.pull_at(from)) * r) * (0.9 + 0.55 * power)); }
    // it is seen to fly from the eye to where the kernel takes it over
    const lead = this.world.open ? 0 : Math.min(9, Math.round(len(sub(from, o)) / speed / STEP * 0.5)); this.thrown += kind.id === 'duck' ? 0 : 1; this.flying.push({ id: kind.id, x: from, v, wait: lead, from: add(o, d, 4), lead, o: { size: s, heat }, scale }); return lead;
  }
  /// Where something ends that flies from `x` at `v` for so many seconds, with the planet's pull alone.
  path(x, v, seconds) { const n = Math.max(1, Math.ceil(seconds * 40)), dt = seconds / n; for (let i = 0; i < n; i++) { const half = add(v, this.pull_at(x), dt / 2); x = add(x, half, dt); v = add(half, this.pull_at(x), dt / 2); } return x; }
  pull_at(x) { if (this.down) return this.down; const { middle, radius, strength } = this.world.pull, d = sub(middle, x), r = Math.max(len(d), 1e-3), a = (this.g ?? 1) * (r < radius ? strength * r / radius : strength * radius * radius / (r * r)); return d.map(v => v * a / r); }
  /// A wave from the wall: `power` 0 for a small one to 1. One more can wait until the wall is home. A sculpture that still stands
  /// is as good as new to it.
  wave(power = 0.3) { const w = this.world.wave, at = v => v[0] + (v[1] - v[0]) * power; if (!w || this.waves.length > 1) return false; this.waves.push({ t: 0, time: at(w.time), stroke: at(w.stroke) }); this.tops.forEach((s, i) => { if (this.top(i) > s.high - 1) s.struck = s.burnt = false; }); return true; }
  /// Five balls from above, spread over the world.
  /// On a planet they come from the side the player looks from (`d`).
  hail(id, o) { const [nx, ny, nz] = this.grid, far = this.world.hail || [24, 0], side = v => this.world.rules && o.d && dot(v, o.d) > 0 ? add(v, o.d, -1.6 * dot(v, o.d)) : v, u = i => { const v = Math.sin((this.frame + 1) * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); }; for (let i = 0; i < 5; i++) { const way = unit(side(unit([u(i) - 0.5, u(i + 9) - 0.5, u(i + 5) - 0.2]))), x = this.world.open ? add(this.world.pull.middle, way, far[0]) : [6 + u(i) * (nx - 12), 6 + u(i + 9) * (ny - 12), nz - 5]; this.flying.push({ id, x, v: this.world.open ? way.map(v => -v * far[1]) : [0, 0, -20], wait: i * (far[1] ? 16 : 9), lead: 0, from: x, o: { size: SIZES[o.size ?? 1], heat: o.heat ?? this.outside } }); } this.thrown += 5; }
  /// Gravity: `g` times what it is at the start. In a world with a floor the way down leans by `x` and `y` (-1 to 1).
  weigh(g = 1, x = 0, y = 0) { this.g = g; const p = this.world.pull; if (p) { this.k.w_pull(...p.middle, p.radius, p.strength * g); return; } const w = [x, y, -Math.sqrt(Math.max(0.05, 1 - Math.min(0.95, x * x + y * y)))]; this.down = w.map(v => v * 98 * g); this.k.w_pull(...this.down, 0, 0); }

  // ---- one step: a sixtieth of a second, or less for slow motion
  step(dt = STEP) {
    this.dt = dt; this.noises.length = 0; this.see();
    this.flying = this.flying.filter(f => { if (f.wait-- > 0) return true; const b = this.thing(f.id, f.x, f.v, f.o); if (b > 0) this.latest = b; return false; });
    // where the pull is weak the water is slow, and one step of the kernel does for two of the page's. After the first of them the picture lies back by the second
    if (this.world.twice) { this.back = this.back ? 0 : dt; this.world.rules.each?.(this, dt); if (!this.back) return; dt *= 2; }
    // what flies this many cells between two looks could be inside the ice before it has met it: then the step is made in two halves
    if (this.best(t => t.speed) * dt > LEAP) { this.part(dt / 2); this.part(dt / 2); } else this.part(dt);
  }
  // What runs off the beach comes back by a spout just ahead of the wall, wherever that is, so that it flows to the beach and
  // not away from it, and fast enough that the next big wave finds the sea full. Of the points that the kernel throws at a
  // spout about half lie in its ball and become water. While the sponge is at work the spout rests.
  refill() {
    const at = this.world.refill, k = this.k; if (!at || this.tool?.name === 'sponge' || !(k.w_num(0) < this.begun - 40)) return;
    k.w_pour(Math.round(46 * this.dt / STEP), this.F[96 * this.wall] + at[0], at[1], at[2], 3, 0, 0, 0, Math.max(this.outside, 280));
  }
  /// Ground of a stuff stands fast for as long as half of it is there. The kernel keeps a piece fast only on a floor, so the page says it at every step,
  /// as it does for the ice of Mars. What is left of ground that has lost half its parcels is a loose piece like any other.
  hold_ground() { for (const g of this.grounds) if (!g.loose) { const m = 96 * g.label; if (!this.I[m + 56] || this.I[m + 60] < 0.5 * g.n) { g.loose = true; this.k.w_anchor(g.label, 0); } else this.k.w_anchor(g.label, 1); } }
  part(dt) {
    const k = this.k; this.dt = dt; this.pull_hand(); this.use_tool(); this.push_wall(); this.refill(); this.hold_ground(); const own = this.world.rules; if (own) { this.see(); own.before(this, dt); } k.w_step(dt); this.frame++; this.age += dt; this.see(); this.read(); own?.after(this, dt); if (this.world.deck) this.joints(dt);
  }
  // A hand holds a spot of a thing as a spring would, with the strength of a giant and no more. What it carries hangs over
  // the place the finger points at, and falls there when it is let go; over water it hangs low enough to swim. The place is
  // looked up when the finger has moved, and again only over a thing, which can drift: the water that the hand stirs up, or the
  // ice round what it holds, is no new place.
  pull_hand() {
    const g = this.grab, k = this.k; if (!g) return; const m = 96 * g.b, F = this.F; if (!this.I[m + 56]) { this.grab = null; return; } const root = this.I[m + 59], q = 96 * root, p = [F[m], F[m + 1], F[m + 2]], r = [0, 1, 2].map(a => F[m + 16 + 4 * a] * g.own[0] + F[m + 17 + 4 * a] * g.own[1] + F[m + 18 + 4 * a] * g.own[2]);
    if (root !== g.b && this.I[q + 57]) k.w_drive(g.b, 0, 0, 0, 0, 0, 0, 0); // what is frozen into something that stands fast is pulled out of it
    // the hand goes as far as the world does. Where a pool has tiles round it, it goes out over the wall as well, but not with ice, which lasts in the pool alone
    const top = this.grid, deck = !g.ice && root === g.b && this.world.deck || 0, keep = v => v.map((c, a) => Math.min(Math.max(c, a === 2 ? 3 : deck ? -deck : 4), a < 2 && deck ? top[a] + deck : top[a] - 4));
    let to = g.to || g.at; if (g.moved && !g.to) {
      const h = this.pick(this.ray.o, this.ray.d, 0.55, root), { o, d } = this.ray; if (h.what === 'none' && deck) { h.what = 'ground'; h.x = this.tiles(o, d); } if (h.what === 'none') to = add(this.ray.o, this.ray.d, g.far); else { const t = this.things.get(g.b), l = t ? t.scale * t.f.hold : 2.5, f = this.pull_at(h.x), up = len(f) > 1e-3 ? unit(f).map(v => -v) : this.ray.d.map(v => -v); to = add(this.aim(h, l), up, h.what === 'water' ? 0.3 * l : l + 1); g.far = dot(sub(to, this.ray.o), this.ray.d); } if (h.what !== 'thing') g.to = to;
    }
    if (!this.world.open) to = keep(to); if (deck) to = this.over(p, to, this.things.get(g.b), r); const x = g.ice ? p : add(p, r); g.x = x;
    const v = [F[q + 4], F[q + 5], F[q + 6]], mass = F[q + 11], e = sub(to, x); const giant = 160 * Math.max(mass, 6) + 26000; let want = e.map(a => a * 14); const l = len(want), quick = this.world.moons ? 32 : g.out ? Math.min(60, Math.sqrt(1.2 * giant / mass * len(e))) : 130; // over a wall it goes no faster than it can stop
     if (l > quick) want = want.map(a => a * quick / l); const own = this.things.get(g.b); if (own?.kind.eats) { own.go = want; return; } // nothing shoves a black hole: it takes the finger's speed
    let j = want.map((a, i) => (a - v[i]) * mass * 0.3 * this.dt / STEP - this.pull_at(p)[i] * mass * this.dt * 0.9); const most = giant * this.dt, s = len(j); if (s > most) j = j.map(a => a * most / s); k.w_shove(g.b, ...x, ...j);
    // it stops turning in the hand
    const w = [F[q + 8], F[q + 9], F[q + 10]]; if (!g.ice && root === g.b) for (let a = 0; a < 3; a++) F[q + 8 + a] = w[a] * 0.86;
  }
  /// The joints between the tiles slow what rolls over them, so that it stays about the pool.
  joints(dt) { const [x0, y0, x1, y1] = this.world.inside, k = 0.97 ** (dt / STEP); for (const t of this.things.values()) { const [x, y, z] = t.p; if (t.grabbed || z > 2.4 + t.scale * t.f.hold || (x > x0 && x < x1 && y > y0 && y < y1)) continue; const m = 96 * t.b; for (const a of [4, 5, 8, 9, 10]) this.F[m + a] *= k; } }
  /// The place on the tiles round a pool that a ray points at. One that points too far out is met where the hand's reach ends, on the same way.
  tiles(o, d) { const t = (2 - o[2]) / Math.min(d[2], -0.01), far = this.world.deck; let k = 1; for (const a of [0, 1]) { const x = d[a] * t, most = x < 0 ? -far - o[a] : this.grid[a] + far - o[a]; if (most / x > 0) k = Math.min(k, most / x); } return [o[0] + d[0] * t * k, o[1] + d[1] * t * k, 2]; }
  /// The way over the wall of a pool: straight up, across, and down on the other side. `p` is the thing's middle, and the hand holds it `off` there.
  over(p, to, t, off) {
    const [x0, y0, x1, y1] = this.world.inside, rim = this.world.rim, r = t.scale * t.f.hold, gap = 2.5 + r, high = rim + r + 0.8, within = q => q[0] > x0 && q[0] < x1 && q[1] > y0 && q[1] < y1, clear = q => q[0] < x0 - gap || q[0] > x1 + gap || q[1] < y0 - gap || q[1] > y1 + gap;
    this.grab.out = !(within(p) && within(to)); if (!this.grab.out) return to; to = to.slice();
    // what is meant for the foot of the wall lies beside it
    if (!within(to) && !clear(to) && to[2] < rim) { const [a, v] = [[0, x0 - gap - 0.1], [0, x1 + gap + 0.1], [1, y0 - gap - 0.1], [1, y1 + gap + 0.1]].reduce((m, c) => Math.abs(to[c[0]] - c[1]) < Math.abs(to[m[0]] - m[1]) ? c : m); to[a] = v; }
    if (clear(p) && [1, 2, 3, 4, 5, 6, 7, 8].every(i => clear(add(p, sub(to, p), i / 8)))) return to; if (p[2] > high - 1) return [to[0], to[1], Math.max(to[2], high + off[2])];
    return add(within(p) ? [Math.min(Math.max(p[0], x0 + r), x1 - r), Math.min(Math.max(p[1], y0 + r), y1 - r), high] : [p[0], p[1], high], off);
  }
  use_tool() {
    const k = this.k, t = this.tool; if (!t) { k.w_tool(0, 0, 0, 0, 0, 0, 20, 20, 0); return; } t.x = add(t.x, sub(t.to, t.x), 0.45); t.age++;
    if (t.name === 'wand') { const x = add(t.x, t.d, 1.1); k.w_tool(0, ...x, 2.9, -6e6, 235, 235, this.name_ice(t)); this.warm_things(x, 3.6, -900); }
    else if (t.name === 'torch') { if (t.age % 3 === 0) this.move(this.ray.o, this.ray.d); // what melts away is no longer in the flame, so it goes on to what lies behind
      k.w_tool(0, ...add(t.x, t.d, 0.6), 2.6, 9e6, 20, this.unit === 256 ? 1200 : TORCH, 0); this.warm_things(t.x, 3.4, 1100); this.tops.forEach(s => { if (this.near_top(s, t.x[0], t.x[1])) s.burnt = true; }); this.noises.push({ what: 'torch', loud: 0.3, x: t.x }); }
    else { k.w_tool(0, 0, 0, 0, 0, 0, 20, 20, 0); if (t.name === 'tap') { const g = this.pull_at(t.x), up = unit(g).map(v => -v), high = this.world.open ? 9 : Math.min(12, Math.max(3, this.grid[2] - 5 - t.x[2])), x = add(t.x, up, high); t.spout = x; t.full = k.w_num(0) >= this.room(); if (!t.full) { this.poured += k.w_pour(Math.round(this.parcels * 9 * this.dt / STEP), ...x, 1.35, ...unit(g).map(v => v * (this.world.moons ? 14 : 30)), this.outside < 273 ? 280 : 293); this.noises.push({ what: 'tap', loud: 0.25, x: t.x }); } } else if (t.name === 'sponge') k.w_drain(Math.round(this.parcels * 10 * this.dt / STEP), ...add(t.x, t.d, 0.8), 2.6); }
  }
  // how many parcels there may be. A world that is dear to step says how many cells of water it has room for.
  room() { return this.world.room ? this.world.room * this.parcels : this.parcels === 8 ? 62000 : 56000; }
  // the wand goes on with the piece it touches, or starts one
  name_ice(t) { if (t.label && (this.I[96 * t.label + 56] || t.age < 40)) return t.label; let best = 0, near = 9; const { px, pk, pl } = this, n = this.k.w_num(0); for (let i = 0; i < n; i++) if (pk[i] === ICE && pl[i]) { const a = px[4 * i] - t.x[0], b = px[4 * i + 1] - t.x[1], c = px[4 * i + 2] - t.x[2], e = a * a + b * b + c * c; if (e < near) { near = e; best = pl[i]; } } t.label = best || this.k.w_free(); return t.label; }
  // a wand cools and a torch heats the things in its reach, as far as their stuff stands it: `rate` kelvin a second for one kilogram of nickel's heat, less for heavier things
  warm_things(x, r, rate) { for (const t of this.things.values()) { if (t.piece) continue; const gap = len(sub(t.p, x)) - t.scale; if (gap > r) continue; const to = rate < 0 ? 80 : this.stuff_of(t.kind) ? TORCH : MATERIALS[t.kind.of].top + 273, dT = rate * this.dt * 60 / (60 + t.mass * t.f.perKelvin / t.f.mass / (1.1e6 * this.unit / 256)), T = rate < 0 ? Math.max(to, t.T + dT) : Math.min(to, t.T + dT); if (rate < 0 ? t.T > to : t.T < to) { this.k.w_heat(t.b, t.f.perKelvin, T, t.f.toAir); t.T = T; } } }
  push_wall() { if (!this.wall) return; const b = this.wall, x = this.F[96 * b], dt = this.dt, w = this.waves[0]?.t > 0 || x < this.home + 0.5 ? this.waves[0] : null; let v = 0; if (w) { this.surge = this.age; const u = (w.t + 0.5 * dt) / w.time; if (u < 1) v = w.stroke / w.time * 2 * Math.sin(Math.PI * u) ** 2; if (x > this.home + 19) v = 0; w.t += dt; if (w.t >= w.time) { this.waves.shift(); this.rest = 1.2; } } else if (this.rest > 0) this.rest -= dt; else if (x > this.home + 0.02) v = -Math.min(5, (x - this.home) / dt); this.k.w_drive(b, 1, v, 0, 0, 0, 0, 0); }

  // ---- what is there after a step
  read() {
    const k = this.k, F = this.F, I = this.I, mid = this.world.open ? this.world.pull.middle : null; let fizz = 0;
    if (this.stuffy) this.bits();
    for (const t of [...this.things.values()]) {
      // a piece: the kernel has its place from the first step on
      if (t.piece) { const m = 96 * t.b, v = [F[m + 4], F[m + 5], F[m + 6]]; t.piece.new = false; t.p = this.pose(t).p; t.was = t.v; t.v = v; t.speed = len(v); t.peak = Math.max(t.peak, t.T); continue; }
      if (this.stuff_of(t.kind) && t.T >= changes(t.kind.of)) { if (this.hand_over(t)) continue; k.w_heat(t.b, t.f.perKelvin, changes(t.kind.of) - 1, t.f.toAir); } // where there is no room for its parcels it stays as hot as a hard thing can be
      const m = 96 * t.b, p = [F[m], F[m + 1], F[m + 2]], v = [F[m + 4], F[m + 5], F[m + 6]], was = t.p, wet = F[m + 62], T = Number(this.B[48 * t.b + 26]) / F[m + 50]; t.speed = len(v); t.root = I[m + 59]; fizz += F[m + 63]; if (t.grabbed) t.rode = false; else if (wet > 0.1 && this.age - this.surge < 5) t.rode = true;
      if (mid) { const a = sub(was, mid), b = sub(p, mid), la = len(a), lb = len(b); if (wet > 0.05 || t.grabbed || lb < SEA_UNDER(this.world) || t.root !== t.b) t.turned = 0; else if (la > 1 && lb > 1) t.turned += Math.acos(Math.min(1, dot(a, b) / la / lb)); }
      if (wet > t.wet + 0.04 && t.speed > 9) { const big = t.speed * t.scale * t.scale * (wet - t.wet) * 0.02; if (big > 0.05) this.noises.push({ what: 'splash', loud: Math.min(1, big), size: t.scale, x: p }); if (t.kind.id === 'duck') this.noises.push({ what: 'quack', loud: Math.min(1, 0.4 + t.speed / 120), size: t.scale, x: p }); }
      if (t.peak > 973 && T < 373 && !t.cooled) { t.cooled = true; this.quenched++; } t.peak = Math.max(t.peak, T); t.p = p; t.was = t.v; t.v = v; t.wet = wet; t.T = T;
      const lim = this.world.open ? 60 : this.world.deck ? 75 : 12; if (p.some((c, a) => !(c > -lim && c < this.grid[a] + (a === 2 ? 60 : lim)))) this.lose(t.b);
    }
    // sand, snow and grass give way, so what rolls on them comes to rest
    const nh = k.w_num(4); if (this.world.rules) { this.met_ground.clear(); this.met_each.length = 0; for (let i = 0; i < nh; i++) { const a = this.hitsI[20 * i + 16], b = this.hitsI[20 * i + 17]; if (!a || !b) this.met_ground.add(a || b); else if (a < ICE0 && b < ICE0) this.met_each.push([a, b, -this.hits[20 * i + 13]]); } }
    const soft = this.world.soft ? this.world.soft ** (this.dt / STEP) : 1; for (let i = 0; i < nh && soft < 1; i++) { const a = this.hitsI[20 * i + 16]; if (this.hitsI[20 * i + 17] === 0 && this.things.has(a) && !this.I[96 * a + 57]) for (let l = 8; l < 11; l++) F[96 * a + l] *= soft; }
    for (let i = 0; i < nh && this.tops.length; i++) { const q = 20 * i, a = this.hitsI[q + 16], b = this.hitsI[q + 17], o = this.things.get(a) || this.things.get(b); if (!o || (o.own && !o.grabbed) || (a < ICE0 && b < ICE0)) continue; this.tops.forEach(s => { if (!s.struck && this.near_top(s, this.hits[q], this.hits[q + 1])) s.struck = true; }); }
    for (let i = 0; i < nh; i++) { const q = 20 * i, v = -this.hits[q + 13]; if (v < 7) continue; const a = this.hitsI[q + 16], b = this.hitsI[q + 17], id = a * 64 + b, last = this.met.get(id) || -99; if (this.frame - last < 7) continue; this.met.set(id, this.frame); const o = this.things.get(a) || this.things.get(b), ice = a >= ICE0 || b >= ICE0; if (o?.kind.id === 'duck' && v > 14) this.noises.push({ what: 'quack', loud: Math.min(1, 0.4 + v / 120), size: o.scale, x: o.p }); this.noises.push({ what: ice ? 'chink' : 'knock', of: o ? o.kind.of : 'ice', loud: Math.min(1, v / 90), size: o ? o.scale : 2, x: [this.hits[q], this.hits[q + 1], this.hits[q + 2]] }); }
    const nb = k.w_num(6); for (let i = 0; i < nb; i++) { this.blows++; this.noises.push({ what: 'crack', loud: Math.min(1, Math.sqrt(this.blowsF[8 * i + 3] / 4e5)), x: [this.blowsF[8 * i], this.blowsF[8 * i + 1], this.blowsF[8 * i + 2]] }); }
    if (fizz) this.noises.push({ what: 'hiss', loud: Math.min(1, fizz / 25) });
    if (this.fire?.now) this.noises.push({ what: 'torch', loud: Math.min(0.5, 0.12 + this.fire.n / 600), x: this.fire.x });
    this.lost = Number(this.books[6]); this.steam = k.w_num(9);
    if (this.frame % 6 === 0) this.judge();
  }
  // ---- the dares
  judge() {
    let wet = 0; const n = this.k.w_num(0); for (let i = 0; i < n; i++) if (this.pk[i] === WATER) wet++; this.liquid = wet; this.poured = Math.min(this.poured, wet); for (const d of this.world.dares) { if (this.done.has(d.id)) { this.now[d.id] = 1; continue; } let v = d.test(this); v = Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0; this.now[d.id] = v; if (v >= 1) this.done.add(d.id); }
  }
  best(f) { let m = 0; for (const t of this.things.values()) m = Math.max(m, f(t)); return m; }
  /// Seconds that `f` has asked for this thing without a break.
  held(t, why) { const q = t.b + ' ' + why, m = this.marks.get(q); if (!m || this.frame - m.last > 13) { this.marks.set(q, { from: this.age, last: this.frame }); return 0; } m.last = this.frame; return this.age - m.from; }
  piece(b) { return this.I[96 * b + 60]; }
  pieces() { let n = 0; for (let b = ICE0; b < LAST; b++) if (this.I[96 * b + 56] && !this.I[96 * b + 58] && this.I[96 * b + 60] >= 12) n++; return n; }
  largest() { let n = 0; for (let b = ICE0; b < LAST; b++) if (this.I[96 * b + 56] && !this.I[96 * b + 58]) n = Math.max(n, this.I[96 * b + 60]); return n; }
  near_top(s, x, y) { s.box ??= [0, 1].flatMap(a => [Math.min(...s.at.map(p => p[a])) - 3, Math.max(...s.at.map(p => p[a])) + 3]); return x > s.box[0] && x < s.box[1] && y > s.box[2] && y < s.box[3]; }
  /// How high the ice stands now where the world's `i`-th sculpture stood.
  top(i, less = 0) { const s = this.tops[i]; if (!s) return 0; let z = 0; const n = this.k.w_num(0); for (let j = 0; j < n; j++) if (this.pk[j] === ICE && this.pl[j] && this.near_top(s, this.px[4 * j], this.px[4 * j + 1]) && this.px[4 * j] > s.box[0] + less && this.px[4 * j] < s.box[1] - less) z = Math.max(z, this.px[4 * j + 2]); return z; }
  /// Whether something thrown has met it.
  struck(i) { return !!this.tops[i]?.struck; }
  burnt(i) { return !!this.tops[i]?.burnt; }
  /// The share of the way from wall to wall, along x (0) or y (1), that one piece of ice reaches. The paddle stands on x.
  span(a) { const lo = new Float32Array(LAST).fill(999), hi = new Float32Array(LAST), n = this.k.w_num(0); for (let i = 0; i < n; i++) if (this.pk[i] === ICE && this.pl[i]) { const l = this.pl[i], v = this.px[4 * i + a]; if (v < lo[l]) lo[l] = v; if (v > hi[l]) hi[l] = v; } let m = 0; const from = a === 0 && this.wall ? this.F[96 * this.wall] + this.world.wall.thick : this.world.inside[a], to = this.world.inside[2 + a]; for (let l = ICE0; l < LAST; l++) if (hi[l] > 0) m = Math.max(m, (Math.min(hi[l], to - 0.6) - Math.max(lo[l], from + 0.6)) / (to - from - 1.2)); return m > 0.985 ? 1 : m * 0.98; }
  /// How many things lie in the boat while it floats. One that stands on the floor does not.
  aboard(shape) { for (const t of this.things.values()) { if (t.kind.shape !== shape || t.wet > 0.85 || t.wet < 0.02 || t.p[2] < 2 + 0.8 * t.scale) continue; const m = 96 * t.b, F = this.F; if (F[m + 26] < 0.8) return 0; let n = 0; for (const o of this.things.values()) { if (o === t || o.grabbed || o.speed > 6 || o.kind.shape !== 'ball') continue; const d = sub(o.p, t.p), l = [0, 1, 2].map(l => F[m + 16 + l] * d[0] + F[m + 20 + l] * d[1] + F[m + 24 + l] * d[2]); if (Math.abs(l[0]) < t.scale && Math.abs(l[1]) < t.scale * 0.55 && l[2] > 0 && l[2] < 9) n++; } return n; } return 0; }
  /// Columns where a lip has gone over: water over open air over water, with the upper water on its way to the beach. A splash
  /// flies every way, so each column of it that does not run to the beach takes two off. What lies in the sea hides nothing.
  curls() {
    const [nx, ny, nz] = this.grid, sz = nx * ny, { cc, fu, fv } = this; let n = 0;
    for (let j = 3; j < ny - 3; j++) for (let i = 30; i < nx - 8; i++) {
      let st = 0, c = 0; for (let k = 2; k < nz - 2 && st < 3; k++) { c = i + nx * j + sz * k; const w = cc[4 * c], o = cc[4 * c + 2]; if (st !== 1 && w > 0.6 * o && o > 0.5) st++; else if (st === 1 && w < 0.1 && o > 0.5) st = 2; }
      if (st === 3) { const u = fu[2 * c] + fu[2 * c + 2], v = fv[2 * c] + fv[2 * (c + nx)]; n += u > 12 && u > 2 * Math.abs(v) ? 1 : -2; }
    }
    return Math.max(0, n);
  }

  // ---- the picture
  look() { this.k.w_look(); const n = this.k.w_num(0); let water = 0, white = 0; const e = this.eyes; for (let i = 3; i < 4 * n; i += 4) { const b = e[i]; if ((b & 3) === 0) { water++; white += (b >> 7) & 31; } } this.white = white / 31 / Math.max(water, 1); return n; }
  /// Copies the parcels into `out` (four u16 each) and says how many. One that has two full cells of its own kind on every side
  /// is never a skin: it is marked, 15 for how full its place is, and the drawing leaves it out where it looks for skins. The
  /// kernel says 15 of a crowded place too, and that is made 14, so that the mark is this one's alone.
  parcels_into(out) {
    let n = Math.min(this.look(), out.length >> 2); const [nx, ny, nz] = this.grid, row = 2 * nx, floor = row * ny, most = floor * nz, many = this.many?.length === most ? this.many.fill(0) : this.many = new Uint8Array(most), full = this.parcels >> 1; const mixed = this.stuffy; if (!mixed) out.set(this.eyes.subarray(0, 4 * n)); else n = this.water_into(out, n);
    if (this.back && !mixed) for (let i = 0, { pv } = this, b = 512 * this.back; i < 4 * n; i += 4) { out[i] -= pv[i] * b; out[i + 1] -= pv[i + 1] * b; out[i + 2] -= pv[i + 2] * b; }
    const place = i => 2 * ((out[i] >> 9) + nx * ((out[i + 1] >> 9) + ny * (out[i + 2] >> 9))) + (out[i + 3] & 1); if (!this.world.open) many.fill(99, 0, 2 * floor);
    for (let i = 0; i < 4 * n; i += 4) if ((out[i + 3] & 3) !== 2) many[place(i)]++;
    for (let i = 0, last = -1, deep = false; i < 4 * n; i += 4) {
      if (out[i + 3] >= 0xf000) out[i + 3] -= 0x1000; if ((out[i + 3] & 3) === 2) continue; const c = place(i);
      if (c !== last) { last = c; deep = many[c] >= full; for (const s of [2, row, floor]) deep = deep && many[c - s] >= full && many[c + s] >= full && many[c - 2 * s] >= full && many[c + 2 * s] >= full; } if (deep) out[i + 3] |= 0xf000;
    }
    this.spray = this.world.rules?.picture ? n : undefined; return this.world.rules?.picture?.(this, out, n) ?? n; // what the rules add comes after the kernel's own
  }
  /// Where a world has parcels of other stuffs, the drops are the parcels of water alone: the picture draws the others one by one (`bits_list`).
  water_into(out, n) { const e = this.eyes, { pk, pv } = this, b = 512 * this.back; let m = 0; for (let i = 0; i < n; i++) { if (pk[i] > 3) continue; const q = 4 * i, o = 4 * m++; out[o] = e[q] - pv[q] * b; out[o + 1] = e[q + 1] - pv[q + 1] * b; out[o + 2] = e[q + 2] - pv[q + 2] * b; out[o + 3] = e[q + 3]; } return m; }
  /// The things as plain numbers, FLOATS each: mover, kind, scale, place, turn, heat, wet, root, held.
  things_list() {
    const list = [...this.things.values()], out = new Float32Array(FLOATS * (list.length + this.flying.length)); let q = 0; const F = this.F;
    for (const t of list) { const m = 96 * t.b; out[q] = t.b; out[q + 1] = KINDS.indexOf(t.kind); out[q + 2] = t.scale; if (t.piece) { const at = this.pose(t); out.set(at.p, q + 3); out.set(at.q, q + 6); } else { for (let a = 0; a < 3; a++) out[q + 3 + a] = F[m + a] - F[m + 4 + a] * this.back; for (let a = 0; a < 4; a++) out[q + 6 + a] = F[m + 12 + a]; } out[q + 10] = t.T; out[q + 11] = t.wet; out[q + 12] = t.root; out[q + 13] = t.grabbed ? 1 : 0; q += FLOATS; }
    for (const f of this.flying) { if (!f.lead) continue; const u = 1 - Math.max(0, f.wait) / f.lead, x = f.from.map((v, a) => v + (f.x[a] - v) * u), i = KINDS.findIndex(t => t.id === f.id); out[q] = 0; out[q + 1] = i; out[q + 2] = f.scale; out.set(x, q + 3); out[q + 6] = 1; out[q + 10] = f.o.heat; q += FLOATS; }
    return out.subarray(0, q);
  }
  news() { return { spray: this.spray, frame: this.frame, n: this.k.w_num(0), ice: this.k.w_num(8) - (this.stuffy ? this.hard : 0), bits: this.nbits, gone: this.grounds.filter(g => g.gone).map(g => g.at), burnt: this.ashes, steam: this.steam, pieces: this.pieces(), white: this.white, water: this.liquid, thrown: this.thrown, fastest: this.k.w_num(15), rounds: this.k.w_num(12), things: this.things.size, dares: { ...this.now }, done: [...this.done], wall: this.wall ? this.F[96 * this.wall] : 0, tool: this.tool ? { name: this.tool.name, x: this.tool.x, spout: this.tool.spout, full: this.tool.full } : null, grab: this.grab ? this.grab.x : null, noises: this.noises.slice(0, 24), ...this.world.rules?.tell?.(this) }; }
}
export const PER_THING = FLOATS; export { PER_BIT };
const ROWS = [null, ...STUFF_NAMES.map(n => STUFFS[n])];
/// The rows of the turn (1, i, j, k), and a point turned by them.
function rows_of([w, x, y, z]) { return [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]]; }
function turned(R, p) { return R.map(r => r[0] * p[0] + r[1] * p[1] + r[2] * p[2]); }
const SEA_UNDER = w => w.pull.radius + 0.8;

/// The turn (1, i, j, k) that takes a thing's top from straight up to `u`.
function from_up(u) { if (u[2] < -0.9999) return [0, 1, 0, 0]; const q = [1 + u[2], -u[1], u[0], 0], l = Math.hypot(...q); return q.map(v => v / l); }
/// Where a ray meets a ball or a box (1e9: nowhere). `soft` widens it, for thumbs.
function ray_part(p, o, d, soft = 0) {
  const e = sub(o, p.a); if (p.way) { const n = dot(d, p.way), t = -dot(e, p.way) / n; return n < 0 && t > 0 ? t : 1e9; } if (!p.b) { const r = p.r + soft, a = dot(d, d), b = dot(e, d), c = dot(e, e) - r * r, q = b * b - a * c; if (q < 0) return 1e9; const t = (-b - Math.sqrt(q)) / a; return t > 0 ? t : 1e9; }
  let a = 0, b = 1e9; for (let i = 0; i < 3; i++) { const h = p.b[i] + soft; if (Math.abs(d[i]) < 1e-9) { if (Math.abs(e[i]) > h) return 1e9; continue; } const x = (-h - e[i]) / d[i], y = (h - e[i]) / d[i]; a = Math.max(a, Math.min(x, y)); b = Math.min(b, Math.max(x, y)); } return b > a && a > 0 ? a : 1e9;
}
