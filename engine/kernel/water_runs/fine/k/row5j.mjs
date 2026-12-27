// The constants of the kernel's own water under law 5, the joined law (briefs/RUNS.md): the units of briefs/ROW.md
// on a module that holds the law, its clocks and the book of the push, with the numbers of this water's own places.
//
//   node row5j.mjs <unit> [options]        (from engine/kernel)
//   node row5j.mjs read [options]          the row from the files, each number with its error and bar; row.json
//   node row5j.mjs list                    the units
//   node row5j.mjs pass [options]          every unit of this file and of press5v.mjs in the order that the sheet needs
//                                          them, --workers at a time (3), the ones whose files stand passed over
//   node row5j.mjs fold DIR                the joined law's fragments in one folder, for build_s5v.sh --law DIR
//   node row5j.mjs test                    the module's walk against kernel_s5j.wasm's by bits, and a place read under
//                                          the clocks and under clocks of one
//
// A unit is one process and one fixed list of the kernel's calls from the boot. It writes <out>/<unit>.json and a
// line a reading to <out>/<unit>.txt.
//   clock          the looks at the coldest and the hottest places, and the shorter of their clocks; every other unit
//                  and press5v.mjs step by them
//   R1             the lattice: the side of the least energy at 60 K, then the rise there; R1:22.4 makes that side alone
//   R2:5:k R2:10:k ice's energy at four temperatures, columns of 5 and 10 cells, laying k
//   R3:5:k R3:10:k the liquid's energy at six temperatures, laying k
//   warm           the walk's own temperature beside the bath's
//   R4  R5         conduction in the liquid and in the ice
//   R6:T           the fronts: a column of 8 cells whose two ends are melted, held at T
// options:
//   --out DIR      s5j_runs/row
//   --wasm FILE    the module; <out>/kernel_row5j.wasm
//   --scale S      every span times S. A unit's file at one scale is no reading at another
//   --layings N    the layings a column, 1 to 4; 2
//   --fronts T,T   R6's temperatures, K
//   --press DIR    pass's folder for press5v.mjs; --places FILE its places, s5j_runs/press/places5j.json
//   --nice N       pass's units run at nice N; 5
//   --count        R1's sides, R2 and R3 are heard while they are read, and in a pass so are press5v.mjs's units
//                  (COUNTED.md, B2): --wasm is then a module of build_s5n.sh. No step of a walk changes
//   --ones         clocks of one at the law's own step, for the test
// press5v.mjs takes this file by --law, and its --row names the folder of clock.json and R1.json.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts5k.mjs';
import * as J from './scripts5j.mjs';
import * as O from './scripts5o.mjs';
import { gauges } from './scripts5v.mjs';
import { ALSO, Ear, inColumn, told as heardSay } from './hear5v.mjs';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), argv = process.argv.slice(2);
const isMe = process.argv[1] && fs.realpathSync(process.argv[1]) === me;
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const ROW = resolve(isMe ? flag('--out', join(HERE, 's5j_runs', 'row')) : flag('--row', join(HERE, 's5j_runs', 'row')));
const SCALE = Number(flag('--scale', '1')), ONES = argv.includes('--ones'), COUNT = argv.includes('--count');
if (!process.argv.includes('--wasm')) process.argv.push('--wasm', join(ROW, 'kernel_row5j.wasm'));
const WASM = process.argv[process.argv.indexOf('--wasm') + 1];
const K = await import('./row5k.mjs');   // it reads --wasm when it is loaded
const { mean, sem, line, parabola, vertex3, ends, layers16, KB } = K;

// ---- the clocks ----------------------------------------------------------------------------------------------------
// The law's own step and clocks of one, or what `clock` picked. A block is 2 ps and a reading stands at the end of
// each second beat, so every mean is over whole beats.
const picked = join(ROW, 'clock.json'), ONE = { tau: 0.0025, m: 1, j: 1 };
export const words = ({ tau, m, j }) => ({ tau, m, j, every: m === 1 ? 8 : 2 * m, block: Math.round(2.0 / tau) });
export const CLOCK = words(!ONES && fs.existsSync(picked) ? JSON.parse(fs.readFileSync(picked, 'utf8')).clock : ONE);
const { tau: DT, block: BLOCK, every: EVERY } = CLOCK, PS = 2.0;

// ---- the numbers of the units --------------------------------------------------------------------------------------
export const SIDES = [21.8, 22.1, 22.4, 22.7, 23.0], REST = 60.0;
export const T_ICE = [40, 80, 160, 220], T_LIQ = [500, 440, 380, 320, 280, 250];
export const T_FRONT = flag('--fronts', '230,245,260,275,290').split(',').map(Number);
export const LAYINGS = Number(flag('--layings', 2)), LAY_STEP = 1e-4, HEAD_ICE = 40.0, HEAD_LIQ = { 5: 10.0, 10: 13.0 };
export const LIQ = [345.0, 285.0], ICE = [225.0, 165.0], TAU = 0.2, KEPT = 0.1, AT = 300.0;
// spans, ps: a settle, a melt, then a wait and a read a unit
const PSS = { settle: 20, melt: 10, r1: [8, 16, 6], r2: [5, 10], r3: [10, 30], r3cold: [20, 40], heat: [20, 100, 300], fronts: [6, 10, 160] };
const MELT = 500.0;
const SQ3 = Math.sqrt(3), blocksOf = (ps) => Math.max(1, Math.round((ps * SCALE) / PS)), readsOf = (ps) => Math.max(3, blocksOf(ps));

