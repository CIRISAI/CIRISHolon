// cores.mjs: the 27 cores, the 7 sequences and the 2 reset files of GW-INFER-1, their sha256 list and the ZEROS
// counts (README sections 2.1, 2.2, 3.1, 11.1; stake sections 4 and 5), and plant P3 (README 9.6).
//   node cores.mjs --out $S/data [--only <CORE>] [--seed-gi-plus-one]
// A generator: it writes bytes by rule and runs no engine. Every rule below cites the stake line it carries out
// (conformance/omega/GW_INFER1_STAKE.md). It prints no digest and no count over a core's values (README 12, row A1;
// Amendment 1, item 6, point 4): the digests go to cores.sha256 and the counts to cores.counts.json only.

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { endianness } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { CORES, SEQS, core as coreRow, layout, nfloats } from './lib/names.mjs';

// ---------------------------------------------------------------------------------------------------------------
// The hash (stake line 261, "SPEC_GOLDWORM section 9, with a seed as a parameter"; SPEC_GOLDWORM section 8):
// mix(z) = (z ^ (z >>u 30)) * 0xBF58476D1CE4E5B9; (z ^ (z >>u 27)) * 0x94D049BB133111EB; z ^ (z >>u 31), wrapping;
// at(seed, n) = mix(seed + n * 0x9E3779B97F4A7C15), wrapping.
// ---------------------------------------------------------------------------------------------------------------
const M64 = (1n << 64n) - 1n;
const GAMMA = 0x9E3779B97F4A7C15n;
const C1 = 0xBF58476D1CE4E5B9n;
const C2 = 0x94D049BB133111EBn;

export function mix(z) {
  z &= M64;
  z = ((z ^ (z >> 30n)) * C1) & M64;
  z = ((z ^ (z >> 27n)) * C2) & M64;
  return z ^ (z >> 31n);
}

export function at(seed, n) {
  return mix((BigInt(seed) + BigInt(n) * GAMMA) & M64);
}

// The seeds (stake line 264): SEED_GW "GOLDWORM", the lane's; SEED_GI "GWINFER1", new. ZEROS's seed "GWZEROS1"
// (stake line 272). T3's seed "GW_TEXT3" (stake line 284, the lane's: SPEC_GOLDWORM section 9); T5's "GWINFSE5"
// (stake line 286).
export const SEED_GW = 0x474F4C44574F524Dn;
export const SEED_GI = 0x4757494E46455231n;
export const SEED_ZEROS = 0x47575A45524F5331n;
const SEED_T3 = 0x47575F5445585433n;
const SEED_T5 = 0x4757494E46534535n;

// The skeleton file (stake line 274): RATCHET's model.safetensors, sha256 `31729a9d...3521` in the stake. The stake
// gives the digest abbreviated; the full digest below is the file's at RATCHET's checkout, and both are checked.
const SKELETON_REL = 'docs/kindscope/workbench/model.safetensors';
const SKELETON_SHA256 = '31729a9deb9160b045d399e2775c18972ab7ed7465eb8411b05eb801b3753521';
const SKELETON_STAKE_HEAD = '31729a9d';
const SKELETON_STAKE_TAIL = '3521';

// ---------------------------------------------------------------------------------------------------------------
// The draw rule (stake lines 261 to 263): for tensor k (0 to 75) and element i, m = at(SEED, (k << 32) | i) >>u 40;
// u = f32(m) * 2^-23 - 1.0; the entry is u * 2^-2 for wte, wpe, az, ay; u * 2^-3 for qkv, proj, ut, v; u * 2^-5 for
// s, s2 and every norm bias; 1.0 + u * 2^-3 for every norm weight. Each product by a power of two is exact (u is a
// multiple of 2^-23 in [-1, 1), every entry stays normal or zero); the norm weight's sum needs 26 bits, is exact in
// a double, and is rounded once to f32 by Math.fround, which is the f32 add (SPEC_GOLDWORM section 9, "one f32 add").
// ---------------------------------------------------------------------------------------------------------------
const SCALE = Object.freeze({
  wte: 2 ** -2, wpe: 2 ** -2, az: 2 ** -2, ay: 2 ** -2,
  qkv: 2 ** -3, proj: 2 ** -3, ut: 2 ** -3, v: 2 ** -3,
  s: 2 ** -5, s2: 2 ** -5, lnf_b: 2 ** -5, ln1_b: 2 ** -5, ln2_b: 2 ** -5,
});
const NORM_WEIGHT = new Set(['lnf_w', 'ln1_w', 'ln2_w']);

