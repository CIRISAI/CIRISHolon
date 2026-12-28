// The gate of tier S5e, the kept sheet (briefs/KEPT.md, part 5): the fork's bits, the springs' closed forms, the
// classical end, the thin end, the book under the spread, the host's refusals and the cost.
// usage: node gate5e.mjs [--kernel FILE] [--pass FILE] [--row5e FILE] [--only E0,S1,...] [--no-cost]
//   --kernel  the fork's module, kernel_s5e.wasm          --pass   the pass's module, water_runs/sheet/kernel_row5e.wasm
//   --row5e   the law's program, row5e.mjs; the arithmetic is kept5e.mjs, or the file that KEPT5E names
// A line a test: PASS or FAIL, the test, its bar and its reading. The exit code is 1 where a line fails.
// The springs' scene is T2's of SPREAD.md: 120 waters free of each other, each in its own spring, 240 K, a step of
// 1 fs, 5 ps unread and 40 ps read. No number of this file is read from water.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as S from './scripts5e.mjs';
import { gauges } from './scripts5v.mjs';
import { five } from './step_time5e.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const KERNEL = resolve(flag('--kernel', join(here, 'kernel_s5e.wasm')));
const PASS = resolve(flag('--pass', join(here, 'water_runs', 'sheet', 'kernel_row5e.wasm')));
const ROW5E = resolve(flag('--row5e', join(here, 'row5e.mjs'))), ONLY = flag('--only', '').split(',').filter(Boolean);
const SHEET = join(here, 'water_runs', 'sheet'), PLACES = join(SHEET, 'places5e.json');
const E = await import(process.env.KEPT5E ? pathToFileURL(resolve(process.env.KEPT5E)).href : './kept5e.mjs');
const compiled = (f) => new WebAssembly.Module(fs.readFileSync(f)), sha = (f) => createHash('sha256')
  .update(fs.readFileSync(f)).digest('hex');
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const sem = (v) => Math.sqrt(v.reduce((a, x) => a + ((x - mean(v)) ** 2), 0) / (v.length * (v.length - 1)));
let bad = 0;
const say = (ok, test, text) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${test}: ${text}`); if (!ok) bad++; };
const wanted = (t) => !ONLY.length || ONLY.includes(t), pc = (x) => `${(100 * x).toFixed(3)}%`;
const scratch = fs.mkdtempSync(join(here, 'build', 'gate5e_'));

// ---- E0: the bits -------------------------------------------------------------------------------------------------
function bits() {
  const mod = compiled(KERNEL), h = S.hashes(mod), apart = [];
  let n = 0;
  for (const nm of S.NAMES) { const { recs } = S.run(mod, nm, h); n += recs.length; const a = S.apart(nm, recs); if (a) apart.push(a); }
  say(!apart.length, 'E0 bits', `${n} records of ${S.NAMES.length} scripts are pins5e.json's`
    + `${apart.length ? `; apart: ${apart[0]}` : ''}`);
  const kept = fs.readFileSync(join(here, 'pins5e.sha256'), 'utf8').trim().split('\n').map((l) => l.split(/\s+/));
  const moved = kept.filter(([d, f]) => !fs.existsSync(join(here, f)) || sha(join(here, f)) !== d).map(([, f]) => f);
  say(!moved.length, 'E0 digests', `${kept.length} files of the earlier tiers and of this one keep their bytes`
    + `${moved.length ? `; moved: ${moved.join(' ')}` : ''}`);
}

