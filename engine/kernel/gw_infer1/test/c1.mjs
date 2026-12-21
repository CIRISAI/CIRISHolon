// test/c1.mjs: the development test of package C1 (README section 12, row C1; section 1): onnx_gen.mjs, arms/ort.mjs,
// arms/rt.mjs, node/ortnode.mjs, fetch_ort.sh, build_rten.sh.
//
// No tolerance arm is started (Amendment 1, item 5; stake section 18 item 2): no ONNX runtime is imported, no session
// is created, no `new Model` of rten runs, no graph is evaluated. The adapters run against stand-in namespaces this
// file writes, with the names and argument order of onnxruntime-web 1.31.1's and onnxruntime-common's type files and
// of the build's rten.d.ts, returning fixed rows. ort-wasm-simd-threaded.wasm and rten_bg.wasm are compiled and their
// imports and exports listed, never instantiated. node/ortnode.mjs is called only up to its guard, which refuses it.
// No time is taken.
// Output: one line per check, `ok ...` or `FAIL ...`, then `c1: <n> ok, <m> FAIL`; exit 0 only when m is 0. Every
// sector count it prints is a DEV_SEEN line (README 11), also written without its first field to $S/dev/seen/c1.tsv,
// which is truncated at the start. Everything else it writes lies under $S/dev/c1/, but the two scripts' own outputs
// under $S/build/ and $S/dl/ (README 11.1).

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import * as gen from '../onnx_gen.mjs';
import * as ortArm from '../arms/ort.mjs';
import * as rtArm from '../arms/rt.mjs';
import * as ortnode from '../node/ortnode.mjs';
import { core as coreRow, layout } from '../lib/names.mjs';
import * as paths from '../lib/paths.mjs';
import { assertAllowed } from '../lib/guard.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const SCR = paths.S();
const DEV = join(SCR, 'dev', 'c1');
const SEEN = join(SCR, 'dev', 'seen', 'c1.tsv');
const A1 = join(SCR, 'dev', 'a1', 'data');
const PINNED = ['S16', 'S32', 'S64', 'S32P'];
const PINS = JSON.parse(readFileSync(join(paths.repo(), 'engine', 'kernel', 'pinsgw.json'), 'utf8'));

let nOk = 0;
let nFail = 0;
const check = (what, cond, detail = '') => {
  if (cond) { nOk++; console.log(`ok ${what}`); } else { nFail++; console.log(`FAIL ${what}${detail ? ': ' + detail : ''}`); }
};
const throws = (fn, re = null) => {
  try { fn(); return false; } catch (e) { return re == null || re.test(e.message); }
};
const throwsAsync = async (fn, re = null) => {
  try { await fn(); return false; } catch (e) { return re == null || re.test(e.message); }
};
const sha = (b) => createHash('sha256').update(b).digest('hex');
const today = new Date().toISOString().slice(0, 10);
// README 11, DEV_SEEN: date, package, program, quantity, cell, value, where printed.
const devSeen = (program, quantity, cell, value) => {
  const row = [today, 'C1', program, quantity, cell, String(value), 'test/c1.mjs standard output'];
  console.log(['DEV_SEEN', ...row].join('\t'));
  appendFileSync(SEEN, row.join('\t') + '\n');
};
// The JSON lines a main() prints, captured.
async function captured(fn) {
  const lines = [];
  const errs = [];
  const log = console.log;
  const err = console.error;
  console.log = (s) => lines.push(String(s));
  console.error = (s) => errs.push(String(s));
  try { return { code: await fn(), lines, errs }; } finally { console.log = log; console.error = err; }
}

rmSync(DEV, { recursive: true, force: true });
mkdirSync(DEV, { recursive: true });
mkdirSync(dirname(SEEN), { recursive: true });
writeFileSync(SEEN, '');

// ---------------------------------------------------------------------------------------------------------------
console.log('# the protobuf codec (stake section 3: the generator encodes the protobuf itself and decodes it)');
{
  const m = { ir_version: 9, producer_name: 'é ✓', opset_import: [{ domain: '', version: 20 }],
    graph: { name: 'g', node: [{ input: ['a'], output: ['b'], name: 'n', op_type: 'Softmax',
      attribute: [{ name: 'axis', i: -1, type: 2 }, { name: 'perm', ints: [1, 0, 2], type: 7 }] }],
    initializer: [{ dims: [], data_type: 1, name: 'c', raw_data: Uint8Array.of(0, 0, 0x80, 0xFF) }] } };
  const b = gen.encodeModel(m);
  const d = gen.decodeModel(b);
  // The wire holds no empty repeated field and no key order, so the comparison is of keys in order with empty lists
  // dropped.
  const canon = (x) => {
    if (x instanceof Uint8Array) return [...x];
    if (Array.isArray(x)) return x.map(canon);
    if (x && typeof x === 'object') {
      return Object.fromEntries(Object.keys(x).sort().filter((k) => !(Array.isArray(x[k]) && x[k].length === 0)).map((k) => [k, canon(x[k])]));
    }
    return x;
  };
  check('a model with a negative int, an empty string, a scalar and UTF-8 decodes to what was encoded',
    JSON.stringify(canon(d)) === JSON.stringify(canon(m)));
  check('and encodes again to the same bytes', sha(gen.encodeModel(d)) === sha(b));
  check('a negative int64 is a ten-byte varint', b.includes(0x01) && gen.decodeModel(b).graph.node[0].attribute[0].i === -1);
  check('the decoder refuses a field the writer never writes', throws(() => gen.decodeModel(Uint8Array.of(0x48, 0x01)), /field 9/));
  check('the decoder refuses a wire type other than the schema\'s', throws(() => gen.decodeModel(Uint8Array.of(0x0A, 0x00)), /wire type/));
  check('the decoder refuses a truncated field', throws(() => gen.decodeModel(Uint8Array.of(0x12, 0x05, 0x41)), /truncated/));
  check('the decoder refuses a non-repeated field met twice', throws(() => gen.decodeModel(Uint8Array.of(0x08, 0x09, 0x08, 0x09)), /twice/));
  check('the encoder refuses a key outside the schema', throws(() => gen.encodeModel({ ir_versionx: 9 }), /no field/));
}

