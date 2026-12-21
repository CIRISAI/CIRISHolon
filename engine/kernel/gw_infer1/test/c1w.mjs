// test/c1w.mjs: the development test of package C1w (README 1, row C1w; README 12, row C1w; Amendment 1, item 5,
// point 2 (b) and (c)). It writes the TRUE graphs (batch and with-past) of S16, S32, S64 and S32P with onnx_gen.mjs's
// own command line from the cores A1's test wrote, reads them with test/onnx_walk.mjs's decoder, walks both graphs of
// each core on T1 to T4 and holds every logit to the pin file $S/dev/pins/<CORE>/<T>.logits by bits, one line a core,
// graph and sequence:  C1w <CORE> <graph> <T> steps <n> differing bits <count> differing logits <count>.
// On a difference it finds the first node whose output differs from the lane's own state at that step (the kernel's
// thirteen states, node/produce.mjs --arm K-S --states-all) and prints the node's name, operator and first differing
// element. It runs the ONNX project's checker on the same eight files from the scratch (python3 -I
// $S/scripts/onnx_check.py $S/tools/pyonnx <files>), reads its exit code and its JSON, and writes the onnx package's
// version and the script's sha256 to its DEV_SEEN lines.
//
// Limits (README 12, row C1w; stake section 18 item 2): the four pinned cores and T1 to T4 only; the walker is no
// arm; no ONNX runtime is started; no time is taken. Every count it prints is a DEV_SEEN line (README 11), written also
// to $S/dev/seen/c1w.tsv, which the test truncates at its start. Output goes under $S/dev/c1w/ only.
//   node engine/kernel/gw_infer1/test/c1w.mjs     (prints "ok ..." / "FAIL ..." lines, then "c1w: <n> ok, <m> FAIL")

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as paths from '../lib/paths.mjs';
import { core as coreRow, seq as seqRow } from '../lib/names.mjs';
import { assertAllowed } from '../lib/guard.mjs';
import * as produce from '../node/produce.mjs';
import {
  EXP, TANH, GELU, OPERATORS, applyOp, bitsOfF32, decodeModel, f32FromBits, makeTensor, opsetOf, segments, walkFiles,
} from './onnx_walk.mjs';

const PKG = fileURLToPath(new URL('..', import.meta.url));
const ONNX_GEN = join(PKG, 'onnx_gen.mjs');
const WT = paths.repo();
const S = paths.S();
const DEV = join(S, 'dev', 'c1w');
const GRAPHS = join(DEV, 'graphs');
const STATES = join(DEV, 'states');
const CORES_DIR = join(S, 'dev', 'a1', 'data', 'cores');
const A1DATA = join(S, 'dev', 'a1', 'data');
const SEQ_DIR = join(A1DATA, 'seq');
const PINS = join(S, 'dev', 'pins');
const SEEN = join(S, 'dev', 'seen', 'c1w.tsv');
const CHECKER = join(S, 'scripts', 'onnx_check.py');
const PYONNX = join(S, 'tools', 'pyonnx');
const PIN_JSON = JSON.parse(readFileSync(join(WT, 'engine/kernel/pinsgw.json'), 'utf8'));
// README 12, row C1w: the four pinned cores, T1 to T4, both graphs.
const PINNED = ['S16', 'S32', 'S64', 'S32P'];
const PIN_SEQS = ['T1', 'T2', 'T3', 'T4'];
const GRAPH_KINDS = ['batch', 'past'];
// Stake section 3's operator list for the graphs (lines 225 to 236) and the three the session lead's note N3 adds for
// shapes and the cache.
const STAKE_OPS = ['Gather', 'Add', 'ReduceMean', 'Sub', 'Mul', 'Sqrt', 'Div', 'MatMul', 'Split', 'Reshape', 'Transpose',
  'Where', 'Softmax', 'Gelu'];
const N3_OPS = ['Shape', 'Slice', 'Concat'];
const DATE = new Date().toISOString().slice(0, 10);
const WHERE = 'test/c1w.mjs standard output';

let nOk = 0;
let nFail = 0;
const check = (what, cond, detail = '') => {
  if (cond) { nOk++; console.log(`ok ${what}`); } else { nFail++; console.log(`FAIL ${what}${detail ? ': ' + detail : ''}`); }
};
const sha = (b) => createHash('sha256').update(b).digest('hex');
const hex8 = (x) => bitsOfF32(x).toString(16).padStart(8, '0');

// README 11: DEV_SEEN<TAB>date<TAB>package<TAB>program<TAB>quantity<TAB>cell<TAB>value<TAB>where-printed; the same line
// without its first field in $S/dev/seen/c1w.tsv.
function seen(program, quantity, cell, value) {
  const row = [DATE, 'C1w', program, quantity, cell, String(value), WHERE].join('\t');
  console.log(`DEV_SEEN\t${row}`);
  appendFileSync(SEEN, row + '\n');
}

