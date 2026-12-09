// The S4 kernel gates. usage: node gate4.mjs [path/to/kernel.wasm]   (reads ./pins4.json)
// A1..A8 run here. A0 (the record, the referee's) is run by `cargo test` (holon-kernel-ref tests/kernel4_ref.rs).
// A2's "every knot equals PotentialTable's" is the referee's half (pin4 writes the table; this file hashes it).
// A8's validator flags are build.sh's, and S0's, S1's, S2's and S3's gates are run separately.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(here, 'kernel.wasm');
const pins = JSON.parse(readFileSync(join(here, 'pins4.json'), 'utf8'));
const bytes = readFileSync(wasmPath);

const GATES = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8'];
const NAMES = { A1: 'bits', A2: 'the tables', A3: 'ACUITY-B held', A4: 'conservation',
                A5: 'fine meets coarse', A6: 'closure, the fence', A7: 'one holon per composite', A8: 'regime' };
const fails = {};
const fail = (g, msg) => { if (!(g in fails)) fails[g] = msg; };

// ---- helpers -----------------------------------------------------------
const u64 = (v) => BigInt.asUintN(64, v);
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));
const f64fromHex = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(s)); return d.getFloat64(0); };
const lc = (s) => String(s).toLowerCase();
const toHex = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('hex');
const where = (script, call, field, got, want) =>
  `script=${script} call=${call} field=${field} got=${got} want=${want}`;
function eq(g, script, call, field, got, want) {
  if (lc(got) !== lc(want)) { fail(g, where(script, call, field, got, want)); return false; }
  return true;
}
const FNV_PRIME = 0x100000001b3n, M64 = (1n << 64n) - 1n;
function fnvOver(parts) {
  let h = 0xcbf29ce484222325n;
  for (const b of parts) for (let i = 0; i < b.length; i++) h = ((h ^ BigInt(b[i])) * FNV_PRIME) & M64;
  return h;
}

// ---- instantiate with an EMPTY import object ---------------------------
const REQUIRED = ['memory', 'a_boot', 'a_init', 'a_set_frame', 'a_frame', 'a_snapshot', 'a_exp', 'a_peak', 'a_rms',
  'a_ref_peak', 'a_dt', 'a_d_e', 'a_e_kin', 'a_e_pair', 'a_work', 'a_drift_peak', 'a_mom_peak', 'a_mom_bound',
  'a_n', 'a_live', 'a_refusals', 'a_init_refusals', 'a_steps', 'a_fine', 'a_skip', 'a_transitions',
  'a_atoms_digest', 'a_marks_digest'];
let module, inst;
try {
  module = new WebAssembly.Module(bytes);
  inst = await WebAssembly.instantiate(module, {});
} catch (e) {
  console.log(`A8 regime: FAIL (instantiate with empty imports: ${e.message})`);
  for (const g of GATES) if (g !== 'A8') console.log(`${g} ${NAMES[g]}: FAIL (not run, no instance)`);
  console.log(`S4 kernel gates: 0/${GATES.length}`);
  process.exit(1);
}
const X = inst.exports;
const missing = REQUIRED.filter((n) => !(n in X));
if (missing.length) {
  console.log(`A8 regime: FAIL (missing exports: ${missing.join(', ')})`);
  for (const g of GATES) if (g !== 'A8') console.log(`${g} ${NAMES[g]}: FAIL (not run, missing exports)`);
  console.log(`S4 kernel gates: 0/${GATES.length}`);
  process.exit(1);
}
const mem = X.memory;
const importCount = WebAssembly.Module.imports(module).length;
const pagesBefore = mem.buffer.byteLength / 65536;

