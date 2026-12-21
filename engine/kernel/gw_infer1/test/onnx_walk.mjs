// test/onnx_walk.mjs: a second ONNX decoder and a node walker, written apart from onnx_gen.mjs (README 1, row C1w;
// README 12, row C1w; Amendment 1, item 5, point 2 (b)). It is written from README 4 (the two graphs' names and shapes,
// opset 20), the operator list of stake section 3, SPEC_GOLDWORM sections 3 and 4 (the lane's arithmetic) and the ONNX
// protobuf schema (onnx.proto: ModelProto, GraphProto, NodeProto, AttributeProto, TensorProto, ValueInfoProto). It
// reads no line of onnx_gen.mjs or of test/c1.mjs.
//
// The walker works a graph node by node in f32: every value a Float32Array, Math.fround after every operation, every
// sum from +0.0 in ascending index order (SPEC_GOLDWORM section 3, DOT), Softmax and Gelu as SPEC_GOLDWORM section 3
// works them (EXP, TANH, GELU, the lane's constants by their bits). An f32 add, subtract, multiply, divide or square
// root done in f64 and rounded once to f32 is the f32 operation's correctly rounded result (53 >= 2 x 24 + 2), so
// Math.fround(a op b) is the lane's operation in bits.
//
// Before every graph and sequence `walkFiles` calls lib/guard.mjs's assertAllowed exactly as README 12's row C1w
// writes the call (engine WALK). Node only (it reads files and calls the guard); no ONNX runtime is started, and no
// time is taken.

import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

import { assertAllowed } from '../lib/guard.mjs';

// ---------------------------------------------------------------------------------------------------------------
// The protobuf wire format (onnx.proto is proto2; every field of a message is a tag, a wire type and a value).

const WT_VARINT = 0;
const WT_I64 = 1;
const WT_LEN = 2;
const WT_I32 = 5;

const textDecoder = new TextDecoder('utf-8', { fatal: true });

// A reader over one message's bytes: yields {field, wt, value}; value is a BigInt (varint), a Uint8Array (length-
// delimited), or the 4 or 8 raw bytes of a fixed field.
function* fieldsOf(buf) {
  let p = 0;
  const varint = () => {
    let r = 0n;
    let shift = 0n;
    for (;;) {
      if (p >= buf.length) throw new Error('onnx_walk: a varint runs past the message');
      const b = buf[p++];
      r |= BigInt(b & 0x7f) << shift;
      if ((b & 0x80) === 0) break;
      shift += 7n;
      if (shift > 63n) throw new Error('onnx_walk: a varint longer than 10 bytes');
    }
    return r;
  };
  while (p < buf.length) {
    const key = varint();
    const field = Number(key >> 3n);
    const wt = Number(key & 7n);
    if (field === 0) throw new Error('onnx_walk: field number 0');
    let value;
    if (wt === WT_VARINT) value = varint();
    else if (wt === WT_LEN) {
      const n = Number(varint());
      if (p + n > buf.length) throw new Error('onnx_walk: a length-delimited field runs past the message');
      value = buf.subarray(p, p + n);
      p += n;
    } else if (wt === WT_I32) { value = buf.subarray(p, p + 4); p += 4; }
    else if (wt === WT_I64) { value = buf.subarray(p, p + 8); p += 8; }
    else throw new Error(`onnx_walk: wire type ${wt} (groups are not used by onnx.proto)`);
    if (p > buf.length) throw new Error('onnx_walk: a fixed field runs past the message');
    yield { field, wt, value };
  }
}

// int64 as a JavaScript number where it is safe (dims, attributes); the two's complement of a negative varint.
const asInt64 = (v) => BigInt.asIntN(64, v);
const safeNumber = (b) => {
  if (b > BigInt(Number.MAX_SAFE_INTEGER) || b < BigInt(Number.MIN_SAFE_INTEGER)) throw new Error(`onnx_walk: int64 ${b} out of the safe range`);
  return Number(b);
};
const str = (v) => textDecoder.decode(v);
const f32Bits = (bytes4) => new DataView(bytes4.buffer, bytes4.byteOffset, 4).getFloat32(0, true);

// A repeated scalar field comes packed (one length-delimited field) or as one value a field (proto2 default).
function pushVarints(list, f) {
  if (f.wt === WT_VARINT) list.push(f.value);
  else if (f.wt === WT_LEN) for (const x of fieldsOfPacked(f.value)) list.push(x);
  else throw new Error(`onnx_walk: wire type ${f.wt} for a repeated varint field`);
}
function* fieldsOfPacked(buf) {
  let p = 0;
  while (p < buf.length) {
    let r = 0n;
    let shift = 0n;
    for (;;) {
      if (p >= buf.length) throw new Error('onnx_walk: a packed varint runs past its field');
      const b = buf[p++];
      r |= BigInt(b & 0x7f) << shift;
      if ((b & 0x80) === 0) break;
      shift += 7n;
    }
    yield r;
  }
}
function pushFloats(list, f) {
  if (f.wt === WT_I32) list.push(f32Bits(f.value));
  else if (f.wt === WT_LEN) {
    if (f.value.length % 4 !== 0) throw new Error('onnx_walk: packed floats not a multiple of 4 bytes');
    for (let i = 0; i < f.value.length; i += 4) list.push(f32Bits(f.value.subarray(i, i + 4)));
  } else throw new Error(`onnx_walk: wire type ${f.wt} for a repeated float field`);
}

// onnx.proto TensorProto.DataType: the element types this walker holds (the graphs of README 4 have f32, int64 and
// bool; int32 for a shape a writer gives so).
const DTYPE = Object.freeze({ 1: 'float', 6: 'int32', 7: 'int64', 9: 'bool' });

const sizeOf = (dims) => dims.reduce((a, b) => a * b, 1);

