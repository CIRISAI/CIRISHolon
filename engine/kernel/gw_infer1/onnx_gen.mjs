// onnx_gen.mjs: the two ONNX graphs of a core for the ORT and RT arms (stake section 3, "The ONNX graphs"; README 1,
// 2.4, 4, 9.9, 11.1), their plants a to d and the count of each plant's sector.
//   node onnx_gen.mjs --all --out $S/data/graphs [--cores <dir>] [--count]
//   node onnx_gen.mjs --core <f> --q <q> --atoms <a> --graph batch|past --out <f.onnx>
//        [--plant a|b|c|d --block 0 --side 0 --unit <n> --term 0 | --units <n>] [--count]
// A generator: it reads a core file, writes the graph's bytes and evaluates nothing of the function (stake section 18
// item 2; Amendment 1, item 5). It encodes the protobuf itself, with no package (stake section 3), decodes every file
// it wrote with its own decoder from the bytes on disk and encodes the decoded model again: the round trip is equal
// when that encoding's sha256 is the file's. One JSON line {out, sha256, bytes, roundtrip_equal, count} per file
// (README 9.9).
//
// The graph is SPEC_GOLDWORM section 4 operation by operation, for every position of a window at once (batch) or for
// one position with the earlier keys and values as inputs (with-past). Value and node names say which step of section
// 4 each one is (b<l>.<step>.<value>), so a reader of the graph finds the step a value belongs to.

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { endianness } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { at as hashAt } from './cores.mjs';
import { GRAPH_CORES, core as coreRow, layout, nfloats } from './lib/names.mjs';
import * as paths from './lib/paths.mjs';

const D = 192;
const HEADS = 4;
const HD = 48;
const FF = 768;
const NL = 6;
const VOC = 256;
const CTX = 256;

// SPEC_GOLDWORM section 3, the constants by their f32 bits.
const f32bits = (u) => new Float32Array(new Uint32Array([u]).buffer)[0];
const EPS = f32bits(0x3727C5AC);
const SC = f32bits(0x3E13CD3A);

// README 4: opset 20 (Gelu with approximate = "tanh" is opset 20's). The README is silent on the IR version; 9 is the
// version ONNX pairs with opset 20 (ONNX 1.15's release of both), the lowest that admits it.
export const IR_VERSION = 9;
export const OPSET = 20;
export const PRODUCER = 'gw_infer1/onnx_gen.mjs';

const sha = (b) => createHash('sha256').update(b).digest('hex');

// ---------------------------------------------------------------------------------------------------------------
// The protobuf form (onnx.proto, the IR's schema; field numbers as the ONNX project's onnx.proto has them). Only the
// fields this writer uses are listed; the decoder refuses any other field, so a file it accepts holds nothing else.
// Each row: [field number, name, kind, repeated]. Kinds: int64 and int32 (varint), string, bytes,
// or the name of a message. Repeated scalars are written unpacked, one tag per element (proto2's default).
// ---------------------------------------------------------------------------------------------------------------
const SCHEMA = Object.freeze({
  ModelProto: [[1, 'ir_version', 'int64'], [2, 'producer_name', 'string'], [3, 'producer_version', 'string'],
    [6, 'doc_string', 'string'], [7, 'graph', 'GraphProto'], [8, 'opset_import', 'OperatorSetIdProto', true]],
  OperatorSetIdProto: [[1, 'domain', 'string'], [2, 'version', 'int64']],
  GraphProto: [[1, 'node', 'NodeProto', true], [2, 'name', 'string'], [5, 'initializer', 'TensorProto', true],
    [10, 'doc_string', 'string'], [11, 'input', 'ValueInfoProto', true], [12, 'output', 'ValueInfoProto', true]],
  NodeProto: [[1, 'input', 'string', true], [2, 'output', 'string', true], [3, 'name', 'string'],
    [4, 'op_type', 'string'], [5, 'attribute', 'AttributeProto', true]],
  AttributeProto: [[1, 'name', 'string'], [3, 'i', 'int64'], [4, 's', 'bytes'],
    [8, 'ints', 'int64', true], [20, 'type', 'int32']],
  TensorProto: [[1, 'dims', 'int64', true], [2, 'data_type', 'int32'], [8, 'name', 'string'], [9, 'raw_data', 'bytes']],
  ValueInfoProto: [[1, 'name', 'string'], [2, 'type', 'TypeProto']],
  TypeProto: [[1, 'tensor_type', 'TypeProtoTensor']],
  TypeProtoTensor: [[1, 'elem_type', 'int32'], [2, 'shape', 'TensorShapeProto']],
  TensorShapeProto: [[1, 'dim', 'Dimension', true]],
  Dimension: [[1, 'dim_value', 'int64'], [2, 'dim_param', 'string']],
});
const SCALAR_WIRE = { int64: 0, int32: 0, string: 2, bytes: 2 };
const wireOf = (kind) => (kind in SCALAR_WIRE ? SCALAR_WIRE[kind] : 2);

