// The gate of the triples' own pull on the field's own answer (briefs/OWN.md, part 5): N0 to N9.
// usage: node gate4f.mjs [kernel_s4f.wasm] [--no-older] [--no-runs]
//   the module is the first argument that is no flag
//   --no-older leaves S4s's Q0 on this module's text out of N0; --no-runs leaves out N5 and N6, which read files and
//   no fault of the text
//   N0 bits         the pins on 40 triples and on S4s's script by this tier's records; S4s's own pins by older ones
//   N1 the field    the four parts, the bent seats' energy and the constants against this file's own lines
//   N2 exchanged    the own pull with the two neighbours exchanged
//   N3 far          the field's parts by themselves against the solves of far triples, beside S4m's numbers
//   N4 the forming  the module's numbers on all 5,310 rows against the trial's
//   N5 the folds    what ten folds of whole draws leave of the arms' pull
//   N6 the level    what the folds' numbers leave of the fresh draws through the level, by the draws' chances
//   N7 the line     what it leaves of the 48 places; the slope F at both ends
//   N8 the words    the rows of a body of waters against the line on its molecules
//   N9 the rest     the refusals, the exports, the memory
// A test runs in a guard: a trap in the module is that test's red, and the tests after it still run.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as F from './scripts4f.mjs';
import * as R from './scripts4r.mjs';
import * as V from './scripts4s.mjs';
import * as W from './scripts4m.mjs';
import { foldsRead, levelMiss, lists, readBy, SCRIPT, TRIAL, TRIPLES } from './run4f.mjs';
import { lined } from './run4s.mjs';
import { listsOf } from './run4m.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), { KJ, upTo, need, rms } = F;
const older = !args.includes('--no-older'), wasmPath = resolve(args.find((a) => !a.startsWith('--')) ?? F.WASM);
if (!existsSync(wasmPath)) { console.log(`gate4f: ${wasmPath} is absent`); process.exit(1); }
const pins = JSON.parse(readFileSync(join(here, 'pins4f.json'), 'utf8')), at = V.readScript(SCRIPT);
const places = V.placesOf(), field4 = join(F.OWN_RUNS, 'trial46', 'field4.json'), said = V.said;
const bits = (x) => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x);
  return `0x${b.getBigUint64(0).toString(16).padStart(16, '0')}`; };
const digest = (v) => R.hexOf(W.fnv(new Uint8Array(Float64Array.from(v).buffer)));
const same = (v, p) => v.length === p.length && v.every((x, k) => bits(x) === p[k]);
const e1 = (x) => x.toExponential(1), most = (v) => v.reduce((a, x) => Math.max(a, Math.abs(x)), 0.0);
const fresh = (records = {}) => F.opened(wasmPath, records), f3 = (v) => v.map((x) => x.toFixed(3)).join(' ');
const word = (m, i, k) => m.d.getFloat64(m.X.s_room() + (R.ROW * i) + (8 * k), true);
const LAID = [0.35, 0.70, V.SPREAD.v];
const b0 = readFileSync(TRIPLES), flat = new Float64Array(b0.buffer.slice(b0.byteOffset, b0.byteOffset + b0.length));
const some = upTo(flat.length / 27, (i) => Array.from(flat.subarray(27 * i, (27 * i) + 27)));
let once = {};
const keep = (name, f) => (once[name] ??= f());
const formed = () => keep('line', () => { const m = fresh(); return { m, ...lined(m, at) }; });
const triples = () => keep('triples', () => F.triplesOf()), rowsNow = () => keep('rows', () => F.rowsOf(fresh(),
  triples()));
function lay(m, { S, units, d }, spread = at.spread) {
  need(m.X.t_open() === 0, 't_open');
  S.forEach((v, k) => m.X.t_lay(k, v));
  const to = m.X.t_energies();
  for (const { kind, e } of units) { e.forEach((v, k) => m.d.setFloat64(to + (8 * k), v, true));
    need(m.X.t_unit(kind) === 0, 't_unit'); }
  need(m.X.t_spread(...spread, d) === 0, 't_spread');
}