// ---- the springs' scene -------------------------------------------------------------------------------------------
// x is hbar omega / kT. widths: 'own', 'given' (the spring's own width) or a spring whose width the host gives.
// mode 1 walks under the spread, 2 as it stood with the sides read at the third looks
const KELVIN = 240.0, UNREAD = 5000, READS = 400, EACH = 100;
function springs(mod, x, widths, mode = 1, kelvin = KELVIN) {
  const m = S.free(mod); S.column(m, 1, kelvin, { head: 1e6, hold: 0 });
  const { X } = m, n = X.g_start(1, 11);
  S.need(n === 120, 'g_start', m);
  const body = E.bodyOf(X), kt = E.KB * KELVIN, k = (body.mass[0] * (((x * kt) / body.hbar) ** 2)) / E.ACCEL;
  const host = typeof widths === 'number' ? widths * k : null;
  S.need(X.o_beat(0.001, 1, 1) === 0 && X.g_spring(k) === 0, 'o_beat, g_spring', m);
  if (widths === 'own') S.need(X.g_own(1, kelvin, 200) === 0, 'g_own', m);
  else S.need(X.g_widths(E.wideOf(host ?? k, body.mass[0], kelvin, body.hbar), 0, 0, 0) === 0, 'g_widths', m);
  S.need(X.g_baths(1, 1.0) === 0 && X.g_every(20) === 0 && X.g_mode(mode) === 0, 'g_baths, g_every, g_mode', m);
  S.need(X.k_steps(UNREAD) === 0, 'k_steps', m);
  const from = E.mark(X);
  let e = 0.0, t = 0.0;
  for (let i = 0; i < READS; i++) { S.need(X.k_steps(EACH) === 0, 'k_steps', m); e += X.m_e_kin() + X.m_e_pot(); t += X.m_temp(); }
  const r = E.between(from, E.mark(X), n);
  return { r, body, k, host, kt: E.KB * kelvin, e: (e / READS) / n, t: t / READS, n };
}
function springTests() {
  const mod = compiled(KERNEL), worst = { S1: 0, S2: 0, S7: 0 }, told = { S1: [], S2: [], S7: [] };
  for (const x of [1, 3, 5]) {
    const f = x / 2, wantE = (3.0 * (f / Math.tanh(f))) + 1.5, wantF = 3.0 * E.lnSinh(f);
    for (const w of ['given', 'own']) {
      const s = springs(mod, x, w), kt = s.kt, twin = wanted('S2') ? springs(mod, x, w, 2) : null;
      const e = E.energy(s.e, s.r) / kt, d1 = Math.abs((e / wantE) - 1.0);
      worst.S1 = Math.max(worst.S1, d1); told.S1.push(`${e.toFixed(4)} of ${wantE.toFixed(4)}`);
      if (twin) {
        const free = E.freeAdded(twin.r.gap, s.r.gap, E.phi(s.r, s.body, KELVIN)) / kt;
        worst.S2 = Math.max(worst.S2, Math.abs((free / wantF) - 1.0)); told.S2.push(`${free.toFixed(4)} of ${wantF.toFixed(4)}`);
      }
      if (w === 'own') {
        const still = E.still(s.r, s.body, KELVIN)[0];
        worst.S7 = Math.max(worst.S7, Math.abs(still - 1.0)); told.S7.push(still.toFixed(5));
      }
    }
  }
  if (wanted('S1')) {
    say(worst.S1 <= 0.01, "S1 the spring's energy", `(m_e_kin + m_e_pot + K)/N within 1% of 3kT f coth f + (3/2)kT `
      + `at hbar omega/kT of 1, 3, 5, by a given width and the own, in kT: ${told.S1.join(', ')}; ${pc(worst.S1)} at most`);
  }
  if (wanted('S2')) {
    say(worst.S2 <= 0.01, "S2 the spring's free energy", `half the gap's two ends and the count's part within 1% of `
      + `3kT ln(sinh f/f), in kT: ${told.S2.join(', ')}; ${pc(worst.S2)} at most`);
  }
  if (wanted('S7')) {
    say(worst.S7 <= 0.01, 'S7 the widths stand still', `the travel's spring over the spring of its mean width within `
      + `0.01 of 1 at the three: ${told.S7.join(', ')}`);
  }
}
// S3: the widths of a spring twice as stiff. F/T's slope in 1/T is formed from the closed forms at 237.5 and 242.5 K:
// F = the classical spring's and rotor's -kT ln Z, the mean of the spread's own 3 k a'/2, and the count's part
function oneFunction() {
  const x = 3, twice = 2.0, s = springs(compiled(KERNEL), x, twice), { body, k, host } = s, M = body.mass[0];
  const F = (T) => {
    const kt = E.KB * T, a = E.wideOf(host, M, T, body.hbar), f = E.fOf(host, M, T, body.hbar);
    // the classical parts: travel in a spring, -3 kT ln(T) up to a constant, and the free turning, -(3/2) kT ln(T)
    return (-4.5 * kt * Math.log(T)) + (1.5 * k * a) + (3.0 * ((kt * E.lnSinh(f)) - (0.5 * host * a)));
  };
  const [lo, hi] = [KELVIN - 2.5, KELVIN + 2.5], want = ((F(hi) / hi) - (F(lo) / lo)) / ((1.0 / hi) - (1.0 / lo));
  const e = E.energy(s.e, s.r, [host, 0, 0, 0], body, KELVIN, s.n), d = Math.abs((e / want) - 1.0);
  say(d <= 0.01, 'S3 one function', `the widths of a spring twice as stiff at hbar omega/kT of 3: the energy with the `
    + `term of M, ${(e / s.kt).toFixed(4)} kT, within 1% of the slope of F/T in 1/T, ${(want / s.kt).toFixed(4)} kT; `
    + `${pc(d)}`);
}

