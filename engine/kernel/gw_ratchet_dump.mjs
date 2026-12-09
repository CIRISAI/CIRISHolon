// Lane GW, producer R-W (SPEC_GOLDWORM section 9): RATCHET's trace engine built --target wasm32-unknown-unknown --lib from
// `git archive` of d60123e7, run through RATCHET's own exports (core_buf, init, reset, step). Writes every step's 256 logits,
// little-endian f32, the same file R-N, H-R, H-W, H-S and H-G write. Host arithmetic: none on a logit.
//   node gw_ratchet_dump.mjs <trace_engine.wasm> <core.f32> <q> <atoms> <out.f32> <op> ...
// where each <op> is `<bytes file>:<n>` (step on the file's first n bytes) or `reset` (RATCHET's reset export).
import fs from "fs";
const [wasmPath, corePath, q, atoms, outPath, ...ops] = process.argv.slice(2);
if (!ops.length) { console.error("usage: gw_ratchet_dump.mjs <wasm> <core> <q> <atoms> <out> <op> ..."); process.exit(2); }
const { instance } = await WebAssembly.instantiate(fs.readFileSync(wasmPath), {});
const ex = instance.exports;
const core = new Float32Array(fs.readFileSync(corePath).buffer.slice(0));
const p = ex.core_buf(core.length);
new Float32Array(ex.memory.buffer, p, core.length).set(core);
ex.init(+q, +atoms);
const chunks = [];
let steps = 0;
for (const op of ops) {
  if (op === "reset") { ex.reset(); continue; }
  const i = op.lastIndexOf(":");
  const text = fs.readFileSync(op.slice(0, i)), n = +op.slice(i + 1);
  if (!(n >= 1 && n <= text.length)) { console.error(`bad op ${op}`); process.exit(2); }
  for (let t = 0; t < n; t++) {
    const lp = ex.step(text[t]);
    chunks.push(Buffer.from(new Uint8Array(ex.memory.buffer, lp, 1024)));
    steps++;
  }
}
fs.writeFileSync(outPath, Buffer.concat(chunks));
console.log(JSON.stringify({ producer: "R-W", out: outPath, steps, bytes: steps * 1024 }));
