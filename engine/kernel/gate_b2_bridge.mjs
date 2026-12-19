// B2-BRIDGE host differential gate & read harness (`engine/kernel/gate_b2_bridge.mjs`).
// Stake: `conformance/omega/B2_BRIDGE_STAKE.md` (FROZEN `33794853`); gate B0 as `B2_BRIDGE_AMEND2.md` (`f8bd76ce`) splits it.
// Usage: node engine/kernel/gate_b2_bridge.mjs <b2_bridge_pins.json>

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..');
// B2_BRIDGE_AMEND2.md (f8bd76ce): `--b0-only` runs gate B0 (B0a and B0b) alone and exits with its verdict.
const b0Only = process.argv[2] === '--b0-only';
const pinsPath = process.argv[2];
if (!pinsPath) {
  console.error('usage: node engine/kernel/gate_b2_bridge.mjs <b2_bridge_pins.json> | --b0-only');
  process.exit(2);
}
const pins = b0Only ? null : JSON.parse(readFileSync(pinsPath, 'utf8'));

const sha256Bytes = (buf) => createHash('sha256').update(buf).digest('hex');
const sha256File = (rel) => sha256Bytes(readFileSync(join(repoRoot, rel)));

const M64 = (1n << 64n) - 1n;
const FNV_PRIME = 0x100000001b3n;
const FNV_OFF = 0xcbf29ce484222325n;
const hex64 = (v) => BigInt.asUintN(64, v).toString(16).padStart(16, '0');
function fnvBytes(u8) {
  let h = FNV_OFF;
  for (let i = 0; i < u8.length; i++) {
    h = ((h ^ BigInt(u8[i])) * FNV_PRIME) & M64;
  }
  return h;
}

// ============================================================================
// GATE B0 (baseline & isolation integrity) + PLANT P-B0
// ============================================================================
const FROZEN_BASELINE = [
  ['engine/kernel/kernel.wasm', 'fcb2b1bea4f9c5ec62f1828787604614dd465051476a621f44d725c1ce3aace0'],
  ['engine/kernel/pins3.json', 'aafdeaf08abc1c80cadabd3e9d7f9c8a9ade887633ee9035a3e2553e79f6efe9'],
  ['engine/kernel/pins1r.json', '92954f5c2ecc503e19111baec1261ca2fe0a98558d9f09ea55f10318fd66d828'],
  ['engine/kernel/pins3p.json', '18198cdda345f64628eb87403f99de87d0435b5e8bbeb445e77976e3f9b8b8ee'],
  ['engine/kernel/pins2.json', '4946bb746a629b6d33adf2aea231c3c351ba6b16908faa8f1f959fbbfaa9cbd4'],
  ['engine/kernel/pins3n.json', '48f6759fb784d3dd7ab116ac5d1eb86a0027f3c4435b0d3b26814e121e84c468'],
  ['engine/kernel/pins4.json', '39708aa85d1e9f3eb8e5a181b5ead5c62bea5215aa5b7b0c8dc967526c1a7d41'],
  ['engine/kernel/pinsl1.json', 'eadca1b7cb871b5f4d977c542140ff1122cd2b0fb01f4e4fc35f7c8fdc458861'],
  ['engine/kernel/pins.sha256', 'fd1bb9b67bd11c2429e9f5d686dd77b16d4e6f266435ffa14c1029da386b23a1'],
  ['engine/kernel/pins3.sha256', '4768829f494d90da4875466db4a2d00744dfee1d6ae2d32047a58b19748c674f'],
  ['engine/kernel/pins1r.sha256', '62f17f631e386f499d70648400720e697a39925b1944160028713ebccc81fd50'],
  ['engine/kernel/pins3p.sha256', 'e84a333d9d9599ef637bbc73c414e57d2d8c7d8907ca1ef3baf860fea327f875'],
  ['engine/kernel/pins2.sha256', '327c915e1281afa9df4f6614b000533aa8b52d486fd133560d931d2654c5a82b'],
  ['engine/kernel/pins3n.sha256', '4ac2a86156b9f52acbd7fb46e4678b0c90f3d4a8e5770792be5eca9cc197c02c'],
  ['engine/kernel/pins4.sha256', '6a5c1a57ef1175534573fb07f5bb787b815854fe497ab3d0e124f360d501bbe6'],
  ['engine/kernel/pinsl1.sha256', '527902d82423c935b9291bd3ef8e6632a044b429e23053b2d16fea28a3768236'],
  ['engine/kernel/S0_RESULTS.md', '837c62dd01f3c2893ded12eba3e462e344e337e0862dbf0b51b70199daf4b2af'],
  ['engine/kernel/S1_RESULTS.md', 'ea8302ad1ad79b0055539c423036896c02df3ce14b8622124707158a3b5240e3'],
  ['engine/kernel/S1R_RESULTS.md', '28bb83137d4a1d7956f844d36b497add38c3957a3748742b7c20f2d7c87146da'],
  ['engine/kernel/S1P_RESULTS.md', 'd629ad8acf7750ed7735537fcf40a87480f28c2fa6dc0ef6241097e7a3df3aff'],
  ['engine/kernel/S2_RESULTS.md', '9597c2b52e563366955c71cecb5097082e6680701ba21e89f76b147abe5cdbd7'],
  ['engine/kernel/S3_RESULTS.md', '45276c7da2f0be0e0a0c11a53fbe2eab2cd4076fee812800091bfa6d1cadd3d0'],
  ['engine/kernel/S4_RESULTS.md', 'f2db5aa4ff67c2c1b036e2490f3a663fdd3b0cc56be4d19453ee6a6fc2301502'],
  ['engine/kernel/b2/b2.wasm', '53d4cd263c5bb97846b4bdca9cc344bc3f955a67502072425082b25b3f4956b1'],
  ['engine/kernel/b2/85_barrington2.wat', '1fd42bc38d63f53bc8a109e5cafe6e592faf4ba7b24bd3babea525438d1c87a7'],
];