// ---- a column of the joined law's water ----------------------------------------------------------------------------
export class Own extends K.Col {
  // the boot and the bench's zeros; the crossing's fit, the pairs' and the thirds' on the whole maps; record 5
  constructor() {
    super(); this.left();
    const { m } = this, hash = (at, n) => BigInt.asIntN(64, S.fnv(m.u8, at, n)), rows = (w) => J.rowsLaid(m, w);
    this.told('x_fit', hash(J.XMAP5, J.MAP_BYTES));
    this.told('y_fit', rows('pairs'), J.mapHash(m, 'pairs', rows('pairs')));
    this.told('z_fit', rows('thirds'), J.mapHash(m, 'thirds', rows('thirds')));
    this.told('z_law', 5, 0, hash(J.REC(5), J.REC_BYTES));
    this.law = { k: this.X.l_now(), pairs: rows('pairs'), thirds: rows('thirds'), hash: S.hex64(this.X.j_hash()) };
  }
  // a call that returns 0 when it is taken; its text goes where every call's text goes
  told(name, ...a) {
    const u8 = Buffer.from(`${name} ${a.map((v) => (typeof v === 'bigint' ? S.hex64(v) : String(v))).join(' ')};`, 'utf8');
    this.h = S.fnv(u8, 0, u8.length, this.h); this.calls++;
    if (this.X[name](...a) !== 0) throw new Error(`${name} refused: codes ${this.X.y_why()}, ${this.X.k_why()}, ${this.X.o_why()}`);
  }
  lay(nz, side, rise, head = HEAD_ICE, clock = CLOCK) {
    const r = this.k('k_column', nz, side, rise, head, this.m.env.fnvIce);
    if (r !== 1) throw new Error(`k_column(${nz}, ${side}, ${rise}, ${head}) refused: code ${this.X.k_why()}`);
    if (clock.m > 1 || clock.tau !== ONE.tau) this.told('o_beat', clock.tau, clock.m, clock.j);
    this.k('k_hold', 1);
    this.nz = nz; this.side = side; this.rise = rise; this.head = head; this.n = this.X.m_n(); this.own = this.X.j_own();
    if (COUNT) this.ear = new Ear(this, clock.tau);
  }
  // with --count nb blocks are heard, the column's inner molecules named, and end as a row of the place they are of
  hear(nb, also) { this.ear?.begin(inColumn(this), nb * PS, also); }
  heard(what, where) { if (!this.ear) return undefined; const row = this.ear.end(where()); say(`${what}: ${heardSay(row)}`); return row; }
  step(n) { if (this.k('k_steps', n) !== 0) throw new Error(`k_steps refused: code ${this.X.k_why()}`); }
  // the energy at a whole beat: the whole's potential at the look, and the motion's half a step before it
  E() { const e = super.E(); this.lost += (this.X.k_heat(0) + this.X.k_heat(1)) - e; this.seen++; return e; }
  left() { const l = this.lost / this.seen; this.lost = 0.0; this.seen = 0; return l; }
  // nb blocks of 2 ps by whole beats: each block's means of the energy and of the temperature
  run(nb, hook) {
    const e = [], t = [];
    for (let b = 0; b < nb; b++) {
      let se = 0.0, st = 0.0;
      for (let r = 0; r < BLOCK / EVERY; r++) {
        if (this.ear) this.ear.walk((n) => this.step(n), EVERY); else this.step(EVERY);
        this.steps += EVERY; se += this.E(); st += this.X.m_temp();
      }
      e.push((se * EVERY) / BLOCK); t.push((st * EVERY) / BLOCK);
      if (!Number.isFinite(e[b])) throw new Error(`the walk fell in block ${b + 1}`);
      if (hook) hook(b);
    }
    return { e, t };
  }
}
export const at = (c, T, ps) => { c.bath(1, T); return c.run(blocksOf(ps)); };
const settle = (c) => at(c, 100.0, PSS.settle), four = (c) => layers16(c.oxygens(), c.n, c.side), r4 = (x) => Math.round(x * 1e4) / 1e4;
// blocks into parts of 10 ps where there are ten or more: neighbouring blocks are alike
const parts = (v) => (v.length < 10 ? v : Array.from({ length: Math.floor(v.length / 5) }, (_, i) => mean(v.slice(5 * i, (5 * i) + 5))));
const err = (v) => sem(parts(v));

// ---- the files -----------------------------------------------------------------------------------------------------
let LOG = null, sha = null;
const say = (s) => { console.log(s); if (LOG) fs.appendFileSync(LOG, `${s}\n`); };
const fileOf = (unit) => join(ROW, `${unit.replaceAll(':', '_')}.json`);
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
function begin(unit) {
  fs.mkdirSync(ROW, { recursive: true }); LOG = fileOf(unit).replace(/json$/, 'txt'); fs.writeFileSync(LOG, '');
  sha = createHash('sha256').update(fs.readFileSync(WASM)).digest('hex'); return cpu();
}
function put(unit, c, t0, body) {
  fs.writeFileSync(fileOf(unit), `${JSON.stringify({ unit, kernel_sha256: sha, law: c.law, scale: SCALE, clock: CLOCK, own: c.own, ...body, ...(c.ear && !body.counted ? { counted: c.ear.rows } : {}), ...c.seal() })}\n`);
  say(`${unit}: ${c.steps} steps of ${1000 * DT} fs, ${((cpu() - t0) / Math.max(1, c.steps)).toFixed(2)} ms of processor a step`);
}
function get(unit, need = true) {
  if (!fs.existsSync(fileOf(unit))) { if (need) throw new Error(`${fileOf(unit)} is not written: run ${unit.split(':')[0]} first`); return null; }
  const j = JSON.parse(fs.readFileSync(fileOf(unit), 'utf8'));
  if (j.scale !== SCALE && !['clock', 'warm', 'melt'].includes(unit)) throw new Error(`${unit} was made at scale ${j.scale} and this run is at ${SCALE}`);
  return j;
}
const star = () => { const r = get('R1'); return [r.side_star, r.rise_star]; };
// the cells' centres along z, the two end cells left out: their mean spacing
function spacing(c) {
  const o = c.oxygens(), z = new Array(c.nz).fill(0.0);
  for (let q = 0; q < c.n; q++) z[Math.floor(q / 120)] += o[(3 * q) + 2] / 120.0;
  return (z[c.nz - 2] - z[1]) / (c.nz - 3);
}
// a place of ice with its volume, Å³ a molecule: a cell holds 120
const volume = (p) => ({ ...p, v: (p.side * p.side * p.rise[0]) / 120 });

// ---- the clocks' unit ----------------------------------------------------------------------------------------------
const LOOK = 0.00125, LOOKED = 400;
// the coldest and the hottest places: the cells, the side, the rise, the head, the temperatures in turn and the waits
export const LOOKS = { 'ice at 40 K': [5, 22.4, 7.76, 40.0, [[40, 4]]], 'the liquid at 250 K': [5, 22.4, 7.76, 10.0, [[600, 3], [250, 5]]],
  'the liquid at 500 K': [5, 22.4, 7.76, 10.0, [[600, 3], [500, 3]]], 'the one fluid at 750 K': [5, 25.5, 7.04, 10.0, [[750, 5]]] };
