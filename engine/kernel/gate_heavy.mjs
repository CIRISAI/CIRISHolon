// The gate of heavy water's law 7 (briefs/HEAVY.md, part 5): `node gate_heavy.mjs [--forks DIR] [--quick]`.
// It builds every heavy module anew from the forks' text, src_s4d_heavy, src_s4r_heavy and src_s5s_heavy, or from
// the same three folders under --forks DIR, the planted faults' (plants_heavy.mjs), into build/gate_heavy/.
// A line a test and a last line with the count. HEAVY_PLANT names a fault of a host, for the plants alone.
//   H0 earlier bytes      the three modules of the light water and their digest files are the tree's
//   H1 the light chain    build_heavy.sh --light forms the tree's own two records by bytes
//   H2 bits               the heavy modules are the referee's pins; the committed records are the heavy chain's
//   H3 the forks' text    one line of the arms and six stores' lines of the law, and no other line
//   H4 the masses         the walk's row, the count's words and the virial's moments are the gate's own
//   H5 known levels       springs and Morse's curve at twice the mass, by the closed forms
//   H6 the pushes         the count's first order is the gate's own from the walk's forces, light and heavy
//   H7 the pair's walk    a pair of a hundred times the masses stands at its well less its springs' half quanta
// --quick leaves out H1 and the chain's part of H2, some 60 s.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './grow5s.mjs';
import * as S from './scripts5s.mjs';
import * as P5 from './scripts5u.mjs';
import * as S4 from './scripts4d.mjs';
import * as R4 from './scripts4r.mjs';
import { XK, loneOf, recount, bits } from './heavy.mjs';
import { waterOf } from './heavy_virial.mjs';
import { wellOf, depthOf } from './heavy_pair.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2);
const flag = (name, or) => (args.includes(name) ? args[args.indexOf(name) + 1] : or);
const FORKS = resolve(flag('--forks', here)), QUICK = args.includes('--quick');
// the planted faults' gate builds in a folder of its own, so that both run at once
const B = join(here, 'build', args.includes('--forks') ? 'gate_heavy_forks' : 'gate_heavy');
const NAMES = { H0: 'earlier bytes', H1: 'the light chain', H2: 'bits', H3: 'the forks\' text', H4: 'the masses',
  H5: 'known levels', H6: 'the pushes', H7: 'the pair\'s walk' };
const fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
const test = async (g, body) => { try { await body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const sh = (cmd, a) => execFileSync(cmd, a, { cwd: here, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore',
  'pipe', 'pipe'] });
const same = (a, b) => existsSync(a) && existsSync(b) && readFileSync(a).equals(readFileSync(b));
const fork = (dir, f) => join(FORKS, dir, f), sci = (x) => x.toExponential(1);
const upTo = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const HEAVY = 2.0, U = 1822.888486;   // a deuteron in protons, by the count; the electrons' masses in a mass unit

// ---- the modules, built here --------------------------------------------------------------------------------------
rmSync(B, { recursive: true, force: true }); mkdirSync(B, { recursive: true });
const stage = (name, from, over) => {
  const to = join(B, name);
  mkdirSync(to, { recursive: true });
  for (const f of readdirSync(join(here, from)).filter((x) => x.endsWith('.wat'))) {
    cpSync(join(here, from, f), join(to, f));
  }
  for (const f of over) cpSync(f, join(to, f.split('/').pop()));
  return to;
};
const built = {};
await test('H2', () => {
  built.s4d = join(B, 'kernel_s4d_heavy.wasm');
  sh('bash', ['build_s4d.sh', built.s4d, fork('src_s4d_heavy', '')]);
  built.s4r = join(B, 'kernel_s4r_heavy.wasm');
  sh('bash', ['build_s4r.sh', built.s4r, stage('s4r', 'src_s4r', [fork('src_s4r_heavy', '9n_pulls4.wat')])]);
  built.s5s = join(B, 'kernel_s5s_heavy.wasm');
  const two = ['9l_law7.wat', '9n_numbers5.wat'].map((f) => fork('src_s5s_heavy', f));
  sh('bash', ['build_s5s.sh', built.s5s, stage('s5s', 'src_s5s', two)]);
  for (const w of ['light', 'heavy']) {
    sh('node', ['row5s.mjs', 'fold', join(B, `fold_${w}`)]);
    if (w === 'heavy') for (const f of two) cpSync(f, join(B, 'fold_heavy', f.split('/').pop()));
    built[w] = join(B, `kernel_count_${w}.wasm`);
    sh('bash', ['build_s5n.sh', built[w], '', 's5v', '--law', join(B, `fold_${w}`)]);
  }
});

// ---- H0: earlier bytes --------------------------------------------------------------------------------------------
const OLDER = { 'kernel_s4d.wasm': '79faea1d96143b85f8909d0c40ab69765144801c5f89a0a7fa779111dd14ee97',
  'kernel_s4r.wasm': '276b868fbdc43cbcbadd7b63207cedbb5ab2d657e4f2067794684b13a382c0ed',
  'kernel_s5s.wasm': 'bf46a33742031af46d99c131bca37ef21e55390bc5d9ba161dc0d5324bf70d59' };
await test('H0', () => {
  for (const [f, h] of Object.entries(OLDER)) want('H0', sha(join(here, f)) === h, `${f} is not the tree's`);
  for (const f of ['pins4d.sha256', 'pins4r.sha256', 'pins5s.sha256', 'pins5n.sha256']) {
    try { sh('sha256sum', ['-c', '--quiet', f]); } catch (e) { want('H0', false, `${f}: ${String(e.stdout).trim()
      .split('\n')[0]}`); }
  }
  want('H0', built.light && sha(built.light).startsWith('05f5b9df'), 'the light water\'s counted module is not the '
    + 'whole pass\'s, 05f5b9df');
  read('H0', 'three modules by their sha-256, four digest files whole, and the light water\'s counted module is the '
    + 'whole pass\'s 05f5b9df');
});

// ---- H1: the chain at hydrogen's mass forms the tree's records ----------------------------------------------------
if (!QUICK) await test('H1', () => {
  const to = join(B, 'light');
  sh('bash', ['build_heavy.sh', '--light', to]);
  for (const [f, of] of [['9n_pulls4.wat', 'src_s4r'], ['9n_numbers5.wat', 'src_s5s']]) {
    want('H1', same(join(to, f), join(here, of, f)), `the chain at hydrogen's mass does not form ${of}/${f}`);
  }
  read('H1', 'at hydrogen\'s mass the chain forms src_s4r/9n_pulls4.wat and src_s5s/9n_numbers5.wat by bytes');
});

// ---- H2: bits -----------------------------------------------------------------------------------------------------
const pins = JSON.parse(readFileSync(join(here, 'pins_heavy.json'), 'utf8'));
let heavyWater = null;
await test('H2', async () => {
  // the arms: the lone water on the heavy module, from the heavy lines, with no solve here
  let w;
  try { w = await loneOf(built.s4d, join(here, 'water_runs', 'heavy', 's4d')); } catch (e) {
    return want('H2', false, `the heavy module's lone water asks for places that the heavy lines do not hold: `
      + `${e.message}`);
  }
  heavyWater = w;
  const mine = [...w.levels, ...w.places.flat(), ...w.squares.flat()].map(bits);
  const off = mine.findIndex((x, i) => x !== pins.arms[i]);
  want('H2', mine.length === pins.arms.length && off < 0, `the lone water's word ${off} is ${mine[off]} and the `
    + `referee's ${pins.arms[off]}`);
  // the pulls' record holds those levels and matrices
  const r = R4.recordOf(R4.FRESH(new WebAssembly.Module(readFileSync(built.s4r))));
  const head = [...upTo(10, (i) => r.word(16 + i)), ...upTo(600, (i) => r.word(48 + i))].map(bits);
  const at = head.findIndex((x, i) => x !== pins.arms[i]);
  want('H2', at < 0, `the pulls' record holds ${head[at]} at its head's word ${at} and the referee ${pins.arms[at]}`);
  // the walk
  const mod = new WebAssembly.Module(readFileSync(built.s5s));
  let records = 0;
  for (const [name, { calls, records: pinned }] of Object.entries(pins.walk)) {
    const m = S.fresh(mod), numbers = m.u8.slice(S.SNUM5, S.SNUM5 + S.RECORD_BYTES), recs = [];
    m.u8.fill(0, S.SNUM5, S.SNUM5 + S.RECORD_BYTES);
    for (const s of calls) {
      if (s[0] === '@numbers') { m.u8.set(numbers, S.SNUM5); continue; }
      if (s[0].startsWith('@')) throw new Error(`a write ${s[0]} in ${name}`);
      let ret;
      try { ret = S.call(m, s, pins.hashes); } catch (x) { recs.push([`a trap: ${x.message}`]); break; }
      recs.push(S.record(m, ret, s[2]));
    }
    records += recs.length;
    const apart = P5.apart(name, recs, { of: { scripts: { [name]: pinned }, calls: { [name]: calls } },
      fields: pins.fields });
    want('H2', apart === null, `the heavy walk is not the referee's: ${apart}`);
  }
  // the committed records are the chain's
  if (!QUICK) {
    const to = join(B, 'again');
    sh('bash', ['build_heavy.sh', '--again', to, built.s4d]);
    for (const [f, of] of [['9n_pulls4.wat', 'src_s4r_heavy'], ['9n_numbers5.wat', 'src_s5s_heavy']]) {
      want('H2', same(join(to, f), fork(of, f)), `the heavy chain does not form ${of}/${f}`);
    }
  }
  read('H2', `equal to the referee's pins: ${pins.arms.length} words of the lone water at twice the mass, the same `
    + `${head.length} in the pulls' record, ${records} records of 2 scripts of the heavy walk`
    + `${QUICK ? '' : '; the heavy chain forms the two committed records by bytes'}`);
});

// ---- H3: the forks' text ------------------------------------------------------------------------------------------
await test('H3', () => {
  const lines = (f) => readFileSync(f, 'utf8').split('\n');
  const [a, b] = [lines(join(here, 'src_s4d', '97d_arms4.wat')), lines(fork('src_s4d_heavy', '97d_arms4.wat'))];
  const moved = a.flatMap((l, i) => (l === b[i] ? [] : [[l, b[i]]]));
  want('H3', a.length === b.length && moved.length === 1
    && moved[0][0] === '(global $v_MH    f64 (f64.const 0x1.c7b8dcf4623d1p+10))'
    && moved[0][1] === '(global $v_MH    f64 (f64.const 0x1.c7b8dcf4623d1p+11))',
  `the arms' fork differs from src_s4d's by ${moved.length} lines: ${JSON.stringify(moved[0])}`);
  want('H3', same(join(here, 'src_s4d', '00_memory.wat'), fork('src_s4d_heavy', '00_memory.wat')),
    'the arms\' memory is not src_s4d\'s');
  const [c, d] = [lines(join(here, 'src_s5s', '9l_law7.wat')), lines(fork('src_s5s_heavy', '9l_law7.wat'))];
  // the lines of each text that the other does not hold, counted with their repeats
  const past = (x, y) => { const left = new Map(); for (const l of y) left.set(l, (left.get(l) ?? 0) + 1);
    return x.filter((l) => { const k = left.get(l) ?? 0; if (k) left.set(l, k - 1); return !k; }); };
  const more = past(d, c), gone = past(c, d).filter((l) => !l.trim().startsWith(';;'));
  const code = more.filter((l) => !l.trim().startsWith(';;'));
  const WANT = ['  (i64.store offset=16 (local.get $rec) (i64.const 0))  ;; site 1\'s (Z, A)',
    '  (i64.store offset=24 (local.get $rec) (i64.const 0))  ;; site 2\'s (Z, A)',
    '  (f64.store offset=104 (local.get $rec) (f64.const 2.0))  ;; m1',
    '  (f64.store offset=112 (local.get $rec) (f64.const 2.0))  ;; m2'];
  want('H3', gone.length === 0 && JSON.stringify(code) === JSON.stringify(WANT),
    `the law's fork holds ${code.length} lines of code past src_s5s's: ${JSON.stringify(code)}`);
  read('H3', `the arms' fork is src_s4d's but for the one global of hydrogen's mass, twice it; the law's fork is `
    + `src_s5s's with ${WANT.length} stores more`);
});

// ---- H4: the masses -----------------------------------------------------------------------------------------------
const UW5 = 0x13C30000, MOLTYPE5 = 0x1E8F900, A_BOHR = 0.529177210903;
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]), add = (a, b) => a.map((x, i) => x + b[i]);
const less = (a, b) => a.map((x, i) => x - b[i]), times = (a, k) => a.map((x) => x * k);
const cross = (a, b) => [0, 1, 2].map((i) => (a[(i + 1) % 3] * b[(i + 2) % 3]) - (a[(i + 2) % 3] * b[(i + 1) % 3]));
const unit = (a) => times(a, 1.0 / Math.sqrt(dot(a, a)));
// a water's frame from its three sites: the masses' middle, the arms from it, the axes and the moments
function frameOf(r, mass) {
  const M = mass[0] + mass[1] + mass[2], mid = times(r.map((p, s) => times(p, mass[s])).reduce(add), 1 / M);
  const d = r.map((p) => less(p, mid)), x = unit(less(r[1], r[2])), z = unit(less(add(r[1], r[2]), times(r[0], 2)));
  const e = [x, cross(z, x), z];
  const I = e.map((ax) => d.reduce((s, v, k) => s + (mass[k] * (dot(v, v) - (dot(v, ax) ** 2))), 0));
  return { M, d, e, I };
}
const nine = (m, base, q) => [0, 1, 2].map((s) => [0, 1, 2].map((x) => m.d.getFloat64(base + (72 * q) + (24 * s)
  + (8 * x), true)));