// ---------------------------------------------------------------------------------------------------------------
console.log('# the pinned cores A1 wrote, and the unit codes against pinsgw.json gw-codes (SPEC_GOLDWORM section 9)');
const coreFile = (c) => join(A1, 'cores', `${c}.core`);
const cores = {};
for (const c of PINNED) {
  const pin = PINS.cores.find((x) => x.core === c);
  const b = readFileSync(coreFile(c));
  check(`${c}: the core file A1 wrote is the pinned core by sha256`, pin && sha(b) === pin.sha256);
  const r = coreRow(c);
  cores[c] = { q: r.q, atoms: r.atoms, f: gen.readCore(coreFile(c), r.q, r.atoms) };
}
const tensorOf = (c, name, block = null) => {
  const e = layout(cores[c].q, cores[c].atoms).find((t) => t.name === name && t.block === block);
  return cores[c].f.subarray(e.offset, e.offset + e.n);
};
const hex = (f) => [...new Uint32Array(Float32Array.from(f).buffer)].map((u) => u.toString(16).padStart(8, '0'));
for (const pin of PINS['gw-codes']) {
  const c = pin.core;
  const { q, atoms } = cores[c];
  const all = [];
  let picks = true;
  for (let l = 0; l < 6; l++) {
    for (let side = 0; side < 2; side++) {
      const codes = gen.unitCodes(tensorOf(c, side === 0 ? 'az' : 'ay', l), l, side, q, atoms);
      all.push(codes);
      for (const a of pin.at.filter((x) => x.l === l && x.side === side)) {
        picks = picks && JSON.stringify(hex(codes.subarray(a.n * q, a.n * q + q))) === JSON.stringify(a.code);
      }
    }
  }
  const bytes = Buffer.concat(all.map((a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength)));
  check(`${c}: unitCodes gives gw-codes' three picks by bits`, picks);
  check(`${c}: unitCodes gives every one of the ${pin.codes} codes (sha256 of the (l, side, n) codes in order)`,
    bytes.byteLength === pin.codes * q * 4 && sha(bytes) === pin.sha256);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('# the TRUE graphs of the four pinned cores (README 4; stake section 3)');
const GDIR = join(DEV, 'graphs');
const ALLOWED_OPS = new Set(['Gather', 'Add', 'ReduceMean', 'Sub', 'Mul', 'Sqrt', 'Div', 'MatMul', 'Split', 'Reshape',
  'Transpose', 'Where', 'Softmax', 'Gelu', 'Shape', 'Slice', 'Concat']);
const DT_SIZE = { 1: 4, 7: 8, 9: 1 };
const shapeOf = (vi) => vi.type.tensor_type.shape.dim.map((d) => (d.dim_param ?? d.dim_value));
const initOf = (model, name) => model.graph.initializer.find((t) => t.name === name);
const f32Of = (t) => new Float32Array(Uint8Array.from(t.raw_data).buffer);
const sameBits = (a, b) => a.length === b.length && Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.byteLength),
  Buffer.from(b.buffer, b.byteOffset, b.byteLength)) === 0;
const transposeOf = (a, rows, cols) => {
  const t = new Float32Array(rows * cols);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) t[k * rows + r] = a[r * cols + k];
  return t;
};

// structure(model, graph) -> [what failed]: README 4's names, types and shapes, every initializer typed, every node's
// inputs defined before it, the operators the stake names and the three shape operators only, opset 20.
function structure(model, graph) {
  const bad = [];
  const g = model.graph;
  if (model.ir_version !== 9) bad.push('ir_version');
  if (JSON.stringify(model.opset_import) !== JSON.stringify([{ domain: '', version: 20 }])) bad.push('opset_import');
  const io = (list) => list.map((v) => `${v.name}:${v.type.tensor_type.elem_type}:${shapeOf(v).join('x')}`).join(' ');
  const want = graph === 'batch'
    ? { in: 'tokens:7:T', out: 'logits:1:Tx256' }
    : { in: ['token:7:1', 'pos:7:1', ...[0, 1, 2, 3, 4, 5].flatMap((l) => [`past_k_${l}:1:Px192`, `past_v_${l}:1:Px192`])].join(' '),
      out: ['logits:1:256', ...[0, 1, 2, 3, 4, 5].flatMap((l) => [`present_k_${l}:1:P_plus_1x192`, `present_v_${l}:1:P_plus_1x192`])].join(' ') };
  if (io(g.input) !== want.in) bad.push(`inputs ${io(g.input)}`);
  if (io(g.output) !== want.out) bad.push(`outputs ${io(g.output)}`);
  const defined = new Set([...g.input.map((v) => v.name)]);
  for (const t of g.initializer) {
    const n = (t.dims ?? []).reduce((a, b) => a * b, 1);
    if (!(t.data_type in DT_SIZE) || t.raw_data.length !== n * DT_SIZE[t.data_type]) bad.push(`initializer ${t.name}`);
    defined.add(t.name);
  }
  const nodeNames = new Set();
  for (const n of g.node) {
    if (!ALLOWED_OPS.has(n.op_type)) bad.push(`operator ${n.op_type}`);
    for (const i of n.input) if (!defined.has(i)) bad.push(`${n.name} reads ${i} before it is defined`);
    for (const o of n.output) { if (defined.has(o)) bad.push(`${o} defined twice`); defined.add(o); }
    if (nodeNames.has(n.name)) bad.push(`node name ${n.name} twice`);
    nodeNames.add(n.name);
    if (n.op_type === 'Gelu' && !(n.attribute?.length === 1 && n.attribute[0].name === 'approximate'
      && Buffer.from(n.attribute[0].s).toString() === 'tanh')) bad.push(`${n.name} is not approximate tanh`);
  }
  for (const o of g.output) if (!defined.has(o.name)) bad.push(`output ${o.name} is never written`);
  const gelus = g.node.filter((n) => n.op_type === 'Gelu').length;
  const wheres = g.node.filter((n) => n.op_type === 'Where').length;
  if (gelus !== 6) bad.push(`${gelus} Gelu nodes`);
  if (wheres !== (graph === 'batch' ? 6 : 0)) bad.push(`${wheres} Where nodes`);
  return bad;
}

