// The gate of the ring of copies (briefs/RING.md, part 5, I0 to I5).
// usage: node gate5i.mjs [kernel_s5i.wasm] [--no-cost] [--no-ice] [--rows FILE]
//   --no-cost leaves I4's bar of time unread; --no-ice leaves I3's rows unread: a planted module has walked none.
//   --rows names the rows of the published ice, s5i_runs/rows.jsonl where none is named.
// The referee's own test is cargo test --release -p holon-kernel-ref --test kernel5i_ref.
// I0 repeats the pins' calls and walks one copy beside law 7's own steps. I1, I2 and I5 hold the module to this
// file's own arithmetic: its own moments of a molecule, its own sums for P copies, its own closed forms. I3 reads the
// rows that ring5i.mjs wrote of the published ice, by ring5i.mjs's `ice`. A test that traps is red and the tests
// after it still run.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './grow5s.mjs';
import * as RI from './ring5i.mjs';
import { V5 } from './scripts5k.mjs';
import { R5, F5 } from './scripts5s.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const ri = args.indexOf('--rows'), ROWS = ri < 0 ? join(here, 's5i_runs', 'rows.jsonl') : resolve(args[ri + 1]);
const wasmPath = resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--rows')
  ?? join(here, 'kernel_s5i.wasm'));
const COST = !args.includes('--no-cost'), ICE = !args.includes('--no-ice');
const NAMES = { I0: 'one copy', I1: 'a free molecule', I2: 'a known spring', I3: 'the published ice', I4: 'cost',
  I5: 'three' };
const GATES = Object.keys(NAMES).filter((g) => (g !== 'I3' || ICE) && (g !== 'I4' || COST)), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const within = (a, b, bar) => Math.abs((a / b) - 1.0) <= bar;       // false for a reading that is no number
const pct = (a, b) => `${(100 * ((a / b) - 1.0)).toFixed(2)}%`, off = (a, b) => Math.abs((a / b) - 1.0);
if (!existsSync(wasmPath)) { console.log(`gate5i: ${wasmPath} is absent`); process.exit(1); }

// ---- this file's own arithmetic -----------------------------------------------------------------------------------
const KB = 0.0083144626, ACCEL = 100.0, ME = 1822.888486;
// a molecule's moments about its centre from its masses, its arm and its hydrogens' distance, least first
function moments([mO, mH, OH, HH]) {
  const x = HH / 2, z = Math.sqrt((OH * OH) - (x * x)), mt = mO + (2 * mH), zo = -(2 * mH * z) / mt, zh = z + zo;
  const i1 = (2 * mH * zh * zh) + (mO * zo * zo), i3 = 2 * mH * x * x;
  return { i: [i1, i1 + i3, i3], mt };
}
// the unit of action and the rigid molecule's constants of P copies
function rigid(law, P) {
  const { i, mt } = moments(law), hbar = law[5] * Math.sqrt(law[4] / (ACCEL * ME)), hq = hbar * hbar * ACCEL;
  const a1 = (1 / i[0]) + (1 / i[1]) + (1 / i[2]);
  const a2 = (i[0] / (i[1] * i[2])) + (i[1] / (i[2] * i[0])) + (i[2] / (i[0] * i[1]));
  const cs = (hq * a1) / 8, cc = -(hq * (a1 - (a2 / 2))) / 12, cp = (hq * (a1 - (a2 / 4))) / (2 * P);
  return { hbar, hq, i, mt, cs, cc, cp };
}
// what P copies hold of one spring at x = hbar w / kT, and the whole: the free energy and the energy over kT
const modes = (P) => Array.from({ length: P - 1 }, (_, k) => 4 * P * P * (Math.sin((Math.PI * (k + 1)) / P) ** 2));
const part = (x, P, kind) => modes(P)
  .reduce((s, l) => s + (kind === 0 ? 0.5 * Math.log(1 + ((x * x) / l)) : (x * x) / (l + (x * x))), 0.0);
const all = (x, kind) => (kind === 0 ? Math.log(Math.sinh(x / 2) / (x / 2)) : ((x / 2) / Math.tanh(x / 2)) - 1);

