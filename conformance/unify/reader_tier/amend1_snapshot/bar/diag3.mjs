// diag3.mjs: the same call made through 0 to 5 extra JavaScript frames, three times each, in one process;
// if the time follows the depth's parity, the native stack's alignment at the wasm entry sets it.
import { readFileSync } from 'node:fs';
import { fixture, BEATS, HOPS_N } from './state.mjs';
const e = (await WebAssembly.instantiate(readFileSync(new URL('./build/control.wasm', import.meta.url)), {})).instance.exports;
fixture(e);
const now = () => process.hrtime.bigint();
function d0(f) { const a = now(); f(); return Number(now() - a) / 1e6; }
function d1(f) { return d0(f) + 0; }
function d2(f) { return d1(f) + 0; }
function d3(f) { return d2(f) + 0; }
function d4(f) { return d3(f) + 0; }
function d5(f) { return d4(f) + 0; }
const D = [d0, d1, d2, d3, d4, d5];
const fd = () => e.fd_beat(BEATS), rd = () => e.rd_hop(HOPS_N);
for (let w = 0; w < 2; w++) { fd(); rd(); }
const row = (name, f) => console.log(`${name}: ` + D.map((d, k) => `depth ${k}: ${[0, 1, 2].map(() => d(f).toFixed(0)).join(' ')}`).join(' | '));
row('fd_beat(20)', fd); row('rd_hop(300) ', rd); row('fd_beat(20)', fd); row('rd_hop(300) ', rd);
