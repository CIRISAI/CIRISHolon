// arms/rw.mjs (U): the R-W and R-W/C adapter of README section 4 over RATCHET's trace_engine.wasm (stake section 3,
// line 194: "through RATCHET's exports"): core_buf(n), init(q, atoms), reset(), step(byte) -> the logits address,
// and the module's memory. lib.rs refuses nothing (README 3.2): every step is ok and non-finite values stay in out.
// A pure ES module: it never fetches and never reads a file; the host hands it the module and core bytes.

import { nfloats } from '../lib/names.mjs';

export const meta = Object.freeze({ id: 'R-W', klass: 'bit', regimes: Object.freeze(['pass']), refuses: false });

const IDS = new Set(['R-W', 'R-W/C']);
const LOGITS_BYTES = 1024;

// create(opts) -> inst (README 4): core_buf(nfloats), the core written there, init(q, atoms). lib.rs's Engine has no
// refusal of a shape, so a shape outside q in [1, 64], atoms in [1, 192] or a length other than the layout's is an
// error of the run here, never a refusal.
export async function create(opts) {
  const id = opts.id ?? meta.id;
  if (!IDS.has(id)) throw new Error(`rw: id ${id} is not an arm of this adapter`);
  const mod = opts.wasm instanceof WebAssembly.Module ? opts.wasm : await WebAssembly.compile(opts.wasm);
  if (WebAssembly.Module.imports(mod).length !== 0) throw new Error('rw: the module asks for imports');
  const instance = await WebAssembly.instantiate(mod, {});
  let x = instance.exports;
  const { q, atoms, bytes } = opts.core;
  if (!(bytes instanceof Uint8Array)) throw new Error('rw: core.bytes is not a Uint8Array');
  const n = nfloats(q, atoms);
  if (bytes.byteLength !== 4 * n) throw new Error(`rw: core ${opts.core.name} holds ${bytes.byteLength} bytes, not ${4 * n}`);
  const p = x.core_buf(n); // allocates: the memory can grow, so the view is taken after the call
  new Uint8Array(x.memory.buffer, p, bytes.byteLength).set(bytes);
  x.init(q, atoms);

  const mem = () => x.memory.buffer;
  return {
    id,
    info() {
      return { threads: 1, simd: false, pages: mem().byteLength / 65536,
        info_source: 'threads and simd from the build table; pages from memory.buffer.byteLength' };
    },
    reset() { x.reset(); },
    step(byte) {
      const lp = x.step(byte);
      return { ok: true, logits: new Float32Array(mem().slice(lp, lp + LOGITS_BYTES)) };
    },
    pass(seq, { resetAt = null, out, offset = 0 } = {}) {
      x.reset();
      const steps = seq.length;
      for (let t = 0; t < steps; t++) {
        if (t === resetAt) x.reset();
        const lp = x.step(seq[t]);
        out.set(new Uint8Array(mem(), lp, LOGITS_BYTES), offset + t * LOGITS_BYTES);
      }
      return { steps, written: steps, refused: [] };
    },
    first(byte) {
      x.reset();
      const lp = x.step(byte);
      return new Float32Array(mem().slice(lp, lp + LOGITS_BYTES));
    },
    states() { throw new Error('rw: R-W exposes no states (README 4)'); },
    dispose() { x = null; },
  };
}