// ---- memory map (SPEC_S4 section 2) ------------------------------------
const CURVE4 = 0x1E30000, CURVE4_BYTES = 16384, EXP4 = 0x1E34000, EXP4_BYTES = 2112;
const FLAGS4 = 0x1E36800, ROWS4 = 0x1E50000, MARKS4 = 0x1E54000, REC = 52;
const LEDGER = 0x10000;
const HDR_LEDGER_COUNT = 60, HDR_N4 = 320, HDR_MARK_COUNT4 = 372;
const dv = () => new DataView(mem.buffer);
const u8 = (off, n) => new Uint8Array(mem.buffer, off, n);
const markCount = () => dv().getInt32(HDR_MARK_COUNT4, true);
const ledgerCount = () => dv().getInt32(HDR_LEDGER_COUNT, true);
const ledgerHex = () => toHex(u8(LEDGER, ledgerCount() * 32));
const ledgerRow = (i) => {
  const d = dv(), o = LEDGER + 32 * i;
  return { t: d.getBigInt64(o, true), tier: d.getInt32(o + 8, true), dir: d.getInt32(o + 12, true),
           q: d.getFloat64(o + 16, true), price: d.getFloat64(o + 24, true) };
};

// ---- A2: the tables, read right after instantiation ---------------------
{
  const curve = u8(CURVE4, CURVE4_BYTES), exp = u8(EXP4, EXP4_BYTES);
  eq('A2', 'tables', '-', 'fnv(CURVE4)', hex64(fnvOver([curve])), pins.curve4_fnv);
  eq('A2', 'tables', '-', 'fnv(EXP4)', hex64(fnvOver([exp])), pins.exp4_fnv);
  eq('A2', 'tables', '-', 'fnv(CURVE4,EXP4)', hex64(fnvOver([curve, exp])), pins.table_fnv);
  const d = dv();
  for (let s = 0; s < 2; s++) {
    const fl = d.getInt32(CURVE4 + 0x2000 * s + 4, true);
    const want = pins.curve_flags ? pins.curve_flags[s] : (s === 0 ? 1 : 0);
    if (fl !== want) fail('A2', `slot ${s} flags=${fl}, want ${want}`);
    if (fl !== (s === 0 ? 1 : 0)) fail('A2', `slot ${s} flags=${fl}, want ${s === 0 ? 1 : 0}`);
  }
  const bitsAt = (o) => hex64(d.getBigUint64(o, true));
  const expect = [[0, 0x40671547652b82fen], [8, 0x3f762e42fefa0000n], [16, 0x3d0cf79abc9e3b3an],
    [24, f64bits(0.5)], [32, f64bits(1.0 / 6.0)], [40, f64bits(1.0 / 24.0)], [48, f64bits(1.0 / 120.0)]];
  for (const [o, b] of expect) eq('A2', 'EXP4', '-', `constant @${o}`, bitsAt(EXP4 + o), hex64(b));
  if (d.getFloat64(EXP4 + 64, true) !== 1) fail('A2', 'EXP4: T_0 != 1');
  if (d.getFloat64(EXP4 + 72, true) !== 0) fail('A2', 'EXP4: Tlo_0 != 0');
  const lim = 0.5 * 2 ** -52 * (1 - 2 ** -40);
  for (let j = 0; j < 128; j++) {
    const T = d.getFloat64(EXP4 + 64 + 16 * j, true), Tlo = d.getFloat64(EXP4 + 72 + 16 * j, true);
    if (!(T >= 1 && T < 2)) { fail('A2', `EXP4: T_${j}=${T} outside [1,2)`); break; }
    if (!(Math.abs(Tlo) < lim)) { fail('A2', `EXP4: |Tlo_${j}|=${Math.abs(Tlo)} not below 0.5 ulp (1 - 2^-40)`); break; }
  }
}