// B2_BRIDGE_AMEND2.md: B0a, the 18 digests that never move, is the gate; B0b, kernel.wasm and the six sums files, is
// recorded per kernel (printed), and inside each sums file the pins json and table source lines must verify on disk.
const B0B = new Set(['engine/kernel/kernel.wasm', 'engine/kernel/pins3.sha256', 'engine/kernel/pins1r.sha256',
  'engine/kernel/pins3p.sha256', 'engine/kernel/pins2.sha256', 'engine/kernel/pins4.sha256', 'engine/kernel/pinsl1.sha256']);
let b0HashOk = true;
let b0aCount = 0;
for (const [rel, want] of FROZEN_BASELINE) {
  const got = sha256File(rel);
  if (B0B.has(rel)) {
    console.log(`B0b ${rel}: ${got}${got === want ? ' (= the bridge run on main)' : ''}`);
    continue;
  }
  b0aCount++;
  if (got !== want) {
    console.error(`B0a FAIL hash ${rel}: got ${got}, want ${want}`);
    b0HashOk = false;
  }
}
function sumsContentOk(text) {
  let n = 0, ok = 0;
  for (const line of text.split('\n')) {
    const m = line.match(/^([0-9a-f]{64})  (.+)$/);
    if (!m || m[2] === 'kernel.wasm') continue;
    n++;
    let got = '';
    try { got = sha256Bytes(readFileSync(join(here, m[2]))); } catch { got = 'MISSING'; }
    if (got === m[1]) ok++;
  }
  return [n, ok];
}
let b0bSumsOk = true;
let b0bLines = 0;
for (const rel of [...B0B].filter((r) => r.endsWith('.sha256'))) {
  const [n, ok] = sumsContentOk(readFileSync(join(repoRoot, rel), 'utf8'));
  b0bLines += n;
  const pass = n === 2 && ok === 2;
  if (!pass) b0bSumsOk = false;
  console.log(`B0b ${rel} content lines (pins json, table source): ${ok}/${n} verify on disk -> ${pass ? 'PASS' : 'FAIL'}`);
}
// Plant P-B0b: pins3.sha256's pins3.json line with one hex digit changed must not verify
const p3 = readFileSync(join(here, 'pins3.sha256'), 'utf8').split('\n').map((l) =>
  l.endsWith('  pins3.json') ? (l[0] === '0' ? '1' : '0') + l.slice(1) : l).join('\n');
