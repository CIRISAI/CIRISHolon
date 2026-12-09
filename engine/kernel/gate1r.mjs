// The S1R kernel gates (SPEC_S1R.md section 7). usage: node gate1r.mjs [kernel.wasm] [pins1r.json] [--json]
// R1..R6 run here; R7 (bytes, microseconds per beat) is reported. Earlier tiers' gates are run separately.
// --json (or env GATE1R_JSON=1) prints {R1:bool,...} as the last line.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const JSON_OUT = argv.includes('--json') || !!process.env.GATE1R_JSON;
const pos = argv.filter((a) => !a.startsWith('--'));
const wasmPath = pos[0] ?? join(here, 'kernel.wasm');
const pinsPath = pos[1] ?? join(here, 'pins1r.json');
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const bytes = readFileSync(wasmPath);

const GATES = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6'];
const fails = {};
const info = {};
const fail = (g, msg) => { if (!(g in fails)) fails[g] = msg; };

// ---- helpers -----------------------------------------------------------
const u64 = (v) => BigInt.asUintN(64, BigInt(v));
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));
// a pinned "0x..." (or bare hex, any case, or a number) as a BigInt
const big = (s) => {
  if (typeof s === 'number' || typeof s === 'bigint') return BigInt(s);
  const t = String(s).trim();
  return /^0x/i.test(t) ? BigInt('0x' + t.slice(2)) : BigInt('0x' + t);
};
const stripHex = (s) => String(s).trim().replace(/^0x/i, '').toLowerCase();
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const toHex = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('hex');
const where = (script, call, field, got, want) => `script=${script} call=${call} field=${field} got=${got} want=${want}`;
// compare a kernel u64 (BigInt) or f64 (number) with a pinned hex string
function eqBits(g, script, call, field, got, want) {
  const gb = typeof got === 'number' ? f64bits(got) : u64(got);
  let wb;
  try { wb = u64(big(want)); } catch { fail(g, where(script, call, field, hex64(gb), `unparsable ${want}`)); return false; }
  if (gb !== wb) { fail(g, where(script, call, field, hex64(gb), hex64(wb))); return false; }
  return true;
}

// ---- instantiate: empty imports; with imports present (R6 red), a dummy object ----
let module, inst;
try {
  module = new WebAssembly.Module(bytes);
  const imps = WebAssembly.Module.imports(module);
  const io = {};
  for (const im of imps) {
    io[im.module] ??= {};
    if (im.kind === 'function') io[im.module][im.name] = () => 0;
    else if (im.kind === 'memory') io[im.module][im.name] = new WebAssembly.Memory({ initial: 5788, maximum: 5788 });
    else if (im.kind === 'global') io[im.module][im.name] = 0;
    else if (im.kind === 'table') io[im.module][im.name] = new WebAssembly.Table({ initial: 1, element: 'anyfunc' });
  }
  inst = new WebAssembly.Instance(module, io);
} catch (e) {
  console.log(`R6 regime: FAIL cannot instantiate: ${e.message}`);
  for (const g of GATES) if (g !== 'R6') console.log(`${g}: FAIL not run (no instance)`);
  console.log(`S1R: 0 of 6 gates green`);
  if (JSON_OUT) console.log(JSON.stringify(Object.fromEntries(GATES.map((g) => [g, false]))));
  process.exit(1);
}
const X = inst.exports;
const mem = X.memory;
const importCount = WebAssembly.Module.imports(module).length;
const pages = mem.buffer.byteLength / 65536;

// ---- memory map (SPEC_S1R section 3; SPEC.md section 6) -----------------
const HEAD1R = 0x1E90000, TABLE1R = 0x1E90100;
const LEDGER = 0x10000, HDR_LEDGER_COUNT = 60;
const dv = () => new DataView(mem.buffer);
const u8 = (off, n) => new Uint8Array(mem.buffer, off, n);
const markCount = () => dv().getInt32(HEAD1R + 20, true);
const ledgerCount = () => dv().getInt32(HDR_LEDGER_COUNT, true);
const ledgerHex = () => toHex(u8(LEDGER, ledgerCount() * 32));