// A tensor of the walker: {type, dims: [int], data} with data a Float32Array (float), BigInt64Array (int64),
// Int32Array (int32) or Uint8Array of 0 and 1 (bool).
function makeTensor(type, dims, data) {
  if (sizeOf(dims) !== data.length) throw new Error(`onnx_walk: a ${type} tensor of dims [${dims}] holds ${data.length} values`);
  return { type, dims: dims.slice(), data };
}
function emptyData(type, n) {
  if (type === 'float') return new Float32Array(n);
  if (type === 'int64') return new BigInt64Array(n);
  if (type === 'int32') return new Int32Array(n);
  if (type === 'bool') return new Uint8Array(n);
  throw new Error(`onnx_walk: element type ${type}`);
}

// TensorProto (onnx.proto fields: dims 1, data_type 2, segment 3, float_data 4, int32_data 5, string_data 6,
// int64_data 7, name 8, raw_data 9, double_data 10, uint64_data 11, doc_string 12, external_data 13,
// data_location 14, metadata_props 16). raw_data is little-endian (onnx.proto, the comment on raw_data).
export function decodeTensor(buf) {
  const t = { name: '', dims: [], dataType: 0, raw: null, floats: [], ints32: [], ints64: [], unknown: [] };
  for (const f of fieldsOf(buf)) {
    switch (f.field) {
      case 1: { const l = []; pushVarints(l, f); for (const v of l) t.dims.push(safeNumber(asInt64(v))); break; }
      case 2: t.dataType = Number(f.value); break;
      case 4: pushFloats(t.floats, f); break;
      case 5: pushVarints(t.ints32, f); break;
      case 7: pushVarints(t.ints64, f); break;
      case 8: t.name = str(f.value); break;
      case 9: t.raw = f.value; break;
      case 12: break;
      case 3: case 6: case 10: case 11: case 13: case 14:
        throw new Error(`onnx_walk: tensor ${t.name || '?'}: field ${f.field} (segment, string, double, uint64 or external data) is not held by this walker`);
      default: t.unknown.push(f.field);
    }
  }
  const type = DTYPE[t.dataType];
  if (!type) throw new Error(`onnx_walk: tensor ${t.name}: data_type ${t.dataType} is not held by this walker`);
  const n = sizeOf(t.dims);
  const data = emptyData(type, n);
  if (t.raw != null) {
    const dv = new DataView(t.raw.buffer, t.raw.byteOffset, t.raw.byteLength);
    const width = { float: 4, int32: 4, int64: 8, bool: 1 }[type];
    if (t.raw.byteLength !== n * width) throw new Error(`onnx_walk: tensor ${t.name}: raw_data holds ${t.raw.byteLength} bytes, not ${n * width}`);
    for (let i = 0; i < n; i++) {
      if (type === 'float') data[i] = dv.getFloat32(4 * i, true);
      else if (type === 'int32') data[i] = dv.getInt32(4 * i, true);
      else if (type === 'int64') data[i] = dv.getBigInt64(8 * i, true);
      else data[i] = dv.getUint8(i) ? 1 : 0;
    }
  } else if (type === 'float') {
    if (t.floats.length !== n) throw new Error(`onnx_walk: tensor ${t.name}: float_data holds ${t.floats.length} values, not ${n}`);
    data.set(t.floats);
  } else if (type === 'int64') {
    if (t.ints64.length !== n) throw new Error(`onnx_walk: tensor ${t.name}: int64_data holds ${t.ints64.length} values, not ${n}`);
    for (let i = 0; i < n; i++) data[i] = asInt64(t.ints64[i]);
  } else {
    // onnx.proto: int32_data carries int32 and bool (and the narrow types) as varints.
    if (t.ints32.length !== n) throw new Error(`onnx_walk: tensor ${t.name}: int32_data holds ${t.ints32.length} values, not ${n}`);
    for (let i = 0; i < n; i++) data[i] = type === 'bool' ? (t.ints32[i] !== 0n ? 1 : 0) : Number(BigInt.asIntN(32, t.ints32[i]));
  }
  return { name: t.name, ...makeTensor(type, t.dims, data), unknown: t.unknown };
}

// AttributeProto (name 1, f 2, i 3, s 4, t 5, g 6, floats 7, ints 8, strings 9, tensors 10, graphs 11, doc_string 13,
// tp 14, type 20, ref_attr_name 21): the value by its type (AttributeType: FLOAT 1, INT 2, STRING 3, TENSOR 4,
// FLOATS 6, INTS 7, STRINGS 8).
function decodeAttribute(buf) {
  const a = { name: '', type: 0, f: null, i: null, s: null, t: null, floats: [], ints: [], strings: [], other: [] };
  for (const f of fieldsOf(buf)) {
    switch (f.field) {
      case 1: a.name = str(f.value); break;
      case 2: a.f = f32Bits(f.value); break;
      case 3: a.i = asInt64(f.value); break;
      case 4: a.s = str(f.value); break;
      case 5: a.t = decodeTensor(f.value); break;
      case 7: pushFloats(a.floats, f); break;
      case 8: pushVarints(a.ints, f); break;
      case 9: a.strings.push(str(f.value)); break;
      case 13: break;
      case 20: a.type = Number(f.value); break;
      default: a.other.push(f.field);
    }
  }
  if (a.other.length) throw new Error(`onnx_walk: attribute ${a.name}: fields ${a.other} (graphs, sparse tensors, type protos or a reference) are not held by this walker`);
  const value = {
    1: () => a.f, 2: () => safeNumber(a.i), 3: () => a.s, 4: () => a.t,
    6: () => a.floats, 7: () => a.ints.map((v) => safeNumber(asInt64(v))), 8: () => a.strings,
  }[a.type];
  if (!value) throw new Error(`onnx_walk: attribute ${a.name}: type ${a.type} is not held by this walker`);
  return { name: a.name, type: a.type, value: value() };
}