// ---- this file's own lines of the field ---------------------------------------------------------------------------
// By other ways than the module's: a potential's slopes in the room's axes, no turned matrix, and the bent seats by
// passes until they stand still
const dot = R.inner ?? ((a, b) => a.reduce((s, x, k) => s + (x * b[k]), 0.0));
const K = keep('K', () => { const m = fresh(), g = (i) => m.X.n_number(i); return { q0: g(1), d: g(2), AL: [g(3),
  g(4),
  g(5)], RS: g(6), arm: g(7), s: g(8), c: g(9), h: g(10), ht: g(11), near: g(12), shape: upTo(7, (n) => upTo(21,
  (k) => g(13 + (21 * n) + k))) }; });
// a unit charge's field over its way, and the slope of that by the way's square
function pull(r2) {
  const r = Math.sqrt(r2), a = K.RS;
  if (r >= a) return [r ** -3, -1.5 * (r ** -5)];
  return [(35.0 / 8.0 / (a ** 3)) - (21.0 / 4.0 * r2 / (a ** 5)) + (15.0 / 8.0 * r2 * r2 / (a ** 7)),
    (-21.0 / 4.0 / (a ** 5)) + (15.0 / 4.0 * r2 / (a ** 7))];
}
const way = (a, b) => a.map((v, k) => v - b[k]), plus = (a, b) => a.map((v, k) => v + b[k]);
const fieldAt = (p, sites) => sites.reduce((E, [q, s]) => { const v = way(p, s), [b] = pull(dot(v, v));
  return E.map((x, k) => x + (q * b * v[k])); }, [0.0, 0.0, 0.0]);
// the field at a of the dipole mu at b: less the slope of a charge's field along mu
const ofDipole = (a, b, mu) => { const v = way(a, b), [f, g] = pull(dot(v, v)), vm = dot(v, mu);
  return v.map((x, k) => -((f * mu[k]) + (2.0 * g * vm * x))); };
function ownParts(x) {
  const w = upTo(3, (q) => upTo(3, (a) => upTo(3, (k) => x[(9 * q) + (3 * a) + k] - x[k])));
  const axes = w.map(([o, a, b]) => { const X = way(a, b).map((v) => v / (2.0 * K.arm * K.s));
    const Z = upTo(3, (k) => (a[k] + b[k] - (2.0 * o[k])) / (2.0 * K.arm * K.c));
    return [X, upTo(3, (k) => (Z[(k + 1) % 3] * X[(k + 2) % 3]) - (Z[(k + 2) % 3] * X[(k + 1) % 3])), Z]; });
  const seat = w.map(([o], q) => o.map((v, k) => v + (K.d * axes[q][2][k])));
  const rest = (q) => [[-2.0 * K.q0, seat[q]], [K.q0, w[q][1]], [K.q0, w[q][2]]];
  // a seat's dipole in a field: along each of its axes by the bending's row
  const bend = (q, B) => (E) => { const e = axes[q].map((a) => dot(a, E)), m = B.map((r) => dot(r, e));
    return upTo(3, (k) => dot(axes[q].map((a) => a[k]), m)); };
  const still = [[K.AL[0], 0, 0], [0, K.AL[1], 0], [0, 0, K.AL[2]]], b1 = bend(1, still), b2 = bend(2, still);
  const solve = (who, by, E) => { let mu = who.map((q, i) => by[i](E[i])), step = 1.0, n = 0;
    while (step > 1e-19 && n < 400) { const next = who.map((q, i) => by[i](who.reduce((t, p, j) => (j === i ? t
      : plus(t, ofDipole(seat[q], seat[p], mu[j]))), E[i]))); step = most(next.flat().map((v,
        k) => v - mu.flat()[k]));
    mu = next; n += 1; }
    return -0.5 * dot(E.flat(), mu.flat()); };
  const e1_ = fieldAt(seat[0], rest(1)), e2 = fieldAt(seat[0], rest(2)), f1 = fieldAt(seat[1], rest(2));
  const f2 = fieldAt(seat[2], rest(1)), m1 = b1(f1), m2 = b2(f2);
  const all = K.shape.map((g) => { const b0_ = bend(0, [g.slice(12, 15), g.slice(15, 18), g.slice(18, 21)]);
    const sites = upTo(3, (i) => [g[i], upTo(3, (k) => dot(axes[0].map((a) => a[k]), g.slice(3 + (3 * i),
      6 + (3 * i))))]);
    const g1 = fieldAt(seat[1], sites), g2 = fieldAt(seat[2], sites);
    return [-dot(e1_, b0_(e2)), -dot(g1, m1), -dot(g2, m2), solve([0, 1, 2], [b0_, b1, b2], [plus(e1_, e2), plus(g1,
      f1), plus(g2, f2)]) - solve([0, 1], [b0_, b1], [e1_, g1]) - solve([0, 2], [b0_, b2], [e2, g2])]; });
  const pulls = (k) => { const e = all.map((v) => v[k]); return R.pullOf([K.h, K.ht], upTo(6,
    (i) => e[1 + i] - e[0])); };
  const [o, a, b, f] = upTo(4, pulls), n = [1, 2].map((q) => Math.exp(K.near - Math.hypot(...w[q][0])));
  return { all: all.map((v) => v[3]), parts: [o, plus(a, b), f.map((v, k) => v - o[k] - a[k] - b[k]), a.map((v,
    k) => (
    v * n[0]) + (b[k] * n[1]))] };
}

