// node/ortnode.mjs: onnxruntime-node 1.31.1 on the batch graph, reported beside the cells and deciding nothing
// (stake section 3, "Reported beside them": "onnxruntime-node 1.31.1 (native, installed with
// ONNXRUNTIME_NODE_INSTALL=skip)"; README 1, 2.4, 7.9).
//   node node/ortnode.mjs --core S32 --graph batch --seq T2|T5 --passes 12 --kernel <logits file>
//        [--threads <n>] [--data <dir>]
// Run by timing/beside.mjs in a Node child under `taskset -c 2,3` after part C1's read (README 7.9). Each pass is one
// run of the graph on the sequence's 256 bytes, timed from before session.run to after its promise settles; the
// logits' largest absolute distance from the kernel's logits file (README 3.2) is taken outside that window. One JSON
// line a pass on standard output, {"what", "arm", "core", "seq", "threads", "pass", "ms", "distance_from_TRUE",
// "run"}, the fields of README 7.9's beside line that this child knows; beside.mjs adds "session", "part" and
// "attempt" and appends the line to $R/timing/beside.jsonl.
// The package is loaded from $S/build/ortnode/node_modules/ (onnxruntime-node beside onnxruntime-common, as
// fetch_ort.sh lays them out); its binding and library are the engine keys ortnode/onnxruntime_binding.node and
// ortnode/libonnxruntime.so.1 (README 2.4), held by sha256 to the files the package loads. Every option of the
// session stays at the runtime's default but the execution provider (cpu) and the intra-op thread count.
// The guard is called first, with recorded_time true (README 12); while it is closed this program stops there.
// `--data` (default $S/data) names the directory holding cores/, seq/ and graphs/, as produce.mjs's does.
// Exit 0 done, 2 on an error (a guard refusal among them).

import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ENGINE_KEYS, core as coreRow, seq as seqRow } from '../lib/names.mjs';
import { sha256hex } from '../lib/sha.mjs';
import * as paths from '../lib/paths.mjs';
import { assertAllowed } from '../lib/guard.mjs';

const VOC = 256;
const STEPS = 256;
const PLATFORM_DIR = 'bin/napi-v6/linux/x64';

// The file of an engine key (README 2.4) under $S.
function keyFile(key) {
  const k = ENGINE_KEYS.find((r) => r.key === key);
  if (!k || k.where !== 'scratch') throw new Error(`ortnode: no scratch engine key ${key}`);
  return join(paths.S(), k.file.slice(3));
}

// files({core, graph, seq, data}) -> the paths this program opens.
export function files({ core, graph, seq, data = null }) {
  const root = data ?? join(paths.S(), 'data');
  const pkg = join(paths.S(), 'build', 'ortnode', 'node_modules', 'onnxruntime-node');
  return {
    core: join(root, 'cores', `${core}.core`),
    seq: join(root, 'seq', `${seq}.seq`),
    graph: join(root, 'graphs', `${core}.${graph}.onnx`),
    binding: keyFile('ortnode/onnxruntime_binding.node'),
    library: keyFile('ortnode/libonnxruntime.so.1'),
    loadedBinding: join(pkg, PLATFORM_DIR, 'onnxruntime_binding.node'),
    loadedLibrary: join(pkg, PLATFORM_DIR, 'libonnxruntime.so.1'),
    root: join(paths.S(), 'build', 'ortnode'),
  };
}

// guardSpec({core, graph, seq}, f) -> the guard's call (README 12): the engine ORT (onnxruntime-node is ONNX
// Runtime's native build; section 12 names no other id for it), the binding, the library and the graph as modules,
// the graph's source core, the sequence, and recorded_time true (every pass is timed).
export async function guardSpec({ core, graph, seq }, f) {
  const h = async (p) => sha256hex(readFileSync(p));
  return {
    engines: ['ORT'],
    modules: [
      { key: 'ortnode/onnxruntime_binding.node', sha256: await h(f.binding) },
      { key: 'ortnode/libonnxruntime.so.1', sha256: await h(f.library) },
      { key: `graph/${core}.${graph}`, sha256: await h(f.graph) },
    ],
    cores: [{ name: core, sha256: await h(f.core), file: f.core }],
    seqs: [{ name: seq, sha256: await h(f.seq) }],
    timing: null,
    cold: false,
    recorded_time: true,
    pageEngine: false,
  };
}