// ---- helpers over the kernel's state --------------------------------------
const slotDcl = (c) => (c === 0 ? 1 : 0);
function readRec(ret) {
  return {
    ret, dt: f64hex(X.a_dt()), atoms: hex64(X.a_atoms_digest()),
    e_kin: f64hex(X.a_e_kin()), e_pair: f64hex(X.a_e_pair()), work: f64hex(X.a_work()),
    drift_peak: f64hex(X.a_drift_peak()), mom_peak: f64hex(X.a_mom_peak()), mom_bound: f64hex(X.a_mom_bound()),
    live: X.a_live(), fine: Number(X.a_fine()), skip: Number(X.a_skip()), transitions: Number(X.a_transitions()),
    refusals: X.a_refusals(), marks: hex64(X.a_marks_digest()), count: markCount(), ledger_count: ledgerCount(),
  };
}
function cmpRec(script, call, got, want) {
  if (!want) { fail('A1', `${script} call=${call}: no pinned record`); return; }
  for (const k of Object.keys(want)) {
    if (!(k in got)) { fail('A1', `${script} call=${call}: kernel record has no field ${k}`); continue; }
    eq('A1', script, call, k, got[k], want[k]);
  }
}
// A4: work equals the left-to-right sum of the tier-4 ledger quantities, by bits
function checkWorkSum(script, call) {
  let s = 0.0;
  for (let i = 0; i < ledgerCount(); i++) {
    const r = ledgerRow(i);
    if (r.tier !== 4) { fail('A4', where(script, call, `ledger tier of row ${i}`, r.tier, 4)); return; }
    s += r.q;
  }
  eq('A4', script, call, 'work vs sum of ledger quantities', f64hex(X.a_work()), f64hex(s));
}
// A7: one holon per composite, after an a_frame
function checkMarks(script, call, dcl) {
  const d = dv(), n = d.getInt32(HDR_N4, true), cnt = markCount();
  const coarse = [], fine = [];
  for (let i = 0; i < n; i++) { coarse.push(d.getInt32(FLAGS4 + 16 * i, true)); fine.push(!coarse[i]); }
  let live = 0; const isM1 = new Set(); const rows = [];
  for (let s = 0; s < 64; s++) {
    const o = ROWS4 + 48 * s;
    if (d.getInt32(o, true) !== 0) {
      live++; const m0 = d.getInt32(o + 4, true), m1 = d.getInt32(o + 8, true);
      isM1.add(m1); rows.push([m0, m1]);
      if (coarse[m0] !== coarse[m1]) fail('A7', where(script, call, `coarse flags of row ${m0},${m1}`, `${coarse[m0]},${coarse[m1]}`, 'equal'));
    }
  }
  if (live !== X.a_live()) fail('A7', where(script, call, 'a_live vs rows', X.a_live(), live));
  const marks = [];
  for (let m = 0; m < cnt; m++) {
    const o = MARKS4 + REC * m;
    marks.push({ tag: d.getUint32(o + 44, true), kind: d.getUint8(o + 48), flags: d.getUint8(o + 50) });
  }
  const untagged = marks.map((m, i) => [m, i]).filter(([m]) => m.tag === 0);
  const tagged = marks.map((m, i) => [m, i]).filter(([m]) => m.tag !== 0);
  const nfine = fine.filter(Boolean).length;
  if (tagged.length !== n - live) fail('A7', where(script, call, 'tagged marks', tagged.length, n - live));
  if (untagged.length !== nfine) fail('A7', where(script, call, 'untagged marks (fine atoms)', untagged.length, nfine));
  if (new Set(tagged.map(([m]) => m.tag)).size !== tagged.length) fail('A7', where(script, call, 'tags distinct', 'duplicate', 'distinct'));
  const wantTags = [];
  for (let i = 0; i < n; i++) if (!isM1.has(i)) wantTags.push(1 + i);
  const gotTags = tagged.map(([m]) => m.tag).sort((a, b) => a - b);
  if (gotTags.join(',') !== wantTags.join(',')) fail('A7', where(script, call, 'tag set', gotTags.join(','), wantTags.join(',')));
  if (untagged.length && tagged.length && untagged[untagged.length - 1][1] > tagged[0][1])
    fail('A7', where(script, call, 'order', 'a tagged mark before an atom mark', 'tagged after every atom mark'));
  for (const [m, i] of marks.map((m, i) => [m, i])) {
    if (m.kind !== 7) fail('A7', where(script, call, `kind of mark ${i}`, m.kind, 7));
    if (((m.flags >> 2) & 1) !== dcl) fail('A7', where(script, call, `flags bit 2 of mark ${i}`, (m.flags >> 2) & 1, dcl));
  }
  for (const [m] of tagged) {
    const i = m.tag - 1;
    if ((m.flags & 1) !== 1) fail('A7', where(script, call, `flags bit 0 of tag ${m.tag}`, m.flags & 1, 1));
    if (((m.flags >> 1) & 1) !== coarse[i]) fail('A7', where(script, call, `flags bit 1 of tag ${m.tag}`, (m.flags >> 1) & 1, coarse[i]));
  }
  for (const [m] of untagged) if ((m.flags & 3) !== 0) fail('A7', where(script, call, 'flags of an atom mark', m.flags, 'bits 0,1 clear'));
}