// NodeProto (input 1, output 2, name 3, op_type 4, attribute 5, doc_string 6, domain 7, overload 8).
function decodeNode(buf) {
  const n = { inputs: [], outputs: [], name: '', op: '', domain: '', attrs: {}, unknown: [] };
  for (const f of fieldsOf(buf)) {
    switch (f.field) {
      case 1: n.inputs.push(str(f.value)); break;
      case 2: n.outputs.push(str(f.value)); break;
      case 3: n.name = str(f.value); break;
      case 4: n.op = str(f.value); break;
      case 5: { const a = decodeAttribute(f.value); n.attrs[a.name] = a.value; break; }
      case 6: break;
      case 7: n.domain = str(f.value); break;
      default: n.unknown.push(f.field);
    }
  }
  return n;
}

// TypeProto.Tensor (elem_type 1, shape 2), TensorShapeProto (dim 1), Dimension (dim_value 1, dim_param 2).
function decodeValueInfo(buf) {
  const v = { name: '', elemType: null, shape: null };
  for (const f of fieldsOf(buf)) {
    if (f.field === 1) v.name = str(f.value);
    else if (f.field === 2) {
      for (const tf of fieldsOf(f.value)) {
        if (tf.field !== 1) throw new Error(`onnx_walk: value ${v.name}: a type other than a tensor type`);
        for (const tt of fieldsOf(tf.value)) {
          if (tt.field === 1) v.elemType = DTYPE[Number(tt.value)] ?? `code ${tt.value}`;
          else if (tt.field === 2) {
            v.shape = [];
            for (const d of fieldsOf(tt.value)) {
              if (d.field !== 1) continue;
              let dim = null;
              for (const df of fieldsOf(d.value)) {
                if (df.field === 1) dim = safeNumber(asInt64(df.value));
                else if (df.field === 2) dim = str(df.value);
              }
              v.shape.push(dim);
            }
          }
        }
      }
    }
  }
  return v;
}

// GraphProto (node 1, name 2, initializer 5, doc_string 10, input 11, output 12, value_info 13, sparse_initializer 15).
function decodeGraph(buf) {
  const g = { name: '', nodes: [], initializers: new Map(), inputs: [], outputs: [], valueInfo: [], unknown: [] };
  for (const f of fieldsOf(buf)) {
    switch (f.field) {
      case 1: g.nodes.push(decodeNode(f.value)); break;
      case 2: g.name = str(f.value); break;
      case 5: {
        const t = decodeTensor(f.value);
        if (g.initializers.has(t.name)) throw new Error(`onnx_walk: initializer ${t.name} twice`);
        g.initializers.set(t.name, t);
        break;
      }
      case 10: break;
      case 11: g.inputs.push(decodeValueInfo(f.value)); break;
      case 12: g.outputs.push(decodeValueInfo(f.value)); break;
      case 13: g.valueInfo.push(decodeValueInfo(f.value)); break;
      case 15: throw new Error('onnx_walk: a sparse initializer is not held by this walker');
      default: g.unknown.push(f.field);
    }
  }
  return g;
}

// ModelProto (ir_version 1, producer_name 2, producer_version 3, domain 4, model_version 5, doc_string 6, graph 7,
// opset_import 8 (OperatorSetIdProto: domain 1, version 2), metadata_props 14, functions 25).
export function decodeModel(bytes) {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const m = { irVersion: null, producer: '', producerVersion: '', opsets: [], graph: null, unknown: [] };
  for (const f of fieldsOf(buf)) {
    switch (f.field) {
      case 1: m.irVersion = safeNumber(asInt64(f.value)); break;
      case 2: m.producer = str(f.value); break;
      case 3: m.producerVersion = str(f.value); break;
      case 4: case 5: case 6: case 14: break;
      case 7: m.graph = decodeGraph(f.value); break;
      case 8: {
        const o = { domain: '', version: null };
        for (const of of fieldsOf(f.value)) {
          if (of.field === 1) o.domain = str(of.value);
          else if (of.field === 2) o.version = safeNumber(asInt64(of.value));
        }
        m.opsets.push(o);
        break;
      }
      case 25: throw new Error('onnx_walk: model-local functions are not held by this walker');
      default: m.unknown.push(f.field);
    }
  }
  if (m.graph == null) throw new Error('onnx_walk: the model holds no graph');
  return m;
}

// The default-domain opset the model imports (README 4: opset 20).
export function opsetOf(model) {
  const o = model.opsets.find((x) => x.domain === '' || x.domain === 'ai.onnx');
  if (!o) throw new Error('onnx_walk: the model imports no default-domain opset');
  return o.version;
}

// ---------------------------------------------------------------------------------------------------------------
// The lane's arithmetic (SPEC_GOLDWORM section 3): constants by their bits; EXP, TANH, GELU as lib.rs's exp_, tanh_,
// gelu (lines 69 to 89 at d60123e7).

const fr = Math.fround;
const bitsView = new DataView(new ArrayBuffer(4));
export const f32FromBits = (u) => { bitsView.setUint32(0, u >>> 0, true); return bitsView.getFloat32(0, true); };
export const bitsOfF32 = (x) => { bitsView.setFloat32(0, x, true); return bitsView.getUint32(0, true); };

export const K = Object.freeze({
  LOG2E: f32FromBits(0x3FB8AA3B), LN2HI: f32FromBits(0x3F317200), LN2LO: f32FromBits(0x35BFBE8E),
  C2: f32FromBits(0x3F000000), C3: f32FromBits(0x3E2AAAAB), C4: f32FromBits(0x3D2AAAAB), C5: f32FromBits(0x3C088889),
  C6: f32FromBits(0x3AB60B61), C7: f32FromBits(0x39500D01), XLO: f32FromBits(0xC2AE999A), XHI: f32FromBits(0x42B16666),
  GELU_K: f32FromBits(0x3F4C422A), GELU_A: f32FromBits(0x3D372713),
});