// onnx.proto's enums used here.
export const DT = Object.freeze({ FLOAT: 1, INT64: 7, BOOL: 9 });
const AT = Object.freeze({ INT: 2, STRING: 3, INTS: 7 });

const utf8 = new TextEncoder();
const unutf8 = new TextDecoder('utf-8', { fatal: true });

class Writer {
  constructor() { this.parts = []; this.n = 0; }
  push(u8) { this.parts.push(u8); this.n += u8.length; }
  varint(v) {
    let x = BigInt.asUintN(64, BigInt(v));
    const out = [];
    do {
      let b = Number(x & 0x7Fn);
      x >>= 7n;
      if (x !== 0n) b |= 0x80;
      out.push(b);
    } while (x !== 0n);
    this.push(Uint8Array.from(out));
  }
  tag(field, wire) { this.varint((field << 3) | wire); }
  bytes() {
    const out = new Uint8Array(this.n);
    let o = 0;
    for (const p of this.parts) { out.set(p, o); o += p.length; }
    return out;
  }
}

// encodeMsg(type, obj) -> Uint8Array. Fields are written in the schema's order; a key of obj outside the schema throws.
export function encodeMsg(type, obj) {
  const rows = SCHEMA[type];
  if (!rows) throw new Error(`onnx_gen: no message ${type}`);
  for (const k of Object.keys(obj)) {
    if (!rows.some((r) => r[1] === k)) throw new Error(`onnx_gen: ${type} has no field ${k}`);
  }
  const w = new Writer();
  for (const [num, name, kind, rep] of rows) {
    const v = obj[name];
    if (v === undefined) continue;
    const list = rep ? v : [v];
    if (rep && !Array.isArray(v)) throw new Error(`onnx_gen: ${type}.${name} is repeated and not a list`);
    for (const x of list) {
      w.tag(num, wireOf(kind));
      if (kind === 'int64' || kind === 'int32') {
        if (typeof x !== 'number' && typeof x !== 'bigint') throw new Error(`onnx_gen: ${type}.${name} is not an integer`);
        w.varint(x);
      } else {
        let b;
        if (kind === 'string') b = utf8.encode(x);
        else if (kind === 'bytes') b = x;
        else b = encodeMsg(kind, x);
        if (!(b instanceof Uint8Array)) throw new Error(`onnx_gen: ${type}.${name} is not bytes`);
        w.varint(b.length);
        w.push(b);
      }
    }
  }
  return w.bytes();
}

// decodeMsg(type, bytes) -> obj, the inverse of encodeMsg: an unknown field, a wire type other than the schema's, a
// non-repeated field met twice, a truncated value or an int64 outside the safe integers throws.
export function decodeMsg(type, bytes) {
  const rows = SCHEMA[type];
  if (!rows) throw new Error(`onnx_gen: no message ${type}`);
  const byNum = new Map(rows.map((r) => [r[0], r]));
  const obj = {};
  let o = 0;
  const varint = () => {
    let x = 0n;
    let shift = 0n;
    for (;;) {
      if (o >= bytes.length) throw new Error(`onnx_gen: ${type}: truncated varint`);
      const b = bytes[o++];
      x |= BigInt(b & 0x7F) << shift;
      if ((b & 0x80) === 0) break;
      shift += 7n;
      if (shift > 63n) throw new Error(`onnx_gen: ${type}: varint longer than 10 bytes`);
    }
    return x;
  };
  while (o < bytes.length) {
    const key = Number(varint());
    const num = key >>> 3;
    const wire = key & 7;
    const row = byNum.get(num);
    if (!row) throw new Error(`onnx_gen: ${type}: field ${num} is not one this writer writes`);
    const [, name, kind, rep] = row;
    if (wire !== wireOf(kind)) throw new Error(`onnx_gen: ${type}.${name}: wire type ${wire}, not ${wireOf(kind)}`);
    let v;
    if (kind === 'int64' || kind === 'int32') {
      const s = BigInt.asIntN(64, varint());
      if (s > BigInt(Number.MAX_SAFE_INTEGER) || s < BigInt(Number.MIN_SAFE_INTEGER)) {
        throw new Error(`onnx_gen: ${type}.${name}: ${s} is outside the safe integers`);
      }
      v = Number(s);
    } else {
      const len = Number(varint());
      if (o + len > bytes.length) throw new Error(`onnx_gen: ${type}.${name}: truncated field`);
      const b = bytes.subarray(o, o + len);
      o += len;
      if (kind === 'string') v = unutf8.decode(b);
      else if (kind === 'bytes') v = Uint8Array.from(b);
      else v = decodeMsg(kind, b);
    }
    if (rep) (obj[name] ??= []).push(v);
    else {
      if (name in obj) throw new Error(`onnx_gen: ${type}.${name} met twice`);
      obj[name] = v;
    }
  }
  return obj;
}

