// The constants of the kernel's own water under law 7, the fine law (briefs/FINE.md, B13): the units of row5j.mjs,
// by its own text, on a module whose columns are laid under law 7.
//
//   node row5s.mjs <unit> [options]        (from engine/kernel)
//   node row5s.mjs read [options]          the row from the files, each number with its error and bar; row.json
//   node row5s.mjs list                    the units: row5j.mjs's clock, R1, R2, R3, warm, R4, R5 and R6
//   node row5s.mjs pass [options]          every unit of this file and of press5v.mjs in the order that the sheet
//                                          needs them, --workers at a time (3), the ones with a file passed over
//   node row5s.mjs fold DIR                the law's fragments in one folder, for build_s5v.sh --law DIR
//   node row5s.mjs test                    its walk against kernel_s5s.wasm's by bits, and a place read under
//                                          the clocks and under clocks of one
//
// A unit is one process and one fixed list of the kernel's calls from the boot. It writes <out>/<unit>.json and a
// line a reading to <out>/<unit>.txt. The options are row5j.mjs's:
//   --out DIR      s5s_runs/row
//   --wasm FILE    the module; <out>/kernel_row5s.wasm
//   --scale S  --layings N  --fronts T,T  --press DIR  --places FILE  --nice N  --workers N  --ones  --count
// press5v.mjs takes this file by --law, and its --row names the folder of clock.json and R1.json.
// What is not row5u.mjs's: a column lays law 7 by s_law of the numbers that stand in the module, and no fit is made;
// and no column is narrower than 21.3 angstrom, where a column of ice still holds what four copies of it hold.
// Law 7's places for press5v.mjs stand in s5s_runs/press/places5s.json, in the form of places5j.json, the boxes at
// 22.9 or wider, twice the reach of the clouds of 18 bohr. Were the ice's least side under 21.3, R1 would say so and
// the ice of every unit would stand at 21.3.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S5 from './scripts5k.mjs';
import * as F from './scripts5s.mjs';
import { gauges } from './scripts5v.mjs';
import { ALSO } from './hear5v.mjs';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), argv = process.argv.slice(2);
const isMe = process.argv[1] && fs.realpathSync(process.argv[1]) === me, RUNS = join(HERE, 's5s_runs');
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
// row5u.mjs and row5j.mjs read the folder by --row and the module by --wasm when they are loaded
const ROW = resolve(flag(isMe ? '--out' : '--row', join(RUNS, 'row')));
if (isMe || !argv.includes('--row')) process.argv.push('--row', ROW);
if (!process.argv.includes('--wasm')) process.argv.push('--wasm', join(ROW, 'kernel_row5s.wasm'));
const WASM = process.argv[process.argv.indexOf('--wasm') + 1], SCALE = Number(flag('--scale', '1'));
const COUNT = argv.includes('--count');
const J = await import('./row5u.mjs'), K = await import('./row5k.mjs');
export const { words, CLOCK, SIDES, REST, T_ICE, T_LIQ, T_FRONT, LAYINGS, LAY_STEP, HEAD_ICE, HEAD_LIQ, LIQ, ICE, TAU,
  KEPT, AT, Own, at, LOOKS, reading, UNITS } = J;
const { mean, sem } = K;
const { block: BLOCK, every: EVERY } = CLOCK, PS = 2.0;

// ---- the widths ---------------------------------------------------------------------------------------------------
// The least side of a column, angstrom. Under twice the wide clouds' radius and two arms, 22.9 (WHOLE.md, B3), a
// pair of sites past side/2 - 2 arm is lost. Beside four copies of itself in a box of twice the side, a column of ice
// loses 1e-4 kJ/mol a molecule at 21.3 and under 1e-5 from 21.8 on. The sides that R1 tries stand about law 7's ice
export const LEAST = 21.3;
SIDES.splice(0, SIDES.length, LEAST, 21.6, 21.9, 22.2, 22.5);
for (const look of Object.values(LOOKS)) {
  if (look[1] < LEAST) { look[2] *= (look[1] / LEAST) ** 2; look[1] = LEAST; }
}