// ---- the law's own molecule ---------------------------------------------------------------------------------------
let law = null, lawMod = null;
test('I0', () => {
  lawMod = RI.lawsOf('7');
  const m = lawMod.make();
  G.column(m, 1, 22.0, G.rise(22.0));
  law = RI.lawOf(m);
});

// ---- I0: one copy -------------------------------------------------------------------------------------------------
let records = 0;
test('I0', () => {
  // the pins: every call of the referee's script, by its bits
  const { X } = RI.ringOf(wasmPath), d = new DataView(X.memory.buffer), eight = new DataView(new ArrayBuffer(8));
  const real = (h) => { eight.setBigUint64(0, BigInt(h)); return eight.getFloat64(0); };
  const bits = (v) => {
    if (typeof v === 'bigint') eight.setBigInt64(0, v); else eight.setFloat64(0, v);
    return `0x${eight.getBigUint64(0).toString(16).padStart(16, '0')}`;
  };
  const at = (w, s) => [X.i_r, X.i_v, X.i_f, X.i_e, X.i_w][w](s);
  const { calls } = JSON.parse(readFileSync(join(here, 'pins5i.json'), 'utf8'));
  let bad = 0, first = '';
  calls.forEach(([name, list, pin], k) => {
    const a = list.map((x) => (typeof x === 'string' ? real(x) : x));
    let got = null;
    if (name === 'poke') d.setFloat64(at(a[0], a[1]) + (8 * a[2]), a[3], true);
    else if (name === 'peek') got = bits(d.getFloat64(at(a[0], a[1]) + (8 * a[2]), true));
    else { const r = X[name](...a); got = r === undefined ? null : (typeof pin === 'string' ? bits(r) : r); }
    if (got !== pin && !bad++) first = `call ${k}, ${name}(${list.join(', ')}): ${got} against the pin ${pin}`;
  });
  records = calls.length;
  want('I0', bad === 0, `${bad} of ${records} calls part from the pins; the first is ${first}`);
  read('I0', `${records} calls are the pins' bits`);
  if (existsSync(join(here, 'pins5i.sha256'))) {
    for (const line of readFileSync(join(here, 'pins5i.sha256'), 'utf8').trim().split('\n')) {
      const [is, f] = line.trim().split(/\s+/);
      want('I0', sha(join(here, f)) === is, `${f} is not the bytes that pins5i.sha256 lists`);
    }
  } else want('I0', false, 'pins5i.sha256 is absent');
});
test('I0', () => {
  // one copy without springs and bath beside law 7's own steps
  const a = lawMod.make(), b = lawMod.make(), side = 22.0, up = G.rise(side), STEPS = 20;
  G.column(a, 1, side, up); G.column(b, 1, side, up);
  G.bathed(a, 240.0, 0.2, G.HOT); a.X.m_set_bath(0, 240.0, 0.05); a.X.k_hold(0);
  G.clocked(a, { tau: RI.STEP, m: 1, j: 1 });
  const n = a.X.m_n(), n9 = 9 * n, of = (m, at) => new Float64Array(m.u8.buffer, at, n9);
  const ring = RI.ringOf(wasmPath), I = ring.X;
  want('I0', I.i_law(...law) === 0 && I.i_one(n, RI.STEP) === 0, `one copy is refused, code ${I.i_why()}`);
  const R = ring.f64(I.i_r(0), n9), V = ring.f64(I.i_v(0), n9), F = ring.f64(I.i_f(0), n9);
  R.set(of(a, R5)); V.set(of(a, V5)); F.set(of(a, F5));
  const same = (x, y) => Buffer.from(x.buffer, x.byteOffset, x.byteLength)
    .equals(Buffer.from(y.buffer, y.byteOffset, y.byteLength));
  for (let s = 1; s <= STEPS; s++) {
    a.X.k_steps(1); I.i_move();
    const e = RI.look(lawMod.Q, b, R, F);
    const part = [same(R, of(a, R5)), same(V, of(a, V5)), same(F, of(a, F5)), e === a.X.m_e_pot()];
    const what = ['places', 'velocities', 'forces', 'potential'].filter((_, k) => !part[k]);
    if (!want('I0', what.length === 0, `at step ${s} the ${what.join(', ')} part from k_steps`)) break;
  }
  read('I0', `one copy of ${n} molecules of law 7 is k_steps at each of ${STEPS} steps: places, velocities, forces, `
    + 'potential');
});