// ---- S4 and S4g: the classical end and the fork -------------------------------------------------------------------
const region = (m, at) => createHash('sha256').update(m.u8.subarray(at, at + (72 * m.X.m_n()))).digest('hex');
function lawSeven(file, spread) {
  const m = S.column(S.seven(compiled(file)), 1, 300.0), { X } = m;
  S.need(X.o_beat(0.005, 1, 1) === 0 && X.k_steps(2) === 0, 'o_beat, k_steps', m);
  if (typeof spread === 'function') spread(m); else if (spread) S.spread(m, spread);
  S.need(X.k_steps(40) === 0, 'k_steps', m);
  return [S.hex(X.m_state_digest()), region(m, S.R5), region(m, S.F5), S.bits(X.m_e_pot()), S.bits(X.m_e_kin())].join(' ');
}
function zero() {
  // the spread begun with widths of zero and the step's one bath, as a unit under --spread zero begins it
  const none = (m) => S.need(m.X.g_start(1, 3) === 120 && m.X.g_widths(0, 0, 0, 0) === 0 && m.X.g_baths(0, 0) === 0
    && m.X.g_every(0) === 0 && m.X.g_mode(1) === 0, 'the spread of zero', m);
  const a = lawSeven(join(here, 'kernel_s5s.wasm'), null);
  const b = lawSeven(KERNEL, none);
  const c = lawSeven(PASS, none);
  say(a === b && a === c, 'S4 zero', `widths of zero, 40 steps of 120 waters of law 7: the places, the velocities, the `
    + `pushes and both energies are kernel_s5s.wasm's by bits on the fork and on the pass's module`
    + `${a === b && a === c ? '' : `: ${a} | ${b} | ${c}`}`);
}
function fork() {
  const G5 = join(here, 'kernel_s5g.wasm'), same = [];
  for (const widths of [[0.000908, 0.02083, 0.00776, 0.01161], 'own', 'noise']) {
    const sp = { kind: 1, seed: 7, widths: widths === 'noise' ? 'own' : widths, kelvin: 300.0, keep: 200, hold: 0.25,
      every: 3, mode: 1, bath: widths === 'noise' ? [10, 40] : [0, 0] };
    same.push(lawSeven(G5, sp) === lawSeven(KERNEL, sp));
  }
  say(same.every(Boolean), 'S4g the fork', `with widths given, with the molecules' own, and with baths that draw noise, 40 steps: the places, the `
    + `pushes and the energies are kernel_s5g.wasm's by bits (${same.join(', ')})`);
}
// a unit under --spread zero writes the file of the unit with no spread, but for its calls
const unit = (name, out, extra) => new Promise((ok) => {
  const p = spawn(process.execPath, [join(here, 'press5v.mjs'), name, '--module', PASS, '--law', ROW5E, '--row',
    join(SHEET, 'pass'), '--places', PLACES, '--out', out, ...extra], { stdio: ['ignore', 'pipe', 'pipe'] });
  let text = '';
  p.stdout.on('data', (d) => { text += d; }); p.stderr.on('data', (d) => { text += d; });
  p.on('exit', (code) => ok({ code, text, file: join(out, `${name.replaceAll(':', '_')}.json`) }));
});
async function zeroUnit() {
  const [z, o] = await Promise.all(['zero', 'off'].map((w) => unit('W1:0.50', join(scratch, w), ['--scale', '0.05',
    '--spread', w])));
  const strip = (r) => {
    if (r.code !== 0) return `ended with ${r.code}: ${r.text.slice(-200)}`;
    const { calls, ops_fnv, kept, ...rest } = JSON.parse(fs.readFileSync(r.file, 'utf8'));
    return JSON.stringify(rest);
  };
  const [a, b] = [strip(z), strip(o)];
  say(a === b && !a.startsWith('ended'), 'S4 a unit', `W1:0.50 at a twentieth of its spans under --spread zero writes `
    + `the file of --spread off but for its calls, ${a.length} bytes${a === b ? '' : `: ${a.slice(0, 200)}`}`);
}

