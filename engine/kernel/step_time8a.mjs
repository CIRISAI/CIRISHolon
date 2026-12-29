// The cost of a step of the splash, call by call, on four worlds that a phone holds (briefs/SPLASH.md).
// usage: node step_time8a.mjs [kernel_s8a.wasm] [other.wasm] [--runs n]
// Each world is begun and walked until it is busy, and its memory is kept. From there 32 steps are made in each of n
// runs (5), always from the memory that was kept, so that every run makes the same steps: one of them puts the
// parcels in order, five or six name the pieces of ice, and every second one moves the heat. A call's time is its
// shortest over the runs, step by step, so that a host that pauses the process does not add to it. The table holds
// the means over the 32 steps, in milliseconds a step.
// With a second module, the referee's own WebAssembly build or an older kernel, the two take turns. Each place then
// holds both times, and the line `share` the first one's share of the second one's.
// The last line is P9 of the brief: a step of the pool against its bar. The program ends red where the bar is missed.
// It is read on one core of a quiet machine.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NUMBERS } from './map8a.mjs';
import { DT, ICE, SHAPES, Script, WATER, ball, box, open, play, rock } from './scripts8a.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), STEPS = 32;
const at = args.indexOf('--runs'), RUNS = at < 0 ? 5 : Number(args[at + 1]);
// P9's bar, in milliseconds a step
const BAR = 6;
const files = args.filter((a) => a.endsWith('.wasm')).map((a) => resolve(a));
if (!files.length) files.push(join(here, 'kernel_s8a.wasm'));
const absent = files.find((f) => !existsSync(f));
if (absent || files.length > 2 || !(RUNS >= 1)) {
  console.log(`step_time8a: ${absent ? `${absent} is absent` : 'one module or two, and --runs n'}`); process.exit(1);
}
const CALLS = ['pieces', 'meet', 'settle', 'splat', 'solids', 'mark', 'press', 'volume', 'reach', 'settle again',
  'carry', 'go', 'crack', 'puffs', 'warm', 'change', 'part', 'tidy'];

