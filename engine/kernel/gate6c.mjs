// The gate of the read's two rules (briefs/OPEN.md, part 5, X1 to X5).
// usage: node gate6c.mjs [kernel_s6c.wasm] [--no-cost] [--only X1,X3]
//   --no-cost leaves the cost unread. --only runs some of the five, and the cost goes with X5.
// The referee's own test is cargo test --release -p holon-kernel-ref --test kernel6c_ref.
// X1 repeats the pins' steps, as gate6a.mjs does, and holds S6a's scripts to S6a's own pins.
// X2 makes them again and sums the ledgers from memory.
// X3 is this file's own reading of the rules (briefs/OPEN.md, O1). One beat of S6a's module and one of this module
// start from the same memory. A beat reads once, and what it does before that is S6a's. So a full composite that S6a
// leaves full holds in PT the push that its read gave, and this module's read gives it the same. The gate walks the
// composites in the read's own order, says which are open, what each lacks and which ones the rule turns, and holds
// every composite of this module to that. The pinned script `coldp.3` gives the states in which a read is lost.
// X4 presses published water twice through the page's own engine (docs/water-cube/beat-engine.js) on this thread: at
// 15 a side between cold faces and at 9 between hot ones. S6a's module stops in both, and the gate plays them on that
// module too. Whether that one stops hangs on the page's engine and on the pieces that the time is handed over in: it
// stops in one of eight cuts of the cold scene (S6C_RESULTS.md, "X4"). Where the page changes and S6a's module plays
// a scene, X4 is red and another scene is due.
// X5 is S6a's gate, W2 to W5, on this module. It runs beside the others.
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { availableParallelism, loadavg } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as S from './scripts5h.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const wasm = resolve(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s6c.wasm'));
const S6A = join(here, 'kernel_s6a.wasm'), PAGE = resolve(here, '../../docs/water-cube');
for (const f of [wasm, S6A]) if (!existsSync(f)) { console.log(`gate6c: ${f} is absent`); process.exit(1); }
const mod = new WebAssembly.Module(readFileSync(wasm)), six = new WebAssembly.Module(readFileSync(S6A));
const json = (f) => (existsSync(join(here, f)) ? JSON.parse(readFileSync(join(here, f), 'utf8')) : null);
const pins = json('pins6c.json'), older = json('pins6a.json');
const GATES = { X1: 'bits', X2: 'the ledgers', X3: 'the rule', X4: 'the scene', X5: 'the rest' };
const ONLY = opt('--only')?.split(',') ?? Object.keys(GATES), odd = ONLY.filter((g) => !GATES[g]);
if (odd.length) { console.log(`gate6c: no test is named ${odd.join(', ')}`); process.exit(1); }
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
const cast = new DataView(new ArrayBuffer(8)), real = (x) => {
  if (typeof x !== 'string') return x;
  cast.setBigUint64(0, BigInt(x)); return cast.getFloat64(0);
};
const HEAT = 2.0e10, atm = (p) => (p / S.ATM).toFixed(1);
// the rule's two numbers: a composite lacks where its own push is under PART of the medium's by more than LACK, Pa
const PART = 0.98, LACK = 1013250.0, lacks = (own, pamb) => own < (PART * pamb) - LACK;

const RESTS = ['W2', 'W3', 'W4', 'W5'];
const rest = ONLY.includes('X5') ? node('gate6a.mjs', wasm, '--no-cost', '--only', RESTS.join()) : null;

// ---- X1 -----------------------------------------------------------------------------------------------------------
let records = 0;
// the scripts that the pins hold past S6a's (briefs/OPEN.md, O3), and the files that their digests name at the least
const PRESSED = ['coldp.3', 'coldp.0', 'coolp.3', 'coolp.0'];
const LISTED = ['pins6c.json', 'kernel_s6c.wasm', 'src_s6a/9h_beat5.wat', 'src_s6c/9f_flow5.wat'];
// the most air of a script, Pa: what its box opens with and what its medium is set to
const air = (pin) => Math.max(...pin.steps.map(([n, a]) => (n === 'f_begin' ? real(a[6]) : n === 'f_medium'
  ? real(a[0]) : 0)));
