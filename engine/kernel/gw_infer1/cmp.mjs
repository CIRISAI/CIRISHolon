// cmp.mjs: the instrument's comparer, two commands, written from the sheet's sections 8 and 9 (README 1, 3.5, 3.6,
// 10.3, 11.1; stake section 8, G4 and G10b). A blind comparer written from the same sheet is held equal to this one
// field by field (G4, G10b), so every output follows the sheet's schema: its keys in its order, every number a JSON
// number in full double precision.
//
//   node cmp.mjs logits <fileA> <fileB> --out <file.json>
//   node cmp.mjs timing <file.jsonl> [<file.jsonl> ...] --group <name>=<cell>,<cell>,... [--group ...] --out <file.json>
//
// Exit 0 when the output is written; 2 on an error (README conventions): an empty file, unequal lengths or a length
// that is not a multiple of 1,024 bytes (sheet section 8, "an error ..., never a count"), a raw line not as the sheet
// has it, a missing argument. An error writes its message on standard error and no output file. On success nothing
// is printed: `g10.mjs b` runs this program over sealed lines and captures both streams (README 8), and no message
// of this file quotes a value of a raw line.
//
// The seal (README 8; stake section 7, "The seal"): a timing output over a group holding a sealed cell is written
// only under a directory named `sealed`; any other `--out` is refused before a line is read.
//
// Exports: compareLogits(a, b) -> object (throws on the sheet's errors); compareLogitsFiles(fileA, fileB);
// parseTimingText(text, label) -> lines; median(xs); timingGroups(lines, groups) -> {groups}; separated(cellOut, L);
// parseArgs(argv) -> opts; main(opts) -> exit code.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CELLS } from './lib/names.mjs';
import * as paths from './lib/paths.mjs';

const STEP_BYTES = 1024;   // sheet section 8: a record is 256 logits of 4 bytes
const LOGITS = 256;

const hex8 = (x) => (x >>> 0).toString(16).padStart(8, '0');
function popcount(x) {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  x = (x + (x >>> 4)) & 0x0f0f0f0f;
  return Math.imul(x, 0x01010101) >>> 24;
}

// ----- Sheet section 8: two logits files -----

// compareLogits(a, b) -> {bytes_compared, logits_compared, differing_logits, differing_bits, per_step, cells}.
// A logit differs when its 32 bits differ (+0.0 and -0.0 differ). `step` is the record number floor(o / 1024), not a
// sequence step; `index` is (o / 4) mod 256; a_hex, b_hex the 32 bits read little-endian, 8 lowercase hex digits.
export function compareLogits(a, b) {
  if (!(a instanceof Uint8Array) || !(b instanceof Uint8Array)) throw new Error('cmp: logits are not bytes');
  if (a.length === 0 || b.length === 0) throw new Error('cmp: a logits file is empty');
  if (a.length !== b.length) throw new Error('cmp: the two logits files differ in length');
  if (a.length % STEP_BYTES !== 0) throw new Error('cmp: a logits file length is not a multiple of 1,024 bytes');
  const ba = Buffer.from(a.buffer, a.byteOffset, a.length);
  const bb = Buffer.from(b.buffer, b.byteOffset, b.length);
  const da = new DataView(a.buffer, a.byteOffset, a.length);
  const db = new DataView(b.buffer, b.byteOffset, b.length);
  const perStep = [];
  const cells = [];
  let differingLogits = 0;
  let differingBits = 0;
  const records = a.length / STEP_BYTES;
  for (let s = 0; s < records; s++) {
    const o0 = s * STEP_BYTES;
    if (ba.compare(bb, o0, o0 + STEP_BYTES, o0, o0 + STEP_BYTES) === 0) continue;
    let k = 0;
    for (let i = 0; i < LOGITS; i++) {
      const x = da.getUint32(o0 + 4 * i, true);
      const y = db.getUint32(o0 + 4 * i, true);
      if (x !== y) {
        k++;
        differingBits += popcount(x ^ y);
        cells.push({ step: s, index: i, a_hex: hex8(x), b_hex: hex8(y) });
      }
    }
    perStep.push({ step: s, differing_logits: k });
    differingLogits += k;
  }
  return {
    bytes_compared: a.length, logits_compared: a.length / 4, differing_logits: differingLogits,
    differing_bits: differingBits, per_step: perStep, cells,
  };
}

