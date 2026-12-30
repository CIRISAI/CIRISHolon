// The gate of the tow (briefs/TOW.md, part 5, W1 to W5).
// usage: node gate6a.mjs [kernel_s6a.wasm] [--no-cost] [--only W1,W3]
//   --no-cost leaves the cost unread. --only runs some of the five, and the cost goes with W5.
// The referee's own test is cargo test --release -p holon-kernel-ref.
// W1 repeats the pins' steps, as gate5h.mjs does. W2 makes them again and sums the ledgers from memory.
// W3 is this file's own slip (briefs/FLOW.md, B8) and its own tow (briefs/TOW.md, T1). One beat of S5h's module and
// one of this module start from the same memory. S5h's slip moves no level motion, and no step after it does. So
// S5h's beat leaves the level momentum that the slip finds, and the arrays of the read stand as the slip reads them.
// From these the gate forms every amount, and it holds each level face of this module to its own sum.
// W4 plays the page's Triple point of the kernel's own water through the page's own engine
// (docs/water-cube/beat-engine.js) on this thread, and reads the level faces after every beat. S5h's module stops in
// that scene, and the gate plays it on S5h's module too.
// W5 is S5h's gate, H2 to H7, on this module. It runs beside the others.
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { availableParallelism, loadavg } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as S from './scripts5h.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const wasm = resolve(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s6a.wasm'));
const S5H = join(here, 'kernel_s5h.wasm'), PAGE = resolve(here, '../../docs/water-cube');
for (const f of [wasm, S5H]) if (!existsSync(f)) { console.log(`gate6a: ${f} is absent`); process.exit(1); }
const mod = new WebAssembly.Module(readFileSync(wasm)), five = new WebAssembly.Module(readFileSync(S5H));
const json = (f) => (existsSync(join(here, f)) ? JSON.parse(readFileSync(join(here, f), 'utf8')) : null);
const pins = json('pins6a.json');
const GATES = { W1: 'bits', W2: 'the ledgers', W3: 'the tow', W4: 'the film', W5: 'the rest' };
const ONLY = opt('--only')?.split(',') ?? Object.keys(GATES), odd = ONLY.filter((g) => !GATES[g]);
if (odd.length) { console.log(`gate6a: no test is named ${odd.join(', ')}`); process.exit(1); }
const fails = {}, reads = Object.fromEntries(Object.keys(GATES).map((g) => [g, []]));
const want = (g, ok, msg) => { if (!ok && (fails[g] ??= []).length < 6) fails[g].push(msg); return !!ok; };
const read = (g, msg) => reads[g].push(msg);
// a trap in the module is the test's red, and the tests after it still run
const test = async (g, body) => {
  if (ONLY.includes(g)) try { await body(); } catch (e) { want(g, false, `stopped: ${e.message}`); }
};
const node = (...a) => new Promise((done) => {
  execFile(process.execPath, a, { encoding: 'utf8', cwd: here, maxBuffer: 1 << 26 }, (e, out, err) => {
    done({ out, err: String(err || e || '').trim().split('\n').pop() });
  });
});
const sha = (b) => createHash('sha256').update(b).digest('hex');
const HEAT = 2.0e10, R40 = 2 ** -40, S40 = 2 ** 40;

const RESTS = ['H2', 'H3', 'H4', 'H5', 'H6', 'H7'];
const rest = ONLY.includes('W5') ? node('gate5h.mjs', wasm, '--no-cost', '--no-older', '--only', RESTS.join()) : null;

