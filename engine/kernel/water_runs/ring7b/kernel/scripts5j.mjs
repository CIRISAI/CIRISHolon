// The S5j scripts (briefs/JOINED.md B9) on the module of the joined law, one file for the gate, the planted faults
// and the hosts: the module's map, the two maps' forms, the pins, the hashes, the record after a call, and a run. An
// instance and the words of the earlier tiers come from scripts5o.mjs, scripts5z.mjs, scripts5y.mjs and
// scripts5x.mjs. The steps of a script are the pins' `calls` (PINS5J_SHAPE.md), a call of an export or a write of the
// gate's whose name begins with @. A record is an array in the order of FIELDS, in scripts5x.mjs's forms; the return
// of a call that returns an f64 is its bits. A field and its pin are compared by their texts. A trap ends a script:
// its record is one text.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as X5 from './scripts5x.mjs';
import * as Y5 from './scripts5y.mjs';
import * as Z5 from './scripts5z.mjs';
import * as O5 from './scripts5o.mjs';

const here = dirname(fileURLToPath(import.meta.url));

// ---- the module's map (src_s5j/00_memory.wat; the head of water5/seat5.rs) ----------------------------------------
export { REC, REC_BYTES, R5, F5, bits, fromBits, fnv, fresh, text, TERM5, KICE5, LBANK5, LNODE5, NODE_BYTES, XMAP5,
  MAP_BYTES, ZCON5 } from './scripts5z.mjs';
export const JW5 = 0x63D0000, JHEAD5 = 0x63D0040, JROW5 = 0x63D00C0, SEAT5 = 0x63D1000, JGRID5 = 0x63E2000;
export const JPHI5 = 0x63EA000, JTAB5 = 0x63F2000, YMAP5 = 0x6410000, YWORK5 = 0x6470000, ZMAP5 = 0x67A0000;
export const ZWORK5 = 0x6810000, PAGES = 1679, TERM_BYTES = 64;
// the module's own rows of the law: the far pull's and the seat's, each in TERM5's form, its kind first
export const FAR_ROW = JROW5, SEAT_ROW = JROW5 + 64;
// the regions, in the order of the memory: a name of the text, its base and its bytes
export const REGIONS = [['JW5', JW5, 64], ['JHEAD5', JHEAD5, 128], ['JROW5', JROW5, 128], ['SEAT5', SEAT5, 69120],
  ['JGRID5', JGRID5, 32768], ['JPHI5', JPHI5, 32768], ['JTAB5', JTAB5, 65536], ['YMAP5', YMAP5, 360576],
  ['YWORK5', YWORK5, 3289856], ['ZMAP5', ZMAP5, 393344], ['ZWORK5', ZWORK5, 902992]];
// the bits of z_law's mask that are law 5's own, beside law 4's: each leaves its part out
export const OFF = { seat: 512, far: 1024, cloud: 2048 };
// the maps' rows: a head of 128 bytes, and where each word of a row stands. A triple's kind and its flag are an i32
const HEAD_BYTES = 128, YROW_BYTES = 176, ZROW_BYTES = 256, YROWS = 2048, ZROWS = 1536;
const YWORDS = { solved: 18, limit: 19, arms: 20, k: 21 }, ZWORDS = { mean: 27, more: 29, limit: 30, arms: 31 };
const ZINTS = { k: 224, flag: 228 };

const PINS = join(here, 'pins5j.json');
export const pins = existsSync(PINS) ? JSON.parse(readFileSync(PINS, 'utf8'))
  : { fields: [], hashes: {}, back: { scripts: [] }, calls: {}, scripts: {} };
// the scripts, in the order of the pins
export const NAMES = Object.keys(pins.calls);

// ---- the record after a call --------------------------------------------------------------------------------------
// the 53 fields of every record of S5o, five of this module, and the law's eight of a frame
const EVERY = 53;
export const FIELDS = [...O5.FIELDS.slice(0, EVERY), 'j_own', 'j_sheet', 'j_points', 'j_hash', 'j_digest',
  ...O5.FIELDS.slice(EVERY)];