const coreFile = (c) => join(CORES_DIR, `${c}.core`);
const seqFile = (t) => join(SEQ_DIR, `${t}.seq`);
const graphFile = (c, g) => join(GRAPHS, `${c}.${g}.onnx`);
const pinFile = (c, t) => join(PINS, c, `${t}.logits`);
const resetOf = (t) => seqRow(t).reset;
const asF32 = (buf) => new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

// Counts of differing logits and differing bits between two f32 arrays of one length, and the first differing index.
function compareBits(a, b) {
  const ua = new Uint32Array(a.buffer, a.byteOffset, a.length);
  const ub = new Uint32Array(b.buffer, b.byteOffset, b.length);
  let logits = 0;
  let bits = 0;
  let first = -1;
  for (let i = 0; i < ua.length; i++) {
    let x = (ua[i] ^ ub[i]) >>> 0;
    if (x === 0) continue;
    logits++;
    if (first < 0) first = i;
    while (x) { bits += x & 1; x >>>= 1; }
  }
  return { logits, bits, first };
}

// ---------------------------------------------------------------------------------------------------------------
// 1. The leaves (SPEC_GOLDWORM section 3, EXP, TANH, GELU) against pinsgw.json's named gw-leaf values, the lane's own
// record (no engine runs: the values are read from the pin file).
function testLeaves() {
  const fns = { exp: EXP, tanh: TANH, gelu: GELU };
  let n = 0;
  const bad = [];
  for (const r of PIN_JSON['gw-leaf'].named) {
    if (r.refused) continue;
    n++;
    const got = hex8(fns[r.leaf](f32FromBits(parseInt(r.x, 16))));
    if (got !== r.r) bad.push(`${r.leaf}(${r.x}) = ${got}, pin ${r.r}`);
  }
  check(`leaves: EXP, TANH, GELU equal pinsgw.json gw-leaf on ${n} named inputs`, n > 4000 && bad.length === 0, bad.slice(0, 3).join('; '));
}

// ---------------------------------------------------------------------------------------------------------------
// 2. The operators on hand-made tensors (no graph, no core): the sum order, the softmax, the shapes.
function testOperators() {
  const f = (dims, vals) => makeTensor('float', dims, Float32Array.from(vals));
  const i64 = (vals) => makeTensor('int64', [vals.length], BigInt64Array.from(vals.map(BigInt)));
  const node = (op, attrs = {}, nout = 1) => ({ op, name: `t.${op}`, attrs, inputs: [], outputs: Array.from({ length: nout }, (_, i) => `o${i}`), domain: '' });
  const P24 = 2 ** 24;
  // DOT from +0.0 in ascending order: (0 + 2^24) + 1 rounds to 2^24 (ties to even), then - 2^24 gives 0; the
  // descending order would give 1.
  const [mm] = applyOp(node('MatMul'), [f([1, 3], [P24, 1, -P24]), f([3, 1], [1, 1, 1])], 20);
  check('MatMul sums from +0.0 in ascending index order', mm.data[0] === 0 && mm.dims.join() === '1,1', `${mm.data[0]}`);
  const [mmb] = applyOp(node('MatMul'), [f([2, 1, 2], [1, 2, 3, 4]), f([2, 1], [10, 100])], 20);
  check('MatMul broadcasts a batch over a 2-D right operand', mmb.dims.join() === '2,1,1' && mmb.data[0] === 210 && mmb.data[1] === 430);
  const [sm] = applyOp(node('Softmax', { axis: -1 }), [f([1, 3], [0, 0, -Infinity])], 20);
  check('Softmax: EXP(-inf - max) is +0.0 and the row of two equal entries is one half each',
    sm.data[0] === 0.5 && sm.data[1] === 0.5 && Object.is(sm.data[2], 0));
  const [rm] = applyOp(node('ReduceMean', { keepdims: 1 }), [f([2, 3], [1, 2, 3, 4, 5, 7]), i64([-1])], 20);
  check('ReduceMean over the last axis with keepdims', rm.dims.join() === '2,1' && rm.data[0] === 2 && rm.data[1] === Math.fround(16 / 3));
  const x6 = f([2, 3], [0, 1, 2, 3, 4, 5]);
  const [sl] = applyOp(node('Slice'), [x6, i64([0]), i64([9]), i64([1])], 20);
  check('Slice clamps an end past the dimension', sl.dims.join() === '2,3' && sl.data[5] === 5);
  const [sl2] = applyOp(node('Slice'), [x6, i64([-2]), i64([3]), i64([1])], 20);
  check('Slice counts a negative start from the end', sl2.dims.join() === '2,2' && sl2.data.join() === '1,2,4,5');
  const [tr] = applyOp(node('Transpose', { perm: [1, 0] }), [x6], 20);
  check('Transpose by perm', tr.dims.join() === '3,2' && tr.data.join() === '0,3,1,4,2,5');
  const [rs] = applyOp(node('Reshape'), [x6, i64([0, -1, 1])], 20);
  check('Reshape copies a 0 and infers a -1', rs.dims.join() === '2,3,1');
  const sp = applyOp(node('Split', { axis: 1 }, 2), [f([1, 4], [1, 2, 3, 4]), i64([1, 3])], 20);
  check('Split by a sizes input', sp[0].data.join() === '1' && sp[1].data.join() === '2,3,4');
  const [ga] = applyOp(node('Gather', { axis: 0 }), [x6, i64([-1, 0])], 20);
  check('Gather with a negative index', ga.dims.join() === '2,3' && ga.data.join() === '3,4,5,0,1,2');
  const [sh] = applyOp(node('Shape'), [x6], 20);
  check('Shape gives int64 dims', sh.type === 'int64' && Array.from(sh.data).join() === '2,3');
  const [ct] = applyOp(node('Concat', { axis: 0 }), [f([0, 3], []), f([1, 3], [7, 8, 9])], 20);
  check('Concat takes a zero-length input on its axis', ct.dims.join() === '1,3' && ct.data.join() === '7,8,9');
  const [wh] = applyOp(node('Where'), [makeTensor('bool', [2], Uint8Array.from([1, 0])), f([2, 2], [1, 2, 3, 4]), f([], [-Infinity])], 20);
  check('Where broadcasts a condition and a scalar', wh.data[0] === 1 && wh.data[1] === -Infinity && wh.data[2] === 3 && wh.data[3] === -Infinity);
  const [ge] = applyOp(node('Gelu', { approximate: 'tanh' }), [f([2], [1, -1])], 20);
  check('Gelu "tanh" is the lane\'s GELU', ge.data[0] === GELU(1) && ge.data[1] === GELU(-1));
  let threw = '';
  try { applyOp(node('Gelu', {}), [f([1], [1])], 20); } catch (e) { threw = e.message; }
  check('Gelu without approximate "tanh" is refused', /approximate "none"/.test(threw), threw);
  threw = '';
  try { applyOp(node('Erf'), [f([1], [1])], 20); } catch (e) { threw = e.message; }
  check('an operator outside the walker is refused', /not one this walker works/.test(threw), threw);
}

