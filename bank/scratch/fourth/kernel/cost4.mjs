// A pass's cost by the count of the near fourth's terms, on one slab of 600 waters: turns of the ways one after another.
// usage: node cost4.mjs MODULE [--turns n] [--each passes] [--ways 0,8,32,100]
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel', args = process.argv.slice(2);
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`), F4 = 0x86C0000;
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
const turns = Number(opt('--turns', 8)), each = Number(opt('--each', 6)), ways = opt('--ways', '0,8,32,100').split(',').map(Number);
const d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_liq300q.json`, 'utf8')), mod = new WebAssembly.Module(readFileSync(args[0]));
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1000; };
const m = S.fresh(mod), { X } = m; X.m_boot(); X.k_reset();
if (X.s_law(7, 0, X.s_hash()) !== 0) throw new Error(`s_law ${X.s_reason()}`);
const v = m.d ?? new DataView(X.memory.buffer);
G.column(m, d.n / 120, d.kelvin, { side: d.side, head: 60.0 }); G.lay(m, S.R5, Float64Array.from(d.frames[0].r));
let seed = 7; const draw = () => { seed = (seed * 48271) % 2147483647; return Math.floor((seed / 2147483647) * 68); };
for (let i = 0; i < 126; i++) { v.setFloat64(F4 + 32 + (32 * i), 1e-12, true); for (let j = 0; j < 3; j++) v.setInt32(F4 + 40 + (32 * i) + (4 * j), 16 * draw(), true); }
const lay = (n) => v.setInt32(F4, n, true);
for (const n of ways) { lay(n); for (let k = 0; k < 6; k++) X.o_beat(0.005, 1, 1); }
const t = ways.map(() => []);
for (let q = 0; q < turns; q++) ways.forEach((_, w) => { const i = (w + q) % ways.length; lay(ways[i]); const t0 = cpu(); for (let k = 0; k < each; k++) X.o_beat(0.005, 1, 1); t[i].push((cpu() - t0) / each); });
const mean = (x) => x.reduce((a, b) => a + b, 0) / x.length, err = (x) => { const a = mean(x); return Math.sqrt(x.reduce((s, y) => s + (y - a) ** 2, 0) / (x.length * (x.length - 1))); };
ways.forEach((n, i) => { const r = t[i].map((x, q) => x / t[0][q]); console.log(JSON.stringify({ terms: n, least: +Math.min(...t[i]).toFixed(2), ratio: +mean(r).toFixed(4), err: +err(r).toFixed(4), least_ratio: +(Math.min(...t[i]) / Math.min(...t[0])).toFixed(4) })); });