// drawTensor(seed, t) -> the entries of tensor t ({k, name, n}) by the draw rule.
function drawTensor(seed, t) {
  const out = new Float32Array(t.n);
  // at(SEED, (k << 32) | i) = mix(SEED + ((k << 32) | i) * GAMMA): the argument steps by GAMMA with i.
  let z = (BigInt(seed) + (BigInt(t.k) << 32n) * GAMMA) & M64;
  const weight = NORM_WEIGHT.has(t.name);
  const scale = SCALE[t.name];
  if (!weight && scale === undefined) throw new Error(`cores: no draw scale for tensor ${t.name}`);
  for (let i = 0; i < t.n; i++) {
    const m = Number(mix(z) >> 40n);
    const u = Math.fround(m * 2 ** -23) - 1.0;
    out[i] = weight ? Math.fround(1.0 + u * 2 ** -3) : u * scale;
    z = (z + GAMMA) & M64;
  }
  return out;
}

// draw(seed, q, atoms) -> the whole core of DRAW(seed, q, atoms) in the layout order of SPEC_GOLDWORM section 4
// (stake line 256: "f32 little-endian in the layout order of SPEC_GOLDWORM section 4 (76 tensors), no header").
export function draw(seed, q, atoms) {
  const L = layout(q, atoms);
  const out = new Float32Array(nfloats(q, atoms));
  for (const t of L) out.set(drawTensor(seed, t), t.offset);
  return out;
}

const tensorsNamed = (q, atoms, names) => layout(q, atoms).filter((t) => names.includes(t.name));

// The ungated rule (stake lines 273 and 275): every entry of s and s2 in every block set to +0.0.
function ungate(c, q, atoms) {
  const out = c.slice();
  for (const t of tensorsNamed(q, atoms, ['s', 's2'])) out.fill(0, t.offset, t.offset + t.n);
  return out;
}

// HOT (stake line 270): GI at (32, 192) with every entry of wpe row 131 set to the bits 0x7F61B1E6.
function hot(c) {
  const out = c.slice();
  const wpe = layout(32, 192).find((t) => t.name === 'wpe');
  const bits = new Uint32Array(out.buffer);
  for (let j = 0; j < 192; j++) bits[wpe.offset + 131 * 192 + j] = 0x7F61B1E6;
  return out;
}

// COLD (stake line 271): GI at (32, 192), then in every block every entry of ut and of az multiplied by 2^-64 and
// every entry of v multiplied by 2^120; ay, s, s2 as drawn. Each multiply is an exponent shift, exact in f32: every
// drawn entry is zero or at least 2^-26 in magnitude and below 1, so ut and az stay normal and v stays below 2^117.
function cold(c) {
  const out = c.slice();
  for (const t of tensorsNamed(32, 192, ['ut', 'az', 'v'])) {
    const f = t.name === 'v' ? 2 ** 120 : 2 ** -64;
    for (let i = t.offset; i < t.offset + t.n; i++) {
      const x = out[i] * f;
      if (Math.fround(x) !== x) throw new Error(`cores: COLD's multiply is not exact at ${t.name} element ${i - t.offset}`);
      out[i] = x;
    }
  }
  return out;
}

// ZEROS (stake line 272): GI at (32, 192), then entry (k, i) with z = at(0x47575A45524F5331, (k << 32) | i) set to
// +0.0 where z >>u 60 = 0 and to -0.0 where z >>u 60 = 1. The counts are over every tensor and element, whatever the
// entry was (README 3.1, cores.counts.json).
function zeros(c) {
  const out = c.slice();
  let pos = 0;
  let neg = 0;
  for (const t of layout(32, 192)) {
    let z = (SEED_ZEROS + (BigInt(t.k) << 32n) * GAMMA) & M64;
    for (let i = 0; i < t.n; i++) {
      const top = mix(z) >> 60n;
      if (top === 0n) { out[t.offset + i] = 0; pos++; }
      else if (top === 1n) { out[t.offset + i] = -0; neg++; }
      z = (z + GAMMA) & M64;
    }
  }
  return { core: out, counts: { set_pos_zero: pos, set_neg_zero: neg } };
}