// SPEC_GOLDWORM section 3, EXP: (1) the two ends; (2) k = floor((x * LOG2E) + 0.5); (3) r = (x - k LN2HI) - k LN2LO;
// (4) the polynomial in Horner order, innermost first; (5) the exponent-field write. A NaN argument gives NaN (lib.rs's
// result through p). k is an f32 value; i32(k) is exact for every k this reaches (|k| <= 128).
export function EXP(x) {
  if (x !== x) return x;
  if (x < K.XLO) return 0;
  if (x > K.XHI) return Infinity;
  const k = fr(Math.floor(fr(fr(x * K.LOG2E) + 0.5)));
  const r = fr(fr(x - fr(k * K.LN2HI)) - fr(k * K.LN2LO));
  let p = fr(K.C6 + fr(r * K.C7));
  p = fr(K.C5 + fr(r * p));
  p = fr(K.C4 + fr(r * p));
  p = fr(K.C3 + fr(r * p));
  p = fr(K.C2 + fr(r * p));
  p = fr(1 + fr(r * p));
  p = fr(1 + fr(r * p));
  const ki = k | 0;
  if (ki < -126) return fr(fr(p * f32FromBits((ki + 253) << 23)) * f32FromBits(1 << 23));
  return fr(p * f32FromBits((ki + 127) << 23));
}

// SPEC_GOLDWORM section 3, TANH(y) = 1.0 - (2.0 / (EXP(2.0 * y) + 1.0)).
export const TANH = (y) => fr(1 - fr(2 / fr(EXP(fr(2 * y)) + 1)));

// SPEC_GOLDWORM section 3, GELU(a) = (0.5 * a) * (1.0 + TANH(GELU_K * (a + (((GELU_A * a) * a) * a)))).
export const GELU = (a) => fr(fr(0.5 * a) * fr(1 + TANH(fr(K.GELU_K * fr(a + fr(fr(fr(K.GELU_A * a) * a) * a))))));

// ---------------------------------------------------------------------------------------------------------------
// The operators. Each takes the node, its input tensors (null for an absent optional input) and the opset, and returns
// its output tensors in order. Only the operators the two graphs of README 4 use are here (stake section 3's list, with
// Shape, Slice and Concat for shapes and the cache: the session lead's note N3); any other operator is an error.

const strides = (dims) => {
  const s = new Array(dims.length);
  let acc = 1;
  for (let i = dims.length - 1; i >= 0; i--) { s[i] = acc; acc *= dims[i]; }
  return s;
};
const normAxis = (axis, rank) => {
  const a = axis < 0 ? axis + rank : axis;
  if (a < 0 || a >= rank) throw new Error(`onnx_walk: axis ${axis} out of range for rank ${rank}`);
  return a;
};
const intsOf = (t) => {
  if (t.type !== 'int64' && t.type !== 'int32') throw new Error(`onnx_walk: an index tensor of type ${t.type}`);
  return Array.from(t.data, (v) => safeNumber(BigInt(v)));
};

// Multidirectional (numpy) broadcasting (ONNX "Broadcasting in ONNX"): the output dims and, per input, a function from
// an output flat index to the input's flat index.
function broadcast(tensors) {
  const rank = Math.max(...tensors.map((t) => t.dims.length));
  const out = new Array(rank).fill(1);
  const padded = tensors.map((t) => [...new Array(rank - t.dims.length).fill(1), ...t.dims]);
  for (let i = 0; i < rank; i++) {
    for (const d of padded) {
      if (d[i] === 1) continue;
      if (out[i] !== 1 && out[i] !== d[i]) throw new Error(`onnx_walk: dims [${tensors.map((t) => `[${t.dims}]`)}] do not broadcast`);
      out[i] = d[i];
    }
  }
  const os = strides(out);
  const n = sizeOf(out);
  const maps = padded.map((d) => {
    const same = d.every((x, i) => x === out[i]);
    if (same) return null;
    const is = strides(d);
    const idx = new Int32Array(n);
    for (let f = 0; f < n; f++) {
      let rem = f;
      let j = 0;
      for (let i = 0; i < rank; i++) {
        const c = Math.floor(rem / os[i]);
        rem -= c * os[i];
        if (d[i] !== 1) j += c * is[i];
      }
      idx[f] = j;
    }
    return idx;
  });
  return { dims: out, n, maps };
}

function binaryF32(node, a, b, fn) {
  if (a.type !== 'float' || b.type !== 'float') throw new Error(`onnx_walk: ${node.op} ${node.name}: inputs of type ${a.type}, ${b.type}`);
  const { dims, n, maps: [ma, mb] } = broadcast([a, b]);
  const out = new Float32Array(n);
  const A = a.data;
  const B = b.data;
  for (let i = 0; i < n; i++) out[i] = fn(A[ma ? ma[i] : i], B[mb ? mb[i] : i]);
  return [makeTensor('float', dims, out)];
}

// MatMul (numpy matmul): every output entry is DOT over the shared dimension, s = +0.0, s = s + (a_k * b_k) for k in
// ascending order (SPEC_GOLDWORM section 3, DOT), each product and each add rounded to f32.
function matmul(node, a, b) {
  if (a.type !== 'float' || b.type !== 'float') throw new Error(`onnx_walk: MatMul ${node.name}: inputs of type ${a.type}, ${b.type}`);
  if (a.dims.length === 0 || b.dims.length === 0) throw new Error(`onnx_walk: MatMul ${node.name}: a scalar operand`);
  const ad = a.dims.length === 1 ? [1, a.dims[0]] : a.dims;
  const bd = b.dims.length === 1 ? [b.dims[0], 1] : b.dims;
  const M = ad[ad.length - 2];
  const Kd = ad[ad.length - 1];
  const N = bd[bd.length - 1];
  if (bd[bd.length - 2] !== Kd) throw new Error(`onnx_walk: MatMul ${node.name}: [${a.dims}] x [${b.dims}]`);
  const abatch = { dims: ad.slice(0, -2) };
  const bbatch = { dims: bd.slice(0, -2) };
  const { dims: batch, n: nb, maps: [ma, mb] } = broadcast([abatch, bbatch]);
  const out = new Float32Array(nb * M * N);
  const A = a.data;
  const B = b.data;
  for (let q = 0; q < nb; q++) {
    const aOff = (ma ? ma[q] : q) * M * Kd;
    const bOff = (mb ? mb[q] : q) * Kd * N;
    const oOff = q * M * N;
    for (let i = 0; i < M; i++) {
      const ar = aOff + i * Kd;
      for (let j = 0; j < N; j++) {
        let s = 0;
        let bi = bOff + j;
        for (let k = 0; k < Kd; k++, bi += N) s = fr(s + fr(A[ar + k] * B[bi]));
        out[oOff + i * N + j] = s;
      }
    }
  }
  let dims = [...batch, M, N];
  if (a.dims.length === 1) dims = [...batch, N];
  if (b.dims.length === 1) dims = a.dims.length === 1 ? [...batch] : [...batch, M];
  return [makeTensor('float', dims, out)];
}

