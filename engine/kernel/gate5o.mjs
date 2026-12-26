// The gate of the looks and of the clocks they pick (briefs/LOOKS.md, part 5): the brief's O1 to O7.
// usage: node gate5o.mjs [kernel_s5o.wasm] [--no-cost] [--no-older]
//   the module is the first argument that is no flag
//   --no-cost leaves the times of O7 unread; --no-older leaves out O1's run of gate5z.mjs.
// O0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel5o_ref).
//   O1 bits              the pins' records, and S5z's gate on this module
//   O2 one is one        S5z's pins of its box under o_beat of the law's own step, 1 and 1
//   O3 what is dropped   the powers, the third looks and the pick in this file's own arithmetic
//   O4 it walks back     40 beats, the velocities turned, 40 beats, at four clocks
//   O5 it stands level   600 molecules of law 4, 4 ps at the pick
//   O6 the energy's look the noise of o_level beside m_energy's
//   O7 the rest          the refusals, the head's zeros, the regime and the time
// The scripts are scripts5o.mjs's, repeated from the pins' calls. O3 to O6 hold the module to this file's own sums
// over what it lays in memory. O3, O5 and O6 share one scene, warmed once. A test runs in a guard: a trap in the
// module is that test's red, and the tests after it still run.
import { existsSync, readFileSync } from 'node:fs';
import { execFile, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from './grow5z.mjs';
import * as G5 from './grow5y.mjs';
import * as K from './look5o.mjs';
import * as L from './law5l.mjs';
import * as S from './scripts5o.mjs';
import * as Z from './scripts5z.mjs';
import * as T from './step_time5o.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const wasmPath = resolve(args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s5o.wasm'));
const COST = !args.includes('--no-cost'), OLDER = !args.includes('--no-older');
const NAMES = { O1: 'bits', O2: 'one is one', O3: 'what is dropped', O4: 'it walks back', O5: 'it stands level',
  O6: 'the energy\'s look', O7: 'the rest' };
const GATES = Object.keys(NAMES), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const file = (f) => readFileSync(join(here, f)), sci = (x, n = 1) => x.toExponential(n);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), joules = (x) => (1000.0 * x).toFixed(1);
for (const p of [wasmPath, join(here, 'pins5o.json')]) {
  if (!existsSync(p)) { console.log(`gate5o: ${p} is absent`); process.exit(1); }
}
const { pins, word } = S, mod = new WebAssembly.Module(readFileSync(wasmPath));
const block = ({ u8 }, at, n) => new Float64Array(u8.slice(at, at + (8 * n)).buffer);
const lay = ({ u8 }, at, v) => u8.set(new Uint8Array(v.buffer, v.byteOffset, v.byteLength), at);
const older = OLDER ? new Promise((done) => {
  const all = [join(here, 'gate5z.mjs'), wasmPath, '--no-cost', '--no-older'];
  execFile(process.execPath, all, { encoding: 'utf8', maxBuffer: 1 << 26 }, (e, out) => done(out));
}) : null;

// ---- O1: the scripts, each on a new instance ----------------------------------------------------------------------
let records = 0;
want('O1', same(S.NAMES, Object.keys(pins.scripts)) && same(pins.fields, S.FIELDS),
  'the pins name other scripts or fields');
test('O1', () => {
  for (const [n, v] of Object.entries(S.hashes(mod))) {
    want('O1', BigInt(pins.hashes[n]) === v, `the hash ${n} is ${L.hex64(v)}, the pins' ${pins.hashes[n]}`);
  }
});
for (const nm of S.NAMES) test('O1', () => {
  const { recs } = S.run(mod, nm, pins.hashes), apart = S.apart(nm, recs);
  want('O1', apart === null, apart);
  records += recs.length;
});
read('O1', `${records} records`);

// ---- O2: the box of S5z's pins, its clocks set to one after the scene stands --------------------------------------
test('O2', () => {
  let set = 0;
  const { recs } = Z.run(mod, 'box', Z.pins.hashes, { after: (m, i, [name]) => {
    if (name !== 'k_column') return;
    const { dt } = L.bankRecord(m.d, 4);
    K.need(m, m.X.o_beat(dt, 1, 1) === 0, 'o_beat');
    if (word(m, 'm') === 1 && word(m, 'tau') === dt) set++;
  } });
  const apart = Z.apart('box', recs);
  want('O2', set === 1, 'no clock of one stands');
  want('O2', apart === null, apart);
  read('O2', `the ${recs.length} records of S5z's box come back under a beat of one step of the law's own`);
});

