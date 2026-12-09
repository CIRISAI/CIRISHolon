// The S2 kernel gates. usage: node gate2.mjs [path/to/kernel.wasm]
// G1..G7 and G8 (kernel half) run here; G3's referee half and G8's validator and S0/S1 gates are run separately; G9 is reported.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(here, 'kernel.wasm');
const pins = JSON.parse(readFileSync(join(here, 'pins2.json'), 'utf8'));
const bytes = readFileSync(wasmPath);

const GATES = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8'];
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
const where = (script, frame, field, got, want) =>
  `script=${script} frame=${frame} field=${field} got=${got} want=${want}`;
function eqHex(g, script, frame, field, got, want) {
  if (lc(got) !== lc(want)) { fail(g, where(script, frame, field, got, want)); return false; }
  return true;
}

// ---- instantiate with an EMPTY import object ---------------------------
let module, inst;
try {
  module = new WebAssembly.Module(bytes);
  inst = (await WebAssembly.instantiate(module, {}));
} catch (e) {
  console.log(`G8 FAIL instantiate with empty imports: ${e.message}`);
  for (const g of GATES) if (g !== 'G8') console.log(`${g} FAIL not run (no instance)`);
  console.log(`S2 kernel gates: 0/${GATES.length}`);
  process.exit(1);
}
const X = inst.exports;
const mem = X.memory;
const importCount = WebAssembly.Module.imports(module).length;
const pagesBefore = mem.buffer.byteLength / 65536;

// ---- memory map (SPEC_S2 §3) -------------------------------------------
const STATE2 = 0x1E00000, STATE2_BYTES = 576;
const MARKS2 = 0x1E00C00, REC = 52, TAG_OFF = 44;   // SPEC.md §7: tag u32 at byte 44
const INIT2 = 0x1E01000, INIT2_BYTES = 1728;
const OPS2 = 0x1E02000, OPS2_BYTES = 36864;
const PROP2 = 0x1E10000, PROP2_BYTES = 20736;
const LEDGER = 0x10000;
const HDR_LEDGER_COUNT = 60, HDR_MARK_COUNT2 = 224;
const dv = () => new DataView(mem.buffer);
const u8 = (off, n) => new Uint8Array(mem.buffer, off, n);
const markCount = () => dv().getInt32(HDR_MARK_COUNT2, true);
const ledgerCount = () => dv().getInt32(HDR_LEDGER_COUNT, true);
const ledgerHex = () => toHex(u8(LEDGER, ledgerCount() * 32));
const ledgerRow = (i) => {
  const d = dv(), o = LEDGER + 32 * i;
  return { t: d.getBigInt64(o, true), tier: d.getInt32(o + 8, true), dir: d.getInt32(o + 12, true),
           q: d.getFloat64(o + 16, true), price: d.getFloat64(o + 24, true) };
};

// ---- G3 (kernel half): the table bytes hash, read right after instantiation
{
  const M = (1n << 64n) - 1n, PRIME = 0x100000001b3n;
  let h = 0xcbf29ce484222325n;
  for (const [base, n] of [[INIT2, INIT2_BYTES], [OPS2, OPS2_BYTES], [PROP2, PROP2_BYTES]]) {
    const b = u8(base, n);
    for (let i = 0; i < n; i++) h = ((h ^ BigInt(b[i])) * PRIME) & M;
  }
  eqHex('G3', 'tables', '-', 'fnv(INIT2,OPS2,PROP2)', hex64(h), pins.tables_fnv);
}

// ---- G7: exactly one record with tag 1, and it is the last -------------
function scanMarks() {
  const n = markCount();
  if (n < 1 || n > 8) return `mark_count2=${n}`;
  const d = dv();
  let ones = 0, lastIsOne = false;
  for (let i = 0; i < n; i++) {
    const tag = d.getUint32(MARKS2 + i * REC + TAG_OFF, true);
    if (tag === 1) { ones++; lastIsOne = (i === n - 1); }
  }
  if (ones !== 1) return `${ones} records with tag 1 among ${n}`;
  if (!lastIsOne) return `the tag-1 record is not last (of ${n})`;
  return null;
}
function checkG7(script, frame) {
  const m = scanMarks();
  if (m) fail('G7', `script=${script} frame=${frame} ${m}`);
}

const snap = () => ({
  t: BigInt(X.g_t()),
  norm: X.g_norm(), energy: X.g_energy(), casimir: X.g_casimir(),
  state: hex64(X.g_state_digest()), marks: hex64(X.g_marks_digest()),
  count: markCount(),
});

