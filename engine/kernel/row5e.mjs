// The kept sheet's pass (briefs/KEPT.md, brief 38): law 7's units of row5s.mjs and of press5v.mjs, by their own
// text, on the spread walk with the energy whole. A column walks as the classical one until its first bath at 200 K
// or over. There the spread begins: coins, each molecule's own widths at the walk's own temperature, four baths. From
// there E() holds the motion that the widths keep, and the unit's file gains `kept`.
//
//   node row5e.mjs <unit> [options]        (from engine/kernel)
//   node row5e.mjs list                    the units of the pass, a line each, as pass.list has them
//   node row5e.mjs read [options]          the row from the files, as row5s.mjs reads it; row.json
//   node row5e.mjs fold DIR                the pass's fragments in one folder, for build_s5v.sh --law DIR
//
// The units of this file: row5s.mjs's R2:<cells>:<k>, R3:<cells>:<k> and R6:<T>, and two kinds of its own:
//   R1w:<side>[:cells]   ice at 240 K at a side, the push on its four sides under the spread; R1w reads them
//   F:<ice|liq>:<T>:<s|c>   600 molecules at T, the spread walk (s) with a third look at every 20th step, or the
//                        classical walk (c) with the two sides read there: the two ends of what the spread adds
// press5v.mjs takes this file by --law, and its --row names the folder of clock.json and R1.json.
// options, past row5s.mjs's:
//   --out DIR      water_runs/sheet/pass; it holds the classical clock.json, R1.json and warm.json
//   --wasm FILE    the module; water_runs/sheet/kernel_row5e.wasm
//   --spread W     own, each molecule's own widths (the pass); zero, widths of zero and the classical bath; off, no
//                  call of the spread; a,b,c,d, one width a kind for all, in angstrom^2 and rad^2
//   --keep N       the steps a molecule's own sums are kept over; 200
//   --hold PS      the four baths' hold; 1
//   --bath g0,g1   the rates a ps at which the four baths draw noise, travel's and the turnings' (g_noise, the
//                  tier's third edition on); 10,40. A module without the call takes 0,0 alone
//   --edition NAME the edition of the spread walk that the module is built on; a unit's record keeps the name
// No number of this file is read from water.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G5 from './scripts5e.mjs';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), argv = process.argv.slice(2);
const isMe = process.argv[1] && fs.realpathSync(process.argv[1]) === me, RUNS = join(HERE, 'water_runs', 'sheet');
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
// row5s.mjs reads the folder by --row, the module by --wasm and the fronts by --fronts when it is loaded
const ROW = resolve(flag(isMe ? '--out' : '--row', join(RUNS, 'pass')));
if (isMe || !argv.includes('--row')) process.argv.push('--row', ROW);
if (!process.argv.includes('--wasm')) process.argv.push('--wasm', join(RUNS, 'kernel_row5e.wasm'));
if (!process.argv.includes('--fronts')) process.argv.push('--fronts', '260,275,290,305,320');
const WASM = process.argv[process.argv.indexOf('--wasm') + 1], SCALE = Number(flag('--scale', '1'));
export const MODE = flag('--spread', 'own'), KEEP = Number(flag('--keep', 200)), HOLD = Number(flag('--hold', 1));
// the bath's time under the spread, ps; the coldest bath at which the spread begins, K; the looks before the walk's
// own temperature is taken from the walk
export const NOISE = flag('--bath', '10,40').split(',').map(Number);
// the edition of the spread walk that the module is built on, as the pass's list names it
export const EDITION = flag('--edition', null);
export const BATH = 0.05, COLDEST = 200.0, LOOKS_FIRST = 25;
// a column that has taken no step walks START ps as it stood under its first bath before the spread begins: a
// lattice heated at once to 750 K under the spread falls at its 44th step
export const START = 4.0;
const SHEET = 'water_runs/sheet';
const VALUED = ['--out', '--scale', '--wasm', '--layings', '--fronts', '--press', '--places', '--nice', '--workers',
  '--only', '--row', '--module', '--law', '--spread', '--keep', '--hold', '--bath', '--edition', '--folder', '--kernel', '--t0', '--join', '--block', '--steps'];