// ReduceMean (opset 18 and later: axes is the second input; keepdims 1 by default; noop_with_empty_axes 0): the sum
// over the reduced indices from +0.0 in ascending order, each add rounded to f32, then one f32 division by the count
// (SPEC_GOLDWORM section 3, LN: m = s / 192.0 and var = (sum across_i * across_i) / 192.0).
function reduceMean(node, x, axesT, opset) {
  if (x.type !== 'float') throw new Error(`onnx_walk: ReduceMean ${node.name}: input of type ${x.type}`);
  const rank = x.dims.length;
  let axes;
  if (opset >= 18) axes = axesT ? intsOf(axesT) : [];
  else axes = node.attrs.axes ?? [];
  if (axes.length === 0) {
    if (opset >= 18 && node.attrs.noop_with_empty_axes === 1) return [x];
    axes = x.dims.map((_, i) => i);
  }
  const red = new Set(axes.map((a) => normAxis(a, rank)));
  const keep = (node.attrs.keepdims ?? 1) === 1;
  const keptDims = x.dims.filter((_, i) => !red.has(i));
  const redDims = x.dims.filter((_, i) => red.has(i));
  const count = sizeOf(redDims);
  const xs = strides(x.dims);
  const nOut = sizeOf(keptDims);
  const out = new Float32Array(nOut);
  const keptAxes = x.dims.map((_, i) => i).filter((i) => !red.has(i));
  const redAxes = x.dims.map((_, i) => i).filter((i) => red.has(i));
  const ks = strides(keptDims);
  const rs = strides(redDims);
  for (let o = 0; o < nOut; o++) {
    let base = 0;
    let rem = o;
    for (let i = 0; i < keptAxes.length; i++) { const c = Math.floor(rem / ks[i]); rem -= c * ks[i]; base += c * xs[keptAxes[i]]; }
    let s = 0;
    for (let r = 0; r < count; r++) {
      let off = base;
      let rr = r;
      for (let i = 0; i < redAxes.length; i++) { const c = Math.floor(rr / rs[i]); rr -= c * rs[i]; off += c * xs[redAxes[i]]; }
      s = fr(s + x.data[off]);
    }
    out[o] = fr(s / fr(count));
  }
  const dims = keep ? x.dims.map((d, i) => (red.has(i) ? 1 : d)) : keptDims;
  return [makeTensor('float', dims, out)];
}

// Softmax (opset 13 and later: along one axis, -1 by default), as SPEC_GOLDWORM section 4 step 2.4 works it: mx = -inf,
// then mx = s_t where s_t > mx in index order; S_t = EXP(s_t - mx); z = +0.0, then z = z + S_t in index order;
// S_t = S_t / z.
function softmax(node, x, opset) {
  if (opset < 13) throw new Error(`onnx_walk: Softmax ${node.name}: opset ${opset} below 13`);
  if (x.type !== 'float') throw new Error(`onnx_walk: Softmax ${node.name}: input of type ${x.type}`);
  const ax = normAxis(node.attrs.axis ?? -1, x.dims.length);
  const len = x.dims[ax];
  const inner = sizeOf(x.dims.slice(ax + 1));
  const outer = sizeOf(x.dims.slice(0, ax));
  const out = new Float32Array(x.data.length);
  const S = new Float32Array(len);
  for (let o = 0; o < outer; o++) {
    for (let i = 0; i < inner; i++) {
      const base = o * len * inner + i;
      let mx = -Infinity;
      for (let t = 0; t < len; t++) { const v = x.data[base + t * inner]; if (v > mx) mx = v; }
      for (let t = 0; t < len; t++) S[t] = EXP(fr(x.data[base + t * inner] - mx));
      let z = 0;
      for (let t = 0; t < len; t++) z = fr(z + S[t]);
      for (let t = 0; t < len; t++) out[base + t * inner] = fr(S[t] / z);
    }
  }
  return [makeTensor('float', x.dims, out)];
}

function transpose(node, x) {
  const rank = x.dims.length;
  const perm = node.attrs.perm ?? x.dims.map((_, i) => rank - 1 - i);
  if (perm.length !== rank) throw new Error(`onnx_walk: Transpose ${node.name}: perm [${perm}] for rank ${rank}`);
  const dims = perm.map((p) => x.dims[p]);
  const xs = strides(x.dims);
  const os = strides(dims);
  const n = x.data.length;
  const out = emptyData(x.type, n);
  for (let f = 0; f < n; f++) {
    let rem = f;
    let j = 0;
    for (let i = 0; i < rank; i++) { const c = Math.floor(rem / os[i]); rem -= c * os[i]; j += c * xs[perm[i]]; }
    out[f] = x.data[j];
  }
  return [makeTensor(x.type, dims, out)];
}

