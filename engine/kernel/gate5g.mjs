// The gate of the spread walk (briefs/SPREAD.md, part 5, T0 to T6, and N0 to N6 of the baths' noise).
// usage: node gate5g.mjs [kernel_s5g.wasm] [--no-cost] [--no-walks] [--older kernel_s5s.wasm] [--second FILE]
//          [--logs] [--walks5 DIR] [--draw middle|end]
//   --no-cost leaves T6 and N5 unread; --no-walks leaves T3's walks and the long walks' logs unread, and T3 reads
//   its sums alone (the planted faults' runs); --older names the module whose walk T1 and T6 hold this one to.
//   --second names a module of the second edition, which N5 times beside this one at rates of zero. --logs reads
//   N3 and N4 from the long walks' logs under --no-walks too. --walks5 names the folder of N3's walks at 5 fs in the
//   place of s5g_runs/walks (the planted fault of N3). --draw end has N6 read the spring with the draw at the
//   step's end (the planted fault of N6).
// The referee's own test comes first (cargo test --release -p holon-kernel-ref --test kernel5g_ref).
// T0 repeats the pins' calls (scripts5g.mjs) and forms the draws again in whole numbers. T1 to T5 hold the module to
// this file's own arithmetic: the older module's walk, the slope of the spread potential, a spring's closed forms,
// the wells' exact states (wells5g.mjs), a published water's formula (map5g.mjs), and the walks' logs in
// s5g_runs/walks (walk5g.mjs). A test that traps is red and the tests after it still run.
// N0 holds the second edition's records at rates of zero. N1 repeats the script of the noise and forms the baths'
// draws again in whole numbers. N2 reads the heats and the velocities' fourth moments under the noise in this
// file's own arithmetic. N3 and N4 read the control's walks in s5g_runs/. N5 times a step under the noise.
// N6 reads one spring under the step's linear map, with no module.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as Q from './map5g.mjs';
import * as S from './scripts5g.mjs';
import * as C from './step_time5g.mjs';
import * as K from './walk5g.mjs';
import * as W from './wells5g.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const oi = args.indexOf('--older'), olderPath = resolve(oi < 0 ? join(here, 'kernel_s5s.wasm') : args[oi + 1]);
const wasmPath = resolve(args.find((a, i) => !a.startsWith('--')
  && !['--older', '--second', '--walks5', '--draw'].includes(args[i - 1]))
  ?? join(here, 'kernel_s5g.wasm'));
const COST = !args.includes('--no-cost'), WALKS = !args.includes('--no-walks');
const LOGS = WALKS || args.includes('--logs'), named = (f) => (args.includes(f) ? args[args.indexOf(f) + 1] : null);
const secondPath = named('--second'), walks5 = resolve(named('--walks5') ?? join(here, 's5g_runs', 'walks'));
const NAMES = { T0: 'bits', T1: 'zero', T2: 'a spring', T3: 'the wells', T4: 'a published ice', T5: 'the heats',
  T6: 'the cost', N0: 'the second edition', N1: 'the noise by bits', N2: 'the noise\'s heats',
  N3: 'the control', N4: 'the control\'s heats', N5: 'the noise\'s cost', N6: 'the noise\'s spring' };
const GATES = Object.keys(NAMES), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const sha = (f) => createHash('sha256').update(readFileSync(join(here, f))).digest('hex');
if (!existsSync(wasmPath)) { console.log(`gate5g: ${wasmPath} is absent`); process.exit(1); }
const mod = new WebAssembly.Module(readFileSync(wasmPath)), older = new WebAssembly.Module(readFileSync(olderPath));

// ---- the words the tests share ------------------------------------------------------------------------------------
const KB = 0.0083144626, ACCEL = 100.0, ROOT3 = Math.sqrt(3.0);   // kJ/mol/K; a push on a mass
const sum = (v) => v.reduce((a, b) => a + b, 0.0), mean = (v) => sum(v) / v.length, sci = (x) => x.toExponential(1);
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]), less = (a, b) => a.map((x, i) => x - b[i]);
const over = (a, b) => [0, 1, 2].map((i) => (a[(i + 1) % 3] * b[(i + 2) % 3]) - (a[(i + 2) % 3] * b[(i + 1) % 3]));
const size = (a) => Math.sqrt(dot(a, a));
// a molecule's three sites of nine doubles a molecule, its masses, and its centre
const sites = (r, q) => [0, 1, 2].map((s) => [0, 1, 2].map((x) => r[(9 * q) + (3 * s) + x]));
const masses = (m) => [0, 1, 2].map((s) => m.d.getFloat64(0x1E8F900 + 32 + (8 * s), true));
const centre = (p, w) => [0, 1, 2].map((x) => ((w[0] * p[0][x]) + (w[1] * p[1][x]) + (w[2] * p[2][x])) / sum(w));
// 120 waters of law 7 in the scripts' box, a bath at 300 K
const liquid = (module, steps = 0) => {
  const m = S.column(S.seven(module), 1, 300.0);
  if (steps) S.need(m.X.k_steps(steps) === 0, 'k_steps', m);
  return m;
};
const same = (a, b, at, n) => Buffer.from(a.u8.buffer, at, n).equals(Buffer.from(b.u8.buffer, at, n));