// readSafetensors(bytes) -> {name: {dtype, shape, data: Uint8Array}}: an unsigned 64-bit little-endian N, N bytes of
// JSON {name: {dtype, shape, data_offsets: [begin, end]}} (offsets from the end of the JSON), then the data.
export function readSafetensors(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const n = dv.getBigUint64(0, true);
  if (n > BigInt(b.byteLength - 8)) throw new Error('cores: the safetensors header runs past the file');
  const head = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + Number(n))));
  const base = 8 + Number(n);
  const out = {};
  for (const [name, v] of Object.entries(head)) {
    if (name === '__metadata__') continue;
    const [begin, end] = v.data_offsets;
    if (!(Number.isInteger(begin) && Number.isInteger(end) && begin <= end && base + end <= b.byteLength)) {
      throw new Error(`cores: safetensors tensor ${name} has offsets outside the file`);
    }
    out[name] = { dtype: v.dtype, shape: v.shape, data: b.subarray(base + begin, base + end) };
  }
  return out;
}

// The skeleton (stake line 274): GoldWorm v6's own wte, wpe, ln_f, and per block ln1, attn.qkv [576, 192],
// attn.proj [192, 192], ln2, as stored, mapped as RATCHET's abg_export.py lines 58 to 67 map them (the core's parts in
// order: WTE, WPE, LNF weight, LNF bias, then per block ln1w, ln1b, qkv, proj, ln2w, ln2b, ut, s, s2, v, az, ay;
// path1.py reads WTE, WPE, qkv and proj with a reshape only, so each is its stored bytes); the object tensors ut, s,
// s2, v, az, ay drawn by the draw rule with SEED_GI at their own tensor index, atoms 192.
const SKELETON_MAP = (l) => ({
  ln1_w: [`blocks.${l}.ln1.weight`, [192]],
  ln1_b: [`blocks.${l}.ln1.bias`, [192]],
  qkv: [`blocks.${l}.attn.qkv.weight`, [576, 192]],
  proj: [`blocks.${l}.attn.proj.weight`, [192, 192]],
  ln2_w: [`blocks.${l}.ln2.weight`, [192]],
  ln2_b: [`blocks.${l}.ln2.bias`, [192]],
});
const SKELETON_TOP = {
  wte: ['wte.weight', [256, 192]],
  wpe: ['wpe.weight', [256, 192]],
  lnf_w: ['ln_f.weight', [192]],
  lnf_b: ['ln_f.bias', [192]],
};

function skeleton(st, seedGi, q) {
  const atoms = 192;
  const out = draw(seedGi, q, atoms);
  for (const t of layout(q, atoms)) {
    const src = t.block == null ? SKELETON_TOP[t.name] : SKELETON_MAP(t.block)[t.name];
    if (src === undefined) continue; // an object tensor: DRAW(SEED_GI, q, 192)'s entry at its own index
    const [name, shape] = src;
    const x = st[name];
    if (!x) throw new Error(`cores: the skeleton file has no tensor ${name}`);
    if (x.dtype !== 'F32' || JSON.stringify(x.shape) !== JSON.stringify(shape)) {
      throw new Error(`cores: skeleton tensor ${name} is ${x.dtype} ${JSON.stringify(x.shape)}, not F32 ${JSON.stringify(shape)}`);
    }
    if (x.data.byteLength !== 4 * t.n) throw new Error(`cores: skeleton tensor ${name} holds ${x.data.byteLength} bytes, not ${4 * t.n}`);
    new Uint8Array(out.buffer).set(x.data, 4 * t.offset);
  }
  return out;
}

const sha = (b) => createHash('sha256').update(b).digest('hex');

