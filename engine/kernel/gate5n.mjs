// The gate of the count (briefs/COUNT.md, part 5, N1 to N6).
// usage: node gate5n.mjs [kernel_s5n.wasm] [--no-cost] [--no-older] [--older gate5y.mjs]
//   --no-cost leaves part 6's bar of time unread; --no-older leaves out N2's run of the older gate; --older names the
//   gate of the module below when it is not gate5y.mjs.
// N0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel5n_ref).
// N1 repeats the pins' calls (scripts5n.mjs). N2 to N6 hold the module to this file's own arithmetic: its own frame
// of a molecule, its own moments, its own pushes and turning pushes, the closed forms of one frequency. A test that
// traps is red and the tests after it still run.
import { existsSync, readFileSync } from 'node:fs';
import { execFile, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G from './grow5y.mjs';
import * as S from './scripts5n.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const oi = args.indexOf('--older'), OLD = oi < 0 ? 'gate5y.mjs' : args[oi + 1];
const wasmPath = resolve(args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--older')
  ?? join(here, 'kernel_s5n.wasm'));
const COST = !args.includes('--no-cost'), OLDER = !args.includes('--no-older');
const NAMES = { N1: 'bits', N2: 'the walk is not moved', N3: 'one frequency', N4: 'the pushes', N5: 'free turning',
  N6: 'the rest' };
const GATES = Object.keys(NAMES), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const sha = (f) => createHash('sha256').update(readFileSync(join(here, f))).digest('hex');
if (!existsSync(wasmPath)) { console.log(`gate5n: ${wasmPath} is absent`); process.exit(1); }

const mod = new WebAssembly.Module(readFileSync(wasmPath)), LAW = 3;
let at = {};
test('N6', () => { at = S.regions(wasmPath); });
const older = OLDER ? new Promise((done) => {
  const all = [join(here, OLD), wasmPath, '--no-cost', '--no-older'];
  execFile(process.execPath, all, { encoding: 'utf8', maxBuffer: 1 << 26 }, (e, out) => done(out));
}) : null;

// ---- the words the tests share ------------------------------------------------------------------------------------
const KB = 0.0083144626, ACCEL = 100.0, DT = 0.0025, LIGHT = 0.0299792458;   // kJ/mol/K; a push; ps; cm/ps
const E_IN_U = 1822.888486;                                                    // electrons' masses a mass unit
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]), add = (a, b) => a.map((x, i) => x + b[i]);
const less = (a, b) => a.map((x, i) => x - b[i]), times = (a, k) => a.map((x) => x * k);
const unit = (a) => times(a, 1.0 / Math.sqrt(dot(a, a)));
const over = (a, b) => [0, 1, 2].map((i) => (a[(i + 1) % 3] * b[(i + 2) % 3]) - (a[(i + 2) % 3] * b[(i + 1) % 3]));
const sum = (v) => v.reduce((a, b) => a + b, 0.0), sci = (x) => x.toExponential(1);
const nine = (m, base, q) => [0, 1, 2].map((s) => [0, 1, 2]
  .map((x) => m.d.getFloat64(base + (72 * q) + (24 * s) + (8 * x), true)));
