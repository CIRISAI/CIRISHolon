// A law's folder of the kept sheet's pass (briefs/KEPT.md, part 8): whose numbers it is walked under, its list with
// each unit's cost, the shares of the machines, and a unit's record as the readings take it. The hosts of the pass
// stand on this file. No number of it is read from water.
//
// water_runs/sheet/<folder>/law.json:  { digest, edition, module, sha256, scale }   the law's digest as the module says
//   it, the edition of the spread walk, the module's file beside it and its sha256, and the spans' scale
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const HERE = dirname(fileURLToPath(import.meta.url)), SHEET = join(HERE, 'water_runs', 'sheet');
export const KB = 0.0083144626, LAW7 = '0x7f9d1a3a6df4f7e3', OLD = join(SHEET, 'kernel_row5e.wasm'), ROOT = join(SHEET, 'root7');
export const fileOf = (dir, unit) => join(dir, `${unit.replaceAll(':', '_')}.json`);
export const folderOf = (dir) => {
  const f = join(dir, 'law.json');
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
};
export const shaOf = (f) => createHash('sha256').update(fs.readFileSync(f)).digest('hex');

// ---- a refusal ----------------------------------------------------------------------------------------------------
// a unit walks for a folder alone under the folder's law, edition and scale
export function mayWalk(folder, { unit, digest, edition, scale }) {
  if (!folder) return;
  const no = (what, has, asks) => { throw new Error(`${unit} is refused: the ${what} is ${has} and the folder's is ${asks}`); };
  if (digest !== undefined && digest !== folder.digest) no('module\'s law', digest, folder.digest);
  if (edition !== undefined && edition !== folder.edition) no('edition', edition, folder.edition);
  if (scale !== undefined && scale !== folder.scale) no('scale', scale, folder.scale);
}

// ---- the settling -------------------------------------------------------------------------------------------------
// The units of the liquid in which something has to flow, or whose pressure the baths' draws make noisy (briefs/KEPT.md,
// part 9): the boxes, the slabs and the columns. They settle first on the law's walk with no spread, settleOf ps, a box
// from 0.96 g/cm3 up half as long as a thin one, and their bath
// draws at 0.1 a ps for travel in a box and at 1 in a slab or a column, where the others' draws at 10. A record of one that was made otherwise does not stand
export const SETTLES = { W1: 40.0, W2: 60.0, R3: 20.0 }, FLOWS = /^(W1:|W2:|R3:)/, GENTLE = 1;
export const settleOf = (unit) => (/^W1:(0\.9|1\.)/.test(unit) ? 0.5 : 1.0) * (FLOWS.test(unit) ? SETTLES[unit.slice(0, 2)] : 0);
// A box's own sound rings, and averages out, where the travel's rate is under twice its frequency, 4 pi c / L. Over it
// the wave creeps through a whole reading. The boxes up to 0.50 g/cm3 have 0.12 to 0.86 a ps there. In
// the denser ones 1 a ps still leaves the walls' and the molecules' pushes apart by more than their errors tell, and
// 0.1 does not. Every box takes SLOW
export const BOX = /^W1:/, SLOW = 0.1, rateOf = (unit) => (BOX.test(unit) ? SLOW : GENTLE);
export const bathOf = (unit, noise) => (FLOWS.test(unit) ? [rateOf(unit), noise[1]] : noise);
export const settled = (j) => !FLOWS.test(j.unit) || j.scale !== 1 || (j.kept?.settle > 0 && j.kept.noise[0] === rateOf(j.unit));

// ---- the ice's sides ----------------------------------------------------------------------------------------------
// R1w's five sides about the side where nothing pushes, by steps of 0.3 angstrom, none under the least column's
export function sidesAbout(star, least = 21.3) {
  const mid = Math.max(Math.round(star * 10), Math.ceil(least * 10) + 6);
  return [-6, -3, 0, 3, 6].map((x) => ((mid + x) / 10).toFixed(1));
}

