// Plays the dares as a hand would: rays from the camera and the messages that the page sends its worker, nothing else.
//   node docs/water-game/players.mjs [--kernel file.wasm] [dare ...]     says how each one went
//   node docs/water-game/players.mjs [--kernel file.wasm] --tries N dare ...  plays a dare N times, each time a little beside
//   node docs/water-game/players.mjs [--kernel file.wasm] --waves        reads the breaker's big wave
//   node docs/water-game/players.mjs [--kernel file.wasm] --stay WORLD [MINUTES] [SEED]     a die plays there for ten minutes
// smoke.mjs plays them all.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Side } from './side.js';
import { Soft } from './soft.js';
import { WORLDS } from './worlds.js';
import { KINDS, MATERIALS, SIZES, TRAY } from './stuff.js';

const HOT = 1400 + 273.15, FAR = 95;
/// Where the camera stands when a world opens.
const eye = ({ at: middle, stand: at = middle, turn, tilt }) => [at[0] + FAR * Math.cos(tilt) * Math.sin(turn[1]), at[1] - FAR * Math.cos(tilt) * Math.cos(turn[1]), at[2] + FAR * Math.sin(tilt)];
/// The finger's ray through the place `x`, from where the world opens or from where the hand has turned it to (`turned`). The eye goes with a planet that is not fixed.
const through = (side, x) => { const o = eye({ ...side.world.view, ...(side.bodies && { at: side.look }), ...side.turned }), d = x.map((v, a) => v - o[a]), l = Math.hypot(...d); return [o, d.map(v => v / l)]; };
const between = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

