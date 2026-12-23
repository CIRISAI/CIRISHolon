// diag8.mjs: map of slow stack offsets within one process. Each call runs below k extra pushed arguments
// (8k bytes deeper); k = 0, 2, 4, ..., 510 covers one 4096-byte period in 16-byte steps; two passes.
// Usage: node diag8.mjs [control|plant] [passes=2]
import { readFileSync } from 'node:fs';
const { fixture, BEATS, HOPS_N } = await import('./state.mjs');
const tag = process.argv[2] ?? 'control', passes = Number(process.argv[3] ?? 2);
const e = (await WebAssembly.instantiate(readFileSync(new URL(`./build/${tag}.wasm`, import.meta.url)), {})).instance.exports;
fixture(e);
function under(f) { const a = process.hrtime.bigint(); f(); return Number(process.hrtime.bigint() - a) / 1e6; }
const at = (k, f) => Reflect.apply(under, null, [f, ...new Array(k).fill(0)]);
const fd = () => e.fd_beat(BEATS), rd = () => e.rd_hop(HOPS_N);
at(0, fd); at(0, rd);
const K = 256, F = Array.from({ length: passes }, () => []), R = Array.from({ length: passes }, () => []);
for (let p = 0; p < passes; p++) for (let j = 0; j < K; j++) { F[p].push(at(2 * j, fd)); R[p].push(at(2 * j, rd)); }
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[(s.length - 1) >> 1]; };
const mf = med(F.flat()), mr = med(R.flat());
const slowAll = (T, m) => [...Array(K).keys()].filter((j) => T.every((row) => row[j] > 1.3 * m));
const slowAny = (T, m) => [...Array(K).keys()].filter((j) => T.some((row) => row[j] > 1.3 * m));
const fmt = (js, T) => js.map((j) => `${16 * j}:${T.map((row) => row[j].toFixed(0)).join('/')}`).join(' ');
const sf = slowAll(F, mf), sr = slowAll(R, mr);
console.log(`${tag}: medians fd ${mf.toFixed(1)} ms, rd ${mr.toFixed(1)} ms; offsets slow in every pass: fd ${sf.length}/${K}, rd ${sr.length}/${K}; slow in some pass: fd ${slowAny(F, mf).length}, rd ${slowAny(R, mr).length}`);
console.log(`  fd slow (bytes below:ms per pass): ${fmt(sf, F) || 'none'}`);
console.log(`  rd slow (bytes below:ms per pass): ${fmt(sr, R) || 'none'}`);