function unitClock() {
  const t0 = begin('clock'), reads = []; let c;
  for (const [name, [nz, side, rise, head, spans]] of Object.entries(LOOKS)) {
    c = new Own(); c.lay(nz, side, rise, head, ONE);
    for (const [T, ps] of spans) { c.bath(1, T); if (c.k('k_steps', Math.round(ps / ONE.tau)) !== 0) throw new Error('k_steps refused'); }
    c.bath(0, 300.0); c.k('k_hold', 0); c.told('o_beat', LOOK, 1, 1); c.told('o_beats', 1);
    for (let q = 0; q <= LOOKED; q++) { if (q) c.X.o_beats(1); c.X.o_look(); }
    const thirds = [0, 1, 2].map((p) => [1, 2, 4].map((k) => c.X.o_third(p, k)));
    if (c.X.o_pick() < 0) throw new Error(`${name}: no clock stands under the bars, o_why ${c.X.o_why()}`);
    const w = (k) => O.word(c.m, k), p = { name, n: c.n, tau: w('tau'), m: w('m'), j: w('j'), e: w('e'), parts: w('parts'), beats: w('beats'), thirds };
    reads.push(p);
    say(`${name}: a beat of ${(1000 * p.tau * p.m).toFixed(1)} fs in ${p.m} steps, ${p.j} looks of the third water; the third looks at 2.5, 5 and 10 fs, J/mol a molecule: `
      + `${['near', 'far', 'third'].map((x, i) => `${x} ${thirds[i].map((v) => (1000 * v).toFixed(2)).join(' ')}`).join('; ')}; kT/√n ${(1000 * p.e).toFixed(0)}`);
  }
  // the shorter: the least step, then the most steps of the third water, then the shorter beat
  const clock = [...reads].sort((a, b) => a.tau - b.tau || (b.j / b.m) - (a.j / a.m) || (a.m * a.tau) - (b.m * b.tau))[0], beat = Math.min(...reads.map((p) => p.m * p.tau));
  const m = Math.max(1, Math.round(beat / clock.tau)), its = words({ tau: beat / m, m, j: clock.j === clock.m ? m : Math.max(...reads.map((p) => (m % p.j === 0 ? p.j : 1))) });
  say(`the runs step by ${(1000 * its.tau).toFixed(3)} fs, ${its.m} a beat, ${its.j} looks of the third water`);
  put('clock', c, t0, { clock: its, reads });
}

// ---- the walk's own temperature --------------------------------------------------------------------------------------
// A bath holds the motion half a step from a look at its T. The walk stands a third of the way from there to the motion
// at the look (RUNS.md, choice 7), so its temperature is c of the bath's. Read at the runs' clock at the coldest and the
// hottest place and at one between, and c goes by lines from one to the next. A look here is a common one, the last step's of a reading
const WARM = [['ice at 40 K', 6.0], ['the liquid at 250 K', 6.0], ['the one fluid at 750 K', 6.0]];
function unitWarm() {
  const t0 = begin('warm'), places = []; let c;
  for (const [name, ps] of WARM) {
    const [nz, side, rise, head, spans] = LOOKS[name]; c = new Own(); c.lay(nz, side, rise, head);
    for (const [T, wait] of spans) { c.bath(1, T); c.run(Math.max(1, Math.round(wait / PS))); }
    const b = [], l = [];
    for (let q = 0; q < Math.round(ps / DT / EVERY); q++) {
      if (c.k('k_steps', EVERY) !== 0) throw new Error(`k_steps refused: code ${c.X.k_why()}`);
      c.steps += EVERY; const t = c.X.m_temp(); b.push(t); l.push((t * (c.X.o_level() - O.word(c.m, 'pot'))) / c.X.m_e_kin());
    }
    const gap = b.map((t, q) => t - l[q]), tens = Array.from({ length: 10 }, (_, i) => mean(gap.slice(Math.floor((i * gap.length) / 10), Math.floor(((i + 1) * gap.length) / 10))));
    const p = { name, t: mean(b), look: mean(l), gap: mean(gap), gap_err: sem(tens) }; p.c = 1.0 - (p.gap / (3.0 * p.t)); p.c_err = p.gap_err / (3.0 * p.t); places.push(p);
    say(`${name}: ${fx(p.t, 2)} K between the looks, ${fx(p.look, 2)} K at them, ${fx(p.gap, 2)} ± ${fx(p.gap_err, 2)} apart; c ${fx(p.c, 5)} ± ${fx(p.c_err, 5)}`);
  }
  put('warm', c, t0, { places });
}
// the walk's temperature where the bath's is t, the rows [t, c, error] in order of t
const walks = (rows, t) => {
  if (!rows) return t;
  const k = rows.findIndex((q) => t <= q[0]), [a, b] = k < 0 ? [rows.at(-1), rows.at(-1)] : [rows[Math.max(0, k - 1)], rows[k]];
  return t * (a === b ? a[1] : a[1] + (((t - a[0]) / (b[0] - a[0])) * (b[1] - a[1])));
};

// ---- the units -----------------------------------------------------------------------------------------------------
// R1 takes every side in turn; R1:<side> makes one side's file, and R1 then takes it from there
function unitR1(one = null) {
  const name = one ? `R1:${one}` : 'R1', t0 = begin(name); let last = null, steps = 0;
  const col = (side) => {
    const kept = get(`R1:${side.toFixed(1)}`, false);
    if (kept && kept.row.side === side) { say(`R1 side ${side.toFixed(4)} Å stands in its own file`); return kept.row; }
    const c = new Own(); c.lay(5, side, (side * SQ3) / 5.0);
    settle(c); at(c, REST, PSS.r1[0]); c.bath(1, REST); c.hear(readsOf(PSS.r1[1]), ALSO); const rd = c.run(readsOf(PSS.r1[1])), gap = [];
    for (let b = 0; b < readsOf(PSS.r1[2]); b++) { let g = 0.0; for (let i = 0; i < 10; i++) { c.k('k_steps', BLOCK / 10); c.steps += BLOCK / 10; g += spacing(c) / 10; } gap.push(g); }
    steps += c.steps; last = c;
    const row = { side, e: mean(rd.e), e_err: err(rd.e), t: mean(rd.t), gap: mean(gap), gap_err: sem(gap), four: r4(four(c).all), read: rd.e };
    if (c.ear) row.counted = c.heard(`R1 side ${side.toFixed(4)} Å`, () => volume({ of: 'ice', T: REST, side, rise: [row.gap, row.gap_err] }));
    say(`R1 side ${side.toFixed(4)} Å: ${((row.e / c.n) + c.own).toFixed(5)} ± ${(row.e_err / c.n).toFixed(5)} kJ/mol a molecule at ${row.t.toFixed(1)} K; the cells inside ${row.gap.toFixed(4)} Å apart; four neighbours ${row.four.toFixed(3)}`);
    return row;
  };
  if (one) { const row = col(Number(one)); put(name, last, t0, { row }); return; }
  const rows = SIDES.map(col);
  let three, v;
  for (let tries = 0; ; tries++) {
    const i = Math.min(Math.max(rows.reduce((b, r, k) => (r.e < rows[b].e ? k : b), 0), 1), rows.length - 2);
    three = rows.slice(i - 1, i + 2); v = vertex3(three.map((r) => [r.side, r.e]));
    const lo = rows[0].side, hi = rows[rows.length - 1].side;
    if (v.curve > 0.0 && v.x >= lo && v.x <= hi) break;
    if (tries >= 3) throw new Error(`R1: the lowest point ${v.x} is not inside ${lo} to ${hi} after three additions`);
    const below = v.curve > 0.0 ? v.x < lo : rows[0].e < rows[rows.length - 1].e;
    rows.push(col(Math.round((below ? lo - 0.3 : hi + 0.3) * 10) / 10)); rows.sort((a, b) => a.side - b.side);
  }
  // the curve is the parabola's through every side, and so is the lowest point where it lies among them
  const p = parabola(rows.map((r) => r.side), rows.map((r) => r.e)), low = (q) => q.x0 - (q.b / (2.0 * q.c)), x = p.c > 0.0 ? low(p) : v.x;
  const ve = Math.hypot(...rows.map((r, i) => low(parabola(rows.map((q) => q.side), rows.map((q, k) => q.e + (k === i ? r.e_err : 0.0)))) - x)), s = col(x);
  say(`R1 side* ${x.toFixed(4)} ± ${ve.toFixed(4)} Å (${v.x.toFixed(4)} by the least three), rise* ${s.gap.toFixed(4)} ± ${s.gap_err.toFixed(4)} Å, ${(s.gap / ((x * SQ3) / 5.0)).toFixed(4)} of side*·√3/5`);
  last.steps = steps;
  put('R1', last, t0, { side_star: x, side_star_err: ve, rise_star: s.gap, rise_star_err: s.gap_err, curve: p.c, sides: rows, at_star: s, ...(COUNT ? { counted: [...rows, s].map((r) => r.counted).filter(Boolean) } : {}) });
}