// ---------------------------------------------------------------------------------------------------------------
// 3. The decoder on hand-made protobuf bytes (onnx.proto field numbers): packed and unpacked repeated fields, typed
// data and raw data, a negative int64, a dim_param. The bytes are written here, not by onnx_gen.mjs.
function testDecoder() {
  const cat = (...xs) => { const n = xs.reduce((a, x) => a + x.length, 0); const o = new Uint8Array(n); let p = 0; for (const x of xs) { o.set(x, p); p += x.length; } return o; };
  const varint = (v) => { let b = BigInt.asUintN(64, BigInt(v)); const out = []; do { let x = Number(b & 0x7fn); b >>= 7n; if (b) x |= 0x80; out.push(x); } while (b); return Uint8Array.from(out); };
  const key = (field, wt) => varint((field << 3) | wt);
  const vf = (field, v) => cat(key(field, 0), varint(v));
  const lf = (field, bytes) => cat(key(field, 2), varint(bytes.length), bytes);
  const sf = (field, s) => lf(field, new TextEncoder().encode(s));
  const f32le = (vals) => new Uint8Array(Float32Array.from(vals).buffer);
  const packed = (vals) => cat(...vals.map(varint));
  // A float tensor by packed float_data, an int64 tensor by unpacked int64_data with a negative value, a bool tensor by
  // int32_data, a float tensor by raw_data.
  const tFloat = cat(vf(1, 2), vf(2, 1), lf(4, f32le([1.5, -2])), sf(8, 'a'));
  const tI64 = cat(vf(1, 2), vf(2, 7), vf(7, -3), vf(7, 5), sf(8, 'b'));
  const tBool = cat(lf(1, packed([3])), vf(2, 9), lf(5, packed([1, 0, 1])), sf(8, 'c'));
  const tRaw = cat(vf(2, 1), sf(8, 'd'), lf(9, f32le([0.25])));
  const attrInts = cat(sf(1, 'perm'), vf(20, 7), vf(8, 1), vf(8, 0));
  const attrIntsPacked = cat(sf(1, 'perm2'), vf(20, 7), lf(8, packed([2, -1])));
  const attrStr = cat(sf(1, 'approximate'), vf(20, 3), sf(4, 'tanh'));
  const attrF = cat(sf(1, 'alpha'), vf(20, 1), cat(key(2, 5), f32le([0.5])));
  const nodeB = cat(sf(1, 'a'), sf(1, 'b'), sf(2, 'y'), sf(3, 'n0'), sf(4, 'Add'), lf(5, attrInts), lf(5, attrIntsPacked), lf(5, attrStr), lf(5, attrF));
  const dimT = lf(1, sf(2, 'T'));
  const dim4 = lf(1, vf(1, 4));
  const vi = cat(sf(1, 'x'), lf(2, lf(1, cat(vf(1, 1), lf(2, cat(dimT, dim4))))));
  const graphB = cat(lf(1, nodeB), sf(2, 'g'), lf(5, tFloat), lf(5, tI64), lf(5, tBool), lf(5, tRaw), lf(11, vi), lf(12, vi));
  const model = cat(vf(1, 9), sf(2, 'hand'), lf(7, graphB), lf(8, cat(sf(1, ''), vf(2, 20))));
  const m = decodeModel(model);
  const g = m.graph;
  const n0 = g.nodes[0];
  check('decoder: ir_version, producer and opset 20', m.irVersion === 9 && m.producer === 'hand' && opsetOf(m) === 20);
  check('decoder: a node\'s inputs, outputs, name and operator', n0.inputs.join() === 'a,b' && n0.outputs.join() === 'y' && n0.name === 'n0' && n0.op === 'Add');
  check('decoder: attributes INTS unpacked and packed (a negative int64), STRING, FLOAT',
    n0.attrs.perm.join() === '1,0' && n0.attrs.perm2.join() === '2,-1' && n0.attrs.approximate === 'tanh' && n0.attrs.alpha === 0.5);
  const a = g.initializers.get('a');
  const b = g.initializers.get('b');
  const c = g.initializers.get('c');
  const d = g.initializers.get('d');
  check('decoder: packed float_data', a.type === 'float' && a.dims.join() === '2' && a.data[0] === 1.5 && a.data[1] === -2);
  check('decoder: unpacked int64_data with a negative value', b.type === 'int64' && b.data[0] === -3n && b.data[1] === 5n);
  check('decoder: bool by int32_data with packed dims', c.type === 'bool' && c.dims.join() === '3' && c.data.join() === '1,0,1');
  check('decoder: raw_data little-endian with a scalar shape', d.type === 'float' && d.dims.length === 0 && d.data[0] === 0.25);
  check('decoder: a value info with a dim_param and a dim_value', g.inputs[0].name === 'x' && g.inputs[0].elemType === 'float'
    && g.inputs[0].shape[0] === 'T' && g.inputs[0].shape[1] === 4);
  let threw = '';
  try { decodeModel(cat(lf(7, cat(lf(5, cat(vf(1, 1), vf(2, 1), sf(8, 'e'), lf(9, f32le([1, 2])))))))); } catch (e) { threw = e.message; }
  check('decoder: raw_data of the wrong length is refused', /raw_data holds 8 bytes, not 4/.test(threw), threw);
}

