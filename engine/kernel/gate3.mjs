// The S1 kernel gates. usage: node gate3.mjs [path/to/kernel.wasm]
// J1..J7, Y1, Y2 run here; Y3 is the browser gate (gpu/check.mjs on gpu/exact3.html); J8 is reported.
// J7's "S0 gate.mjs still 9 of 9" is run separately: here J7 is imports == 0 and 480 pages.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(here, 'kernel.wasm');
const pins = JSON.parse(readFileSync(join(here, 'pins3.json'), 'utf8'));
const bytes = readFileSync(wasmPath);

const GATES = ['J1', 'J2', 'J3', 'J4', 'J5', 'J6', 'J7', 'Y1', 'Y2'];
const fails = {};
const fail = (g, msg) => { if (!(g in fails)) fails[g] = msg; };

// ---- helpers -----------------------------------------------------------
const u64 = (v) => BigInt.asUintN(64, v);
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));              // a JS number as "0x" + 16 hex digits
const f64fromHex = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(s)); return d.getFloat64(0); };
const lc = (s) => String(s).toLowerCase();
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const toHex = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('hex');
const where = (script, frame, field, got, want) =>
  `script=${script} frame=${frame} field=${field} got=${got} want=${want}`;
// compare two "0x..." strings; record the first difference under gate g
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
  console.log(`J7 FAIL instantiate with empty imports: ${e.message}`);
  for (const g of GATES) if (g !== 'J7') console.log(`${g} FAIL not run (no instance)`);
  console.log(`S1 kernel gates: 0/${GATES.length}`);
  process.exit(1);
}
const X = inst.exports;
const mem = X.memory;
const importCount = WebAssembly.Module.imports(module).length;
const pagesBefore = mem.buffer.byteLength / 65536;

// ---- memory map (SPEC_S1 §3) -------------------------------------------
const CELLS3 = 0x0100000, CELLS3_BYTES = 8388608;
const MARKS3 = 0x1900000, REC = 52, TAG_OFF = 44;   // SPEC.md §7: pos 12, size 12, aux 12, angle 4, rgba 4, then tag u32 at 44
const XC3 = 0x1D00000;
const LEDGER = 0x10000;
const HDR_LEDGER_COUNT = 60, HDR_MARK_COUNT3 = 160;
const dv = () => new DataView(mem.buffer);
const u8 = (off, n) => new Uint8Array(mem.buffer, off, n);
const markCount = () => dv().getInt32(HDR_MARK_COUNT3, true);
const ledgerCount = () => dv().getInt32(HDR_LEDGER_COUNT, true);
const ledgerHex = () => toHex(u8(LEDGER, ledgerCount() * 32));

// J6 scan: exactly one record with tag 1, and it is the last. Returns null or a message.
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
function checkJ6(script, frame) {
  const m = scanMarks();
  if (m) fail('J6', `script=${script} frame=${frame} ${m}`);
}

// a state snapshot read from the kernel's exports
function snap() {
  return {
    t: BigInt(X.w3_t()),
    norm: X.w3_norm(),
    m2: [X.w3_m2(0), X.w3_m2(1), X.w3_m2(2)],
    reach: X.w3_reach(),
    cells: hex64(X.w3_cells_digest()),
    marks: hex64(X.w3_marks_digest()),
    count: markCount(),
  };
}

