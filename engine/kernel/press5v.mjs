// The runs that read the pressure, the vapour's conduction and ice's growth from the walk of the kernel's own
// molecules (briefs/SHEET.md, B5): the book of src_s5v/9v_book5.wat, under a law that is laid as its row's program
// lays it.
//
//   node press5v.mjs <unit> [options]        (from engine/kernel)
//   node press5v.mjs read [options]          every number beside its bar, and real water's beside each place; press.json
//   node press5v.mjs readings [options]      <out>/readings.json, the builder's (examples/sheet5v.rs), from every unit
//                                            here and from the row's row.json and R1.json
//   node press5v.mjs list                    the units
//
// A unit is one process and one fixed list of the kernel's calls from the boot. It adds a line a reading to
// <out>/<unit>.txt as it goes, and writes <out>/<unit>.json again after each reading.
//   W1:<density>   a filled box at 0.03, 0.10, 0.22, 0.38, 0.55, 0.70, 0.80 or 0.88 g/cm³, its temperatures in turn
//   W2:<T>         a slab beside its vapour at 250, 265, 280 or 295 K
//   W3             the vapour's conduction between two zones
//   W4             ice's growth from 100 to 220 K; W4:warm at the two places more that a law's own places name
// options:
//   --module FILE  the module; kernel_s5v.wasm
//   --law FILE     the program whose class Own lays the law; row5y.mjs
//   --row DIR      the folder of that program's R1.json, the lattice's side and rise; s5y_runs/row
//   --t0 T         where a slab goes to one fluid, K; 310. Every temperature named above is multiplied by T/310
//   --places FILE  a law's own places, slabs, zones, bars and region, one JSON, in the place of the table below. Its
//                  temperatures are taken as they stand, and its t0 is T0
//   --out DIR      s5v_runs/press
//   --join T,T     the slabs that join the builder's fit, by their units' temperatures (SHEET.md, part 6)
//   --scale S      every span times S, for a trial. A unit's file at one scale is no reading at another
//   --block N      a block of N steps, a multiple of 80, for a trial; 800
//   --count        the walk is heard while it is read (COUNTED.md, B2), on a module of build_s5n.sh: the unit's file
//                  gains `counted`, a row a place of what the nuclei's counts add. No step of the walk changes
//   --steps N      the most steps the process takes, for a trial: it stops there and writes no file
// A law's program that exports CLOCK steps by its own clocks: a block is 2 ps of whole beats, and a reading ends a beat.
// Means are over blocks of 800 steps, 2 ps, and errors over parts of 10 ps. The module's address of the book is
// v_base's answer, and no number of this file is read from water.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gauges, MPA } from './scripts5v.mjs';
import { Ear, between, inBox, inColumn, told as heardSay } from './hear5v.mjs';
import { state, TC, RHOC, R as R_WATER } from './iapws95.mjs';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), argv = process.argv.slice(2);
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const KB = 0.0083144626, NA = 0.602214076, PART = 5;
let DT = 0.0025, BLOCK = Number(flag('--block', 800)), EVERY = 8;   // a law's CLOCK takes their place
const ITS = flag('--places', null) ? JSON.parse(fs.readFileSync(resolve(flag('--places')), 'utf8')) : {};
const T0 = Number(flag('--t0', ITS.t0 ?? 310.0)), T0_TRIAL = ITS.places ? T0 : 310.0, SCALE = Number(flag('--scale', 1)), RHO0 = 0.30;
const MOST = Number(flag('--steps', Infinity)), OUT = resolve(flag('--out', join(HERE, 's5v_runs', 'press'))), COUNT = argv.includes('--count');
const warm = (T) => T * (T0 / T0_TRIAL), blocksOf = (ps) => Math.max(1, Math.round((ps * SCALE) / (DT * BLOCK)));