// ---- W1 -----------------------------------------------------------------------------------------------------------
let records = 0;
// the scripts that the pins hold past S5h's (briefs/TOW.md, T4), and the files that their digests name at the least
const MOVING = ['boilp.3', 'boilp.0', 'triplep.3', 'triplep.0'];
const LISTED = ['pins6a.json', 'kernel_s6a.wasm', 'src_s6a/9h_beat5.wat'];
await test('W1', () => {
  if (!want('W1', pins !== null, 'pins6a.json is absent')) return;
  const list = join(here, 'pins6a.sha256');
  want('W1', pins.record_fields.join() === S.FIELDS.join() && pins.accounts.join() === S.ACC.join(),
    'the pins name other fields');
  want('W1', sha(S.water().bytes) === pins.sheet.sha256, 'sheet5.bin is not the sheet of the pins');
  const due = [...json('pins5h.json').scripts.map((p) => p.name), ...MOVING];
  const lack = due.filter((n) => !pins.scripts.some((p) => p.name === n));
  want('W1', !lack.length, `the pins hold no script ${lack.join(', ')}`);
  if (want('W1', existsSync(list), 'pins6a.sha256 is absent')) {
    const rows = readFileSync(list, 'utf8').trim().split('\n').map((x) => x.split('  '));
    const own = ([h, f]) => existsSync(join(here, f)) && sha(readFileSync(join(here, f))) === h;
    const moved = rows.filter((r) => !own(r)), unlisted = LISTED.filter((f) => !rows.some((r) => r[1] === f));
    want('W1', !moved.length, `${moved[0]?.[1]} is not the bytes pins6a.sha256 lists`);
    want('W1', !unlisted.length, `pins6a.sha256 does not list ${unlisted.join(', ')}`);
    read('W1', `${rows.length} files are the bytes pins6a.sha256 lists`);
  }
  let steps = 0;
  for (const pin of pins.scripts) {
    try {
      const got = S.replay(mod, pin);
      want('W1', got.apart === null, got.apart);
      records += got.recs.length; steps += pin.steps.length;
    } catch (e) { want('W1', false, `${pin.name} stopped: ${e.message}`); }
  }
  read('W1', `${records} records and ${steps} steps of ${pins.scripts.length} scripts are the pins'`);
});

// ---- W2 -----------------------------------------------------------------------------------------------------------
await test('W2', () => {
  if (!want('W2', pins !== null, 'pins6a.json is absent')) return;
  const cast = new DataView(new ArrayBuffer(8)), sheet = S.water().bytes, seen = { beats: 0, records: 0, folded: 0 };
  const real = (s) => { cast.setBigUint64(0, BigInt(s)); return cast.getFloat64(0); };
  for (const pin of pins.scripts) {
    const m = S.fresh(mod, null), { X } = m;
    const sum = (where) => {
      if (S.head(m).fold) seen.folded++;
      const off = S.open(m); want('W2', !off.length, `${pin.name}, ${where}: ${off[0]}`);
    };
    for (const [i, [name, a]] of pin.steps.entries()) {
      if (name === '@boot') { m.u8.set(sheet, X.p_base()); X.p_boot(sheet.length); } else if (name === '@rec') {
        // a record reads the digest, which opens the box
        if (m.d.getInt32(S.FW, true) !== 1) continue;
        seen.records++; sum(`before the record at step ${i + 1}`);
        X.f_digest(); sum(`the record at step ${i + 1}`);
      } else {
        const got = X[name](...a.map((x) => (typeof x === 'string' ? real(x) : x)));
        if (name === 'f_beats' && got > 0) { seen.beats++; sum(`step ${i + 1}`); }
      }
    }
  }
  want('W2', seen.records > 0 && seen.folded > 0, `${seen.records} records, ${seen.folded} sums on a folded box`);
  read('W2', `the five summed from memory are 0 after each of ${seen.beats} calls of the beat and at each of `
    + `${seen.records} records, ${seen.folded} times with the box folded; f_book reads the same`);
});

