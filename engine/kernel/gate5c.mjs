// The gate of the count with the walk's step right (briefs/STEP.md, part 5, G1 to G6).
// usage: node gate5c.mjs [kernel_s5c.wasm] [--walk MODULE [--heard FILE] [--ps N]] [--no-walk] [--no-cost]
//   --walk MODULE  law 7's module with this count past its book: `bash build_s5c.sh MODULE "" s5v --law DIR`, DIR
//                  what `node row5s.mjs fold DIR` writes. G1 and G2 walk it. Without it they are red: no walk is made
//   --heard FILE   with --walk: what the walks leave, each part's sums and the pushes' squares, is kept in FILE. A
//                  walk that stands in FILE is not made again: its sums are laid into MODULE's count and weighed
//                  there. So a planted count is weighed on the sums that the count with no fault heard
//   --ps N         with --walk: each walk is heard N ps, a multiple of 5 from 10 on. Without it 120, G2's span:
//                  60 ps read the three steps 1.17% apart, and the brief's part 6 names 120 ps for that (FS3).
//                  A FILE of another span is refused
//   --no-walk      G1 and G2 are left out and named so: the gate of every push
//   --no-cost      part 6's bar of time is left unread
// G0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel5c_ref).
// G3 and G4 repeat the pins' calls (scripts5c.mjs): S5n's with the step at zero, and S5c's. G1, G2, G5 and G6 hold
// the module to this file's own arithmetic: its own frame of a molecule, its own pushes and turning pushes, the
// closed forms of a spring that a walk of step t swings. A test that traps is red and the tests after it still run.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as C from './cross5x.mjs';
import * as G from './grow5y.mjs';
import * as S from './scripts5c.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const VALUED = ['--walk', '--heard', '--ps'], flag = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const wasmPath = resolve(args.find((a, i) => !a.startsWith('--') && !VALUED.includes(args[i - 1]))
  ?? join(here, 'kernel_s5c.wasm'));
const WALK = flag('--walk') ? resolve(flag('--walk')) : null;
const HEARD = flag('--heard') ? resolve(flag('--heard')) : null;
const NO_WALK = args.includes('--no-walk'), COST = !args.includes('--no-cost');
const NAMES = { G1: 'the pushes', G2: 'three steps', G3: 'a step of zero', G4: 'bits', G5: 'two frequencies',
  G6: 'the rest' };
const GATES = Object.keys(NAMES).filter((g) => !NO_WALK || (g !== 'G1' && g !== 'G2')), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const shaOf = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
if (!existsSync(wasmPath)) { console.log(`gate5c: ${wasmPath} is absent`); process.exit(1); }

const mod = new WebAssembly.Module(readFileSync(wasmPath)), LAW = 3;
let at = {};
test('G6', () => { at = S.regions(wasmPath); });

// ---- the words the tests share ------------------------------------------------------------------------------------
const KB = 0.0083144626, ACCEL = 100.0, LIGHT = 0.0299792458;   // kJ/mol/K; a push; cm/ps
const E_IN_U = 1822.888486;                                       // electrons' masses a mass unit
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]), add = (a, b) => a.map((x, i) => x + b[i]);
const less = (a, b) => a.map((x, i) => x - b[i]), times = (a, k) => a.map((x) => x * k);
const unit = (a) => times(a, 1.0 / Math.sqrt(dot(a, a)));
const over = (a, b) => [0, 1, 2].map((i) => (a[(i + 1) % 3] * b[(i + 2) % 3]) - (a[(i + 2) % 3] * b[(i + 1) % 3]));
const sum = (v) => v.reduce((a, b) => a + b, 0.0), mean = (v) => sum(v) / v.length;
const sem = (v) => Math.sqrt(sum(v.map((x) => (x - mean(v)) ** 2)) / (v.length - 1) / v.length);
const pct = (x, k = 2) => `${x >= 0 ? '+' : '−'}${Math.abs(100 * x).toFixed(k)}%`;
const nine = (m, base, q) => [0, 1, 2].map((s) => [0, 1, 2]
  .map((x) => m.d.getFloat64(base + (72 * q) + (24 * s) + (8 * x), true)));
