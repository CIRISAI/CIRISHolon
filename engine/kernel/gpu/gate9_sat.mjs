// L2G9 saturation (SPEC_L2_AMEND1 section 5): throughput in points a second against the number of concurrent instances
// (resident points: each launch carries at most N points, whole directions), N doubling from 1,024 until two successive
// doublings each add less than 5 %. The card counts as filled at the first such N. Run with the GPU otherwise idle, on
// P and d9 at level 2 only (a fixed workload of whole directions: no world's totals are read here). The counters at the
// filled point (occupancy, the fp64 pipe, memory throughput) are taken by ncu_filled.sh.
// usage: node gate9_sat.mjs <P|d9> [--dirs D] [--bin path] [--max N]
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { wasmKernel, Images, writeJob, runGpu, tmpdir, BIN } from './l2gpu_lib.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const w = args[0] || 'P';
const bin = opt('--bin', BIN);
const ND = Number(opt('--dirs', '12000'));
const MAX = Number(opt('--max', String(1 << 24)));
const X = await wasmKernel();
X.l2_world(0, w === 'd9' ? 0x55 : 0, 0); X.l2_level(2);
const nrad = X.l2_nrad();
const images = new Images(); images.add(X);
const dir = tmpdir(`gate9_${w}`);
const fin = join(dir, 'sat.in');
writeJob(fin, images, [[['u32', 0], ['i32', 0], ['i32', ND]]]);
const gpuBusy = () => execFileSync('nvidia-smi', ['--query-compute-apps=pid', '--format=csv,noheader']).toString().trim();
const rows = [];
let filled = null, small = 0;
for (let N = 1024; N <= MAX; N *= 2) {
  const busy0 = gpuBusy();
  const { json } = runGpu('run', fin, join(dir, `sat_${N}.out`), ['--budget', String(N * 73), '--bs', '128'], bin);
  const others = gpuBusy().split('\n').filter((p) => p && Number(p) !== process.pid);
  const launches = Math.ceil(ND / Math.max(1, Math.floor(N / nrad)));
  const rate = json.points / json.secs_points;
  const prev = rows.length ? rows[rows.length - 1].rate : null;
  const gain = prev ? rate / prev - 1 : null;
  rows.push({ N, per_launch: Math.min(N, ND * nrad), launches, points: json.points, secs_points: json.secs_points, rate, gain, gpu_seen_busy_before: busy0 !== '' });
  console.log(`N ${String(N).padStart(9)}  ${rate.toFixed(0).padStart(8)} points/s  ${gain === null ? '' : 'gain ' + (100 * gain).toFixed(1) + ' %'}${busy0 ? '  (GPU had another process)' : ''}`);
  if (gain !== null && gain < 0.05) small++; else small = 0;
  if (small >= 2 && !filled) { filled = rows[rows.length - 3]; break; }
  if (N >= ND * nrad) break;
}
const res = { world: w, level: 2, dirs: ND, nrad, rows, filled };
writeFileSync(join(dir, 'result.json'), JSON.stringify(res, null, 1));
console.log(filled ? `L2G9 ${w}: filled at N = ${filled.N} resident points, ${filled.rate.toFixed(0)} points/s (the next two doublings add ${(100 * rows[rows.indexOf(filled) + 1].gain).toFixed(1)} % and ${(100 * rows[rows.indexOf(filled) + 2].gain).toFixed(1)} %)` : `L2G9 ${w}: NO PLATEAU before N = ${rows[rows.length - 1].N}`);
process.exit(filled ? 0 : 1);