export const encodeModel = (model) => encodeMsg('ModelProto', model);
export const decodeModel = (bytes) => decodeMsg('ModelProto', bytes);

// ---------------------------------------------------------------------------------------------------------------
// The graph builder. Every constant is an initializer (no Constant node); every input and output carries its element
// type and shape (a named dimension where it varies); every initializer carries its type and dims. Tensors are
// little-endian raw_data, as onnx.proto defines raw_data.
// ---------------------------------------------------------------------------------------------------------------
const littleEndian = () => {
  if (endianness() !== 'LE') throw new Error('onnx_gen: the host is not little-endian; raw_data is little-endian');
};
const rawOf = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength).slice();
const dimsOf = (dims) => dims.map((d) => (typeof d === 'string' ? { dim_param: d } : { dim_value: d }));
const valueInfo = (name, elem, dims) => ({ name, type: { tensor_type: { elem_type: elem, shape: { dim: dimsOf(dims) } } } });

class Graph {
  constructor() {
    this.node = [];
    this.initializer = [];
    this.input = [];
    this.output = [];
    this.names = new Set();
  }
  name(n) {
    if (this.names.has(n)) throw new Error(`onnx_gen: the value name ${n} is used twice`);
    this.names.add(n);
    return n;
  }
  in(name, elem, dims) { this.input.push(valueInfo(this.name(name), elem, dims)); return name; }
  out(name, elem, dims) { this.output.push(valueInfo(name, elem, dims)); return name; }
  // f32, i64 or bool data: Float32Array, BigInt64Array or Uint8Array of 0 and 1.
  init(name, dims, data) {
    let t;
    if (data instanceof Float32Array) t = DT.FLOAT;
    else if (data instanceof BigInt64Array) t = DT.INT64;
    else if (data instanceof Uint8Array) t = DT.BOOL;
    else throw new Error(`onnx_gen: initializer ${name} of an unknown type`);
    const n = dims.reduce((a, b) => a * b, 1);
    if (data.length !== n) throw new Error(`onnx_gen: initializer ${name} holds ${data.length} entries, not ${n}`);
    this.initializer.push({ dims, data_type: t, name: this.name(name), raw_data: rawOf(data) });
    return name;
  }
  f32(name, dims, data) { return this.init(name, dims, data instanceof Float32Array ? data : Float32Array.from(data)); }
  i64(name, values) { return this.init(name, [values.length], BigInt64Array.from(values.map(BigInt))); }
  scalar(name, v) { return this.init(name, [], Float32Array.of(v)); }
  // op(type, inputs, outputs, attrs) -> the output name (one output) or the list. attrs: {name: value}, an integer
  // (INT), a string (STRING) or a list of integers (INTS). The node is named after its first
  // output and its type.
  op(type, inputs, outputs, attrs = {}) {
    const outs = Array.isArray(outputs) ? outputs : [outputs];
    for (const o of outs) this.name(o);
    const attribute = Object.entries(attrs).map(([name, v]) => {
      if (Array.isArray(v)) return { name, ints: v, type: AT.INTS };
      if (typeof v === 'string') return { name, s: utf8.encode(v), type: AT.STRING };
      if (Number.isInteger(v)) return { name, i: v, type: AT.INT };
      throw new Error(`onnx_gen: attribute ${name} of ${type} has no ONNX form here`);
    });
    const n = { input: inputs, output: outs, name: `${outs[0]}:${type}`, op_type: type };
    if (attribute.length) n.attribute = attribute;
    this.node.push(n);
    return Array.isArray(outputs) ? outs : outs[0];
  }
}

