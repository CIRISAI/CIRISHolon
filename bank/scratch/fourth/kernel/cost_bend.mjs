// A pass's cost with a water's bendings changed by two gathered numbers, as the trial has it (the near third's
// gathering made twice), beside the same rounds without.
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel';
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`), WU5 = 0x68F0000, BT5 = 0x86C2000;
const d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_liq300q.json`, 'utf8')), mod = new WebAssembly.Module(readFileSync(process.argv[2]));
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1000; };
const m = S.fresh(mod), { X } = m; X.m_boot(); X.k_reset(); X.s_law(7, 0, X.s_hash()); const v = m.d ?? new DataView(X.memory.buffer);
G.column(m, d.n / 120, d.kelvin, { side: d.side, head: 60.0 }); G.lay(m, S.R5, Float64Array.from(d.frames[0].r));
v.setInt32(WU5 + 256, 2, true); [1, 1, 1].forEach((x, k) => v.setFloat64(WU5 + 264 + (8 * k), x, true));
[0, 3].forEach((k, i) => { v.setInt32(BT5 + 32 + (32 * i), 16 * k, true); [1e-9, 1e-9, 1e-9].forEach((x, e) => v.setFloat64(BT5 + 40 + (32 * i) + (8 * e), x, true)); });
const t = [[], []]; for (let q = 0; q < 16; q++) for (const w of q % 2 ? [1, 0] : [0, 1]) { v.setInt32(BT5, 2 * w, true); X.o_beat(0.005, 1, 1); const t0 = cpu(); for (let k = 0; k < 5; k++) X.o_beat(0.005, 1, 1); t[w].push((cpu() - t0) / 5); }
const med = (x) => [...x].sort((a, b) => a - b)[x.length >> 1];
console.log(JSON.stringify({ least: t.map((x) => +Math.min(...x).toFixed(2)), least_ratio: +(Math.min(...t[1]) / Math.min(...t[0])).toFixed(4), median_ratio: +med(t[1].map((x, i) => x / t[0][i])).toFixed(4) }));
