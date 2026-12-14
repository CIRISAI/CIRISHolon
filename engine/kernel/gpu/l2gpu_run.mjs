// One production run of the GPU kernel (SPEC_L2_AMEND1): one world at one level, every direction, with L2G7's audit.
// The world-and-rule image is the WASM kernel's own (l2_world, l2_level); the device computes every direction's 24
// partials (kfold, kpoint one thread a point, ksum one thread a direction); the host combines them in rising d by
// Neumaier's rule (in l2gpu, and again here from the returned partials: the two must agree in every bit).
// L2G7 (a gate of every production run): (i) coverage, (ii) every direction's tot_3 equal in bits to the WASM kernel's
// l2_vol_dir(d), (iii) the quadrupole integrals below 1e-10, (iv) every d = s + 1009 i recomputed by the WASM kernel's
// l2_dir, its 24 partials equal in bits. A red audit voids the run.
// Writes a record in l2run.mjs's form (plus the lane's fields) to --out.
// usage: node l2gpu_run.mjs <kind> <mask> <offset> <level> [--out f] [--seed s] [--bin path] [--bs N] [--shape A|B]
//        [--chunk D] [--shards K] [--plant LP15zero|LP15drop] [--no-audit]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { KDIR, H2, PART, hex, wasmKernel, Images, writeJob, runGpu, tmpdir, neumaier, BIN } from './l2gpu_lib.mjs';

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const [kind, mask, off, level] = a.slice(0, 4).map(Number);
const bin = opt('--bin', BIN);
const seed = Number(opt('--seed', String(Date.now() % 1000003)));
const plant = opt('--plant', null);
const passOpts = [];
for (const k of ['--bs', '--shape', '--chunk', '--shards', '--budget']) if (a.includes(k)) passOpts.push(k, opt(k));

// SPEC_L2 section 12: the first act of a slice, before the CUDA context opens: no LOCK-ENTROPY or ARRAY-DRIVE-1 GPU
// phase running or waiting, and no process on the GPU; otherwise exit 75 (resubmit) without touching the device
{
  const { execFileSync } = await import('node:child_process');
  let st = '';
  try { st = execFileSync(process.env.HOME + '/.local/bin/grace-sched', ['status']).toString(); } catch {}
  const blocking = st.split('\n').filter((l) => /holon:(LOCK-ENTROPY|ARRAY-DRIVE-1)/.test(l) && /GPU|gpu/.test(l));
  const smi = execFileSync('nvidia-smi', ['--query-compute-apps=pid', '--format=csv,noheader']).toString().trim();
  if (blocking.length || smi) { console.error('GPU not free (' + (blocking[0] || 'nvidia-smi: ' + smi) + '): resubmit'); process.exit(75); }
}
const t0 = performance.now();
const X = await wasmKernel(opt('--wasm', join(KDIR, 'kernel.wasm')));
// SPEC_L2_AMEND3: --rule m,ng,panel,ngi,mw,ngw,rk,fk runs l2_rule2 in place of the level; --prerule (same form) is called
// with l2_rule2 before the level or rule (LJ2 (c): the level after a fac_k = 2 rule)
const ruleOf = (s) => s.split(',').map(Number);
if (X.l2_world(kind, mask, off) !== 1) throw new Error('refused');
if (opt('--prerule', null) && X.l2_rule2(...ruleOf(opt('--prerule'))) !== 1) throw new Error('prerule refused');
if (opt('--rule', null)) { if (X.l2_rule2(...ruleOf(opt('--rule'))) !== 1) throw new Error('rule refused'); }
else if (X.l2_level(level) !== 1) throw new Error('refused');
const ndir = X.l2_ndir(), nrad = X.l2_nrad();
const images = new Images();
images.add(X);
const dir = tmpdir(`run_${kind}_${mask}_${off}_L${level}_${process.pid}`);
const fin = join(dir, 'run.in'), fout = join(dir, 'run.out');
writeJob(fin, images, [[['u32', 0], ['i32', 0], ['i32', ndir]]]);
const tg0 = performance.now();
const { json, out } = runGpu('run', fin, fout, passOpts, bin);
const tg1 = performance.now();

// the returned directions: 25 words each (24 partials, count) in rising d
let parts = [], counts = [], dirsReturned = [];
for (let j = 0; j < out.length / 200; j++) {
  parts.push(new Float64Array(out.buffer.slice(out.byteOffset + j * 200, out.byteOffset + j * 200 + 192)));
  counts.push(Number(out.readBigInt64LE(j * 200 + 192)));
  dirsReturned.push(j);
}
// PLANT LP15 (SPEC_L2 section 10): the named direction d* = ((2 0 + 1) L + iu*) L + iu*, iu* = L/2 + m ng
const md = new DataView(X.memory.buffer).getInt32(H2 + 52, true), ngd = new DataView(X.memory.buffer).getInt32(H2 + 56, true);
const L = 2 * (md + 1) * ngd;
const iuStar = L / 2 + md * ngd, dStar = (1 * L + iuStar) * L + iuStar;
if (plant === 'LP15zero') parts[dStar] = new Float64Array(24);
if (plant === 'LP15drop') { parts.splice(dStar, 1); counts.splice(dStar, 1); dirsReturned.splice(dStar, 1); }

