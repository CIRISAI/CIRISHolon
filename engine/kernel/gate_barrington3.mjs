// Tier B3 WebAssembly kernel gate harness (G0, P-G0, P-G3) for BARRINGTON-3.
// Stake: conformance/omega/BARRINGTON3_STAKE.md (FROZEN b890ec69).
// Usage: node engine/kernel/gate_barrington3.mjs <b3_pins.json> [path/to/b3.wasm]

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pinsPath = process.argv[2];
if (!pinsPath) {
  console.error('usage: node gate_barrington3.mjs <b3_pins.json> [b3.wasm]');
  process.exit(2);
}
const wasmPath = process.argv[3] ?? join(here, 'b3', 'b3.wasm');
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const wasmBytes = readFileSync(wasmPath);

// Instantiate with empty imports (G0)
const mod = new WebAssembly.Module(wasmBytes);
const importCount = WebAssembly.Module.imports(mod).length;
if (importCount !== 0) {
  console.error(`G0 FAIL: expected 0 imports, got ${importCount}`);
  process.exit(1);
}
const inst = await WebAssembly.instantiate(mod, {});
const X = inst.exports;
const mem = X.memory;
const u8 = new Uint8Array(mem.buffer);

const M64 = (1n << 64n) - 1n;
const FNV_PRIME = 0x100000001b3n;
const FNV_OFF = 0xcbf29ce484222325n;
const hex64 = (v) => BigInt.asUintN(64, v).toString(16).padStart(16, '0');

function fnvFeedU64LE(h, v64) {
  let x = BigInt.asUintN(64, v64);
  for (let i = 0; i < 8; i++) {
    h = ((h ^ (x & 0xffn)) * FNV_PRIME) & M64;
    x >>= 8n;
  }
  return h;
}
function fnvFeedBytes(h, ptr, len) {
  for (let i = 0; i < len; i++) {
    h = ((h ^ BigInt(u8[ptr + i])) * FNV_PRIME) & M64;
  }
  return h;
}

const MX4F_OUT = 0x03000;
const SV_CUR = 0x100000;

X.b3_init_tables();

const got = {};

// 1. S1 Arm E (4 inputs)
const s1Tags = ['s1_e_00', 's1_e_01', 's1_e_10', 's1_e_11'];
for (let wa = 0; wa < 2; wa++) {
  for (let wb = 0; wb < 2; wb++) {
    X.b3_s1_e_init(wa, wb);
    for (let t = 0; t < 4; t++) X.b3_s1_e_step();
    got[s1Tags[2 * wa + wb]] = hex64(X.b3_s1_e_digest());
  }
}

// 2. S1 Arm S (combined U_rail bit patterns over G_S1 = {0.05, 0.2, 0.5})
let hS1S = FNV_OFF;
for (const g of [0.05, 0.2, 0.5]) {
  X.b3_s1_arm_s_run(g);
  hS1S = fnvFeedBytes(hS1S, MX4F_OUT, 256);
}
got.s1_arm_s = hex64(hS1S);

// 3. S1 flat-band cage (t = 1, 2, 4)
X.b3_cage_init();
X.b3_cage_step();
got.s1_cage_t1 = hex64(X.b3_cage_digest());
X.b3_cage_step();
got.s1_cage_t2 = hex64(X.b3_cage_digest());
X.b3_cage_step();
X.b3_cage_step();
got.s1_cage_t4 = hex64(X.b3_cage_digest());

// 4. S2 T_walk (L = 4, 6)
let hL4 = FNV_OFF;
for (let col = 0; col < 16; col++) {
  X.b3_s2_basis(4, col);
  X.b3_s2_step_twalk(4);
  hL4 = fnvFeedU64LE(hL4, X.b3_s2_digest(4));
}
got.s2_twalk_l4 = hex64(hL4);

let hL6 = FNV_OFF;
for (let col = 0; col < 64; col++) {
  X.b3_s2_basis(6, col);
  X.b3_s2_step_twalk(6);
  hL6 = fnvFeedU64LE(hL6, X.b3_s2_digest(6));
}
got.s2_twalk_l6 = hex64(hL6);

// 5. S2 cluster state T_walk^2 |0>^(x 6)
X.b3_s2_basis(6, 0);
X.b3_s2_step_twalk(6);
X.b3_s2_step_twalk(6);
got.s2_cluster_l6 = hex64(X.b3_s2_digest(6));

// 6. S2 T * H (L = 4) and CZ (L = 6)
got.s2_th_l4 = hex64(X.b3_s2_th_digest());
got.s2_cz_l6 = hex64(X.b3_s2_cz_digest());

// 7. S2 T_walk_nc^2 |0000> and exact S_4
X.b3_s2_basis(4, 0);
X.b3_s2_step_twalk_nc();
X.b3_s2_step_twalk_nc();
got.s2_twalk_nc_st = hex64(X.b3_s2_digest(4));
got.s2_twalk_nc_s4 = hex64(X.b3_s2_s4_l4_digest());

// 8. S3 full 46,656-state U_stat^16 (4 basis inputs + superposition + post-H^(x 2))
const s3Tags = ['s3_00', 's3_01', 's3_10', 's3_11'];
for (let w = 0; w < 4; w++) {
  X.b3_s3_init_basis((w >> 1) & 1, w & 1);
  for (let t = 0; t < 16; t++) X.b3_s3_step();
  got[s3Tags[w]] = hex64(X.b3_s3_digest());
}
X.b3_s3_init_plus();
for (let t = 0; t < 16; t++) X.b3_s3_step();
got.s3_plus = hex64(X.b3_s3_digest());
X.b3_s3_apply_h_x16();
got.s3_post_h = hex64(X.b3_s3_digest());

// ---- Compare G0 bit for bit ----
let g0Fails = 0;
const keys = Object.keys(pins).sort();
for (const k of keys) {
  const ok = got[k] === pins[k];
  if (!ok) g0Fails++;
  console.log(`G0 [${k.padEnd(14)}] wasm=${got[k]} ref=${pins[k]} ${ok ? 'EXACT' : 'DIFF'}`);
}
const g0Ok = g0Fails === 0;
console.log(
  `G0 Tier B3 WASM (${wasmBytes.length} B, 0 imports) vs Rust referee (${keys.length} digests): ${g0Ok ? 'GREEN (0 differing bits)' : `RED (${g0Fails} mismatches)`}`
);

// ---- P-G0: 1-bit flip in Tier B3 WASM exported S3 state buffer ----
u8[SV_CUR + 8] ^= 0x01;
const flippedDigest = hex64(X.b3_s3_digest());
const pg0Convicted = flippedDigest !== pins.s3_post_h;
console.log(`P-G0 (1-bit flip in S3 buffer): flipped=${flippedDigest} vs ref=${pins.s3_post_h} -> ${pg0Convicted ? 'CONVICTED' : 'FAILED'}`);

// ---- P-G3 WASM: checked i64 overflow traps ----
let addTrapped = false;
try { X.b3_checked_add(0x7fffffffffffffffn, 1n); } catch (e) { addTrapped = e instanceof WebAssembly.RuntimeError; }
let mulTrapped = false;
try { X.b3_checked_mul(1n << 32n, 1n << 32n); } catch (e) { mulTrapped = e instanceof WebAssembly.RuntimeError; }
const pg3WasmConvicted = addTrapped && mulTrapped;
console.log(`P-G3 WASM (i64 overflow traps): add=${addTrapped} mul=${mulTrapped} -> ${pg3WasmConvicted ? 'CONVICTED' : 'FAILED'}`);

if (!(g0Ok && pg0Convicted && pg3WasmConvicted)) {
  process.exit(1);
}