const laid = (k) => { const [side, rise] = star(); return [side * (1.0 + (k * LAY_STEP)), rise]; };
function unitR2(nz, k) {
  const unit = `R2:${nz}:${k}`, t0 = begin(unit), [side, rise] = laid(k), c = new Own(), temps = [];
  c.lay(nz, side, rise); settle(c);
  for (const T of T_ICE) {
    at(c, T, PSS.r2[0]); c.bath(1, T); c.hear(readsOf(PSS.r2[1])); const gap = [], rd = c.run(readsOf(PSS.r2[1]), c.ear && (() => gap.push(spacing(c)))), l = four(c);
    temps.push({ T, e: mean(rd.e), e_err: err(rd.e), t: mean(rd.t), four: r4(l.all), read: rd.e });
    say(`${unit} ${T} K: ${((mean(rd.e) / c.n) + c.own).toFixed(4)} ± ${(err(rd.e) / c.n).toFixed(4)} kJ/mol a molecule at ${mean(rd.t).toFixed(1)} K; four neighbours ${l.all.toFixed(3)}`);
    c.heard(`${unit} ${T} K`, () => volume({ of: 'ice', T, side, rise: [mean(gap), sem(gap)] }));
  }
  put(unit, c, t0, { nz, laying: k, side, rise, temps });
}
// the melt, run on while a layer of 16 has a share of four neighbours over 0.55
function melt(c) {
  let ps = PSS.melt, l; at(c, MELT, PSS.melt);
  for (let q = 0; q < 6 && (l = four(c), Math.max(...l.share) > 0.55); q++) { at(c, MELT, 5); ps += 5; }
  return { ps, share: l.share.map(r4) };
}
const out = (c) => { const o = c.oxygens(), { zb, zt } = ends(o, c.n); let n = 0; for (let q = 0; q < c.n; q++) if (o[(3 * q) + 2] < zb - 6.0 || o[(3 * q) + 2] > zt + 6.0) n++; return { zb, zt, n }; };
// the density of the slab's middle half, g/cm³, by the molecule's mass in the row the step reads
const middle = (c) => { const o = c.oxygens(), z = Array.from({ length: c.n }, (_, q) => o[(3 * q) + 2]).sort((a, b) => a - b), a = z[c.n >> 2], b = z[c.n - (c.n >> 2)]; return (0.5 * c.n * c.d.getFloat64(S.MOLTYPE5 + 64, true)) / ((b - a) * c.side * c.side * 0.602214076); };
function unitR3(nz, k) {
  const unit = `R3:${nz}:${k}`, t0 = begin(unit), [side, rise] = laid(k), c = new Own(), temps = [];
  c.lay(nz, side, rise, HEAD_LIQ[nz]); const ml = melt(c);
  for (const T of T_LIQ) {
    const [wait, span] = T < 300 ? PSS.r3cold : PSS.r3;
    at(c, T, wait); const rho = []; c.bath(1, T); c.hear(readsOf(span)); const rd = c.run(readsOf(span), () => rho.push(middle(c))), o = out(c);
    temps.push({ T, e: mean(rd.e), e_err: err(rd.e), t: mean(rd.t), rho: mean(rho), rho_err: err(rho), out: o.n, four: r4(four(c).all), read: rd.e });
    say(`${unit} ${T} K: ${((mean(rd.e) / c.n) + c.own).toFixed(4)} ± ${(err(rd.e) / c.n).toFixed(4)} kJ/mol a molecule at ${mean(rd.t).toFixed(1)} K; ${mean(rho).toFixed(3)} g/cm³ inside; ${o.n} past the ends`);
    c.heard(`${unit} ${T} K`, () => ({ of: 'fluid', T, rho: [mean(rho), err(rho)] }));
  }
  put(unit, c, t0, { nz, laying: k, side, rise, melt: ml, temps });
}
// a zone of 8 Å at each end of the column as it stands, held at th and at tc over TAU (ROW.md, choice 2)
function zoned(c, th, tc) {
  const { zb, zt } = ends(c.oxygens(), c.n), z0 = [zb - 30.0, zb + 8.0], z1 = [zt - 8.0, zt + 30.0];
  return { zb, zt, z0, z1, on: () => { c.zone(0, 1, ...z0, th, TAU); c.zone(1, 1, ...z1, tc, TAU); c.left(); } };
}
const tenths = (x, y) => { const k = Math.max(1, Math.floor(y.length / 10)), o = { x: [], y: [] }; for (let i = 0; i + k <= y.length; i += k) { o.x.push(mean(x.slice(i, i + k))); o.y.push(mean(y.slice(i, i + k))); } return o; };
const times = (v) => v.map((_, i) => (i + 0.5) * PS), slope = (v) => { const p = tenths(times(v), v); return line(p.x, p.y); };
const unkept = (blocks) => { const f = slope(blocks.map((b) => b.left)); return { slope: f.slope, err: f.err }; };
// row5k.mjs's bars count a block as 800 steps, and a count of molecules a step goes by the steps that were made
const bars = (q, steps = BLOCK) => { const b = K.conductBars(q); return { ...b, rho: (b.rho * K.BLOCK) / steps }; };
function conduct(c, unit, [th, tc]) {
  const { zb, zt, z0, z1, ...two } = zoned(c, th, tc), on = () => { two.on(); c.bins(24, zb, zt); }, [wait, first, most] = PSS.heat;
  c.bath(0, th); on(); c.run(blocksOf(wait)); on();
  const held = c.X.k_held(), blocks = [], e = [];
  for (let ps = first; ; ps += first) {
    const r = c.run(blocksOf(first), () => { const b = { n: [], dof: [], ke: [] }; for (let i = 0; i < 24; i++) { const p = S.KBIN5 + (24 * i); b.n.push(Number(c.d.getBigInt64(p, true))); b.dof.push(Number(c.d.getBigInt64(p + 8, true))); b.ke.push(c.d.getFloat64(p + 16, true)); }
      blocks.push({ heat: [c.X.k_heat(0), c.X.k_heat(1)], held: c.X.k_held() - held, left: c.left(), bins: b }); });
    e.push(...r.e);
    const b = bars({ blocks, zb, zt, side: c.side, z0, z1 }), u = unkept(blocks);
    say(`${unit} ${b.ps} ps: in ${(b.heat0 / b.ps).toFixed(2)}, out ${(b.heat1 / b.ps).toFixed(2)}, not kept ${u.slope.toFixed(3)} ± ${u.err.toFixed(3)} kJ/mol a ps; I ${b.I.toFixed(3)} ± ${b.I_err.toFixed(3)}; slope ${b.g.toFixed(4)} ± ${b.g_err.toFixed(4)} K/Å at ${b.t_mean.toFixed(1)} K`);
    if ((Math.abs(u.slope) <= KEPT * b.I && b.halves_ok && Math.hypot(b.rel_err, 0.05) < 0.1) || ps >= most || SCALE < 1) return { th, tc, tau: TAU, zb, zt, z0, z1, blocks, e };
  }
}
function unitConduct(unit, zones, liquid) {
  const t0 = begin(unit), [side, rise] = star(), c = new Own();
  c.lay(10, side, rise, liquid ? HEAD_LIQ[10] : HEAD_ICE);
  const ml = liquid ? melt(c) : settle(c).e; at(c, 0.5 * (zones[0] + zones[1]), liquid ? 20 : 10);
  const q = conduct(c, unit, zones);
  put(unit, c, t0, { nz: 10, side, rise, melt: ml, four: r4(four(c).all), out: out(c).n, ...q });
}
// the fronts: the two ends of 11 Å melted with the middle at 100 K, all at T, then the read under the bath. Nearly every
// molecule of ice has four neighbours and a fifth of the liquid's have, so their count goes as the ice does
function unitR6(T) {
  const unit = `R6:${T}`, t0 = begin(unit), [side, rise] = star(), c = new Own(); c.lay(8, side, rise); settle(c);
  const { zb, zt } = ends(c.oxygens(), c.n), Z = [[zb - 30.0, zb + 11.0], [zb + 11.0, zt - 11.0], [zt - 11.0, zt + 30.0]], [hotPs, wait, span] = PSS.fronts;
  c.bath(0, T);
  // the melt of the ends is not scaled: a front needs a liquid
  Z.forEach(([a, b], i) => c.zone(i, 1, a, b, i === 1 ? 100.0 : 450.0, 0.05)); c.run(Math.round(hotPs / PS)); const hot = four(c);
  Z.forEach(([a, b], i) => c.zone(i, 1, a, b, T, TAU)); c.run(blocksOf(wait));
  Z.forEach(([a, b], i) => c.zone(i, 0, a, b, T, TAU));
  at(c, T, wait); c.bath(1, T);
  const seen = [], rd = c.run(blocksOf(span), () => { const l = four(c); seen.push({ share: l.share.map(r4), all: r4(l.all), held: Math.round(l.all * c.n) }); });
  const f = slope(rd.e), g = slope(seen.map((s) => s.held));
  say(`${unit}: the molecules with four neighbours ${Math.round(hot.all * c.n)} when the ends were melted, ${seen[0].held} to ${seen.at(-1).held} of ${c.n}, ${g.slope.toFixed(3)} ± ${g.err.toFixed(3)} a ps; the energy moves by ${f.slope.toFixed(3)} ± ${f.err.toFixed(3)} kJ/mol a ps at ${mean(rd.t).toFixed(1)} K; four neighbours by layer ${hot.share.map((s) => s.toFixed(2)).join(' ')} then, ${seen.at(-1).share.map((s) => s.toFixed(2)).join(' ')} at the end`);
  put(unit, c, t0, { T, nz: 8, side, rise, t: mean(rd.t), hot: hot.share.map(r4), e: rd.e, seen });
}

