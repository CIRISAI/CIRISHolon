// Tier DP1 harness for DRIVE-PROGRAM-1: gates G0 to G8, their plants, and the lines L1 to L4.
// Stake: conformance/omega/DRIVE_PROGRAM1_STAKE.md (frozen 344bd2e9).
// Usage:
//   node gate_drive_program1.mjs gates <ref_gates.json> [dp1.wasm]
//   node gate_drive_program1.mjs plant <P-G0|P-G1|...|P-G8> <ref_gates.json> <plant.wasm>
//   node gate_drive_program1.mjs reads <ref_reads.json> [dp1.wasm]
// The referee's JSON comes from `cargo run --release -p holon-closure --example drive_program1 -- <gates|reads>`.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const here = dirname(fileURLToPath(import.meta.url));
const OFF = 0xcbf29ce484222325n;
const PRIME = 0x100000001b3n;
const M64 = (1n << 64n) - 1n;
const hex = (v) => BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const feed = (h, v) => {
  let x = BigInt.asUintN(64, v);
  for (let i = 0; i < 8; i++) {
    h = ((h ^ (x & 0xffn)) * PRIME) & M64;
    x >>= 8n;
  }
  return h;
};
const listDigest = (ds) => ds.reduce((h, d) => feed(h, d), OFF);

const DIG = 0x60000, FLAG = 0xe0000, X2T = 0xf0000, TAPE = 0x20000, WIN = 0x700000;

async function load(path) {
  const mod = new WebAssembly.Module(readFileSync(path));
  const imports = WebAssembly.Module.imports(mod).length;
  if (imports !== 0) return { imports, X: null };
  const inst = await WebAssembly.instantiate(mod, {});
  return { imports, X: inst.exports };
}

// ---------------------------------------------------------------- BARRINGTON-1's programs
const PARTS = { id: 0, a: 1, ai: 2, x: 3, xi: 4, y: 5, yi: 6, c: 7, ci: 8 };
const B1_MODES = [[0, 0, 0], [8, 0, 0], [24, 0, 0], [0, 0, 2], [0, 0, 30], [0, 4, 0], [0, 28, 0], [0, 0, 24], [0, 0, 8]];
const STARTS = [[8, 4, 2], [1, 1, 1], [24, 12, 6], [8, 28, 30]];
const SET_S = [[0, 0, 0], [1, 1, 1], [-1, -1, -1], [2, 1, 1], [1, 2, 1], [1, 1, 2], [2, 2, 2], [3, 3, 3], [4, 4, 4],
  [-4, -4, -4], [1, 0, 0], [0, 1, 0], [0, 0, 1], [2, -3, 5], [5, 7, -3], [16, 16, 16]];
const X2_MODES = [[0, 0, 0], [8, 0, 0], [24, 0, 0], [0, 0, 2], [0, 0, 30], [0, 4, 0], [0, 28, 0], [0, 0, 24], [0, 0, 8],
  [0, 2, 0], [0, 30, 0], [0, 0, 1], [0, 0, 31], [0, 0, 28], [0, 0, 4]];
