// is the law the ring's host asks the same law, at the same places, as the coins' walk asks? the final law's thin liquid slab: a short spread walk, its own V_s, then both sides' places asked by the ring's way (a fresh instance, places laid, one whole pass) ; node same.mjs PS
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/k9/engine/kernel/', G = await import(K + 'grow5s.mjs'), S = await import(K + 'scripts5g.mjs'), R = await import(K + 'ring5w.mjs');
const mod = new WebAssembly.Module(readFileSync(K + 'kernel_s5a.wasm')), m = G.start(mod, 7), { X } = m, T = 300, PS = Number(process.argv[2] ?? 1), [side, up] = G.MELT, cells = 5;
G.column(m, cells, side, up); const n = X.m_n();
const bathed = (t, time, { tau: step, m: beat, j }) => { S.need(X.o_beat(step, beat, j) === 0, 'o_beat', m); X.m_set_bath(1, t, G.TAU); X.k_hold(1); S.need(X.k_steps(beat * Math.max(1, Math.round(time / (beat * step)))) === 0, 'k_steps', m); };
bathed(500.0, 3, G.HOT); bathed(300.0, 1.0, G.HOT);
S.need(X.o_beat(0.005, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, T, G.TAU); X.k_hold(1);
const laws = R.lawsOf('7', null, K + 'kernel_s5a.wasm'), one = laws.Q.column(laws.make(), cells, side, up);
const classical = X.m_e_pot() / n, r0 = Float64Array.from(new Float64Array(m.u8.buffer, (await import(K + 'scripts5s.mjs')).R5, 9 * n));
console.log('side', side, 'n', n, 'before the spread: the walk\'s own potential', classical.toFixed(6), 'the same places asked by the ring\'s way', (R.look(laws.Q, one, r0, null) / n).toFixed(6));
S.spread(m, { kind: 1, seed: 5, widths: 'own', kelvin: T, keep: 200, hold: 1, every: 20, mode: 1, bath: [10, 40] });
const base = X.g_base();
for (let t = 1; t <= PS; t++) {
  S.need(X.k_steps(200) === 0, 'k_steps', m); const v = X.m_e_pot() / n, e = [];
  for (const sg of [1, -1]) { S.need(X.g_side(sg, 1) === n, 'g_side', m); const r = new Float64Array(m.u8.slice(base + S.SIDE, base + S.SIDE + (72 * n)).buffer); e.push(R.look(laws.Q, one, r, null) / n); }
  const mid = Float64Array.from(new Float64Array(m.u8.buffer, (await import(K + 'scripts5s.mjs')).R5, 9 * n)), c = R.look(laws.Q, one, mid, null) / n;
  console.log(t, 'ps: V_s of the walk', v.toFixed(5), ' the two sides by the ring\'s way', e.map((x) => x.toFixed(5)).join(' '), 'their mean', ((e[0] + e[1]) / 2).toFixed(5), ' the middle place', c.toFixed(5), 'gap', (((e[0] + e[1]) / 2) - c).toFixed(4));
}