const [pn, pok] = sumsContentOk(p3);
const pb0bConvicted = pok < pn;
console.log(`P-B0b (pins3.sha256 copy, pins3.json line one hex digit changed): ${pok}/${pn} verify -> ${pb0bConvicted ? 'CONVICTED' : 'FAILED'}`);
const b0Isolated = !existsSync(join(here, 'src', '85_barrington2.wat'));

// Run baseline kernel gates on kernel.wasm
let b0GatesOk = true;
for (const script of ['gate3.mjs', 'gate1r.mjs', 'gate2.mjs', 'gate3n.mjs', 'gate4.mjs', 'gatel1.mjs']) {
  try {
    execFileSync('node', [join(here, script)], { cwd: here, stdio: 'pipe' });
  } catch (e) {
    console.error(`B0 FAIL ${script}: ${e.stderr?.toString() || e.message}`);
    b0GatesOk = false;
  }
}
// S1P gate3p.mjs: Q1..Q4, Q6, Q7 green (Q5 expected red per S1P_RESULTS.md Branch (b))
let s1pOk = false;
try {
  execFileSync('node', [join(here, 'gate3p.mjs'), '--json'], { cwd: here, stdio: 'pipe' });
  s1pOk = true;
} catch (e) {
  const out = (e.stdout?.toString() || '').trim().split('\n').pop() || '';
  try {
    const res = JSON.parse(out);
    s1pOk = Boolean(res.Q1 && res.Q2 && res.Q3 && res.Q4 && res.Q6 && res.Q7);
  } catch {
    s1pOk = false;
  }
}
if (!s1pOk) {
  console.error('B0 FAIL gate3p.mjs (Q1..Q4, Q6, Q7)');
  b0GatesOk = false;
}

// Plant P-B0a (B2_BRIDGE_AMEND2.md, B0's own plant restated on one of the 18): 1-bit flip in a copy of b2/b2.wasm
const kernelBytes = readFileSync(join(here, 'kernel.wasm'));
const b2Corrupt = Buffer.from(readFileSync(join(here, 'b2', 'b2.wasm')));
b2Corrupt[100] ^= 0x01;
const b2Pin = FROZEN_BASELINE.find(([rel]) => rel === 'engine/kernel/b2/b2.wasm')[1];
const pb0Convicted = sha256Bytes(b2Corrupt) !== b2Pin && pb0bConvicted;

const b0Green = b0HashOk && b0Isolated && b0GatesOk && b0bSumsOk;
console.log(
  `GATE B0 (B0a: ${b0aCount}/18 invariant SHA-256 EXACT, B2 isolated, S1/S1R/S1P/S2/S3/S4/L1 gates; B0b: 7 per-kernel digests printed, ${b0bLines}/12 sums content lines verify): ${b0Green ? 'GREEN' : 'RED'} | P-B0a=${sha256Bytes(b2Corrupt) !== b2Pin ? 'CONVICTED' : 'FAILED'} P-B0b=${pb0bConvicted ? 'CONVICTED' : 'FAILED'}`
);
if (b0Only) process.exit(b0Green && pb0Convicted ? 0 : 1);

// ============================================================================
// Instantiate unmodified kernel.wasm (0 imports)
// ============================================================================
const kMod = new WebAssembly.Module(kernelBytes);
if (WebAssembly.Module.imports(kMod).length !== 0) {
  console.error('kernel.wasm must have 0 imports');
  process.exit(1);
}
const kInst = await WebAssembly.instantiate(kMod, {});
const K = kInst.exports;
const kMem = K.memory;
const kDV = () => new DataView(kMem.buffer);

// Memory bases from engine/kernel/SPEC_S1.md and SPEC_S1R.md
const CELLS3 = 0x0100000;
const XC3 = 0x1D00000;
const FLAV1R = 0x1E91000;

function readS1BoxF64() {
  const dv = kDV();
  const box = [];
  const raw = new Uint8Array(125 * 32);
  let pos = 0;
  for (let dz = -2; dz <= 2; dz++) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const idx = (32 + dx) + 64 * ((32 + dy) + 64 * (32 + dz));
        const base = CELLS3 + idx * 32;
        const u_re = dv.getFloat64(base + 0, true);
        const u_im = dv.getFloat64(base + 8, true);
        const d_re = dv.getFloat64(base + 16, true);
        const d_im = dv.getFloat64(base + 24, true);
        box.push([u_re, u_im, d_re, d_im]);
        raw.set(new Uint8Array(kMem.buffer, base, 32), pos);
        pos += 32;
      }
    }
  }
  return { box, digest: hex64(fnvBytes(raw)), raw };
}

