// The kept sheet's pass (briefs/KEPT.md, brief 38): law 7's units of row5s.mjs and of press5v.mjs, by their own
// text, on the spread walk with the energy whole. A column walks as the classical one until its first bath at 200 K
// or over. There the spread begins: coins, each molecule's own widths at the walk's own temperature, four baths. From
// there E() holds the motion that the widths keep, and the unit's file gains `kept`.
//
//   node row5e.mjs <unit> [options]        (from engine/kernel)
//   node row5e.mjs lay [options]           a folder's first step: the ice's side where nothing pushes at 240 K, from the
//                                          columns S:<side> that it walks side by side; R1.json, the side and the rise
//                                          at which every column of ice of the folder is laid
//   node row5e.mjs list --out DIR          the units of the folder, a line each with its minutes, the longest first
//   node row5e.mjs read [options]          the row from the files, as row5s.mjs reads it; row.json
//   node row5e.mjs fold DIR                the pass's fragments in one folder, for build_s5v.sh --law DIR
//
// The units of this file: row5s.mjs's R2:<cells>:<k>, R3:<cells>:<k> and R6:<T>, and two kinds of its own:
//   R1w:<side>[:cells]   ice at 240 K at a side, the push on its four sides under the spread; R1w reads them
//   R3:10:<k>:<a|b>      a tall column of the liquid at its first three temperatures or at its last three
//   L:<ice|liq>:<T>:<7|n>   600 molecules at T under the spread, walked under law 7 (7) or the folder's law (n), and the
//                        other law heard at the same places at every 20th step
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
//   --other FILE   the module of the law that a unit L hears
// A folder's law.json (pass5e.mjs) names the law's digest, the edition and the scale: a unit whose module says another
// digest is refused before its first step, and so is one of another edition or scale. A unit's file is written once,
// at its end, so one that is stopped begins again and leaves nothing.
// No number of this file is read from water.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G5 from './scripts5e.mjs';
import * as P5 from './pass5e.mjs';

const me = fileURLToPath(import.meta.url), HERE = dirname(me), argv = process.argv.slice(2);
const isMe = process.argv[1] && fs.realpathSync(process.argv[1]) === me, RUNS = join(HERE, 'water_runs', 'sheet');
const flag = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
// row5s.mjs reads the folder by --row, the module by --wasm and the fronts by --fronts when it is loaded
const HOME = resolve(flag(isMe ? '--out' : '--row', join(RUNS, 'pass'))), FOLDER = P5.folderOf(HOME);
// a part of a tall column is walked by row5j.mjs's own text, which names the file by the whole column: it writes in a
// folder of its own, and its record is then taken home under the part's name
const PART = /^R3:10:\d+:([ab])$/.exec(argv.find((a) => /^R3:/.test(a)) ?? '')?.[1] ?? null;
const ROW = PART ? join(HOME, `${argv.find((a) => /^R3:/.test(a)).replaceAll(':', '_')}.part`) : HOME;
if (PART) {
  fs.rmSync(ROW, { recursive: true, force: true }); fs.mkdirSync(ROW, { recursive: true });
  for (const f of ['clock.json', 'R1.json']) fs.copyFileSync(join(HOME, f), join(ROW, f));
}
if (isMe || !argv.includes('--row')) process.argv.push('--row', ROW);
if (!process.argv.includes('--wasm')) {
  process.argv.push('--wasm', FOLDER && isMe ? join(HOME, FOLDER.module) : join(RUNS, 'kernel_row5e.wasm'));
}
if (!process.argv.includes('--fronts')) process.argv.push('--fronts', '260,275,290,305,320');
const WASM = process.argv[process.argv.indexOf('--wasm') + 1], SCALE = Number(flag('--scale', '1'));
export const MODE = flag('--spread', 'own'), KEEP = Number(flag('--keep', 200)), HOLD = Number(flag('--hold', 1));
// the bath's time under the spread, ps; the coldest bath at which the spread begins, K; the looks before the walk's
// own temperature is taken from the walk
export const NOISE = flag('--bath', '10,40').split(',').map(Number);
// the edition of the spread walk that the module is built on, as the pass's list names it
export const EDITION = flag('--edition', FOLDER?.edition ?? null), OTHER = flag('--other', null);
export const BATH = 0.05, COLDEST = 200.0, LOOKS_FIRST = 25;
// a column that has taken no step walks START ps as it stood under its first bath before the spread begins: a
// lattice heated at once to 750 K under the spread falls at its 44th step
export const START = 4.0;
const SHEET = 'water_runs/sheet';
const VALUED = ['--out', '--settle', '--scale', '--wasm', '--layings', '--fronts', '--press', '--places', '--nice', '--workers',
  '--only', '--row', '--module', '--law', '--spread', '--keep', '--hold', '--bath', '--edition', '--other', '--t0', '--join', '--block', '--steps'];