// ---- the numbers of the units (B5) -----------------------------------------------------------------------------------
// g/cm³: the cells, the side and the rise (Å), the temperatures in turn (K)
export const PLACES = ITS.places ?? {
  '0.03': [5, 80.0, 14.68, [500, 400, 290]], '0.10': [5, 46.0, 12.95, [500, 400, 330]],
  '0.22': [5, 36.0, 8.58, [500, 400, 330]], '0.38': [5, 28.0, 8.04, [500, 400, 330]],
  '0.55': [5, 24.0, 7.32, [500, 400, 330]], '0.70': [5, 21.3, 7.29, [400, 330, 290]],
  '0.80': [8, 21.1, 7.57, [400, 330, 290, 250]], '0.88': [10, 20.9, 7.33, [330, 250]],
};
const HEAD = 10.0, WAIT = ITS.wait ?? [15, 10, 20], READ = ITS.read ?? 40, COLD = ITS.cold ?? 250;
export const SLABS = ITS.slabs ?? [250, 265, 280, 295], SLAB = ITS.slab ?? { head: 25.0, melt: [330, 10], wait: 20, read: 200 };
const GAS = ITS.gas ?? { cells: 3, side: 60.0, rise: 40.0, head: 20.0, deep: 25.0, zones: [500, 320], tau: 0.2, mix: [410, 15], wait: 25, read: 360, more: 200, bins: 16 };
const ICE = ITS.ice ?? { cells: 5, head: 40.0, at: [100, 160, 220], wait: 10, read: 20, share: 1.9 };
// a law whose ice melts far over 220 K names two places more, `ice.warm`: a unit of its own, read with W4's three
export const UNITS = [...Object.keys(PLACES).map((r) => `W1:${r}`), ...SLABS.map((t) => `W2:${t}`), 'W3', 'W4', ...(ICE.warm ? ['W4:warm'] : [])];
// the bars of part 6: a place's pressure by its density, MPa or a part of it
const barOf = (rho, p) => (ITS.bars ? ITS.bars.filter(([from]) => rho >= from).map(([, mpa, part]) => mpa ?? part * Math.abs(p)).at(-1) : rho < 0.05 ? 0.02 * Math.abs(p) : rho < 0.5 ? 1.0 : 2.0);

// ---- arithmetic on readings ------------------------------------------------------------------------------------------
const mean = (v) => v.reduce((a, b) => a + b, 0.0) / v.length;
const sem = (v) => { if (v.length < 2) return NaN; const m = mean(v); return Math.sqrt(v.reduce((s, x) => s + ((x - m) ** 2), 0.0) / (v.length - 1) / v.length); };
// blocks into parts of five, the last blocks short of a part left out where there are parts
const parts = (v) => (v.length < 2 * PART ? v.map((x) => [x]) : Array.from({ length: Math.floor(v.length / PART) }, (_, i) => v.slice(i * PART, (i + 1) * PART)));
const over = (v) => ({ mean: mean(v), err: sem(parts(v).map(mean)) });
function line(x, y) {
  const mx = mean(x), my = mean(y); let a = 0.0, b = 0.0;
  x.forEach((v, i) => { a += (v - mx) ** 2; b += (v - mx) * (y[i] - my); });
  return { slope: b / a, mid: my };
}
const fx = (x, k = 3) => (Number.isFinite(x) ? x.toFixed(k) : 'none');

// ---- a density by the bench's bins -----------------------------------------------------------------------------------
// the height between the walls in four bins, of which two are its middle half
export const QUARTERS = 4, MIDDLE = [1, 2];
// g/cm³ over the middle half: n the molecules counted in each bin over `steps` steps, the side and the height in Å, the
// molecule's mass in amu
export const density = (n, steps, side, height, mass) => (MIDDLE.reduce((s, i) => s + n[i], 0) * mass)
  / (steps * side * side * (height * (MIDDLE.length / QUARTERS)) * NA);

