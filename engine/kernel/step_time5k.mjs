// The bench's cost, timed for test K9 of S5k (briefs/BENCH.md B13).
//   node step_time5k.mjs [path/to/kernel_s5k.wasm]
// Lays col10's column (1,200 molecules), runs its script and 400 more steps at 100 K, then takes 200 steps by
// m_advance and 200 by k_steps with the hold, two zones and 24 bins on, in turns of 50 so that neither kind has
// the machine's warm or cold end to itself. The seconds are the seconds of processor this process has used
// (process.cpuUsage, user and system): a host that pauses the process does not add to them.
// Prints one line: cost advance_ms=<a step by m_advance> bench_ms=<a step by k_steps> ratio=<the second over the first>.
// K9 reads the line from five processes run one after another and is green when the ratios' median is at most 1.05.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './scripts5k.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv.slice(2).find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5k.wasm');
const m = S.fresh(new WebAssembly.Module(readFileSync(wasmPath)));
for (const op of S.script('col10')) S.call(m, op);
m.X.m_set_bath(1, 100.0, 0.5);
if (m.X.k_steps(400) !== 0) throw new Error('k_steps refused');
const top = 10 * S.RISE;
// the hold is on from the script; a zone of two cells at each end of the column, held toward 100 K; 24 bins over the column
if (m.X.k_zone(0, 1, 0.0, 2 * S.RISE, 100.0, 0.5) !== 0 || m.X.k_zone(1, 1, top - 2 * S.RISE, top, 100.0, 0.5) !== 0 || m.X.k_bins(24, 0.0, top) !== 0) throw new Error('the zones or the bins were refused');
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1000; };
let advance = 0, bench = 0;
for (let turn = 0; turn < 4; turn++) {
  let t0 = cpu();
  m.X.m_advance(50);
  advance += cpu() - t0;
  t0 = cpu();
  if (m.X.k_steps(50) !== 0) throw new Error('k_steps refused');
  bench += cpu() - t0;
}
const members = m.X.k_zone_n(0) + m.X.k_zone_n(1);
console.log(`cost advance_ms=${(advance / 200).toFixed(4)} bench_ms=${(bench / 200).toFixed(4)} ratio=${(bench / advance).toFixed(5)} zone_members=${members} n5=${m.X.m_n()} temp=${m.X.m_temp().toFixed(2)}`);
process.exit(0);
