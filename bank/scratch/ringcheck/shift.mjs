// how much the coins' draws heat the four motions, read from the baths' own shifts, and the potential, at two baths: node shift.mjs G0 G1 TAU PS
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/k9/engine/kernel/', G = await import(K + 'grow5s.mjs'), S = await import(K + 'scripts5g.mjs');
const [g0, g1, tau, PS] = process.argv.slice(2).map(Number), m = G.start(new WebAssembly.Module(readFileSync(K + 'kernel_s5a.wasm')), 7), { X } = m, T = 300, [side, up] = G.MELT;
G.column(m, 5, side, up); const n = X.m_n();
const bathed = (t, time, { tau: step, m: beat, j }) => { S.need(X.o_beat(step, beat, j) === 0, 'o_beat', m); X.m_set_bath(1, t, G.TAU); X.k_hold(1); S.need(X.k_steps(beat * Math.max(1, Math.round(time / (beat * step)))) === 0, 'k_steps', m); };
bathed(500.0, 3, G.HOT); bathed(300.0, 1.0, G.HOT);
S.need(X.o_beat(tau, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, T, G.TAU); X.k_hold(1);
S.spread(m, { kind: 1, seed: 5, widths: 'own', kelvin: T, keep: 200, hold: 1, every: 0, mode: 1, bath: [g0, g1] });
const per = Math.round(0.5 / tau); let sh = [0, 0, 0, 0], he = [0, 0, 0, 0], c = 0;
for (let t = 0.5; t <= PS + 1e-9; t += 0.5) { S.need(X.k_steps(per) === 0, 'k_steps', m); if (t > 1.5) { c++; for (let k = 0; k < 4; k++) { sh[k] += X.g_read(S.READ.shifts[k]); he[k] += X.g_read(S.READ.heats[k]); } } }
console.log(`bath ${g0},${g1} a ps, step ${tau * 1000} fs: the baths' shifts, travel and three turnings, ${sh.map((x) => (x / c).toFixed(2)).join(' ')} K; heats ${he.map((x) => (x / c).toFixed(1)).join(' ')} K; V_s ${(X.m_e_pot() / n).toFixed(3)}`);
