// the kernel's energy of whole frames of its own slab: node kernslab.mjs FRAMES.json MODULE.wasm HOWMANY
import { readFileSync } from 'node:fs';
const K7 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/k/engine/kernel/', G = await import(K7 + 'grow5s.mjs'), S5 = await import(K7 + 'scripts5k.mjs');
const f = JSON.parse(readFileSync(process.argv[2])), m = G.start(new WebAssembly.Module(readFileSync(process.argv[3])), 7); G.column(m, f.n / 120, f.side, f.ice ? G.rise(f.side) : G.MELT[1]); const n = m.X.m_n();
if (n !== f.n) throw new Error(`n ${n}`); const P = new Float64Array(m.u8.buffer, S5.R5, 9 * n);
console.log(JSON.stringify(f.frames.slice(0, Number(process.argv[4])).map((q) => { P.set(q.r); G.passAt(m); return m.X.m_e_pot() / n; })));