function readS1BoxI32() {
  const dv = kDV();
  const box = [];
  const raw = new Uint8Array(125 * 16);
  let pos = 0;
  for (let dz = -2; dz <= 2; dz++) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const idx = (16 + dx) + 32 * ((16 + dy) + 32 * (16 + dz));
        const base = XC3 + idx * 16;
        const u_re = dv.getInt32(base + 0, true);
        const u_im = dv.getInt32(base + 4, true);
        const d_re = dv.getInt32(base + 8, true);
        const d_im = dv.getInt32(base + 12, true);
        box.push([u_re, u_im, d_re, d_im]);
        raw.set(new Uint8Array(kMem.buffer, base, 16), pos);
        pos += 16;
      }
    }
  }
  return { box, digest: hex64(fnvBytes(raw)) };
}

// ============================================================================
// GATE B1 (S1 kernel.wasm vs Walk3 & XC3/16 exact tie) + PLANT P-B1
// ============================================================================
K.w3_init();
K.w3_frame(1);
const s1Col0 = readS1BoxF64();

K.x3_init();
K.x3_step();
const s1Exact0 = readS1BoxI32();

// Column |1> on unmodified kernel.wasm: w3_init(), overwrite CELLS3[32,32,32] to (0,0,1,0), w3_frame(1)
K.w3_init();
const centerIdx = 32 + 64 * (32 + 64 * 32);
const centerOff = CELLS3 + centerIdx * 32;
kDV().setFloat64(centerOff + 0, 0.0, true);
kDV().setFloat64(centerOff + 8, 0.0, true);
kDV().setFloat64(centerOff + 16, 1.0, true);
kDV().setFloat64(centerOff + 24, 0.0, true);
K.w3_frame(1);
const s1Col1 = readS1BoxF64();

let b1ExactTie = true;
for (let k = 0; k < 125; k++) {
  for (let c = 0; c < 4; c++) {
    if (s1Col0.box[k][c] * 16.0 !== s1Exact0.box[k][c]) b1ExactTie = false;
  }
}
const b1Green =
  b1ExactTie &&
  s1Col0.digest === pins.s1_box0_f64_digest &&
  s1Col1.digest === pins.s1_box1_f64_digest &&
  s1Exact0.digest === pins.s1_box0_i32_digest;

// Plant P-B1: flip 1 LSB in s1Col0 raw copy at (dx=0, dy=0, dz=+2).u_re
const rawPlanted = new Uint8Array(s1Col0.raw);
const kZ2 = ((2 + 2) * 5 + (0 + 2)) * 5 + (0 + 2);
rawPlanted[kZ2 * 32] ^= 0x01;
const pb1Convicted = hex64(fnvBytes(rawPlanted)) !== pins.s1_box0_f64_digest;
console.log(
  `GATE B1 (kernel.wasm S1 vs Walk3 & XC3/16): ${b1Green ? 'GREEN' : 'RED'} (col0=${s1Col0.digest} col1=${s1Col1.digest} i32=${s1Exact0.digest}) | P-B1=${pb1Convicted ? 'CONVICTED' : 'FAILED'}`
);

// ============================================================================
// GATE B2 (S1R kernel.wasm vs Rust S1R referee exact bit tie) + PLANT P-B2
// ============================================================================
const N0 = new DataView(new Uint8Array([0xAA, 0x4C, 0x58, 0xE8, 0x7A, 0xB6, 0xEB, 0x3F]).buffer).getFloat64(0, true);
function readFlav1R() {
  const dv = kDV();
  const out = new Array(4096);
  for (let i = 0; i < 4096; i++) {
    const p = FLAV1R + i * 24;
    out[i] = [dv.getFloat64(p, true), dv.getFloat64(p + 8, true), dv.getFloat64(p + 16, true)];
  }
  return out;
}
function measureS1R(fu, fr) {
  let num = 0.0;
  let den = 0.0;
  for (let i = 0; i < 4096; i++) {
    const u = fu[i];
    const r = fr[i];
    const du = u[0] * N0 + u[2] * 0.5;
    const dr = r[0] * N0 + r[2] * 0.5;
    const pu0 = u[0] - du * N0, pu1 = u[1], pu2 = u[2] - du * 0.5;
    const pr0 = r[0] - dr * N0, pr1 = r[1], pr2 = r[2] - dr * 0.5;
    num += pr0 * pu0 + pr1 * pu1 + pr2 * pu2;
    den += pu0 * pu0 + pu1 * pu1 + pu2 * pu2;
  }
  const eMeas = num / den;
  const gMeas = 0.5 * Math.acos(Math.max(-1.0, Math.min(1.0, eMeas)));
  return { eMeas, gMeas };
}