// ---- the scene that O3, O5 and O6 share ---------------------------------------------------------------------------
// 600 molecules of law 4 from the slab's ice: 1.5 ps in a bath at 500 K, 2 ps at 300 K, 0.25 ps free, all by the
// law's own step
let liquid = null, pick = null;
const scene = () => {
  if (liquid) return liquid;
  const m = K.scene(mod, 4, 600);
  K.bathed(m, 500.0, 1.5); K.bathed(m, 300.0, 2.0); K.free(m); m.X.m_advance(100);
  L.need(m.X.m_n() === 600 && m.X.m_temp() > 200.0 && m.X.m_temp() < 400.0, `the scene stands at ${m.X.m_temp()} K`);
  return (liquid = m);
};

// ---- O6: two readings of one walk, no beat set --------------------------------------------------------------------
// This file's own level: the potential that stood before a step, and the step's m_e_test less its potential, which is
// the kinetic energy about the look that the step left.
test('O6', () => {
  const m = scene(), { X } = m, n = X.m_n(), at = [], old = [], dt = K.stepOf(m);
  let off = 0.0;
  for (let q = 0; q < 400; q++) {
    const pot = X.m_e_pot();
    X.m_advance(1);
    off = Math.max(off, Math.abs((pot + (X.m_e_test() - X.m_e_pot())) - X.o_level()));
    at.push(X.o_level() / n); old.push(X.m_energy() / n);
  }
  const [a, b] = [at, old].map((v) => K.readings(v, dt).noise);
  want('O6', off <= 1e-8, `o_level is ${off} kJ/mol off the potential and the kinetic energy of one look`);
  want('O6', a < 0.2 * b, `the noise of o_level is ${joules(a)} J/mol a molecule, m_energy's ${joules(b)}`);
  read('O6', `over ${at.length} steps of ${1000 * dt} fs the noise of o_level is ${joules(a)} J/mol a molecule and `
    + `m_energy's ${joules(b)}, ${(a / b).toFixed(3)} of it; the bar is 0.2`);
});