// ---- the walks of a known spring: I2, and I1's held molecule ------------------------------------------------------
// n molecules that never meet, each nucleus held to its seat by m w^2 / ACCEL, w = x kT / hbar: the centre swings
// at w in three directions and the molecule turns about its seat at w. The bath's rate is twice the middle's own
// frequency, w over the root of P. 200 steps bring the ring to rest and `takes` readings follow, 5 steps apart.
// The softest spring is the loudest: it has twice the molecules and 200 readings.
const T2 = 300.0, held = {};
function spring(x, P) {
  const { X: I } = RI.ringOf(wasmPath), { hbar } = rigid(law, P), kT = KB * T2, w = (x * kT) / hbar;
  const n = x === 1 ? 1200 : 600, takes = x === 1 ? 200 : 120;
  if (I.i_law(...law) !== 0 || I.i_open(P, n, T2, RI.STEP, 8, (2 * w) / Math.sqrt(P), (100 * x) + P) !== 0) {
    throw new Error(`the ring of ${P} is refused, code ${I.i_why()}`);
  }
  I.i_seat(8.0); I.i_well(w * w); I.i_field(); I.i_walk(200);
  const e = [], k = [];
  for (let q = 0; q < takes; q++) { I.i_walk(5); e.push(I.i_read(4) + I.i_read(5)); k.push(I.i_read(1)); }
  return { I, kT, centre: RI.blocks(e), kinetic: RI.blocks(k) };
}
test('I2', () => {
  let worst = [0, ''], far = [0, ''], most = 0.0;
  for (const x of [1, 3, 5]) for (const P of [4, 8, 16]) {
    const r = spring(x, P), { I, kT } = r, [e, de] = r.centre;
    held[`${x},${P}`] = r;
    for (const kind of [0, 1]) {
      most = Math.max(most, off(I.i_part(x, P, kind), part(x, P, kind)), off(I.i_all(x, kind), all(x, kind)));
    }
    const closed = 3 * kT * (1 + part(x, P, 1)), exact = 3 * kT * (x / 2) / Math.tanh(x / 2);
    const whole = RI.whole(3 * kT, e, I.i_part(x, P, 1) / I.i_all(x, 1));
    const at = `hbar w/kT ${x}, ${P} copies`;
    want('I2', within(e, closed, 0.01), `the centre's energy, ${at}: ${e.toFixed(3)} ± ${de.toFixed(3)} against `
      + `${closed.toFixed(3)} kJ/mol (${pct(e, closed)})`);
    want('I2', within(whole, exact, 0.01), `read whole, ${at}: ${whole.toFixed(3)} against the exact `
      + `${exact.toFixed(3)} kJ/mol (${pct(whole, exact)})`);
    if (!(off(e, closed) <= worst[0])) worst = [off(e, closed), `${pct(e, closed)} at ${x} with ${P}`];
    if (!(off(whole, exact) <= far[0])) far = [off(whole, exact), `${pct(whole, exact)} at ${x} with ${P}`];
  }
  want('I2', most <= 1e-12, `a part of the count is ${most.toExponential(1)} from this file's own sum`);
  read('I2', `nine walks at 300 K and 5 fs, hbar w/kT of 1, 3, 5 with 4, 8, 16 copies: the centre's energy is the `
    + `closed form for P copies within 1%, the worst ${worst[1]}; carried to all copies by the count's own share `
    + `it is the exact within 1%, the worst ${far[1]}; the count's parts are this file's sums within `
    + `${most.toExponential(1)}`);
});