function column(m, nz, side, rise, head) {
  if (m.X.k_column(nz, side, rise, head, C.ice(m)) !== 1) throw new Error(`k_column refused, code ${m.X.k_why()}`);
  return m.X.m_n();
}
// a molecule by its nine places: its centre, its axes, x across the arms, z along the bisector and y = z x x, and its
// sites from the centre; and the three moments about the axes
const masses = (m) => [0, 1, 2].map((s) => m.d.getFloat64(S.MOLTYPE5 + 32 + (8 * s), true));
function frame(m, q, w = masses(m)) {
  const r = nine(m, S.R5, q), M = sum(w);
  const c = times(r.map((p, s) => times(p, w[s])).reduce(add), 1.0 / M), d = r.map((p) => less(p, c));
  const x = unit(less(r[1], r[2])), z = unit(less(add(r[1], r[2]), times(r[0], 2.0))), e = [x, over(z, x), z];
  const I = e.map((a) => sum(d.map((p, s) => w[s] * (dot(p, p) - (dot(p, a) ** 2)))));
  return { r, w, M, c, d, e, I };
}
const own = (I) => sum(I.map((x, a) => x / (I[(a + 1) % 3] * I[(a + 2) % 3])));   // COUNT.md choice 3's sum
// the unit of action from the units of the law's record, kJ/mol ps
function action(m) {
  const rec = S.REC(m.X.l_now()), E = m.d.getFloat64(rec + 32, true), L = m.d.getFloat64(rec + 40, true);
  return L * Math.sqrt(E / (ACCEL * E_IN_U));
}
// a spring of frequency w, rad/ps, at kT with the unit of action hb: the free energy, the energy, the heat and the
// first order that its count adds, over kT or k, and the energy over w², for the width
function spring(hb, w, kT) {
  const h = hb * w / (2.0 * kT), e = Math.exp(-2.0 * h), held = (h * (1.0 + e) / (1.0 - e)) - 1.0;
  return [h + Math.log((1.0 - e) / (2.0 * h)), held, ((2.0 * h) ** 2 * e / ((1.0 - e) ** 2)) - 1.0, h * h / 6.0,
    held / (w * w)];
}
// THE STEP, by this file. A walk of step t swings a spring of frequency w at the heard W, w = (2/t) sin(W t / 2), and
// holds its speeds between two steps hotter than its places by tan(y) / y, y = W t / 2. A motion that holds the
// heard frequencies `tones`, [waves a cm, its part of the heard heat], reads: the five of a unit of weight, its
// heat, and the first order that its pushes show
function forms(hb, tones, step, kT) {
  const all = sum(tones.map((x) => x[1])), r = [0.0, 0.0, 0.0, 0.0, 0.0];
  let norm = 0.0, pushed = 0.0;
  for (const [cm, part] of tones) {
    const W = 2.0 * Math.PI * LIGHT * cm, y = W * step / 2.0, one = spring(hb, (2.0 / step) * Math.sin(y), kT);
    const g = y / Math.tan(y);
    one.forEach((x, k) => { r[k] += (part / all) * g * x; });
    norm += (part / all) * g; pushed += (part / all) * one[3];
  }
  return { r: r.map((x) => x / norm), heat: 1.0 / norm, pushed: pushed / norm };
}