// ---- W3 -----------------------------------------------------------------------------------------------------------
// the nearest whole number, ties to even. An amount of 2^62 or more, or one that is no number, moves nothing and is
// counted (briefs/FLOW.md, part 4)
let refused = 0;
const whole = (x) => {
  if (!(Math.abs(x) < 2 ** 62)) { refused++; return 0n; }
  const f = Math.floor(x), d = x - f;
  return BigInt(d > 0.5 || (d === 0.5 && f % 2 !== 0) ? f + 1 : f);
};
// what the slip reads: the arrays that the read wrote, and the flow's words
const READ = ['PT', 'VS', 'FV', 'XV', 'XL', 'VL', 'XH', 'VH', 'ML', 'MH', 'UZ'];
const slipReads = (m) => ({
  ...S.dims(m), ...Object.fromEntries(READ.map((n) => [n, S.reals(m, n)])),
  ST: S.bytes(m, 'ST'), LPH: S.bytes(m, 'LPH'),
  dx: S.word(m, 48), dz: S.word(m, 64), pamb: S.word(m, 72), g: S.word(m, 80),
  lid: m.d.getInt32(S.FW + 32, true), hasRet: m.d.getInt32(S.FW + 40, true),
});
// One exchange of a tick `dt` on the masses M. What it moves from a composite to the one above goes to U, and what it
// moves to the one below goes to W, in units of M. What goes through the lid goes to neither.
function exchange(o, dt, M, U, W, seen) {
  const { SZ, NC, g, dx, dz } = o, dtz = dt / dz;
  for (let b = 0; b < NC; b++) {
    if (o.ST[b] !== 2) continue;
    const a = b + SZ, top = a >= NC, pb = o.PT[b];
    // steam rises
    if (o.LPH[b] === 0 && (!top || o.lid !== 0)) {
      const vv = o.VL[b], full = !top && o.ST[a] === 2, share = full ? o.FV[a] : 1.0;
      const dP = pb - (full ? o.PT[a] + ((0.5 * g * dz) / vv) : o.pamb);
      if (dP > 0 && share > 0) {
        const cs = Math.sqrt(1.3 * pb * vv), ub = top ? 0.0 : o.UZ[a], r = dP / pb;
        let w = Math.sqrt(2.0 * dP * vv);
        if (w > cs) w = cs;
        if (ub > 0) w -= ub;
        if (w > 0) {
          const cap = o.ML[b] * (r < 0.5 ? r : 0.5);
          let dm = (share * w * dtz) / vv;
          if (dm > cap) dm = cap;
          if (full) {
            const cap2 = (0.25 * (Number(M[a]) * R40) * o.XV[a] * dP) / o.PT[a];
            if (dm > cap2) dm = cap2;
          }
          const Dm = whole(dm * S40);
          if (!top) { M[b] -= Dm; M[a] += Dm; U[b] += Dm; } else if (o.lid !== 1 || o.hasRet !== 1) M[b] -= Dm;
          if (Dm !== 0n) (top ? seen.lid : full ? seen.full : seen.open).add(b);
        }
      }
    }
    // the heavy sinks, and the light phase goes up in its place
    if (!top && g > 0 && o.ST[a] !== 0 && o.VL[b] > o.VH[a] * 1.02) {
      const vl = o.VL[b], vh = o.VH[a], al = (o.XL[b] * vl) / o.VS[b], ah = (o.XH[a] * vh) / o.VS[a];
      const capl = 0.25 * o.ML[b] * vl, caph = 0.25 * o.MH[a] * vh;
      let dV = 0.35 * Math.sqrt(g * dx * (1.0 - (vh / vl))) * dtz * al * ah;
      if (dV > capl) dV = capl;
      if (dV > caph) dV = caph;
      const Mu = whole((dV / vl) * S40), Md = whole((dV / vh) * S40);
      M[b] += Md - Mu; M[a] += Mu - Md; U[b] += Mu; W[a] += Md;
      if (Md !== 0n) seen.sink.add(a);
    }
  }
}
// The masses that the slip finds, and all that its exchanges move, from the masses that it leaves. The amounts hang
// on the masses through one cap alone, a quarter of the steam above, so each round of this search ends nearer.
function slip(m, dt, ticks) {
  const o = slipReads(m), end = S.ints(m, 'M'), found = end.slice();
  for (let round = 0; round < 60; round++) {
    const M = found.slice(), U = new BigInt64Array(o.NC), W = new BigInt64Array(o.NC);
    const seen = { open: new Set(), full: new Set(), lid: new Set(), sink: new Set() };
    for (let i = 0; i < ticks; i++) exchange(o, dt, M, U, W, seen);
    let off = 0;
    for (let c = 0; c < o.NC; c++) if (M[c] !== end[c]) { off++; found[c] += end[c] - M[c]; }
    if (!off) return { o, M: found, U, W, seen };
  }
  throw new Error('no masses before the slip lead to those after it');
}
// Along one axis: the step to the lower neighbour, a layer's faces, a composite's lower face, and whether that face
// has a composite on both sides (briefs/FLOW.md, B1)
const AXES = {
  PX: ({ nx, ny }) => (
    { st: 1, layer: (nx + 1) * ny, face: (c) => c + Math.floor(c / nx), inner: (c) => c % nx > 0 }),
  PY: ({ nx, ny, SZ }) => (
    { st: nx, layer: nx * (ny + 1), face: (c) => c + (Math.floor(c / SZ) * nx), inner: (c) => c % SZ >= nx }),
};
// the level momentum after the tow from that before it, and how many faces give an amount that is not 0
function tow(P, { o, M, U, W }, { st, layer, face, inner }) {
  const due = P.slice(); let faces = 0;
  for (let c = 0; c < o.NC; c++) {
    if (!inner(c)) continue;
    const f = face(c), sum = M[c - st] + M[c], q = sum > 0n ? Number(P[f]) / Number(sum) : 0.0;
    let gives = false;
    for (const x of [c - st, c]) for (const [moved, to] of [[U[x], f + layer], [W[x], f - layer]]) {
      const X = whole(q * Number(moved));
      if (X === 0n) continue;
      if (to < 0 || to >= P.length) throw new Error(`face ${f} gives to a layer out of the box`);
      due[f] -= X; due[to] += X; gives = true;
    }
    if (gives) faces++;
  }
  return { due, faces };
}
// an array of the box as its bytes
const raw = (m, n) => {
  const D = S.dims(m), faces = { PX: D.x, UX: D.x, PY: D.y, UY: D.y, PZ: D.z, UZ: D.z };
  const width = { ELV: 4, ELP: 4, ST: 1, SET: 1, ICE: 1, LPH: 1 };
  return Buffer.from(m.buf, S.at(m, n), (faces[n] ?? D.NC) * (width[n] ?? 8));
};
// The states: pools of real water, pushed along x and y for their first 4 s, each at its times, s. At the triple
// point ice, water and steam stand in the box together. Under a vent steam leaves through the lid. Between a hot
// floor and a cold top ice stands over water.
const TRIPLE = [['faces', '111111', 273.16], ['aim', 0.006 * S.ATM, 1.0128]];
const STATES = [
  ['the triple point', 9, [10.0, 80.0], TRIPLE],
  ['the triple point under a vent', 7, [40.0], [['lid', 2], ...TRIPLE]],
  ['a hot floor under a cold top', 7, [60.0], [['face', 4, 1, 640.0], ['face', 5, 1, 213.0]]],
];
// the fewest faces along an axis that a beat tows, and the fewest composites of each kind in one state at the least
const FACES = 50, KIND = 20;
const KINDS = {
  ice: 'ice', steam: 'steam', open: 'steam that rises to a composite that is not full',
  full: 'steam that rises into a full one', lid: 'steam that goes through the lid', sink: 'a heavy phase that sinks',
};
// one beat of `ticks` on S5h's module and on this one from a state
function pair(from, ticks, where) {
  const a = S.copy(from, S.fresh(five)), b = S.copy(from, S.fresh(mod)), dt = a.X.f_dt();
  for (const m of [a, b]) { S.dontFold(m); S.must(m, 'f_beats', 1, ticks, Infinity); }
  // all but the level momentum is S5h's
  const parts = [...S.KEPT, ...S.KEPT_B].filter((n) => n !== 'PX' && n !== 'PY' && !raw(a, n).equals(raw(b, n)));
  want('W3', !parts.length, `${where}: ${parts.join(', ')} part from S5h's`);
  const A = S.accounts(a), B = S.accounts(b), k = S.ACC.findIndex((_, i) => A[i] !== B[i]);
  want('W3', k < 0, `${where}: account ${S.ACC[k]} is ${B[k]} against S5h's ${A[k]}`);
  // the gate's masses before the slip are those that the read made its words from
  const got = slip(a, dt, ticks), { o } = got, VW = S.reals(a, 'VW');
  let off = 0;
  for (let c = 0; c < o.NC; c++) {
    const m = Number(got.M[c]) * R40;
    if (o.ST[c] === 2 ? 1.0 / m !== o.VS[c] : o.ST[c] === 1 && o.VS[c] * m !== VW[c]) off++;
  }
  want('W3', !off, `${where}: the gate's mass before the slip is not the read's in ${off} composites`);
  refused = 0;
  const towed = ['PX', 'PY'].map((n) => {
    const was = S.ints(a, n), has = S.ints(b, n), { due, faces } = tow(was, got, AXES[n](o));
    const miss = [...due.keys()].filter((f) => due[f] !== has[f]), f = miss[0];
    want('W3', !miss.length, `${where}: ${n} parts from the gate's tow at ${miss.length} of ${due.length} faces; `
      + `face ${f} holds ${has[f]}, the gate gives ${due[f]}, S5h leaves ${was[f]}`);
    want('W3', faces >= FACES, `${where}: ${faces} faces of ${n} are towed, ${FACES} are due`);
    return faces;
  });
  const more = Number(b.X.f_count(4) - a.X.f_count(4)), ledger = S.open(b);
  want('W3', more === refused, `${where}: the module counts ${more} refused amounts more, the gate ${refused}`);
  want('W3', !ledger.length, `${where}: ${ledger[0]}`);
  return { towed, seen: got.seen };
}
await test('W3', () => {
  const most = Object.fromEntries(Object.keys(KINDS).map((n) => [n, 0]));
  for (const [name, side, times, walls] of STATES) {
    const from = S.fresh(five), pool = S.scene('still', side, 0.0).slice(0, 3);
    const pushed = [['push', 2.4, 1.5], ['until', 4.0], ['push', 0.0, 0.0], ['until', times.at(-1)]];
    const run = new S.Run(from, [...pool, ['heat', HEAT], ...walls, ...pushed], { folded: false });
    for (const t of times) {
      run.go(t);
      const where = `${name}, ${side} a side at ${t} s`, ST = S.bytes(from, 'ST');
      const holds = (n) => S.reals(from, n).filter((x, c) => ST[c] && x > 1e-9).length;
      const has = { ice: holds('FI'), steam: holds('FV') };
      const got = [1, 3].map((ticks) => pair(from, ticks, `${where}, a beat of ${ticks}`));
      for (const n of ['open', 'full', 'lid', 'sink']) has[n] = got[1].seen[n].size;
      for (const n of Object.keys(KINDS)) most[n] = Math.max(most[n], has[n]);
      const [one, three] = got.map(({ towed }) => `${towed[0]} x and ${towed[1]} y faces`);
      read('W3', `${where}: ice in ${has.ice} composites, steam in ${has.steam}; steam rises from ${has.open} to one `
        + `that is not full, from ${has.full} into a full one, from ${has.lid} through the lid; the heavy phase `
        + `sinks from ${has.sink}`);
      read('W3', `  a beat of 1 tick tows ${one}, a beat of 3 ticks ${three}; every level face is the gate's to the `
        + 'unit, and all else is S5h\'s by bits');
    }
  }
  for (const [n, x] of Object.entries(most)) want('W3', x >= KIND, `${KINDS[n]}: ${x} composites, ${KIND} are due`);
});

