// The S1P kernel gates (SPEC_S1P section 6). usage: node gate3p.mjs [kernel.wasm] [pins3p.json] [--json]
// Q1..Q7 run here; Q8 is reported. Env GATE3P_JSON=1 is the same as --json: the last line is {"Q1":bool,...,"Q7":bool}.
// Q2's other halves (gate3.mjs 9 of 9 on the joined kernel; pins3.json and 61_table3.wat byte-identical when
// regenerated) are run separately. Q7's "every earlier gate green" is run separately.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const JSON_OUT = args.includes('--json') || process.env.GATE3P_JSON === '1';
const pos = args.filter((a) => !a.startsWith('--'));
const wasmPath = pos[0] ?? join(here, 'kernel.wasm');
const pinsPath = pos[1] ?? join(here, 'pins3p.json');
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const pins3 = JSON.parse(readFileSync(join(dirname(pinsPath), 'pins3.json'), 'utf8'));
const bytes = readFileSync(wasmPath);

const GATES = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7'];
const NAMES = { Q1: 'bits', Q2: 'the original stands', Q3: 'conservation', Q4: 'the derived table', Q5: 'fine meets coarse', Q6: 'acuity, one holon', Q7: 'regime' };
const fails = {};
const fail = (g, msg) => { if (!(g in fails)) fails[g] = msg; };
const failAll = (msg) => { for (const g of GATES) fail(g, msg); };

// ---- helpers (as gate3.mjs) --------------------------------------------
const u64 = (v) => BigInt.asUintN(64, v);
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));
const f64fromHex = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(s)); return d.getFloat64(0); };
const lc = (s) => String(s).toLowerCase();
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const toHex = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('hex');
const where = (script, frame, field, got, want) => `script=${script} frame=${frame} field=${field} got=${got} want=${want}`;
function eqHex(g, script, frame, field, got, want) {
  if (lc(got) !== lc(want)) { fail(g, where(script, frame, field, got, want)); return false; }
  return true;
}

// ---- instantiate with an EMPTY import object ---------------------------
let module, inst;
try {
  module = new WebAssembly.Module(bytes);
  inst = await WebAssembly.instantiate(module, {});
} catch (e) {
  console.log(`Q7 regime: FAIL (instantiate with empty imports: ${e.message})`);
  for (const g of GATES) if (g !== 'Q7') console.log(`${g} ${NAMES[g]}: FAIL (not run, no instance)`);
  console.log(`S1P: 0 of 7 gates green`);
  if (JSON_OUT) console.log(JSON.stringify(Object.fromEntries(GATES.map((g) => [g, false]))));
  process.exit(1);
}
const X = inst.exports;
const mem = X.memory;
const importCount = WebAssembly.Module.imports(module).length;
const pagesBefore = mem.buffer.byteLength / 65536;

// ---- memory map (as gate3.mjs) -----------------------------------------
const CELLS3 = 0x0100000, CELLS3_BYTES = 8388608;
const MARKS3 = 0x1900000, REC = 52, TAG_OFF = 44;
const LEDGER = 0x10000;
const HDR_LEDGER_COUNT = 60, HDR_MARK_COUNT3 = 160;
const dv = () => new DataView(mem.buffer);
const u8 = (off, n) => new Uint8Array(mem.buffer, off, n);
const markCount = () => dv().getInt32(HDR_MARK_COUNT3, true);
const ledgerCount = () => dv().getInt32(HDR_LEDGER_COUNT, true);
const ledgerHex = () => toHex(u8(LEDGER, ledgerCount() * 32));

