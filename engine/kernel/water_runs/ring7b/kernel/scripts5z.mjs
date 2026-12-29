// The S5z scripts (briefs/THIRD.md B8) on the module of the third water, one file for the gate, the planted faults
// and the hosts: the module's map, the pins, the hashes, the record after a call, and a run. An instance and the
// words of the earlier tiers come from scripts5x.mjs and scripts5y.mjs.
// The steps of a script are the pins' `calls` (PINS5Z_SHAPE.md), a call of an export or a write of the gate's whose
// name begins with @. A record is an array in the order of FIELDS, in scripts5x.mjs's forms; the return of a call
// that returns an f64 is its bits. A field and its pin are compared by their texts. A trap ends a script: its record
// is one text.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as X5 from './scripts5x.mjs';
import * as Y5 from './scripts5y.mjs';

// ---- the module's map (src_s5z/00_memory.wat; PINS5Z_SHAPE.md, the addresses) -------------------------------------
export { CONST5, TERM5, R5, F5, KICE5, LW5, LBANK5, LNODE5, XW5, XSCR5, XTAB5, XCON5, XMAP5, XWORK5, MAP_BYTES,
  REC_BYTES, NODE_BYTES, REC, bits, fromBits, fnv, fresh, text, write, YW5, YTAB5, YSCR5, YCON5, YMAP5, YWORK5,
  YTAB_BYTES, YCON_BYTES, YMAP_BYTES, YWORK_BYTES, YHEAD, YROWS, YROW } from './scripts5y.mjs';
export const SCENE1 = 0x1E66000, SCENE_BYTES = 17312, BANK_BYTES = 1632;
export const ZW5 = 0x56B0000, ZROW5 = 0x56B0040, ZTAB5 = 0x56B0100, ZCON5 = 0x56B0800, ZSCR5 = 0x56B0C00;
export const ZMAP5 = 0x56B1000, ZWORK5 = 0x5700000, ZMOL5 = 0x57B0000, ZDIF5 = 0x5880000, ZPAIR5 = 0x58C0000;
export const ZNEAR5 = 0x5EF0000, PAGES = 1587;
export const ZROW_BYTES = 64, ZTAB_BYTES = 880, ZCON_BYTES = 1024, ZMAP_BYTES = 262208, ZWORK_BYTES = 639920;
// 1,440 molecules of 576 and 144 bytes, 57,600 pairs of 112, 23,040 pairs with a contact of 192
export const ZMOL_BYTES = 829440, ZDIF_BYTES = 207360, ZPAIR_BYTES = 6451200, ZNEAR_BYTES = 4423680;
// the map: its head, and its rows of 256 bytes, 27 coordinates, the third and where the triple came from
export const ZHEAD = 64, ZROWS = 1024, ZROWS_BYTES = 256, ZROW = (i) => ZMAP5 + ZHEAD + (ZROWS_BYTES * i);

export const pins = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'pins5z.json'), 'utf8'));
// the scripts, in the order of the pins
export const NAMES = Object.keys(pins.calls);

const hex = (x) => '0x' + BigInt.asUintN(64, BigInt(x)).toString(16).padStart(16, '0');
const row = (d, at, n) => Array.from({ length: n }, (_, i) => hex(d.getBigUint64(at + (8 * i), true))).join(' ');

// ---- the record after a call --------------------------------------------------------------------------------------
// the grown law's 29 fields of every record, eight of this module, and the law's eight of a frame
const EVERY = 29;
export const FIELDS = [...Y5.FIELDS.slice(0, EVERY), 'z_hash', 'z_refusals', 'z_why', 'z_energy', 'z_kept(0)',
  'z_kept(1)', 'z_digests', 'z_forces', ...Y5.FIELDS.slice(EVERY)];
// reads: 'digests' the three fits', 'forces' the first eighteen words of F5 and three molecules' 27, 'frame' S5's
export function record(m, ret, reads) {
  const { X, d } = m, r = Y5.record(m, ret, reads), frame = r.splice(EVERY);
  return [...r, hex(X.z_hash()), X.z_refusals(), X.z_why(), X5.bits(X.z_energy()), X.z_kept(0), X.z_kept(1),
    reads === 'digests' ? row(d, ZCON5 + 512, 8) : '',
    reads === 'forces' && X.m_n() === 3 ? row(d, X5.F5, 27) : '', ...frame];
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
export const REALS = [...Y5.REALS, 'z_triple', 'z_doubt', 'z_left', 'z_number', 'z_const'];
export function call(m, [name, args], e) {
  const ret = m.X[name](...args.map((a) => word(a, e)));
  return REALS.includes(name) ? X5.bits(ret) : ret;
}

// ---- the hashes that the scripts name, over the module's own bytes ------------------------------------------------
// The boot's bytes give seven, the three fits three more. The rest are over bytes that a script writes: its writes up
// to the first call that names the hash are made, the bytes are read, and the writes are taken back. start(m), where
// it is given, takes the new instance first.
export function hashes(mod, start) {
  const m = X5.fresh(mod), { u8, d } = m, over = (at, n) => X5.fnv(u8, at, n), as64 = (h) => BigInt.asIntN(64, h);
  start?.(m);
  const nodes = () => over(X5.LNODE5, X5.NODE_BYTES), rec = (k) => over(X5.REC(k), X5.REC_BYTES);
  const zmap = (n) => over(ZMAP5, ZHEAD + (ZROWS_BYTES * n));
  const ny = d.getInt32(Y5.YMAP5, true), nz = d.getInt32(ZMAP5, true);
  const h = { fnv: over(X5.KICE5, 4096), lf0: rec(0), lf1: rec(1), lfn: nodes(), fx: over(X5.XMAP5, X5.MAP_BYTES),
    fy: over(Y5.YMAP5, Y5.YHEAD + (160 * ny)), fz: zmap(nz) };
  m.X.m_boot(); m.X.k_reset();
  m.X.x_fit(as64(h.fx));
  h.lf2 = rec(2);
  m.X.y_fit(ny, as64(h.fy));
  h.lf3 = rec(3);
  m.X.z_fit(nz, as64(h.fz));
  h.lf4 = rec(4);
  for (const name of Object.keys(pins.hashes).filter((n) => !(n in h))) {
    const first = NAMES.map((s) => [s, pins.calls[s].findIndex(([, a]) => a.includes(name))]);
    const [nm, i] = first.find(([, at]) => at >= 0), [by, args] = pins.calls[nm][i];
    m.kept = [];
    pins.calls[nm].slice(0, i).filter(([w]) => w.startsWith('@')).forEach((w) => X5.write(m, w));
    h[name] = by === 'z_fit' ? zmap(args[0]) : nodes();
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
