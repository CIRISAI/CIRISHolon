// The S5n scripts (briefs/COUNT.md B9) on the count's module, one file for the gate, the faults and the hosts:
// the count's regions, the pins, the hashes, the record after a call, and a run.
// The steps of a script are the pins' `calls` (PINS5N_SHAPE.md): a call of an export, which leaves a record, or a
// write of the gate's whose name begins with @, which leaves none. A record is an array in the order of FIELDS: the
// law's nineteen fields in scripts5l.mjs's forms and four of this module. The return of a reading that gives an f64
// is its bits. A field and its pin are compared by their texts. A trap ends a script: its record is one text.
// The count's fragment stands on the pages past its law's last region, so its addresses are read from the module.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L5 from './scripts5l.mjs';
import * as X5 from './scripts5x.mjs';
import * as Y5 from './scripts5y.mjs';

export { KICE5, LBANK5, R5, F5, REC, bits, fromBits, fresh, text } from './scripts5x.mjs';
export { V5, MOLTYPE5 } from './scripts5k.mjs';

// ---- the count's regions (COUNT.md B2) ----------------------------------------------------------------------------
export const TAKES = 256, LAGS = 256, NAMED = 1200, SHARES = 1024;
export const REGIONS = { UW5: 512, UNAME5: 4 * NAMED, USUM5: LAGS * 40, UCOS5: 16384, USPEC5: SHARES * 32,
  URING5: TAKES * 48 * NAMED };
// where each stands past $UW5: one global carries the count from one law's module to the next
const FROM = { UW5: 0, UNAME5: 0x200, USUM5: 0x1800, UCOS5: 0x4000, USPEC5: 0x8000, URING5: 0x10000 };
export const RESULTS = 128;   // motion m's read r stands at $UW5 + 128 + 40 m + 8 r
// the ring's double that holds number c of the q-th molecule named, of n, in row r: twelve doubles for every two
// molecules, their numbers side by side, travel's three first
export const place = (n, r, q, c) => (12 * ((((n + 1) >> 1) * r) + (q >> 1))) + (2 * c) + (q & 1);
// every i32 global of the module that is a plain constant, by its name
export function globals(wasm) {
  const got = spawnSync('wasm-tools', ['print', wasm], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (got.status !== 0) throw new Error(`wasm-tools print: ${String(got.stderr || got.error).trim().slice(0, 200)}`);
  return Object.fromEntries([...got.stdout.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)]
    .map((m) => [m[1], Number(m[2]) >>> 0]));
}
export function regions(wasm) {
  const g = globals(wasm);
  if (g.UW5 === undefined) throw new Error('the module names no global $UW5');
  return Object.fromEntries(Object.keys(REGIONS).map((n) => [n, g[n] ?? g.UW5 + FROM[n]]));
}

const file = join(dirname(fileURLToPath(import.meta.url)), 'pins5n.json');
export const pins = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
export const NAMES = pins ? Object.keys(pins.calls) : [];

const hex = (x) => '0x' + BigInt.asUintN(64, BigInt(x)).toString(16).padStart(16, '0');
// FNV-1a 64 over n bytes, in two halves of 32 bits: the ring is a megabyte and more
export function fnv(u8, at, n) {
  let hi = 0xcbf29ce4, lo = 0x84222325;
  for (let i = 0; i < n; i++) {
    lo = (lo ^ u8[at + i]) >>> 0;
    // times 2^40 + 0x1b3: the low half's product stays under 2^53
    const p = lo * 0x1b3;
    hi = (Math.imul(hi, 0x1b3) + Math.floor(p / 4294967296) + (lo << 8)) >>> 0;
    lo = p >>> 0;
  }
  return (BigInt(hi) << 32n) | BigInt(lo);
}
// the same over n words of 64 bits in the place of bytes
export function fnvWords(d, at, n) {
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < n; i++) h = BigInt.asUintN(64, (h ^ d.getBigUint64(at + (8 * i), true)) * 0x100000001b3n);
  return h;
}

// ---- the record after a call --------------------------------------------------------------------------------------
// the law's nineteen fields of every record, and four of this module
const LAW = 19;
export const FIELDS = [...L5.FIELDS.slice(0, LAW), 'u_digest', 'u_refusals', 'u_why', 'ring'];
export function record(m, ret, reads) {
  const { X, d, at } = m, n = d.getInt32(at.UW5 + 16, true);
  const ring = reads === 'ring' ? hex(fnvWords(d, at.URING5, place(n, TAKES, 0, 0))) : '';
  return [...L5.record(m, ret), hex(X.u_digest()), X.u_refusals(), X.u_why(), ring];
}

// ---- a step -------------------------------------------------------------------------------------------------------
export const REALS = ['u_read', 'u_power', 'u_wave', 'u_width'];
const word = (a, e) => {
  if (typeof a === 'number') return a;
  if (a.startsWith('0x')) return X5.fromBits(a);
  const [name, turned] = a.split(' ^ ');
  return BigInt.asIntN(64, BigInt(e[name]) ^ BigInt(turned ?? 0));
};
export function call(m, [name, args], e) {
  const ret = m.X[name](...args.map((a) => word(a, e)));
  return REALS.includes(name) ? X5.bits(ret) : ret;
}
// the gate's writes. An address of the count's is moved from the referee's memory to the module's
export function write(m, [name, args]) {
  const [to, ...rest] = args, uw = pins?.uw5 ?? m.at.UW5;
  X5.write(m, [name, [name !== '@back' && to >= uw ? to + (m.at.UW5 - uw) : to, ...rest]]);
}
// the hashes that the scripts name, over the module's own bytes: the ice table's, the bank's records 0 and 1, the two
// maps', and record 3 as the two fits write it
export function hashes(mod) {
  const m = X5.fresh(mod), { X, u8, d } = m, I = (x) => BigInt.asIntN(64, x), rows = d.getInt32(Y5.YMAP5, true);
  const h = { fnv: fnv(u8, X5.KICE5, 4096), lf0: fnv(u8, X5.REC(0), 320), lf1: fnv(u8, X5.REC(1), 320),
    fx: fnv(u8, X5.XMAP5, X5.MAP_BYTES), fy: fnv(u8, Y5.YMAP5, Y5.YHEAD + (160 * rows)) };
  X.m_boot(); X.k_reset(); X.x_fit(I(h.fx)); X.y_fit(rows, I(h.fy));
  return { ...h, lf3: fnv(u8, X5.REC(3), 320) };
}

// ---- a run --------------------------------------------------------------------------------------------------------
// run a script on a new instance: the calls' texts, their records and the instance at its end
export function run(mod, at, nm, e) {
  const m = Object.assign(X5.fresh(mod), { at }), recs = [], calls = [];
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
