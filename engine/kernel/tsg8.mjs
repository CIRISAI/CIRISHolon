// SPEC_TS TSG8, the kernel's half (reported, decides nothing): ts_sector kind 0 ER on the capacity table (cap_tau384), one
// thread, at the same off-grid point as tsg8_ref; nanoseconds per frame-step, best of `reps` after one warm-up.
// usage: node tsg8.mjs <tables_dir> [reps] [kernel.wasm]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const [tdir, repsS, wasm] = process.argv.slice(2);
const reps = Number(repsS || 20);
const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasm || join(here, 'kernel.wasm'))), {}).exports;
const buf = readFileSync(join(tdir, 'cap_tau384.bin'));
const dv = new DataView(buf.buffer, buf.byteOffset);
const m = Number(dv.getBigUint64(0, true)), dec = dv.getFloat64(8, true), b = buf.subarray(16);
const U = new Uint8Array(K.memory.buffer);
U.set(b.subarray(0, 8 * m), K.ts_base(1)); U.set(b.subarray(8 * m, 16 * m), K.ts_base(2)); U.set(b.subarray(16 * m, 24 * m), K.ts_base(3));
K.ts_init();
if (K.ts_frames(m, dec) !== 1 || K.ts_params(0.4, 1.3, 0, 0, 1, 1) !== 1) throw new Error('refused');
let sink = K.ts_sector(2), best = Infinity;
for (let i = 0; i < reps; i++) { const t0 = process.hrtime.bigint(); sink += K.ts_sector(2); best = Math.min(best, Number(process.hrtime.bigint() - t0) / 1e9); }
console.log(`TSG8 kernel: ts_sector kind 0 ER on cap_tau384 (m = ${m}), best of ${reps}: ${(best * 1e3).toFixed(3)} ms, ${(best * 1e9 / m).toFixed(2)} ns per frame-step (sink ${sink})`);