// ---- straight2(k): G1, G2, G7 ------------------------------------------
const CAS = [0, 0, 2];
const straightState = [[], [], []];
for (let k = 0; k < 3; k++) {
  const sc = `straight2(${k})`;
  X.g_init(k);
  const e0 = f64fromHex(pins.e0[k]);
  eqHex('G2', sc, 0, 'g_energy after g_init vs e0', f64hex(X.g_energy()), pins.e0[k]);
  for (let f = 1; f <= 64; f++) {
    const ret = X.g_frame(1);
    const s = snap();
    straightState[k].push(s.state);
    const p = pins.straight2[k][f - 1];
    if (s.t !== BigInt(p.t) || s.t !== BigInt(f)) fail('G1', where(sc, f, 't', s.t, p.t));
    eqHex('G1', sc, f, 'norm', f64hex(s.norm), p.norm);
    eqHex('G1', sc, f, 'energy', f64hex(s.energy), p.energy);
    eqHex('G1', sc, f, 'casimir', f64hex(s.casimir), p.casimir);
    eqHex('G1', sc, f, 'state digest', s.state, p.state);
    eqHex('G1', sc, f, 'marks digest', s.marks, p.marks);
    if (s.count !== p.count) fail('G1', where(sc, f, 'count', s.count, p.count));
    if (ret !== s.count) fail('G1', where(sc, f, 'g_frame return', ret, s.count));
    // G2
    if (!(Math.abs(s.norm - 1) <= 1e-11)) fail('G2', where(sc, f, '|norm-1|', Math.abs(s.norm - 1), '<=1e-11'));
    if (!(Math.abs(s.energy - e0) <= 1e-10)) fail('G2', where(sc, f, '|energy-e0|', Math.abs(s.energy - e0), '<=1e-10'));
    if (!(Math.abs(s.casimir - CAS[k]) <= 1e-9)) fail('G2', where(sc, f, `|casimir-${CAS[k]}|`, Math.abs(s.casimir - CAS[k]), '<=1e-9'));
    checkG7(sc, f);
  }
}

// ---- zoom2: G4, G5, G7 -------------------------------------------------
{
  const p = pins.zoom2;
  const sc = 'zoom2';
  X.g_init(1);
  const script = [];
  for (let i = 0; i < 16; i++) script.push({ n: 1 });
  script.push({ view: 4, n: 32, coarse: true });
  script.push({ view: 1, n: 1 });
  for (let i = 0; i < 15; i++) script.push({ n: 1 });
  if (script.length !== 33 || p.calls.length !== 33) fail('G5', `zoom2: script has ${script.length} calls, pins ${p.calls.length}`);
  for (let c = 0; c < script.length; c++) {
    const st = script[c];
    if (st.view !== undefined) X.g_set_view(st.view);
    const ret = X.g_frame(st.n);
    const marks = hex64(X.g_marks_digest());
    const count = markCount();
    const want = p.calls[c] ?? {};
    eqHex('G5', sc, c + 1, 'marks digest', marks, want.marks ?? '-');
    if (count !== want.count) fail('G5', where(sc, c + 1, 'count', count, want.count));
    if (ret !== count) fail('G5', where(sc, c + 1, 'g_frame return', ret, count));
    checkG7(sc, c + 1);
    if (st.coarse) {
      // G4: while coarse
      const en = X.g_energy(), no = X.g_norm(), ca = X.g_casimir();
      eqHex('G4', sc, c + 1, 'coarse energy', f64hex(en), p.coarse.energy);
      eqHex('G4', sc, c + 1, 'coarse norm', f64hex(no), p.coarse.norm);
      eqHex('G4', sc, c + 1, 'coarse casimir', f64hex(ca), p.coarse.casimir);
      if (no !== 1.0) fail('G4', where(sc, c + 1, 'coarse g_norm', no, 1.0));
      if (ca !== 0.0) fail('G4', where(sc, c + 1, 'coarse g_casimir', ca, 0.0));
      if (ledgerCount() >= 1) {
        const r0 = ledgerRow(0);
        eqHex('G4', sc, c + 1, 'coarse energy vs first ledger row', f64hex(en), f64hex(r0.q));
      } else fail('G4', where(sc, c + 1, 'ledger_count while coarse', ledgerCount(), '>=1'));
      // G5: while coarse
      if (count !== 1) fail('G5', where(sc, c + 1, 'coarse mark count', count, 1));
      if (X.g_state() !== 1) fail('G5', where(sc, c + 1, 'g_state while coarse', X.g_state(), 1));
      const z = u8(STATE2, STATE2_BYTES);
      for (let i = 0; i < z.length; i++) if (z[i] !== 0) { fail('G5', where(sc, c + 1, `STATE2 byte ${i} while coarse`, z[i], 0)); break; }
    }
  }
  eqHex('G5', sc, 'end', 'state digest vs pin', hex64(X.g_state_digest()), p.state);
  eqHex('G5', sc, 'end', 'state digest vs straight2(1) frame 64', hex64(X.g_state_digest()), pins.straight2[1][63].state);
  if (X.g_refusals() !== 0) fail('G5', where(sc, 'end', 'g_refusals', X.g_refusals(), 0));
  if (p.refusals !== 0) fail('G5', `pin zoom2.refusals=${p.refusals}, want 0`);
  const n = ledgerCount();
  if (n !== 2) { fail('G5', where(sc, 'end', 'ledger_count', n, 2)); fail('G4', where(sc, 'end', 'ledger_count', n, 2)); }
  else {
    const r0 = ledgerRow(0), r1 = ledgerRow(1);
    if (r0.tier !== 2 || r1.tier !== 2) fail('G5', where(sc, 'end', 'ledger tier', `${r0.tier},${r1.tier}`, '2,2'));
    if (r0.dir !== 1 || r1.dir !== 2) fail('G5', where(sc, 'end', 'ledger dir', `${r0.dir},${r1.dir}`, '1,2'));
    if (r0.t !== 16n || r1.t !== 48n) fail('G5', where(sc, 'end', 'ledger t', `${r0.t},${r1.t}`, '16,48'));
    if (!(Math.abs(r0.q - r1.q) <= 1e-10)) fail('G4', where(sc, 'end', 'ledger quantities', `${r0.q} vs ${r1.q}`, 'within 1e-10'));
  }
  const lh = ledgerHex(), lw = lc(p.ledger);
  if (lh !== lw) {
    let i = 0; while (i < lh.length && lh[i] === lw[i]) i++;
    fail('G5', where(sc, 'end', `ledger byte ${i >> 1}`, lh.slice(i & ~1, (i & ~1) + 8), lw.slice(i & ~1, (i & ~1) + 8)));
  }
}

