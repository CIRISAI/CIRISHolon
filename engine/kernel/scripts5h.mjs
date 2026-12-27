// The S5h scripts (briefs/CELLS.md) on the module of the beats, one file for the gate, the planted faults and the
// hosts: the module's opening, the view of a box as it stands, its bits, its five ledgers, the scenes, and one driver
// that runs a scene's steps by S5f's ticks or by the beats.
// The beat's pages stand past the book's one, so their address is v_base() + 65536 and no address of theirs is typed.
// A box is held whole or folded (B7). While it is folded the arrays hold one slice, and `held` holds the accounts,
// the bases and the counts as they stood when it was folded.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ATM, G0, SCRIPTS, cube } from './scripts5f.mjs';

export { ATM, G0, cube };
const here = dirname(fileURLToPath(import.meta.url));
// the exports that this tier adds to S5v's, and the pages of its own
export const EXPORTS = ['f_fold', 'f_open', 'f_beats', 'f_acuity', 'f_next', 'f_cell', 'f_at'], BEAT_PAGES = 61;
// ice's, the liquid's and steam's conductivities, W/m/K, and their heats, J/kg/K: S5f's own six numbers
export const TYPED = [2.2, 0.6, 0.03, 2100.0, 4186.0, 1900.0], ACUITY = [0.3, 1e-3, 0.03];
const R40 = 2 ** -40;

// ---- the module's map (briefs/FLOW.md B1, B2; briefs/CELLS.md B1) -------------------------------------------------
export const FW = 0x4110000, A0 = 0x4120000, STRIDE = 0x28000;
const ORDER = ('M E PX PY PZ UX UY UZ FMX FMY FMZ FEX FEY FEZ DPX DPY DPZ WVX WVY WVZ CRX CRY CRZ TH P PT PL Q T VS PHI VW KS '
  + 'FL FI FV XV XI XL VL UL XH VH UH ML MH KC CC HH HQ IX IY IZ').split(' ');
const AT = Object.fromEntries(ORDER.map((n, i) => [n, A0 + (i * STRIDE)]));
Object.assign(AT, { ELV: 0x4968000, ELP: 0x497C000, ST: 0x4990000, SET: 0x499A000, ICE: 0x499F000, LPH: 0x49A4000 });
// the kept arrays of B12, and the seven that the beat keeps, by their offsets from the beat's pages
export const KEPT = ('M E PX PY PZ UX UY UZ P PT PL Q T VS PHI VW KS FL FI FV XV XI XL VL UL XH VH UH ML MH ELV ELP ST SET '
  + 'ICE LPH').split(' ');
export const KEPT_B = ['C2', 'SL', 'MISS', 'T0', 'T1', 'D0', 'D1'];
const WIDTH = { ELV: 4, ELP: 4, ST: 1, SET: 1, ICE: 1, LPH: 1 }, HEAD = 0x3C0000, HELD = 512;
export const ACC = ['outM', 'lostM', 'lidM', 'flow', 'ext', 'vdp', 'guard', 'face0', 'face1', 'face2', 'face3', 'face4', 'face5',
  'lid', 'outE', 'lostE', 'dampE', 'pw0', 'pw1', 'pw2', 'pw3', 'pw4', 'pw5', 'aw0', 'aw1', 'aw2', 'gp0', 'gp1', 'gp2', 'tp0',
  'tp1', 'tp2', 'dp'];
export const COUNTS = ['ticks', 'off', 'guards', 'isoFail', 'bad'];

