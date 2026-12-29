// The scripts of kernel S8a, the splash (briefs/SPLASH.md): small worlds that together reach every line of every
// call, and how a module plays them. This file is their one home. The pin writer reads them as text from
// scripts8a.txt, which this file prints, and the gate holds the print to this file.
//
//   node scripts8a.mjs                 the names, each with its steps, its records and what it is
//   node scripts8a.mjs --print NAME    one script alone, as text
//   node scripts8a.mjs --write         prints them all to scripts8a.txt
//
// A script is text, one call a line: the call's name without `w_`, and all its numbers. Each has at most nine digits,
// which tell an f32 from its neighbours, so that Rust and JavaScript read the same bits from it. `go n` is n steps of
// 1/60 s, `step d` one of d seconds, `say` takes a record, and after `say calls n` the next n steps are made call by
// call, with a digest of what each call changed. Only + - * / and the square root are used here, so that the text is
// the same on every machine.
//
// Every script is there twice, as NAME.1 and NAME.2: the second one throws the die a few times after each `begin`, so
// the same world is filled, broken and stirred another way, and its things have the last numbers, from 24 down.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARRAYS, NUMBERS } from './map8a.mjs';

export const DT = Math.fround(1 / 60), WATER = 1, ICE = 2, STEAM = 3;
const num = (x) => (Object.is(x, -0) ? '-0' : String(Number(Math.fround(x).toPrecision(9))));

// ---- the shapes ---------------------------------------------------------------------------------------------------
// Each about its own middle of mass at unit size: its number, its parts (0 a ball: middle and radius; 1 a box:
// middle, half sides and rounding), the radius that holds it, its volume, its inertia for a unit of mass, and its
// skin. The ball and the crate are laid by `begin` itself.
export const ball = (a, r) => [0, ...a, 0, 0, 0, r], box = (a, b, r) => [1, ...a, ...b, r];
const comb = [-1.5, -0.5, 0.5, 1.5].flatMap((x) => [-0.5, 0.5].map((y) => box([x, y, 0], [0.4, 0.4, 0.4], 0.1)));
export const SHAPES = {
  ball: { id: 0, parts: [], hold: 1, volume: 4.1888, inertia: [0.4, 0.4, 0.4], skin: 12.566 },
  crate: { id: 1, parts: [], hold: 1.7321, volume: 7.63, inertia: [0.6455, 0.6455, 0.6455], skin: 21.55 },
  plank: { id: 2, parts: [box([0, 0, 0], [1, 0.35, 0.12], 0.05)], hold: 1.0663, volume: 0.3334,
    inertia: [0.0456, 0.3381, 0.3742], skin: 3.448 },
  boat: { id: 3, hold: 1.2111, volume: 1.1115, inertia: [0.1612, 0.4197, 0.5065], skin: 9.64,
    parts: [box([0, 0, -0.12], [1, 0.55, 0.16], 0.1), box([0, 0.47, 0.18], [0.9, 0.1, 0.24], 0.06),
      box([0, -0.47, 0.18], [0.9, 0.1, 0.24], 0.06), box([0.92, 0, 0.18], [0.1, 0.5, 0.24], 0.06),
      box([-0.92, 0, 0.18], [0.1, 0.5, 0.24], 0.06)] },
  duck: { id: 4, hold: 1.0541, volume: 1.367, inertia: [0.1909, 0.2668, 0.2091], skin: 6.735,
    parts: [ball([-0.0016, 0, -0.1172], 0.62), ball([-0.4216, 0, -0.0672], 0.45), ball([0.4184, 0, 0.5028], 0.4),
      ball([-0.8016, 0, 0.1828], 0.2)] },
  wall: { id: 5, parts: [box([0, 0, 0], [1.5, 12, 24], 0.1)], hold: 26.9, volume: 3456, inertia: [240, 193, 48.8],
    skin: 2600 },
  comb: { id: 6, parts: comb, hold: 2.15, volume: 4.05, inertia: [0.36, 1.36, 1.6], skin: 30 },
  // one flat side that faces along no axis, and no end behind it, but for the radius that holds it; the same one with a
  // way out three times as long; and a shape that has no part
  flat: { id: 7, parts: [[2, 0, 0, 0, -0.8, 0.36, -0.48, 0]], hold: 3, volume: 30, inertia: [2, 2, 2], skin: 30 },
  steep: { id: 8, parts: [[2, 0, 0, 0, -2.4, 1.08, -1.44, 0]], hold: 7, volume: 30, inertia: [2, 2, 2], skin: 30 },
  none: { id: 9, parts: [], hold: 1, volume: 1, inertia: [1, 1, 1], skin: 1 },
};
const BRUSH = 15, THINGS = 24;

// ---- a script's text ----------------------------------------------------------------------------------------------
export class Script {
  // `known` holds the shapes that are laid, and `used` the numbers that things have, each with its heat for a kelvin.
  // A thing is told here by the number that it has in the first script, where the first one is 1. In the second script
  // the first one is 24, and `balls` holds the numbers that stand taken for that while things are made
  constructor(seed) { this.seed = seed; this.lines = []; this.balls = []; }

  line(name, ...a) { this.lines.push([name, ...a.map(num)].join(' ')); return this; }

  who(b) { return this.seed === 1 || b < 1 || b > THINGS ? b : THINGS + 1 - b; }

  call(name, ...a) {
    if (!['thing', 'part', 'heat'].includes(name)) while (this.balls.length) this.line('lose', this.balls.pop());
    const mover = ['heat', 'turn', 'drive', 'shove', 'lose'].includes(name);
    return this.line(name, ...(mover ? [this.who(a[0]), ...a.slice(1)] : a));
  }

  // An empty world of nx by ny by nz cells. `closed` has a bit for each side, -x +x -y +y -z +z
  begin(nx, ny, nz, { closed = 63, ppc = 8 } = {}) {
    this.known = new Set(); this.used = new Map(); this.balls = []; this.ppc = ppc;
    this.call('begin', nx, ny, nz, closed, ppc);
    // the die, thrown and thrown away: no parcel has room at the corner of the margin
    return this.seed === 1 ? this : this.call('pour', 7 * this.seed, 0, 0, 0, 0, 0, 0, 0, 0);
  }

  go(n) { return this.call('go', n); }

  say() { this.lines.push('say'); return this; }

  // n steps with a record after every k
  run(n, k) { for (let i = k; i <= n; i += k) this.go(k).say(); return this; }

  brush(...parts) { parts.forEach((p, k) => this.call('part', BRUSH, k, ...p)); return this; }

  // water, ice or steam wherever the parts reach
  fill(kind, label, t, parts, jit = kind === WATER ? 0.3 : 0) {
    return this.brush(...parts).call('fill', kind, label, t, jit);
  }

  // water from the floor to `top`, between two walls of x
  pool(top, t = 293, x0 = 0, x1 = 128) {
    return this.fill(WATER, 0, t, [box([(x0 + x1) / 2, 64, top / 2], [(x1 - x0) / 2, 64, top / 2], 0)]);
  }

  // A thing of a shape, a density (cells of water a cell) and a size. `t` is its temperature, or null for one that
  // holds no heat; `c` its heat capacity in J/kg/K, `air` how fast still air cools it
  thing(shape, density, size, at, { v = [0, 0, 0], t = 293, c = 500, e = 0.3, mu = 0.4, air = 1 } = {}) {
    const p = SHAPES[shape], mass = p.volume * size * size * size * density, skin = p.skin * size * size * this.ppc;
    if (!this.known.has(shape)) p.parts.forEach((q, k) => this.call('part', p.id, k, ...q));
    this.known.add(shape);
    // it gets the first free number, and there are 24
    let b = 1; while (this.used.has(b)) b++;
    if (b <= THINGS) this.keep(this.who(b));
    this.call('thing', p.id, size, p.hold, mass, ...p.inertia.map((i) => i * mass * size * size), skin * 0.8, e, mu,
      ...at, ...v);
    if (b > THINGS) return this;
    this.used.set(b, mass * this.ppc * c * 256);
    return t === null ? this : this.call('heat', b, this.used.get(b), t, skin * 307.2 * air);
  }

  // makes `own` the first free number: small balls take the ones under it, and are gone before anything moves
  keep(own) {
    if (this.balls.at(-1) === own) this.line('lose', this.balls.pop());
    else if (this.seed !== 1) {
      for (let b = 1; b < own; b++) {
        if (this.used.has(this.who(b))) continue;
        this.balls.push(b); this.line('thing', 0, 0.5, 1, 1, 1, 1, 1, 1, 0, 0, 4, 4, 4, 0, 0, 0);
      }
    }
  }

  lose(b) { this.used.delete(b); return this.call('lose', b); }
}

