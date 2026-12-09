// Tier B5 gate host for BARRINGTON-5 amendments 1 and 2 (conformance/omega/BARRINGTON5_AMEND1.md 1219d529, BARRINGTON5_AMEND2.md c07bf015).
// K0 (+P-K0), K1 and K2 (+P-K1, P-K2, read from pinb5's JSON), K3 (+P-K3a, P-K3b), the stake's gates D0-D3 and plants
// P-D0a..P-D3 from the tier's own records with the stake's bars, the stake's K-GATE, and one branch per line N1-N3.
// Usage: node engine/kernel/gate_barrington5.mjs <b5_pins.json> [b5.wasm]
//   (pins: cargo run --release -p holon-kernel-ref --example pinb5 > b5_pins.json)

import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pinsPath = process.argv[2];
if (!pinsPath) {
  console.error('usage: node gate_barrington5.mjs <b5_pins.json> [b5.wasm]');
  process.exit(2);
}
const wasmPath = process.argv[3] ?? join(here, 'b5', 'b5.wasm');
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const wasmBytes = readFileSync(wasmPath);

const M64 = (1n << 64n) - 1n;
const hex64 = (v) => BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const fnvWords = (words) => {
  let h = 0xcbf29ce484222325n;
  for (let w of words) {
    w = BigInt.asUintN(64, w);
    for (let i = 0; i < 8; i++) { h = ((h ^ (w & 0xffn)) * 0x100000001b3n) & M64; w >>= 8n; }
  }
  return h;
};
const f64b = new Float64Array(1), u64b = new BigUint64Array(f64b.buffer);
const asF = (w) => { u64b[0] = BigInt.asUintN(64, w); return f64b[0]; };