export const UNIT = argv.find((a, i) => !a.startsWith('--') && !VALUED.includes(argv[i - 1])) ?? '';
// the planted faults name a planted copy of the arithmetic by KEPT5E
const E = await import(process.env.KEPT5E ?? './kept5e.mjs');
const S = await import('./row5s.mjs'), K = await import('./row5k.mjs'), S5 = await import('./scripts5k.mjs');
export const { words, CLOCK, SIDES, REST, T_ICE, T_LIQ, T_FRONT, LAYINGS, LAY_STEP, HEAD_ICE, HEAD_LIQ, LIQ, ICE, TAU,
  KEPT, AT, Own, at, LOOKS, reading, UNITS, WET, wetIce, LEAST } = S;
const { mean, sem } = K, { block: BLOCK, every: EVERY } = CLOCK, PS = 2.0;
// ice's energy is read at four temperatures from 200 K on; the builder takes the two warmest under the melting
T_ICE.splice(0, T_ICE.length, 200, 220, 240, 260);

// ---- the walk's own temperature -----------------------------------------------------------------------------------
// law 7's classical walk stands at c of its bath's temperature (s5s_runs/row/row.json, `cool`): the first word for
// a bath's own widths, until the walk has been looked at LOOKS_FIRST times
const COOL = JSON.parse(fs.readFileSync(join(HERE, 's5s_runs', 'row', 'row.json'), 'utf8')).cool;
export function coolOf(t) {
  const k = COOL.findIndex((q) => t <= q[0]), a = COOL[Math.max(0, (k < 0 ? COOL.length : k) - 1)];
  const b = k < 0 ? a : COOL[k];
  return a === b ? a[1] : a[1] + (((t - a[0]) / (b[0] - a[0])) * (b[1] - a[1]));
}
const fnv32 = (s) => { let h = 0x811c9dc5; for (const c of Buffer.from(s, 'utf8')) h = Math.imul(h ^ c, 0x01000193) >>> 0; return h; };

