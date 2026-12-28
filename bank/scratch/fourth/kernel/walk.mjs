// A trial module that holds its own words walks: the words stand after the boot and the law's call, the way back
// (gate5a.mjs W2), a free walk's energy, and a spread walk's heats; the shipped module beside it.
// usage: node walk.mjs MODULE [--steps n]
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel', WU5 = 0x68F0000, args = process.argv.slice(2);
const G = await import(`${T}/grow5s.mjs`), S = await import(`${T}/scripts5s.mjs`), K = await import(`${T}/look5o.mjs`), V = await import(`${T}/scripts5g.mjs`);
const steps = Number(args.includes('--steps') ? args[args.indexOf('--steps') + 1] : 800);
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
for (const file of [args[0], `${T}/kernel_s5a.wasm`]) {
  const mod = new WebAssembly.Module(readFileSync(file)), name = file.split('/').pop();
  { const m = V.seven(mod), v = new DataView(m.X.memory.buffer), k = v.getInt32(WU5 + 256, true); console.log(`${name}: rounds in its words after the boot and the law's call ${k}, weights ${Array.from({ length: k + 1 }, (_, i) => v.getFloat64(WU5 + 264 + (8 * i), true)).join(', ')}`); }
  for (const [beat, n] of [[0.005, 1], [0.01, 4], [0.005, 2]]) {
    const m = G.column(G.opened(mod), 1, ...G.MELT), { X } = m, tau = beat / n;
    G.bathed(m, 500.0, 0.5, G.HOT); G.bathed(m, 300.0, 0.5, G.HOT); K.free(m);
    K.need(m, X.o_beat(tau, n, 1) === 0, 'o_beat');
    const from = V.nine(m, V.R5); X.o_beats(40);
    const at = V.nine(m, V.R5); X.m_advance(1);
    const turned = V.nine(m, V.V5).map((x) => -x); V.lay(m, V.R5, at);
    K.need(m, X.o_beat(tau, n, 1) === 0, 'o_beat'); V.lay(m, V.V5, turned); X.o_beats(40);
    const most = (v) => v.reduce((a, x, i) => Math.max(a, Math.abs(x - from[i])), 0.0);
    console.log(`  the way back, ${1000 * beat} fs in ${n}: ${most(V.nine(m, V.R5)).toExponential(1)} angstrom off, ${most(at).toFixed(2)} at the turn (bar 1e-6)`);
  }
  { const m = V.column(V.seven(mod), 1, 300.0), { X } = m; V.need(X.o_beat(0.005, 1, 1) === 0 && X.k_steps(200) === 0, 'the start', m);
    V.spread(m, { kind: 1, seed: 5, widths: 'own', kelvin: 300.0, keep: 200, hold: 0.25, every: 20, mode: 1, bath: [10, 40] });
    V.need(X.k_steps(200) === 0, 'k_steps', m); const from = V.marks(m), t0 = cpu(); V.need(X.k_steps(steps) === 0, 'k_steps', m);
    console.log(`  a spread walk of 120 waters, ${(steps * 0.005).toFixed(1)} ps: heats ${V.heats(m, from).map((h) => h.toFixed(1)).join(', ')} K in a bath of 300 K, ${((1000 * (cpu() - t0)) / steps).toFixed(2)} ms a step, the potential at its end ${(X.m_e_pot() / 120).toFixed(2)} kJ/mol a molecule`); }
}