// skeletonBytes() -> the skeleton file's bytes, its sha256 checked against the stake's (stake line 274).
function skeletonBytes() {
  const r = process.env.GW_INFER1_RATCHET;
  if (!r) throw new Error('cores: GW_INFER1_RATCHET is unset; the skeleton cores read its model.safetensors');
  const b = readFileSync(join(r, SKELETON_REL));
  const h = sha(b);
  if (!h.startsWith(SKELETON_STAKE_HEAD) || !h.endsWith(SKELETON_STAKE_TAIL) || h !== SKELETON_SHA256) {
    throw new Error('cores: the skeleton file\'s sha256 is not the stake\'s');
  }
  return b;
}

// ---------------------------------------------------------------------------------------------------------------
// The sequences (stake lines 282 to 288). T1, the bytes 0 .. 255; T2, the ASCII text repeated and cut at 256 bytes;
// T3, byte t is at(GW_TEXT3, t) >>u 56 (T1 to T3 the lane's, SPEC_GOLDWORM section 9); T4, T2's first 100 bytes then
// T1's first 100, reset at 100; T5, byte t is at(GWINFSE5, t) >>u 56; T6, 256 bytes of 0xFF; T7, T5's first 173
// bytes then T2's first 83, reset at 173. The reset is not marked in the file (README 3.1).
// ---------------------------------------------------------------------------------------------------------------
const T2_TEXT = 'A small worm dug a long tunnel under the garden. Each day it found a new stone, and each stone had a story. ';