// ---- the row from the files ----------------------------------------------------------------------------------------
const WATER = [115.0, 14.0, 6.0, 0.0375, 0.075, 273.0], fx = (x, k = 4) => (Number.isFinite(x) ? x.toFixed(k) : 'none');
export function reading(unit, temps = T_FRONT) {
  // the walk's temperature is c of the bath's; the energy holds 6k(1 − c) of the bath's too much, half as motion and half
  // as place
  const w = unit('warm'), cool = w ? w.places.map((p) => [p.t, p.c, p.c_err]) : null, R = { bars: [], cool }, cold = (t) => 6.0 * KB * (t - walks(cool, t)), bar = (part, what, ok, text) => R.bars.push({ part, what, ok: Boolean(ok), text });
  // a mean over the layings: its error is the larger of their spread and of their own errors carried
  const over = (v, e = []) => ({ mean: mean(v), err: Math.max(v.length > 1 ? sem(v) : 0.0, e.length ? Math.hypot(...e) / v.length : 0.0), each: v });
  // the energy a molecule inside, (E_10 − E_5)/600 and the clouds' own, laying by laying, at each temperature
  const inside = (P) => {
    const lay = []; for (let k = 0; k < 4; k++) { const p = unit(`${P}:5:${k}`), q = unit(`${P}:10:${k}`); if (p && q) lay.push(p.temps.map((x, i) => ({ T: x.T, t: walks(cool, 0.5 * (x.t + q.temps[i].t)), e: ((q.temps[i].e - x.e) / 600.0) + q.own - cold((2.0 * q.temps[i].t) - x.t), err: Math.hypot(x.e_err, q.temps[i].e_err) / 600.0, rho: q.temps[i].rho, rho_err: q.temps[i].rho_err }))); }
    return lay.length ? lay : null;
  };
  const r1 = unit('R1'), curveOf = (ls) => { const x = ls.map((q) => q.t), y = ls.map((q) => q.e); return x.length > 3 ? parabola(x, y) : null; };
  if (r1) bar('R1', 'the lowest point lies inside the sides tried', r1.side_star >= r1.sides[0].side && r1.side_star <= r1.sides.at(-1).side, `side* ${fx(r1.side_star)} ± ${fx(r1.side_star_err)} Å, rise* ${fx(r1.rise_star)} ± ${fx(r1.rise_star_err)} Å`);
  const ice = inside('R2'), liq = inside('R3');
  const at5 = (ls, i) => ({ T: ls[0][i].T, t: mean(ls.map((l) => l[i].t)), ...over(ls.map((l) => l[i].e), ls.map((l) => l[i].err)) });
  if (ice) {
    const sl = (i, j) => over(ice.map((l) => (l[j].e - l[i].e) / (l[j].t - l[i].t)), ice.map((l) => Math.hypot(l[i].err, l[j].err) / (l[j].t - l[i].t))), m = sl(0, 1), c = sl(2, 3);
    R.c_s = c; R.method = m; R.es = ice[0].map((_, i) => at5(ice, i)); const last = R.es.at(-1);
    R.e_s = (T) => ({ mean: last.mean + (c.mean * (T - last.t)), err: Math.hypot(last.err, c.err * (T - last.t)) });
    bar('R2', 'the slope from 40 to 80 K within 6% of 6·K_B', Math.abs((m.mean / (6.0 * KB)) - 1.0) <= 0.06, `${fx(m.mean, 5)} ± ${fx(m.err, 5)} kJ/mol/K`);
    bar('R2', 'the error of c_s under 5% of it', c.err < 0.05 * c.mean, `c_s ${fx(c.mean, 5)} ± ${fx(c.err, 5)} kJ/mol/K from 160 to 220 K`);
  }
  if (liq) {
    const pars = liq.map(curveOf);
    R.el = liq[0].map((_, i) => at5(liq, i)); R.rho = liq[0].map((q, i) => ({ T: q.T, ...over(liq.map((l) => l[i].rho), liq.map((l) => l[i].rho_err)) }));
    // the parabola of the means, its value and its slope with each point moved by its error
    const x = R.el.map((q) => q.t), y = R.el.map((q) => q.mean), p = parabola(x, y), moved = (f) => Math.hypot(...R.el.map((q, i) => f(parabola(x, y.map((v, k) => v + (k === i ? q.err : 0.0)))) - f(p)));
    R.cl = (T) => ({ mean: p.slope(T), err: moved((q) => q.slope(T)) }); R.e_l = (T) => ({ mean: p.at(T), err: moved((q) => q.at(T)) });
    R.c_l = { ...R.cl(AT), each: pars.map((q) => q.slope(AT)) };
    bar('R3', 'the error of c_l under 10% of it', R.c_l.err < 0.1 * R.c_l.mean, `c_l ${fx(R.c_l.mean, 5)} ± ${fx(R.c_l.err, 5)} kJ/mol/K at ${AT} K`);
  }
  const alpha = (P, cOf) => {
    const q = unit(P); if (!q || !cOf) return null;
    const b = bars(q, q.clock.block); { const c0 = walks(cool, b.t_mean) / b.t_mean; b.kappa /= c0; b.t_mean *= c0; } const u = unkept(q.blocks), c = cOf(b.t_mean), a = b.kappa / (b.rho * c.mean), rel = Math.hypot(b.rel_err, c.err / c.mean), nm = P === 'R4' ? 'α_l' : 'α_s';
    bar(P, "the column keeps the zones' heats within a tenth of the flow", Math.abs(u.slope) <= KEPT * b.I, `in ${fx(b.heat0 / b.ps, 2)}, out ${fx(b.heat1 / b.ps, 2)}, not kept ${fx(u.slope, 3)} ± ${fx(u.err, 3)} kJ/mol a ps over ${fx(b.ps, 0)} ps`);
    bar(P, 'the two halves agree within a tenth', b.halves_ok, `${fx(b.I_half[0], 3)} and ${fx(b.I_half[1], 3)} kJ/mol a ps`);
    bar(P, `the error of ${nm} under a tenth of it`, rel < 0.1, `${nm} ${fx(a, 2)} ± ${fx(a * rel, 2)} Å²/ps, ${fx(b.kappa * 16.6054, 3)} ± ${fx(b.kappa * b.rel_err * 16.6054, 3)} W/m/K at ${fx(b.t_mean, 1)} K`);
    return { mean: a, err: a * rel, T: b.t_mean, ...b };
  };
  R.alpha_l = alpha('R4', R.cl); R.alpha_s = alpha('R5', R.c_s && (() => R.c_s));
  // the fronts: T_m is where the molecules with four neighbours neither gain nor lose. The energy's own zero stands beside
  const fr = temps.map((T) => unit(`R6:${T}`)).filter(Boolean).sort((a, b) => a.T - b.T);
  if (fr.length > 1) {
    R.r6 = fr.map((u) => { const f = slope(u.e), g = slope(u.seen.map((s) => s.held)); return { T: u.T, t: walks(cool, u.t), held: g.slope, held_err: g.err, slope: f.slope, err: f.err, from: u.seen[0].held, to: u.seen.at(-1).held, n: u.n }; });
    // the zero of a line through the slopes, each over its error, and the spread of the zero with each slope moved
    const zero = (v, w) => { const s = R.r6.map((p) => 1.0 / (w(p) ** 2)), sum = (h) => s.reduce((a, x, i) => a + (x * h(R.r6[i], i)), 0.0), W = sum(() => 1.0), x0 = sum((p) => p.t) / W, y0 = sum((p, i) => v[i]) / W, b = sum((p, i) => (p.t - x0) * (v[i] - y0)) / sum((p) => (p.t - x0) ** 2); return x0 - (y0 / b); };
    const read = (key, w) => { const v = R.r6.map((p) => p[key]), z = zero(v, w); return { mean: z, err: Math.hypot(...R.r6.map((p, i) => zero(v.map((x, k) => x + (k === i ? w(p) : 0.0)), w) - z)) }; };
    const grow = R.r6.filter((p) => p.held > 3.0 * p.held_err), melts = R.r6.filter((p) => p.held < -3.0 * p.held_err), between = [grow.length ? Math.max(...grow.map((p) => p.t)) : null, melts.length ? Math.min(...melts.map((p) => p.t)) : null];
    bar('R6', 'the ice grows at one temperature or more and melts at a higher one, each over three of its errors', grow.length && melts.length && between[0] < between[1],
      R.r6.map((p) => `${p.T} K: ${fx(p.held, 2)} ± ${fx(p.held_err, 2)} molecules a ps, ${fx(p.slope, 1)} ± ${fx(p.err, 1)} kJ/mol a ps`).join('; '));
    R.T_energy = read('slope', (p) => p.err);
    const z = read('held', (p) => p.held_err);
    // a zero past the coldest that melts is a line's guess: the row then holds that temperature as a bound alone
    if (between[1] !== null) R.T_below = between[1];
    if (between[0] !== null && between[1] !== null) {
      R.T_m = { ...z, between };
      bar('R7', 'the error of T_m is 5 K or less and it stands between the two', z.err <= 5.0 && between[0] !== null && between[1] !== null && z.mean > between[0] && z.mean < between[1], `T_m ${fx(z.mean, 1)} ± ${fx(z.err, 1)} K; ${fx(R.T_energy.mean, 1)} ± ${fx(R.T_energy.err, 1)} K by the energy`);
    }
  }
  // the free energies of ice and liquid stand beside, in melt.json: { T or null, err, how, rows: [{ T, d, err }] }, d the ice's
  // less the liquid's in kJ/mol, over 0 where the ice is the one that goes
  const free = unit('melt');
  if (free) {
    R.ice_over = free.rows; R.free = free.how;
    if (free.T && !R.T_m) R.T_m = { mean: free.T, err: free.err, how: free.how };
    bar('free', 'the free energies of ice and liquid cross', !!free.T, free.rows.map((q) => `${q.T} K: ${fx(q.d, 2)} ± ${fx(q.err, 2)} kJ/mol`).join('; '));
  }
  if (R.T_m && R.e_l && R.e_s) {
    const z = R.T_m, l = R.e_l(z.mean), s = R.e_s(z.mean), dc = R.cl(z.mean).mean - R.c_s.mean;
    R.ell = { mean: l.mean - s.mean, err: Math.hypot(l.err, s.err, dc * z.err) };
    bar('R9', 'the error of ℓ under a tenth of it', R.ell.err < 0.1 * R.ell.mean, `ℓ ${fx(R.ell.mean, 3)} ± ${fx(R.ell.err, 3)} kJ/mol`);
  }
  const row = [R.alpha_s, R.alpha_l, R.ell, R.c_s, R.c_l, R.T_m];
  R.errors = row.map((q) => q?.err ?? null); R.row = row.map((q) => q?.mean ?? null);
  return R;
}
function read() {
  begin('read');
  const found = fs.readdirSync(ROW).map((f) => /^R6_([\d.]+)\.json$/.exec(f)?.[1]).filter(Boolean).map(Number), R = reading((u) => get(u, false), found);
  say(`row5j read: ${WASM.split('/').at(-1)} sha256 ${sha}, scale ${SCALE}`);
  for (const b of R.bars) say(`${b.part} ${b.ok ? 'held' : 'MISSED'}: ${b.what}. ${b.text}`);
  if (R.el) R.el.forEach((q, i) => say(`liquid ${q.T} K: ${fx(q.mean, 3)} ± ${fx(q.err, 3)} kJ/mol, ${fx(R.rho[i].mean, 3)} ± ${fx(R.rho[i].err, 3)} g/cm³`));
  if (R.es) R.es.forEach((q) => say(`ice ${q.T} K: ${fx(q.mean, 3)} ± ${fx(q.err, 3)} kJ/mol`));
  const names = ['α_s, Å²/ps', 'α_l, Å²/ps', 'ℓ, kJ/mol', 'c_s, kJ/mol/K', 'c_l, kJ/mol/K', 'T_m, K'];
  say(`${'the row'.padEnd(16)}${"the kernel's own".padEnd(26)}real water's`);
  names.forEach((nm, i) => say(`${nm.padEnd(16)}${(R.row[i] === null ? 'not read' : `${fx(R.row[i])} ± ${fx(R.errors[i])}`).padEnd(26)}${WATER[i]}`));
  if (R.row.every((x) => x !== null)) {
    R.front = K.clockFront(R.row);
    say(R.front.refused ? `R10 MISSED: the clock refuses the row at ${R.front.refused} with code ${R.front.why}`
      : `R10 ${R.front.ok ? 'held' : 'MISSED'}: the clock's ice on the row stands within 0.5 composites of Neumann's at every read. ${fx(R.front.worst)} at the most over ${R.front.reads.length} reads`);
  } else say('R10 not run: the row is not whole');
  const own = get('R1', false)?.own ?? null;
  fs.writeFileSync(join(ROW, 'row.json'), `${JSON.stringify({ kernel_sha256: sha, scale: SCALE, own, water: WATER, ...R, e_s: undefined, e_l: undefined, cl: undefined })}\n`);
}