const T_LIST = [128, 256, 512], PLACES = [0, 5, 10, 15];
const wordRes = {};   // `${T},${place}` -> {p, digest, norm}
const stillRes = {};  // place -> p
const unreadRes = {}; // place -> {p, digest, norm}
let usPerBeat = null;

function runScript(name, gates, fn) {
  try { fn(); } catch (e) { for (const g of gates) fail(g, `script=${name} threw: ${e.message}`); }
}
function init(T, place, flags, name) {
  const r = X.r1_init(T, place, flags);
  if (r !== 1) throw new Error(`r1_init(${T},${place},${flags}) returned ${r}`);
}
const find = (arr, pred, what) => {
  const e = arr?.find(pred);
  if (!e) throw new Error(`pins1r.json has no ${what}`);
  return e;
};

// ---- the table (R1) ------------------------------------------------------
runScript('table1r', ['R1'], () => {
  const d = dv();
  const want = pins.table1r.bits;
  if (want.length !== 32) fail('R1', `pins table1r.bits has ${want.length} entries, want 32`);
  for (let i = 0; i < 32; i++) {
    const got = d.getBigUint64(TABLE1R + 8 * i, true);
    if (i < want.length && got !== u64(big(want[i]))) {
      fail('R1', where('table1r', 'init', `G[${i >> 4}][${i & 15}]`, hex64(got), hex64(u64(big(want[i])))));
      break;
    }
  }
});

// ---- word ------------------------------------------------------------------
for (const T of T_LIST) for (const place of PLACES) {
  const sc = `word(${T},${place})`;
  runScript(sc, ['R1', 'R2', 'R3', 'R4'], () => {
    init(T, place, 0);
    const t0 = performance.now();
    X.r1_frame(T);
    const dt = performance.now() - t0;
    if (T === 512 && place === 0) usPerBeat = (dt * 1000) / 512;
    const r = { p: X.r1_p(), digest: BigInt(X.r1_digest()), norm: X.r1_norm_max() };
    wordRes[`${T},${place}`] = r;
    const pin = find(pins.word, (e) => e.T === T && e.place === place, sc);
    eqBits('R1', sc, 1, 'p', r.p, pin.p);
    eqBits('R1', sc, 1, 'digest', r.digest, pin.digest);
    if (pin.norm_max !== undefined) eqBits('R1', sc, 1, 'norm_max', r.norm, pin.norm_max);
  });
}

// ---- still -------------------------------------------------------------------
for (const place of [0, 15]) {
  const sc = `still(${place})`;
  runScript(sc, ['R1', 'R3'], () => {
    init(128, place, 1);
    X.r1_frame(128);
    stillRes[place] = X.r1_p();
    const pin = find(pins.still, (e) => e.place === place, sc);
    eqBits('R1', sc, 1, 'p', stillRes[place], pin.p);
  });
}

// ---- unread --------------------------------------------------------------------
for (const place of PLACES) {
  const sc = `unread(${place})`;
  runScript(sc, ['R1', 'R4'], () => {
    init(512, place, 2);
    X.r1_frame(512);
    const r = { p: X.r1_p(), digest: BigInt(X.r1_digest()), norm: X.r1_norm_max() };
    unreadRes[place] = r;
    const pin = find(pins.unread, (e) => e.place === place, sc);
    eqBits('R1', sc, 1, 'p', r.p, pin.p);
    eqBits('R1', sc, 1, 'digest', r.digest, pin.digest);
    if (pin.norm_max !== undefined) eqBits('R1', sc, 1, 'norm_max', r.norm, pin.norm_max);
  });
}

