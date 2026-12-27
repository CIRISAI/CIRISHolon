// The trial's ear: the pass's ear (hear5v.mjs), which makes every call that the pass made, in its order and with its
// texts, and before each of the pass's counts the readings of S5c on the same takes, by calls that are not told: the
// count under the walk's own step at the heard temperature, at the walk's own temperature and at the temperatures of
// `also`, then, with the step at zero, S5n's reads by motion and the shares themselves. The step stays at zero for
// the pass's own count, so the row that the unit writes is S5n's, and the next start writes the walk's step again.
import * as E from '/tmp/claude-0/s/584917408965/scratchpad/wt/b_count/engine/kernel/hear5v.mjs';
export * from '/tmp/claude-0/s/584917408965/scratchpad/wt/b_count/engine/kernel/hear5v.mjs';

const LIGHT = 0.0299792458, KINDS = [0, 1, 2, 3, 4, 5], MOTIONS = [0, 1, 2, 3, 4];
// the count's first word in the trial's module of law 7 (count_at of its build), and its sums past it
const UW5 = 0x13c30000, USUM5 = UW5 + 0x1800;
export class Ear extends E.Ear {
  close() {
    const t = this.sum / this.takes, { X } = this.c, also = this.also;
    if (!X.u_heat) throw new Error('the module holds no S5c: build_s5c.sh lays it');
    const reads = (T) => {
      if (X.u_count(T) !== 0) throw new Error(`u_count(${T}) refused: code ${X.u_why()}`);
      return { T, r: KINDS.map((k) => MOTIONS.map((q) => X.u_read(k, q))), heat: MOTIONS.map((q) => X.u_heat(q)) };
    };
    const apart = 1.0 / (2048.0 * LIGHT * X.u_wave(1));       // ps between two takes
    // row 0 of the sums: each motion's readings times themselves, and their count; the words say whose they are
    const d = this.c.d, words = { gap: d.getInt32(UW5 + 8, true), named: d.getInt32(UW5 + 16, true), taken: Number(d.getBigInt64(UW5 + 24, true)) };
    if (words.gap !== this.gap || words.named !== this.named) throw new Error('the count does not stand where the trial reads it');
    const squares = { sums: [0, 1, 2, 3].map((q) => d.getFloat64(USUM5 + (8 * q), true)), count: Number(d.getBigInt64(USUM5 + 32, true)), ...words };
    const right = reads(t), own = reads(t / right.heat[4]), more = also.map((x) => reads(x * t));
    if (X.u_step(0.0) !== 0) throw new Error('u_step(0) refused');
    const read = reads(t), shares = Array.from({ length: 1024 }, (_, j) => [0, 1, 2, 3].map((q) => X.u_power(j, q)));
    super.close();
    Object.assign(this.parts.at(-1), { s5c: { apart, right, own, more, read, shares, squares } });
  }
}