const lay9 = (m, base, q, v) => v.flat().forEach((x, i) => m.d.setFloat64(base + (72 * q) + (8 * i), x, true));
const word = (m, o) => m.d.getFloat64(at.UW5 + o, true);
const start = () => Object.assign(G.start(mod, LAW), { at });
// an instance whose waters push on nothing: record 1 with every column of it left out
const still = () => {
  const m = Object.assign(S.fresh(mod), { at }), hash = BigInt.asIntN(64, S.fnv(m.u8, S.REC(1), 320));
  m.X.m_boot(); m.X.k_reset();
  if (m.X.l_law(1, 125, hash) !== 0) throw new Error(`l_law refused, code ${m.X.l_why()}`);
  return m;
};
function column(m, nz, side, rise, head) {
  if (m.X.k_column(nz, side, rise, head, C.ice(m)) !== 1) throw new Error(`k_column refused, code ${m.X.k_why()}`);
  return m.X.m_n();
}
// a molecule by its nine places: its centre, its axes, x across the arms, z along the bisector and y = z x x, and its
// sites from the centre; and the three moments about the axes
const masses = (m) => [0, 1, 2].map((s) => m.d.getFloat64(S.MOLTYPE5 + 32 + (8 * s), true));
function frame(m, q) {
  const r = nine(m, S.R5, q), w = masses(m), M = sum(w);
  const c = times(r.map((p, s) => times(p, w[s])).reduce(add), 1.0 / M), d = r.map((p) => less(p, c));
  const x = unit(less(r[1], r[2])), z = unit(less(add(r[1], r[2]), times(r[0], 2.0))), e = [x, over(z, x), z];
  const I = e.map((a) => sum(d.map((p, s) => w[s] * (dot(p, p) - (dot(p, a) ** 2)))));
  return { r, w, M, c, d, e, I };
}
const own = (I) => sum(I.map((x, a) => x / (I[(a + 1) % 3] * I[(a + 2) % 3])));   // choice 3's sum
const both = (I) => sum(I.map((x) => 2.0 / x));
// the unit of action from the units of the law's record, kJ/mol ps
function action(m) {
  const rec = S.REC(m.X.l_now()), E = m.d.getFloat64(rec + 32, true), L = m.d.getFloat64(rec + 40, true);
  return L * Math.sqrt(E / (ACCEL * E_IN_U));
}
const heights = (m, n) => Array.from({ length: n }, (_, q) => m.d.getFloat64(S.R5 + (72 * q) + 16, true));
// the molecules whose oxygen stands from lo to hi, by this file, against the module's list
function named(g, m, n, lo, hi) {
  const mine = heights(m, n).map((z, q) => [z, q]).filter(([z]) => z >= lo && z <= hi).map(([, q]) => q);
  const got = m.X.u_start(2, lo, hi), theirs = Array.from({ length: m.d.getInt32(at.UW5 + 16, true) },
    (_, i) => m.d.getInt32(at.UNAME5 + (4 * i), true));
  want(g, got === mine.length && theirs.join() === mine.join(),
    `u_start names ${theirs.length} molecules and returns ${got}; ${mine.length} stand between the heights`);
  return mine;
}
// the ice's column with its cells wide, 300 angstrom and more from one water to the next, and its room
const WIDE = [2400.0, 830.0, 1.0e6];

// ---- N1: bits -----------------------------------------------------------------------------------------------------
let records = 0;
if (!S.pins) want('N1', false, 'pins5n.json is absent');
else test('N1', () => {
  want('N1', S.pins.fields.join() === S.FIELDS.join(), `the pins name the fields ${S.pins.fields}`);
  const mine = S.hashes(mod), h64 = (x) => `0x${x.toString(16).padStart(16, '0')}`;
  for (const [n, h] of Object.entries(S.pins.hashes)) {
    want('N1', BigInt(h) === mine[n], `the hash ${n} is ${h64(mine[n])}, the pins' ${h}`);
  }
  for (const nm of S.NAMES) test('N1', () => {
    const { recs } = S.run(mod, at, nm, S.pins.hashes), apart = S.apart(nm, recs);
    want('N1', apart === null, apart);
    records += recs.length;
  });
  read('N1', `${records} records of ${S.NAMES.length} scripts, with the ring's bytes`);
});

// ---- N2: the walk is not moved ------------------------------------------------------------------------------------
// two instances of S5x's 120 waters, one under k_steps and one under u_steps with counts between, 1,200 steps
test('N2', () => {
  const two = [0, 1].map(() => {
    const m = start();
    column(m, 1, 29.5, 10.22, 30.0);
    m.X.m_set_bath(1, 300.0, 0.05); m.X.k_hold(1); m.X.k_steps(160);
    return m;
  }), [a, b] = two, zs = heights(a, 120).sort((x, y) => x - y);
  named('N2', b, 120, zs[12], zs[107]);
  const read1 = (m) => [m.X.m_state_digest(), m.X.k_digest(), m.X.l_digest(), m.X.m_e_pot(), m.X.m_e_kin()].join();
  const bytes = (m) => [S.R5, S.V5, S.F5].map((p) => Buffer.from(m.u8.slice(p, p + (72 * 120))));
  for (let turn = 0; turn < 3; turn++) {
    a.X.k_steps(400);
    want('N2', b.X.u_steps(400) === 0, `u_steps(400) is refused, code ${b.X.u_why()}`);
    if (turn === 2) want('N2', b.X.u_count(300.0) === 0, `u_count(300) is refused, code ${b.X.u_why()}`);
    want('N2', read1(a) === read1(b), `after ${400 * (turn + 1)} steps the digests or the energies part`);
  }
  want('N2', bytes(a).every((x, i) => x.equals(bytes(b)[i])), 'a place, a velocity or a force parts');
  read('N2', '1,200 steps of 120 waters by u_steps leave the digests, the places, the velocities and the forces that '
    + 'k_steps leaves');
  for (const l of ['pins5y.sha256', 'pins5n.sha256'].filter((f) => existsSync(join(here, f)))) {
    for (const line of readFileSync(join(here, l), 'utf8').trim().split('\n')) {
      const [is, f] = line.trim().split(/\s+/);
      want('N2', sha(f) === is, `${f} is not the bytes that ${l} lists`);
    }
  }
});

