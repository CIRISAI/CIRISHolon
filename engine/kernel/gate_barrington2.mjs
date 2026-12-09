// Tier B2 WebAssembly kernel gate harness (G0, P-G0, P-G3, P-G6) for BARRINGTON-2.
// Stake: conformance/omega/BARRINGTON2_STAKE.md (FROZEN ac950742).
// Usage: node engine/kernel/gate_barrington2.mjs <pins.json> [path/to/b2.wasm]

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pinsPath = process.argv[2];
if (!pinsPath) {
  console.error('usage: node gate_barrington2.mjs <pins.json> [b2.wasm]');
  process.exit(2);
}
const wasmPath = process.argv[3] ?? join(here, 'b2', 'b2.wasm');
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const wasmBytes = readFileSync(wasmPath);

// Instantiate with empty imports (SPEC §1)
const mod = new WebAssembly.Module(wasmBytes);
const importCount = WebAssembly.Module.imports(mod).length;
if (importCount !== 0) {
  console.error(`G0 FAIL: expected 0 imports, got ${importCount}`);
  process.exit(1);
}
const inst = await WebAssembly.instantiate(mod, {});
const X = inst.exports;
const mem = X.memory;
const dv = () => new DataView(mem.buffer);

const M64 = (1n << 64n) - 1n;
const FNV_PRIME = 0x100000001b3n;
const FNV_OFF = 0xcbf29ce484222325n;
const hex64 = (v) => BigInt.asUintN(64, v).toString(16).padStart(16, '0');

function fnvUpdateU64LE(h, v64) {
  let x = BigInt.asUintN(64, v64);
  for (let i = 0; i < 8; i++) {
    const b = x & 0xffn;
    h = ((h ^ b) * FNV_PRIME) & M64;
    x >>= 8n;
  }
  return h;
}

// Memory addresses matching 85_barrington2.wat
const MX2_T7 = 0x03300;
const MX4_OUT = 0x04000;
const SC_OUT0 = 0x10000;
const SC_OUT1 = 0x10200;
const SC_OUT2 = 0x10400;
const TAPE = 0x20000;
const MX4F_OUT = 0x44000;

// Compile BARRINGTON-1 nand_tree(d, 0) to static gate tape (exact match to compile_nand_tape)
const PARTS = { id: 0, a: 1, ai: 2, x: 3, xi: 4, y: 5, yi: 6, c: 7, ci: 8 };
function invFrame(f) {
  const pairs = [[1, 2], [3, 4], [5, 6], [7, 8]];
  if (f === 0) return 0;
  for (const [u, v] of pairs) {
    if (f === u) return v;
    if (f === v) return u;
  }
  throw new Error(`no inv for ${f}`);
}
function invProg(p) {
  return [...p].reverse().map((ins) =>
    ins.kind === 'F'
      ? { kind: 'F', f: invFrame(ins.f) }
      : { kind: 'P', bit: ins.bit, f1: invFrame(ins.f1), f0: invFrame(ins.f0) }
  );
}
function andProg(p, q) {
  const pa = [{ kind: 'F', f: PARTS.yi }, ...p, { kind: 'F', f: PARTS.y }];
  const qb = [{ kind: 'F', f: PARTS.x }, { kind: 'F', f: PARTS.yi }, ...q, { kind: 'F', f: PARTS.y }, { kind: 'F', f: PARTS.xi }];
  return [...pa, ...qb, ...invProg(pa), ...invProg(qb)];
}
function notProg(p) {
  return [{ kind: 'F', f: PARTS.a }, ...p, { kind: 'F', f: PARTS.ci }, { kind: 'F', f: PARTS.ai }];
}
function nandTree(d, lo) {
  if (d === 0) return [{ kind: 'P', bit: lo, f1: PARTS.c, f0: PARTS.id }];
  const h = 1 << (d - 1);
  return notProg(andProg(nandTree(d - 1, lo), nandTree(d - 1, lo + h)));
}
function writeTape(d) {
  const prog = nandTree(d, 0);
  const ops = [{ op: 0, q0: 0, q1: 0, param: PARTS.y }];
  for (let i = prog.length - 1; i >= 0; i--) {
    const ins = prog[i];
    if (ins.kind === 'F') {
      ops.push({ op: 0, q0: 0, q1: 0, param: ins.f });
    } else {
      ops.push({ op: 1, q0: ins.bit + 1, q1: 0, param: ins.f1 === PARTS.c ? 0 : 1 });
    }
  }
  ops.push({ op: 0, q0: 0, q1: 0, param: PARTS.yi });
  const dview = dv();
  for (let i = 0; i < ops.length; i++) {
    const off = TAPE + i * 16;
    dview.setInt32(off + 0, ops[i].op, true);
    dview.setInt32(off + 4, ops[i].q0, true);
    dview.setInt32(off + 8, ops[i].q1, true);
    dview.setInt32(off + 12, ops[i].param, true);
  }
  return ops.length;
}

// ---- Compute all Tier B2 WASM digests ----
const got = {};
const exactWhich = [
  ['wc_e', 0],
  ['wci_e', 1],
  ['wa_e', 2],
  ['wy_e', 3],
  ['wx_e', 4],
  ['p1_wa_e', 5],
  ['p3_wc_e', 6],
];
for (const [k, w] of exactWhich) {
  X.b2_build_w_exact(w);
  got[k] = hex64(X.b2_mx4_digest(32, MX4_OUT));
}

X.b2_build_w_exact(2); // Wa
X.b2_mx4_makhlin(MX4_OUT, 0);
got.g1_wa_e = hex64(X.b2_sc_digest(32, SC_OUT0));
got.g2_wa_e = hex64(X.b2_sc_digest(32, SC_OUT1));

