// how many waters float outside the slab when a walk begins: node float.mjs KIND T HOT CELLS [PS] ; KIND coins: 500 K for HOT ps, min(T, 350) K for 1 ps, then PS ps of the spread walk; ring: the ring's rest (500 K for 4 ps, max(T, 300) K for 1 ps, T for 1 ps)
import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/k9/engine/kernel/', G = await import(K + 'grow5s.mjs'), S = await import(K + 'scripts5g.mjs'), { R5 } = await import(K + 'scripts5s.mjs');
const [kind, T, HOT, cells, PS] = [process.argv[2], ...process.argv.slice(3, 7).map(Number)], m = G.start(new WebAssembly.Module(readFileSync(K + 'kernel_s5a.wasm')), 7), { X } = m, [side, up] = G.MELT;
G.column(m, cells, side, up); const n = X.m_n();
const bathed = (t, time, { tau: step, m: beat, j }) => { S.need(X.o_beat(step, beat, j) === 0, 'o_beat', m); X.m_set_bath(1, t, G.TAU); X.k_hold(1); S.need(X.k_steps(beat * Math.max(1, Math.round(time / (beat * step)))) === 0, 'k_steps', m); };
// waters outside the largest body: links under 4.2 A between oxygens
function loose() {
  const r = new Float64Array(m.u8.buffer, R5, 9 * n), at = Int32Array.from({ length: n }, (_, i) => i), root = (i) => { while (at[i] !== i) i = at[i] = at[at[i]]; return i; };
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
    let dx = r[9 * i] - r[9 * j], dy = r[(9 * i) + 1] - r[(9 * j) + 1]; const dz = r[(9 * i) + 2] - r[(9 * j) + 2]; if (Math.abs(dz) > 4.2) continue; dx -= side * Math.round(dx / side); dy -= side * Math.round(dy / side);
    if ((dx * dx) + (dy * dy) + (dz * dz) < 17.64) at[root(i)] = root(j);
  }
  const c = new Map(); for (let i = 0; i < n; i++) c.set(root(i), (c.get(root(i)) || 0) + 1); const big = Math.max(...c.values()); return n - big;
}
const said = [];
if (kind === 'ring') { bathed(500, 4, G.HOT); said.push(['after 500 K', loose()]); bathed(Math.max(T, 300), 1, G.HOT); bathed(T, 1, G.HOT); said.push(['at the start', loose()]); } else { bathed(500, HOT, G.HOT); said.push(['after 500 K', loose()]); bathed(Math.min(T, 350), 1, G.HOT); said.push(['at the start', loose()]); }
if (PS > 0) {
  S.need(X.o_beat(0.005, 1, 1) === 0, 'o_beat', m); X.m_set_bath(1, T, G.TAU); X.k_hold(1); S.spread(m, { kind: 1, seed: Number(process.argv[7] ?? 5), widths: 'own', kelvin: T, keep: 200, hold: 1, every: 20, mode: 1, bath: [10, 40] });
  for (let t = 1; t <= PS; t++) { let e = 0; for (let q = 0; q < 4; q++) { S.need(X.k_steps(50) === 0, 'k_steps', m); e += X.m_e_pot() / n / 4; } said.push([`${t} ps`, loose(), Number(e.toFixed(3))]); }
}
console.log(kind, T, 'K', HOT, 'ps hot,', n, 'waters:', said.map((s) => s.join(' ')).join(' | '));
