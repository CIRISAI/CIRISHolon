// diag6.mjs: find a depth of the interpreter-held recursion at which one path runs slow, then read G-RD12 there two ways:
// nine pairs all at that depth (a fixed call site), and nine pairs at that depth and the eight above it (one pair a depth).
// Run with --allow-natives-syntax.
import { readFileSync } from 'node:fs';
import { fixture, BEATS, HOPS_N } from './state.mjs';
const e = (await WebAssembly.instantiate(readFileSync(new URL(`./build/${process.argv[2] ?? 'control'}.wasm`, import.meta.url)), {})).instance.exports;
fixture(e);
function rec(k, f) { if (k === 0) { const a = process.hrtime.bigint(); f(); return Number(process.hrtime.bigint() - a) / 1e6; } return rec(k - 1, f) + 0; }
%NeverOptimizeFunction(rec);
const fd = () => e.fd_beat(BEATS), rd = () => e.rd_hop(HOPS_N);
for (let w = 0; w < 3; w++) { fd(); rd(); }
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[(s.length - 1) >> 1]; };
const K = 64, F = [], R = [];
for (let k = 0; k < K; k++) { F.push(Math.min(rec(k, fd), rec(k, fd))); R.push(Math.min(rec(k, rd), rec(k, rd))); }
const mf = med(F), mr = med(R);
const bad = []; for (let k = 0; k < K; k++) { if (F[k] > 1.3 * mf) bad.push([k, 'fd', F[k]]); if (R[k] > 1.3 * mr) bad.push([k, 'rd', R[k]]); }
console.log(`sweep 0..${K - 1}: medians fd ${mf.toFixed(0)} rd ${mr.toFixed(0)}; slow: ${bad.map(([k, p, x]) => `${k}:${p} ${x.toFixed(0)}`).join(', ') || 'none'}`);
if (!bad.length) process.exit(0);
const kb = bad[0][0];
const pairsAt = (depths) => depths.map((k, i) => { let a, b; if (i % 2 === 0) { a = rec(k, fd); b = rec(k, rd); } else { b = rec(k, rd); a = rec(k, fd); } return b / a; });
const fixed = pairsAt(Array(9).fill(kb)), stepped = pairsAt(Array.from({ length: 9 }, (_, i) => kb + i));
console.log(`  at depth ${kb}: nine pairs there read ${med(fixed).toFixed(3)} (${fixed.map((x) => x.toFixed(2)).join(' ')}); nine pairs at depths ${kb} to ${kb + 8} read ${med(stepped).toFixed(3)} (${stepped.map((x) => x.toFixed(2)).join(' ')})`);
