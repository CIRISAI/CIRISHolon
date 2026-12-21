// arms/rt.mjs (U): the RT adapter of README section 4 over rten's wasm build (stake section 3, the RT row: the fork
// emooreatx/rten at 753d1fdb, built --target web), by the names of the build's rten.d.ts: initSync({module}) ->
// InitOutput (with `memory`); new Model(model_data: Uint8Array); model.findNode(name) -> number | undefined;
// model.run(input_ids: Uint32Array, input: Tensor[], output_ids: Uint32Array) -> Tensor[]; Tensor.intTensor(shape:
// Uint32Array, data: Int32Array); Tensor.floatTensor(shape: Uint32Array, data: Float32Array); tensor.floatData();
// tensor.free(); model.free().
// Ownership, as the build's rten.js and src/wasm_api.rs give it: `run` takes `input: Vec<Tensor>` by value, so the
// glue unwraps every input Tensor (Tensor.__unwrap zeroes its pointer) and rten drops it when the run returns. An
// input Tensor is released by the run it is passed to and is never freed again here; every Tensor a run returns is
// freed here once read (README 4, "RT frees every Tensor it creates"). The step regime's presents of run t are inputs
// of run t + 1, so they are released during run t + 1 (README 4); the last run's by release().
// A pure ES module: it never fetches, never reads a file and never imports a URL. The host imports rten.js and hands
// its namespace as opts.glue and rten_bg.wasm's bytes as opts.wasm (README 4, 6.5).

export const meta = Object.freeze({ id: 'RT', klass: 'tol', regimes: Object.freeze(['score', 'step']), refuses: false });

const D = 192;
const VOC = 256;
const NL = 6;
const CTX = 256;
const LOGITS_BYTES = 4 * VOC;

// README 4, "The two ONNX graphs".
const BATCH_IN = Object.freeze(['tokens']);
const BATCH_OUT = Object.freeze(['logits']);
const PAST_IN = Object.freeze(['token', 'pos', ...Array.from({ length: NL }, (_, l) => [`past_k_${l}`, `past_v_${l}`]).flat()]);
const PAST_OUT = Object.freeze(['logits', ...Array.from({ length: NL }, (_, l) => [`present_k_${l}`, `present_v_${l}`]).flat()]);
export const GRAPH_NAMES = Object.freeze({ score: { inputs: BATCH_IN, outputs: BATCH_OUT }, step: { inputs: PAST_IN, outputs: PAST_OUT } });

