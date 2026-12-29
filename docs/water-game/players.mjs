// Plays the dares as a hand would: rays from the camera and the messages that the page sends its worker, nothing else.
//   node docs/water-game/players.mjs [--kernel file.wasm] [dare ...]     says how each one went
// smoke.mjs plays them all.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Side } from './side.js';
import { WORLDS } from './worlds.js';

const HOT = 1400 + 273.15, FAR = 95;
/// Where the camera stands when a world opens.
const eye = ({ at: middle, stand: at = middle, turn, tilt }) => [at[0] + FAR * Math.cos(tilt) * Math.sin(turn[1]), at[1] - FAR * Math.cos(tilt) * Math.cos(turn[1]), at[2] + FAR * Math.sin(tilt)];
/// The finger's ray through the place `x`.
const through = (side, x) => { const o = eye(side.world.view), d = x.map((v, a) => v - o[a]), l = Math.hypot(...d); return [o, d.map(v => v / l)]; };
const between = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

class Player {
  constructor(side, dare) { this.s = side; this.dare = dare; }
  get won() { return this.s.done.has(this.dare); }
  /// Up to so many steps, or until `each` says it is enough.
  wait(steps, each) { for (let i = 0; i < steps && !this.won; i++) { if (each?.(i) === true) return; this.s.step(); } }
  toss(x, id, o = {}) { this.s.throw(...through(this.s, x), id, { size: 1, heat: this.s.outside, power: 0.4, ...o }); }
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
  /// A place in the largest piece of ice, near its middle.
  largest() {
    const { F, I, px, pk, pl } = this.s; let b = 25, best = 1e9, at = null; for (let i = 25; i < 64; i++) if (I[96 * i + 56] && I[96 * i + 60] > (I[96 * b + 56] ? I[96 * b + 60] : 0)) b = i;
    for (let i = 0; i < this.s.k.w_num(0); i++) if (pk[i] === 2 && pl[i] === b) { const d = Math.hypot(px[4 * i] - F[96 * b], px[4 * i + 1] - F[96 * b + 1], px[4 * i + 2] - F[96 * b + 2]); if (d < best) { best = d; at = [px[4 * i], px[4 * i + 1], px[4 * i + 2]]; } } return at;
  }
}

const PLAY = {
  orbit(p) { const m = p.s.world.pull.middle, [, d] = through(p.s, m), l = Math.hypot(d[0], d[1]); for (const [b, power] of [[15, 0.45], [14, 0.4], [16, 0.4]]) { p.toss([m[0] + d[1] / l * b, m[1] - d[0] / l * b, m[2]], 'nickel', { power, size: 0 }); p.wait(420); } },
  spill(p) { const m = p.s.world.pull.middle; for (let i = 0; i < 6; i++) { p.toss([m[0] - 4 + 2 * (i % 5), m[1] - 2, m[2] - 3 + i % 5], 'gold', { size: 2, power: 1 }); p.wait(110); } },
  cap(p) { const m = p.s.world.pull.middle, places = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, w = 1.2 + 1.6 * r; places.push([m[0] + 3 + w * Math.cos(a), m[1] - 9 + w * Math.sin(a) * 0.3, m[2] - 1 + w * Math.sin(a)]); } p.drag('wand', places, 22); },
  isle(p) { const [duck] = p.find('duck'); p.drag('throw', [duck.p, [22, 20, 38], [26, 25, 40.6], [28, 28, 40.6], [28, 28, 40.6]], 45); p.wait(260); },
  shatter(p) { for (let i = 0; i < 9 && !p.won; i++) { p.toss(p.largest(), 'gold', { size: 2, power: 1 }); p.wait(45); } },
  arch(p) { for (const x of [14, 30]) for (const z of [6, 8, 10]) p.drag('torch', [[x - 1.5, 41.6, z], [x + 1.5, 41.6, z], [x - 1.5, 41.6, z]], 50); p.wait(200); },
  pond(p) { for (let i = 0; i < 9 && !p.won; i++) { p.s.hail('nickel', { size: 2, heat: HOT }); p.wait(200); } },
  quench(p) { for (let i = 0; i < 6; i++) { p.toss([14 + i * 3, 8 + i % 3, 4], 'nickel', { size: 0, heat: HOT, power: 0 }); p.wait(25); } p.wait(90); for (const t of p.find('nickel')) if (p.sees(t)) p.hold('wand', t, 400, 0, 0, () => t.cooled); },
  float(p) { p.toss([32, 14, 3], 'granite', { size: 0, power: 0.05 }); p.wait(200); for (let i = 0; i < 4 && !p.won; i++) { p.hold('wand', p.find('granite')[0], 150, 1.8, 1); p.wait(30); } p.wait(200); },
  bridge(p) { for (let i = 0; i < 3 && !p.won; i++) p.drag('wand', [[6.5, 20, 11], [24, 20, 11], [44, 20, 11], [24, 20, 11], [6.5, 20, 11]], 110); p.wait(30); },
  load(p) {
    const [boat] = p.find('boat'); for (let i = 0; i < 3; i++) { p.toss([18 + 5 * i, 24, 11], 'oak', { size: 0, power: 0 }); p.wait(70); }
    // one after another to the back, the middle and the front of the boat
    p.find('oak').forEach((t, i) => { const m = 96 * boat.b + 16, to = () => boat.p.map((v, a) => v + p.s.F[m + 4 * a] * 3.6 * (i - 1)); p.drag('throw', [() => t.p, to, to, to], 40); p.wait(70); }); p.wait(120);
  },
  steam(p) { for (let i = 0; i < 8 && !p.won; i++) { p.s.hail('nickel', { size: 2, heat: HOT }); p.wait(70); } },
  curl(p) { p.wait(30); p.s.wave(1); p.wait(200); },
  surf(p) { p.wait(30); for (let i = 0; i < 3 && !p.won; i++) { p.s.wave(0.2); p.wait(400); } },
  tower(p) { p.wait(30); p.s.wave(1); p.wait(300); },
};

/// Plays one dare on a fresh world. Gives whether it was met, after how many seconds of play, and how far it came.
export function play(side, id) { const world = WORLDS.find(w => w.dares.some(d => d.id === id)), p = new Player(side, id); side.begin(world.id); PLAY[id](p); return { won: p.won, seconds: side.age, came: side.now[id] || 0, owed: Number(side.k.w_owed()) }; }
export const open = async file => new Side((await WebAssembly.instantiate(readFileSync(file), {})).instance.exports);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), at = args.indexOf('--kernel'), file = at < 0 ? fileURLToPath(new URL('./kernel_s8a.wasm', import.meta.url)) : args.splice(at, 2)[1], side = await open(file);
  for (const id of args.length ? args : WORLDS.flatMap(w => w.dares.map(d => d.id))) { const t = performance.now(), q = play(side, id); console.log(`${id.padEnd(8)} ${q.won ? 'met' : `not met, ${q.came.toFixed(2)} of it,`} after ${q.seconds.toFixed(1)} s of play, heat owed ${q.owed} (${((performance.now() - t) / 1000).toFixed(1)} s here)`); }
}