// ---- acuity4(c) ---------------------------------------------------------------
function acuity4(c) {
  const sc = `acuity4(${c})`, want = pins.acuity4?.[c];
  if (!want) { fail('A1', `${sc}: no pins`); return null; }
  const out = { init: [], frames: [] };
  const dBound = (run) => (want.drift_bound ? f64fromHex(want.drift_bound[run]) : NaN);
  X.a_boot();
  out.init.push(X.a_init(c, 1, 1, 0));
  const oneFrame = (idx, run) => {
    const ret = X.a_frame(1);
    const r = readRec(ret);
    out.frames.push(r);
    cmpRec(sc, `frame ${idx}`, r, want.frames?.[idx]);
    // A4
    if (!(X.a_mom_peak() <= X.a_mom_bound())) fail('A4', where(sc, `frame ${idx}`, 'mom_peak <= mom_bound', X.a_mom_peak(), X.a_mom_bound()));
    if (!(X.a_drift_peak() <= dBound(run))) fail('A4', where(sc, `frame ${idx}`, 'drift_peak <= drift_bound', X.a_drift_peak(), dBound(run)));
    checkWorkSum(sc, `frame ${idx}`);
    // A7
    checkMarks(sc, `frame ${idx}`, slotDcl(c));
    if (ret !== markCount()) fail('A1', where(sc, `frame ${idx}`, 'a_frame return vs count', ret, markCount()));
  };
  for (let i = 0; i < 32; i++) oneFrame(i, 0);
  X.a_snapshot();
  out.snapshotRefPeak = f64hex(X.a_ref_peak());
  eq('A1', sc, 'snapshot', 'a_ref_peak', out.snapshotRefPeak, want.snapshot_ref_peak);
  out.init.push(X.a_init(c, 1, 1, 0));
  X.a_set_frame(20, 20, 20, 10);
  for (let i = 32; i < 64; i++) oneFrame(i, 1);
  eq('A1', sc, 'init', 'a_init returns', out.init.join(','), (want.init_ret ?? [1, 1]).join(','));
  const end = {
    rms: X.a_rms(), peak: X.a_peak(), ref_peak: X.a_ref_peak(), d_e: X.a_d_e(),
    ledger_count: ledgerCount(), ledger: ledgerHex(),
  };
  out.end = end;
  const we = want.end ?? {};
  eq('A1', sc, 'end', 'rms', f64hex(end.rms), we.rms);
  eq('A1', sc, 'end', 'peak', f64hex(end.peak), we.peak);
  eq('A1', sc, 'end', 'ref_peak', f64hex(end.ref_peak), we.ref_peak);
  eq('A1', sc, 'end', 'd_e', f64hex(end.d_e), we.d_e);
  eq('A1', sc, 'end', 'ledger_count', end.ledger_count, we.ledger_count);
  const lh = end.ledger, lw = lc(we.ledger ?? '');
  if (lh !== lw) {
    let i = 0; while (i < lh.length && lh[i] === lw[i]) i++;
    fail('A1', where(sc, 'end', `ledger byte ${i >> 1}`, lh.slice(i & ~1, (i & ~1) + 8), lw.slice(i & ~1, (i & ~1) + 8)));
  }
  return out;
}

const runs = [acuity4(0), acuity4(1)];