// compareLogitsFiles(fileA, fileB): reads both whole (sheet section 8), then compareLogits.
export function compareLogitsFiles(fileA, fileB) {
  return compareLogits(readFileSync(fileA), readFileSync(fileB));
}

// ----- Sheet section 9: raw timing files -----

const RAW_KEYS = ['session', 'cell', 'pair', 'arm', 'block', 'pass', 'warmup', 'ms', 'digest_ok'];
const PAIR_ARMS = Object.freeze({ real: ['A', 'B'], nullA: ['A', 'A2'], nullB: ['B', 'B2'] });
const isPlant = (pair) => typeof pair === 'string' && pair.startsWith('plant:') && pair.length > 'plant:'.length;
// The arms of a pair, first then second: the ratio is first over second (A/B, A/A2, B/B2, P/A).
const pairArms = (pair) => (isPlant(pair) ? ['P', 'A'] : PAIR_ARMS[pair] ?? null);

// parseTimingText(text, label) -> raw line objects. Each non-blank line is one JSON object with exactly the sheet's
// nine keys; an error names the file and the line number and the key, never a value (README 8: a sealed line holds a
// time).
export function parseTimingText(text, label) {
  const out = [];
  const lines = text.split('\n');
  for (let n = 0; n < lines.length; n++) {
    const s = lines[n].trim();
    if (s === '') continue;
    const where = `cmp: ${label} line ${n + 1}`;
    let o;
    try { o = JSON.parse(s); } catch { throw new Error(`${where}: not one JSON object`); }
    if (o === null || typeof o !== 'object' || Array.isArray(o)) throw new Error(`${where}: not one JSON object`);
    const keys = Object.keys(o);
    for (const k of keys) if (!RAW_KEYS.includes(k)) throw new Error(`${where}: a key outside the sheet's nine`);
    for (const k of RAW_KEYS) if (!(k in o)) throw new Error(`${where}: no key ${k}`);
    if (o.session !== 1 && o.session !== 2 && o.session !== 3) throw new Error(`${where}: session is not 1, 2 or 3`);
    if (typeof o.cell !== 'string' || o.cell === '') throw new Error(`${where}: cell is not a name`);
    const arms = pairArms(o.pair);
    if (!arms) throw new Error(`${where}: pair is not real, nullA, nullB or plant:<name>`);
    if (!arms.includes(o.arm)) throw new Error(`${where}: arm is not an arm of its pair`);
    if (!Number.isInteger(o.block)) throw new Error(`${where}: block is not an integer`);
    if (!Number.isInteger(o.pass)) throw new Error(`${where}: pass is not an integer`);
    if (typeof o.warmup !== 'boolean') throw new Error(`${where}: warmup is not a boolean`);
    if (typeof o.ms !== 'number' || !Number.isFinite(o.ms) || o.ms < 0) throw new Error(`${where}: ms is not a time`);
    if (typeof o.digest_ok !== 'boolean') throw new Error(`${where}: digest_ok is not a boolean`);
    out.push(o);
  }
  return out;
}

// median(xs): sorted ascending; x[(n-1)/2] for odd n, (x[n/2 - 1] + x[n/2]) / 2 for even n, in double precision.
export function median(xs) {
  if (!Array.isArray(xs) || xs.length === 0) throw new Error('cmp: the median of no values');
  const x = [...xs].sort((p, q) => p - q);
  const n = x.length;
  return n % 2 === 1 ? x[(n - 1) / 2] : (x[n / 2 - 1] + x[n / 2]) / 2;
}

const byteOrder = (p, q) => Buffer.compare(Buffer.from(p, 'utf8'), Buffer.from(q, 'utf8'));
const SESSIONS = [1, 2, 3];

// The pairs of a cell in the sheet's order: real, nullA, nullB, then plant pairs by name in byte order.
function orderPairs(names) {
  const fixed = ['real', 'nullA', 'nullB'].filter((p) => names.has(p));
  const plants = [...names].filter(isPlant).sort(byteOrder);
  return [...fixed, ...plants];
}

