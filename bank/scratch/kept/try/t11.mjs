// scratch: the four heats at the long walks' clock, 5 fs, with own widths
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_kept/engine/kernel/';
const S = await import(K + 'scripts5g.mjs');
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5g.wasm'));
const [kind, hold, ps, seed, tau] = [2, 3, 4, 5, 6].map((i) => Number(process.argv[i] ?? [2, 0.25, 20, 5, 0.005][i - 2]));
const m = S.column(S.seven(mod), 1, 300), { X } = m, cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m);
X.k_steps(200);
S.spread(m, { kind, seed, widths: 'own', kelvin: 300, keep: 200, hold, every: 20, mode: 1 });
X.k_steps(Math.round(2 / tau));
const from = S.marks(m), t0 = cpu();
let e = 0, k = 0;
for (let i = 0; i < Math.round(ps / tau / 20); i++) { X.k_steps(20); e += X.m_e_pot() / 120; k++; }
console.log(`kind ${kind} hold ${hold} ${ps} ps at ${1000 * tau} fs seed ${seed}: heats ${S.heats(m, from).map((x) => x.toFixed(2)).join(' ')}, shifts ${S.READ.shifts.map((q) => X.g_read(q).toFixed(1)).join(' ')}, U ${(e / k).toFixed(3)}, gap ${(X.g_read(1) / X.g_read(0) / 120).toFixed(3)}, ${((cpu() - t0) / (ps / tau) * 1000).toFixed(1)} ms a step`);