// ---- W4 -----------------------------------------------------------------------------------------------------------
const SIDE = 15, LAST = 60.0, PIECE = 0.5, FAST = 60.0;
// The page's Triple point of the kernel's own water by the page's engine on a kernel, with the page's start push. The
// engine takes its turns whole (slice) and the scene goes in pieces of PIECE seconds, so a run repeats itself. A step
// ends by the page's rule, read after each piece. The engine's one call of the beat is made here beat by beat, and
// after each the fastest level face is read.
async function film(kernel) {
  const at = (f) => join(PAGE, f), load = (f) => import(pathToFileURL(at(f)).href);
  const waters = (await load('waters.js')).default, { PUSH, scenesOf, stepDone } = await load('own-scenes.js');
  const steps = scenesOf(waters).own.triple.steps, water = waters.own;
  const SHOVE = Number(readFileSync(at('beat-side.js'), 'utf8').match(/^const SHOVE = ([\d.]+);/m)[1]);
  const o = { error: null, step: 1, ends: [], beats: 0, most: 0, over: 0, first: null, m: null };
  const instantiate = async (code, imports) => {
    const { exports: X } = await WebAssembly.instantiate(code, imports), buf = X.memory.buffer;
    const m = o.m = { X, buf, u8: new Uint8Array(buf), d: new DataView(buf), BW: X.v_base() + 65536 };
    const f_beats = (n, held, end) => {
      for (let k = 0; k < n; k++) {
        const r = X.f_beats(1, held, end);
        if (r < 1) return r < 0 ? r : k;
        let u = 0.0;
        for (const P of ['UX', 'UY']) for (const v of S.reals(m, P)) if (!(Math.abs(v) <= u)) u = Math.abs(v);
        o.beats++;
        if (!(u <= o.most)) o.most = u;
        if (!(u <= FAST)) { o.over++; o.first ??= X.f_time(); }
      }
      return n;
    };
    return { exports: { ...X, f_beats } };
  };
  // the engine's text finds its module and its timer under the names of the page
  const asks = new Map(), page = {}, thread = {}; let id = 0, done = false;
  const later = (f, ms) => { if (!done) setTimeout(f, ms); };
  new Function('self', 'WebAssembly', 'setTimeout', readFileSync(at('beat-engine.js'), 'utf8'))(
    page, { compile: WebAssembly.compile, instantiate }, later);
  const tell = (data) => thread.onmessage({ data });
  const state = () => new Promise((give) => { asks.set(++id, give); tell({ t: 'state', id }); });
  page.walkEngine((m) => {
    if (m.t === 'frame') tell({ t: 'buf', cells: m.cells });
    else if (m.t === 'state') asks.get(m.id)(m);
    else if (m.t === 'error') { o.error ??= m.msg; for (const give of asks.values()) give(null); }
  }, thread);
  const lay = ({ faces, T, p }) => tell({ t: 'set', faces, tempK: T, ...(p === undefined ? {} : { pressAtm: p }),
    gravG: 1, tiltXDeg: 0, tiltYDeg: 0 });
  const [ax, ay, az] = PUSH.map((x) => x * SHOVE), began = performance.now();
  tell({ t: 'init', kernel, sheet: readFileSync(at(water.sheet.file)), water, n: SIDE, T: 300, slice: 1e6 });
  tell({ t: 'shove', ax, ay, az }); lay(steps[0]);
  for (let k = 1; k * PIECE <= LAST && !o.error; k++) {
    tell({ t: 'add', dt: PIECE });
    let s = null;
    while (!o.error && !(s && s.time >= s.goal)) {
      await new Promise((go) => { setTimeout(go, 0); });
      s = await state();
      if (performance.now() - began > 600000) o.error ??= 'the engine does not reach its time in 10 minutes';
    }
    if (o.error || o.step === steps.length || !stepDone(steps[o.step - 1], s.s)) continue;
    o.ends.push(s.time); lay(steps[o.step++]);
  }
  done = true;
  if (!o.m) throw new Error(`the page's engine does not start: ${o.error}`);
  const [off, guards, iso, bad] = [1, 2, 3, 4].map((i) => Number(o.m.X.f_count(i)));
  return { ...o, steps: steps.length, time: o.m.X.f_time(), off, guards, iso, bad, ledger: S.open(o.m) };
}
await test('W4', async () => {
  const name = `the page's Triple point of the kernel's own water at ${SIDE} a side`, s = (t) => `${t.toFixed(1)} s`;
  const ms = (x) => `${x < 1000 ? x.toFixed(1) : x.toFixed(0)} m/s`, got = await film(readFileSync(wasm));
  want('W4', !got.error, `${name} stops at ${s(got.time)}: ${got.error}`);
  if (!got.error) {
    want('W4', got.time >= LAST - 1e-6, `${name} ends at ${s(got.time)}, ${s(LAST)} are due`);
    want('W4', got.step === got.steps, `${name} stands at its step ${got.step} of ${got.steps}`);
  }
  const counts = (o) => `${o.bad} amounts refused, ${o.off} reads off the sheet, ${o.guards} guard acts`;
  want('W4', !got.bad && !got.off && !got.iso && !got.guards, `${name}: ${counts(got)}`);
  want('W4', got.most <= FAST, `${name}: a level face goes at ${ms(got.most)} (bar ${FAST}), and ${got.over} of `
    + `${got.beats} beats have one over the bar, the first at ${s(got.first ?? 0)}`);
  want('W4', !got.ledger.length, `${name}: ${got.ledger[0]}`);
  const digest = BigInt.asUintN(64, got.m.X.f_digest()).toString(16).padStart(16, '0');
  read('W4', `${name}, to ${s(got.time)}, its steps ended at ${got.ends.map(s).join(' and ')}: ${ms(got.most)} at `
    + `most on a level face (bar ${FAST}) over ${got.beats} beats; ${counts(got)}; the ledgers 0; digest ${digest}`);
  // S5h's module fails there, so the scene tries the film
  const old = await film(readFileSync(S5H));
  want('W4', old.error || old.most > FAST, `the scene does not try the film: S5h's module plays ${name} with `
    + `${ms(old.most)} at most`);
  read('W4', `S5h's module in the same scene: ${ms(old.most)} at most, over the bar in ${old.over} of ${old.beats} `
    + `beats${old.first === null ? '' : `, the first at ${s(old.first)}`}; it ${old.error ? 'stops' : 'ends'} at `
    + `${s(old.time)}; ${counts(old)}`);
});