// the tagged mark: exactly one record with tag 1, and it is the last
function scanMarks() {
  const n = markCount();
  if (n < 1 || n > 65536) return `mark_count3=${n}`;
  const d = dv();
  let ones = 0, lastIsOne = false;
  for (let i = 0; i < n; i++) {
    const tag = d.getUint32(MARKS3 + i * REC + TAG_OFF, true);
    if (tag === 1) { ones++; lastIsOne = (i === n - 1); }
  }
  if (ones !== 1) return `${ones} records with tag 1 among ${n}`;
  if (!lastIsOne) return `the tag-1 record is not last (of ${n})`;
  return null;
}
const checkOne = (script, frame) => { const m = scanMarks(); if (m) fail('Q6', `script=${script} frame=${frame} ${m}`); };

function snap() {
  return {
    t: BigInt(X.w3_t()), norm: X.w3_norm(), m2: [X.w3_m2(0), X.w3_m2(1), X.w3_m2(2)], reach: X.w3_reach(),
    cells: hex64(X.w3_cells_digest()), marks: hex64(X.w3_marks_digest()), count: markCount(),
  };
}

// run one script: a trap marks every gate red
const run = (name, f) => { try { return f(); } catch (e) { failAll(`script ${name} trapped: ${e.message}`); return null; } };

const VP = f64fromHex(pins.vp_bits);
const V = f64fromHex(pins.v_bits);

// ---- straight3p --------------------------------------------------------
const straight = [];
run('straight3p', () => {
  X.w3_init();
  X.w3_cycle(1);
  for (let k = 1; k <= 12; k++) {
    const ret = X.w3_frame(1);
    const s = snap(); s.ret = ret; straight.push(s);
    const p = pins.straight3p[k - 1];
    const sc = 'straight3p';
    if (s.t !== BigInt(p.t) || s.t !== BigInt(k)) fail('Q1', where(sc, k, 't', s.t, p.t));
    eqHex('Q1', sc, k, 'cells', s.cells, p.cells);
    eqHex('Q1', sc, k, 'norm', f64hex(s.norm), p.norm);
    for (let a = 0; a < 3; a++) eqHex('Q1', sc, k, `m2[${a}]`, f64hex(s.m2[a]), p.m2[a]);
    if (s.reach !== p.reach) fail('Q1', where(sc, k, 'reach', s.reach, p.reach));
    eqHex('Q1', sc, k, 'marks', s.marks, p.marks);
    if (s.count !== p.count) fail('Q1', where(sc, k, 'count', s.count, p.count));
    if (ret !== s.count) fail('Q1', where(sc, k, 'w3_frame return', ret, s.count));
    if (!(Math.abs(s.norm - 1) < 1e-10)) fail('Q3', where(sc, k, '|norm-1|', Math.abs(s.norm - 1), '<1e-10'));
    if (!(s.reach <= 2 * k)) fail('Q3', where(sc, k, 'reach', s.reach, `<=${2 * k}`));
    checkOne(sc, k);
  }
});

// ---- coarse12p ---------------------------------------------------------
const coarse = {};
run('coarse12p', () => {
  X.w3_init();
  X.w3_cycle(1);
  for (let k = 1; k <= 12; k++) X.w3_frame(1);
  X.w3_set_view(4);
  X.w3_frame(0);
  coarse.m2 = [X.w3_m2(0), X.w3_m2(1), X.w3_m2(2)];
  coarse.norm = X.w3_norm();
  coarse.reach = X.w3_reach();
  checkOne('coarse12p', 12);
  const p = pins.coarse12p;
  for (let a = 0; a < 3; a++) eqHex('Q1', 'coarse12p', 12, `m2[${a}]`, f64hex(coarse.m2[a]), p.m2[a]);
  eqHex('Q1', 'coarse12p', 12, 'norm', f64hex(coarse.norm), p.norm);
  if (coarse.reach !== p.reach) fail('Q1', where('coarse12p', 12, 'reach', coarse.reach, p.reach));
  // the kernel's coarse law, formed in JS from the pinned VP by bits: (4 * VP) * (12 * 12)
  const want = f64hex((4.0 * VP) * (12 * 12));
  for (let a = 0; a < 3; a++) eqHex('Q1', 'coarse12p', 12, `kernel m2[${a}] = (4*VP)*(12*12)`, f64hex(coarse.m2[a]), want);
});