// ---- A3: ACUITY-B held (slot 0) -----------------------------------------------
if (runs[0]) {
  const r = runs[0], last = r.frames[63], e = r.end, sc = 'acuity4(0)';
  const expInt = (field, got, want) => { if (got !== want) fail('A3', where(sc, 'frame 63', field, got, want)); };
  expInt('fine', last.fine, 974848);
  expInt('skip', last.skip, 3153920);
  expInt('transitions', last.transitions, 56);
  expInt('refusals', last.refusals, 0);
  expInt('ledger_count', e.ledger_count, 2);
  if (e.ledger_count === 2) {
    // the ledger bytes were read at the end; decode them
    const b = Buffer.from(e.ledger, 'hex'), v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    const row = (i) => ({ t: v.getBigInt64(32 * i, true), tier: v.getInt32(32 * i + 8, true), dir: v.getInt32(32 * i + 12, true),
                          q: v.getFloat64(32 * i + 16, true), price: v.getFloat64(32 * i + 24, true) });
    const a = row(0), c2 = row(1);
    if (!(a.t === 0n && a.tier === 4 && a.dir === 1 && Math.abs(a.q) < 1e-15 && a.price === 56))
      fail('A3', `ledger row 0 = (t ${a.t}, tier ${a.tier}, dir ${a.dir}, q ${a.q}, price ${a.price}), want (0, 4, 1, |q|<1e-15, 56)`);
    if (!(c2.t === 0n && c2.tier === 4 && c2.dir === 3 && c2.price === 1540))
      fail('A3', `ledger row 1 = (t ${c2.t}, tier ${c2.tier}, dir ${c2.dir}, q ${c2.q}, price ${c2.price}), want (0, 4, 3, q, 1540)`);
  }
  const fx = (x, n) => x.toExponential(n);
  const rmsS = e.rms.toFixed(4), ddS = (Math.abs(e.peak - e.ref_peak) / e.d_e).toFixed(4);
  const peaks = [fx(e.peak, 4), fx(e.ref_peak, 4)].sort().join(' ');
  const workV = f64fromHex(last.work), workS = (workV >= 0 ? '+' : '') + fx(workV, 6);  // slot 0's own run, not the last run made
  const driftU = fx(f64fromHex(r.frames[31].drift_peak), 3), driftF = fx(f64fromHex(r.frames[63].drift_peak), 3);
  const wantPeaks = ['4.3431e-2', '3.6198e-2'].sort().join(' ');
  if (rmsS !== '0.0176') fail('A3', `rms=${rmsS}, want 0.0176`);
  if (ddS !== '0.0414') fail('A3', `|dpeak|/D_e=${ddS}, want 0.0414`);
  if (peaks !== wantPeaks) fail('A3', `peaks=${peaks}, want ${wantPeaks}`);
  if (workS !== '+8.048375e-3') fail('A3', `work=${workS}, want +8.048375e-3`);
  if (driftU !== '1.792e-4' && driftF !== '1.792e-4') fail('A3', `drift peaks=${driftU} (full), ${driftF} (framed), want 1.792e-4`);
}

// ---- A5: fine meets coarse (both slots) -------------------------------------
runs.forEach((r, c) => {
  if (!r) return;
  const e = r.end, rel = Math.abs(e.peak - e.ref_peak) / e.d_e;
  if (!(e.rms <= 0.5)) fail('A5', `slot ${c}: rms=${e.rms}, want <= 0.5`);
  if (!(rel <= 0.10)) fail('A5', `slot ${c}: |peak - ref_peak|/D_e=${rel}, want <= 0.10`);
});