// ---- G1 and G2: the walks of law 7 --------------------------------------------------------------------------------
// 240 waters of the melt, 3 ps at 500 K, 2 ps at 300 K, 5 ps under their bath at their step, then heard under it in
// parts of 5 ps, a take every 5 fs. Each bath gives places at 294.7 K by COUNTED.md's thermometer. The walk at 5 fs
// is G1's too: the gate reads its pushes at every take, and G1 stands on the first two parts, 10 ps.
const WALKS = [[5.0, 300.0], [2.5, 296.03], [1.25, 295.03]], PUSHED = 2, PART = 1000, KEEP = 0x4000;
const HEAR = Number(flag('--ps') ?? 120.0);
if (!(HEAR >= 10.0) || HEAR % 5.0) { console.log('gate5c: --ps takes a multiple of 5 from 10 on'); process.exit(1); }
const key = ([fs]) => `${fs} fs`;
async function walked(mod7, [fs, bath], heard) {
  const G7 = await import('./grow5s.mjs');
  const tau = fs / 1000.0, m = G7.start(mod7, 7), { X } = m, [side, up] = G7.MELT;
  G7.column(m, 2, side, up);
  const n = X.m_n(), w = masses(m), gap = Math.round(0.005 / tau), parts = [];
  G7.bathed(m, 500.0, 3.0, G7.HOT); G7.bathed(m, 300.0, 2.0, { tau: 0.005, m: 1, j: 1 });
  G7.bathed(m, bath, 5.0, { tau, m: 1, j: 1 });
  for (let p = 0; p < Math.round(HEAR / 5.0); p++) {
    const z = Array.from({ length: n }, (_, q) => m.d.getFloat64(S.R5 + (72 * q) + 16, true));
    const sq = [0.0, 0.0, 0.0, 0.0];
    if (X.u_start(gap, Math.min(...z) - 3.0, Math.max(...z) + 3.0) !== n) throw new Error('u_start names too few');
    let T = 0.0;
    for (let k = 0; k < PART; k++) {
      if (X.k_steps(gap) !== 0 || X.u_take() !== 0) throw new Error(`a take is refused, code ${X.u_why()}`);
      T += X.m_temp() / PART;
      // the pushes of this take: each water's push squared over its mass, and its turning pushes over its moments
      for (let q = 0; q < n; q++) {
        const { M, d, e, I } = frame(m, q, w), F = nine(m, S.F5, q), all = F.reduce(add);
        const turn = F.map((f, s) => over(d[s], f)).reduce(add);
        sq[0] += dot(all, all) / M;
        for (let a = 0; a < 3; a++) sq[1 + a] += (dot(turn, e[a]) ** 2) / I[a];
      }
    }
    parts.push({ T, sq: sq.map((x) => x / (PART * n)),
      page: Buffer.from(m.u8.slice(heard, heard + KEEP)).toString('base64') });
  }
  const f = frame(m, 0, w);
  return { fs, bath, n, gap, parts, moments: f.I, mass: f.M, steps: Number(m.d.getBigInt64(672, true)) };
}
// a part's sums weighed by the module under test: the count at the walk's heat T, the places' heat T' = T over
// u_heat(4), and the count at T'. A module whose heat reads nothing is read at T, as S5n reads
function weigher(mod7, heard) {
  let m = null;
  return async (part, gap) => {
    if (!m) {
      const G7 = await import('./grow5s.mjs');
      m = G7.start(mod7, 7); G7.column(m, 2, ...G7.MELT);
      if (m.X.u_start(1, -1.0e5, 1.0e5) < 1) throw new Error(`u_start refused, code ${m.X.u_why()}`);
    }
    const { X } = m;
    m.u8.set(Buffer.from(part.page, 'base64').subarray(8), heard + 8);
    if (m.d.getInt32(heard + 8, true) !== gap) throw new Error('a kept part is not of this walk');
    if (X.u_count(part.T) !== 0) throw new Error(`u_count(${part.T}) refused, code ${X.u_why()}`);
    const heat = [0, 1, 2, 3, 4].map((q) => X.u_heat(q)), cool = heat[4] > 0.0;
    const T = cool ? part.T / heat[4] : part.T;
    if (X.u_count(T) !== 0) throw new Error(`u_count(${T}) refused, code ${X.u_why()}`);
    const kT = KB * T, hb = action(m);
    return { T, kT, hb, cool, heat, a: kT * X.u_read(0, 4),
      ear: [0, 1, 2, 3].map((q) => kT * X.u_read(cool ? 5 : 3, q)) };
  };
}
if (!NO_WALK) {
  if (!WALK || !existsSync(WALK)) {
    for (const g of ['G1', 'G2']) want(g, false, 'no module of law 7 is named, and no walk is made: --walk MODULE');
  } else {
    const mod7 = new WebAssembly.Module(readFileSync(WALK)), sha = shaOf(WALK);
    let kept = { module_sha256: sha, walks: {} }, heard = 0, fresh = 0;
    try {
      heard = S.regions(WALK).UW5;
      if (HEARD && existsSync(HEARD)) kept = JSON.parse(readFileSync(HEARD, 'utf8'));
      for (const w of WALKS) {
        const had = kept.walks[key(w)];
        if (had && had.parts.length !== Math.round(HEAR / 5.0)) {
          throw new Error(`the kept walk at ${key(w)} holds ${5 * had.parts.length} ps, not ${HEAR}`);
        }
        if (had) continue;
        kept.walks[key(w)] = await walked(mod7, w, heard); fresh++;
        if (HEARD) writeFileSync(HEARD, `${JSON.stringify(kept)}\n`);
      }
    } catch (e) { for (const g of ['G1', 'G2']) want(g, false, `stopped: ${e.message}`); }
    const same = kept.module_sha256 === sha, now = fresh ? `, ${fresh} of ${WALKS.length} walks made now` : '';
    const whose = same && fresh === WALKS.length ? 'walked now by this module'
      : `heard by the module ${kept.module_sha256.slice(0, 12)}${now} and weighed by `
        + `${same ? 'the same' : `this one, ${sha.slice(0, 12)}`}`;
    const weigh = weigher(mod7, heard), counts = [];
    for (const w of WALKS) {
      const k = kept.walks[key(w)], g = w === WALKS[0] ? 'G1' : 'G2';
      if (!k) continue;
      try {
        const parts = [];
        for (const p of k.parts) parts.push({ ...p, ...(await weigh(p, k.gap)) });
        // the ear against the pushes. A free turning about a holds no push, and its speeds still swing: the first
        // order of that, (ħ²/24) (I_b − I_c)² / (I_a I_b I_c), stands on the pushes' side
        const two = parts.slice(0, PUSHED), I = k.moments;
        const free = (hb) => [0.0, ...I.map((x, a) => (hb * hb * ACCEL / 24.0)
          * ((I[(a + 1) % 3] - I[(a + 2) % 3]) ** 2) / (x * I[(a + 1) % 3] * I[(a + 2) % 3]))];
        const ears = (set) => [0, 1, 2, 3].map((q) => mean(set.map((p) => p.ear[q])));
        const pushes = (set) => [0, 1, 2, 3].map((q) => mean(set.map((p) => (((p.hb * p.hb * ACCEL)
          / (24.0 * p.kT * p.kT)) * p.sq[q]) + free(p.hb)[q])));
        const offs = (set) => ears(set).map((x, q) => (x / pushes(set)[q]) - 1.0);
        const pushed = parts.filter((p) => p.sq[0] > 0.0), all = pushed.length ? offs(pushed) : null;
        counts.push({ fs: k.fs, bath: k.bath, a: parts.map((p) => p.a), T: mean(parts.map((p) => p.T)),
          cool: parts[0].cool, off: all });
        if (w !== WALKS[0]) continue;
        // G1 stands on the first parts of the walk at the pass's step
        const which = two[0].cool ? 'read 5' : 'read 3, for the heat reads nothing,';
        const fx = (v) => v.map((x) => x.toFixed(4)), off = offs(two);
        const own_ = mean(two.map((p) => p.T)), heats = [0, 1, 2, 3, 4].map((q) => mean(two.map((p) => p.heat[q])));
        const told = `${k.n} waters of law 7, ${5 * two.length} ps at ${k.fs} fs under a bath of ${k.bath} K, the `
          + `pushes read at every take: ${which} over the pushes ${off.map((x) => pct(x)).join(', ')} for travel and `
          + `the turnings about x, y and z (the bar 1.5%), ${fx(ears(two)).join(', ')} against `
          + `${fx(pushes(two)).join(', ')} kJ/mol; over the walk's ${5 * parts.length} ps `
          + `${all.map((x) => pct(x)).join(', ')}; the heats ${fx(heats).join(', ')}; the places' heat `
          + `${own_.toFixed(2)} K (FS2); ${whose}`;
        want('G1', off.every((x) => Math.abs(x) <= 0.015), told);
        read('G1', told);
      } catch (e) {
        want(g, false, `stopped: ${e.message}`);
        if (w === WALKS[0]) want('G2', false, `stopped: ${e.message}`);
      }
    }
    test('G2', () => {
      if (counts.length !== WALKS.length) throw new Error(`${counts.length} of ${WALKS.length} walks are heard`);
      const a = counts.map((c) => mean(c.a)), pairs = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => (a[i] / a[j]) - 1.0);
      const most = Math.max(...pairs.map(Math.abs));
      const told = counts.map((c, i) => `${a[i].toFixed(4)} ± ${sem(c.a).toFixed(4)} at ${c.fs} fs `
        + `(${c.T.toFixed(2)} K)`);
      want('G2', most <= 0.01, `the counts are ${told.join(', ')} kJ/mol: ${pct(most)} apart at the most, the bar 1%`
        + `${counts[0].cool ? '' : '; the heat reads nothing, and each is read at its walk\'s heat'}`);
      const ear = counts.filter((c) => c.off).map((c) => `${c.off.map((x) => pct(x)).join(', ')} at ${c.fs} fs`);
      read('G2', `the count adds ${told.join(', ')} kJ/mol a molecule, ${counts[0].a.length} parts of 5 ps each; `
        + `the pairs stand ${pairs.map((x) => pct(x)).join(', ')} apart (the bar 1%); the ear over the pushes of `
        + `each whole walk, travel and the three turnings: ${ear.join('; ')}; ${whose}`);
    });
  }
}

