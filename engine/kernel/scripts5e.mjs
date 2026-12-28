// The S5e scripts (briefs/KEPT.md B9) on the kept sheet's fork of the spread walk's module, scripts5g.mjs's text
// with the kept readings named, one file for the gate, the faults and the hosts: the spread's regions, the pins, the hashes, the record after a call, a run, and the scenes that the tests
// and the walks start from.
// The steps of a script are the pins' `calls` (PINS5E_SHAPE.md): a call of an export, which leaves a record, or a
// write of the gate's whose name begins with @, which leaves none. A record is an array in the order of FIELDS. The
// return of a reading that gives an f64 is its bits. A field and its pin are compared by their texts. A trap ends a
// script: its record is one text.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as X5 from './scripts5x.mjs';

export { KICE5, R5, F5, REC, bits, fromBits, fresh, text, fnv } from './scripts5x.mjs';
export { V5 } from './scripts5k.mjs';

const here = dirname(fileURLToPath(import.meta.url));

// ---- the spread's regions (src_s5e/9z_spread5.wat) ----------------------------------------------------------------
// past g_base(): the words' offsets, and the regions
export const WORD = { refusals: 0, why: 4, mode: 8, kind: 12, baths: 16, every: 20, own: 24, n: 28, started: 320 };
export const KEPT = 0x10000, PLUS = 0x30000, MINUS = 0x50000, SIDE = 0x70000, DRAW = 0x90000, OWN = 0xB0000;
export const HOME = 0xD0000, NOISE = 0xE0000, PAGES = 5300, FIRST = 5058;
// the readings of g_read by their names
export const READ = { looks: 0, gap: 1, gap2: 2, vs: 3, v: 4, heats: [5, 6, 7, 8], sums: [9, 10, 11, 12], count: 13,
  widths: [14, 15, 16, 17], action: 18, moments: [19, 20, 21], mass: 22, shifts: [23, 24, 25, 26], hold: 27,
  rates: [28, 29],
  // the kept sums, a kind each: of w^2 num, of num, of den, of w^2; and the count of their passes (KEPT.md B2)
  kept: [30, 31, 32, 33], springs: [34, 35, 36, 37], squares: [38, 39, 40, 41], wide: [42, 43, 44, 45], passes: 46 };

const file = join(here, 'pins5e.json');
export const pins = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
export const NAMES = pins ? Object.keys(pins.calls) : [];

export const hex = (x) => '0x' + BigInt.asUintN(64, BigInt(x)).toString(16).padStart(16, '0');
// FNV-1a 64 over n words of 64 bits
export function fnvWords(d, at, n) {
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < n; i++) h = BigInt.asUintN(64, (h ^ d.getBigUint64(at + (8 * i), true)) * 0x100000001b3n);
  return h;
}

// ---- the record after a call --------------------------------------------------------------------------------------
export const FIELDS = ['ret', 'm_steps', 'm_state_digest', 'm_e_pot', 'm_e_kin', 'g_digest', 'g_refusals', 'g_why',
  'side'];
// the sides' region over the molecules of the start that stands, in one number
export function sideWord({ X, d }) {
  const g = X.g_base(), n = d.getInt32(g + WORD.started, true) ? d.getInt32(g + WORD.n, true) : 0;
  return fnvWords(d, g + SIDE, 9 * n);
}
export function record(m, ret) {
  const { X } = m;
  return [ret, String(X.m_steps()), hex(X.m_state_digest()), X5.bits(X.m_e_pot()), X5.bits(X.m_e_kin()),
    hex(X.g_digest()), X.g_refusals(), X.g_why(), hex(sideWord(m))];
}

// ---- a step -------------------------------------------------------------------------------------------------------
export const REALS = ['g_draw', 'g_wide', 'g_width', 'g_read'];
const word = (a, e) => {
  if (typeof a === 'number') return a;
  if (a.startsWith('0x')) return X5.fromBits(a);
  const [name, turned] = a.split(' ^ ');
  return BigInt.asIntN(64, BigInt(e[name]) ^ BigInt(turned ?? 0));
};
export function call(m, [name, args], e) {
  const ret = m.X[name](...args.map((a) => word(a, e)));
  if (REALS.includes(name)) return X5.bits(ret);
  return typeof ret === 'bigint' ? hex(ret) : ret ?? 0;
}
// the hashes that the scripts name, over the module's own bytes: the ice table's, the bank's record 1, and the
// digest of law 7's numbers
export function hashes(mod) {
  const { X, u8 } = X5.fresh(mod);
  return { fnv: X5.fnv(u8, X5.KICE5, 4096), lf1: X5.fnv(u8, X5.REC(1), 320), sf7: BigInt.asUintN(64, X.s_hash()) };
}

