// The kernel's own reader of the phases (kernel_s5p.wasm) behind the model's interface.
import fs from 'node:fs';
import { SHEET, WASM } from './paths.mjs';
export async function wasmReader(wasm = WASM, sheet = SHEET) {
  const { instance } = await WebAssembly.instantiate(fs.readFileSync(wasm), {}); const x = instance.exports;
  const bytes = fs.readFileSync(sheet); new Uint8Array(x.memory.buffer).set(bytes, x.p_base());
  const q = x.p_boot(bytes.length); if (q < 0) throw new Error('the sheet is refused: ' + x.p_why());
  const PH5 = 0x23B0000, dv = new DataView(x.memory.buffer), nn = x.p_nn(), ne = x.p_ne(), el = 16 + 32 * nn;
  const EA = new Int8Array(ne), EB = new Int8Array(ne), EC = new Int8Array(ne);
  for (let e = 0; e < ne; e++) { EA[e] = bytes.readInt8(el + 36 * e + 17); EB[e] = bytes.readInt8(el + 36 * e + 18); EC[e] = bytes.readInt8(el + 36 * e + 19); }
  return { OUT: new Float64Array(x.memory.buffer, PH5 + 152, 14), EA, EB, EC, x,
    get tph() { return dv.getFloat64(PH5 + 24, true); },
    vu: (v, u, h) => x.p_vu(v, u, h), ph: (p, h, hint) => x.p_ph(p, h, hint), tp: (T, p) => x.p_tp(T, p), lens: (p, m) => x.p_lens(p, m), c2: () => x.p_c2() };
}