const trueModels = {};
const listLines = [];
for (const c of PINNED) {
  const { q, atoms } = cores[c];
  for (const graph of ['batch', 'past']) {
    const out = join(GDIR, `${c}.${graph}.onnx`);
    const r = gen.writeOne({ coreFile: coreFile(c), q, atoms, graph, out });
    const bytes = readFileSync(out);
    check(`${c} ${graph}: written, round trip equal, sha256 and bytes of the file`, r.roundtrip_equal === true
      && r.sha256 === sha(bytes) && r.bytes === bytes.byteLength && r.out === paths.rel(out) && r.count === null);
    const model = gen.decodeModel(bytes);
    trueModels[`${c}.${graph}`] = model;
    const bad = structure(model, graph);
    check(`${c} ${graph}: README 4's inputs and outputs, typed initializers, defined inputs, allowed operators, Gelu tanh`,
      bad.length === 0, bad.slice(0, 5).join('; '));
    check(`${c} ${graph}: the graph names the source core's sha256`, model.doc_string.includes(sha(readFileSync(coreFile(c)))));
    listLines.push(`${r.sha256}  ${c}.${graph}.onnx`);
  }
}
writeFileSync(join(GDIR, 'graphs.sha256'), listLines.join('\n') + '\n');
check('graphs.sha256 lists the eight TRUE graphs', readFileSync(join(GDIR, 'graphs.sha256'), 'utf8').trim().split('\n').length === 8);
{
  const again = gen.writeOne({ coreFile: coreFile('S32'), q: 32, atoms: 192, graph: 'batch', out: join(DEV, 'again', 'S32.batch.onnx') });
  check('S32 batch written twice: the same bytes (names and order are stable)', again.sha256 === listLines[2].slice(0, 64));
}
{
  const m = trueModels['S32.batch'];
  const s32 = (n, b) => tensorOf('S32', n, b);
  check('S32 batch: wte, wpe are the core\'s; b0.qkv_T is qkv transposed; b5.v_T is v transposed',
    sameBits(f32Of(initOf(m, 'wte')), s32('wte')) && sameBits(f32Of(initOf(m, 'wpe')), s32('wpe'))
    && sameBits(f32Of(initOf(m, 'b0.qkv_T')), transposeOf(s32('qkv', 0), 576, 192))
    && sameBits(f32Of(initOf(m, 'b5.v_T')), transposeOf(s32('v', 5), 192, 32)));
  check('S32 batch: b3.zc_T is the side-0 codes transposed, b3.yc the side-1 codes',
    sameBits(f32Of(initOf(m, 'b3.zc_T')), transposeOf(gen.unitCodes(s32('az', 3), 3, 0, 32, 192), 768, 32))
    && sameBits(f32Of(initOf(m, 'b3.yc')), gen.unitCodes(s32('ay', 3), 3, 1, 32, 192)));
  check('S32 batch: eps 0x3727C5AC and scale 0x3E13CD3A, the causal mask lower-triangular with its diagonal',
    hex(f32Of(initOf(m, 'const.eps')))[0] === '3727c5ac' && hex(f32Of(initOf(m, 'const.sc')))[0] === '3e13cd3a'
    && (() => { const k = initOf(m, 'const.causal').raw_data; return k[0] === 1 && k[1] === 0 && k[257] === 1 && k[256 * 256 - 1] === 1 && k[255] === 0; })());
}
{
  const r = await captured(() => gen.main({ core: coreFile('S16'), q: 16, atoms: 192, graph: 'past', out: join(DEV, 'main', 'S16.past.onnx') }));
  const j = r.lines.length === 1 ? JSON.parse(r.lines[0]) : null;
  check('main() of one graph: exit 0, one JSON line {out, sha256, bytes, roundtrip_equal, count}', r.code === 0 && j
    && JSON.stringify(Object.keys(j)) === '["out","sha256","bytes","roundtrip_equal","count"]' && j.sha256 === listLines[1].slice(0, 64));
  const cli = spawnSync('nice', ['-n', '19', process.execPath, join(ROOT, 'onnx_gen.mjs'), '--core', coreFile('S16'), '--q', '16',
    '--atoms', '192', '--graph', 'batch', '--out', join(DEV, 'cli', 'S16.batch.onnx')], { encoding: 'utf8' });
  check('the command line: exit 0 and the TRUE graph\'s sha256', cli.status === 0 && JSON.parse(cli.stdout).sha256 === listLines[0].slice(0, 64));
  const bad = await captured(() => gen.main({ core: coreFile('S16'), q: 16, atoms: 192, graph: 'batchx', out: join(DEV, 'x.onnx') }));
  check('main() refuses a graph other than batch or past (exit 2)', bad.code === 2);
  const all = await captured(() => gen.main({ all: true, out: join(DEV, 'all'), plant: 'a' }));
  check('main() refuses --all with a plant (exit 2)', all.code === 2);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('# the plants on S32 (stake section 3; README 9.9), written, decoded, compared with TRUE, counted');
const differing = (a, b) => {
  const x = new Uint32Array(Uint8Array.from(a.raw_data).buffer);
  const y = new Uint32Array(Uint8Array.from(b.raw_data).buffer);
  let k = 0;
  for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) k++;
  return k;
};
// changed(model, TRUE model) -> the initializer names whose bytes differ, and the node lists' difference.
const changed = (m, t) => {
  const names = m.graph.initializer.filter((x) => {
    const y = initOf(t, x.name);
    return !y || Buffer.compare(Buffer.from(x.raw_data), Buffer.from(y.raw_data)) !== 0;
  }).map((x) => x.name);
  const sig = (mm) => mm.graph.node.map((n) => n.name).join('\n');
  return { names, sameNodes: sig(m) === sig(t) };
};
const PLANTS = [
  { tag: 'a', opts: { plant: 'a' }, init: ['b0.zc_T'], perGraph: true },
  { tag: 'a.side1.unit5', opts: { plant: 'a', side: 1, unit: 5 }, init: ['b0.yc'], perGraph: true },
  { tag: 'a.block2', opts: { plant: 'a', block: 2, unit: 3 }, init: ['b2.zc_T'], perGraph: true },
  { tag: 'b', opts: { plant: 'b' }, init: ['b0.zc_T'], perGraph: true },
  { tag: 'units4', opts: { units: 4 }, init: ['b0.zc_T'], perGraph: true },
  { tag: 'c', opts: { plant: 'c' }, init: null, perGraph: true },
  { tag: 'd', opts: { plant: 'd' }, init: [0, 1, 2, 3, 4, 5].flatMap((l) => [`b${l}.s_T`, `b${l}.s2_T`]), perGraph: true },
];
const plantFiles = [];
for (const p of PLANTS) {
  for (const graph of ['batch', 'past']) {
    const out = join(DEV, 'plants', `S32.${graph}.${p.tag}.onnx`);
    const r = await captured(() => gen.main({ core: coreFile('S32'), q: 32, atoms: 192, graph, out, count: true, ...p.opts }));
    const j = r.lines.length === 1 ? JSON.parse(r.lines[0]) : null;
    check(`S32 ${graph} plant ${p.tag}: exit 0, round trip equal`, r.code === 0 && j && j.roundtrip_equal === true, r.errs.join(' '));
    if (!j) continue;
    plantFiles.push(out);
    devSeen('onnx_gen.mjs', `sector count (--count), plant ${p.tag}`, `S32/${graph}`, j.count);
    const m = gen.decodeModel(readFileSync(out));
    const t = trueModels[`S32.${graph}`];
    const bad = structure(m, graph).filter((s) => !(p.tag === 'c' && graph === 'batch' && /Where nodes/.test(s)));
    check(`S32 ${graph} plant ${p.tag}: the structure checks hold`, bad.length === 0, bad.slice(0, 3).join('; '));
    const ch = changed(m, t);
    if (p.tag === 'c') {
      if (graph === 'batch') {
        check('plant c batch: no Where node, no causal mask, every initializer as TRUE, count 256 x 255 / 2',
          !m.graph.node.some((n) => n.op_type === 'Where') && !initOf(m, 'const.causal') && ch.names.length === 0 && j.count === 32640);
      } else {
        const att = m.graph.node.filter((n) => /plant_c/.test(n.name));
        const presents = m.graph.node.filter((n) => /^present_[kv]_\d$/.test(n.output[0]));
        check('plant c past: attention reads Slice(past, 1 ..) then the new row; the presents stay Concat(past, new); count 255',
          att.length === 24 && presents.length === 12 && presents.every((n) => n.op_type === 'Concat' && /^past_/.test(n.input[0]))
          && j.count === 255);
      }
      continue;
    }
    check(`S32 ${graph} plant ${p.tag}: only ${p.init.length === 1 ? p.init[0] : 's_T and s2_T of every block'} differs, the nodes as TRUE`,
      ch.sameNodes && JSON.stringify(ch.names.slice().sort()) === JSON.stringify(p.init.slice().sort()), ch.names.join(','));
    if (p.tag === 'd') {
      const zero = p.init.every((n) => f32Of(initOf(m, n)).every((v) => Object.is(v, 0)));
      let k = 0;
      for (let l = 0; l < 6; l++) for (const n of ['s', 's2']) for (const v of tensorOf('S32', n, l)) if (v === 0) k++;
      check(`S32 ${graph} plant d: every s_T and s2_T entry +0.0; count = the core's s and s2 entries exactly 0`, zero && j.count === k);
    } else {
      const diff = differing(initOf(m, p.init[0]), initOf(t, p.init[0]));
      const want = p.tag === 'units4' ? 4 * 32 : null;
      check(`S32 ${graph} plant ${p.tag}: count = the differing entries of ${p.init[0]}${want ? ' = 4 units x 32' : ''}`,
        j.count === diff && (want == null || diff === want) && diff > 0);
    }
  }
}
{
  const m = gen.decodeModel(readFileSync(join(DEV, 'plants', 'S32.batch.a.onnx')));
  const t = trueModels['S32.batch'];
  const x = f32Of(initOf(m, 'b0.zc_T'));
  const y = f32Of(initOf(t, 'b0.zc_T'));
  let ok = true;
  for (let j = 0; j < 32; j++) for (let n = 0; n < 768; n++) ok = ok && Object.is(x[j * 768 + n], n === 0 ? -y[j * 768 + n] : y[j * 768 + n]);
  check('plant a: unit 0\'s code column negated, every other column as TRUE', ok);
  const b = gen.decodeModel(readFileSync(join(DEV, 'plants', 'S32.batch.b.onnx')));
  const xb = f32Of(initOf(b, 'b0.zc_T'));
  let others = true;
  for (let j = 0; j < 32; j++) for (let n = 1; n < 768; n++) others = others && Object.is(xb[j * 768 + n], y[j * 768 + n]);
  check('plant b: only unit 0\'s column moves', others);
}
check('plantSpec: --units with plant b is refused', throws(() => gen.plantSpec({ plant: 'b', units: 4 }), /ladder/));
check('plantSpec: plant c with --unit is refused', throws(() => gen.plantSpec({ plant: 'c', unit: 1 }), /no other flag/));
check('plantSpec: --unit without a plant is refused', throws(() => gen.plantSpec({ unit: 1 }), /go with --plant/));
check('plantSpec: plant e is refused', throws(() => gen.plantSpec({ plant: 'e' }), /not a, b, c or d/));
check('plantSpec: unit 768 is refused', throws(() => gen.plantSpec({ plant: 'a', unit: 768 }), /unit 768/));
check('plantSpec: --units alone is the ladder of plant a', JSON.stringify(gen.plantSpec({ units: 2 }))
  === JSON.stringify({ kind: 'a', block: 0, side: 0, units: [0, 1], term: null }));
