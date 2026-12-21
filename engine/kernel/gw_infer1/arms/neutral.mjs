// arms/neutral.mjs (U): the neutral add-and-xor module (stake section 18 item 2; README 1 and 4), development only.
// Its 120 bytes are held here as hex (the text form: `run(n)` loops i from 0 to n - 1 with a = (a + i) ^ 0x5bd1e995
// from a = 0x9E3779B9, and returns a); their sha256 is checked when this module loads, against the digest the guard
// admits (lib/guard.mjs, NEUTRAL). A pure ES module: no fetch, no file, no `node:` import.

import { sha256hex } from '../lib/sha.mjs';

export const SHA256 = 'ecee0f4205f57c89524d6df98382345e3ab876ea1778f70ab913a624b92e7cbe';
const HEX = '0061736d0100000001060160017f017f030201000707010372756e00000a34013201027f41b9f3ddf179210202400340200120004f0d0120'
  + '0220016a4195d3c7de05732102200141016a21010c000b0b20020b0023046e616d65020c01000300016e010169020161030e0100020004646f'
  + '6e650103746f70';
const BYTES = Uint8Array.from(HEX.match(/../g), (h) => parseInt(h, 16));
if (BYTES.length !== 120 || (await sha256hex(BYTES)) !== SHA256) throw new Error('neutral: the held bytes are not the neutral module');

// README 4: `pass(seq, {out})` calls run(200000000) once.
const N = 200000000;

export const meta = Object.freeze({ id: 'NEUTRAL', klass: 'bit', regimes: Object.freeze(['pass']), refuses: false });

// wasmBytes() -> a copy of the module's bytes, for the host's guard call and digest.
export const wasmBytes = () => BYTES.slice();

// create(opts) -> inst. The module is its own held bytes; `opts.wasm`, when the host passes it, must be those bytes.
export async function create(opts = {}) {
  if (opts.id != null && opts.id !== meta.id) throw new Error(`neutral: id ${opts.id} is not NEUTRAL`);
  if (opts.wasm instanceof Uint8Array) {
    if (opts.wasm.length !== BYTES.length || opts.wasm.some((b, i) => b !== BYTES[i])) throw new Error('neutral: opts.wasm is not the neutral module');
  } else if (opts.wasm != null && !(opts.wasm instanceof WebAssembly.Module)) {
    throw new Error('neutral: opts.wasm is neither bytes nor a module');
  }
  const mod = opts.wasm instanceof WebAssembly.Module ? opts.wasm : await WebAssembly.compile(BYTES);
  const instance = await WebAssembly.instantiate(mod, {});
  let x = instance.exports;
  return {
    id: meta.id,
    // README 4: 1, false, pages of its memory (the module has none: 0).
    info() { return { threads: 1, simd: false, pages: 0, info_source: 'the module declares no memory' }; },
    reset() {},
    step() { throw new Error('neutral: the neutral module has no step'); },
    // pass: one call of run(N), its i32 result's 4 bytes written little-endian into out at offset. The record says one
    // step and one written result (README 4 fixes the shape {steps, written, refused}, not these counts).
    pass(seq, { out, offset = 0 } = {}) {
      const r = x.run(N);
      new DataView(out.buffer, out.byteOffset + offset, 4).setInt32(0, r, true);
      return { steps: 1, written: 1, refused: [] };
    },
    first() { throw new Error('neutral: the neutral module has no first'); },
    states() { throw new Error('neutral: the neutral module has no states'); },
    dispose() { x = null; },
  };
}