// ---- G3: a step of zero -------------------------------------------------------------------------------------------
let records = 0;
if (!S.older) want('G3', false, 'pins5n.json is absent');
else test('G3', () => {
  let n = 0;
  for (const nm of Object.keys(S.older.calls)) test('G3', () => {
    const { recs } = S.run(mod, at, nm, S.older.hashes, S.older, true), apart = S.apart(nm, recs, S.older);
    want('G3', apart === null, `at a step of zero: ${apart}`);
    n += recs.length;
  });
  records += n;
  read('G3', `${n} records of the ${Object.keys(S.older.calls).length} scripts of pins5n.json are this module's with `
    + 'the step at zero, by bits');
});

// ---- G4: bits -----------------------------------------------------------------------------------------------------
if (!S.pins) want('G4', false, 'pins5c.json is absent');
else test('G4', () => {
  let n = 0;
  want('G4', S.pins.fields.join() === S.FIELDS.join(), `the pins name the fields ${S.pins.fields}`);
  const mine = S.hashes(mod), h64 = (x) => `0x${x.toString(16).padStart(16, '0')}`;
  for (const [nm, h] of Object.entries(S.pins.hashes)) {
    want('G4', BigInt(h) === mine[nm], `the hash ${nm} is ${h64(mine[nm])}, the pins' ${h}`);
  }
  for (const nm of S.NAMES) test('G4', () => {
    const { recs } = S.run(mod, at, nm, S.pins.hashes), apart = S.apart(nm, recs);
    want('G4', apart === null, apart);
    n += recs.length;
  });
  records += n;
  read('G4', `${n} records of ${S.NAMES.length} scripts`);
});