// One group (sheet section 9). Over the lines with warmup false (README 14, item 6: the comparers ignore warm-up
// lines):
// - a pair of a cell in a session is absent when neither of its arms has a line;
// - a pair that is not absent is void when any of its lines has digest_ok false, or when one arm has lines and the
//   other none;
// - a cell is void in a session when any pair of it that is not absent is void, or when it has no line in that
//   session: then every pair of that cell is reported void (not absent) in that session;
// - the pairs of a cell are those that have a line in any session; sessions are reported 1, 2, 3.
// For a pair neither void nor absent: each arm's median, ln_r = Math.log(med_first / med_second).
// M: the count of null ratios (nullA, nullB) neither void nor absent, over every cell and session of the group; L the
// largest |ln_r| over them (null when M is 0); own_L the same over one cell's own nulls (null when it has none).
// Plant pairs are reported and enter neither M nor L. Cells are reported in the order the group names them.
function oneGroup(lines, { name, cells }) {
  const want = new Set(cells);
  // data: cell -> pair -> session -> arm -> {ms: [], bad}
  const data = new Map(cells.map((c) => [c, new Map()]));
  const cellSessions = new Map(cells.map((c) => [c, new Set()]));
  for (const l of lines) {
    if (l.warmup || !want.has(l.cell)) continue;
    cellSessions.get(l.cell).add(l.session);
    const byPair = data.get(l.cell);
    if (!byPair.has(l.pair)) byPair.set(l.pair, new Map());
    const bySession = byPair.get(l.pair);
    if (!bySession.has(l.session)) bySession.set(l.session, new Map());
    const byArm = bySession.get(l.session);
    if (!byArm.has(l.arm)) byArm.set(l.arm, { ms: [], bad: false });
    const a = byArm.get(l.arm);
    a.ms.push(l.ms);
    if (!l.digest_ok) a.bad = true;
  }
  const nulls = [];
  const outCells = [];
  for (const c of cells) {
    const byPair = data.get(c);
    const pairNames = orderPairs(new Set(byPair.keys()));
    // Per session: each pair's state before the cell's void, then the cell's void.
    const state = new Map();
    for (const s of SESSIONS) {
      const row = new Map();
      let cellVoid = !cellSessions.get(c).has(s);
      for (const p of pairNames) {
        const [first, second] = pairArms(p);
        const byArm = byPair.get(p).get(s) ?? new Map();
        const f = byArm.get(first);
        const g = byArm.get(second);
        const nf = f ? f.ms.length : 0;
        const ng = g ? g.ms.length : 0;
        const absent = nf === 0 && ng === 0;
        const isVoid = !absent && ((f?.bad ?? false) || (g?.bad ?? false) || (nf === 0) !== (ng === 0));
        if (isVoid) cellVoid = true;
        row.set(p, { absent, isVoid, f, g });
      }
      state.set(s, { row, cellVoid });
    }
    const outPairs = [];
    const own = [];
    for (const p of pairNames) {
      const sessions = [];
      for (const s of SESSIONS) {
        const { row, cellVoid } = state.get(s);
        const { absent, f, g } = row.get(p);
        if (cellVoid) {
          sessions.push({ session: s, median_first: null, median_second: null, ln_r: null, void: true, absent: false });
        } else if (absent) {
          sessions.push({ session: s, median_first: null, median_second: null, ln_r: null, void: false, absent: true });
        } else {
          // Not void: both arms have lines (README 14, sheet section 9).
          const mf = median(f.ms);
          const ms2 = median(g.ms);
          const lnR = Math.log(mf / ms2);
          if (!Number.isFinite(lnR)) throw new Error(`cmp: group ${name}, cell ${c}, pair ${p}, session ${s}: the ratio of medians has no finite logarithm`);
          sessions.push({ session: s, median_first: mf, median_second: ms2, ln_r: lnR, void: false, absent: false });
          if (p === 'nullA' || p === 'nullB') { nulls.push(Math.abs(lnR)); own.push(Math.abs(lnR)); }
        }
      }
      outPairs.push({ pair: p, sessions });
    }
    outCells.push({ cell: c, own_L: own.length ? Math.max(...own) : null, pairs: outPairs });
  }
  return { name, M: nulls.length, L: nulls.length ? Math.max(...nulls) : null, cells: outCells };
}

// timingGroups(lines, groups) -> {groups: [...]}, each group computed alone, in the order given.
export function timingGroups(lines, groups) {
  if (!Array.isArray(groups) || groups.length === 0) throw new Error('cmp: no group named');
  return { groups: groups.map((g) => oneGroup(lines, g)) };
}