// ---- O3: this file's own sums -------------------------------------------------------------------------------------
// the third look of a list of powers at a step of 2k looks, kJ/mol a molecule
const thirdOf = (P, k, n, tau) => {
  let z = 0.0;
  const count = P.length - (2 * k);
  for (let q = 0; q < count; q++) z += ((P[q] + P[q + (2 * k)]) - (2.0 * P[q + k])) ** 2;
  return (0.5 * k * tau * Math.sqrt(z / count)) / n;
};
// The pick of B6 on the looks alone. t[p][k] is part p's third look at 2.5k fs, and b counts the beat in 2.5 fs. A
// beat at which no count of steps stands is halved, and at 2.5 fs the pick is refused. A step stands inside B7's
// bounds, 0.5 and 10 fs.
function pickOf(t, e) {
  const [whole, beats] = [e / 6.0, e / 16.0];
  const at = (p, x) => (x < 1.0 ? t[p][1] * x : t[p][Math.floor(x)] * ((x / Math.floor(x)) ** 3));
  const root = (...v) => Math.sqrt(v.reduce((s, x) => s + (x * x), 0.0));
  let b = 1;
  while (b < 8 && at(1, 2 * b) < beats) b *= 2;
  for (; b >= 1; b /= 2) for (let m = b === 8 ? 2 : 1; m <= (b === 1 ? 4 : 8); m++) {
    const [near, far] = [at(0, b / m), at(1, b)];
    if (root(near, at(2, b / m), far) >= whole) continue;
    for (let j = 1; j <= m; j++) {
      if (m % j) continue;
      const slow = at(2, b / j), all = root(near, slow, far), beat = j < m ? root(slow, far) : m > 1 ? far : 0.0;
      if (j === m || (all < whole && beat < beats)) return { b, m, j, all, beat };
    }
  }
  return null;
}
const nearly = (x, y, by = 1e-10) => Math.abs(x - y) <= by * Math.max(Math.abs(x), Math.abs(y));
// the table that stands, read by o_power: this file's third looks beside o_third's, its kT/sqrt(n) and its pick,
// then o_pick's. The return is this file's pick, or null
function readTable(m, looks, where) {
  const { X } = m, n = X.m_n(), tau = word(m, 'tau');
  const P = [0, 1, 2, 4].map((p) => Float64Array.from({ length: looks }, (_, q) => X.o_power(p, q)));
  const t = [0, 1, 2].map((p) => [0.0, ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => thirdOf(P[p], k, n, tau))]);
  t.forEach((v, p) => v.forEach((x, k) => {
    if (k) want('O3', nearly(x, X.o_third(p, k)), `${where}: the third look of the ${K.PARTS[p]} at ${2.5 * k} fs is `
      + `${X.o_third(p, k)}, this file's ${x}`);
  }));
  const e = (K.KB * K.mean(P[3])) / Math.sqrt(n), own = pickOf(t, e), was = X.o_refusals(), got = X.o_pick();
  const theirs = got < 0 ? null : K.picked(m), say = (c) => (c ? `${c.beat ?? 0} ps in ${c.m} and ${c.j}` : 'none');
  if (!own) {
    want('O3', got === -1 && X.o_why() === 6 && X.o_refusals() === was + 1 && word(m, 'm') === 1
      && word(m, 'tau') === tau, `${where}: no choice stands, and o_pick gives ${got}, code ${X.o_why()}`);
    return null;
  }
  const mine = { ...own, beat: 0.0025 * own.b, off: own.beat };
  want('O3', theirs && got === own.m && theirs.m === own.m && theirs.j === own.j && nearly(theirs.beat, mine.beat),
    `${where}: the pick is ${say(theirs)}, this file's ${say(mine)}`);
  if (theirs) {
    want('O3', nearly(theirs.e, e) && nearly(theirs.parts, own.all) && nearly(theirs.beats, mine.off),
      `${where}: the pick's words are ${theirs.e}, ${theirs.parts} and ${theirs.beats}, this file's ${e}, `
      + `${own.all} and ${mine.off}`);
  }
  return mine;
}
// a table laid in memory: each part's power a sum of three waves, 400 looks at 1.25 fs about 300 K
function laidTable(m, draw) {
  const n = m.X.m_n(), v = new Float64Array(8 * 400), e = (K.KB * 300.0) / Math.sqrt(n);
  // the shortest and the longest period of a part, fs, and the third look at 2.5 fs of a wave of it, in e
  [[14.0, 60.0, 1.6], [40.0, 400.0, 0.04], [14.0, 90.0, 1.6]].forEach(([from, to, top], p) => {
    const size = top * e * (10.0 ** (-3.0 * draw.u()));
    for (let w = 0; w < 3; w++) {
      const turn = (2.0 * Math.PI * 1.25) / (from * ((to / from) ** draw.u())), phase = 2.0 * Math.PI * draw.u();
      const a = (size * n) / (0.5 * K.LOOK * (2.0 - (2.0 * Math.cos(turn))));
      for (let q = 0; q < 400; q++) v[(8 * q) + p] += a * Math.sin((turn * q) + phase);
    }
  });
  for (let q = 0; q < 400; q++) v[(8 * q) + 4] = 290.0 + (20.0 * draw.u());
  K.need(m, m.X.o_beat(K.LOOK, 1, 1) === 0, 'o_beat');
  lay(m, S.OTAB5, v);
  m.d.setInt32(S.OW5 + S.HEAD.looks[0], 400, true);
}
test('O3', () => {
  // the powers of ten looks from the forces that stand in $OPUSH5 and the two velocities about the look, and the
  // whole's force and potential left as they were
  const m = scene(), { X } = m, n = X.m_n(), sites = 9 * n;
  const most = (v) => v.reduce((a, x) => Math.max(a, Math.abs(x)), 0.0);
  K.need(m, X.o_beat(K.LOOK, 1, 1) === 0, 'o_beat');
  X.o_beats(1);   // look5o.mjs says why the first step after a change of clock is not looked at
  let off = 0.0, parts = 0.0, open = null;
  for (let q = 0; q <= 400; q++) {
    if (q) X.o_beats(1);
    if (open) {
      const [a, b] = [S.VB5, S.V5].map((at) => block(m, at, sites));
      open.power = open.F.map((f) => f.reduce((s, x, i) => s + (0.5 * x * (a[i] + b[i])), 0.0));
      open.size = open.F.map((f) => f.reduce((s, x, i) => s + Math.abs(0.5 * x * (a[i] + b[i])), 0.0));
      open.kin = X.m_e_test() - X.m_e_pot();
    }
    const stood = q < 10 ? [X.m_e_pot(), block(m, S.F5, sites)] : null, got = X.o_look();
    want('O3', got === q && word(m, 'open') === 1, `look ${q} gives ${got}`);
    if (open) {
      off = Math.max(off, ...open.power.map((p, k) => Math.abs(X.o_power(k, q - 1) - p) / open.size[k]));
      const kin = X.o_power(3, q - 1), temp = kin / (3.0 * n * K.KB);
      want('O3', nearly(kin, open.kin, 1e-9) && nearly(X.o_power(4, q - 1), temp, 1e-9),
        `look ${q - 1} holds ${kin} kJ/mol and ${X.o_power(4, q - 1)} K, this file's ${open.kin} and ${temp}`);
    }
    open = null;
    if (stood) {
      const F = [0, 1, 2].map((p) => block(m, S.OPUSH5 + (p * S.SITE_BYTES), sites)), [pot, was] = stood;
      const now = block(m, S.F5, sites);
      // a walk under a part of the force alone falls into itself, so the test goes no further
      L.need(X.m_e_pot() === pot && now.every((x, i) => x === was[i]),
        `look ${q} moves the force or the potential`);
      parts = Math.max(parts, most(now.map((x, i) => (F[0][i] + F[1][i] + F[2][i]) - x)) / most(now));
      open = { F };
    }
  }
  want('O3', off <= 1e-12, `a power is ${off} of its terms' sizes off this file's`);
  want('O3', parts <= 1e-12, `the parts' forces add to the whole's within ${parts} of the largest`);
  const mine = readTable(m, 400, 'on 400 looks');
  if (mine && word(m, 'm') === mine.m) pick = K.picked(m);
  read('O3', `400 looks of 600 molecules: the powers within ${sci(off)} of their terms' sizes, the parts' forces `
    + `within ${sci(parts)} of the whole's largest, the 24 third looks and the pick this file's own: `
    + `${pick ? K.clockText(pick) : 'none'}`);
  // tables of waves
  const box = K.scene(mod, 4, 120), draw = G5.draws(23), kinds = new Map(), COUNT = 200;
  for (let q = 0; q < COUNT; q++) {
    laidTable(box, draw);
    const p = readTable(box, 400, `table ${q + 1}`), name = p ? `${p.b} ${p.m} ${p.j}` : 'none';
    kinds.set(name, (kinds.get(name) ?? 0) + 1);
  }
  const slow = [...kinds.keys()].filter((k) => { const [, a, b] = k.split(' '); return b && a !== b; }).length;
  want('O3', kinds.size >= 12 && slow >= 3 && kinds.has('none'), `the tables pick ${[...kinds.keys()].join(', ')}: `
    + 'too few clocks, or none refused');
  read('O3', `${COUNT} tables of waves pick ${kinds.size - 1} clocks, ${slow} with the third water on its own beat, `
    + `and ${kinds.get('none')} refuse`);
});