class Player {
  /// `miss` 0 plays as written. Any other number misses each place by up to two cells, another way each time.
  constructor(side, dare, miss = 0) { this.s = side; this.dare = dare; this.miss = miss; this.shots = 0; }
  near(x) { const n = 3 * this.shots++; return x.map((v, a) => { const r = Math.sin(this.miss * 12.9898 + (n + a) * 78.233) * 43758.5453; return this.miss ? v + 4 * (r - Math.floor(r)) - 2 : v; }); }
  get won() { return this.s.done.has(this.dare); }
  /// Up to so many steps, or until `each` says it is enough.
  wait(steps, each) { for (let i = 0; i < steps && !this.won; i++) { if (each?.(i) === true) return; this.s.step(); } }
  /// A throw. The page sends a tap as 0.2 and the longest hold as 1.
  toss(x, id, o = {}) { const t = { size: 1, heat: this.s.outside, power: 0.4, ...o }; if (!(t.power >= 0.2 && t.power <= 1)) throw new Error(`no finger throws at ${t.power}`); this.s.throw(...through(this.s, x), id, t); }
  /// A finger goes down at the first of `places`, along the others, `steps` from one to the next, and up. A place is three
  /// numbers, or a function that says where something is by now.
  drag(tool, places, steps) {
    const now = q => typeof q === 'function' ? q() : q, did = this.s.press(...through(this.s, now(places[0])), tool);
    this.wait(steps * (places.length - 1), i => { const j = Math.floor(i / steps); this.s.move(...through(this.s, between(now(places[j]), now(places[j + 1]), (i % steps) / steps))); });
    this.s.release(); return did;
  }
  /// A finger that stays on a thing until `enough`, or circles round it.
  hold(tool, thing, steps, round = 0, over = 0, enough) {
    this.s.press(...through(this.s, thing.p), tool);
    this.wait(steps, i => { if (enough?.()) return true; const a = i / steps * 12.566; this.s.move(...through(this.s, [thing.p[0] + round * Math.cos(a), thing.p[1] + round * Math.sin(a), thing.p[2] + over])); }); this.s.release();
  }
  find(id) { return [...this.s.things.values()].filter(t => t.kind.id === id); }
  /// Whether the eye sees the thing with nothing in front of it.
  sees(thing) { const h = this.s.pick(...through(this.s, thing.p), 0.55); return h.what === 'thing' && h.b === thing.b; }
  /// A place on the side of a planet that the eye sees, so far to the right and up, and one so far beside its middle.
  front(x, z) { const m = this.s.world.pull.middle, [, d] = through(this.s, m), r = this.s.world.pull.radius, l = Math.hypot(d[0], d[1]); return m.map((v, a) => v - 0.75 * r * d[a] + r * (x * [-d[1] / l, d[0] / l, 0][a] + z * [0, 0, 1][a])); }
  /// The place on a globe at so many degrees north and east.
  ground(north, east) { const { middle, radius } = this.s.world.globe, n = north * Math.PI / 180, e = east * Math.PI / 180, l = radius * Math.cos(n); return [middle[0] + l * Math.cos(e), middle[1] + l * Math.sin(e), middle[2] + radius * Math.sin(n)]; }
  beside(b) { const m = this.s.world.pull.middle, [, d] = through(this.s, m), l = Math.hypot(d[0], d[1]); return [m[0] + d[1] / l * b, m[1] - d[0] / l * b, m[2]]; }
  /// What the page sends with a finger: what the eye looks at, and which way.
  get eye() { const m = this.s.look; return { at: m, a: through(this.s, m)[1] }; }
  /// A place so many cells to the right of what the eye looks at, and so many over it.
  aside(x, up = 0) { const m = this.s.look, [, d] = through(this.s, m), l = Math.hypot(d[0], d[1]); return [m[0] + d[1] / l * x, m[1] - d[0] / l * x, m[2] + up]; }
  /// A finger takes the body that has been thrown and leads it, as quick as a hand, to a place so many cells to the right of the Earth.
  lead(x, steps) {
    const s = this.s, b = s.bodies.find(b => b !== s.home && !b.dead); if (!b || s.press(...through(s, b.x), 'throw', this.eye) !== 'grab') return; let at = b.x;
    this.wait(steps, () => { const from = this.aside(0), d = this.aside(x).map((v, a) => v - from[a] + s.home.x[a] - at[a]), l = Math.hypot(...d); at = at.map((v, a) => v + d[a] * Math.min(1, 0.1 / l)); s.move(...through(s, at), this.eye); }); s.release();
  }
  /// A place in the largest piece of ice, near its middle.
  largest() {
    const { F, I, px, pk, pl } = this.s; let b = 25, best = 1e9, at = null; for (let i = 25; i < 64; i++) if (I[96 * i + 56] && I[96 * i + 60] > (I[96 * b + 56] ? I[96 * b + 60] : 0)) b = i;
    for (let i = 0; i < this.s.k.w_num(0); i++) if (pk[i] === 2 && pl[i] === b) { const d = Math.hypot(px[4 * i] - F[96 * b], px[4 * i + 1] - F[96 * b + 1], px[4 * i + 2] - F[96 * b + 2]); if (d < best) { best = d; at = [px[4 * i], px[4 * i + 1], px[4 * i + 2]]; } } return at;
  }
}

/// Ice moons for a dry planet, where a thumb happens to be.
const comets = (p, n) => { for (let i = 0; i < n; i++) { p.toss(p.near(p.ground(...[[45, 205], [30, 195], [58, 215], [48, 185], [35, 212]][i % 5])), 'icemoon', { power: 0.2, heat: 265 }); p.wait(45); } };

