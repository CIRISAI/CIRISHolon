// The reference's digests: every script of the brief run on the whole-number reference with the kernel's own reader.
//   node ref5f.mjs                     runs every script it stands for and writes engine/kernel/ref5f.json
//   node ref5f.mjs <script> ...        prints one JSON line a script: { name, records: [[label, digest, ticks], ...] }
// It stands for every script whose stores stay under 2^53: all but off5 and clip5.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { FlowModel } from './flow_model.mjs';
import { wasmReader } from './reader_wasm.mjs';
import { SCRIPTS, SHORT, SCENES, run } from '../../../../../../../engine/kernel/scripts5f.mjs';
import { refuse } from '../../../../../../../engine/kernel/refuse5f.mjs';
const hex = (d) => d.toString(16).padStart(16, '0');
const OUT = fileURLToPath(new URL('../../../../../../../engine/kernel/ref5f.json', import.meta.url));
const WHAT = "The digests of brief 4's reference (engine/kernel/briefs/FLOW.md, B15) at every record: [label, f_digest, ticks]. Written by ref5f.mjs on the phases module's own reader.";
const one = async (name) => {
  const ph = await wasmReader(); const records = [];
  if (name === 'refuse') { const K = new FlowModel(ph, false); refuse(K, () => { K.booted = true; }, (label) => records.push([label, hex(K.f_digest()), Number(K.f_count(0))])); }
  else { const K = new FlowModel(ph); run(K, SCRIPTS[name], (label) => records.push([label, hex(K.f_digest()), Number(K.f_count(0))])); }
  return records;
};
const args = process.argv.slice(2);
if (args.length) { for (const name of args) console.log(JSON.stringify({ name, records: await one(name) })); process.exit(0); }
const names = [...SHORT.filter((n) => n !== 'off5' && n !== 'clip5'), 'refuse', ...SCENES];
const lines = ['{', '"what":' + JSON.stringify(WHAT) + ',', '"scripts":{'];
for (let i = 0; i < names.length; i++) {
  const t0 = performance.now(), records = await one(names[i]);
  lines.push(JSON.stringify(names[i]) + ':[', records.map((r) => JSON.stringify(r)).join(',\n'), ']' + (i < names.length - 1 ? ',' : ''));
  console.log(`${names[i]}: ${records.length} records, ${((performance.now() - t0) / 1e3).toFixed(1)} s`);
}
lines.push('}', '}');
fs.writeFileSync(OUT, lines.join('\n') + '\n');
console.log(`ref5f.mjs: wrote engine/kernel/ref5f.json, ${names.length} scripts`);
process.exit(0);