// ---- the spread on a column ---------------------------------------------------------------------------------------
// what a unit asks past the pass's own: a third look at every k-th step, and the walk's mode (1 the spread walk, 2 the
// classical walk with the sides read at the third looks)
export const ASK = { every: 0, mode: 1 };
const { bath: bath0, E: energy0, seal: seal0, told: told0, k: k0, lay: lay0 } = Own.prototype;
// a column is laid as the classical one: where row5s.mjs lets the walls in at 500 K, no spread begins
Own.prototype.lay = function lay(...a) { this.laying = true; lay0.call(this, ...a); this.laying = false; };
// a call of the spread: its text goes where every call's goes, and its answer is the one that takes it
Own.prototype.g = function g(name, want, ...a) {
  const u8 = Buffer.from(`${name} ${a.map(String).join(' ')};`, 'utf8');
  this.h = S5.fnv(u8, 0, u8.length, this.h); this.calls++;
  const r = this.X[name](...a);
  if (r !== want) throw new Error(`${name}(${a.join(', ')}) refused: ${r}, code ${this.X.g_why()}`);
};
// the places' own temperature: a third of the way from the half steps' to the looks' own (RUNS.md, choice 7)
const drawn = (X) => (X.m_temp() * (2.0 + ((X.m_e_test() - X.m_e_pot()) / X.m_e_kin()))) / 3.0;
Own.prototype.bath = function bath(on, T) {
  if (MODE === 'off' || this.laying || !(this.sp || (on === 1 && T >= COLDEST))) { bath0.call(this, on, T); return; }
  const { X } = this, own = MODE === 'own', zero = MODE === 'zero';
  if (!this.sp) {
    if (!own && !zero && /^(W2|R6)/.test(UNIT)) {
      throw new Error(`${UNIT} holds two phases: one width for all is refused, each molecule keeps its own`);
    }
    if (!zero && X.m_steps() === 0n) {
      const n = EVERY * Math.round(START / (EVERY * CLOCK.tau));
      bath0.call(this, on, T);
      if (k0.call(this, 'k_steps', n) !== 0) throw new Error(`k_steps refused: code ${X.k_why()}`);
      this.steps += n;
    }
    this.sp = { seed: fnv32(UNIT), steps: 0, segments: [], ratio: null };
    this.g('g_start', this.n, 1, this.sp.seed);
    this.sp.body = E.bodyOf(X);
  }
  const s = this.sp, last = s.seg;
  // the same bath again keeps what the walk has said of its own temperature
  const ratio = last && last.T === T && last.looks >= LOOKS_FIRST ? last.sum / last.looks : coolOf(T);
  if (zero) { bath0.call(this, on, T); if (!last) { this.g('g_widths', 0, 0, 0, 0, 0); this.g('g_baths', 0, 0, 0); } }
  else {
    this.k('m_set_bath', on, T, BATH);
    if (own) this.g('g_own', 0, 1, T * ratio, KEEP);
    else if (!last) this.g('g_widths', 0, ...MODE.split(',').map(Number));
    if (!last) {
      this.g('g_baths', 0, 1, HOLD);
      if (NOISE[0] !== 0 || NOISE[1] !== 0) {
        if (!X.g_noise) throw new Error(`${UNIT}: the module has no g_noise and --bath asks ${NOISE.join(',')}`);
        this.g('g_noise', 0, NOISE[0], NOISE[1]);
      }
    }
  }
  if (!last) { this.g('g_every', 0, ASK.every); this.g('g_mode', 0, ASK.mode); s.mode = ASK.mode; }
  s.seg = { T, own: T * ratio, looks: 0, sum: 0.0, blocks: [] }; s.segments.push(s.seg);
  s.since = 0; s.t = []; s.from = E.mark(X); s.asked = s.from;
};
// after every call of steps: the walk's own temperature, and at a block's end the block's record and the own widths'
// temperature by what the walk has said since the bath was set
Own.prototype.looked = function looked(n) {
  const s = this.sp, { X } = this;
  if (!s) return;
  const t = drawn(X), g = s.seg;
  s.steps += n; s.since += n; s.t.push(t); g.looks++; g.sum += t / g.T;
  if (s.since < BLOCK) return;
  const now = E.mark(X), r = E.between(s.from, now, this.n), own = g.own;
  g.blocks.push({ n: r.n, t: mean(s.t), own, K: r.K, k: r.k, a: r.a, heats: r.heats, gap: r.gap,
    phi: E.phi(r, s.body, own), still: E.still(r, s.body, own) });
  s.from = now; s.since = 0; s.t = [];
  if (MODE === 'own' && g.looks >= LOOKS_FIRST) { g.own = g.T * (g.sum / g.looks); this.g('g_own', 0, 1, g.own, KEEP); }
};
Own.prototype.told = function told(name, ...a) { told0.call(this, name, ...a); if (name === 'v_steps') this.looked(a[0]); };
Own.prototype.k = function k(name, ...a) {
  const r = k0.call(this, name, ...a);
  if (name === 'k_steps' && r === 0) this.looked(a[0]);
  return r;
};
// the energy with the motion that the widths hold: K of the steps since it was last asked (choice 4)
Own.prototype.E = function energy() {
  const e = energy0.call(this), s = this.sp;
  if (!s || s.mode !== 1) return e;
  const now = E.mark(this.X), motion = E.motion(s.asked, now);
  s.asked = now;
  return e + motion;
};
// the unit's last words gain the spread's: a unit whose passes are not its steps, or whose mode is not the one asked,
// is refused (choice 13)
Own.prototype.seal = function seal() {
  const its = seal0.call(this), s = this.sp;
  if (!s) return its;
  const passes = this.X.g_read(E.READ.passes), mode = this.d.getInt32(this.X.g_base() + 8, true);
  if (mode !== s.mode) throw new Error(`${UNIT}: the walk's mode is ${mode} and ${s.mode} was asked`);
  if (s.mode === 1 && passes !== s.steps) {
    throw new Error(`${UNIT}: ${passes} passes of the spread over ${s.steps} steps`);
  }
  return { ...its, kept: { spread: MODE, seed: s.seed, keep: KEEP, hold: HOLD, bath: MODE === 'zero' ? 0.5 : BATH,
    noise: MODE === 'zero' ? [0, 0] : NOISE, edition: EDITION,
    every: ASK.every, mode: s.mode, passes, steps: s.steps, g_digest: S5.hex64(this.X.g_digest()),
    mass: s.body.mass, hbar: s.body.hbar, segments: s.segments.map(({ T, own, looks, sum, blocks }) => ({ T, own,
      ratio: looks ? sum / looks : null, blocks })) } };
};