// ---- the module's opening -----------------------------------------------------------------------------------------
// a sheet and its water: the published one, or a folder of the sheet's builder (examples/sheet5v.rs)
export function water(dir) {
  if (!dir) return { name: 'published water', bytes: readFileSync(join(here, 'sheet5.bin')), six: TYPED, guard: [780.0, 208.0] };
  const own = JSON.parse(readFileSync(join(dir, 'sheet5v.json'), 'utf8'));
  return { name: 'the walk\'s own water', bytes: readFileSync(join(dir, 'sheet5v.bin')), six: own.flow, guard: [own.region.Tmax - 20, own.region.Tmin + 8] };
}
let published = null;
// an instance; with a water its sheet is booted and its six numbers are handed
export function fresh(mod, w = (published ??= water())) {
  const { exports: X } = new WebAssembly.Instance(mod, {}), buf = X.memory.buffer;
  const m = { X, buf, u8: new Uint8Array(buf), d: new DataView(buf), BW: X.v_base() + 65536, w };
  if (w) {
    m.u8.set(w.bytes, X.p_base());
    if (X.p_boot(w.bytes.length) < 0) throw new Error(`the sheet does not boot: code ${X.p_why()}`);
    must(m, 'f_law', ...w.six);
  }
  return m;
}
// a call that is never refused
export function must(m, name, ...a) {
  const r = m.X[name](...a);
  if (r < 0) throw new Error(`${name}(${a.join(', ')}) is refused with code ${m.X.f_why()}`);
  return r;
}
// the flow's state and the beat's, from one instance to another
export const copy = (from, to) => { to.u8.set(from.u8.subarray(FW), FW); return to; };

// ---- the box as it stands in memory -------------------------------------------------------------------------------
export function dims({ d }) {
  const [nx, ny, nz, NC, SZ] = [12, 16, 20, 24, 28].map((o) => d.getInt32(FW + o, true));
  return { nx, ny, nz, NC, SZ, x: (nx + 1) * ny * nz, y: nx * (ny + 1) * nz, z: nx * ny * (nz + 1) };
}
const entries = (D, n) => ({ PX: D.x, UX: D.x, PY: D.y, UY: D.y, PZ: D.z, UZ: D.z }[n] ?? D.NC);
export const at = (m, n) => (KEPT_B.includes(n) ? m.BW + (KEPT_B.indexOf(n) * STRIDE) : AT[n]);
export const ints = (m, n) => new BigInt64Array(m.buf, at(m, n), entries(dims(m), n));
export const reals = (m, n) => new Float64Array(m.buf, at(m, n), entries(dims(m), n));
export const bytes = (m, n) => new Uint8Array(m.buf, at(m, n), dims(m).NC);
export const word = (m, off) => m.d.getFloat64(FW + off, true);   // an f64 of the flow's words
export const head = (m) => {
  const b = m.BW + HEAD, i = (o) => m.d.getInt32(b + o, true), f = (o) => m.d.getFloat64(b + o, true), l = (o) => Number(m.d.getBigInt64(b + o, true));
  return { mnext: i(0), seen: i(4), who: i(8), fold: i(12), ask: i(16), fnx: i(20), fny: i(24), free: i(28), single: i(96), beats: l(32), sticks: l(40), Dp: f(48), look: f(56), cour: f(64), aT: f(72), aR: f(80), aP: f(88) };
};
// no fold is tried until a call asks for one: the unfolded runs write the head's `ask`, which no export lays
export const dontFold = (m) => m.d.setInt32(m.BW + HEAD + 16, 0, true);
// a view for scenes5f.mjs's readings
export const view = (m) => {
  const D = dims(m);
  return { nx: D.nx, ny: D.ny, nz: D.nz, dx: word(m, 48), dz: word(m, 64), M: ints(m, 'M'), T: reals(m, 'T'), PT: reals(m, 'PT'), XI: reals(m, 'XI'), XV: reals(m, 'XV'), ST: bytes(m, 'ST'), ICE: bytes(m, 'ICE') };
};
// temperatures and densities, copied
export const state = (m) => ({ T: reals(m, 'T').slice(), M: Float64Array.from(ints(m, 'M'), (x) => Number(x) * R40), ST: bytes(m, 'ST').slice(), time: m.X.f_time() });
// how far two states stand apart over the composites wet in both: the root mean square and the most of K and of
// kg/m3, and how many hold another kind of filling
export function apart(a, b) {
  let t = 0, r = 0, n = 0, kinds = 0; const o = { T: 0, R: 0 };
  for (let c = 0; c < a.ST.length; c++) {
    if (a.ST[c] !== b.ST[c]) kinds++;
    if (!a.ST[c] || !b.ST[c]) continue;
    const x = Math.abs(a.T[c] - b.T[c]), y = Math.abs(a.M[c] - b.M[c]);
    t += x * x; r += y * y; n++;
    if (!(x <= o.T)) o.T = x;
    if (!(y <= o.R)) o.R = y;
  }
  return { rmsT: Math.sqrt(t / n), mostT: o.T, rmsR: Math.sqrt(r / n), mostR: o.R, wet: n, kinds };
}
// the first place where two instances' kept arrays, accounts, bases, counts and words part, or null
export function parts(a, b) {
  const D = dims(a), E = dims(b);
  if (D.nx !== E.nx || D.ny !== E.ny || D.nz !== E.nz) return `the box is ${D.nx} x ${D.ny} x ${D.nz} against ${E.nx} x ${E.ny} x ${E.nz}`;
  for (const n of [...KEPT, ...KEPT_B]) {
    const w = WIDTH[n] ?? 8, size = entries(D, n) * w, p = at(a, n), q = at(b, n);
    if (Buffer.compare(Buffer.from(a.buf, p, size), Buffer.from(b.buf, q, size)) === 0) continue;
    let i = 0, off = 0, first = -1;
    for (; i < size; i += w) if (Buffer.compare(Buffer.from(a.buf, p + i, w), Buffer.from(b.buf, q + i, w))) { off++; if (first < 0) first = i / w; }
    return `${n} parts at ${off} places, the first ${first}`;
  }
  const A = accounts(a), B = accounts(b), k = ACC.findIndex((_, i) => A[i] !== B[i]);
  if (k >= 0) return `account ${ACC[k]} is ${A[k]} against ${B[k]}`;
  for (let i = 0; i < 5; i++) if (a.X.f_count(i) !== b.X.f_count(i)) return `the count of ${COUNTS[i]} is ${a.X.f_count(i)} against ${b.X.f_count(i)}`;
  for (let i = 0; i < 5; i++) if (base(a, i) !== base(b, i)) return `base ${i} is ${base(a, i)} against ${base(b, i)}`;
  // the edges, the pull, the push, the time, the return, the signal, the greatest pressure, the medium's energy
  for (let o = 48; o < 192; o += 8) if (a.d.getBigUint64(FW + o, true) !== b.d.getBigUint64(FW + o, true)) return `the flow's word at ${o} is ${word(a, o)} against ${word(b, o)}`;
  const { fold: _, ask: __, ...ha } = head(a), { fold: ___, ask: ____, ...hb } = head(b), h = Object.keys(ha).find((x) => !Object.is(ha[x], hb[x]));
  if (h) return `the head's ${h} is ${ha[h]} against ${hb[h]}`;
  return a.X.f_digest() === b.X.f_digest() ? null : 'the digests part';
}