const inv = (f) => {
  const pairs = [[1, 2], [3, 4], [5, 6], [7, 8]];
  if (f === 0) return 0;
  for (const [u, v] of pairs) { if (f === u) return v; if (f === v) return u; }
  throw new Error(`no inverse for ${f}`);
};
const invProg = (p) => [...p].reverse().map((i) => (i.k === 0 ? { k: 0, f: inv(i.f) } : { k: 1, b: i.b, f1: inv(i.f1), f0: inv(i.f0) }));
const andProg = (p, q) => {
  const pa = [{ k: 0, f: PARTS.yi }, ...p, { k: 0, f: PARTS.y }];
  const qb = [{ k: 0, f: PARTS.x }, { k: 0, f: PARTS.yi }, ...q, { k: 0, f: PARTS.y }, { k: 0, f: PARTS.xi }];
  return [...pa, ...qb, ...invProg(pa), ...invProg(qb)];
};
const notProg = (p) => [{ k: 0, f: PARTS.a }, ...p, { k: 0, f: PARTS.ci }, { k: 0, f: PARTS.ai }];
const nandTree = (d, lo) => {
  if (d === 0) return [{ k: 1, b: lo, f1: PARTS.c, f0: PARTS.id }];
  const h = 1 << (d - 1);
  return notProg(andProg(nandTree(d - 1, lo), nandTree(d - 1, lo + h)));
};
const nandValue = (d, lo, w) => {
  if (d === 0) return ((w >> BigInt(lo)) & 1n) === 1n;
  const h = 1 << (d - 1);
  return !(nandValue(d - 1, lo, w) && nandValue(d - 1, lo + h, w));
};
function settingsFor(X, k) {
  return B1_MODES.map((t) => [0, 1, 2].map((a) => X.dp_rep(k[a], t[a])));
}
function writeTape(X, d, st) {
  const prog = nandTree(d, 0);
  const dv = new DataView(X.memory.buffer);
  prog.forEach((ins, i) => {
    const o = TAPE + i * 32;
    const m = ins.k === 0 ? st[ins.f] : st[ins.f1];
    const n = ins.k === 0 ? [0, 0, 0] : st[ins.f0];
    const rec = [ins.k, ins.k === 0 ? 0 : ins.b, ...m, ...n];
    rec.forEach((v, j) => dv.setInt32(o + 4 * j, v, true));
  });
  return prog.length;
}
function splitmixInputs(n) {
  const v = [0n, 0xffffffffn];
  let s = 0x4241525231n;
  for (let i = 0; i < n; i++) {
    s = (s + 0x9e3779b97f4a7c15n) & M64;
    let z = s;
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & M64;
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & M64;
    z = z ^ (z >> 31n);
    v.push(z & 0xffffffffn);
  }
  return v;
}

// ---------------------------------------------------------------- worker: one slice of a program run
if (!isMainThread) {
  const { wasm, k, d, st, inputs } = workerData;
  const { X } = await load(wasm);
  X.dp_prog_init(...k);
  const len = writeTape(X, d, st);
  const dv = new DataView(X.memory.buffer);
  inputs.forEach((w, i) => dv.setBigInt64(WIN + 8 * i, w, true));
  X.dp_prog_batch(len, WIN, inputs.length);
  const digs = new BigInt64Array(X.memory.buffer.slice(DIG, DIG + 8 * inputs.length));
  const flags = new Uint8Array(X.memory.buffer.slice(FLAG, FLAG + inputs.length));
  parentPort.postMessage({ digs, flags, frames: X.dp_frames_applied(), mode: [0, 1, 2].map((a) => X.dp_mode(a)) });
}

async function runProgram(wasm, k, d, st, inputs, nworkers) {
  const per = Math.ceil(inputs.length / nworkers);
  const parts = [];
  for (let t = 0; t < nworkers && t * per < inputs.length; t++) {
    const slice = inputs.slice(t * per, (t + 1) * per);
    parts.push(new Promise((res, rej) => {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: { wasm, k, d, st, inputs: slice } });
      w.on('message', res);
      w.on('error', rej);
    }));
  }
  const out = await Promise.all(parts);
  const digs = out.flatMap((o) => [...o.digs]);
  const flags = out.flatMap((o) => [...o.flags]);
  const frames = out.reduce((s, o) => s + o.frames, 0n);
  const modeOk = out.every((o) => o.mode.every((v, a) => v === k[a]));
  return { digs, flags, frames, modeOk };
}