// ---- the files ----------------------------------------------------------------------------------------------------
const fileOf = (dir, unit) => join(dir, `${unit.replaceAll(':', '_')}.json`), fx = (x, k) => x.toFixed(k);
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
const shaOf = () => createHash('sha256').update(fs.readFileSync(WASM)).digest('hex');
const blocksOf = (ps) => Math.max(1, Math.round((ps * SCALE) / PS)), readsOf = (ps) => Math.max(3, blocksOf(ps));
const err = (v) => sem(v.length < 10 ? v : Array.from({ length: Math.floor(v.length / 5) },
  (_, i) => mean(v.slice(5 * i, (5 * i) + 5))));
const star = () => {
  const r = JSON.parse(fs.readFileSync(join(ROW, 'R1.json'), 'utf8'));
  return [r.side_star, r.rise_star];
};
function put(unit, c, t0, body, text) {
  fs.mkdirSync(ROW, { recursive: true });
  fs.writeFileSync(fileOf(ROW, unit), `${JSON.stringify({ unit, kernel_sha256: shaOf(), law: c.law, scale: SCALE,
    clock: CLOCK, own: c.own, ...body, ...c.seal() })}\n`);
  const all = `${text}\n${unit}: ${c.steps} steps of ${1000 * CLOCK.tau} fs, ${fx((cpu() - t0) / c.steps, 2)} ms of `
    + 'processor a step';
  fs.writeFileSync(fileOf(ROW, unit).replace(/json$/, 'txt'), `${all}\n`);
  console.log(all);
}