// ---- the worlds ---------------------------------------------------------------------------------------------------
export const rock = (s, kind, a, b, r) => s.call('world', kind, ...a, ...b, r);
const WORLDS = {
  still: ['water at rest, a room quite full of it, and a pocket in the rock', (s) => {
    s.begin(16, 12, 16).call('lay').pool(7).run(96, 32);
    // no air, and too many parcels: the pressure has nowhere to go
    s.begin(8, 8, 8).call('lay').pool(8).call('pour', 300, 4, 4, 4, 1.5, 0, 0, 0, 293).run(12, 12).begin(8, 8, 8);
    for (let a = 0; a < 3; a++) {
      const at = (x, y) => [0, 1, 2].map((b) => (b === a ? x : y));
      for (const d of [-1.5, 1.5]) rock(s, 1, at(4 + d, 4), at(1, 4), 0);
    }
    s.call('lay').call('pour', 400, 4, 4, 4, 0.6, 0, 0, 0, 293).run(12, 12);
    // a cell with every face shut and too much water in it: the solve has nothing that it can do
    s.begin(8, 8, 8).call('pull', 0, 0, 0, 0, 0);
    for (let a = 0; a < 3; a++) {
      const at = (x, y) => [0, 1, 2].map((b) => (b === a ? x : y));
      for (const x of [2.5, 6.5]) rock(s, 1, at(x, 4), at(2, 4), 0);
    }
    s.call('lay'); for (let k = 0; k < 12; k++) s.call('put', WATER, 0, 4.5, 4.5, 4.5, 0, 0, 0, 293);
    return s.run(3, 1);
  }],

  float: ['every shape in a pool, and one ball that sinks', (s) => {
    s.begin(28, 20, 20, { ppc: 4 }).call('lay');
    s.thing('boat', 0.3, 3.6, [7, 6, 11], { c: 900, mu: 0.5 });
    s.thing('duck', 0.3, 2.4, [17, 6, 11], { c: 1700, e: 0.5 });
    s.thing('crate', 0.6, 1.4, [22, 13, 11], { c: 1700 }).thing('plank', 0.6, 3.4, [13, 14, 10], { c: 1700 });
    s.thing('ball', 0.24, 1.6, [6, 14, 11], { c: 1900 }).thing('ball', 8.9, 1.2, [22.5, 5, 12]);
    // a ball in the boat, and one on another ball
    s.thing('ball', 2.5, 0.8, [7, 6, 15], { c: 800 }).thing('ball', 0.9, 1.1, [6.4, 14.2, 15], { e: 0.8, mu: 0.9 });
    return s.pool(9).run(120, 30);
  }],

  dam: ['a wall of water that falls, a pillar and a crate in its way', (s) => {
    s.begin(44, 12, 24);
    rock(s, 1, [22, 6, 6], [1.5, 1.2, 6], 0.2).call('lay').thing('crate', 0.6, 1.3, [30, 6, 3.4], { c: 1700 });
    return s.pool(13, 293, 0, 13).run(96, 24);
  }],

  reef: ['a wall that makes a wave, a ramp, a reef and a round rock', (s) => {
    s.begin(60, 12, 22, { ppc: 4 });
    // the ramp climbs 0.3 a cell, and the reef's top is flat
    rock(s, 2, [22, 6, 2], [-0.28735, 0, 0.95783], 0); rock(s, 1, [52, 6, 0], [12, 12, 8], 0.4);
    rock(s, 0, [50, 9, 8.5], [0, 0, 0], 1.6).call('lay').thing('wall', 1, 1, [2, 6, 20], { t: null });
    s.call('drive', 1, 1, 0, 0, 0, 0, 0, 0).pool(10);
    for (let f = 0; f < 42; f++) {
      const u = (f + 0.5) / 42;
      s.call('drive', 1, 1, 68 * u * (1 - u), 0, 0, 0, 0, 0).go(1);
    }
    return s.call('drive', 1, 1, 0, 0, 0, 0, 0, 0).say().run(60, 20);
  }],

  wand: ['cold wands that freeze a pool, and a torch that cuts what they made', (s) => {
    s.begin(28, 20, 18, { ppc: 4 }).call('lay').pool(8, 276);
    const cold = (k, x, y, label) => s.call('tool', k, x, y, 7, 2.2, -8e6, 240, 240, label);
    const zigzag = (f) => 6 + Math.abs((f % 8) - 4) * 1.6;
    for (let f = 0; f < 20; f++) cold(0, 6 + 0.7 * f, zigzag(f), 40).go(3);
    s.say();
    // a second piece, and then the second wand goes over the first one's: they join
    for (let f = 0; f < 10; f++) cold(0, 23, 5 + 0.7 * f, 41).go(3);
    for (let f = 0; f < 6; f++) cold(0, 22 - 1.5 * f, 9, 41).go(3);
    s.say();
    // a wand with no name makes slush, and slush at rest becomes a piece
    for (let f = 0; f < 10; f++) s.call('tool', 1, 6 + 0.3 * f, 15, 6, 2.6, -2e7, 200, 240, 0).go(3);
    s.call('tool', 1, 0, 0, 0, 0, 0, 0, 0, 0).say();
    // the torch, over the middle of the long one from side to side
    for (let f = 0; f < 14; f++) s.call('tool', 0, 14, 4 + 0.9 * f, 7, 2, 2e7, 240, 320, 0).go(3);
    return s.call('tool', 0, 0, 0, 0, 0, 0, 0, 0, 0).say().run(60, 30);
  }],

  hot: ['red-hot balls in water and on ice', (s) => {
    s.begin(28, 16, 26).call('lay').fill(ICE, 40, 262, [box([20.5, 8, 5], [4.5, 4.5, 3], 0.5)]).call('anchor', 40, 1);
    s.thing('ball', 8.9, 1.5, [7, 7, 12], { t: 1300 }).thing('ball', 8.9, 1.4, [20.5, 8, 11], { t: 1250 });
    // white-hot and light, it cools through every way of boiling there is
    s.thing('ball', 1.5, 1, [12, 11, 9], { t: 2600, c: 400 });
    s.thing('crate', 2.7, 0.8, [13, 5, 9], { t: 420, c: 900 });
    return s.pool(7, 330).run(160, 32);
  }],

  statue: ['a figure of ice, broken by two balls', (s) => {
    const parts = [box([20, 10, 3], [4, 4, 1.5], 0.4), box([20, 10, 9], [1.8, 1.8, 6], 0.4), ball([20, 10, 17], 3.2)];
    s.begin(36, 20, 26).call('lay').fill(ICE, 40, 260, parts).call('anchor', 40, 1);
    s.thing('ball', 7.8, 1.8, [6, 10, 10], { v: [150, 0, 10], c: 450 }).run(36, 12);
    return s.thing('ball', 7.8, 1.5, [20, 4, 21], { v: [0, 110, -60], c: 450 }).run(75, 25);
  }],

  cold: ['cold things that grow ice, and come free when they are warmed', (s) => {
    s.begin(24, 20, 18, { ppc: 4 }).call('lay').pool(8, 275).thing('ball', 8.9, 1.5, [7, 7, 10], { t: 77 });
    s.thing('crate', 0.7, 1.4, [16, 7, 10], { t: 77, c: 1700 });
    s.thing('ball', 2.7, 1.2, [8, 15, 6], { t: 40, c: 900 });
    // one that is held grows none, and one is just under the melting point
    s.call('drive', 3, 1, 0, 0, 0, 0, 0, 0).thing('ball', 8.9, 1, [17, 15, 6], { t: 262 }).run(90, 30);
    s.call('heat', 1, 1e8, 360, 0).call('heat', 2, 1e8, 340, 0);
    return s.run(90, 30);
  }],

  share: ['hot and cold things that share their cells, and a cold one that is held', (s) => {
    // five red-hot balls in a narrow tank: where two of them meet a cell, a parcel that has just gone as steam is paid
    // for once
    s.begin(20, 20, 30).call('lay');
    for (const at of [[6.5, 6.5, 6], [13.2, 6.5, 6], [6.5, 13.2, 6], [13.2, 13.2, 6], [10, 10, 11]]) {
      s.thing('ball', 8.9, 3, at, { t: 1673 });
    }
    s.pool(9, 371).run(150, 50);
    // two cold balls side by side: what one has taken is ice, and not the other one's
    s.begin(20, 16, 18, { ppc: 4 }).call('lay');
    for (const x of [8.4, 11.5]) s.thing('ball', 8.9, 1.5, [x, 8, 4], { t: 77 });
    s.pool(7, 274).run(90, 30);
    // a cold ball that is held grows no ice, however cold it is
    s.begin(20, 16, 18, { ppc: 4 }).call('lay').thing('ball', 8.9, 1.5, [10, 8, 6], { t: 40, c: 2000 });
    return s.call('drive', 1, 1, 0, 0, 0, 0, 0, 0).pool(7, 274).run(90, 30);
  }],

  planet: ['water that a pull to the middle holds, open on every side', (s) => {
    const n = 32, m = n / 2;
    s.begin(n, n, n, { closed: 0, ppc: 4 }).call('pull', m, m, m, 8, 60);
    rock(s, 0, [m, m, m], [0, 0, 0], 4).call('lay').fill(WATER, 0, 293, [ball([m, m, m], 8)]);
    s.thing('ball', 4, 1.6, [5, 8, 24], { v: [60, 30, -25] }).thing('ball', 8.9, 1, [m, m, 25], { t: 1500 });
    s.run(40, 20);
    // water and steam that leave through every side
    for (let a = 0; a < 3; a++) {
      for (const d of [-1, 1]) {
        const at = [m, m, m], v = [0, 0, 0]; at[a] += 11 * d; v[a] = 90 * d;
        s.call('pour', 30, ...at, 1.5, ...v, 300);
        const beside = (k) => at.map((x, b) => (b === a ? x : x - 1 + 0.4 * k));
        for (let k = 0; k < 6; k++) s.call('put', STEAM, 0, ...beside(k), ...v, 390);
      }
    }
    return s.run(60, 20);
  }],

  berg: ['a berg with a ball on it, in water near freezing', (s) => {
    s.begin(24, 24, 20, { ppc: 4 }).call('lay').fill(ICE, 41, 250, [box([12, 12, 8.5], [4.6, 4.6, 2.4], 0.5)]);
    return s.pool(9, 275).thing('ball', 8.9, 1, [12.6, 12, 13], { t: 200 }).run(120, 30);
  }],

  tap: ['water poured in and let out, and a torch', (s) => {
    s.begin(20, 16, 24).call('lay').thing('duck', 0.3, 2, [12, 8, 5], { c: 1700, e: 0.5, mu: 0.6 }).pool(4, 300);
    for (let f = 0; f < 40; f++) {
      s.call('pour', 60, 6, 6, 19, 1.6, 20, 5, -20, 330);
      if (f === 10) s.call('tool', 3, 15, 11, 5, 2.5, 3.9e7, 300, 1900, 0);
      if (f === 30) s.call('tool', 3, 0, 0, 0, 0, 0, 0, 0, 0);
      s.go(2);
      if (f % 20 === 19) s.say();
    }
    for (let k = 0; k < 2; k++) { for (let f = 0; f < 12; f++) s.call('drain', 80, 16, 12, 3, 3.5).go(2); s.say(); }
    return s;
  }],

  push: ['pushes on things and on ice, and a turned box', (s) => {
    s.begin(28, 20, 22, { ppc: 4 }).call('lay').fill(ICE, 30, 250, [box([8, 10, 9], [3.6, 5, 2.4], 0.3)]);
    // the ball is cold and inside the ice: the piece takes it. The second block stands on the floor
    s.thing('ball', 7.8, 1, [8, 10, 9], { t: 200, c: 450 }).fill(ICE, 31, 250, [box([22, 15, 3.6], [2, 2, 1.6], 0)]);
    s.call('anchor', 31, 1).pool(8, 276).thing('crate', 0.7, 1.5, [17, 7, 12], { t: 280, c: 1700 });
    // turned by a third of a turn about (1, 1, 1), and a bit more
    s.call('turn', 2, 0.6, 0.48, 0.48, 0.42332).run(24, 24);
    s.call('shove', 1, 8, 6, 10, 900, 2500, 400).call('shove', 2, 17, 7, 13.5, 600, -300, 500).run(20, 20);
    s.call('shove', 30, 10, 13, 9, -3000, 1200, 1500).call('shove', 31, 22, 15, 5, 5000, 0, 0);
    // on nobody, on the world, and on a thing that is held
    s.call('shove', 5, 9, 9, 9, 1e4, 0, 0).call('shove', 0, 9, 9, 9, 1e4, 0, 0);
    s.call('drive', 2, 1, -12, 3, 2, 0, 0, 2).call('shove', 2, 17, 7, 13.5, 1e4, 0, 0).run(20, 20);
    s.call('drive', 2, 0, -40, 0, 30, 3, 0, 0).run(40, 20).call('step', 0.008).call('step', 0.03).say();
    return s.lose(2).lose(9).call('anchor', 31, 0).run(24, 24);
  }],

  again: ['a wild world, and then another one begun after it', (s) => {
    // the first one leaves nothing as it found it
    s.begin(24, 24, 24, { closed: 21, ppc: 4 }).call('pull', 12, 12, 12, 5, 50);
    for (const [k, v] of [[0, 0.5], [13, 1500], [19, 5000], [24, 1.5], [5, 280]]) s.call('law', k, v);
    rock(s, 1, [18, 18, 6], [2, 2, 5], 0.5); rock(s, 0, [6, 18, 6], [0, 0, 0], 2.5).call('lay');
    s.call('part', 0, 0, ...ball([0, 0, 0], 0.8)).call('part', 1, 0, ...box([0, 0, 0], [0.7, 1, 1], 0.2));
    s.fill(ICE, 50, 230, [box([12, 12, 16], [5, 5, 1.6], 0)]).pool(10, 340);
    s.thing('ball', 8.9, 2, [12, 12, 21], { v: [0, 0, -120], t: 1400 }).thing('duck', 0.4, 2, [6, 6, 14], { t: 80 });
    for (const k of [0, 2]) s.call('tool', k, 7 + 3 * k, 12, 8, 2.5, -1e7, 200, 500, 50 + k);
    for (const k of [1, 3]) s.call('tool', k, 7 + 3 * k, 12, 8, 2.5, 1e7, 200, 500, 0);
    s.run(26, 13);
    // and the second one is as fresh as any
    s.begin(20, 16, 18).call('lay').fill(ICE, 27, 255, [box([6, 8, 6], [2.5, 3.5, 2], 0)]).pool(6, 285);
    s.thing('ball', 8.9, 1.3, [13, 8, 11], { t: 900 }).thing('crate', 0.5, 1.1, [6, 8, 11], { t: 260 });
    return s.run(60, 20);
  }],

  laws: ['another law: every number of it is changed', (s) => {
    const LAW = [0.9, 0.05, 40, 9, 0.4, 272, 371, 2100, 4000, 1900, 3.2e5, 2.1e6, 1.12, 900, 1000, 60, 310, 700, 3.5,
      9000, 0.6, 4.5, 1.6, 6e-6, 2.5, 8, 11, 8000, 3e5, 0.35, 20, 0.2, 0.25, 1.2e-8];
    s.begin(32, 16, 22, { ppc: 4 });
    LAW.forEach((v, k) => s.call('law', k, v));
    s.call('lay').fill(ICE, 33, 250, [box([10, 8, 9], [3.5, 3.5, 2.5], 0)]).pool(8, 300);
    s.fill(ICE, 34, 250, [box([24, 8, 11], [1.8, 1.8, 5], 0)]);
    s.thing('ball', 7.8, 1.4, [17, 8, 13], { v: [110, 0, -10], t: 1200 });
    s.thing('ball', 8.9, 1.2, [4.5, 8, 11], { t: 100 }).thing('duck', 0.3, 1.8, [15, 12, 11], { t: 600, c: 1700 });
    s.call('tool', 0, 16, 4, 7, 2, -9e6, 220, 240, 35).call('tool', 1, 28, 12, 6, 2, 3e7, 220, 700, 0);
    return s.run(100, 20);
  }],

  crowd: ['cells with far too much in them, and every speed over its bound', (s) => {
    s.begin(20, 16, 20).call('lay').pool(4, 290);
    // over 255 parcels of one piece in a cell, and a few of another in the same one
    const tight = (k) => [6.05 + 0.056 * (k % 16), 6.05 + 0.056 * (k >> 4), 6.5];
    for (let k = 0; k < 262; k++) s.call('put', ICE, 44, ...tight(k), 0, 0, 0, 250);
    for (let k = 0; k < 5; k++) s.call('put', ICE, 45, 6.1 + 0.18 * k, 6.5, 6.8, 0, 0, 0, 250);
    // steam so hot and so much of it that one cell cannot take all its heat at once
    const cloud = (k) => [14.1 + 0.1 * (k % 8), 8.1 + 0.15 * (k >> 3), 3.6];
    for (let k = 0; k < 48; k++) s.call('put', STEAM, 0, ...cloud(k), 0, 0, 0, 1900);
    // parcels, a thing and a spinning piece faster than anything goes
    for (let k = 0; k < 12; k++) s.call('put', WATER, 0, 4 + k, 12, 14, 900, 40 * k, 200, 300);
    s.thing('ball', 5, 1, [10, 8, 15], { v: [700, 100, -50], t: null });
    s.fill(ICE, 46, 250, [box([14, 8, 12], [2, 2, 1], 0)]).call('shove', 46, 16, 8, 12, 0, 9e4, 1e4);
    return s.run(60, 15);
  }],

  // found by a die among 800 worlds of rough play, and shrunk to what it takes
  shut: ['water that rock and ice shut in on every side, so that a solve has to know when to stop', (s) => {
    s.begin(20, 26, 22);
    rock(s, 2, [5.196, 25.733, 3], [1.64, 1.87252152, 1.97892427], 0);
    rock(s, 0, [14.4416599, 11.1382656, 16.1924801], [4, 3, 5], 3.16387248);
    rock(s, 1, [13.7252178, 15.4492636, 17.2741451], [4.24446774, 2.61224842, 5.65687943], 0.595790684);
    s.call('lay').call('part', 10, 0, ...ball([0.586646676, 0.777113855, -1], 0.358011663));
    s.call('part', 10, 1, ...box([-0.375688285, -0.123697311, -0.576955914], [0.562768698, 0.458399445, 0.481615424],
      0.0849856883));
    s.call('part', 10, 2, ...box([-0.0123641547, -0.115925275, 0.0502585135], [0.159187511, 0.765072286, 0.401834753],
      0.0293068588));
    const thing = (b, ...a) => { s.keep(s.who(b)); s.used.set(b, 0); return s.call('thing', ...a); };
    thing(1, 10, 1.28160906, 2, 326.321045, 311.365051, 140.81488, 288.491547, 100, 0.854603052, 0.800323188,
      11.2029142, 9.59361172, 11.2459726, -17.7215843, -0.863657057, -7.26766443);
    s.call('heat', 1, 601474944, 356, 1e4).call('turn', 1, -0.384861797, -0.753592014, 0.198579341, -0.458973229);
    s.call('part', 2, 0, ...SHAPES.plank.parts[0]);
    thing(2, 2, 2.05693793, 1, 7.2, 1.38166857, 9.8431978, 10.8341875, 113, 0, 0.788, 6.30548239, 12.3585758,
      8.74058056, 24, -26.1, 21.7679367);
    const ice = (label, t, a, b, r = 0) => s.fill(ICE, label, t, [box(a, b, r)]);
    ice(25, 267, [7.7, 12, 6.5], [5, 6, 3.6], 0.5); ice(28, 191, [11, 10, 11], [5, 3, 5.4]);
    ice(30, 202, [6.2, 7.5, 16], [4, 1.6, 6]); ice(31, 194, [15.96, 7, 17], [4.25, 3, 4]);
    s.call('anchor', 31, 1); ice(32, 207, [16, 5.7, 19], [3, 1.6, 5]); s.call('anchor', 32, 1);
    ice(33, 233, [10.88, 5.46, 15.4], [4.38, 3.14, 4], 0.5);
    thing(3, 0, 1.1848563, 1, 35.9103584, 20.2, 20.1929035, 20.1929035, 115, 0, 0.5, 10, 12, 11, 0, 0, 0);
    thing(4, 0, 0.8, 1, 8.59852791, 2.2042036, 2.2042036, 2.2, 52, 0, 0.5, 13, 12, 11, 0, 0, 0);
    ice(60, 206, [10, 12, 11], [6, 4.5, 3.5]);
    return s.run(20, 10);
  }],

  pile: ['more blows, meetings and things than there is room for', (s) => {
    s.begin(44, 28, 22);
    // sixteen floors at one height, so that what lies on them meets each of them; a seventeenth is refused
    for (let k = 0; k < 17; k++) rock(s, 2, [22, 14, 3 + 0.001 * k], [0, 0, 1], 0);
    s.call('lay');
    // eleven blocks of ice in the air, all struck at once: eight blows are kept, and they use up the names
    for (let k = 0; k < 11; k++) {
      s.fill(ICE, 25 + k, 250, [box([4.5 + 3.5 * k, 6, 12], [1.4, 1.6, 1.7], 0)]);
      s.thing('ball', 7.8, 1, [4.5 + 3.5 * k, 6, 16.07], { v: [0, 0, -100], t: null, e: 0.8 });
    }
    s.call('free').go(1).say().call('free').go(1).say().run(16, 8);
    // six rakes of eight boxes on the floors, seven crates, and no room for the eighth
    for (let k = 0; k < 6; k++) s.thing('comb', 0.8, 1.2, [6 + 6 * k, 20, 3.52], { t: null });
    for (let k = 0; k < 8; k++) s.thing('crate', 0.8, 0.9, [5 + 4 * k, 13, 6 + k], { t: 300 });
    s.go(1).say().lose(1).lose(12).lose(13).pool(7, 274);
    return s.thing('ball', 7.8, 1, [30, 24, 14], { v: [0, 0, -200], t: null }).run(12, 6);
  }],

  edge: ['odd spots: middles, names that are all in use, pieces and things that share ice, no parcel at all', (s) => {
    // with no pull a parcel rests in the very middle of a ball, two balls are at one spot, and a piece of ice is
    // struck so hard that it leaves the stretch at work in a step that names the pieces
    const none = { t: null }, s4 = { ppc: 4 };
    s.begin(24, 16, 24, s4).call('pull', 0, 0, 0, 0, 0).call('lay').thing('ball', 1, 2, [8, 8, 8], none);
    s.thing('ball', 1, 1.5, [16, 8, 8], none).thing('ball', 2, 1.5, [16, 8, 8], none);
    s.call('put', WATER, 0, 8, 8, 8, 0, 0, 0, 293).fill(ICE, 47, 250, [box([19, 12, 5], [1.5, 1.5, 1.5], 0)]).go(5);
    s.call('shove', 47, 19, 12, 5, 0, 0, 1e5).go(1).say().run(6, 6);
    // every name is in use: a blow finds none for its pieces, and neither does the ice that a cold ball grows
    s.begin(28, 16, 16, s4).call('lay').fill(ICE, 25, 250, [box([8, 8, 6], [3, 3, 2], 0)]);
    for (let k = 1; k < 39; k++) s.call('put', ICE, 25 + k, 3 + 0.55 * k, 13, 12, 0, 0, 0, 250);
    s.thing('ball', 7.8, 1, [8, 8, 9], { ...none, v: [0, 0, -250] }).thing('ball', 8.9, 1.2, [20, 7, 5], { t: 60 });
    for (let k = 0; k < 9; k++) s.call('put', WATER, 0, 19 + k % 3, 6 + (k - k % 3) / 3, 6.5, 0, 0, 0, 230);
    s.call('free').go(1).say().go(1).say().run(12, 6);
    // two cold balls side by side in one block, a third in a block that stands fast, and a wand whose piece takes
    // both blocks
    s.begin(28, 16, 16, s4).call('lay');
    for (const x of [6, 8, 16]) s.thing('ball', 7.8, 1, [x, 8, 5], { t: 200 });
    s.fill(ICE, 30, 250, [box([7, 8, 5], [3.5, 2.5, 2.5], 0)]);
    s.fill(ICE, 31, 250, [box([16, 8, 4.5], [2.5, 2.5, 2.5], 0)]);
    s.fill(ICE, 45, 250, [box([22, 8, 4.5], [2, 2.5, 2.5], 0)]).call('anchor', 31, 1);
    s.pool(4, 276).run(12, 12).call('shove', 3, 16, 8, 6, 1e4, 0, 1e4).call('shove', 1, 6, 8, 6, 900, 0, 1500);
    s.call('tool', 0, 18.5, 8, 5, 5, -5e6, 240, 240, 45).run(12, 6).call('tool', 0, 0, 0, 0, 0, 0, 0, 0, 0);
    s.run(12, 12);
    // no parcel at all, and no round allowed in either solve
    s.begin(12, 8, 12).call('law', 2, 0).call('law', 3, 0).call('lay').thing('ball', 2, 1, [6, 4, 8], { t: 900 });
    s.call('tool', 0, 6, 4, 4, 2, 1e6, 200, 400, 0).call('drain', 5, 6, 4, 4, 2);
    s.fill(WATER, 0, 293, [ball([1, 1, 1], 0.2)]).run(33, 33);
    // three parcels, the first and the last of them at a drain: it takes those two, and not the last one again from
    // the place where it lay before
    s.begin(12, 8, 12, s4).call('lay');
    for (const x of [6, 2.5, 6.5]) s.call('put', WATER, 0, x, 4, 4, 0, 0, 0, 293);
    s.call('drain', 9, 6, 4, 4, 2).run(2, 1);
    // a thing with a flat side, a turn that is none, a slope that faces along no axis, behind it a flat rock whose way
    // out is so long that a cell far from it has a face near it, and drains at the last parcels that were laid
    s.begin(20, 16, 16, s4); rock(s, 2, [17.5, 3, 3.5], [-0.48, 0.6, 0.64], 0); rock(s, 2, [10, 8, 2.95], [0, 0, 6], 0);
    s.call('lay').thing('flat', 1, 1, [15, 8, 8], { t: 500 }).call('drive', 1, 1, -2, 0, 0, 0, 0, 0);
    s.thing('plank', 0.6, 3, [7, 8, 9]).call('turn', 2, 1.3, 0, 0, 0.4).pool(8);
    s.call('drain', 100, 17, 13, 7.5, 2.5).call('drain', 100, 5, 13, 7.5, 2.5).run(6, 2);
    // a piece at a cold ball melts whole after the heat and before the parting
    s.begin(16, 16, 16).call('lay').thing('ball', 7.8, 1.2, [8, 8, 6], { t: 200 });
    s.fill(ICE, 40, 250, [ball([8, 8, 6], 2.2)]).go(4).call('tool', 0, 8, 8, 6, 4, 4e7, 200, 300, 0).run(2, 1);
    // four pillars of ice joined at three heights, the last one laid first: it is a long way to a part's first cell
    const pillar = (k) => box([3.5 + 4 * k, 4, 9], [0.5, 1, 7], 0);
    s.begin(20, 8, 24).call('lay').fill(ICE, 33, 250, [pillar(3)]);
    const bar = (k) => box([5.5 + 4 * k, 4, 14.5 - 3 * k], [2, 1, 0.5], 0);
    s.fill(ICE, 33, 250, [0, 1, 2].flatMap((k) => [pillar(k), bar(k)]));
    s.call('anchor', 33, 1).call('tool', 0, 3.5, 4, 3, 1, 4e7, 200, 300, 0).run(12, 6);
    // one parcel, made to boil by a torch and brought back by a cold ball in the same call, and one that freezes a
    // little too far from the ball to be its ice
    s.begin(12, 8, 12).call('pull', 0, 0, 0, 0, 0).call('lay').thing('ball', 7.8, 1.5, [6, 4, 6], { t: 80 });
    s.call('tool', 0, 6, 4, 7.9, 1, 5e5, 200, 400, 0).call('put', WATER, 0, 6, 4, 7.7, 0, 0, 0, 372);
    s.call('put', WATER, 0, 6, 4, 3.69, 0, 0, 0, 230).run(3, 1);
    // and one that a torch makes boil near a ball that holds no heat
    s.begin(12, 8, 12).call('pull', 0, 0, 0, 0, 0).call('lay').thing('ball', 2, 1.5, [6, 4, 6], none);
    s.call('tool', 0, 6, 4, 8.2, 1, 5e5, 200, 400, 0).call('put', WATER, 0, 6, 4, 8.2, 0, 0, 0, 372).run(3, 1);
    // of every sixteen parcels one alone is at a very hot ball, each time another one of them
    s.begin(16, 12, 16).call('pull', 0, 0, 0, 0, 0).call('law', 17, 160000).call('lay');
    s.thing('ball', 8.9, 2, [8, 6, 8], { t: 1500 }).call('drive', 1, 1, 0, 0, 0, 0, 0, 0);
    for (const [g, near] of [[8, 6, 10.3], [8, 6, 5.7], [10.3, 6, 8], [5.7, 6, 8]].entries()) {
      const far = (k) => [2.5 + 0.7 * k, 2.5 + 2 * (g % 2), g < 2 ? 2.6 : 11.6];
      for (let k = 0; k < 16; k++) s.call('put', WATER, 0, ...(k === 5 * g ? near : far(k)), 0, 0, 0, 372);
    }
    s.run(3, 1);
    // two blocks with one name and of one size that stand fast: the first of them keeps it, the other stands fast too.
    // Then the first is forgotten, and begins anew as a piece that is loose
    s.begin(16, 12, 12, s4).call('lay');
    s.fill(ICE, 40, 250, [5, 11].map((x) => box([x, 6, 3.5], [1.5, 1.5, 1.5], 0))).call('anchor', 40, 1).say();
    s.run(12, 6).lose(40).run(2, 1);
    // three posts of ice that stand fast, on feet of eleven, twelve and thirteen parcels, with three more a little
    // too high to count and colder than anything can be: the first post has too few and comes free. Loose ice beside a
    // ball that spins gets a name, and no spin
    s.begin(20, 12, 14, s4).call('lay').pool(4, 275);
    for (const n of [11, 12, 13]) {
      const x = 4 * n - 40.5, foot = (k) => [x - 0.75 + 0.5 * (k % 4), 5.25 + 0.5 * ((k - k % 4) / 4)];
      s.fill(ICE, 40 + n, 250, [box([x, 6, 6], [1, 1, 2.9], 0)]);
      for (let k = 0; k < n + 3; k++) {
        s.call('put', ICE, 40 + n, ...foot(k), k < n ? 2.7 : 2.9, 0, 0, 0, k < n ? 250 : 5);
      }
      s.call('anchor', 40 + n, 1);
    }
    s.thing('ball', 2, 1, [16, 6, 9], none).call('shove', 1, 16, 7, 9, 90, 0, 0);
    s.fill(ICE, 0, 250, [box([16, 6, 5], [1.5, 1.5, 1.5], 0)]).run(6, 6);
    // five balls in blocks of ice. Ice takes hold of one that is colder than it melts at, and lets go of it three
    // kelvin above that: the first is half a kelvin under the mark, the second half a kelvin over it, and the others
    // are warmed when they are held
    s.begin(40, 12, 12, s4).call('lay');
    const over = [-0.5, 0.5, 2, 2.9, 3.5].map((k) => 273.15 + k), spot = (k) => [5.5 + 6.5 * k, 6, 5];
    over.forEach((t, k) => s.thing('ball', 2, 1, spot(k), { t: k < 2 ? t : 250, c: 1e5 }));
    over.forEach((_, k) => s.fill(ICE, 30 + k, 250, [box(spot(k), [2, 2, 2], 0)]));
    s.go(6).say(); over.forEach((t, k) => (k < 2 ? s : s.call('heat', k + 1, s.used.get(k + 1), t, 0))); s.go(6).say();
    // three rakes of ice, eighteen teeth each, over four small rocks, four balls that are held and four posts of ice:
    // of every four parcels in a row at most one touches something, and each of the four has its turn
    const tooth = (n, z) => [4.5 + 4 * (n % 9), 4.5 + 4 * ((n - n % 9) / 9), z], hit = [0, 5, 10, 15];
    s.begin(40, 28, 12, s4); for (const n of hit) rock(s, 0, tooth(n, 5), [0, 0, 0], 0.5);
    s.call('lay');
    for (const n of hit) s.thing('ball', 2, 0.5, tooth(n + 20, 5), none).call('drive', n / 5 + 1, 1, 0, 0, 0, 0, 0, 0);
    for (let n = 0; n < 54; n++) s.call('put', ICE, 61 + (n - n % 18) / 18, ...tooth(n, 5.9), 0, 0, 0, 250);
    for (const n of hit) {
      s.fill(ICE, 40 + n, 250, [box(tooth(n + 36, 4), [0.5, 0.5, 2], 0)]).call('anchor', 40 + n, 1);
    }
    for (let k = 0; k < 3; k++) s.fill(ICE, 61 + k, 250, [box([20.5, 6.5 + 8 * k, 6.5], [16.5, 2.5, 0.5], 0)]);
    s.run(9, 3);
    // each side closed in one world and open in the other, with steam, water and ice on their way to it
    for (const closed of [21, 42]) {
      s.begin(16, 12, 12, { closed }).call('pull', 0, 0, 0, 0, 0).call('lay');
      for (const [a, top] of [16, 12, 12].entries()) {
        for (const [x, v] of [[3, -90], [top - 3, 90]]) {
          const at = (d) => [8 + d, 6 + d, 6 + d].map((y, b) => (b === a ? x : y));
          const way = [0, 1, 2].map((b) => (b === a ? v : 0));
          s.call('put', STEAM, 0, ...at(0), ...way, 400).call('put', WATER, 0, ...at(-1.5), ...way, 293);
          s.call('put', ICE, 30 + 2 * a + (v > 0), ...at(1.5), ...way, 250);
        }
      }
      s.run(3, 3);
    }
    // two blocks laid at once, and then loose ice of which a twentieth is water yet: it gets a name. The blocks are
    // struck so hard that they leave the stretch at work in the step that names the pieces
    s.begin(16, 12, 16, s4).call('pull', 0, 0, 0, 0, 0).call('lay');
    s.fill(ICE, 40, 250, [box([5, 6, 4], [1, 1, 1], 0), box([11, 6, 4], [1, 1, 1], 0)]);
    s.fill(ICE, 0, 273.1, [box([8, 3.5, 4], [1, 1, 1], 0)]).call('law', 10, 350000);
    s.go(5).call('shove', 40, 8, 6, 4, 0, 0, 1e5).go(1).say();
    // a blow breaks a piece of sixty-four parcels, and none of sixty-three: a grain of rock is in the place of one
    s.begin(24, 12, 12).call('pull', 0, 0, 0, 0, 0); rock(s, 0, [16.25, 5.25, 4.25], [0, 0, 0], 0.1); s.call('lay');
    for (const x of [7, 17]) {
      s.fill(ICE, 33 + x, 250, [box([x, 6, 5], [1, 1, 1], 0)]);
      s.thing('ball', 7.8, 1, [x, 6, 8], { ...none, v: [0, 0, -118] });
    }
    s.run(3, 1);
    // more parcels of one piece in a cell than the cell can count
    s.begin(12, 8, 8).call('pull', 0, 0, 0, 0, 0).call('lay').brush(box([5.5, 4.5, 4.5], [0.5, 0.5, 0.5], 0));
    for (let k = 0; k < 34; k++) s.call('fill', ICE, 40, 250, 0);
    s.run(2, 1);
    // a pull of minus nothing along x and y, and a few parcels that fall past two slabs: the speeds beside them are
    // nothing, some with a minus, and a mean of them has its minus only where all of them have it
    s.begin(16, 12, 12).call('pull', -0, -0, -98, 0, 0);
    for (const y of [6.5, 5.5]) rock(s, 1, [8, y, 6], [6, 0.5, 6], 0);
    s.call('lay');
    for (const at of [[10.4, 5.5, 3.2], [11.5, 8, 3.8], [11.5, 6.5, 4.5], [9.2, 6.2, 4.6], [4.5, 5.5, 4.9],
      [11.5, 4.9, 5.2], [9.2, 4.6, 5.3], [4.5, 4, 5.6], [2.1, 3.7, 5.7], [10.4, 7.1, 5.9], [5.6, 6.5, 6.2]]) {
      s.call('put', WATER, 0, ...at, 0, 0, 0, 293);
    }
    return s.run(3, 1);
  }],

  rare: ['what hardly ever happens, each in a world of its own', (s) => {
    const none = { t: null };
    // thirteen things on one spot, and one parcel of water: what a call leaves in the working room
    s.begin(16, 12, 12); for (let k = 0; k < 13; k++) s.thing('ball', 0.24, 1, [8, 6, 9], none);
    s.call('put', WATER, 0, 8, 6, 3, 0, 0, 0, 293).run(1, 1);
    // a ball that is wet flies out by an open side
    s.begin(16, 12, 12, { closed: 0 }).pool(12).thing('ball', 24, 1, [2, 6, 6], { ...none, v: [-290, 0, 0] }).run(2, 1);
    // a loose piece that turns takes over one that stands fast, by the name of a cold spot, and comes apart
    s.begin(20, 12, 12).call('pull', 0, 0, 0, 0, 0).fill(ICE, 26, 260, [box([5, 6, 6], [1, 1, 1], 0)]);
    s.fill(ICE, 25, 260, [box([14, 6, 4], [2, 2, 2], 0)]).call('anchor', 25, 1).go(1);
    s.call('shove', 26, 5, 7, 6, 40, 0, 0).call('tool', 0, 14, 6, 4, 2, -1, 200, 300, 26).run(5, 1);
    // water leaves by an open side in the step in which a blow breaks the ice
    s.begin(28, 12, 12, { closed: 61 }).call('put', WATER, 0, 20, 3, 8, 120, 0, 0, 293);
    s.call('put', WATER, 0, 12, 3, 8, 0, 0, 0, 293).fill(ICE, 25, 260, [box([8, 6, 4], [2, 2, 2], 0)]);
    s.thing('ball', 1200, 1, [8, 6, 7.5], { ...none, v: [0, 0, -30], e: 0, mu: 1 }).run(3, 1);
    // a dry world, and a thing in it
    s.begin(36, 12, 12).thing('ball', 3, 2, [30, 6, 6], none).run(1, 1);
    // water that boils is let out to the last parcel
    s.begin(12, 12, 12).call('put', WATER, 0, 6, 6, 3, 0, 0, 0, 372).call('tool', 0, 6, 6, 3, 6, 9e6, 20, 1200, 0);
    s.run(1, 1).call('drain', 9, 6, 6, 3, 6).run(2, 1);
    // water where water is, and ice that finds no room: it has no parcel, and its piece is not there
    s.begin(16, 12, 12).fill(WATER, 0, 293, [box([8, 6, 4], [4, 2, 2], 0)]);
    s.fill(WATER, 0, 293, [box([8, 6, 4], [4, 2, 2], 0)]).fill(ICE, 30, 260, [box([1, 6, 6], [0.5, 1, 1], 0)]).say();
    // a planet whose middle is on no line of the grid
    s.begin(16, 16, 16, { closed: 0 }).call('pull', 8.2, 7.6, 8.1, 3, 98).call('lay');
    s.fill(WATER, 0, 293, [ball([8.2, 7.6, 8.1], 2.5)]).run(2, 1);
    // a thing whose way out is three times too long, and one that has no part
    s.begin(28, 12, 12).pool(8).thing('steep', 1, 1, [16, 6, 6], none).thing('none', 1, 1, [6, 6, 8], none).run(2, 1);
    // one hot parcel among six cold ones that take its heat faster than a cell can give it
    s.begin(12, 12, 12).call('pull', 0, 0, 0, 0, 0).call('law', 13, 1e9);
    for (const [x, y, z] of [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      s.call('put', WATER, 0, 6.5 + x, 6.5 + y, 6.5 + z, 0, 0, 0, x || y || z ? 280 : 360);
    }
    return s.run(2, 1);
  }],

  seldom: ['what is rarer still, each in a world of its own', (s) => {
    const none = { t: null }, still = () => s.call('pull', 0, 0, 0, 0, 0);
    // ice in two corners of the room, beside shapes that are full of numbers: a side of the room is no thing
    s.begin(16, 14, 14); still();
    for (let k = 2; k < 15; k++) for (let j = 0; j < 8; j++) s.call('part', k, j, 1, 1, 2, 3, 4, 5, 6, 7);
    s.fill(ICE, 25, 260, [box([4, 4, 4], [1.5, 1.5, 1.5], 0)]);
    s.fill(ICE, 26, 260, [box([12, 10, 10], [1.5, 1.5, 1.5], 0)]).go(1);
    s.call('shove', 25, 4, 4, 4, -900, -800, -700).call('shove', 26, 12, 10, 10, 900, 800, 700).run(4, 1);
    // no round is allowed and there is no water: what the last solve left over stands
    s.begin(12, 12, 12).pool(5).go(2).call('law', 2, 0).call('drain', 9999, 6, 6, 4, 20).run(2, 1);
    // the hardest blow there is, on a wide plate: ten starts, and ice that lies nearest to the last of them
    s.begin(52, 52, 18, { ppc: 4 }); still(); s.fill(ICE, 25, 260, [box([26, 26, 5], [22, 22, 1], 0)]);
    s.thing('ball', 19, 2.5, [26, 26, 9], { ...none, v: [0, 0, -120] }).run(3, 3);
    // one parcel beside a hot thing is over the boil, and it is not the first
    s.begin(16, 12, 12); still(); s.call('put', WATER, 0, 3, 3, 3, 0, 0, 0, 290);
    s.thing('ball', 8.9, 1, [8, 6, 6], { t: 2500 }).call('put', WATER, 0, 9.3, 6, 6, 0, 0, 0, 373.1).run(3, 1);
    // no name is free, and a parcel freezes at the skins of two cold things: one of them is held by a piece
    s.begin(28, 14, 14, { ppc: 4 }); still();
    for (let k = 0; k < 38; k++) {
      s.fill(ICE, 26 + k, 260, [box([3.5 + 2 * (k % 10), 3.5 + 2 * Math.floor(k / 10), 9.5], [0.5, 0.5, 1.5], 0)]);
    }
    s.thing('ball', 2, 1, [8, 6, 4.5], { t: 200 }).call('put', WATER, 0, 6.6, 6, 4.5, 0, 0, 0, 250).go(1);
    s.thing('ball', 2, 1, [10.6, 6, 4.5], { t: 200 }).go(1).call('put', WATER, 0, 9.3, 6, 4.5, 0, 0, 0, 250);
    s.run(1, 1);
    // steam leaves in the step in which a cold parcel freezes: what stands past the last one freezes on to nothing
    s.begin(12, 12, 12); still(); s.fill(ICE, 25, 260, [box([6, 6, 6], [1.5, 1.5, 1.5], 0)]).call('anchor', 25, 1);
    s.call('put', STEAM, 0, 3, 3, 9.95, 0, 0, 60, 400).call('put', WATER, 0, 8, 6.5, 6.5, 0, 0, 0, 250).run(1, 1);
    // a comb of 18 teeth, each joined to the next, the last pair lowest, and laid from the last one on: a long way from
    // a cell to the head of its part. One parcel lies in a cell, and two in those of the last tooth but one
    s.begin(44, 8, 23, { ppc: 4 }); still();
    for (let k = 17; k >= 0; k--) {
      const high = k === 17 ? 0.5 : (18 - k) / 2, two = k === 16 ? 0.25 : 0;
      s.fill(ICE, 25, 260, [box([3.25 + 2 * k + two, 4.25, 2 + high], [0.1 + two, 0.1, high], 0)]);
    }
    for (let k = 16; k >= 0; k--) s.fill(ICE, 25, 260, [box([4.25 + 2 * k, 4.25, 19.5 - k], [0.1, 0.1, 0.5], 0)]);
    s.run(6, 6);
    // two pieces that fly farther in a step than their rows are at work, just when the pieces are named
    s.begin(48, 12, 14); still(); s.fill(ICE, 25, 260, [box([7, 6, 4], [2, 1, 1], 0)]);
    s.fill(ICE, 26, 260, [box([38, 6, 9], [2, 1, 1], 0)]).go(5);
    s.call('shove', 25, 7, 6, 4, 4600, 0, 0).call('shove', 26, 38, 6, 9, -4600, 0, 0).run(1, 1);
    // a loose piece that lies on the floor goes over to a cold spot's own: both are as loose as before
    s.begin(16, 12, 12).fill(ICE, 25, 260, [box([6, 6, 3], [2, 2, 1], 0)]);
    s.fill(ICE, 26, 260, [box([11, 6, 3], [1, 2, 1], 0)]).call('tool', 0, 6, 6, 3, 3, -1, 200, 300, 26).run(6, 6);
    // steam where the pull goes to a middle whose size is under nothing
    s.begin(12, 12, 12, { closed: 0 }).call('pull', 6.2, 5.9, 6.1, -3, 98).call('lay');
    s.call('put', STEAM, 0, 8, 6, 6, 0, 0, 0, 400).call('put', STEAM, 0, 3, 3, 9, 0, 0, 0, 400).run(2, 1);
    // a thing whose heat for a kelvin is under nothing: it trades none, and nothing freezes on to it
    s.begin(12, 12, 12); still(); s.thing('ball', 2, 1, [6, 6, 6], none).call('heat', 1, -1e6, 200, 10);
    s.call('put', WATER, 0, 7.3, 6, 6, 0, 0, 0, 250).run(2, 1);
    // a thing turned by four numbers whose length is not one
    s.begin(16, 12, 12).pool(8).thing('crate', 0.6, 1.2, [7, 6, 7], none).call('turn', 1, 0, 0.5, 0.5, 0.5);
    s.run(2, 1);
    // a crate that is held in water with the speed of a nothing with a minus, and in it eight parcels that go every way
    s.begin(16, 12, 12); still(); s.fill(WATER, 0, 293, [box([8, 6, 4.5], [6, 4, 2.5], 0)], 0);
    s.thing('crate', 1, 2, [7, 6, 5], none).call('drive', 1, 1, -0, -0, -0, 0, 0, 0);
    for (let k = 0; k < 8; k++) {
      const at = [7 + (k % 2), 6 + (Math.floor(k / 2) % 2), 5 + Math.floor(k / 4)];
      s.call('put', WATER, 0, ...at, ...[0, 5, 10].map((a) => ((2 * k + a) % 7) - 4), 293);
    }
    s.run(2, 1);
    // a ball with no mass and one with a mass under nothing: nothing pushes them, the water and a shove neither
    s.begin(16, 12, 12).pool(8).thing('ball', 0, 1.2, [5.5, 6, 6], none);
    s.thing('ball', -1, 1.2, [10.5, 6, 6], { ...none, v: [-3, 0, 1] }).call('shove', 1, 5, 6, 6, 900, 0, 0);
    s.run(3, 1);
    // a ball leaves an open world by its corner, where the places of the things that are not there lie
    s.begin(12, 12, 12, { closed: 0 }); still();
    s.thing('ball', 1, 1, [2.5, 2.5, 2.5], { ...none, v: [-60, -50, -40] });
    return s.run(6, 1);
  }],

  full: ['as many parcels and covered faces as there is room for, and the largest grids', (s) => {
    s.begin(32, 32, 20).call('lay').fill(ICE, 25, 260, [box([16, 16, 9.5], [14, 14, 7.5], 0)]).pool(18, 280);
    s.call('put', WATER, 0, 16, 16, 17.9, 0, 0, 0, 280).call('pour', 9, 16, 16, 17, 0.5, 0, 0, 0, 280);
    s.run(4, 2).call('drain', 500, 16, 16, 17, 4).call('pour', 9, 16, 16, 17.4, 0.4, 0, 0, 0, 280).run(2, 2);
    // a ball and six walls with water between them cover more faces than there is room for, and the list is full in
    // the midst of four cells
    s.begin(32, 28, 28, { ppc: 4 }).call('lay').thing('ball', 1, 1, [28.3, 14.2, 14.4], { t: null });
    for (let k = 0; k < 6; k++) {
      s.thing('wall', 1, 1, [4.5 + 4 * k, 14, 14], { t: null }).call('drive', k + 2, 1, 0, 0, 0, 0, 0, 0);
    }
    s.pool(26).run(3, 1);
    // the widest one and the one with the most rows, with something in the far corners
    s.begin(128, 48, 32, { ppc: 4 }).call('lay').pool(5, 293, 0, 6).pool(5, 293, 122, 128);
    s.fill(ICE, 63, 250, [box([123.5, 43.5, 18], [2.5, 2.5, 2], 0)]);
    s.thing('ball', 3, 1.5, [124, 44, 25], { v: [30, 30, 0], t: 700 });
    s.call('put', STEAM, 0, 125.9, 45.9, 29.9, 0, 0, 0, 400).run(33, 11).begin(8, 128, 128, { ppc: 4 }).call('lay');
    s.pool(4).fill(ICE, 62, 250, [box([4, 124, 110], [2, 2, 2], 0)]);
    s.thing('ball', 3, 1.2, [4, 124, 124], { v: [0, 30, 30], t: 700 });
    return s.call('put', WATER, 0, 5.9, 125.9, 125.9, 0, 0, 0, 300).run(33, 11);
  }],
};

// ---- rough play ---------------------------------------------------------------------------------------------------
// A die that is the same everywhere: a shift register of 32 bits.
class Die {
  constructor(seed) {
    this.x = (Math.imul(seed, 0x9e3779b1) ^ 0x2f6b1d35) | 1;
    for (let k = 0; k < 12; k++) this.u();
  }

  u() { let x = this.x; x ^= x << 13; x ^= x >>> 17; x ^= x << 5; this.x = x; return (x >>> 8) / 16777216; }

  r(a, b) { return a + (b - a) * this.u(); }

  n(k) { return Math.min(Math.floor(this.u() * k), k - 1); }

  of(v) { return v[this.n(v.length)]; }

  at(lo, hi) { return lo.map((a, k) => this.r(a, hi[k])); }

  any(most) { return [this.r(-most, most), this.r(-most, most), this.r(-most, most)]; }
}
// A world and calls by a die, harder than any player: things thrown at the speed limit, pushed through walls, heated
// to 3000 K and lost; ice named at random, let go and frozen again; the pull and the law changed in the middle.
export function rough(seed, steps = 120, every = 30) {
  const d = new Die(seed), s = new Script(1);
  const n = [4 * (4 + d.n(7)), 12 + d.n(22), 13 + d.n(22)], ppc = d.of([4, 8]), top = n.map((x) => x - 2.2);
  const low = [2.2, 2.2, 2.2], round = d.n(4) === 0;
  s.begin(...n, { closed: d.n(3) ? 63 : d.n(64), ppc });
  if (round) s.call('pull', n[0] / 2, n[1] / 2, n[2] / 2, d.r(4, 9), d.r(10, 90));
  else if (d.n(3) === 0) s.call('pull', d.r(-60, 60), d.r(-60, 60), d.r(-120, 30), 0, 0);
  if (d.n(3) === 0) s.call('law', d.of([0, 4, 12, 19, 20, 22, 24, 30]), d.r(0.1, 2));
  const solid = () => {
    const k = d.n(3), a = d.at([2, 2, 0], [n[0], n[1], n[2] * 0.6]);
    if (k === 2) a[2] = 2.5;
    rock(s, k, a, k === 2 ? [0, 0, 1] : d.at([1.5, 1.5, 1.5], [5, 5, 5]), k === 0 ? d.r(1.5, 5) : d.r(0, 1.2));
  };
  const thing = (v) => {
    const shape = d.of(['ball', 'ball', 'crate', 'crate', 'plank', 'boat', 'duck', 'comb']);
    const size = d.r(0.6, 2.6) * (shape === 'plank' || shape === 'boat' ? 1.6 : 1);
    s.thing(shape, d.of([0.05, 0.3, 0.9, 2.7, 8.9, 19.3]), size, d.at([4, 4, 4], n.map((x) => x - 4)), { v: d.any(v),
      t: d.n(4) ? d.of([20, 77, 250, 300, 900, 1600]) : null, c: d.of([130, 500, 1700]), e: d.r(0, 0.9),
      mu: d.r(0, 0.9), air: d.r(0, 3) });
  };
  for (let k = d.n(4); k > 0; k--) solid();
  s.call('lay');
  for (let k = d.n(9); k > 0; k--) thing(90);
  const lump = () => {
    const a = d.at([4, 4, 4], n.map((x) => x - 4)), r = d.r(1, 4), l = 25 + d.n(39);
    s.fill(ICE, l, d.r(60, 273), [d.n(2) ? ball(a, r) : box(a, d.at([1, 1, 1], [6, 6, 5]), 0.3)]);
    if (d.n(3) === 0) s.call('anchor', l, 1);
  };
  for (let k = d.n(4); k > 0; k--) lump();
  s.pool(2 + n[2] * d.r(0, 0.6), d.r(274, 372));
  const some = () => (s.used.size && d.n(8) ? d.of([...s.used.keys()]) : 1 + d.n(24));
  for (let f = 1; f <= steps; f++) {
    const act = d.n(20), b = some(), hot = d.n(2);
    if (act === 0) s.call('drive', b, 1, ...d.any(300), d.r(-60, 60), 0, d.r(-60, 60));
    else if (act === 1) s.call('drive', b, 0, ...d.any(300), ...d.any(60));
    else if (act < 4) {
      s.call('tool', d.n(4), ...d.at([0, 0, 0], n), d.r(0, 6), (hot ? 1 : -1) * d.r(1e5, 5e7), d.r(20, 250),
        d.r(300, 3000), d.n(2) ? 0 : 25 + d.n(39));
    } else if (act === 4) {
      s.call('pour', 1 + d.n(300), ...d.at([2, 2, 2], n), d.r(0.5, 3), ...d.any(200), d.r(274, 370));
    } else if (act === 5) s.call('drain', 1 + d.n(300), ...d.at([2, 2, 2], n), d.r(1, 5));
    else if (act === 6) s.lose(b);
    else if (act === 7) s.call('anchor', 25 + d.n(39), d.n(2));
    else if (act === 8 && s.used.has(b)) s.call('heat', b, s.used.get(b), d.r(20, 3000), d.r(0, 1e5));
    else if (act === 9) {
      s.call('shove', b, ...d.at(low, top), ...d.any(200 * (s.used.get(b) ?? 1e6) / (ppc * 128000)));
    } else if (act === 10) s.call('shove', 25 + d.n(39), ...d.at(low, top), ...d.any(d.r(10, 1e4)));
    else if (act === 11) thing(300);
    else if (act === 12) {
      const kind = 1 + d.n(3), at = d.at(low, top), l = kind === ICE && d.n(2) ? 25 + d.n(39) : 0;
      for (let k = 1 + d.n(9); k > 0; k--) {
        s.call('put', kind, l, ...at.map((x) => x + d.r(-0.5, 0.5)), ...d.any(200), d.r(20, 2200));
      }
    } else if (act === 13 && d.n(3) === 0) lump();
    else if (act === 14 && s.used.has(b)) {
      const q = [d.r(0.1, 1), ...d.any(1)], [a, i, j, k] = q.map((x) => x * x), l = Math.sqrt((a + i) + (j + k));
      s.call('turn', b, ...q.map((x) => x / l));
    } else if (act === 15 && !round && d.n(4) === 0) s.call('pull', ...d.any(120), 0, 0);
    s.go(1);
    if (f % every === 0) s.say();
  }
  return s.lines.join('\n') + '\n';
}
// the seeds of rough play that are pinned: small worlds, and what the named ones do not meet
const ROUGH = [1, 31];

// ---- the list -----------------------------------------------------------------------------------------------------
// The steps that are made call by call. Counted from 0 they are 29, 30 and 31 of every world: in the first the pieces
// of ice are named, in the second heat moves, and in the third the parcels are put in order. In a world that ends
// before, they are its last three.
const CALLED = 3;
const count = (line) => (line.startsWith('go ') ? Number(line.slice(3)) : line.startsWith('step ') ? 1 : 0);
function marked(lines) {
  const out = [], starts = [];
  for (const l of lines) if (l.startsWith('begin ')) starts.push(0); else starts[starts.length - 1] += count(l);
  let at = 0, start = 0;
  for (const l of lines) {
    if (l.startsWith('begin ')) { at = 0; start = Math.max(0, Math.min(29, starts.shift() - CALLED)); }
    const n = count(l), before = start - at;
    if (n === 0 || before < 0 || before >= n) out.push(l);
    else out.push(...(before ? [`go ${before}`] : []), `say calls ${CALLED}`, n > 1 ? `go ${n - before}` : l);
    at += n;
  }
  return `${out.join('\n')}\n`;
}
export const ABOUT = Object.fromEntries(Object.entries(WORLDS).map(([name, [about]]) => [name, about]));
/// Every script by its name.
export const SCRIPTS = Object.fromEntries([
  ...[1, 2].flatMap((seed) => Object.entries(WORLDS).map(([name, [, make]]) => (
    [`${name}.${seed}`, marked(make(new Script(seed)).lines)]))),
  ...ROUGH.map((seed) => [`rough.${seed}`, marked(rough(seed).trim().split('\n'))]),
]);
/// The print that the pin writer reads: each script behind a line with its name.
export const print = () => [
  '# The scripts of kernel S8a, printed by scripts8a.mjs, where they are made: node scripts8a.mjs --write\n',
  ...Object.entries(SCRIPTS).map(([name, text]) => `script ${name}\n${text}`)].join('');

// ---- how a module plays them --------------------------------------------------------------------------------------
const sha = (b) => createHash('sha256').update(b).digest('hex');
const ARRAY = Object.fromEntries(ARRAYS.map((a) => [a.name, a]));
const COUNTS = Object.fromEntries(NUMBERS.map(([name, , , k]) => [name, k]));
export const open = (module) => new WebAssembly.Instance(module, {}).exports;
/// How many entries an array has now.
export function entries(X, { count: c }) {
  if (typeof c === 'number') return c;
  return c === 'nr' ? X.w_num(COUNTS.ny) * X.w_num(COUNTS.nz) : X.w_num(COUNTS[c]);
}
/// The bytes of an array, read where the module says that it stands: a view, until the next call.
export function bytes(X, name) {
  const a = ARRAY[name];
  return new Uint8Array(X.memory.buffer, X.w_at(a.at) >>> 0, a.size * entries(X, a));
}
/// The state that a pin holds, in the order of the referee's `Splash::bytes`: the parcels, the movers, the heat in
/// the cells, the books and the die. As SHA-256.
export function state(X) {
  const h = createHash('sha256');
  for (const name of ['px', 'pv', 'ph', 'pt', 'pk', 'pl', 'mv', 'hq', 'books']) h.update(bytes(X, name));
  return h.update(new Uint8Array(new Uint32Array([X.w_num(COUNTS.rng)]).buffer)).digest('hex');
}
/// What the picture reads of the parcels, as SHA-256.
export function look(X) {
  const n = X.w_look();
  return sha(new Uint8Array(X.memory.buffer, X.w_at(ARRAY.look.at) >>> 0, 8 * n));
}
export function f32(x) {
  const d = new DataView(new ArrayBuffer(4)); d.setFloat32(0, x);
  return `0x${d.getUint32(0).toString(16).padStart(8, '0')}`;
}
/// The numbers of a record, by name.
export const FIELDS = ['frame', 'parcels', 'ice', 'steam', 'owed', 'rounds', 'rounds_volume', 'cells', 'faces',
  'meetings', 'pieces', 'fastest', 'state', 'look'];
export function record(X) {
  const w = (name) => X.w_num(COUNTS[name]), mv = new Int32Array(X.memory.buffer, X.w_at(ARRAY.mv.at) >>> 0, 64 * 96);
  let pieces = 0; for (let b = 25; b < 64; b++) if (mv[96 * b + 56] !== 0) pieces++;
  return [w('frame'), w('n'), w('nice'), w('nsteam'), Number(X.w_owed()), w('it'), w('itv'), w('cells'), w('njv'),
    w('nhits'), pieces, f32(w('vmax')), state(X), look(X)];
}
/// Every array that is held after each call: all but the picture's and the working room, the pressure's (`r z s q`)
/// and the meetings' (`pairs`).
const LOOSE = ['look', 'r', 'z', 's', 'q', 'pairs'];
export const HELD = ARRAYS.filter((a) => a.at >= 0 && !LOOSE.includes(a.name)).map((a) => a.name);
/// One step made call by call. A call's digest is over all that it changed: the numbers of `w_num`, then the arrays
/// in the order of `names`, each behind its name. The first 16 digits of a SHA-256.
export function byCalls(X, names, dt = DT) {
  const all = () => [['numbers', new Uint8Array(Float64Array.from({ length: 39 }, (_, k) => X.w_num(k)).buffer)],
    ...names.map((n) => [n, bytes(X, n)])];
  const was = new Map(all().map(([n, b]) => [n, Buffer.from(b)]));
  return Array.from({ length: 18 }, (_, k) => {
    X.w_call(k, dt);
    const h = createHash('sha256');
    for (const [n, b] of all()) if (!was.get(n).equals(b)) { was.set(n, Buffer.from(b)); h.update(n).update(b); }
    return h.digest('hex').slice(0, 16);
  });
}
/// Plays a script on a module's exports. `say(record number)` is called at every record, `gives(line, number)` at
/// every call that gives something, `step(X, dt)` makes a step, and `called(X, dt)` one that is to be made call by
/// call.
export function play(X, text, on = {}) {
  const { say = () => {}, gives = () => {}, step = (Y, dt) => Y.w_step(dt), called = step } = on;
  let records = 0, by = 0;
  const go = (dt) => { if (by > 0) { by--; called(X, dt); } else step(X, dt); };
  for (const line of text.split('\n')) {
    const [name, ...rest] = line.split(' '), a = rest.map(Number);
    if (!name || name[0] === '#') continue;
    if (name === 'say') {
      if (rest[0] === 'calls') by = a[1]; else say(records++);
    } else if (name === 'go') {
      for (let k = 0; k < a[0]; k++) go(DT);
    } else if (name === 'step') go(a[0]); else {
      const f = X[`w_${name}`];
      if (!f) throw new Error(`${line}: there is no w_${name}`);
      if (f.length !== a.length) throw new Error(`${line}: w_${name} takes ${f.length} numbers`);
      const got = f(...a);
      if (got !== undefined) gives(line, got);
    }
  }
}

// ---- by itself ----------------------------------------------------------------------------------------------------
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [word, name] = process.argv.slice(2), file = join(dirname(fileURLToPath(import.meta.url)), 'scripts8a.txt');
  if (word === '--print' && SCRIPTS[name]) process.stdout.write(SCRIPTS[name]);
  else if (word === '--write' && name === undefined) {
    writeFileSync(file, print());
    const n = Object.keys(SCRIPTS).length;
    console.log(`scripts8a: wrote ${n} scripts to scripts8a.txt, ${readFileSync(file).length} bytes`);
  } else if (word === undefined) {
    for (const [n, text] of Object.entries(SCRIPTS)) {
      const lines = text.trim().split('\n'), steps = lines.reduce((k, l) => k + count(l), 0);
      const says = lines.filter((l) => l === 'say').length, about = ABOUT[n.split('.')[0]] ?? 'rough play by a die';
      console.log(`${n.padEnd(10)} ${String(steps).padStart(4)} steps, ${says} records: ${about}`);
    }
  } else { console.log('scripts8a: no such word or script (none, --print NAME or --write)'); process.exit(2); }
}
