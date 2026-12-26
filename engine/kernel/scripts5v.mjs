// The S5v scripts (briefs/SHEET.md B4) on the module of the book and of the handing, one file for the gate, the
// planted faults and the runs: the pins, the record after a call, a run of the walk's scripts, a run of the flow's
// with six numbers handed, and the two gauges on the book's sums.
// The steps of a walk's script are the pins' `calls` (PINS5V_SHAPE.md), a call of an export or a write of the gate's
// whose name begins with @. A record is an array in the order of FIELDS: an f64 and a digest are 0x and sixteen
// digits, a count is a number. A field and its pin are compared by their texts. A trap ends a script: its record is
// one text. The page's address is the module's own answer, v_base, and no address of this tier is typed here.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as X5 from './scripts5x.mjs';
import { run as flowRun, SCRIPTS as FLOWS, SHORT } from './scripts5f.mjs';
import { refuse } from './refuse5f.mjs';

export { fresh, text, write, bits, fromBits, fnv, R5, F5 } from './scripts5x.mjs';
export { SCRIPTS as FLOWS } from './scripts5f.mjs';
const here = dirname(fileURLToPath(import.meta.url)), { bits, fromBits } = X5;
export const readJson = (name) => JSON.parse(readFileSync(join(here, name), 'utf8'));
export const pins = readJson('pins5v.json'), NAMES = Object.keys(pins.calls);
// the page's words (src_s5v/9v_book5.wat): the count and the five sums, 48 bytes, and the flow's six numbers
export const BOOK = 8, BOOK_BYTES = 48, SIX = 64;
export const EXPORTS = ['v_reset', 'v_steps', 'v_sum', 'v_count', 'v_digest', 'v_base', 'f_law'];
export const TYPED = [2.2, 0.6, 0.03, 2100.0, 4186.0, 1900.0];

const hex = (x) => '0x' + BigInt.asUintN(64, BigInt(x)).toString(16).padStart(16, '0');

// ---- the walk's scripts --------------------------------------------------------------------------------------------
export const FIELDS = ['return', 'v_count', 'kinetic', 'virial', 'floor', 'ceiling', 'walls_height', 'v_digest',
  'k_digest', 'm_state_digest', 'm_e_pot', 'm_e_kin', 'k_count', 'k_why'];
const sums = (X) => [0, 1, 2, 3, 4].map((i) => X.v_sum(i));
export const record = ({ X }, ret) => [ret ?? 0, Number(X.v_count()), ...sums(X).map(bits), hex(X.v_digest()),
  hex(X.k_digest()), hex(X.m_state_digest()), bits(X.m_e_pot()), bits(X.m_e_kin()), Number(X.k_count()), X.k_why()];