// ---- O4: the walk back --------------------------------------------------------------------------------------------
// A step leaves the velocity half a step past its look. So the walk back starts from the sites of the last common
// look, the pass made there by o_beat, and the velocities of the step after it, turned.
test('O4', () => {
  const told = [];
  for (const [beat, n, j] of [[0.01, 3, 3], [0.01, 4, 2], [0.01, 2, 1], [0.0025, 1, 1]]) {
    const m = K.scene(mod, 4, 120), { X } = m, sites = 9 * X.m_n(), tau = beat / n;
    K.bathed(m, 300.0, 0.4); K.free(m);
    K.need(m, X.o_beat(tau, n, j) === 0, 'o_beat');
    const from = block(m, S.R5, sites);
    X.o_beats(40);
    const at = block(m, S.R5, sites);
    want('O4', word(m, 's') === 0, `after 40 beats s is ${word(m, 's')}`);
    X.m_advance(1);
    const turned = block(m, S.V5, sites).map((x) => -x);
    lay(m, S.R5, at);
    K.need(m, X.o_beat(tau, n, j) === 0, 'o_beat');
    want('O4', word(m, 's') === 0, `o_beat inside a beat leaves s at ${word(m, 's')}`);
    lay(m, S.V5, turned);
    X.o_beats(40);
    const back = block(m, S.R5, sites);
    const apart = (a) => Math.max(...Array.from({ length: sites / 3 }, (_, i) => Math.hypot(...[0, 1, 2].map((c) => {
      return a[(3 * i) + c] - from[(3 * i) + c];
    }))));
    const off = apart(back), gone = apart(at);
    want('O4', off <= 1e-6 && gone > 0.1, `at ${K.clockText({ beat, m: n, j })} a site stands ${off} angstrom off `
      + `where it stood, ${gone} at the turn`);
    told.push(`${1000 * beat} fs in ${n} (${j}) within ${sci(off)}`);
  }
  // a step between two looks reads the pairs from a list: twins in the middle of a beat, a water of one place set
  // aside in both, step alike with the list and without it
  const twins = [0, 1].map(() => {
    const m = K.scene(mod, 4, 120);
    K.bathed(m, 300.0, 0.4); K.free(m);
    K.need(m, m.X.o_beat(0.005, 2, 2) === 0, 'o_beat');
    return m;
  });
  for (const [aside, where] of [[0.0, 'as it stands'], [1.5, 'with a water set 1.5 angstrom aside']]) {
    const listed = twins.map((m, i) => {
      for (let a = 0; a < 3; a++) {
        const at = S.R5 + (72 * 7) + (24 * a);
        m.d.setFloat64(at, m.d.getFloat64(at, true) + aside, true);
      }
      const on = m.d.getInt32(S.OHEAD5, true);
      if (i) m.d.setInt32(S.OHEAD5, 0, true);
      m.X.m_advance(2);   // the second step's velocity holds the push of the first's pass
      return on;
    });
    const [a, b] = twins.map((m) => m.X.m_state_digest());
    want('O4', same(listed, [1, 1]) && a === b, `a step between two looks, ${where}: the list is `
      + `${a === b ? 'not laid' : 'not the scan\'s'}`);
  }
  read('O4', `120 waters, 40 beats out and 40 back, angstrom: ${told.join(', ')}; the list of a beat's pairs `
    + 'is the scan\'s');
});