// ---- a column whose steps the book follows --------------------------------------------------------------------------
class Stop extends Error {}
async function columns() {
  const wasm = resolve(flag('--module', join(HERE, 'kernel_s5v.wasm')));
  if (!process.argv.includes('--wasm')) process.argv.push('--wasm', wasm);   // the law's program reads it when it is loaded
  const S = await import('./scripts5k.mjs'), { Own, CLOCK } = await import(pathToFileURL(resolve(flag('--law', join(HERE, 'row5y.mjs')))));
  const sha = createHash('sha256').update(fs.readFileSync(wasm)).digest('hex');
  if (CLOCK) [DT, BLOCK, EVERY] = [CLOCK.tau, CLOCK.block, CLOCK.every];
  class Booked extends Own {
    lay(cells, side, rise, head, hold) {
      super.lay(cells, side, rise, head);
      if (!hold) this.k('k_hold', 0);
      this.lo = this.d.getFloat64(S.H.floor5, true); this.hi = this.d.getFloat64(S.H.ceil5, true);
      this.mass = this.d.getFloat64(S.MOLTYPE5 + 64, true);
      this.height = this.hi - this.lo;
      if (COUNT) this.ear = new Ear(this, DT);
    }
    // with --count a reading of `ps` is heard, `who` its molecules, and ends as a row of the place it is of
    hear(who, ps) { this.ear?.begin(who, blocksOf(ps) * BLOCK * DT); }
    heard(unit, where) { if (this.ear) say(`${unit}: ${heardSay(this.ear.end(where()))}`); }
    more(n) { this.steps += n; if (this.steps >= MOST) throw new Stop(`${this.steps} steps taken, --steps ${MOST}`); }
    // a wait: blocks without the book
    step(k) { if (this.k('k_steps', k) !== 0) this.no('k_steps'); }
    wait1() { if (this.ear) this.ear.walk((k) => this.step(k), EVERY); else this.step(EVERY); this.more(EVERY); }
    wait(ps) { for (let r = (blocksOf(ps) * BLOCK) / EVERY; r > 0; r--) this.wait1(); }
    no(name) { throw new Error(`${name} refused: code ${this.X.k_why()}`); }
    // blocks under the book, nb bins between lo and hi: each block's five sums, its bins' three counts, and its
    // means of the energy and of the temperature
    read(ps, nb, lo, hi) {
      const out = [], { X, d } = this;
      for (let b = blocksOf(ps); b > 0; b--) {
        X.v_reset(); this.bins(nb, lo, hi);
        let e = 0.0, t = 0.0;
        for (let r = BLOCK / EVERY; r > 0; r--) { if (this.ear) this.ear.walk((k) => this.told('v_steps', k), EVERY); else this.told('v_steps', EVERY); this.more(EVERY); e += this.E(); t += X.m_temp(); }
        const row = (i) => S.KBIN5 + (24 * i), all = Array.from({ length: nb }, (_, i) => i);
        out.push({ s: [0, 1, 2, 3, 4].map((i) => X.v_sum(i)), e: (e * EVERY) / BLOCK, t: (t * EVERY) / BLOCK,
          n: all.map((i) => Number(d.getBigInt64(row(i), true))), dof: all.map((i) => Number(d.getBigInt64(row(i) + 8, true))),
          ke: all.map((i) => d.getFloat64(row(i) + 16, true)), heat: [X.k_heat(0), X.k_heat(1)] });
      }
      return out;
    }
  }
  return { Booked, sha };
}
// what a read gives: the two gauges with their errors, the arm of the whole read, the energy and the temperature
export function pressed(B, side, height) {
  const sums = (v) => [0, 1, 2, 3, 4].map((i) => v.reduce((a, b) => a + b.s[i], 0.0));
  const all = gauges(sums(B), B.length * BLOCK, side, height), area = side * side;
  const walls = B.map((b) => ((b.s[2] + b.s[3]) / (2.0 * area * BLOCK)) * MPA), own = B.map((b) => ((b.s[0] + b.s[1]) / (area * all.arm * BLOCK)) * MPA);
  return { walls: { ...over(walls), mean: all.walls }, molecules: { ...over(own), mean: all.molecules }, arm: all.arm,
    t: over(B.map((b) => b.t)).mean, e: over(B.map((b) => b.e)), ps: B.length * BLOCK * DT };
}
// a bar on a number that no part gives is missed
const under = (x, b) => Number.isFinite(x) && x <= b;
// the two gauges agree within three of their errors
const agree = (p) => Number.isFinite(p.walls.err) && Number.isFinite(p.molecules.err) && Math.abs(p.walls.mean - p.molecules.mean) <= 3.0 * Math.hypot(p.walls.err, p.molecules.err);
// of the two, the one whose error is less; the molecules' where no wall was leaned on
export const quieter = (p) => (p.walls.mean > 0.0 && p.walls.err <= p.molecules.err ? p.walls : p.molecules);

// ---- the files --------------------------------------------------------------------------------------------------------
const fileOf = (unit) => join(OUT, `${unit.replaceAll(':', '_')}.json`);
let LOG = null;
const say = (s) => { console.log(s); if (LOG) fs.appendFileSync(LOG, `${s}\n`); };
function begin(unit) { fs.mkdirSync(OUT, { recursive: true }); LOG = fileOf(unit).replace(/json$/, 'txt'); fs.writeFileSync(LOG, ''); }
function star() {
  const f = join(resolve(flag('--row', join(HERE, 's5y_runs', 'row'))), 'R1.json');
  if (!fs.existsSync(f)) throw new Error(`${f} is not written: the law's row program runs R1 first, or --row names its folder`);
  const r = JSON.parse(fs.readFileSync(f, 'utf8'));
  return [r.side_star, r.rise_star, r.at_star?.t ?? 60.0];
}