// ---- Q5 ----------------------------------------------------------------
let ratios = null;
if (straight.length === 12 && coarse.m2) {
  ratios = [0, 1, 2].map((a) => straight[11].m2[a] / coarse.m2[a]);
  ratios.forEach((r, a) => { if (!(r >= 0.90 && r <= 1.10)) fail('Q5', where('straight3p/coarse12p', 12, `fine/coarse m2[${a}]`, r, 'in [0.90, 1.10]')); });
} else fail('Q5', 'straight3p or coarse12p did not complete');

// ---- zoom3p ------------------------------------------------------------
let zoomCells = null;
run('zoom3p', () => {
  X.w3_init();
  X.w3_cycle(1);
  const p = pins.zoom3p;
  const script = [];
  for (let i = 0; i < 4; i++) script.push({ n: 1 });
  script.push({ view: 4, n: 4, coarse: true });
  script.push({ view: 1, n: 1 });
  for (let i = 0; i < 3; i++) script.push({ n: 1 });
  if (script.length !== 9 || p.calls.length !== 9) fail('Q1', `zoom3p: script has ${script.length} calls, pins ${p.calls.length}`);
  for (let c = 0; c < script.length; c++) {
    const st = script[c];
    if (st.view !== undefined) X.w3_set_view(st.view);
    const ret = X.w3_frame(st.n);
    const marks = hex64(X.w3_marks_digest());
    const count = markCount();
    const want = p.calls[c] ?? {};
    eqHex('Q1', 'zoom3p', c + 1, 'marks', marks, want.marks ?? '-');
    if (count !== want.count) fail('Q1', where('zoom3p', c + 1, 'count', count, want.count));
    if (ret !== count) fail('Q1', where('zoom3p', c + 1, 'w3_frame return', ret, count));
    checkOne('zoom3p', c + 1);
    if (st.coarse) {
      if (count !== 1) fail('Q6', where('zoom3p', c + 1, 'coarse mark count', count, 1));
      const z = new Uint32Array(mem.buffer, CELLS3, CELLS3_BYTES / 4);
      for (let i = 0; i < z.length; i++) if (z[i] !== 0) { fail('Q6', where('zoom3p', c + 1, `CELLS3 byte ${i * 4} while coarse`, z[i], 0)); break; }
    }
  }
  const cells = hex64(X.w3_cells_digest());
  zoomCells = cells;
  eqHex('Q1', 'zoom3p', 'end', 'cells digest vs pin', cells, p.cells);
  eqHex('Q6', 'zoom3p', 'end', 'cells digest vs PINNED straight3p frame 12', cells, pins.straight3p[11].cells);
  const n = ledgerCount();
  if (n !== 2) fail('Q6', where('zoom3p', 'end', 'ledger_count', n, 2));
  else {
    const d = dv();
    const row = (i) => ({
      t: d.getBigInt64(LEDGER + 32 * i, true), tier: d.getInt32(LEDGER + 32 * i + 8, true),
      dir: d.getInt32(LEDGER + 32 * i + 12, true), q: d.getFloat64(LEDGER + 32 * i + 16, true),
    });
    const r0 = row(0), r1 = row(1);
    if (r0.tier !== 1 || r1.tier !== 1) fail('Q6', where('zoom3p', 'end', 'ledger tier', `${r0.tier},${r1.tier}`, '1,1'));
    if (r0.dir !== 1 || r1.dir !== 2) fail('Q6', where('zoom3p', 'end', 'ledger dir', `${r0.dir},${r1.dir}`, '1,2'));
    if (r0.t !== 4n || r1.t !== 8n) fail('Q6', where('zoom3p', 'end', 'ledger t', `${r0.t},${r1.t}`, '4,8'));
    if (!(Math.abs(r0.q - r1.q) <= 1e-10)) fail('Q6', where('zoom3p', 'end', 'ledger quantities', `${r0.q} vs ${r1.q}`, 'within 1e-10'));
  }
  const lh = ledgerHex(), lw = lc(p.ledger);
  if (lh !== lw) {
    let i = 0; while (i < lh.length && lh[i] === lw[i]) i++;
    fail('Q1', where('zoom3p', 'end', `ledger byte ${i >> 1}`, lh.slice(i & ~1, (i & ~1) + 8), lw.slice(i & ~1, (i & ~1) + 8)));
  }
});

