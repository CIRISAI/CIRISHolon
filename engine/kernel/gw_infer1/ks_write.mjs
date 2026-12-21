// ks_write.mjs: the dense safetensors file of an ungated core for the KS arm (stake section 3, "The dense form for
// KS (the bridge)"; README 1, 2.4, 9.9, 11.1), its plants a, b, c and the count of plant c's sector.
//   node ks_write.mjs --all --out $S/data/dense [--cores <dir>]
//   node ks_write.mjs --core <f> --q <q> --atoms <a> --out <f.safetensors>
//        [--plant a|b|c --block 0 --side 0 --unit <n> --term 0 | --units <n>] [--count]
// A writer: it reads a core file, computes the dense tensors and writes bytes; it runs no engine and evaluates no
// function of the core (stake section 18 item 2; Amendment 1, item 5). Each file is read back with this file's own
// reader, and one JSON line {out, sha256, bytes, roundtrip_equal, count} is printed per file (README 9.9).

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { endianness } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { at as hashAt } from './cores.mjs';
import { DENSE_CORES, core as coreRow, layout, nfloats } from './lib/names.mjs';
import * as paths from './lib/paths.mjs';

const D = 192;
const FF = 768;
const NL = 6;
const VOC = 256;
const CTX = 256;

// ---------------------------------------------------------------------------------------------------------------
// The file's tensors (stake section 3: "a v6-shaped safetensors file with the core's wte, wpe, norms, qkv and proj, F
// in blocks.l.mlp.fc.weight [768, 192], P in blocks.l.mlp.proj.weight [192, 768] and head.weight equal to the core's
// wte"). Names and shapes are those of RATCHET's docs/kindscope/workbench/model.safetensors (the v6 skeleton, README
// 2.1), whose header lists every tensor in byte order of its name with the data in that order; this writer keeps
// that order, so the header it writes is the skeleton's header byte for byte (test/c2.mjs holds it so).
// ---------------------------------------------------------------------------------------------------------------
function tensorList() {
  const t = [['wte.weight', [VOC, D]], ['wpe.weight', [CTX, D]], ['ln_f.weight', [D]], ['ln_f.bias', [D]],
    ['head.weight', [VOC, D]]];
  for (let l = 0; l < NL; l++) {
    t.push([`blocks.${l}.ln1.weight`, [D]], [`blocks.${l}.ln1.bias`, [D]],
      [`blocks.${l}.attn.qkv.weight`, [3 * D, D]], [`blocks.${l}.attn.proj.weight`, [D, D]],
      [`blocks.${l}.ln2.weight`, [D]], [`blocks.${l}.ln2.bias`, [D]],
      [`blocks.${l}.mlp.fc.weight`, [FF, D]], [`blocks.${l}.mlp.proj.weight`, [D, FF]]);
  }
  const byteOrder = (a, b) => Buffer.compare(Buffer.from(a[0]), Buffer.from(b[0]));
  return Object.freeze(t.sort(byteOrder).map(([name, shape]) => Object.freeze({ name, shape: Object.freeze(shape),
    n: shape.reduce((x, y) => x * y, 1) })));
}
export const DENSE_TENSORS = tensorList();

// The core tensor each file tensor copies unchanged (stake section 3; the skeleton mapping of the sheet's section 4
// read the other way). fc and proj are the computed F and P.
const COPIED = (l) => ({
  [`blocks.${l}.ln1.weight`]: 'ln1_w', [`blocks.${l}.ln1.bias`]: 'ln1_b',
  [`blocks.${l}.attn.qkv.weight`]: 'qkv', [`blocks.${l}.attn.proj.weight`]: 'proj',
  [`blocks.${l}.ln2.weight`]: 'ln2_w', [`blocks.${l}.ln2.bias`]: 'ln2_b',
});
const COPIED_TOP = { 'wte.weight': 'wte', 'wpe.weight': 'wpe', 'ln_f.weight': 'lnf_w', 'ln_f.bias': 'lnf_b',
  'head.weight': 'wte' };

// ---------------------------------------------------------------------------------------------------------------
// The plants of G8 for KS (stake section 3, last sentences of "The dense form for KS"; README 9.9):
//   (a) flips the sign of unit n's code on the side named before F or P is formed;
//   (b) moves term j's atom index of unit n to idx + 1 modulo atoms;
//   (c) swaps rows 0 and 1 of wpe in the written file.
// --block, --side, --unit, --term default to 0; there is no plant (d) for KS, whose cores are ungated. `--units <n>`
// is the printed ladder's form of (a): it flips units 0 .. n - 1 (README 9.9: "the ladder of (a) over units
// 0 .. 2^k - 1"). The README is silent on --units with (b) or (c); the stake gives it to the ladder of (a) only, so
// both are refused here.
// ---------------------------------------------------------------------------------------------------------------
const intIn = (v, lo, hi, what) => {
  if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`ks_write: ${what} ${v} is not an integer in [${lo}, ${hi}]`);
  return v;
};