const hex = (x) => `0x${BigInt.asUintN(64, BigInt(x)).toString(16).padStart(16, '0')}`;
// reads: as scripts5z.mjs takes it
export function record(m, ret, reads) {
  const { X, d } = m, r = O5.record(m, ret, reads), frame = r.splice(EVERY);
  return [...r, X5.bits(X.j_own()), X5.bits(X.j_sheet()), X.j_points(), hex(X.j_hash()),
    hex(d.getBigInt64(Z5.ZCON5 + 576, true)), ...frame];
}
// the module's return of a call, a real's as its bits
export function call(m, step, e) {
  const ret = O5.call(m, step, e);
  return ['j_own', 'j_sheet'].includes(step[0]) ? X5.bits(ret) : ret;
}
// the bytes of a map that a script lays: the pins' own words, or the older maps as olderMaps() lays them
const laidBytes = {};
function mapBytes(key) {
  if (key in pins) return (laidBytes[key] ??= Buffer.from(pins[key], 'hex'));
  if (!(key in laidBytes)) {
    const map = olderMaps(), m = bytesOf(map);
    for (const [name, w] of [['older_pairs', 'pairs'], ['older_triples', 'thirds']]) {
      laidBytes[name] = m.u8.slice(baseOf(w), rowAt(w, map[w].length));
    }
  }
  return laidBytes[key];
}
// a step that is the gate's own write
function write(m, step) {
  const [name, [at, key]] = step;
  if (name === '@map') m.u8.set(mapBytes(key), at);
  else X5.write(m, step);
}

// ---- the hashes that the scripts name -----------------------------------------------------------------------------
export const baseOf = (which) => (which === 'pairs' ? YMAP5 : ZMAP5);
// the hash of a map's head and its first n rows, as the fits take it
export function mapHash(m, which, n) {
  const at = baseOf(which);
  return BigInt.asIntN(64, X5.fnv(m.u8, at, rowAt(which, n) - at));
}
// what a call hashes, over the bytes that stand when it is made
function hashed(m, [name, args]) {
  const over = (at, n) => X5.fnv(m.u8, at, n), n = args[0];
  if (name === 'x_fit') return over(X5.XMAP5, X5.MAP_BYTES);
  if (name === 'y_fit') return n > 0 && n <= YROWS ? mapHash(m, 'pairs', n) : null;
  if (name === 'z_fit') return n > 0 && n <= ZROWS ? mapHash(m, 'thirds', n) : null;
  if (name.endsWith('_law')) return n >= 0 && n <= 5 ? over(X5.REC(n), X5.REC_BYTES) : null;
  return name === 'l_dimer' ? over(X5.LNODE5, X5.NODE_BYTES) : over(X5.KICE5, 4096);
}
// Each hash that the pins name, over this module's own bytes: the scripts are walked with the pins' hashes, and a
// name is the pins' where a call that hands it stands on bytes of that hash. Else it is the first such bytes' own.
export function hashes(mod) {
  const out = {}, same = (a, b) => BigInt.asUintN(64, BigInt(a)) === BigInt.asUintN(64, BigInt(b));
  for (const nm of NAMES) {
    const m = X5.fresh(mod);
    for (const s of pins.calls[nm]) {
      if (s[0].startsWith('@')) { write(m, s); continue; }
      for (const a of s[1].filter((x) => x in pins.hashes)) {
        if (a in out && same(out[a], pins.hashes[a])) continue;
        const h = hashed(m, s);
        if (h !== null && (!(a in out) || same(h, pins.hashes[a]))) out[a] = BigInt.asUintN(64, h);
      }
      try { call(m, s, pins.hashes); } catch { break; }
    }
  }
  return out;
}

// ---- a run --------------------------------------------------------------------------------------------------------
// run a script on a new instance: the calls' texts, their records and the instance at its end. e is the hashes, the
// module's own or the pins'
export function run(mod, nm, e) {
  const m = X5.fresh(mod), recs = [], calls = [];
  for (const s of pins.calls[nm]) {
    if (s[0].startsWith('@')) { write(m, s); continue; }
    calls.push(X5.text(s));
    let ret;
    try { ret = call(m, s, e); } catch (x) { recs.push([`a trap: ${x.message}`]); break; }
    recs.push(record(m, ret, s[2]));
  }
  return { calls, recs, m };
}
// the first field of a run's records that is not the pin's, as a text, or null where every record is
export function apart(nm, recs) {
  const pin = pins.scripts[nm], steps = pins.calls[nm].filter(([name]) => !name.startsWith('@'));
  for (let i = 0; i < Math.max(pin.length, recs.length); i++) {
    const r = recs[i] ?? [], p = pin[i] ?? [], n = Math.max(r.length, p.length);
    const j = Array.from({ length: n }).findIndex((_, q) => String(r[q]) !== String(p[q]));
    if (j < 0) continue;
    const say = r.length === 1 ? r[0] : `${FIELDS[j]} ${r[j]} against ${p[j]}`;
    return `${nm} call ${i + 1}, ${steps[i] ? X5.text(steps[i]) : 'none'}: ${say}`;
  }
  return null;
}

