// One production run of the HAND-5 electron tier on the device (SPEC_HAND5_ELECTRON section 8, lane L2's l2gpu_run.mjs
// forked): beat P at one (lam, plants, level), every direction, in slices that resume from disk. Each slice is one device
// job under gpurun.sh (the GPU lock held for the device's work alone). The host combines the directions' partials in
// rising d by Neumaier's rule, then L2G7's audit: (i) coverage, (ii) every direction's tot_3 equal in bits to the WASM
// kernel's l2_vol_dir(d), (iii) the quadrupole channels below 1e-10, (iv) every d = s + 1009 i recomputed by the WASM
// kernel's h5e_dir, its 24 partials equal in bits. A red audit voids the run.
// usage: node h5egpu_run.mjs <lam> <plants> <level> --dir <run dir> [--slices N] [--seed s] [--bin path] [--no-audit]
//   [--wasm path --form f]: HAND-8's mass form (SPEC_HAND8_MASS), set by h5e_form before the image is taken
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { here, KDIR, hex, wasmKernel, H5IMG, writeJob, neumaier, BIN } from './h5egpu_lib.mjs';

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const lam = Number(a[0]), plants = Number(a[1]), level = Number(a[2]);
const dir = opt('--dir', null);
if (!dir) throw new Error('--dir');
mkdirSync(dir, { recursive: true });
const nsl = Number(opt('--slices', '8'));
const bin = opt('--bin', BIN);
const seed = Number(opt('--seed', '20261213'));
const wasm = opt('--wasm', join(KDIR, 'kernel_h5e.wasm'));
const form = opt('--form', null);
const passOpts = [];
for (const k of ['--bs', '--shape', '--chunk', '--budget']) if (a.includes(k)) passOpts.push(k, opt(k));
const X = await wasmKernel(wasm);
if (X.l2_world(0, 0, 0) !== 1 || X.l2_level(level) !== 1) throw new Error('refused');
X.h5e_init();
if (X.h5e_set(lam, plants) !== 1) throw new Error('h5e_set refused');
if (form !== null && X.h5e_form(Number(form)) !== 1) throw new Error('h5e_form refused');
const ndir = X.l2_ndir(), nrad = X.l2_nrad();
const images = new H5IMG();
images.add(X);
const t0 = performance.now();
const log = (s) => { console.error(s); writeFileSync(join(dir, 'progress.log'), s + '\n', { flag: 'a' }); };
// --slice s runs that one slice and exits; --combine runs none and combines the slices on disk
const only = opt('--slice', null), combineOnly = a.includes('--combine');
// --plan: parse, set up the world and the rule, print the plan and exit; the device is not touched
if (a.includes('--plan')) {
  const sl = [];
  for (let s = 0; s < nsl; s++) sl.push([Math.floor((ndir * s) / nsl), Math.floor((ndir * (s + 1)) / nsl)]);
  console.log(JSON.stringify({ plan: true, lam, plants, level, form, wasm, ndir, nrad, points: ndir * nrad, slices: sl.length, only, combineOnly, bin, passOpts,
    first_slice: sl[0], last_slice: sl[sl.length - 1], bin_exists: existsSync(bin), dir }));
  process.exit(0);
}
for (let s = 0; s < nsl; s++) {
  if (combineOnly || (only !== null && Number(only) !== s)) continue;
  const d0 = Math.floor((ndir * s) / nsl), d1 = Math.floor((ndir * (s + 1)) / nsl);
  const fout = join(dir, `slice${s}.out`), fdone = join(dir, `slice${s}.json`);
  if (existsSync(fdone)) continue;
  const fin = join(dir, `slice${s}.in`);
  writeJob(fin, images, [[['u32', 0], ['i32', d0], ['i32', d1]]]);
  const r = spawnSync(join(here, 'gpurun.sh'), [bin, 'run', fin, fout, ...passOpts], { maxBuffer: 1 << 26 });
  const text = r.stdout.toString().trim();
  if (r.status !== 0) { log(`slice ${s} [${d0}, ${d1}) exit ${r.status}: ${r.stderr.toString().slice(-400)}`); process.exit(r.status || 1); }
  const js = JSON.parse(text.split('\n').pop());
  writeFileSync(fdone, JSON.stringify({ d0, d1, ...js, totals: undefined }) + '\n');
  log(`slice ${s} [${d0}, ${d1}) ${js.points} points ${js.secs_run} s ${js.pts_per_s} pts/s flags ${js.error_flags}`);
}
if (only !== null) process.exit(0);
// gather in rising d
const parts = [], counts = [], dirs = [];
let flags = 0, secs = 0;
for (let s = 0; s < nsl; s++) {
  const d0 = Math.floor((ndir * s) / nsl);
  const out = readFileSync(join(dir, `slice${s}.out`));
  const js = JSON.parse(readFileSync(join(dir, `slice${s}.json`), 'utf8'));
  flags += js.error_flags; secs += js.secs_run;
  for (let j = 0; j < out.length / 200; j++) {
    parts.push(new Float64Array(out.buffer.slice(out.byteOffset + j * 200, out.byteOffset + j * 200 + 192)));
    counts.push(Number(out.readBigInt64LE(j * 200 + 192)));
    dirs.push(d0 + j);
  }
}
const tot = neumaier(parts);
const tp3 = (2 * Math.PI) ** 3, c0 = 1 / (24 * Math.PI * Math.PI);
const Xc = (pv) => -(pv / tp3 + c0);
const xs = [Xc(tot[0]), Xc(tot[1]), Xc(tot[2])];
const rec = {
  tier: 'HAND-5 electron', lam, plants, level, form: form === null ? 0 : Number(form), wasm: wasm.split('/').pop(), ndir, nrad, dirs: dirs.length, points: counts.reduce((s, c) => s + (c > 0 ? c : 0), 0),
  tot: tot.map(hex), pv: [tot[0], tot[1], tot[2]], x: xs, x_mean: (xs[0] + xs[1] + xs[2]) / 3,
  int_a: tot[7], int_b: [tot[0] - tot[7], tot[1] - tot[7], tot[2] - tot[7]],
  vol: tot[3], quad: [tot[4], tot[5], tot[6]], core: [tot[8] / 6.39, tot[9] / 6.39, tot[10] / 6.39],
  opts: passOpts, error_flags: flags, secs_device: secs, secs_total: (performance.now() - t0) / 1000,
  kernel_digest: createHash('sha256').update(readFileSync(wasm)).digest('hex'),
  gpu_digest: createHash('sha256').update(readFileSync(bin)).digest('hex'),
};
if (!a.includes('--no-audit')) {
  const seen = new Uint8Array(ndir); let dup = 0;
  for (const d of dirs) { if (seen[d]) dup++; seen[d] = 1; }
  const absent = seen.reduce((s, v) => s + (v ? 0 : 1), 0);
  const cov = absent === 0 && dup === 0 && counts.every((c) => c === nrad) && rec.points === ndir * nrad;
  let volBad = 0;
  for (let j = 0; j < dirs.length; j++) if (hex(X.l2_vol_dir(dirs[j])) !== hex(parts[j][3])) volBad++;
  const quadOk = Math.abs(tot[4]) < 1e-10 && Math.abs(tot[5]) < 1e-10 && Math.abs(tot[6]) < 1e-10;
  const s = seed % 1009; let smpN = 0, smpBad = 0;
  for (let d = s; d < ndir; d += 1009) {
    smpN++;
    const c = X.h5e_dir(d);
    const p = Array.from(new Float64Array(X.memory.buffer, 0x1F50200, 24)).map(hex);
    if (c !== counts[d] || JSON.stringify(p) !== JSON.stringify(Array.from(parts[d]).map(hex))) smpBad++;
  }
  rec.audit = { coverage: { ok: cov, absent, duplicated: dup }, volume: { ok: volBad === 0, differ: volBad },
    quadrupole: { ok: quadOk }, sample: { ok: smpBad === 0, s, directions: smpN, differ: smpBad } };
  rec.audit.ok = cov && volBad === 0 && quadOk && smpBad === 0;
}
rec.void = (rec.audit ? !rec.audit.ok : false) || flags !== 0;
writeFileSync(join(dir, 'record.json'), JSON.stringify(rec) + '\n');
console.log(JSON.stringify(rec));
