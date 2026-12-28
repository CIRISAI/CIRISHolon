// The gate of the arms' shared answer (briefs/SHARED.md, part 5): Q0 to Q7.
// usage: node gate4s.mjs [kernel_s4s.wasm] [--no-cost] [--no-older] [--no-solves]
//   the module is the first argument that is no flag
//   --no-cost leaves FQ5's time unread; --no-older leaves S4m's M0 on this module out of Q0; --no-solves leaves Q4
//   out, which reads files and no fault of the text
//   Q0 bits         the pins on the 48 places' states, gains and turnings, the line, the record, a molecule, words
//   Q1 the state    a growth against this file's own differences of A20, a mean square the same; A20 against S4m's
//   Q2 shared once  drawn sets of linear arms against this file's own joint energy
//   Q3 the passes   the ratio against the added pull stretched by hand; the added pull, the first pass and the
//                   turning against this file's own lines on the module's states
//   Q4 the solves   what stands of them, both ways to cut a triple's part, the trial's means
//   Q5 the line     what it leaves of the 48 places, the slope F at both ends, this file's own least squares
//   Q6 the words    the rows of a body of waters against the line on its molecules; S4r's words by the numbers 1
//   Q7 the rest     the refusals, the exports, the memory
// A test runs in a guard: a trap in the module is that test's red, and the tests after it still run.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from './scripts4r.mjs';
import * as W from './scripts4m.mjs';
import * as V from './scripts4s.mjs';
import { listsOf } from './run4m.mjs';
import { lined } from './run4s.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), { KJ, upTo, need, rms, said } = V;
const cost = !args.includes('--no-cost'), older = !args.includes('--no-older');
const wasmPath = resolve(args.find((a) => !a.startsWith('--')) ?? V.WASM);
if (!existsSync(wasmPath)) { console.log(`gate4s: ${wasmPath} is absent`); process.exit(1); }
const pins = JSON.parse(readFileSync(join(here, 'pins4s.json'), 'utf8')), at = V.readScript();
const places = V.placesOf(), summed = W.readRecord();
const bits = (x) => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x);
  return `0x${b.getBigUint64(0).toString(16).padStart(16, '0')}`; };
const digest = (v) => R.hexOf(W.fnv(new Uint8Array(Float64Array.from(v).buffer)));
const same = (v, p) => v.length === p.length && v.every((x, k) => bits(x) === p[k]);
const e1 = (x) => x.toExponential(1), most = (v) => v.reduce((a, x) => Math.max(a, Math.abs(x)), 0.0);
const fresh = (rec = null) => V.opened(wasmPath, rec);
const LAID = [0.35, 0.70, V.SPREAD.v];   // two numbers of a test in the place of the spread's, pins4s.json's `laid`
const word = (m, i, k) => m.d.getFloat64(m.X.s_room() + (R.ROW * i) + (8 * k), true);
// the module with the script's four lists taken to their line, formed once; the pins carry the same calls
let whole = null;
const formed = () => { if (!whole) { const m = fresh(); whole = { m, ...lined(m, at) }; } return whole; };
// a place laid: its sum, every set's ten energies and the spread's shares
function lay(m, { S, units, d }, spread = at.spread) {
  need(m.X.t_open() === 0, 't_open');
  S.forEach((v, k) => m.X.t_lay(k, v));
  const to = m.X.t_energies();
  for (const { kind, e } of units) { e.forEach((v, k) => m.d.setFloat64(to + (8 * k), v, true));
    need(m.X.t_unit(kind) === 0, 't_unit'); }
  need(m.X.t_spread(...spread, d) === 0, 't_spread');
}
const stateOf = (m, v) => { const a = m.X.t_state(...v); return { a, d: said(m, 1, 3), q: said(m, 4, 3) }; };
const plus = (a, b, f = 1.0) => a.map((v, k) => v + (f * b[k]));
const gives = (D, { d, q }) => R.sum(upTo(3, (k) => (D[k] * d[k]) + (0.5 * D[3 + k] * q[k])));
// this file's own added pull of a place's units: D, and the spread's pull B of the shares s2 and s3
function addedBy(units, [s2, s3]) {
  const h = R.recordOf(fresh()).word(26), D = [0, 0, 0, 0, 0, 0], B = [0, 0, 0, 0, 0, 0];
  for (const { kind, e } of units) for (let a = 0; a < 2; a++) {
    const more = upTo(5, (k) => e[5 + k] - e[k]), lo = more[1 + (2 * a)], hi = more[2 + (2 * a)];
    const slope = (hi - lo) / (2.0 * h), curve = ((hi + lo) - (2.0 * more[0])) / (h * h);
    D[a] += slope; D[3 + a] += curve; B[a] += (kind ? s3 : s2) * slope; B[3 + a] += kind ? s3 * curve : 0.0;
  }
  return { D, B };
}
// this file's own least squares: the columns are made square to each other in turn, twice, and carried back
function leastBy(rows, y) {
  const Q = upTo(4, (k) => rows.map((x) => x[k])), T = upTo(4, () => [0, 0, 0, 0]), dot = R.inner;
  for (let k = 0; k < 4; k++) {
    for (let pass = 0; pass < 2; pass++) for (let j = 0; j < k; j++) {
      const f = dot(Q[j], Q[k]); T[j][k] += f; Q[k] = Q[k].map((v, i) => v - (f * Q[j][i]));
    }
    T[k][k] = Math.sqrt(dot(Q[k], Q[k])); Q[k] = Q[k].map((v) => v / T[k][k]);
  }
  const b = Q.map((q) => dot(q, y));
  for (let i = 3; i >= 0; i--) { for (let k = i + 1; k < 4; k++) b[i] -= T[i][k] * b[k]; b[i] /= T[i][i]; }
  return b;
}
const on = (N, o, w) => N[o] + (N[o + 1] * w[0]) + (N[o + 2] * w[1]) + (N[o + 3] * w[2]);
// numbers drawn by a fixed rule, 0 to 1
const drawn = (seed) => { let s = seed; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
  return s / 4294967296; }; };