// ---- G5: two frequencies ------------------------------------------------------------------------------------------
// The gate writes the sums of a ring whose every motion holds two cosines of unlike heat, 5 fs between two readings,
// and the count is held to forms() under the walk's own step, 2.5 fs, and under 5 and 1.25 fs.
const T5 = 250.0, seen5 = { off: 0.0, weight: 0.0 };
const TONES = [[[200.0, 1.0], [450.0, 0.5]], [[600.0, 1.0], [900.0, 0.75]], [[1000.0, 1.0], [300.0, 0.25]],
  [[600.0, 1.0], [1500.0, 0.125]]];
test('G5', () => {
  const m = Object.assign(G.start(mod, LAW), { at }), { X, d } = m, n = column(m, 1, 29.5, 10.22, 30.0);
  want('G5', X.u_start(2, -1.0e3, 1.0e3) === n, `u_start is refused, code ${X.u_why()}`);
  const apart = d.getFloat64(at.UW5 + 336, true), own_ = d.getFloat64(at.UW5 + S.STEP, true);
  want('G5', apart === 0.005 && own_ === 0.0025, `a start writes ${apart} ps between readings and a step of `
    + `${own_} ps`);
  for (let k = 0; k < S.LAGS; k++) {
    TONES.forEach((tones, q) => d.setFloat64(at.USUM5 + (40 * k) + (8 * q),
      sum(tones.map(([cm, part]) => part * Math.cos(2.0 * Math.PI * LIGHT * cm * apart * k))), true));
    d.setBigInt64(at.USUM5 + (40 * k) + 32, 1n, true);
  }
  d.setBigInt64(at.UW5 + 24, 512n, true);
  const f = frame(m, 0), kT = KB * T5, hb = action(m), size = [f.M, ...f.I];
  const near = (is, due, what) => {
    seen5.off = Math.max(seen5.off, Math.abs((is / due) - 1.0));
    want('G5', Math.abs((is / due) - 1.0) <= 0.005, `${what} is ${is}, the closed form ${due}`);
  };
  const KIND = ['the free energy', 'the energy', 'the heat', 'the first order'];
  for (const step of [own_, 0.005, 0.00125]) {
    want('G5', X.u_step(step) === 0 && X.u_count(T5) === 0, `u_step(${step}) or u_count is refused, code `
      + `${X.u_why()}`);
    const heats = [], at5 = `under ${1000 * step} fs`;
    for (let q = 0; q < 4; q++) {
      const due = forms(hb, TONES[q], step, kT), weight = q ? 1.0 : 3.0;
      for (let k = 0; k < 4; k++) near(X.u_read(k, q), weight * due.r[k], `${KIND[k]} of motion ${q} ${at5}`);
      near(X.u_read(4, q), due.r[4] * kT * ACCEL / size[q], `the width of motion ${q} ${at5}`);
      near(X.u_heat(q), due.heat, `the heat of motion ${q} ${at5}`);
      near(X.u_read(5, q), weight * due.pushed, `read 5 of motion ${q} ${at5}`);
      heats.push(X.u_heat(q));
      // the weight left out would read the free energy so far off
      const bare = sum(TONES[q].map(([cm, part]) => part
        * spring(hb, (2.0 / step) * Math.sin(Math.PI * LIGHT * cm * step), kT)[0])) / sum(TONES[q].map((x) => x[1]));
      seen5.weight = Math.max(seen5.weight, Math.abs((bare / due.r[0]) - 1.0));
    }
    const part = (hb * hb * ACCEL / 24.0) * own(f.I) / kT;
    const all = (k) => sum([0, 1, 2, 3].map((q) => X.u_read(k, q)));
    for (let k = 0; k < 4; k++) {
      want('G5', Math.abs(X.u_read(k, 4) - (all(k) - (k < 2 ? part : 0.0))) < 1e-9 * (1.0 + Math.abs(all(k))),
        `${KIND[k]} of the whole ${at5} is not its motions' sum less choice 3's part`);
    }
    want('G5', Math.abs(X.u_read(5, 4) - all(5)) < 1e-9 * all(5), `read 5 of the whole ${at5} is not its motions' `
      + 'sum');
    want('G5', Math.abs(X.u_heat(4) - (((3.0 * heats[0]) + heats[1] + heats[2] + heats[3]) / 6.0)) < 1e-12,
      `the whole's heat ${at5} is not (3 travel + x + y + z) / 6`);
  }
  // the shares and the frequencies that are handed up stay as heard
  for (let q = 0; q < 4; q++) {
    const p = Array.from({ length: S.SHARES }, (_, j) => X.u_power(j, q)), top = p.indexOf(Math.max(...p));
    want('G5', Math.abs(sum(p) - (q ? 1 : 3)) < 1e-9, `motion ${q}'s shares sum to ${sum(p)}`);
    want('G5', Math.abs(X.u_wave(top) - TONES[q][0][0]) <= X.u_wave(1), `motion ${q}'s largest share: `
      + `${X.u_wave(top)} cm-1`);
  }
  read('G5', `two frequencies a motion at ${T5} K under steps of 2.5, 5 and 1.25 fs: every read of every motion, the `
    + `widths, the heats and read 5 stand within ${(100 * seen5.off).toFixed(2)}% of the closed forms (the bar `
    + '0.5%); '
    + `the weight left out would move a free energy by ${(100 * seen5.weight).toFixed(1)}%`);
});

