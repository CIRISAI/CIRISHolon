// count.mjs: the static count of executed instruction lines on the two call paths of G-RD12, read off
// the flat text segment by segment, as a vector over functions (the lines each function itself runs,
// callees apart), so that it can be held against an instrumented module's per-function counters.
// Each formula names the segments it uses by index and asserts the segment's last line, so a formula
// that drifts off the text stops here.
//
// The paths: fd_beat(steps) at side L with a schedule; rd_hop(n) on a one-tier stack (period 1, so every
// fine hop is a step of tier 0) with encmask 1 and the same schedule; and P-RD12's rd_hop, whose rd_step
// adds `(call $fd_encounter (i32.const 0)) (call $fd_encounter (i32.const 1))` before its rd_unbind.

export const HOPS = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1], [2, 1], [0, 1], [1, 2], [0, 1], [2, 1]];
export const MASK = { 0: 0x4a52, 1: 0x318c };
export const hit = (schedule, h) => (schedule === 2 ? 1 : (MASK[schedule] >>> (h + 1)) & 1);

// a count per function; numbers can pass 2^53 only far beyond these calls, so plain numbers are exact
export class Cost {
  constructor(m) { this.m = new Map(m ?? []); }
  add(f, n) { if (n) this.m.set(f, (this.m.get(f) ?? 0) + n); return this; }
  plus(c, k = 1) { if (k) for (const [f, n] of c.m) this.add(f, n * k); return this; }
  times(k) { return new Cost().plus(this, k); }
  get total() { let t = 0; for (const n of this.m.values()) t += n; return t; }
  get(f) { return this.m.get(f) ?? 0; }
}
const sum = (...cs) => { const c = new Cost(); for (const x of cs) c.plus(x); return c; };