// Reshape (opset 14 and later): 0 copies the input's dimension unless allowzero is 1; one -1 is inferred.
function reshape(node, x, shapeT) {
  const want = intsOf(shapeT);
  const allowzero = (node.attrs.allowzero ?? 0) === 1;
  const dims = want.map((d, i) => (d === 0 && !allowzero ? x.dims[i] : d));
  const neg = dims.indexOf(-1);
  if (neg >= 0) {
    const known = dims.reduce((a, d, i) => (i === neg ? a : a * d), 1);
    dims[neg] = known === 0 ? 0 : x.data.length / known;
  }
  if (sizeOf(dims) !== x.data.length) throw new Error(`onnx_walk: Reshape ${node.name}: [${x.dims}] to [${want}]`);
  return [makeTensor(x.type, dims, x.data)];
}

// Split (opset 18 and later: split sizes as the optional second input, or the attribute num_outputs).
function split(node, x, splitT) {
  const ax = normAxis(node.attrs.axis ?? 0, x.dims.length);
  const len = x.dims[ax];
  let sizes;
  if (splitT) sizes = intsOf(splitT);
  else {
    const k = node.attrs.num_outputs ?? node.outputs.length;
    const each = Math.ceil(len / k);
    sizes = Array.from({ length: k }, (_, i) => Math.max(0, Math.min(each, len - i * each)));
  }
  if (sizes.reduce((a, b) => a + b, 0) !== len) throw new Error(`onnx_walk: Split ${node.name}: sizes [${sizes}] of ${len}`);
  const outer = sizeOf(x.dims.slice(0, ax));
  const inner = sizeOf(x.dims.slice(ax + 1));
  const outs = [];
  let start = 0;
  for (const sz of sizes) {
    const dims = x.dims.slice();
    dims[ax] = sz;
    const out = emptyData(x.type, outer * sz * inner);
    for (let o = 0; o < outer; o++) {
      const src = (o * len + start) * inner;
      out.set(x.data.subarray(src, src + sz * inner), o * sz * inner);
    }
    outs.push(makeTensor(x.type, dims, out));
    start += sz;
  }
  return outs;
}

function concat(node, xs) {
  const rank = xs[0].dims.length;
  const ax = normAxis(node.attrs.axis, rank);
  const type = xs[0].type;
  for (const t of xs) {
    if (t.type !== type || t.dims.length !== rank || t.dims.some((d, i) => i !== ax && d !== xs[0].dims[i])) {
      throw new Error(`onnx_walk: Concat ${node.name}: inputs [${xs.map((x) => `[${x.dims}]`)}] on axis ${ax}`);
    }
  }
  const total = xs.reduce((a, t) => a + t.dims[ax], 0);
  const dims = xs[0].dims.slice();
  dims[ax] = total;
  const outer = sizeOf(dims.slice(0, ax));
  const inner = sizeOf(dims.slice(ax + 1));
  const out = emptyData(type, outer * total * inner);
  for (let o = 0; o < outer; o++) {
    let at = 0;
    for (const t of xs) {
      const w = t.dims[ax] * inner;
      out.set(t.data.subarray(o * w, (o + 1) * w), (o * total + at) * inner);
      at += t.dims[ax];
    }
  }
  return [makeTensor(type, dims, out)];
}

// Shape (opset 15 and later: start and end attributes, clamped).
function shape(node, x) {
  const r = x.dims.length;
  const clamp = (v) => Math.min(Math.max(v < 0 ? v + r : v, 0), r);
  const start = clamp(node.attrs.start ?? 0);
  const end = clamp(node.attrs.end ?? r);
  const dims = x.dims.slice(start, Math.max(start, end));
  return [makeTensor('int64', [dims.length], BigInt64Array.from(dims.map(BigInt)))];
}

// Slice (opset 13 and later: starts, ends, optional axes and steps as inputs; the ONNX clamping rules).
function slice(node, x, startsT, endsT, axesT, stepsT) {
  const r = x.dims.length;
  const starts = intsOf(startsT);
  const ends = intsOf(endsT);
  const axes = axesT ? intsOf(axesT).map((a) => normAxis(a, r)) : starts.map((_, i) => i);
  const steps = stepsT ? intsOf(stepsT) : starts.map(() => 1);
  const st = x.dims.map(() => 0);
  const en = x.dims.slice();
  const sp = x.dims.map(() => 1);
  axes.forEach((a, i) => {
    const d = x.dims[a];
    const step = steps[i];
    if (step === 0) throw new Error(`onnx_walk: Slice ${node.name}: step 0`);
    let s = starts[i] < 0 ? starts[i] + d : starts[i];
    let e = ends[i] < 0 ? ends[i] + d : ends[i];
    if (step > 0) { s = Math.min(Math.max(s, 0), d); e = Math.min(Math.max(e, 0), d); }
    else { s = Math.min(Math.max(s, 0), d - 1); e = Math.min(Math.max(e, -1), d - 1); }
    st[a] = s; en[a] = e; sp[a] = step;
  });
  const dims = x.dims.map((_, a) => Math.max(0, Math.ceil((en[a] - st[a]) / sp[a])));
  const xs = strides(x.dims);
  const os = strides(dims);
  const n = sizeOf(dims);
  const out = emptyData(x.type, n);
  for (let f = 0; f < n; f++) {
    let rem = f;
    let j = 0;
    for (let i = 0; i < r; i++) { const c = Math.floor(rem / os[i]); rem -= c * os[i]; j += (st[i] + c * sp[i]) * xs[i]; }
    out[f] = x.data[j];
  }
  return [makeTensor(x.type, dims, out)];
}