const WATERS = [['light', 1.0], ['heavy', HEAVY]];
await test('H4', () => {
  const X3 = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(join(here, 'kernel_s3c.wasm')))).exports;
  const count = (z, a) => { X3.c_init(); X3.c_nucleus(z, a); return X3.c_words() / 3; };
  want('H4', count(1, 1) === 1 && count(1, 2) === HEAVY && count(8, 16) === 16, `the hadron's count gives `
    + `${count(1, 1)}, ${count(1, 2)} and ${count(8, 16)} for the proton, the deuteron and oxygen's nucleus`);
  const said = [];
  for (const [w, light] of WATERS) {
    const m = G.start(new WebAssembly.Module(readFileSync(built[w])), 7), { X } = m, mass = [16.0, light, light];
    const row = [32, 40, 48, 64].map((o) => m.d.getFloat64(MOLTYPE5 + o, true));
    want('H4', row.every((x, i) => Object.is(x, [...mass, 16.0 + (2 * light)][i])), `the ${w} walk's row weighs `
      + `${row.join(', ')}`);
    G.column(m, 1, ...G.MELT);
    want('H4', X.u_start(1, -1e9, 1e9) === X.m_n(), `u_start names ${X.u_why()}`);
    const { I, M } = frameOf(nine(m, S.R5, 0), mass), its = [64, 72, 80].map((o) => m.d.getFloat64(UW5 + o, true));
    const off = Math.max(...I.map((x, a) => Math.abs((its[a] / x) - 1)), Math.abs((m.d.getFloat64(UW5 + 328, true)
      * M) - 1));
    want('H4', off < 1e-9, `the ${w} count's moments are ${its.join(', ')} and the gate's ${I.join(', ')}`);
    // the virial's own moments, g/mol nm2, are a hundredth of these
    const v = waterOf(w === 'light' ? join(here, 'kernel_s5s.wasm') : built.s5s, process.env.HEAVY_PLANT
      === 'virial_light' ? 1.0 : light);
    const far = Math.max(...v.INERTIA.map((x, a) => Math.abs(((100 * x) / I[a]) - 1)));
    want('H4', far < 1e-6, `the ${w} virial's moments are ${v.INERTIA.map((x) => 100 * x).join(', ')} and the `
      + `gate's ${I.join(', ')}`);
    said.push(`${w} ${row.slice(0, 3).join(', ')} and moments ${I.map((x) => x.toFixed(4)).join(', ')} u A2 `
      + `(the count's within ${sci(off)}, the virial's within ${sci(far)})`);
  }
  read('H4', `the hadron's count weighs the deuteron 2; ${said.join('; ')}`);
});