await test('X1', () => {
  if (!want('X1', pins && older, 'pins6c.json or pins6a.json is absent')) return;
  const list = join(here, 'pins6c.sha256');
  want('X1', pins.record_fields.join() === S.FIELDS.join() && pins.accounts.join() === S.ACC.join(),
    'the pins name other fields');
  want('X1', sha(S.water().bytes) === pins.sheet.sha256, 'sheet5.bin is not the sheet of the pins');
  const has = (n) => pins.scripts.find((p) => p.name === n);
  const lack = [...older.scripts.map((p) => p.name), ...PRESSED].filter((n) => !has(n));
  if (!want('X1', !lack.length, `the pins hold no script ${lack.join(', ')}`)) return;
  if (want('X1', existsSync(list), 'pins6c.sha256 is absent')) {
    const rows = readFileSync(list, 'utf8').trim().split('\n').map((x) => x.split('  '));
    const own = ([h, f]) => existsSync(join(here, f)) && sha(readFileSync(join(here, f))) === h;
    const moved = rows.filter((r) => !own(r)), unlisted = LISTED.filter((f) => !rows.some((r) => r[1] === f));
    want('X1', !moved.length, `${moved[0]?.[1]} is not the bytes pins6c.sha256 lists`);
    want('X1', !unlisted.length, `pins6c.sha256 does not list ${unlisted.join(', ')}`);
    read('X1', `${rows.length} files are the bytes pins6c.sha256 lists`);
  }
  let steps = 0;
  for (const pin of pins.scripts) {
    try {
      const got = S.replay(mod, pin);
      want('X1', got.apart === null, got.apart);
      records += got.recs.length; steps += pin.steps.length;
    } catch (e) { want('X1', false, `${pin.name} stopped: ${e.message}`); }
  }
  read('X1', `${records} records and ${steps} steps of ${pins.scripts.length} scripts are the pins'`);
  // S6a's scripts against S6a's own pins, by the steps and by the records
  const same = (p, f) => JSON.stringify(p[f]) === JSON.stringify(has(p.name)[f]), over = [];
  for (const p of older.scripts) {
    want('X1', same(p, 'steps'), `${p.name} holds other steps than S6a's`);
    if (air(p) > LACK) over.push(`${p.name} (${atm(air(p))} atm) ${same(p, 'records') ? 'has' : 'has not'}`);
    else want('X1', same(p, 'records'), `${p.name}, in air of ${atm(air(p))} atm, parts from S6a's records`);
  }
  read('X1', `the ${older.scripts.length - over.length} scripts of S6a in air of ten atmospheres and under have its `
    + `records; of those in more air: ${over.join(', ')} them`);
  const alike = PRESSED.filter((n) => S.replay(six, has(n)).apart === null);
  want('X1', !alike.length, `S6a's module has the records of ${alike.join(', ')}`);
  read('X1', `S6a's module parts from the pins of each of ${PRESSED.join(', ')}`);
});

// ---- X2 -----------------------------------------------------------------------------------------------------------
await test('X2', () => {
  if (!want('X2', pins !== null, 'pins6c.json is absent')) return;
  const sheet = S.water().bytes, seen = { beats: 0, records: 0, folded: 0 };
  for (const pin of pins.scripts) {
    const m = S.fresh(mod, null), { X } = m;
    const sum = (where) => {
      if (S.head(m).fold) seen.folded++;
      const off = S.open(m); want('X2', !off.length, `${pin.name}, ${where}: ${off[0]}`);
    };
    for (const [i, [name, a]] of pin.steps.entries()) {
      if (name === '@boot') { m.u8.set(sheet, X.p_base()); X.p_boot(sheet.length); } else if (name === '@rec') {
        // a record reads the digest, which opens the box
        if (m.d.getInt32(S.FW, true) !== 1) continue;
        seen.records++; sum(`before the record at step ${i + 1}`);
        X.f_digest(); sum(`the record at step ${i + 1}`);
      } else {
        const got = X[name](...a.map(real));
        if (name === 'f_beats' && got > 0) { seen.beats++; sum(`step ${i + 1}`); }
      }
    }
  }
  want('X2', seen.records > 0 && seen.folded > 0, `${seen.records} records, ${seen.folded} sums on a folded box`);
  read('X2', `the five summed from memory are 0 after each of ${seen.beats} calls of the beat and at each of `
    + `${seen.records} records, ${seen.folded} times with the box folded; f_book reads the same`);
});