X.b2_build_w_exact(7); // SWAP
X.b2_mx4_makhlin(MX4_OUT, 0);
got.g1_swap_e = hex64(X.b2_sc_digest(32, SC_OUT0));
got.g2_swap_e = hex64(X.b2_sc_digest(32, SC_OUT1));

// P-G6 in WASM: drop det on SWAP -> (+1, +3)
X.b2_mx4_makhlin(MX4_OUT, 1);
const swapBadG1 = dv().getBigInt64(SC_OUT0 + 8, true);
const swapBadG2 = dv().getBigInt64(SC_OUT1 + 8, true);
const pg6WasmOk = dv().getInt32(SC_OUT0, true) === 0 && swapBadG1 === 1n && dv().getInt32(SC_OUT1, true) === 0 && swapBadG2 === 3n;

const denseFlag = X.b2_w_word_check();
got.su2_dense = String(denseFlag);
got.tr_w_e = hex64(X.b2_sc_digest(32, SC_OUT2));
got.comm_w_e = hex64(X.b2_mx2_digest(32, MX2_T7));

// Arm E C4 depth 2 + G5 + depth 3
X.b2_sve_setup_tables();
const len2 = writeTape(2);
let h_d2 = FNV_OFF;
for (let w = 0; w < 16; w++) {
  X.b2_sve_init_basis(5, w);
  X.b2_sve_run_tape(5, len2);
  h_d2 = fnvUpdateU64LE(h_d2, X.b2_sve_digest(5));
}
got.c4_d2_e = hex64(h_d2);

X.b2_sve_init_plus(5);
X.b2_sve_run_tape(5, len2);
X.b2_sve_apply_h_ctrl(5);
got.g5_hctrl_e = hex64(X.b2_sve_digest(5));

const len3 = writeTape(3);
let h_d3 = FNV_OFF;
for (let w = 0; w < 256; w++) {
  X.b2_sve_init_basis(9, w);
  X.b2_sve_run_tape(9, len3);
  h_d3 = fnvUpdateU64LE(h_d3, X.b2_sve_digest(9));
}
got.c4_d3_e = hex64(h_d3);

// Arm S matrices & C4
X.b2_setup_tbl1_f();
const G_ALL = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
const mOfG = (g) => Math.round((Math.PI / 4) / g);
let h_ws = FNV_OFF;
for (const g of G_ALL) {
  const m = mOfG(g);
  for (const w of [0, 1, 2, 3, 4, 5]) {
    X.b2_build_w_f64(w, g, m);
    h_ws = fnvUpdateU64LE(h_ws, X.b2_digest(MX4F_OUT, 256));
  }
}
got.arm_s_mats = hex64(h_ws);

const G_C4 = [0.01, 0.02, 0.05];
writeTape(2);
let h_c4s = FNV_OFF;
for (const g of G_C4) {
  const m = mOfG(g);
  X.b2_build_w_f64(2, g, m); // populates TBL2_F = [Wc, Wci]
  for (let w = 0; w < 16; w++) {
    X.b2_svf_init_basis(5, w);
    X.b2_svf_run_tape(5, len2);
    h_c4s = fnvUpdateU64LE(h_c4s, X.b2_svf_digest(5));
  }
  X.b2_svf_init_plus(5);
  X.b2_svf_run_tape(5, len2);
  X.b2_svf_apply_h_ctrl(5);
  h_c4s = fnvUpdateU64LE(h_c4s, X.b2_svf_digest(5));
}
got.arm_s_c4 = hex64(h_c4s);

// ---- Compare G0 bit for bit ----
let g0Fails = 0;
const keys = Object.keys(pins).sort();
for (const k of keys) {
  const ok = got[k] === pins[k];
  if (!ok) g0Fails++;
  console.log(`G0 [${k.padEnd(11)}] wasm=${got[k]} ref=${pins[k]} ${ok ? 'EXACT' : 'DIFF'}`);
}
const g0Ok = g0Fails === 0;
console.log(`G0 Tier B2 WASM vs Rust referee (${keys.length} digests, 0 imports): ${g0Ok ? 'GREEN (0 differing bits)' : `RED (${g0Fails} mismatches)`}`);

// ---- P-G0: 1-bit flip in exported W(a) buffer ----
X.b2_build_w_exact(2);
const u8 = new Uint8Array(mem.buffer);
u8[MX4_OUT + 8] ^= 0x01;
const flippedDigest = hex64(X.b2_mx4_digest(32, MX4_OUT));
const pg0Convicted = flippedDigest !== pins.wa_e;
console.log(`P-G0 (1-bit flip in W(a)): flipped=${flippedDigest} vs ref=${pins.wa_e} -> ${pg0Convicted ? 'CONVICTED' : 'FAILED'}`);

// ---- P-G3: checked i64 overflow traps in WASM ----
let addTrapped = false;
try { X.b2_checked_add(0x7fffffffffffffffn, 1n); } catch (e) { addTrapped = e instanceof WebAssembly.RuntimeError; }
let mulTrapped = false;
try { X.b2_checked_mul(1n << 32n, 1n << 32n); } catch (e) { mulTrapped = e instanceof WebAssembly.RuntimeError; }
const pg3WasmConvicted = addTrapped && mulTrapped;
console.log(`P-G3 WASM (i64 overflow traps): add=${addTrapped} mul=${mulTrapped} -> ${pg3WasmConvicted ? 'CONVICTED' : 'FAILED'}`);
console.log(`P-G6 WASM (dropped det on SWAP): (G1,G2)=(${swapBadG1},${swapBadG2}) -> ${pg6WasmOk ? 'CONVICTED' : 'FAILED'}`);

if (!(g0Ok && pg0Convicted && pg3WasmConvicted && pg6WasmOk)) {
  process.exit(1);
}
