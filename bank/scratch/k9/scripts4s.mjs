// The words that the hosts, the gate and the planted faults of the arms' shared answer share (briefs/SHARED.md, B1 to
// B9): the record, the places and their solves, the molecules' lines, the gate's script. Lengths are in bohr; a file
// of lines and a record are in hartree, and what is told is in kJ/mol.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import * as R from './scripts4r.mjs';
import * as W from './scripts4m.mjs';

export const { here, KJ, upTo, need, rms } = R, { sum, mean } = R;
export const RUNS = join(here, 's4s_runs'), WASM = join(here, 'kernel_s4s.wasm'), WAT = join(here, 'src_s4s');
export const RECORD_FILE = join(RUNS, 'record4s.bin'), PLACES = join(RUNS, 'places.json'), SCRIPT = join(RUNS,
  'script4s.bin');
export const TNUM4 = 0x13CC0000, TWRK4 = 0x13CC1000, RECORD = 208, DIGEST = 200, PAGES = 5069, SAID = 50;
export const FRAMES = ['ice240', 'liq300'], PHASE = { ice240: 'ice at 240 K', liq300: 'the liquid at 300 K' };
export const SPREADS = [-0.015, 0.0, 0.015];     // the logarithm of the lengths' factor, a third of the volume's
export const TURN = 3.40;                        // kJ/mol a bohr, B6's one number
// the neighbours' own spread (B3): the pairs' number and the triples', 1 / bohr, the means of six places,
// `run4s.mjs spread`, and an arm's mean square about its mean, bohr squared
export const SPREAD = { r2: 0.3301, r3: 0.6389, v: 0.131 * 0.131 };
export const ENDS = { ice240: 3.61, liq300: 3.23 };   // on trial, of each phase's own walk
export const BOHR = 0.529177210903, NEAR = 14.0;

// ---- the record ---------------------------------------------------------------------------------------------------
export const readRecord = (file = RECORD_FILE) => { need(existsSync(file), `no record at ${file}: run4s.mjs line`);
  const b = new Uint8Array(readFileSync(file)); need(b.length === RECORD, `${file} is no record`); return b; };
export const recordOf = (m) => m.u8.slice(TNUM4, TNUM4 + RECORD);
// a record whose line is four numbers and whose four lists are nothing
export function recordBy(line, by = 0.0) {
  const b = new Uint8Array(RECORD), d = new DataView(b.buffer);
  d.setInt32(0, 1, true);
  line.forEach((v, k) => d.setFloat64(8 * (1 + k), v, true));
  d.setFloat64(168, by, true);
  d.setBigUint64(DIGEST, W.fnv(b.subarray(0, DIGEST)), true);
  return b;
}
export function fragment(b) {
  const lines = [];
  for (let i = 0; i < b.length; i += 32) lines.push(`  "${Array.from(b.subarray(i, i + 32), (x) => (
    `\\${x.toString(16).padStart(2, '0')}`)).join('')}"`);
  return ';; written by run4s.mjs line --lay: $TNUM4, the record of the shared answer (briefs/SHARED.md B7): what '
    + `stands,\n;; the line's four numbers, the four lists' own, the turning's slope, the spread's three,\n;; `
    + 'the digest.\n'
    + `(data (i32.const 0x${TNUM4.toString(16).toUpperCase()})\n${lines.join('\n')})\n`;
}
// the module, booted; with `record` those bytes stand in the stead of its own
export function opened(wasm = WASM, record = null) {
  const m = R.FRESH(new WebAssembly.Module(readFileSync(wasm)));
  m.X.m_boot(); m.X.k_reset();
  if (record) m.u8.set(record, TNUM4);
  if (process.env.OWN4M) m.u8.set(readFileSync(process.env.OWN4M), 0x13C90000);   // on trial: another own pull
  return m;
}
export const said = (m, from, n) => upTo(n, (k) => m.X.t_said(from + k));

// ---- the places and their solves (B2 and B3) ----------------------------------------------------------------------
export const placesOf = (file = PLACES) => JSON.parse(readFileSync(file, 'utf8')).places;
// every whole line of a verb in a folder; a line cut short is left out
export const linesOf = (dir, verb) => (existsSync(dir) ? readdirSync(dir).sort() : [])
  .filter((f) => f.startsWith(`${verb}_`) && f.endsWith('.jsonl'))
  .flatMap((f) => readFileSync(join(dir, f), 'utf8').split('\n').flatMap((l) => {
    try { return l ? [JSON.parse(l)] : []; } catch { return []; }
  }));