const PLAY = {
  orbit(p) { const m = p.s.world.pull.middle, [, d] = through(p.s, m), l = Math.hypot(d[0], d[1]); for (const [b, power] of [[15, 0.45], [14, 0.4], [16, 0.4]]) { p.toss([m[0] + d[1] / l * b, m[1] - d[0] / l * b, m[2]], 'nickel', { power, size: 0 }); p.wait(420); } },
  // the Earth: a moon at the Atlantic, one that flies past, one that meets the moon which is there, and a black hole
  smash(p) { p.toss(p.front(0.2, -0.3), 'moon', { power: 0.2 }); p.wait(400); },
  round(p) { for (const [b, power] of [[22, 0.2], [24, 0.3], [21, 0.2]]) { p.toss(p.beside(b), 'moon', { power }); p.wait(1500); } },
  crash(p) { for (let i = 0; i < 8 && !p.won; i++) { const m = p.find('moon').find(t => t.own); if (m && p.sees(m)) p.toss(m.p, 'moon', { power: 0.2 }); p.wait(200); } },
  drink(p) { for (let i = 0; i < 3 && !p.won; i++) { p.toss(p.front(0.2, 0.1), 'hole', { power: 0.2 }); p.wait(900); } },
  // Mars: ice moons, and then what the dare asks for
  sea(p) { comets(p, 5); p.wait(500); },
  rain(p) { comets(p, 5); p.wait(600); for (let i = 0; i < 4 && !p.won; i++) { p.toss(p.near(p.ground(62, 205)), 'moon', { power: 0.2, heat: 293 }); p.wait(100); } p.wait(400); },
  island(p) { p.wait(7 * p.miss); for (let i = 0; i < 8 && !p.won; i++) { p.s.hail('icemoon', { size: 1, heat: 265 }); p.wait(400); } },
  duck(p) { comets(p, 5); p.wait(600); for (let i = 0; i < 3 && !p.won; i++) { p.toss(p.near(p.ground(62, 205)), 'duck', { power: 0.2, heat: 293 }); p.wait(420); } },
  // the ice moon: a ball through the shell, the hardest throws, the wand along all four cracks and then on every place that still blows, and a hot stone
  geyser(p) { p.wait(60); p.toss(p.near(p.front(0.1, 0.1)), 'nickel', { power: 0.2 }); p.wait(500); },
  ring(p) { for (let i = 0; i < 8 && !p.won; i++) { p.toss(p.near(p.front(0.35 - 0.35 * (i % 3), 0.4 - 0.35 * (i % 4))), 'gold', { size: 2, power: 1 }); p.wait(420); } },
  plug(p) {
    p.s.turned = { tilt: 1.15 }; const m = p.s.world.pull.middle, at = (x, y) => p.near([m[0] + x, m[1] + y, m[2] + Math.sqrt(218 - x * x - y * y)]), v = p.s.ice.p; p.drag('wand', [at(-5, 3), at(5, 3), at(5, -1), at(-5, -1), at(-5, -3), at(5, -3)], 60);
    for (let i = 0; i < 20 && !p.won; i++) { const j = v.open.findIndex((o, j) => o && v.hot[j] && j % 5 === i % 5); if (j < 0) continue; const x = [0, 1, 2].map(a => m[a] + v.u[3 * j + a] * 14.6); p.drag('wand', [x, x], 40); }
  },
  probe(p) { p.toss(p.near(p.front(0.1, 0.15)), 'granite', { size: 0, power: 0.2, heat: 1273 }); p.wait(1200); },
  spill(p) { const m = p.s.world.pull.middle; for (let i = 0; i < 6; i++) { p.toss([m[0] - 4 + 2 * (i % 5), m[1] - 2, m[2] - 3 + i % 5], 'gold', { size: 2, power: 1 }); p.wait(110); } },
  cap(p) { const m = p.s.world.pull.middle, places = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, w = 1.2 + 1.6 * r; places.push([m[0] + 3 + w * Math.cos(a), m[1] - 9 + w * Math.sin(a) * 0.3, m[2] - 1 + w * Math.sin(a)]); } p.drag('wand', places, 22); },
  isle(p) { const [duck] = p.find('duck'); p.drag('throw', [duck.p, [22, 20, 38], [26, 25, 40.6], [28, 28, 40.6], [28, 28, 40.6]], 45); p.wait(260); },
  shatter(p) { for (let i = 0; i < 9 && !p.won; i++) { p.toss(p.largest(), 'gold', { size: 2, power: 1 }); p.wait(45); } },
  arch(p) { for (const x of [14, 30]) for (const z of [6, 8, 10]) p.drag('torch', [[x - 1.5, 41.6, z], [x + 1.5, 41.6, z], [x - 1.5, 41.6, z]], 50); p.wait(200); },
  pond(p) { for (let i = 0; i < 9 && !p.won; i++) { p.s.hail('nickel', { size: 2, heat: HOT }); p.wait(200); } },
  quench(p) { for (let i = 0; i < 9; i++) { p.toss([10 + i * 3, 8 + i % 3, 4], 'nickel', { size: 0, heat: HOT, power: 0.2 }); p.wait(25); } p.wait(90); for (const t of p.find('nickel')) if (p.sees(t)) p.hold('wand', t, 400, 0, 0, () => t.cooled); },
  float(p) { p.toss([32, 14, 3], 'granite', { size: 0, power: 0.2 }); p.wait(200); for (let i = 0; i < 4 && !p.won; i++) { p.hold('wand', p.find('granite')[0], 150, 1.8, 1); p.wait(30); } p.wait(200); },
  bridge(p) { for (let i = 0; i < 3 && !p.won; i++) p.drag('wand', [[6.5, 20, 11], [24, 20, 11], [44, 20, 11], [24, 20, 11], [6.5, 20, 11]], 110); p.wait(30); },
  load(p) {
    const [boat] = p.find('boat'); for (let i = 0; i < 3; i++) { p.toss([18 + 5 * i, 24, 11], 'oak', { size: 0, power: 0.2 }); p.wait(120); }
    // one after another to the back, the middle and the front of the boat
    p.find('oak').forEach((t, i) => { const m = 96 * boat.b + 16, to = () => boat.p.map((v, a) => v + p.s.F[m + 4 * a] * 3.6 * (i - 1)); p.drag('throw', [() => t.p, to, to, to], 40); p.wait(70); }); p.wait(120);
  },
  steam(p) { for (let i = 0; i < 8 && !p.won; i++) { p.s.hail('nickel', { size: 2, heat: HOT }); p.wait(70); } },
  curl(p) { p.wait(30); p.s.wave(1); p.wait(200); },
  surf(p) { const [duck] = p.find('duck'); p.drag('throw', [() => duck.p, [44, 10, 18]], 60); p.wait(20); for (let i = 0; i < 3 && !p.won; i++) { p.s.wave(0.8); p.wait(400); } },
  tower(p) { p.wait(30); p.s.wave(1); p.wait(300); },
  // the soft Earth
  stretch(p) { p.toss(p.near(p.aside(27)), 'marsball', { power: 0.2 }); p.wait(20); p.lead(21, 1200); },
  torn(p) { p.toss(p.near(p.aside(24)), 'moon', { power: 0.2 }); p.wait(20); p.lead(17.5, 1200); },
  theia(p) { p.toss(p.near(p.aside(2, 1)), 'marsball', { power: 0.3 }); p.wait(2700); },
  melt(p) { for (let i = 0; i < 5; i++) { p.toss(p.near(p.aside(1 - i, i)), 'marsball', { power: 0.35 }); p.wait(900); if (p.won) return; } },
  one(p) { p.toss(p.near(p.aside(1.5, 2)), 'twin', { power: 0.3 }); p.wait(3600); },
  eat(p) { p.toss(p.near(p.aside(1, 1)), 'hole', { power: 0.2 }); p.wait(3600); },
  lap(p) { p.toss(p.near(p.aside(30)), 'moon', { power: 0.2 }); p.wait(5400); },
};