// separated(cellOut, L) -> {separated: bool, sign: 1 | -1 | null}: stake section 7, "Groups, bands and separated": a
// cell is separated when its real pair is not void in any session and |ln r| > L in all three sessions with the
// same sign (sign 1: ln r > 0, the kernel slower). Applied by the scorers to values both comparers agree on (G10b);
// it is no field of the sheet's output.
export function separated(cellOut, L) {
  const no = { separated: false, sign: null };
  if (L == null) return no;
  const real = cellOut.pairs.find((p) => p.pair === 'real');
  if (!real) return no;
  const ss = SESSIONS.map((s) => real.sessions.find((x) => x.session === s));
  if (ss.some((x) => !x || x.void || x.absent || x.ln_r == null)) return no;
  if (!ss.every((x) => Math.abs(x.ln_r) > L)) return no;
  if (ss.every((x) => x.ln_r > 0)) return { separated: true, sign: 1 };
  if (ss.every((x) => x.ln_r < 0)) return { separated: true, sign: -1 };
  return no;
}

// A group argument `<name>=<cell>,<cell>,...`: the name ends at the first `=` (cell names hold no comma and no equals
// sign, README 2.6).
function parseGroup(arg) {
  const i = arg.indexOf('=');
  if (i <= 0) throw new Error('cmp: --group takes <name>=<cell>,<cell>,...');
  const name = arg.slice(0, i);
  const rest = arg.slice(i + 1);
  const cells = rest === '' ? [] : rest.split(',');
  if (cells.some((c) => c === '')) throw new Error(`cmp: group ${name} names an empty cell`);
  if (new Set(cells).size !== cells.length) throw new Error(`cmp: group ${name} names a cell twice`);
  return { name, cells };
}

const usage = 'usage: node cmp.mjs logits <fileA> <fileB> --out <file.json> | '
  + 'node cmp.mjs timing <file.jsonl> [...] --group <name>=<cell>,... [--group ...] --out <file.json>';

// parseArgs(argv) -> {command, files, group: [str], out}.
export function parseArgs(argv) {
  const o = { command: argv[0], files: [], group: [], out: null };
  if (o.command !== 'logits' && o.command !== 'timing') throw new Error(usage);
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' || a === '--group') {
      if (i + 1 >= argv.length) throw new Error(usage);
      if (a === '--out') o.out = argv[++i];
      else o.group.push(argv[++i]);
    } else if (a.startsWith('--')) {
      throw new Error(`${usage} (at ${a})`);
    } else {
      o.files.push(a);
    }
  }
  return o;
}

// The directory components of a path, for the seal's test: the output of a group holding a sealed cell lies under a
// directory named `sealed`.
const underSealed = (file) => resolve(file).split(sep).slice(0, -1).includes('sealed');

// main(opts) -> exit code. opts: {command: 'logits' | 'timing', files: [str], group: [str | {name, cells}], out: str}.
// `out` here is the output file (the sheet's --out), not a record directory; `runDir` is not read: this program
// touches no path under $RUN but the files it is given.
export async function main(opts) {
  try {
    paths.S();   // README conventions: a program refuses to start without GW_INFER1_SCRATCH
    if (!opts || (opts.command !== 'logits' && opts.command !== 'timing')) throw new Error(usage);
    if (typeof opts.out !== 'string' || opts.out === '') throw new Error('cmp: --out names no file');
    const files = opts.files ?? [];
    let result;
    if (opts.command === 'logits') {
      if (files.length !== 2) throw new Error('cmp: logits takes exactly two files');
      result = compareLogitsFiles(files[0], files[1]);
    } else {
      if (files.length === 0) throw new Error('cmp: timing takes at least one raw file');
      const groups = (opts.group ?? []).map((g) => (typeof g === 'string' ? parseGroup(g) : g));
      if (groups.length === 0) throw new Error('cmp: timing takes at least one --group');
      const sealedCells = new Set(CELLS.filter((c) => c.sealed).map((c) => c.name));
      for (const g of groups) {
        if (g.cells.some((c) => sealedCells.has(c)) && !underSealed(opts.out)) {
          throw new Error(`cmp: group ${g.name} holds a sealed cell; its output is written only under a sealed/ directory (README 8)`);
        }
      }
      const lines = files.flatMap((f) => parseTimingText(readFileSync(f, 'utf8'), f));
      result = timingGroups(lines, groups);
    }
    mkdirSync(dirname(resolve(opts.out)), { recursive: true });
    writeFileSync(opts.out, JSON.stringify(result) + '\n');
    return 0;
  } catch (e) {
    console.error(e.message);
    return 2;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let code;
  try {
    code = await main(parseArgs(process.argv.slice(2)));
  } catch (e) {
    console.error(e.message);
    code = 2;
  }
  process.exitCode = code;
}