// ---- X3 -----------------------------------------------------------------------------------------------------------
// The states: a pool of real water under 1,000 atmospheres, its walls at 300 K and its pull turned by 10 degrees, 35
// degrees off the x axis, so that its surface slopes along x and y. It is read at each of these times, s. The air is
// then raised by each of these, atm, in one call, and one beat of 1 tick and one of 3 are made. A composite may lack
// some 31 atm there, ten and a fiftieth of the air's, before the rule turns it.
const SIDE3 = 9, TIMES = [10, 15, 20, 25, 30, 35], RAISES = [35, 40, 45, 50, 120];
const LEAN = Math.PI / 18, WAY = (35 * Math.PI) / 180;
// how near to the bar "a little" is, atm, and the fewest composites of each kind over all the beats
const NEAR = 5.0, KIND = { under: 50, over: 50, closed: 500 };
// what the read writes in a composite, but for SET and PL: these two hang on the composite under it
const WORDS = ('P PT T VS PHI VW KS FL FI FV XV XI XL VL UL XH VH UH ML MH C2 ELV ELP ICE LPH').split(' ');
const array = (m, n) => (n === 'ELV' || n === 'ELP' ? new Int32Array(m.buf, S.at(m, n), S.dims(m).NC)
  : n === 'ICE' || n === 'LPH' ? S.bytes(m, n) : S.ints(m, n));
