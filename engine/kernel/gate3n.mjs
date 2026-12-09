// The S3 kernel gates. usage: node gate3n.mjs [path/to/kernel.wasm]
// N1..N7 run here (N2 kernel half); N2's referee half and S0/S1/S2 gates are run separately; N8 is reported.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(here, 'kernel.wasm');
const pins = JSON.parse(readFileSync(join(here, 'pins3n.json'), 'utf8'));
const bytes = readFileSync(wasmPath);

const GATES = ['N1', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7'];
const NAMES = { N1: 'bits', N2: 'the declared table', N3: 'the sum rule', N4: 'the fence',
                N5: 'the ledger', N6: 'declared, and one holon', N7: 'regime' };
const fails = {};
const fail = (g, msg) => { if (!(g in fails)) fails[g] = msg; };

// ---- helpers -----------------------------------------------------------
const u64 = (v) => BigInt.asUintN(64, v);
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));
const lc = (s) => String(s).toLowerCase();
const toHex = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('hex');
const where = (script, call, field, got, want) =>
  `script=${script} call=${call} field=${field} got=${got} want=${want}`;
function eqHex(g, script, call, field, got, want) {
  if (lc(got) !== lc(want)) { fail(g, where(script, call, field, got, want)); return false; }
  return true;
}
function eqNum(g, script, call, field, got, want) {
  if (got !== want) { fail(g, where(script, call, field, got, want)); return false; }
  return true;
}

// ---- instantiate with an EMPTY import object ---------------------------
let module, inst;
try {
  module = new WebAssembly.Module(bytes);
  inst = await WebAssembly.instantiate(module, {});
} catch (e) {
  console.log(`N7 regime: FAIL (instantiate with empty imports: ${e.message})`);
  for (const g of GATES) if (g !== 'N7') console.log(`${g} ${NAMES[g]}: FAIL (not run, no instance)`);
  console.log(`S3 kernel gates: 0/${GATES.length}`);
  process.exit(1);
}
const X = inst.exports;
const mem = X.memory;
const importCount = WebAssembly.Module.imports(module).length;
const pagesBefore = mem.buffer.byteLength / 65536;

// ---- memory map (SPEC_S3 section 2) ------------------------------------
const NUC3 = 0x1E20000, NUC3_BYTES = 384;
const MARKS3N = 0x1E20400, REC = 52, TAG_OFF = 44, FLAGS_OFF = 50;
const LEDGER = 0x10000;
const HDR_LEDGER_COUNT = 60, HDR_MARK_COUNT3N = 264;
const dv = () => new DataView(mem.buffer);
const u8 = (off, n) => new Uint8Array(mem.buffer, off, n);
const markCount = () => dv().getInt32(HDR_MARK_COUNT3N, true);
const ledgerCount = () => dv().getInt32(HDR_LEDGER_COUNT, true);
const ledgerHex = () => toHex(u8(LEDGER, ledgerCount() * 32));
const ledgerRow = (i) => {
  const d = dv(), o = LEDGER + 32 * i;
  return { t: d.getBigInt64(o, true), tier: d.getInt32(o + 8, true), dir: d.getInt32(o + 12, true),
           q: d.getFloat64(o + 16, true), price: d.getFloat64(o + 24, true) };
};

// ---- N2 (kernel half): the table bytes hash, read right after instantiation
{
  const M = (1n << 64n) - 1n, PRIME = 0x100000001b3n;
  let h = 0xcbf29ce484222325n;
  const b = u8(NUC3, NUC3_BYTES);
  for (let i = 0; i < NUC3_BYTES; i++) h = ((h ^ BigInt(b[i])) * PRIME) & M;
  eqHex('N2', 'table', '-', 'fnv(NUC3, 384 bytes)', hex64(h), pins.table_fnv);
  const d = dv();
  const count = d.getInt32(NUC3, true);
  if (count !== 10) fail('N2', `table count=${count}, want 10`);
  for (let k = 0; k < 10; k++) {
    const fl = d.getInt32(NUC3 + 64 + 32 * k + 12, true);
    if (fl !== 1) { fail('N2', `row ${k} flags=${fl}, want 1`); break; }
  }
}

// ---- N6: after every n_frame ---------------------------------------------
function checkN6(script, call) {
  const carried = X.n_z() !== -1;
  const n = markCount();
  if (!carried) {
    if (n !== 0) fail('N6', where(script, call, 'mark count with no nucleus', n, 0));
    return;
  }
  if (n !== 1) { fail('N6', where(script, call, 'mark count while carrying', n, 1)); return; }
  const d = dv();
  const tag = d.getUint32(MARKS3N + TAG_OFF, true);
  const fl = d.getUint8(MARKS3N + FLAGS_OFF);
  if (tag !== 1) fail('N6', where(script, call, 'tag', tag, 1));
  if (fl !== 7) fail('N6', where(script, call, 'flags', fl, 7));
}