// ---- a column of the fine law's water ----------------------------------------------------------------------------
// row5j.mjs's column makes the crossing's fit, the two maps' and lays law 5. Law 7's numbers stand in the module: the
// fits are left out, and in the place of law 5 stands law 7. What a unit's file says of its law is law 7's.
const { told, lay } = Own.prototype;
Own.prototype.told = function call(name, ...a) {
  if (['x_fit', 'y_fit', 'z_fit'].includes(name)) return;
  if (name === 'z_law') told.call(this, 's_law', 7, 0, this.X.s_hash());
  else told.call(this, name, ...a);
};
// Ice's cell of 120 molecules rises 0.346 of its side; lower its rows touch. A denser box is laid at 0.33 of its side
// a cell, and its two walls are let in to the height asked for over 4 ps at 500 K
const LOWEST = 0.33;
Own.prototype.lay = function laid(nz, side5, rise, head = HEAD_ICE, ...a) {
  if (side5 < LEAST) throw new Error(`a column of side ${side5} angstrom is under law 7's least, ${LEAST}`);
  const low = LOWEST * side5;
  if (rise >= low) { lay.call(this, nz, side5, rise, head, ...a); return; }
  lay.call(this, nz, side5, low, head, ...a);
  const { d } = this.m, mid = 0.5 * nz * low, open = (nz * low) + 6.0, tall = (nz * rise) + (2.0 * head);
  const walls = (h) => {
    d.setFloat64(S5.H.floor5, mid - (0.5 * h), true); d.setFloat64(S5.H.ceil5, mid + (0.5 * h), true);
  };
  const beats = Math.round(4.0 / (EVERY * CLOCK.tau)), most = Math.round(0.7 * beats);
  this.k('k_hold', 0); this.bath(1, 500.0); walls(open);
  for (let i = 1; i <= beats; i++) { this.step(EVERY); walls(open + ((tall - open) * Math.min(1.0, i / most))); }
  walls(tall); this.k('k_hold', 1);
};
// row5u.mjs's column keeps its law in `its`
Object.defineProperty(Own.prototype, 'its', {
  get() { return { k: this.X.l_now(), rows: F.recordOf(this.m).rows, hash: S5.hex64(this.X.s_hash()) }; },
  set() {},
});

// ---- the files ----------------------------------------------------------------------------------------------------
const fileOf = (dir, unit) => join(dir, `${unit.replaceAll(':', '_')}.json`), fx = (x, k) => x.toFixed(k);
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
const shaOf = async () => (await import('node:crypto')).createHash('sha256').update(fs.readFileSync(WASM))
  .digest('hex');
const blocksOf = (ps) => Math.max(1, Math.round((ps * SCALE) / PS)), readsOf = (ps) => Math.max(3, blocksOf(ps));
const err = (v) => sem(v.length < 10 ? v : Array.from({ length: Math.floor(v.length / 5) },
  (_, i) => mean(v.slice(5 * i, (5 * i) + 5))));