// the shapes that the game's pool has and no script of the pins: a raft, a ring, and the wall that makes the waves
const beads = Array.from({ length: 8 }, (_, k) => k * Math.PI / 4);
Object.assign(SHAPES, {
  raft: { id: 8, parts: [box([0, 0, 0], [1, 0.62, 0.17], 0.08)], hold: 1.1888, volume: 0.7678,
    inertia: [0.1353, 0.3365, 0.456], skin: 6.6483 },
  ring: { id: 9, parts: beads.map((a) => ball([0.68 * Math.cos(a), 0.68 * Math.sin(a), 0], 0.32)), hold: 1,
    volume: 1.0444, inertia: [0.2755, 0.2755, 0.5085], skin: 8.3694 },
  paddle: { id: 10, parts: [box([0, 0, 0], [1.2, 16.4, 5.3], 0.1)], hold: 17.3, volume: 834, inertia: [99, 9.8, 90],
    skin: 460 },
});
// the worlds, each walked to where its 32 steps begin
const WORLDS = {
  pool: ['the game\'s pool, 4 parcels a cell: a wave wall in a basin, a raft, a ring, a duck and a boat', (s) => {
    s.begin(48, 40, 34, { closed: 16, ppc: 4 });
    for (const x of [2.25, 45.75]) rock(s, 1, [x, 20, 8], [1.25, 18, 6.6], 0);
    for (const y of [2.25, 37.75]) rock(s, 1, [24, y, 8], [22, 1.25, 6.6], 0);
    s.call('lay').thing('paddle', 1, 1, [4.8, 20, 7.3], { t: null }).call('drive', 1, 1, 0, 0, 0, 0, 0, 0);
    s.fill(WATER, 0, 293, [box([24, 20, 6.5], [20.5, 16.5, 4.5], 0)]);
    s.thing('raft', 0.705, 4.6, [31, 26, 13], { c: 1630, e: 0.6, mu: 0.5 });
    s.thing('ring', 0.05, 3, [14, 27, 13], { c: 1470, e: 0.5, mu: 0.7 });
    s.thing('duck', 0.35, 2.9, [18, 12, 14], { c: 1700, e: 0.45, mu: 0.6 });
    return s.thing('boat', 0.35, 6.6, [32, 12, 13.4], { c: 1700, e: 0.45, mu: 0.6 }).go(120);
  }],
  dam: ['a wall of water that falls over crates and a pillar', (s) => {
    s.begin(60, 20, 40);
    rock(s, 1, [30, 10, 8], [2, 2, 8], 0.2).call('lay');
    for (const x of [38, 44, 50]) s.thing('crate', 0.6, 1.5, [x, 6 + (x - 38) * 0.7, 4], { c: 1700 });
    return s.pool(22, 293, 0, 18).go(40);
  }],
  ice: ['a berg and a figure of ice in cold water, struck by balls, and a wand', (s) => {
    s.begin(52, 32, 36).call('lay').fill(ICE, 40, 250, [box([14, 16, 7.5], [7, 8, 3], 0.5)]);
    const figure = [box([38, 16, 5], [5, 5, 3], 0.4), box([38, 16, 14], [2, 2, 7], 0.4), ball([38, 16, 23], 3.4)];
    s.fill(ICE, 41, 260, figure).call('anchor', 41, 1).pool(6, 275);
    s.call('tool', 0, 26, 26, 5, 2.6, -8e6, 230, 240, 42).go(60);
    s.thing('ball', 7.8, 1.8, [25, 16, 16], { v: [150, 0, 20], c: 450 });
    return s.thing('ball', 7.8, 1.6, [14, 16, 20], { v: [0, 0, -120], c: 450 }).go(8);
  }],
  planet: ['a ball of water held by its own pull, open on every side, with a red-hot ball in it', (s) => {
    const m = 28;
    s.begin(56, 56, 56, { closed: 0 }).call('pull', m, m, m, 12, 62);
    rock(s, 0, [m, m, m], [0, 0, 0], 5).call('lay').fill(WATER, 0, 293, [ball([m, m, m], 12)]);
    s.thing('ball', 8.9, 1.6, [m, m, 43], { t: 1500 });
    return s.thing('crate', 0.6, 1.6, [m, 42, m], { v: [40, -20, 0], c: 1700 }).go(60);
  }],
};
const num = Object.fromEntries(NUMBERS.map(([name, , , k]) => [name, k]));
/// A module at the start of a world's 32 steps, with the shortest times so far.
function stand(module, text) {
  const X = open(module);
  play(X, text);
  return { X, kept: new Uint8Array(X.memory.buffer).slice(), best: new Float64Array(18 * STEPS).fill(Infinity),
    parcels: X.w_num(num.n), cells: X.w_num(num.nc) };
}
function run({ X, kept, best }) {
  new Uint8Array(X.memory.buffer).set(kept);
  for (let t = 0; t < STEPS; t++) {
    for (let k = 0; k < 18; k++) {
      const a = performance.now();
      X.w_call(k, DT);
      const ms = performance.now() - a;
      if (ms < best[18 * t + k]) best[18 * t + k] = ms;
    }
  }
}
const modules = files.map((f) => new WebAssembly.Module(readFileSync(f)));
const read = Object.entries(WORLDS).map(([name, [about, make]]) => {
  const text = make(new Script(1)).lines.join('\n'), stands = modules.map((m) => stand(m, text));
  for (let r = 0; r < RUNS; r++) stands.forEach(run);
  const ms = stands.map(({ best }) => CALLS.map((_, k) => {
    let sum = 0; for (let t = 0; t < STEPS; t++) sum += best[18 * t + k];
    return sum / STEPS;
  }));
  return { name, about, ms, parcels: stands[0].parcels, cells: stands[0].cells };
});

const total = (v) => v.reduce((a, b) => a + b, 0), two = (x) => x.toFixed(2).padStart(6), wide = 7 * files.length + 3;
const row = (head, of) => console.log(`${head.padEnd(16)}${read.map((w) => of(w).padStart(wide)).join('')}`);
const both = files.length > 1 ? `, ${files.join(' and ')}` : '';
console.log(`S8a, ms a step: ${STEPS} steps, the shortest of ${RUNS} runs${both}`);
row('', (w) => w.name);
CALLS.forEach((call, k) => row(`${String(k).padStart(2)} ${call}`, (w) => w.ms.map((v) => two(v[k])).join(' ')));
row('a step', (w) => w.ms.map((v) => two(total(v))).join(' '));
if (files.length > 1) row('share', (w) => (total(w.ms[0]) / total(w.ms[1])).toFixed(3));
row('parcels', (w) => String(w.parcels));
row('cells', (w) => String(w.cells));
for (const w of read) console.log(`${w.name}: ${w.about}`);
const [pool] = read, cost = total(pool.ms[0]), met = cost <= BAR;
console.log(`S8a P9 the cost: ${cost.toFixed(2)} ms a step for the pool's ${pool.parcels} parcels, the bar ${BAR}: ${
  met ? 'met' : 'missed'}`);
process.exit(met ? 0 : 1);