// ---- H5: known levels at twice the mass ---------------------------------------------------------------------------
await test('H5', () => {
  const X = S4.load(built.s4d), arm = [1.4, 1.1], MH = HEAVY * U, MO = 16 * U, GA = (1 / MH) + (1 / MO);
  const r = Math.hypot(...arm), t = 2 * Math.atan2(...arm);
  const Gk = [GA, (2 / (MH * r * r)) + ((2 * (1 - Math.cos(t))) / (MO * r * r))];
  const LINE = [upTo(16, (i) => -0.62 + (0.108 * i)), upTo(16, (i) => -0.85 + ((1.7 * i) / 15))];
  const line = (k, V) => { LINE[k].forEach((x, i) => X.v_put(k, i, V(x))); return X.v_curve(k); };
  want('H5', X.v_init(...arm) === 1, 'the shape is refused');
  // the grids are the light water's, so each spring keeps the light water's width: it swings slower by the masses
  const GL = [(1 / U) + (1 / MO), (2 / (U * r * r)) + ((2 * (1 - Math.cos(t))) / (MO * r * r))];
  const least = (k, V) => Math.min(...LINE[k].map(V)), middle = [0.19, 0];
  const w = [0.02, 0.0105].map((x, k) => (x * Gk[k]) / GL[k]);
  const C = [0, 1].map((k) => {
    const V = (x) => ((w[k] * (x - middle[k])) ** 2) / (2 * Gk[k]);
    want('H5', line(k, V) === 1, `curve ${k} is refused`);
    return X.v_level(k, 0) + least(k, V);
  });
  const springs = ((2 * C[0]) + C[1]) - (((2 * w[0]) + w[1]) / 2);
  want('H5', Math.abs(springs) < 1e-9, `three springs at twice the mass are ${springs} hartree off half of what they `
    + 'swing with');
  const depth = 0.19 * (GA / GL[0]), steep = 1.2, a = steep * Math.sqrt(2 * depth * GA), b = ((steep ** 2) * GA) / 2;
  const deep = (x) => depth * ((1 - Math.exp(-steep * x)) ** 2);
  want('H5', line(0, deep) === 1, 'Morse\'s curve is refused');
  const morse = (X.v_level(0, 0) + least(0, deep)) - ((a / 2) - (b / 4));
  want('H5', Math.abs(morse) < 1e-7, `Morse's lowest level at twice the mass is ${morse} hartree off `
    + 'its closed form');
  read('H5', `at twice hydrogen's mass three springs stand ${sci(springs)} hartree off their closed form (bar 1e-9) `
    + `and Morse's lowest level ${sci(morse)} (bar 1e-7)`);
});