// ---- straight3 ---------------------------------------------------------
const straight = [];
X.w3_init();
for (let k = 1; k <= 13; k++) {
  const ret = X.w3_frame(1);
  const s = snap();
  s.ret = ret;
  straight.push(s);
  const p = pins.straight3[k - 1];
  const sc = `straight3`;
  if (s.t !== BigInt(p.t) || s.t !== BigInt(k)) fail('J1', where(sc, k, 't', s.t, p.t));
  eqHex('J1', sc, k, 'cells', s.cells, p.cells);
  eqHex('J1', sc, k, 'norm', f64hex(s.norm), p.norm);
  for (let a = 0; a < 3; a++) eqHex('J1', sc, k, `m2[${a}]`, f64hex(s.m2[a]), p.m2[a]);
  if (s.reach !== p.reach) fail('J1', where(sc, k, 'reach', s.reach, p.reach));
  eqHex('J1', sc, k, 'marks', s.marks, p.marks);
  if (s.count !== p.count) fail('J1', where(sc, k, 'count', s.count, p.count));
  if (ret !== s.count) fail('J1', where(sc, k, 'w3_frame return', ret, s.count));
  // J2
  if (!(Math.abs(s.norm - 1) <= 1e-10)) fail('J2', where(sc, k, '|norm-1|', Math.abs(s.norm - 1), '<=1e-10'));
  if (!(s.reach <= 2 * k)) fail('J2', where(sc, k, 'reach', s.reach, `<=${2 * k}`));
  // J6
  checkJ6(sc, k);
}

// ---- coarse13: straight3 to frame 13, then the transition alone --------
const coarse = {};
{
  X.w3_set_view(4);
  X.w3_frame(0);
  coarse.m2 = [X.w3_m2(0), X.w3_m2(1), X.w3_m2(2)];
  coarse.norm = X.w3_norm();
  coarse.reach = X.w3_reach();
  coarse.marks = hex64(X.w3_marks_digest());
  coarse.count = markCount();
  checkJ6('coarse13', 13);
  const p = pins.coarse13;
  // J4: the coarse values equal the pins, and fine over coarse is within [0.90, 1.10]
  for (let a = 0; a < 3; a++) eqHex('J4', 'coarse13', 13, `m2[${a}]`, f64hex(coarse.m2[a]), p.m2[a]);
  eqHex('J4', 'coarse13', 13, 'norm', f64hex(coarse.norm), p.norm);
  if (coarse.reach !== p.reach) fail('J4', where('coarse13', 13, 'reach', coarse.reach, p.reach));
  eqHex('J4', 'coarse13', 13, 'marks', coarse.marks, p.marks);
  if (coarse.count !== p.count) fail('J4', where('coarse13', 13, 'count', coarse.count, p.count));
  const fine13 = straight[12];
  for (let a = 0; a < 3; a++) {
    const r = fine13.m2[a] / coarse.m2[a];
    if (!(r >= 0.90 && r <= 1.10)) fail('J4', where('straight3/coarse13', 13, `fine/coarse m2[${a}]`, r, 'in [0.90, 1.10]'));
  }
  coarse.ratios = [0, 1, 2].map((a) => fine13.m2[a] / coarse.m2[a]);
}

// ---- J3: the derived table ---------------------------------------------
{
  const V = f64fromHex(pins.v_bits);
  const axes = pins.v_axes.map(f64fromHex);
  const o32 = f64fromHex(pins.v_order32);
  for (let a = 1; a < 3; a++) if (!(rel(axes[a], axes[0]) <= 1e-9)) fail('J3', where('v_axes', '-', `axis${a} vs axis0`, axes[a], axes[0]));
  for (let a = 0; a < 3; a++) if (!(rel(axes[a], V) <= 1e-9)) fail('J3', where('v_axes', '-', `axis${a} vs v_bits`, axes[a], V));
  if (!(rel(o32, V) <= 1e-9)) fail('J3', where('v_order32', '-', 'vs v_bits', o32, V));
  // the kernel's own V: coarse m2 = (4.0 * V) * (f64(t3) * f64(t3)) at t3 = 13, by bits
  const want = f64hex((4.0 * V) * (13 * 13));
  for (let a = 0; a < 3; a++) eqHex('J3', 'coarse13', 13, `kernel m2[${a}] = (4*V)*(13*13)`, f64hex(coarse.m2[a]), want);
}