let b2Green = true;
const l2WasmMeas = [];
for (const row of pins.s1r) {
  if (K.r1_init(row.T, 15, 2) !== 1) b2Green = false;
  K.r1_frame(1);
  const dUnread = hex64(K.r1_digest());
  const fUnread = readFlav1R();

  if (K.r1_init(row.T, 15, 0) !== 1) b2Green = false;
  K.r1_frame(1);
  const dRead = hex64(K.r1_digest());
  const fRead = readFlav1R();

  if (dUnread !== row.digest_unread || dRead !== row.digest_read) {
    console.error(`B2 FAIL T=${row.T}: unread=${dUnread}/${row.digest_unread} read=${dRead}/${row.digest_read}`);
    b2Green = false;
  }
  const { eMeas, gMeas } = measureS1R(fUnread, fRead);
  l2WasmMeas.push({ T: row.T, eMeas, gMeas, gErr: Math.abs(gMeas - row.g_th), gDiffRef: Math.abs(gMeas - row.g_meas) });
}
// Refusal check r1_init(2, 15, 0) == 0 (Kill K-COUP)
const r1RefusedT2 = K.r1_init(2, 15, 0) === 0;

// Plant P-B2: place = 0 at T = 16
K.r1_init(16, 0, 0);
K.r1_frame(1);
const dPlace0 = hex64(K.r1_digest());
const pb2Convicted = dPlace0 !== pins.s1r[0].digest_read && dPlace0 === pins.s1r_place0_t16_digest;
console.log(
  `GATE B2 (kernel.wasm S1R 8/8 FLAV1R digests): ${b2Green ? 'GREEN' : 'RED'} | r1_init(2,15,0)==0: ${r1RefusedT2} | P-B2=${pb2Convicted ? 'CONVICTED' : 'FAILED'}`
);

// ============================================================================
// GATE B3 (b2.wasm 19/19 digests via gate_barrington2.mjs) + PLANT P-B3
// ============================================================================
const tmpB2Pins = join(tmpdir(), `b2_bridge_b2pins_${process.pid}.json`);
writeFileSync(tmpB2Pins, JSON.stringify(pins.b2_pins, null, 2));
let b3Out = '';
let b3Green = false;
let pb3Convicted = false;
try {
  b3Out = execFileSync('node', [join(here, 'gate_barrington2.mjs'), tmpB2Pins], { cwd: here }).toString();
  b3Green = b3Out.includes('(19 digests, 0 imports): GREEN');
  pb3Convicted = /P-G0.*-> CONVICTED/.test(b3Out);
} finally {
  try { unlinkSync(tmpB2Pins); } catch {}
}
console.log(`GATE B3 (isolated b2.wasm 19/19 digests): ${b3Green ? 'GREEN' : 'RED'} | P-B3=${pb3Convicted ? 'CONVICTED' : 'FAILED'}`);

if (!(b0Green && pb0Convicted && b1Green && pb1Convicted && b2Green && pb2Convicted && b3Green && pb3Convicted && r1RefusedT2)) {
  console.error('K-GATE: RED gate or unconvicted plant; refusing to read!');
  process.exit(1);
}