// ---- a map in the module ------------------------------------------------------------------------------------------
// A map of the hosts: { source, by, head, molecule, names: { pairs, thirds }, pairs, thirds }. The head is one for
// the two maps, in bohr, cubic bohr, e and hartree. A pair is { k, solved, limit, arms, c } and a triple { k, mean,
// more, flag, limit, arms, c }: where it came from, the parts of its energy in hartree by the names of choice 7, its
// coordinates in bohr. `more` is what CCSD adds to the mean field, and `flag` is 1 where it is solved.
export const PAIR_KINDS = ['the engine\'s record', 'visited under earlier laws', 'most doubt', 'before a fall',
  'the law\'s lowest', 'visited by the law', 'seeded, 8 to 15 bohr', 'seeded, at 18 bohr', 'visited by law 5',
  'before law 5\'s fall'];
export const APART = 6, AFAR = 7, VISITED = 8, FELL = 9;
export const HEAD = [['q', 8], ['bend', 16], ['arm', 40], ['sin', 48], ['cos', 56], ['seat', 64], ['c6', 72],
  ['cut', 80]];
export const PARTS = { pairs: ['solved', 'limit', 'arms'], thirds: ['mean', 'more', 'limit', 'arms'] };
const FORM = { pairs: { at: YMAP5, words: YWORDS, ints: {}, bytes: YROW_BYTES, rows: YROWS, c: 18 },
  thirds: { at: ZMAP5, words: ZWORDS, ints: ZINTS, bytes: ZROW_BYTES, rows: ZROWS, c: 27 } };
export const rowAt = (which, i) => FORM[which].at + HEAD_BYTES + (FORM[which].bytes * i);
export const rowsLaid = ({ d }, which) => d.getInt32(FORM[which].at, true);
export const room = (which) => FORM[which].rows;
export function headOf({ d }, which = 'pairs') {
  const f = (o) => d.getFloat64(FORM[which].at + o, true);
  return Object.fromEntries(HEAD.map(([n, o]) => [n, n === 'bend' ? [f(o), f(o + 8), f(o + 16)] : f(o)]));
}
export function layHead({ d }, which, n, source, head) {
  const { at } = FORM[which];
  for (let o = 0; o < HEAD_BYTES; o += 8) d.setFloat64(at + o, 0.0, true);
  d.setInt32(at, n, true); d.setInt32(at + 4, source, true);
  for (const [w, o] of HEAD) [head[w]].flat().forEach((x, i) => d.setFloat64(at + o + (8 * i), x, true));
}
export function layRow({ d }, which, i, p) {
  const at = rowAt(which, i), { words, ints, bytes } = FORM[which];
  for (let o = 0; o < bytes; o += 8) d.setFloat64(at + o, 0.0, true);
  p.c.forEach((x, q) => d.setFloat64(at + (8 * q), x, true));
  for (const [w, o] of Object.entries(words)) d.setFloat64(at + (8 * o), p[w] ?? 0.0, true);
  for (const [w, o] of Object.entries(ints)) d.setInt32(at + o, p[w] ?? 0, true);
}
export function rowOf({ d }, which, i) {
  const at = rowAt(which, i), { words, ints, c } = FORM[which], f = (o) => d.getFloat64(at + (8 * o), true);
  return { ...Object.fromEntries(Object.entries(words).map(([w, o]) => [w, f(o)])),
    ...Object.fromEntries(Object.entries(ints).map(([w, o]) => [w, d.getInt32(at + o, true)])),
    c: Array.from({ length: c }, (_, q) => f(q)) };
}
export const rowsOf = (m, which) => Array.from({ length: rowsLaid(m, which) }, (_, i) => rowOf(m, which, i));
// the energy that the law reads: a row's parts in their order
export const wholeOf = (which, p) => PARTS[which].reduce((s, w) => s + p[w], 0.0);
export function layMaps(m, map) {
  for (const w of ['pairs', 'thirds']) {
    const n = map[w].length;
    if (n > FORM[w].rows) throw new Error(`${n} ${w}, and the map has room for ${FORM[w].rows}`);
    layHead(m, w, map[w].length, map.source, map.head);
    map[w].forEach((p, i) => layRow(m, w, i, p));
  }
}
// The maps that a module's own bytes lay. What the bytes do not hold, the triples' kinds by name, the solved molecule
// and what solved the rows, is map5j.json's where its head and its counts are the module's.
export function mapsOf(m) {
  const file = join(here, 'map5j.json'), j = existsSync(file) ? readMaps(file) : null, head = headOf(m);
  const [pairs, thirds] = ['pairs', 'thirds'].map((w) => rowsOf(m, w));
  const same = j && JSON.stringify(j.head) === JSON.stringify(head) && j.pairs.length === pairs.length
    && j.thirds.length === thirds.length;
  const { by, molecule, names } = same ? j
    : { by: 'the module', molecule: null, names: { pairs: PAIR_KINDS, thirds: null } };
  return { source: m.d.getInt32(YMAP5 + 4, true), by, head, molecule, names, pairs, thirds };
}
// The third water's two maps in the new head, from the bytes of kernel_s5z.wasm: its charge, its bending, the shape
// of its record 3, no seat, no far pull, the cut at 8 bohr. A row's energy stands in its first part.
export function olderMaps() {
  const m = X5.fresh(new WebAssembly.Module(readFileSync(join(here, 'kernel_s5z.wasm')))), { d } = m;
  const f = (at) => d.getFloat64(at, true), row = (at, n) => Array.from({ length: n }, (_, q) => f(at + (8 * q)));
  const rec = X5.REC(1);   // laws 1 to 4 share the shape
  const [ny, nz] = [d.getInt32(Y5.YMAP5, true), d.getInt32(Z5.ZMAP5, true)];
  const { counts } = JSON.parse(readFileSync(join(here, 'map5z.json'), 'utf8'));
  return { source: d.getInt32(Y5.YMAP5 + 4, true), by: 'kernel_s4p.wasm and kernel_s4t.wasm', molecule: null,
    head: { q: f(Y5.YMAP5 + 8), bend: row(Z5.ZMAP5 + 16, 3), arm: f(rec + 120), sin: f(rec + 128), cos: f(rec + 136),
      seat: 0.0, c6: 0.0, cut: 8.0 },
    names: { pairs: PAIR_KINDS, thirds: Object.keys(counts) },
    pairs: Array.from({ length: ny }, (_, i) => {
      const v = row(Y5.YROW(i), 20);
      return { k: v[19], solved: v[18], limit: 0.0, arms: 0.0, c: v.slice(0, 18) };
    }),
    thirds: Array.from({ length: nz }, (_, i) => {
      const v = row(Z5.ZROW(i), 29);
      return { k: v[28], mean: v[27], more: 0.0, flag: 0, limit: 0.0, arms: 0.0, c: v.slice(0, 27) };
    }) };
}