// distance(a, b) -> the largest absolute difference of a logit (README 9.9's d), NaN when a pair is not finite.
export function distance(a, b) {
  if (a.length !== b.length) throw new Error(`ortnode: ${a.length} logits against ${b.length}`);
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    const x = Math.abs(a[i] - b[i]);
    if (Number.isNaN(x)) return NaN;
    if (x > d) d = x;
  }
  return d;
}

const usage = 'usage: node node/ortnode.mjs --core <CORE> --graph batch --seq <T> --passes <n> --kernel <logits file> [--threads <n>] [--data <dir>]';

// main(opts) -> exit code. opts: {core, graph, seq, passes, kernel, threads, data, runDir}; runDir is not read (the
// lines go to standard output; beside.mjs writes the file).
export async function main(opts) {
  try {
    const { core, graph = 'batch', seq, passes = 12, kernel, threads = 1 } = opts;
    coreRow(core);
    if (seqRow(seq).steps !== STEPS) throw new Error(`ortnode: sequence ${seq} is not ${STEPS} steps`);
    if (graph !== 'batch') throw new Error('ortnode: the batch graph only (README 7.9)');
    if (!Number.isInteger(passes) || passes < 1) throw new Error(usage);
    if (!Number.isInteger(threads) || threads < 1) throw new Error(usage);
    if (typeof kernel !== 'string' || kernel === '') throw new Error(usage);
    const f = files({ core, graph, seq, data: opts.data ?? null });
    assertAllowed(await guardSpec({ core, graph, seq }, f));

    // The package's binding and library are the keyed files (fetch_ort.sh links them).
    for (const [a, b] of [[f.loadedBinding, f.binding], [f.loadedLibrary, f.library]]) {
      if (await sha256hex(readFileSync(a)) !== await sha256hex(readFileSync(b))) {
        throw new Error(`ortnode: ${paths.rel(a)} is not ${paths.rel(b)}`);
      }
    }
    const ort = createRequire(join(f.root, 'package.json'))('onnxruntime-node');
    const bytes = new Uint8Array(readFileSync(f.seq));
    if (bytes.length !== STEPS) throw new Error(`ortnode: ${paths.rel(f.seq)} holds ${bytes.length} bytes`);
    const k = readFileSync(kernel);
    if (k.byteLength !== STEPS * VOC * 4) throw new Error(`ortnode: ${paths.rel(kernel)} holds ${k.byteLength} bytes, not ${STEPS * VOC * 4}`);
    const kernelLogits = new Float32Array(k.buffer.slice(k.byteOffset, k.byteOffset + k.byteLength));

    const session = await ort.InferenceSession.create(new Uint8Array(readFileSync(f.graph)),
      { executionProviders: ['cpu'], intraOpNumThreads: threads });
    try {
      for (let pass = 1; pass <= passes; pass++) {
        const tokens = new ort.Tensor('int64', BigInt64Array.from(bytes, (b) => BigInt(b)), [STEPS]);
        const t0 = performance.now();
        const r = await session.run({ tokens });
        const t1 = performance.now();
        const logits = Float32Array.from(r.logits.data);
        tokens.dispose();
        for (const t of Object.values(r)) t.dispose();
        console.log(JSON.stringify({ what: 'onnxruntime-node', arm: 'ORT-node', core, seq, threads, pass, ms: t1 - t0,
          distance_from_TRUE: distance(logits, kernelLogits), run: null }));
      }
    } finally {
      await session.release();
    }
    return 0;
  } catch (e) {
    console.error(e.message);
    return 2;
  }
}

const NUMERIC = new Set(['passes', 'threads']);
function parse(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (/^--(core|graph|seq|passes|kernel|threads|data)$/.test(a) && i + 1 < argv.length) {
      const key = a.slice(2);
      const v = argv[++i];
      if (NUMERIC.has(key)) {
        if (!/^\d+$/.test(v)) throw new Error(`${usage} (at ${a} ${v})`);
        o[key] = Number(v);
      } else o[key] = v;
    } else throw new Error(`${usage} (at ${a})`);
  }
  return o;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  let o;
  try { o = parse(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 2; }
  if (o) process.exitCode = await main(o);
}