// ---- W5 -----------------------------------------------------------------------------------------------------------
if (rest) {
  const { out, err } = await rest;
  for (const h of RESTS) {
    const line = out.match(new RegExp(`^${h} ([^:]*): (.*)$`, 'm'));
    if (!want('W5', line, `S5h's gate says nothing of ${h}: ${err}`)) continue;
    want('W5', line[2] === 'pass', `${h} ${line[1]}: ${line[2].replace(/^FAIL -- /, '')}`);
    read('W5', `${h} ${line[1]}: ${line[2]}`);
  }
}

// ---- the cost: FW2 ------------------------------------------------------------------------------------------------
// The processor's time of a beat on this module against S5h's. It is a number for a quiet machine and turns no test
// red. The two start from one state again and again, in turns, in a box held whole, and take the kernel's own pick of
// ticks. Each scene is read still, where a beat is many ticks, and with a push along x and y for its first 4 s, where
// it is one or two and S5h's beat of one tick has a shorter path.
const BAR = 1.05, ROUNDS = 9, middle = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
// a scene, its side, the time of its state still and pushed, s, and the beats of a round
const COSTS = [['freeze', 15, 60.5, 20.0, 60], ['boil', 15, 61.0, 20.0, 60], ['freeze', 27, 6.0, 6.0, 12],
  ['boil', 27, 6.0, 6.0, 12]];