// ---- the module's folder and the test ------------------------------------------------------------------------------
// The folder that build_s5v.sh lays over S5y's fragments: the joined law's, the looks', and an empty file in the place
// of S5y's own map, for 9r_map5j.wat holds the pairs
function fold(dir) {
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(join(HERE, 'src_s5j')).filter((x) => x.endsWith('.wat'))) fs.copyFileSync(join(HERE, 'src_s5j', f), join(dir, f));
  fs.copyFileSync(join(HERE, 'src_s5o', '9v_look5.wat'), join(dir, '9v_look5.wat'));
  fs.writeFileSync(join(dir, '9r_map5y.wat'), ';; 9r_map5y.wat: the pairs of the joined law stand in 9r_map5j.wat, and this file holds nothing.\n');
  console.log(`${dir}: bash build_s5v.sh <out.wasm> --law ${dir}`);
}
// one place, 600 molecules at 1.0 g/cm³ and 350 K, by the clocks of this process: the energy, the pressure, the cost
const PLACE = [5, 21.0, 7.0, 10.0, 350.0, 10, 30];
function placeRead() {
  const [nz, side, rise, head, T, wait, span] = PLACE, c = new Own(); c.lay(nz, side, rise, head); at(c, MELT, 5); at(c, T, wait);
  const e = [], p = [], t = [], t0 = cpu(), n0 = blocksOf(span), book = [];
  for (let b = 0; b < n0; b++) {
    c.X.v_reset(); let se = 0.0, st = 0.0;
    for (let r = 0; r < BLOCK / EVERY; r++) { c.told('v_steps', EVERY); se += c.E(); st += c.X.m_temp(); }
    const s = [0, 1, 2, 3, 4].map((i) => c.X.v_sum(i)), g = gauges(s, BLOCK, side, (nz * rise) + (2 * head));
    e.push(((se * EVERY) / BLOCK) / c.n); t.push((st * EVERY) / BLOCK); p.push(g.molecules); book.push(s);
  }
  const sums = gauges([0, 1, 2, 3, 4].map((i) => book.reduce((a, s) => a + s[i], 0.0)), n0 * BLOCK, side, (nz * rise) + (2 * head));
  return { clock: CLOCK, e: mean(e), e_err: err(e), p: sums.molecules, p_err: err(p), walls: sums.walls, t: mean(t), ms: (cpu() - t0) / (n0 * PS) };
}
async function test() {
  const say2 = (ok, s) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${s}`); if (!ok) process.exitCode = 1; };
  // 1. the walk's bits on the two modules, under the clocks, with the book open on the one that has it
  const walk = (file, booked) => {
    const m = S.fresh(new WebAssembly.Module(fs.readFileSync(file))), X = m.X, hash = (a, n) => BigInt.asIntN(64, S.fnv(m.u8, a, n)), n = (w) => J.rowsLaid(m, w);
    X.m_boot(); X.k_reset(); X.x_fit(hash(J.XMAP5, J.MAP_BYTES)); X.y_fit(n('pairs'), J.mapHash(m, 'pairs', n('pairs'))); X.z_fit(n('thirds'), J.mapHash(m, 'thirds', n('thirds')));
    X.z_law(5, 0, hash(J.REC(5), J.REC_BYTES)); X.k_column(2, 22.4, 7.76, 10.0, m.env.fnvIce); X.o_beat(CLOCK.tau, CLOCK.m, CLOCK.j); X.k_hold(1); X.m_set_bath(1, 400.0, 0.5);
    for (let i = 0; i < 20; i++) if (booked) X.v_steps(CLOCK.every); else X.k_steps(CLOCK.every);
    return [X.l_now(), S.hex64(X.m_state_digest()), S.hex64(X.k_digest()), X.m_e_pot()].join(' ');
  };
  const J5 = join(HERE, 'kernel_s5j.wasm'), [a, b] = [walk(WASM, true), walk(J5, false)];
  say2(a === b, `the walk of 240 molecules under the book is kernel_s5j.wasm's by bits: ${a}`);
  // 2. the place under the clocks and under clocks of one, two processes side by side
  const child = (extra) => new Promise((ok) => { const p = spawn(process.execPath, [me, 'place', '--out', ROW, '--wasm', WASM, '--scale', String(SCALE), ...extra]); let s = ''; p.stdout.on('data', (d) => { s += d; }); p.on('exit', () => ok(JSON.parse(s))); });
  const [c, o] = await Promise.all([child([]), child(['--ones'])]), say1 = (q) => `${fx(q.e, 3)} ± ${fx(q.e_err, 3)} kJ/mol a molecule, ${fx(q.p, 1)} ± ${fx(q.p_err, 1)} MPa at ${fx(q.t, 1)} K, ${(q.ms / 1000).toFixed(2)} s of processor a ps`;
  say2(Math.abs(c.e - o.e) <= 3.0 * Math.hypot(c.e_err, o.e_err) && Math.abs(c.p - o.p) <= 3.0 * Math.hypot(c.p_err, o.p_err), `the clocks (${1000 * c.clock.tau} fs, ${c.clock.m} a beat): ${say1(c)}; clocks of one: ${say1(o)}; ${fx(o.ms / c.ms, 2)} times as fast`);
  fs.writeFileSync(join(ROW, 'same.json'), `${JSON.stringify({ clocks: c, ones: o })}\n`);
}

