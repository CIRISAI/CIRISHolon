// Lean's beat and strata, read from the Lean sources (not copied by hand):
//   StraightLine.frame / beat / beat_list   the fifteen sub-steps (axis, size in half-cells)
//   CubeWalk.pos n                          the forward piece after the first n sub-steps
//   CubeWalk.oddCount                       0 a corner, 1 an edge middle, 2 a face middle, 3 the body centre
//   RelationalEndToEnd.pairA, pairB, schedule
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO } from './build.mjs';

const LEAN = join(REPO, 'lean/CIRISHolon');
const src = (f) => readFileSync(join(LEAN, f), 'utf8');

function parseSubSteps(text) {
  return [...text.matchAll(/⟨(\d+), (\d+)⟩/g)].map((m) => [Number(m[1]), Number(m[2])]);
}

export function leanBeat() {
  const sl = src('StraightLine.lean');
  const fdef = sl.match(/def frame : Fin 3 → List SubStep\n((?:  \| .*\n){3})/);
  if (!fdef) throw new Error('StraightLine.frame not found');
  const frames = fdef[1].trim().split('\n').map((line) => {
    const m = line.match(/\| ⟨(\d), _⟩ => \[(.*)\]/);
    return { r: Number(m[1]), steps: parseSubSteps(m[2]) };
  });
  if (!/def beat : List SubStep := frame 0 \+\+ frame 1 \+\+ frame 2/.test(sl)) throw new Error('StraightLine.beat changed');
  const beat = [0, 1, 2].flatMap((r) => frames.find((f) => f.r === r).steps);
  const bl = sl.match(/theorem beat_list : beat = \(\[([\s\S]*?)\] : List SubStep\) := rfl/);
  const beatList = parseSubSteps(bl[1]);
  if (JSON.stringify(beatList) !== JSON.stringify(beat)) throw new Error('beat_list differs from frame 0 ++ frame 1 ++ frame 2');
  const cw = src('CubeWalk.lean');
  const posDef = cw.match(/def pos \(n : ℕ\) : Site := fun b =>\n\s*(.*)/);
  if (!posDef || !/beat\.take n/.test(posDef[1])) throw new Error('CubeWalk.pos changed');
  return { beat, posDef: 'def pos (n : ℕ) : Site := fun b => ' + posDef[1].trim() };
}

export const { beat: BEAT, posDef: POS_DEF } = leanBeat();

/** CubeWalk.pos n: the sum of the sizes of the first n sub-steps along each axis, in half-cells. */
export function pos(n) {
  const p = [0, 0, 0];
  for (const [a, s] of BEAT.slice(0, n)) p[a] += s;
  return p;
}
/** CubeWalk.oddCount */
export const oddCount = (p) => p.filter((x) => x % 2 !== 0).length;

export function leanPairs() {
  const re = src('RelationalEndToEnd.lean');
  const get = (name) => {
    const m = re.match(new RegExp(`def ${name} : List ℕ := \\[([0-9, ]+)\\]`));
    return m[1].split(',').map((x) => Number(x.trim()));
  };
  if (!/\(List\.range 3\)\.flatMap fun r =>\s*p\.map fun i => 5 \* r \+ i/.test(re)) throw new Error('RelationalEndToEnd.schedule changed');
  const pairA = get('pairA'), pairB = get('pairB');
  const schedule = (p) => [0, 1, 2].flatMap((r) => p.map((i) => 5 * r + i));
  return { pairA, pairB, schedA: schedule(pairA), schedB: schedule(pairB) };
}
export const LEAN_PAIRS = leanPairs();

/** The place of the forward piece after n sub-steps, as SPEC_READER 3.2 names frame positions:
 *  n = 5f + i with i in 1..5 (5 the far corner of frame f); n = 0 the start corner. */
export function place(n) {
  if (n === 0) return { frame: 0, i: 0 };
  const f = Math.floor((n - 1) / 5);
  return { frame: f, i: n - 5 * f };
}
export const KIND = ['corner', 'edge middle', 'face middle', 'body centre'];

/** Checks of this model against the theorems Lean proves by decide. */
export function checkModel() {
  const out = [];
  // frame_in_cell: oddCount (pos (5 r + i)) for i = 0..5 is [0, 1, 2, 2, 1, 0]
  for (let r = 0; r < 3; r++) {
    const row = [0, 1, 2, 3, 4, 5].map((i) => oddCount(pos(5 * r + i)));
    out.push(['frame_in_cell r=' + r, JSON.stringify(row), JSON.stringify(row) === '[0,1,2,2,1,0]']);
  }
  // beat_three_cells: pos 15 = (6, 6, 6)
  out.push(['beat_three_cells pos 15', JSON.stringify(pos(15)), JSON.stringify(pos(15)) === '[6,6,6]']);
  const { pairA, pairB, schedA, schedB } = LEAN_PAIRS;
  out.push(['six_pulse_geometry schedule pairA', JSON.stringify(schedA), JSON.stringify(schedA) === '[1,4,6,9,11,14]']);
  out.push(['six_pulse_geometry schedule pairB', JSON.stringify(schedB), JSON.stringify(schedB) === '[2,3,7,8,12,13]']);
  for (let r = 0; r < 3; r++) {
    const a = pairA.map((i) => oddCount(pos(5 * r + i))), b = pairB.map((i) => oddCount(pos(5 * r + i)));
    out.push(['interior_strata r=' + r, `pairA ${JSON.stringify(a)} pairB ${JSON.stringify(b)}`, JSON.stringify(a) === '[1,1]' && JSON.stringify(b) === '[2,2]']);
    const ex1 = [0, 1, 2, 3, 4, 5].filter((i) => oddCount(pos(5 * r + i)) === 1), ex2 = [0, 1, 2, 3, 4, 5].filter((i) => oddCount(pos(5 * r + i)) === 2);
    out.push(['interior_exhaustive r=' + r, `odd=1 at ${JSON.stringify(ex1)}, odd=2 at ${JSON.stringify(ex2)}`, JSON.stringify(ex1) === JSON.stringify(pairA) && JSON.stringify(ex2) === JSON.stringify(pairB)]);
  }
  return out;
}