// ---- the five ledgers, in this file's own integers ----------------------------------------------------------------
const wide = (d, p) => (d.getBigInt64(p + 8, true) << 64n) + d.getBigUint64(p, true);
const base = (m, i) => wide(m.d, FW + 1048 + (16 * i));
export const account = (m, i) => (m.X.f_acc(i, 1) << 64n) + BigInt.asUintN(64, m.X.f_acc(i, 0));
export const accounts = (m) => ACC.map((_, i) => account(m, i));
const total = (v) => { let s = 0n; for (let i = 0; i < v.length; i++) s += v[i]; return s; };
// the sums over a box, its accounts by name and its bases, into the ledgers of briefs/FLOW.md B12
function five(sum, A, b) {
  return [sum[0] + A.outM + A.lostM - b[0],
    sum[1] - b[1] - (A.flow + A.ext + A.vdp + A.guard + A.face0 + A.face1 + A.face2 + A.face3 + A.face4 + A.face5 - A.lid - A.outE - A.lostE + A.dampE),
    sum[2] - b[2] - (A.gp0 + A.pw0 - A.pw1 - A.aw0 - A.tp0),
    sum[3] - b[3] - (A.gp1 + A.pw2 - A.pw3 - A.aw1 - A.tp1),
    sum[4] - b[4] - (A.gp2 + A.pw4 - A.pw5 - A.aw2 - A.tp2 - A.dp)].map((x) => BigInt.asIntN(128, x));
}
// every ledger that is not 0, as a text: the sums over the arrays as they stand against the accounts and the bases as
// they stand; f_book's own answer; and, folded, the whole box: the slice's sums times the slices, with `held`
export function open(m) {
  const { d } = m, h = head(m), out = [], st = bytes(m, 'ST');
  let full = 0n; for (let c = 0; c < st.length; c++) if (st[c] === 2) full++;
  const sum = [total(ints(m, 'M')), total(ints(m, 'E')) + (d.getBigInt64(FW + 184, true) * full), total(ints(m, 'PX')), total(ints(m, 'PY')), total(ints(m, 'PZ'))];
  const own = Object.fromEntries(ACC.map((n, i) => [n, wide(d, FW + 520 + (16 * i))]));
  five(sum, own, [0, 1, 2, 3, 4].map((i) => base(m, i))).forEach((x, i) => { if (x !== 0n) out.push(`ledger ${i} summed here is ${x}`); });
  for (let i = 0; i < 5; i++) { const x = (m.X.f_book(i, 1) << 64n) + BigInt.asUintN(64, m.X.f_book(i, 0)); if (x !== 0n) out.push(`f_book(${i}) reads ${x}`); }
  if (h.fold) {
    const at0 = m.BW + HEAD + HELD, fx = h.fold & 1 ? BigInt(h.fnx) : 1n, fy = h.fold & 2 ? BigInt(h.fny) : 1n;
    // the two walls across a folded direction do not count that direction
    const times = (n) => ({ pw0: fy, pw1: fy, face0: fy, face1: fy, pw2: fx, pw3: fx, face2: fx, face3: fx }[n] ?? fx * fy);
    const all = Object.fromEntries(ACC.map((n, i) => [n, wide(d, at0 + (16 * i)) + (own[n] * times(n))]));
    five(sum.map((x) => x * fx * fy), all, [0, 1, 2, 3, 4].map((i) => wide(d, at0 + 528 + (16 * i)))).forEach((x, i) => { if (x !== 0n) out.push(`ledger ${i} of the whole box, folded, summed here is ${x}`); });
    ACC.forEach((n, i) => { if (account(m, i) !== all[n]) out.push(`f_acc reads ${account(m, i)} of ${n}, the held and the slices give ${all[n]}`); });
  }
  return out;
}