// ---------------------------------------------------------------- the line walk helpers
function lineFields(X, M, t2, t3, T) {
  X.dp_line_start();
  const out = [];
  for (let t = 1; t <= T; t++) {
    X.dp_line_frame(M, t2, t3);
    const p = X.dp_field_ptr();
    out.push({
      e: X.dp_field_e(),
      bytes: new Uint8Array(X.memory.buffer.slice(p, p + 145 * 1024)),
      digest: X.dp_field_digest(),
      norm2: X.dp_field_norm_two(),
    });
  }
  return out;
}
const siteNonzero = (f, y) => {
  if (y < -72 || y > 72) return false;
  const o = (y + 72) * 1024;
  for (let i = 0; i < 1024; i++) if (f.bytes[o + i] !== 0) return true;
  return false;
};
const siteEq = (f, y, g, z) => {
  const zero = (h, u) => u < -72 || u > 72;
  if (zero(f, y) || zero(g, z)) return !siteNonzero(f, y) && !siteNonzero(g, z);
  const a = (y + 72) * 1024, b = (z + 72) * 1024;
  for (let i = 0; i < 1024; i++) if (f.bytes[a + i] !== g.bytes[b + i]) return false;
  return true;
};
function g7Checks(fs, f1s, M) {
  let beyond = true, attained = true, lattice = true, dil = true;
  fs.forEach((f, ti) => {
    const t = ti + 1, fr = 2 * M * t;
    for (let y = -72; y <= 72; y++) {
      if (Math.abs(y) > fr && siteNonzero(f, y)) beyond = false;
      if (((y % (2 * M)) + 2 * M) % (2 * M) !== 0 && siteNonzero(f, y)) lattice = false;
    }
    if (!siteNonzero(f, fr) || !siteNonzero(f, -fr)) attained = false;
    const g = f1s[ti];
    if (f.e !== g.e) dil = false;
    for (let y = -72; y <= 72; y++) if (M * y >= -72 && M * y <= 72 && !siteEq(f, M * y, g, y)) dil = false;
  });
  return { beyond, attained, lattice, dil };
}

