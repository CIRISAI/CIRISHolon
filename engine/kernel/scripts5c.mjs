// The S5c scripts (briefs/STEP.md B7) on the module of the count with the walk's step right, one file for the gate
// and the faults: the pins, a run of a script, and a run of S5n's scripts with the step at zero.
// The count's regions, the hashes, the record after a call and the forms of a step are S5n's (scripts5n.mjs,
// PINS5N_SHAPE.md), which this file reads and leaves as it is. A record holds S5n's 23 fields. The return of u_heat
// is its bits, as the returns of S5n's readings are. The words that S5c adds to the count's first page stand in the
// field u_digest.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as N from './scripts5n.mjs';
import * as X5 from './scripts5x.mjs';

export * from './scripts5n.mjs';

const file = join(dirname(fileURLToPath(import.meta.url)), 'pins5c.json');
export const pins = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
export const older = N.pins;                          // S5n's pins, which a step of zero repeats
export const NAMES = pins ? Object.keys(pins.calls) : [];
export const STEP = 352, HEATS = 360, PUSHED = 400;   // S5c's words past $UW5 (STEP.md B2)
export const REALS = [...N.REALS, 'u_heat'];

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
export function write(m, [name, args], p = pins) {
  const [to, ...rest] = args, uw = p?.uw5 ?? m.at.UW5;
  X5.write(m, [name, [name !== '@back' && to >= uw ? to + (m.at.UW5 - uw) : to, ...rest]]);
}

// run a script of a set of pins on a new instance: the calls' texts, their records and the instance at its end. With
// `zero`, the step's word is written as zero after every start that names a water, before the record is taken (G3)
export function run(mod, at, nm, e, p = pins, zero = false) {
  const m = Object.assign(X5.fresh(mod), { at }), recs = [], calls = [];
  for (const s of p.calls[nm]) {
    if (s[0].startsWith('@')) { write(m, s, p); continue; }
    calls.push(X5.text(s));
    let ret;
    try {
      ret = call(m, s, e);
      if (zero && s[0] === 'u_start' && ret > 0 && m.X.u_step(0.0) !== 0) throw new Error('u_step(0) is refused');
    } catch (x) { recs.push([`a trap: ${x.message}`]); break; }
    recs.push(N.record(m, ret, s[2]));
  }
  return { calls, recs, m };
}
// the first field of a run's records that is not the pin's, as a text, or null where every record is
export function apart(nm, recs, p = pins) {
  const pin = p.scripts[nm], steps = p.calls[nm].filter(([name]) => !name.startsWith('@'));
  for (let i = 0; i < Math.max(pin.length, recs.length); i++) {
    const r = recs[i] ?? [], q = pin[i] ?? [], n = Math.max(r.length, q.length);
    const j = Array.from({ length: n }).findIndex((_, k) => String(r[k]) !== String(q[k]));
    if (j < 0) continue;
    const say = r.length === 1 ? r[0] : `${N.FIELDS[j]} ${r[j]} against ${q[j]}`;
    return `${nm} call ${i + 1}, ${steps[i] ? X5.text(steps[i]) : 'none'}: ${say}`;
  }
  return null;
}