// ---- a run --------------------------------------------------------------------------------------------------------
// run a script on a new instance: the calls' texts, their records and the instance at its end
export function run(mod, nm, e) {
  const m = X5.fresh(mod), recs = [], calls = [];
  for (const s of pins.calls[nm]) {
    if (s[0].startsWith('@')) { X5.write(m, s); continue; }
    calls.push(X5.text(s).slice(0, 60));
    let ret;
    try { ret = call(m, s, e); } catch (x) { recs.push([`a trap: ${x.message}`]); break; }
    recs.push(record(m, ret));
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
    return `${nm} call ${i + 1}, ${steps[i] ? X5.text(steps[i]).slice(0, 60) : 'none'}: ${say}`;
  }
  return null;
}

// ---- the scenes ---------------------------------------------------------------------------------------------------
const I = (x) => BigInt.asIntN(64, x);
export function need(ok, what, m) {
  if (!ok) throw new Error(`${what} refused${m ? `: g_why ${m.X.g_why()}, s_reason ${m.X.s_reason()}` : ''}`);
}
// the bench's box of the scripts: a side, the rise of a cell of 120, and the head over it, angstrom
export const BOX = [29.5, 10.22, 30.0], TAU = 0.05;
// a new instance under law 7 of the module's own numbers, with no scene
export function seven(mod) {
  const m = X5.fresh(mod), { X } = m;
  X.m_boot(); X.k_reset();
  need(X.s_law(7, 0, X.s_hash()) === 0, 's_law(7)', m);
  return m;
}
// a new instance whose waters push on nothing: record 1 with every column of it left out
export function free(mod) {
  const m = X5.fresh(mod), { X, u8 } = m;
  X.m_boot(); X.k_reset();
  need(X.s_law(1, 125, I(X5.fnv(u8, X5.REC(1), 320))) === 0, 's_law(1, 125)', m);
  return m;
}
// a column of nz cells of 120 waters in a bath, its drift held or free
export function column(m, nz, kelvin, { side = BOX[0], rise = BOX[1], head = BOX[2], hold = 1, tau = TAU } = {}) {
  const { X, u8 } = m;
  need(X.k_column(nz, side, rise, head, I(X5.fnv(u8, X5.KICE5, 4096))) >= 0 && X.m_n() === 120 * nz, 'k_column', m);
  X.m_set_bath(1, kelvin, tau); X.k_hold(hold);
  return m;
}
// the squares of the free widths of the molecule that a start has read, at a kelvin: travel's and the three turnings'
export const freeWidths = ({ X }, kelvin) => [READ.mass, ...READ.moments]
  .map((k) => X.g_wide(0.0, X.g_read(k), kelvin));
// the spread begun on the scene that stands: { kind, seed, widths: four squares, 'free' or 'own', kelvin, keep, hold,
// every, mode, bath: the two rates of the baths' noise, a ps, travel's and the turnings' }
export function spread(m, { kind = 1, seed = 1, widths = [0, 0, 0, 0], kelvin = 300, keep = 200, hold = 1.0,
  every = 0, mode = 1, bath = [0, 0] } = {}) {
  const { X } = m;
  need(X.g_start(kind, seed) === X.m_n(), 'g_start', m);
  if (widths === 'own') need(X.g_own(1, kelvin, keep) === 0, 'g_own', m);
  else need(X.g_widths(...(widths === 'free' ? freeWidths(m, kelvin) : widths)) === 0, 'g_widths', m);
  need(X.g_baths(1, hold) === 0, 'g_baths', m);
  // a module of the second edition has no g_noise, and its baths are the rates of zero
  if (X.g_noise || bath.some((x) => x !== 0)) need(X.g_noise(...bath) === 0, 'g_noise', m);
  need(X.g_every(every) === 0, 'g_every', m);
  need(X.g_mode(mode) === 0, 'g_mode', m);
  return m;
}
// the places, the velocities or the pushes of the scene as doubles, nine a molecule; and a write of them
export const nine = ({ X, u8 }, base) => new Float64Array(u8.slice(base, base + (72 * X.m_n())).buffer);
export const lay = ({ u8 }, base, v) => u8.set(new Uint8Array(v.buffer, v.byteOffset, v.byteLength), base);
// a region of the spread's as doubles, `each` a molecule
export const region = ({ X, u8 }, at, each) => new Float64Array(u8.slice(X.g_base() + at,
  X.g_base() + at + (8 * each * X.m_n())).buffer);
// the four mean heats since the marks `from`, and the marks now: [sums, count]
export const marks = ({ X }) => [READ.sums.map((k) => X.g_read(k)), X.g_read(READ.count)];
export const heats = (m, from) => {
  const [s, c] = marks(m);
  return s.map((x, k) => (x - from[0][k]) / (c - from[1]));
};