// ---------------------------------------------------------------------------------------------------------------
// The unit codes (stake section 3: "the unit codes as constant Zc and Yc matrices per block computed by the
// generator's hash in Node from the core and baked into the .onnx file"; SPEC_GOLDWORM section 3, CODE): for
// j = 0 .. 3, h = at(key, 1) with key = (l << 40) | (side << 32) | (n << 8) | j; idx = h rem atoms; the term is row
// idx of the pool, negated where h >> 63 = 1; the first term is taken as it stands (a -0.0 survives) and each later
// one added in f32, as CODE writes out[i] = out[i] + r.
// The plants of G8 (stake section 3; README 9.9): (a) flips the sign of unit n's code at the block and side named;
// (b) moves term j's atom index of unit n to idx + 1 modulo atoms.
// ---------------------------------------------------------------------------------------------------------------
// unitCodes(pool: Float32Array (atoms x q), l, side, q, atoms, plant?) -> Float32Array (768 x q), row n unit n's code.
export function unitCodes(pool, l, side, q, atoms, plant = null) {
  if (pool.length !== atoms * q) throw new Error(`onnx_gen: pool of ${pool.length} entries, not ${atoms} x ${q}`);
  const here = plant != null && (plant.kind === 'a' || plant.kind === 'b') && plant.block === l && plant.side === side;
  const flip = new Set(here && plant.kind === 'a' ? plant.units : []);
  const moved = here && plant.kind === 'b' ? plant.units[0] : -1;
  const out = new Float32Array(FF * q);
  const A = BigInt(atoms);
  for (let n = 0; n < FF; n++) {
    for (let j = 0; j < 4; j++) {
      const h = hashAt((BigInt(l) << 40n) | (BigInt(side) << 32n) | (BigInt(n) << 8n) | BigInt(j), 1n);
      let idx = Number(h % A);
      if (n === moved && j === plant.term) idx = (idx + 1) % atoms; // plant (b)
      const neg = (h >> 63n) === 1n;
      for (let i = 0; i < q; i++) {
        const r = neg ? -pool[idx * q + i] : pool[idx * q + i];
        out[n * q + i] = j === 0 ? r : out[n * q + i] + r; // the Float32Array store rounds the sum to f32
      }
    }
    if (flip.has(n)) for (let i = 0; i < q; i++) out[n * q + i] = -out[n * q + i]; // plant (a)
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// The plant flags (stake section 3: "--plant a|b|c|d with --block, --side, --unit, --term (defaults 0) and
// --units <n> for the printed ladder"; README 9.9). (c): batch, the causal mask dropped; with-past, position 0's
// cache entry dropped from every later step. (d): s and s2 read as zero. `--units <n>` is the ladder of (a) over
// units 0 .. n - 1 (README 9.9, "the ladder of (a) over units 0 .. 2^k - 1"); the README's line sets it beside the
// plant flags, so it stands alone or with --plant a. The README is silent on --units with b, c or d; the stake gives it
// to the ladder only, so those are refused.
// ---------------------------------------------------------------------------------------------------------------
const intIn = (v, lo, hi, what) => {
  if (!Number.isInteger(v) || v < lo || v > hi) throw new Error(`onnx_gen: ${what} ${v} is not an integer in [${lo}, ${hi}]`);
  return v;
};

// plantSpec(opts) -> null or {kind, block, side, units, term}.
export function plantSpec({ plant = null, block = null, side = null, unit = null, term = null, units = null } = {}) {
  if (plant == null && units != null) plant = 'a';
  if (plant == null) {
    if ([block, side, unit, term].some((v) => v != null)) throw new Error('onnx_gen: --block, --side, --unit and --term go with --plant');
    return null;
  }
  if (!['a', 'b', 'c', 'd'].includes(plant)) throw new Error(`onnx_gen: plant ${plant} is not a, b, c or d`);
  if (plant === 'c' || plant === 'd') {
    if ([block, side, unit, term, units].some((v) => v != null)) throw new Error(`onnx_gen: plant ${plant} takes no other flag`);
    return Object.freeze({ kind: plant });
  }
  const b = intIn(block ?? 0, 0, NL - 1, 'block');
  const s = intIn(side ?? 0, 0, 1, 'side');
  if (plant === 'a') {
    if (term != null) throw new Error('onnx_gen: plant a takes no --term');
    if (units != null && unit != null) throw new Error('onnx_gen: --unit and --units together');
    const list = units != null
      ? Array.from({ length: intIn(units, 1, FF, 'units') }, (_, i) => i)
      : [intIn(unit ?? 0, 0, FF - 1, 'unit')];
    return Object.freeze({ kind: 'a', block: b, side: s, units: Object.freeze(list), term: null });
  }
  if (units != null) throw new Error('onnx_gen: --units is the ladder of plant a only');
  return Object.freeze({ kind: 'b', block: b, side: s, units: Object.freeze([intIn(unit ?? 0, 0, FF - 1, 'unit')]),
    term: intIn(term ?? 0, 0, 3, 'term') });
}

const plantText = (p) => {
  if (p == null) return 'TRUE';
  if (p.kind === 'c' || p.kind === 'd') return `plant ${p.kind}`;
  const u = p.units.length === 1 ? `unit ${p.units[0]}` : `units 0..${p.units.length - 1}`;
  return `plant ${p.kind} block ${p.block} side ${p.side} ${u}${p.kind === 'b' ? ` term ${p.term}` : ''}`;
};

// ---------------------------------------------------------------------------------------------------------------
// The core's tensors (README 2.1, lib.rs `layout`), read as views of the core's floats.
// ---------------------------------------------------------------------------------------------------------------
function coreTensors(core, q, atoms) {
  const m = new Map();
  for (const e of layout(q, atoms)) m.set(e.block == null ? e.name : `${e.block}.${e.name}`, core.subarray(e.offset, e.offset + e.n));
  return m;
}
// transpose(a, rows, cols) -> the cols x rows matrix a^T. MatMul(x, W^T) with x a row per position gives, per output
// o, the sum over i of x[i] W[o][i]: SPEC_GOLDWORM's DOT(W[o], x) over stored rows.
function transpose(a, rows, cols) {
  const t = new Float32Array(rows * cols);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) t[c * rows + r] = a[r * cols + c];
  return t;
}

// ---------------------------------------------------------------------------------------------------------------
// The graphs (stake section 3; README 4; SPEC_GOLDWORM section 4, its step numbers in the value names).
//   batch:     tokens int64 [T] -> logits f32 [T, 256]; positions 0 .. T-1 inside the graph.
//   with-past: token int64 [1], pos int64 [1], past_k_<l>, past_v_<l> f32 [P, 192] -> logits f32 [256],
//              present_k_<l>, present_v_<l> f32 [P + 1, 192].
// Operators: the stake's list (Gather, Add, ReduceMean, Sub, Mul, Sqrt, Div, MatMul, Split, Reshape, Transpose,
// Where, Softmax, Gelu) and three the list does not name, each only to carry a shape or the cache: Shape and Slice
// (the batch graph's wpe rows 0 .. T-1 and its T x T corner of the causal mask: "positions 0 .. T-1 inside the graph",
// README 4) and Concat (the with-past graph's present keys and values, "keys and values kept as inputs and outputs",
// stake section 3).
// ---------------------------------------------------------------------------------------------------------------
// buildModel(core: Float32Array, q, atoms, graph: 'batch'|'past', plant, doc) -> the ModelProto object.
export function buildModel(core, q, atoms, graph, plant = null, doc = '') {
  if (graph !== 'batch' && graph !== 'past') throw new Error(`onnx_gen: graph ${graph} is not batch or past`);
  if (core.length !== nfloats(q, atoms)) throw new Error(`onnx_gen: core of ${core.length} floats, not ${nfloats(q, atoms)}`);
  const c = coreTensors(core, q, atoms);
  const g = new Graph();
  const batch = graph === 'batch';
  const P = plant?.kind ?? null;

  // Inputs (README 4).
  let tokens;
  let token;
  let pos;
  if (batch) tokens = g.in('tokens', DT.INT64, ['T']);
  else {
    token = g.in('token', DT.INT64, [1]);
    pos = g.in('pos', DT.INT64, [1]);
    for (let l = 0; l < NL; l++) {
      g.in(`past_k_${l}`, DT.FLOAT, ['P', D]);
      g.in(`past_v_${l}`, DT.FLOAT, ['P', D]);
    }
  }

  // Constants.
  const eps = g.scalar('const.eps', EPS);
  const one = g.scalar('const.one', 1);
  const sc = g.scalar('const.sc', SC);
  const lastAxis = g.i64('const.axes_last', [-1]);
  const splitQkv = g.i64('const.split_qkv', [D, D, D]);
  const headsShape = g.i64('const.shape_heads', [-1, HEADS, HD]);
  const rowsShape = g.i64('const.shape_rows', [-1, D]);
  const wte = g.f32('wte', [VOC, D], c.get('wte'));
  const wpe = g.f32('wpe', [CTX, D], c.get('wpe'));

  // LN(x, w, b) (SPEC_GOLDWORM section 3): m = sum / 192; across = x - m; var = (sum across^2) / 192;
  // r = 1 / sqrt(var + EPS); out = ((across r) w) + b.
  const ln = (p, x, w, b) => {
    const mean = g.op('ReduceMean', [x, lastAxis], `${p}.mean`, { keepdims: 1 });
    const across = g.op('Sub', [x, mean], `${p}.across`);
    const sq = g.op('Mul', [across, across], `${p}.across_sq`);
    const v = g.op('ReduceMean', [sq, lastAxis], `${p}.var`, { keepdims: 1 });
    const ve = g.op('Add', [v, eps], `${p}.var_eps`);
    const sd = g.op('Sqrt', [ve], `${p}.sqrt`);
    const r = g.op('Div', [one, sd], `${p}.r`);
    const ar = g.op('Mul', [across, r], `${p}.across_r`);
    const aw = g.op('Mul', [ar, w], `${p}.weighted`);
    return g.op('Add', [aw, b], `${p}.out`);
  };

  // Step 1: x = wte[b] + wpe[p].
  let x;
  let mask = null;
  if (batch) {
    const T = g.op('Shape', [tokens], 'step1.T');
    const zero = g.i64('const.zero', [0]);
    const emb = g.op('Gather', [wte, tokens], 'step1.wte_rows', { axis: 0 });
    const pe = g.op('Slice', [wpe, zero, T, zero], 'step1.wpe_rows');
    x = g.op('Add', [emb, pe], 'step1.x');
    if (P !== 'c') {
      // The causal mask: entry (t, t') true where t' <= t; its T x T corner is cut from the 256 x 256 constant.
      const m = new Uint8Array(CTX * CTX);
      for (let t = 0; t < CTX; t++) for (let u = 0; u <= t; u++) m[t * CTX + u] = 1;
      const full = g.init('const.causal', [CTX, CTX], m);
      const ax1 = g.i64('const.axis_1', [1]);
      const rows = g.op('Slice', [full, zero, T, zero], 'mask.rows');
      mask = g.op('Slice', [rows, zero, T, ax1], 'mask.TxT');
    }
  } else {
    const emb = g.op('Gather', [wte, token], 'step1.wte_row', { axis: 0 });
    const pe = g.op('Gather', [wpe, pos], 'step1.wpe_row', { axis: 0 });
    x = g.op('Add', [emb, pe], 'step1.x');
  }
  const negInf = batch && P !== 'c' ? g.scalar('const.neg_inf', -Infinity) : null;
  const dropFirst = !batch && P === 'c'
    ? { start: g.i64('const.one_i64', [1]), end: g.i64('const.int64_max', [0x7FFFFFFFFFFFFFFFn]), axis: g.i64('const.zero', [0]) }
    : null;

  for (let l = 0; l < NL; l++) {
    const p = `b${l}`;
    const get = (n) => c.get(`${l}.${n}`);
    // Step 2.1: h = LN(x, ln1).
    const h = ln(`${p}.ln1`, x, g.f32(`${p}.ln1_w`, [D], get('ln1_w')), g.f32(`${p}.ln1_b`, [D], get('ln1_b')));
    // Step 2.2: qkv[o] = DOT(qkv_w[o], h), o = 0 .. 575; split into q, k, v of 192 each.
    const qkvT = g.f32(`${p}.qkv_T`, [D, 3 * D], transpose(get('qkv'), 3 * D, D));
    const qkv = g.op('MatMul', [h, qkvT], `${p}.step2.qkv`);
    const [qv, kv, vv] = g.op('Split', [qkv, splitQkv], [`${p}.step2.q`, `${p}.step2.k`, `${p}.step2.v`], { axis: 1 });
    // Step 2.3: the cache. With-past: present = past then this position's row.
    let keys = kv;
    let vals = vv;
    if (!batch) {
      keys = g.op('Concat', [`past_k_${l}`, kv], `present_k_${l}`, { axis: 0 });
      vals = g.op('Concat', [`past_v_${l}`, vv], `present_v_${l}`, { axis: 0 });
      if (dropFirst) {
        // Plant (c), with-past: attention reads the cache without position 0; the present outputs stay whole.
        const s = dropFirst;
        const pk = g.op('Slice', [`past_k_${l}`, s.start, s.end, s.axis], `${p}.plant_c.past_k`);
        const pv = g.op('Slice', [`past_v_${l}`, s.start, s.end, s.axis], `${p}.plant_c.past_v`);
        keys = g.op('Concat', [pk, kv], `${p}.plant_c.keys`, { axis: 0 });
        vals = g.op('Concat', [pv, vv], `${p}.plant_c.values`, { axis: 0 });
      }
    }
    // Step 2.4: per head, s_t = DOT(q, k_t) SC; the causal mask (batch); softmax over t; o = sum_t S_t v_t.
    const qh = g.op('Transpose', [g.op('Reshape', [qv, headsShape], `${p}.step4.q_rows`)], `${p}.step4.q_heads`, { perm: [1, 0, 2] });
    const kh = g.op('Transpose', [g.op('Reshape', [keys, headsShape], `${p}.step4.k_rows`)], `${p}.step4.k_heads_T`, { perm: [1, 2, 0] });
    const vh = g.op('Transpose', [g.op('Reshape', [vals, headsShape], `${p}.step4.v_rows`)], `${p}.step4.v_heads`, { perm: [1, 0, 2] });
    const dots = g.op('MatMul', [qh, kh], `${p}.step4.dots`);
    let scores = g.op('Mul', [dots, sc], `${p}.step4.scores`);
    if (mask) scores = g.op('Where', [mask, scores, negInf], `${p}.step4.scores_masked`);
    const probs = g.op('Softmax', [scores], `${p}.step4.probs`, { axis: -1 });
    const oh = g.op('MatMul', [probs, vh], `${p}.step4.o_heads`);
    const ot = g.op('Transpose', [oh], `${p}.step4.o_rows`, { perm: [1, 0, 2] });
    const o = g.op('Reshape', [ot, rowsShape], `${p}.step4.o`);
    // Step 2.5: x = x + DOT(proj[i], o).
    const projT = g.f32(`${p}.proj_T`, [D, D], transpose(get('proj'), D, D));
    x = g.op('Add', [x, g.op('MatMul', [o, projT], `${p}.step5.proj_o`)], `${p}.step5.x`);
    // Step 2.6: xh = LN(x, ln2).
    const xh = ln(`${p}.ln2`, x, g.f32(`${p}.ln2_w`, [D], get('ln2_w')), g.f32(`${p}.ln2_b`, [D], get('ln2_b')));
    // Step 2.7: hq[j] = DOT(ut[j], xh) (1 + DOT(s[j], xh)). Plant (d): s read as zero.
    const sT = P === 'd' ? new Float32Array(D * q) : transpose(get('s'), q, D);
    const s2T = P === 'd' ? new Float32Array(D * q) : transpose(get('s2'), q, D);
    const ut = g.op('MatMul', [xh, g.f32(`${p}.ut_T`, [D, q], transpose(get('ut'), q, D))], `${p}.step7.ut_xh`);
    const gate = g.op('Add', [one, g.op('MatMul', [xh, g.f32(`${p}.s_T`, [D, q], sT)], `${p}.step7.s_xh`)], `${p}.step7.gate`);
    const hq = g.op('Mul', [ut, gate], `${p}.step7.hq`);
    // Step 2.8: for each unit n, a = GELU(DOT(zc_n, hq)); c = sum_n a yc_n. Zc^T is q x 768 (column n unit n's
    // code on side 0), Yc is 768 x q (row n unit n's code on side 1).
    const zc = unitCodes(get('az'), l, 0, q, atoms, plant);
    const yc = unitCodes(get('ay'), l, 1, q, atoms, plant);
    const pre = g.op('MatMul', [hq, g.f32(`${p}.zc_T`, [q, FF], transpose(zc, FF, q))], `${p}.step8.zc_hq`);
    const a = g.op('Gelu', [pre], `${p}.step8.a`, { approximate: 'tanh' });
    const cc = g.op('MatMul', [a, g.f32(`${p}.yc`, [FF, q], yc)], `${p}.step8.c`);
    // Step 2.9: e[j] = c[j] (1 + DOT(s2[j], xh)). Plant (d): s2 read as zero.
    const gate2 = g.op('Add', [one, g.op('MatMul', [xh, g.f32(`${p}.s2_T`, [D, q], s2T)], `${p}.step9.s2_xh`)], `${p}.step9.gate`);
    const e = g.op('Mul', [cc, gate2], `${p}.step9.e`);
    // Step 2.10: x = x + DOT(v[i], e).
    x = g.op('Add', [x, g.op('MatMul', [e, g.f32(`${p}.v_T`, [q, D], transpose(get('v'), D, q))], `${p}.step10.v_e`)], `${p}.step10.x`);
  }

  // Step 4: hn = LN(x, lnf); logit[c] = DOT(wte[c], hn).
  const hn = ln('final.ln', x, g.f32('lnf_w', [D], c.get('lnf_w')), g.f32('lnf_b', [D], c.get('lnf_b')));
  const wteT = g.f32('wte_T', [D, VOC], transpose(c.get('wte'), VOC, D));
  if (batch) {
    g.op('MatMul', [hn, wteT], 'logits');
    g.out('logits', DT.FLOAT, ['T', VOC]);
  } else {
    const row = g.op('MatMul', [hn, wteT], 'final.logits_row');
    g.op('Reshape', [row, g.i64('const.shape_logits', [VOC])], 'logits');
    g.out('logits', DT.FLOAT, [VOC]);
    for (let l = 0; l < NL; l++) {
      g.out(`present_k_${l}`, DT.FLOAT, ['P_plus_1', D]);
      g.out(`present_v_${l}`, DT.FLOAT, ['P_plus_1', D]);
    }
  }

  return {
    ir_version: IR_VERSION,
    producer_name: PRODUCER,
    producer_version: '1',
    doc_string: doc,
    graph: { node: g.node, name: `goldworm_${graph}`, initializer: g.initializer, input: g.input, output: g.output },
    opset_import: [{ domain: '', version: OPSET }],
  };
}

// ---------------------------------------------------------------------------------------------------------------
// The count of a plant's sector (--count; README 9.9). For no plant and for (d): the count of s and s2 entries of the
// core exactly 0 (G8's P8 sector, "the count of s and s2 entries exactly 0 (onnx_gen.mjs --count)"), by value, so
// +0.0 and -0.0 both count: plant (d) reads both as zero. The README is silent on the other plants' counts; each is
// the size of what the plant changes: (a) and (b), the baked code entries whose bits differ from the TRUE graph's;
// (c), batch, the entries the dropped mask hid (the (t, t') with t' > t of the 256 x 256 window), with-past, the steps
// whose attention loses position 0 (steps 1 .. 255).
// ---------------------------------------------------------------------------------------------------------------
export function sectorCount(core, q, atoms, graph, plant) {
  const c = coreTensors(core, q, atoms);
  if (plant == null || plant.kind === 'd') {
    let k = 0;
    for (let l = 0; l < NL; l++) for (const n of ['s', 's2']) for (const v of c.get(`${l}.${n}`)) if (v === 0) k++;
    return k;
  }
  if (plant.kind === 'c') return graph === 'batch' ? (CTX * (CTX - 1)) / 2 : CTX - 1;
  const side = plant.side;
  const pool = c.get(`${plant.block}.${side === 0 ? 'az' : 'ay'}`);
  const t = new Uint32Array(unitCodes(pool, plant.block, side, q, atoms, null).buffer);
  const m = new Uint32Array(unitCodes(pool, plant.block, side, q, atoms, plant).buffer);
  let k = 0;
  for (let i = 0; i < t.length; i++) if (t[i] !== m[i]) k++;
  return k;
}

// readCore(file, q, atoms) -> Float32Array of the core file (README 3.1: f32 little-endian, 4 nfloats bytes).
export function readCore(file, q, atoms) {
  littleEndian();
  const b = readFileSync(file);
  const n = nfloats(q, atoms);
  if (b.byteLength !== 4 * n) throw new Error(`onnx_gen: ${paths.rel(resolve(file))} holds ${b.byteLength} bytes, not ${4 * n} (q ${q}, atoms ${atoms})`);
  const f = new Float32Array(n);
  new Uint8Array(f.buffer).set(b);
  return f;
}

// writeOne({coreFile, q, atoms, graph, out, plant, count}) -> {out, sha256, bytes, roundtrip_equal, count}: the graph
// written, read back from disk, decoded by decodeModel and encoded again; equal when that encoding's sha256 is the
// file's and the decoded graph names the source core's sha256 the generator wrote into it.
export function writeOne({ coreFile, q, atoms, graph, out, plant = null, count = false }) {
  littleEndian();
  const coreBytes = readFileSync(coreFile);
  const core = readCore(coreFile, q, atoms);
  const doc = `GW-INFER-1 ${graph} graph; source core sha256 ${sha(coreBytes)} (q ${q}, atoms ${atoms}); ${plantText(plant)}`;
  const bytes = encodeModel(buildModel(core, q, atoms, graph, plant, doc));
  const file = resolve(out);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, bytes);
  const back = readFileSync(file);
  const h = sha(back);
  const decoded = decodeModel(back);
  const equal = sha(encodeModel(decoded)) === h && back.byteLength === bytes.byteLength && decoded.doc_string === doc;
  return { out: paths.rel(file), sha256: h, bytes: back.byteLength, roundtrip_equal: equal,
    count: count ? sectorCount(core, q, atoms, graph, plant) : null };
}

