// The ear of a run (briefs/COUNTED.md, B2): the walk that a program of the sheet or of the row makes for its own
// readings is heard by the count of S5n while it is made. press5v.mjs takes it, and so does a law's row program.
//
// A take is u_take, which writes the count's own pages and no word of the walk. It stands every 5 fs, `gap` steps of
// the law's own clock. The molecules are named again every 5 ps by u_start, from where they stand then, and at the
// end of those 5 ps u_count weighs what was heard at the walk's own temperature, the mean over the part's takes. A
// count needs 512 takes, 2.56 ps. A reading under 10 ps, a trial's, is cut into two parts, or is one part under 5.12
// ps. A last part short of 512 takes gives nothing.
//
// A row is { T, t, rho, a, e, c, first, ps, of }: T the bath's and t the walk's temperature, K; rho g/cm³; a the free
// energy that the count adds, e the energy with the spectrum held, first the free energy at first order, kJ/mol a
// molecule; c the heat of e, kJ/mol/K; ps the time heard; `of` the place's kind, 'fluid' or 'ice'. A row of ice holds
// side and rise, Å, and v, Å³ a molecule, in the place of rho. Each number but T, t and ps is a pair, the mean over
// the parts and its error over them; one part has no error, null. `also` holds a and e at more temperatures. a and e
// are without the free turning's own part, and `first` holds it. `parts` holds the parts.
//
// PLANT.name is set by `count5v.mjs test --fault NAME` alone (COUNTED.md, part 5). In a run it is null.
import * as S from './scripts5k.mjs';

const KB = 0.0083144626;                                          // the walk's own, kJ/mol/K
export const TAKE = 0.005, SPAN = 5.0, NEED = 512;    // ps, ps, takes
export const WALL = 6.0, INNER = [0.2, 0.8];                       // Å; a column's inner part, by its molecules
// the spectra of ice's strained sides are counted at these times the walk's temperature too: how the free energy
// moves with the volume is then read from one set of columns at each
export const ALSO = [2.5, 4.5];

export const PLANT = { name: null };
const fault = (name) => PLANT.name === name;

// ---- who is named -------------------------------------------------------------------------------------------------
// a filled box: all that stand 6 Å and more from a wall
export const inBox = (lo, hi) => () => (fault('walls_named') ? [lo, hi] : [lo + WALL, hi - WALL]);
// a column with free ends: from a fifth to four fifths of the oxygens in the order of their heights. The cut lies
// half way between two of them, so whole layers of ice are in or out
export const inColumn = (c) => () => {
  const o = c.oxygens(), z = Array.from({ length: c.n }, (_, q) => o[(3 * q) + 2]).sort((a, b) => a - b);
  const cut = (part) => { const k = Math.round(part * c.n); return 0.5 * (z[k - 1] + z[k]); };
  return INNER.map(cut);
};
// a slab beside its steam: between two heights
export const between = (lo, hi) => () => [lo, hi];

const mean = (v) => v.reduce((a, b) => a + b, 0.0) / v.length;
const sem = (v) => { if (v.length < 2) return null; const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + ((x - m) ** 2), 0.0) / (v.length - 1) / v.length); };
export const pair = (v) => [mean(v), sem(v)];

export class Ear {
  // c is a column of row5k.mjs's class; tau its law's step, ps
  constructor(c, tau) {
    if (!c.X.u_start) throw new Error('the module holds no count: build_s5n.sh lays it past the law\'s last page');
    this.c = c; this.gap = Math.max(1, Math.round(TAKE / tau)); this.tau = tau; this.who = null;
    this.rows = [];
  }
  // a call of the count's; its text goes where every call's text goes
  told(name, ...a) {
    const { c } = this, u8 = Buffer.from(`${name} ${a.map((v) => (Number.isInteger(v) && name !== 'u_count' ? String(v) : S.f64hex(v))).join(' ')};`, 'utf8');
    c.h = S.fnv(u8, 0, u8.length, c.h); c.calls++;
    const r = c.X[name](...a);
    if (r < 0) throw new Error(`${name}(${a.join(', ')}) refused: code ${c.X.u_why()}`);
    return r;
  }
  // a reading of `ps` begins: who is named, and the temperatures the count is made at past the walk's own, times it
  begin(who, ps, also = []) {
    const takes = Math.floor(ps / (this.gap * this.tau));
    this.part = Math.max(NEED, Math.min(Math.round(SPAN / (this.gap * this.tau)), Math.floor(takes / 2)));
    this.who = who; this.also = also; this.parts = []; this.on = false;
  }
  // n steps of the walk, `step(k)` makes k of them, a take after every gap-th
  walk(step, n) {
    if (!this.who) { step(n); return; }
    for (let left = n; left > 0;) {
      if (!this.on) { this.named = this.told('u_start', this.gap, ...this.who()); this.on = true; this.since = 0; this.takes = 0; this.sum = 0.0; }
      const k = Math.min(this.gap - this.since, left); step(k); left -= k; this.since += k;
      if (this.since < this.gap) continue;
      this.since = 0; this.told('u_take'); this.sum += this.c.X.m_temp();
      if (++this.takes === this.part) this.close();
    }
  }
  close() {
    const t = this.sum / this.takes, { X } = this.c;
    // motion 4 is the whole, without the free turning's own part; the four motions' sum holds it
    const read = (k) => (fault('turning_left_in') ? [0, 1, 2, 3].reduce((s, m) => s + X.u_read(k, m), 0.0) : X.u_read(k, 4));
    const at = (T) => { this.told('u_count', T); const kT = KB * T; return { T, a: read(0) * kT, e: read(1) * kT, c: read(2) * KB, first: read(3) * kT }; };
    const { a, e, c, first } = at(t), p = { t, a, e, c, first, takes: this.takes, named: this.named };
    if (this.also.length) p.also = this.also.map((x) => { const q = at(x * t); return { T: q.T, a: q.a, e: q.e }; });
    this.parts.push(p); this.on = fault('named_once'); this.since = 0; this.takes = 0; this.sum = 0.0;
  }
  // the reading ends: its row, with what the unit knows of the place, or null where no part was heard
  end(place) {
    const { parts } = this;
    this.who = null; this.on = false;
    if (!parts.length) return null;
    const of = (k) => pair(parts.map((p) => p[k])), row = { ...place, t: mean(parts.map((p) => p.t)), a: of('a'), e: of('e'), c: of('c'), first: of('first'),
      ps: parts.reduce((s, p) => s + p.takes, 0) * this.gap * this.tau };
    if (parts[0].also) row.also = parts[0].also.map((_, i) => ({ T: mean(parts.map((p) => p.also[i].T)), a: pair(parts.map((p) => p.also[i].a)), e: pair(parts.map((p) => p.also[i].e)) }));
    row.parts = parts; this.rows.push(row);
    return row;
  }
}
const pm = ([x, dx], k) => `${x.toFixed(k)} ± ${dx === null ? 'none' : dx.toFixed(k)}`;
export const told = (row) => (row ? `the count adds ${pm(row.a, 3)} kJ/mol to the free energy, ${pm(row.first, 3)} at first order, ${pm(row.e, 3)} to the energy with the spectrum held, ${pm(row.c, 5)} kJ/mol/K to its heat; `
  + `${row.parts.length} parts, ${row.parts[0].named} molecules named, ${row.ps.toFixed(2)} ps` : 'the count hears under 512 takes, and no row is formed');