export const UNIT = argv.find((a, i) => !a.startsWith('--') && !VALUED.includes(argv[i - 1])) ?? '';
// a unit of another edition or scale than its folder's is refused here, and one of another law before its column is laid
if (/:|^(R[45]|W[34]|warm)$/.test(UNIT)) P5.mayWalk(FOLDER, { unit: UNIT, edition: EDITION, scale: SCALE });
// the planted faults name a planted copy of the arithmetic by KEPT5E
const E = await import(process.env.KEPT5E ?? './kept5e.mjs');
const S = await import('./row5s.mjs'), K = await import('./row5k.mjs'), S5 = await import('./scripts5k.mjs');
export const { words, CLOCK, SIDES, REST, T_ICE, T_LIQ, T_FRONT, LAYINGS, LAY_STEP, HEAD_ICE, HEAD_LIQ, LIQ, ICE, TAU,
  KEPT, AT, Own, at, LOOKS, reading, UNITS, WET, wetIce, LEAST } = S;
const { mean, sem } = K, { block: BLOCK, every: EVERY } = CLOCK, PS = 2.0;
// ice's energy is read at four temperatures from 200 K on; the builder takes the two warmest under the melting
T_ICE.splice(0, T_ICE.length, 200, 220, 240, 260);
if (PART) T_LIQ.splice(0, T_LIQ.length, ...P5.HALVES[PART]);
// the ice's sides of R1w stand about the folder's own side where nothing pushes
const first = fs.existsSync(join(HOME, 'R1.json')) ? JSON.parse(fs.readFileSync(join(HOME, 'R1.json'), 'utf8')) : null;
if (first?.sides_at) WET.sides.splice(0, WET.sides.length, ...first.sides_at);

// ---- the walk's own temperature -----------------------------------------------------------------------------------
// The baths of the fourth edition draw in the middle of a move, and a spring's places then hold the bath's heat at any
// step and any rate (Bath.lean, mid_keeps and mid_place; SPREADK4.md, N6): the walk's own temperature is its bath's,
// under any law. Baths that draw nothing leave the places cooler, as the leapfrog does, and there the walk says how much
// THE SETTLING (briefs/KEPT.md, part 9). Baths that draw drag on every flow: a column that has to spread or to draw
// together crawls, and is read before it stands. So the liquid's boxes, slabs and columns first stand on the law's walk
// with no spread, which drags on nothing, and the spread begins there. A span in ps by the unit's kind; a slab settles
// at its own temperature, after its melting. --settle PS names another span, 0 none
const SETTLE = Number(flag('--settle', P5.FLOWS.test(UNIT) ? P5.SETTLES[UNIT.slice(0, 2)] : 0));
const HELD = NOISE.every((x) => x > 0) && MODE !== 'zero';
const fnv32 = (s) => { let h = 0x811c9dc5; for (const c of Buffer.from(s, 'utf8')) h = Math.imul(h ^ c, 0x01000193) >>> 0; return h; };