// ---- I1: a free molecule ------------------------------------------------------------------------------------------
test('I1', () => {
  const P = 3, T = 240.0, n = 1200, kT = KB * T, { X: I } = RI.ringOf(wasmPath), own = rigid(law, P);
  want('I1', I.i_law(...law) === 0 && I.i_open(P, n, T, RI.STEP, 16, 40.0, 5) === 0, `refused, code ${I.i_why()}`);
  I.i_seat(8.0);
  // the constants: the module's against this file's own
  const pairs = [['the unit of action', I.i_const(0), own.hbar], ['the least moment', I.i_const(5), own.i[0]],
    ['the middle moment', I.i_const(7), own.i[2]], ['the greatest moment', I.i_const(6), own.i[1]],
    ['the springs\' constant of many copies', I.i_const(3), own.cs],
    ['the middle\'s constant', I.i_const(4), own.cc],
    ['what three copies lack', I.i_const(13), own.cp],
    ['a free molecule read by the middle', I.i_read(1), (3 * kT) + own.cc],
    ['a free molecule\'s springs, the closed form', I.i_free(), (6 * kT) + ((own.cs - own.cc) - own.cp)]];
  for (const [what, got, is] of pairs) want('I1', within(got, is, 1e-12), `${what}: ${got} against ${is}`);
  // the walk: 200 steps to rest, 120 readings 5 steps apart
  I.i_walk(200);
  const s = [], c = [], v = [];
  for (let q = 0; q < 120; q++) { I.i_walk(5); s.push(I.i_read(2)); c.push(I.i_read(6)); v.push(I.i_read(8)); }
  const [springs, ds] = RI.blocks(s), [spread, dc] = RI.blocks(c), [speeds] = RI.blocks(v);
  const closed = (6 * kT) + ((own.cs - own.cc) - own.cp), wide = (own.hq * ((P * P) - 1)) / (4 * P * P * own.mt * kT);
  want('I1', within(springs, closed, 0.01), `the springs hold ${springs.toFixed(4)} ± ${ds.toFixed(4)} against `
    + `${closed.toFixed(4)} kJ/mol (${pct(springs, closed)})`);
  want('I1', within(spread, wide, 0.01), `the centres' spread is ${spread.toExponential(4)} against `
    + `${wide.toExponential(4)} A^2 (${pct(spread, wide)})`);
  want('I1', within(speeds, T, 0.01), `the copies' speeds read ${speeds.toFixed(2)} K in a bath of ${T} K`);
  read('I1', `1,200 free molecules, 3 copies at 240 K: the springs hold ${springs.toFixed(3)} ± ${ds.toFixed(3)} `
    + `kJ/mol, the closed form ${closed.toFixed(3)} (${pct(springs, closed)}), ${(springs - (6 * kT)).toFixed(3)} `
    + `past 6 kT where the rigid part is ${(closed - (6 * kT)).toFixed(3)}; the centres' spread ${pct(spread, wide)} `
    + `from its closed form; the speeds ${speeds.toFixed(1)} K; the constants are this file's own within 1e-12`);
  // the held molecule: the kinetic energy by the middle, centre and turnings, against six motions' closed form
  let worst = [0, ''];
  for (const x of [3, 5]) for (const Q of [4, 8]) {
    const r = held[`${x},${Q}`];
    if (!want('I1', Boolean(r), `the walk at hbar w/kT ${x} with ${Q} copies is absent`)) continue;
    const [k, dk] = r.kinetic, closedK = 3 * r.kT * (1 + part(x, Q, 1));
    want('I1', within(k, closedK, 0.01), `held at hbar w/kT ${x}, ${Q} copies: the kinetic energy by the middle `
      + `${k.toFixed(3)} ± ${dk.toFixed(3)} against ${closedK.toFixed(3)} kJ/mol (${pct(k, closedK)})`);
    if (!(off(k, closedK) <= worst[0])) worst = [off(k, closedK), `${pct(k, closedK)} at ${x} with ${Q}`];
  }
  read('I1', `held at its seats at hbar w/kT of 3 and 5 with 4 and 8 copies, the kinetic energy by the middle is six `
    + `motions' closed form within 1%, the worst ${worst[1]}`);
});