// plantSpec(opts) -> null or {kind, block, side, units: [n, ...], term}; throws on a flag that names no plant.
export function plantSpec({ plant = null, block = null, side = null, unit = null, term = null, units = null } = {}) {
  if (plant == null) {
    if ([block, side, unit, term, units].some((v) => v != null)) {
      throw new Error('ks_write: --block, --side, --unit, --term and --units go with --plant');
    }
    return null;
  }
  if (!['a', 'b', 'c'].includes(plant)) throw new Error(`ks_write: plant ${plant} is not a, b or c (KS has no plant d)`);
  if (plant === 'c') {
    if ([block, side, unit, term, units].some((v) => v != null)) throw new Error('ks_write: plant c takes no other flag');
    return Object.freeze({ kind: 'c' });
  }
  const b = intIn(block ?? 0, 0, NL - 1, 'block');
  const s = intIn(side ?? 0, 0, 1, 'side');
  if (plant === 'a') {
    if (term != null) throw new Error('ks_write: plant a takes no --term');
    if (units != null && unit != null) throw new Error('ks_write: --unit and --units together');
    const list = units != null
      ? Array.from({ length: intIn(units, 1, FF, 'units') }, (_, i) => i)
      : [intIn(unit ?? 0, 0, FF - 1, 'unit')];
    return Object.freeze({ kind: 'a', block: b, side: s, units: Object.freeze(list), term: null });
  }
  if (units != null) throw new Error('ks_write: --units is the ladder of plant a only');
  return Object.freeze({ kind: 'b', block: b, side: s, units: Object.freeze([intIn(unit ?? 0, 0, FF - 1, 'unit')]),
    term: intIn(term ?? 0, 0, 3, 'term') });
}

// ---------------------------------------------------------------------------------------------------------------
// The unit codes (stake section 3: "the unit codes are computed by the writer's hash in Node (with BigInt), never in
// the page"; SPEC_GOLDWORM sections 0, 3 CODE and 8; lib.rs Engine::trace): for j = 0 .. 3,
// h = splitmix((l << 40) | (side << 32) | (n << 8) | j), which is at(key, 1) of the shared hash; idx = h mod atoms;
// the term is row idx of the pool, negated where h >> 63 = 1; the code is the sum of the four terms.
// The stake fixes F and P "computed in f64 from the f32 core and rounded once to f32 each" and is silent on the code
// sum; the codes are summed here in f64, inside that computation. Each pool entry is a multiple of 2^-25 below 2^-2
// in magnitude (stake section 4's draw rule), so the four-term sum is exact in f64.
// ---------------------------------------------------------------------------------------------------------------
// unitCodes(pool: Float32Array (atoms x q), l, side, q, atoms, plant?) -> Float64Array (768 x q), row n unit n's code.
export function unitCodes(pool, l, side, q, atoms, plant = null) {
  if (pool.length !== atoms * q) throw new Error(`ks_write: pool of ${pool.length} entries, not ${atoms} x ${q}`);
  const here = plant != null && plant.kind !== 'c' && plant.block === l && plant.side === side;
  const flip = new Set(here && plant.kind === 'a' ? plant.units : []);
  const moved = here && plant.kind === 'b' ? plant.units[0] : -1;
  const out = new Float64Array(FF * q);
  const A = BigInt(atoms);
  for (let n = 0; n < FF; n++) {
    const row = out.subarray(n * q, n * q + q);
    for (let j = 0; j < 4; j++) {
      const h = hashAt((BigInt(l) << 40n) | (BigInt(side) << 32n) | (BigInt(n) << 8n) | BigInt(j), 1n);
      let idx = Number(h % A);
      if (n === moved && j === plant.term) idx = (idx + 1) % atoms; // plant (b)
      const neg = (h >> 63n) === 1n;
      for (let i = 0; i < q; i++) {
        const r = neg ? -pool[idx * q + i] : pool[idx * q + i];
        row[i] = j === 0 ? r : row[i] + r;
      }
    }
    if (flip.has(n)) for (let i = 0; i < q; i++) row[i] = -row[i]; // plant (a): the code's sign, before F or P
  }
  return out;
}