// ---- the units --------------------------------------------------------------------------------------------------------
const both = (p) => `the walls ${fx(p.walls.mean)} ± ${fx(p.walls.err)}, the molecules ${fx(p.molecules.mean)} ± ${fx(p.molecules.err)} MPa`;
function place(c, put, key) {
  const [cells, side, rise, temps] = PLACES[key], rows = [];
  c.lay(cells, side, rise, HEAD, false);
  temps.forEach((at, i) => {
    const T = warm(at);
    c.bath(1, T); c.wait(at === COLD ? WAIT[2] : WAIT[i ? 1 : 0]);
    c.hear(inBox(c.lo, c.hi), READ);
    let B = c.read(READ, QUARTERS, c.lo, c.hi), p = pressed(B, side, c.height);
    const good = () => under(quieter(p).err, barOf(Number(key), quieter(p).mean)) && agree(p);
    if (SCALE === 1 && !good()) { say(`W1:${key} ${fx(T, 1)} K: ${both(p)}: a bar is missed, 40 ps more`); B = B.concat(c.read(READ, QUARTERS, c.lo, c.hi)); p = pressed(B, side, c.height); }
    const rho = over(B.map((b) => density(b.n, BLOCK, side, c.height, c.mass)));
    rows.push({ T, ...p, rho, good: good(), blocks: B });
    say(`W1:${key} ${fx(T, 1)} K: ${both(p)} over an arm of ${fx(p.arm, 2)} Å; ${fx(rho.mean, 4)} ± ${fx(rho.err, 4)} g/cm³ in the middle half; ${fx(p.t, 1)} K`);
    c.heard(`W1:${key} ${fx(T, 1)} K`, () => ({ of: 'fluid', T, rho: [rho.mean, rho.err] }));
    put({ side, height: c.height, mass: c.mass, rows });
  });
}
function slab(c, put, at) {
  const [side, rise] = star(), T = warm(at), nb = 40;
  c.lay(5, side, rise, SLAB.head, true);
  c.bath(1, warm(SLAB.melt[0])); c.wait(SLAB.melt[1]);
  c.bath(1, T); c.wait(SLAB.wait);
  // the bins whose density is read: the slab's eight middle ones
  c.hear(between(c.lo + ((16 * c.height) / nb), c.lo + ((24 * c.height) / nb)), SLAB.read);
  const B = c.read(SLAB.read, nb, c.lo, c.hi), p = pressed(B, side, c.height);
  // the density of each bin over the read, and of the slab's eight middle bins
  const gram = (n, bins) => (n * c.mass) / (B.length * BLOCK * side * side * ((bins * c.height) / nb) * NA);
  const n = Array.from({ length: nb }, (_, i) => B.reduce((s, b) => s + b.n[i], 0)), rho = n.map((x) => gram(x, 1));
  say(`W2:${at} ${fx(T, 1)} K: ${both(p)} over an arm of ${fx(p.arm, 2)} Å; ${fx(gram(n.slice(16, 24).reduce((a, b) => a + b, 0), 8), 4)} g/cm³ in the middle; ${fx(p.t, 1)} K`);
  const mids = over(B.map((b) => gram(b.n.slice(16, 24).reduce((a, x) => a + x, 0), 8) * B.length));
  c.heard(`W2:${at} ${fx(T, 1)} K`, () => ({ of: 'fluid', T, rho: [mids.mean, mids.err] }));
  put({ side, height: c.height, mass: c.mass, rows: [{ T, ...p, profile: rho, middle: gram(n.slice(16, 24).reduce((a, b) => a + b, 0), 8), blocks: B }] });
}
// the conduction from the blocks: what crosses, the fall of the temperature along the bins, W/m/K, and the errors
export function conducted(B, side, x) {
  const tps = BLOCK * DT, falls = (v) => line(x, x.map((_, i) => (2.0 * v.reduce((s, b) => s + b.ke[i], 0.0)) / (KB * v.reduce((s, b) => s + b.dof[i], 0))));
  const last = B[B.length - 1].heat, ps = B.length * tps, I = (last[0] - last[1]) / (2.0 * ps);
  const Ik = B.map((b, k) => ((b.heat[0] - (k ? B[k - 1].heat[0] : 0.0)) - (b.heat[1] - (k ? B[k - 1].heat[1] : 0.0))) / (2.0 * tps));
  const g = falls(B), P = parts(B), gk = P.map((v) => falls(v).slope), Ie = sem(parts(Ik).map(mean)), ge = sem(gk);
  const kappa = (I / (side * side * Math.abs(g.slope))) * 16.6054, rel = Math.hypot(Ie / I, ge / g.slope);
  return { I, I_err: Ie, slope: g.slope, slope_err: ge, t: g.mid, kappa, err: Math.abs(kappa * rel), ps, unkept: (last[0] + last[1]) / ps };
}
function gas(c, put) {
  const { side, deep, zones, tau } = GAS;
  c.lay(GAS.cells, side, GAS.rise, GAS.head, true);
  c.bath(1, warm(GAS.mix[0])); c.wait(GAS.mix[1]); c.bath(0, warm(GAS.mix[0]));
  const a = c.lo + deep, b = c.hi - deep, on = () => { c.zone(0, 1, c.lo - 10.0, a, warm(zones[0]), tau); c.zone(1, 1, b, c.hi + 10.0, warm(zones[1]), tau); };
  on(); c.wait(GAS.wait); on();
  const x = Array.from({ length: GAS.bins }, (_, i) => a + (((i + 0.5) * (b - a)) / GAS.bins));
  let B = [], q = null;
  for (const ps of [GAS.read, GAS.more]) {
    B = B.concat(c.read(ps, GAS.bins, a, b)); q = conducted(B, side, x);
    q.good = under(q.err, 0.1 * q.kappa) && Math.abs(q.unkept) <= 0.1 * q.I;
    say(`W3 ${fx(q.ps, 0)} ps: ${fx(q.kappa, 4)} ± ${fx(q.err, 4)} W/m/K at ${fx(q.t, 1)} K; ${fx(q.I, 2)} ± ${fx(q.I_err, 2)} kJ/mol a ps crosses, ${fx(q.unkept, 2)} is not kept; ${fx(q.slope, 3)} ± ${fx(q.slope_err, 3)} K/Å; ${both(pressed(B, side, c.height))}`);
    put({ side, height: c.height, mass: c.mass, conduct: q, blocks: B });
    if (q.good || SCALE !== 1) break;
  }
}
// the cells' centres along z, the two end cells left out: their mean spacing, Å
function spacing(c) {
  const o = c.oxygens(), z = new Array(c.nz).fill(0.0);
  for (let q = 0; q < c.n; q++) z[Math.floor(q / 120)] += o[(3 * q) + 2] / 120.0;
  return (z[c.nz - 2] - z[1]) / (c.nz - 3);
}
function ice(c, put, which) {
  const [side, rise] = star(), rows = [], name = which ? `W4:${which}` : 'W4';
  c.lay(ICE.cells, side, rise, ICE.head, true);
  for (const at of ICE[which ?? 'at']) {
    const T = warm(at); c.bath(1, T); c.wait(ICE.wait);
    c.hear(inColumn(c), ICE.read);
    const gap = [], t = [];
    for (let b = blocksOf(ICE.read); b > 0; b--) {
      let g = 0.0, k = 0.0; const n = BLOCK / (10 * EVERY);
      for (let r = 0; r < n; r++) { for (let i = 10; i > 0; i--) c.wait1(); g += spacing(c) / n; k += c.X.m_temp() / n; }
      gap.push(g); t.push(k);
    }
    rows.push({ T, t: mean(t), gap: mean(gap), gap_err: sem(parts(gap).map(mean)), blocks: gap });
    say(`${name} ${fx(T, 1)} K: the cells inside ${fx(rows.at(-1).gap, 4)} ± ${fx(rows.at(-1).gap_err, 4)} Å apart at ${fx(rows.at(-1).t, 1)} K`);
    c.heard(`${name} ${fx(T, 1)} K`, () => ({ of: 'ice', T, side, rise: [rows.at(-1).gap, rows.at(-1).gap_err], v: (side * side * rows.at(-1).gap) / 120 }));
    put({ side, mass: c.mass, rows });
  }
}