// writeAll({cores, coresDir, outDir, count}) -> [record]: `<outDir>/<NAME>.batch.onnx` and `<NAME>.past.onnx` of each
// named core from `<coresDir>/<NAME>.core` (README 2.4: graph/<C>.<g> is $S/data/graphs/<C>.<g>.onnx).
export function writeAll({ cores, coresDir, outDir, count = false }) {
  return cores.flatMap((name) => {
    const c = coreRow(name);
    return ['batch', 'past'].map((graph) => writeOne({ coreFile: join(coresDir, `${c.name}.core`), q: c.q, atoms: c.atoms,
      graph, out: join(outDir, `${c.name}.${graph}.onnx`), count }));
  });
}

const usage = 'usage: node onnx_gen.mjs --all --out <dir> [--cores <dir>] [--count] | --core <f> --q <q> --atoms <a> '
  + '--graph batch|past --out <f.onnx> [--plant a|b|c|d --block <l> --side <s> --unit <n> --term <j> | --units <n>] [--count]';

// main(opts) -> exit code. opts: {all, core, q, atoms, graph, out, cores, plant, block, side, unit, term, units, count,
// runDir}. `out` is the flag --out (the file or, with --all, the directory); the generator writes nothing under $RUN or
// $R, so runDir is not read. `cores` is the directory --all reads, default $S/data/cores (the README's --all line
// names none; a development run points it at its own generator output). Exit 0 when every round trip is equal, 2 on
// an error or an unequal round trip.
export async function main(opts) {
  try {
    const { all = false, core = null, q = null, atoms = null, graph = null, out = null, count = false } = opts;
    if (typeof out !== 'string' || out === '') throw new Error(usage);
    const plant = plantSpec(opts);
    let recs;
    if (all) {
      if (core != null || q != null || atoms != null || graph != null || plant != null) throw new Error(`onnx_gen: --all takes no core, graph or plant; ${usage}`);
      recs = writeAll({ cores: GRAPH_CORES, coresDir: opts.cores ?? join(paths.S(), 'data', 'cores'), outDir: out, count });
    } else {
      if (typeof core !== 'string' || core === '' || q == null || atoms == null || graph == null) throw new Error(usage);
      if (opts.cores != null) throw new Error('onnx_gen: --cores goes with --all');
      recs = [writeOne({ coreFile: core, q, atoms, graph, out, plant, count })];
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
    else if (/^--(core|cores|out|graph|plant|q|atoms|block|side|unit|term|units)$/.test(a) && i + 1 < argv.length) {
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