// ---------------------------------------------------------------------------------------------------------------
// 4. The TRUE graphs, written by onnx_gen.mjs's command line (README 12, row C1w).
function writeGraphs() {
  mkdirSync(GRAPHS, { recursive: true });
  const files = [];
  for (const c of PINNED) {
    const { q, atoms } = coreRow(c);
    for (const g of GRAPH_KINDS) {
      const out = graphFile(c, g);
      const r = spawnSync(process.execPath, [ONNX_GEN, '--core', coreFile(c), '--q', String(q), '--atoms', String(atoms),
        '--graph', g, '--out', out], { encoding: 'utf8' });
      let line = null;
      try { line = JSON.parse(r.stdout.trim().split('\n').pop()); } catch { line = null; }
      const ok = r.status === 0 && line && existsSync(out) && line.sha256 === sha(readFileSync(out)) && line.roundtrip_equal === true
        && line.out === paths.rel(out) && line.bytes === readFileSync(out).length;
      check(`onnx_gen.mjs wrote ${c}.${g}.onnx (exit 0, one JSON line, its sha256 and bytes the file's, roundtrip_equal)`, ok,
        `exit ${r.status}; ${r.stdout.trim()} ${r.stderr.trim()}`);
      files.push({ core: c, graph: g, file: out });
    }
  }
  return files;
}

