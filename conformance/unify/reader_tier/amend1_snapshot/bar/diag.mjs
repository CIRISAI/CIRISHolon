// diag.mjs: every call's time in one fresh process: five fd_beat(20), five rd_hop(300), eight interleaved pairs,
// then five and five again; to see whether a slow state of one path persists within a process.
import { readFileSync } from 'node:fs';
import { fixture, BEATS, HOPS_N } from './state.mjs';
const which = process.argv[2] ?? 'control';
const e = (await WebAssembly.instantiate(readFileSync(new URL(`./build/${which}.wasm`, import.meta.url)), {})).instance.exports;
fixture(e);
const now = () => process.hrtime.bigint(), t = (f) => { const a = now(); f(); return Number(now() - a) / 1e6; };
const F = () => t(() => e.fd_beat(BEATS)), R = () => t(() => e.rd_hop(HOPS_N));
const blk = (f) => Array.from({ length: 5 }, f).map((x) => x.toFixed(0)).join(' ');
const a = blk(F), b = blk(R);
const p = []; for (let i = 0; i < 8; i++) { if (i % 2 === 0) { const x = F(), y = R(); p.push(`${x.toFixed(0)}/${y.toFixed(0)}`); } else { const y = R(), x = F(); p.push(`${x.toFixed(0)}/${y.toFixed(0)}`); } }
const c = blk(F), d = blk(R);
console.log(`${which}: fd ${a} | rd ${b} || pairs ${p.join(' ')} || fd ${c} | rd ${d}`);