// The states that are due after a beat, from the states before it and those that S6a leaves. A full composite whose
// read is lost has no push of its own, and the rule leaves it.
function foresee(was, a, pamb, kinds, lost = new Set()) {
  const { nx, ny, nz, NC, SZ } = S.dims(a), { ST, SET, PHI } = was;
  const left = S.bytes(a, 'ST'), PT = S.reals(a, 'PT'), due = left.slice();
  for (let c = 0; c < NC; c++) {
    if (ST[c] !== 2 || left[c] !== 2 || lost.has(c)) continue;
    const i = c % nx, j = Math.floor(c / nx) % ny, k = Math.floor(c / SZ), up = c + SZ, turns = lacks(PT[c], pamb);
    // under the surface's own top the older window is all of the room
    if (k === nz - 1 || ST[up] === 0 || (ST[up] === 1 && (SET[up] === 0 || PHI[up] < 0.02))) continue;
    const beside = [[i > 0, c - 1], [i < nx - 1, c + 1], [j > 0, c - nx], [j < ny - 1, c + nx]];
    const open = (k > 0 && due[c - SZ] !== 2) || beside.some(([inside, n]) => inside && ST[n] !== 2);
    if (open && turns) due[c] = 1;
    // what it lacks beside what it may, Pa
    const lack = pamb - PT[c], past = (PART * pamb) - LACK - PT[c];
    if (!open) { if (turns) kinds.closed.push(lack); } else if (Math.abs(past) <= NEAR * S.ATM) {
      kinds[turns ? 'over' : 'under'].push(lack);
    }
  }
  return due;
}
await test('X3', () => {
  const pool = S.scene('still', SIDE3, 0.0, { medium: 1000.0 * S.ATM }).slice(0, 3), along = S.G0 * Math.sin(LEAN);
  const from = S.fresh(six), run = new S.Run(from, [...pool, ['heat', HEAT], ['faces', '111111', 300.0],
    ['pull', S.G0 * Math.cos(LEAN)], ['push', along * Math.cos(WAY), along * Math.sin(WAY)], ['until', 1e9]],
  { folded: false });
  const kinds = { under: [], over: [], closed: [] }, bars = []; let turned = 0, beats = 0, kept = 0;
  for (const t of TIMES) {
    run.go(t);
    const was = { ST: S.bytes(from, 'ST'), SET: S.bytes(from, 'SET'), PHI: S.reals(from, 'PHI') };
    for (const raise of RAISES) for (const ticks of [1, 3]) {
      const pamb = S.word(from, 72) + (raise * S.ATM), [a, b] = [six, mod].map((x) => S.copy(from, S.fresh(x)));
      bars.push(pamb - ((PART * pamb) - LACK));
      for (const m of [a, b]) {
        S.dontFold(m); S.must(m, 'f_medium', pamb); S.must(m, 'f_beats', 1, ticks, Infinity);
      }
      const where = `at ${t} s, the air raised by ${raise} atm, a beat of ${ticks}`, { NC, SZ } = S.dims(b);
      const due = foresee(was, a, pamb, kinds), has = S.bytes(b, 'ST'), left = S.bytes(a, 'ST');
      const off = [...due.keys()].filter((c) => due[c] !== has[c]), say = ['empty', 'shared', 'full'];
      want('X3', !off.length, `${where}: ${off.length} composites part from the gate's; ${off[0]} is `
        + `${say[has[off[0]]]}, the gate says ${say[due[off[0]]]}, S6a ${say[left[off[0]]]}, and it lacks `
        + `${atm(pamb - S.reals(a, 'PT')[off[0]])} atm`);
      if (off.length) continue;
      const mine = [...due.keys()].filter((c) => due[c] !== left[c]), isMine = new Set(mine);
      const PT = S.reals(b, 'PT'), VW = S.reals(b, 'VW'), PL = S.reals(b, 'PL'), SET = S.bytes(b, 'SET');
      want('X3', mine.every((c) => PT[c] === pamb && VW[c] < 1.0), `${where}: a composite that the rule turns does `
        + 'not stand under the air\'s push with less water than its room holds');
      // every other keeps what S6a's read wrote, and a shared one over a turned one stands on nothing
      for (const n of [...WORDS, 'SET', 'PL']) {
        const x = n === 'SET' ? S.bytes(a, n) : array(a, n), y = n === 'SET' ? SET : array(b, n);
        const hangs = (c) => (n === 'SET' || n === 'PL') && due[c] === 1 && isMine.has(c - SZ);
        const apart = [...due.keys()].filter((c) => !isMine.has(c) && !hangs(c) && x[c] !== y[c]);
        want('X3', !apart.length, `${where}: ${n} parts from S6a's in ${apart.length} composites that the rule `
          + 'leaves');
      }
      const over = mine.map((c) => c + SZ).filter((c) => c < NC && due[c] === 1);
      want('X3', over.every((c) => SET[c] === 0 && PL[c] === pamb), `${where}: a shared composite stands on a shared `
        + 'one');
      const ledger = S.open(b); want('X3', !ledger.length, `${where}: ${ledger[0]}`);
      turned += mine.length; kept += NC - mine.length; beats++;
    }
  }
  // Reads lost by hand, in the last state: one full composite and one shared one get a hundred times their energy,
  // which lies past the sheet's end, and the air is raised. The full one keeps its own push on both modules.
  const cells = [...S.bytes(from, 'ST').keys()], phi = S.reals(from, 'PHI'), kind = S.bytes(from, 'ST');
  const deep = cells.find((c) => kind[c] === 2 && kind[c + S.dims(from).SZ] === 1), thin = cells.find((c) => {
    return kind[c] === 1 && phi[c] > 0.3 && c !== deep + S.dims(from).SZ;
  });
  const stood = S.word(from, 72), air = stood + (RAISES[0] * S.ATM);
  const [A, B] = [six, mod].map((x) => {
    const m = S.copy(from, S.fresh(x)), E = S.ints(m, 'E'), off = Number(m.X.f_count(1));
    E[deep] *= 100n; E[thin] *= 100n;
    S.dontFold(m); S.must(m, 'f_medium', air); S.must(m, 'f_beats', 1, 1, Infinity);
    const [P, PT, PL] = ['P', 'PT', 'PL'].map((n) => S.reals(m, n)), ST = S.bytes(m, 'ST');
    return { lost: Number(m.X.f_count(1)) - off, full: [ST[deep], P[deep], PT[deep], PL[deep]],
      shared: [ST[thin], P[thin], PT[thin], PL[thin]] };
  });
  want('X3', A.lost === 2 && B.lost === 2, `of two composites past the sheet's end S6a's module loses ${A.lost} `
    + `reads, this one ${B.lost}`);
  want('X3', A.full[0] === 2 && A.full[1] !== air && A.full.every((x, i) => x === B.full[i]), 'a full composite '
    + `whose read is lost stands at ${atm(B.full[1])} atm, on S6a's module at ${atm(A.full[1])}`);
  want('X3', A.shared[1] !== air && B.shared[0] === 1 && B.shared.slice(1).every((x) => x === air), 'a shared '
    + `composite whose read is lost stands at ${atm(B.shared[1])} atm, on S6a's module at ${atm(A.shared[1])}`);
  read('X3', `a full and a shared composite with an energy past the sheet's end lose their read: the full one stands `
    + `at ${atm(B.full[1])} atm on both modules, and the shared one at ${atm(A.shared[1])} atm on S6a's and at the `
    + `air's ${atm(air)} on this one`);
  for (const [n, few] of Object.entries(KIND)) {
    want('X3', kinds[n].length >= few, `${kinds[n].length} composites of the kind ${n}, ${few} are due`);
  }
  const ends = (v) => `${atm(Math.min(...v))} to ${atm(Math.max(...v))} atm`;
  read('X3', `${beats} pairs of beats at ${SIDE3} a side: the rule turns ${turned} composites, each foreseen here, `
    + `and ${kept} keep what S6a's read wrote, by bits; the ledgers 0`);
  read('X3', `within ${NEAR} atm of the bar, which stands at ${ends(bars)}: ${kinds.under.length} open ones lack `
    + `${ends(kinds.under)} and stay full, ${kinds.over.length} lack ${ends(kinds.over)} and share; past it `
    + `${kinds.closed.length} closed ones lack ${ends(kinds.closed)} and stay full`);
});