// ---- the list -----------------------------------------------------------------------------------------------------
// The steps of a unit at its whole spans, from the records of law 7's classical pass (s5s_runs) with the 30 ps more
// that a box took where its bar was missed; the molecules; and the milliseconds of a processor that a step of 600
// takes: 91 under the spread and 45 without (S8), 4.5 more where a second law is heard
const WALKED = { W3: [240, 87200], R4: [1200, 70000], R5: [1200, 30000], warm: [600, 2400], W4: [600, 30000], 'W4:warm': [600, 20000] };
const BOXES = { '0.03': [240, 25200], '0.10': [360, 25200], '0.22': [600, 25200], '0.35': [600, 25200], '0.50': [600, 17600],
  '0.65': [600, 17600], '0.78': [960, 17600], '0.88': [1200, 17600], '0.96': [1200, 25200], '1.00': [1200, 32800],
  '1.04': [1200, 26800], '0.98': [1200, 31200], '1.07': [1200, 31200], '0.981': [1200, 31200], '1.071': [1200, 31200] };
export const CLASSICAL = ['W3', 'R4', 'R5', 'warm'];
export function minutesOf(unit) { return walked(unit) + settling(unit); }
function walked(unit) {
  const [kind, a, b, c] = unit.split(':');
  const [n, steps] = WALKED[unit] ?? { B: () => [0, 0], W1: () => BOXES[a], W2: () => [600, 33200], R6: () => [960, 41200],
    R1w: () => [b ? 1200 : 600, 13200], R2: () => [120 * a, 16800], F: () => [600, 18000], L: () => [600, 18000],
    R3: () => [120 * a, unit.endsWith(':a') ? 26000 : unit.endsWith(':b') ? 34000 : 58000] }[kind]();
  const ms = CLASSICAL.includes(unit) || (kind === 'F' && c === 'c') ? 45 : kind === 'L' ? 95.5 : 91;
  return kind === 'B' ? 8 : Math.round((steps * n * ms) / (600 * 60000));
}
// the liquid's tall columns stand in two parts of three temperatures, each with a melt of its own: R3:10:<k>:a and :b
const settling = (unit) => { const kind = unit.slice(0, 2), n = { W1: BOXES[unit.split(':')[1]]?.[0], W2: 600, R3: 120 * unit.split(':')[1] }[kind];
  return FLOWS.test(unit) ? Math.round((settleOf(unit) * 200 * n * 45) / (600 * 60000)) : 0; };