// ---- S5, S6 and the refusals: the law's program -------------------------------------------------------------------
async function program() {
  process.argv.push('--row', join(SHEET, 'pass'), '--wasm', PASS);
  return import(pathToFileURL(ROW5E).href);
}
async function thin(R) {
  const P = JSON.parse(fs.readFileSync(PLACES, 'utf8')).places['0.03'], c = new R.Own();
  c.lay(P[0], P[1], P[2], 10.0); c.bath(1, 750.0);
  c.run(1); c.bath(1, 750.0); c.run(2);
  const its = c.seal().kept, b = its.segments.at(-1).blocks, K = mean(b.map((q) => q.K)), kt = E.KB * 750.0;
  say(K < 0.01 * kt && K >= 0.0, 'S5 the thin end', `${c.n} molecules at 0.03 g/cm3 and 750 K, 4 ps past 2: K a molecule `
    + `is ${(K / kt).toFixed(5)} kT, under 1% of kT; ${its.passes} passes over ${its.steps} steps`);
}
async function book(R) {
  // the walk under the book and without it, 240 molecules under the spread
  const walk = (file, booked) => {
    const m = S.column(S.seven(compiled(file)), 2, 400.0), { X } = m;
    S.need(X.o_beat(0.005, 1, 1) === 0 && X.k_steps(2) === 0, 'o_beat', m);
    S.spread(m, { kind: 1, seed: 9, widths: 'own', kelvin: 400.0, keep: 200, hold: 1.0, mode: 1 });
    for (let i = 0; i < 20; i++) S.need((booked ? X.v_steps(8) : X.k_steps(8)) === 0, 'steps', m);
    return [S.hex(X.m_state_digest()), S.hex(X.g_digest()), S.bits(X.m_e_pot())].join(' ');
  };
  const [a, b] = [walk(PASS, true), walk(KERNEL, false)];
  say(a === b, 'S6 the book, bits', `the walk of 240 molecules under the book on the pass's module is the fork's by `
    + `bits: ${a}${a === b ? '' : ` | ${b}`}`);
  // a full box: the two gauges over eight blocks of 0.5 ps
  const c = new R.Own(), side = 22.9, rise = 2.845, head = 10.0, tall = (5 * rise) + (2 * head), rows = [];
  c.lay(5, side, rise, head); c.k('k_hold', 0); c.bath(1, 350.0); c.run(1);
  for (let i = 0; i < 8; i++) {
    c.X.v_reset(); c.told('v_steps', 100);
    rows.push(gauges([0, 1, 2, 3, 4].map((q) => c.X.v_sum(q)), 100, side, tall));
  }
  const w = rows.map((q) => q.walls), o = rows.map((q) => q.molecules), joint = Math.hypot(sem(w), sem(o));
  say(Math.abs(mean(w) - mean(o)) <= 3.0 * joint, 'S6 the book, a full box', `600 molecules at 1.00 g/cm3 and 350 K `
    + `under the spread, 4 ps: the walls ${mean(w).toFixed(1)} ± ${sem(w).toFixed(1)} MPa, the molecules `
    + `${mean(o).toFixed(1)} ± ${sem(o).toFixed(1)} MPa, within three joint errors`);
}
async function refusals() {
  const one = await unit('W2:420', join(scratch, 'one'), ['--scale', '0.05', '--steps', '16', '--spread',
    '0.0009,0.02,0.008,0.012']);
  say(one.code !== 0 && /one width for all is refused/.test(one.text), 'H1 one width in a slab', 'a slab under one '
    + `width a kind for all is refused by the host${one.code === 0 ? ': it was taken' : ''}`);
}

// ---- S8: the cost -------------------------------------------------------------------------------------------------
function cost() {
  const [a, b] = [five(join(here, 'kernel_s5s.wasm'), 'classical'), five(PASS, 'spread')];
  say(b <= 2.2 * a, 'S8 the cost', `a step of 600 molecules under the spread on the pass's module, ${b.toFixed(1)} ms, `
    + `is ${(b / a).toFixed(2)} of kernel_s5s.wasm's, ${a.toFixed(1)} ms, at most 2.2; the median of five processes each`);
}

if (wanted('E0')) bits();
if (['S1', 'S2', 'S7'].some(wanted)) springTests();
if (wanted('S3')) oneFunction();
if (wanted('S4')) { zero(); await zeroUnit(); }
if (wanted('S4g')) fork();
if (wanted('S5') || wanted('S6')) {
  const R = await program();
  // a unit that the host refuses is a line that fails
  for (const [t, f] of [['S5', thin], ['S6', book]]) {
    if (!wanted(t)) continue;
    try { await f(R); } catch (e) { say(false, t, `the host refused: ${e.message}`); }
  }
}
if (wanted('H1')) await refusals();
if (wanted('S8') && !argv.includes('--no-cost')) cost();
fs.rmSync(scratch, { recursive: true, force: true });
console.log(bad ? `gate5e: ${bad} lines fail` : 'gate5e: green');
process.exit(bad ? 1 : 0);