// The second clause. The air moves before each beat of `coldp.3` until it stands at its height. S6a's read gives
// every composite that is not full after it the air's push, but for one whose read is lost: that one keeps the push
// it had. So S6a's own memory says which reads are lost, and its count of them, f_count(1), says whether these are
// all.
const LOSES = 'coldp.3', FROM = 150, FEW = 10;
await test('X3', () => {
  const pin = pins?.scripts.find((p) => p.name === LOSES), from = S.fresh(mod, null), { X } = from;
  if (!want('X3', pin, `pins6c.json holds no script ${LOSES}`)) return;
  const none = { under: [], over: [], closed: [] }, words = (m) => {
    return Object.fromEntries([...WORDS, 'PL'].map((n) => [n, array(m, n).slice()]));
  };
  let calls = 0, pairs = 0, thin = 0, full = 0, turned = 0, pamb = 0.0, stale = 0.0;
  for (const [name, a] of pin.steps) {
    if (name === '@boot') { const b = S.water().bytes; from.u8.set(b, X.p_base()); X.p_boot(b.length); continue; }
    if (name === '@rec') continue;
    if (name !== 'f_beats') { X[name](...a.map(real)); continue; }
    const now = S.word(from, 72), moves = now !== pamb; pamb = now;
    if (++calls < FROM || !moves) { X[name](...a.map(real)); continue; }
    const was = { ST: S.bytes(from, 'ST').slice(), SET: S.bytes(from, 'SET').slice(),
      PHI: S.reals(from, 'PHI').slice() }, before = words(from);
    const [old, own] = [six, mod].map((x) => S.copy(from, S.fresh(x))), off = Number(old.X.f_count(1));
    for (const m of [old, own]) { S.dontFold(m); m.X[name](...a.map(real)); }
    X[name](...a.map(real));
    const A = words(old), B = words(own), left = S.bytes(old, 'ST'), has = S.bytes(own, 'ST'), P = S.reals(old, 'P');
    const cells = [...left.keys()], count = Number(old.X.f_count(1)) - off, where = `${LOSES}, beat ${calls}`;
    const gone = cells.filter((c) => was.ST[c] !== 2 && left[c] !== 2 && P[c] !== pamb);
    const kept = cells.filter((c) => was.ST[c] === 2 && left[c] === 2
      && ['T', 'PT', 'VS', 'P'].every((n) => A[n][c] === before[n][c]));
    want('X3', gone.length + kept.length === count, `${where}: S6a counts ${count} lost reads, and `
      + `${gone.length + kept.length} composites keep their push`);
    const due = foresee(was, old, pamb, none, new Set(kept)), lost = new Set(gone);
    const mine = new Set(cells.filter((c) => due[c] !== left[c]));
    want('X3', cells.every((c) => due[c] === has[c]), `${where}: a composite parts from the gate's state`);
    const [P2, PT2, PL2] = ['P', 'PT', 'PL'].map((n) => S.reals(own, n));
    want('X3', gone.every((c) => P2[c] === pamb && PT2[c] === pamb && PL2[c] === pamb), `${where}: a composite `
      + 'that was not full and whose read is lost does not stand at the air\'s push');
    for (const n of WORDS) {
      const apart = cells.filter((c) => !mine.has(c) && !(lost.has(c) && (n === 'P' || n === 'PT'))
        && A[n][c] !== B[n][c]);
      want('X3', !apart.length, `${where}: ${n} parts from S6a's in ${apart.length} composites that both leave`);
    }
    for (const c of gone) stale = Math.max(stale, pamb - P[c]);
    pairs++; thin += gone.length; full += kept.length; turned += mine.size;
  }
  want('X3', thin >= FEW, `${thin} reads of composites that were not full are lost, ${FEW} are due`);
  read('X3', `${pairs} pairs of beats of ${LOSES} under rising air: ${thin} composites that were not full lose `
    + `their read, stand up to ${atm(stale)} atm under the air on S6a's module and at its push here; ${full} full `
    + `ones lose theirs and keep their push on both; the rule turns ${turned}`);
});

