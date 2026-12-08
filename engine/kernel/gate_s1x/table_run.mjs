// SPEC_S1X XG3(1): the kernel answers the moved host's requests. Reads `<table>.missing` (lines `fn in0 .. in15 | lams ..`, hex bits, as
// drift1x --backend table:<table> writes them), runs every record on the kernel (WebAssembly; records grouped by their LAMS, at most
// 1,024 a call) and appends `fn in0 .. in15 | lams .. | out0 .. out47` to `<table>`. The host is then run again on the larger table,
// until it asks for nothing.
// usage: node gate_s1x/table_run.mjs <table> [kernel.wasm]
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const table = resolve(process.argv[2]);
const wasm = process.argv[3] || join(here, '..', 'kernel.wasm');
const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasm)), {}).exports;
const HEADX = 0x1F30000, LAMS = HEADX + 0x1000, MIO = HEADX + 0x10000;
const miss = table + '.missing';
if (!existsSync(miss)) { console.log('table_run: no requests'); process.exit(0); }
const lines = readFileSync(miss, 'utf8').split('\n').filter(Boolean);
const groups = new Map();
for (const l of lines) {
  const [head, lams] = l.split('|');
  const key = lams.trim();
  if (!groups.has(key)) groups.set(key, []);
  const h = head.trim().split(/\s+/);
  groups.get(key).push({ f: Number(h[0]), inp: h.slice(1).map((x) => BigInt('0x' + x)), line: head.trim() + ' | ' + key });
}
K.sx_init();
let n = 0, refused = 0;
const hex = (b) => b.toString(16);
for (const [key, recs] of groups) {
  const lams = key === '' ? [] : key.split(/\s+/).map((x) => BigInt('0x' + x));
  let d = new DataView(K.memory.buffer);
  lams.forEach((b, i) => d.setBigUint64(LAMS + 8 * i, b, true));
  if (K.sxm_lams(lams.length) !== 1) throw new Error('LAMS refused');
  // by function, 1,024 at a time
  const byF = new Map();
  for (const r of recs) { if (!byF.has(r.f)) byF.set(r.f, []); byF.get(r.f).push(r); }
  let out = '';
  for (const [f, rs] of byF) {
    for (let i = 0; i < rs.length; i += 1024) {
      const chunk = rs.slice(i, i + 1024);
      d = new DataView(K.memory.buffer);
      chunk.forEach((r, j) => r.inp.forEach((b, q) => d.setBigUint64(MIO + 512 * j + 8 * q, b, true)));
      K.sxm_batch(f, chunk.length);
      d = new DataView(K.memory.buffer);
      chunk.forEach((r, j) => {
        const o = Array.from({ length: 48 }, (_, q) => d.getBigUint64(MIO + 512 * j + 128 + 8 * q, true));
        if (o[47] !== 0n) refused++;
        let last = 47; while (last > 0 && o[last] === 0n) last--; // trailing +0 outputs are left out; the loader puts them back
        out += r.line + ' | ' + o.slice(0, last + 1).map(hex).join(' ') + '\n';
        n++;
      });
      if (out.length > 50e6) { appendFileSync(table, out); out = ''; }
    }
  }
  appendFileSync(table, out);
}
console.log(`table_run: ${n} records in ${groups.size} LAMS groups answered by the kernel (${refused} refused); appended to ${table}`);
