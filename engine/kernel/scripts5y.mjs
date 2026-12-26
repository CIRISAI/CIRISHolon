// The S5y scripts (briefs/GROWN.md B8) on the grown module, one file for the gate, the planted faults and the loop:
// the module's map, the pins, the hashes, the record after a call, and a run. An instance and the words of the law
// and of the crossing come from scripts5x.mjs.
// The steps of a script are the pins' `calls` (PINS5Y_SHAPE.md), a call of an export or a write of the gate's whose
// name begins with @. A record is an array in the order of FIELDS, in scripts5x.mjs's forms; the return of a call
// that returns an f64 is its bits. A field and its pin are compared by their texts. A trap ends a script: its record
// is one text.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as X5 from './scripts5x.mjs';

// ---- the module's map (src_s5y/00_memory.wat; PINS5Y_SHAPE.md, the addresses) -------------------------------------
export { CONST5, TERM5, R5, F5, KICE5, LW5, LBANK5, LNODE5, XW5, XSCR5, XTAB5, XCON5, XMAP5, XWORK5, MAP_BYTES,
  REC_BYTES, NODE_BYTES, REC, bits, fromBits, fnv, fresh, text, write } from './scripts5x.mjs';
export const YW5 = 0x54A0000, YTAB5 = 0x54A0100, YSCR5 = 0x54A0580, YCON5 = 0x54A0800, YMAP5 = 0x54A1000;
export const YWORK5 = 0x54D0000;
export const YTAB_BYTES = 1152, YCON_BYTES = 1024, YMAP_BYTES = 163904, YWORK_BYTES = 1959616, PAGES = 1387;
// the map: its head, and its rows of 160 bytes, eighteen coordinates, the energy and where the pair came from
export const YHEAD = 64, YROWS = 1024, YROW = (i) => YMAP5 + YHEAD + (160 * i);

export const pins = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'pins5y.json'), 'utf8'));
// the scripts, in the order of the pins
export const NAMES = Object.keys(pins.calls);

const hex = (x) => '0x' + BigInt.asUintN(64, BigInt(x)).toString(16).padStart(16, '0');
const row = (d, at, n) => Array.from({ length: n }, (_, i) => hex(d.getBigUint64(at + (8 * i), true))).join(' ');

// ---- the record after a call --------------------------------------------------------------------------------------
// the crossing's 25 fields of every record, four of this module, and the law's eight of a frame
const EVERY = 25;
export const FIELDS = [...X5.FIELDS.slice(0, EVERY), 'y_hash', 'y_refusals', 'y_why', 'y_digests',
  ...X5.FIELDS.slice(EVERY)];
// reads: 'digests' the two fits' five and ten, 'forces' the first eighteen words of F5, 'frame' S5's at a frame
export function record(m, ret, reads) {
  const { X, d } = m, r = X5.record(m, ret, reads), frame = r.splice(EVERY);
  return [...r, hex(X.y_hash()), X.y_refusals(), X.y_why(), reads === 'digests' ? row(d, YCON5 + 512, 10) : '',
    ...frame];
}

// ---- a step -------------------------------------------------------------------------------------------------------
// an argument is a number, the bits of an f64, or a hash by its name, with ` ^ 1` its lowest bit turned
const word = (a, e) => {
  if (typeof a === 'number') return a;
  if (a.startsWith('0x')) return X5.fromBits(a);
  const [name, turned] = a.split(' ^ ');
  return BigInt.asIntN(64, BigInt(e[name]) ^ BigInt(turned ?? 0));
};
// the readings that return an f64, and the module's return of a call, theirs as its bits
export const REALS = ['x_pair', 'y_pair', 'y_doubt', 'y_left', 'y_number', 'y_const'];
export function call(m, [name, args], e) {
  const ret = m.X[name](...args.map((a) => word(a, e)));
  return REALS.includes(name) ? X5.bits(ret) : ret;
}

// ---- the hashes that the scripts name, over the module's own bytes ------------------------------------------------
// The boot's bytes give six, the two fits two more. The rest are over bytes that a script writes: its writes up to
// the first call that names the hash are made, the bytes are read, and the writes are taken back. start(m), where it
// is given, takes the new instance first.
export function hashes(mod, start) {
  const m = X5.fresh(mod), { u8, d } = m, over = (at, n) => X5.fnv(u8, at, n);
  start?.(m);
  const nodes = () => over(X5.LNODE5, X5.NODE_BYTES), map = (n) => over(YMAP5, YHEAD + (160 * n));
  const rows = d.getInt32(YMAP5, true), h = { fnv: over(X5.KICE5, 4096), lf0: over(X5.REC(0), X5.REC_BYTES),
    lf1: over(X5.REC(1), X5.REC_BYTES), lfn: nodes(), fx: over(X5.XMAP5, X5.MAP_BYTES), fy: map(rows) };
  m.X.m_boot(); m.X.k_reset();
  m.X.x_fit(BigInt.asIntN(64, h.fx));
  h.lf2 = over(X5.REC(2), X5.REC_BYTES);
  m.X.y_fit(rows, BigInt.asIntN(64, h.fy));
  h.lf3 = over(X5.REC(3), X5.REC_BYTES);
  for (const name of Object.keys(pins.hashes).filter((n) => !(n in h))) {
    const first = NAMES.map((s) => [s, pins.calls[s].findIndex(([, a]) => a.includes(name))]);
    const [nm, i] = first.find(([, at]) => at >= 0);
    const [by, args] = pins.calls[nm][i];
    m.kept = [];
    pins.calls[nm].slice(0, i).filter(([w]) => w.startsWith('@')).forEach((w) => X5.write(m, w));
    h[name] = by === 'y_fit' ? map(args[0]) : nodes();
    X5.write(m, ['@back', [m.kept.length]]);
  }
  return Object.fromEntries(Object.keys(pins.hashes).map((n) => [n, h[n]]));
}

// ---- a run --------------------------------------------------------------------------------------------------------
// run a script on a new instance: the calls' texts, their records and the instance at its end. e is the hashes, the
// module's own or the pins'. on.start(m) takes the new instance; on.before(m, i, step) and on.after(m, i, step,
// record) stand round each call, i from 1
export function run(mod, nm, e, on = {}) {
  const m = X5.fresh(mod), recs = [], calls = [];
  on.start?.(m);
  for (const s of pins.calls[nm]) {
    if (s[0].startsWith('@')) { X5.write(m, s); continue; }
    calls.push(X5.text(s));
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
    const r = recs[i] ?? [], p = pin[i] ?? [], n = Math.max(r.length, p.length);
    const j = Array.from({ length: n }).findIndex((_, q) => String(r[q]) !== String(p[q]));
    if (j < 0) continue;
    const say = r.length === 1 ? r[0] : `${FIELDS[j]} ${r[j]} against ${p[j]}`;
    return `${nm} call ${i + 1}, ${steps[i] ? X5.text(steps[i]) : 'none'}: ${say}`;
  }
  return null;
}
