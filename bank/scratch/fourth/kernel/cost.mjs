// A pass's cost by the count of rounds, on one slab of 600 waters: turns of the ways one after another, each way's
// seconds of processor over the shipped way's in the same turn.
// usage: node cost.mjs MODULE [--turns n] [--each passes] [--ways 0,2,3,4,6,8]
import { readFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel', args = process.argv.slice(2);
const S = await import(`${T}/scripts5s.mjs`), G = await import(`${T}/scripts5g.mjs`);
const opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d), WU5 = 0x68F0000;
const turns = Number(opt('--turns', 8)), each = Number(opt('--each', 8)), ways = opt('--ways', '0,2,3,4,6,8').split(',').map(Number);
const phase = opt('--phase', 'liq300q'), d = JSON.parse(readFileSync(`${T}/s4s_runs/frames_${phase}.json`, 'utf8'));
const mod = new WebAssembly.Module(readFileSync(args[0]));
const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1000; };
const m = S.fresh(mod), { X } = m; X.m_boot(); X.k_reset();
if (X.s_law(7, 0, X.s_hash()) !== 0) throw new Error(`s_law ${X.s_reason()}`);
const view = m.d ?? new DataView(X.memory.buffer);
G.column(m, d.n / 120, d.kelvin, { side: d.side, head: 60.0 });
G.lay(m, S.R5, Float64Array.from(d.frames[0].r));
const lay = (K) => { view.setInt32(WU5 + 256, K, true); for (let k = 0; k <= K; k++) view.setFloat64(WU5 + 264 + (8 * k), 1.0, true); };
for (const K of ways) { lay(K); for (let k = 0; k < 6; k++) X.o_beat(0.005, 1, 1); }
const t = ways.map(() => []);
for (let q = 0; q < turns; q++) ways.forEach((_, w) => {
  const i = (w + q) % ways.length;
  lay(ways[i]); const t0 = cpu(); for (let k = 0; k < each; k++) X.o_beat(0.005, 1, 1); t[i].push((cpu() - t0) / each);
});
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, err = (v) => { const a = mean(v); return Math.sqrt(v.reduce((s, x) => s + (x - a) ** 2, 0) / (v.length * (v.length - 1))); };
ways.forEach((K, i) => { const r = t[i].map((x, q) => x / t[0][q]); console.log(JSON.stringify({ K, ms: +mean(t[i]).toFixed(2), least: +Math.min(...t[i]).toFixed(2), ratio: +mean(r).toFixed(4), err: +err(r).toFixed(4), least_ratio: +(Math.min(...t[i]) / Math.min(...t[0])).toFixed(4) })); });