// ---- the scenes ---------------------------------------------------------------------------------------------------
// S5f's own by their names without the side, and the medium that falls: a pool at 300 K under 600 atmospheres in a
// vented box with every face at 300 K, its medium let down to 5 from the first second by 0.2 of a decade a second.
// An aim's factor is a tick's at 9 a side, and it is taken as far a second at every side. And a pool at 300 K whose
// pull is turned by 10 degrees along x, so that it sloshes from layer to layer: with every wall held at 300 K
// (tilt), or the floor alone (tiltfloor).
export const SCENES = { still: 'rest9', wave: 'wave9', freeze: 'freeze9', boil: 'boil9', triple: 'triple9', ice6: 'ice6_9', ice7: 'ice7_9', sc: 'sc9' };
const FALLS = [['heat', 2.0e10], ['lid', 2], ['faces', '111111', 300.0], ['until', 1.0, 0], ['aim', 5.0 * ATM, 1.0128]];
const LEAN = Math.PI / 18, tilted = (held) => [['heat', 2.0e10], ['faces', held, 300.0], ['pull', G0 * Math.cos(LEAN)], ['push', G0 * Math.sin(LEAN), 0.0]];
const OWN = { fall: FALLS, tilt: tilted('111111'), tiltfloor: tilted('000010') };
export const NAMES = [...Object.keys(SCENES), ...Object.keys(OWN)];
export function scene(name, side, to, { medium = name === 'fall' ? 600.0 * ATM : ATM, T = 300.0 } = {}) {
  const steps = OWN[name] ?? SCRIPTS[SCENES[name] ?? name]?.slice(3);
  if (!steps) throw new Error(`no scene ${name}: ${NAMES.join(', ')}`);
  const out = [['box', ...cube(side), medium], ['pool', T, 0.5 * side], ['settle', 300, 1700.0]];
  let last = 0.0;
  for (const s of steps) {
    if (s[0] === 'ticks') break;
    if (s[0] === 'until') { last = Math.min(s[1], to); out.push(['until', last]); if (s[1] >= to) break; } else if (s[0] === 'aim') out.push(['aim', s[1], 1.0 + ((s[2] - 1.0) * (9.0 / side))]); else out.push(s);
  }
  if (last < to) out.push(['until', to]);
  return out;
}
// A run of a scene's steps, by S5f's ticks (`ticks` true) or by the beats, of `held` ticks each or of the kernel's
// own pick where `held` is 0. The medium moves before every tick by its factor, and before every beat by its factor
// to the power of the beat's ticks. `go(t)` runs on to the water's time t and gives false at the script's end;
// `exact` stops at t itself by a shorter last tick or beat, and stands for a run's end alone. `folded` lets the box
// fold: the beats try it by themselves, and for the ticks it is asked before each stretch of time.
export class Run {
  constructor(m, steps, { ticks = false, held = 0, each = null, folded = true } = {}) {
    Object.assign(this, { m, steps, ticks, held, each, folded, i: 0, beats: 0, aim: ATM, factor: 1.0, pamb: ATM, dz: 0.0 });
  }
  // a second run from this one's place: the same instance's state, copied, run another way
  branch(m, how) { const r = new Run(copy(this.m, m), this.steps, how); return Object.assign(r, { i: this.i, aim: this.aim, factor: this.factor, pamb: this.pamb, dz: this.dz }); }
  medium(k) {
    if (this.pamb === this.aim) return;
    let f = 1.0; for (let i = 0; i < k; i++) f *= this.factor;
    const r = this.aim / this.pamb;
    this.pamb = r > f ? this.pamb * f : (r * f < 1.0 ? this.pamb / f : this.aim);
    must(this.m, 'f_medium', this.pamb);
  }
  step(t, exact) {
    const { m, held } = this, { X } = m, end = exact ? t : Infinity;
    if (this.ticks) { this.medium(1); const dt = X.f_dt(); must(m, 'f_tick', end - X.f_time() < dt ? end - X.f_time() : dt); } else {
      this.medium(held || X.f_cell(0));
      if (!this.folded) dontFold(m);
      if (must(m, 'f_beats', 1, held, end) !== 1) throw new Error('f_beats made no beat');
    }
    this.beats++;
    if (this.each) this.each(m);
  }
  go(t, exact = false) {
    const { m } = this, { X } = m;
    for (; this.i < this.steps.length; this.i++) {
      const [op, a, b, c, d, e, f, p] = this.steps[this.i];
      if (op === 'box') { this.pamb = this.aim = p ?? ATM; this.dz = f; must(m, 'f_begin', a, b, c, d, e, f, this.pamb, G0); must(m, 'f_guard', ...m.w.guard); } else if (op === 'pool') must(m, 'f_pool', a, b * this.dz);
      else if (op === 'settle') must(m, 'f_settle', a, b);
      else if (op === 'heat' || op === 'lid' || op === 'pull') must(m, `f_${op}`, a);
      else if (op === 'faces') [...a].forEach((on, s) => must(m, 'f_face', s, +on, on === '1' ? b : 0.0));
      else if (op === 'face') must(m, 'f_face', a, b, c);
      else if (op === 'push' || op === 'guard') must(m, `f_${op}`, a, b);
      else if (op === 'aim') { this.aim = a; this.factor = b; } else if (op === 'until') {
        const to = Math.min(a, t), left = exact && to === t ? 1e-9 : 0.0;
        if (this.ticks && this.folded && X.f_time() < to) must(m, 'f_fold');
        while (X.f_time() < to - left) this.step(to, left > 0.0);
        if (t < a) return true;
      } else throw new Error(`no step ${op}`);
      if (op === 'until' && t === a) { this.i++; return this.i < this.steps.length; }
    }
    return false;
  }
}
// the seconds of processor this process has used
export const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1e6; };