// ============================================================================
// LINE L1 DIRECT WASM-S1 READ: Fourier transform of kernel.wasm S1 vs B2/QVM pins
// ============================================================================
function s1FourierMx(mode) {
  const evalCol = (box) => {
    let ur = 0, ui = 0, dr = 0, di = 0;
    let k = 0;
    for (let dz = -2; dz <= 2; dz++) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const s = box[k++];
          if (s[0] === 0 && s[1] === 0 && s[2] === 0 && s[3] === 0) continue;
          const arg = -(Math.PI / 32.0) * (mode[0] * dx + mode[1] * dy + mode[2] * dz);
          const c = Math.cos(arg), sn = Math.sin(arg);
          ur += c * s[0] - sn * s[1];
          ui += c * s[1] + sn * s[0];
          dr += c * s[2] - sn * s[3];
          di += c * s[3] + sn * s[2];
        }
      }
    }
    return [[ur, ui], [dr, di]];
  };
  const c0 = evalCol(s1Col0.box);
  const c1 = evalCol(s1Col1.box);
  return [[c0[0], c1[0]], [c0[1], c1[1]]];
}
const H = Math.SQRT1_2;
const PROBES_1Q = { '0': [[1, 0], [0, 0]], '1': [[0, 0], [1, 0]], '+': [[H, 0], [H, 0]], '+i': [[H, 0], [0, H]] };
function blochProbs(u, psi) {
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const a0 = add(mul(u[0][0], psi[0]), mul(u[0][1], psi[1]));
  const a1 = add(mul(u[1][0], psi[0]), mul(u[1][1], psi[1]));
  const p0 = a0[0] * a0[0] + a0[1] * a0[1];
  const p1 = a1[0] * a1[0] + a1[1] * a1[1];
  const crRe = a0[0] * a1[0] + a0[1] * a1[1];
  const crIm = a0[0] * a1[1] - a0[1] * a1[0];
  return { bloch: [2 * crRe, 2 * crIm, p0 - p1], probs: [p0, p1] };
}

let l1WasmMaxErr = 0.0;
for (const t of pins.g1_targets) {
  const u = s1FourierMx(t.mode);
  const got = blochProbs(u, PROBES_1Q[t.state]);
  for (let j = 0; j < 3; j++) l1WasmMaxErr = Math.max(l1WasmMaxErr, Math.abs(got.bloch[j] - t.bloch[j]));
  for (let j = 0; j < 2; j++) l1WasmMaxErr = Math.max(l1WasmMaxErr, Math.abs(got.probs[j] - t.probs[j]));
}
console.log(`LINE L1 (kernel.wasm S1 direct Fourier vs B2/QVM 28/28): max_err=${l1WasmMaxErr.toExponential(3)} (<= 1e-12: ${l1WasmMaxErr <= 1e-12})`);

// ============================================================================
// LINE L2 DIRECT WASM-S1R READ
// ============================================================================
let l2WasmMaxGErr = 0.0;
for (const r of l2WasmMeas) {
  l2WasmMaxGErr = Math.max(l2WasmMaxGErr, r.gErr);
  console.log(`  WASM S1R T=${r.T}: e_meas=${r.eMeas.toFixed(8)} g_meas=${r.gMeas.toFixed(8)} |dg_th|=${r.gErr.toExponential(3)} |dg_ref|=${r.gDiffRef.toExponential(3)}`);
}
console.log(`LINE L2 (kernel.wasm S1R direct coupling): max_|dg|=${l2WasmMaxGErr.toExponential(3)} (<= 1e-11: ${l2WasmMaxGErr <= 1e-11}), r1_init(2,15,0)==0: ${r1RefusedT2}`);

// ============================================================================
// LINE L3 S0-S4 EXPORT AUDIT (verifying K-GEN on unmodified kernel.wasm)
// ============================================================================
const kExports = WebAssembly.Module.exports(kMod).map((e) => e.name).sort();
const hasTwoSpinorExport = kExports.some((n) => /(two_spin|u_read|b2_|k_contact|ctrl_frame)/i.test(n));
console.log(`LINE L3 (kernel.wasm S0-S4 export audit): ${kExports.length} exports, two-spinor B2 export present=${hasTwoSpinorExport} -> K-GEN names {E-SHIFT, E-BATH, E-COUP}`);

if (l1WasmMaxErr > 1e-12 || l2WasmMaxGErr > 1e-11 || hasTwoSpinorExport) {
  console.error('B2-BRIDGE WASM READ FAILED');
  process.exit(1);
}
console.log('B2-BRIDGE WASM+RUST+QVM THREE-WAY READ: ALL GREEN');
