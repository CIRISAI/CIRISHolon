// SPEC_S1X XG5, reported beside: one WebAssembly thread on fn 10 (the pinned schedule, the workload's first momenta), beats a second.
// usage: node gate_s1x/xg5_wasm.mjs <workload.txt> [kernel.wasm]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const lines = readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean);
const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(process.argv[3] || join(here, '..', 'kernel.wasm'))), {}).exports;
const HEADX = 0x1F30000, LAMS = HEADX + 0x1000, MIO = HEADX + 0x10000;
const lams = lines[0].split(' ').map((x) => BigInt('0x' + x));
K.sx_init();
let d = new DataView(K.memory.buffer);
lams.forEach((b, i) => d.setBigUint64(LAMS + 8 * i, b, true));
K.sxm_lams(lams.length);
const n = 64;
const f64 = (b) => { const v = new DataView(new ArrayBuffer(8)); v.setBigUint64(0, b, true); return v.getFloat64(0, true); };
for (let i = 0; i < n; i++) {
  const k = lines[1 + i].split(' ').map((x) => f64(BigInt('0x' + x)));
  const r = [k[0], k[1], k[2], 1, 2, 0, f64(lams[0]), f64(lams[0]), 0, lams.length, 0, 0, 0, 0, 0, 0];
  r.forEach((x, q) => d.setFloat64(MIO + 512 * i + 8 * q, x, true));
}
const t0 = process.hrtime.bigint(); let passes = 0;
do { K.sxm_batch(10, n); passes++; } while (Number(process.hrtime.bigint() - t0) / 1e9 < 10);
const secs = Number(process.hrtime.bigint() - t0) / 1e9;
console.log(`XG5 wasm fn 10 records ${n} passes ${passes} seconds ${secs.toFixed(3)} beats_per_second ${(passes * n * lams.length / secs).toExponential(6)}`);
