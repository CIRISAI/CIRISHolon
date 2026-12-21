// diag2.mjs: in one fresh process, 24 rounds of three calls in rotating order: fd_beat(20) (the family's field),
// rd_hop(300) (the reader's tier 0), and the same beat by bare rd_shift and rd_encounter calls (the reader's
// tier 0, through the family's $shift and $fd_encounter like fd_beat); flags any call above 1.3 times its median.
import { readFileSync } from 'node:fs';
import { fixture, BEATS, HOPS_N, SCHEDULE } from './state.mjs';
import { HOPS, hit } from './count.mjs';
const e = (await WebAssembly.instantiate(readFileSync(new URL('./build/control.wasm', import.meta.url)), {})).instance.exports;
fixture(e);
const now = () => process.hrtime.bigint(), t = (f) => { const a = now(); f(); return Number(now() - a) / 1e6; };
const bare = () => { for (let b = 0; b < BEATS; b++) for (let h = 0; h < 15; h++) { e.rd_shift(0, HOPS[h][0], HOPS[h][1], 0); if (hit(SCHEDULE, h)) e.rd_encounter(0, 0); } };
const C = { fd: () => e.fd_beat(BEATS), rd: () => e.rd_hop(HOPS_N), bare };
const keys = ['fd', 'rd', 'bare'], T = { fd: [], rd: [], bare: [] }, seq = [];
for (let i = 0; i < 24; i++) for (let j = 0; j < 3; j++) { const k = keys[(i + j) % 3]; const x = t(C[k]); T[k].push(x); seq.push([i, k, x]); }
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[(s.length - 1) >> 1]; };
const M = Object.fromEntries(keys.map((k) => [k, med(T[k])]));
const flags = seq.filter(([, k, x]) => x > 1.3 * M[k]).map(([i, k, x]) => `${i}:${k} ${x.toFixed(0)}`);
console.log(`medians fd ${M.fd.toFixed(1)} rd ${M.rd.toFixed(1)} bare ${M.bare.toFixed(1)}; slow calls: ${flags.join(', ') || 'none'}`);