// ---- I5: at least three -------------------------------------------------------------------------------------------
test('I5', () => {
  const { X: I } = RI.ringOf(wasmPath);
  want('I5', I.i_open(4, 8, 240.0, RI.STEP, 8, 2.0, 1) === -1 && I.i_why() === 2, 'a ring opens before a law');
  I.i_law(...law);
  for (const P of [2, 1, 0, -1, 17]) {
    const r = I.i_open(P, 8, 240.0, RI.STEP, 8, 2.0, 1);
    want('I5', r === -1 && I.i_why() === 1, `${P} copies: i_open gives ${r}, code ${I.i_why()}`);
    want('I5', I.i_move() === -1 && I.i_why() === 5, `${P} copies: a step is taken`);
    want('I5', I.i_free() === 0.0 && I.i_read(2) === 0.0, `${P} copies: a reading is given`);
  }
  for (const P of [2, 1, 17]) want('I5', I.i_part(1.0, P, 0) === 0.0, `the count's part of ${P} copies is not 0`);
  const refused = I.i_refusals();
  for (const P of [3, 4, 16]) want('I5', I.i_open(P, 8, 240.0, RI.STEP, 8, 2.0, 1) === 0, `${P} copies are refused`);
  want('I5', I.i_refusals() === refused, 'a ring of three and more counts as refused');
  read('I5', 'i_open refuses 2, 1, 0, -1 and 17 copies with code 1, and nothing walks or reads after it; 3, 4 and 16 '
    + 'open');
});

// ---- I3: the published ice ----------------------------------------------------------------------------------------
if (ICE) test('I3', () => {
  if (!want('I3', existsSync(ROWS), `${ROWS} is absent: the four walks of the published ice are not walked`)) return;
  const rows = readFileSync(ROWS, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const r = RI.ice(rows, sha(join(here, 'kernel_s5i.wasm')));
  want('I3', r.fails.length === 0, r.fails.join('; '));
  const told = Object.entries(r.sides).map(([side, s]) => `at ${side} A ${s.rho[0].toFixed(4)} ± `
    + `${s.rho[1].toFixed(4)} g/cm3 and ${s.push[0].toFixed(1)} ± ${s.push[1].toFixed(1)} MPa`).join(', ');
  read('I3', `eight copies at 240 K, two beginnings a side: ${told}; where nothing pushes `
    + `${r.rest ? `${r.rest[0].toFixed(4)} ± ${r.rest[1].toFixed(4)}` : 'not read'} g/cm3 (foretold `
    + `${RI.FORETOLD.rho[0]} ± ${RI.FORETOLD.rho[1]}, +60 ± 8 and -78 ± 8 MPa)`);
});

// ---- I4: cost -----------------------------------------------------------------------------------------------------
let cost = 'not read (--no-cost)';
if (COST) test('I4', () => {
  const lines = Array.from({ length: 5 }, () => {
    const l = spawnSync(process.execPath, [join(here, 'step_time5i.mjs'), wasmPath], { encoding: 'utf8' });
    if (l.status !== 0) throw new Error(`step_time5i.mjs: ${String(l.stderr).trim().split('\n').pop()}`);
    return JSON.parse(l.stdout.trim().split('\n').pop());
  });
  const mid = (k) => lines.map((l) => l[k]).sort((a, b) => a - b)[2], ratio = mid('ratio');
  want('I4', ratio <= 1.15, `a step of four copies costs ${ratio.toFixed(3)} times four passes, the bar 1.15`);
  cost = `a step of four copies of 600 molecules of law 7 ${mid('step').toFixed(1)} ms, four passes `
    + `${mid('passes').toFixed(1)} ms, the ring's own arithmetic ${mid('own').toFixed(2)} ms; a ps `
    + `${((mid('step') * 200) / 1000).toFixed(0)} s of a processor without the push; the medians of five processes`;
  read('I4', `a step costs ${ratio.toFixed(3)} times four passes, the bar 1.15`);
});

for (const g of GATES) {
  console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]})` : `PASS (${(reads[g] ?? []).join('; ')})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length;
console.log(`S5i kernel gates: ${green}/${GATES.length} (${records} records)`);
console.log(`cost: ${cost}; the gate ${((performance.now() - t0) / 1000).toFixed(0)} s`);
process.exit(green === GATES.length ? 0 : 1);