// Gather (axis 0 by default; negative indices count from the end).
function gather(node, x, idxT) {
  const ax = normAxis(node.attrs.axis ?? 0, x.dims.length);
  const idx = intsOf(idxT);
  const len = x.dims[ax];
  const outer = sizeOf(x.dims.slice(0, ax));
  const inner = sizeOf(x.dims.slice(ax + 1));
  const dims = [...x.dims.slice(0, ax), ...idxT.dims, ...x.dims.slice(ax + 1)];
  const out = emptyData(x.type, outer * idx.length * inner);
  for (let o = 0; o < outer; o++) {
    idx.forEach((i0, k) => {
      const i = i0 < 0 ? i0 + len : i0;
      if (i < 0 || i >= len) throw new Error(`onnx_walk: Gather ${node.name}: index ${i0} out of [0, ${len})`);
      const src = (o * len + i) * inner;
      out.set(x.data.subarray(src, src + inner), (o * idx.length + k) * inner);
    });
  }
  return [makeTensor(x.type, dims, out)];
}

function where(node, c, x, y) {
  if (c.type !== 'bool') throw new Error(`onnx_walk: Where ${node.name}: condition of type ${c.type}`);
  if (x.type !== y.type) throw new Error(`onnx_walk: Where ${node.name}: branches of types ${x.type}, ${y.type}`);
  const { dims, n, maps: [mc, mx, my] } = broadcast([c, x, y]);
  const out = emptyData(x.type, n);
  for (let i = 0; i < n; i++) out[i] = c.data[mc ? mc[i] : i] ? x.data[mx ? mx[i] : i] : y.data[my ? my[i] : i];
  return [makeTensor(x.type, dims, out)];
}

function gelu(node, x) {
  const approx = node.attrs.approximate ?? 'none';
  if (approx !== 'tanh') throw new Error(`onnx_walk: Gelu ${node.name}: approximate "${approx}" (README 4: "tanh")`);
  if (x.type !== 'float') throw new Error(`onnx_walk: Gelu ${node.name}: input of type ${x.type}`);
  const out = new Float32Array(x.data.length);
  for (let i = 0; i < out.length; i++) out[i] = GELU(x.data[i]);
  return [makeTensor('float', x.dims, out)];
}

function sqrtOp(node, x) {
  if (x.type !== 'float') throw new Error(`onnx_walk: Sqrt ${node.name}: input of type ${x.type}`);
  const out = new Float32Array(x.data.length);
  for (let i = 0; i < out.length; i++) out[i] = fr(Math.sqrt(x.data[i]));
  return [makeTensor('float', x.dims, out)];
}

const OPS = Object.freeze({
  Add: (n, [a, b]) => binaryF32(n, a, b, (p, q) => fr(p + q)),
  Sub: (n, [a, b]) => binaryF32(n, a, b, (p, q) => fr(p - q)),
  Mul: (n, [a, b]) => binaryF32(n, a, b, (p, q) => fr(p * q)),
  Div: (n, [a, b]) => binaryF32(n, a, b, (p, q) => fr(p / q)),
  Sqrt: (n, [x]) => sqrtOp(n, x),
  MatMul: (n, [a, b]) => matmul(n, a, b),
  ReduceMean: (n, [x, axes], opset) => reduceMean(n, x, axes, opset),
  Softmax: (n, [x], opset) => softmax(n, x, opset),
  Gelu: (n, [x]) => gelu(n, x),
  Transpose: (n, [x]) => transpose(n, x),
  Reshape: (n, [x, s]) => reshape(n, x, s),
  Split: (n, [x, s]) => split(n, x, s),
  Concat: (n, xs) => concat(n, xs),
  Shape: (n, [x]) => shape(n, x),
  Slice: (n, [x, s, e, a, st]) => slice(n, x, s, e, a, st),
  Gather: (n, [x, i]) => gather(n, x, i),
  Where: (n, [c, x, y]) => where(n, c, x, y),
});

export const OPERATORS = Object.freeze(Object.keys(OPS));

// applyOp(node, inputs, opset) -> the node's output tensors; an operator outside OPERATORS is an error.
export function applyOp(node, ins, opset) {
  const fn = OPS[node.op];
  if (!fn) throw new Error(`onnx_walk: node ${node.name}: operator ${node.op} is not one this walker works`);
  return fn(node, ins, opset);
}

// run(model, feeds, onNode?) -> Map of the graph's outputs. Nodes run in file order (ONNX requires a topological
// order); an input no earlier node computes is an error. `onNode(node, outputs)` is called after each node.
export function run(model, feeds, onNode = null) {
  const g = model.graph;
  const opset = opsetOf(model);
  const env = new Map(g.initializers);
  for (const v of g.inputs) {
    if (env.has(v.name)) continue;
    const t = feeds[v.name];
    if (!t) throw new Error(`onnx_walk: no feed for graph input ${v.name}`);
    if (v.elemType != null && t.type !== v.elemType) throw new Error(`onnx_walk: input ${v.name}: ${t.type}, the graph declares ${v.elemType}`);
    if (v.shape != null) {
      if (v.shape.length !== t.dims.length) throw new Error(`onnx_walk: input ${v.name}: rank ${t.dims.length}, the graph declares [${v.shape}]`);
      v.shape.forEach((d, i) => {
        if (typeof d === 'number' && d !== t.dims[i]) throw new Error(`onnx_walk: input ${v.name}: dims [${t.dims}], the graph declares [${v.shape}]`);
      });
    }
    env.set(v.name, t);
  }
  for (const node of g.nodes) {
    if (node.domain !== '' && node.domain !== 'ai.onnx') throw new Error(`onnx_walk: node ${node.name}: domain ${node.domain}`);
    const ins = node.inputs.map((name) => {
      if (name === '') return null;
      const t = env.get(name);
      if (!t) throw new Error(`onnx_walk: node ${node.name}: input ${name} is not computed before it`);
      return t;
    });
    const outs = applyOp(node, ins, opset);
    node.outputs.forEach((name, i) => {
      if (name === '') return;
      if (!outs[i]) throw new Error(`onnx_walk: node ${node.name}: no output ${i}`);
      env.set(name, outs[i]);
    });
    if (onNode) onNode(node, outs);
  }
  const res = new Map();
  for (const v of g.outputs) {
    const t = env.get(v.name);
    if (!t) throw new Error(`onnx_walk: graph output ${v.name} is not computed`);
    res.set(v.name, t);
  }
  return res;
}