const word = (a, e) => (typeof a === 'number' ? a : a.startsWith('0x') ? fromBits(a) : BigInt.asIntN(64, BigInt(e[a])));
export function call(m, [name, args]) {
  const ret = m.X[name](...args.map((a) => word(a, pins.hashes)));
  return name === 'v_sum' ? bits(ret) : typeof ret === 'bigint' ? Number(ret) : ret;
}
// a hash that the pins' calls name, as a call takes it
export const hashOf = (name) => BigInt.asIntN(64, BigInt(pins.hashes[name]));
// the rate of the walls: the first number of the row of kind 3
export function wall({ d }) {
  for (let i = 0; i < 8; i++) if (d.getInt32(X5.TERM5 + (64 * i), true) === 3) return d.getFloat64(X5.TERM5 + 16 + (64 * i), true);
  throw new Error('no row of the walls');
}
// a walk's script on a new instance: the calls' records and the instance at its end
export function run(mod, nm) {
  const m = X5.fresh(mod), recs = [];
  for (const s of pins.calls[nm]) {
    if (s[0].startsWith('@')) { X5.write(m, s); continue; }
    try { recs.push(record(m, call(m, s))); } catch (x) { recs.push([`a trap: ${x.message}`]); break; }
  }
  return { recs, m };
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
// a new instance with the law laid by the pins' own opening, every call up to the first of the book's
export function laid(mod) {
  const m = X5.fresh(mod), all = pins.calls.gas, n = all.findIndex(([name]) => name === 'v_reset');
  for (const s of all.slice(0, n)) if (call(m, s)) throw new Error(`${X5.text(s)} refused`);
  return m;
}

// ---- the flow's scripts ---------------------------------------------------------------------------------------------
const FW = 0x4110000, A0 = 0x4120000, STRIDE = 0x28000;   // the flow's words and its arrays (briefs/FLOW.md B1)
const sheet = readFileSync(join(here, 'sheet5.bin'));
export function sheetBoot(m) { m.u8.set(sheet, m.X.p_base()); return m.X.p_boot(sheet.length); }
// the kept arrays of a state's hash in their order: where each stands, the entries it has, the bytes of an entry
const KEPT = [[0, 'c'], [1, 'c'], [2, 'x'], [3, 'y'], [4, 'z'], [5, 'x'], [6, 'y'], [7, 'z'],
  ...Array.from({ length: 22 }, (_, i) => [24 + i, 'c'])].map(([i, k]) => [A0 + (STRIDE * i), k, 8]);
KEPT.push(...[0x4968000, 0x497C000].map((a) => [a, 'c', 4]), ...[0x4990000, 0x499A000, 0x499F000, 0x49A4000].map((a) => [a, 'c', 1]));
// FNV-1a 64 held as two words of 32 bits, for a script's chain and a state of some hundreds of kilobytes
const fnvNew = () => ({ hi: 0xcbf29ce4, lo: 0x84222325 });
function feed(h, u8) {
  let { hi, lo } = h;
  for (let i = 0; i < u8.length; i++) {
    lo = (lo ^ u8[i]) >>> 0;
    const t = lo * 435;
    hi = ((hi * 435) + Math.floor(t / 4294967296) + ((lo << 8) >>> 0)) >>> 0;
    lo = t >>> 0;
  }
  h.hi = hi; h.lo = lo;
}
const fnvText = (h) => `0x${h.hi.toString(16).padStart(8, '0')}${h.lo.toString(16).padStart(8, '0')}`;
// a state's hash as S5f's pins have it, 0 where no box is laid
function state({ u8, d }) {
  if (d.getInt32(FW, true) !== 1) return hex(0);
  const [nx, ny, nz] = [12, 16, 20].map((o) => d.getInt32(FW + o, true)), h = fnvNew();
  const n = { c: nx * ny * nz, x: (nx + 1) * ny * nz, y: nx * (ny + 1) * nz, z: nx * ny * (nz + 1) };
  for (const [at, k, w] of KEPT) feed(h, u8.subarray(at, at + (n[k] * w)));
  return fnvText(h);
}
const FLOW_CALLS = ['f_begin', 'f_guard', 'f_pool', 'f_settle', 'f_heat', 'f_face', 'f_lid', 'f_push', 'f_pull',
  'f_medium', 'f_ticks', 'f_tick'];
const w4 = new Uint8Array(4), w8 = new Uint8Array(8), v4 = new DataView(w4.buffer), v8 = new DataView(w8.buffer);
// one of S5f's scripts with the six handed first: its records [label, digest, time, state, chain], its calls, and the
// flow's five ledgers at every record
export function flow(mod, name, six) {
  const m = X5.fresh(mod), { X } = m, recs = [], chain = SHORT.includes(name) ? fnvNew() : null, off = [];
  let calls = 0;
  sheetBoot(m);
  if (X.f_law(...six) !== 0) throw new Error(`f_law refused: code ${X.f_why()}`);
  const K = { f_time: () => X.f_time(), f_why: () => X.f_why() }, i32 = (x) => { v4.setInt32(0, x, true); feed(chain, w4); };
  for (const c of FLOW_CALLS) K[c] = (...a) => {
    const r = X[c](...a);
    calls++;
    if (chain) { i32(r); i32(X.f_why()); i32(X.f_refusals()); v8.setBigInt64(0, X.f_digest(), true); feed(chain, w8); }
    return r;
  };
  flowRun(K, FLOWS[name], (label) => {
    recs.push([label, hex(X.f_digest()), bits(X.f_time()), state(m), chain ? fnvText(chain) : null]);
    for (let i = 0; i < 5; i++) if (X.f_book(i, 0) !== 0n || X.f_book(i, 1) !== 0n) off.push(`${label}: ledger ${i}`);
  });
  return { recs, calls, off, m };
}
// S5f's refusals with the six handed first: its records, and every call's return, code and count of refusals
export function flowRefuse(mod, six) {
  const m = X5.fresh(mod), { X } = m, chain = fnvNew(), recs = [], answers = [];
  if (X.f_law(...six) !== 0) throw new Error(`f_law refused: code ${X.f_why()}`);
  const K = { f_why: () => X.f_why(), f_refusals: () => X.f_refusals() }, i32 = (x) => { v4.setInt32(0, x, true); feed(chain, w4); };
  const i64 = (x) => { v8.setBigInt64(0, x, true); feed(chain, w8); };
  for (const c of [...FLOW_CALLS, 'f_dt', 'f_time', 'f_digest', 'f_count']) K[c] = (...a) => {
    const ret = X[c](...a), real = c === 'f_dt' || c === 'f_time', long = typeof ret === 'bigint';
    if (real) i64(BigInt.asIntN(64, BigInt(bits(ret)))); else if (long) i64(ret); else i32(ret);
    i32(X.f_why()); i32(X.f_refusals()); i64(X.f_digest());
    answers.push([c, real ? bits(ret) : long ? String(ret) : ret, X.f_why(), X.f_refusals()]);
    return ret;
  };
  refuse(K, () => sheetBoot(m), (label) => recs.push([label, hex(X.f_digest()), bits(X.f_time()), state(m), fnvText(chain)]));
  return { recs, answers, calls: answers.length };
}
export const FLOW_FIELDS = ['label', 'digest', 'time', 'state', 'chain'];
// the first field of a flow's records that is not the pin's, as a text, or null
export function flowApart(name, got, pin) {
  for (let i = 0; i < Math.max(got.recs.length, pin.records.length); i++) {
    const r = got.recs[i] ?? [], p = pin.records[i] ?? [], j = FLOW_FIELDS.findIndex((_, q) => r[q] !== p[q]);
    if (j >= 0) return `${name} record ${i} (${p[0]}): ${FLOW_FIELDS[j]} ${r[j]} against ${p[j]}`;
  }
  return got.calls === pin.calls ? null : `${name}: ${got.calls} calls, the pins count ${pin.calls}`;
}
// the handing's own script: every call's answer in the pins' form
export function hand(mod) {
  const m = X5.fresh(mod), { X } = m;
  return pins.hand.map(([name, args]) => {
    const a = args.map((x) => (typeof x === 'number' ? x : fromBits(x)));
    const ret = name === '@boot' ? (sheetBoot(m) > 0 ? 0 : -1) : X[name](...a);
    return [name, args, ret, X.f_why(), X.f_refusals(), hex(X.f_digest())];
  });
}

// ---- the two gauges on the book (SHEET.md B2) -----------------------------------------------------------------------
export const MPA = 1660.539;                 // MPa in a kJ/mol/Å³
// s the five sums over k steps, of a box of side `side` whose walls stand `height` apart. The arm between the walls'
// two pushes is their own reading; where no molecule leaned on a wall it is the height
export function gauges(s, k, side, height) {
  const area = side * side, push = s[2] + s[3], arm = push > 0.0 ? (-2.0 * s[4]) / push : height;
  const p = (x) => (x / k) * MPA;
  return { walls: p(push / (2.0 * area)), molecules: p((s[0] + s[1]) / (area * arm)), floor: p(s[2] / area),
    ceiling: p(s[3] / area), arm };
}
// the book as it stands, as five numbers
export const book = ({ X }) => sums(X);
