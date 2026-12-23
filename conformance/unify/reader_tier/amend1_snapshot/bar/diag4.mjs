// diag4.mjs: rounds of (fd_beat(20), rd_hop(300), the bare beat) until rd_hop runs above 1.4 times fd_beat on three
// rounds in a row (at most 30 rounds); then probes what clears it: the same instance again, a fresh instance of the
// same compiled module, a fresh compile of the same bytes.
import { readFileSync } from 'node:fs';
import { fixture, BEATS, HOPS_N, SCHEDULE } from './state.mjs';
import { HOPS, hit } from './count.mjs';
const bytes = readFileSync(new URL('./build/control.wasm', import.meta.url));
const mod = await WebAssembly.compile(bytes);
const mk = async (m) => { const e = (await WebAssembly.instantiate(m, {})).exports ?? (await WebAssembly.instantiate(m, {})).instance.exports; fixture(e); return e; };
const inst = async (m) => { const i = await WebAssembly.instantiate(m, {}); const e = i.exports ?? i.instance.exports; fixture(e); return e; };
const now = () => process.hrtime.bigint(), t = (f) => { const a = now(); f(); return Number(now() - a) / 1e6; };
const probe = (e) => { const bare = () => { for (let b = 0; b < BEATS; b++) for (let h = 0; h < 15; h++) { e.rd_shift(0, HOPS[h][0], HOPS[h][1], 0); if (hit(SCHEDULE, h)) e.rd_encounter(0, 0); } }; return [t(() => e.fd_beat(BEATS)), t(() => e.rd_hop(HOPS_N)), t(bare)]; };
const f3 = (a) => a.map((x) => x.toFixed(0)).join('/');
let e = await inst(mod), run = 0, caught = false; const log = [];
for (let r = 0; r < 30; r++) { const p = probe(e); log.push(f3(p)); run = p[1] > 1.4 * p[0] ? run + 1 : 0; if (run >= 3) { caught = true; break; } }
if (!caught) { console.log(`not caught in ${log.length} rounds (fd/rd/bare ms, last 3: ${log.slice(-3).join(' ')})`); process.exit(0); }
console.log(`caught after ${log.length} rounds: ${log.join(' ')}`);
console.log(`  same instance again: ${[0, 1, 2].map(() => f3(probe(e))).join(' ')}`);
const e2 = await inst(mod); console.log(`  fresh instance, same compile: ${[0, 1, 2].map(() => f3(probe(e2))).join(' ')}`);
const m3 = await WebAssembly.compile(bytes); const e3 = await inst(m3); console.log(`  fresh compile: ${[0, 1, 2, 3].map(() => f3(probe(e3))).join(' ')}`);
console.log(`  first instance after: ${[0, 1].map(() => f3(probe(e))).join(' ')}`);