// fcWeight(zc: Float64Array (768 x q), ut: Float32Array (q x 192), q) -> F = Zc Ut (768 x 192): F[n][i] =
// sum_j zc[n][j] ut[j][i], j ascending in f64 from +0, rounded once to f32 (stake section 3).
export function fcWeight(zc, ut, q) {
  const F = new Float32Array(FF * D);
  const acc = new Float64Array(D);
  for (let n = 0; n < FF; n++) {
    acc.fill(0);
    for (let j = 0; j < q; j++) {
      const z = zc[n * q + j];
      const u = j * D;
      for (let i = 0; i < D; i++) acc[i] += z * ut[u + i];
    }
    for (let i = 0; i < D; i++) F[n * D + i] = acc[i];
  }
  return F;
}

// projWeight(yc: Float64Array (768 x q), v: Float32Array (192 x q), q) -> P = V Yc^T (192 x 768): P[i][n] =
// sum_j v[i][j] yc[n][j], j ascending in f64 from +0, rounded once to f32 (stake section 3).
export function projWeight(yc, v, q) {
  const P = new Float32Array(D * FF);
  for (let i = 0; i < D; i++) {
    const vi = i * q;
    for (let n = 0; n < FF; n++) {
      const yn = n * q;
      let s = 0;
      for (let j = 0; j < q; j++) s += v[vi + j] * yc[yn + j];
      P[i * FF + n] = s;
    }
  }
  return P;
}

// coreTensors(core: Float32Array, q, atoms) -> {(name, block) key: Float32Array view} over the core's layout.
function coreTensors(core, q, atoms) {
  if (core.length !== nfloats(q, atoms)) throw new Error(`ks_write: the core holds ${core.length} floats, not ${nfloats(q, atoms)}`);
  const t = new Map();
  for (const e of layout(q, atoms)) t.set(e.block == null ? e.name : `${e.block}.${e.name}`, core.subarray(e.offset, e.offset + e.n));
  return t;
}

// isUngated(core, q, atoms) -> true when every entry of s and s2 in every block is +0.0 by its bits (stake section 4,
// "the pinned cores with every entry of s and s2 set to +0.0"). The dense form holds only there (stake section 3: "With
// s and s2 all +0.0, each block's MLP is exactly x += P GELU(F xh)"), so a gated core is refused.
export function isUngated(core, q, atoms) {
  const bits = new Uint32Array(core.buffer, core.byteOffset, core.length);
  for (const e of layout(q, atoms)) {
    if (e.name !== 's' && e.name !== 's2') continue;
    for (let i = e.offset; i < e.offset + e.n; i++) if (bits[i] !== 0) return false;
  }
  return true;
}

// denseTensors(core, q, atoms, plant?) -> Map(file tensor name -> Float32Array), in DENSE_TENSORS order. It does not
// check the gates (writeOne does), so the test can form F and P from a pinned core.
export function denseTensors(core, q, atoms, plant = null) {
  const c = coreTensors(core, q, atoms);
  const out = new Map();
  const fill = (name, src) => out.set(name, Float32Array.from(src));
  for (const [name, key] of Object.entries(COPIED_TOP)) fill(name, c.get(key));
  for (let l = 0; l < NL; l++) {
    for (const [name, key] of Object.entries(COPIED(l))) fill(name, c.get(`${l}.${key}`));
    const zc = unitCodes(c.get(`${l}.az`), l, 0, q, atoms, plant);
    const yc = unitCodes(c.get(`${l}.ay`), l, 1, q, atoms, plant);
    out.set(`blocks.${l}.mlp.fc.weight`, fcWeight(zc, c.get(`${l}.ut`), q));
    out.set(`blocks.${l}.mlp.proj.weight`, projWeight(yc, c.get(`${l}.v`), q));
  }
  if (plant != null && plant.kind === 'c') { // plant (c): rows 0 and 1 of wpe swapped in the written file
    const w = out.get('wpe.weight');
    const r0 = w.slice(0, D);
    w.copyWithin(0, D, 2 * D);
    w.set(r0, D);
  }
  const ordered = new Map();
  for (const t of DENSE_TENSORS) {
    const a = out.get(t.name);
    if (!a || a.length !== t.n) throw new Error(`ks_write: tensor ${t.name} missing or of the wrong length`);
    ordered.set(t.name, a);
  }
  return ordered;
}

// wpeRowsDiffer(core, q, atoms) -> the count of entries that differ, by their bits, between rows 0 and 1 of the core's
// wpe: plant (c)'s sector, printed by --count (stake G8, "the count of entries that differ between wpe rows 0 and 1
// is printed"; README 9.9). Bits, so +0.0 and -0.0 count as different entries, as the written file holds them.
export function wpeRowsDiffer(core, q, atoms) {
  const w = coreTensors(core, q, atoms).get('wpe');
  const bits = new Uint32Array(w.buffer, w.byteOffset, 2 * D);
  let k = 0;
  for (let i = 0; i < D; i++) if (bits[i] !== bits[D + i]) k++;
  return k;
}