const f64 = (x) => (typeof x === 'string' ? Number(x) : x);
// a place's units by their sets' texts; a unit that is refused or solved twice is told apart by its first good line
export function solvesOf(lines) {
  const at = new Map();
  for (const l of lines) if (!l.why) {
    if (!at.has(l.p)) at.set(l.p, new Map());
    const key = l.set.join();
    if (!at.get(l.p).has(key)) at.get(l.p).set(key, l.e.map(([a, b]) => [f64(a), f64(b)]));
  }
  return at;
}
// The ten energies of a unit past its parts. `own` false: the second number of a line, every part in the set's own
// functions. `own` true: the first numbers, each body in its own; what does not move with the molecule's arms, the
// neighbours alone and the pair of two neighbours, is left in, and the slopes and the curves do not see it
export function tenOf(units, set, own = false) {
  const e = units.get(set.join());
  if (!e) return null;
  if (!own) return e.map((x) => x[1]);
  const alone = units.get(''), parts = set.length === 1 ? [] : set.map((k) => units.get(String(k)));
  if (!alone || parts.some((p) => !p)) return null;
  return e.map((x, i) => (set.length === 1 ? x[0] - alone[i % 5][0] : ((x[0] - parts[0][i][0]) - parts[1][i][0])
    + alone[i % 5][0]));
}
// the added pull of a place's units joins the module's; how many of its sets stand not
export function added(m, units, sets, own = false) {
  let gone = 0;
  const at = m.X.t_energies();
  for (const set of sets) {
    if (!set.length) continue;
    const ten = tenOf(units, set, own);
    if (!ten) { gone += 1; continue; }
    ten.forEach((v, k) => m.d.setFloat64(at + (8 * k), v, true));
    need(m.X.t_unit(set.length - 1) === 0, `t_unit is refused, code ${m.X.s_reason()}`);
  }
  return gone;
}
// how long the arms of a place's sixteen neighbours stand on the mean in its solves, bohr
export const grownOf = ({ arms }) => mean(arms.slice(1).flatMap((a) => a.slice(0, 2)));
const water = (x, k) => upTo(3, (i) => x.slice((9 * k) + (3 * i), (9 * k) + (3 * i) + 3));
const apart = (a, b) => Math.hypot(...a.map((v, c) => v - b[c]));
export const SOLVED_NEAR = 6.8;   // bohr
// the sets of a place's neighbours, as run4s.mjs solve takes them
export function setsOf({ x }) {
  const far = upTo(17, (k) => apart(water(x, k)[0], water(x, 0)[0])), one = upTo(16, (k) => k + 1);
  const two = one.flatMap((j) => one.filter((k) => k > j && Math.min(far[j], far[k]) < SOLVED_NEAR).map((k) => [j,
    k]));
  return [[], ...one.map((k) => [k]), ...two];
}

// ---- the molecules' lines (B9, level) -----------------------------------------------------------------------------
// a line of s4s_runs/level_*.jsonl: { name, frame, w, ln, at, near, triples, words: [pairs, two, own], formed, level,
// sum: six }; `at` the place's number or -1; `formed` a third of S4r's own form over the triples
// levelq_*.jsonl holds the same of the spread walk's frames, frames_*q.json
export const levelsOf = (dir = RUNS, spread = false) => linesOf(dir, spread ? 'levelq' : 'level');
export const keyOf = (l) => `${l.name} ${l.frame} ${l.w} ${l.ln}`;
// the means of two volumes and the slope in the volume's logarithm, each with its error over the molecules
export const sem = (v) => { const a = mean(v); return Math.sqrt(sum(v.map((x) => (x - a) ** 2)) / (v.length
  * (v.length - 1))); };
export function phases(places, y) {
  return Object.fromEntries(FRAMES.map((name) => {
    const low = places.flatMap((p, i) => (p.name === name && p.ln < 0 ? [i] : []));
    const high = low.map((i) => places.findIndex((q) => q.name === name && q.frame === places[i].frame
      && q.w === places[i].w && q.ln > 0));
    const both = low.map((i, k) => 0.5 * (y[i] + y[high[k]]));
    const slopes = low.map((i, k) => (y[high[k]] - y[i]) / (3.0 * (places[high[k]].ln - places[i].ln)));
    return [name, { mean: mean(both), error: sem(both), slope: mean(slopes), slopeError: sem(slopes) }];
  }));
}

// ---- the gate's script (run4s.mjs script) -------------------------------------------------------------------------
// 8-byte floats: the spread's r2, r3 and v; how many places; a place's S of six, its three words, its neighbours' d,
// how many pairs and triples of neighbours, and ten energies for each; how many rows the level's list has, y and
// three words each; how many pairs and triples of a molecule, 18 words and 28, the last the far mark; how many rows
// of words, 28 each, 27 coordinates and the solve
export function readScript(file = SCRIPT) {
  const b = readFileSync(file), w = new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  let at = 0;
  const take = (n) => { at += n; return Array.from(w.subarray(at - n, at)); }, one = () => take(1)[0];
  const spread = take(3);
  const places = upTo(one(), () => { const S = take(6), words = take(3), d = one(), [np, nt] = take(2);
    return { S, words, d, units: [...upTo(np, () => ({ kind: 0, e: take(10) })), ...upTo(nt, () => ({ kind: 1,
      e: take(10) }))] }; });
  const level = upTo(one(), () => take(4)), [np, nt] = take(2), pairs = upTo(np, () => take(18));
  const triples = upTo(nt, () => { const v = take(28); return { x: v.slice(0, 27), far: v[27] }; });
  const rows = upTo(one(), () => { const v = take(28); return { x: v.slice(0, 27), words: { 27: v[27] } }; });
  need(at === w.length, 'script4s.bin has a tail');
  return { spread, places, level, molecule: { pairs, triples }, rows };
}
