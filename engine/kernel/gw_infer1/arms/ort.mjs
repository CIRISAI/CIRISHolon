// arms/ort.mjs (U): the ORT adapter of README section 4 over onnxruntime-web 1.31.1's wasm backend (stake section 3,
// the ORT row), by the names of its type files: onnxruntime-common's dist/esm/inference-session.d.ts
// (InferenceSession.create(buffer: Uint8Array, options), session.inputNames, outputNames, run(feeds), release()),
// tensor.d.ts (new Tensor(type, data, dims), tensor.data, tensor.dims, tensor.dispose()) and env.d.ts (env.wasm's
// numThreads, simd, proxy, wasmBinary, wasmPaths).
// A pure ES module: it never fetches, never reads a file and never imports a URL. The host imports ort.wasm.min.mjs
// and hands its namespace as opts.glue, the module bytes as opts.wasm and the URL of ort-wasm-simd-threaded.mjs as
// opts.runtimeUrls.mjs (README 4, 6.5).

export const meta = Object.freeze({ id: 'ORT', klass: 'tol', regimes: Object.freeze(['score', 'step']), refuses: false });

const D = 192;
const VOC = 256;
const NL = 6;
const CTX = 256;
const LOGITS_BYTES = 4 * VOC;

// README 4, "The two ONNX graphs": the names each regime's graph holds.
const BATCH_IN = Object.freeze(['tokens']);
const BATCH_OUT = Object.freeze(['logits']);
const PAST_IN = Object.freeze(['token', 'pos', ...Array.from({ length: NL }, (_, l) => [`past_k_${l}`, `past_v_${l}`]).flat()]);
const PAST_OUT = Object.freeze(['logits', ...Array.from({ length: NL }, (_, l) => [`present_k_${l}`, `present_v_${l}`]).flat()]);
export const GRAPH_NAMES = Object.freeze({ score: { inputs: BATCH_IN, outputs: BATCH_OUT }, step: { inputs: PAST_IN, outputs: PAST_OUT } });

const sameNames = (got, want) => got != null && [...got].sort().join('\n') === [...want].sort().join('\n');

