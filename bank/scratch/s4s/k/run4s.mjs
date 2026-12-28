// The runs of the arms' shared answer (briefs/SHARED.md): how a molecule's neighbours pull its two arms with their
// own arms as long as they stand, beside the same with their arms at rest.
// usage: node run4s.mjs solve a/b --places FILE --runs DIR     each unit of the places by second order: the molecule
//                                    alone and each pair by kernel_s4b.wasm, each three by l_third of kernel_s4l.wasm
//   a/b is slice a of b, from 1; a slice is one process, and 1/1 stands where none is named.
//   --places FILE   { "places": [{ name, frame, w, ln, x, arms }, ...] }: x is a molecule and its sixteen nearest,
//                   bohr, O H H a water, the molecule first; arms is how far each one's arm 1, arm 2 and angle stand
//                   from the rigid ones in the formed pull of all of its neighbours, bohr and radians
//   --most n        a slice ends after n units
//
// A unit is a place and a set of the molecule's neighbours: none, one of the sixteen, or two, one of them under NEAR.
// It is solved at ten bodies: the neighbours at rest and as long as they stand, each at the molecule's five SHAPES.
// A slice appends a line a unit to <DIR>/solve_<a>of<b>.jsonl the moment it is solved, and passes over every unit
// that stands in a file of the folder. A line is { p, set, why, e, seconds }: p the place's number from 0, why 0 or the code
// of a refusal, and e, for the neighbours at rest and then longer, a shape at a time, two hartrees, f64 by their bits:
// the body's own level by second order, and what the body holds past its parts, 0 for the molecule alone. A pair's
// parts are its two waters, each in its own functions; a three's are all solved in the three's. seconds are a
// processor's.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { moved, solved } from './scripts4d.mjs';
import * as L from './scripts4l.mjs';

const here = dirname(fileURLToPath(import.meta.url)), upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const STEP = 0.2265398977419864;   // bohr, the move of an arm: PULLS.md's
export const NEAR = 6.8;                  // bohr
export const SHAPES = [[0, 0], [-STEP, 0], [STEP, 0], [0, -STEP], [0, STEP]];
const water = (x, k) => upTo(3, (i) => x.slice((9 * k) + (3 * i), (9 * k) + (3 * i) + 3));
const apart = (a, b) => Math.hypot(...a.map((v, c) => v - b[c]));
// the sets of a place's neighbours
export function setsOf({ x }) {
  const far = upTo(17, (k) => apart(water(x, k)[0], water(x, 0)[0])), one = upTo(16, (k) => k + 1);
  const two = one.flatMap((j) => one.filter((k) => k > j && Math.min(far[j], far[k]) < NEAR).map((k) => [j, k]));
  return [[], ...one.map((k) => [k]), ...two];
}
// a water's arms at rest as scripts4d.mjs's moved() takes them: across the bisector and along it
const armOf = (w) => {
  const r = 0.5 * (apart(w[1], w[0]) + apart(w[2], w[0])), a = 0.5 * apart(w[1], w[2]);
  return [a, Math.sqrt((r * r) - (a * a))];
};
const bent = (w, by = [0, 0, 0]) => moved(w, armOf(w), by);
// every whole line of a verb in a folder; a line cut short is left out, and its unit is solved again
export const linesOf = (dir, verb) => (existsSync(dir) ? readdirSync(dir) : [])
  .filter((f) => f.startsWith(`${verb}_`) && f.endsWith('.jsonl'))
  .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').flatMap((l) => {
    try { return l ? [JSON.parse(l)] : []; } catch { return []; }
  }));

// one body's two numbers
function heldBy({ narrow, three }, body) {
  if (body.length === 3) {
    const { why, said } = L.solved(three, 'third', body.flat(2));
    if (why) throw Object.assign(new Error('a three is refused'), { why });
    return [three.b_level(6, 1), said[0]];
  }
  const levels = solved(narrow, body.length === 1 ? 'e' : 'p', body, 1).map((l) => l[1]);
  return body.length === 1 ? [levels[0], 0] : [levels[2], levels[2] - levels[0] - levels[1]];
}
function solve([a, b], { places, runs, most }) {
  const P = JSON.parse(readFileSync(places, 'utf8')).places, key = (u) => `${u.p}:${u.set.join()}`;
  mkdirSync(runs, { recursive: true });
  const done = new Set(linesOf(runs, 'solve').filter((l) => !l.why).map(key));
  const units = P.flatMap((place, p) => setsOf(place).map((set) => ({ p, set }))).filter((_, i) => i % b === a - 1);
  const left = units.filter((u) => !done.has(key(u))).slice(0, most);
  const X = { narrow: L.load(join(here, 'kernel_s4b.wasm')), three: L.load(join(here, 'kernel_s4l.wasm')) };
  X.narrow.b_basis(1);
  X.narrow.b_reach(1);
  console.log(`slice ${a} of ${b}: ${units.length} units, ${left.length} to solve`);
  for (const { p, set } of left) {
    const { x, arms } = P[p], from = process.cpuUsage().user, e = [];
    let why = 0;
    try {
      for (const longer of set.length ? [false, true] : [false]) for (const [s, t] of SHAPES) {
        const others = set.map((k) => bent(water(x, k), longer ? arms[k] : undefined));
        e.push(heldBy(X, [bent(water(x, 0), [s, t, 0]), ...others]));
      }
    } catch (z) {
      if (!z.why) throw z;
      why = z.why;
    }
    const line = { p, set, why, e, seconds: (process.cpuUsage().user - from) / 1e6 };
    appendFileSync(join(runs, `solve_${a}of${b}.jsonl`), `${JSON.stringify(line)}\n`);
  }
}

const argv = process.argv.slice(2), flag = (n, or) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : or);
if (argv[0] === 'solve') {
  solve((argv[1]?.includes('/') ? argv[1] : '1/1').split('/').map(Number), { places: flag('--places'),
    runs: flag('--runs'), most: Number(flag('--most', Infinity)) });
}