// ---- all3n: N1, N3, N5, N6 ----------------------------------------------
{
  const sc = 'all3n';
  const rows = [];
  for (let k = 0; k < 10; k++) {
    const d = dv();
    rows.push({ z: d.getInt32(NUC3 + 64 + 32 * k, true), a: d.getInt32(NUC3 + 64 + 32 * k + 4, true) });
  }
  if (pins.all3n.length !== 10) fail('N1', `pins.all3n has ${pins.all3n.length} entries, want 10`);
  X.n_init();
  const got = [];
  for (let k = 0; k < pins.all3n.length; k++) {
    const p = pins.all3n[k];
    const c = k + 1;
    const ret = X.n_assemble(p.z, p.a);
    const fr = X.n_frame(1);
    const g = {
      assemble: ret, z: X.n_z(), a: X.n_a(), spin2: X.n_spin2(),
      mass: f64hex(X.n_mass()), radius: f64hex(X.n_radius()),
      binding: f64hex(X.n_binding()), bpn: f64hex(X.n_binding_per_nucleon()),
      refusals: X.n_refusals(), marks: hex64(X.n_marks_digest()), count: markCount(),
      bindingV: X.n_binding(), bpnV: X.n_binding_per_nucleon(),
    };
    got.push(g);
    eqNum('N1', sc, c, 'assemble return', g.assemble, p.assemble);
    eqNum('N1', sc, c, 'n_z', g.z, p.z);
    eqNum('N1', sc, c, 'n_a', g.a, p.a);
    eqNum('N1', sc, c, 'n_spin2', g.spin2, p.spin2);
    eqHex('N1', sc, c, 'n_mass', g.mass, p.mass);
    eqHex('N1', sc, c, 'n_radius', g.radius, p.radius);
    eqHex('N1', sc, c, 'n_binding', g.binding, p.binding);
    eqHex('N1', sc, c, 'n_binding_per_nucleon', g.bpn, p.bpn);
    eqNum('N1', sc, c, 'n_refusals', g.refusals, p.refusals);
    eqHex('N1', sc, c, 'marks digest', g.marks, p.marks);
    eqNum('N1', sc, c, 'mark count', g.count, p.count);
    eqNum('N1', sc, c, 'n_frame return', fr, g.count);
    eqNum('N1', sc, c, 'n_t', Number(X.n_t()), c);
    if (rows[k] && (rows[k].z !== p.z || rows[k].a !== p.a)) fail('N1', where(sc, c, 'pin (z,a) vs table row', `${p.z},${p.a}`, `${rows[k].z},${rows[k].a}`));
    checkN6(sc, c);
  }
  // N3: the sum rule, from the kernel's getters
  if (got.length === 10) {
    if (got[0].binding !== f64hex(0.0)) fail('N3', where(sc, 1, 'hydrogen binding bits', got[0].binding, f64hex(0.0)));
    const byZA = (z, a) => got.find((g) => g.z === z && g.a === a);
    const c12 = byZA(6, 12);
    if (!c12 || !(Math.abs(c12.bindingV - 92.1617) <= 1e-3)) fail('N3', `carbon-12 binding=${c12 && c12.bindingV}, want 92.1617 within 1e-3`);
    for (const [z, a, lo, hi] of [[2, 4, 7.07, 7.08], [6, 12, 7.67, 7.69], [8, 16, 7.97, 7.98]]) {
      const g = byZA(z, a);
      if (!g || !(g.bpnV >= lo && g.bpnV <= hi)) fail('N3', `binding per nucleon of (${z},${a}) = ${g && g.bpnV}, want [${lo}, ${hi}]`);
    }
    got.forEach((g, k) => {
      if (!(g.bpnV >= 0 && g.bpnV <= 8.1)) fail('N3', `row ${k} binding per nucleon = ${g.bpnV}, want [0, 8.1]`);
    });
  }
  // N5: the ledger
  const n = ledgerCount();
  if (n !== 10) fail('N5', where(sc, 'end', 'ledger_count', n, 10));
  else {
    for (let k = 0; k < 10; k++) {
      const r = ledgerRow(k);
      if (r.tier !== 3) fail('N5', where(sc, k + 1, 'ledger tier', r.tier, 3));
      if (r.dir !== 1) fail('N5', where(sc, k + 1, 'ledger dir', r.dir, 1));
      eqHex('N5', sc, k + 1, 'ledger quantity vs pinned binding', f64hex(r.q), pins.all3n[k].binding);
    }
  }
  const lh = ledgerHex(), lw = lc(pins.ledger);
  if (lh !== lw) {
    let i = 0; while (i < lh.length && lh[i] === lw[i]) i++;
    fail('N5', where(sc, 'end', `ledger byte ${i >> 1}`, lh.slice(i & ~1, (i & ~1) + 8), lw.slice(i & ~1, (i & ~1) + 8)));
  }
}