// create(opts) -> inst (README 4): initSync with the module bytes (the glue keeps its first instance, so a second
// create on one glue reuses it), new Model on the graph bytes, the node id of every input and output name.
export async function create(opts) {
  const id = opts.id ?? meta.id;
  if (id !== 'RT') throw new Error(`rt: id ${id} is not this adapter's`);
  const regime = opts.regime;
  if (regime !== 'score' && regime !== 'step') throw new Error(`rt: regime ${regime} is not score or step`);
  const rt = opts.glue;
  if (rt == null || typeof rt.initSync !== 'function' || rt.Model == null || rt.Tensor == null) {
    throw new Error('rt: opts.glue is not the rten.js namespace (initSync, Model, Tensor)');
  }
  if (!(opts.wasm instanceof Uint8Array) && !(opts.wasm instanceof WebAssembly.Module)) {
    throw new Error('rt: opts.wasm is neither the module bytes nor a WebAssembly.Module');
  }
  if (!(opts.graph instanceof Uint8Array)) throw new Error('rt: opts.graph is not the .onnx bytes');

  const init = rt.initSync({ module: opts.wasm });
  let model = new rt.Model(opts.graph);
  const names = GRAPH_NAMES[regime];
  const ids = {};
  for (const n of [...names.inputs, ...names.outputs]) {
    const nid = model.findNode(n);
    if (nid === undefined) {
      model.free();
      throw new Error(`rt: the graph has no node ${n} (README 4: a load failure)`);
    }
    ids[n] = nid;
  }
  const inIds = Uint32Array.from(names.inputs, (n) => ids[n]);
  const outIds = Uint32Array.from(names.outputs, (n) => ids[n]);

  const intT = (values) => rt.Tensor.intTensor(Uint32Array.of(values.length), Int32Array.from(values));
  const emptyPast = () => rt.Tensor.floatTensor(Uint32Array.of(0, D), new Float32Array(0));
  const freeAll = (tensors) => { for (const t of tensors) t.free(); };
  // run(inputs in names.inputs order) -> the output Tensors in names.outputs order; the inputs are consumed.
  const run = (inputs) => {
    const r = model.run(inIds, inputs, outIds);
    if (!Array.isArray(r) || r.length !== outIds.length) {
      if (Array.isArray(r)) freeAll(r);
      throw new Error(`rt: the run returned ${Array.isArray(r) ? r.length : 'no list of'} tensors, not ${outIds.length}`);
    }
    return r;
  };
  const readLogits = (t, n) => {
    const d = t.floatData();
    if (!(d instanceof Float32Array) || d.length !== n) throw new Error(`rt: logits of ${d?.length} entries, not ${n}`);
    return d;
  };

  // The step regime's held cache: the present Tensors of the last run, by name.
  let held = null;
  let pos = 0;
  const dropHeld = () => {
    if (held) freeAll(Object.values(held));
    held = null;
    pos = 0;
  };

  // One batch run on bytes (score regime): every row of logits copied into out from byte offset `at`.
  const batchRun = (bytes, out, at) => {
    const [logits] = run([intT(bytes)]);
    try {
      const d = readLogits(logits, bytes.length * VOC);
      out.set(new Uint8Array(d.buffer, d.byteOffset, d.byteLength), at);
    } finally {
      logits.free();
    }
  };

  // One with-past run (step regime): past = the held presents, zero-length at P = 0; the held Tensors go into this
  // run and are released by it.
  const pastRun = (byte) => {
    if (pos >= CTX) throw new Error(`rt: position ${pos} is past the window of ${CTX}`);
    const inputs = [intT([byte]), intT([pos])];
    for (let l = 0; l < NL; l++) {
      for (const kv of ['k', 'v']) inputs.push(held?.[`present_${kv}_${l}`] ?? emptyPast());
    }
    held = null; // consumed by the run below, whatever it returns
    let r;
    try {
      r = run(inputs);
    } catch (e) {
      pos = 0;
      throw e;
    }
    const [logits, ...presents] = r;
    let d;
    try {
      d = readLogits(logits, VOC);
    } catch (e) {
      freeAll(r);
      pos = 0;
      throw e;
    }
    logits.free();
    held = {};
    PAST_OUT.slice(1).forEach((name, i) => { held[name] = presents[i]; });
    pos++;
    return d;
  };

  const stepOnly = (what) => { if (regime !== 'step') throw new Error(`rt: ${what} is the step regime's (README 4)`); };
  const scoreOnly = (what) => { if (regime !== 'score') throw new Error(`rt: ${what} is the score regime's (README 4)`); };

  return {
    id,
    info() {
      const mem = init?.memory;
      const pages = mem && mem.buffer ? mem.buffer.byteLength / 65536 : null;
      return { threads: 1, simd: true, pages,
        info_source: { threads: 'build table', simd: 'build table (+simd128)',
          pages: pages == null ? 'null: initSync returned no memory' : 'initSync(...).memory.buffer.byteLength / 65536' } };
    },
    reset() { if (regime === 'step') dropHeld(); },
    step(byte) {
      stepOnly('step');
      return { ok: true, logits: pastRun(byte) };
    },
    pass(seq, { resetAt = null, out, offset = 0 } = {}) {
      const steps = seq.length;
      if (regime === 'score') {
        // One batch run on seq; with resetAt, one run per segment (README 4).
        if (resetAt == null) batchRun(seq, out, offset);
        else {
          if (!Number.isInteger(resetAt) || resetAt < 1 || resetAt >= steps) throw new Error(`rt: resetAt ${resetAt} is not inside the sequence`);
          batchRun(seq.subarray(0, resetAt), out, offset);
          batchRun(seq.subarray(resetAt), out, offset + resetAt * LOGITS_BYTES);
        }
        return { steps, written: steps, refused: [] };
      }
      dropHeld();
      for (let t = 0; t < steps; t++) {
        if (t === resetAt) dropHeld();
        const d = pastRun(seq[t]);
        out.set(new Uint8Array(d.buffer, d.byteOffset, d.byteLength), offset + t * LOGITS_BYTES);
      }
      return { steps, written: steps, refused: [] };
    },
    // README 7.4: the last run's Tensors, released by the host after t1.
    release() { if (regime === 'step') dropHeld(); },
    first(byte) {
      scoreOnly('first');
      const out = new Uint8Array(LOGITS_BYTES);
      batchRun(Uint8Array.of(byte), out, 0);
      return new Float32Array(out.buffer);
    },
    states() { throw new Error('rt: RT exposes no states (README 4)'); },
    dispose() {
      dropHeld();
      if (model) model.free();
      model = null;
    },
  };
}