// ---- a pass ------------------------------------------------------------------------------------------------------
// The units side by side, each a process and a session of its own. A unit whose file stands is passed over, so a pass
// that stops goes on from there. A unit that needs R1 waits for it
async function pass() {
  const press = resolve(flag('--press', join(HERE, 's5j_runs', 'press'))), places = resolve(flag('--places', join(HERE, 's5j_runs', 'press', 'places5j.json')));
  const heard = COUNT ? ['--count'] : [], own = ['--wasm', WASM, '--scale', String(SCALE), ...heard], its = ['--module', WASM, '--law', me, '--row', ROW, '--places', places, '--out', press, '--scale', String(SCALE), ...heard];
  const P = JSON.parse(fs.readFileSync(places, 'utf8')), file = (dir, u) => join(dir, `${u.replaceAll(':', '_')}.json`);
  const row = (u, need = true) => ({ u, need, file: file(ROW, u), args: [me, u, '--out', ROW, '--layings', '4', '--fronts', T_FRONT.join(), ...own] });
  const walk = (u, need = false) => ({ u, need, file: file(press, u), args: [join(HERE, 'press5v.mjs'), u, ...its] });
  // the dense places first, for the pool stands on them
  const todo = [...(fs.existsSync(picked) ? [] : [row('clock', false)]), ...SIDES.map((s) => row(`R1:${s.toFixed(1)}`, false)), row('R1', false), ...both('R3', null).map(([u]) => row(u)), ...Object.keys(P.places).reverse().map((k) => walk(`W1:${k}`)),
    row('warm', false), ...P.slabs.map((t) => walk(`W2:${t}`, true)), ...both('R2', null).map(([u]) => row(u)), ...T_FRONT.map((t) => row(`R6:${t}`)), walk('W4', true), walk('W3'), row('R4'), row('R5')].filter((j) => !fs.existsSync(j.file));
  const now = () => new Date().toISOString().slice(11, 19), log = (s) => { console.log(`${now()} ${s}`); };
  const busy = new Set(), one = (j) => new Promise((ok) => {
    const p = spawn('nice', ['-n', flag('--nice', '5'), process.execPath, ...j.args], { detached: true, stdio: ['ignore', 'ignore', 'pipe'] }); let bad = '';
    busy.add(j.u); p.stderr.on('data', (d) => { bad += d; }); log(`${j.u} begins, process ${p.pid}`);
    p.on('exit', (code, sig) => { busy.delete(j.u); log(`${j.u} ${sig ? `was stopped by ${sig}` : code ? `ended with ${code}: ${bad.split('\n').find((l) => l.startsWith('Error')) ?? bad.slice(-300)}` : 'is read'}`); ok(); });
  });
  const ready = (j) => { if (j.u === 'R1') return ![...busy].some((u) => u.startsWith('R1:')) && !todo.some((q) => q.u.startsWith('R1:')); return !busy.has('clock') && (!j.need || fs.existsSync(file(ROW, 'R1'))); };
  const worker = async () => {
    for (;;) {
      const i = todo.findIndex(ready);
      if (i >= 0) { await one(todo.splice(i, 1)[0]); continue; }
      if (!todo.length || !busy.size) return;
      await new Promise((ok) => { setTimeout(ok, 2000); });
    }
  };
  fs.mkdirSync(press, { recursive: true });
  await Promise.all(Array.from({ length: Number(flag('--workers', 3)) }, worker));
  log(todo.length ? `not made: ${todo.map((j) => j.u).join(' ')}` : 'every unit has been taken');
}