// ---- the maps' file and their fragments ---------------------------------------------------------------------------
const FIELDS_OF = { pairs: ['k', ...PARTS.pairs], thirds: ['k', ...PARTS.thirds, 'flag'] };
export function writeMaps(file, map) {
  const what = 'pairs and triples of waters solved by the kernel: the molecule\'s head in bohr, e and hartree; a '
    + 'pair is its kind, its energy less the two alone as solved, what the space\'s limit adds, what the arms '
    + 'answer, 18 coordinates; a triple is its kind, what the three hold past their pairs by the mean field, what '
    + 'CCSD adds, the limit\'s part, the arms\' part, 1 where CCSD is solved, 27 coordinates; O, H, H of each '
    + 'molecule, bohr';
  const { source, by, head, molecule, names } = map;
  const rows = (w) => map[w].map((p) => JSON.stringify([...FIELDS_OF[w].map((f) => p[f]), ...p.c])).join(',\n');
  writeFileSync(file, `${JSON.stringify({ what, solved_by: by, source, head, molecule, names }).slice(0, -1)},\n`
    + `"pairs":[\n${rows('pairs')}\n],\n"thirds":[\n${rows('thirds')}\n]}\n`);
}
export function readMaps(file) {
  const j = JSON.parse(readFileSync(file, 'utf8')), n = { pairs: 4, thirds: 6 };
  const rows = (w) => j[w].map((v) => ({ ...Object.fromEntries(FIELDS_OF[w].map((f, i) => [f, v[i]])),
    c: v.slice(n[w]) }));
  return { source: j.source, by: j.solved_by, head: j.head, molecule: j.molecule, names: j.names,
    pairs: rows('pairs'), thirds: rows('thirds') };
}
// a memory that holds the two maps and nothing else
function bytesOf(map) {
  const u8 = new Uint8Array(PAGES * 65536), m = { u8, d: new DataView(u8.buffer) };
  layMaps(m, map);
  return m;
}
// the two maps as the data segments that the module's text takes
export function fragments(map) {
  const bytes = bytesOf(map).u8;
  return [['9r_map5j.wat', 'pairs', '$YMAP5'], ['9u_map5j.wat', 'thirds', '$ZMAP5']].map(([name, w, base]) => {
    const { at, bytes: row } = FORM[w], b = bytes.subarray(at, at + HEAD_BYTES + (row * map[w].length)), lines = [];
    for (let i = 0; i < b.length; i += 32) {
      lines.push(`  "${Array.from(b.subarray(i, i + 32), (x) => `\\${x.toString(16).padStart(2, '0')}`).join('')}"`);
    }
    const what = `${map[w].length} solved ${w === 'pairs' ? 'pairs' : 'triples'}`;
    return [name, `;; generated by map5j.mjs: ${base}, ${what} `
      + `of waters and the molecule's head, briefs/JOINED.md B1 and B2\n(data (i32.const 0x${at.toString(16)
        .toUpperCase()})\n${lines.join('\n')})\n`];
  });
}
