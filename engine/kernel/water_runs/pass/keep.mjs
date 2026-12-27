// The pass heard again with its spectra kept (water_runs/notes/PASS.md, task 2; issue #546).
//
//   PASS_SPECTRA=DIR node --import ./water_runs/pass/keep.mjs press5v.mjs <unit> ... --count
//   PASS_SPECTRA=DIR node --import ./water_runs/pass/keep.mjs row5s.mjs   <unit> ... --count
//
// It is loaded before a program of the pass and changes no file of the tree and no call of the kernel that the unit's
// own text tells: hear5v.mjs's ear closes a part as it did, and after that this file reads the count's own page. The
// reads are loads of the memory and u_power, which write nothing, and they stand outside the unit's record of calls.
//
// What is kept for each part, DIR/<unit>.bin, 10,240 bytes a part in the kernel's own order: the 256 rows of the
// count's sums, each the sum of the products k readings apart for travel and for the turnings about x, y and z, f64,
// and the products in them, i64 (src_s5n/9v_count5.wat, offset 0x1800). The 1,024 bins of each motion are these
// sums under the kernel's window and cosines (`bins` of spectrum.mjs); the bins that the kernel itself holds before
// the weight are read by u_power, and `off` is the largest difference of the two, a part of the largest bin.
// DIR/<unit>.jsonl holds a line a part: the gap, the step, the time between two takes, the molecules named, the
// bounds they are named between, the takes, the walk's temperature, `drawn` (RUNS.md, choice 7), the box, the unit of
// action, the molecule's mass and moments, and the kernel's four results at the walk's temperature.
import fs from 'node:fs';
import { join } from 'node:path';
import { Ear } from '../../hear5v.mjs';
import * as S from '../../scripts5k.mjs';
import { bins, SUMS, SUMS_BYTES } from './spectrum.mjs';

const DIR = process.env.PASS_SPECTRA;
if (DIR) {
  const unit = (process.argv[2] ?? 'unit').replaceAll(':', '_');
  const bin = join(DIR, `${unit}.bin`), lines = join(DIR, `${unit}.jsonl`);
  fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(bin, ''); fs.writeFileSync(lines, '');
  let part = 0;
  const { close, told, begin, end } = Ear.prototype;
  // the heat of the places as row5s.mjs's R1w reads it (RUNS.md, choice 7), at every take
  const drawn = (X) => (X.m_temp() * (2.0 + ((X.m_e_test() - X.m_e_pot()) / X.m_e_kin()))) / 3.0;
  Ear.prototype.begin = function begun(...a) { begin.call(this, ...a); this.reading = (this.reading ?? -1) + 1; };
  Ear.prototype.told = function heard(name, ...a) {
    const r = told.call(this, name, ...a);
    if (name === 'u_start') this.drawn = 0.0;
    if (name === 'u_take') this.drawn += drawn(this.c.X);
    return r;
  };
  Ear.prototype.close = function closed() {
    const { c } = this, { X } = c, takes = this.takes, places = this.drawn / takes;
    close.call(this);
    const u8 = new Uint8Array(X.memory.buffer), at = u8.length - (226 * 65536), d = new DataView(X.memory.buffer);
    const sums = u8.slice(at + SUMS, at + SUMS + SUMS_BYTES), f = (o) => d.getFloat64(at + o, true);
    // the kernel's own bins, as they stand after the last u_count of the part, against the sums' bins
    const mine = bins(sums);
    let off = 0.0, top = 0.0;
    for (let m = 0; m < 4; m++) for (let j = 0; j < 1024; j++) {
      const k = X.u_power(j, m); top = Math.max(top, Math.abs(k)); off = Math.max(off, Math.abs(k - mine[m][j]));
    }
    const p = this.parts.at(-1);
    fs.appendFileSync(bin, sums);
    fs.appendFileSync(lines, `${JSON.stringify({ unit: process.argv[2], reading: this.reading, part: part++,
      gap: this.gap, tau: this.tau, between: f(336), named: p.named, bounds: this.who(), takes, t: p.t, drawn: places,
      side: c.side, floor: d.getFloat64(S.H.floor5, true), ceil: d.getFloat64(S.H.ceil5, true), n: c.n,
      action: f(32), mass_inv: f(328), moments: [f(64), f(72), f(80)],
      kernel: { a: p.a, e: p.e, c: p.c, first: p.first, also: p.also ?? [] }, off: off / top })}\n`);
  };
  Ear.prototype.end = function ended(place) {
    const row = end.call(this, place);
    if (row) fs.appendFileSync(lines, `${JSON.stringify({ unit: process.argv[2], reading: this.reading, row: { ...row, parts: undefined } })}\n`);
    return row;
  };
}
