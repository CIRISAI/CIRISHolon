// L2G5-GPU, the reading (SPEC_L2_AMEND1 section 5): the GPU's rate over the full level-2 point set end to end (points over
// the run's seconds: fold search, points, partials, the host's combination) against the bars staked before any GPU code:
//   100 x the instrument's single-thread rate (timed in the same job on L2G2(b)'s points: the median pass), and
//   10 x the instrument on 16 threads: route R's logged 58,800 points a second on P, 58,800 / 4.9 on d9.
// Read only if every nvidia-smi sample of the run shows no compute process but the GPU kernel's own.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { KDIR } from './l2gpu_lib.mjs';
const O = join(KDIR, 'l2_runs');
let ok = true;
const out = {};
for (const [w, sixteen] of [['P', 58800], ['d9', 58800 / 4.9]]) {
  const passes = readFileSync(join(O, `L2G5GPU_${w}_instrument.log`), 'utf8').match(/pass: (\d+) ns a point/g).map((s) => Number(s.match(/(\d+) ns/)[1])).sort((a, b) => a - b);
  const med = passes[Math.floor(passes.length / 2)];
  const r = JSON.parse(readFileSync(join(O, `L2G3_gpu_${w}_L2.json`), 'utf8'));
  const smi = readFileSync(join(O, `L2G5GPU_${w}_smi.log`), 'utf8').split('\n').filter(Boolean);
  const foreign = smi.filter((l) => !/l2gpu/.test(l));
  const rate = r.gpu.points / r.gpu.secs_run;
  const bar1 = 100 * 1e9 / med, bar2 = 10 * sixteen;
  const bar = Math.max(bar1, bar2);
  const g = rate >= bar && foreign.length === 0 && !r.void;
  ok &&= g;
  out[w] = { rate, secs_run: r.gpu.secs_run, points: r.gpu.points, instrument_ns_median: med, passes: passes.length, bar_100x_single: bar1, bar_10x_16threads: bar2, foreign_gpu_samples: foreign.length, audit_ok: r.audit?.ok, void: r.void };
  console.log(`L2G5-GPU ${w.padEnd(2)} ${g ? 'MET' : 'MISSED'}  ${rate.toFixed(0)} points/s end to end (${r.gpu.points} points in ${r.gpu.secs_run.toFixed(2)} s); bars: 100x single thread ${bar1.toFixed(0)} (instrument ${med} ns a point, median of ${passes.length} passes), 10x sixteen threads ${bar2.toFixed(0)}; ${(rate / bar).toFixed(3)} of the binding bar; foreign GPU samples ${foreign.length}; audit ${r.audit?.ok ? 'green' : 'RED'}`);
}
console.log(`GATE L2G5-GPU ${ok ? 'MET' : 'MISSED'}`);
console.log(JSON.stringify(out));
process.exit(ok ? 0 : 1);