const tot = neumaier(parts);
const totHex = tot.map(hex);
const agree = json.totals && json.totals[0] ? JSON.stringify(json.totals[0].tot) === JSON.stringify(totHex) : false;
const tp3 = (2 * Math.PI) ** 3, c0 = 1 / (24 * Math.PI * Math.PI);
const Xc = (pv) => -(pv / tp3 + c0);
const rec = {
  kind, mask, off, level, rule: opt('--rule', null), prerule: opt('--prerule', null),
  header_rule: (() => { const d = new DataView(X.memory.buffer); return [52, 56, 60].map((o) => d.getInt32(H2 + o, true)).concat([d.getFloat64(H2 + 64, true)], [72, 76, 80, 136, 140].map((o) => d.getInt32(H2 + o, true)), [d.getFloat64(H2 + 112, true), d.getFloat64(H2 + 128, true)]); })(),
  ndir, nrad, dirs: dirsReturned.length, points: counts.reduce((s, c) => s + (c > 0 ? c : 0), 0),
  dirs_with_wrong_count: counts.filter((c) => c !== nrad).length,
  secs: (performance.now() - t0) / 1000, threads: 'gpu',
  tot: totHex,
  pv: [tot[0], tot[1], tot[2]], x: [Xc(tot[0]), Xc(tot[1]), Xc(tot[2])],
  pv_in: [tot[0] - tot[16], tot[1] - tot[17], tot[2] - tot[18]], pv_out: [tot[16], tot[17], tot[18]],
  vol: tot[3], quad: [tot[4], tot[5], tot[6]], core: [tot[8] / 6.39, tot[9] / 6.39, tot[10] / 6.39],
  device_tot: json.totals && json.totals[0] ? json.totals[0].tot : null,
  gpu: { ...json, totals: undefined, stderr: undefined, host_sum_equals_device_host_sum: agree, opts: passOpts, plant,
    secs_gpu_job: (tg1 - tg0) / 1000 },
  lane_digest: createHash('sha256').update(out).digest('hex'),
  kernel_digest: createHash('sha256').update(readFileSync(opt('--wasm', join(KDIR, 'kernel.wasm')))).digest('hex'),
  gpu_digest: createHash('sha256').update(readFileSync(bin)).digest('hex'),
};

// ---- L2G7
if (!a.includes('--no-audit')) {
  const ta = performance.now();
  // (i) coverage: every d in [0, ndir) returned exactly once, each with nrad points; counts are the sums returned
  const seen = new Uint8Array(ndir); let dup = 0;
  for (const d of dirsReturned) { if (seen[d]) dup++; seen[d] = 1; }
  const absent = seen.reduce((s, v) => s + (v ? 0 : 1), 0);
  const cov = absent === 0 && dup === 0 && rec.dirs_with_wrong_count === 0 && rec.dirs === ndir && rec.points === ndir * nrad;
  // (ii) every direction's volume against l2_vol_dir, in bits
  let volBad = 0, volFirst = -1;
  for (let j = 0; j < dirsReturned.length; j++) {
    const d = dirsReturned[j];
    const v = X.l2_vol_dir(d);
    if (hex(v) !== hex(parts[j][3])) { volBad++; if (volFirst < 0) volFirst = d; }
  }
  // (iii) the quadrupole integrals
  const quadOk = Math.abs(tot[4]) < 1e-10 && Math.abs(tot[5]) < 1e-10 && Math.abs(tot[6]) < 1e-10;
  // (iv) the sample d = s + 1009 i recomputed by the WASM kernel
  const s = seed % 1009; let smpN = 0, smpBad = 0;
  const pos = new Map(dirsReturned.map((d, j) => [d, j]));
  for (let d = s; d < ndir; d += 1009) {
    smpN++;
    const c = X.l2_dir(d);
    const p = Array.from(new Float64Array(X.memory.buffer, PART, 24)).map(hex);
    const j = pos.get(d);
    if (j === undefined || c !== counts[j] || JSON.stringify(p) !== JSON.stringify(Array.from(parts[j]).map(hex))) smpBad++;
  }
  rec.audit = {
    coverage: { ok: cov, absent, duplicated: dup, dirs: rec.dirs, points: rec.points },
    volume: { ok: volBad === 0, differ: volBad, first: volFirst, checked: dirsReturned.length },
    quadrupole: { ok: quadOk, quad: rec.quad },
    sample: { ok: smpBad === 0, seed, s, directions: smpN, differ: smpBad },
    d_star: dStar, secs: (performance.now() - ta) / 1000,
  };
  rec.audit.ok = cov && volBad === 0 && quadOk && smpBad === 0;
  rec.void = !rec.audit.ok || json.error_flags !== 0;
} else rec.void = json.error_flags !== 0;
if (opt('--parts', null)) writeFileSync(opt('--parts'), out);
const o = opt('--out', null);
if (o) writeFileSync(o, JSON.stringify(rec) + '\n');
console.log(JSON.stringify(rec));