// ---------------------------------------------------------------------------------------------------------------
// 5. The ONNX project's checker from the scratch (README 12, row C1w): exit code and JSON both read.
function runChecker(files) {
  const scriptSha = sha(readFileSync(CHECKER));
  const r = spawnSync('python3', ['-I', CHECKER, PYONNX, ...files.map((f) => f.file)], { encoding: 'utf8', maxBuffer: 1 << 26 });
  let out = null;
  try { out = JSON.parse(r.stdout); } catch { out = null; }
  check('checker: printed one JSON object', out != null && Array.isArray(out.files), r.stderr.trim().slice(0, 300));
  if (out == null) return null;
  const allOk = out.files.length === files.length && out.files.every((x) => x.check === 'ok');
  check(`checker: exit 0 and "check": "ok" on all ${files.length} files`, r.status === 0 && allOk,
    `exit ${r.status}; ${out.files.filter((x) => x.check !== 'ok').map((x) => `${x.file}: ${x.error}`).join('; ')}`);
  seen('onnx_check.py', 'onnx package version', 'checker', out.onnx);
  seen('onnx_check.py', 'onnx_check.py sha256', 'checker', scriptSha);
  for (const x of out.files) seen('onnx_check.py', 'check', `${x.file}`, x.check);
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// 6. Each file read by this decoder: README 4's names, types and shapes; the operators; and the checker's own view of
// the same file (another decoder: the onnx package's protobuf).
function testInterface(files, checker) {
  const models = new Map();
  for (const f of files) {
    const bytes = readFileSync(f.file);
    const m = decodeModel(new Uint8Array(bytes));
    models.set(`${f.core}.${f.graph}`, m);
    const g = m.graph;
    const ins = Object.fromEntries(g.inputs.map((v) => [v.name, v]));
    const outs = Object.fromEntries(g.outputs.map((v) => [v.name, v]));
    const tag = `${f.core}.${f.graph}`;
    const dim = (v, i) => v && v.shape && v.shape[i];
    const sym = (d) => typeof d === 'string';
    let ok;
    if (f.graph === 'batch') {
      ok = g.inputs.length === 1 && ins.tokens && ins.tokens.elemType === 'int64' && ins.tokens.shape.length === 1 && sym(dim(ins.tokens, 0))
        && g.outputs.length === 1 && outs.logits && outs.logits.elemType === 'float' && outs.logits.shape.length === 2
        && dim(outs.logits, 0) === dim(ins.tokens, 0) && dim(outs.logits, 1) === 256;
    } else {
      const pk = (n, l) => ins[`${n}_${l}`];
      ok = g.inputs.length === 14 && ins.token && ins.token.elemType === 'int64' && dim(ins.token, 0) === 1
        && ins.pos && ins.pos.elemType === 'int64' && dim(ins.pos, 0) === 1
        && g.outputs.length === 13 && outs.logits && outs.logits.elemType === 'float' && outs.logits.shape.length === 1 && dim(outs.logits, 0) === 256;
      for (let l = 0; l < 6; l++) {
        for (const n of ['past_k', 'past_v']) {
          const v = pk(n, l);
          ok = ok && v && v.elemType === 'float' && v.shape.length === 2 && sym(dim(v, 0)) && dim(v, 1) === 192;
        }
        for (const n of ['present_k', 'present_v']) {
          const v = outs[`${n}_${l}`];
          ok = ok && v && v.elemType === 'float' && v.shape.length === 2 && sym(dim(v, 0)) && dim(v, 1) === 192;
        }
      }
    }
    check(`${tag}: inputs and outputs as README 4 names them`, ok,
      `${JSON.stringify(g.inputs.map((v) => [v.name, v.elemType, v.shape]))} -> ${JSON.stringify(g.outputs.map((v) => [v.name, v.elemType, v.shape]))}`);
    const ops = [...new Set(g.nodes.map((n) => n.op))].sort();
    const outside = ops.filter((o) => !STAKE_OPS.includes(o) && !N3_OPS.includes(o));
    check(`${tag}: opset 20, every operator of stake section 3 or note N3, and every one worked by the walker`,
      opsetOf(m) === 20 && outside.length === 0 && ops.every((o) => OPERATORS.includes(o)), `ops ${ops}`);
    const gelus = g.nodes.filter((n) => n.op === 'Gelu');
    check(`${tag}: ${gelus.length} Gelu nodes, each approximate "tanh"`, gelus.length === 6 && gelus.every((n) => n.attrs.approximate === 'tanh'));
    if (checker) {
      const row = checker.files.find((x) => x.file === `${f.core}.${f.graph}.onnx`);
      const same = row && row.sha256 === sha(bytes) && row.bytes === bytes.length && row.ir_version === m.irVersion
        && JSON.stringify(row.opsets) === JSON.stringify(m.opsets.map((o) => [o.domain, o.version]))
        && row.nodes === g.nodes.length && JSON.stringify(row.op_types) === JSON.stringify(ops)
        && JSON.stringify(row.inputs) === JSON.stringify(g.inputs.map((v) => v.name))
        && JSON.stringify(row.outputs) === JSON.stringify(g.outputs.map((v) => v.name));
      check(`${tag}: this decoder and the checker read the same ir_version, opsets, ${g.nodes.length} nodes, operators, inputs, outputs`, same,
        JSON.stringify(row).slice(0, 300));
    }
  }
  return models;
}

// ---------------------------------------------------------------------------------------------------------------
// 7. The guard (README 12, "Closed"): the walker's call is refused for a core that is not the pinned one it names and
// for a sequence outside T1 to T4; no step is walked then.
function testGuard() {
  const tryWalk = (args) => { try { walkFiles(args); return 'walked'; } catch (e) { return e.message; } };
  const a = tryWalk({ graphFile: graphFile('S32', 'past'), graph: 'past', core: { name: 'S16', file: coreFile('S32') }, seq: { name: 'T1', file: seqFile('T1') } });
  check('guard: WALK refused when the core file is not the pinned core it names', /^guard: core S16 is not one of the four pinned/.test(a), a);
  const b = tryWalk({ graphFile: graphFile('S32', 'past'), graph: 'past', core: { name: 'S32', file: coreFile('S32') }, seq: { name: 'T5', file: seqFile('T5') } });
  check('guard: WALK refused on a sequence outside T1 to T4', /^guard: sequence T5 is not one of T1 to T4/.test(b), b);
  const c = (() => {
    try {
      assertAllowed({ engines: ['WALK'], modules: [{ key: 'graph/S16.batch', sha256: sha(readFileSync(graphFile('S16', 'batch'))) }],
        cores: [{ name: 'S32', sha256: sha(readFileSync(coreFile('S32'))), file: coreFile('S32') }],
        seqs: [{ name: 'T1', sha256: sha(readFileSync(seqFile('T1'))) }], timing: null, cold: false, recorded_time: false, pageEngine: false });
      return 'allowed';
    } catch (e) { return e.message; }
  })();
  check('guard: WALK refused on a graph of another core than its source core', /^guard: WALK on graph\/S16\.batch/.test(c), c);
}

// ---------------------------------------------------------------------------------------------------------------
// 8. The diagnosis (README 12, row C1w: "a difference is traced to its node"): a second walk of the run that captures,
// at the first differing step and at step 0, the row of every node output 192 wide and the logits. The lane's thirteen
// states (state 0 the embedding, 2l + 1 after block l's attention, 2l + 2 after its MLP; SPEC_GOLDWORM section 6,
// gw_state) are matched to node outputs at step 0, where the run agrees with the pin, in node order by bits: that
// names the node output that writes each state. At the differing step those thirteen outputs are held to the lane's
// states in order; the first that differs names the node, its operator and its first differing element. When all
// thirteen equal the lane's states, the node writing the logits is held to the pin's row. When the difference starts
// at step 0, or step 0 does not name all thirteen, the outputs at the differing step are matched in node order and the
// first state no output equals is named by the output after the last match with the fewest entries differing from it.
function diagnose({ core, graph, seq, step, st, pinRow, inject = null }) {
  const n = readFileSync(seqFile(seq)).length;
  const segs = segments(n, resetOf(seq));
  const place = (s) => {
    const si = segs.findIndex(([a, b]) => s >= a && s < b);
    return { s, ctx: graph === 'batch' ? si : s, row: graph === 'batch' ? s - segs[si][0] : 0, len: graph === 'batch' ? segs[si][1] - segs[si][0] : 1 };
  };
  const want = (step > 0 ? [0, step] : [step]).map(place);
  const caps = new Map(want.map((p) => [p.s, { rows: [], logitsNode: null, logitsRow: null }]));
  const hook = (ctx, node, outs) => {
    if (inject) inject(ctx, node, outs);
    for (const p of want) {
      if (p.ctx !== ctx) continue;
      const cap = caps.get(p.s);
      node.outputs.forEach((name, i) => {
        const t = outs[i];
        if (!t || t.type !== 'float') return;
        if (name === 'logits') {
          cap.logitsNode = node;
          cap.logitsRow = Float32Array.from(t.data.subarray(p.row * 256, p.row * 256 + 256));
          return;
        }
        const d = t.dims;
        if (d.length === 2 && d[1] === 192 && d[0] === p.len) {
          cap.rows.push({ node, value: name, row: Float32Array.from(t.data.subarray(p.row * 192, p.row * 192 + 192)) });
        }
      });
    }
  };
  walkFiles({ graphFile: graphFile(core, graph), graph, core: { name: core, file: coreFile(core) }, seq: { name: seq, file: seqFile(seq) },
    resetAt: resetOf(seq), onNode: hook });
  const stateOf = (s, w) => statesAt(st, s).subarray(w * 192, w * 192 + 192);
  const greedy = (s) => {
    const hit = [];
    caps.get(s).rows.forEach((r, i) => {
      if (hit.length < 13 && compareBits(r.row, stateOf(s, hit.length)).logits === 0) hit.push(i);
    });
    return hit;
  };
  const at = caps.get(step);
  const named = (r, w, c, matched) => ({ step, matched, state: w, node: r.node.name, op: r.node.op, value: r.value, differing: c.logits,
    index: c.first, graphHex: hex8(r.row[c.first]), laneHex: hex8(stateOf(step, w)[c.first]) });
  const ref = step > 0 ? greedy(0) : [];
  if (ref.length === 13) {
    const writers = ref.map((i) => caps.get(0).rows[i].value);
    for (let w = 0; w < 13; w++) {
      const r = at.rows.find((x) => x.value === writers[w]);
      const c = compareBits(r.row, stateOf(step, w));
      if (c.logits !== 0) return named(r, w, c, w);
    }
  } else {
    const hit = greedy(step);
    if (hit.length < 13) {
      const w = hit.length;
      let best = null;
      at.rows.slice(w ? hit[w - 1] + 1 : 0).forEach((r) => {
        const c = compareBits(r.row, stateOf(step, w));
        if (best == null || c.logits < best.c.logits) best = { r, c };
      });
      if (best == null) return { step, matched: w, state: w, node: null };
      return named(best.r, w, best.c, w);
    }
  }
  const c = compareBits(at.logitsRow, pinRow);
  return { step, matched: 13, state: null, node: at.logitsNode && at.logitsNode.name, op: at.logitsNode && at.logitsNode.op, value: 'logits',
    differing: c.logits, index: c.first, graphHex: c.first >= 0 ? hex8(at.logitsRow[c.first]) : null,
    laneHex: c.first >= 0 ? hex8(pinRow[c.first]) : null };
}

const diagLine = (tag, d) => (d.node == null
  ? `C1w diagnosis ${tag}: step ${d.step}: states 0 .. ${d.matched - 1} matched, no node output after them`
  : `C1w diagnosis ${tag}: step ${d.step}: states 0 .. ${d.matched - 1} matched; first differing node ${d.node} (${d.op}), `
    + `against ${d.state == null ? 'the pin\'s logits' : `state ${d.state}`}: ${d.differing} entries differ, the first at index ${d.index}: `
    + `graph ${d.graphHex}, lane ${d.laneHex}`);

// The kernel's thirteen states a step: node/produce.mjs --arm K-S --states-all (README 5.1) on one pinned core and
// sequence, into $S/dev/c1w/states/.
const statesCache = new Map();
async function laneStates(core, seq) {
  const k = `${core}/${seq}`;
  if (statesCache.has(k)) return statesCache.get(k);
  // produce.mjs prints one line a run with the logits' sha256, a figure from an engine: it is taken here and printed
  // as a DEV_SEEN line (README 11).
  const lines = [];
  const log = console.log;
  console.log = (...a) => lines.push(a.join(' '));
  let code;
  try {
    code = await produce.main({ arm: 'K-S', session: 1, out: STATES, cores: [core], seqs: [seq], statesAll: true, data: A1DATA });
  } finally {
    console.log = log;
  }
  for (const l of lines) seen('node/produce.mjs', 'K-S --states-all run line', `${core} ${seq}`, l);
  if (code !== 0) throw new Error(`produce.mjs --states-all ${core} ${seq}: exit ${code}`);
  const buf = readFileSync(join(STATES, core, `${seq}.states`));
  const v = { bytes: buf, f32: asF32(buf) };
  statesCache.set(k, v);
  return v;
}
const statesAt = (st, step) => st.f32.subarray(step * 13 * 192, (step + 1) * 13 * 192);

// The states source held to the lane's record: pinsgw.json gw-state on S32/T2, the whole file's sha256 and the
// thirteen states at steps 0, 127 and 255 in hex.
async function testStates() {
  const pin = PIN_JSON['gw-state'].find((x) => x.core === 'S32' && x.seq === 'T2');
  const st = await laneStates('S32', 'T2');
  check('states: produce.mjs --states-all on S32/T2 equals pinsgw.json gw-state by sha256', sha(st.bytes) === pin.sha256, sha(st.bytes));
  let bad = 0;
  for (const a of pin.at) {
    const s = statesAt(st, a.step);
    a.states.forEach((rowHex, w) => rowHex.forEach((h, i) => { if (hex8(s[w * 192 + i]) !== h) bad++; }));
  }
  check('states: the thirteen states at steps 0, 127, 255 equal gw-state\'s hex', bad === 0, `${bad} entries differ`);
  return st;
}

// The diagnosis on a known difference: one f32 entry of b2.step8.a (block 2's unit activations) at step 127 moved by 1.0
// inside this walker, on the TRUE graph of S32 on T2 (no graph or file is planted; the change is
// in the walker's own value). The diagnosis must name the node that writes state 6 (block 2's MLP write).
async function testDiagnosis(st) {
  const STEP = 127;
  const pin = asF32(readFileSync(pinFile('S32', 'T2')));
  for (const graph of GRAPH_KINDS) {
    const segRow = (ctx) => (graph === 'batch' ? (ctx === 0 ? STEP : -1) : (ctx === STEP ? 0 : -1));
    const inject = (ctx, node, outs) => {
      const r = segRow(ctx);
      if (r < 0 || node.outputs[0] !== 'b2.step8.a') return;
      const t = outs[0];
      const i = r * t.dims[t.dims.length - 1];
      t.data[i] = Math.fround(t.data[i] + 1);
    };
    const { logits } = walkFiles({ graphFile: graphFile('S32', graph), graph, core: { name: 'S32', file: coreFile('S32') },
      seq: { name: 'T2', file: seqFile('T2') }, resetAt: null, onNode: inject });
    const c = compareBits(logits, pin);
    seen('test/onnx_walk.mjs', 'differing bits, walker value moved at b2.step8.a step 127', `graph/S32.${graph} T2`, c.bits);
    seen('test/onnx_walk.mjs', 'differing logits, walker value moved at b2.step8.a step 127', `graph/S32.${graph} T2`, c.logits);
    check(`diagnosis (${graph}): the moved value changes logits from step 127 on, none before`, c.logits > 0 && Math.floor(c.first / 256) === STEP,
      `first ${c.first}`);
    const step = c.first < 0 ? STEP : Math.floor(c.first / 256);
    const d = diagnose({ core: 'S32', graph, seq: 'T2', step, st, pinRow: pin.subarray(step * 256, step * 256 + 256), inject });
    console.log(diagLine(`S32 ${graph} T2 (walker value moved)`, d));
    check(`diagnosis (${graph}): states 0 .. 5 matched and the node named is b2.step10.x, block 2's MLP write`,
      d.matched === 6 && d.state === 6 && d.value === 'b2.step10.x' && d.op === 'Add', JSON.stringify(d));
    const clean = diagnose({ core: 'S32', graph, seq: 'T2', step, st, pinRow: pin.subarray(step * 256, step * 256 + 256) });
    check(`diagnosis (${graph}): without the moved value all thirteen states match and the logits node's row equals the pin`,
      clean.matched === 13 && clean.differing === 0, JSON.stringify(clean));
  }
}

// ---------------------------------------------------------------------------------------------------------------
// 9. The 32 walks: both TRUE graphs of each pinned core on T1 to T4, every logit held to the pin file by bits.
async function testWalks() {
  const differs = [];
  for (const c of PINNED) {
    for (const g of GRAPH_KINDS) {
      for (const t of PIN_SEQS) {
        const pinBuf = readFileSync(pinFile(c, t));
        const pinRec = PIN_JSON['gw-logits'].find((x) => x.core === c && x.seq === t);
        check(`pin ${c}/${t}.logits equals pinsgw.json gw-logits by sha256 and steps`, sha(pinBuf) === pinRec.sha256 && pinBuf.length === pinRec.steps * 1024);
        const r = walkFiles({ graphFile: graphFile(c, g), graph: g, core: { name: c, file: coreFile(c) }, seq: { name: t, file: seqFile(t) },
          resetAt: resetOf(t) });
        const pin = asF32(pinBuf);
        const steps = r.logits.length / 256;
        const cmp = r.logits.length === pin.length ? compareBits(r.logits, pin) : { bits: -1, logits: -1, first: 0 };
        console.log(`C1w ${c} ${g} ${t} steps ${steps} differing bits ${cmp.bits} differing logits ${cmp.logits}`);
        seen('test/onnx_walk.mjs', 'differing bits', `graph/${c}.${g} ${t}`, cmp.bits);
        seen('test/onnx_walk.mjs', 'differing logits', `graph/${c}.${g} ${t}`, cmp.logits);
        check(`C1w ${c} ${g} ${t}: ${steps} steps, every logit equal to the pin in bits`, steps === pinRec.steps && cmp.bits === 0,
          `differing bits ${cmp.bits}, logits ${cmp.logits}, first at step ${Math.floor(cmp.first / 256)} index ${cmp.first % 256}`);
        if (cmp.bits !== 0) differs.push({ core: c, graph: g, seq: t, step: Math.floor(cmp.first / 256), pin });
      }
    }
  }
  // A difference is traced to its node: the first differing step of each differing run, against the kernel's states.
  for (const d of differs) {
    const st = await laneStates(d.core, d.seq);
    const res = diagnose({ core: d.core, graph: d.graph, seq: d.seq, step: d.step, st,
      pinRow: d.pin.subarray(d.step * 256, d.step * 256 + 256) });
    console.log(diagLine(`${d.core} ${d.graph} ${d.seq}`, res));
  }
}

// ---------------------------------------------------------------------------------------------------------------

async function main() {
  // The development directory (README 11, 12): $S/dev/c1w/ made afresh; the DEV_SEEN file truncated at the start.
  if (!DEV.endsWith(join('dev', 'c1w'))) throw new Error('c1w: the development directory is not $S/dev/c1w');
  rmSync(DEV, { recursive: true, force: true });
  mkdirSync(DEV, { recursive: true });
  mkdirSync(join(S, 'dev', 'seen'), { recursive: true });
  writeFileSync(SEEN, '');
  for (const c of PINNED) {
    const row = PIN_JSON.cores.find((x) => x.core === c);
    check(`A1's ${c}.core is the pinned core by sha256`, sha(readFileSync(coreFile(c))) === row.sha256);
  }
  testLeaves();
  testOperators();
  testDecoder();
  const files = writeGraphs();
  const checker = runChecker(files);
  testInterface(files, checker);
  testGuard();
  const st = await testStates();
  await testDiagnosis(st);
  await testWalks();
  console.log(`c1w: ${nOk} ok, ${nFail} FAIL`);
  return nFail === 0 ? 0 : 1;
}

try {
  process.exitCode = await main();
} catch (e) {
  console.log(`FAIL c1w: ${e.stack || e.message}`);
  console.log(`c1w: ${nOk} ok, ${nFail + 1} FAIL`);
  process.exitCode = 1;
}
