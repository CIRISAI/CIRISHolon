// SPEC_S1X amendment 8 XW7 (reported, decides nothing): the kernel's sxw_net on the capacity table cap_t256 (460,800 frames, two
// sectors per net), one thread, at an off-grid point, ns per frame-step (best of 10 after one warm-up).
// usage: node gate_w/xw7.mjs <tables_dir>
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(join(here, '..', 'kernel.wasm'))), {}).exports;
const buf = readFileSync(join(process.argv[2], 'cap_t256.bin'));
const m = Number(buf.readBigUInt64LE(0));
const u8 = new Uint8Array(K.memory.buffer), b = K.sxw_base(10);
u8.set(buf.subarray(16, 16 + 8 * m), b); u8.set(buf.subarray(16 + 8 * m, 16 + 16 * m), b + 0x400000); u8.set(buf.subarray(16 + 16 * m, 16 + 24 * m), b + 0x800000);
K.sxw_frames(0, m, buf.readDoubleLE(8), 256);
let best = Infinity, v = 0;
for (let r = 0; r < 11; r++) { const t0 = process.hrtime.bigint(); v = K.sxw_net(0, 0.4, 1.3); const dt = Number(process.hrtime.bigint() - t0); if (r > 0) best = Math.min(best, dt); }
console.log(`XW7 kernel: sxw_net on cap_t256 (m = ${m}, 2 sectors): ${(best / 1e6).toFixed(3)} ms, ${(best / (2 * m)).toFixed(2)} ns per frame-step (net ${v})`);