// ---- R1w:<side>[:cells] -------------------------------------------------------------------------------------------
// row5s.mjs's ice where it meets water, under the spread: the sides held at WET.T, and the push on them two thirds of
// the heat of the molecules' travel less the slope of the spread potential by a stretch of the two sides, the heights
// held and each water carried whole by its middle's centre, over twice the volume. The spread is not stretched
const WETS = [...WET.sides, ...WET.sides.map((s) => `${s}:10`)];
const HEAVY = 18.015 * 1.66053907, MPA = 1660.53906717, GAS = 0.0083144626;
async function wet(name) {
  const U = await import('./grow5u.mjs'), [width, nz = 5] = name.split(':').map(Number), unit = `R1w:${name}`;
  const c = new Own(), t0 = cpu(), up = (width * Math.sqrt(3)) / 5.0, { X } = c, nb = readsOf(WET.ps[2]);
  const beside = [-WET.spread, WET.spread].map((s) => {
    const o = new Own();
    o.lay(nz, width * (1.0 + s), up);
    return [s, o.m];
  });
  c.lay(nz, width, up);
  const stand = () => new Float64Array(c.m.u8.slice(S5.R5, S5.R5 + (72 * c.n)).buffer);
  // the slope of the two sides' mean by the logarithm of the box's two sides, a molecule's
  const slope = () => {
    const base = X.g_base() + G5.SIDE, [lo, hi] = beside.map(([s, m]) => mean((c.sp ? [1, -1] : [0]).map((sg) => {
      if (c.sp) {
        if (X.g_side(sg, 1.0 + s) !== c.n) throw new Error(`g_side refused: code ${X.g_why()}`);
        m.u8.set(c.m.u8.subarray(base, base + (72 * c.n)), S5.R5);
      } else {
        const r = stand();
        m.u8.set(new Uint8Array(r.map((x, i) => (i % 3 === 2 ? x : x + (s * r[(9 * Math.floor(i / 9)) + (i % 3)])))
          .buffer), S5.R5);
      }
      return U.passAt(m).X.m_e_pot() / c.n;
    })));
    return (hi - lo) / (2.0 * WET.spread);
  };
  at(c, 100.0, WET.ps[0]); at(c, WET.T, WET.ps[1]); c.bath(1, WET.T);
  const blocks = Array.from({ length: nb }, () => {
    const s = [0, 0, 0, 0], g = [], rounds = BLOCK / EVERY;
    for (let r = 1; r <= rounds; r++) {
      c.step(EVERY); c.steps += EVERY;
      [c.E() / c.n, X.m_temp(), drawn(X), U.cellOf({ r: stand() }, nz)].forEach((x, i) => { s[i] += x / rounds; });
      if (r % WET.every === 0) g.push(slope());
    }
    const [e, t, places, gap] = s, v = (width * width * gap) / 120.0;
    return { e, t, places, gap, push: (((2.0 * GAS * places) - mean(g)) / (2.0 * v)) * MPA };
  });
  const of = (k) => [mean(blocks.map((b) => b[k])), err(blocks.map((b) => b[k]))];
  const row = { side: width, cells: nz, t: of('t')[0], places: of('places')[0], e: of('e'), gap: of('gap'),
    push: of('push'), blocks };
  put(unit, c, t0, { row }, `${unit} Å, ${c.n} molecules at ${fx(row.t, 1)} K, their places at `
    + `${fx(row.places, 1)} K: they push the sides with ${fx(row.push[0], 0)} ± ${fx(row.push[1], 0)} MPa, the cells `
    + `inside ${fx(row.gap[0], 4)} ± ${fx(row.gap[1], 4)} Å apart`);
}
// R1w over the files of its sides, each in two heights, as row5s.mjs reads them
function wetLattice() {
  const all = WETS.map((s) => JSON.parse(fs.readFileSync(fileOf(ROW, `R1w:${s}`), 'utf8')));
  const rows = all.map((q) => q.row), talls = rows.splice(WET.sides.length), { row, kept, ...its } = all[0];
  const ice = wetIce(rows, talls), told = ([y, dy], k) => `${fx(y, k)} ± ${fx(dy, k)}`;
  const T = mean(rows.map((q) => q.places));
  const text = `R1w at ${fx(T, 1)} K nothing pushes on the sides at ${told(ice.side, 3)} Å: the ice has `
    + `${told(ice.rho, 4)} g/cm³ and ${told(ice.K, 2)} GPa; the free ends of ${120 * rows[0].cells} molecules push `
    + `with ${told(ice.ends, 0)} MPa`;
  fs.writeFileSync(fileOf(ROW, 'R1w'), `${JSON.stringify({ ...its, unit: 'R1w', T, ...ice, sides: rows, talls })}\n`);
  fs.writeFileSync(fileOf(ROW, 'R1w').replace(/json$/, 'txt'), `${text}\n`);
  console.log(text);
}