export function sequences() {
  const T1 = Uint8Array.from({ length: 256 }, (_, t) => t);
  const text = new TextEncoder().encode(T2_TEXT);
  const T2 = Uint8Array.from({ length: 256 }, (_, t) => text[t % text.length]);
  const T3 = Uint8Array.from({ length: 256 }, (_, t) => Number(at(SEED_T3, t) >> 56n));
  const T5 = Uint8Array.from({ length: 256 }, (_, t) => Number(at(SEED_T5, t) >> 56n));
  const T6 = new Uint8Array(256).fill(0xFF);
  const cat = (a, b) => { const o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; };
  const T4 = cat(T2.subarray(0, 100), T1.subarray(0, 100));
  const T7 = cat(T5.subarray(0, 173), T2.subarray(0, 83));
  const out = { T1, T2, T3, T4, T5, T6, T7 };
  for (const s of SEQS) {
    if (out[s.name].length !== s.steps) throw new Error(`cores: ${s.name} has ${out[s.name].length} bytes, not ${s.steps}`);
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The cores (stake lines 266 to 277). A maker holds each DRAW once per seed and shape, so a core built from another
// core's draw (HOT, COLD, ZEROS from GI(32, 192); an ungated core from its gated twin) takes the same bytes.
// ---------------------------------------------------------------------------------------------------------------
export function maker({ seedGiPlusOne = false } = {}) {
  // README 9.6, plant P3: `--seed-gi-plus-one` draws every SEED_GI tensor with SEED_GI + 1 (wrapping).
  const seedGi = seedGiPlusOne ? (SEED_GI + 1n) & M64 : SEED_GI;
  const drawn = new Map();
  const memo = (key, f) => { if (!drawn.has(key)) drawn.set(key, f()); return drawn.get(key); };
  const gw = (q, atoms) => memo(`GW ${q} ${atoms}`, () => draw(SEED_GW, q, atoms));
  const gi = (q, atoms) => memo(`GI ${q} ${atoms}`, () => draw(seedGi, q, atoms));
  let st = null;
  const skel = () => { if (st == null) st = readSafetensors(skeletonBytes()); return st; };
  const counts = {};
  const make = (name) => {
    const c = coreRow(name);
    switch (c.family) {
      case 'pinned': return gw(c.q, c.atoms); // stake line 268: the lane's, DRAW(SEED_GW, q, atoms)
      case 'sweep': return gi(c.q, c.atoms); // stake line 269: the draw rule with SEED_GI
      case 'hot': return hot(gi(32, 192)); // stake line 270
      case 'cold': return cold(gi(32, 192)); // stake line 271
      case 'zeros': { // stake line 272
        const z = zeros(gi(32, 192));
        counts.ZEROS = z.counts;
        return z.core;
      }
      case 'ungated': return ungate(make(name.slice(0, -1)), c.q, c.atoms); // stake line 273: S16Z from S16, ...
      case 'skeleton': return memo(`K ${c.q}`, () => skeleton(skel(), seedGi, c.q)); // stake line 274
      case 'skeleton, ungated': return ungate(make(name.slice(0, -1)), c.q, c.atoms); // stake line 275
      default: throw new Error(`cores: core ${name} has no rule (family ${c.family})`);
    }
  };
  return { make, counts };
}

// coreBytes(floats) -> the file's bytes, f32 little-endian (README 3.1).
function coreBytes(f) {
  if (endianness() !== 'LE') throw new Error('cores: the host is not little-endian; the core file is f32 little-endian');
  return new Uint8Array(f.buffer, f.byteOffset, f.byteLength);
}

const usage = 'usage: node cores.mjs --out <dir> [--only <CORE>] [--seed-gi-plus-one]';

// main({out, only, seedGiPlusOne}) -> exit code. Writes <out>/cores/<NAME>.core, <out>/seq/<T>.seq and <T>.reset,
// <out>/cores.sha256 and <out>/cores.counts.json (README 3.1, 11). With `only` it writes that core alone and a
// cores.sha256 of that one line (README 9.6 names no other file for P3); cores.counts.json only when ZEROS is written.
export async function main(opts) {
  const { out, only = null, seedGiPlusOne = false } = opts;
  if (typeof out !== 'string' || out === '') throw new Error(usage);
  const names = only == null ? CORES.map((c) => c.name) : [coreRow(only).name];
  const { make, counts } = maker({ seedGiPlusOne });
  mkdirSync(join(out, 'cores'), { recursive: true });
  const listed = [];
  for (const name of names) {
    const c = coreRow(name);
    const f = make(name);
    if (f.length !== c.floats) throw new Error(`cores: ${name} has ${f.length} floats, not ${c.floats}`);
    const b = coreBytes(f);
    writeFileSync(join(out, 'cores', `${name}.core`), b);
    listed.push([`${name}.core`, sha(b)]);
  }
  let nseq = 0;
  let nreset = 0;
  if (only == null) {
    mkdirSync(join(out, 'seq'), { recursive: true });
    const seqs = sequences();
    for (const s of SEQS) {
      writeFileSync(join(out, 'seq', `${s.name}.seq`), seqs[s.name]);
      listed.push([`${s.name}.seq`, sha(seqs[s.name])]);
      nseq++;
      if (s.reset != null) {
        // README 3.1 and section 14 item 5: ASCII decimal step, one LF.
        const r = new TextEncoder().encode(`${s.reset}\n`);
        writeFileSync(join(out, 'seq', `${s.name}.reset`), r);
        listed.push([`${s.name}.reset`, sha(r)]);
        nreset++;
      }
    }
  }
  // README 3.1: sha256sum format, bare file name, sorted by name in byte order.
  listed.sort((a, b) => Buffer.compare(Buffer.from(a[0]), Buffer.from(b[0])));
  writeFileSync(join(out, 'cores.sha256'), listed.map(([n, h]) => `${h}  ${n}\n`).join(''));
  if (counts.ZEROS) writeFileSync(join(out, 'cores.counts.json'), JSON.stringify({ ZEROS: counts.ZEROS }) + '\n');
  console.log(`cores.mjs: ${names.length} cores, ${nseq} sequences, ${nreset} reset files written${seedGiPlusOne ? ' (SEED_GI + 1)' : ''}`);
  return 0;
}

function parse(argv) {
  const o = { out: null, only: null, seedGiPlusOne: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' && i + 1 < argv.length) o.out = argv[++i];
    else if (a === '--only' && i + 1 < argv.length) o.only = argv[++i];
    else if (a === '--seed-gi-plus-one') o.seedGiPlusOne = true;
    else throw new Error(`${usage} (at ${a})`);
  }
  if (o.out == null) throw new Error(usage);
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    process.exitCode = await main(parse(process.argv.slice(2)));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 2;
  }
}