writeFileSync(join(DEV, 'checker_files.txt'), [...PINNED.flatMap((c) => [join(GDIR, `${c}.batch.onnx`), join(GDIR, `${c}.past.onnx`)]), ...plantFiles].join('\n') + '\n');

// ---------------------------------------------------------------------------------------------------------------
console.log('# arms/ort.mjs against a stand-in onnxruntime-web namespace (README 4; README 12, row C1)');
const NAMES = ortArm.GRAPH_NAMES;
// fakeOrt(regime) -> {ns, log}: env.wasm, InferenceSession.create(buffer, options), session.inputNames, outputNames,
// run(feeds) -> Promise of named Tensors, release(); new Tensor(type, data, dims), tensor.data, dims, dispose(). Rows
// are fixed: batch row t of token b is b + t/1000 + i/1e6; with-past logits are token + pos/1000 + i/1e6, and the
// presents carry the run's number in every entry.
function fakeOrt(regime, { names = NAMES[regime] } = {}) {
  const log = { creates: [], runs: [], tensors: [], twiceDisposed: 0, released: 0 };
  class Tensor {
    constructor(type, data, dims) {
      this.type = type; this.data = data; this.dims = dims; this.disposed = false;
      log.tensors.push(this);
    }
    dispose() { if (this.disposed) log.twiceDisposed++; this.disposed = true; }
  }
  const session = {
    inputNames: names.inputs, outputNames: names.outputs,
    async run(feeds) {
      const k = log.runs.length;
      log.runs.push(feeds);
      for (const t of Object.values(feeds)) if (t.disposed) throw new Error('a disposed tensor fed');
      if (regime === 'score') {
        const toks = feeds.tokens.data;
        const d = new Float32Array(toks.length * 256);
        for (let t = 0; t < toks.length; t++) for (let i = 0; i < 256; i++) d[t * 256 + i] = Number(toks[t]) + t / 1000 + i / 1e6;
        return { logits: new Tensor('float32', d, [toks.length, 256]) };
      }
      const P = feeds.past_k_0.dims[0];
      const d = new Float32Array(256);
      for (let i = 0; i < 256; i++) d[i] = Number(feeds.token.data[0]) + Number(feeds.pos.data[0]) / 1000 + i / 1e6;
      const out = { logits: new Tensor('float32', d, [256]) };
      for (let l = 0; l < 6; l++) for (const kv of ['k', 'v']) out[`present_${kv}_${l}`] = new Tensor('float32', new Float32Array((P + 1) * 192).fill(k), [P + 1, 192]);
      return out;
    },
    async release() { log.released++; },
  };
  const ns = {
    env: { wasm: {} },
    Tensor,
    InferenceSession: { async create(buffer, options) { log.creates.push({ buffer, options }); return session; } },
  };
  return { ns, log };
}
const ortOpts = (ns, regime) => ({ id: 'ORT', source_core: { name: 'S32', sha256: '0'.repeat(64) }, wasm: Uint8Array.of(0, 97, 115, 109),
  glue: ns, runtimeUrls: { mjs: '/f/ort/ort-wasm-simd-threaded.mjs' }, core: null, graph: Uint8Array.of(8, 9), dense: null, regime, threads: 1 });
