// The gate of the beats (briefs/CELLS.md, part 5, H1 to H7).
// usage: node gate5h.mjs [kernel_s5h.wasm] [--no-cost] [--no-older] [--only H1,H4]
//   --no-cost leaves the cost unread. --no-older leaves S5f's own scripts out of S5v's gate, which H1 runs on this
//   module: the planted faults' runs. --only runs some of the seven.
// H0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel5h_ref).
// H1 repeats the pins' steps, and S5v's gate stands on this module but for its export list and its pages.
// H2 to H7 are this file's own arithmetic on the module's memory. H3 and H4 hold the beats to S5f's own ticks, which
// the same module makes by f_tick, in a run of its own from the same state.
// A folded box holds one slice to the bit, which is H6's to say, so H4 folds both runs and S5f's own side of a scene
// at 27 composites a side costs what one column does.
import { execFile } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts5h.mjs';
import { periods, shares, xCentre } from './scenes5f.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const wasm = resolve(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5h.wasm')), COST = !args.includes('--no-cost'), OLDER = !args.includes('--no-older');
if (!existsSync(wasm)) { console.log(`gate5h: ${wasm} is absent`); process.exit(1); }
const mod = new WebAssembly.Module(readFileSync(wasm)), file = join(here, 'pins5h.json'), pins = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
const GATES = { H1: 'bits', H2: 'the ledgers', H3: 'one is one', H4: 'the beat is the flow\'s', H5: 'the clock', H6: 'the fold', H7: 'the rest' };
const ONLY = opt('--only')?.split(',') ?? Object.keys(GATES), fails = {}, reads = Object.fromEntries(Object.keys(GATES).map((g) => [g, []]));
const want = (g, ok, msg) => { if (!ok && (fails[g] ??= []).length < 6) fails[g].push(msg); return ok; };
const read = (g, msg) => reads[g].push(msg);
// a trap in the module is the test's red, and the tests after it still run
const test = (g, body) => { if (ONLY.includes(g)) try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const node = (...a) => new Promise((done) => { execFile(process.execPath, a, { encoding: 'utf8', cwd: here, maxBuffer: 1 << 26 }, (e, out, err) => done({ out, err: String(err || e || '').trim().split('\n').pop() })); });
const p3 = (x) => (x === 0 ? '0' : x >= 1e-3 && x < 1e4 ? String(Number(x.toPrecision(3))) : x.toExponential(1));
const FLOOR = '000010', HEAT = 2.0e10;
// a scene's first steps with other steps after them
const laid = (side, ...more) => [...S.scene('still', side, 0.0).slice(0, 3), ...more];

const older = ONLY.includes('H1') ? node('gate5v.mjs', wasm, '--no-cost', ...(OLDER ? [] : ['--no-older'])) : null;
let records = 0, ledgers = 0, folded = 0;
const book = (m, where) => { ledgers++; const h = S.head(m); if (h.fold) folded++; const off = S.open(m); want('H2', !off.length, `${where}: ${off[0]}`); };

// ---- H1, and the ledgers after every beat of the pins' scripts ----------------------------------------------------
test('H1', () => {
  if (!want('H1', pins !== null, 'pins5h.json is absent')) return;
  const sheet = S.water().bytes;
  want('H1', pins.record_fields.join() === S.FIELDS.join() && pins.accounts.join() === S.ACC.join(), 'the pins name other fields');
  want('H1', createHash('sha256').update(sheet).digest('hex') === pins.sheet.sha256, 'sheet5.bin is not the sheet of the pins');
  const listed = readFileSync(join(here, 'pins5h.sha256'), 'utf8').trim().split('\n').map((x) => x.split('  ')), moved = listed.filter(([h, f]) => !existsSync(join(here, f)) || createHash('sha256').update(readFileSync(join(here, f))).digest('hex') !== h);
  want('H1', !moved.length, `${moved[0]?.[1]} is not the bytes pins5h.sha256 lists`);
  let steps = 0;
  for (const pin of pins.scripts) {
    try {
      const got = S.replay(mod, pin, book);
      want('H1', got.apart === null, got.apart);
      records += got.recs.length; steps += pin.steps.length;
    } catch (e) { want('H1', false, `${pin.name} stopped: ${e.message}`); }
  }
  read('H1', `${records} records and ${steps} steps of ${pins.scripts.length} scripts; ${listed.length} files are the bytes pins5h.sha256 lists`);
});

// ---- H2 -----------------------------------------------------------------------------------------------------------
test('H2', () => {
  // the scenes with their medium moving and their walls held, by the pick and at 8, and each opened at its end
  for (const [name, held, n] of [['wave', 0, 90], ['freeze', 0, 120], ['boil', 0, 120], ['triple', 0, 120], ['ice7', 8, 60], ['fall', 0, 120], ['tilt', 0, 160], ['sc', 3, 60]]) {
    const m = S.fresh(mod), r = new S.Run(m, S.scene(name, 5, 1e9), { held, each: (x) => { book(x, `${name}, beat ${r.beats}`); if (r.beats >= n) throw r; } });
    try { r.go(1e9); } catch (e) { if (e !== r) throw e; }
    S.must(m, 'f_open'); book(m, `${name}, opened`);
  }
  want('H2', folded > 0, 'no ledger was summed on a folded box');
  read('H2', `the five summed from memory are 0 at each of ${ledgers} places, ${folded} of them on a folded box and its whole; f_book reads the same`);
});

// ---- H3 -----------------------------------------------------------------------------------------------------------
// S5f's own ticks from a run's place to the time `t`, and how far the run stands from them there
function against(run, from, t) {
  const a = from.branch(S.fresh(mod), { ticks: true });
  a.go(t, true);
  for (const r of [a, run]) S.must(r.m, 'f_open');
  const bad = S.open(a.m); if (bad.length) throw new Error(`S5f's own ticks: ${bad[0]}`);
  return S.apart(S.state(run.m), S.state(a.m));
}
test('H3', () => {
  for (const name of ['wave', 'freeze']) {
    const from = new S.Run(S.fresh(mod), S.scene(name, 9, 1e9)); from.go(0.0);
    const b = from.branch(S.fresh(mod), { held: 1, each: () => { if (b.beats >= 500) throw b; } });
    try { b.go(1e9); } catch (e) { if (e !== b) throw e; }
    const h = S.head(b.m), t = b.m.X.f_time(), o = against(b, from, t);
    want('H3', h.beats === 500 && h.sticks === 500, `${name}: ${h.beats} beats of one tick hold ${h.sticks} ticks`);
    want('H3', o.mostT <= 0.05 && o.mostR <= 0.5 && o.kinds === 0, `${name}, 500 beats of one: ${p3(o.mostT)} K and ${p3(o.mostR)} kg/m3 from S5f at the most, ${o.kinds} composites filled otherwise (bars 0.05, 0.5, 0)`);
    read('H3', `${name}, 500 beats of one tick, ${t.toFixed(1)} s: ${p3(o.mostT)} K and ${p3(o.mostR)} kg/m3 from S5f at the most (bars 0.05 and 0.5)`);
  }
});

// ---- H4 -----------------------------------------------------------------------------------------------------------
test('H4', () => {
  // part 2's scenes of real water, their bars FH2's. S5f's own ticks bring each to `from`
  for (const [name, side, from, to, K, R] of [['wave', 27, 5.4, 7.4, 0.3, 1.0], ['freeze', 27, 10.2, 11.7, 0.3, 1.0], ['boil', 27, 10.4, 12.4, 0.3, 1.0], ['fall', 15, 7.6, 9.6, 0.3, 1.0],
    ['wave', 15, 20.8, 40.8, 0.3, 1.0], ['freeze', 15, 60.5, 80.5, 0.3, 1.0], ['boil', 15, 61.0, 81.0, 0.3, 4.0]]) {
    try {
      const a = new S.Run(S.fresh(mod), S.scene(name, side, to), { ticks: true }); a.go(from);
      const b = a.branch(S.fresh(mod), {}); b.go(to, true);
      const h = S.head(b.m), o = against(b, a, to), n = h.sticks / h.beats;
      want('H4', o.rmsT <= K && o.rmsR <= R, `${name} at ${side} a side from ${from} s: ${p3(o.rmsT)} K and ${p3(o.rmsR)} kg/m3 rms from S5f (bars ${K}, ${R})`);
      read('H4', `${name}, ${side} a side, ${from} s to ${to} s: ${n.toFixed(1)} ticks a beat; ${p3(o.rmsT)}, ${p3(o.mostT)} K and ${p3(o.rmsR)}, ${p3(o.mostR)} kg/m3 from S5f (bars ${K} and ${R} rms)`);
    } catch (e) { want('H4', false, `${name} at ${side} a side stopped: ${e.message}`); }
  }
  // a surface that passes from layer to layer: a pool tilted by 10 degrees, from its rest on. Both runs stop at each
  // of the times. The bars are 0.05 K at every one, and in kg/m3 2 at the last and 3.5 on the way
  for (const [side, stops, K, R, way] of [[15, [2.0, 5.0, 10.0, 20.0, 30.0], 0.05, 2.0, 3.5], [27, [2.0, 4.0, 6.0, 8.0], 0.05, 2.0, 3.5]]) {
    try {
      const a = new S.Run(S.fresh(mod), S.scene('tilt', side, stops.at(-1)), { ticks: true }); a.go(0.0);
      const b = a.branch(S.fresh(mod), {}), at = stops.map((t) => { for (const r of [a, b]) r.go(t, true); return S.apart(S.state(b.m), S.state(a.m)); });
      const h = S.head(b.m), T = at.map((o) => o.rmsT), D = at.map((o) => o.rmsR), off = [...S.open(a.m), ...S.open(b.m)];
      want('H4', !off.length, `tilt at ${side} a side: ${off[0]}`);
      want('H4', Math.max(...T) <= K && Math.max(...D) <= way && D.at(-1) <= R, `tilt at ${side} a side, at ${stops.join(', ')} s: ${T.map(p3).join(', ')} K and ${D.map(p3).join(', ')} kg/m3 rms from S5f (bars ${K}, and ${R} at the end)`);
      read('H4', `tilt, ${side} a side, at ${stops.join(', ')} s: ${(h.sticks / h.beats).toFixed(1)} ticks a beat; ${T.map(p3).join(', ')} K and ${D.map(p3).join(', ')} kg/m3 rms from S5f (bars ${K}, and ${R} at the end)`);
    } catch (e) { want('H4', false, `tilt at ${side} a side stopped: ${e.message}`); }
  }
  // S5f's own period at 15 a side is S5F_RESULTS.md's
  const series = [], w = new S.Run(S.fresh(mod), S.scene('wave', 15, 300.0), { each: (m) => { series.push([m.X.f_time(), xCentre(S.view(m))]); } });
  w.go(300.0);
  const p = periods(series, 8.0), mean = p.reduce((s, x) => s + x, 0.0) / p.length;
  want('H4', p.length >= 5 && Math.abs((mean / 45.470) - 1) <= 0.005, `wave15's ${p.length} periods are ${mean.toFixed(3)} s in the mean, S5f's 45.470 s (bar 0.5%)`);
  const f = new S.Run(S.fresh(mod), S.scene('freeze', 9, 120.0)); f.go(120.0);
  const s = shares(S.view(f.m));
  want('H4', s.ice >= 0.999, `freeze9 is ${(100 * s.ice).toFixed(2)}% ice at 120 s`);
  for (const r of [w, f]) { const c = [1, 3, 4].map((i) => Number(r.m.X.f_count(i))); want('H4', c.every((x) => x === 0), `off, isoFail and bad are ${c.join(', ')}`); }
  read('H4', `wave15's ${p.length} periods are ${mean.toFixed(3)} s in the mean, ${(100 * ((mean / 45.470) - 1)).toFixed(2)}% from S5f's 45.470 s, over ${S.head(w.m).beats} beats of ${(S.head(w.m).sticks / S.head(w.m).beats).toFixed(2)} ticks; freeze9 is ${(100 * s.ice).toFixed(2)}% ice at 120 s`);
});

// ---- H5 -----------------------------------------------------------------------------------------------------------
// the gate's own three looks: its own copies of temperature and mass at the last two beats' ends, and the pressure
// that the walk did not foresee as the module keeps it; and its own reading of the crossing: the time until a
// tick before a composite fills by its last gain, or a full one opens, and the six single ticks after one has turned.
// Gives what the next beat is
function looker(m) {
  let ST0 = S.bytes(m, 'ST').slice(), free = 0, single = 0;
  let last = null, before = null, Dp = 0.0, sticks = S.head(m).sticks, time = m.X.f_time();
  return () => {
    const h = S.head(m), ticks = h.sticks - sticks, T = S.reals(m, 'T').slice(), M = S.ints(m, 'M').slice(), ST = S.bytes(m, 'ST'), VS = S.reals(m, 'VS'), miss = S.reals(m, 'MISS');
    const D = h.Dp, r = D / Dp, span = S.word(m, 176) - S.word(m, 72), now = m.X.f_time();
    let look = 0.0, who = 0;
    const take = (x, kind) => { if (x > look) { look = x; who = kind; } };
    for (let c = 0; c < ST.length; c++) {
      if (!ST[c]) continue;
      if (before) {
        take(Math.abs((T[c] - last.T[c]) - ((last.T[c] - before.T[c]) * r)) / h.aT, 1);
        take(((Math.abs(Number(M[c] - last.M[c]) - (Number(last.M[c] - before.M[c]) * r)) * (2 ** -40)) * VS[c]) / h.aR, 2);
      }
      if (span > 0.0) take(Math.abs(miss[c]) / (h.aP * span), 3);
    }
    const { NC, SZ } = S.dims(m), PT = S.reals(m, 'PT'), C2 = S.reals(m, 'C2'), PHI = S.reals(m, 'PHI'), pamb = S.word(m, 72);
    let cross = Infinity, turned = false;
    const dtn = m.X.f_dt(), gain = (c, by) => (((Number(M[c] - last.M[c]) * (2 ** -40)) * by[c]) / D);
    for (let c = 0; c < NC; c++) {
      if ((ST[c] === 2) !== (ST0[c] === 2)) turned = true;
      if (!last || !ST[c]) continue;
      const up = c + SZ, over = up < NC ? ST[up] : 0;
      let t = Infinity;
      if (ST[c] === 1) { const g = gain(c, VS); if (g > 0.0) t = ((1.0 - ((Number(M[c]) * (2 ** -40)) * VS[c])) / g) - dtn; } else if (over !== 2) {
        const g = gain(c, C2), h2 = over === 1 && PHI[up] >= 0.02 ? gain(up, VS) : null;
        t = PT[c] <= pamb ? 0.0 : g < 0.0 ? (0.5 * (PT[c] - pamb)) / -g : Infinity;
        if (h2 !== null) t = Math.max(t, h2 < 0.0 ? (PHI[up] - 0.02) / -h2 : Infinity);
      }
      if (t < cross) cross = t;
    }
    ST0 = ST.slice();
    const n = Math.max(1, Math.min(8, Math.max(free, ticks) + 1, look > 0.0 ? Math.floor(ticks * Math.sqrt(1.0 / look)) : 8, h.cour > 0.0 ? Math.floor(0.4 / h.cour) : 8));
    single = turned ? 6 : Math.max(0, single - ticks);
    const next = single ? 1 : Math.max(1, Math.min(n, Math.floor(cross / dtn)));
    free = next < n ? n : 0;
    const o = { ticks, look, who, next, free, single, cut: next < n, has: h, D, moved: now - time };
    before = last; last = { T, M }; Dp = D; sticks = h.sticks; time = now;
    return o;
  };
}
// n beats of a run by the pick, each told to `see`
function beats(run, n, see) {
  const stop = {}, m = run.m; let k = 0;
  run.each = () => { see(); if (++k >= n) throw stop; };
  try { run.go(1e9); } catch (e) { if (e !== stop) throw e; }
  run.each = null;
}
test('H5', () => {
  let n = 0, cut = 0, worst = 0.0; const hist = Array(9).fill(0), who = [0, 0, 0, 0];
  for (const steps of [laid(9, ['heat', HEAT], ['face', 0, 1, 213.0], ['face', 4, 1, 640.0], ['until', 1e9]), S.scene('freeze', 9, 1e9), S.scene('boil', 9, 1e9), S.scene('fall', 9, 1e9), S.scene('tilt', 9, 1e9)]) {
    const r = new S.Run(S.fresh(mod), steps); r.go(0.0); S.must(r.m, 'f_fold');   // the looker reads the box as the beats hold it
    const see = looker(r.m);
    beats(r, steps.some((s) => s[0] === 'push') ? 200 : 100, () => {
      const o = see(), off = Math.abs((o.look - o.has.look) / (o.has.look || 1.0));
      n++; cut += o.cut; hist[o.ticks]++; who[o.has.who]++; if (off > worst) worst = off;
      want('H5', o.next === o.has.mnext && r.m.X.f_cell(0) === o.next && o.free === o.has.free && o.single === o.has.single, `beat ${o.has.beats} of ${o.ticks} ticks: the looks and the crossing give ${[o.next, o.free, o.single]}, the module ${[o.has.mnext, o.has.free, o.has.single]}`);
      want('H5', off <= 1e-12 && o.who === o.has.who, `beat ${o.has.beats}: the greatest look is ${o.look} of ${o.who}, the module's ${o.has.look} of ${o.has.who}`);
      want('H5', Math.abs((o.moved / o.D) - 1.0) <= 1e-9, `beat ${o.has.beats} moved the time by ${o.moved} s, its length is ${o.D}`);
    });
  }
  want('H5', cut > 0, 'no beat is cut by a crossing');
  read('H5', `the gate's own looks and its own crossing give the next beat at each of ${n}, ${cut} of them cut by the crossing, the greatest look within ${p3(worst)}; ${hist.map((x, i) => (x ? `${i}: ${x}` : '')).filter(Boolean).join(', ')} ticks; led by temperature ${who[1]}, density ${who[2]}, pressure ${who[3]}, none ${who[0]}`);
  // a still pool rests at 8; its floor is turned to 640 K
  const q = new S.Run(S.fresh(mod), laid(9, ['heat', HEAT], ['until', 1e9])), after = []; q.go(0.0);
  beats(q, 40, () => {});
  const still = S.head(q.m).mnext;
  [...FLOOR].forEach((on, s) => S.must(q.m, 'f_face', s, +on, +on ? 640.0 : 0.0));
  beats(q, 4, () => after.push(S.head(q.m).mnext));
  want('H5', still === 8, `a still pool beats at ${still} after 40 beats`);
  want('H5', Math.min(...after) <= 2, `the floor turned to 640 K, the next beats are ${after.join(', ')}`);
  // a hundredth of the acuity: once the looks have their three, every beat over a boiling floor is one tick. The pool
  // that freezes at 9 a side is quieter, and its looks at one tick are at times under a quarter of the hundredth
  for (const name of ['freeze', 'boil']) {
    const r = new S.Run(S.fresh(mod), S.scene(name, 9, 1e9)), first = [], rest = []; r.go(5.0);
    S.must(r.m, 'f_acuity', ...S.ACUITY.map((x) => x / 100));
    let was = S.head(r.m).sticks;
    want('H5', S.head(r.m).seen === 0 && S.head(r.m).mnext === 1, `an acuity laid leaves seen ${S.head(r.m).seen} and the next beat ${S.head(r.m).mnext}`);
    beats(r, 100, () => { const h = S.head(r.m); (first.length < 4 ? first : rest).push(h.sticks - was); was = h.sticks; });
    const longer = rest.filter((x) => x !== 1).length, most = Math.max(...rest);
    want('H5', most <= (name === 'boil' ? 1 : 2), `${name} at a hundredth of the acuity: ${longer} of ${rest.length} beats are longer than one tick, up to ${most}`);
    read('H5', `${name} at a hundredth of the acuity: the first beats are ${first.join(', ')}, the ${rest.length} after them one tick each${longer ? ` but ${longer} of two` : ''}`);
    // an acuity stands through the next box
    S.must(r.m, 'f_begin', ...S.cube(5), S.ATM, S.G0);
    want('H5', S.ACUITY.every((x, i) => r.m.X.f_cell(7 + i) === x / 100), 'a box laid moves the acuity');
  }
  read('H5', `a still pool beats at ${still}; the floor turned to 640 K, the next beats are ${after.join(', ')}`);
});

// ---- H6 -----------------------------------------------------------------------------------------------------------
test('H6', () => {
  const cut = (name, to) => S.scene(name, 9, to);
  // each scene with calls that break the likeness on the way: a push along a folded direction, a wall held across one
  for (const [name, fold, steps] of [
    ['freeze9', 3, [...cut('freeze', 12.0), ['faces', FLOOR, 640.0], ['until', 18.0], ['push', 0.3, 0.0], ['until', 20.0], ['push', 0.0, 0.0], ['until', 22.0], ['face', 2, 1, 250.0], ['until', 24.0], ['face', 2, 0, 0.0], ['until', 25.0]]],
    ['boil9', 3, [...cut('boil', 14.0), ['pull', 5.0], ['until', 16.0], ['face', 0, 1, 280.0], ['until', 18.0]]],
    ['wave9', 2, [...cut('wave', 12.0), ['push', 0.0, 0.2], ['until', 14.0], ['push', 0.0, 0.0], ['until', 16.0]]]]) {
    const a = new S.Run(S.fresh(mod), steps), b = new S.Run(S.fresh(mod), steps, { folded: false });
    const lines = steps.filter((s) => s[0] === 'until').map((s) => s[1]), seen = [];
    let digests = 0;
    for (const [i, t] of lines.entries()) {
      // every reading that answers while the box is folded answers for the whole
      a.go(t); b.go(t);
      const h = S.head(a.m), D = S.dims(a.m), X = a.m.X, Y = b.m.X;
      seen.push(h.fold);
      want('H6', S.head(b.m).fold === 0, `${name}: the run held whole has folded`);
      want('H6', D.nx === (h.fold & 1 ? 1 : 9) && D.ny === (h.fold & 2 ? 1 : 9) && D.SZ === D.nx * D.ny && D.NC === D.SZ * 9, `${name}, folded ${h.fold}: the box is ${D.nx} x ${D.ny} x ${D.nz}, ${D.SZ}, ${D.NC}`);
      const at = X.f_at(3, 4, 2), due = (((2 * D.ny) + (h.fold & 2 ? 0 : 4)) * D.nx) + (h.fold & 1 ? 0 : 3);
      want('H6', at === due, `${name}, folded ${h.fold}: f_at(3, 4, 2) is ${at}, the composite stands at ${due}`);
      const p = S.accounts(a.m), q = S.accounts(b.m), k = p.findIndex((x, j) => x !== q[j]);
      want('H6', k < 0, `${name} at ${t} s, folded ${h.fold}: f_acc of ${S.ACC[k]} is ${p[k]} against ${q[k]}`);
      for (let j = 0; j < 5; j++) want('H6', X.f_count(j) === Y.f_count(j), `${name} at ${t} s, folded ${h.fold}: the count of ${S.COUNTS[j]} is ${X.f_count(j)} against ${Y.f_count(j)}`);
      // the digest opens the box, at every other place; between them it stays folded from call to call
      if (i % 2 === 0 || t === lines.at(-1)) { digests++; want('H6', X.f_digest() === Y.f_digest(), `${name} at ${t} s, folded ${h.fold}: the digests part`); want('H6', S.head(a.m).fold === 0, `${name}: f_digest leaves the box folded`); }
    }
    want('H6', seen[0] === fold, `${name}: the box folds ${seen[0]}, ${fold} is due`);
    S.must(a.m, 'f_open'); S.must(b.m, 'f_open');
    const off = S.parts(a.m, b.m);
    want('H6', off === null, `${name}, opened at ${lines.at(-1)} s: ${off}`);
    read('H6', `${name}: folded ${seen.join(', ')} over its stretches, ${S.head(a.m).beats} beats; opened, ${S.KEPT.length + S.KEPT_B.length} arrays, ${S.ACC.length} accounts, the counts, the bases and the words are the whole box's by bits`);
  }
  // a box one bit apart does not fold, whichever array holds the bit and whichever slice
  let kept = 0;
  const m = S.fresh(mod), r = new S.Run(m, S.scene('freeze', 9, 1e9)); r.go(6.0); S.must(m, 'f_open');
  want('H6', S.must(m, 'f_fold') === 3 && S.must(m, 'f_open') >= 0, 'the freezing box does not fold again');
  for (const [k, n] of [...S.KEPT, ...S.KEPT_B].entries()) {
    const width = { ELV: 4, ELP: 4, ST: 1, SET: 1, ICE: 1, LPH: 1 }[n] ?? 8, D = S.dims(m);
    // a place of the last slice both ways: the far row's far composite of a wet layer, and its upper face
    const place = n === 'PX' || n === 'UX' ? 8 : n === 'PY' || n === 'UY' ? (8 * 9) + 8 : 80, p = S.at(m, n) + ((k % 3) * D.SZ * width) + (place * width);
    m.u8[p] ^= 1;
    const f = S.must(m, 'f_fold');
    want('H6', f === 0, `a bit of ${n} turned in the last slice, the box folds ${f}`);
    S.must(m, 'f_open'); m.u8[p] ^= 1; kept += f === 0;
  }
  want('H6', S.must(m, 'f_fold') === 3, 'the box with its bits turned back does not fold');
  S.must(m, 'f_open'); m.d.setInt32(S.FW + 232, 1, true);
  want('H6', (S.must(m, 'f_fold') & 1) === 0, 'a box with a wall held across x folds along x');
  read('H6', `a bit turned in the last slice of any of ${kept} arrays keeps the box whole`);
});

// ---- H7 -----------------------------------------------------------------------------------------------------------
test('H7', () => {
  const m = S.fresh(mod), { X } = m;
  let n = 0;
  const no = (code, name, ...a) => { n++; const was = X.f_refusals(), g = X[name](...a); want('H7', g === -2 && X.f_why() === code && X.f_refusals() === was + 1, `${name}(${a.join(', ')}) gives ${g} with code ${X.f_why()}, −2 and ${code} are due`); };
  no(4, 'f_beats', 1, 0, 1.0); no(4, 'f_fold'); no(4, 'f_open'); no(4, 'f_beats', -1, 9, NaN);
  want('H7', X.f_next() === 0 && X.f_at(0, 0, 0) === -1, `with no box f_next is ${X.f_next()} and f_at ${X.f_at(0, 0, 0)}`);
  new S.Run(m, S.scene('freeze', 5, 1e9)).go(2.0); S.must(m, 'f_open'); S.must(m, 'f_acuity', 0.2, 2e-3, 0.04); S.must(m, 'f_beats', 3, 0, Infinity); S.must(m, 'f_open');
  const held = Buffer.from(m.u8.slice(S.FW)), digest = X.f_digest();
  no(3, 'f_beats', -1, 0, 1.0); no(3, 'f_beats', 1, -1, 1.0); no(3, 'f_beats', 1, 9, NaN); no(2, 'f_beats', 1, 0, NaN); no(2, 'f_beats', 0, 8, NaN);
  for (let i = 0; i < 3; i++) for (const x of [0.0, -1.0, 1e6, NaN, Infinity]) { const a = [0.3, 1e-3, 0.03]; a[i] = x; no(6, 'f_acuity', ...a); }
  want('H7', X.f_digest() === digest, 'a refused call moves the digest');
  const now = Buffer.from(m.u8.slice(S.FW)); for (const b of [held, now]) b.fill(0, 4, 12);   // frefusals and fwhy
  want('H7', held.equals(now), 'a refused call moves a byte of the flow\'s pages or the beat\'s');
  want('H7', [7, 8, 9].every((i, k) => X.f_cell(i) === [0.2, 2e-3, 0.04][k]), 'a refused acuity moves the three');
  want('H7', X.f_beats(0, 0, 1.0) === 0 && X.f_beats(5, 0, X.f_time()) === 0 && X.f_beats(5, 0, -Infinity) === 0, 'f_beats beats past its count or its time');
  S.must(m, 'f_open');   // f_beats tries a fold though it makes no beat
  const h = S.head(m), want10 = [h.mnext, h.look, h.who, h.fold, h.beats, h.sticks, h.cour, h.aT, h.aR, h.aP];
  want10.forEach((x, i) => want('H7', X.f_cell(i) === x, `f_cell(${i}) is ${X.f_cell(i)}, the head holds ${x}`));
  want('H7', X.f_cell(-1) === 0 && X.f_cell(10) === 0, 'f_cell answers out of its range');
  want('H7', X.f_next() === h.mnext * X.f_dt(), 'f_next is not the next beat\'s time');
  want('H7', X.f_at(4, 3, 2) === (((2 * 5) + 3) * 5) + 4 && [[5, 0, 0], [0, 5, 0], [0, 0, 5], [-1, 0, 0], [0, -1, 0], [0, 0, -1]].every((a) => X.f_at(...a) === -1), 'f_at gives another place, or one out of the box');
  // f_beats stops at its time, and a tick of S5f's own lets the looks begin again
  const t = X.f_time() + (3.5 * X.f_dt()); S.must(m, 'f_beats', 99, 1, t);
  want('H7', Math.abs(X.f_time() - t) <= 1e-12 * t, `f_beats to ${t} s ends at ${X.f_time()}`);
  S.must(m, 'f_ticks', 1);
  want('H7', S.head(m).seen === 0 && S.reals(m, 'SL').every((x) => x === 0.0), 'a tick of S5f\'s own leaves the beat\'s looks or its slope');
  // the regime
  const imports = WebAssembly.Module.imports(mod), have = WebAssembly.Module.exports(mod).map((e) => e.name);
  want('H7', !imports.length, `the module imports ${imports.length} names`);
  const five = new WebAssembly.Module(readFileSync(join(here, 'kernel_s5v.wasm'))), due = [...WebAssembly.Module.exports(five).map((e) => e.name), ...S.EXPORTS];
  const missing = due.filter((x) => !have.includes(x)), extra = have.filter((x) => !due.includes(x));
  want('H7', !missing.length && !extra.length, `the exports: missing ${missing.join(' ') || 'none'}, more ${extra.join(' ') || 'none'}`);
  const pages = m.buf.byteLength / 65536, theirs = new WebAssembly.Instance(five, {}).exports.memory.buffer.byteLength / 65536;
  want('H7', pages === theirs + S.BEAT_PAGES && m.BW === theirs * 65536, `the module has ${pages} pages and its beat stands at ${m.BW}, S5v's ${theirs} and ${S.BEAT_PAGES} more are due`);
  let grows = true; try { m.X.memory.grow(1); } catch { grows = false; }
  want('H7', !grows, 'the memory grows past its minimum');
  read('H7', `${n} refusals; no imports; ${have.length} exports, S5v's ${due.length - S.EXPORTS.length} and ${S.EXPORTS.length} more; ${pages} pages, S5v's ${theirs} and ${S.BEAT_PAGES}, the most and the least the same`);
});

// ---- S5v's gate on this module ------------------------------------------------------------------------------------
if (older) {
  const { out, err } = await older, line = (g) => out.match(new RegExp(`^${g} [^:]*: (.*)$`, 'm'))?.[1];
  const v1 = line('V1'), v2 = line('V2');
  want('H1', v1 === 'pass', `S5v's gate on this module: V1 ${v1 ?? `is not read: ${err}`}`);
  // its export list and its pages are S5v's own, and this module has more of both
  const left = (v2 ?? err).replace(/^FAIL -- /, '').split('; ').filter((x) => x !== 'pass' && !x.startsWith('the exports: missing none, more ') && !x.startsWith('the memory holds '));
  want('H1', v2 !== undefined && !left.length, `S5v's gate on this module: V2 ${left[0]}`);
  const n = [...out.matchAll(/^ {2}(\d+) records/gm)].reduce((s, x) => s + Number(x[1]), 0);
  read('H1', `S5v's gate on this module: ${n} records, ${OLDER ? 'S5f\'s scripts and the law\'s among them' : 'S5f\'s own scripts left out'}; red but for its export list and its pages: none`);
}

// ---- the cost: FH1's bar is H7's ----------------------------------------------------------------------------------
let cost = 'the cost is not read';
if (COST && ONLY.includes('H7')) {
  const sets = [['ice7_9', 'rest9', 'wave9', 'ice6_9'], ['sc9', 'freeze9', 'boil9', 'triple9', 'thaw']], runs = await Promise.all(sets.map((s) => node('step_time5h.mjs', wasm, '--only', s.join())));
  const rows = runs.flatMap((r) => [...r.out.matchAll(/^cost name=(\S+) .* ratio=(\S+) worst_window=(\S+) composite_ns=(\S+)/gm)]).map((r) => ({ name: r[1], ratio: Number(r[2]), worst: Number(r[3]) }));
  want('H7', rows.length === 9, `the cost of ${rows.length} scripts of 9 is read: ${runs.find((r) => r.err)?.err}`);
  for (const r of rows) want('H7', r.worst <= 1.0, `${r.name} takes ${r.worst} of the host's seconds a second of the water (bar 1.0)`);
  // FH3: a still pool whole at 27 a side, half full, held at 8 ticks
  const one = await node('step_time5h.mjs', wasm, '--only', 'rest9', '--to', '5', '--unfolded', '--m', '8'), ns = Number(one.out.match(/composite_ns=(\S+)/)?.[1]);
  want('H7', ns <= 60.0, `a composite's tick at 8 a beat is ${ns} ns (bar 60)`);
  cost = `cost, the host's seconds a second of the water at 27 a side, over 150 s and in the worst window: ${rows.map((r) => `${r.name} ${r.ratio.toFixed(3)}, ${r.worst.toFixed(3)}`).join('; ')}; a composite's tick at 8 a beat, whole, ${ns} ns`;
}
for (const g of ONLY) {
  console.log(`${g} ${GATES[g]}: ${fails[g] ? `FAIL -- ${fails[g].join('; ')}` : 'pass'}`);
  if (!fails[g]) reads[g].forEach((x) => console.log(`  ${x}`));
}
const green = ONLY.filter((g) => !fails[g]).length;
console.log(`S5h kernel gates: ${green}/${ONLY.length} (${records} records), ${((performance.now() - t0) / 1000).toFixed(1)} s`);
console.log(cost);
process.exit(green === ONLY.length ? 0 : 1);