// ---------------- K0: 0 imports, the regime; P-K0: one import added must fail K0
const regime = '--features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types';
const mod = new WebAssembly.Module(wasmBytes);
const nImports = WebAssembly.Module.imports(mod).length;
let validOk = true;
try { execFileSync('wasm-tools', ['validate', regime, wasmPath], { stdio: 'pipe' }); } catch { validOk = false; }
const k0 = nImports === 0 && validOk;
let pk0Imports = -1;
{
  const frags = ['00_trig.wat', '10_b5_exact.wat', '20_b5_float.wat', '88_barrington5.wat']
    .map((f) => readFileSync(join(here, 'b5', f), 'utf8'));
  const text = '(module\n(import "env" "cos" (func $plant_cos (param f64) (result f64)))\n' + frags.join('\n') + '\n)\n';
  const dir = mkdtempSync(join(tmpdir(), 'pk0-'));
  try {
    writeFileSync(join(dir, 'p.wat'), text);
    execFileSync('wasm-tools', ['parse', join(dir, 'p.wat'), '-o', join(dir, 'p.wasm')], { stdio: 'pipe' });
    pk0Imports = WebAssembly.Module.imports(new WebAssembly.Module(readFileSync(join(dir, 'p.wasm')))).length;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const pk0 = pk0Imports !== 0; // K0 on the planted module is RED
console.log(`K0  tier is a tier: ${wasmBytes.length} B, imports=${nImports}, regime valid=${validOk} -> ${k0 ? 'GREEN' : 'RED'}`);
console.log(`P-K0 one import added: imports=${pk0Imports} -> K0 ${pk0 ? 'RED -> CONVICTED' : 'GREEN -> FAILED'}`);

// ---------------- K1, K2 (Rust side, from pinb5)
const k1 = pins.K1.verdict === 'GREEN';
const k2 = pins.K2a.verdict === 'GREEN' && pins.K2b.verdict === 'GREEN';
console.log(`K1  T(platform) = R on 14 records: ${pins.K1.verdict} (differing: [${pins.K1.differing.join(', ')}])`);
console.log(`P-K1 N1 record, bit 0 of its first f64 word flipped: ${pins.P_K1}`);
console.log(`K2(a) ${pins.K2a.listed} listed (sin ${pins.K2a.sin}, cos ${pins.K2a.cos}, acos ${pins.K2a.acos}, exp ${pins.K2a.exp}, log2 ${pins.K2a.log2}): worst |sin/cos| diff ${pins.K2a.worst_sincos_abs} (bar 4e-16), worst ${pins.K2a.worst_ulp} ulp (bar 4) -> ${pins.K2a.verdict}`);
console.log(`K2(b) census periods kernel vs platform: ${pins.K2b.differing} of ${pins.K2b.modes} differ -> ${pins.K2b.verdict}`);
console.log(`P-K2 one cosine moved 8 ulp: worst ${pins.P_K2.worst_sincos_abs} -> ${pins.P_K2.verdict}`);

// ---------------- the tier's records
const inst = await WebAssembly.instantiate(mod, {});
const X = inst.exports;
const REC = 0x2000;
function take(len) {
  const v = new BigUint64Array(X.memory.buffer, REC, len);
  return Array.from(v);
}
const runs = [
  ['D0', () => X.b5_d0(0, 0)],
  ['D1', () => X.b5_d1(0, 0)],
  ['D2', () => X.b5_d2(0, 0)],
  ['D3', () => X.b5_d3(0)],
  ['P-D0a', () => X.b5_d0(1, 0)],
  ['P-D0b', () => X.b5_d0(0, 1)],
  ['P-D1a', () => X.b5_d1(1, 0)],
  ['P-D1b', () => X.b5_d1(0, 1)],
  ['P-D2a', () => X.b5_d2(1, 0)],
  ['P-D2b', () => X.b5_d2(0, 1)],
  ['P-D3', () => X.b5_d3(1)],
  ['N1', () => X.b5_n1()],
  ['N2', () => X.b5_n2()],
  ['N3', () => X.b5_n3()],
];
const rec = {};
const dig = {};
const secs = {};
let pk3a = false, pk3aDigest = '', pk3aF0 = NaN, pk3aF0Flipped = NaN, pk3aCarrier = false;
for (const [name, fn] of runs) {
  const t0 = performance.now();
  const len = fn();
  secs[name] = (performance.now() - t0) / 1000;
  rec[name] = take(len);
  dig[name] = hex64(fnvWords(rec[name]));
  if (name === 'N1') {
    // P-K3a (BARRINGTON5_AMEND2.md): bit 4 of byte 6 of the RENT-CUT-1 state buffer (the 4,000-beat steady state),
    // the lowest exponent bit of mode 0's f_0 (the x component, weight sin(pi/3) in the read); N1's record re-formed from it.
    const u8 = new Uint8Array(X.memory.buffer);
    const rsav = X.b5_rsav();
    pk3aF0 = new Float64Array(X.memory.buffer, rsav, 1)[0];
    pk3aCarrier = Math.abs(pk3aF0) > 1e-6;
    u8[rsav + 6] ^= 0x10;
    pk3aF0Flipped = new Float64Array(X.memory.buffer, rsav, 1)[0];
    const plen = X.b5_n1_from_saved();
    pk3aDigest = hex64(fnvWords(take(plen)));
    pk3a = pk3aCarrier && pk3aDigest !== pins.T_kernel.N1;
    u8[rsav + 6] ^= 0x10;
  }
}

// ---------------- K3
let k3Diff = [];
for (const name of pins.names) {
  const ok = dig[name] === pins.T_kernel[name];
  if (!ok) k3Diff.push(name);
  console.log(`K3 [${name.padEnd(5)}] tier=${dig[name]} T_kernel=${pins.T_kernel[name]} R=${pins.R[name]} ${ok ? 'EXACT' : 'DIFF'} (${secs[name].toFixed(2)} s)`);
}
const k3 = k3Diff.length === 0;
console.log(`K3  tier = T(kernel) on 14 records: ${k3 ? 'GREEN (0 differing digests)' : `RED (${k3Diff.length}: ${k3Diff.join(', ')})`}`);
console.log(`P-K3a (amendment 2) lowest exponent bit of mode 0's f_0 flipped (f_0 ${pk3aF0} -> ${pk3aF0Flipped}; carrier |f_0| > 1e-6: ${pk3aCarrier}), N1 re-formed: ${pk3aDigest} vs ${pins.T_kernel.N1} -> ${pk3a ? 'CONVICTED' : (pk3aCarrier ? 'FAILED (N1 unchanged)' : 'FAILED (carrier empty)')}`);
let addTrap = false, mulTrap = false;
try { X.b5_checked_add(0x7fffffffffffffffn, 1n); } catch (e) { addTrap = e instanceof WebAssembly.RuntimeError; }
try { X.b5_checked_mul(1n << 32n, 1n << 32n); } catch (e) { mulTrap = e instanceof WebAssembly.RuntimeError; }
const pk3b = addTrap && mulTrap;
console.log(`P-K3b checked i64 traps: add=${addTrap} mul=${mulTrap} -> ${pk3b ? 'CONVICTED' : 'FAILED'}`);

// ---------------- the stake's gates and plants, from the tier's records
const kr = pins.kernel_records;
const field = (name, fname) => {
  const i = kr[name].names.indexOf(fname);
  const w = rec[name][i];
  return kr[name].is_f[i] ? asF(w) : Number(BigInt.asIntN(64, w));
};
const g = (name) => rec[name][0] === 1n;
const show = (name, fs) => fs.map((f) => `${f}=${field(name, f)}`).join(', ');
const gates = [
  ['D0', ['rent.rho_ss', 'rent.upkeep_frac', 'rent.first_beat_loss_err', 'bennett.unitary_err', 'bennett.truth_ok', 'bennett.s_vn_bits']],
  ['D1', ['counts_ok', 'disagree', 'tr2_sum', 'tr2_err']],
  ['D2', ['q8_order', 'o2_order', 'nand2_len', 'nand2_ok', 's4_is_zero']],
  ['D3', ['unitary_err', 'amp_s0', 'amp_s1', 'err_s0', 'err_s1']],
];
const plants = [
  ['P-D0a', ['bennett.s_vn_bits']],
  ['P-D0b', ['rent.rho_ss']],
  ['P-D1a', ['counts_ok', 'disagree']],
  ['P-D1b', ['tr2_sum', 'tr2_err']],
  ['P-D2a', ['s4_is_zero', 's4_3x3_e13']],
  ['P-D2b', ['nand2_ok']],
  ['P-D3', ['amp_s0', 'amp_s1', 'err_s0', 'err_s1']],
];
let stakeGreen = 0, stakeConv = 0;
for (const [n, fs] of gates) {
  if (g(n)) stakeGreen++;
  console.log(`${n} on the tier: ${g(n) ? 'GREEN' : 'RED'} (${show(n, fs)})`);
}
for (const [n, fs] of plants) {
  const c = !g(n);
  if (c) stakeConv++;
  console.log(`${n} on the tier: ${c ? 'CONVICTED' : 'NOT CONVICTED'} (${show(n, fs)})`);
}
const kgate = k0 && pk0 && k1 && pins.P_K1 === 'CONVICTED' && k2 && pins.P_K2.verdict === 'CONVICTED' && k3 && pk3a && pk3b
  && stakeGreen === 4 && stakeConv === 7;
console.log(`Stake gates on the tier: ${stakeGreen}/4 GREEN, ${stakeConv}/7 plants CONVICTED`);
console.log(`K-GATE (K0-K3 GREEN, P-K0..P-K3b CONVICTED, stake K-GATE on the tier): ${kgate ? 'PASSED' : 'NOT PASSED -> lines NOT READ on the tier'}`);

// ---------------- one branch per line
const recorded = { N1: 'N1-PHYSICAL-UPKEEP-NOT-NP', N2: 'N2-SINGLE-P-MULTI-BQP-NOT-SHARPP', N3: 'N3-SUB-NC1-AND-PI2-BARRIER' };
if (kgate) {
  for (const n of ['N1', 'N2', 'N3']) {
    let b;
    if (dig[n] !== pins.T_kernel[n]) b = `${n}-TIER-DIFF`;
    else if (BigInt(pins.branch_recorded[n]) === rec[n][0]) b = `${n}-TIER-SAME`;
    else b = `${n}-TIER-OTHER-BRANCH`;
    console.log(`LINE ${n}: tier branch word=${rec[n][0]} (${rec[n][0] === 1n ? recorded[n] : n + '-MISMATCH'}), recorded ${recorded[n]} -> ${b}`);
  }
} else {
  for (const n of ['N1', 'N2', 'N3']) console.log(`LINE ${n}: NOT READ`);
}
console.log(`N1 on the tier: ${show('N1', ['rent.rho_ss', 'rent.rent', 'rent.upkeep_frac', 'rent.rho_cut1', 'rent.first_beat_loss_err', 'rent.ratio_100_10', 'rent.ratio_1000_100', 'bennett_rev.s_vn_bits', 'bennett_no_uncomp.s_vn_bits'])}`);
console.log(`N2 on the tier: ${show('N2', ['census_disagree', 'returning_count', 'max_up_err', 'min_uq_lt_p', 'max_u96_err', 'traces[T=2].tr_sum', 'traces[T=8].err', 'traces[T=16].tr_sum', 'oracles[n=8].born_gap'])}`);
console.log(`N3 on the tier: ${show('N3', ['q8_depth1_neg_id', 'q8_depth1_pos_id', 'q8_depth2_id', 'q8_order3_count', 'o2_g3_comm_id', 'nand_rows[d=3].len', 'nand_rows[d=3].ok', 's4_walk_is_zero'])}`);
process.exit(kgate ? 0 : 1);