// ---- the units' list -----------------------------------------------------------------------------------------------
const lays = Array.from({ length: LAYINGS }, (_, k) => k), both = (P, f) => [10, 5].flatMap((nz) => lays.map((k) => [`${P}:${nz}:${k}`, () => f(nz, k)]));
export const UNITS = [['clock', unitClock], ['warm', unitWarm], ['R1', () => unitR1()], ...both('R2', unitR2), ...both('R3', unitR3), ['R4', () => unitConduct('R4', LIQ, true)], ['R5', () => unitConduct('R5', ICE, false)],
  ...T_FRONT.map((T) => [`R6:${T}`, () => unitR6(T)])];
if (isMe) {
  const VALUED = ['--out', '--scale', '--wasm', '--layings', '--fronts', '--press', '--places', '--nice', '--workers'], named = argv.find((a, i) => !a.startsWith('--') && !VALUED.includes(argv[i - 1]));
  if (named === 'list') UNITS.forEach(([u]) => console.log(u));
  else if (named === 'read') read();
  else if (named === 'fold') fold(resolve(argv[argv.indexOf('fold') + 1]));
  else if (named === 'test') await test();
  else if (named === 'pass') await pass();
  else if (named.startsWith('R1:')) unitR1(named.slice(3));
  else if (named === 'place') console.log(JSON.stringify(placeRead()));
  else {
    const run = UNITS.filter(([u]) => u === named || u.startsWith(`${named}:`));
    if (!run.length) { console.log('usage: node row5j.mjs <clock | R1 | R2[:5|:10[:k]] | R3[:5|:10[:k]] | R4 | R5 | R6[:T] | read | list | test | fold DIR> [options]'); process.exit(2); }
    for (const [, f] of run) f();
  }
}