const GATES = [
  ['Q0', 'bits', () => {
    const m = fresh(), bad = [], old = readFileSync(join(W.RUNS, 'script4m.bin'));
    const tail = new Float64Array(old.buffer.slice(old.byteOffset + old.length - 288, old.byteOffset + old.length));
    pins.states.forEach((p, i) => { m.X.t_state(...tail.slice(6 * i, (6 * i) + 6));
      if (!same(said(m, 0, 7), p)) bad.push(`state ${i}`); });
    for (const [name, spread] of [['places', at.spread], ['laid', LAID]]) at.places.forEach((place, i) => {
      lay(m, place, spread);
      const G = m.X.t_gain(), one = said(m, 0, V.SAID), turn = m.X.t_turn(V.TURN / KJ), two = said(m, 0, V.SAID);
      const p = pins[name][i];
      if (bits(G) !== p[0] || digest(one) !== p[1]) bad.push(`${name} ${i}'s shared answer`);
      if (bits(turn) !== p[2] || digest(two) !== p[3]) bad.push(`${name} ${i}'s turning`);
    });
    const f = formed().m, { pairs, triples } = at.molecule, out = [];
    if (!same(upTo(25, (i) => f.X.t_number(i)), pins.numbers)) bad.push('the line\'s numbers');
    if (R.hexOf(f.X.t_hash()) !== pins.record) bad.push('the line\'s record');
    if (R.hexOf(m.X.t_hash()) !== pins.record) bad.push('the module\'s own record');
    f.X.t_open();
    R.layRows(f, pairs.map((x) => ({ x }))); pairs.forEach((_, i) => out.push(f.X.t_pair(i)));
    R.layRows(f, triples); triples.forEach(({ far }, i) => out.push(f.X.t_triple(i, far)));
    f.X.t_take();
    const p = pins.molecule, sums = said(f, 16, 24);
    if (digest(out) !== p.answers) bad.push('a molecule\'s answers');
    if (!same(sums, p.said)) bad.push('a molecule\'s sums');
    if (bits(f.X.t_by(...sums.slice(20, 23))) !== p.by) bad.push('the line on a molecule');
    for (const form of [0, 1]) { const n = R.layRows(f, at.rows);
      need(f.X.t_words(n, form) === 0, 't_words');
      if (!same(upTo(n, (i) => [28, 29, 30].map((k) => word(f, i, k))).flat(), pins.words[form])) {
        bad.push(`the words of rows, form ${form}`); } }
    if (m.X.s_refused() + f.X.s_refused() !== 0) bad.push('calls are refused');
    let say = 'S4m\'s gate is not run';
    if (older) {
      const g = spawnSync(process.execPath, [join(here, 'gate4m.mjs'), wasmPath, '--no-cost', '--no-older'], {
        encoding: 'utf8', cwd: here }), m0 = /^M0 [^\n]*$/m.exec(g.stdout ?? '')?.[0] ?? 'M0 is not read';
      if (!/: PASS/.test(m0)) bad.push(`S4m's own bits on this module: ${m0}`);
      say = 'S4m\'s M0 is green on this module';
    }
    return { ok: !bad.length, say: bad.length ? bad.join('; ') : `${pins.states.length} states, ${at.places.length} `
      + `places by the record's spread and by a laid one, the line and its record, `
      + `a molecule of ${out.length} calls and ${at.rows.length} rows by both forms `
      + `are the pins'; ${say}` };
  }],
  ['Q1', 'the state', () => {
    const m = fresh(), pulls = [], h = 2e-4; let growth = 0.0, square = 0.0, other = 0;
    for (const { S } of at.places) for (let q = 1; q <= 5 && pulls.length < 200; q++) {
      pulls.push(S.map((v, k) => v * (0.3 * q) * (1.0 + (0.3 * Math.sin((7 * pulls.length) + (3 * k)))))); }
    // the slope of A20 along word k by two steps, the h^2 of them taken off
    const slope = (v, k) => { const f = (t) => m.X.t_state(...v.map((x, j) => (j === k ? x + t : x)));
      return ((8.0 * (f(h) - f(-h))) - (f(2.0 * h) - f(-2.0 * h))) / (12.0 * h); };
    for (const v of pulls) {
      const { a, d, q } = stateOf(m, v);
      if (!Object.is(a, m.X.a_answer(...v))) other += 1;
      growth = Math.max(growth, most(d.map((x, k) => x - slope(v, k))));
      square = Math.max(square, most(q.map((x, k) => x - (2.0 * slope(v, 3 + k)))));
    }
    return { ok: other === 0 && growth < 1e-7 && square < 1e-7, say: `${pulls.length} pulls: a growth misses the `
      + `slope of A20 by ${e1(growth)} bohr at the most, bar 1e-7; a mean square by ${e1(square)}, bar 1e-7; `
      + `${other} answers are not S4m's by bits` };
  }],
  ['Q2', 'shared once', () => {
    const m = fresh(), u = drawn(41); let joint = 0.0, ends = 0.0;
    for (let s = 0; s < 200; s++) {
      // springs k, pulls p outward, and a shared pull K of every two arms: k x_i = p_i + sum_j K_ij x_j; the
      // draw keeps the sum of an arm's K under 0.42 of its spring, inside what the tier answers
      const n = 2 + (s % 5), k = upTo(n, () => 0.3 + (0.4 * u())), p = upTo(n, () => 0.03 * u());
      const K = upTo(n, () => new Array(n).fill(0.0));
      for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { K[i][j] = 0.025 * u(); K[j][i] = K[i][j]; }
      const A = K.map((r, i) => [...r.map((v, j) => (i === j ? k[i] : -v)), p[i]]);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (i !== j) { const f = A[i][j] / A[j][j];
        for (let c = j; c <= n; c++) A[i][c] -= f * A[j][c]; }
      const x = A.map((r, i) => r[n] / r[i]), whole = -0.5 * R.inner(p, x);
      let sum = 0.0;
      for (let i = 0; i < n; i++) { const more = R.inner(K[i], x), level = (f) => (-0.5 * f * f) / k[i];
        sum += level(p[i]) + m.X.t_once(level(p[i]), level(p[i] + more), -more * x[i], x[i], x[i]); }
      joint = Math.max(joint, Math.abs(sum - whole));
      // equal arms: the first pass by the ratio of the growths against the joint answer
      const ks = k[0], ps = p[0], Ks = K[1][0], one = ps / ks, D = Ks * (n - 1) * one, two = (ps + D) / ks;
      const G = m.X.t_once((-0.5 * ps * ps) / ks, (-0.5 * (ps + D) * (ps + D)) / ks, -D * two, one, two);
      ends = Math.max(ends, Math.abs(((-0.5 * ps * ps) / ks) + G - ((-0.5 * ps * ps) / (ks - (Ks * (n - 1))))));
    }
    return { ok: joint < 1e-12 && ends < 1e-12 && m.X.s_refused() === 0, say: `200 drawn sets of 2 to 6 linear arms: `
      + `the levels less half of what two share miss the joint energy by ${e1(joint)} at the most, bar 1e-12; equal `
      + `arms by the ratio miss it by ${e1(ends)}, bar 1e-12; ${m.X.s_refused()} are refused` };
  }],
  ['Q3', 'the passes', () => {
    const m = fresh(), es = [], off = [], T = [-V.TURN / KJ, -V.TURN / KJ, 0, 0, 0, 0], x = (z) => z.d[0] + z.d[1];
    let pull = 0.0, first = 0.0, whole = 0.0, turning = 0.0;
    for (const spread of [at.spread, LAID]) for (const place of at.places) {
      lay(m, place, spread);
      const G = m.X.t_gain(), one = m.X.t_said(10), e = m.X.t_said(11), L = said(m, 22, 6), M = said(m, 42, 6);
      const still = m.X.t_said(48), turn = m.X.t_turn(V.TURN / KJ), { S, d } = place;
      const { D, B } = addedBy(place.units, spread.slice(0, 2).map((r) => (r * spread[2]) / d)), U = plus(S, B);
      pull = Math.max(pull, most(D.map((v, k) => v - L[k])), most(B.map((v, k) => v - M[k])));
      const s = stateOf(m, S), u = stateOf(m, U), g = x(u) / x(s), b = stateOf(m, plus(U, D, g));
      whole = Math.max(whole, Math.abs(((u.a - s.a) - (0.5 * gives(B, u))) - still));
      first = Math.max(first, Math.abs(((b.a - u.a) - (0.5 * g * gives(D, b))) - one));
      const all = m.X.t_state(...plus(plus(U, D), T)), free = m.X.t_state(...T), rest = m.X.t_state(...plus(U, D));
      turning = Math.max(turning, Math.abs(((all - rest) - free) - turn));
      // D stands on the arms that S holds; stretched by f it stands on those that it gives itself
      let f = g, z = b;
      for (let q = 0; q < 60; q++) { f = x(z) / x(s); z = stateOf(m, plus(U, D, f)); }
      es.push(e); off.push(KJ * (((z.a - s.a) - (0.5 * gives(plus(B, D, f), z))) - (G + still)));
    }
    const ok = Math.max(...es) < 0.2 && most(off) < 0.01 && KJ * Math.max(pull, first, whole, turning) < 1e-9;
    return { ok, say: `${at.places.length} places, by the record's spread and by a laid one: e is `
      + `${Math.max(...es).toFixed(3)} at the most, bar 0.2; the ratio stands within ${most(off).toExponential(1)} `
      + 'kJ/mol of the pull stretched by hand, bar 0.01; the module\'s added pull, first pass, spread and '
      + `turning miss this `
      + `file's own by ${[pull, first, whole, turning].map((v) => e1(KJ * v)).join(', ')} kJ/mol, bar 1e-9` };
  }],
  ['Q4', 'the solves', () => {
    const lines = V.linesOf(V.RUNS, 'solve'), units = V.solvesOf(lines), sets = places.map(V.setsOf), m = fresh();
    const want = R.sum(sets.map((s) => s.length)), stand = R.sum(sets.map((s, p) => s.filter((k) => units.get(p)?.has(
      k.join())).length)), refused = lines.filter((l) => l.why).length;
    if (stand !== want || refused) {
      return { ok: false, say: `${stand} of ${want} units stand, ${refused} are refused` }; }
    const read = (own) => { const G = [], one = []; places.forEach((_, p) => { m.X.t_open();
      at.places[p].S.forEach((v, k) => m.X.t_lay(k, v)); V.added(m, units.get(p), sets[p], own);
      m.X.t_spread(...at.spread, at.places[p].d);
      G.push(KJ * m.X.t_gain()); one.push(KJ * m.X.t_said(10)); }); return { G, one }; };
    const [a, b] = [false, true].map(read), end = V.phases(places, a.G), cut = V.phases(places, b.G);
    const one = V.phases(places, a.one), TRIAL = { ice240: [-0.243, 1.17], liq300: [-0.146, 0.62] };
    const by = V.FRAMES.map((n) => [cut[n].mean - end[n].mean, one[n].mean - TRIAL[n][0],
      one[n].slope - TRIAL[n][1]]);
    const ok = by.every(([c, u, v]) => Math.abs(c) < 0.02 && Math.abs(u) < 0.015 && Math.abs(v) < 0.15);
    return { ok, say: `${stand} units stand and ${refused} are refused; ${V.FRAMES.map((n, i) => `${V.PHASE[n]}: the `
      + `other cut moves the mean by ${by[i][0].toFixed(4)} kJ/mol, bar 0.02; the first pass is `
      + `${one[n].mean.toFixed(4)}, ${by[i][1].toFixed(4)} from the trial's, bar 0.015, and its slope `
      + `${one[n].slope.toFixed(3)}, ${by[i][2].toFixed(3)} from it, bar 0.15`).join('; ')}` };
  }],
  ['Q5', 'the line', () => {
    const { m, line: N, places: P } = formed(), words = P.map((p) => p.words);
    const left = P.map((p) => KJ * ((p.G + p.turn + p.still) - on(N, 8, p.words) - on(N, 12, p.words)
      - on(N, 16, p.words)));
    const mean = V.phases(places, left), base = V.phases(places, P.map((p) => KJ * p.turn)), moves = [];
    for (const F of Object.values(V.ENDS)) {
      const t = V.phases(places, at.places.map((p) => { lay(m, p); return KJ * m.X.t_turn(F / KJ); }));
      moves.push(...V.FRAMES.map((n) => t[n].mean - base[n].mean));
    }
    // this file's own lines on the four lists
    const rows = [at.level.map((r) => r.slice(1)), words, words, words];
    const ys = [at.level.map((r) => r[0]), P.map((p) => p.G),
      P.map((p) => p.turn), P.map((p) => p.still)];
    const own = rows.map((w, l) => leastBy(w.map((v) => [1.0, ...v]), ys[l]));
    const tied = Math.max(...rows.map((w, l) => most(w.map((v) => KJ * (on(own[l], 0, v) - on(N, 4 * (1 + l), v))))),
      most(words.map((v) => KJ * (R.sum(own.map((b) => on(b, 0, v))) - on(N, 0, v)))));
    const ok = rms(left) < 0.06 && V.FRAMES.every((n) => Math.abs(mean[n].mean) < 0.02) && most(moves) < 0.02
      && tied < 1e-8;
    return { ok, say: `what the 48 places have past the line is ${rms(left).toFixed(4)} kJ/mol rms, bar 0.06, and `
      + `${V.FRAMES.map((n) => `${mean[n].mean.toFixed(4)} in the mean of ${V.PHASE[n]}`).join(' and ')}, bar 0.02; `
      + `F at ${Object.values(V.ENDS).join(' and ')} moves a phase's mean by ${most(moves).toFixed(4)} at the most, `
      + `bar 0.02; this file's own least squares miss the numbers' lines by ${e1(tied)} kJ/mol, bar 1e-8` };
  }],
  ['Q6', 'the words', () => {
    // a body of 24 waters: a molecule of place 0's frame and its nearest, with no period
    const { frames, side } = JSON.parse(readFileSync(join(V.RUNS, 'frames_ice240.json'), 'utf8'));
    const { pairs } = listsOf(Float64Array.from(frames[places[0].frame].r, (v) => v / V.BOHR), side / V.BOHR)(
      places[0].w), far = (x) => Math.hypot(x[9] - x[0], x[10] - x[1], x[11] - x[2]);
    const near = [...pairs].sort((p, q) => far(p) - far(q)).slice(0, 23), n = 24;
    const r = Float64Array.from([...near[0].slice(0, 9), ...near.flatMap((x) => x.slice(9))]), of = listsOf(r, 0);
    const some = (...w) => w.flatMap((q) => Array.from(r.subarray(9 * q, (9 * q) + 9))), rows = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) { rows.push({ x: some(b, a) });
      for (let c = 0; c < b; c++) rows.push({ x: some(c, b, a) }); }
    const rec = V.recordOf(formed().m), m = fresh(rec), D = new DataView(rec.buffer, rec.byteOffset);
    let laid = 0.0, by = 0.0, first = 0.0, past = 0;
    for (let i = 0; i < rows.length; i += R.ROOM) { const k = R.layRows(m, rows.slice(i, i + R.ROOM));
      need(m.X.t_words(k, 0) === 0, 't_words');
      for (let q = 0; q < k; q++) { const { x } = rows[i + q];
        if (x.length === 18 && !(far(x) < V.NEAR)) past += 1; else laid += word(m, q, 28); } }
    for (let w = 0; w < n; w++) {
      const mol = of(w);
      m.X.t_open();
      R.layRows(m, mol.pairs.map((x) => ({ x }))); mol.pairs.forEach((_, q) => m.X.t_pair(q));
      R.layRows(m, mol.triples); mol.triples.forEach(({ far: f }, q) => m.X.t_triple(q, f));
      const v = said(m, 36, 3), mine = R.sum(v.map((x, k) => x * D.getFloat64(8 * (2 + k), true)));
      by += mine; first = Math.max(first, Math.abs((m.X.t_by(...v) - D.getFloat64(8, true)) - mine));
    }
    // the numbers 0, 1, 1, 1 against S4r's own words
    const o = fresh(V.recordBy([0, 1, 1, 1])), list = [...at.rows, ...rows.slice(0, 1500)], k = R.layRows(o, list);
    need(o.X.r_words(k) === 0, 'r_words');
    const old = upTo(k, (q) => word(o, q, 28));
    R.layRows(o, list); need(o.X.t_words(k, 1) === 0, 't_words');
    const not = old.filter((v, q) => !Object.is(v, word(o, q, 28))).length;
    const off = KJ * Math.abs(laid - by);
    return { ok: off < 1e-9 && KJ * first < 1e-9 && not === 0, say: `a body of ${n} waters, ${rows.length} rows, `
      + `${past} of them pairs past 14 bohr, which keep S4r's word: the others' sum, `
      + `${(KJ * laid).toFixed(4)} kJ/mol, `
      + 'misses the line on its molecules by '
      + `${e1(off)} kJ/mol, bar 1e-9; the line on a molecule less its constant misses this file's by `
      + `${e1(KJ * first)}, bar 1e-9; of ${k} `
      + `rows by the numbers 0, 1, 1, 1, ${not} are not S4r's words by bits` };
  }],
  ['Q7', 'the rest', () => {
    const bad = [], mod = new WebAssembly.Module(readFileSync(wasmPath)), m0 = fresh();
    if (WebAssembly.Module.imports(mod).length) bad.push('imports');
    const names = WebAssembly.Module.exports(mod).map((e) => e.name);
    for (const n of ['t_open', 't_pair', 't_triple', 't_take', 't_lay', 't_state', 't_energies', 't_unit', 't_once',
      't_spread', 't_gain', 't_turn', 't_said', 't_begin', 't_row', 't_line', 't_by', 't_words', 't_number',
      't_hash']) {
      if (!names.includes(n)) bad.push(`no export ${n}`); }
    if (m0.X.memory.buffer.byteLength !== V.PAGES * 65536) bad.push('the memory\'s pages');
    try { m0.X.memory.grow(1); bad.push('the memory grows'); } catch { /* its minimum is its maximum */ }
    const line = V.recordOf(formed().m), blank = new Uint8Array(V.RECORD), none = new Uint8Array(W.RECORD);
    const head = Uint8Array.from(summed); head[0] = 1;
    const act = { 'no record: t_state': [none, line, (X) => X.t_state(0, 0, 0, 0, 0, 0)],
      'no record: t_gain': [none, line, (X) => X.t_gain()],
      'no record: t_turn': [none, line, (X) => X.t_turn(0.001)],
      'no record: t_pair': [none, line, (X) => X.t_pair(0)],
      'the head alone: t_triple': [head, line, (X) => X.t_triple(1, 0)],
      'the head alone: t_words': [head, line, (X) => X.t_words(2, 0)],
      'no line: t_words': [summed, blank, (X) => X.t_words(2, 0)],
      'no line: t_by': [summed, blank, (X) => X.t_by(0, 0, 0)],
      'a triple\'s row: t_pair': [summed, line, (X) => X.t_pair(1)],
      'a pair\'s row: t_triple': [summed, line, (X) => X.t_triple(0, 0)],
      'past the room: t_triple': [summed, line, (X) => X.t_triple(2048, 0)],
      'past the room: t_words': [summed, line, (X) => X.t_words(2049, 0)],
      'another form: t_words': [summed, line, (X) => X.t_words(2, 2)],
      'another kind: t_unit': [summed, line, (X) => X.t_unit(2)],
      'another list: t_row': [summed, line, (X) => X.t_row(4, 0, 0, 0, 0)],
      'no rows: t_line': [summed, line, (X) => X.t_line(0, 0, 0, 0)],
      'past the pull: t_lay': [summed, line, (X) => X.t_lay(12, 0)],
      'past the words: t_said': [summed, line, (X) => X.t_said(50)],
      'past the record: t_number': [summed, line, (X) => X.t_number(25)],
      'no growth: t_spread': [summed, line, (X) => X.t_spread(0.1, 0.1, 0.1, 0)],
      'a half of e: t_once': [summed, line, (X) => X.t_once(-1, -2, -0.5, 1, 1.5)],
      'past a half of e: t_once': [summed, line, (X) => X.t_once(-1, -2, -0.5, 1, 1.625)],
      'no growth: t_once': [summed, line, (X) => X.t_once(0, 0, 0, 0, 0)] };
    for (const [name, answer, count, code] of pins.refused) {
      const [rec, own, call] = act[name] ?? [];
      if (!call) { bad.push(`no act for ${name}`); continue; }
      const m = fresh(own);
      m.u8.set(rec, W.MNUM4);
      R.layRows(m, [{ x: at.molecule.pairs[0] }, { x: at.molecule.triples[0].x }]);
      const a = call(m.X);
      if (bits(a) !== answer || m.X.s_refused() !== count || m.X.s_reason() !== code) {
        bad.push(`${name}: ${a}, ${m.X.s_refused()} refused, code ${m.X.s_reason()}`); }
    }
    return { ok: !bad.length, say: bad.length ? bad.join('; ') : `${pins.refused.length} calls answer as the pins `
      + `have them, refused or not; no import; ${V.PAGES} pages, the least and the most` };
  }],
];
const asked = GATES.filter(([id]) => id !== 'Q4' || !args.includes('--no-solves'));
let green = 0;
for (const [id, name, run] of asked) {
  let got;
  try { got = run(); } catch (e) { got = { ok: false, say: `trap or fault: ${e.message ?? e}` }; }
  green += got.ok ? 1 : 0;
  console.log(`${id} ${name}: ${got.ok ? 'PASS' : 'FAIL'}: ${got.say}`);
}
if (cost) {
  const lines = V.linesOf(V.RUNS, 'solve');
  const of = (n) => { const s = lines.filter((l) => l.set.length === n).map((l) => l.seconds); return `${R.mean(s)
    .toFixed(1)} s of ${n}, ${s.length} units`; };
  console.log(`FQ5 a unit's processor time by the number of its neighbours: ${of(1)}; ${of(2)}`);
  const m = fresh(), times = upTo(5, () => { const t = R.cpu(); at.places.forEach((p) => { lay(m, p); m.X.t_gain();
    m.X.t_turn(V.TURN / KJ); }); return R.cpu() - t; }).sort((a, b) => a - b);
  console.log(`a place's shared answer and turning: ${((1e3 * times[2]) / at.places.length).toFixed(2)} ms of a `
    + 'processor, the median of five');
}
console.log(`S4s kernel gates: ${green}/${asked.length}`);
process.exit(green === asked.length ? 0 : 1);