// ---- R1:<side> ----------------------------------------------------------------------------------------------------
// one side's file, in the form in which row5j.mjs's R1 takes it: the settle, the wait, the energy and the cells' gap
async function side(name) {
  const at60 = Number(name), c = new Own(), t0 = cpu(), gap = [];
  c.lay(5, at60, (at60 * Math.sqrt(3)) / 5.0);
  at(c, 100.0, 20); at(c, REST, 8); c.bath(1, REST); c.hear(readsOf(16), ALSO);
  const rd = c.run(readsOf(16)), cells = () => {
    const o = c.oxygens(), z = new Array(c.nz).fill(0.0);
    for (let q = 0; q < c.n; q++) z[Math.floor(q / 120)] += o[(3 * q) + 2] / 120.0;
    return (z[c.nz - 2] - z[1]) / (c.nz - 3);
  };
  for (let b = 0; b < readsOf(6); b++) {
    let g = 0.0;
    for (let i = 0; i < 10; i++) { c.k('k_steps', BLOCK / 10); c.steps += BLOCK / 10; g += cells() / 10; }
    gap.push(g);
  }
  const four = K.layers16(c.oxygens(), c.n, c.side).all;
  const row = { side: at60, e: mean(rd.e), e_err: err(rd.e), t: mean(rd.t), gap: mean(gap), gap_err: sem(gap),
    four: Math.round(four * 1e4) / 1e4, read: rd.e }, unit = `R1:${name}`;
  if (c.ear) {
    row.counted = c.heard(`R1 side ${fx(at60, 4)} Å`, () => ({ of: 'ice', T: REST, side: at60,
      rise: [row.gap, row.gap_err], v: (at60 * at60 * row.gap) / 120 }));
  }
  fs.mkdirSync(ROW, { recursive: true });
  fs.writeFileSync(fileOf(ROW, unit), `${JSON.stringify({ unit, kernel_sha256: await shaOf(), law: c.law,
    scale: SCALE, clock: CLOCK, own: c.own, row, ...c.seal() })}\n`);
  const text = `R1 side ${fx(at60, 4)} Å: ${fx((row.e / c.n) + c.own, 5)} ± ${fx(row.e_err / c.n, 5)} kJ/mol a `
    + `molecule at ${fx(row.t, 1)} K; the cells inside ${fx(row.gap, 4)} Å apart; four neighbours ${fx(four, 3)}\n`
    + `${unit}: ${c.steps} steps of ${1000 * CLOCK.tau} fs, ${fx((cpu() - t0) / c.steps, 2)} ms of processor a step`;
  fs.writeFileSync(fileOf(ROW, unit).replace(/json$/, 'txt'), `${text}\n`);
  console.log(text);
}