// ---- X4 -----------------------------------------------------------------------------------------------------------
// the composites a side, the heat of every face, K, and the pieces that the time is handed over in, s
const SCENES = [[15, 220, 0.1], [9, 550, 0.5]], LAST = 30.0, AIR = 50000;
// Published water in the page's engine on a kernel, with the page's start push and one step. The engine takes a piece
// in one turn (slice, ms) and the pieces are equal, so a run repeats itself. The last beat of a piece ends with it,
// so other pieces give another run.
async function scene(kernel, side, T, piece) {
  const at = (f) => join(PAGE, f), load = (f) => import(pathToFileURL(at(f)).href);
  const water = (await load('waters.js')).default.real, { PUSH } = await load('own-scenes.js');
  const SHOVE = Number(readFileSync(at('beat-side.js'), 'utf8').match(/^const SHOVE = ([\d.]+);/m)[1]);
  const o = { error: null, m: null };
  const instantiate = async (code, imports) => {
    const { exports: X } = await WebAssembly.instantiate(code, imports), buf = X.memory.buffer;
    o.m = { X, buf, u8: new Uint8Array(buf), d: new DataView(buf), BW: X.v_base() + 65536 };
    return { exports: X };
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
  const [ax, ay, az] = PUSH.map((x) => x * SHOVE), began = performance.now();
  tell({ t: 'init', kernel, sheet: readFileSync(at(water.sheet.file)), water, n: side, T: 300, slice: 1e5 });
  tell({ t: 'shove', ax, ay, az });
  tell({ t: 'set', faces: 'all', tempK: T, pressAtm: AIR, gravG: 1, tiltXDeg: 0, tiltYDeg: 0 });
  for (let k = 1; k <= Math.round(LAST / piece) && !o.error; k++) {
    tell({ t: 'add', dt: piece });
    let s = null;
    while (!o.error && !(s && s.time >= s.goal)) {
      await new Promise((go) => { setTimeout(go, 0); });
      s = await state();
      if (performance.now() - began > 600000) o.error ??= 'the engine does not reach its time in 10 minutes';
    }
  }
  done = true;
  if (!o.m) throw new Error(`the page's engine does not start: ${o.error}`);
  const [off, guards, iso, bad] = [1, 2, 3, 4].map((i) => Number(o.m.X.f_count(i)));
  return { ...o, time: o.m.X.f_time(), pamb: S.word(o.m, 72), off, guards, iso, bad, ledger: S.open(o.m) };
}
await test('X4', async () => {
  for (const [side, T, piece] of SCENES) {
    const name = `published water at ${side} a side, its faces at ${T} K, the air towards `
      + `${AIR.toLocaleString('en-US')} atm, in pieces of ${piece} s`;
    const s = (t) => `${t.toFixed(1)} s`, got = await scene(readFileSync(wasm), side, T, piece);
    const counts = (o) => `${o.bad} amounts refused, ${o.off} reads off the sheet, ${o.guards} guard acts`;
    want('X4', !got.error, `${name}, stops at ${s(got.time)}: ${got.error}`);
    if (!got.error) {
      want('X4', got.time >= LAST - 1e-6, `${name}, ends at ${s(got.time)}, ${s(LAST)} are due`);
      want('X4', got.pamb >= AIR * S.ATM * (1.0 - 1e-9), `${name}, ends under ${atm(got.pamb)} atm`);
    }
    want('X4', !got.bad && !got.off && !got.iso, `${name}: ${counts(got)}`);
    want('X4', !got.ledger.length, `${name}: ${got.ledger[0]}`);
    const digest = BigInt.asUintN(64, got.m.X.f_digest()).toString(16).padStart(16, '0');
    read('X4', `${name}: whole to ${s(got.time)} under ${atm(got.pamb)} atm; ${counts(got)}; the ledgers 0; digest `
      + digest);
    // S6a's module stops there, so the scene tries the rules
    const old = await scene(readFileSync(S6A), side, T, piece);
    want('X4', old.error, `${name}: it does not try the rules, S6a's module plays it to ${s(old.time)}`);
    read('X4', `S6a's module in the same scene ${old.error ? 'stops' : 'ends'} at ${s(old.time)}; ${counts(old)}`);
  }
});

// ---- X5 -----------------------------------------------------------------------------------------------------------
if (rest) {
  const { out, err } = await rest;
  for (const h of RESTS) {
    const line = out.match(new RegExp(`^${h} ([^:]*): (.*)$`, 'm'));
    if (!want('X5', line, `S6a's gate says nothing of ${h}: ${err}`)) continue;
    want('X5', line[2] === 'pass', `${h} ${line[1]}: ${line[2].replace(/^FAIL -- /, '')}`);
    read('X5', `${h} ${line[1]}: ${line[2]}`);
  }
}

// ---- the cost: FX3 ------------------------------------------------------------------------------------------------
// The processor's time of a beat on this module against S6a's, in the page's ice VII at 15 a side: published water
// pressed towards 50,000 atm by the page's 0.2 of a decade a second, with its start push. It is a number for a quiet
// machine and turns no test red. The two start from one state again and again, in turns, in a box held whole, and
// take the kernel's own pick of ticks.
const SIDE = 15, BAR = 1.02, ROUNDS = 15, middle = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
// the time of a state, s, what stands there, and the beats of a round
const COSTS = [[12.0, 'pressed water', 40], [22.0, 'ice VI and VII', 40], [40.0, 'ice VII at 440 K', 40]];
function price(from, beats) {
  const ms = [six, mod].map((x) => S.fresh(x)), spent = [[], []], ticks = [0, 0];
  const go = (i) => {
    S.copy(from, ms[i]); S.dontFold(ms[i]);
    const before = S.head(ms[i]).sticks, t = S.cpu();
    S.must(ms[i], 'f_beats', beats, 0, Infinity);
    const used = S.cpu() - t; ticks[i] = S.head(ms[i]).sticks - before;
    return used;
  };
  // the host turns to a module's fast code on its first beats, and those are not read
  for (let k = 0; k < 2; k++) { go(0); go(1); }
  for (let k = 0; k < ROUNDS; k++) for (const i of k % 2 ? [1, 0] : [0, 1]) spent[i].push(go(i));
  const ratio = middle(spent[1].map((x, k) => x / spent[0][k])), each = spent.map((v) => (1e3 * middle(v)) / beats);
  return { ratio, each, ticks: ticks.map((x) => x / beats) };
}
let cost = 'the cost is not read';
if (!args.includes('--no-cost') && ONLY.includes('X5')) {
  const load = loadavg()[0].toFixed(1), from = S.fresh(six), first = S.scene('ice7', SIDE, 1e9).slice(0, 3);
  // a medium that steps by 1.0128 a tick at 9 a side moves by 0.2 of a decade a second (scripts5h.mjs)
  const rate = 1.0 + (0.0128 * (9.0 / SIDE)), run = new S.Run(from, [...first, ['heat', HEAT],
    ['faces', '111111', 300.0], ['aim', 50000.0 * S.ATM, rate], ['push', 2.4, 1.5], ['until', 2.0],
    ['push', 0.0, 0.0], ['until', 25.0], ['faces', '111111', 440.0], ['until', 1e9]], { folded: false });
  const rows = COSTS.map(([t, what, beats]) => {
    run.go(t);
    const { ratio, each, ticks } = price(from, beats);
    return { ratio, say: `${ratio.toFixed(3)} at ${t} s, ${what} under ${atm(S.word(from, 72))} atm `
      + `(${each[1].toFixed(2)} ms against ${each[0].toFixed(2)}, ${ticks[1].toFixed(1)} ticks a beat against `
      + `${ticks[0].toFixed(1)})` };
  });
  const most = Math.max(...rows.map((r) => r.ratio));
  cost = `cost, the processor's time of a beat against S6a's in the page's ice VII at ${SIDE} a side: `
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
console.log(`S6c kernel gates: ${green}/${ONLY.length} (${records} records)`);
process.exit(green === ONLY.length ? 0 : 1);
