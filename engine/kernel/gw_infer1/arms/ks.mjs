// arms/ks.mjs (U): the KS adapter of README section 4 over RATCHET's page engine (stake section 3: "RATCHET's page
// engine as committed (docs/kindscope/workbench/engine.wasm ...), through its own engine.js calls (createEngine,
// setBytes, forward, logits), with no change to either file", on the dense form of an ungated core).
// A pure ES module: it never fetches, never reads a file and imports nothing; the host hands it engine.js's module
// namespace as opts.glue, engine.wasm's bytes as opts.wasm and the dense file's bytes as opts.dense (README 4).
// KS has no cache across calls (stake section 3, "The history each arm is given"): one pass is one forward over a
// window of at most 256 bytes, its rows copied out (README 2.5, regime `window`).

export const meta = Object.freeze({ id: 'KS', klass: 'tol', regimes: Object.freeze(['window']), refuses: false });

const ROW = 256; // logits a row (engine.js V)
const ROW_BYTES = 4 * ROW;
const WINDOW = 256; // engine.js CTX: setBytes keeps at most 256 bytes

// create(opts) -> inst (README 4, rule "KS: create calls glue.createEngine(opts.wasm, opts.dense) unchanged; the
// adapter never touches engine.js's or engine.wasm's bytes"). engine.js instantiates with
// `const { instance } = await WebAssembly.instantiate(wasmBytes, {})`, which gives an instance only from bytes; the
// README's type for opts.wasm admits a compiled WebAssembly.Module, which engine.js would take to an error of its own,
// so a Module is refused here before the call. engine.js reads the model through new DataView(buffer) and
// buffer.slice, so opts.dense is an ArrayBuffer (README 4: `dense: ArrayBuffer`).
export async function create(opts) {
  const id = opts.id ?? meta.id;
  if (id !== 'KS') throw new Error(`ks: id ${id} is not an arm of this adapter`);
  if (opts.regime != null && opts.regime !== 'window') throw new Error(`ks: regime ${opts.regime}; KS runs the window regime only`);
  const glue = opts.glue;
  if (glue == null || typeof glue.createEngine !== 'function') throw new Error('ks: opts.glue has no createEngine (engine.js)');
  if (typeof WebAssembly !== 'undefined' && opts.wasm instanceof WebAssembly.Module) {
    throw new Error('ks: opts.wasm is a compiled Module; engine.js instantiates from bytes');
  }
  if (!(opts.wasm instanceof Uint8Array || opts.wasm instanceof ArrayBuffer)) throw new Error('ks: opts.wasm is not the module bytes');
  if (!(opts.dense instanceof ArrayBuffer)) throw new Error('ks: opts.dense is not an ArrayBuffer');

  let engine = await glue.createEngine(opts.wasm, opts.dense);
  const live = () => {
    if (engine == null) throw new Error('ks: the instance was disposed');
    return engine;
  };

  return {
    id,
    // README 4, info(): threads 1; simd true (from the build table); pages from engine.js's `exports.memory`.
    info() {
      return { threads: 1, simd: true, pages: live().exports.memory.buffer.byteLength / 65536,
        info_source: { threads: 'build table', simd: 'build table', pages: 'exports.memory.buffer.byteLength / 65536' } };
    },
    // README 4, reset(): no state (no-op).
    reset() {},
    // README 4, step(byte): throws (KS has no step; it rescores the window).
    step() { throw new Error('ks: KS has no step; it runs the window regime (README 4)'); },
    // README 4, pass(seq, {resetAt = null, out, offset = 0}): resetAt must be null; setBytes(seq), forward(), rows
    // 0 .. seq.length - 1 copied into out at offset + t * 1024. The copy is inside the call (README 4: "The copy of
    // each step's logits happens inside pass"); engine.js's logits(pos) is a view of the engine's memory.
    pass(seq, { resetAt = null, out, offset = 0 } = {}) {
      if (resetAt != null) throw new Error('ks: resetAt must be null; KS has no reset inside a window (README 4)');
      const e = live();
      const n = seq.length;
      if (n < 1 || n > WINDOW) throw new Error(`ks: a window of ${n} bytes; engine.js reads 1 to ${WINDOW}`);
      if (e.setBytes(seq) !== n) throw new Error('ks: setBytes kept another count of bytes');
      e.forward();
      for (let t = 0; t < n; t++) {
        const row = e.logits(t);
        out.set(new Uint8Array(row.buffer, row.byteOffset, ROW_BYTES), offset + t * ROW_BYTES);
      }
      return { steps: n, written: n, refused: [] };
    },
    // README 4, first(byte): setBytes([byte]), forward(), row 0, copied.
    first(byte) {
      const e = live();
      e.setBytes([byte]);
      e.forward();
      return e.logits(0).slice();
    },
    // README 4, states(): throws.
    states() { throw new Error('ks: KS exposes no states (README 4)'); },
    // README 4, dispose(): drops the instance.
    dispose() { engine = null; },
  };
}