// ---- O5: 4 ps at the pick -----------------------------------------------------------------------------------------
test('O5', () => {
  L.need(pick, 'no pick stands to walk at');
  const m = scene(), { X } = m;
  K.need(m, X.o_beat(pick.tau, pick.m, pick.j) === 0, 'o_beat');
  const { slope, noise } = K.readings(K.levels(m, Math.round(4.0 / pick.beat)), pick.beat), of = noise / pick.parts;
  want('O5', Math.abs(slope) < 0.008, `the energy goes ${joules(slope)} J/mol a molecule a ps; the bar is 8`);
  want('O5', of >= 0.5 && of <= 2.0, `the noise is ${joules(noise)} J/mol a molecule, ${of} of the third looks in `
    + `squares, ${joules(pick.parts)}`);
  read('O5', `4 ps at ${K.clockText(pick)}: the slope ${joules(slope)} J/mol a molecule a ps, the noise `
    + `${joules(noise)}, ${of.toFixed(2)} of the third looks in squares; ${X.m_temp().toFixed(0)} K at its end`);
});

// ---- O7: the refusals, in the order of B7 -------------------------------------------------------------------------
const IDLE = ['m', 'j', 's', 'looks', 'open', 'split', 'tau', 'wn', 'wf', 'w3'];
test('O7', () => {
  const m = G.start(mod, 4), { X } = m, f = 0.001, tally = [0, 0];
  // what a refused call leaves: the state, the head past its two words, the table's first row
  const stays = () => [X.m_state_digest(), X.k_digest(), S.fnv(m.u8, S.OW5 + 8, S.OW_BYTES - 8),
    S.fnv(m.u8, S.OTAB5, S.LOOK_BYTES)].join();
  const no = (code, name, ...a) => {
    const was = stays(), got = X[name](...a), where = `${name}(${a.join(', ')})`;
    tally[0]++; tally[1] = code;
    want('O7', got === -1 && X.o_why() === code && X.o_refusals() === tally[0], `${where} gives ${got}, code `
      + `${X.o_why()}, ${X.o_refusals()} refusals; the brief's is code ${code}, ${tally[0]}`);
    want('O7', stays() === was, `${where} is refused, and a word moved`);
  };
  const yes = (name, ...a) => want('O7', X[name](...a) >= 0 && X.o_refusals() === tally[0],
    `${name}(${a.join(', ')}) is refused, code ${X.o_why()}`);
  const idle = (where) => {
    const on = IDLE.filter((w) => word(m, w) !== 0);
    want('O7', !on.length, `${where} leaves ${on.map((w) => `${w} ${word(m, w)}`).join(', ')}`);
  };
  no(1, 'o_beat', 2.5 * f, 1, 1); no(1, 'o_beat', 2.5 * f, 9, 1); no(1, 'o_look'); no(1, 'o_pick');
  const stand = () => { G.column(m, 1, 29.5, 10.22); K.bathed(m, 300.0, 0.1); K.free(m); };
  stand(); idle('a scene laid');
  const own = K.stepOf(m), steps = (name, ...a) => {
    const was = X.m_steps();
    X[name](...a);
    return Number(X.m_steps() - was);
  };
  for (const [t, n, j] of [[2.5, 0, 1], [2.5, 9, 1], [2.5, -1, 1], [2.5, 4, 3], [2.5, 2, 0], [2.5, 2, 4], [0.4, 1, 1],
    [12.5, 1, 1], [NaN, 1, 1], [3.0, 1, 1], [2.5, 3, 1], [2.5 * (1 + (2 ** -38)), 4, 2]]) {
    no(4, 'o_beat', t * f, n, j);
  }
  yes('o_beat', 2.5 * f * (1 + (2 ** -42)), 4, 2); yes('o_beat', (10.0 * f) / 3.0, 3, 3);
  no(3, 'o_look'); no(3, 'o_pick');
  want('O7', steps('o_beats', 2) === 6 && steps('m_frame', 1) === 6,
    'at a third of 10 fs two beats or a frame is not 6 steps');
  // the looks: a walk of no step or of two begins the table again, and one of one step closes a look
  yes('o_beat', K.LOOK, 1, 1); no(5, 'o_pick');
  want('O7', steps('m_frame', 1) === 16, 'a frame at 1.25 fs is not 16 steps');
  const looks = [0, 1, 1, 0, 1, 2, 1].map((n) => { X.m_advance(n); return X.o_look(); });
  want('O7', same(looks, [0, 1, 2, 0, 1, 0, 1]), `looks after 0, 1, 1, 0, 1, 2 and 1 steps give ${looks}`);
  m.d.setInt32(S.OW5 + S.HEAD.looks[0], S.LOOKS, true);
  no(5, 'o_look');
  yes('o_beat', 2.5 * f, 1, 1);
  m.d.setInt32(S.OW5 + S.HEAD.looks[0], 400, true);
  no(5, 'o_pick');
  // a frame, a scene, a law and a boot each give the head back its zeros and the law its own step
  const beat = () => { yes('o_beat', 2.5 * f, 4, 2); X.m_advance(3); };
  const plain = (where) => {
    idle(where);
    const got = steps('m_frame', 1);
    want('O7', got === 8, `after ${where} a frame is ${got} steps`);
  };
  beat(); X.m_set_frame(14.75, 14.75, 5.11, 6.0); idle('a frame set');
  no(2, 'o_beat', 2.5 * f, 9, 1); no(2, 'o_look'); no(2, 'o_pick'); plain('a frame set');
  stand(); beat(); X.m_boot(); idle('m_boot');
  G.lay(m, 3); stand(); beat(); G.lay(m, 4); idle('a law laid');
  // a clock is not kept through a new scene: the scene after it walks as on an instance that had none
  stand(); beat(); stand();
  const fresh = K.scene(mod, 4, 120);
  K.bathed(fresh, 300.0, 0.1); K.free(fresh);
  [m, fresh].forEach((v) => v.X.m_advance(40));
  want('O7', X.m_state_digest() === fresh.X.m_state_digest(), 'a scene laid after a beat walks another walk');
  plain('a scene laid');
  want('O7', own === 0.0025, `the law's step is ${own}`);
  read('O7', `${tally[0]} calls refused by the codes 1 to 5, and 6 in O3`);
});