// ---- G6: the rest -------------------------------------------------------------------------------------------------
// a refused u_step returns -1 and moves its own two words alone; a taken one moves the step's word alone
test('G6', () => {
  let count = 0;
  const m = Object.assign(G.start(mod, LAW), { at }), { X, d } = m;
  const sums = () => S.fnv(m.u8, at.USUM5, S.REGIONS.USUM5);
  const kept = () => [X.u_digest(), X.m_state_digest(), X.k_digest(), sums(),
    S.fnv(m.u8, at.UW5 + 8, 504), S.fnv(m.u8, at.UNAME5, 4800)].join();
  const no = (code, ...a) => {
    const was = kept(), n = X.u_refusals(), ret = X.u_step(...a), what = `u_step(${a.join(', ')})`;
    want('G6', ret === -1 && X.u_why() === code, `${what} returns ${ret}, code ${X.u_why()}; the brief has ${code}`);
    want('G6', X.u_refusals() === n + 1, `${what} is refused and the count of refusals moves ${X.u_refusals() - n}`);
    want('G6', kept() === was, `${what} is refused and moves a byte`);
    count++;
  };
  const stepWord = () => d.getFloat64(at.UW5 + S.STEP, true);
  no(5, 0.0025);
  const n = column(m, 1, 29.5, 10.22, 30.0);
  no(5, 0.0025);
  X.m_set_bath(1, 300.0, 0.05);
  want('G6', X.u_start(2, -1e3, 1e3) === n && X.u_steps(1024) === 0, `a start and 1,024 steps: code ${X.u_why()}`);
  want('G6', stepWord() === 0.0025, `a start writes a step of ${stepWord()} ps; the walk's is 0.0025`);
  for (const t of [-1e-9, -0.0025, 0.0050001, 1.0, NaN, Infinity, -Infinity]) no(10, t);
  want('G6', X.u_count(300.0) === 0, `u_count(300) is refused, code ${X.u_why()}`);
  // every byte of the count's words but the step's own, the results of the last count among them
  const rest = () => [X.m_state_digest(), X.k_digest(), sums(), S.fnv(m.u8, at.UW5 + 8, 344),
    S.fnv(m.u8, at.UW5 + 360, 152)].join(), others = rest();
  want('G6', [0, 1, 2, 3, 4].every((q) => X.u_heat(q) > 1.0 && X.u_heat(q) < 1.1 && X.u_read(5, q) > 0.0),
    `the heats under 2.5 fs: ${[0, 1, 2, 3, 4].map((q) => X.u_heat(q))}`);
  for (const t of [0.005, 0.0, -0.0, 0.00125, 0.0025]) {
    want('G6', X.u_step(t) === 0 && stepWord() === Math.abs(t) && Object.is(stepWord(), Math.abs(t)),
      `u_step(${t}) leaves a step of ${stepWord()} ps`);
    want('G6', rest() === others, `u_step(${t}) moves a byte past its own word`);
  }
  // a reading out of range is 0, and so is every heat at a step of zero
  for (const [name, ...a] of [['u_read', 6, 0], ['u_read', 5, 5], ['u_read', 5, -1], ['u_read', -1, 0], ['u_heat', 5],
    ['u_heat', -1]]) want('G6', X[name](...a) === 0.0, `${name}(${a}) is ${X[name](...a)}, out of range`);
  want('G6', X.u_step(0.0) === 0 && X.u_count(300.0) === 0, 'a count at a step of zero is refused');
  want('G6', [0, 1, 2, 3, 4].every((q) => X.u_heat(q) === 0.0 && X.u_read(5, q) === 0.0), 'a step of zero leaves '
    + 'a heat');
  want('G6', X.u_start(2, -1e3, 1e3) === n && stepWord() === 0.0025, 'a start does not write the walk\'s step '
    + 'again');
  read('G6', `${count} calls of u_step refused by their codes, no byte moved; a taken one moves its word alone`);
});
test('G6', () => {
  const names = (x) => WebAssembly.Module.exports(x).map((e) => e.name), got = names(mod);
  const older = names(new WebAssembly.Module(readFileSync(join(here, 'kernel_s5n.wasm'))));
  const lost = [...older, 'u_step', 'u_heat'].filter((x) => !got.includes(x));
  want('G6', lost.length === 0, `the module does not export ${lost.join(', ')}`);
  want('G6', got.length === older.length + 2, `the module exports ${got.length} names; S5n's and two more are due`);
  want('G6', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const { memory } = S.fresh(mod).X, pages = memory.buffer.byteLength / 65536;
  let grew = true;
  try { memory.grow(1); } catch { grew = false; }
  const each = Object.entries(at).map(([k, a]) => [k, a, a + S.REGIONS[k]]).sort((a, b) => a[1] - b[1]);
  want('G6', at.UW5 % 65536 === 0 && each[0][0] === 'UW5', '$UW5 is not the first byte of a page');
  want('G6', !grew && pages === Math.ceil(each.at(-1)[2] / 65536),
    `the memory holds ${pages} pages${grew ? ' and grows' : ''}; the regions end in page ${each.at(-1)[2] / 65536}`);
  const flags = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
  const v = spawnSync('wasm-tools', ['validate', flags, wasmPath], { encoding: 'utf8' });
  want('G6', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  // the files of S5n and of S5c by their digests
  let files = 0;
  for (const l of ['pins5n.sha256', 'pins5c.sha256']) {
    if (!want('G6', existsSync(join(here, l)), `${l} is absent`)) continue;
    for (const line of readFileSync(join(here, l), 'utf8').trim().split('\n')) {
      const [is, f] = line.trim().split(/\s+/);
      want('G6', existsSync(join(here, f)) && shaOf(join(here, f)) === is, `${f} is not the bytes that ${l} `
        + 'lists');
      files++;
    }
  }
  read('G6', `${got.length} exports, no import, ${pages} pages; ${files} files of S5n and S5c are the bytes listed`);
});

// ---- part 6's bar of time -----------------------------------------------------------------------------------------
let cost = 'not read (--no-cost)';
if (COST) test('G6', () => {
  const lines = Array.from({ length: 5 }, () => {
    const l = spawnSync(process.execPath, [join(here, 'step_time5n.mjs'), wasmPath], { encoding: 'utf8' });
    if (l.status !== 0) throw new Error(`step_time5n.mjs: ${String(l.stderr).trim().split('\n').pop()}`);
    return Object.fromEntries([...l.stdout.matchAll(/ (\w+)=([0-9.]+)/g)].map((x) => [x[1], Number(x[2])]));
  });
  const mid = (k) => lines.map((l) => l[k]).sort((a, b) => a - b)[2];
  want('G6', mid('count_ms') <= 2.0, `FS6: a count takes ${mid('count_ms')} ms, the bar 2 ms`);
  cost = `a count under the walk's step ${mid('count_ms').toFixed(2)} ms on 1,200 waters (FS6, the bar 2 ms), a `
    + `take ${mid('take_ms').toFixed(2)} ms; the medians of five processes`;
});

for (const g of GATES) {
  console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]})` : `PASS (${(reads[g] ?? []).join('; ')})`}`);
}
const green = GATES.filter((g) => !(g in fails)).length;
if (NO_WALK) console.log('G1 the pushes and G2 three steps are not walked (--no-walk)');
console.log(`S5c kernel gates: ${green}/${GATES.length} (${records} records)`);
console.log(`cost: ${cost}; the gate ${((performance.now() - t0) / 1000).toFixed(0)} s`);
process.exit(green === GATES.length ? 0 : 1);