/// Plays one dare on a fresh world. Gives whether it was met, after how many seconds of play, and how far it came.
export function play(side, id, miss = 0, fine = 1) { const world = WORLDS.find(w => w.dares.some(d => d.id === id)), p = new Player(side, id, miss); side.begin(world.id, fine); side.turned = null; PLAY[id](p); side.turned = null; return { won: p.won, seconds: side.age, came: side.now[id] || 0, owed: side.bodies ? 0 : Number(side.k.w_owed()) }; } // a soft world keeps its heat by itself
/// The breaker's big wave, let go at every third step of the first 1.5 s: the most columns that hold water over air over
/// water at one moment, and the parcels that have left by the open beach 5.5 s after it.
export function waves(side) {
  const most = [], gone = []; for (let k = 0; k <= 90; k += 3) { side.begin('breaker', 1); let m = 0; for (let i = 0; i < k; i++) side.step(); side.wave(1); for (let i = 0; i < 330; i++) { side.step(); m = Math.max(m, side.curls()); } most.push(m); gone.push(side.lost); }
  const say = v => { v.sort((a, b) => a - b); return `${v[0]} to ${v.at(-1)}, ${v[v.length >> 1]} in the middle`; }; return `the breaker's big wave, let go at ${most.length} moments of the first 1.5 s: columns that overhang ${say(most)}; parcels gone after 5.5 s, of ${side.begun}, ${say(gone)}`;
}
/// What is wrong with a soft world, if anything is: a parcel has one name and a name is in one place, a number is one, a place is in the box, and a body's parcels are in the box when it is.
export function audit(s) {
  const F = Number.isFinite, n = s.k.w_num(0), { ph, px, pv, oi, op, who, E, got, chill } = s, seen = new Uint8Array(s.names); let bad = '';
  const name = (id, where) => { if (!(id < s.names)) bad ||= `${where} holds the name ${id}, and ${s.names} are given`; else if (seen[id]++) bad ||= `${where} holds the name ${id} for the second time`; else if (!(E[id] >= 0 && E[id] < 9 && F(got[id]) && chill[id] >= 0 && chill[id] <= 1)) bad ||= `${where} holds a parcel of heat ${E[id]}, ${got[id]}, ${chill[id]}`; };
  for (let i = 0; i < n; i++) { const o = 4 * i, id = ph[i]; name(id, 'the box'); for (let a = 0; a < 3; a++) if (!(px[o + a] >= 1.5 && px[o + a] <= 54.5 && F(pv[o + a]))) bad ||= `a parcel at ${px[o + a]} goes ${pv[o + a]}`; if (who[id] !== 255) { const b = s.bodies[who[id]]; if (!b || b.dead || b.out) bad ||= `a parcel in the box belongs to a body that is ${b?.out ? 'outside' : 'no more'}`; } }
  for (let i = 0; i < s.outside; i++) { name(oi[i], 'space'); for (let k = 0; k < 8; k++) if (!F(op[8 * i + k])) bad ||= 'a piece outside has a number that is not one'; } for (const b of s.bodies) if (!b.dead) { if (b.out) for (const id of b.out.ids) name(id, 'a body outside'); if (!(b.crust >= 0 && b.crust <= 1.001) || ![b.R, b.long, b.across, b.drawn, b.m, ...b.x, ...b.v, ...b.w, ...b.q, ...b.S, ...b.map || [], ...b.shape || []].every(F)) bad ||= `${b.kind.id || 'the Earth'} has a number that is not one`; }
  for (const id of s.free) name(id, 'the list of free names'); if (seen.includes(0)) bad ||= `${seen.filter(v => !v).length} names are lost`; if (![s.owed, s.given, s.molten, s.aloft, ...s.look, ...s.things_list(), ...Object.values(s.now)].every(F)) bad ||= 'the news hold a number that is not one'; return bad;
}
/// A long stay in one world: every 45 steps a die does something that the page has a button or a finger for. Gives what broke, if
/// anything did, and what the world holds at the end.
export function stay(side, id, minutes = 10, seed = 11) {
  let x = (Math.imul(seed + 77, 0x9e3779b1) ^ 0x5bd1e995) | 1; const die = (m = 1) => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296 * m; }, one = l => l[Math.floor(die(l.length))];
  side.begin(id); const w = side.world, soft = w.kind === 'soft', picture = new Uint16Array(4 * 98304), tray = [...KINDS.filter(k => w.tray?.includes(k.id)), ...(soft ? [] : TRAY)], g = w.grid, most = { parcels: 0, ice: 0, things: 0 }; let held = 0, acts = 0, wrong = '', i = 0;
  const ray = () => { const o = [g[0] / 2 + 80 * (die(2) - 1), -60 + die(30), 20 + die(60)], d = [die(g[0]), die(g[1]), die(g[2] * 0.7)].map((v, a) => v - o[a]), l = Math.hypot(...d); return [o, d.map(v => v / l)]; };
  const act = () => {
    acts++; const kind = one(tray), o = { size: Math.floor(die(SIZES.length)), heat: 77 + die((MATERIALS[kind.of]?.top || 0) + 196), power: 0.2 + die(0.8) }, r = ray();
    if (held && i - held <= 240 && die() < 0.7) { side.move(...r); return; } if (held) { side.release(); held = 0; }
    const u = die(); if (u < 0.45) side.throw(...r, kind.id, o); else if (u < 0.8) held = side.press(...r, one(['throw', 'wand', 'torch', 'tap', 'sponge'])) === 'free' ? 0 : i; else if (u < 0.88) side.wave(die()); else if (u < 0.92) side.hail(kind.id, o); else if (u < 0.96) side.weigh(one([0.165, 1, 1, 1, 2.53])); else side.air(w.air + one([-55, 0, 0, 60]));
  };
  for (; i < minutes * 3600 && !wrong; i++) {
    if (i % 45 === 0) act(); side.step(); if (i % 60 !== 59) continue;
    const n = soft ? side.parcels_into(picture) : side.look(), news = side.news(), owed = Number(side.k.w_owed()); most.parcels = Math.max(most.parcels, n); most.ice = Math.max(most.ice, news.pieces); most.things = Math.max(most.things, soft ? news.things : side.things.size);
    if (soft) wrong = audit(side); else if (owed) wrong = `heat owed ${owed}`; else if (![...side.things_list(), news.fastest, news.white, news.wall, ...Object.values(news.dares)].every(Number.isFinite)) wrong = 'a number that is not one';
  }
  return `${id}: ${wrong ? `after ${(i / 60).toFixed(0)} s ${wrong}` : 'nothing broke'} in ${minutes} minutes of a die, seed ${seed}: ${acts} acts, ${side.thrown} thrown, ${side.blows ?? side.torn} ${soft ? 'torn' : 'blows'}; at most ${most.parcels} parcels, ${most.ice} pieces of ice, ${most.things} things; at the end ${side.k.w_num(0)} parcels, and ${side.begun ?? side.mass0 * side.parcels} at the start`;
}
/// The rules of the worlds with hard ground, or those of the `soft` one, on a kernel of their own.
export const open = async (file, kind) => new (kind === 'soft' ? Soft : Side)((await WebAssembly.instantiate(readFileSync(file), {})).instance.exports);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), at = args.indexOf('--kernel'), file = at < 0 ? fileURLToPath(new URL('./kernel_s8b.wasm', import.meta.url)) : args.splice(at, 2)[1], sides = {}, on = async w => sides[w.kind || ''] ||= await open(file, w.kind), of = id => WORLDS.find(w => w.id === id || w.dares.some(d => d.id === id));
  if (args[0] === '--waves') console.log(waves(await on(of('breaker')))); else if (args[0] === '--stay') console.log(stay(await on(of(args[1])), args[1], +(args[2] || 10), +(args[3] || 11)));
  else if (args[0] === '--tries') for (const id of args.slice(2)) { const side = await on(of(id)), all = Array.from({ length: +args[1] }, (_, i) => play(side, id, i)); console.log(`${id.padEnd(8)} met in ${all.filter(q => q.won).length} of ${all.length} tries, after ${all.map(q => q.won ? q.seconds.toFixed(0) : `(${q.came.toFixed(2)})`).join(' ')} s, heat owed ${all.reduce((n, q) => n + q.owed, 0)}`); }
  else for (const id of args.length ? args : WORLDS.flatMap(w => w.dares.map(d => d.id))) { const side = await on(of(id)), t = performance.now(), q = play(side, id); console.log(`${id.padEnd(8)} ${q.won ? 'met' : `not met, ${q.came.toFixed(2)} of it,`} after ${q.seconds.toFixed(1)} s of play, heat owed ${q.owed} (${((performance.now() - t) / 1000).toFixed(1)} s here)`); }
}