// ---- Q2: late, back, cold ----------------------------------------------
const s1Cells13 = pins3.straight3[12].cells;
const q2cells = (script, got) => {
  eqHex('Q2', script, 13, 'cells vs pins3p.orig13_cells', got, pins.orig13_cells);
  eqHex('Q2', script, 13, "cells vs pins3.json straight3 frame 13", got, s1Cells13);
};
run('late', () => {
  X.w3_init();
  X.w3_frame(1); checkOne('late', 1);
  const r = X.w3_cycle(1);
  if (r !== 0) fail('Q2', `late: w3_cycle(1) after one frame returned ${r}, want 0`);
  for (let k = 2; k <= 13; k++) { X.w3_frame(1); checkOne('late', k); }
  q2cells('late', hex64(X.w3_cells_digest()));
});
run('back', () => {
  X.w3_init();
  X.w3_cycle(1);
  for (let k = 1; k <= 12; k++) X.w3_frame(1);
  X.w3_init();
  for (let k = 1; k <= 13; k++) { X.w3_frame(1); checkOne('back', k); }
  q2cells('back', hex64(X.w3_cells_digest()));
});
run('cold', () => {
  X.w3_init();
  const a = X.w3_cycle(2);
  if (a !== 0) fail('Q2', `cold: w3_cycle(2) returned ${a}, want 0`);
  X.w3_set_view(4);
  X.w3_frame(0);
  checkOne('cold', 0);
  const b = X.w3_cycle(1);
  if (b !== 0) fail('Q2', `cold: w3_cycle(1) after w3_set_view(4); w3_frame(0) returned ${b}, want 0`);
});

// ---- Q4: the derived table ---------------------------------------------
// $V3P_BITS is not exported: it is verified in the binary, as the init expression of the global
// (i64.const 0x42, signed LEB128 of the bits, end 0x0b), exactly once.
function sleb128(v) {
  const out = []; let x = BigInt.asIntN(64, v);
  for (;;) {
    const b = Number(x & 0x7fn); x >>= 7n;
    if ((x === 0n && !(b & 0x40)) || (x === -1n && (b & 0x40))) { out.push(b); break; }
    out.push(b | 0x80);
  }
  return out;
}
const binCount = (bits) => {
  const pat = Buffer.from([0x42, ...sleb128(BigInt(bits)), 0x0b]);
  let n = 0, i = -1;
  while ((i = bytes.indexOf(pat, i + 1)) >= 0) n++;
  return n;
};
let q4note = '';
{
  const v96 = pins.vp_96.bits.map(f64fromHex), v192 = pins.vp_192.bits.map(f64fromHex);
  for (let a = 1; a < 3; a++) {
    if (!(rel(v96[a], v96[0]) <= 1e-9)) fail('Q4', where('vp_96', '-', `axis${a} vs axis0`, v96[a], v96[0]));
    if (!(rel(v192[a], v192[0]) <= 1e-9)) fail('Q4', where('vp_192', '-', `axis${a} vs axis0`, v192[a], v192[0]));
  }
  eqHex('Q4', 'pins', '-', 'vp_bits vs vp_192 axis 0', pins.vp_bits, pins.vp_192.bits[0]);
  const diff = Math.abs(v192[0] - v96[0]) / Math.abs(v192[0]);
  if (!(diff < 0.01)) fail('Q4', where('pins', '-', '|VP_192-VP_96|/VP_192', diff, '<0.01'));
  const nb = binCount(pins.vp_bits);
  if (nb !== 1) fail('Q4', `kernel binary holds the pinned $V3P_BITS init expression ${nb} times, want 1`);
  q4note = `|VP192-VP96|/VP192=${diff.toExponential(3)} vp_bits in binary x${nb}`;
}