// ---- O7, on: the regime -------------------------------------------------------------------------------------------
test('O7', () => {
  const namesOf = (m) => WebAssembly.Module.exports(m).map((e) => e.name), got = namesOf(mod);
  const all = [...namesOf(new WebAssembly.Module(file('kernel_s5z.wasm'))), ...['beat', 'beats', 'level', 'look',
    'third', 'power', 'pick', 'refusals', 'why'].map((n) => `o_${n}`)];
  want('O7', same([...got].sort(), [...all].sort()),
    `the exports: more ${got.filter((x) => !all.includes(x))}, missing ${all.filter((x) => !got.includes(x))}`);
  want('O7', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const { memory } = S.fresh(mod).X, pages = memory.buffer.byteLength / 65536;
  let grew = true;
  try { memory.grow(1); } catch { grew = false; }
  want('O7', pages === S.PAGES && !grew, `the memory holds ${pages} pages${grew ? ' and grows' : ''}`);
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('O7', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  const text = spawnSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout;
  const base = Object.fromEntries([...text.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)]
    .map((m) => [m[1], Number(m[2]) >>> 0]));
  const regions = [['ZNEAR5', Z.ZNEAR5, Z.ZNEAR_BYTES], ['OW5', S.OW5, S.OW_BYTES],
    ['OPUSH5', S.OPUSH5, S.OPUSH_BYTES], ['OTAB5', S.OTAB5, S.OTAB_BYTES]];
  regions.forEach(([n, a, size], i) => {
    want('O7', base[n] === a && a % 64 === 0, `the base ${n} is ${base[n]}, the map's ${a}`);
    const [next, end] = regions[i + 1] ?? ['the end', S.PAGES * 65536];
    want('O7', a + size <= end, `${n} runs into ${next}`);
    for (const [o, at] of Object.entries(base)) {
      want('O7', o === n || !(at >= a && at < a + size), `the base ${o} stands inside ${n}`);
    }
  });
  const sha = (b) => createHash('sha256').update(b).digest('hex');
  for (const l of ['x', 'y', 'z', 'o'].map((t) => `pins5${t}.sha256`).filter((f) => existsSync(join(here, f)))) {
    for (const row of file(l).toString().trim().split('\n')) {
      const [is, f] = row.trim().split(/\s+/);
      want('O7', sha(file(f)) === is, `${f} is not the bytes that ${l} lists`);
    }
  }
  read('O7', `${got.length} exports, ${pages} pages, no import`);
});

// ---- O1's older gate, and O7's time -------------------------------------------------------------------------------
if (older) {
  const out = await older, line = (w) => [...out.matchAll(new RegExp(`^(Z\\d+) [^:]*: ${w}`, 'gm'))].map((m) => m[1]);
  // S5z's own list of exports is the one text that this module answers with more
  const only = /^Z6 [^:]*: FAIL \(the exports: more (o_\w+,?)+, missing \)$/m.test(out);
  // and FZ3, which is red on S5z's own module, reads here what it reads there
  const miss = /^Z7 [^:]*: FAIL \(60 triples .* within 0\.636, .* the bar is 0\.61\)$/m.test(out);
  want('O1', same(line('FAIL'), ['Z6', 'Z7']) && line('PASS').length === 5 && only && miss,
    `gate5z.mjs on this module: red ${line('FAIL')}, ${line('PASS').length} green, `
      + `${only ? 'Z6 by its exports' : 'Z6 not by its exports alone'}, Z7 ${miss ? 'as S5z reads it' : 'apart'}`);
  read('O1', 'gate5z.mjs green but Z6, which holds S5z\'s own list of exports, and Z7, the miss 0.636 that is red '
    + 'on S5z\'s own module');
} else read('O1', 'gate5z.mjs not run (--no-older)');
let cost = 'not read (--no-cost)';
if (COST) test('O7', () => {
  L.need(pick, 'no pick stands to be timed');
  const clocks = [{ law: 4, tau: pick.tau, m: pick.m, j: pick.j }], c = T.costs(wasmPath, clocks);
  want('O7', c.law4_ratio <= 0.7, `FO1: a picosecond at the pick is ${c.law4_ratio} of one at the law's own step`);
  read('O7', `a picosecond at the pick ${c.law4_ratio.toFixed(2)} of one at the law's own step, the bar 0.70`);
  cost = T.costLine(c, clocks);
}); else read('O7', 'the time not read (--no-cost)');

for (const g of GATES) {
  console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]})` : `PASS (${(reads[g] ?? []).join('; ')})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length, seconds = ((performance.now() - t0) / 1000).toFixed(0);
console.log(`the gate took ${seconds} s`);
console.log(`S5o kernel gates: ${green}/${GATES.length} (${records} records)`);
console.log(`cost: ${cost}`);
process.exit(green === GATES.length ? 0 : 1);