// ---- fence4 (A1, A4, A6, A7) ----------------------------------------------------
{
  const sc = 'fence4';
  const script = [
    ['i', 0, 1, 2, 1], ['i', 0, 2, 4, 1], ['i', 0, 92, 238, 1], ['i', 0, 1, 1, 1], ['f', 3],
    ['b', 19.25, 20, 20, 0.5], ['f', 1], ['b', 0, 0, 0, 0.5], ['f', 1], ['b', 0, 0, 0, Infinity], ['f', 1],
  ];
  // A6 by hand (SCAFFOLD section 14): n, live, init_refusals, refusals, fine, skip, transitions, ledger_count
  const hand = [
    { ret: 0, n: 0, live: 0, init_refusals: 1, refusals: 0, fine: 0, skip: 0, transitions: 0, ledger_count: 0 },
    { ret: 0, n: 0, live: 0, init_refusals: 2, refusals: 0, fine: 0, skip: 0, transitions: 0, ledger_count: 0 },
    { ret: 0, n: 0, live: 0, init_refusals: 3, refusals: 0, fine: 0, skip: 0, transitions: 0, ledger_count: 0 },
    { ret: 1, n: 2, live: 0, init_refusals: 3, refusals: 0, fine: 0, skip: 0, transitions: 0, ledger_count: 0 },
    { n: 2, live: 1, init_refusals: 3, refusals: 0, fine: 0, skip: 0, transitions: 0, ledger_count: 0 },
    { n: 2, live: 1, init_refusals: 3, refusals: 64, fine: 64, skip: 0, transitions: 0, ledger_count: 0 },
    { n: 2, live: 1, init_refusals: 3, refusals: 64, fine: 64, skip: 64, transitions: 2, ledger_count: 2 },
    { n: 2, live: 1, init_refusals: 3, refusals: 64, fine: 128, skip: 64, transitions: 4, ledger_count: 4 },
  ];
  X.a_boot();
  let ci = 0;
  const recs = [];
  for (const st of script) {
    if (st[0] === 'b') { X.a_set_frame(st[1], st[2], st[3], st[4]); continue; }
    const call = ci + 1;
    const ret = st[0] === 'i' ? X.a_init(st[1], st[2], st[3], st[4]) : X.a_frame(st[1]);
    const g = {
      ret, n: X.a_n(), live: X.a_live(), init_refusals: X.a_init_refusals(), refusals: X.a_refusals(),
      fine: Number(X.a_fine()), skip: Number(X.a_skip()), transitions: Number(X.a_transitions()),
      ledger_count: ledgerCount(), atoms: hex64(X.a_atoms_digest()), marks: hex64(X.a_marks_digest()), count: markCount(),
    };
    recs.push(g);
    const want = pins.fence4?.[ci];
    if (!want) fail('A1', `${sc} call=${call}: no pinned record`);
    else for (const k of Object.keys(want)) eq('A1', sc, call, k, g[k], want[k]);
    for (const [k, w] of Object.entries(hand[ci])) {
      if (g[k] !== w) fail('A6', where(sc, call, k, g[k], w));
    }
    if (st[0] === 'f') {
      if (ret !== markCount()) fail('A1', where(sc, call, 'a_frame return vs count', ret, markCount()));
      checkMarks(sc, call, 1);
    }
    checkWorkSum(sc, call);
    ci++;
  }
  if (ci !== 8 || (pins.fence4 ?? []).length !== 8) fail('A1', `${sc}: ${ci} calls, pins ${(pins.fence4 ?? []).length}, want 8`);
  // the four rows in order, and the closure of the banked kinetic energy
  const lh = ledgerHex(), lw = lc(pins.fence4_ledger ?? '');
  if (lh !== lw) {
    let i = 0; while (i < lh.length && lh[i] === lw[i]) i++;
    fail('A1', where(sc, 'end', `ledger byte ${i >> 1}`, lh.slice(i & ~1, (i & ~1) + 8), lw.slice(i & ~1, (i & ~1) + 8)));
  }
  if (ledgerCount() !== 4) fail('A6', where(sc, 'end', 'ledger_count', ledgerCount(), 4));
  else {
    const R = [0, 1, 2, 3].map(ledgerRow);
    const wantRows = [[256n, 1], [256n, 3], [320n, 2], [320n, 3]];
    wantRows.forEach(([t, dir], k) => {
      if (R[k].t !== t || R[k].tier !== 4 || R[k].dir !== dir)
        fail('A6', `ledger row ${k} = (t ${R[k].t}, tier ${R[k].tier}, dir ${R[k].dir}), want (${t}, 4, ${dir})`);
    });
    if (!(R[0].q < 0)) fail('A6', `dir-1 quantity ${R[0].q} is not below zero`);
    if (!(Math.abs(R[2].q + R[0].q) <= 2 ** -55)) fail('A6', `dir-2 quantity ${R[2].q} is not minus the dir-1 quantity ${R[0].q} within 2^-55`);
  }
}