// ---- H6: the pushes -----------------------------------------------------------------------------------------------
// 240 waters of each kind are melted at 500 K and stand at 300 K, then walk free on a step of 2.5 fs with a whole
// look at each. At 40 frames the gate reads the forces: (hbar^2/(24 (kT)^2)) (F^2/M + sum of torque^2/I) is read 3.
const KB = 0.0083144626, ACCEL = 100.0;
await test('H6', () => {
  const said = [];
  for (const [w, light] of WATERS) {
    const m = G.start(new WebAssembly.Module(readFileSync(built[w])), 7), { X } = m, mass = [16.0, light, light];
    G.column(m, 2, ...G.MELT);
    G.bathed(m, 500.0, 2.0); G.bathed(m, 300.0, 2.0, G.HOT);
    G.clocked(m, { tau: 0.0025, m: 1, j: 1 });
    X.m_set_bath(0, 300.0, G.TAU);
    const n = X.m_n(), z = upTo(n, (q) => m.d.getFloat64(S.R5 + (72 * q) + 16, true)).sort((a, b) => a - b);
    const [lo, hi] = [z[Math.floor(n / 5)], z[Math.floor((4 * n) / 5)]];
    want('H6', X.u_start(2, lo, hi) > 0, `u_start is refused, code ${X.u_why()}`);
    const list = upTo(n, (q) => q).filter((q) => { const h = m.d.getFloat64(S.R5 + (72 * q) + 16, true);
      return h >= lo && h <= hi; });
    const square = [0.0, 0.0, 0.0, 0.0];
    let temp = 0.0;
    for (let k = 0; k < 40; k++) {
      if (X.u_steps(32) !== 0) throw new Error(`u_steps refused, code ${X.u_why()}`);
      temp += X.m_temp() / 40.0;
      for (const q of list) {
        const { M, d, e, I } = frameOf(nine(m, S.R5, q), mass), F = nine(m, S.F5, q), all = F.reduce(add);
        const turn = F.map((p, s) => cross(d[s], p)).reduce(add);
        square[0] += dot(all, all) / M;
        for (let a = 0; a < 3; a++) square[1 + a] += (dot(turn, e[a]) ** 2) / I[a];
      }
    }
    want('H6', X.u_count(temp) === 0, `u_count(${temp}) is refused, code ${X.u_why()}`);
    const kT = KB * temp, hb = X.u_action();
    const mine = square.map((x) => (((hb * hb * ACCEL) / (24.0 * kT * kT)) * x) / (40 * list.length));
    const theirs = upTo(5, (a) => kT * X.u_read(3, a)), whole = mine.reduce((a, x) => a + x, 0);
    const off = ((theirs[0] + theirs[1] + theirs[2] + theirs[3]) / whole) - 1.0;
    want('H6', Math.abs(off) <= 0.04, `the ${w} water's pushes read ${whole.toFixed(3)} kJ/mol a molecule and read 3 `
      + `is ${(whole * (1 + off)).toFixed(3)}, ${(100 * off).toFixed(1)}% apart`);
    // the host's own recount of the shares is the kernel's read 0
    const plant = process.env.HEAVY_PLANT === 'travel_thrice';
    const again = upTo(4, (a) => recount(X, a, temp, 0.005)[0] * (plant && a === 0 ? 3 : 1));
    const far = Math.max(...again.map((x, a) => Math.abs(x - X.u_read(0, a))));
    want('H6', far < 1e-9, `the host's recount of the shares is ${sci(far)} kT off read 0`);
    said.push(`${w}, ${list.length} waters of ${n} at ${temp.toFixed(0)} K: the pushes ${whole.toFixed(3)} `
      + 'kJ/mol and '
      + `read 3 ${(whole * (1 + off)).toFixed(3)}, ${(100 * off).toFixed(1)}% apart (bar 4%); by motion `
      + `${mine.map((x) => x.toFixed(3)).join(', ')} and ${theirs.slice(0, 4).map((x) => x.toFixed(3)).join(', ')}; `
      + `the host's recount within ${sci(far)} kT`);
  }
  read('H6', said.join('. '));
});