// ---- fence3n: N4, N6 -----------------------------------------------------
{
  const sc = 'fence3n';
  const script = [
    ['a', 2, 3], ['f', 1], ['a', 92, 238], ['a', 6, 12], ['f', 1],
    ['v', 0.01], ['f', 1], ['f', 1], ['f', 1], ['f', 1], ['f', 1],
    ['v', 0.5], ['f', 1], ['a', 1, 1], ['f', 1], ['v', 0.01], ['a', 6, 13], ['f', 1],
  ];
  const calls = script.filter((s) => s[0] !== 'v').length;
  if (calls !== 15 || pins.fence3n.length !== 15) fail('N4', `fence3n: script has ${calls} calls, pins ${pins.fence3n.length}, want 15`);
  X.n_init();
  // right after n_init: the sentinels
  const sentinels = (call) => {
    if (X.n_z() !== -1) fail('N4', where(sc, call, 'n_z sentinel', X.n_z(), -1));
    if (X.n_mass() !== 0) fail('N4', where(sc, call, 'n_mass sentinel', X.n_mass(), 0));
    if (X.n_binding_per_nucleon() !== 0) fail('N4', where(sc, call, 'n_binding_per_nucleon sentinel', X.n_binding_per_nucleon(), 0));
    if (markCount() !== 0) fail('N4', where(sc, call, 'mark count sentinel', markCount(), 0));
  };
  sentinels('init');
  let ci = 0;
  for (const st of script) {
    if (st[0] === 'v') { X.n_set_view(st[1]); continue; }
    const c = ci + 1;
    const ret = st[0] === 'a' ? X.n_assemble(st[1], st[2]) : X.n_frame(st[1]);
    const p = pins.fence3n[ci] ?? {};
    ci++;
    eqNum('N4', sc, c, 'return', ret, p.ret);
    eqNum('N4', sc, c, 'n_z', X.n_z(), p.z);
    eqNum('N4', sc, c, 'n_a', X.n_a(), p.a);
    eqNum('N4', sc, c, 'n_refusals', X.n_refusals(), p.refusals);
    eqNum('N4', sc, c, 'ledger_count', ledgerCount(), p.ledger_count);
    eqHex('N4', sc, c, 'marks digest', hex64(X.n_marks_digest()), p.marks ?? '-');
    eqNum('N4', sc, c, 'mark count', markCount(), p.count);
    if (st[0] === 'a' && st[1] === 2 && st[2] === 3) sentinels(c);
    if (st[0] === 'a' && [[2, 3], [92, 238], [6, 13]].some(([z, a]) => z === st[1] && a === st[2]) && ret !== 0)
      fail('N4', where(sc, c, `refused assemble (${st[1]},${st[2]}) return`, ret, 0));
    if (st[0] === 'f') {
      if (ret !== markCount()) fail('N4', where(sc, c, 'n_frame return vs count', ret, markCount()));
      checkN6(sc, c);
    }
  }
  if (X.n_refusals() !== 10) fail('N4', where(sc, 'end', 'n_refusals', X.n_refusals(), 10));
}

// ---- N7 ------------------------------------------------------------------
if (importCount !== 0) fail('N7', `module declares ${importCount} imports`);
const pagesAfter = mem.buffer.byteLength / 65536;
if (pagesBefore !== 1784 || pagesAfter !== 1784) fail('N7', `memory pages before=${pagesBefore} after=${pagesAfter}, want 1784`);

// ---- report ----------------------------------------------------------------
const notes = {
  N2: 'kernel half; the referee half is run by pin3n',
  N7: `imports=${importCount} pages=${pagesBefore}->${pagesAfter}; S0's, S1's and S2's gates (gate.mjs, gate3.mjs, gate2.mjs) are run separately`,
};
let pass = 0;
for (const g of GATES) {
  const label = `${g} ${NAMES[g]}:`;
  if (g in fails) console.log(`${label} FAIL (${fails[g]})`);
  else { pass++; console.log(`${label} PASS${notes[g] ? '  (' + notes[g] + ')' : ''}`); }
}
console.log(`S3 kernel gates: ${pass}/${GATES.length}`);
console.log(`N8 cost: wasm_bytes=${bytes.length}`);
process.exit(pass === GATES.length ? 0 : 1);