// ---- zoom3 -------------------------------------------------------------
{
  X.w3_init();
  const p = pins.zoom3;
  const calls = [5, 1, 4, 1, 1, 1, 1].length; void calls;
  const script = [];
  for (let i = 0; i < 5; i++) script.push({ n: 1 });
  script.push({ view: 4, n: 4, coarse: true });
  script.push({ view: 1, n: 1 });
  for (let i = 0; i < 3; i++) script.push({ n: 1 });
  // 5 + 1 + 1 + 3 = 10 calls: 5 x frame(1), frame(4), 4 x frame(1) with the view reset first
  if (script.length !== 10 || p.calls.length !== 10) fail('J5', `zoom3: script has ${script.length} calls, pins ${p.calls.length}`);
  for (let c = 0; c < script.length; c++) {
    const st = script[c];
    if (st.view !== undefined) X.w3_set_view(st.view);
    const ret = X.w3_frame(st.n);
    const marks = hex64(X.w3_marks_digest());
    const count = markCount();
    const want = p.calls[c] ?? {};
    eqHex('J5', 'zoom3', c + 1, 'marks', marks, want.marks ?? '-');
    if (count !== want.count) fail('J5', where('zoom3', c + 1, 'count', count, want.count));
    if (ret !== count) fail('J5', where('zoom3', c + 1, 'w3_frame return', ret, count));
    checkJ6('zoom3', c + 1);
    if (st.coarse) {
      // while coarse: one mark, and every byte of CELLS3 zero
      if (count !== 1) fail('J5', where('zoom3', c + 1, 'coarse mark count', count, 1));
      const z = new Uint32Array(mem.buffer, CELLS3, CELLS3_BYTES / 4);
      for (let i = 0; i < z.length; i++) if (z[i] !== 0) { fail('J5', where('zoom3', c + 1, `CELLS3 byte ${i * 4} while coarse`, z[i], 0)); break; }
    }
  }
  const cells = hex64(X.w3_cells_digest());
  eqHex('J5', 'zoom3', 'end', 'cells digest vs pin', cells, p.cells);
  eqHex('J5', 'zoom3', 'end', 'cells digest vs straight3 frame 13', cells, straight[12].cells);
  // the ledger: exactly two tier-1 rows, dir 1 at t=5 and dir 2 at t=9
  const n = ledgerCount();
  if (n !== 2) fail('J5', where('zoom3', 'end', 'ledger_count', n, 2));
  else {
    const d = dv();
    const row = (i) => ({
      t: d.getBigInt64(LEDGER + 32 * i, true), tier: d.getInt32(LEDGER + 32 * i + 8, true),
      dir: d.getInt32(LEDGER + 32 * i + 12, true), q: d.getFloat64(LEDGER + 32 * i + 16, true),
      price: d.getFloat64(LEDGER + 32 * i + 24, true),
    });
    const r0 = row(0), r1 = row(1);
    if (r0.tier !== 1 || r1.tier !== 1) fail('J5', where('zoom3', 'end', 'ledger tier', `${r0.tier},${r1.tier}`, '1,1'));
    if (r0.dir !== 1 || r1.dir !== 2) fail('J5', where('zoom3', 'end', 'ledger dir', `${r0.dir},${r1.dir}`, '1,2'));
    if (r0.t !== 5n || r1.t !== 9n) fail('J5', where('zoom3', 'end', 'ledger t', `${r0.t},${r1.t}`, '5,9'));
    if (!(Math.abs(r0.q - r1.q) <= 1e-10)) fail('J5', where('zoom3', 'end', 'ledger quantities', `${r0.q} vs ${r1.q}`, 'within 1e-10'));
  }
  const lh = ledgerHex(), lw = lc(p.ledger);
  if (lh !== lw) {
    let i = 0; while (i < lh.length && lh[i] === lw[i]) i++;
    fail('J5', where('zoom3', 'end', `ledger byte ${i >> 1}`, lh.slice(i & ~1, (i & ~1) + 8), lw.slice(i & ~1, (i & ~1) + 8)));
  }
}