// ---- F:<ice|liq>:<T>:<s|c> ----------------------------------------------------------------------------------------
// The two ends of what the spread adds to a phase's free energy (choice 10): 600 molecules at T, ice at the classical
// side and rise, the liquid melted from it. The spread walk looks a third time at every FREE.every-th step and reads
// V_s - V there; the classical twin walks as it stood and reads the two sides at those steps. The count's own part is
// the spread walk's
export const FREE = { cells: 5, every: 20, T: [250, 270], ice: [10, 10, 60], liq: [10, 20, 60], melt: 500.0 };
function free(name) {
  const [phase, kelvin, twin] = name.split(':'), T = Number(kelvin), unit = `F:${name}`, t0 = cpu();
  if (!['ice', 'liq'].includes(phase) || !['s', 'c'].includes(twin) || !(T >= COLDEST) || MODE !== 'own') {
    throw new Error(`${unit}: a phase of ice or liq, a temperature of ${COLDEST} K or over, a twin s or c, own widths`);
  }
  const [side, rise] = star(), c = new Own(), [first, wait, span] = FREE[phase];
  Object.assign(ASK, { every: FREE.every, mode: twin === 's' ? 1 : 2 });
  if (phase === 'ice') { c.lay(FREE.cells, side, rise); at(c, 100.0, first); } else {
    c.lay(FREE.cells, side, rise, HEAD_LIQ[FREE.cells]); bath0.call(c, 1, FREE.melt); c.run(blocksOf(first));
  }
  at(c, T, wait); c.bath(1, T);
  const rd = c.run(readsOf(span)), blocks = c.sp.seg.blocks, n = blocks.length;
  if (n !== rd.e.length) throw new Error(`${unit}: ${n} blocks of the spread over ${rd.e.length} of the read`);
  const of = (k) => [mean(blocks.map((b) => b[k])), err(blocks.map((b) => b[k]))];
  const row = { phase, T, twin, t: of('t'), gap: of('gap'), phi: of('phi'), K: of('K'), e: [mean(rd.e) / c.n,
    err(rd.e) / c.n], four: K.layers16(c.oxygens(), c.n, c.side).all };
  put(unit, c, t0, { row }, `${unit}: ${c.n} molecules of ${phase === 'ice' ? 'ice' : 'the liquid'} at `
    + `${fx(row.t[0], 1)} K on the ${twin === 's' ? 'spread' : 'classical'} walk: V_s - V ${fx(row.gap[0], 4)} ± `
    + `${fx(row.gap[1], 4)} kJ/mol a molecule, the count's own part ${fx(row.phi[0], 4)} ± ${fx(row.phi[1], 4)}; `
    + `four neighbours ${fx(row.four, 3)}`);
}
export const FREES = FREE.T.flatMap((T) => ['ice', 'liq'].flatMap((p) => ['s', 'c'].map((w) => `F:${p}:${T}:${w}`)));

