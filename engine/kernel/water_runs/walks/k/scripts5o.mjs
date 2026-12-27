// The S5o scripts (briefs/LOOKS.md B8) on the module of the looks, one file for the gate, the planted faults and the
// hosts: the module's map, the pins, the hashes, the record after a call, and a run. An instance and the words of
// the earlier tiers come from scripts5z.mjs, scripts5y.mjs and scripts5x.mjs.
// The steps of a script are the pins' `calls` (PINS5O_SHAPE.md), a call of an export or a write of the gate's whose
// name begins with @. A record is an array in the order of FIELDS, in scripts5x.mjs's forms; the return of a call
// that returns an f64 is its bits. A field and its pin are compared by their texts. A trap ends a script: its record
// is one text.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as X5 from './scripts5x.mjs';
import * as Z5 from './scripts5z.mjs';

// ---- the module's map (src_s5o/00_memory.wat; PINS5O_SHAPE.md) --------------------------------------------------
export { REC, REC_BYTES, R5, F5, bits, fromBits, fnv, fresh, text } from './scripts5z.mjs';
export const V5 = 0x1EAA000, VB5 = 0x1EF8000, SITE_BYTES = 103680;
export const OW5 = 0x6330000, OPUSH5 = 0x6340000, OTAB5 = 0x6390000, PAGES = 1597;
// the list of a beat's pairs, which src_s5o/00_memory.wat keeps in $XWORK5: its head, whose first i32 is 1 where the
// list stands
export const OHEAD5 = 0x5453800;
export const OW_BYTES = 256, OPUSH_BYTES = 3 * SITE_BYTES, LOOKS = 4096, LOOK_BYTES = 64;
export const OTAB_BYTES = LOOKS * LOOK_BYTES;
// the head's words, each by its name: where it stands and what it is
export const HEAD = { refusals: [0, 'i32'], why: [4, 'i32'], m: [8, 'i32'], j: [12, 'i32'], s: [16, 'i32'],
  looks: [20, 'i32'], open: [24, 'i32'], split: [28, 'i32'], tau: [32, 'f64'], wn: [40, 'f64'], wf: [48, 'f64'],
  w3: [56, 'f64'], pot: [64, 'f64'], level: [72, 'f64'], step: [80, 'f64'], at: [88, 'i64'], e: [96, 'f64'],
  parts: [104, 'f64'], beats: [112, 'f64'] };
const READS = { i32: 'getInt32', f64: 'getFloat64', i64: 'getBigInt64' };
export const word = ({ d }, name) => { const [at, as] = HEAD[name]; return d[READS[as]](OW5 + at, true); };

const PINS = join(dirname(fileURLToPath(import.meta.url)), 'pins5o.json');
export const pins = existsSync(PINS) ? JSON.parse(readFileSync(PINS, 'utf8')) : { calls: {}, scripts: {} };
// the scripts, in the order of the pins
export const NAMES = Object.keys(pins.calls);

// ---- the record after a call --------------------------------------------------------------------------------------
// the 37 fields of every record of S5z, sixteen of this module, and the law's eight of a frame
const EVERY = 37, WORDS = ['m', 'j', 's', 'looks', 'open', 'tau', 'wn', 'wf', 'w3', 'pot'];
export const FIELDS = [...Z5.FIELDS.slice(0, EVERY), 'o_refusals', 'o_why', ...WORDS, 'o_level', 'e', 'all', 'beat',
  ...Z5.FIELDS.slice(EVERY)];
// reads: as scripts5z.mjs takes it
export function record(m, ret, reads) {
  const { X } = m, r = Z5.record(m, ret, reads), frame = r.splice(EVERY);
  const words = WORDS.map((w) => (HEAD[w][1] === 'i32' ? word(m, w) : X5.bits(word(m, w))));
  return [...r, X.o_refusals(), X.o_why(), ...words, X5.bits(X.o_level()),
    ...['e', 'parts', 'beats'].map((w) => X5.bits(word(m, w))), ...frame];
}

// ---- a step -------------------------------------------------------------------------------------------------------
// the readings that return an f64, and the module's return of a call, theirs as its bits
export const REALS = [...Z5.REALS, 'o_third', 'o_power', 'o_level'];
export function call(m, step, e) {
  const ret = Z5.call(m, step, e);
  return ['o_third', 'o_power', 'o_level'].includes(step[0]) ? X5.bits(ret) : ret;
}
// the hashes that the scripts name are S5z's sixteen, over this module's own bytes
export const hashes = (mod) => Z5.hashes(mod);

// ---- a run --------------------------------------------------------------------------------------------------------
// run a script on a new instance: the calls' texts, their records and the instance at its end. e is the hashes, the
// module's own or the pins'
export function run(mod, nm, e) {
  const m = X5.fresh(mod), recs = [], calls = [];
  for (const s of pins.calls[nm]) {
    if (s[0].startsWith('@')) { X5.write(m, s); continue; }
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