function price(name, side, time, beats, pushed) {
  const steps = S.scene(name, side, 1e9), push = [['push', 2.4, 1.5], ['until', 4.0], ['push', 0.0, 0.0]];
  if (pushed) steps.splice(3, 0, ...push);
  const from = new S.Run(S.fresh(five), steps, { folded: false }); from.go(time);
  const ms = [five, mod].map((x) => S.fresh(x)), spent = [[], []], ticks = [0, 0];
  const go = (i) => {
    S.copy(from.m, ms[i]); S.dontFold(ms[i]);
    const before = S.head(ms[i]).sticks, t = S.cpu();
    S.must(ms[i], 'f_beats', beats, 0, Infinity);
    const used = S.cpu() - t; ticks[i] = S.head(ms[i]).sticks - before;
    return used;
  };
  // the host turns to a module's fast code on its first beats, and those are not read
  for (let k = 0; k < 2; k++) { go(0); go(1); }
  for (let k = 0; k < ROUNDS; k++) for (const i of k % 2 ? [1, 0] : [0, 1]) spent[i].push(go(i));
  const ratio = middle(spent[1].map((x, k) => x / spent[0][k])), each = spent.map((v) => (1e3 * middle(v)) / beats);
  return { ratio, say: `${ratio.toFixed(3)} ${pushed ? 'pushed' : 'still'} (${each[1].toFixed(2)} ms against `
    + `${each[0].toFixed(2)}, ${(ticks[1] / beats).toFixed(1)} ticks a beat)` };
}
let cost = 'the cost is not read';
if (!args.includes('--no-cost') && ONLY.includes('W5')) {
  const load = loadavg()[0].toFixed(1), rows = COSTS.map(([name, side, still, moving, beats]) => {
    const two = [price(name, side, still, beats, false), price(name, side, moving, beats, true)];
    return { ratio: Math.max(two[0].ratio, two[1].ratio), say: `${name} ${side} ${two[0].say}, ${two[1].say}` };
  });
  const most = Math.max(...rows.map((r) => r.ratio));
  cost = `cost, the processor's time of a beat against S5h's at 15 and 27 a side: `
    + `${rows.map((r) => r.say).join('; ')}; at most ${most.toFixed(3)} (bar ${BAR}, a number for a quiet machine; `
    + `the load here is ${load} on ${availableParallelism()} cores)`;
}
for (const g of ONLY) {
  console.log(`${g} ${GATES[g]}: ${fails[g] ? `FAIL -- ${fails[g].join('; ')}` : 'pass'}`);
  if (!fails[g]) reads[g].forEach((x) => console.log(`  ${x}`));
}
const green = ONLY.filter((g) => !fails[g]).length;
console.log(cost);
console.log(`the gate took ${((performance.now() - t0) / 1000).toFixed(1)} s`);
console.log(`S6a kernel gates: ${green}/${ONLY.length} (${records} records)`);
process.exit(green === ONLY.length ? 0 : 1);