async function unit(name) {
  const { Booked, sha } = await columns(), c = new Booked(), t0 = process.cpuUsage();
  begin(name);
  say(`${name}: ${c.X.v_base().toString(16)} is the book's page, record ${c.law.k} the law's; T0 ${T0} K, scale ${SCALE}`);
  const put = (body) => fs.writeFileSync(fileOf(name), `${JSON.stringify({ unit: name, kernel_sha256: sha, law: c.law, t0: T0, scale: SCALE, dt: DT, block_steps: BLOCK, own: c.own, ...body, ...(c.ear ? { counted: c.ear.rows } : {}), ...c.seal() })}\n`);
  const [w, at] = name.split(':');
  try { ({ W1: place, W2: slab, W3: gas, W4: ice })[w](c, put, w === 'W2' ? Number(at) : at); } catch (e) { if (!(e instanceof Stop)) throw e; say(`${name}: stopped, ${e.message}`); }
  const u = process.cpuUsage(t0);
  say(`${name}: ${c.n} molecules, ${c.steps} steps, ${((u.user + u.system) / 1000 / Math.max(1, c.steps)).toFixed(2)} ms of processor a step, ${c.X.m_temp().toFixed(0)} K at the end`);
}

// ---- the readings, each beside its bar --------------------------------------------------------------------------------
function read() {
  // a law whose clouds stay empty in steam makes a steam too dense by exp(-own/kT), own kJ/mol a molecule: a slab's
  // push is divided by that (JOINED.md, choice 5), and the push as it was read stands beside it
  const filled = (j, t) => Math.exp(-(j.own ?? 0.0) / (KB * t));
  const get = (u) => { const f = fileOf(u); if (!fs.existsSync(f)) return null; const j = JSON.parse(fs.readFileSync(f, 'utf8')); return j.scale === SCALE && j.t0 === T0 ? j : null; };
  const gasR = 8.3144626, out = { t0: T0, scale: SCALE, kernel_sha256: null, law: null, mass: null, places: [], slabs: [], conduct: null, ice: null };
  let bars = 0, met = 0;
  const bar = (ok, text) => { bars++; met += ok ? 1 : 0; return `${ok ? 'met' : 'MISSED'}: ${text}`; };
  const keep = (j) => { out.kernel_sha256 ??= j.kernel_sha256; if (out.kernel_sha256 !== j.kernel_sha256) throw new Error(`${j.unit} is of another module`); out.law ??= j.law; out.mass ??= j.mass; };
  const missing = UNITS.filter((u) => !get(u));
  for (const key of Object.keys(PLACES)) {
    const j = get(`W1:${key}`);
    if (!j) continue;
    keep(j);
    for (const r of j.rows) {
      const p = quieter(r), z = p.mean / (((r.rho.mean * gasR) * r.t) / j.mass), its = r.rho.mean / RHO0, Tr = r.t / T0;
      // real water at the same parts of its own critical point
      const w = state(its * RHOC, Tr * TC), zw = w.p / (its * RHOC * R_WATER * Tr * TC), b = barOf(Number(key), p.mean);
      out.places.push({ unit: j.unit, T: r.T, t: r.t, rho: r.rho.mean, rho_err: r.rho.err, p: p.mean, p_err: p.err, walls: r.walls, molecules: r.molecules, e: r.e, n: j.n, side: j.side });
      console.log(`${j.unit} ${fx(r.t, 1)} K, ${fx(r.rho.mean, 4)} ± ${fx(r.rho.err, 4)} g/cm³: ${both(r)}; p/(ρRT) ${fx(z)}, real water's at the same T/Tc and ρ/ρc ${fx(zw)}`);
      console.log(`  ${bar(under(p.err, b), `the error ${fx(p.err)} MPa, its bar ${fx(b)}`)}; ${bar(agree(r), `the two gauges ${fx(Math.abs(r.walls.mean - r.molecules.mean))} MPa apart, three errors ${fx(3.0 * Math.hypot(r.walls.err, r.molecules.err))}`)}`);
    }
  }
  for (const at of SLABS) {
    const j = get(`W2:${at}`);
    if (!j) continue;
    keep(j);
    const [r] = j.rows, p = quieter(r);
    // the middle's error from the blocks' own counts in its eight bins
    const n = over(r.blocks.map((b) => b.n.slice(16, 24).reduce((a, x) => a + x, 0)));
    const by = filled(j, r.t);
    out.slabs.push({ unit: j.unit, T: r.T, t: r.t, p: p.mean / by, p_err: p.err / by, ...(j.own ? { read: p, filled: by } : {}), walls: r.walls, molecules: r.molecules, middle: r.middle, middle_err: r.middle * (n.err / n.mean), profile: r.profile, height: j.height });
    console.log(`${j.unit} ${fx(r.t, 1)} K: ${both(r)}; ${fx(r.middle, 4)} g/cm³ in the slab's middle${j.own ? `; the steam pushes with ${fx(p.mean / by)} ± ${fx(p.err / by)} MPa where its clouds' own energy is taken out` : ''}`);
    console.log(`  ${bar(agree(r), `the two gauges ${fx(Math.abs(r.walls.mean - r.molecules.mean))} MPa apart, three errors ${fx(3.0 * Math.hypot(r.walls.err, r.molecules.err))}`)}; the function's line is the builder's bar`);
  }
  const g = get('W3'), i = get('W4'), its = ICE.warm ? get('W4:warm') : null;
  if (g) {
    keep(g); const q = g.conduct; out.conduct = q;
    console.log(`W3: the vapour conducts ${fx(q.kappa, 4)} ± ${fx(q.err, 4)} W/m/K at ${fx(q.t, 1)} K over ${fx(q.ps, 0)} ps`);
    console.log(`  ${bar(under(q.err, 0.1 * q.kappa), `its error ${fx((100.0 * q.err) / q.kappa, 1)}% of it, its bar 10%`)}; ${bar(Math.abs(q.unkept) <= 0.1 * q.I, `the two heats ${fx(Math.abs(q.unkept) / q.I, 3)} of the flow apart, its bar 0.1`)}`);
  }
  if (i && i.rows.length === ICE.at.length && (!ICE.warm || its?.rows.length === ICE.warm.length)) {
    keep(i); if (its) keep(its);
    const cells = [...i.rows, ...(its?.rows ?? [])], a = cells[0], b = cells.at(-1), rise = (b.gap / a.gap) - 1.0, err = Math.hypot(a.gap_err / a.gap, b.gap_err / b.gap);
    // at a held side the rise takes 1.9 of the free growth, which is a third of the volume's
    const all = (3.0 * rise) / ICE.share, slope = all / (b.t - a.t);
    out.ice = { rows: cells.map(({ T, t, gap, gap_err }) => ({ T, t, gap, gap_err })), volume: all, volume_err: (3.0 * err) / ICE.share, slope };
    console.log(`W4: from ${fx(a.t, 0)} to ${fx(b.t, 0)} K the cells' spacing grows ${fx(100.0 * rise)}%, ice's volume ${fx(100.0 * all)} ± ${fx(100.0 * out.ice.volume_err)}%, ${slope.toExponential(2)} a K`);
    console.log(`  ${bar(cells.every((r) => under(r.gap_err, 0.003 * r.gap)), `the spacing's error ${fx(100.0 * Math.max(...cells.map((r) => r.gap_err / r.gap)))}%, its bar 0.3%`)}`);
  }
  out.missing = missing;
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(join(OUT, 'press.json'), `${JSON.stringify(out)}\n`);
  console.log(`press5v: ${UNITS.length - missing.length} of ${UNITS.length} units read${missing.length ? `, none of ${missing.join(' ')}` : ''}; ${met} of ${bars} bars met; ${join(OUT, 'press.json')}`);
  return out;
}

// ---- the readings, as the builder of the sheet takes them ------------------------------------------------------------
const GPA = MPA / 1000.0, WMK = 16.6054;      // GPa in a kJ/mol/Å³, W/m/K in a kJ/mol/ps/Å/K
// ice at rest from R1: its density by the cells inside, and its stiffness. A column with free ends that is strained by x
// in its two sides changes its rise by −r·x, r the slope of R1's own spacings, and holds M·x² a volume, M the curve of
// R1's energies. For an even solid r = 2ν/(1 − ν), and K is 2M/(3(2 − r)). A held side gives the rise 1 + r of a free growth
export function atRest(r1, mass) {
  const { side_star: s, rise_star: h, sides } = r1, rho = (120 * mass) / (s * s * h * NA), x = sides.map((q) => Math.log(q.side));
  const slope = (v) => -line(x, v).slope, r = slope(sides.map((q) => Math.log(q.gap))), dr = Math.hypot(...sides.map((q, i) => slope(x.map((_, k) => (k === i ? q.gap_err / q.gap : 0.0)))));
  const M = ((r1.curve * s * s) / ((r1.n * mass) / (rho * NA))) * GPA, K = (2.0 * M) / (3.0 * (2.0 - r));
  return { rho, rho_err: rho * Math.hypot(r1.rise_star_err / h, (2.0 * r1.side_star_err) / s), K, K_err: (K * dr) / (2.0 - r), share: 1.0 + r };
}
// the walk's own temperature where the bath's is t: t times c, by lines through a row's `cool`, [t, c, error] in order of t
const walks = (rows, t) => {
  if (!rows) return t;
  const k = rows.findIndex((q) => t <= q[0]), [a, b] = k < 0 ? [rows.at(-1), rows.at(-1)] : [rows[Math.max(0, k - 1)], rows[k]];
  return t * (a === b ? a[1] : a[1] + (((t - a[0]) / (b[0] - a[0])) * (b[1] - a[1])));
};
// a line through [t, [x, error]] by the errors' squares, as the builder draws it: its slope over its value at `at`
const rising = (rows, at) => { const w = rows.map((q) => 1.0 / Math.max(q.rise[1] ** 2, 1e-18 * (q.rise[0] ** 2))), W = w.reduce((a, b) => a + b, 0.0), over_ = (f) => rows.reduce((a, q, i) => a + (w[i] * f(q)), 0.0) / W, t = over_((q) => q.T), y = over_((q) => q.rise[0]), k = over_((q) => (q.T - t) * (q.rise[0] - y)) / over_((q) => (q.T - t) ** 2); return k / (y + (k * (at - t))); };
export const PLANT = { name: null };
// press is read's own, row is the row program's row.json and r1 its R1.json; join names the slabs of the fit. `loose`
// is ice at a second temperature with nothing pushing on its sides (the row program's R1w), T, rho and K: where it
// stands, the part of a free growth that a held side's rise takes comes from the volume there, and not from the cold
// crystal's stiffness; K is the one there, where ice meets water; and `soft` holds both for the count
export function readingsOf(press, row, r1, join = [], loose = null) {
  const none = [...press.missing, ...['el', 'rho', 'es', 'alpha_l', 'alpha_s'].filter((k) => !row[k]).map((k) => `the row's ${k}`)];
  if (!row.T_m && !row.T_below) none.push("the row's T_m");
  if (none.length) throw new Error(`no readings without ${none.join(', ')}`);
  if (JSON.stringify(press.law) !== JSON.stringify(r1.law)) throw new Error("the row was read under another law's numbers");
  // the row's numbers hold it already
  const near = press.t0 / T0_TRIAL, cool = (t) => walks(row.cool, t), hot = cool(640.0) / 640.0, ice = atRest(r1, press.mass), kappa = (a) => [a.kappa * WMK, a.kappa * WMK * a.rel_err];
  const out = { law: `law ${press.law.k} of the module ${press.kernel_sha256.slice(0, 12)}`, T0: press.t0, mass: press.mass,
    W1: press.places.map((q) => ({ T: cool(q.t), rho: [q.rho, q.rho_err], p: [q.p, q.p_err] })),
    R3: row.el.map((q, i) => ({ T: q.t, rho: [row.rho[i].mean, row.rho[i].err], e: [q.mean, q.err] })),
    W2: press.slabs.map((q) => ({ T: cool(q.t), p: [q.p, q.p_err], rhoL: [q.middle, q.middle_err], join: join.includes(q.unit.split(':')[1]) })),
    R1: { T: cool(r1.at_star.t), rho: [ice.rho, ice.rho_err], K: [ice.K, ice.K_err] }, R2: row.es.map((q) => ({ T: q.t, e: [q.mean, q.err] })),
    W4: { share: ice.share, rows: press.ice.rows.map((q) => ({ T: cool(q.t), rise: [q.gap, q.gap_err] })) }, R7: row.T_m ? [row.T_m.mean, row.T_m.err] : null,
    flow: { kIce: kappa(row.alpha_s), kLiq: kappa(row.alpha_l), kVap: [press.conduct.kappa / hot, press.conduct.err / hot], cIce: null, cLiq: null, cVap: null },
    // the cold end stands a fifth under ice's melting, 200 K under 250; the hot one with T0
    region: { Tmin: 5 * Math.round((0.8 * (row.T_m ? row.T_m.mean : 250.0)) / 5), Tmax: 10 * Math.round((500 * near) / 10), pmax: 60, ...ITS.region } };
  if (row.cool) out.cool = row.cool;
  if (loose && PLANT.name !== 'cold_growth') {
    out.W4.share = (3.0 * rising(out.W4.rows, out.R1.T) * (loose.T - out.R1.T)) / ((ice.rho / loose.rho[0]) - 1.0);
    out.soft = [[out.R1.T, ice.K, ice.K_err], [loose.T, ...loose.K]]; out.R1.K = [...loose.K];
  }
  if (row.own) out.own = row.own;   // kJ/mol: R2's and R3's energies hold it, W1's boxes do not
  // where no front of ice grows, R7 stands open and the coldest one that melts is its bound: the sheet's builder refuses it
  if (!row.T_m) out.R7_below = row.T_below;
  if (row.ice_over) out.ice_over = row.ice_over;   // kJ/mol: the ice's free energy less the liquid's, with no push
  const bad = [];
  const see = (v, at) => { if (typeof v === 'number' ? !Number.isFinite(v) : v === null && !at.includes('.flow.c') && at !== 'readings.R7') bad.push(at); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => see(x, `${at}.${k}`)); };
  see(out, 'readings');
  if (bad.length) throw new Error(`no number stands at ${bad.slice(0, 5).join(', ')}`);
  return out;
}
function readings() {
  const dir = resolve(flag('--row', join(HERE, 's5y_runs', 'row'))), get = (f) => { const p = join(dir, f); if (!fs.existsSync(p)) throw new Error(`${p} is not written: the law's row program writes it`); return JSON.parse(fs.readFileSync(p, 'utf8')); };
  const loose = fs.existsSync(join(dir, 'R1w.json')) ? get('R1w.json') : null;
  const out = readingsOf(read(), get('row.json'), get('R1.json'), flag('--join', '').split(',').filter(Boolean), loose), to = join(OUT, 'readings.json');
  fs.writeFileSync(to, `${JSON.stringify(out, null, 1)}\n`);
  if (loose) console.log(`press5v: at ${fx(loose.T, 1)} K with nothing pushing on its sides ice has ${loose.rho.map((x) => fx(x, 4)).join(' ± ')} g/cm³ and ${loose.K.map((x) => fx(x, 1)).join(' ± ')} GPa; a held side's rise takes ${fx(out.W4.share, 3)} of a free growth`);
  if (!out.R7) console.log(`press5v: R7 stands open: the ice melts at ${out.R7_below.toFixed(0)} K and no front has grown`);
  console.log(`press5v: ${to}; the sheet: cargo run --release -p holon-kernel-ref --example sheet5v -- ${to}`);
}

if (process.argv[1] && resolve(process.argv[1]) === me) {
  const what = argv[0];
  if (what === 'read') read();
  else if (what === 'readings') { try { readings(); } catch (e) { console.log(`press5v: ${e.message}`); process.exit(1); } }
  else if (UNITS.includes(what)) await unit(what);
  else { console.log(`press5v: ${UNITS.join(' ')}; read; readings`); process.exit(what === 'list' ? 0 : 1); }
}