// ---- T0: bits -----------------------------------------------------------------------------------------------------
let records = 0;
if (!S.pins) want('T0', false, 'pins5g.json is absent');
else test('T0', () => {
  want('T0', S.pins.fields.join() === S.FIELDS.join(), `the pins name the fields ${S.pins.fields}`);
  const mine = S.hashes(mod), h64 = (x) => `0x${x.toString(16).padStart(16, '0')}`;
  for (const [n, h] of Object.entries(S.pins.hashes)) {
    want('T0', BigInt(h) === mine[n], `the hash ${n} is ${h64(mine[n])}, the pins' ${h}`);
  }
  for (const nm of S.NAMES) test('T0', () => {
    const { recs } = S.run(mod, nm, S.pins.hashes), apart = S.apart(nm, recs);
    want('T0', apart === null, apart);
    records += recs.length;
  });
  read('T0', `${records} records of ${S.NAMES.length} scripts`);
});
// a draw by its key, in whole numbers of 64 bits
const M64 = (1n << 64n) - 1n;
const mix = (x) => {
  let z = x & M64;
  z ^= z >> 30n; z = (z * 0xBF58476D1CE4E5B9n) & M64;
  z ^= z >> 27n; z = (z * 0x94D049BB133111EBn) & M64;
  return z ^ (z >> 31n);
};
const wordOf = (seed, step, molecule, motion) => {
  const ofStep = mix(BigInt(seed >>> 0) + ((0x9E3779B97F4A7C15n * BigInt.asUintN(64, BigInt(step) + 1n)) & M64));
  return mix(ofStep ^ ((0xD1B54A32D192ED03n * BigInt((6 * molecule) + motion + 1)) & M64));
};
const THREE = [-ROOT3, ROOT3, 0.0, 0.0, 0.0, 0.0];
const drawOf = (kind, w) => (kind === 1 ? (w >> 63n === 0n ? 1.0 : -1.0) : THREE[w % 6n]);
test('T0', () => {
  const STEPS = [0, 1, 16, -1, 2147483647, 123456, -2147483648, 77];
  for (const [kind, seed] of [[1, 20260], [2, -5]]) {
    const m = S.column(S.free(mod), 5, 240.0, { head: 1.0e6, hold: 0 }), { X } = m, n = X.m_n();
    S.need(X.g_start(kind, seed) === n, 'g_start', m);
    let off = 0;
    for (let i = 0; i < 4096; i++) {
      const key = [(STEPS[i % 8] + (i >> 9)) | 0, (i * 7) % n, i % 6];   // a step is 32 bits with a sign
      if (!Object.is(X.g_draw(...key), drawOf(kind, wordOf(seed, ...key)))) off++;
    }
    want('T0', off === 0, `${off} of 4,096 draws of kind ${kind} are not their keys'`);
    // 100 steps of 600 molecules: each value's count against its share
    const counts = new Map(), at = X.g_base() + S.DRAW;
    for (let step = 0; step < 100; step++) {
      S.need(X.g_fill(step, n) === n, 'g_fill', m);
      const c = new Float64Array(m.u8.buffer, at, 6 * n);
      for (const x of c) counts.set(x, (counts.get(x) ?? 0) + 1);
      if (step === 0) {
        const bad = Array.from(c).findIndex((x, i) => !Object.is(x, drawOf(kind, wordOf(seed, 0, Math.floor(i / 6),
          i % 6))));
        want('T0', bad < 0, `g_fill's draw ${bad} of kind ${kind} is not its key's`);
      }
    }
    const all = 600 * n;
    const shares = kind === 1 ? [[1.0, 0.5], [-1.0, 0.5]] : [[-ROOT3, 1 / 6], [0.0, 2 / 3], [ROOT3, 1 / 6]];
    want('T0', counts.size === shares.length, `kind ${kind} draws ${counts.size} values`);
    const errors = shares.map(([x, p]) => ((counts.get(x) ?? 0) - (all * p)) / Math.sqrt(all * p * (1.0 - p)));
    want('T0', errors.every((e) => Math.abs(e) <= 3.0), `kind ${kind}: a value's count stands `
      + `${errors.map((e) => e.toFixed(1))} errors from its share`);
    read('T0', `4,096 draws of ${kind === 1 ? 'coins' : 'three values'} by whole numbers, and of ${all} each `
      + `value's count within ${Math.max(...errors.map(Math.abs)).toFixed(1)} errors of its share`);
  }
});
test('T0', () => {
  const names = (x) => WebAssembly.Module.exports(x).map((e) => e.name), got = names(mod);
  const all = ['start', 'mode', 'widths', 'own', 'baths', 'noise', 'every', 'spring', 'fill', 'draw', 'wide', 'width',
    'side', 'read', 'digest', 'base', 'refusals', 'why'];
  const lost = [...names(older), ...all.map((x) => `g_${x}`)].filter((x) => !got.includes(x));
  want('T0', lost.length === 0, `the module does not export ${lost.join(', ')}`);
  want('T0', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const { memory } = S.fresh(mod).X, pages = memory.buffer.byteLength / 65536;
  let grew = true;
  try { memory.grow(1); } catch { grew = false; }
  want('T0', !grew && pages === S.PAGES, `the memory holds ${pages} pages${grew ? ' and grows' : ''}`);
  want('T0', S.fresh(mod).X.g_base() === S.FIRST * 65536, 'the spread\'s region is not the first page past S5s');
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('T0', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  // the older tiers' files and this tier's stand as their lists have them
  const mineToo = resolve(wasmPath) === join(here, 'kernel_s5g.wasm');
  for (const l of ['pins5s.sha256', 'pins5n.sha256', 'pins5g.sha256']) {
    if (!existsSync(join(here, l))) { want('T0', false, `${l} is absent`); continue; }
    for (const line of readFileSync(join(here, l), 'utf8').trim().split('\n')) {
      const [is, f] = line.trim().split(/\s+/);
      if (l === 'pins5g.sha256' && !mineToo && (f === 'kernel_s5g.wasm' || f.startsWith('src_s5g/'))) continue;
      want('T0', existsSync(join(here, f)) && sha(f) === is, `${f} is not the bytes that ${l} lists`);
    }
  }
  read('T0', `${got.length} exports, no import, ${pages} pages`);
});

// ---- T1: zero, and the slope --------------------------------------------------------------------------------------
// two instances of 120 waters, the older module's and this one's with widths of zero
test('T1', () => {
  const walks = (mode, beat, steps) => {
    const [a, b] = [liquid(older), liquid(mod)], n = a.X.m_n();
    S.spread(b, { kind: 1, seed: 12345, widths: [0, 0, 0, 0], hold: 0.0, every: 4, mode });
    S.need(b.X.g_baths(0, 0.0) === 0, 'g_baths', b);
    if (beat) for (const m of [a, b]) S.need(m.X.o_beat(0.0025, 4, 2) === 0, 'o_beat', m);
    let apart = 0;
    for (let s = 0; s < steps; s++) {
      for (const m of [a, b]) S.need((beat ? m.X.o_beats(1) : m.X.k_steps(1)) === 0, 'a step', m);
      const bytes = [S.R5, S.V5, S.F5].every((p) => same(a, b, p, 72 * n));
      const words = ['m_e_pot', 'm_e_kin', 'm_steps', 'm_state_digest'].every((f) => Object.is(a.X[f](), b.X[f]()));
      if (!bytes || !words) apart++;
    }
    want('T1', apart === 0, `mode ${mode}${beat ? ' on a beat of 4' : ''}: ${apart} of ${steps} steps part from the `
      + 'older module\'s');
    return b.X.g_read(S.READ.looks);
  };
  const looks = [walks(1, false, 40), walks(1, true, 40), walks(2, false, 40), walks(0, false, 40)];
  want('T1', looks[0] === 10 && looks[2] === 10 && looks[3] === 0, `the gap is read ${looks} times`);
  // the four baths at widths of zero move the walk: they are no part of the older walk
  read('T1', '120 waters of law 7, widths of zero: the places, the velocities, the pushes, both energies and the '
    + 'digest are the older module\'s by bits at each of 40 steps on every look, of 40 beats of 4 steps, of 40 '
    + 'steps with the sides read, and of 40 with the spread off');
});
// the push and the moment on a molecule are the slope of the spread potential, by places 1e-4 apart
test('T1', () => {
  for (const kind of [1, 2]) {
    const m = liquid(mod, 200), { X } = m, n = X.m_n(), w = masses(m), H = 1e-4, DT = 0.0025;
    S.spread(m, { kind, seed: 77, widths: 'free', kelvin: 300.0, hold: 1.0, every: 0, mode: 1 });
    S.need(X.k_steps(40) === 0, 'k_steps', m);
    const pass = () => { S.need(X.o_beat(DT, 1, 1) === 0, 'o_beat', m); return X.m_e_pot(); };
    const r0 = S.nine(m, S.R5), e0 = pass(), f0 = S.nine(m, S.F5);
    let worst = 0.0, most = 0.0;
    for (const q of [0, 57, 119]) {
      const p = sites(r0, q), c = centre(p, w), arms = p.map((x) => less(x, c)), f = sites(f0, q);
      const push = [0, 1, 2].map((x) => f[0][x] + f[1][x] + f[2][x]);
      const moment = arms.map((d, s) => over(d, f[s])).reduce((u, v) => u.map((x, i) => x + v[i]));
      for (let axis = 0; axis < 3; axis++) {
        const moved = (place) => { const r = Float64Array.from(r0); place(r); S.lay(m, S.R5, r); return pass(); };
        const travel = [-H, H].map((h) => moved((r) => {
          for (let s = 0; s < 3; s++) r[(9 * q) + (3 * s) + axis] += h;
        }));
        const unit = [0, 1, 2].map((x) => (x === axis ? 1.0 : 0.0));
        const turn = [-H, H].map((h) => moved((r) => arms.forEach((d, s) => {
          const kd = over(unit, d), kk = unit.map((x) => x * dot(unit, d)), [cos, sin] = [Math.cos(h), Math.sin(h)];
          for (let x = 0; x < 3; x++) {
            r[(9 * q) + (3 * s) + x] = c[x] + (d[x] * cos) + (kd[x] * sin) + (kk[x] * (1 - cos));
          }
        })));
        worst = Math.max(worst, Math.abs((-(travel[1] - travel[0]) / (2 * H)) - push[axis]),
          Math.abs((-(turn[1] - turn[0]) / (2 * H)) - moment[axis]));
        most = Math.max(most, Math.abs(push[axis]), Math.abs(moment[axis]));
      }
    }
    S.lay(m, S.R5, r0);
    want('T1', Object.is(pass(), e0), 'a pass made again at one step is another pass');
    want('T1', worst <= 1e-5 * most, `kind ${kind}: a push or a moment stands ${sci(worst)} from the slope, the `
      + `largest ${most.toFixed(1)} kJ/mol/angstrom`);
    read('T1', `the pushes and the moments on three molecules are the slope of the spread potential within `
      + `${sci(worst / most)} of the largest, by ${kind === 1 ? 'coins' : 'three values'}`);
  }
});

// ---- T2: a spring -------------------------------------------------------------------------------------------------
// 120 waters free of each other, each centre in its own spring at 240 K. Each of the 360 ways begins with kT in it,
// the phases spread evenly, so that the means are a spring's own with no draw's scatter. The spread of the place is
// read from the two sides that the kernel lays, the potential from the walk, and V_s - V from the third look. Under
// the classical walk the potential is the middle's, 3 kT / 2, and the molecule's own width is read at the looks
test('T2', () => {
  const T = 240.0, kt = KB * T, DT = 0.0025, said = [];
  const FORMS = ['a given width', 'the molecule\'s own width', 'its own width under the classical walk'];
  for (const x of [1.0, 3.0, 5.0]) for (const form of FORMS) {
    const own = form !== FORMS[0], mode = form === FORMS[2] ? 2 : 1;
    const m = S.column(S.free(mod), 1, T, { head: 1.0e6, hold: 0 }), { X } = m, n = X.m_n();
    S.need(X.o_beat(DT, 1, 1) === 0, 'o_beat', m);
    S.need(X.g_start(1, 11) === n, 'g_start', m);
    const hbar = X.g_read(S.READ.action), M = X.g_read(S.READ.mass), omega = (x * kt) / hbar, f = 0.5 * x;
    const spring = (M * omega * omega) / ACCEL, amp = Math.sqrt((2.0 * kt) / spring);
    S.need(X.g_spring(spring) === 0, 'g_spring', m);
    const r = S.nine(m, S.R5), v = new Float64Array(9 * n), turn = Math.acos(1.0 - (0.5 * ((omega * DT) ** 2)));
    for (let q = 0; q < n; q++) for (let a = 0; a < 3; a++) {
      const phase = (2.0 * Math.PI * ((3 * q) + a + 0.5)) / (3 * n);
      for (let s = 0; s < 3; s++) {
        r[(9 * q) + (3 * s) + a] += amp * Math.cos(phase);
        v[(9 * q) + (3 * s) + a] = (amp * (Math.cos(phase) - Math.cos(phase - turn))) / DT;
      }
    }
    S.lay(m, S.R5, r); S.lay(m, S.V5, v);
    if (own) S.need(X.g_own(1, T, 100.0) === 0, 'g_own', m);
    else S.need(X.g_widths(X.g_wide(spring, M, T), 0.0, 0.0, 0.0) === 0, 'g_widths', m);
    S.need(X.g_baths(1, 0.0) === 0 && X.g_every(4) === 0 && X.g_mode(mode) === 0 && X.o_beat(DT, 1, 1) === 0,
      'the spread', m);
    const homes = S.region(m, S.HOME, 3), w = masses(m);
    let wide = 0.0, pot = 0.0, heat = 0.0, count = 0;
    S.need(X.k_steps(100) === 0, 'k_steps', m);
    const [looks, gaps] = [X.g_read(S.READ.looks), X.g_read(S.READ.gap)];
    for (let step = 0; step < 400; step++) {
      S.need(X.k_steps(1) === 0, 'k_steps', m);
      pot += X.m_e_pot() / n; heat += X.g_read(S.READ.heats[0]); count++;
      for (const sg of [1, -1]) {
        S.need(X.g_side(sg, 1.0) === n, 'g_side', m);
        const side = S.region(m, S.SIDE, 9);
        for (let q = 0; q < n; q++) {
          const d = less(centre(sites(side, q), w), [0, 1, 2].map((a) => homes[(3 * q) + a]));
          wide += dot(d, d) / (2 * n);
        }
      }
    }
    const coth = 1.0 / Math.tanh(f), width = (kt / spring) * ((f * coth) - 1.0);
    const closed = [((3.0 * hbar * ACCEL) / (2.0 * M * omega)) * coth,
      mode === 1 ? 0.75 * hbar * omega * coth : 1.5 * kt, 1.5 * spring * width];
    const got = [wide / count, pot / count, (X.g_read(S.READ.gap) - gaps) / ((X.g_read(S.READ.looks) - looks) * n)];
    const off = got.map((g, i) => (g / closed[i]) - 1.0);
    want('T2', off.every((o) => Math.abs(o) <= 0.01), `a quantum of ${x} kT, ${form}: the spread of the place `
      + `${got[0].toFixed(5)} angstrom^2 against ${closed[0].toFixed(5)}, the potential ${got[1].toFixed(4)} kJ/mol `
      + `against ${closed[1].toFixed(4)}, V_s - V ${got[2].toFixed(4)} against ${closed[2].toFixed(4)}`);
    want('T2', Math.abs((heat / count) - T) <= 1.0, `a quantum of ${x} kT: travel's heat `
      + `${(heat / count).toFixed(2)} K`);
    said.push(Math.max(...off.map(Math.abs)));
    if (own) {
      const k = X.g_width(57, 0) ** 2, free = X.g_wide(0.0, M, T), turned = X.g_width(57, 2) ** 2;
      want('T2', Math.abs((k / X.g_wide(spring, M, T)) - 1.0) <= 1e-9, `a molecule's own width squared ${k}`);
      want('T2', Math.abs((turned / X.g_wide(0.0, X.g_read(S.READ.moments[1]), T)) - 1.0) <= 1e-9
        && k < free, 'a turning with no spring does not take the free width');
    }
  }
  read('T2', `120 waters each in its own spring at 240 K, quanta of 1, 3 and 5 kT, by a given width, by the `
    + `molecule's own, and by its own under the classical walk: the spread of the place, the potential and V_s - V `
    + `within ${sci(Math.max(...said))} of the closed forms, the bar 0.01`);
});

// ---- T3: the wells ------------------------------------------------------------------------------------------------
// the kind of draw that the long walks take
let pick = 0;
test('T3', () => {
  const scene = (kind, seed) => {
    const m = S.column(S.free(mod), 5, 240.0, { head: 1.0e6, hold: 0 });
    S.need(m.X.g_start(kind, seed) === 600, 'g_start', m);
    return m;
  };
  const m0 = scene(1, 1), hbar = m0.X.g_read(S.READ.action), wide = (k, amu, t) => m0.X.g_wide(k, amu, t);
  // The states' own check: a stretch and a turning apart, with no wall. The stretch's levels are Morse's closed
  // ones. The turning's are a pendulum's, found here in whole waves, three diagonals, by counting the signs
  const plain = W.well({ D: 60.0, b: 0.0, w4: 0.0 }), kt = KB * 240.0, free = (levels) => {
    const low = Math.min(...levels);
    return low - (kt * Math.log(sum(levels.map((e) => Math.exp(-(e - low) / kt)))));
  };
  const quantum = hbar * Math.sqrt(plain.kR / plain.m[0]), morse = [];
  for (let v = 0; (quantum * (v + 0.5)) < 2.0 * plain.D; v++) {
    morse.push((quantum * (v + 0.5)) - (((quantum * (v + 0.5)) ** 2) / (4.0 * plain.D)) - plain.D);
  }
  const WAVES = 40, turn = plain.k0 / (plain.n ** 2), tt = (hbar * hbar) / (2.0 * plain.m[1]);
  const diagonal = Array.from({ length: (2 * WAVES) + 1 }, (_, i) => (tt * ((plain.n * (i - WAVES)) ** 2)) + turn);
  const under = (x) => {   // the levels under x: the signs of the leading minors' ratios
    let count = 0, ratio = 1.0;
    for (const d of diagonal) {
      ratio = (d - x) - ((0.25 * turn * turn) / (ratio === 0.0 ? 1e-300 : ratio));
      if (ratio < 0.0) count++;
    }
    return count;
  };
  const pendulum = Array.from({ length: 30 }, (_, k) => {
    let [lo, hi] = [0.0, diagonal[0] + turn];
    for (let i = 0; i < 80; i++) { const mid = 0.5 * (lo + hi); if (under(mid) > k) hi = mid; else lo = mid; }
    return 0.5 * (lo + hi);
  });
  const [states, closed] = [W.exactF(plain, 240.0, hbar), free(morse) + free(pendulum)];
  want('T3', Math.abs(states - closed) <= 2e-3, `a stretch and a turning apart: the grid's states read ${states} `
    + `kJ/mol and their own levels ${closed}`);
  read('T3', `the grid's states stand ${sci(Math.abs(states - closed))} kJ/mol from Morse's levels and a pendulum's `
    + 'where the two are apart');
  const none = () => ({ F: [], eF: [], R: [], e: [], sumF: [], sumR: [] }), miss = { 1: none(), 2: none() };
  W.WELLS.forEach((p, i) => {
    const w = W.well(p), T = p.kelvin, ex = W.exact(w, T, hbar), cl = W.classical(w, T, hbar);
    const dF = ex.F - cl.F, dR = ex.R - cl.R;
    for (const kind of [1, 2]) {
      const sp = W.spreadSum(w, T, hbar, kind, wide);
      miss[kind].sumF.push(((sp.F - cl.F) / dF) - 1.0); miss[kind].sumR.push(((sp.R - cl.R) / dR) - 1.0);
      if (!WALKS) continue;
      const m = scene(kind, 100 + i), at = m.X.g_base() + S.DRAW;
      const draws = (step) => {
        S.need(m.X.g_fill(step, 600) === 600, 'g_fill', m);
        return new Float64Array(m.u8.buffer, at, 3600);
      };
      const o = { dt: 0.0025, ps: 30.0, rest: 6.0, seed: 100 + i }, r = W.walked(w, T, sp.s, draws, o);
      // the free energy by the mean of two ends: V_s - V on the classical sum and on the spread walk
      miss[kind].F.push((((0.5 * (sp.gap0 + r.gap)) + sp.adds) / dF) - 1.0);
      miss[kind].eF.push((0.5 * r.gap_err) / dF);
      miss[kind].R.push(((r.R - cl.R) / dR) - 1.0); miss[kind].e.push(r.R_err / dR);
      want('T3', Math.abs(((r.R - cl.R) / dR) - 1.0) <= 0.15, `well ${i + 1}, kind ${kind}: the outward move is `
        + `${((r.R - cl.R) / dR).toFixed(3)} of the exact`);
      want('T3', Math.abs(r.heatR - T) <= 1.0 && Math.abs(r.heatT - T) <= 1.0, `well ${i + 1}, kind ${kind}: the `
        + `heats ${r.heatR.toFixed(1)} and ${r.heatT.toFixed(1)} K`);
      if (kind === 1) {
        // the walk's own check: the classical walk reads the classical sum
        const c = W.walked(w, T, sp.s, draws, { ...o, spread: false });
        want('T3', Math.abs(c.R - cl.R) <= 4.0 * c.R_err && Math.abs(c.gap - sp.gap0) <= 4.0 * c.gap_err,
          `well ${i + 1}: the classical walk's place ${c.R.toFixed(5)} ± ${c.R_err.toFixed(5)} against the sum's `
          + `${cl.R.toFixed(5)}, V_s - V ${c.gap.toFixed(4)} ± ${c.gap_err.toFixed(4)} against `
          + `${sp.gap0.toFixed(4)}`);
      }
    }
  });
  const abs = (v) => mean(v.map(Math.abs)), pc = (v) => v.map((x) => `${x >= 0 ? '+' : ''}${(100 * x).toFixed(1)}`);
  const name = { 1: 'coins', 2: 'three values' };
  for (const k of [1, 2]) {
    read('T3', `${name[k]} with no noise: the free energy added ${pc(miss[k].sumF).join(', ')}% and the outward move `
      + `${pc(miss[k].sumR).join(', ')}% from the exact on the four wells`);
  }
  // the sums bound the walks: a walk that no noise moves stands at them
  want('T3', [1, 2].every((k) => abs(miss[k].sumF) <= 0.08 && abs(miss[k].sumR) <= 0.08), 'a sum stands over 8% off');
  if (!WALKS) {
    pick = abs(miss[2].sumF) < abs(miss[1].sumF) && abs(miss[2].sumR) < abs(miss[1].sumR) ? 2 : 1;
    read('T3', `the walks are left out (--no-walks); by the sums ${name[pick]} stand nearer`);
    return;
  }
  for (const k of [1, 2]) {
    read('T3', `${name[k]} walked: the free energy by two ends ${pc(miss[k].F).join(', ')}%, the outward move `
      + `${miss[k].R.map((x, i) => `${pc([x])} ± ${(100 * miss[k].e[i]).toFixed(1)}`).join(', ')}% from the exact`);
  }
  // three values are kept where both stand nearer the exact by more than two errors on the four wells' mean
  const [gainF, gainR] = [abs(miss[1].F) - abs(miss[2].F), abs(miss[1].R) - abs(miss[2].R)];
  const [errF, errR] = ['eF', 'e'].map((k) => Math.hypot(...miss[1][k], ...miss[2][k]) / 4.0);
  pick = gainF > 2.0 * errF && gainR > 2.0 * errR ? 2 : 1;
  read('T3', `the four wells' mean miss: free energy ${(100 * abs(miss[1].F)).toFixed(2)}% by coins and `
    + `${(100 * abs(miss[2].F)).toFixed(2)}% by three values, apart by ${(gainF / errF).toFixed(0)} errors; outward `
    + `move ${(100 * abs(miss[1].R)).toFixed(2)}% and ${(100 * abs(miss[2].R)).toFixed(2)}%, apart by `
    + `${(gainR / errR).toFixed(1)} errors: ${name[pick]} are kept`);
});

// ---- T4: a published ice ------------------------------------------------------------------------------------------
const FROM = 10.0, groups = K.groupsOf(join(here, 's5g_runs', 'walks'), FROM), LAW7 = 'law 7';
test('T4', () => {
  const r = Q.check();
  want('T4', r.ok, Q.line(r));
  read('T4', `map5g.json's ${r.pairs} pairs are the published formula's within ${sci(r.energy)} hartree`);
});
// A side keeps a molecule's shape, and the stretch carries each molecule whole by its middle's centre. A side's
// sites are the middle's, carried by the width times three draws along the box and turned about the centre by the
// vector of three widths times three draws on the molecule's own axes: x along the two hydrogens, z from the oxygen
// to their middle, y their cross
test('T4', () => {
  const m = liquid(mod, 20), { X } = m, n = X.m_n(), w = masses(m);
  S.spread(m, { kind: 2, seed: 4, widths: 'free', kelvin: 300.0, hold: 1.0, every: 0, mode: 1 });
  const widths = S.freeWidths(m, 300.0);
  S.need(X.k_steps(10) === 0, 'k_steps', m);
  const r = S.nine(m, S.R5), step = Number(X.m_steps()), SX = 1.002, pairs = [[0, 1], [0, 2], [1, 2]];
  const laid = (sg, sx) => { S.need(X.g_side(sg, sx) === n, 'g_side', m); return S.region(m, S.SIDE, 9); };
  const unit = (a) => a.map((x) => x / size(a));
  let shape = 0.0, carried = 0.0, travel = 0.0, turned = 0.0;
  for (const sg of [1, -1, 0]) {
    const [at, wide] = [laid(sg, 1.0), laid(sg, SX)];
    for (let q = 0; q < n; q++) {
      const [p0, p1, p2] = [sites(r, q), sites(at, q), sites(wide, q)], c0 = centre(p0, w), c1 = centre(p1, w);
      for (const [a, b] of pairs) {
        shape = Math.max(shape, Math.abs(size(less(p2[a], p2[b])) - size(less(p0[a], p0[b]))));
      }
      const c2 = centre(p2, w);
      for (let x = 0; x < 3; x++) {
        carried = Math.max(carried, Math.abs((c2[x] - c1[x]) - (x < 2 ? (SX - 1.0) * c0[x] : 0.0)));
        travel = Math.max(travel, Math.abs((c1[x] - c0[x]) - (sg * Math.sqrt(widths[0]) * X.g_draw(step, q, x))));
      }
      // the turn: its vector on the molecule's own axes, and each arm about it by Rodrigues's form
      const ex = unit(less(p0[1], p0[2])), ez = unit(less(p0[1].map((v, x) => 0.5 * (v + p0[2][x])), p0[0]));
      const own = [ex, over(ez, ex), ez];
      const u = own.map((_, k) => sg * Math.sqrt(widths[1 + k]) * X.g_draw(step, q, 3 + k));
      const by = [0, 1, 2].map((x) => (own[0][x] * u[0]) + (own[1][x] * u[1]) + (own[2][x] * u[2])), th = size(by);
      const axis = by.map((x) => (th > 0.0 ? x / th : 0.0));
      for (let a = 0; a < 3; a++) {
        const arm = less(p0[a], c0), side = over(axis, arm), on = dot(axis, arm);
        for (let x = 0; x < 3; x++) {
          const at1 = (arm[x] * Math.cos(th)) + (side[x] * Math.sin(th)) + (axis[x] * on * (1.0 - Math.cos(th)));
          turned = Math.max(turned, Math.abs(p1[a][x] - (c1[x] + at1)));
        }
      }
    }
  }
  want('T4', shape <= 1e-9, `a side's molecule stands ${sci(shape)} angstrom from its shape, the bar 1e-9`);
  want('T4', carried <= 1e-9, `a stretch moves a side's centre ${sci(carried)} angstrom from its middle's carry`);
  want('T4', travel <= 1e-9, `a side's centre stands ${sci(travel)} angstrom from its width times its draw`);
  want('T4', turned <= 1e-9, `a side's sites stand ${sci(turned)} angstrom from the turn by its widths times its `
    + 'draws');
  read('T4', `at a stretch of 0.002 a side's sites keep their shape within ${sci(shape)} angstrom and its centre is `
    + `carried with its middle's within ${sci(carried)}; a side's sites are the turn by the widths times the draws `
    + `on the molecule's own axes within ${sci(turned)} angstrom`);
});
// the walks of the published ice at 240 K, 600 molecules, by coins and the widths of the brief
if (WALKS) test('T4', () => {
  const ice = [...groups].filter(([name, g]) => g && name.startsWith('sq240') && g.mode === 'spread')
    .map(([, g]) => g);
  if (!want('T4', ice.length >= 2, `s5g_runs/walks holds ${ice.length} sides of the published ice's spread walk`)) {
    return;
  }
  const rest = K.atRest(ice), narrow = ice.find((g) => g.side === 22.0), e = narrow ? K.told(narrow, 2) : [NaN, NaN];
  const say = (v, k) => `${v[0].toFixed(k)} ± ${v[1].toFixed(k)}`;
  want('T4', Math.abs(rest.rho[0] - 0.925) <= 0.002, `the published ice reads ${say(rest.rho, 4)} g/cm3 where `
    + 'nothing pushes, the bar 0.925 ± 0.002');
  want('T4', Math.abs(e[0] + 55.03) <= 0.05, `at 22.0 angstrom it reads ${say(e, 3)} kJ/mol, the bar -55.03 ± 0.05`);
  read('T4', `the published ice at 240 K, ${ice[0].n} molecules, ${ice.map((g) => `${g.walks.length} walk of ${g.ps} `
    + `ps at ${g.side}`).join(' and ')} angstrom: ${say(rest.rho, 4)} g/cm3 where nothing pushes, at a side of `
    + `${say(rest.side, 3)} angstrom (the bar 0.925 ± 0.002), and ${say(e, 3)} kJ/mol at 22.0 angstrom (the bar `
    + '-55.03 ± 0.05)');
});

// ---- T5: the heats ------------------------------------------------------------------------------------------------
test('T5', () => {
  const m = liquid(mod), { X } = m, TAU = 0.005;
  S.need(X.o_beat(TAU, 1, 1) === 0 && X.k_steps(200) === 0, 'the start', m);
  S.spread(m, { kind: pick || 1, seed: 5, widths: 'own', kelvin: 300.0, keep: 200, hold: 0.25, every: 20, mode: 1 });
  S.need(X.k_steps(Math.round(2.0 / TAU)) === 0, 'k_steps', m);
  const from = S.marks(m);
  S.need(X.k_steps(Math.round(20.0 / TAU)) === 0, 'k_steps', m);
  const heats = S.heats(m, from);
  want('T5', heats.every((h) => Math.abs(h - 300.0) <= 1.0), `the four heats ${heats.map((h) => h.toFixed(2))} K `
    + 'in a bath of 300 K');
  read('T5', `120 waters of law 7 in a bath of 300 K, ${pick === 2 ? 'three values' : 'coins'}, own widths, 20 ps `
    + `past 2 at a step of 5 fs: travel's heat ${heats[0].toFixed(2)} K and the turnings' `
    + `${heats.slice(1).map((h) => h.toFixed(2)).join(', ')} K, the bar 1 K`);
});
// the same on every long walk, and each of law 7's by the kind of draw that T3 keeps
if (WALKS) test('T5', () => {
  const ended = [...groups].filter(([, g]) => g);
  const open = [...groups].filter(([, g]) => !g).map(([name]) => name.trim());
  want('T5', open.length === 0, `${open.join(', ')} of s5g_runs/walks has not ended`);
  let most = 0.0;
  for (const [name, g] of ended) {
    const off = [5, 6, 7, 8].map((c) => K.told(g, c)[0] - g.kelvin);
    most = Math.max(most, ...off.map(Math.abs));
    want('T5', off.every((x) => Math.abs(x) <= 1.0), `${name}: the four heats stand `
      + `${off.map((x) => x.toFixed(2))} K from the bath`);
  }
  const text = (name) => readFileSync(join(here, 's5g_runs', 'walks', name), 'utf8').split('\n')[0];
  const seven = [...groups].filter(([, g]) => g && g.law === LAW7).map(([name]) => name);
  const kinds = new Set(seven.map((name) => (/, (coins|three values), /.exec(text(`${name}_1.txt`)) ?? [])[1]));
  if (seven.length) {
    want('T5', kinds.size === 1 && kinds.has(pick === 2 ? 'three values' : 'coins'), `law 7's walks are by `
      + `${[...kinds].join(' and ')}, and T3 keeps ${pick === 2 ? 'three values' : 'coins'}`);
  }
  read('T5', `${ended.length} groups of long walks past ${FROM} ps: every kind's mean heat within `
    + `${most.toFixed(2)} K of its bath`);
});

// ---- T6: the cost -------------------------------------------------------------------------------------------------
let cost = 'not read (--no-cost)';
if (COST) test('T6', () => {
  const c = C.costs(wasmPath, olderPath, pick || 1);
  want('T6', c.ratio <= C.BAR, `a step of the spread walk costs ${c.ratio.toFixed(2)} of the older module's, the bar `
    + `${C.BAR}`);
  cost = C.costLine(c);
  read('T6', `a step of the spread walk with a third look at every 20th step is within ${C.BAR} of the older `
    + 'module\'s, 600 molecules, the median of five processes');
});
else read('T6', 'not read (--no-cost)');

// ---- N0 to N6: the baths' noise (water_runs/notes/BATHS2.md, B8'') ------------------------------------------------
// N0: the second edition's six scripts, by the digest of their calls and records, and this module on them
const SECOND = 'bf995d56d453ddbb753b3483a0569cecf3054d19b8dc9e760ad9b3f03aea2f25', SIX = 288;
if (!S.pins) want('N0', false, 'pins5g.json is absent');
else test('N0', () => {
  const six = S.NAMES.slice(0, 6), text = JSON.stringify(six.map((n) => [n, S.pins.calls[n], S.pins.scripts[n]]));
  want('N0', createHash('sha256').update(text).digest('hex') === SECOND, 'the pins of the first six scripts are '
    + 'not the second edition\'s');
  let n = 0;
  for (const nm of six) {
    const { recs } = S.run(mod, nm, S.pins.hashes), apart = S.apart(nm, recs);
    want('N0', apart === null, apart);
    n += recs.length;
  }
  want('N0', n === SIX, `${n} records, the second edition's ${SIX}`);
  read('N0', `the second edition's ${n} records of six scripts by bits, the rates of the noise at zero`);
});
// N1: the script of the noise, and the baths' draws by their keys in whole numbers
const bathWord = (seed, step, molecule, motion) => {
  const ofStep = mix(BigInt(seed >>> 0) + ((0x9E3779B97F4A7C15n * BigInt.asUintN(64, BigInt(step) + 1n)) & M64));
  return mix(ofStep ^ ((0xD1B54A32D192ED03n * ((1n << 32n) | BigInt((6 * molecule) + motion + 1))) & M64));
};
const TRIAL = [0.000908, 0.02083, 0.00776, 0.01161];
if (!S.pins?.calls.noise) want('N1', false, 'pins5g.json holds no script of the noise');
else test('N1', () => {
  const { recs } = S.run(mod, 'noise', S.pins.hashes), apart = S.apart('noise', recs);
  want('N1', apart === null, apart);
  let off = 0, moved = 0, drift = 0.0;
  for (const [kind, seed, hold] of [[1, 31, 1], [2, -77, 1], [1, 5, 0]]) {
    const pair = [C.RATES, [0, 0]].map((bath) => {
      const m = S.column(S.seven(mod), 1, 300.0, { hold });
      S.spread(m, { kind, seed, widths: TRIAL, hold: 0.25, every: 4, mode: 1, bath });
      S.need(m.X.k_steps(3) === 0, 'k_steps', m);
      return m;
    });
    const [m, still] = pair, n = m.X.m_n(), step = m.X.m_steps(), z = S.region(m, S.NOISE, 6);
    // a bath's draw is one of three values by its key, and travel's lose their mean where the drift is held
    const raw = Array.from({ length: 6 * n }, (_, i) => drawOf(2, bathWord(seed, step, Math.floor(i / 6),
      6 + (i % 6))));
    for (let x = 0; x < 3 && hold; x++) {
      let sumOf = 0.0;
      for (let q = 0; q < n; q++) sumOf += raw[(6 * q) + x];
      const off0 = sumOf / n;
      for (let q = 0; q < n; q++) raw[(6 * q) + x] -= off0;
      drift = Math.max(drift, Math.abs(sum(Array.from({ length: n }, (_, q) => z[(6 * q) + x]))));
    }
    off += raw.filter((x, i) => !Object.is(x, z[i])).length;
    // no draw of the sides moves: the sides' draws are those of the walk with rates of zero
    const [a, b] = [S.region(m, S.DRAW, 6), S.region(still, S.DRAW, 6)];
    moved += Array.from(a).filter((x, i) => !Object.is(x, b[i]) || !Object.is(x, drawOf(kind, wordOf(seed,
      Number(step), Math.floor(i / 6), i % 6)))).length;
    want('N1', S.region(still, S.NOISE, 6).every((x) => x === 0.0), 'a walk with rates of zero draws for its '
      + 'baths');
  }
  want('N1', off === 0, `${off} of the baths' draws are not their keys'`);
  want('N1', moved === 0, `${moved} of the sides' draws move under the baths' noise`);
  want('N1', drift <= 1e-9, `travel's draws sum to ${sci(drift)} over the molecules where the drift is held`);
  read('N1', `${recs.length} records of the script noise by bits; 2,160 of the baths' draws are their keys' in `
    + `whole numbers, travel's sum to ${sci(drift)} where the drift is held, and no draw of the sides moves`);
});
// a molecule's travel and its turnings about its own axes from its sites' places and velocities, in this file's
// arithmetic: [Vx, Vy, Vz, wx, wy, wz]
const motionOf = (p, v, w, inertia) => {
  const c = centre(p, w), vc = centre(v, w), unit = (a) => a.map((x) => x / size(a));
  const ex = unit(less(p[1], p[2])), ez = unit(less(p[1].map((x, i) => 0.5 * (x + p[2][i])), p[0]));
  const own = [ex, over(ez, ex), ez], l = [0, 0, 0];
  for (let a = 0; a < 3; a++) over(less(p[a], c), less(v[a], vc)).forEach((x, i) => { l[i] += w[a] * x; });
  return [...vc, ...own.map((e, k) => dot(l, e) / inertia[k])];
};
// N2: 120 waters of law 7 at 300 K under the noise alone: widths of zero and no steer
test('N2', () => {
  const m = liquid(mod), { X } = m, TAU = 0.005, n = X.m_n(), BLOCKS = 10, EACH = 40, GAP = 10;
  S.need(X.o_beat(TAU, 1, 1) === 0 && X.k_steps(200) === 0, 'the start', m);
  S.spread(m, { kind: 1, seed: 9, widths: [0, 0, 0, 0], hold: 0.0, every: 0, mode: 1, bath: C.RATES });
  S.need(X.k_steps(Math.round(2.0 / TAU)) === 0, 'k_steps', m);
  const from = S.marks(m), w = masses(m), inertia = S.READ.moments.map((k) => X.g_read(k));
  const ratios = [[], [], [], []];
  for (let b = 0; b < BLOCKS; b++) {
    const s2 = [0, 0, 0, 0], s4 = [0, 0, 0, 0], count = [0, 0, 0, 0];
    for (let i = 0; i < EACH; i++) {
      S.need(X.k_steps(GAP) === 0, 'k_steps', m);
      const [r, v] = [S.nine(m, S.R5), S.nine(m, S.V5)];
      for (let q = 0; q < n; q++) {
        motionOf(sites(r, q), sites(v, q), w, inertia).forEach((x, j) => {
          const k = j < 3 ? 0 : j - 2;
          s2[k] += x * x; s4[k] += x ** 4; count[k]++;
        });
      }
    }
    ratios.forEach((list, k) => list.push((s4[k] / count[k]) / ((s2[k] / count[k]) ** 2)));
  }
  const heats = S.heats(m, from), sem = (v) => Math.sqrt(sum(v.map((x) => (x - mean(v)) ** 2)) / (v.length
    * (v.length - 1)));
  const fourth = ratios.map((v) => [mean(v), sem(v)]);
  const told = `120 waters of law 7 at 300 K, widths of zero, rates of ${C.RATES.join(' and ')} a ps, no steer, 20 `
    + `ps past 2 at a step of 5 fs: the heats ${heats.map((h) => h.toFixed(2)).join(', ')} K (the bar 1.5 K of 300 `
    + `K); the fourth moments over the squared seconds ${fourth.map(([x, e]) => `${x.toFixed(3)} ± ${e.toFixed(3)}`)
      .join(', ')} (the bar 3 within 3 errors, by ten blocks of 2 ps)`;
  want('N2', heats.every((h) => Math.abs(h - 300.0) <= 1.5) && fourth.every(([x, e]) => Math.abs(x - 3.0)
    <= 3.0 * e), told);
  read('N2', told);
});
// N3: the control, the published ice at 240 K: at 5 fs, at 2.5 fs, and at 5 fs with the rates doubled
const N3 = [['at 5 fs', walks5, 5.0], ['at 2.5 fs', join(here, 's5g_runs', 'n3_half'), 2.5],
  ['at 5 fs with rates of 20 and 80 a ps', join(here, 's5g_runs', 'n3_double'), 5.0]];
const head = (dir, name) => readFileSync(join(dir, `${name}_1.txt`), 'utf8').split('\n')[0];
const control = () => N3.map(([what, dir, fs]) => {
  const all = [...K.groupsOf(dir, FROM)];
  const ice = all.filter(([name, g]) => g && name.startsWith('sq240') && g.mode === 'spread');
  const first = ice.length ? head(dir, ice[0][0]) : '';
  const rates = (/noise (\S+) and (\S+) a ps/.exec(first) ?? []).slice(1).join(' and ');
  const steps = ice.every(([name]) => head(dir, name).includes(`, ${fs.toFixed(1)} fs, coins, `));
  return { what, dir, all, ice: ice.map(([, g]) => g), rates, steps };
});
if (LOGS) test('N3', () => {
  const sets = control(), say = (v, k) => `${v[0].toFixed(k)} ± ${v[1].toFixed(k)}`;
  for (const s of sets) {
    want('N3', s.ice.length >= (s === sets[0] ? 2 : 1) && s.ice.some((g) => g.side === 22.0) && s.steps,
      `${s.dir} holds ${s.ice.length} sides of the control ${s.what}`);
  }
  if ('N3' in fails) return;
  const rest = K.atRest(sets[0].ice), at = sets.map((s) => s.ice.find((g) => g.side === 22.0));
  const [rho, e] = [1, 2].map((c) => at.map((g) => K.told(g, c)));
  want('N3', Math.abs(rest.rho[0] - 0.925) <= 0.002, `the control reads ${say(rest.rho, 4)} g/cm3 where nothing `
    + 'pushes at 5 fs, the bar 0.925 ± 0.002');
  want('N3', Math.abs(rho[0][0] - 0.9301) <= 0.0020, `at 22.0 angstrom the control reads ${say(rho[0], 4)} g/cm3 at `
    + '5 fs, the bar 0.9301 ± 0.0020');
  want('N3', Math.abs(e[0][0] + 54.90) <= 0.05, `at 22.0 angstrom the control reads ${say(e[0], 3)} kJ/mol at 5 fs, `
    + 'the bar -54.90 ± 0.05');
  for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) {
    for (const [v, unit, k] of [[rho, 'g/cm3', 4], [e, 'kJ/mol', 3]]) {
      const [d, joint] = [v[i][0] - v[j][0], Math.hypot(v[i][1], v[j][1])];
      want('N3', Math.abs(d) <= 2.0 * joint, `the control ${sets[i].what} and ${sets[j].what} stand `
        + `${d.toFixed(k)} ${unit} apart, ${(Math.abs(d) / joint).toFixed(1)} joint errors, the bar 2`);
    }
  }
  read('N3', `${say(rest.rho, 4)} g/cm3 where nothing pushes at 5 fs, at a side of ${say(rest.side, 3)} angstrom; at `
    + `22.0 angstrom ${sets.map((s, i) => `${s.what} (the noise ${s.rates} a ps) ${say(rho[i], 4)} g/cm3 and `
      + `${say(e[i], 3)} kJ/mol`).join('; ')}; the bars 0.925 ± 0.002 and 0.9301 ± 0.0020 g/cm3 and -54.90 ± 0.05 `
    + 'kJ/mol at 5 fs, and two joint errors pair by pair');
});
else read('N3', 'not read (--no-walks)');
// N4: the heats under the noise and the steer: the gate's own walk, and every walk of N3
test('N4', () => {
  const m = liquid(mod), { X } = m, TAU = 0.005;
  S.need(X.o_beat(TAU, 1, 1) === 0 && X.k_steps(200) === 0, 'the start', m);
  S.spread(m, { kind: 1, seed: 5, widths: 'own', kelvin: 300.0, keep: 200, hold: 0.25, every: 20, mode: 1,
    bath: C.RATES });
  S.need(X.k_steps(Math.round(2.0 / TAU)) === 0, 'k_steps', m);
  const from = S.marks(m);
  S.need(X.k_steps(Math.round(20.0 / TAU)) === 0, 'k_steps', m);
  const heats = S.heats(m, from);
  want('N4', heats.every((h) => Math.abs(h - 300.0) <= 1.0), `the four heats ${heats.map((h) => h.toFixed(2))} K `
    + 'under the noise and the steer in a bath of 300 K');
  read('N4', `120 waters of law 7 at 300 K, own widths, the noise and a hold of 0.25 ps, 20 ps past 2: the heats `
    + `${heats.map((h) => h.toFixed(2)).join(', ')} K, the bar 1 K`);
});
if (LOGS) test('N4', () => {
  let most = 0.0, walks = 0;
  for (const s of control()) {
    for (const [name, g] of s.all) {
      if (!want('N4', g, `${name.trim()} of ${s.dir} has not ended`)) continue;
      const off = [5, 6, 7, 8].map((c) => K.told(g, c)[0] - g.kelvin);
      most = Math.max(most, ...off.map(Math.abs)); walks += g.walks.length;
      want('N4', off.every((x) => Math.abs(x) <= 1.0), `${name} ${s.what}: the four heats stand `
        + `${off.map((x) => x.toFixed(2))} K from the bath`);
    }
  }
  read('N4', `${walks} walks of N3 past ${FROM} ps: every kind's mean heat within ${most.toFixed(2)} K of 240 K`);
});
// N5: a step under the noise over a step at rates of zero, which is the second edition's by bits
let noise = 'not read (--no-cost)';
if (COST) test('N5', () => {
  const c = C.costs(wasmPath, secondPath ? resolve(secondPath) : wasmPath, 1, C.RATES, true);
  want('N5', c.ratio <= C.BAR_NOISE, `a step under the noise costs ${c.ratio.toFixed(3)} of a step at rates of `
    + `zero, the bar ${C.BAR_NOISE}`);
  noise = C.noiseLine(c);
  read('N5', `a step under the noise is within ${C.BAR_NOISE} of ${secondPath ? 'the second edition\'s module\'s'
    : 'this module\'s at rates of zero'}, 600 molecules, the median of five processes`);
});
else read('N5', 'not read (--no-cost)');
// N6: one spring under the step, exactly: the walk (x, v) goes by a map of 2 by 2 and a draw of the bath, and the
// second moments that the map leaves as they are give m <x^2> omega^2 / kT of the places at the step. Units of
// omega = 1 and kT / m = 1. end: the draw after the whole move, as the third edition had it
const springHeat = (wt, gt, end) => {
  const times = (a, b) => a.map((r) => b[0].map((_, j) => r.reduce((s, x, k) => s + (x * b[k][j]), 0.0)));
  const turned = (a) => a[0].map((_, j) => a.map((r) => r[j])), keep = Math.exp(-gt);
  const kick = [[1, 0], [-wt, 1]], move = (t) => [[1, t], [0, 1]], bath = [[1, 0], [0, keep]];
  const [first, last] = end ? [wt, 0.0] : [0.5 * wt, 0.5 * wt];
  let map = times(move(last), times(bath, times(move(first), kick)));
  // the draws' part of a step, then of 2, 4, 8 ... steps
  let s = times(times(move(last), [[0, 0], [0, 1.0 - (keep * keep)]]), turned(move(last)));
  for (let i = 0; i < 40; i++) {
    const more = times(times(map, s), turned(map));
    s = s.map((r, a) => r.map((x, b) => x + more[a][b]));
    map = times(map, map);
  }
  return s[0][0];
};
test('N6', () => {
  const WT = [0.28, 0.56, 0.85], GT = [0.05, 0.2, 0.8], atEnd = named('--draw') === 'end';
  // the note's table of the draw at the step's end, a row a rate
  const TOLD = [[0.9956, 1.0609, 1.1973], [0.9294, 0.9952, 1.1348], [0.7448, 0.8126, 0.9653]];
  const of = (end) => GT.map((g) => WT.map((w) => springHeat(w, g, end)));
  const say = (t) => t.map((r) => r.map((x) => x.toFixed(4)).join(', ')).join('; ');
  const is = of(atEnd), was = of(true), most = Math.max(...is.flat().map((x) => Math.abs(x - 1.0)));
  want('N6', most <= 1e-9, `the places' heat over the bath's reads ${say(is)}, the bar 1 within 1e-9`);
  want('N6', was.every((r, i) => r.every((x, j) => Math.abs(x - TOLD[i][j]) <= 5.1e-5)), `the draw at the step's end `
    + `reads ${say(was)}, the note's table ${say(TOLD)}`);
  read('N6', `the places of a spring stand at the bath's heat within ${sci(most)} at omega tau ${WT.join(', ')} and `
    + `g tau ${GT.join(', ')}; with the draw at the step's end they read ${say(was)}`);
});

for (const g of GATES) {
  console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]})` : `PASS (${(reads[g] ?? []).join('; ')})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length;
console.log(`S5g kernel gates: ${green}/${GATES.length} (${records} records)`);
console.log(`cost: ${cost}; ${noise}; the gate ${((performance.now() - t0) / 1000).toFixed(0)} s`);
process.exit(green === GATES.length ? 0 : 1);