// create(opts) -> inst (README 4). The env settings are README 4's and no other; the session takes only
// executionProviders ['wasm'], every other option at the runtime's default.
export async function create(opts) {
  const id = opts.id ?? meta.id;
  if (id !== 'ORT') throw new Error(`ort: id ${id} is not this adapter's`);
  const regime = opts.regime;
  if (regime !== 'score' && regime !== 'step') throw new Error(`ort: regime ${regime} is not score or step`);
  const ort = opts.glue;
  if (ort == null || ort.env == null || ort.InferenceSession == null || ort.Tensor == null) {
    throw new Error('ort: opts.glue is not the ort.wasm.min.mjs namespace (env, InferenceSession, Tensor)');
  }
  if (!(opts.wasm instanceof Uint8Array)) throw new Error('ort: opts.wasm is not the module bytes (env.wasm.wasmBinary takes bytes)');
  if (opts.runtimeUrls == null || typeof opts.runtimeUrls.mjs !== 'string') throw new Error('ort: opts.runtimeUrls.mjs is not a URL');
  if (!(opts.graph instanceof Uint8Array)) throw new Error('ort: opts.graph is not the .onnx bytes');
  const threads = opts.threads ?? 1;
  if (threads !== 1 && threads !== 2) throw new Error(`ort: threads ${threads} is not 1 or 2 (README 4)`);

  const w = ort.env.wasm;
  w.numThreads = threads;
  w.proxy = false;
  w.simd = true;
  w.wasmBinary = opts.wasm;
  w.wasmPaths = { mjs: opts.runtimeUrls.mjs };
  let session = await ort.InferenceSession.create(opts.graph, { executionProviders: ['wasm'] });
  const names = GRAPH_NAMES[regime];
  if (!sameNames(session.inputNames, names.inputs) || !sameNames(session.outputNames, names.outputs)) {
    await session.release();
    throw new Error(`ort: the graph's inputs and outputs are not the ${regime} regime's (README 4)`);
  }
  const realised = { threads: w.numThreads, simd: w.simd };

  const i64 = (values) => new ort.Tensor('int64', BigInt64Array.from(values, (v) => BigInt(v)), [values.length]);
  const emptyPast = () => new ort.Tensor('float32', new Float32Array(0), [0, D]);
  const drop = (tensors) => { for (const t of tensors) t.dispose(); };

  // The step regime's held cache (README 4): the present tensors of the last run, passed as the next run's past.
  let held = null;
  let pos = 0;
  const dropHeld = () => {
    if (held) drop(Object.values(held));
    held = null;
    pos = 0;
  };

  // One batch run on bytes (score regime): every row of logits copied into out from byte offset `at`.
  const batchRun = async (bytes, out, at) => {
    const tokens = new ort.Tensor('int64', BigInt64Array.from(bytes, (b) => BigInt(b)), [bytes.length]);
    const r = await session.run({ tokens });
    const logits = r.logits;
    const n = bytes.length * VOC;
    if (!(logits.data instanceof Float32Array) || logits.data.length !== n) {
      drop([tokens, ...Object.values(r)]);
      throw new Error(`ort: logits of ${logits.data?.length} entries, not ${n}`);
    }
    out.set(new Uint8Array(logits.data.buffer, logits.data.byteOffset, n * 4), at);
    drop([tokens, ...Object.values(r)]);
  };

  // One with-past run (step regime): past = the held presents (zero-length at P = 0). The tensors of the run before
  // are released here, during this run's call (README 4).
  const pastRun = async (byte) => {
    if (pos >= CTX) throw new Error(`ort: position ${pos} is past the window of ${CTX}`);
    const feeds = { token: i64([byte]), pos: i64([pos]) };
    const made = [feeds.token, feeds.pos];
    for (let l = 0; l < NL; l++) {
      for (const kv of ['k', 'v']) {
        let t = held?.[`present_${kv}_${l}`];
        if (!t) { t = emptyPast(); made.push(t); }
        feeds[`past_${kv}_${l}`] = t;
      }
    }
    const r = await session.run(feeds);
    const logits = new Float32Array(VOC);
    if (!(r.logits.data instanceof Float32Array) || r.logits.data.length !== VOC) {
      drop([...made, ...Object.values(r)]);
      throw new Error(`ort: logits of ${r.logits.data?.length} entries, not ${VOC}`);
    }
    logits.set(r.logits.data);
    const before = held;
    held = {};
    for (const name of PAST_OUT) if (name !== 'logits') held[name] = r[name];
    drop([...made, r.logits]);
    if (before) drop(Object.values(before));
    pos++;
    return logits;
  };

  const stepOnly = (what) => { if (regime !== 'step') throw new Error(`ort: ${what} is the step regime's (README 4)`); };
  const scoreOnly = (what) => { if (regime !== 'score') throw new Error(`ort: ${what} is the score regime's (README 4)`); };

  return {
    id,
    info() {
      return { threads: realised.threads, simd: realised.simd, pages: null,
        info_source: { threads: 'env.wasm.numThreads after create', simd: 'env.wasm.simd after create',
          pages: 'null: ort.wasm.min.mjs exposes no module memory' } };
    },
    reset() { if (regime === 'step') dropHeld(); },
    async step(byte) {
      stepOnly('step');
      return { ok: true, logits: await pastRun(byte) };
    },
    async pass(seq, { resetAt = null, out, offset = 0 } = {}) {
      const steps = seq.length;
      if (regime === 'score') {
        // One batch run on seq; with resetAt, one run per segment (README 4).
        if (resetAt == null) await batchRun(seq, out, offset);
        else {
          if (!Number.isInteger(resetAt) || resetAt < 1 || resetAt >= steps) throw new Error(`ort: resetAt ${resetAt} is not inside the sequence`);
          await batchRun(seq.subarray(0, resetAt), out, offset);
          await batchRun(seq.subarray(resetAt), out, offset + resetAt * LOGITS_BYTES);
        }
        return { steps, written: steps, refused: [] };
      }
      dropHeld();
      for (let t = 0; t < steps; t++) {
        if (t === resetAt) dropHeld();
        const logits = await pastRun(seq[t]);
        out.set(new Uint8Array(logits.buffer), offset + t * LOGITS_BYTES);
      }
      return { steps, written: steps, refused: [] };
    },
    // README 7.4: the last run's tensors, released by the host after t1.
    release() { if (regime === 'step') dropHeld(); },
    async first(byte) {
      scoreOnly('first');
      const out = new Uint8Array(LOGITS_BYTES);
      await batchRun(Uint8Array.of(byte), out, 0);
      return new Float32Array(out.buffer);
    },
    states() { throw new Error('ort: ORT exposes no states (README 4)'); },
    async dispose() {
      dropHeld();
      if (session) await session.release();
      session = null;
    },
  };
}