// ---------------------------------------------------------------------------------------------------------------
// The two graphs of README 4, walked over a sequence. Steps are counted from 0 through a reset (README 2.2); a reset
// before step r starts a new window at position 0 (batch) or new zero-length past tensors (with-past).

const LOGITS = 256;
const WIDTH = 192;
const LAYERS = 6;

const int64Tensor = (values) => makeTensor('int64', [values.length], BigInt64Array.from(values, (v) => BigInt(v)));

// The segments of a sequence of n steps with a reset before step r (or none).
export function segments(n, resetAt) {
  if (resetAt == null) return [[0, n]];
  if (!(resetAt > 0 && resetAt < n)) throw new Error(`onnx_walk: reset ${resetAt} outside 1 .. ${n - 1}`);
  return [[0, resetAt], [resetAt, n]];
}

// walkBatch(model, seq, {resetAt, onNode}) -> Float32Array(steps * 256): one run of the batch graph a segment, on the
// segment's whole window (README 4: input `tokens` int64 [T], output `logits` f32 [T, 256], positions 0 .. T-1 inside
// the graph). onNode(segmentIndex, node, outputs) sees every node.
export function walkBatch(model, seq, { resetAt = null, onNode = null } = {}) {
  const out = new Float32Array(seq.length * LOGITS);
  segments(seq.length, resetAt).forEach(([a, b], si) => {
    if (b - a > 256) throw new Error('onnx_walk: a window longer than 256');
    const res = run(model, { tokens: int64Tensor(seq.subarray(a, b)) }, onNode ? (n, o) => onNode(si, n, o) : null);
    const lg = res.get('logits');
    if (!lg || lg.type !== 'float' || lg.dims.length !== 2 || lg.dims[0] !== b - a || lg.dims[1] !== LOGITS) {
      throw new Error(`onnx_walk: batch output logits [${lg && lg.dims}], not [${b - a}, ${LOGITS}]`);
    }
    out.set(lg.data, a * LOGITS);
  });
  return out;
}

// walkPast(model, seq, {resetAt, onNode}) -> Float32Array(steps * 256): one run of the with-past graph a step (README 4:
// inputs `token` int64 [1], `pos` int64 [1], past_k_<l>, past_v_<l> f32 [P, 192]; outputs `logits` f32 [256],
// present_k_<l>, present_v_<l> [P + 1, 192]), from zero-length past tensors at the sequence's start and at its reset
// (README 14, item 12). onNode(step, node, outputs) sees every node.
export function walkPast(model, seq, { resetAt = null, onNode = null } = {}) {
  const out = new Float32Array(seq.length * LOGITS);
  const empty = () => Array.from({ length: LAYERS }, () => makeTensor('float', [0, WIDTH], new Float32Array(0)));
  let pk = empty();
  let pv = empty();
  let pos = 0;
  for (let t = 0; t < seq.length; t++) {
    if (t === resetAt) { pk = empty(); pv = empty(); pos = 0; }
    const feeds = { token: int64Tensor([seq[t]]), pos: int64Tensor([pos]) };
    for (let l = 0; l < LAYERS; l++) { feeds[`past_k_${l}`] = pk[l]; feeds[`past_v_${l}`] = pv[l]; }
    const res = run(model, feeds, onNode ? (n, o) => onNode(t, n, o) : null);
    const lg = res.get('logits');
    if (!lg || lg.type !== 'float' || lg.data.length !== LOGITS || lg.dims.length !== 1) {
      throw new Error(`onnx_walk: with-past output logits [${lg && lg.dims}], not [${LOGITS}]`);
    }
    out.set(lg.data, t * LOGITS);
    for (let l = 0; l < LAYERS; l++) {
      const k = res.get(`present_k_${l}`);
      const v = res.get(`present_v_${l}`);
      for (const [nm, x] of [[`present_k_${l}`, k], [`present_v_${l}`, v]]) {
        if (!x || x.dims.length !== 2 || x.dims[0] !== pos + 1 || x.dims[1] !== WIDTH) {
          throw new Error(`onnx_walk: ${nm} [${x && x.dims}], not [${pos + 1}, ${WIDTH}]`);
        }
      }
      pk[l] = k;
      pv[l] = v;
    }
    pos += 1;
  }
  return out;
}

// walkFiles({graphFile, graph: 'batch'|'past', core: {name, file}, seq: {name, file}, resetAt, onNode}) ->
// {logits: Float32Array, graphSha256, coreSha256, seqSha256, model}. The guard is called before the graph is decoded
// or a step is walked, exactly as README 12's row C1w writes it.
export function walkFiles({ graphFile, graph, core, seq, resetAt = null, onNode = null }) {
  if (graph !== 'batch' && graph !== 'past') throw new Error(`onnx_walk: graph ${graph} is not batch or past`);
  const sha = (b) => createHash('sha256').update(b).digest('hex');
  const gBytes = new Uint8Array(readFileSync(graphFile));
  const cBytes = readFileSync(core.file);
  const sBytes = new Uint8Array(readFileSync(seq.file));
  const graphSha256 = sha(gBytes);
  const coreSha256 = sha(cBytes);
  const seqSha256 = sha(sBytes);
  assertAllowed({
    engines: ['WALK'],
    modules: [{ key: `graph/${core.name}.${graph}`, sha256: graphSha256 }],
    cores: [{ name: core.name, sha256: coreSha256, file: core.file }],
    seqs: [{ name: seq.name, sha256: seqSha256 }],
    timing: null,
    cold: false,
    recorded_time: false,
    pageEngine: false,
  });
  const model = decodeModel(gBytes);
  const logits = graph === 'batch' ? walkBatch(model, sBytes, { resetAt, onNode }) : walkPast(model, sBytes, { resetAt, onNode });
  return { logits, graphSha256, coreSha256, seqSha256, model };
}

export { makeTensor };