// ---- N3: one frequency --------------------------------------------------------------------------------------------
// Eight waters that never meet. Two hold travel, and two each turning, one with the cosine and one with the sine, so
// the products of two rows are the cosine of the time between them. The gate writes the ring's 256 rows and lays the
// waters' velocities before each of four takes, so that the module's own rows go on with the cosine. The sums hold
// what those takes multiply in and nothing else.
const T3 = 250.0, FIRST = 508, seen3 = { row: 0.0, off: 0.0, wave: 0.0 };
function one(cm) {
  const m = still(), { X, d } = m, om = 2.0 * Math.PI * LIGHT * cm, tick = 2 * DT;
  const n = column(m, 1, ...WIDE);
  for (let q = 8; q < n; q++) lay9(m, S.R5, q, nine(m, S.R5, q).map(([x, y, z]) => [x, y, z - 5000.0]));
  want('N3', named('N3', m, n, -1000.0, 1000.0).length === 8, 'eight waters are not named');
  const at256 = (q, r) => (q % 2 ? Math.sin : Math.cos)(om * tick * r), motion = (q) => q >> 1;
  const put = (r, q, c, x) => d.setFloat64(at.URING5 + (8 * S.place(8, r, q, c)), x, true);
  for (let r = 0; r < 256; r++) for (let q = 0; q < 8; q++) for (let c = 0; c < 6; c++) {
    put(r, q, c, (c < 3 ? 0 : c - 2) === motion(q) ? at256(q, r < FIRST - 256 ? r + 256 : r) : 0.0);
  }
  d.setBigInt64(at.UW5 + 24, BigInt(FIRST), true);
  const f = frame(m, 0);
  X.m_set_bath(0, 300.0, 0.5); X.k_hold(0);
  for (let q = 0; q < n; q++) lay9(m, S.V5, q, [[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
  for (let t = FIRST; t < 512; t++) {
    for (let q = 0; q < 8; q++) {
      const { d: arms, e } = frame(m, q), v = at256(q, t), a = motion(q) - 1;
      lay9(m, S.V5, q, arms.map((p) => (a < 0 ? [v, v, v] : over(times(e[a], v), p))));
    }
    want('N3', X.u_steps(2) === 0, `u_steps(2) is refused, code ${X.u_why()}`);
    for (let q = 0; q < 8; q++) for (let c = 0; c < 6; c++) {
      const is = d.getFloat64(at.URING5 + (8 * S.place(8, t % 256, q, c)), true);
      const due = (c < 3 ? 0 : c - 2) === motion(q) ? at256(q, t) : 0.0;
      seen3.row = Math.max(seen3.row, Math.abs(is - due));
      want('N3', Math.abs(is - due) < 1e-4, `the take of water ${q} reads ${is} in number ${c}, laid as ${due}`);
    }
  }
  want('N3', X.u_count(T3) === 0, `u_count(${T3}) is refused, code ${X.u_why()}`);
  // the closed forms of one frequency
  const kT = KB * T3, hb = action(m), h = hb * om / (2.0 * kT), e = Math.exp(-2.0 * h);
  const held = (h * (1.0 + e) / (1.0 - e)) - 1.0;
  const heat = ((2.0 * h) ** 2 * e / ((1.0 - e) ** 2)) - 1.0;
  const form = [h + Math.log((1.0 - e) / (2.0 * h)), held, heat, h * h / 6.0];
  const wide = [f.M, ...f.I].map((x) => held / (om * om) * kT * ACCEL / x);
  const part = (hb * hb * ACCEL / 24.0) * own(f.I) / kT, near = (is, due, what) => {
    seen3.off = Math.max(seen3.off, Math.abs((is / due) - 1.0));
    want('N3', Math.abs((is / due) - 1.0) <= 0.005, `${cm} cm-1: ${what} is ${is}, the closed form ${due}`);
  };
  const KIND = ['the free energy', 'the energy', 'the heat', 'the first order'];
  for (let k = 0; k < 4; k++) {
    for (let a = 0; a < 4; a++) near(X.u_read(k, a), (a ? 1 : 3) * form[k], `${KIND[k]} of motion ${a}`);
    const all = sum([0, 1, 2, 3].map((a) => X.u_read(k, a)));
    near(X.u_read(k, 4), all - (k < 2 ? part : 0.0), `${KIND[k]} of the whole, less choice 3's part`);
    want('N3', Math.abs(X.u_read(k, 4) - (all - (k < 2 ? part : 0.0))) < 1e-9 * (1.0 + Math.abs(all)),
      `${KIND[k]} of the whole is not its motions' sum less choice 3's part`);
  }
  for (let a = 0; a < 4; a++) near(X.u_read(4, a), wide[a], `the width of motion ${a}`);
  want('N3', X.u_read(4, 4) === 0.0, `the whole has a width, ${X.u_read(4, 4)}`);
  for (let s = 0; s < 3; s++) {
    const p = f.d[s], turn = f.e.map((ax, a) => wide[1 + a] * (dot(p, p) - (dot(p, ax) ** 2)));
    near(X.u_width(s), ((3.0 * wide[0]) + sum(turn)) / 3.0, `the width of site ${s}`);
  }
  // the shares: each motion's sum its weight, and the largest of them at the frequency that was written
  for (let a = 0; a < 4; a++) {
    const p = Array.from({ length: S.SHARES }, (_, j) => X.u_power(j, a)), top = p.indexOf(Math.max(...p));
    want('N3', Math.abs(sum(p) - (a ? 1 : 3)) < 1e-9, `motion ${a}'s shares sum to ${sum(p)}`);
    seen3.wave = Math.max(seen3.wave, Math.abs(X.u_wave(top) - cm));
    want('N3', Math.abs(X.u_wave(top) - cm) <= X.u_wave(1), `motion ${a}'s largest share: ${X.u_wave(top)} cm-1`);
  }
}
for (const cm of [200, 600, 1000]) test('N3', () => one(cm));
read('N3', `at 200, 600 and 1,000 cm-1 and ${T3} K every read of every motion and the widths stand within `
  + `${(100 * seen3.off).toFixed(2)}% of the closed forms, the largest share within ${seen3.wave.toFixed(1)} cm-1; `
  + `the module's own rows are the laid ones within ${sci(seen3.row)}`);

// ---- N4: the pushes -----------------------------------------------------------------------------------------------
// 360 waters are melted at 500 K and stand at 250 K, then walk free. At 40 frames the gate reads the forces.
test('N4', () => {
  const m = start(), { X } = m, n = column(m, 3, 22.4, 10.22, 10.0);
  X.k_hold(1); X.m_set_bath(1, 500.0, 0.05); X.k_steps(800); X.m_set_bath(1, 250.0, 0.05); X.k_steps(1200);
  X.m_set_bath(0, 250.0, 0.05);
  const zs = heights(m, n).sort((a, b) => a - b), lo = zs[Math.floor(n / 5)], hi = zs[Math.floor((4 * n) / 5)];
  const list = named('N4', m, n, lo, hi), square = [0.0, 0.0, 0.0, 0.0];
  let temp = 0.0;
  for (let k = 0; k < 40; k++) {
    if (X.u_steps(32) !== 0) throw new Error(`u_steps refused, code ${X.u_why()}`);
    temp += X.m_temp() / 40.0;
    for (const q of list) {
      const { M, d, e, I } = frame(m, q), F = nine(m, S.F5, q), all = F.reduce(add);
      const turn = F.map((p, s) => over(d[s], p)).reduce(add);
      square[0] += dot(all, all) / M;
      for (let a = 0; a < 3; a++) square[1 + a] += (dot(turn, e[a]) ** 2) / I[a];
    }
  }
  want('N4', X.u_count(temp) === 0, `u_count(${temp}) is refused, code ${X.u_why()}`);
  const kT = KB * temp, hb = action(m);
  const mine = square.map((x) => (hb * hb * ACCEL / (24.0 * kT * kT)) * x / (40 * list.length));
  const short = (v) => v.map((x) => x.toFixed(2)).join(', ');
  const theirs = [0, 1, 2, 3, 4].map((a) => kT * X.u_read(3, a)), off = (theirs[4] / sum(mine)) - 1.0;
  want('N4', Math.abs(off) <= 0.04, `the pushes read ${sum(mine).toFixed(3)} kJ/mol a molecule and read 3 is `
    + `${theirs[4].toFixed(3)}, ${(100 * off).toFixed(1)}% apart`);
  read('N4', `${list.length} waters of ${n} at ${temp.toFixed(0)} K, 40 frames: the pushes read `
    + `${sum(mine).toFixed(3)} kJ/mol a molecule and read 3 is ${theirs[4].toFixed(3)}, ${(100 * off).toFixed(1)}%; `
    + `by motion ${short(mine)} and ${short(theirs.slice(0, 4))}`);
});

// ---- N5: free turning ---------------------------------------------------------------------------------------------
// 1,200 waters that never meet, each with a travel and a turning drawn at 300 K; every motion's mean square is then
// brought to its share of the heat
test('N5', () => {
  const T = 300.0, m = still(), { X } = m, n = column(m, 10, ...WIDE), { u } = G.draws(5), kT = KB * T;
  const normal = () => Math.sqrt(-2.0 * Math.log(1.0 - u())) * Math.cos(2.0 * Math.PI * u());
  const { M, I } = frame(m, 0), size = [M, M, M, ...I];
  const draw = Array.from({ length: n }, () => size.map((x) => normal() * Math.sqrt(kT * ACCEL / x)));
  size.forEach((x, c) => {
    const k = Math.sqrt((kT * ACCEL / x) / (sum(draw.map((v) => v[c] ** 2)) / n));
    draw.forEach((v) => { v[c] *= k; });
  });
  for (let q = 0; q < n; q++) {
    const { d, e } = frame(m, q), v = draw[q].slice(0, 3);
    const w = e.map((ax, a) => times(ax, draw[q][3 + a])).reduce(add);
    lay9(m, S.V5, q, d.map((p) => add(v, over(w, p))));
    lay9(m, S.F5, q, [[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
  }
  X.m_set_bath(0, T, 0.05); X.k_hold(0);
  want('N5', X.u_start(2, -1.0e5, 1.0e5) === n, `u_start names ${m.d.getInt32(at.UW5 + 16, true)} waters of ${n}`);
  want('N5', X.u_steps(1040) === 0, `u_steps is refused, code ${X.u_why()}`);
  want('N5', X.m_e_pot() === 0.0, `the waters meet: ${X.m_e_pot()} kJ/mol`);
  want('N5', X.u_count(T) === 0, `u_count(${T}) is refused, code ${X.u_why()}`);
  const hb = action(m), due = -(hb * hb * ACCEL / 24.0) * (both(I) - own(I)), is = kT * X.u_read(0, 4);
  want('N5', Math.abs(due + 0.033) < 0.001, `the gate's own formula reads ${due} kJ/mol; the brief has -0.033`);
  want('N5', Math.abs(is - due) <= 0.005, `the free energy added is ${is} kJ/mol, the free turning's ${due}`);
  // the first order of the energy with the shares held is twice the free energy's; choice 3's part comes off once
  const held = (hb * hb * ACCEL / 24.0) * ((3.0 * own(I)) - (2.0 * both(I))), energy = kT * X.u_read(1, 4);
  want('N5', Math.abs(energy - held) <= 0.005, `the energy with the shares held is ${energy} kJ/mol, not ${held}`);
  read('N5', `${n} waters that never meet read ${is.toFixed(4)} kJ/mol a molecule, the exact ${due.toFixed(4)}; `
    + `the energy with the shares held ${energy.toFixed(4)}, the closed form ${held.toFixed(4)}`);
});

// ---- N6: the rest -------------------------------------------------------------------------------------------------
// a refused call returns -1 and moves its own two words alone
test('N6', () => {
  let count = 0;
  const m = start(), { X, d } = m, sums = () => S.fnv(m.u8, at.USUM5, S.REGIONS.USUM5);
  const kept = () => [X.u_digest(), X.m_state_digest(), X.k_digest(), sums(),
    S.fnv(m.u8, at.UW5 + 8, 504), S.fnv(m.u8, at.UNAME5, 4800)].join();
  const no = (code, name, ...a) => {
    const was = kept(), n = X.u_refusals(), ret = X[name](...a), what = `${name}(${a.join(', ')})`;
    want('N6', ret === -1 && X.u_why() === code, `${what} returns ${ret}, code ${X.u_why()}; the brief has ${code}`);
    want('N6', X.u_refusals() === n + 1, `${what} is refused and the count of refusals moves ${X.u_refusals() - n}`);
    want('N6', kept() === was, `${what} is refused and moves a byte`);
    count++;
  };
  const yes = (ok, what) => want('N6', ok, `${what} is refused, code ${X.u_why()}`);
  no(5, 'u_steps', 2); no(5, 'u_count', 300.0);
  no(1, 'u_start', 2, 0.0, 1.0);
  const n = column(m, 1, 29.5, 10.22, 30.0);
  no(5, 'u_steps', 2);
  no(2, 'u_start', 0, -1e3, 1e3); no(2, 'u_start', 9, -1e3, 1e3); no(2, 'u_start', -1, -1e3, 1e3);
  no(4, 'u_start', 2, NaN, 1e3); no(4, 'u_start', 2, -1e3, NaN); no(4, 'u_start', 2, 1.0, 0.0);
  no(3, 'u_start', 2, 1e4, 2e4);
  // the scene is not one of rigid waters: a site fewer in the type's row
  const sites = d.getInt32(S.MOLTYPE5, true);
  d.setInt32(S.MOLTYPE5, 2, true); no(1, 'u_start', 2, -1e3, 1e3); d.setInt32(S.MOLTYPE5, sites, true);
  X.m_set_bath(1, 300.0, 0.05);
  yes(X.u_start(2, -1e3, 1e3) === n && X.u_steps(64) === 0, 'a start and 64 steps');
  no(7, 'u_count', 300.0);
  no(2, 'u_start', 0, -1e3, 1e3); no(3, 'u_start', 2, 1e4, 2e4);   // a refused start leaves the last one
  yes(X.u_steps(960) === 0, 'u_steps(960)');
  X.k_steps(1); no(5, 'u_steps', 2);                                // another call moved the walk
  const takes = d.getBigInt64(at.UW5 + 24, true);
  want('N6', takes === 512n, `after 1,024 steps ${takes} takes`);
  for (const T of [0.0, -300.0, 0.5, 10001.0, NaN]) no(6, 'u_count', T);
  yes(X.u_count(300.0) === 0, 'u_count(300)');
  // a reading out of range is 0
  for (const [name, ...a] of [['u_read', 5, 0], ['u_read', 0, 5], ['u_read', -1, 0], ['u_power', 1024, 0],
    ['u_power', 0, 5], ['u_wave', -1], ['u_width', 3]]) {
    want('N6', X[name](...a) === 0.0, `${name}(${a}) is ${X[name](...a)}, out of range`);
  }
  yes(X.u_start(1, -1e3, 1e3) === n && X.u_steps(8) === 0, 'a start at gap 1');
  want('N6', d.getBigInt64(at.UW5 + 24, true) === 8n && word(m, 128) === 0.0, 'a start leaves the last takes');
  d.setBigInt64(at.UW5 + 24, 512n, true); m.u8.fill(0, at.USUM5, at.USUM5 + 8); no(9, 'u_count', 300.0);
  // record 0 is written in kJ/mol and angstrom: its units hold no electron
  G.lay(m, 0); column(m, 1, 29.5, 10.22, 30.0); no(8, 'u_start', 2, -1e3, 1e3);
  read('N6', `${count} calls refused by their codes, no byte moved`);
});
test('N6', () => {
  const names = (x) => WebAssembly.Module.exports(x).map((e) => e.name), got = names(mod);
  const all = ['start', 'steps', 'take', 'count', 'read', 'power', 'wave', 'width', 'refusals', 'why', 'digest'];
  const lost = [...names(new WebAssembly.Module(readFileSync(join(here, 'kernel_s5y.wasm')))),
    ...all.map((x) => `u_${x}`)].filter((x) => !got.includes(x));
  want('N6', lost.length === 0, `the module does not export ${lost.join(', ')}`);
  want('N6', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const { memory } = S.fresh(mod).X, pages = memory.buffer.byteLength / 65536;
  let grew = true;
  try { memory.grow(1); } catch { grew = false; }
  // the regions: whole, apart, from a page's first byte, over every other named base, and the memory ends with them
  const each = Object.entries(at).map(([k, a]) => [k, a, a + S.REGIONS[k]]).sort((a, b) => a[1] - b[1]);
  const others = Object.entries(S.globals(wasmPath)).filter(([k, a]) => !(k in at) && a < pages * 65536);
  each.forEach(([k, a, end], i) => {
    want('N6', a % 16 === 0 && end <= (each[i + 1]?.[1] ?? pages * 65536), `$${k} runs into ${each[i + 1]?.[0]}`);
  });
  want('N6', at.UW5 % 65536 === 0 && each[0][0] === 'UW5', '$UW5 is not the first byte of a page');
  const above = others.filter(([, a]) => a >= at.UW5).map(([k]) => k);
  want('N6', above.length === 0, `other bases stand at or past $UW5: ${above}`);
  want('N6', !grew && pages === Math.ceil(each.at(-1)[2] / 65536),
    `the memory holds ${pages} pages${grew ? ' and grows' : ''}; the regions end in page ${each.at(-1)[2] / 65536}`);
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('N6', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  read('N6', `${got.length} exports, no import, ${pages} pages`);
});

// ---- N2's older gate, and part 6's bar of time --------------------------------------------------------------------
if (older) {
  // the older gate is green but for its regime, which holds the older module's own exports and memory
  const out = await older, red = [...out.matchAll(/^(\w+) [^:\n]*: FAIL \(([^\n]*)/gm)];
  const green = [...out.matchAll(/^\w+ [^:\n]*: PASS/gm)].length;
  want('N2', green > 0 && red.length === 1 && red[0][2].startsWith('the exports: '),
    `${OLD} on this module: ${green} green, red ${red.map((r) => `${r[1]} (${r[2].slice(0, 120)})`).join('; ')}`);
  read('N2', `${OLD} green but ${red.map((r) => r[1])}, which holds its own module's exports`);
} else read('N2', `${OLD} not run (--no-older)`);
let cost = 'not read (--no-cost)';
if (COST) test('N6', () => {
  const lines = Array.from({ length: 5 }, () => {
    const l = spawnSync(process.execPath, [join(here, 'step_time5n.mjs'), wasmPath], { encoding: 'utf8' });
    if (l.status !== 0) throw new Error(`step_time5n.mjs: ${String(l.stderr).trim().split('\n').pop()}`);
    return Object.fromEntries([...l.stdout.matchAll(/ (\w+)=([0-9.]+)/g)].map((x) => [x[1], Number(x[2])]));
  });
  const mid = (k) => lines.map((l) => l[k]).sort((a, b) => a - b)[2];
  const c = Object.fromEntries(Object.keys(lines[0]).map((k) => [k, mid(k)]));
  want('N6', c.share <= 0.05, `FN1: the takes are ${c.share} of the step, the bar 0.05`);
  cost = `a take of 1,200 molecules ${c.take_ms.toFixed(2)} ms, a step ${c.step_ms.toFixed(1)} ms; at gap 2 takes `
    + `are ${c.share.toFixed(3)} of the steps (FN1, the bar 0.05); a count ${c.count_ms.toFixed(1)} ms; the medians `
    + 'of five processes';
});

for (const g of GATES) {
  console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]})` : `PASS (${(reads[g] ?? []).join('; ')})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length;
console.log(`S5n kernel gates: ${green}/${GATES.length} (${records} records)`);
console.log(`cost: ${cost}; the gate ${((performance.now() - t0) / 1000).toFixed(0)} s`);
process.exit(green === GATES.length ? 0 : 1);
