// diag5.mjs: the native stack at the wasm entry, swept: each call is made from a recursion held in the interpreter
// (%NeverOptimizeFunction) at depth k = 0..47, two calls of each path at each depth. Run with --allow-natives-syntax.
import { readFileSync } from 'node:fs';
import { fixture, BEATS, HOPS_N } from './state.mjs';
const e = (await WebAssembly.instantiate(readFileSync(new URL('./build/control.wasm', import.meta.url)), {})).instance.exports;
fixture(e);
function rec(k, f) { if (k === 0) { const a = process.hrtime.bigint(); f(); return Number(process.hrtime.bigint() - a) / 1e6; } return rec(k - 1, f) + 0; }
%NeverOptimizeFunction(rec);
const fd = () => e.fd_beat(BEATS), rd = () => e.rd_hop(HOPS_N);
for (let w = 0; w < 3; w++) { fd(); rd(); }
const K = +(process.argv[2] ?? 48), row = [];
for (let k = 0; k < K; k++) { const a = Math.min(rec(k, fd), rec(k, fd)), b = Math.min(rec(k, rd), rec(k, rd)); row.push(`${k}:${a.toFixed(0)}/${b.toFixed(0)}`); }
console.log(row.join(' '));
