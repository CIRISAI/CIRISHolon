// How many pairs the pass holds: the seats' pairs under 18 bohr, the near third's partners under 10 bohr, contacts.
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel';
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`), WU5 = 0x68F0000, B0 = 0.529177210903;
for (const p of ['liq300q', 'ice240q']) { const d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_${p}.json`, 'utf8')), mod = new WebAssembly.Module(readFileSync(`${T}/kernel_s5a.wasm`));
  const m = S.fresh(mod), { X } = m; X.m_boot(); X.k_reset(); X.s_law(7, 0, X.s_hash()); const v = new DataView(X.memory.buffer), side = d.frames[0].side ?? d.side, r = d.frames[0].r;
  G.column(m, d.n / 120, 300.0, { side, head: 60.0 }); G.lay(m, S.R5, Float64Array.from(r)); G.need(X.o_beat(0.0025, 1, 1) === 0, 'o_beat', m);
  const under = [6, 8, 10, 18].map((R) => { let c = 0; for (let i = 0; i < d.n; i++) for (let j = i + 1; j < d.n; j++) { const e = [0, 1, 2].map((x) => { let t = r[(9 * j) + x] - r[(9 * i) + x]; if (x < 2) t -= side * Math.round(t / side); return t / B0; }); if (Math.hypot(...e) < R) c++; } return `${R}: ${c}`; });
  console.log(`${p}: the seats' pairs of the pass ${v.getInt32(WU5 + 24, true)}, contacts' pairs ${v.getInt32(WU5 + 28, true)}, waves ${2 * v.getInt32(WU5 + 20, true)}; pairs of oxygens under bohr ${under.join(', ')}`); }