// ---- zoom1r ----------------------------------------------------------------------
let zoomRows = null, zoomFinal = null;
runScript('zoom1r', ['R1', 'R5'], () => {
  const z = pins.zoom1r;
  init(128, 5, 0);
  const calls = [
    () => X.r1_frame(40),
    () => { X.r1_set_view(4); return X.r1_frame(40); },
    () => { X.r1_set_view(1); return X.r1_frame(48); },
  ];
  calls.forEach((c, k) => {
    const ret = c();
    const pc = z.calls[k];
    const sc = 'zoom1r';
    eqBits('R1', sc, k + 1, 'p', X.r1_p(), pc.p);
    eqBits('R1', sc, k + 1, 'marks_digest', BigInt(X.r1_marks_digest()), pc.marks);
    const cnt = markCount();
    if (cnt !== Number(pc.count)) fail('R1', where(sc, k + 1, 'count', cnt, pc.count));
    if (ret !== cnt) fail('R1', where(sc, k + 1, 'r1_frame return', ret, cnt));
    if (pc.t !== undefined && BigInt(X.r1_t()) !== BigInt(pc.t)) fail('R1', where(sc, k + 1, 't', X.r1_t(), pc.t));
  });
  // the ledger, read from the kernel's memory
  const n = ledgerCount();
  const d = dv();
  zoomRows = [];
  for (let i = 0; i < n; i++) {
    zoomRows.push({
      t: d.getBigInt64(LEDGER + 32 * i, true), tier: d.getInt32(LEDGER + 32 * i + 8, true),
      dir: d.getInt32(LEDGER + 32 * i + 12, true),
    });
  }
  const lh = ledgerHex(), lw = stripHex(z.ledger);
  if (lh !== lw) {
    let i = 0; while (i < Math.min(lh.length, lw.length) && lh[i] === lw[i]) i++;
    fail('R1', where('zoom1r', 'end', `ledger byte ${i >> 1}`, `len ${lh.length / 2}`, `len ${lw.length / 2}`));
  }
  zoomFinal = BigInt(X.r1_digest());
  eqBits('R1', 'zoom1r', 'end', 'final digest', zoomFinal, z.digest);
});

// ---- refuse ----------------------------------------------------------------------
let refuseOk = null;
runScript('refuse', ['R1', 'R5'], () => {
  init(128, 5, 0);
  X.r1_frame(128);
  const t0 = BigInt(X.r1_t()), p0 = f64bits(X.r1_p()), d0 = BigInt(X.r1_digest());
  const rets = [X.r1_init(100, 5, 0), X.r1_init(128, 16, 0), X.r1_init(128, 5, 4)];
  const t1 = BigInt(X.r1_t()), p1 = f64bits(X.r1_p()), d1 = BigInt(X.r1_digest());
  refuseOk = { rets, same: t0 === t1 && p0 === p1 && d0 === d1, t0, p0, d0 };
  const pr = pins.refuse;
  eqBits('R1', 'refuse', 1, 'p', X.r1_p(), pr.p);
  eqBits('R1', 'refuse', 1, 'digest', d1, pr.digest);
  if (pr.t !== undefined && t1 !== BigInt(pr.t)) fail('R1', where('refuse', 1, 't', t1, pr.t));
});

// ---- R2 thirds (from the KERNEL's word values) -----------------------------------------
const P = (T, pl) => wordRes[`${T},${pl}`]?.p;
let D15 = NaN;
runScript('R2', ['R2'], () => {
  const Dt = (T, pl) => T * (P(T, pl) - P(T, 0));
  const D = (pl) => 2 * Dt(512, pl) - Dt(256, pl);
  D15 = D(15);
  const f5 = D(5) / D15, f10 = D(10) / D15;
  info.R2 = `D(15)=${D15.toExponential(6)} D(5)/D(15)=${f5.toFixed(6)} (1/3, off ${(100 * rel(f5, 1 / 3)).toFixed(4)}%) ` +
    `D(10)/D(15)=${f10.toFixed(6)} (2/3, off ${(100 * rel(f10, 2 / 3)).toFixed(4)}%)`;
  if (!(Math.abs(D15) > 0.01)) fail('R2', `|D(15)|=${Math.abs(D15)} <= 0.01`);
  if (!(rel(f5, 1 / 3) <= 0.002)) fail('R2', `D(5)/D(15)=${f5} not within 0.2% of 1/3`);
  if (!(rel(f10, 2 / 3) <= 0.002)) fail('R2', `D(10)/D(15)=${f10} not within 0.2% of 2/3`);
});

