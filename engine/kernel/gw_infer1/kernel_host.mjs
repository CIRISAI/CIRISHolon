// kernel_host.mjs (U): the K-S host of stake section 3 (line 189), the arm adapter of README section 4 over the
// kernel's two modules, gw.wasm (K-S, K-S/C) and kernel.wasm (K-J, K-J/C), through the exports of SPEC_GOLDWORM
// section 6: gw_core_base, gw_core, gw_reset, gw_step, gw_why, gw_state and the module's memory.
// A pure ES module (README 4): it never fetches, never reads a file and imports no `node:` module; the host hands it
// the module bytes and the core bytes. The plant markers of README 9.0 are comments on two lines of `pass`: P5's on
// the gw_reset call before the reset step, P12's on the loop bound.

import { nfloats } from './lib/names.mjs';

export const meta = Object.freeze({ id: 'K-S', klass: 'bit', regimes: Object.freeze(['pass']), refuses: true });

// README 4: kernel_host.mjs serves K-S and K-J and sets inst.id from opts.id; the page arms K-S/C and K-J/C load the
// same bytes through the same adapter (README 2.5, 6.4).
const IDS = new Set(['K-S', 'K-J', 'K-S/C', 'K-J/C']);
const LOGITS_BYTES = 1024; // 256 f32 (README 3.2)
const STATES = 13; // gw_state(0 .. 12), 192 f32 each (SPEC_GOLDWORM section 6)
const D = 192;

// The shape gw_core admits (SPEC_GOLDWORM section 6: q in [1, 64], atoms in [1, 192]); outside it gw_core refuses
// with why 6, and the adapter hands it the bytes unchecked so that the refusal is the kernel's own.
const admitted = (q, atoms) => Number.isInteger(q) && Number.isInteger(atoms) && q >= 1 && q <= 64 && atoms >= 1 && atoms <= 192;

// create(opts) -> inst (README 4). Compiles and instantiates the module, writes the core at gw_core_base() and calls
// gw_core(q, atoms); a refused gw_core throws Error('refused: why <n>').
export async function create(opts) {
  const id = opts.id ?? meta.id;
  if (!IDS.has(id)) throw new Error(`kernel_host: id ${id} is not an arm of this adapter`);
  const mod = opts.wasm instanceof WebAssembly.Module ? opts.wasm : await WebAssembly.compile(opts.wasm);
  if (WebAssembly.Module.imports(mod).length !== 0) throw new Error('kernel_host: the module asks for imports');
  const instance = await WebAssembly.instantiate(mod, {});
  let x = instance.exports;
  const { q, atoms, bytes } = opts.core;
  if (!(bytes instanceof Uint8Array)) throw new Error('kernel_host: core.bytes is not a Uint8Array');
  if (admitted(q, atoms) && bytes.byteLength !== 4 * nfloats(q, atoms)) {
    throw new Error(`kernel_host: core ${opts.core.name} holds ${bytes.byteLength} bytes, not ${4 * nfloats(q, atoms)}`);
  }
  const base = x.gw_core_base();
  if (base + bytes.byteLength > x.memory.buffer.byteLength) throw new Error('kernel_host: the core runs past the module memory');
  new Uint8Array(x.memory.buffer, base, bytes.byteLength).set(bytes);
  if (x.gw_core(q, atoms) === 0) throw new Error(`refused: why ${x.gw_why()}`);

  const mem = () => x.memory.buffer; // read at each use: a view never outlives a call
  const inst = {
    id,
    info() {
      return { threads: 1, simd: false, pages: mem().byteLength / 65536,
        info_source: 'threads and simd from the build table; pages from memory.buffer.byteLength' };
    },
    reset() { x.gw_reset(); },
    step(byte) {
      const lp = x.gw_step(byte);
      if (lp === 0) return { ok: false, why: x.gw_why() };
      return { ok: true, logits: new Float32Array(mem().slice(lp, lp + LOGITS_BYTES)) };
    },
    // pass (README 4): reset, then every byte in sequence order; gw_reset before step `resetAt`; each ok step's 1,024
    // bytes copied into `out` at offset + written * 1024; a refused step is recorded with its why and writes nothing.
    pass(seq, { resetAt = null, out, offset = 0 } = {}) {
      x.gw_reset();
      const n = seq.length;
      const refused = [];
      let written = 0;
      for (let t = 0; t < n; t++) { // PLANT-P12
        if (t === resetAt) x.gw_reset(); // PLANT-P5
        const lp = x.gw_step(seq[t]);
        if (lp === 0) { refused.push({ step: t, why: x.gw_why() }); continue; }
        out.set(new Uint8Array(mem(), lp, LOGITS_BYTES), offset + written * LOGITS_BYTES);
        written++;
      }
      return { steps: n, written, refused };
    },
    first(byte) {
      x.gw_reset();
      const lp = x.gw_step(byte);
      if (lp === 0) throw new Error(`refused: why ${x.gw_why()}`);
      return new Float32Array(mem().slice(lp, lp + LOGITS_BYTES));
    },
    // states (README 4): gw_state(0 .. 12) of the last step, 13 x 192 f32; a refused gw_state throws.
    states() {
      const s = new Float32Array(STATES * D);
      for (let w = 0; w < STATES; w++) {
        const a = x.gw_state(w);
        if (a === 0) throw new Error(`refused: why ${x.gw_why()}`);
        s.set(new Float32Array(mem(), a, D), w * D);
      }
      return s;
    },
    dispose() { x = null; },
  };
  return inst;
}