// ---- A2: sweep4 -----------------------------------------------------------------
{
  const sw = pins.sweep4;
  if (!sw || !sw.args || !sw.y) fail('A2', 'sweep4: no pins');
  else {
    if (sw.args.length !== 4101 || sw.y.length !== 4101) fail('A2', `sweep4: ${sw.args.length} args, ${sw.y.length} results, want 4101`);
    const local = [];
    for (let k = 0; k <= 4096; k++) local.push(-700.0 + k * 0.172119140625);
    local.push(-708.0, -707.5, 708.9, 709.0);
    for (let k = 0; k < Math.min(4101, sw.args.length); k++) {
      if (f64hex(local[k]) !== lc(sw.args[k])) { fail('A2', `sweep4 pinned argument ${k} = ${sw.args[k]}, the script's is ${f64hex(local[k])}`); break; }
    }
    for (let k = 0; k < Math.min(4101, sw.args.length); k++) {
      const x = f64fromHex(sw.args[k]);
      let y;
      try { y = X.a_exp(x); } catch (e) { fail('A2', `a_exp(${x}) trapped (k=${k}): ${e.message}`); break; }
      if (f64hex(y) !== lc(sw.y[k])) { fail('A2', where('sweep4', `k=${k}`, `a_exp(${x})`, f64hex(y), sw.y[k])); break; }
    }
    // the four named arguments
    if (f64hex(X.a_exp(-708.0)) !== f64hex(0.0)) fail('A2', `a_exp(-708) = ${X.a_exp(-708.0)}, want 0`);
    // the trap
    let trapped = false;
    try { X.a_exp(f64fromHex(sw.trap_arg ?? f64hex(709.5))); } catch (e) { trapped = e instanceof WebAssembly.RuntimeError; }
    if (!trapped) fail('A2', 'a_exp(709.5) did not trap');
    if (!(sw.max_ulp <= 1)) fail('A2', `exp_k is ${sw.max_ulp} ulp from the host's exp, want <= 1`);
  }
}

// ---- A8 -------------------------------------------------------------------------
if (importCount !== 0) fail('A8', `module declares ${importCount} imports`);
const pagesAfter = mem.buffer.byteLength / 65536;
if (pagesBefore !== 1206 || pagesAfter !== 1206) fail('A8', `memory pages before=${pagesBefore} after=${pagesAfter}, want 1206`);
if (ledgerCount() > 255) fail('A8', `ledger_count=${ledgerCount()} reached the trap`);

// ---- report -------------------------------------------------------------------
const notes = {
  A1: 'acuity4(0), acuity4(1) and fence4 against the Mirror(exp_k) pins',
  A2: `kernel half; every knot against PotentialTable is the referee's; exp_k differs from the host's exp at ${pins.sweep4?.differs_from_host ?? '?'} of 4101 arguments, max ${pins.sweep4?.max_ulp ?? '?'} ulp`,
  A8: `imports=${importCount} pages=${pagesBefore}->${pagesAfter}; the validator flags are build.sh's; S0's, S1's, S2's and S3's gates are run separately`,
};
console.log('A0 the record: run by `cargo test` (holon-kernel-ref tests/kernel4_ref.rs), not here');
let pass = 0;
for (const g of GATES) {
  const label = `${g} ${NAMES[g]}:`;
  if (g in fails) console.log(`${label} FAIL (${fails[g]})`);
  else { pass++; console.log(`${label} PASS${notes[g] ? '  (' + notes[g] + ')' : ''}`); }
}
console.log(`S4 kernel gates: ${pass}/${GATES.length}`);

// ---- A9: cost, reported -----------------------------------------------------------
X.a_boot();
const t0 = performance.now();
X.a_init(0, 1, 1, 0);
for (let i = 0; i < 32; i++) X.a_frame(1);
X.a_snapshot();
X.a_init(0, 1, 1, 0);
X.a_set_frame(20, 20, 20, 10);
for (let i = 0; i < 32; i++) X.a_frame(1);
const ms = performance.now() - t0;
console.log(`A9 cost: wasm_bytes=${bytes.length} acuity4_run_ms=${ms.toFixed(0)}`);
process.exit(pass === GATES.length ? 0 : 1);