// ---- H7: the pair's walk in imaginary time, at a hundred times the masses ----------------------------------------
// There the pair's six springs hold it: its depth is the well less their half quanta, and what the springs' own
// bending adds falls as one over the mass, to 1.1 cm-1 of the light pair's 113. The bar is 3 cm-1 and 3 errors.
await test('H7', () => {
  const w = waterOf(join(here, 'kernel_s5s.wasm'), 1.0, 100.0), well = wellOf(w), CM = 83.593472;
  const d = depthOf(w, { walkers: 500, ps: 30, step: 0.002, seed: 5, from: well.at,
    still: process.env.HEAVY_PLANT === 'still' });
  const known = (well.well - well.half) * CM, off = d.depth - known;
  want('H7', Math.abs(off) <= 3.0 + (3 * d.err), `the pair of a hundred times the masses stands `
    + `${d.depth.toFixed(1)} `
    + `± ${d.err.toFixed(1)} cm-1 deep and its well less its half quanta is ${known.toFixed(1)}`);
  read('H7', `the well ${(well.well * CM).toFixed(1)} cm-1, less the six half quanta ${known.toFixed(1)}; the walk `
    + `reads ${d.depth.toFixed(1)} ± ${d.err.toFixed(1)}, ${off.toFixed(1)} off (bar 3 and 3 errors)`);
});

// ---- the lines ----------------------------------------------------------------------------------------------------
let green = 0;
const ran = Object.keys(NAMES).filter((g) => !(QUICK && g === 'H1'));
for (const g of ran) {
  if (g in fails) console.log(`${g} ${NAMES[g]}: RED: ${fails[g]}`);
  else { green++; console.log(`${g} ${NAMES[g]}: green: ${(reads[g] ?? []).join('; ')}`); }
}
console.log(`heavy water's gate: ${green}/${ran.length}${QUICK ? ', without H1 and the chain again' : ''}`);
process.exitCode = green === ran.length ? 0 : 1;