// ---------------------------------------------------------------- gates
function trapGuard(fn) {
  try { return { ok: true, v: fn() }; } catch (e) { return { ok: false, err: String(e) }; }
}
async function gates(ref, wasmPath, only) {
  const t0 = Date.now();
  const R = {};
  const { imports, X } = await load(wasmPath);
  // G0
  let validated = true;
  try { execSync(`wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types "${wasmPath}"`, { stdio: 'pipe' }); } catch { validated = false; }
  let isolated = true;
  try { execSync('git diff --quiet origin/main -- engine/kernel/src engine/kernel/kernel.wasm', { cwd: join(here, '..', '..'), stdio: 'pipe' }); } catch { isolated = false; }
  R.G0 = { green: imports === 0 && validated && isolated, imports, validated, isolated };
  if (!X) return { R, X };
  const want = (k) => ref[k];
  // G1, G2
  X.dp_reset_counts();
  const g = trapGuard(() => {
    const out = {};
    out.turns = hex(X.dp_g1_turns());
    out.frames = hex(X.dp_g1_frames(0, 32768));
    out.unit = Number(X.dp_unit());
    X.dp_reset_counts();
    out.driven = SET_S.map((m) => {
      X.dp_g4(m[0], m[1], m[2], 0, 32768);
      return hex(X.dp_fnv_list(DIG, 32768));
    });
    out.g4 = Number(X.dp_cnt());
    return out;
  });
  if (!g.ok) {
    R.G3 = { green: false, trap: g.err };
    return { R, X };
  }
  const v = g.v;
  const pairs = [['turns', v.turns, want('g1_turns')], ['frames', v.frames, want('g1_frames')],
    ...v.driven.map((d, i) => [`driven_${i}`, d, want(`g1_driven_${i}`)])];
  const same = pairs.filter((p) => p[1] === p[2]).length;
  R.G1 = { green: same === 18 && pairs.length === 18, same, of: pairs.length, turns: v.turns, frames: v.frames };
  R.G2 = { green: v.unit === 32960, unitary: v.unit, of: 32960 };
  R.G4 = { green: v.g4 === 524288 && ref.g4_equal === 524288, tier: v.g4, referee: ref.g4_equal, of: 524288 };
  // G5
  const lens = [0, 1, 2, 3, 4, 5].map((d) => nandTree(d, 0).length);
  const lensOk = lens.every((n, d) => n === 6 * 4 ** d - 5);
  let setOk = true;
  const maxset = [];
  const stTier = STARTS.map((k) => {
    const st = settingsFor(X, k);
    if (only === 'P-G5') st[PARTS.c] = [0, 0, -3];
    let mx = 0;
    st.forEach((m, f) => [0, 1, 2].forEach((a) => {
      const p = 32 / gcd32(k[a]);
      if ((((m[a] * k[a] - B1_MODES[f][a]) % 32) + 32) % 32 !== 0) setOk = false;
      if (!(2 * m[a] > -p && 2 * m[a] <= p)) setOk = false;
      mx = Math.max(mx, Math.abs(m[a]));
    }));
    maxset.push(mx);
    const refSt = JSON.parse(ref[`settings_${k[0]}_${k[1]}_${k[2]}`]);
    if (JSON.stringify(refSt) !== JSON.stringify(st)) setOk = false;
    return st;
  });
  const maxOk = JSON.stringify(maxset) === JSON.stringify([4, 8, 5, 4]);
  // the tier's own values at d = 1 against the formula (a check on the plant's effect too)
  // a trap here (or in G6 to G8 below) is G3's: it is caught and read RED, never left to end the run
  let d1ok = false;
  try {
    const d1 = await runProgram(wasmPath, STARTS[0], 1, stTier[0], [0n, 1n, 2n, 3n], 1);
    d1ok = d1.flags.every((fl, w) => fl === (nandValue(1, 0, BigInt(w)) ? 1 : 2));
  } catch (e) {
    R.G3 = { green: false, trap: String(e) };
  }
  R.G5 = { green: lensOk && setOk && maxOk && ref.g5_c_equal === 20 && d1ok, lengths: lens, settings_ok: setOk, max: maxset,
    referee_c_equal: ref.g5_c_equal, tier_d1_values_right: d1ok };
  // G6, G7, G8 (a trap is G3's)
  const lg = trapGuard(() => lineGates(X, ref, R));
  if (!lg.ok) R.G3 = { green: false, trap: lg.err };
  if (!R.G3) R.G3 = { green: true, trap: null };
  R.seconds = (Date.now() - t0) / 1000;
  return { R, X };
}
function lineGates(X, ref, R) {
  const f1 = lineFields(X, 1, 5, 3, 8);
  let norms = 0;
  const g7 = { beyond: true, attained: true, lattice: true, dil: true };
  const g7dig = [];
  for (let M = 1; M <= 4; M++) {
    const fs = M === 1 ? f1 : lineFields(X, M, 5, 3, 8);
    norms += fs.filter((f) => f.norm2 === 1).length;
    const c = g7Checks(fs, f1, M);
    for (const k of Object.keys(g7)) g7[k] = g7[k] && c[k];
    g7dig.push(hex(listDigest(fs.map((f) => f.digest))) === ref[`g7_fields_M${M}`]);
  }
  R.G6 = { green: norms === 32, norm_two: norms, of: 32 };
  R.G7 = { green: g7.beyond && g7.attained && g7.lattice && g7.dil && g7dig.every(Boolean), ...g7, digests_same: g7dig.filter(Boolean).length,
    referee: [ref.g7_beyond_zero, ref.g7_attained, ref.g7_on_lattice, ref.g7_dilation] };
  // G8
  X.dp_reset_counts();
  const g8d = [];
  for (let i = 0; i < 1024; i++) {
    X.dp_line_start();
    X.dp_line_frame(1, i >> 5, i & 31);
    g8d.push(X.dp_g8(i >> 5, i & 31));
  }
  const g8n = Number(X.dp_cnt());
  R.G8 = { green: g8n === 32768 && hex(listDigest(g8d)) === ref.g8_digest && ref.g8_equal === 32768, equal: g8n, of: 32768,
    digest_same: hex(listDigest(g8d)) === ref.g8_digest };
}
function gcd32(k) {
  let a = ((k % 32) + 32) % 32, b = 32;
  while (a) [a, b] = [b % a, a];
  return b;
}

// ---------------------------------------------------------------- plants
async function plant(name, ref, wasmPath) {
  if (name === 'P-G3') {
    const { X } = await load(wasmPath);
    const r = trapGuard(() => X.dp_driven_digest(0, 0, 0, 16, 16, 16));
    return { plant: name, gate: 'G3', convicted: !r.ok, detail: r.ok ? 'run completed' : r.err };
  }
  const { R } = await gates(ref, wasmPath, name);
  const gate = { 'P-G0': 'G0', 'P-G1': 'G1', 'P-G2': 'G2', 'P-G4': 'G4', 'P-G5': 'G5', 'P-G6': 'G6', 'P-G7a': 'G7', 'P-G7b': 'G7', 'P-G8': 'G8' }[name];
  const r = R[gate];
  return { plant: name, gate, convicted: r !== undefined && r.green === false, detail: r };
}

