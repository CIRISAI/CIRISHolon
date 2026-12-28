// The neighbours' own spread (briefs/SHARED.md, B3): how a molecule's neighbours pull its two arms with their own
// arms a step of their quiver past their mean, beside the same at the mean, which run4s.mjs solves.
// usage: node s4s_runs/spread4s.mjs solve a/b [--runs DIR]   slice a of b of the units, a process, in engine/kernel
// A unit is a place of places.json, one neighbour or two, and a sign for each of their arms: the arms stand at their
// mean growth and SIGMA more or less. One neighbour takes all four signs. Two take the eight whose product is +1.
// PICKS names a place's pairs of neighbours: the eight with the largest added slopes by run4s.mjs's solves.
// A line is { p, set, by, e, seconds }: e is what the body holds past its parts at the five SHAPES, hartree.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { moved, solved } from '../scripts4d.mjs';
import * as L from '../scripts4l.mjs';

const here = dirname(fileURLToPath(import.meta.url)), upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const STEP = 0.2265398977419864, SIGMA = 0.131, SHAPES = [[0, 0], [-STEP, 0], [STEP, 0], [0, -STEP], [0, STEP]];
export const PICKS = {
  12: [[1, 2], [2, 5], [4, 10], [1, 4], [2, 6], [2, 16], [4, 8], [4, 7]],
  21: [[1, 4], [2, 4], [3, 14], [4, 6], [2, 3], [4, 5], [4, 9], [1, 3]],
  24: [[1, 2], [1, 4], [2, 3], [2, 8], [2, 11], [2, 12], [4, 15], [4, 7]],
  27: [[2, 3], [4, 5], [2, 4], [1, 3], [1, 4], [3, 9], [3, 8], [3, 14]],
  36: [[1, 3], [1, 7], [1, 10], [1, 2], [1, 15], [3, 4], [2, 4], [4, 9]],
  45: [[4, 9], [1, 4], [5, 7], [5, 8], [1, 5], [4, 13], [4, 5], [2, 5]],
};
const two = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map((s) => s.map((x) => x * SIGMA));
export const UNITS = Object.entries(PICKS).flatMap(([p, sets]) => [
  ...upTo(16, (k) => k + 1).flatMap((k) => two.map((s) => ({ p: Number(p), set: [k], by: [s] }))),
  ...sets.flatMap((set) => two.flatMap((s) => two.filter((t) => s[0] * s[1] * t[0] * t[1] > 0)
    .map((t) => ({ p: Number(p), set, by: [s, t] })))),
]);
const water = (x, k) => upTo(3, (i) => x.slice((9 * k) + (3 * i), (9 * k) + (3 * i) + 3));
const apart = (a, b) => Math.hypot(...a.map((v, c) => v - b[c]));
const armOf = (w) => {
  const r = 0.5 * (apart(w[1], w[0]) + apart(w[2], w[0])), a = 0.5 * apart(w[1], w[2]);
  return [a, Math.sqrt((r * r) - (a * a))];
};
const bent = (w, by) => moved(w, armOf(w), by);
function heldBy({ narrow, three }, body) {
  if (body.length === 3) {
    const { why, said } = L.solved(three, 'third', body.flat(2));
    if (why) throw new Error(`a three is refused, code ${why}`);
    return said[0];
  }
  const l = solved(narrow, 'p', body, 1).map((q) => q[1]);
  return l[2] - l[0] - l[1];
}
const argv = process.argv.slice(2);
if (argv[0] === 'solve') {
  const [a, b] = argv[1].split('/').map(Number);
  const dir = argv.includes('--runs') ? argv[argv.indexOf('--runs') + 1] : here;
  mkdirSync(dir, { recursive: true });
  const key = (u) => JSON.stringify([u.p, u.set, u.by]), done = new Set((existsSync(dir) ? readdirSync(dir) : [])
    .filter((f) => f.startsWith('spread_') && f.endsWith('.jsonl')).flatMap((f) => readFileSync(join(dir, f), 'utf8')
      .split('\n').flatMap((l) => { try { return l ? [key(JSON.parse(l))] : []; } catch { return []; } })));
  const P = JSON.parse(readFileSync(join(here, 'places.json'), 'utf8')).places;
  const mine = UNITS.filter((_, i) => i % b === a - 1), left = mine.filter((u) => !done.has(key(u)));
  const [narrow, three] = ['kernel_s4b.wasm', 'kernel_s4l.wasm'].map((f) => L.load(join(here, '..', f)));
  const X = { narrow, three };
  X.narrow.b_basis(1);
  X.narrow.b_reach(1);
  console.log(`slice ${a} of ${b}: ${mine.length} units, ${left.length} to solve`);
  for (const u of left) {
    const { x, arms } = P[u.p], from = process.cpuUsage().user;
    const others = u.set.map((k, i) => bent(water(x, k), arms[k].map((v, c) => v + (u.by[i][c] ?? 0))));
    const e = SHAPES.map(([s, t]) => heldBy(X, [bent(water(x, 0), [s, t, 0]), ...others]));
    appendFileSync(join(dir, `spread_${a}of${b}.jsonl`), `${JSON.stringify({ ...u, e,
      seconds: (process.cpuUsage().user - from) / 1e6 })}\n`);
  }
}
