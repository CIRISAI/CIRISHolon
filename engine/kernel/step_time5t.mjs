// The clock module's tick, timed for test C8 of S5t (briefs/CLOCK.md B14).
//   node step_time5t.mjs [path/to/kernel_s5t.wasm] --p 1|2|3
//     live(p)'s law, begin and face on kernel_s5t.wasm; 10,000 ticks not timed at p = 1 and 2 and 100 at p = 3;
//     then as many timed in one call of c_tick. Microseconds a tick: the call's time over its ticks.
// The same calls as crates/holon-kernel-ref/examples/step_time5t.rs times on the referee: gate5t.mjs runs the two
// in turn, each in a process of its own.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const wasmPath = args.find((a) => !a.startsWith('--') && a.endsWith('.wasm')) ?? join(here, 'kernel_s5t.wasm');
const p = args.includes('--p') ? Number(args[args.indexOf('--p') + 1]) : 2;
if (![1, 2, 3].includes(p)) throw new Error('--p 1, 2 or 3');
const P25 = 3n ** 25n;
const C3 = [4n, P25 + 4n, 423644304721n];
const WATER = [115.0, 14.0, 6.0, 0.0375, 0.075, 273.0];
const hex = (v) => '0x' + BigInt.asUintN(64, v).toString(16).padStart(16, '0');
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasmPath)), {}).exports;
if (X.c_law(...WATER) !== 1) throw new Error('c_law refused');
const leaves = X.c_begin(C3[0], C3[1], C3[2], 11, p, 1.0 / 12.0, 0.5625, X.c_u(273.0) + 6.0);
if (leaves <= 0) throw new Error(`c_begin refused (${X.c_why()})`);
if (X.c_face(0, 1, X.c_u(263.0)) !== 0) throw new Error('c_face refused');
const N = p === 3 ? 100n : 10000n;
X.c_tick(N);
const t0 = performance.now();
const ticks = X.c_tick(N);
const ms = performance.now() - t0;
if (ticks !== 2n * N) throw new Error(`c_tick returns ${ticks}`);
const us = (ms * 1000.0) / Number(N);
console.log(`live(${p}): ${N} ticks timed after ${N} not timed, ${leaves} leaves, ${27 ** p} composites in the view`);
console.log(`digest=${hex(X.c_digest())}`);
console.log(`tick_us=${us.toFixed(4)}`);
console.log(`composite_ns=${((us * 1000.0) / (27 ** p)).toFixed(3)}`);
