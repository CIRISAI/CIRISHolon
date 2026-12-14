// FIRST-HEAT-3 gate G-A on lane W, as FIRST-HEAT-3 amendment 1 (dd5e02b4) binds it: rows 1 to 4 at a = 1 (kappa 0.03582) and
// a = 3.53 (kappa 0.1046), K = 2.864, the record's thermal cell at z_s = Z0 on rungs 32, 64, 128 (decays 1.0); the two plants; the
// late-start control. The kernel's numbers are lanew_run.mjs's; the referee's are lanew_ref's (kernel and platform modes).
// usage: LANEW_TARGET=<cargo target dir> node gate_w/fh3_ga.mjs <scratch_dir> <out GA.txt>     exit 0 green
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { cell, bits, unbits, kernelSha } from '../lanew_run.mjs';

const TGT = process.env.LANEW_TARGET;
if (!TGT) { console.error('fh3_ga: set LANEW_TARGET'); process.exit(2); }
const WFRAMES = join(TGT, 'release/examples/wframes'), REF = join(TGT, 'release/examples/lanew_ref');
const [dir, outPath] = process.argv.slice(2);
mkdirSync(dir, { recursive: true }); mkdirSync(dirname(outPath), { recursive: true });
const log = []; const say = (s) => { console.log(s); log.push(s); };
const K = '2.864';
const make = (pre, z0, start, rungs) => { if (!existsSync(join(dir, `${pre}_t${rungs.split(',').pop()}.bin`))) execFileSync(WFRAMES, ['cell', dir, pre, K, z0, start, rungs], { stdio: ['ignore', 'pipe', 'inherit'] }); };
make('ga_th', '0.01', 'thermal', '32,64,128,256');
make('ga_n0', '0.01', '0', '32,64,128');
make('ga_late1', '3.910', '0', '32,64,128');
make('ga_late353', '1.339', '0', '32,64,128');
const ref = (pre, kappa, built, labels, platform) => JSON.parse(execFileSync(REF, ['cell', dir, pre, String(kappa), '0.5', built, labels, ...(platform ? ['--platform'] : [])]).toString());
const fmt = (x) => (x < 0 || Object.is(x, -0) ? '' : '+') + x.toExponential(7).replace(/e\+?/, 'e');
const M = { 32: 57600, 64: 115200, 128: 230400 };
const bar = 0.5 * (2 * 128 * (2e-15 * M[128]) + 64 * (2e-15 * M[64]));
const WIDTHS = [['1', 0.03582, '+1.1526611e-3', '-1.8988103e-5', 'ga_late1'], ['3.53', 0.10460, '+2.7844839e-3', '-1.4450308e-3', 'ga_late353']];
say(`kernel.wasm ${kernelSha}; K = 2.864; cell at z_s = Z0 (thermal), rungs 32, 64, 128 (decays 1.0); row 3's bar ${bar.toExponential(3)}`);
let green = true;
const row1all = [];
for (const [a, kappa, recTh, recLate, latePre] of WIDTHS) {
  const kc = cell(dir, 'ga_th', kappa);
  const rk = ref('ga_th', kappa, '32,64,128', '32,64,128', false);
  const rp = ref('ga_th', kappa, '32,64,128', '32,64,128', true);
  const r1 = JSON.stringify(kc.nets) === JSON.stringify(rk.nets) && kc.a === rk.a;
  row1all.push(r1);
  say(`G-A a = ${a} row 1 (kernel against the referee in kernel mode, three nets and A): ${r1 ? 'equal' : 'DIFFER'}; A = ${fmt(unbits(kc.a))} (${kc.a})`);
  const r2 = rp.a_fmt === recTh && rp.a === rp.inst_a;
  say(`G-A a = ${a} row 2 (the referee in platform mode): A_th ${rp.a_fmt} against the record ${recTh}; its bits ${rp.a === rp.inst_a ? 'equal' : 'DIFFER from'} the frozen instrument's (rich_on on two_sector_ticks): ${r2 ? 'ok' : 'RED'}`);
  const d = Math.abs(unbits(kc.a) - unbits(rp.a));
  const r3 = d <= bar;
  say(`G-A a = ${a} row 3 (kernel against the record within the bar): |A_kernel - A_platform| = ${d.toExponential(3)}, ${(d / bar).toExponential(3)} of the bar: ${r3 ? 'ok' : 'RED'}; beside: the kernel's string ${fmt(unbits(kc.a))} ${fmt(unbits(kc.a)) === recTh ? 'equals' : 'differs from'} the record's`);
  const r4 = rk.order >= 0.98 && rk.order <= 1.05;
  say(`G-A a = ${a} row 4 (the true cell's Richardson order in [0.98, 1.05]): order ${rk.order.toFixed(4)}, e ${rk.err.toExponential(3)}: ${r4 ? 'ok' : 'RED'}`);
  // plant 1: N_i = 0 at Z0
  const k0 = cell(dir, 'ga_n0', kappa);
  const d0 = Math.abs(unbits(k0.a) - unbits(rp.a));
  const p1 = d0 > bar && fmt(unbits(k0.a)) !== recTh;
  say(`G-A a = ${a} plant N_i = 0 at Z0: kernel A ${fmt(unbits(k0.a))}, |A - A_th| = ${d0.toExponential(3)} (${(d0 / bar).toExponential(2)} of the bar): ${p1 ? 'convicts' : 'MISSED'}`);
  // the positive control: the record's empty start at its late z0
  const kl = cell(dir, latePre, kappa);
  const rl = ref(latePre, kappa, '32,64,128', '32,64,128', true);
  const dl = Math.abs(unbits(kl.a) - unbits(rl.a));
  say(`G-A a = ${a} control (empty start at the record's late z0): kernel ${fmt(unbits(kl.a))}, platform ${rl.a_fmt} against the record's A_late ${recLate}; |kernel - platform| ${(dl / bar).toExponential(2)} of the bar${rl.a_fmt === recLate ? '' : '; the platform string DIFFERS from the record'}`);
  // plant 2: labelled 32, 64, 128, built at 32, 64, 256
  const r2p = ref('ga_th', kappa, '32,64,256', '32,64,128', false);
  const p2 = r4 && !(r2p.order >= 0.98 && r2p.order <= 1.05);
  say(`G-A a = ${a} plant ladder built at 32, 64, 256 labelled 32, 64, 128: order ${r2p.order.toFixed(4)}: ${p2 ? 'convicts' : 'MISSED'}`);
  green &&= r1 && r2 && r3 && r4 && p1 && p2;
}
say(`G-A row 1 (both widths): ${row1all.every(Boolean) ? 'GREEN' : 'RED'}`);
say(green ? 'G-A GREEN' : 'G-A RED');
writeFileSync(outPath, log.join('\n') + '\n');
process.exit(green ? 0 : 1);
