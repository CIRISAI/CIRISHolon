// wasm_bench_worker.mjs -- one worker thread of the WebAssembly side of the throughput measurement (SPEC_WGSL.md
// section 5, measured beside the gates, deciding nothing): instantiate the gate build, evaluate a slice of records.
import { parentPort, workerData } from 'node:worker_threads';
import { readFileSync } from 'node:fs';
const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(workerData.wasm)), {}).exports;
parentPort.on('message', ({ fn, sab, start, end }) => {
  const a = new Float64Array(sab); const f = K[fn]; let s = 0;
  const t0 = performance.now();
  for (let i = start; i < end; i++) { try { s += fn === 'g_div' ? f(a[2 * i], a[2 * i + 1]) : f(a[2 * i]); } catch { s += 1; } }
  parentPort.postMessage({ ms: performance.now() - t0, s });
});