// ---- the spread on a column ---------------------------------------------------------------------------------------
// what a unit asks past the pass's own: a third look at every k-th step, and the walk's mode (1 the spread walk, 2 the
// classical walk with the sides read at the third looks)
export const ASK = { every: 0, mode: 1 };
const { bath: bath0, E: energy0, seal: seal0, told: told0, k: k0, lay: lay0 } = Own.prototype;
// a column is laid as the classical one: where row5s.mjs lets the walls in at 500 K, no spread begins
// and no column is laid for a folder of another law, edition or scale
Own.prototype.lay = function lay(...a) {
  const hears = this.hears || /^L:.*:7$/.test(UNIT);
  if (UNIT) P5.mayWalk(FOLDER, { unit: UNIT, digest: hears ? undefined : this.law.hash, edition: EDITION, scale: SCALE });
  this.laying = true; lay0.call(this, ...a); this.laying = false;
};
// a call of the spread: its text goes where every call's goes, and its answer is the one that takes it
Own.prototype.g = function g(name, want, ...a) {
  const u8 = Buffer.from(`${name} ${a.map(String).join(' ')};`, 'utf8');
  this.h = S5.fnv(u8, 0, u8.length, this.h); this.calls++;
  const r = this.X[name](...a);
  if (r !== want) throw new Error(`${name}(${a.join(', ')}) refused: ${r}, code ${this.X.g_why()}`);
};
// a leapfrog's places stand a third of the way from the half steps' heat to the looks' own (RUNS.md, choice 7). Under
// baths that draw it is a reading alone, and a block keeps it as `leap`
const leap = (X) => (X.m_temp() * (2.0 + ((X.m_e_test() - X.m_e_pot()) / X.m_e_kin()))) / 3.0;
Own.prototype.bath = function bath(on, T) {
  if (MODE === 'off' || this.laying || !(this.sp || (on === 1 && T >= COLDEST))) { bath0.call(this, on, T); return; }
  const { X } = this, own = MODE === 'own', zero = MODE === 'zero';
  if (!this.sp) {
    if (!own && !zero && /^(W2|R6)/.test(UNIT)) {
      throw new Error(`${UNIT} holds two phases: one width for all is refused, each molecule keeps its own`);
    }
    if (own && SETTLE > 0 && /^W2/.test(UNIT) && !this.melted) { this.melted = true; bath0.call(this, on, T); return; }
    const first = own && SETTLE > 0 ? SETTLE * SCALE : (!zero && X.m_steps() === 0n ? START : 0);
    if (first > 0) {
      bath0.call(this, on, T);
      for (let left = EVERY * Math.round(first / (EVERY * CLOCK.tau)); left > 0;) {
        const n = Math.min(left, 800); left -= n;
        if (k0.call(this, 'k_steps', n) !== 0) throw new Error(`k_steps refused: code ${X.k_why()}`);
        this.steps += n;
      }
    }
    this.sp = { seed: fnv32(UNIT), steps: 0, segments: [], ratio: null };
    this.g('g_start', this.n, 1, this.sp.seed);
    this.sp.body = E.bodyOf(X);
  }
  const s = this.sp, last = s.seg;
  // the same bath again keeps what the walk has said of its own temperature
  const ratio = !HELD && last && last.T === T && last.looks >= LOOKS_FIRST ? last.sum / last.looks : 1.0;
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
  const t = leap(X), g = s.seg;
  s.steps += n; s.since += n; s.t.push(t); g.looks++; g.sum += t / g.T;
  if (s.since < BLOCK) return;
  const now = E.mark(X), r = E.between(s.from, now, this.n), own = g.own;
  g.blocks.push({ n: r.n, t: HELD ? g.T : mean(s.t), leap: mean(s.t), own, K: r.K, k: r.k, a: r.a, heats: r.heats, gap: r.gap,
    phi: E.phi(r, s.body, own), still: E.still(r, s.body, own) });
  s.from = now; s.since = 0; s.t = [];
  if (!HELD && MODE === 'own' && g.looks >= LOOKS_FIRST) { g.own = g.T * (g.sum / g.looks); this.g('g_own', 0, 1, g.own, KEEP); }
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
  const its = { ...seal0.call(this), edition: EDITION, digest: this.law.hash, walk: this.sp ? MODE : 'classical' }, s = this.sp;
  if (!s) return its;
  const passes = this.X.g_read(E.READ.passes), mode = this.d.getInt32(this.X.g_base() + 8, true);
  if (mode !== s.mode) throw new Error(`${UNIT}: the walk's mode is ${mode} and ${s.mode} was asked`);
  if (s.mode === 1 && passes !== s.steps) {
    throw new Error(`${UNIT}: ${passes} passes of the spread over ${s.steps} steps`);
  }
  return { ...its, kept: { spread: MODE, seed: s.seed, keep: KEEP, hold: HOLD, bath: MODE === 'zero' ? 0.5 : BATH,
    noise: MODE === 'zero' ? [0, 0] : NOISE, settle: SETTLE, edition: EDITION,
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
const star = (dir = ROW, twin = 's') => {
  const r = JSON.parse(fs.readFileSync(join(dir, 'R1.json'), 'utf8'));
  return twin === 'c' && r.classical ? r.classical : [r.side_star, r.rise_star];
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
async function wet(name, kind = 'R1w', spans = WET.ps) {
  const U = await import('./grow5u.mjs'), [width, nz = 5] = name.split(':').map(Number), unit = `${kind}:${name}`;
  const c = new Own(), t0 = cpu(), up = (width * Math.sqrt(3)) / 5.0, { X } = c, nb = readsOf(spans[2]);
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
  at(c, 100.0, spans[0]); at(c, WET.T, spans[1]); c.bath(1, WET.T);
  const blocks = Array.from({ length: nb }, () => {
    const s = [0, 0, 0, 0], g = [], rounds = BLOCK / EVERY;
    for (let r = 1; r <= rounds; r++) {
      c.step(EVERY); c.steps += EVERY;
      [c.E() / c.n, X.m_temp(), HELD ? WET.T : leap(X), U.cellOf({ r: stand() }, nz)].forEach((x, i) => { s[i] += x / rounds; });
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

// ---- lay: a folder's first step -----------------------------------------------------------------------------------
// Ice at 240 K under the spread at three sides, side by side: the push on the sides falls by some 55 MPa a tenth of an
// angstrom, so a read of 10 ps places the side where nothing pushes within some 0.03. Where it lies outside the sides
// tried, sides past it are walked, twice at the most. A column narrower than LEAST is refused, and an ice whose own
// side is narrower stands at LEAST, said so. For law 7's own folder the classical walk's side and rise stand beside
export const FIRST = { sides: ['21.6', '22.2', '22.8'], ps: [6, 8, 10] };
async function layFolder() {
  const { spawn } = await import('node:child_process');
  const walk = (s) => new Promise((ok, no) => {
    const p = spawn(process.execPath, [me, `S:${s}`, ...argv.filter((a) => a !== 'lay')], { stdio: ['ignore', 'inherit', 'inherit'] });
    p.on('exit', (code) => (code ? no(new Error(`S:${s} ended with ${code}`)) : ok()));
  });
  const of = (s) => JSON.parse(fs.readFileSync(fileOf(ROW, `S:${s}`), 'utf8'));
  const sides = [...FIRST.sides];
  let side, slope, rise, x;
  for (let tries = 0; ; tries++) {
    await Promise.all(sides.filter((s) => !fs.existsSync(fileOf(ROW, `S:${s}`))).map(walk));
    const rows = sides.map((s) => of(s).row); x = rows.map((q) => Math.log(q.side));
    const push = K.parabola(x, rows.map((q) => q.push[0])), gap = K.parabola(x, rows.map((q) => Math.log(q.gap[0])));
    let at = mean(x);
    for (let i = 0; i < 40; i++) at -= push.at(at) / push.slope(at);
    side = Math.exp(at); slope = push.slope(at) / side; rise = Math.exp(gap.at(at));
    const lo = Math.min(...sides.map(Number)), hi = Math.max(...sides.map(Number));
    // a push that has no zero by the parabola goes by the sign at the two ends
    const sign = (s) => Math.sign(rows[sides.indexOf(s)].push[0]), [a, b] = [lo.toFixed(1), hi.toFixed(1)].map(sign);
    if (Number.isFinite(side) && side >= lo && side <= hi) break;
    if (tries >= 2) throw new Error(`lay: no side from ${lo} to ${hi} angstrom has a push of nothing`);
    if (a < 0) { if (lo - 0.3 < LEAST) { side = LEAST; rise = rows[sides.indexOf(lo.toFixed(1))].gap[0]; break; } sides.push((lo - 0.3).toFixed(1)); }
    else if (b > 0) sides.push((hi + 0.6).toFixed(1)); else sides.push(((lo + hi) / 2).toFixed(1));
  }
  const all = sides.map(of), err_ = Math.abs(mean(all.map((q) => q.row.push[1])) / slope), { row, kept, ...its } = all[0];
  const cold = JSON.parse(fs.readFileSync(join(HERE, 's5s_runs', 'row', 'R1w.json'), 'utf8'));
  const body = { ...its, unit: 'R1', how: `ice at ${WET.T} K under the spread: the side where nothing pushes`,
    side_star: side, side_star_err: err_, rise_star: rise, sides: all.map((q) => q.row), sides_at: P5.sidesAbout(side, LEAST),
    ...(its.digest === P5.LAW7 ? { classical: [cold.side[0], cold.rise[0]] } : {}) };
  const text = `the ice at ${WET.T} K stands with no push at ${fx(side, 3)} ± ${fx(err_, 3)} angstrom, its cells ${fx(rise, 3)} angstrom `
    + `apart; R1w's sides ${body.sides_at.join(' ')}`;
  fs.writeFileSync(join(ROW, 'R1.json'), `${JSON.stringify(body)}\n`); fs.writeFileSync(join(ROW, 'R1.txt'), `${text}\n`);
  console.log(text);
}

// ---- F:<ice|liq>:<T>:<s|c> ----------------------------------------------------------------------------------------
// The two ends of what the spread adds to a phase's free energy (choice 10): 600 molecules at T, ice at the side where
// nothing pushes on it under its own walk, the liquid melted from it. The spread walk looks a third time at every FREE.every-th step and reads
// V_s - V there; the classical twin walks as it stood and reads the two sides at those steps. The count's own part is
// the spread walk's.
// L:<ice|liq>:<T>:<7|n>: the two ends of what a law adds over law 7, both under the spread: the walk of one law, ice at
// that law's own side, each molecule's own widths, and at every FREE.every-th step the other law's potential less the
// walk's own at the same places of the two sides. Half the sum of the two walks' means is the free energy, for it
// stands still in the widths and in the ice's side; no count's part enters
export const FREE = { cells: 5, every: 20, T: [250, 270], ice: [10, 10, 60], liq: [10, 20, 60], melt: 500.0 };
// the other law's column beside the walk: at every FREE.every-th step of the read the two sides' places are laid in it
// and in a column of the walk's own law, and the mean of the two sides' potentials is taken in both by one pass each
export async function heardBy(c, twin, side, rise, head, file = OTHER) {
  if (!file) throw new Error(`${UNIT}: --other names the module of the law that is heard`);
  const U = await import('./grow5u.mjs'), G = await import('./grow5s.mjs'), S0 = G5, { X } = c;
  const its = new Own(), other = G.start(new WebAssembly.Module(fs.readFileSync(resolve(file))), 7);
  its.hears = true; its.lay(FREE.cells, side, rise, head);
  const h = head ?? HEAD_ICE;
  if (other.X.k_column(FREE.cells, side, rise, h, c.m.env.fnvIce) < 0) throw new Error(`${UNIT}: the other law's column is refused`);
  const digest = S5.hex64(other.X.s_hash()), ear = { on: false, blocks: [], sum: 0, n: 0, steps: 0, digest };
  const mine = c.law.hash, want = twin === '7' ? [P5.LAW7, FOLDER?.digest] : [FOLDER?.digest, P5.LAW7];
  if (FOLDER && (mine !== want[0] || digest !== want[1])) throw new Error(`${UNIT} is refused: it walks under ${mine} and hears ${digest}, where ${want.join(' and ')} are asked`);
  const potential = (m) => mean([1, -1].map((sg) => {
    if (X.g_side(sg, 1.0) !== c.n) throw new Error(`g_side refused: code ${X.g_why()}`);
    const base = X.g_base() + S0.SIDE;
    m.u8.set(c.m.u8.subarray(base, base + (72 * c.n)), S5.R5);
    return U.passAt(m).X.m_e_pot() / c.n;
  }));
  // the walk's own potential by the same way, for the gate: it is the walk's V_s where the sides are the ones it walked
  ear.mine = () => potential(its.m); ear.theirs = () => potential(other);
  const step0 = c.step;
  c.step = function step(n) {
    if (!ear.on) { step0.call(this, n); return; }
    for (let left = n; left > 0;) {
      const k = Math.min(left, FREE.every - (ear.steps % FREE.every)); step0.call(this, k); ear.steps += k; left -= k;
      if (ear.steps % FREE.every === 0) { ear.sum += potential(other) - potential(its.m); ear.n += 1; }
      if (ear.steps % BLOCK === 0) { ear.blocks.push(ear.sum / ear.n); ear.sum = 0; ear.n = 0; }
    }
  };
  return ear;
}
async function free(kind, name) {
  const [phase, kelvin, twin] = name.split(':'), T = Number(kelvin), unit = `${kind}:${name}`, t0 = cpu(), two = kind === 'L';
  if (!['ice', 'liq'].includes(phase) || !(two ? ['7', 'n'] : ['s', 'c']).includes(twin) || !(T >= COLDEST) || MODE !== 'own') {
    throw new Error(`${unit}: a phase of ice or liq, a temperature of ${COLDEST} K or over, a twin ${two ? '7 or n' : 's or c'}, own widths`);
  }
  const [side, rise] = star(twin === '7' ? P5.ROOT : ROW, twin), c = new Own(), [first, wait, span] = FREE[phase];
  Object.assign(ASK, { every: FREE.every, mode: twin === 'c' ? 2 : 1 });
  const ear = two ? await heardBy(c, twin, side, rise, phase === 'liq' ? HEAD_LIQ[FREE.cells] : undefined) : null;
  if (phase === 'ice') { c.lay(FREE.cells, side, rise); at(c, 100.0, first); } else {
    c.lay(FREE.cells, side, rise, HEAD_LIQ[FREE.cells]); bath0.call(c, 1, FREE.melt); c.run(blocksOf(first));
  }
  at(c, T, wait); c.bath(1, T);
  if (ear) ear.on = true;
  const rd = c.run(readsOf(span)), blocks = c.sp.seg.blocks, n = blocks.length;
  if (n !== rd.e.length) throw new Error(`${unit}: ${n} blocks of the spread over ${rd.e.length} of the read`);
  const of = (k) => [mean(blocks.map((b) => b[k])), err(blocks.map((b) => b[k]))];
  const row = { phase, T, twin, t: of('t'), gap: of('gap'), phi: of('phi'), K: of('K'), e: [mean(rd.e) / c.n,
    err(rd.e) / c.n], four: K.layers16(c.oxygens(), c.n, c.side).all };
  if (ear) {
    row.apart = [mean(ear.blocks), err(ear.blocks)]; row.apart_blocks = ear.blocks; row.other = ear.digest;
    put(unit, c, t0, { row }, `${unit}: ${c.n} molecules of ${phase === 'ice' ? 'ice' : 'the liquid'} in a bath of ${T} K under `
      + `${twin === '7' ? 'law 7' : 'the folder\'s law'}: the other law less the walk's own ${fx(row.apart[0], 4)} ± `
      + `${fx(row.apart[1], 4)} kJ/mol a molecule; four neighbours ${fx(row.four, 3)}`);
    return;
  }
  put(unit, c, t0, { row }, `${unit}: ${c.n} molecules of ${phase === 'ice' ? 'ice' : 'the liquid'} at `
    + `${fx(row.t[0], 1)} K on the ${twin === 's' ? 'spread' : 'classical'} walk: V_s - V ${fx(row.gap[0], 4)} ± `
    + `${fx(row.gap[1], 4)} kJ/mol a molecule, the count's own part ${fx(row.phi[0], 4)} ± ${fx(row.phi[1], 4)}; `
    + `four neighbours ${fx(row.four, 3)}`);
}
export const FREES = FREE.T.flatMap((T) => ['ice', 'liq'].flatMap((p) => ['s', 'c'].map((w) => `F:${p}:${T}:${w}`)));

// ---- the row from the files, the folder and the list --------------------------------------------------------------
function read() {
  const its = P5.getter(ROW), get = (u) => (u === 'warm' ? null : P5.atBath(its(u)));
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
// the units of the folder with their minutes, the longest first, for the side that `lay` found
export const units = (P) => P5.unitsOf(P, WET.sides, FOLDER?.digest, FREE.T);

if (isMe) {
  const VERBS = { read, fold: () => fold(resolve(argv[argv.indexOf('fold') + 1])), R1w: wetLattice,
    // a line a unit, its command whole, from engine/kernel; the record is <folder>/<unit>.json. The conductivities
    // and the walk that says how much cooler the classical walk stands go with no spread
    lay: layFolder, list: () => {
      if (!FOLDER || !first?.sides_at) throw new Error('list: the folder has its law.json and its R1.json from `lay` first');
      const dir = `${SHEET}/${relative(RUNS, HOME)}`, mod = `${dir}/${FOLDER.module}`, seven = `${SHEET}/kernel_row5e.wasm`;
      const tail = (u) => `${P5.CLASSICAL.includes(u) ? '--spread off' : `--bath ${P5.bathOf(u, NOISE).join(',')}`} --edition ${EDITION} --scale ${FOLDER.scale}`;
      const line = (u) => (u === 'B' ? `virial5e.mjs B --module ${mod} --out ${dir} --edition ${EDITION} --scale ${FOLDER.scale}`
        : u.startsWith('W') ? `press5v.mjs ${u} --module ${mod} --law row5e.mjs --row ${dir} --places ${SHEET}/places5e.json --out ${dir} ${tail(u)}`
          : u.startsWith('L') ? `row5e.mjs ${u} --out ${dir} --wasm ${u.endsWith('7') ? seven : mod} --other ${u.endsWith('7') ? mod : seven} ${tail(u)}`
            : `row5e.mjs ${u} --out ${dir} --wasm ${mod} ${tail(u)}`);
      // --frees: the eight units F alone, which law 7's own folder root7 holds for every law
      // --flows: the units alone that settle first
      const all = argv.includes('--frees') ? FREES.map((unit) => ({ unit, min: P5.minutesOf(unit) }))
        : units(JSON.parse(fs.readFileSync(resolve(flag('--places', join(RUNS, 'places5e.json'))), 'utf8')));
      all.filter(({ unit }) => !argv.includes('--flows') || P5.FLOWS.test(unit)).forEach(({ unit, min }) => console.log(`nice -n 19 node ${line(unit)} # ${min} min`));
    } };
  if (VERBS[UNIT]) await VERBS[UNIT]();
  else if (UNIT.startsWith('R1w:')) await wet(UNIT.slice(4));
  else if (UNIT.startsWith('S:')) await wet(UNIT.slice(2), 'S', FIRST.ps);
  else if (/^[FL]:/.test(UNIT)) await free(UNIT[0], UNIT.slice(2));
  else {
    const base = PART ? UNIT.slice(0, -2) : UNIT;
    const run = UNITS.filter(([u]) => /^(R[236]:|R[45]$|warm$)/.test(u) && UNIT && (u === base || u.startsWith(`${base}:`)));
    if (!run.length) {
      console.log('usage: node row5e.mjs <R2:cells:k | R3:cells:k[:a|b] | R6:T | R1w[:side[:cells]] | F:phase:T:s|c | L:phase:T:7|n | R4 | R5 | warm | lay | read '
        + '| list | fold DIR> [options]');
      process.exit(2);
    }
    for (const [, f] of run) f();
    if (PART) {
      const j = JSON.parse(fs.readFileSync(fileOf(ROW, base), 'utf8'));
      fs.writeFileSync(fileOf(HOME, UNIT), `${JSON.stringify({ ...j, unit: UNIT })}\n`);
      fs.copyFileSync(fileOf(ROW, base).replace(/json$/, 'txt'), fileOf(HOME, UNIT).replace(/json$/, 'txt'));
      fs.rmSync(ROW, { recursive: true, force: true });
    }
  }
}
