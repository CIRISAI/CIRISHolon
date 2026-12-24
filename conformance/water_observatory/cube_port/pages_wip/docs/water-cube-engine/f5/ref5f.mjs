// The reference's digests: every script of the brief run on the whole-number reference with the kernel's own reader.
//   node ref5f.mjs <script> ...        prints one JSON line a script: { name, records: [[label, digest, ticks], ...] }
import { FlowModel } from './flow_model.mjs';
import { wasmReader } from './reader_wasm.mjs';
import { SCRIPTS, run } from './scripts5f.mjs';
import { refuse } from './refuse5f.mjs';
const hex = (d) => d.toString(16).padStart(16, '0');
for (const name of process.argv.slice(2)) {
  const ph = await wasmReader(); const records = [];
  if (name === 'refuse') { const K = new FlowModel(ph, false); refuse(K, () => { K.booted = true; }, (label) => records.push([label, hex(K.f_digest()), Number(K.f_count(0))])); }
  else { const K = new FlowModel(ph); run(K, SCRIPTS[name], (label) => records.push([label, hex(K.f_digest()), Number(K.f_count(0))])); }
  console.log(JSON.stringify({ name, records }));
}
process.exit(0);
