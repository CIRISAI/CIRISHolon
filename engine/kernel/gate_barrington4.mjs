// Tier B4 gate for BARRINGTON-4 amendment 1 (conformance/omega/BARRINGTON4_AMEND1.md, f9500a7b).
// K0 (+ P-K0), K3 (+ P-K3a, P-K3b); K1, K2 and their plants are read from pinb4's JSON (the twin's own gates).
// Then the stake's gates C0-C5 and plants P-C0..P-C5 from the tier's records, the K-GATE, and one branch per line R1-R6.
// Usage: node engine/kernel/gate_barrington4.mjs <b4_pins.json> [b4.wasm]
//   (b4_pins.json from: cargo run --release -p holon-kernel-ref --example pinb4)

import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pinsPath = process.argv[2];
if (!pinsPath) {
  console.error('usage: node gate_barrington4.mjs <b4_pins.json> [b4.wasm]');
  process.exit(2);
}
const wasmPath = process.argv[3] ?? join(here, 'b4', 'b4.wasm');
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const bytes = readFileSync(wasmPath);

// ---- K0: zero imports; P-K0: the same module text with one import added
const mod = new WebAssembly.Module(bytes);
const nImp = WebAssembly.Module.imports(mod).length;
const k0 = nImp === 0;
let pk0 = false;
let pk0Imports = -1;
try {
  const wat = execFileSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const planted = wat.replace(/^\(module/, '(module\n  (import "env" "cos" (func (param f64) (result f64)))');
  const dir = mkdtempSync(join(tmpdir(), 'pk0-'));
  writeFileSync(join(dir, 'p.wat'), planted);
  execFileSync('wasm-tools', ['parse', join(dir, 'p.wat'), '-o', join(dir, 'p.wasm')]);
  pk0Imports = WebAssembly.Module.imports(new WebAssembly.Module(readFileSync(join(dir, 'p.wasm')))).length;
  pk0 = pk0Imports !== 0;
} catch (e) {
  console.error(`P-K0 could not be built: ${e.message}`);
}
console.log(`K0 [${bytes.length} B, imports=${nImp}]: ${k0 ? 'GREEN' : 'RED'} | P-K0 (one import added -> imports=${pk0Imports}): ${pk0 ? 'CONVICTED' : 'FAILED'}`);

const X = (await WebAssembly.instantiate(mod, {})).exports;
const hex = (v) => BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const words = () => {
  const p = X.b4_rec_ptr();
  const n = X.b4_rec_len();
  return Array.from(new BigUint64Array(X.memory.buffer, p, n));
};
const f64of = (w) => new Float64Array(new BigUint64Array([w]).buffer)[0];

X.b4_init();
const got = {};
const recs = {};
const run = (name, fn) => {
  const t0 = Date.now();
  got[name] = hex(fn());
  recs[name] = words();
  console.log(`  ran ${name.padEnd(5)} ${got[name]} (${Date.now() - t0} ms)`);
};
run('C0', () => X.b4_c0(0));
run('C1', () => X.b4_c1(0));
run('C2', () => X.b4_c2(0, 0));
run('C3', () => X.b4_c3(0));
run('C4', () => X.b4_c4(0));
run('C5', () => X.b4_c5(0));
run('P-C0', () => X.b4_c0(1));
run('P-C1', () => X.b4_c1(1));
run('P-C2a', () => X.b4_c2(1, 0));
run('P-C2b', () => X.b4_c2(0, 1));
run('P-C3', () => X.b4_c3(1));
run('P-C4', () => X.b4_c4(1));
run('P-C5', () => X.b4_c5(1));
run('R1', () => X.b4_r1());
run('R2', () => X.b4_r2());
run('R3', () => X.b4_r3());
run('R4', () => X.b4_r4());
run('R5', () => X.b4_r5());
run('R6', () => { X.b4_r6_run(); return X.b4_r6_rec(); });

// ---- K3: tier == twin (kernel mode) on all 19 records
const names = pins.names;
let k3Diff = [];
for (const n of names) {
  const ok = got[n] === pins.twin_kernel[n];
  if (!ok) k3Diff.push(n);
  const same = got[n] === pins.referee[n];
  console.log(`K3 [${n.padEnd(5)}] tier=${got[n]} twin_kernel=${pins.twin_kernel[n]} ${ok ? 'EXACT' : 'DIFF'} | referee=${pins.referee[n]}${same ? ' (= R)' : ''}`);
  if (!ok && pins.twin_kernel_words) {
    const want = pins.twin_kernel_words[n].map((h) => BigInt('0x' + h));
    const have = recs[n];
    for (let i = 0; i < Math.max(want.length, have.length); i++) {
      if (want[i] !== have[i]) console.log(`      word ${i}: tier=${have[i] === undefined ? '-' : hex(have[i])} (${have[i] === undefined ? '' : f64of(have[i])}) twin=${want[i] === undefined ? '-' : hex(want[i])} (${want[i] === undefined ? '' : f64of(want[i])})`);
    }
  }
}
const k3 = k3Diff.length === 0;
// P-K3a: bit 0 of byte 8 of the R6 cell buffer flipped, R6's record re-formed
const cells = X.b4_w_cells();
new Uint8Array(X.memory.buffer)[cells + 8] ^= 0x01;
const flipped = hex(X.b4_r6_rec());
const pk3a = flipped !== pins.twin_kernel.R6;
// P-K3b: checked i64 traps
let addTrap = false;
try { X.b4_checked_add(0x7fffffffffffffffn, 1n); } catch (e) { addTrap = e instanceof WebAssembly.RuntimeError; }
let mulTrap = false;
try { X.b4_checked_mul(1n << 32n, 1n << 32n); } catch (e) { mulTrap = e instanceof WebAssembly.RuntimeError; }
const pk3b = addTrap && mulTrap;
console.log(`K3 tier vs twin (kernel mode), 19 records: ${k3 ? 'GREEN (0 differing digests)' : `RED (${k3Diff.length}: ${k3Diff.join(', ')})`}`);
console.log(`P-K3a (bit 0 of byte 8 of the R6 cells flipped): R6=${flipped} vs ${pins.twin_kernel.R6} -> ${pk3a ? 'CONVICTED' : 'FAILED'}`);
console.log(`P-K3b (checked i64 traps): add=${addTrap} mul=${mulTrap} -> ${pk3b ? 'CONVICTED' : 'FAILED'}`);

// ---- K1, K2 from the twin's own run
const k1 = pins.K1.green, pk1 = pins.K1['P-K1_convicted'];
const k2 = pins.K2.green, pk2 = pins.K2['P-K2_convicted'];
console.log(`K1 twin(platform) vs referee, 19 records: ${k1 ? 'GREEN' : 'RED'} | P-K1: ${pk1 ? 'CONVICTED' : 'FAILED'}`);
console.log(`K2 kernel transcendentals (${pins.K2.entries} entries; worst sin/cos ${pins.K2.worst_sincos_abs}, worst other ${pins.K2.worst_other_ulp} ulp): ${k2 ? 'GREEN' : 'RED'} | P-K2: ${pk2 ? 'CONVICTED' : 'FAILED'}`);

// ---- the stake's gates and plants, from the tier's records (word 0 = green)
const green = (n) => recs[n][0] === 1n;
const stakeGates = ['C0', 'C1', 'C2', 'C3', 'C4', 'C5'];
const stakePlants = ['P-C0', 'P-C1', 'P-C2a', 'P-C2b', 'P-C3', 'P-C4', 'P-C5'];
for (const g of stakeGates) console.log(`stake gate ${g.padEnd(5)} on the tier: ${green(g) ? 'GREEN' : 'RED'}`);
for (const p of stakePlants) console.log(`stake plant ${p.padEnd(5)} on the tier: ${!green(p) ? 'CONVICTED' : 'NOT CONVICTED'}`);
const kgate = k0 && pk0 && k1 && pk1 && k2 && pk2 && k3 && pk3a && pk3b
  && stakeGates.every(green) && stakePlants.every((p) => !green(p));
console.log(`K-GATE (K0-K3 GREEN, P-K0..P-K3b CONVICTED, C0-C5 GREEN, P-C0..P-C5 CONVICTED on the tier): ${kgate ? 'PASSED' : 'NOT PASSED'}`);

// ---- one branch per line
const lines = ['R1', 'R2', 'R3', 'R4', 'R5', 'R6'];
const top = { R1: 'R1-NC1-AND-ACC0', R2: 'R2-BQP-EXACT', R3: 'R3-MEASUREMENT-ONLY-BQP', R4: 'R4-BQP-CONSTANT-CUTS', R5: 'R5-RANK1-TC0-THIRDS-ENCODED-BQP', R6: 'R6-LIGHTCONE-POLY-BOUND' };
const fallback = { R1: 'R1-MISMATCH', R2: 'R2-MISMATCH', R3: 'R3-MISMATCH', R4: 'R4-MISMATCH', R5: 'R5-MISMATCH', R6: 'R6-MISMATCH' };
const fired = {};
for (const l of lines) {
  if (!kgate) { fired[l] = 'NOT READ'; console.log(`${l}: NOT READ (K-GATE)`); continue; }
  const w = recs[l];
  const flag = l === 'R6' ? w[w.length - 2] : w[w.length - 1];
  const tierBranch = flag === 1n ? top[l] : fallback[l];
  let b;
  if (got[l] !== pins.twin_kernel[l]) b = `${l}-TIER-DIFF`;
  else if (tierBranch === pins.recorded_branches[l]) b = `${l}-TIER-SAME`;
  else b = `${l}-TIER-OTHER-BRANCH`;
  fired[l] = b;
  console.log(`${l}: stake branch from the tier's record = ${tierBranch}; recorded on R = ${pins.recorded_branches[l]} -> ${b}`);
}

// ---- the tier's numbers, decoded (f = f64, i = i64, b = bool, h = digest)
const types = {
  C0: 'biibbbbbb', C1: 'bffffffff', C2: 'bfffff', C3: 'bfff', C4: 'bbiiiiiiii', C5: 'bfi',
  'P-C0': 'biibbbbbb', 'P-C1': 'bffffffff', 'P-C2a': 'bfffff', 'P-C2b': 'bfffff', 'P-C3': 'bfff', 'P-C4': 'bbiiiiiiii', 'P-C5': 'bfi',
  R2: 'fffiifb', R3: 'ffi' + 'ifffff'.repeat(3) + 'b', R4: 'ffffb', R5: 'bffbifff' + 'i'.repeat(33) + 'bbbb', R6: 'fiffffffbh',
};
for (const n of names) {
  const t = types[n] ?? 'i'.repeat(recs[n].length);
  const out = recs[n].map((w, i) => {
    const c = t[i] ?? 'i';
    if (c === 'f') return f64of(w).toExponential(6);
    if (c === 'h') return hex(w);
    return BigInt.asIntN(64, w).toString();
  });
  console.log(`  ${n.padEnd(5)} [${out.join(', ')}]`);
}

const allSame = lines.every((l) => fired[l] === `${l}-TIER-SAME`);
console.log(`RESULT: ${kgate && allSame ? 'all six lines TIER-SAME' : 'see branches above'}`);
process.exit(kgate && allSame ? 0 : 1);
