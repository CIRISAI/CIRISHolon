// The S5x scripts (briefs/CROSSING.md B9) on the crossing module, one file for the gate, the planted faults and the
// demo: the module's map, the pins, an instance, the hashes, the record after a call, and a run. The law's own words
// come from scripts5l.mjs.
// The steps of a script are the pins' `calls` (PINS5X_SHAPE.md). A step is a call of an export, which leaves a record,
// or a write of the gate's into the module's memory, whose name begins with @, which leaves none. A record is an
// array in the order of FIELDS: 64-bit words as 0x and sixteen digits, i32 words as numbers, the return and
// m_transitions as decimal text, x_pair's return as its bits. A field and its pin are compared by their texts. A trap
// ends a script: its record is one text.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from './scripts5l.mjs';

// ---- the module's map (src_s5x/00_memory.wat; CROSSING.md B1, B2) -------------------------------------------------
export { HEAD0, LEDGER, CONST5, TERM5, R5, F5, KICE5, LW5, LBANK5, LNODE5, bits, fromBits, fnv, fresh } from './scripts5l.mjs';
export const XW5 = 0x5400000, XSCR5 = 0x5400100, XTAB5 = 0x5400400, XCON5 = 0x5401000, XMAP5 = 0x5402000, XWORK5 = 0x5410000;
export const TAB_BYTES = 3072, CON_BYTES = 1024, MAP_BYTES = 18144, REC_BYTES = 320, NODE_BYTES = 9424;
// record k of the law's bank, row k of the map, the row of kind 6 in TERM5
export const REC = (k) => L.LBANK5 + 32 + (REC_BYTES * k), ROW = (k) => XMAP5 + 64 + (160 * k), CROSS = L.TERM5 + 448;

export const pins = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'pins5x.json'), 'utf8'));
// the scripts, in the order of the pins
export const NAMES = Object.keys(pins.calls);

const hex = (x) => '0x' + BigInt.asUintN(64, BigInt(x)).toString(16).padStart(16, '0');
const row = (d, at, n) => Array.from({ length: n }, (_, i) => hex(d.getBigUint64(at + (8 * i), true))).join(' ');

// ---- the record after a call --------------------------------------------------------------------------------------
// the law's nineteen fields, six of this module, and the law's eight of a frame, which stand where a step reads one
const LAW = 19;
export const FIELDS = [...L.FIELDS.slice(0, LAW), 'x_hash', 'x_refusals', 'x_why', 'm_mom_bound', 'digests', 'forces',
  ...L.FIELDS.slice(LAW)];
// reads: 'digests' the fit's five, 'forces' the first eighteen words of F5, 'frame' S5's reads at a frame
export function record(m, ret, reads) {
  const { X, d } = m, r = L.record(m, ret, { frame: reads === 'frame' }), frame = r.splice(LAW);
  return [...r, hex(X.x_hash()), X.x_refusals(), X.x_why(), L.bits(X.m_mom_bound()),
    reads === 'digests' ? row(d, XCON5 + 512, 5) : '', reads === 'forces' ? row(d, L.F5, 18) : '', ...frame];
}

