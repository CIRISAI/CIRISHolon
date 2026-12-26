// The gate of the book of the push and of the handing (briefs/SHEET.md, part 5, V1 and V2).
// usage: node gate5v.mjs [kernel_s5v.wasm] [--no-cost] [--no-older] [--press FILE] [--law-wasm FILE]
//   --no-cost leaves the cost unread. --no-older leaves out the law's own scripts and all of S5f's but its refusals:
//   the planted faults' runs, for S5v's own pins hold what those faults change. --press names the runs' file that the
//   density's reading is held to when it is not press5v.mjs, a planted fault's.
//   --law-wasm names the law's own module when it is not kernel_<law>.wasm, the pins' law.
//   --part N/M runs one part of M of S5f's scripts alone, which the gate asks of two processes of its own, and --cost
//   one reading of the cost, which it asks of five.
// V0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel5v_ref).
// V1 repeats the pins' calls: the walk's scripts, four of S5f's with six numbers that no text types, the handing's
// own calls, the law's own scripts against its own pins, and S5f's with the six typed numbers against S5f's pins.
// V2 holds the book to this file's own arithmetic, from the places, the speeds and the forces in the memory.
import { existsSync, readFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as V from './scripts5v.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const opt = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1]; };
const wasmPath = resolve(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5v.wasm'));
const COST = !args.includes('--no-cost'), OLDER = !args.includes('--no-older'), PRESS = resolve(opt('--press') ?? join(here, 'press5v.mjs'));
const mod = new WebAssembly.Module(readFileSync(wasmPath)), { pins } = V;
const flow5 = V.readJson('pins5f.json'), named = Object.fromEntries(flow5.scripts.map((s) => [s.name, s]));
// S5f's pins hold more fields a record: the label, the digest and the time, then the counts, the accounts and the
// ledgers, the state and the chain
const pinOf = ({ calls, records }) => ({ calls, records: records.map((r) => [r[0], r[1], r[2], r[6], r[7] ?? null]) });
const S5F = Object.keys(named).filter((n) => n !== 'refuse');

if (opt('--part')) {
  const [n, of] = opt('--part').split('/').map(Number), out = { records: 0, red: [] };
  S5F.filter((_, i) => i % of === n).forEach((name) => {
    try {
      const got = V.flow(mod, name, V.TYPED), apart = V.flowApart(name, got, pinOf(named[name]));
      out.records += got.recs.length;
      if (apart) out.red.push(apart);
      if (got.off.length) out.red.push(`${name}: ${got.off[0]} is not 0`);
    } catch (e) { out.red.push(`${name}: ${e.message}`); }
  });
  console.log(JSON.stringify(out));
  process.exit(0);
}

if (args.includes('--cost')) {
  // two instances in one state, a chunk of each in turn, the order turned each time: the processor's time of v_steps
  // over that of k_steps, and the median of the pairs
  const lay = () => { const m = V.laid(mod), { X } = m; X.k_column(5, 22.4, 7.93, 25.0, V.hashOf('fnv')); X.k_hold(1); X.m_set_bath(1, 300.0, 0.05); X.k_steps(80); return m; };
  const two = [lay(), lay()], names = ['k_steps', 'v_steps'], ratio = [], ms = [0.0, 0.0], CHUNK = 20, PAIRS = 21;
  for (let i = 0; i < PAIRS; i++) {
    const t = [0.0, 0.0];
    for (const j of i % 2 ? [1, 0] : [0, 1]) { const u = process.cpuUsage(); two[j].X[names[j]](CHUNK); const w = process.cpuUsage(u); t[j] = (w.user + w.system) / 1000; ms[j] += t[j]; }
    ratio.push(t[1] / t[0]);
  }
  const red = two[0].X.m_state_digest() === two[1].X.m_state_digest() ? [] : ['the walk under the book left the bench\'s own state'];
  console.log(JSON.stringify({ red, ratio: ratio.sort((a, b) => a - b)[PAIRS >> 1], ms: ms[0] / (CHUNK * PAIRS), n: two[0].X.m_n() }));
  process.exit(0);
}

const GATES = { V1: 'bits', V2: 'the book' }, fails = {}, reads = { V1: [], V2: [] };
const want = (g, ok, msg) => { if (!ok) (fails[g] ??= []).push(msg); return ok; };
const read = (g, msg) => reads[g].push(msg);
// a trap in the module is the test's red, and the tests after it still run
const test = (g, body) => { try { return body(); } catch (e) { return want(g, false, `stopped: ${e.message}`); } };
// what a process of this file's own prints, one JSON
const ask = (...more) => new Promise((done) => {
  execFile(process.execPath, [fileURLToPath(import.meta.url), wasmPath, ...more], { encoding: 'utf8' },
    (e, out, err) => { try { done(JSON.parse(out)); } catch { done({ records: 0, red: [String(err || e).trim().split('\n').pop()] }); } });
});
const PARTS = 2, parts = Promise.all(Array.from({ length: OLDER ? PARTS : 0 }, (_, n) => ask('--part', `${n}/${PARTS}`)));

// ---- V1: the pins ----------------------------------------------------------------------------------------------------
want('V1', pins.fields.join() === V.FIELDS.join() && pins.flow_fields.join() === V.FLOW_FIELDS.join(), 'the pins name other fields');
const ends = {};
let records = 0;
for (const nm of V.NAMES) test('V1', () => {
  const got = V.run(mod, nm), apart = V.apart(nm, got.recs);
  want('V1', apart === null, apart);
  records += got.recs.length; ends[nm] = got.m;
});
read('V1', `${records} records of the walk under the book`);
test('V1', () => {
  let n = 0;
  for (const pin of pins.flow) {
    const got = V.flow(mod, pin.name, pins.six), apart = V.flowApart(pin.name, got, pin);
    want('V1', apart === null, `on six numbers no text types, ${apart}`);
    want('V1', !got.off.length, `${pin.name}: ${got.off[0]} is not 0`);
    n += got.recs.length;
  }
  read('V1', `${n} records of ${pins.flow.length} of the flow's scripts on ${pins.six.join(', ')}`);
});
test('V1', () => {
  const got = V.hand(mod), i = got.findIndex((r, k) => JSON.stringify(r) !== JSON.stringify(pins.hand[k]));
  want('V1', i < 0, i < 0 ? '' : `the handing's call ${i + 1}: ${JSON.stringify(got[i])} against ${JSON.stringify(pins.hand[i])}`);
  read('V1', `${got.length} calls of the handing`);
});
// S5f's refusals with the six handed first, and the law's own scripts on this module
test('V1', () => {
  const pin = named.refuse, got = V.flowRefuse(mod, V.TYPED), apart = V.flowApart('refuse', got, pinOf(pin));
  const i = pin.answers.findIndex(([text, ...a], k) => !text.startsWith(`${got.answers[k]?.[0]}(`) || JSON.stringify(a) !== JSON.stringify(got.answers[k].slice(1)));
  want('V1', apart === null, `S5f's ${apart}`);
  want('V1', i < 0, i < 0 ? '' : `S5f's refuse answer ${i + 1}: ${JSON.stringify(got.answers[i])} against ${JSON.stringify(pin.answers[i])}`);
  read('V1', `${got.calls} calls of S5f's refusals`);
});
const LAW = await import(`./scripts5${pins.law.at(-1)}.mjs`);
let lawRecords = 0;
for (const nm of OLDER ? LAW.NAMES : []) test('V1', () => {
  const got = LAW.run(mod, nm, LAW.pins.hashes), apart = LAW.apart(nm, got.recs);
  want('V1', apart === null, `the law's own ${apart}`);
  lawRecords += got.recs.length;
});
if (OLDER) read('V1', `${lawRecords} records of the law's own scripts`);
// the pins, the module and every fragment it is built from are the listed bytes
if (OLDER) test('V1', () => {
  const rows = readFileSync(join(here, 'pins5v.sha256'), 'utf8').trim().split('\n').map((x) => x.split('  '));
  const off = rows.filter(([h, f]) => !existsSync(join(here, f)) || createHash('sha256').update(readFileSync(join(here, f))).digest('hex') !== h);
  want('V1', !off.length, `${off[0]?.[1]} is not the bytes pins5v.sha256 lists`);
  read('V1', `${rows.length} files are the bytes pins5v.sha256 lists`);
});

// ---- V2: the book ----------------------------------------------------------------------------------------------------
const K = await import('./scripts5k.mjs'), { H, DT } = K, ACCEL = 100.0, KW = V.wall(V.fresh(mod));
// what the memory holds of every molecule: the mass, the height and the speed of the centre of mass, the force along z,
// and the walls' part of it by the walls' own rate. A site's z is the third of its three doubles
function molecules({ X, d }) {
  const lo = d.getFloat64(H.floor5, true), hi = d.getFloat64(H.ceil5, true), mid = 0.5 * (lo + hi);
  return Array.from({ length: X.m_n() }, (_, q) => {
    const row = K.MOLTYPE5 + (168 * d.getInt32(K.MTYPE5 + (4 * q), true)), o = { m: 0.0, z: 0.0, v: 0.0, f: 0.0 };
    for (let k = 0; k < d.getInt32(row, true); k++) {
      const at = (72 * q) + (24 * k) + 16, w = d.getFloat64(row + 32 + (8 * k), true);
      o.m += w; o.z += w * d.getFloat64(K.R5 + at, true); o.v += w * d.getFloat64(K.V5 + at, true); o.f += d.getFloat64(V.F5 + at, true);
    }
    const z = o.z / o.m, oxygen = d.getFloat64(K.R5 + (72 * q) + 16, true);
    return { m: o.m, z: z - mid, at: z, oxygen, v: o.v / o.m, f: o.f, low: Math.max(0.0, KW * (lo - z)), high: Math.max(0.0, KW * (z - hi)) };
  });
}
const sum = (v, f) => v.reduce((s, x) => s + f(x), 0.0);
// the sum of M Z V with the speed that leaves the place the state stands at, amu Å²/ps
const moment = (v) => sum(v, (q) => q.z * ((q.m * q.v) + (DT * ACCEL * q.f)));
// the five sums of a step by this file's own arithmetic, and the size of the terms of each
const FIVE = [(q) => (q.m * q.v * q.v) / ACCEL, (q) => q.z * (q.f - (q.low - q.high)), (q) => q.low, (q) => q.high,
  (q) => q.z * (q.low - q.high)];
const five = (v) => FIVE.map((f) => [sum(v, f), sum(v, (q) => Math.abs(f(q)))]);
const STEPS = 400, seen = [];
function theorem(nm) {
  const m = ends[nm], { X } = m;
  // the walls stand 0.3 Å inside the outermost molecules, so that both are leaned on from the first step
  const all = molecules(m).map((q) => q.at);
  m.d.setFloat64(H.floor5, Math.min(...all) + 0.3, true); m.d.setFloat64(H.ceil5, Math.max(...all) - 0.3, true);
  X.m_set_bath(0, 400.0, 0.05); X.v_steps(1); X.v_reset();
  want('V2', X.v_count() === 0n && V.book(m).every((x) => x === 0.0), `${nm}: v_reset leaves ${X.v_count()} steps and ${V.book(m).join(', ')}`);
  let from = moment(molecules(m)), was = V.book(m), left = 0.0, moved = 0.0, worst = 0.0, which = 0;
  for (let k = 0; k < STEPS; k++) {
    if (X.v_steps(1) !== 0) return want('V2', false, `${nm}: v_steps refused at step ${k + 1}`);
    const v = molecules(m), to = moment(v), now = V.book(m), gain = now.map((x, i) => x - was[i]);
    left += (to - from) - (DT * ACCEL * (gain[0] + gain[1] + gain[4])); moved += Math.abs(to - from);
    five(v).forEach(([x, size], i) => { const off = Math.abs(gain[i] - x) / (size + Math.abs(now[i]) + 1.0); if (off > worst) { worst = off; which = i; } });
    from = to; was = now;
  }
  want('V2', Math.abs(left) <= 1e-10 * moved, `${nm}: over ${STEPS} steps the sum of M Z V moved ${moved} amu Å²/ps and ${(Math.abs(left) / moved).toExponential(1)} of it is not the book's`);
  want('V2', worst <= 1e-12, `${nm}: the book's sum ${which} is ${worst.toExponential(1)} of its size from this file's`);
  want('V2', X.v_count() === BigInt(STEPS), `${nm}: ${X.v_count()} steps booked of ${STEPS}`);
  const lo = m.d.getFloat64(H.floor5, true), hi = m.d.getFloat64(H.ceil5, true), g = V.gauges(V.book(m), STEPS, X.m_side(), hi - lo);
  want('V2', was[2] > 0.0 && was[3] > 0.0, `${nm}: a wall was not leaned on, ${was[2]} and ${was[3]}`);
  seen.push(`${nm}: ${moved.toFixed(1)} amu Å²/ps moved, ${(Math.abs(left) / moved).toExponential(1)} of it not the book's; a sum is this file's within ${worst.toExponential(1)}; walls ${g.walls.toFixed(2)}, molecules ${g.molecules.toFixed(2)} MPa, an arm of ${g.arm.toFixed(2)} of ${(hi - lo).toFixed(2)} Å`);
  return true;
}
for (const nm of ['gas', 'box']) test('V2', () => { if (ends[nm]) theorem(nm); });
seen.forEach((x) => read('V2', x));
// a box's density, by the runs' own function, against a count of the oxygens in the middle half, whose heights
// the bench's bins take
const P = await import(pathToFileURL(PRESS));
test('V2', () => {
  const m = ends.box, { X, d } = m, lo = d.getFloat64(H.floor5, true), hi = d.getFloat64(H.ceil5, true), q = 0.25 * (hi - lo), n = 40;
  if (X.k_bins(P.QUARTERS, lo, hi) !== 0) return want('V2', false, 'k_bins refused the middle half');
  let own = 0;
  for (let k = 0; k < n; k++) { X.v_steps(1); own += molecules(m).filter((o) => o.oxygen >= lo + q && o.oxygen < hi - q).length; }
  const bins = Array.from({ length: P.QUARTERS }, (_, i) => Number(d.getBigInt64(K.KBIN5 + (24 * i), true))), side = X.m_side();
  const mass = d.getFloat64(K.MOLTYPE5 + 64, true), mine = (own * mass) / (n * side * side * 0.5 * (hi - lo) * 0.602214076), rho = P.density(bins, n, side, hi - lo, mass);
  want('V2', Math.abs(rho - mine) <= 1e-12 * mine, `the box's middle half holds ${mine} g/cm³ and press5v.mjs reads ${rho}`);
  return read('V2', `the box's middle half holds ${rho.toFixed(4)} g/cm³, over its whole length ${((X.m_n() * mass) / (side * side * (hi - lo) * 0.602214076)).toFixed(4)}`);
});
// the law that the scripts lay is the bank's grown record, and the module's regime
test('V2', () => {
  const k = V.laid(mod).X.l_now(), its = pins.calls.gas.find(([name]) => /^[a-z]_law$/.test(name))[1][0];
  want('V2', k === its, `record ${k} serves the walk, and the scripts lay ${its}`);
  const imports = WebAssembly.Module.imports(mod);
  want('V2', !imports.length, `the module imports ${imports.length} names`);
  const lawWasm = opt('--law-wasm') ?? join(here, `kernel_${pins.law}.wasm`), older = new WebAssembly.Module(readFileSync(lawWasm));
  const name = (e) => e.name, have = WebAssembly.Module.exports(mod).map(name), due = [...WebAssembly.Module.exports(older).map(name), ...V.EXPORTS];
  const missing = due.filter((n) => !have.includes(n)), extra = have.filter((n) => !due.includes(n));
  want('V2', !missing.length && !extra.length, `the exports: missing ${missing.join(' ') || 'none'}, more ${extra.join(' ') || 'none'}`);
  const bytes = V.fresh(older).X.memory.buffer.byteLength, m = V.fresh(mod), mine = m.X.memory.buffer.byteLength;
  want('V2', mine === bytes + 65536 && m.X.v_base() === bytes, `the memory holds ${mine} bytes and its book stands at ${m.X.v_base()}, the law's ends at ${bytes}`);
  read('V2', `no imports; ${have.length} exports, the law's ${due.length - V.EXPORTS.length} and ${V.EXPORTS.length} more; the book's page at 0x${m.X.v_base().toString(16)}, the law's end, and ${mine / 65536} pages`);
});
if (COST) {
  // five processes, one after another, and the median of what they read
  const five = [];
  for (let i = 0; i < 5; i++) five.push(await ask('--cost'));
  test('V2', () => {
    const bad = five.find((x) => x.red.length);
    if (bad) return want('V2', false, bad.red[0]);
    const med = (k) => five.map((x) => x[k]).sort((a, b) => a - b)[2], cost = med('ratio');
    want('V2', cost <= 1.02, `v_steps takes ${cost.toFixed(4)} of k_steps`);
    return read('V2', `v_steps takes ${cost.toFixed(4)} of k_steps, the median of five processes, ${five.map((x) => x.ratio.toFixed(4)).join(', ')}, at ${five[0].n} molecules and ${med('ms').toFixed(2)} ms a step`);
  });
}

const done = await parts;
done.forEach((p) => p.red.forEach((x) => want('V1', false, `on S5f's six, ${x}`)));
if (OLDER) read('V1', `${done.reduce((s, p) => s + p.records, 0)} records of S5f's ${S5F.length} scripts on its own six numbers, the ledgers 0 at each`);
for (const [g, name] of Object.entries(GATES)) {
  console.log(`${g} ${name}: ${fails[g] ? `FAIL -- ${fails[g].join('; ')}` : 'pass'}`);
  if (!fails[g]) reads[g].forEach((x) => console.log(`  ${x}`));
}
const green = Object.keys(GATES).filter((g) => !fails[g]).length;
console.log(`S5v kernel gates: ${green}/${Object.keys(GATES).length} green, ${((performance.now() - t0) / 1000).toFixed(1)} s`);
process.exit(green === Object.keys(GATES).length ? 0 : 1);