// ---------------------------------------------------------------- reads
async function reads(ref, wasmPath, nworkers) {
  const t0 = Date.now();
  const { X } = await load(wasmPath);
  const out = {};
  const lines = {};
  // L2a
  let frames = 0n, right = 0, modeOk = true, countOk = true, digSame = 0, digOf = 0;
  for (const [si, k] of STARTS.entries()) {
    const st = settingsFor(X, k);
    for (const d of si === 0 ? [1, 2, 3, 4, 5] : [1, 2, 3]) {
      const inputs = d === 5 ? splitmixInputs(4096) : Array.from({ length: 2 ** (2 ** d) }, (_, i) => BigInt(i));
      const r = await runProgram(wasmPath, k, d, st, inputs, d >= 4 ? nworkers : 1);
      const len = nandTree(d, 0).length;
      frames += r.frames;
      if (r.frames !== BigInt(len * inputs.length)) countOk = false;
      modeOk = modeOk && r.modeOk;
      r.flags.forEach((fl, i) => { if (fl === (nandValue(d, 0, inputs[i]) ? 1 : 2)) right++; });
      const dg = hex(listDigest(r.digs));
      const key = `l2a_${k[0]}_${k[1]}_${k[2]}_d${d}`;
      digOf++;
      if (dg === ref[key]) digSame++;
      out[key] = dg;
    }
  }
  out.l2a_frames = Number(frames);
  out.l2a_values_right = right;
  out.l2a_digests_same = `${digSame}/${digOf}`;
  out.l2a_seconds = (Date.now() - t0) / 1000;
  const l2aTotal = 125887462;
  lines.L2a = digSame !== digOf ? 'L2-INSTRUMENT'
    : (right !== ref.l2a_values_right || right !== 65536 + 4 + 16 + 256 + 4098 + 3 * (4 + 16 + 256) || !modeOk || !countOk || Number(frames) !== l2aTotal) ? 'L2-OFF' : 'L2-RUNS';
  out.l2a_mode_unchanged = modeOk;
  out.l2a_counts_ok = countOk;
  // L2b
  const t1 = Date.now();
  const qd = X.dp_l2b_class(8, 8, 8, -1, 2, 0);
  out.l2b_q_distinct = X.dp_ngen();
  out.l2b_q_order = X.dp_close(128);
  out.l2b_q_maxord = X.dp_maxord(128);
  X.dp_l2b_class(4, 4, 4, -3, 4, 1);
  out.l2b_o_distinct = X.dp_ngen();
  out.l2b_o_order = X.dp_close(128);
  out.l2b_o_maxord = X.dp_maxord(128);
  const dd = X.dp_l2b_class(4, 4, 4, -3, 4, 0);
  out.l2b_dense_distinct = X.dp_ngen();
  out.l2b_dense_trace_outside = X.dp_trout();
  out.l2b_dense_passes_cap = X.dp_close(128) === 0;
  const tf = X.dp_triple();
  out.l2b_triple = (tf & 1) === 1;
  out.l2b_not_condition = (tf & 2) === 2;
  out.l2b_c_is_a_reachable_frame = (tf & 4) === 4;
  const dv = new DataView(X.memory.buffer);
  out.l2b_digest = hex(listDigest([0, 1, 2, 3].map((i) => dv.getBigUint64(DIG + 8 * i, true)).concat([BigInt.asUintN(64, dd)])));
  void qd;
  const l2bSame = ['l2b_q_distinct', 'l2b_q_order', 'l2b_q_maxord', 'l2b_o_distinct', 'l2b_o_order', 'l2b_o_maxord', 'l2b_dense_distinct',
    'l2b_dense_passes_cap', 'l2b_dense_trace_outside', 'l2b_triple', 'l2b_not_condition', 'l2b_c_is_a_reachable_frame', 'l2b_digest']
    .every((k) => out[k] === ref[k]);
  const seven = [out.l2b_q_order === 8, out.l2b_q_maxord === 4, out.l2b_o_order === 48, out.l2b_o_maxord === 8, out.l2b_dense_passes_cap,
    out.l2b_dense_trace_outside > 0, out.l2b_triple];
  out.l2b_conditions = seven.map((b) => (b ? 1 : 0)).join('');
  lines.L2b = !l2bSame ? 'L2B-INSTRUMENT' : seven.every(Boolean) ? 'L2B-AS-DERIVED' : 'L2B-OFF';
  out.l2b_seconds = (Date.now() - t1) / 1000;
  // L3
  const t2 = Date.now();
  X2_MODES.forEach((t, i) => t.forEach((v, a) => dv.setInt32(X2T + 12 * i + 4 * a, v, true)));
  X.dp_reset_counts();
  const nU8 = X.dp_l3a(0, 32768);
  out.l3_u8_starts = nU8;
  out.l3a_equal = Number(X.dp_cnt());
  out.l3a_digest = hex(X.dp_fnv_list(DIG, nU8));
  X.dp_l3b();
  const counts = new Uint8Array(X.memory.buffer.slice(FLAG, FLAG + 32768));
  let matchDerived = true, with15 = 0, iffU8 = true;
  for (let i = 0; i < 32768; i++) {
    const k = [i >> 10, (i >> 5) & 31, i & 31];
    const derived = X2_MODES.filter((t) => [0, 1, 2].every((a) => t[a] % gcd32(k[a]) === 0)).length;
    if (counts[i] !== derived) matchDerived = false;
    if (counts[i] === 15) with15++;
    const u8 = k[0] % 16 !== 0 && k[1] % 4 !== 0 && k[2] % 2 === 1;
    if ((counts[i] === 15) !== u8) iffU8 = false;
  }
  out.l3b_match_derived = matchDerived;
  out.l3b_starts_with_15 = with15;
  out.l3b_15_iff_u8 = iffU8;
  out.l3b_digest = hex(X.dp_fnv_bytes(OFF, FLAG, 32768));
  X.dp_reset_counts();
  X.dp_l3c(0, 32768);
  out.l3c_equal = Number(X.dp_cnt());
  out.l3c_digest = hex(X.dp_fnv_list(DIG, 32768));
  const l3Same = ['l3_u8_starts', 'l3a_equal', 'l3a_digest', 'l3b_match_derived', 'l3b_starts_with_15', 'l3b_15_iff_u8', 'l3b_digest', 'l3c_equal', 'l3c_digest']
    .every((k) => out[k] === ref[k]);
  const l3ok = nU8 === 11520 && out.l3a_equal === 172800 && matchDerived && with15 === 11520 && iffU8 && out.l3c_equal === 32768;
  lines.L3 = !l3Same ? 'L3-INSTRUMENT' : l3ok ? 'L3-SAME' : 'L3-DIFFERS';
  // reported: reach by matrix
  X.dp_table_build();
  out.frames_distinct = X.dp_distinct_frames();
  const gs = [1, 2, 4, 8, 16, 32];
  const nk = (g) => Array.from({ length: 32 }, (_, k) => k).filter((k) => gcd32(k) === g).length;
  let prof = '', all15 = 0;
  for (const g0 of gs) for (const g1 of gs) for (const g2 of gs) {
    const n = X.dp_reach_profile(g0, g1, g2);
    prof += `${n},`;
    if (n === 15) all15 += nk(g0) * nk(g1) * nk(g2);
  }
  out.rep_matrix_profile_counts = prof;
  out.rep_starts_all15_by_matrix = all15;
  out.l3_seconds = (Date.now() - t2) / 1000;
  // L4
  const t3 = Date.now();
  const fs1 = lineFields(X, 1, 5, 3, 8);
  const holes = [];
  fs1.forEach((f, ti) => { const t = ti + 1; for (let y = -2 * t; y <= 2 * t; y += 2) if (!siteNonzero(f, y)) holes.push(`(${t}, ${y})`); });
  out.l4_holes = `[${holes.join(', ')}]`;
  const fd = [];
  let tstar = '';
  for (let M = 1; M <= 4; M++) {
    const fs = M === 1 ? fs1 : lineFields(X, M, 5, 3, 8);
    fd.push(listDigest(fs.map((f) => f.digest)));
    for (const s of [1, M]) {
      tstar += `M${M}s${s}:`;
      for (let n = 3; n <= 17; n += 2) {
        const h = (n - 1) / 2;
        let ts = 'none';
        for (let ti = 0; ti < 8; ti++) {
          let all = true;
          for (let j = -h; j <= h; j++) if (!siteNonzero(fs[ti], 2 * s * j)) { all = false; break; }
          if (all) { ts = String(ti + 1); break; }
        }
        tstar += `${ts},`;
      }
      tstar += ';';
    }
  }
  out.l4_digest = hex(listDigest(fd));
  out.l4_tstar = tstar;
  // reported: census and the 3D sum
  let cs = 0, ch = 0, cf = 0;
  const cd = [];
  X.dp_sum_reset();
  for (let i = 0; i < 1024; i++) {
    X.dp_line_start();
    let short = false, hole = false;
    const ds = [];
    for (let t = 1; t <= 8; t++) {
      X.dp_line_frame(1, i >> 5, i & 31);
      X.dp_sum_add(t);
      ds.push(X.dp_field_digest());
      if (!X.dp_field_nonzero(2 * t) || !X.dp_field_nonzero(-2 * t)) short = true;
      for (let y = -2 * t + 2; y <= 2 * t - 2; y += 2) if (!X.dp_field_nonzero(y)) hole = true;
    }
    if (short) cs++; else if (hole) ch++; else cf++;
    cd.push(listDigest(ds));
  }
  out.census_short = cs; out.census_holes = ch; out.census_filled = cf;
  out.census_digest = hex(listDigest(cd));
  let s3 = '';
  const sd = [];
  for (let t = 1; t <= 8; t++) {
    X.dp_sum_to_field(t);
    sd.push(X.dp_field_digest());
    const hs = [];
    for (let y = -2 * t; y <= 2 * t; y += 2) if (!X.dp_field_nonzero(y)) hs.push(y);
    s3 += `T${t}:[${hs.join(', ')}];`;
  }
  out.rep_3d_holes = s3;
  out.rep_3d_digest = hex(listDigest(sd));
  const f00 = lineFields(X, 1, 0, 0, 8);
  out.rep_00_holes = f00.reduce((s, f, ti) => { const t = ti + 1; let n = 0; for (let y = -2 * t + 2; y <= 2 * t - 2; y += 2) if (!siteNonzero(f, y)) n++; return s + n; }, 0);
  out.l4_seconds = (Date.now() - t3) / 1000;
  const l4Same = ['l4_holes', 'l4_digest', 'l4_tstar'].every((k) => out[k] === ref[k]);
  lines.L4 = !l4Same ? 'L4-INSTRUMENT' : holes.length > 0 ? 'L4-HOLES' : 'L4-FILLED';
  const repSame = ['frames_distinct', 'rep_matrix_profile_counts', 'rep_starts_all15_by_matrix', 'census_short', 'census_holes', 'census_filled',
    'census_digest', 'rep_3d_holes', 'rep_3d_digest', 'rep_00_holes'].filter((k) => out[k] !== ref[k]);
  out.reported_differing_from_referee = repSame;
  out.seconds = (Date.now() - t0) / 1000;
  return { out, lines };
}