// ---- a step -------------------------------------------------------------------------------------------------------
// an argument is a number, the bits of an f64, or a hash by its name, with ` ^ 1` its lowest bit turned
const word = (a, e) => {
  if (typeof a === 'number') return a;
  if (a.startsWith('0x')) return L.fromBits(a);
  const [name, turned] = a.split(' ^ ');
  return BigInt.asIntN(64, BigInt(e[name]) ^ BigInt(turned ?? 0));
};
export const text = ([name, args]) => `${name}(${args.join(', ')})`;
// the gate's writes, each keeping the bytes it takes; @back writes the last n back, the last first
export function write(m, [name, args]) {
  const { u8, d } = m, [at, ...x] = args, keep = (n) => (m.kept ??= []).push([at, u8.slice(at, at + n)]);
  if (name === '@i32') { keep(4 * x.length); x.forEach((v, i) => d.setInt32(at + (4 * i), v, true)); }
  else if (name === '@f64') { keep(8 * x.length); x.forEach((v, i) => d.setBigUint64(at + (8 * i), BigInt(typeof v === 'number' ? L.bits(v) : v), true)); }
  else if (name === '@zero') { keep(x[0]); u8.fill(0, at, at + x[0]); }
  else if (name === '@back') for (let i = 0; i < at; i++) { const [to, b] = m.kept.pop(); u8.set(b, to); }
  else throw new Error(`no write ${name}`);
}
// the module's return of a call; x_pair's, an f64, as its bits
export function call(m, [name, args], e) {
  const ret = m.X[name](...args.map((a) => word(a, e)));
  return name === 'x_pair' ? L.bits(ret) : ret;
}

// ---- the hashes that the scripts name, over the module's own bytes ------------------------------------------------
// lf2 is record 2's as the fit writes it. The writes are the scripts' own: the dimers' law, turn's tie, and the zeros
// over the map's fitted rows. start(m), where it is given, takes the new instance first
export function hashes(mod, start) {
  const m = L.fresh(mod), { u8 } = m, step = (nm, w) => pins.calls[nm].find(([name]) => name === w);
  start?.(m);
  const nodes = () => L.fnv(u8, L.LNODE5, NODE_BYTES), map = () => L.fnv(u8, XMAP5, MAP_BYTES);
  const h = { fnv: L.fnv(u8, L.KICE5, 4096), lf0: L.fnv(u8, REC(0), REC_BYTES), lf1: L.fnv(u8, REC(1), REC_BYTES) };
  const lfn = nodes(), fx = map();
  m.X.m_boot();
  m.X.x_fit(BigInt.asIntN(64, fx));
  h.lf2 = L.fnv(u8, REC(2), REC_BYTES);
  write(m, step('turn', '@i32'));
  h.lfn = lfn; h.lfn2 = nodes();
  write(m, step('turn', '@f64'));
  h.lfnt = nodes(); h.fx = fx;
  write(m, step('refuse', '@zero'));
  h.fx0 = map();
  return h;
}

// ---- a run --------------------------------------------------------------------------------------------------------
// run a script on a new instance: the calls' texts, their records and the instance at its end. e is the hashes, the
// module's own or the pins'. on.start(m) takes the new instance; on.before(m, i, step) and on.after(m, i, step,
// record) stand round each call, i from 1
export function run(mod, nm, e, on = {}) {
  const m = L.fresh(mod), recs = [], calls = [];
  on.start?.(m);
  for (const s of pins.calls[nm]) {
    if (s[0].startsWith('@')) { write(m, s); continue; }
    calls.push(text(s));
    on.before?.(m, calls.length, s);
    let ret;
    try { ret = call(m, s, e); } catch (x) { recs.push([`a trap: ${x.message}`]); break; }
    const r = record(m, ret, s[2]);
    recs.push(r);
    on.after?.(m, calls.length, s, r);
  }
  return { calls, recs, m };
}

// the first field of a run's records that is not the pin's, as a text, or null where every record is
export function apart(nm, recs) {
  const pin = pins.scripts[nm], steps = pins.calls[nm].filter(([name]) => !name.startsWith('@'));
  for (let i = 0; i < Math.max(pin.length, recs.length); i++) {
    const r = recs[i] ?? [], p = pin[i] ?? [], j = Array.from({ length: Math.max(r.length, p.length) }).findIndex((_, q) => String(r[q]) !== String(p[q]));
    if (j >= 0) return `${nm} call ${i + 1}, ${steps[i] ? text(steps[i]) : 'none'}: ${r.length === 1 ? r[0] : `${FIELDS[j]} ${r[j]} against ${p[j]}`}`;
  }
  return null;
}