// ---- Q7 ----------------------------------------------------------------
if (importCount !== 0) fail('Q7', `module declares ${importCount} imports`);
const pagesAfter = mem.buffer.byteLength / 65536;
if (pagesBefore !== 1785 || pagesAfter !== 1785) fail('Q7', `memory pages before=${pagesBefore} after=${pagesAfter}, want 1785`);

// ---- report ------------------------------------------------------------
const notes = {
  Q2: 'gate3.mjs 9 of 9 and byte-identity of regenerated pins3.json / 61_table3.wat are run separately',
  Q4: q4note,
  Q5: ratios ? `fine/coarse m2 at frame 12: ${ratios.map((r) => r.toFixed(4)).join(', ')}` : '',
  Q7: `imports=${importCount} pages=${pagesBefore}->${pagesAfter}; earlier gates (gate.mjs, gate3.mjs, ...) are run separately`,
};
let pass = 0;
const result = {};
for (const g of GATES) {
  const label = `${g} ${NAMES[g]}:`;
  result[g] = !(g in fails);
  if (g in fails) console.log(`${label} FAIL (${fails[g]}${notes[g] ? '; ' + notes[g] : ''})`);
  else { pass++; console.log(`${label} PASS${notes[g] ? '  (' + notes[g] + ')' : ''}`); }
}
console.log(`S1P: ${pass} of 7 gates green`);

// ---- Q8 reported -------------------------------------------------------
try {
  let best = Infinity;
  for (let r = 0; r < 5; r++) {
    X.w3_init(); X.w3_cycle(1);
    const t0 = performance.now();
    for (let k = 0; k < 12; k++) X.w3_frame(1);
    best = Math.min(best, (performance.now() - t0) * 1000 / 12);
  }
  const spread = (m) => Math.max(...m) / Math.min(...m) - 1;
  const cyc = straight.length === 12 ? straight[11].m2 : null;
  X.w3_init();
  for (let k = 0; k < 12; k++) X.w3_frame(1);
  const orig = [X.w3_m2(0), X.w3_m2(1), X.w3_m2(2)];
  const same = orig.map(f64hex).every((h, a) => lc(h) === lc(pins.orig12_m2[a]));
  console.log(`Q8 cost: wasm_bytes=${bytes.length} us_per_fine_cycled_frame=${best.toFixed(1)} (best of 5 over 12 frames)`);
  console.log(`Q8 VP/V: ${(VP / V).toFixed(6)} (VP=${VP}, V=${V}; pinned ratio=${f64fromHex(pins.ratio).toFixed(6)})`);
  if (cyc) console.log(`Q8 cycled fine m2 at frame 12: ${cyc.map((x) => x.toPrecision(10)).join(', ')} spread=${spread(cyc).toFixed(6)}`);
  console.log(`Q8 original fine m2 at frame 12: ${orig.map((x) => x.toPrecision(10)).join(', ')} spread=${spread(orig).toFixed(6)}; ${same ? 'equal to pins.orig12_m2 by bits' : 'DIFFERS from pins.orig12_m2 by bits (' + orig.map(f64hex).join(',') + ' vs ' + pins.orig12_m2.join(',') + ')'}`);
} catch (e) { console.log(`Q8 trapped: ${e.message}`); }
if (JSON_OUT) console.log(JSON.stringify(result));
process.exit(pass === GATES.length ? 0 : 1);
