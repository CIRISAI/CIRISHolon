// a smoke test of box.mjs's words: a few steps, the wall's spring, the push, the words
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/';
const G = await import(`${K}grow5s.mjs`), S = await import(`${K}scripts5s.mjs`), { H } = await import(`${K}scripts5k.mjs`);
const t0 = process.cpuUsage();
const m = G.start(new WebAssembly.Module(readFileSync(`${K}kernel_s5s.wasm`)), 7), { X, d } = m;
G.column(m, 5, 22.9, 0.33 * 22.9);
const n = X.m_n(); console.log('n', n, 'TERM5', S.TERM5, 'floor', d.getFloat64(H.floor5, true), 'ceil', d.getFloat64(H.ceil5, true), 'side', X.m_side());
for (let t = 0; t < 8; t++) console.log('term', t, d.getInt32(S.TERM5 + 64 * t, true), d.getFloat64(S.TERM5 + 64 * t + 16, true), d.getFloat64(S.TERM5 + 64 * t + 24, true));
const PASS = { tau: 0.005, m: 1, j: 1 }; m.clock = PASS;
const c0 = process.cpuUsage(); G.bathed(m, 500.0, 0.05, PASS); const c1 = process.cpuUsage(c0);
console.log('0.05 ps', (c1.user + c1.system) / 1e6, 's', 'e', X.m_e_pot() / n, 't', X.m_temp(), 'e_test', X.m_e_test(), 'e_kin', X.m_e_kin());
const { E } = G.unitsOf(m); console.log('E', E, ['near', 'bend', 'far', 'charges'].map((w) => (S.word(m, w) * E) / n));
const f = G.frameOf(m); console.log(f.side, f.r.length, G.middle(f));