// ---- the pins (PINS5H_SHAPE.md) -----------------------------------------------------------------------------------
export const FIELDS = ['label', 'cells', 'head', 'next', 'time', 'counts', 'accounts', 'ledgers', 'digest', 'state', 'chain'];
const cast = new DataView(new ArrayBuffer(8)), low = new Uint8Array(cast.buffer);
const hex = (x) => `0x${BigInt.asUintN(64, x).toString(16).padStart(16, '0')}`;
export const bits = (x) => { cast.setFloat64(0, x); return hex(cast.getBigUint64(0)); };
const real = (s) => { cast.setBigUint64(0, BigInt(s)); return cast.getFloat64(0); };
// FNV-1a 64 held as two words of 32 bits: h <- (h xor byte) (2^40 + 435) mod 2^64
const fnvNew = () => ({ hi: 0xcbf29ce4, lo: 0x84222325 }), fnvText = (h) => `0x${h.hi.toString(16).padStart(8, '0')}${h.lo.toString(16).padStart(8, '0')}`;
function feed(h, u8, n = u8.length) {
  let { hi, lo } = h;
  for (let i = 0; i < n; i++) {
    lo = (lo ^ u8[i]) >>> 0;
    const t = lo * 435;
    hi = ((hi * 435) + Math.floor(t / 4294967296) + ((lo << 8) >>> 0)) >>> 0;
    lo = t >>> 0;
  }
  h.hi = hi; h.lo = lo;
}
const feedInt = (h, x) => { cast.setInt32(0, x, true); feed(h, low, 4); }, feedReal = (h, x) => { cast.setFloat64(0, x, true); feed(h, low); };
function stateHash(m) {
  if (m.d.getInt32(FW, true) !== 1) return hex(0n);
  const h = fnvNew(), D = dims(m);
  for (const n of [...KEPT, ...KEPT_B]) feed(h, m.u8.subarray(at(m, n), at(m, n) + (entries(D, n) * (WIDTH[n] ?? 8))));
  return fnvText(h);
}
const cells = (X) => Array.from({ length: 10 }, (_, i) => X.f_cell(i));
function record(m, label, chain) {
  const { X } = m, h = head(m), r = [label, cells(X).map(bits), [h.seen, h.ask, h.fnx, h.fny, bits(h.Dp)], bits(X.f_next()), bits(X.f_time())];
  r.push([0, 1, 2, 3, 4].map((i) => X.f_count(i).toString()), accounts(m).map(String), [0, 1, 2, 3, 4].map((i) => ((X.f_book(i, 1) << 64n) + BigInt.asUintN(64, X.f_book(i, 0))).toString()));
  r.push(hex(X.f_digest()));   // it opens the box, so the state is read after it
  r.push(stateHash(m), fnvText(chain));
  return r;
}
// a script of the pins on a new instance, every step as it stands: the records, and the first thing that is not the
// pin's as a text, or null. `after(m, call)` runs after every beat
export function replay(mod, pin, after) {
  const m = fresh(mod, null), { X } = m, chain = fnvNew(), recs = [];
  for (const [i, [name, args, ret, why]] of pin.steps.entries()) {
    const text = `${pin.name}, step ${i + 1}, ${name}(${args.map((a) => (typeof a === 'string' ? real(a) : a)).join(', ')})`;
    if (name === '@rec') {
      const want = pin.records[ret], got = record(m, want[0], chain), f = FIELDS.findIndex((_, k) => JSON.stringify(got[k]) !== JSON.stringify(want[k]));
      recs.push(got);
      if (f >= 0) { const j = Array.isArray(want[f]) ? want[f].findIndex((x, k) => x !== got[f][k]) : -1; return { m, recs, apart: `${pin.name}, record ${want[0]}: ${FIELDS[f]}${j < 0 ? '' : ` ${f === 6 ? ACC[j] : j}`} ${j < 0 ? got[f] : got[f][j]} against ${j < 0 ? want[f] : want[f][j]}` }; }
      continue;
    }
    let r;
    if (name === '@boot') { const { bytes } = published ??= water(); m.u8.set(bytes, X.p_base()); r = X.p_boot(bytes.length); } else {
      r = X[name](...args.map((a) => (typeof a === 'string' ? real(a) : a)));
      if (typeof ret === 'string') feedReal(chain, r); else feedInt(chain, r);
      feedInt(chain, X.f_why()); feedInt(chain, X.f_refusals()); cells(X).forEach((x) => feedReal(chain, x));
    }
    const say = typeof ret === 'string' ? bits(r) : r;
    if (say !== ret || (name !== '@boot' && X.f_why() !== why)) return { m, recs, apart: `${text} gives ${say} with f_why ${X.f_why()}, the pin ${ret} and ${why}` };
    if (after && name === 'f_beats' && r > 0) after(m, text);
  }
  return { m, recs, apart: recs.length === pin.records.length ? null : `${pin.name}: ${recs.length} records of ${pin.records.length}` };
}