// ---- the row from the files, the folder and the list --------------------------------------------------------------
function read() {
  const get = (u) => (fs.existsSync(fileOf(ROW, u)) ? JSON.parse(fs.readFileSync(fileOf(ROW, u), 'utf8')) : null);
  const fronts = fs.readdirSync(ROW).map((f) => /^R6_([\d.]+)\.json$/.exec(f)?.[1]).filter(Boolean).map(Number);
  const R = reading(get, fronts), out = [], say = (s) => { out.push(s); console.log(s); };
  const or = (x, k = 4) => (Number.isFinite(x) ? fx(x, k) : 'none');
  say(`row5e read: ${WASM.split('/').at(-1)} sha256 ${shaOf()}, scale ${SCALE}`);
  for (const b of R.bars) say(`${b.part} ${b.ok ? 'held' : 'MISSED'}: ${b.what}. ${b.text}`);
  R.el?.forEach((q, i) => say(`liquid ${q.T} K: ${or(q.mean, 3)} ± ${or(q.err, 3)} kJ/mol, `
    + `${or(R.rho[i].mean, 3)} ± ${or(R.rho[i].err, 3)} g/cm³`));
  R.es?.forEach((q) => say(`ice ${q.T} K: ${or(q.mean, 3)} ± ${or(q.err, 3)} kJ/mol`));
  ['α_s, Å²/ps', 'α_l, Å²/ps', 'ℓ, kJ/mol', 'c_s, kJ/mol/K', 'c_l, kJ/mol/K', 'T_m, K'].forEach((name, i) => {
    say(`${name.padEnd(16)}${R.row[i] === null ? 'not read' : `${or(R.row[i])} ± ${or(R.errors[i])}`}`);
  });
  fs.writeFileSync(join(ROW, 'read.txt'), `${out.join('\n')}\n`);
  fs.writeFileSync(join(ROW, 'row.json'), `${JSON.stringify({ kernel_sha256: shaOf(), scale: SCALE,
    own: get('R1')?.own ?? null, ...R, e_s: undefined, e_l: undefined, cl: undefined })}\n`);
}
// B6: row5s.mjs's folder, then the count's file and the fork's three
function fold(dir) {
  const r = spawnSync(process.execPath, [join(HERE, 'row5s.mjs'), 'fold', dir], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`row5s.mjs fold: ${r.stderr}`);
  fs.copyFileSync(join(HERE, 'src_s5n', '9v_count5.wat'), join(dir, '9v_count5.wat'));
  for (const f of fs.readdirSync(join(HERE, 'src_s5e')).filter((x) => x.endsWith('.wat'))) {
    fs.copyFileSync(join(HERE, 'src_s5e', f), join(dir, f));
  }
  console.log(`${dir}: bash build_s5v.sh <out.wasm> --law ${dir}`);
}
// the units of the pass in the order of pass.list: the liquid's rows from 260 to 400 K and the two ices first
export function units(P) {
  const lays = (R) => [5, 10].flatMap((nz) => Array.from({ length: LAYINGS }, (_, k) => `${R}:${nz}:${k}`));
  const warmest = (k) => Math.max(...P.places[k][3]), cold = (k) => Math.min(...P.places[k][3]) <= 400;
  const dense = Object.keys(P.places).sort((a, b) => warmest(a) - warmest(b));
  return [...lays('R3'), ...dense.filter(cold).map((k) => `W1:${k}`), ...WETS.map((s) => `R1w:${s}`), ...lays('R2'),
    'W4', 'W4:warm', ...FREES, ...T_FRONT.map((t) => `R6:${t}`), ...dense.filter((k) => !cold(k)).map((k) => `W1:${k}`),
    ...P.slabs.map((t) => `W2:${t}`)];
}

if (isMe) {
  const VERBS = { read, fold: () => fold(resolve(argv[argv.indexOf('fold') + 1])), R1w: wetLattice,
    // a line a unit, its command whole, from engine/kernel; the record is water_runs/sheet/pass/<unit>.json
    // --folder names the records' folder under water_runs/sheet and --kernel the module's file there
    list: () => {
      const dir = `${SHEET}/${flag('--folder', 'pass')}`, mod = `${SHEET}/${flag('--kernel', 'kernel_row5e.wasm')}`;
      const tail = `--bath ${NOISE.join(',')}${EDITION ? ` --edition ${EDITION}` : ''}`;
      units(JSON.parse(fs.readFileSync(resolve(flag('--places', join(RUNS, 'places5e.json'))), 'utf8')))
        .forEach((u) => console.log(u.startsWith('W') ? `nice -n 19 node press5v.mjs ${u} --module ${mod} --law `
          + `row5e.mjs --row ${dir} --places ${SHEET}/places5e.json --out ${dir} ${tail}`
          : `nice -n 19 node row5e.mjs ${u} --out ${dir} --wasm ${mod} ${tail}`));
    } };
  if (VERBS[UNIT]) await VERBS[UNIT]();
  else if (UNIT.startsWith('R1w:')) await wet(UNIT.slice(4));
  else if (UNIT.startsWith('F:')) free(UNIT.slice(2));
  else {
    const run = UNITS.filter(([u]) => /^R[236]:/.test(u) && UNIT && (u === UNIT || u.startsWith(`${UNIT}:`)));
    if (!run.length) {
      console.log('usage: node row5e.mjs <R2:cells:k | R3:cells:k | R6:T | R1w[:side[:cells]] | F:phase:T:s|c | read '
        + '| list | fold DIR> [options]');
      process.exit(2);
    }
    for (const [, f] of run) f();
  }
}