const GATES = [
  ['N0', 'bits', () => {
    const m = fresh(), bad = [], P = pins.shared, records = F.AT;
    Object.values(records).forEach(([from, n], i) => { const s = m.d.getBigUint64(from + n - 8, true);
      if (R.hexOf(s) !== pins.records[i] || R.hexOf(W.fnv(m.u8.subarray(from, from + n - 8))) !== pins.records[i]) {
        bad.push(`the record ${Object.keys(records)[i]}`); } });
    if (R.hexOf(m.X.n_hash()) !== pins.hash) bad.push('n_hash');
    some.forEach((x, i) => {
      R.layRows(m, [{ x }]);
      const [p, o, bare] = pins.triples[i];
      if (!same(F.partsOf(m, 0).flat(), p)) bad.push(`triple ${i}'s parts`);
      if (!same(F.pullOf(m, 0), o)) bad.push(`triple ${i}'s own pull`);
      m.d.setInt32(F.NNUM4, 1, true);
      if (digest(F.pullOf(m, 0)) !== bare) bad.push(`triple ${i}'s pull without the field`);
      m.d.setInt32(F.NNUM4, 3, true);
    });
    const old = readFileSync(join(W.RUNS, 'script4m.bin'));
    const tail = new Float64Array(old.buffer.slice(old.byteOffset + old.length - 288, old.byteOffset + old.length));
    P.states.forEach((p, i) => { m.X.t_state(...tail.slice(6 * i, (6 * i) + 6));
      if (!same(said(m, 0, 7), p)) bad.push(`state ${i}`); });
    for (const [name, spread] of [['places', at.spread], ['laid', LAID]]) at.places.forEach((place, i) => {
      lay(m, place, spread);
      const G = m.X.t_gain(), one = said(m, 0, V.SAID), turn = m.X.t_turn(V.TURN / KJ), two = said(m, 0, V.SAID);
      const p = P[name][i];
      if (bits(G) !== p[0] || digest(one) !== p[1]) bad.push(`${name} ${i}'s shared answer`);
      if (bits(turn) !== p[2] || digest(two) !== p[3]) bad.push(`${name} ${i}'s turning`);
    });
    const f = formed().m, mol = at.molecule, out = [];
    if (!same(upTo(25, (i) => f.X.t_number(i)), P.numbers)) bad.push('the line\'s numbers');
    if (R.hexOf(f.X.t_hash()) !== P.record || R.hexOf(m.X.t_hash()) !== P.record) bad.push('the line\'s record');
    f.X.t_open();
    R.layRows(f, mol.pairs.map((x) => ({ x }))); mol.pairs.forEach((_, i) => out.push(f.X.t_pair(i)));
    R.layRows(f, mol.triples); mol.triples.forEach(({ far }, i) => out.push(f.X.t_triple(i, far)));
    f.X.t_take();
    const sums = said(f, 16, 24);
    if (digest(out) !== P.molecule.answers) bad.push('a molecule\'s answers');
    if (!same(sums, P.molecule.said)) bad.push('a molecule\'s sums');
    if (bits(f.X.t_by(...sums.slice(20, 23))) !== P.molecule.by) bad.push('the line on a molecule');
    for (const form of [0, 1]) { const n = R.layRows(f, at.rows);
      need(f.X.t_words(n, form) === 0, 't_words');
      if (!same(upTo(n, (i) => [28, 29, 30].map((k) => word(f, i, k))).flat(), P.words[form])) {
        bad.push(`the words of rows, form ${form}`); } }
    if (m.X.s_refused() + f.X.s_refused() !== 0) bad.push('calls are refused');
    let say = 'S4s\'s gate is not run';
    if (older) {
      // this module's text with the records of the tiers below, and the field's mark at 0
      const dir = join(here, 'build', `older4f_${process.pid}`), wasm = `${dir}.wasm`, O = F.olderRecords();
      cpSync(join(here, 'src_s4f'), dir, { recursive: true });
      for (const [k, name] of Object.entries(F.FILES)) writeFileSync(join(dir, name), F.segment(O[k], F.AT[k][0],
        []));
      const b = spawnSync('bash', [join(here, 'build_s4f.sh'), wasm, dir], { encoding: 'utf8' });
      const g = b.status ? {} : spawnSync(process.execPath, [join(here, 'gate4s.mjs'), wasm, '--no-cost',
        '--no-solves'], { encoding: 'utf8', cwd: here });
      const q0 = /^Q0 [^\n]*$/m.exec(g.stdout ?? '')?.[0] ?? 'Q0 is not read';
      for (const p of [dir, wasm, join(here, 'build', `src_s4f_older4f_${process.pid}`), `${dir}.wat`]) rmSync(p, {
        recursive: true, force: true });
      if (!/: PASS/.test(q0)) bad.push(`S4s's own bits on this text with its records: ${q0}`);
      say = 'with the older records S4s\'s Q0 is green on this text';
    }
    return { ok: !bad.length, say: bad.length ? bad.slice(0,
      8).join('; ') : `the four records, ${some.length} triples' `
      + `parts and pulls, ${P.states.length} states, ${at.places.length} places twice, the line, a molecule of `
      + `${out.length} calls and ${at.rows.length} rows by both forms are the pins'; ${say}` };
  }],
  ['N1', 'the field', () => {
    // 180 of the solved triples and 20 with a neighbour's seat inside the room RS
    const list = upTo(200, (i) => { const x = Array.from(triples()[(i * 8) + 3].x); if (i % 10) return x;
      const r = R.oxygens(x), s = (3.0 + (0.004 * i)) / r; // the second water carried whole along its way
      const by = upTo(3, (k) => (s - 1.0) * (x[9 + k] - x[k])); return x.map((v,
        k) => (k >= 9 && k < 18 ? v + by[k % 3]
        : v)); });
    const m = fresh(), off = upTo(4, () => []), size = [0.0, 0.0, 0.0, 0.0]; let energy = 0.0;
    for (const x of list) {
      R.layRows(m, [{ x }]);
      const p = F.partsOf(m, 0), mine = ownParts(x);
      p.forEach((v, k) => { off[k].push(...v.map((y, j) => y - mine.parts[k][j]));
        size[k] = Math.max(size[k], most(mine.parts[k])); });
      energy = Math.max(energy, most(mine.all.map((v, n) => v - m.d.getFloat64(F.NWRK4 + 0xA80 + (8 * (21 + n)),
        true))));
    }
    const by = off.map((v, k) => most(v) / size[k]), T = JSON.parse(readFileSync(field4, 'utf8'));
    const trial = [T.q0, T.d, ...T.AL, T.RS, T.arm, T.s, T.c, T.h, T.ht, 5.3, ...upTo(7, (n) => [...T.CH[n],
      ...T.PL[n].flat(), ...T.BE[n].flat()]).flat()], K0 = most(trial.map((v, k) => v - m.X.n_number(1 + k)));
    return { ok: Math.max(...by) < 1e-12 && energy < 1e-12 && K0 < 1e-12,
      say: `200 triples: own, first, rest and near `
      + `miss this file's lines by ${by.map(e1).join(', ')} of each part's largest, bar 1e-12; the bent seats' `
      + `energy `
      + `misses the passes' by ${e1(energy)} hartree, bar 1e-12; the trial's constants by ${e1(K0)}, bar 1e-12` };
  }],
  ['N2', 'exchanged', () => {
    const m = fresh(); let off = 0.0, moved = 0.0;
    for (const { x } of triples().filter((_, i) => i % 9 === 0)) {
      R.layRows(m, [{ x }, { x: [...x.slice(0, 9), ...x.slice(18, 27), ...x.slice(9, 18)] }, { x: W.first(x, 1) }]);
      const [a, b, c] = [0, 1, 2].map((i) => F.pullOf(m, i));
      off = Math.max(off, most(a.map((v, k) => v - b[k]))); moved = Math.max(moved, most(a.map((v, k) => v - c[k])));
    }
    return { ok: off < 1e-12 && moved > 1e-6,
      say: `the own pull with its two neighbours exchanged moves by ${e1(off)} `
      + `hartree a bohr at the most, bar 1e-12; with another water first it moves by ${e1(moved)}` };
  }],
  ['N3', 'far', () => {
    const m = fresh(), old = fresh({ summed: W.readRecord() }), step = R.readRows().json.water.step, miss = [[], []];
    old.d.setInt32(F.NNUM4, 1, true);
    m.u8.fill(0, W.MNUM4 + (8 * W.OWN), W.MNUM4 + W.DIGEST);   // S4m's columns at 0
    let n = 0, all = [];
    for (const r of triples()) {
      if (![[0, 1], [0, 2], [1, 2]].every(([a, b]) => R.oxygens(r.x, a, b) > 12.0)) continue;
      n += 1;
      const list = upTo(3, (w) => ({ x: W.first(r.x, w) }));
      [m, old].forEach((X, k) => { R.layRows(X, list); list.forEach((_, w) => { const s = R.pullOf(step, r.third[w]);
        const v = F.pullOf(X, w); miss[k].push(KJ * (v[0] - s[0]), KJ * (v[1] - s[1]));
        if (!k) all.push(KJ * s[0], KJ * s[1]); }); });
    }
    const [a, b] = miss.map(rms);
    return { ok: n > 0 && a < b, say: `${n} triples with every side over 12 bohr: the four parts by themselves `
      + `miss the `
      + `solves' arms by ${a.toExponential(2)} kJ/mol a bohr rms of ${rms(all).toExponential(2)}, and S4m's `
      + `numbers by `
      + `${b.toExponential(2)}` };
  }],
  ['N4', 'the forming', () => {
    const N = JSON.parse(readFileSync(join(F.OWN_RUNS, 'trial46', 'own9b.json'), 'utf8')), rows = rowsNow(),
      m = fresh();
    const by = upTo(6, (t) => {
      const w = W.WIDTH[W.parityOf(t)], of = F.OF[W.parityOf(t)],
        from = F.NUMBERS + (t < 4 ? 16 * t : 64 + (8 * (t - 4)));
      const mine = { t, numbers: Float64Array.from({ length: w }, (_, j) => m.X.a_number(W.fromOf(t) + j)),
        parts: upTo(4 * of.length, (k) => m.X.n_number(from + k)) };
      const trial = { t, numbers: N.numbers[t], parts: F.PARTS.flatMap((p) => of.map((u) => N.parts[t].find(([q,
        v]) => (
        q === p && v === u))[2])) };
      const size = rms(rows.map((r) => r.y[t]));
      return most(rows.map((r) => F.saidBy(mine, r) - F.saidBy(trial, r))) / size;
    });
    return { ok: rows.length === 5310 && Math.max(...by) < 1e-6,
      say: `on ${rows.length} rows the six targets are the `
      + `trial's within ${by.map(e1).join(', ')} of their sizes, bar 1e-6` };
  }],
  ['N5', 'the folds', () => {
    const { arms } = foldsRead(rowsNow());
    return { ok: arms.every((v, s) => v <= 1.15 * TRIAL.form[s]), say: `ten folds leave ${f3(arms)} kJ/mol a bohr of `
      + `the arms' pull, a shell a number, bar 1.15 times ${f3(TRIAL.form)}` };
  }],
  ['N6', 'the level', () => {
    const got = levelMiss(rowsNow());
    const ok = Object.values(got).every((p) => Math.abs(p.mean) < 2.0 * p.error && Math.abs(p.slope) < 2.0
      * p.slopeError);
    return { ok, say: `${V.FRAMES.map((n) => { const p = got[n]; return `${V.PHASE[n]}: the folds' numbers leave `
      + `${p.mean.toFixed(3)} ± ${p.error.toFixed(3)} kJ/mol a molecule and a slope of ${p.slope.toFixed(2)} ± `
      + `${p.slopeError.toFixed(2)}`; }).join('; ')}; bar twice the error` };
  }],
  ['N7', 'the line', () => {
    const { line: N, places: P } = formed(), m = fresh(), on = (o, w) => N[o] + (N[o + 1] * w[0]) + (N[o + 2] * w[1])
      + (N[o + 3] * w[2]);
    const left = P.map((p) => KJ * ((p.G + p.turn + p.still) - on(8, p.words) - on(12, p.words) - on(16, p.words)));
    const mean = V.phases(places, left), base = V.phases(places, P.map((p) => KJ * p.turn)), moves = [];
    for (const f of Object.values(V.ENDS)) {
      const t = V.phases(places, at.places.map((p) => { lay(m, p); return KJ * m.X.t_turn(f / KJ); }));
      moves.push(...V.FRAMES.map((n) => t[n].mean - base[n].mean));
    }
    // the script's places are this module's own reading of the 48 molecules
    const { own } = lists(readBy(m)), stands = own.every((l, i) => l && l.sum.every((v, k) => Object.is(v,
      at.places[i].S[k])));
    const ok = rms(left) < 0.06 && V.FRAMES.every((n) => Math.abs(mean[n].mean) < 0.02)
      && most(moves) < 0.02 && stands;
    return { ok, say: `what the 48 places have past the line is ${rms(left).toFixed(4)} kJ/mol rms, bar 0.06, and `
      + `${V.FRAMES.map((n) => `${mean[n].mean.toFixed(4)} in the mean of ${V.PHASE[n]}`).join(' and ')}, bar `
      + `0.02; F at `
      + `${Object.values(V.ENDS).join(' and ')} moves a phase's mean by ${most(moves).toFixed(4)} at the most, `
      + `bar 0.02; `
      + `the script's places ${stands ? 'are' : 'are not'} read by these records` };
  }],
  ['N8', 'the words', () => {
    // a body of 24 waters: a molecule of place 0's frame and its nearest, with no period
    const { frames, side } = JSON.parse(readFileSync(join(V.RUNS, 'frames_ice240.json'), 'utf8'));
    const { pairs } = listsOf(Float64Array.from(frames[places[0].frame].r, (v) => v / V.BOHR), side / V.BOHR)(
      places[0].w), far = (x) => R.oxygens(x), n = 24;
    const near = [...pairs].sort((p, q) => far(p) - far(q)).slice(0, n - 1);
    const r = Float64Array.from([...near[0].slice(0, 9), ...near.flatMap((x) => x.slice(9))]), of = listsOf(r, 0);
    const pick = (...w) => w.flatMap((q) => Array.from(r.subarray(9 * q, (9 * q) + 9))), rows = [];
    for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) { rows.push({ x: pick(b, a) });
      for (let c = 0; c < b; c++) rows.push({ x: pick(c, b, a) }); }
    const m = formed().m, N = upTo(4, (k) => m.X.t_number(1 + k)), S = [0.0, 0.0, 0.0, 0.0, 0.0, 0.0];
    let laid = 0.0, by = 0.0, own = 0.0, sum = 0.0;
    for (let i = 0; i < rows.length; i += R.ROOM) { const k = R.layRows(m, rows.slice(i, i + R.ROOM));
      need(m.X.t_words(k, 0) === 0, 't_words');
      for (let q = 0; q < k; q++) { const { x } = rows[i + q];
        if (x.length === 27 || far(x) < V.NEAR) laid += word(m, q,
        28); } }
    for (let w = 0; w < n; w++) {
      const mol = of(w);
      m.X.t_open();
      R.layRows(m, mol.pairs.map((x) => ({ x }))); mol.pairs.forEach((_, q) => m.X.t_pair(q));
      R.layRows(m, mol.triples); mol.triples.forEach(({ far: f }, q) => { m.X.t_triple(q, f); });
      m.X.t_take();
      by += R.sum(said(m, 36, 3).map((x, k) => x * N[1 + k]));
      // the molecule's sum holds the whole own pull of each of its triples
      if (w === 0) { said(m, 16, 6).forEach((v, k) => { S[k] = v; }); m.X.t_open();
        R.layRows(m, mol.pairs.map((x) => ({ x }))); mol.pairs.forEach((_, q) => m.X.t_pair(q)); m.X.t_take();
        const two = said(m, 16, 6); R.layRows(m, mol.triples);
        const v = [0, 0, 0, 0, 0, 0]; mol.triples.forEach((_, q) => F.pullOf(m, q).forEach((x, k) => { v[k] += x; }));
        own = most(v.map((x, k) => (S[k] - two[k]) - x)); sum = most(v); }
    }
    const off = KJ * Math.abs(laid - by);
    return { ok: off < 1e-9 && own < 1e-12 && sum > 1e-6,
      say: `a body of ${n} waters, ${rows.length} rows: their sum, `
      + `${(KJ * laid).toFixed(4)} kJ/mol, misses the line on its molecules by ${e1(off)} kJ/mol, bar 1e-9; a `
      + `molecule's `
      + `sum misses its triples' own pulls by ${e1(own)} hartree a bohr, bar 1e-12` };
  }],
  ['N9', 'the rest', () => {
    const bad = [], mod = new WebAssembly.Module(readFileSync(wasmPath)), m0 = fresh();
    if (WebAssembly.Module.imports(mod).length) bad.push('imports');
    const names = WebAssembly.Module.exports(mod).map((e) => e.name);
    for (const n of ['n_parts', 'n_pull', 'n_number', 'n_hash', 't_words', 'a_triple', 'a_columns']) {
      if (!names.includes(n)) bad.push(`no export ${n}`); }
    if (m0.X.memory.buffer.byteLength !== F.PAGES * 65536) bad.push('the memory\'s pages');
    try { m0.X.memory.grow(1); bad.push('the memory grows'); } catch { /* its minimum is its maximum */ }
    const yes = (x) => (x ? 1.0 : 0.0), act = { 'a pair\'s row: n_parts': [{}, (X) => yes(X.n_parts(0))],
      'past the room: n_parts': [{}, (X) => yes(X.n_parts(2048))],
      'no constants: n_parts': [{ own: new Uint8Array(F.RECORD) }, (X) => yes(X.n_parts(1))],
      'a pair\'s row: n_pull': [{}, (X) => yes(X.n_pull(0))],
      'no own pull: n_pull': [{ summed: new Uint8Array(W.RECORD) }, (X) => yes(X.n_pull(1))],
      'past the record: n_number': [{}, (X) => X.n_number(240)] };
    for (const [name, answer, count, code] of pins.refused) {
      const [records, call] = act[name] ?? [];
      if (!call) { bad.push(`no act for ${name}`); continue; }
      const m = fresh(records);
      R.layRows(m, [{ x: at.molecule.pairs[0] }, { x: at.molecule.triples[0].x }]);
      const a = call(m.X);
      if (bits(a) !== answer || m.X.s_refused() !== count || m.X.s_reason() !== code) {
        bad.push(`${name}: ${a}, ${m.X.s_refused()} refused, code ${m.X.s_reason()}`); }
    }
    return { ok: !bad.length, say: bad.length ? bad.join('; ') : `${pins.refused.length} calls answer as the pins `
      + `have `
      + `them, refused with their codes; no import; ${F.PAGES} pages, the least and the most` };
  }],
];
const asked = GATES.filter(([id]) => !['N5', 'N6'].includes(id) || !args.includes('--no-runs'));
let green = 0;
for (const [id, name, run] of asked) {
  let got;
  try { got = run(); } catch (e) { got = { ok: false, say: `trap or fault: ${e.message ?? e}` }; }
  green += got.ok ? 1 : 0;
  console.log(`${id} ${name}: ${got.ok ? 'PASS' : 'FAIL'}: ${got.say}`);
}
console.log(`S4f kernel gates: ${green}/${asked.length}`);
process.exit(green === asked.length ? 0 : 1);
