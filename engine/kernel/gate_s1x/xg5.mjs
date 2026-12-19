// SPEC_S1X XG5, staked, read on the device. Each timed pass is its own scheduler job (the device's through when_gpu_free.sh, with
// nothing else on the device). The pinned workload: fn 10 against drift::exact_run through par_map on 16 threads; 2^16 momenta from
// seed 0x5358_2027, axis 2, schedule(Prof::S, 256, 0.03), lam_start = lam_end = lam[0] (xg5_instr writes it for the device).
//   1. the saturation read: device throughput against records in flight, doubled from 1 until two successive doublings each add under
//      5 %, or the device's memory is full; red ("does not scale") if it saturates before 16 records or at under 8 times one record's;
//   2. five alternations, instrument then device, each pass at least ten seconds; the staked ratio is the ratio of the medians (>= 10);
//   3. printed beside: fn 11 at tau = 64; the device at DRIFT-1's own instance count (348 rows x 3 strengths = 1,044 records); one
//      WebAssembly thread against one instrument thread.
// usage: node gate_s1x/xg5.mjs <device_dir (with sxm and workload.txt)> <target_dir (xg5_instr)> <outfile>
import { spawnSync, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [devDir, tgt, outFile] = process.argv.slice(2).map((p) => resolve(p));
const sched = (kind, cmd, peak = 2) => spawnSync(join(process.env.HOME, '.local/bin/grace-sched'), ['run', '--owner', 'holon', '--kind', kind, '--peak', String(peak), '--priority', 'low', '--timeout', '1800', '--wait', '86400', '--', ...cmd], { encoding: 'utf8' });
// every device pass through gpu_run.sh: the scheduler, the one device lock, the start at or below 70 C, and a pass with a thermal or
// power throttle flag set during it made again (its attempts are printed into the record)
const dev = (kind, args) => { const r = spawnSync(join(here, 'gpu_run.sh'), ['timed', kind, '1800', '--', join(devDir, 'sxm'), 'bench', join(devDir, 'workload.txt'), ...args.map(String)], { encoding: 'utf8' }); for (const l of (r.stdout || '').split('\n')) if (l.startsWith('GPU_RUN')) say('  ' + l); return r; };
const rate = (out) => { const m = (out || '').match(/beats_per_second ([0-9.e+-]+)/); if (!m) throw new Error('no rate in: ' + out); return Number(m[1]); };
const log = []; const say = (s) => { console.log(s); log.push(s); };
const smi = () => execFileSync('nvidia-smi', ['--query-gpu=name,memory.used,memory.total,temperature.gpu,utilization.gpu,clocks_throttle_reasons.active', '--format=csv,noheader']).toString().trim();
const gs = () => execFileSync(join(process.env.HOME, '.local/bin/grace-sched'), ['status']).toString().split('\n').slice(0, 3).join(' | ');
const BLOCK = 128;
say(`XG5 start: grace-sched ${gs()}; device ${smi()}`);

// ---- 1. saturation
const sat = [];
let n = 1, sat_n = null, stopBy = '';
for (;;) {
  const r = dev(`S1X XG5 saturation ${n}`, [10, n, 2, BLOCK]);
  if (r.status !== 0) { stopBy = 'memory (the launch failed: ' + (r.stderr || r.stdout).trim().split('\n').pop() + ')'; break; }
  const line = r.stdout.split('\n').find((l) => l.startsWith('XG5 device'));
  sat.push({ n, rate: rate(line), line });
  say(`XG5 saturation ${line}`);
  const k = sat.length;
  if (k >= 3 && sat[k - 1].rate < 1.05 * sat[k - 2].rate && sat[k - 2].rate < 1.05 * sat[k - 3].rate) { sat_n = sat[k - 3].n; stopBy = 'two doublings each under 5 %'; break; }
  if (n >= 1 << 22) { stopBy = 'the count read stopped at 2^22 records'; break; }
  n *= 2;
}
if (sat_n === null) sat_n = sat[sat.length - 1].n;
const one = sat[0].rate; const satRate = sat.find((s) => s.n === sat_n).rate;
const scales = !(sat_n < 16 || satRate < 8 * one);
say(`XG5 saturated at ${sat_n} records in flight (stopped by: ${stopBy}); throughput ${satRate.toExponential(3)} beats a second, ${(satRate / one).toFixed(1)} times one record's: ${scales ? 'scales' : 'DOES NOT SCALE (red)'}`);
say(`XG5 at the saturated count: device ${smi()}`);

// ---- 2. five alternations
const ins = [], dvs = [];
for (let i = 0; i < 5; i++) {
  const a = sched(`S1X XG5 instrument pass ${i + 1}`, [join(tgt, 'release/examples/xg5_instr'), '--fn', '10', '--threads', '16', '--min-seconds', '10']);
  const al = a.stdout.split('\n').find((l) => l.startsWith('XG5 instrument')); ins.push(rate(al)); say(al);
  const d = dev(`S1X XG5 device pass ${i + 1}`, [10, sat_n, 10, BLOCK]);
  const dl = d.stdout.split('\n').find((l) => l.startsWith('XG5 device')); dvs.push(rate(dl)); say(dl);
}
const med = (v) => v.slice().sort((x, y) => x - y)[Math.floor(v.length / 2)];
const ratio = med(dvs) / med(ins);
say(`XG5 STAKED: device median ${med(dvs).toExponential(3)} / instrument median ${med(ins).toExponential(3)} beats a second = ${ratio.toFixed(2)} (staked at least 10; expected 12 to 43) -> ${ratio >= 10 ? 'MET' : 'MISSED'}`);

// ---- 3. beside
{
  const a = sched('S1X XG5 instrument fn 11', [join(tgt, 'release/examples/xg5_instr'), '--fn', '11', '--threads', '16', '--min-seconds', '10']);
  const d = dev('S1X XG5 device fn 11', [11, sat_n, 10, BLOCK]);
  const ra = rate(a.stdout), rd = rate(d.stdout);
  say(`XG5 beside: fn 11 at tau = 64: device ${rd.toExponential(3)} / instrument ${ra.toExponential(3)} = ${(rd / ra).toFixed(2)}`);
  const d2 = dev('S1X XG5 device DRIFT-1 count', [10, 1044, 10, BLOCK]);
  say(`XG5 beside: at DRIFT-1's own instance count (1,044 records): device ${rate(d2.stdout).toExponential(3)} / instrument median ${med(ins).toExponential(3)} = ${(rate(d2.stdout) / med(ins)).toFixed(2)}`);
  const a1 = sched('S1X XG5 instrument one thread', [join(tgt, 'release/examples/xg5_instr'), '--fn', '10', '--threads', '1', '--count', '256', '--min-seconds', '10']);
  const w1 = sched('S1X XG5 wasm one thread', ['node', join(here, 'xg5_wasm.mjs'), join(devDir, 'workload.txt')]);
  const r1 = rate(a1.stdout), rw = rate(w1.stdout);
  say(`XG5 beside: one WebAssembly thread ${rw.toExponential(3)} beats a second against one instrument thread ${r1.toExponential(3)} = ${(rw / r1).toFixed(2)}; ${(rw * 0.0167).toExponential(2)} beats of an exact run in a 16.7 ms frame (reported, feeds no outcome)`);
}
say(`XG5 end: grace-sched ${gs()}; device ${smi()}`);
say(`XG5 ${scales && ratio >= 10 ? 'GREEN' : 'RED'} (${!scales ? 'does not scale; ' : ''}${ratio >= 10 ? '' : 'the staked ratio missed'})`);
writeFileSync(outFile, log.join('\n') + '\n');