// R1 over the files of its sides, and what stands in its place where the least side lies under the narrowest column:
// the ice at that side, with the rise that its cells have there
async function lattice(unit) {
  for (const s of SIDES) if (!fs.existsSync(fileOf(ROW, `R1:${s.toFixed(1)}`))) await side(s.toFixed(1));
  try { unit(); return; } catch (e) { if (!/under law 7's least/.test(e.message)) throw e; }
  const rows = SIDES.map((s) => JSON.parse(fs.readFileSync(fileOf(ROW, `R1:${s.toFixed(1)}`), 'utf8')));
  const { row, ...its } = rows[0], { c: curve } = K.parabola(rows.map((q) => q.row.side), rows.map((q) => q.row.e));
  const text = `R1 the ice's least side is under ${LEAST} Å, the narrowest column: the ice stands`
    + ` at ${LEAST} Å, its cells ${fx(row.gap, 4)} ± ${fx(row.gap_err, 4)} Å apart`;
  fs.writeFileSync(fileOf(ROW, 'R1'), `${JSON.stringify({ ...its, unit: 'R1', side_star: LEAST, side_star_err: 0.0,
    rise_star: row.gap, rise_star_err: row.gap_err, curve, sides: rows.map((q) => q.row), at_star: row, under: true,
    ...(COUNT ? { counted: rows.map((q) => q.row.counted).filter(Boolean) } : {}) })}\n`);
  fs.appendFileSync(fileOf(ROW, 'R1').replace(/json$/, 'txt'), `${text}\n`);
  console.log(text);
}

// ---- R1w:<side>[:cells] -------------------------------------------------------------------------------------------
// Ice where it meets water. R1's crystal at 60 K stands almost at rest; on its way to its melting a law's ice grows
// and softens, and its springs with it. Here the sides are held at WET.T, and the push on them stands in the place of
// R1's energy: two thirds of the heat of the molecules' travel, less the slope of the energy by a spread of the two
// sides with the heights held and each water carried whole, over twice the volume. A column of twice the cells at
// each side reads how much the two free ends pull
export const WET = { T: 240.0, sides: ['21.9', '22.2', '22.5', '22.8', '23.1'], ps: [10, 10, 40], every: 5,
  spread: 0.002, also: [0.625, 1.125] };
const WETS = [...WET.sides, ...WET.sides.map((s) => `${s}:10`)];
const HEAVY = 18.015 * 1.66053907, MPA = 1660.53906717, GAS = 0.0083144626;   // u Å³, kJ/mol/Å³ in MPa, kJ/mol/K
async function wet(name) {
  const U = await import('./grow5u.mjs'), [width, nz = 5] = name.split(':').map(Number), unit = `R1w:${name}`;
  const c = new Own(), t0 = cpu(), up = (width * Math.sqrt(3)) / 5.0, { X } = c, nb = readsOf(WET.ps[2]);
  const beside = [-WET.spread, WET.spread].map((s) => {
    const o = new Own();
    o.lay(nz, width * (1.0 + s), up);
    return [s, o.m];
  });
  c.lay(nz, width, up);
  const stand = () => new Float64Array(c.m.u8.slice(F.R5, F.R5 + (72 * c.n)).buffer);
  // the energy's slope by the logarithm of the two sides, a molecule's
  const slope = () => {
    const r = stand();
    const [lo, hi] = beside.map(([s, m]) => {
      const at = r.map((x, i) => (i % 3 === 2 ? x : x + (s * r[(9 * Math.floor(i / 9)) + (i % 3)])));
      m.u8.set(new Uint8Array(at.buffer), F.R5);
      return U.passAt(m).X.m_e_pot() / c.n;
    });
    return (hi - lo) / (2.0 * WET.spread);
  };
  // the heat of the places: a third of the way from the half steps' to the looks' own (RUNS.md, choice 7)
  const drawn = () => (X.m_temp() * (2.0 + ((X.m_e_test() - X.m_e_pot()) / X.m_e_kin()))) / 3.0;
  at(c, 100.0, WET.ps[0]); at(c, WET.T, WET.ps[1]); c.bath(1, WET.T); c.hear(nb, WET.also);
  const blocks = Array.from({ length: nb }, () => {
    const s = [0, 0, 0, 0], g = [], rounds = BLOCK / EVERY;
    for (let r = 1; r <= rounds; r++) {
      if (c.ear) c.ear.walk((n) => c.step(n), EVERY); else c.step(EVERY);
      c.steps += EVERY;
      [c.E() / c.n, X.m_temp(), drawn(), U.cellOf({ r: stand() }, nz)].forEach((x, i) => { s[i] += x / rounds; });
      if (r % WET.every === 0) g.push(slope());
    }
    const [e, t, places, gap] = s, v = (width * width * gap) / 120.0;
    return { e, t, places, gap, push: (((2.0 * GAS * places) - mean(g)) / (2.0 * v)) * MPA };
  });
  const of = (k) => [mean(blocks.map((b) => b[k])), err(blocks.map((b) => b[k]))];
  const row = { side: width, cells: nz, t: of('t')[0], places: of('places')[0], e: of('e'), gap: of('gap'),
    push: of('push'), blocks };
  if (c.ear) {
    row.counted = c.heard(`${unit} Å`, () => ({ of: 'ice', T: WET.T, side: width, rise: row.gap,
      v: (width * width * row.gap[0]) / 120 }));
  }
  fs.mkdirSync(ROW, { recursive: true });
  fs.writeFileSync(fileOf(ROW, unit), `${JSON.stringify({ unit, kernel_sha256: await shaOf(), law: c.law,
    scale: SCALE, clock: CLOCK, own: c.own, row, ...c.seal() })}\n`);
  const text = `${unit} Å, ${c.n} molecules at ${fx(row.t, 1)} K, their places at ${fx(row.places, 1)} K: they push `
    + `the sides with ${fx(row.push[0], 0)} ± ${fx(row.push[1], 0)} MPa, the cells inside ${fx(row.gap[0], 4)} ± `
    + `${fx(row.gap[1], 4)} Å apart\n${unit}: ${c.steps} steps of ${1000 * CLOCK.tau} fs, `
    + `${fx((cpu() - t0) / c.steps, 2)} ms of processor a step`;
  fs.writeFileSync(fileOf(ROW, unit).replace(/json$/, 'txt'), `${text}\n`);
  console.log(text);
}

// R1w over the files of its sides, each in two heights: the side where nothing pushes, the crystal's density there
// and its stiffness. Two sides wider by x lose M·x of their push and the volume grows by (2 - r)·x, r the cells' own
// fall: an even solid's K is then 2M/(3(2 - r)). Each number's error is the root of the squares of what each
// reading's error moves it by
export function wetIce(rows, talls) {
  const x = rows.map((q) => Math.log(q.side)), n = rows.length, all = [...rows, ...talls];
  const read = [...all.map((q) => q.push), ...all.map((q) => q.gap)], w = all.map((q) => q.gap[1] ** -2);
  const of = (v) => {
    // the ends hold as many molecules in the two columns: twice the tall one's push less the short one's has none
    const push = K.parabola(x, rows.map((_, i) => (2.0 * v[n + i]) - v[i])), wide = v.slice(2 * n);
    const gap = K.parabola(x, rows.map((_, i) => Math.log(((w[i] * wide[i]) + (w[n + i] * wide[n + i]))
      / (w[i] + w[n + i]))));
    let at = mean(x);
    for (let i = 0; i < 40; i++) at -= push.at(at) / push.slope(at);
    return { side: Math.exp(at), rho: (120.0 * HEAVY) / Math.exp((2.0 * at) + gap.at(at)),
      ends: 2.0 * mean(rows.map((_, i) => v[i] - v[n + i])),
      K: (-2e-3 * push.slope(at)) / (3.0 * (2.0 + gap.slope(at))), rise: Math.exp(gap.at(at)) };
  };
  const own = of(read.map((q) => q[0]));
  const moved = read.map((q, k) => of(read.map((w, i) => w[0] + (i === k ? w[1] : 0.0))));
  return Object.fromEntries(Object.entries(own).map(([k, y]) => [k, [y, Math.hypot(...moved.map((m) => m[k] - y))]]));
}
async function wetLattice() {
  for (const s of WETS) if (!fs.existsSync(fileOf(ROW, `R1w:${s}`))) await wet(s);
  const all = WETS.map((s) => JSON.parse(fs.readFileSync(fileOf(ROW, `R1w:${s}`), 'utf8')));
  const rows = all.map((q) => q.row), talls = rows.splice(WET.sides.length), { row, ...its } = all[0];
  const ice = wetIce(rows, talls);
  const told = ([y, dy], k) => `${fx(y, k)} ± ${fx(dy, k)}`, T = mean(rows.map((q) => q.places));
  const text = `R1w at ${fx(T, 1)} K nothing pushes on the sides at ${told(ice.side, 3)} Å: the ice has `
    + `${told(ice.rho, 4)} g/cm³ and ${told(ice.K, 2)} GPa; the free ends of ${120 * rows[0].cells} molecules push `
    + `with ${told(ice.ends, 0)} MPa`;
  fs.writeFileSync(fileOf(ROW, 'R1w'), `${JSON.stringify({ ...its, unit: 'R1w', T, ...ice, sides: rows, talls,
    ...(COUNT ? { counted: [...rows, ...talls].map((q) => q.counted).filter(Boolean) } : {}) })}\n`);
  fs.writeFileSync(fileOf(ROW, 'R1w').replace(/json$/, 'txt'), `${text}\n`);
  console.log(text);
}

// ---- the row from the files ---------------------------------------------------------------------------------------
async function read() {
  const get = (u) => {
    const f = fileOf(ROW, u);
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
  };
  const fronts = fs.readdirSync(ROW).map((f) => /^R6_([\d.]+)\.json$/.exec(f)?.[1]).filter(Boolean).map(Number);
  const R = reading(get, fronts), out = [], sha = await shaOf(), water = [115.0, 14.0, 6.0, 0.0375, 0.075, 273.0];
  const say = (s) => { out.push(s); console.log(s); }, or = (x, k = 4) => (Number.isFinite(x) ? fx(x, k) : 'none');
  say(`row5s read: ${WASM.split('/').at(-1)} sha256 ${sha}, scale ${SCALE}`);
  for (const b of R.bars) say(`${b.part} ${b.ok ? 'held' : 'MISSED'}: ${b.what}. ${b.text}`);
  R.el?.forEach((q, i) => say(`liquid ${q.T} K: ${or(q.mean, 3)} ± ${or(q.err, 3)} kJ/mol, `
    + `${or(R.rho[i].mean, 3)} ± ${or(R.rho[i].err, 3)} g/cm³`));
  R.es?.forEach((q) => say(`ice ${q.T} K: ${or(q.mean, 3)} ± ${or(q.err, 3)} kJ/mol`));
  say(`${'the row'.padEnd(16)}${"the kernel's own".padEnd(26)}real water's`);
  ['α_s, Å²/ps', 'α_l, Å²/ps', 'ℓ, kJ/mol', 'c_s, kJ/mol/K', 'c_l, kJ/mol/K', 'T_m, K'].forEach((name, i) => {
    const its = R.row[i] === null ? 'not read' : `${or(R.row[i])} ± ${or(R.errors[i])}`;
    say(`${name.padEnd(16)}${its.padEnd(26)}${water[i]}`);
  });
  if (R.row.every((x) => x !== null)) {
    R.front = K.clockFront(R.row);
    say(R.front.refused ? `R10 MISSED: the clock refuses the row at ${R.front.refused} with code ${R.front.why}`
      : `R10 ${R.front.ok ? 'held' : 'MISSED'}: the clock's ice on the row stands within 0.5 composites of Neumann's `
        + `at every read. ${or(R.front.worst)} at the most over ${R.front.reads.length} reads`);
  } else say('R10 not run: the row is not whole');
  fs.writeFileSync(join(ROW, 'read.txt'), `${out.join('\n')}\n`);
  fs.writeFileSync(join(ROW, 'row.json'), `${JSON.stringify({ kernel_sha256: sha, scale: SCALE,
    own: get('R1')?.own ?? null, water, ...R, e_s: undefined, e_l: undefined, cl: undefined })}\n`);
}

// ---- the module's folder and the test -----------------------------------------------------------------------------
// The folder that build_s5v.sh lays over S5y's fragments: the joined law's, the looks', the whole's over them and
// law 7's own over all, as build_s5s.sh stages them, and an empty file in the place of each older map
function fold(dir) {
  const fragments = (from) => fs.readdirSync(join(HERE, from)).filter((f) => f.endsWith('.wat'));
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(join(HERE, 'src_s5o', '9v_look5.wat'), join(dir, '9v_look5.wat'));
  for (const from of ['src_s5j', 'src_s5u', 'src_s5s']) {
    for (const f of fragments(from)) fs.copyFileSync(join(HERE, from, f), join(dir, f));
  }
  for (const f of ['9r_map5y.wat', '9r_map5j.wat', '9u_map5j.wat']) {
    fs.writeFileSync(join(dir, f), `;; ${f}: the maps of the whole's law stand in 9r_map5u.wat and 9u_map5u.wat, and `
      + 'this file holds nothing.\n');
  }
  console.log(`${dir}: bash build_s5v.sh <out.wasm> --law ${dir}`);
}
// one place, 600 molecules at 0.62 g/cm³ and 350 K, by this process's clocks: the energy, the pressure, the cost
const PLACE = [5, 23.0, 7.0, 10.0, 350.0, 10, 30];
function placeRead() {
  const [nz, side5, rise, head, T, wait, span] = PLACE, c = new Own(), e = [], p = [], t = [], book = [];
  c.lay(nz, side5, rise, head); at(c, 500.0, 5); at(c, T, wait);
  const t0 = cpu(), n0 = blocksOf(span), five = [0, 1, 2, 3, 4], tall = (nz * rise) + (2 * head);
  for (let b = 0; b < n0; b++) {
    c.X.v_reset();
    let se = 0.0, st = 0.0;
    for (let r = 0; r < BLOCK / EVERY; r++) { c.told('v_steps', EVERY); se += c.E(); st += c.X.m_temp(); }
    const s = five.map((i) => c.X.v_sum(i));
    e.push(((se * EVERY) / BLOCK) / c.n); t.push((st * EVERY) / BLOCK); book.push(s);
    p.push(gauges(s, BLOCK, side5, tall).molecules);
  }
  const sums = gauges(five.map((i) => book.reduce((a, s) => a + s[i], 0.0)), n0 * BLOCK, side5, tall);
  return { clock: CLOCK, e: mean(e), e_err: err(e), p: sums.molecules, p_err: err(p), walls: sums.walls, t: mean(t),
    ms: (cpu() - t0) / (n0 * PS) };
}
async function test() {
  const say = (ok, s) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${s}`); if (!ok) process.exitCode = 1; };
  // 1. the walk's bits on the two modules, under the clocks, with the book open on the one that has it
  const G = await import('./grow5s.mjs'), walk = (file, booked) => {
    const m = G.column(G.start(new WebAssembly.Module(fs.readFileSync(file)), 7), 2, 23.0, 7.36), { X } = m;
    X.o_beat(CLOCK.tau, CLOCK.m, CLOCK.j); X.k_hold(1);
    X.m_set_bath(1, 400.0, 0.5);
    for (let i = 0; i < 20; i++) if (booked) X.v_steps(CLOCK.every); else X.k_steps(CLOCK.every);
    return [X.l_now(), S5.hex64(X.m_state_digest()), S5.hex64(X.k_digest()), X.m_e_pot()].join(' ');
  };
  const [a, b] = [walk(WASM, true), walk(join(HERE, 'kernel_s5s.wasm'), false)];
  say(a === b, `the walk of 240 molecules under the book is kernel_s5s.wasm's by bits: `
    + `${a}${a === b ? '' : ` | ${b}`}`);
  // 2. the place under the clocks and under clocks of one, two processes side by side
  const child = (extra) => new Promise((ok) => {
    const p = spawn(process.execPath, [me, 'place', '--out', ROW, '--wasm', WASM, '--scale', String(SCALE),
      ...extra]);
    let s = '';
    p.stdout.on('data', (d) => { s += d; }); p.on('exit', () => ok(JSON.parse(s)));
  });
  const [c, o] = await Promise.all([child([]), child(['--ones'])]);
  const one = (q) => `${fx(q.e, 3)} ± ${fx(q.e_err, 3)} kJ/mol a molecule, ${fx(q.p, 1)} ± ${fx(q.p_err, 1)} MPa `
    + `at ${fx(q.t, 1)} K, ${fx(q.ms / 1000, 2)} s of processor a ps`;
  say(Math.abs(c.e - o.e) <= 3.0 * Math.hypot(c.e_err, o.e_err) && Math.abs(c.p - o.p) <= 3.0 * Math.hypot(c.p_err,
    o.p_err), `the clocks (${1000 * c.clock.tau} fs, ${c.clock.m} a beat): ${one(c)}; clocks of one: ${one(o)}; `
    + `${fx(o.ms / c.ms, 2)} times as fast`);
  fs.writeFileSync(join(ROW, 'same.json'), `${JSON.stringify({ clocks: c, ones: o })}\n`);
}

// ---- a pass -------------------------------------------------------------------------------------------------------
// The units side by side, each a process and a session of its own. A unit whose file stands is passed over, so a pass
// that stops goes on from there. A unit that needs R1 waits for it
const lays = (P) => [10, 5].flatMap((nz) => Array.from({ length: LAYINGS }, (_, k) => `${P}:${nz}:${k}`));
// --only u,u makes those units alone, with the clocks and the lattice that they need: so several machines share a
// pass, for the clocks and the lattice are the same by bits on each
const ONLY = argv.includes('--only') ? new Set(flag('--only', '').split(',')) : null;
async function pass() {
  const press = resolve(flag('--press', join(RUNS, 'press')));
  const places = resolve(flag('--places', join(RUNS, 'press', 'places5s.json')));
  if (!fs.existsSync(places)) throw new Error(`${places} is absent: law 7's places, or --places names them`);
  const P = JSON.parse(fs.readFileSync(places, 'utf8')), heard = COUNT ? ['--count'] : [];
  const own = ['--wasm', WASM, '--scale', String(SCALE), ...heard];
  const row = (u, need = true) => ({ u, need, file: fileOf(ROW, u), args: [me, u, '--out', ROW, '--layings',
    String(LAYINGS), '--fronts', T_FRONT.join(), ...own] });
  const walk = (u, need = false) => ({ u, need, file: fileOf(press, u),
    args: [join(HERE, 'press5v.mjs'), u, '--module',
    WASM, '--law', me, '--row', ROW, '--places', places, '--out', press, '--scale', String(SCALE), ...heard] });
  // the dense places first, for the pool stands on them
  const todo = [row('clock', false), ...SIDES.map((s) => row(`R1:${s.toFixed(1)}`, false)), row('R1', false),
    ...lays('R3').map((u) => row(u)), ...Object.keys(P.places).reverse().map((k) => walk(`W1:${k}`)),
    row('warm', false), ...P.slabs.map((t) => walk(`W2:${t}`, true)), ...lays('R2').map((u) => row(u)),
    ...WETS.map((s) => row(`R1w:${s}`, false)), row('R1w', false),
    ...T_FRONT.map((t) => row(`R6:${t}`)), walk('W4', true), walk('W3'), row('R4'), row('R5')]
    .filter((j) => !fs.existsSync(j.file) && (!ONLY || /^(clock|R1)(:|$)/.test(j.u) || ONLY.has(j.u)));
  const busy = new Set(), log = (s) => console.log(`${new Date().toISOString().slice(11, 19)} ${s}`);
  const one = (j) => new Promise((ok) => {
    const p = spawn('nice', ['-n', flag('--nice', '5'), process.execPath, ...j.args], { detached: true,
      stdio: ['ignore', 'ignore', 'pipe'] });
    let bad = '';
    busy.add(j.u); p.stderr.on('data', (d) => { bad += d; }); log(`${j.u} begins, process ${p.pid}`);
    p.on('exit', (code, sig) => {
      busy.delete(j.u);
      const why = bad.split('\n').find((l) => l.startsWith('Error')) ?? bad.slice(-300);
      log(`${j.u} ${sig ? `was stopped by ${sig}` : code ? `ended with ${code}: ${why}` : 'is read'}`);
      ok();
    });
  });
  const sides = (P, list) => list.some((u) => u.startsWith(`${P}:`));
  const ready = (j) => {
    if (j.u === 'R1' || j.u === 'R1w') return !sides(j.u, [...busy]) && !sides(j.u, todo.map((q) => q.u));
    return !busy.has('clock') && (!j.need || fs.existsSync(fileOf(ROW, 'R1')));
  };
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

// ---- the clock ----------------------------------------------------------------------------------------------------
// Law 7 looks whole at every step that the kernel's pick sets (grow5s.mjs, everyLook), and the units read their clock
// from the file. `picked` keeps the kernel's own
function whole(unit) {
  unit();
  const file = fileOf(ROW, 'clock'), its = JSON.parse(fs.readFileSync(file, 'utf8'));
  Object.assign(its, { picked: its.clock, clock: words({ tau: its.clock.tau, m: 1, j: 1 }) });
  fs.writeFileSync(file, `${JSON.stringify(its)}\n`);
  console.log(`law 7 looks whole at every step of ${(1000 * its.clock.tau).toFixed(3)} fs`);
}

// ---- the units' list ----------------------------------------------------------------------------------------------
if (isMe) {
  const VALUED = ['--out', '--scale', '--wasm', '--layings', '--fronts', '--press', '--places', '--nice',
    '--workers', '--only'];
  const named = argv.find((a, i) => !a.startsWith('--') && !VALUED.includes(argv[i - 1])) ?? '';
  const VERBS = { list: () => [...UNITS.map(([u]) => u), 'R1w'].forEach((u) => console.log(u)), read, pass, test,
    fold: () => fold(resolve(argv[argv.indexOf('fold') + 1])),
    place: () => console.log(JSON.stringify(placeRead())) };
  if (VERBS[named]) await VERBS[named]();
  else if (named.startsWith('R1:')) await side(named.slice(3));
  else if (named.startsWith('R1w:')) await wet(named.slice(4));
  else if (named === 'R1w') await wetLattice();
  else {
    const run = UNITS.filter(([u]) => named && (u === named || u.startsWith(`${named}:`)));
    if (!run.length) {
      console.log('usage: node row5s.mjs <clock | R1[:side] | R1w[:side[:cells]] | R2[:5|:10[:k]] | R3[:5|:10[:k]] | '
        + 'warm | R4 | R5 | R6[:T] | read | list | test | fold DIR | pass> [options]');
      process.exit(2);
    }
    for (const [u, f] of run) if (u === 'R1') await lattice(f); else if (u === 'clock') whole(f); else f();
  }
}
