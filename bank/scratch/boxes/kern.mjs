// the kernel's own energy of free clusters: node kern.mjs IN.json MODULE.wasm      IN: [[27+ numbers in bohr], ...]
import { readFileSync } from 'node:fs';
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', K7 = `${S0}walks/k/engine/kernel/`, G = await import(K7 + 'grow5s.mjs'), S5 = await import(K7 + 'scripts5k.mjs'), BOHR = 0.529177210903;
const m = G.start(new WebAssembly.Module(readFileSync(process.argv[3])), 7), SIDE = 60, UP = G.rise(SIDE); G.column(m, 1, SIDE, UP);
const P = new Float64Array(m.u8.buffer, S5.R5, 9 * 120), MID = [SIDE / 2, SIDE / 2, UP / 2];
const one = (r) => { const n = r.length / 9; m.d.setInt32(S5.H.n5, n, true); r.forEach((v, i) => { P[i] = MID[i % 3] + (v * BOHR); }); G.passAt(m); return m.X.m_e_pot(); };
const L = JSON.parse(readFileSync(process.argv[2])), zero = one(L[0].slice(0, 9)); console.log(JSON.stringify({ zero, e: L.map((r) => one(r) - ((r.length / 9) * zero)) }));
