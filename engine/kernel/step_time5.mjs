// The kernel's step on the banked slab, timed alone in its process (reported, gating nothing): scene 1 with the bath
// off, 400 steps, then 16 batches of 200 steps of m_advance; the least and the median batch in microseconds a step.
// The same form as crates/holon-kernel-ref/examples/step_time5.rs, which times WaterMd on the same run: run the two
// one after the other to read the kernel beside its original on the same machine in the same minute.
// usage: node step_time5.mjs [path/to/kernel_s5.wasm]   (from engine/kernel; reads ./pins5.json for fnv1)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(here, 'kernel_s5.wasm');
const fnv1 = BigInt(JSON.parse(readFileSync(join(here, 'pins5.json'), 'utf8')).const5.fnv1);
const WARM = 400, BATCH = 200, BATCHES = 16;
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasmPath)), {}).exports;
X.m_boot();
if (X.m_init(1, BigInt.asIntN(64, fnv1)) !== 1) throw new Error('m_init(1, fnv1) refused');
X.m_set_bath(0, 300.0, 0.5);
X.m_advance(WARM);
const us = [];
for (let b = 0; b < BATCHES; b++) {
  const t0 = performance.now();
  X.m_advance(BATCH);
  us.push(((performance.now() - t0) * 1000) / BATCH);
}
us.sort((a, b) => a - b);
const median = (us[BATCHES / 2 - 1] + us[BATCHES / 2]) / 2;
console.log(`kernel us_per_step, m_advance on scene 1 with the bath off, ${BATCHES} batches of ${BATCH} steps after ${WARM} steps: min ${us[0].toFixed(1)} median ${median.toFixed(1)}; state digest 0x${BigInt.asUintN(64, X.m_state_digest()).toString(16).padStart(16, '0')}`);
