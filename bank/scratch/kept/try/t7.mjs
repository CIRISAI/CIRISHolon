// scratch: the published water as law 6's map on the spread walk's module
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const U = await import(K + 'grow5u.mjs'), SU = await import(K + 'scripts5u.mjs'), G = await import(K + 'grow5s.mjs');
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm'));
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
let t0 = cpu();
const map = SU.readMaps('/tmp/claude-0/s/584917408965/scratchpad/tmp/quantum/tip4pq.json');
const m = U.start(mod, 6, 0, map), { X } = m;
console.log('law', X.l_now(), 'laid in', (cpu() - t0).toFixed(1), 's');
const side = 22.0, cells = 5;
U.column(m, cells, side, G.rise(side));
console.log('n', X.m_n(), 'mass', [0, 1, 2].map((s) => m.d.getFloat64(0x1E8F900 + 32 + 8 * s, true)), 'arm', m.d.getFloat64(0x1E8F900 + 80, true), 'hh', m.d.getFloat64(0x1E8F900 + 112, true));
t0 = cpu(); U.bathed(m, 240, 0.1, { tau: 0.005, m: 1, j: 1 }); console.log('20 classical steps', ((cpu() - t0) * 50).toFixed(1), 'ms a step', X.m_e_pot() / X.m_n(), X.m_temp());
console.log('start', X.g_start(1, 3), 'why', X.g_why(), 'mass', X.g_read(22), 'moments', [19, 20, 21].map((k) => X.g_read(k)), 'hbar', X.g_read(18));
console.log(X.g_widths(0.000908, 0.02083, 0.00776, 0.01161), X.g_baths(1, 1.0), X.g_every(20), X.g_mode(1));
t0 = cpu(); X.k_steps(40); console.log('40 spread steps', ((cpu() - t0) * 25).toFixed(1), 'ms a step', X.m_e_pot() / X.m_n(), X.m_temp(), 'heats', [5, 6, 7, 8].map((k) => X.g_read(k).toFixed(1)).join(' '), 'gap', X.g_read(1) / X.g_read(0) / X.m_n());