// ---- refuse2: G6, G7 ---------------------------------------------------
{
  const p = pins.refuse2;
  const sc = 'refuse2';
  X.g_init(2);
  const script = [];
  for (let i = 0; i < 16; i++) script.push({ n: 1 });
  script.push({ view: 4, n: 1 });
  for (let i = 0; i < 7; i++) script.push({ n: 1 });
  script.push({ view: 1, n: 1 });
  for (let i = 0; i < 39; i++) script.push({ n: 1 });
  if (script.length !== 64 || p.calls.length !== 64) fail('G6', `refuse2: script has ${script.length} calls, pins ${p.calls.length}`);
  for (let c = 0; c < script.length; c++) {
    const st = script[c];
    if (st.view !== undefined) X.g_set_view(st.view);
    const ret = X.g_frame(st.n);
    const i = c + 1;
    const want = p.calls[c] ?? {};
    const state = hex64(X.g_state_digest());
    const marks = hex64(X.g_marks_digest());
    const count = markCount();
    if (X.g_state() !== 0) fail('G6', where(sc, i, 'g_state', X.g_state(), 0));
    if (count !== 8) fail('G6', where(sc, i, 'count', count, 8));
    if (count !== want.count) fail('G6', where(sc, i, 'count vs pin', count, want.count));
    if (ret !== count) fail('G6', where(sc, i, 'g_frame return', ret, count));
    eqHex('G6', sc, i, 'state digest', state, want.state ?? '-');
    eqHex('G6', sc, i, 'marks digest', marks, want.marks ?? '-');
    eqHex('G6', sc, i, 'state digest vs straight2(2)', state, straightState[2][c]);
    checkG7(sc, i);
  }
  if (ledgerCount() !== 0) fail('G6', where(sc, 'end', 'ledger_count', ledgerCount(), 0));
  if (p.ledger_count !== 0) fail('G6', `pin refuse2.ledger_count=${p.ledger_count}, want 0`);
  if (X.g_refusals() !== p.refusals) fail('G6', where(sc, 'end', 'g_refusals vs pin', X.g_refusals(), p.refusals));
  if (X.g_refusals() !== 8) fail('G6', where(sc, 'end', 'g_refusals', X.g_refusals(), 8));
}

// ---- G8 ----------------------------------------------------------------
if (importCount !== 0) fail('G8', `module declares ${importCount} imports`);
const pagesAfter = mem.buffer.byteLength / 65536;
if (pagesBefore !== 1784 || pagesAfter !== 1784) fail('G8', `memory pages before=${pagesBefore} after=${pagesAfter}, want 1784`);

// ---- report ------------------------------------------------------------
const notes = {
  G3: 'kernel half; the referee half is run by pin2',
  G8: `imports=${importCount} pages=${pagesBefore}->${pagesAfter}; S0's and S1's gates (gate.mjs, gate3.mjs) are run separately`,
};
const NAMES = { G1: 'bits', G2: 'conservation', G3: 'derived tables', G4: 'fine meets coarse', G5: 'acuity', G6: 'closure', G7: 'one holon', G8: 'regime' };
let pass = 0;
for (const g of GATES) {
  const label = `${g} ${NAMES[g]}:`;
  if (g in fails) console.log(`${label} FAIL (${fails[g]})`);
  else { pass++; console.log(`${label} PASS${notes[g] ? '  (' + notes[g] + ')' : ''}`); }
}
console.log(`S2 kernel gates: ${pass}/${GATES.length}`);

// ---- G9 cost, reported -------------------------------------------------
{
  let best = Infinity;
  for (let r = 0; r < 5; r++) {
    X.g_init(1);
    const t0 = performance.now();
    for (let k = 0; k < 64; k++) X.g_frame(1);
    best = Math.min(best, (performance.now() - t0) * 1000 / 64);
  }
  console.log(`G9 cost: wasm_bytes=${bytes.length} us_per_g_frame1=${best.toFixed(1)} (straight2(1), best of 5)`);
}
process.exit(pass === GATES.length ? 0 : 1);