// ---------------------------------------------------------------------------------------------------------------
// The safetensors form (the sheet's section 4 states it): an unsigned 64-bit little-endian N, N bytes of JSON
// {name: {"dtype": "F32", "shape": [...], "data_offsets": [begin, end]}} with offsets from the end of the JSON, then
// the data, f32 little-endian, row-major. The JSON is written compact, keys in the order above, and padded with
// spaces so that 8 + N is a multiple of 8, as the skeleton file is (its N is 4,656 with one space).
// ---------------------------------------------------------------------------------------------------------------
const littleEndian = () => {
  if (endianness() !== 'LE') throw new Error('ks_write: the host is not little-endian; the file is f32 little-endian');
};

// encode(tensors: Map(name -> Float32Array) in file order) -> the file's bytes.
export function encode(tensors) {
  littleEndian();
  const head = {};
  let off = 0;
  for (const [name, a] of tensors) {
    const t = DENSE_TENSORS.find((x) => x.name === name);
    if (!t || a.length !== t.n) throw new Error(`ks_write: no dense tensor ${name} of ${a.length} entries`);
    head[name] = { dtype: 'F32', shape: [...t.shape], data_offsets: [off, off + 4 * t.n] };
    off += 4 * t.n;
  }
  let json = JSON.stringify(head);
  json += ' '.repeat((8 - (json.length % 8)) % 8);
  const hb = new TextEncoder().encode(json);
  const out = new Uint8Array(8 + hb.length + off);
  new DataView(out.buffer).setBigUint64(0, BigInt(hb.length), true);
  out.set(hb, 8);
  let p = 8 + hb.length;
  for (const a of tensors.values()) {
    out.set(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), p);
    p += a.byteLength;
  }
  return out;
}

// readDense(bytes) -> {n, header, names, tensors: Map(name -> Float32Array)}: this writer's own reader. It refuses a
// header that runs past the file, a dtype other than F32, a shape or a length other than DENSE_TENSORS's, offsets that
// are not contiguous from 0 in the header's order, and bytes after the last tensor.
export function readDense(bytes) {
  littleEndian();
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (b.byteLength < 8) throw new Error('ks_write: the file is shorter than its header length');
  const n = new DataView(b.buffer, b.byteOffset, b.byteLength).getBigUint64(0, true);
  if (n > BigInt(b.byteLength - 8)) throw new Error('ks_write: the header runs past the file');
  const N = Number(n);
  const header = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b.subarray(8, 8 + N)));
  const names = Object.keys(header);
  const want = DENSE_TENSORS.map((t) => t.name);
  if (JSON.stringify(names) !== JSON.stringify(want)) throw new Error('ks_write: the header\'s names are not the dense list in order');
  const tensors = new Map();
  let off = 0;
  for (const t of DENSE_TENSORS) {
    const h = header[t.name];
    if (h.dtype !== 'F32') throw new Error(`ks_write: ${t.name} has dtype ${h.dtype}`);
    if (JSON.stringify(h.shape) !== JSON.stringify(t.shape)) throw new Error(`ks_write: ${t.name} has shape ${JSON.stringify(h.shape)}`);
    const [begin, end] = h.data_offsets;
    if (begin !== off || end !== off + 4 * t.n) throw new Error(`ks_write: ${t.name} has offsets ${begin}, ${end}`);
    const src = b.subarray(8 + N + begin, 8 + N + end);
    if (src.byteLength !== 4 * t.n) throw new Error(`ks_write: ${t.name} runs past the file`);
    const a = new Float32Array(t.n);
    new Uint8Array(a.buffer).set(src);
    tensors.set(t.name, a);
    off = end;
  }
  if (8 + N + off !== b.byteLength) throw new Error('ks_write: bytes after the last tensor');
  return { n: N, header, names, tensors };
}

const sha = (b) => createHash('sha256').update(b).digest('hex');
const sameBits = (a, b) => a.length === b.length
  && Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.byteLength), Buffer.from(b.buffer, b.byteOffset, b.byteLength)) === 0;

// readCore(file, q, atoms) -> Float32Array of the core file (README 3.1: f32 little-endian, 4 nfloats bytes).
function readCore(file, q, atoms) {
  littleEndian();
  const b = readFileSync(file);
  const n = nfloats(q, atoms);
  if (b.byteLength !== 4 * n) throw new Error(`ks_write: ${paths.rel(resolve(file))} holds ${b.byteLength} bytes, not ${4 * n} (q ${q}, atoms ${atoms})`);
  const f = new Float32Array(n);
  new Uint8Array(f.buffer).set(b);
  return f;
}