// ---------------------------------------------------------------- main
if (isMainThread) {
  const [mode, a1, a2, a3] = process.argv.slice(2);
  const wasmDefault = join(here, 'dp1', 'dp1.wasm');
  if (mode === 'gates') {
    const ref = JSON.parse(readFileSync(a1, 'utf8'));
    const { R } = await gates(ref, a2 ?? wasmDefault);
    const order = ['G0', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8'];
    for (const g of order) console.log(`${g} ${R[g] ? (R[g].green ? 'GREEN' : 'RED') : 'NOT RUN'} ${JSON.stringify(R[g] ?? {})}`);
    const green = order.every((g) => R[g] && R[g].green);
    console.log(`GATES ${green ? 'GREEN' : 'RED'} ${order.filter((g) => R[g] && R[g].green).length}/9 seconds=${R.seconds}`);
    process.exit(green ? 0 : 1);
  } else if (mode === 'plant') {
    const ref = JSON.parse(readFileSync(a2, 'utf8'));
    const r = await plant(a1, ref, a3);
    console.log(`${r.plant} -> ${r.gate} ${r.convicted ? 'CONVICTED' : 'NOT CONVICTED'} ${JSON.stringify(r.detail)}`);
    process.exit(r.convicted ? 0 : 1);
  } else if (mode === 'reads') {
    const ref = JSON.parse(readFileSync(a1, 'utf8'));
    const nworkers = Math.max(1, Math.min(4, Number(process.env.DP1_WORKERS ?? 4)));
    const { out, lines } = await reads(ref, a2 ?? wasmDefault, nworkers);
    console.log(JSON.stringify(out, null, 1));
    for (const [l, b] of Object.entries(lines)) console.log(`${l} ${b}`);
  } else if (mode === 'reported') {
    // section 6: the NAND trees from (4,4,4) on BARRINGTON-1's 8-grid triple, and the census's hole modes
    const ref = JSON.parse(readFileSync(a1, 'utf8'));
    const wasm = a2 ?? wasmDefault;
    const { X } = await load(wasm);
    X.dp_l2b_class(4, 4, 4, -3, 4, 0);
    X.dp_triple();
    const cd = new DataView(X.memory.buffer).getBigUint64(DIG + 24, true);
    let mc = null;
    for (let m0 = -3; m0 <= 4 && !mc; m0++) for (let m1 = -3; m1 <= 4 && !mc; m1++) for (let m2 = -3; m2 <= 4 && !mc; m2++) {
      if (BigInt.asUintN(64, X.dp_driven_digest(4, 4, 4, m0, m1, m2)) === cd) mc = [m0, m1, m2];
    }
    const out = { n8_c_setting: `[${mc.join(', ')}]` };
    const st = [[0, 0, 0], [0, 2, 1], [0, -2, -1], [3, 1, 1], [-3, -1, -1], [0, 0, 2], [0, 0, -2], mc, mc.map((v) => -v)];
    const k4 = [4, 4, 4];
    const leaf = await runProgram(wasm, k4, 0, st, [1n, 0n], 1); // depth 0: the leaf alone gives c and 1
    const [dc, di] = leaf.digs.map((d) => BigInt.asUintN(64, d));
    let right = 0, n = 0;
    for (let d = 1; d <= 3; d++) {
      const inputs = Array.from({ length: 2 ** (2 ** d) }, (_, i) => BigInt(i));
      const r = await runProgram(wasm, k4, d, st, inputs, 1);
      r.digs.forEach((g, i) => { n++; if (BigInt.asUintN(64, g) === (nandValue(d, 0, inputs[i]) ? dc : di)) right++; });
      out[`n8_d${d}`] = hex(listDigest(r.digs));
    }
    out.n8_values_right = right;
    out.n8_inputs = n;
    const hm = [];
    for (let i = 0; i < 1024; i++) {
      X.dp_line_start();
      let short = false, hole = false;
      for (let t = 1; t <= 8; t++) {
        X.dp_line_frame(1, i >> 5, i & 31);
        if (!X.dp_field_nonzero(2 * t) || !X.dp_field_nonzero(-2 * t)) short = true;
        for (let y = -2 * t + 2; y <= 2 * t - 2; y += 2) if (!X.dp_field_nonzero(y)) hole = true;
      }
      if (hole && !short) hm.push(`(${i >> 5},${i & 31})`);
    }
    out.census_hole_modes = hm.join(' ');
    out.differing_from_referee = Object.keys(out).filter((k) => out[k] !== ref[k]);
    console.log(JSON.stringify(out, null, 1));
  } else {
    console.error('usage: gate_drive_program1.mjs gates|plant|reads|reported ...');
    process.exit(2);
  }
}