const rowsOk = (out, seq, segStarts) => {
  const f = new Float32Array(out.buffer, out.byteOffset, out.byteLength / 4);
  for (let t = 0; t < seq.length; t++) {
    const s = Math.max(...segStarts.filter((x) => x <= t));
    for (const i of [0, 77, 255]) if (f[t * 256 + i] !== Math.fround(seq[t] + (t - s) / 1000 + i / 1e6)) return false;
  }
  return true;
};
{
  const { ns, log } = fakeOrt('score');
  const o = ortOpts(ns, 'score');
  const inst = await ortArm.create(o);
  const w = ns.env.wasm;
  check('ORT create: env.wasm numThreads 1, proxy false, simd true, wasmBinary the module bytes, wasmPaths {mjs}',
    w.numThreads === 1 && w.proxy === false && w.simd === true && w.wasmBinary === o.wasm
    && JSON.stringify(w.wasmPaths) === JSON.stringify({ mjs: o.runtimeUrls.mjs }));
  check('ORT create: InferenceSession.create(graph bytes, {executionProviders: [\'wasm\']}) once, no other option',
    log.creates.length === 1 && log.creates[0].buffer === o.graph && JSON.stringify(log.creates[0].options) === '{"executionProviders":["wasm"]}');
  const info = inst.info();
  check('ORT info: realised threads 1 and simd true; pages null with its reason', info.threads === 1 && info.simd === true
    && info.pages === null && /exposes no module memory/.test(info.info_source.pages));
  const seq = Uint8Array.from({ length: 10 }, (_, i) => 65 + i);
  const out = new Uint8Array(12 * 1024);
  const r = await inst.pass(seq, { out, offset: 1024 });
  check('ORT score pass: one batch run of int64 tokens [T], every row copied at the offset, {steps, written, refused}',
    log.runs.length === 1 && log.runs[0].tokens.type === 'int64' && log.runs[0].tokens.data instanceof BigInt64Array
    && JSON.stringify(log.runs[0].tokens.dims) === '[10]' && rowsOk(out.subarray(1024, 11 * 1024), seq, [0])
    && out.subarray(0, 1024).every((x) => x === 0) && JSON.stringify(r) === '{"steps":10,"written":10,"refused":[]}');
  const out2 = new Uint8Array(10 * 1024);
  await inst.pass(seq, { out: out2, resetAt: 4 });
  check('ORT score pass with resetAt 4: two runs, one per segment, positions from 0 in each',
    log.runs.length === 3 && log.runs[1].tokens.dims[0] === 4 && log.runs[2].tokens.dims[0] === 6 && rowsOk(out2, seq, [0, 4]));
  const f = await inst.first(0x41);
  check('ORT first: the batch graph at T = 1, row 0', log.runs.length === 4 && log.runs[3].tokens.dims[0] === 1
    && f instanceof Float32Array && f.length === 256 && f[3] === Math.fround(65 + 3 / 1e6));
  check('ORT score: every tensor the adapter made or received is disposed, none twice',
    log.tensors.every((t) => t.disposed) && log.twiceDisposed === 0);
  check('ORT score: step and states throw', await throwsAsync(() => inst.step(1), /step regime/) && throws(() => inst.states()));
  await inst.dispose();
  check('ORT dispose: session.release() once', log.released === 1);
}
{
  const { ns, log } = fakeOrt('step');
  const inst = await ortArm.create(ortOpts(ns, 'step'));
  const s0 = await inst.step(7);
  const r0 = log.runs[0];
  check('ORT step at position 0: token and pos int64 [1] (pos 0), every past f32 [0, 192] and zero-length',
    s0.ok === true && s0.logits.length === 256 && r0.token.type === 'int64' && Number(r0.pos.data[0]) === 0
    && Object.keys(r0).length === 14 && [0, 1, 2, 3, 4, 5].every((l) => ['k', 'v'].every((kv) => {
      const t = r0[`past_${kv}_${l}`];
      return t.type === 'float32' && t.data.length === 0 && JSON.stringify(t.dims) === '[0,192]';
    })));
  await inst.step(8);
  const r1 = log.runs[1];
  const presents0 = log.tensors.filter((t) => t.dims[0] === 1 && t.dims[1] === 192 && t.data[0] === 0);
  check('ORT step at position 1: pos 1, past = the presents run 0 returned (the same tensors), now released',
    Number(r1.pos.data[0]) === 1 && r1.past_k_3 === presents0[6] && presents0.length === 12 && presents0.every((t) => t.disposed));
  inst.reset();
  check('ORT reset: the held presents disposed', log.tensors.filter((t) => t.dims[0] === 2 && t.dims[1] === 192).every((t) => t.disposed));
  await inst.step(9);
  check('ORT after reset: pos 0 and zero-length past again', Number(log.runs[2].pos.data[0]) === 0 && log.runs[2].past_v_5.dims[0] === 0);
  const seq = Uint8Array.from([1, 2, 3, 4, 5, 6]);
  const out = new Uint8Array(6 * 1024);
  const before = log.runs.length;
  const r = await inst.pass(seq, { out, resetAt: 4 });
  const runs = log.runs.slice(before);
  check('ORT step pass with resetAt 4: reset first, one run per byte, pos 0 1 2 3 0 1, past lengths 0 1 2 3 0 1',
    JSON.stringify(runs.map((x) => Number(x.pos.data[0]))) === '[0,1,2,3,0,1]'
    && JSON.stringify(runs.map((x) => x.past_k_0.dims[0])) === '[0,1,2,3,0,1]' && r.written === 6);
  const f = new Float32Array(out.buffer);
  check('ORT step pass: each step\'s logits copied in step order', [0, 1, 2, 3, 4, 5].every((t) =>
    f[t * 256 + 1] === Math.fround(seq[t] + [0, 1, 2, 3, 0, 1][t] / 1000 + 1 / 1e6)));
  const last = log.tensors.filter((t) => t.dims[0] === 2 && t.dims[1] === 192 && t.data[0] === log.runs.length - 1);
  check('ORT step pass: the last run\'s presents held after pass, released by release()', last.length === 12
    && last.every((t) => !t.disposed) && (inst.release(), last.every((t) => t.disposed)));
  check('ORT step: every tensor disposed once after release, none twice', log.tensors.every((t) => t.disposed) && log.twiceDisposed === 0);
  check('ORT step: first throws', await throwsAsync(() => inst.first(1), /score regime/));
  await inst.dispose();
  check('ORT step dispose: session released', log.released === 1);
}
{
  const { ns, log } = fakeOrt('step', { names: NAMES.score });
  check('ORT create refuses a graph whose names are not the regime\'s, and releases the session',
    await throwsAsync(() => ortArm.create(ortOpts(ns, 'step')), /not the step regime's/) && log.released === 1);
  check('ORT create refuses a WebAssembly.Module for wasmBinary and threads 3',
    await throwsAsync(() => ortArm.create({ ...ortOpts(ns, 'score'), wasm: {} }), /module bytes/)
    && await throwsAsync(() => ortArm.create({ ...ortOpts(ns, 'score'), threads: 3 }), /threads 3/));
}

// ---------------------------------------------------------------------------------------------------------------
console.log('# arms/rt.mjs against a stand-in rten.js namespace (README 4; README 12, row C1)');
// fakeRt(regime) -> {ns, log}: initSync({module}) -> InitOutput {memory}; new Model(bytes); findNode(name);
// run(Uint32Array, Tensor[], Uint32Array) -> Tensor[], taking its inputs as the glue does (Tensor.__unwrap zeroes the
// pointer); Tensor.intTensor(Uint32Array, Int32Array), Tensor.floatTensor(Uint32Array, Float32Array), floatData(),
// free(); model.free().
function fakeRt(regime, { missing = null } = {}) {
  const log = { inits: [], runs: [], tensors: [], freedConsumed: 0, modelsFreed: 0 };
  const memory = { buffer: new ArrayBuffer(17 * 65536) };
  let ptr = 1;
  class Tensor {
    constructor(shape, data) {
      this.__wbg_ptr = ptr++; this.shapeV = shape; this.data = data; this.freed = false; this.consumed = false;
      log.tensors.push(this);
    }
    static intTensor(shape, data) {
      if (!(shape instanceof Uint32Array) || !(data instanceof Int32Array)) throw new Error('intTensor types');
      return new Tensor(shape, data);
    }
    static floatTensor(shape, data) {
      if (!(shape instanceof Uint32Array) || !(data instanceof Float32Array)) throw new Error('floatTensor types');
      return new Tensor(shape, data);
    }
    floatData() { if (this.__wbg_ptr === 0) throw new Error('null pointer'); return this.data instanceof Float32Array ? this.data.slice() : undefined; }
    free() { if (this.__wbg_ptr === 0) log.freedConsumed++; this.__wbg_ptr = 0; this.freed = true; }
  }
  const all = [...NAMES[regime].inputs, ...NAMES[regime].outputs];
  class Model {
    constructor(bytes) { this.bytes = bytes; this.freedNow = false; }
    findNode(name) { const i = all.indexOf(name); return i < 0 || name === missing ? undefined : 100 + i; }
    run(inIds, inputs, outIds) {
      if (!(inIds instanceof Uint32Array) || !(outIds instanceof Uint32Array)) throw new Error('run id types');
      for (const t of inputs) { if (t.__wbg_ptr === 0) throw new Error('a consumed tensor passed'); t.__wbg_ptr = 0; t.consumed = true; }
      const k = log.runs.length;
      log.runs.push({ inIds, inputs, outIds });
      if (regime === 'score') {
        const toks = inputs[0].data;
        const d = new Float32Array(toks.length * 256);
        for (let t = 0; t < toks.length; t++) for (let i = 0; i < 256; i++) d[t * 256 + i] = toks[t] + t / 1000 + i / 1e6;
        return [new Tensor(Uint32Array.of(toks.length, 256), d)];
      }
      const P = inputs[2].shapeV[0];
      const d = new Float32Array(256);
      for (let i = 0; i < 256; i++) d[i] = inputs[0].data[0] + inputs[1].data[0] / 1000 + i / 1e6;
      const out = [new Tensor(Uint32Array.of(256), d)];
      for (let j = 0; j < 12; j++) out.push(new Tensor(Uint32Array.of(P + 1, 192), new Float32Array((P + 1) * 192).fill(k)));
      return out;
    }
    free() { log.modelsFreed++; this.freedNow = true; }
  }
  const ns = { initSync(arg) { log.inits.push(arg); return { memory }; }, Model, Tensor };
  return { ns, log };
}
const rtOpts = (ns, regime) => ({ id: 'RT', source_core: { name: 'S32', sha256: '0'.repeat(64) }, wasm: Uint8Array.of(0, 97, 115, 109),
  glue: ns, runtimeUrls: null, core: null, graph: Uint8Array.of(8, 9), dense: null, regime });
{
  const { ns, log } = fakeRt('score');
  const o = rtOpts(ns, 'score');
  const inst = await rtArm.create(o);
  check('RT create: initSync({module: the module bytes}) once', log.inits.length === 1 && log.inits[0].module === o.wasm
    && Object.keys(log.inits[0]).length === 1);
  const info = inst.info();
  check('RT info: threads 1, simd true; pages from initSync\'s memory', info.threads === 1 && info.simd === true && info.pages === 17);
  const seq = Uint8Array.from({ length: 9 }, (_, i) => 200 + i);
  const out = new Uint8Array(9 * 1024);
  const r = await inst.pass(seq, { out });
  const run0 = log.runs[0];
  check('RT score pass: one run, ids by findNode, tokens an int tensor of shape [T], rows copied',
    log.runs.length === 1 && run0.inIds[0] === 100 && run0.outIds[0] === 101 && run0.inputs[0].data instanceof Int32Array
    && run0.inputs[0].shapeV[0] === 9 && rowsOk(out, seq, [0]) && r.written === 9);
  await inst.pass(seq, { out, resetAt: 5 });
  check('RT score pass with resetAt 5: two runs, one per segment', log.runs.length === 3 && rowsOk(out, seq, [0, 5]));
  const f = inst.first(3);
  check('RT first: the batch graph at T = 1, row 0', f.length === 256 && f[0] === 3 && log.runs[3].inputs[0].shapeV[0] === 1);
  check('RT score: every input consumed by its run, every output freed, none freed after its run took it',
    log.tensors.every((t) => t.consumed !== t.freed) && log.freedConsumed === 0);
  check('RT score: step and states throw', throws(() => inst.step(1), /step regime/) && throws(() => inst.states()));
  inst.dispose();
  check('RT dispose: model.free() once', log.modelsFreed === 1);
}
{
  const { ns, log } = fakeRt('step');
  const inst = await rtArm.create(rtOpts(ns, 'step'));
  const s0 = inst.step(5);
  const r0 = log.runs[0];
  check('RT step at position 0: token and pos int tensors [1] (pos 0), 12 zero-length float tensors [0, 192]',
    s0.ok && s0.logits[0] === 5 && r0.inputs.length === 14 && r0.inputs[1].data[0] === 0
    && r0.inputs.slice(2).every((t) => t.data instanceof Float32Array && t.data.length === 0 && t.shapeV[0] === 0 && t.shapeV[1] === 192));
  const presents0 = log.tensors.filter((t) => t.shapeV.length === 2 && t.shapeV[0] === 1);
  inst.step(6);
  const r1 = log.runs[1];
  check('RT step at position 1: pos 1, past = run 0\'s presents in name order, taken by run 1',
    r1.inputs[1].data[0] === 1 && presents0.length === 12 && presents0.every((t, i) => r1.inputs[2 + i] === t && t.consumed && !t.freed));
  const seq = Uint8Array.from([10, 11, 12, 13, 14]);
  const out = new Uint8Array(5 * 1024);
  const before = log.runs.length;
  inst.pass(seq, { out, resetAt: 2 });
  const runs = log.runs.slice(before);
  check('RT step pass with resetAt 2: pos 0 1 0 1 2, past lengths 0 1 0 1 2',
    JSON.stringify(runs.map((x) => x.inputs[1].data[0])) === '[0,1,0,1,2]'
    && JSON.stringify(runs.map((x) => x.inputs[2].shapeV[0])) === '[0,1,0,1,2]');
  const fl = new Float32Array(out.buffer);
  check('RT step pass: logits copied in step order', [0, 1, 2, 3, 4].every((t) => fl[t * 256] === Math.fround(seq[t] + [0, 1, 0, 1, 2][t] / 1000)));
  const resetDropped = log.tensors.filter((t) => t.shapeV[0] === 2 && t.shapeV[1] === 192 && t.data[0] === before + 1);
  check('RT step pass: the presents held at the reset freed by it (no run took them)', resetDropped.length === 12 && resetDropped.every((t) => t.freed && !t.consumed));
  const last = log.tensors.filter((t) => t.shapeV.length === 2 && t.shapeV[1] === 192 && t.data[0] === log.runs.length - 1 && t.shapeV[0] > 0);
  check('RT step pass: the last run\'s presents live after pass and freed by release()',
    last.length === 12 && last.every((t) => !t.freed) && (inst.release(), last.every((t) => t.freed)));
  check('RT step: every tensor either taken by a run or freed, never both', log.tensors.every((t) => t.consumed !== t.freed) && log.freedConsumed === 0);
  check('RT step: first throws', throws(() => inst.first(1), /score regime/));
  inst.dispose();
  check('RT step dispose: model freed', log.modelsFreed === 1);
}
{
  const { ns, log } = fakeRt('step', { missing: 'present_v_4' });
  check('RT create: a name findNode does not find is a load failure (throws, the model freed)',
    await throwsAsync(() => rtArm.create(rtOpts(ns, 'step')), /no node present_v_4/) && log.modelsFreed === 1);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('# fetch_ort.sh and build_rten.sh, whole (README 11.1; stake section 3, the ORT and RT rows)');
const runScript = (args) => spawnSync('nice', ['-n', '19', 'bash', ...args], { encoding: 'utf8', env: process.env });
{
  const r = runScript([join(ROOT, 'fetch_ort.sh')]);
  writeFileSync(join(DEV, 'fetch_ort.out'), r.stdout + r.stderr);
  check('fetch_ort.sh: exit 0, every tarball kept by sha256 (nothing fetched), the staked wasm placed', r.status === 0
    && (r.stderr.match(/^tarball .* kept$/gm) ?? []).length === 3
    && /^ort\/ort-wasm-simd-threaded\.wasm 4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d 14848852$/m.test(r.stdout), r.stderr.slice(-300));
  const tree = join(SCR, 'build', 'ortnode', 'node_modules');
  const bin = join(tree, 'onnxruntime-node', 'bin', 'napi-v6', 'linux', 'x64');
  check('fetch_ort.sh: the package tree holds onnxruntime-node and -common, its binding and library the keyed bytes',
    existsSync(join(tree, 'onnxruntime-common', 'package.json'))
    && sha(readFileSync(join(bin, 'onnxruntime_binding.node'))) === sha(readFileSync(join(SCR, 'dl', 'ortnode', 'onnxruntime_binding.node')))
    && sha(readFileSync(join(bin, 'libonnxruntime.so.1'))) === sha(readFileSync(join(SCR, 'dl', 'ortnode', 'libonnxruntime.so.1'))));
}
const lists = join(DEV, 'lists');
{
  const r = runScript([join(ROOT, 'build_rten.sh'), lists]);
  writeFileSync(join(DEV, 'build_rten.out'), r.stdout + r.stderr);
  const txt = existsSync(join(lists, 'rten_build.txt')) ? readFileSync(join(lists, 'rten_build.txt'), 'utf8') : '';
  const unopt = join(SCR, 'build', 'rten-dist', 'rten_bg.wasm');
  const opt = join(SCR, 'build', 'rten-opt', 'rten_bg.wasm');
  const hu = existsSync(unopt) ? sha(readFileSync(unopt)) : null;
  const ho = existsSync(opt) ? sha(readFileSync(opt)) : null;
  check('build_rten.sh: exit 0, two digests that differ, no Skipping line', r.status === 0 && hu && ho && hu !== ho
    && !/^\s*\|?\s*Skipping/m.test(r.stdout), (r.stdout + r.stderr).slice(-400));
  check('build_rten.sh: rten_build.txt names both files by sha256, each tool\'s version, the optimiser\'s command line as run',
    txt.includes(`rt-unopt/rten_bg.wasm ${hu}`) && txt.includes(`rt/rten_bg.wasm ${ho}`) && /^wasm-bindgen: wasm-bindgen 0\.2\.105$/m.test(txt)
    && /^wasm-opt: wasm-opt version 132 /m.test(txt) && /^optimiser command: sh \$S\/dl\/rten-src\/tools\/optimize-wasm\.sh \$S\/build\/rten-opt\/rten_bg\.wasm/m.test(txt)
    && !txt.includes(SCR));
  check('build_rten.sh: rt/rten.js in rten-opt equals the wasm-bindgen rten.js',
    sha(readFileSync(join(SCR, 'build', 'rten-opt', 'rten.js'))) === sha(readFileSync(join(SCR, 'build', 'rten-dist', 'rten.js'))));
  if (hu) devSeen('build_rten.sh', 'sha256 of rt-unopt/rten_bg.wasm', 'RT', hu);
  if (ho) devSeen('build_rten.sh', 'sha256 of rt/rten_bg.wasm', 'RT', ho);
  check('build_rten.sh refuses a lists dir missing', runScript([join(ROOT, 'build_rten.sh')]).status === 2);
}

// ---------------------------------------------------------------------------------------------------------------
console.log('# the two wasm modules: compiled, imports and exports listed, never instantiated (README 12, row C1)');
for (const [key, file] of [['ort/ort-wasm-simd-threaded.wasm', join(SCR, 'build', 'ort', 'ort-wasm-simd-threaded.wasm')],
  ['rt/rten_bg.wasm', join(SCR, 'build', 'rten-opt', 'rten_bg.wasm')]]) {
  const bytes = readFileSync(file);
  let mod = null;
  try { mod = await WebAssembly.compile(bytes); } catch (e) { check(`${key}: WebAssembly.compile`, false, e.message); }
  if (!mod) continue;
  const imports = WebAssembly.Module.imports(mod);
  const exports = WebAssembly.Module.exports(mod);
  writeFileSync(join(DEV, `${key.replace('/', '_')}.json`), JSON.stringify({ key, sha256: sha(bytes), imports, exports }, null, 1) + '\n');
  check(`${key}: compiled; ${imports.length} imports and ${exports.length} exports listed in $S/dev/c1/${key.replace('/', '_')}.json`,
    imports.length > 0 && exports.length > 0);
  if (key === 'ort/ort-wasm-simd-threaded.wasm') {
    check('ort wasm: the stake\'s sha256, a shared memory imported (the threaded build)', sha(bytes) === '4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d'
      && imports.some((i) => i.kind === 'memory'));
  } else {
    const js = readFileSync(join(SCR, 'build', 'rten-opt', 'rten.js'), 'utf8');
    check('rten_bg.wasm: every import is one rten.js provides (module ./rten_bg.js or wbg)', imports.every((i) => js.includes(`.${i.name} = function`) || js.includes(`${i.name}:`)));
    check('rten_bg.wasm: exports the names rten.d.ts\'s InitOutput lists (memory, model_new, model_run, model_findNode, tensor_floatTensor, tensor_intTensor, __wbg_tensor_free)',
      ['memory', 'model_new', 'model_run', 'model_findNode', 'tensor_floatTensor', 'tensor_intTensor', '__wbg_tensor_free'].every((n) => exports.some((e) => e.name === n)));
  }
}

// ---------------------------------------------------------------------------------------------------------------
console.log('# node/ortnode.mjs stops at the closed guard (README 12; Amendment 1, item 5)');
{
  const data = join(DEV, 'data');
  for (const [d, name, target] of [['cores', 'S32.core', coreFile('S32')], ['seq', 'T2.seq', join(A1, 'seq', 'T2.seq')],
    ['graphs', 'S32.batch.onnx', join(GDIR, 'S32.batch.onnx')]]) {
    mkdirSync(join(data, d), { recursive: true });
    symlinkSync(target, join(data, d, name));
  }
  const f = ortnode.files({ core: 'S32', graph: 'batch', seq: 'T2', data });
  const spec = await ortnode.guardSpec({ core: 'S32', graph: 'batch', seq: 'T2' }, f);
  check('ortnode guardSpec: engine ORT, the binding, library and graph by sha256, recorded_time true',
    JSON.stringify(spec.engines) === '["ORT"]' && spec.modules.map((m) => m.key).join(',')
    === 'ortnode/onnxruntime_binding.node,ortnode/libonnxruntime.so.1,graph/S32.batch' && spec.recorded_time === true);
  check('the closed guard refuses it', throws(() => assertAllowed(spec), /^guard: engine ORT: a tolerance arm is not started/));
  const r = await captured(() => ortnode.main({ core: 'S32', graph: 'batch', seq: 'T2', passes: 1, kernel: join(SCR, 'dev', 'pins', 'S32', 'T2.logits'), data }));
  check('ortnode main(): exit 2 at the guard, no line printed', r.code === 2 && r.lines.length === 0 && /^guard: /.test(r.errs.join('\n')));
  check('ortnode distance: the largest absolute difference, NaN when a pair is not finite',
    ortnode.distance(Float32Array.of(1, -2, 3), Float32Array.of(1, 2, 2.5)) === 4
    && Number.isNaN(ortnode.distance(Float32Array.of(Infinity), Float32Array.of(Infinity))));
}

console.log(`c1: ${nOk} ok, ${nFail} FAIL`);
process.exitCode = nFail === 0 ? 0 : 1;