// writeOne({coreFile, q, atoms, out, plant, count}) -> {out, sha256, bytes, roundtrip_equal, count}: the dense file of
// one ungated core, written, read back from disk by readDense, every tensor held to what was computed by its bits, and
// the bytes read back encoded again and held to the file by sha256 (the round trip).
export function writeOne({ coreFile, q, atoms, out, plant = null, count = false }) {
  const core = readCore(coreFile, q, atoms);
  if (!isUngated(core, q, atoms)) throw new Error(`ks_write: ${paths.rel(resolve(coreFile))} is gated (an s or s2 entry is not +0.0)`);
  const tensors = denseTensors(core, q, atoms, plant);
  const bytes = encode(tensors);
  const file = resolve(out);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, bytes);
  const back = readFileSync(file);
  const h = sha(back);
  const r = readDense(back);
  let equal = sha(encode(r.tensors)) === h && back.byteLength === bytes.byteLength;
  for (const [name, a] of tensors) equal = equal && sameBits(a, r.tensors.get(name));
  return { out: paths.rel(file), sha256: h, bytes: back.byteLength, roundtrip_equal: equal,
    count: count ? wpeRowsDiffer(core, q, atoms) : null };
}

// writeAll({cores: [names], coresDir, outDir, count}) -> [record]: `<outDir>/<NAME>.safetensors` of each named core
// from `<coresDir>/<NAME>.core` (README 2.4: dense/<CORE> is $S/data/dense/<CORE>.safetensors).
export function writeAll({ cores, coresDir, outDir, count = false }) {
  return cores.map((name) => {
    const c = coreRow(name);
    return writeOne({ coreFile: join(coresDir, `${c.name}.core`), q: c.q, atoms: c.atoms,
      out: join(outDir, `${c.name}.safetensors`), count });
  });
}

const usage = 'usage: node ks_write.mjs --all --out <dir> [--cores <dir>] [--count] | --core <f> --q <q> --atoms <a> '
  + '--out <f.safetensors> [--plant a|b|c --block <l> --side <s> --unit <n> --term <j> | --units <n>] [--count]';

// main(opts) -> exit code. opts: {all, core, q, atoms, out, cores, plant, block, side, unit, term, units, count,
// runDir}. `out` is the flag --out (the file or, with --all, the directory), as cores.mjs's is; this writer writes
// nothing under $RUN or $R, so runDir is not read. `cores` is the directory --all reads, default $S/data/cores: the
// README's --all line names none, and a development run reads its own generator output (the --data of A1's
// producers is the same reading).
export async function main(opts) {
  try {
    const { all = false, core = null, q = null, atoms = null, out = null, count = false } = opts;
    if (typeof out !== 'string' || out === '') throw new Error(usage);
    const plant = plantSpec(opts);
    let recs;
    if (all) {
      if (core != null || q != null || atoms != null || plant != null) throw new Error(`ks_write: --all takes no core and no plant; ${usage}`);
      recs = writeAll({ cores: DENSE_CORES, coresDir: opts.cores ?? join(paths.S(), 'data', 'cores'), outDir: out, count });
    } else {
      if (typeof core !== 'string' || core === '' || q == null || atoms == null) throw new Error(usage);
      if (opts.cores != null) throw new Error('ks_write: --cores goes with --all');
      recs = [writeOne({ coreFile: core, q, atoms, out, plant, count })];
    }
    for (const r of recs) console.log(JSON.stringify(r));
    return recs.every((r) => r.roundtrip_equal) ? 0 : 2;
  } catch (e) {
    console.error(e.message);
    return 2;
  }
}

const NUMERIC = new Set(['q', 'atoms', 'block', 'side', 'unit', 'term', 'units']);
function parse(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') o.all = true;
    else if (a === '--count') o.count = true;
    else if (/^--(core|cores|out|plant|q|atoms|block|side|unit|term|units)$/.test(a) && i + 1 < argv.length) {
      const k = a.slice(2);
      const v = argv[++i];
      if (NUMERIC.has(k)) {
        if (!/^\d+$/.test(v)) throw new Error(`${usage} (at ${a} ${v})`);
        o[k] = Number(v);
      } else o[k] = v;
    } else throw new Error(`${usage} (at ${a})`);
  }
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let o;
  try { o = parse(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 2; }
  if (o) process.exitCode = await main(o);
}
