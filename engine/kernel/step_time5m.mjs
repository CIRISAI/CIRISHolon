// The mesh module's step in mesh6(1), timed for gate L10 of S5m (SCAFFOLD.md section 15.7; SPEC_S5 Amendment 24):
// mesh6(1)'s calls on kernel_s5m.wasm through frame 48; the m_frame(1) of each of frames 17 to 48 is timed alone
// (32 frames of 8 steps, 256 steps) and the frame's m_drain is not; milliseconds a step, the 32 times summed.
// The same steps as crates/holon-kernel-ref/examples/step_time5m.rs times on WaterMd: gate5m.mjs runs the two in
// turn, each in a process of its own.
// usage: node step_time5m.mjs [path/to/kernel_s5m.wasm]   (from engine/kernel; reads ./pins5.json for fnv1 and,
//        where it is, ./pins5m.json for the state digest after frame 48)
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(here, 'kernel_s5m.wasm');
const fnv1 = BigInt(JSON.parse(readFileSync(join(here, 'pins5.json'), 'utf8')).const5.fnv1);
const R5 = 0x1E90000, FIRST = 17, LAST = 48;
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasmPath)), {}).exports;
const d = new DataView(X.memory.buffer);
X.m_boot();
if (X.m_init_m(6, BigInt.asIntN(64, fnv1)) !== 1) throw new Error('m_init_m(6, fnv1) refused');
X.m_set_rule(3);
const side = X.m_side(), n = X.m_n(), s = side / 3.0;
X.m_set_guard(side / 9.0);
let cz = 0.0;
for (let i = 0; i < n; i++) cz = cz + d.getFloat64(R5 + 72 * i + 16, true);
cz = cz / n;
X.m_set_frame(1.5 * s, 1.5 * s, cz, 0.25 * s);
let ms = 0.0;
const each = [];
for (let h = 1; h <= LAST; h++) {
  const t0 = performance.now();
  X.m_frame(1);
  const t = performance.now() - t0;
  if (h >= FIRST) { ms += t; each.push(t / 8); }
  X.m_drain();
}
const digest = '0x' + BigInt.asUintN(64, X.m_state_digest()).toString(16).padStart(16, '0');
let tie = '';
if (existsSync(join(here, 'pins5m.json'))) {
  const pin = JSON.parse(readFileSync(join(here, 'pins5m.json'), 'utf8')).mesh6[0].frames.state[LAST - 1];
  tie = pin.toLowerCase() === digest ? ', the pin\'s' : `, NOT the pin's ${pin}`;
}
each.sort((a, b) => a - b);
console.log(`kernel ms_per_step=${(ms / (8 * (LAST - FIRST + 1))).toFixed(4)} of mesh6(1) on ${n} molecules over frames ${FIRST} to ${LAST} (${8 * (LAST - FIRST + 1)} steps; a frame's least ${each[0].toFixed(4)} and most ${each[each.length - 1].toFixed(4)}); state digest after frame ${LAST} ${digest}${tie}`);
