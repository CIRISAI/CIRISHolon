// What law 7's own module costs for the molecules of the page's zoom (water_runs/notes/PAGE.md, task 2).
//   node mol_cost.mjs [N ...]      five processes for each count, one after another, and their medians; 360, 480
//                                  and 600 where none is named
//   node mol_cost.mjs --one N      one process: N molecules of the liquid, and its line
// The page's zoom ends in a box of 360 to 512 molecules and asks for one picosecond of them in each second of the
// screen (docs/water-cube/index.html, setRate). A process lays N molecules as grow5s.mjs lays its melt, in layers of
// 120, holds them 0.2 ps at 500 K and 0.3 ps at 300 K, lets o_pick pick law 7's clock with every look whole, and
// times five turns of 0.1 ps in the bath at 300 K, the first unread. The seconds are the process's own seconds of
// processor. The bar is the page's pace: 1 s of processor a picosecond.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as G from '../../grow5s.mjs';

const me = fileURLToPath(import.meta.url), here = dirname(me), wasm = join(here, '../../kernel_s5s.wasm');
const median = (v) => [...v].sort((a, b) => a - b)[v.length >> 1], cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };
export const COUNTS = [360, 480, 600], BAR = 1.0;
const at = process.argv.indexOf('--one');
if (at > 0) {
  const N = Number(process.argv[at + 1]), m = G.column(G.start(new WebAssembly.Module(readFileSync(wasm)), 7), N / 120, ...G.MELT);
  G.bathed(m, 500.0, 0.2, G.HOT); G.bathed(m, 300.0, 0.3, G.HOT); G.picked(m);
  const { tau, m: n } = m.clock, v = [];
  for (let t = 0; t < 5; t++) { const t0 = cpu(); G.bathed(m, 300.0, 0.1); if (t) v.push((cpu() - t0) / (n * tau * Math.max(1, Math.round(0.1 / (n * tau))))); }
  console.log(JSON.stringify({ N, tau, looks: n, s_ps: median(v) }));
} else {
  const asked = process.argv.slice(2).map(Number).filter((x) => x > 0);
  for (const N of asked.length ? asked : COUNTS) {
    const read = Array.from({ length: 5 }, () => { const l = spawnSync(process.execPath, [me, '--one', String(N)], { encoding: 'utf8' }); if (l.status !== 0) throw new Error(String(l.stderr).trim().split('\n').pop()); return JSON.parse(l.stdout); });
    const s = median(read.map((r) => r.s_ps));
    console.log(`${s <= BAR ? 'green' : 'RED  '} ${N} molecules under law 7, a step of ${(1000 * read[0].tau).toFixed(2)} fs: ${s.toFixed(2)} s of processor a picosecond, the median of five processes (${read.map((r) => r.s_ps.toFixed(2)).join(', ')}); the page's pace is ${BAR} s`);
  }
}
