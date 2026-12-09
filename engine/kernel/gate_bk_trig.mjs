// Gate of the shared trig fragment (b4/00_trig.wat = b5/00_trig.wat) against its twin bk_trig.rs, bit for bit.
// Usage: node engine/kernel/gate_bk_trig.mjs <pins_bk_trig.json> <tier.wasm>
import { readFileSync } from 'node:fs';
const pins = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const mod = new WebAssembly.Module(readFileSync(process.argv[3]));
const nImp = WebAssembly.Module.imports(mod).length;
const X = (await WebAssembly.instantiate(mod, {})).exports;
const M64 = (1n << 64n) - 1n;
const f64b = new Float64Array(1), u64b = new BigUint64Array(f64b.buffer);
const bits = (v) => { f64b[0] = v; return u64b[0]; };
let s = 0x42342026n;
const next = () => { s = (s * 6364136223846793005n + 1442695040888963407n) & M64; return Number(s >> 11n) / 9007199254740992; };
function script(f, arg) {
  s = 0x42342026n;
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < 4096; i++) {
    const x = arg(next());
    for (const v of f(x)) {
      let b = bits(v);
      for (let k = 0; k < 8; k++) { h = ((h ^ (b & 0xffn)) * 0x100000001b3n) & M64; b >>= 8n; }
    }
  }
  return h.toString(16).padStart(16, '0');
}
const got = {
  sincos: script((x) => [X.bk_sin(x), X.bk_cos(x)], (g) => (g - 0.5) * 900),
  atan: script((x) => [X.bk_atan(x)], (g) => (g - 0.5) * 40),
  acos: script((x) => [X.bk_acos(x)], (g) => 2 * g - 1),
  exp: script((x) => [X.bk_exp(x)], (g) => (g - 0.5) * 60),
  log2: script((x) => [X.bk_log2(x)], (g) => g * g * g * 4 + 1e-300),
};
let bad = nImp === 0 ? 0 : 1;
console.log(`imports=${nImp}`);
for (const k of Object.keys(pins)) {
  const ok = got[k] === pins[k];
  if (!ok) bad++;
  console.log(`${k.padEnd(7)} wasm=${got[k]} ref=${pins[k]} ${ok ? 'EXACT' : 'DIFF'}`);
}
console.log(bad ? `RED (${bad})` : 'GREEN');
process.exit(bad ? 1 : 0);