// ---- Y1: exact3 --------------------------------------------------------
{
  X.x3_init();
  for (let k = 1; k <= 7; k++) {
    X.x3_step();
    const p = pins.exact3[k - 1];
    const norm = BigInt.asIntN(64, X.x3_norm());
    if (norm !== (1n << BigInt(8 * k))) fail('Y1', where('exact3', k, 'norm vs 2^(8t)', norm, 1n << BigInt(8 * k)));
    if (norm !== BigInt(p.norm)) fail('Y1', where('exact3', k, 'norm vs pin', norm, p.norm));
    if (X.x3_t() !== k || p.t !== k) fail('Y1', where('exact3', k, 'x3_t', X.x3_t(), k));
    eqHex('Y1', 'exact3', k, 'digest', hex64(X.x3_digest()), p.digest);
  }
}

// ---- Y2: the tie -------------------------------------------------------
let tieCount = 0;
{
  X.w3_init();
  for (let k = 0; k < 7; k++) X.w3_frame(1);
  X.x3_init();
  for (let k = 0; k < 7; k++) X.x3_step();
  const d = dv();
  const SCALE = 2 ** 28;
  outer:
  for (let z = 0; z < 32; z++) for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const fo = CELLS3 + 32 * ((x + 16) + 64 * ((y + 16) + 64 * (z + 16)));
    const xo = XC3 + 16 * (x + 32 * (y + 32 * z));
    for (let c = 0; c < 4; c++) {
      const f = d.getFloat64(fo + 8 * c, true) * SCALE;
      const i = d.getInt32(xo + 4 * c, true);
      tieCount++;
      if (f !== i) { fail('Y2', `site=(${x},${y},${z}) comp=${c} float*2^28=${f} int=${i}`); break outer; }
    }
  }
  if (!('Y2' in fails) && tieCount !== 131072) fail('Y2', `compared ${tieCount}, want 131072`);
}

// ---- J7 ----------------------------------------------------------------
if (importCount !== 0) fail('J7', `module declares ${importCount} imports`);
const pagesAfter = mem.buffer.byteLength / 65536;
if (pagesBefore !== 1784 || pagesAfter !== 1784) fail('J7', `memory pages before=${pagesBefore} after=${pagesAfter}, want 1784 (480 through S1; SPEC_S2 fixes 482; SPEC_S1X fixes 525; SPEC_TS fixes 910; SPEC_S1X_AMEND7 fixes 950; SPEC_S1X_AMEND8 fixes 1784)`);

// ---- report ------------------------------------------------------------
const notes = {
  J4: `fine/coarse m2 at frame 13: ${coarse.ratios.map((r) => r.toFixed(4)).join(', ')}`,
  J7: `imports=${importCount} pages=${pagesBefore}->${pagesAfter}; S0 gate.mjs 9 of 9 is run separately`,
  Y2: `${tieCount} values compared`,
};
let pass = 0;
const NAMES = { J1: 'bits', J2: 'conservation', J3: 'derived table', J4: 'fine meets coarse', J5: 'acuity', J6: 'one holon', J7: 'regime', Y1: 'exact', Y2: 'tie' };
for (const g of GATES) {
  const label = `${g} ${NAMES[g]}:`;
  if (g in fails) console.log(`${label} FAIL (${fails[g]})`);
  else { pass++; console.log(`${label} PASS${notes[g] ? '  (' + notes[g] + ')' : ''}`); }
}
console.log('Y3 device: run gpu/check.mjs on gpu/exact3.html');
console.log(`S1 kernel gates: ${pass}/${GATES.length}`);

// ---- J8 cost, reported -------------------------------------------------
{
  const best = (budget) => {
    let b = Infinity;
    for (let r = 0; r < 5; r++) {
      X.w3_init();
      if (budget) X.w3_set_budget(1, 262144);
      const t0 = performance.now();
      for (let k = 0; k < 13; k++) X.w3_frame(1);
      b = Math.min(b, (performance.now() - t0) * 1000 / 13);
    }
    return b;
  };
  const full = best(false), steponly = best(true);
  console.log(`J8 cost: wasm_bytes=${bytes.length} us_per_w3_frame1=${full.toFixed(1)} (straight3, best of 5) us_per_w3_frame1_marks_suppressed=${steponly.toFixed(1)} (w3_set_budget(1, 262144))`);
}
process.exit(pass === GATES.length ? 0 : 1);