export function staticCount(mod, { plant = false } = {}) {
  const F = (name) => { const f = mod.byName.get(name) ?? mod.exports.get(name); if (!f) throw new Error(`no function ${name}`); return f; };
  // segment k of function name as a cost, asserting that its last line starts with `last`
  const S = (name, k, last) => {
    const f = F(name), s = f.segs[k];
    if (!s) throw new Error(`${name}: no segment ${k}`);
    const t = s[s.length - 1].text;
    if (!t.startsWith(last)) throw new Error(`${name} segment ${k} ends with "${t}", not "${last}"`);
    return new Cost([[f.idx, s.length]]);
  };
  const whole = (name) => { const f = F(name); if (f.segs.length !== 1) throw new Error(`${name} is not one segment`); return new Cost([[f.idx, f.segs[0].length]]); };

  const swap = whole('$swap'), half = whole('$half'), conj = whole('$conj'), field_addr = whole('$field_addr'), addr16 = whole('$addr16');
  const times_i = sum(whole('$times_i'), swap);
  const cmul = sum(whole('$cmul'), times_i);
  const givens = whole('$givens');
  const rd_tier = whole('$rd_tier'), rd_enter = whole('$rd_enter'), rd_leave = whole('$rd_leave'), rd_bind = whole('$rd_bind'), rd_unbind = whole('$rd_unbind');

  const project = (axis, minus) => {
    const c = sum(S('$project', 0, 'if'));
    if (axis === 2) return c.plus(S('$project', 1, 'return'));
    c.plus(S('$project', 3, 'if'));
    if (axis === 1) c.plus(S('$project', 4, 'end')).plus(times_i);
    c.plus(S('$project', 5, 'if'));
    c.plus(minus ? S('$project', 6, 'return') : S('$project', 8, 'call $half'));
    return c.plus(half);
  };

  const hopcode = (j) => {
    const c = sum(S('$hopcode', 0, 'if'));
    if (j % 5 > 2) c.plus(S('$hopcode', 1, 'end'));
    c.plus(S('$hopcode', 2, 'if'));
    c.plus(Math.floor(j / 5) === 0 ? S('$hopcode', 3, 'else') : S('$hopcode', 4, 'end'));
    return c.plus(S('$hopcode', 5, 'i32.and'));
  };

  const fd_hit = (schedule) => sum(S('$fd_hit', 0, 'if'), schedule === 2 ? S('$fd_hit', 1, 'else') : S('$fd_hit', 2, 'end'));

  // $shift(axis, w, inv) at side L, in its parts
  const shiftParts = (L, axis, w, inv) => {
    const V = L * L * L, L2 = L * L;
    const entry = sum(S('$shift', 0, 'if'), axis === 0 ? S('$shift', 1, 'else') : S('$shift', 2, 'end'),
      S('$shift', 3, 'if'), addr16, inv ? S('$shift', 4, 'else') : S('$shift', 5, 'end'), conj,
      S('$shift', 6, 'loop'), S('$shift', 7, 'br_if') /* the test that leaves */, S('$shift', 23, 'global.set'));
    const copy = sum(S('$shift', 9, 'if'), project(axis, 0), project(axis, 1), S('$shift', 11, 'if'), S('$shift', 13, 'if'),
      axis === 2 ? S('$shift', 14, 'else') : sum(S('$shift', 15, 'if'), axis === 1 ? sum(S('$shift', 16, 'end'), times_i) : new Cost(), S('$shift', 17, 'end')),
      S('$shift', 18, 'br_if'));
    const site = sum(S('$shift', 7, 'br_if'), S('$shift', 8, 'loop'), field_addr, copy.times(3), S('$shift', 19, 'end'), S('$shift', 20, 'br'));
    const wrapPlus = sum(S('$shift', 10, 'end'), cmul).times(3), wrapMinus = sum(S('$shift', 12, 'end'), cmul).times(3);
    const nLo = Math.min(w, L) * L2, nHi = Math.min(w, L) * L2; // sites with coord < w; with coord + w >= L
    const nWp = inv ? nHi : nLo, nWm = inv ? nLo : nHi;
    const total = sum(entry, site.times(V), wrapPlus.times(nWp), wrapMinus.times(nWm));
    return { entry, site, copy, wrapPlus, wrapMinus, nWp, nWm, total };
  };
  const shift = (L, axis, w, inv) => shiftParts(L, axis, w, inv).total;

  const layerSite = () => sum(S('$enc_layer', 3, 'br_if'), S('$enc_layer', 4, 'br'), givens.times(3));
  const layerEntry = (inv) => sum(S('$enc_layer', 0, 'if'), inv ? S('$enc_layer', 1, 'end') : new Cost(), S('$enc_layer', 2, 'loop'), S('$enc_layer', 3, 'br_if'));
  const encLayer = (L, inv) => sum(layerEntry(inv), layerSite().times(L ** 3));
  const pulseEntry = (inv) => sum(S('$fd_encounter', 0, 'if'), inv ? S('$fd_encounter', 1, 'else') : S('$fd_encounter', 2, 'end'), layerEntry(inv).times(2));
  const fd_encounter = (L, inv) => sum(pulseEntry(inv), layerSite().times(2 * L ** 3));

  const fd_beat = (L, schedule, steps) => {
    const n = 'fd_beat';
    const c = sum(S(n, 0, 'if'), S(n, 3, 'loop'), S(n, 4, 'br_if').times(steps + 1));
    for (let s = 0; s < steps; s++) {
      c.plus(S(n, 5, 'loop')).plus(S(n, 6, 'br_if'), 16).plus(S(n, 12, 'br'));
      for (let h = 0; h < 15; h++) {
        const [a, w] = HOPS[h];
        c.plus(S(n, 7, 'if')).plus(hopcode(h)).plus(shift(L, a, w, 0)).plus(fd_hit(schedule)).plus(S(n, 9, 'br'));
        if (hit(schedule, h)) c.plus(S(n, 8, 'end')).plus(fd_encounter(L, 0));
      }
    }
    return c;
  };

  // rd_step(0) at tier 0's hop h, encmask 1; the plant's four added lines are inside its segment 4
  const rd_step = (L, schedule, h) => {
    const n = '$rd_step', [a, w] = HOPS[h];
    const c = sum(S(n, 0, 'if'), rd_tier, rd_bind, hopcode(h), shift(L, a, w, 0));
    c.plus(S(n, 1, 'if')).plus(fd_hit(schedule));
    if (hit(schedule, h)) c.plus(S(n, 2, 'end')).plus(fd_encounter(L, 0));
    c.plus(S(n, 3, 'end')).plus(S(n, 4, 'if')).plus(rd_unbind);
    if (plant) c.plus(fd_encounter(L, 0)).plus(fd_encounter(L, 1));
    if (h === 14) c.plus(S(n, 5, 'if')).plus(S(n, 6, 'end')).plus(S(n, 7, 'end'));
    return c.plus(S(n, 8, 'i32.store'));
  };

  // rd_hop(hops) from tier 0's place h0, one tier of period 1
  const rd_hop = (L, schedule, hops, h0 = 0) => {
    const n = 'rd_hop';
    const c = sum(S(n, 0, 'if'), S(n, 3, 'loop'), rd_enter, S(n, 4, 'br_if').times(hops + 1), S(n, 16, 'i32.load'), rd_leave, rd_tier);
    for (let k = 0; k < hops; k++) {
      c.plus(S(n, 5, 'loop')).plus(S(n, 6, 'br_if'), 2).plus(S(n, 7, 'if')).plus(rd_tier).plus(S(n, 8, 'else')).plus(S(n, 10, 'br')).plus(S(n, 13, 'br'));
      c.plus(rd_step(L, schedule, (h0 + k) % 15));
    }
    return c;
  };

  return { F, project, hopcode, fd_hit, shiftParts, shift, layerSite, encLayer, pulseEntry, fd_encounter, fd_beat, rd_step, rd_hop, leaves: { swap, half, conj, field_addr, addr16, times_i, cmul, givens, rd_tier, rd_enter, rd_leave, rd_bind, rd_unbind } };
}
