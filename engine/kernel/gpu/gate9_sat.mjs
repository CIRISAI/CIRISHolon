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
// the counters at the filled point: Nsight Compute's counters are not permitted to this user (ERR_NVGPUCTRPERM), so
// nvidia-smi dmon is sampled through a rerun at the filled N (the contract's fallback); occupancy is the point kernel's
// theoretical one (registers, block size); the fp64 pipe's utilisation is derived as F x rate / U (AMEND1 section 10:
// F the measured f64 operations a point, U = 3.0e11 the card's measured unfused f64 rate)
let counters = null;
if (filled) {
  const { spawn } = await import('node:child_process');
  const dm = spawn('nvidia-smi', ['dmon', '-s', 'pucm', '-d', '1']);
  let dmon = ''; dm.stdout.on('data', (d) => { dmon += d; });
  const { json } = runGpu('run', fin, join(dir, 'sat_filled.out'), ['--budget', String(filled.N * 73), '--bs', '128'], bin);
  await new Promise((r) => setTimeout(r, 1500));
  dm.kill();
  const occ = JSON.parse(execFileSync(bin, ['occ', '-', '-', '--bs', '128']).toString().trim());
  const lines = dmon.split('\n').filter((l) => /^\s+\d/.test(l)).map((l) => l.trim().split(/\s+/));
  const head = (dmon.split('\n').find((l) => l.startsWith('# gpu')) || '').replace('#', '').trim().split(/\s+/);
  const col = (n) => { const i = head.indexOf(n); return i < 0 ? [] : lines.map((r) => Number(r[i])).filter((x) => !Number.isNaN(x)); };
  const busy = (a) => a.filter((x) => x > 0);
  const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
  const F = w === 'd9' ? 824221 : 351249, U = 3.0e11;
  const rate = json.points / json.secs_points;
  counters = { rate, occupancy: occ, dmon_samples: lines.length, sm_pct_mean: mean(busy(col('sm'))), mem_pct_mean: mean(busy(col('mem'))),
    sm_clock_mhz: mean(busy(col('pclk'))), mem_clock_mhz: mean(busy(col('mclk'))), power_w: mean(busy(col('pwr'))),
    fp64_pipe_utilisation_derived: (F * rate) / U, dmon_header: head };
  console.log('counters at the filled point: ' + JSON.stringify(counters));
}
const res = { world: w, level: 2, dirs: ND, nrad, rows, filled, counters };
writeFileSync(join(dir, 'result.json'), JSON.stringify(res, null, 1));
console.log(filled ? `L2G9 ${w}: filled at N = ${filled.N} resident points, ${filled.rate.toFixed(0)} points/s (the next two doublings add ${(100 * rows[rows.indexOf(filled) + 1].gain).toFixed(1)} % and ${(100 * rows[rows.indexOf(filled) + 2].gain).toFixed(1)} %)` : `L2G9 ${w}: NO PLATEAU before N = ${rows[rows.length - 1].N}`);
process.exit(filled ? 0 : 1);