// ---- R3 ----------------------------------------------------------------------------------
runScript('R3', ['R3'], () => {
  const dp = Math.abs(stillRes[15] - stillRes[0]);
  info.R3 = `still |P(15)-P(0)|=${dp.toExponential(3)}; word |D(15)|=${Math.abs(D15).toExponential(3)}`;
  if (!(dp < 1e-12)) fail('R3', `still |P(15)-P(0)|=${dp} >= 1e-12`);
  if (!(Math.abs(D15) > 0.01)) fail('R3', `word |D(15)|=${Math.abs(D15)} <= 0.01`);
});

// ---- R4 ----------------------------------------------------------------------------------
runScript('R4', ['R4'], () => {
  const ds = PLACES.map((pl) => unreadRes[pl].digest);
  let worst = 0;
  for (const pl of PLACES) worst = Math.max(worst, Math.abs(unreadRes[pl].norm - 1));
  const w = wordRes['512,15'].norm;
  info.R4 = `unread digests ${ds.every((d) => d === ds[0]) ? 'equal' : 'DIFFER'}; max|norm-1|=${worst.toExponential(3)}; word(512,15) norm_max-1=${(w - 1).toExponential(3)}`;
  if (!ds.every((d) => d === ds[0])) fail('R4', `unread digests differ: ${ds.map(hex64).join(' ')}`);
  for (const pl of PLACES) {
    if (!(Math.abs(unreadRes[pl].norm - 1) < 1e-10)) fail('R4', `unread(${pl}) |norm_max-1|=${Math.abs(unreadRes[pl].norm - 1)}`);
  }
  if (!(w <= 1 + 1e-10)) fail('R4', `word(512,15) norm_max=${w} > 1+1e-10`);
});

// ---- R5 ----------------------------------------------------------------------------------
runScript('R5', ['R5'], () => {
  const rows = zoomRows;
  if (rows.length !== 2) fail('R5', `ledger_count=${rows.length}, want 2`);
  else {
    const [a, b] = rows;
    if (!(a.t === 40n && a.tier === 16 && a.dir === 1)) fail('R5', `ledger row 0 = (t ${a.t}, tier ${a.tier}, dir ${a.dir}), want (40,16,1)`);
    if (!(b.t === 80n && b.tier === 16 && b.dir === 2)) fail('R5', `ledger row 1 = (t ${b.t}, tier ${b.tier}, dir ${b.dir}), want (80,16,2)`);
  }
  const w = wordRes['128,5'];
  if (!w || zoomFinal !== w.digest) fail('R5', `zoom final digest ${zoomFinal === null ? 'n/a' : hex64(zoomFinal)} != word(128,5) digest ${w ? hex64(w.digest) : 'n/a'}`);
  if (!refuseOk) fail('R5', 'refuse did not run');
  else {
    if (!refuseOk.rets.every((r) => r === 0)) fail('R5', `refused r1_init returned ${refuseOk.rets.join(',')}, want 0,0,0`);
    if (!refuseOk.same) fail('R5', 'a refused r1_init changed r1_t, r1_p or r1_digest');
  }
  info.R5 = `ledger rows ${rows.length}; refuse returns ${refuseOk?.rets.join(',')}`;
});

// ---- R6 ----------------------------------------------------------------------------------
if (importCount !== 0) fail('R6', `module has ${importCount} import(s)`);
if (pages !== 5788) fail('R6', `memory is ${pages} pages, want 5788`);
info.R6 = `imports=${importCount}, pages=${pages}; earlier tiers' gates (gate.mjs, gate3.mjs, ...) are run separately`;

// ---- report ----------------------------------------------------------------------------
const NAMES = { R1: 'bits', R2: 'thirds', R3: 'no change, no offset', R4: 'the turn is a turn', R5: 'closure', R6: 'regime' };
let green = 0;
const result = {};
for (const g of GATES) {
  const ok = !(g in fails);
  result[g] = ok;
  if (ok) green++;
  console.log(`${g} ${NAMES[g]}: ${ok ? 'PASS' : 'FAIL'} ${ok ? (info[g] ?? '') : fails[g]}`);
}
console.log(`R7 cost (reported): wasm ${bytes.length} bytes; ${usPerBeat === null ? 'n/a' : usPerBeat.toFixed(1)} us per beat (word(512,0))`);
console.log(`S1R: ${green} of 6 gates green`);
if (JSON_OUT) console.log(JSON.stringify(result));
process.exit(green === 6 ? 0 : 1);