export const HALVES = { a: [500, 440, 380], b: [320, 280, 250] };
// every unit of a law, the longest first
export function unitsOf(P, wets, digest, frees) {
  const two = [0, 1], all = [...two.map((k) => `R3:5:${k}`), ...two.flatMap((k) => ['a', 'b'].map((h) => `R3:10:${k}:${h}`)),
    ...Object.keys(P.places).map((k) => `W1:${k}`), ...P.slabs.map((t) => `W2:${t}`), 'W4', 'W4:warm',
    ...wets.flatMap((s) => [`R1w:${s}`, `R1w:${s}:10`]), ...two.flatMap((k) => [`R2:5:${k}`, `R2:10:${k}`]),
    ...[260, 275, 290, 305, 320].map((t) => `R6:${t}`), 'R4', 'R5', 'W3', 'warm', 'B',
    ...(digest === LAW7 ? [] : frees.flatMap((T) => ['ice', 'liq'].flatMap((p) => ['7', 'n'].map((w) => `L:${p}:${T}:${w}`))))];
  return all.map((unit) => ({ unit, min: minutesOf(unit) })).sort((a, b) => b.min - a.min || (a.unit < b.unit ? -1 : 1));
}
// The lines of a share. Each line goes to the processor with the least to do, `of` machines of four; the processors
// are then dealt to the machines, the fullest with the emptiest. It goes by the list alone, so every machine finds
// the same shares, and a unit that is read stays in its share
export function shareOf(lines, share, of, each = 4) {
  const min = (l) => Number(/# (\d+) min/.exec(l)?.[1] ?? 1), bins = Array.from({ length: of * each }, () => ({ sum: 0, at: [] }));
  lines.map((l, i) => [min(l), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([w, i]) => {
    const b = bins.reduce((x, y) => (y.sum < x.sum ? y : x));
    b.sum += w; b.at.push(i);
  });
  bins.sort((a, b) => b.sum - a.sum);
  const mine = bins.filter((_, i) => { const q = Math.floor(i / of), r = i % of; return (q % 2 ? of - 1 - r : r) === share; });
  return { lines: mine.flatMap((b) => b.at).sort((a, b) => min(lines[b]) - min(lines[a]) || a - b).map((i) => lines[i]),
    longest: Math.max(0, ...mine.map((b) => b.sum)), whole: mine.reduce((s, b) => s + b.sum, 0) };
}

// ---- the records, as the readings take them -----------------------------------------------------------------------
// A unit's record where it stands whole and is the folder's. The two parts of a tall liquid column are one record. The
// four baths of the fourth edition draw in the middle of a move, and a spring's places hold the bath's heat there at any
// step (Bath.lean): the walk's own temperature is its bath's. What the looks' heat of the travel stands over it is no
// heat of the places, so an energy loses 3 k (t - T) a molecule
export function getter(dir) {
  const folder = folderOf(dir), read = (u) => {
    const f = fileOf(dir, u);
    if (!fs.existsSync(f) || !fs.existsSync(f.replace(/json$/, 'done'))) return null;
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    // a unit L:<phase>:<T>:7 walks under law 7 and hears the folder's law
    const seven = /^L:.*:7$/.test(u);
    if (seven && j.digest !== LAW7) throw new Error(`${u} is refused: it walked under ${j.digest} and not law 7`);
    if (!settled(j)) throw new Error(`${u} is refused: it was read before it had settled, its bath at ${j.kept?.noise?.[0]} a ps`);
    mayWalk(folder, { unit: j.unit, digest: seven ? j.row.other : j.digest, edition: j.edition, scale: j.scale });
    return j;
  };
  return (u) => {
    const whole = read(u);
    if (whole || !/^R3:/.test(u)) return whole;
    const [a, b] = ['a', 'b'].map((h) => read(`${u}:${h}`));
    if (!a || !b) return null;
    return { ...a, unit: u, steps: a.steps + b.steps, temps: [...a.temps, ...b.temps],
      kept: { ...a.kept, passes: a.kept.passes + b.kept.passes, segments: [...a.kept.segments, ...b.kept.segments] } };
  };
}
// a record of R2, R3 or R6 at its bath's temperature: what row5j.mjs's reading takes with no table of a cooler walk
export function atBath(j) {
  if (!j?.kept) return j;
  if (j.temps) return { ...j, temps: j.temps.map((x) => ({ ...x, t: x.T, looked: x.t, e: x.e - (3.0 * KB * j.n * (x.t - x.T)) })) };
  return j.seen ? { ...j, t: j.T, looked: j.t } : j;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [verb, file, share = 0, of = 1] = process.argv.slice(2);
  // stands FILE: whether a record's .done and .json stand and it is one that settled, the exit
  if (verb === 'stands') process.exit(fs.existsSync(file) && fs.existsSync(file.replace(/json$/, 'done')) && settled(JSON.parse(fs.readFileSync(file, 'utf8'))) ? 0 : 1);
  const lines = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean);
  if (verb === 'share') {
    const s = shareOf(lines, Number(share), Number(of));
    s.lines.forEach((l) => console.log(l));
    console.error(`share ${share} of ${of}: ${s.lines.length} units, ${s.whole} processor minutes, ${s.longest} minutes four at once`);
  } else if (verb === 'shares') {
    const n = Number(share);
    for (let i = 0; i < n; i++) { const s = shareOf(lines, i, n); console.log(`share ${i}: ${s.lines.length} units, ${s.whole} processor minutes, ${s.longest} minutes four at once`); }
  } else { console.log('usage: node pass5e.mjs share LIST SHARE OF | shares LIST OF | stands FILE'); process.exit(2); }
}
