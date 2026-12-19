// SPEC_L2_AMEND3 section 3 on the lane: the calibration pass over every direction of one world at one rule (the
// kernel's l2_cal_dir, one thread a direction), the 8 totals by SPEC_L2 section 3's host rule (rising d, Neumaier).
// usage: node calrun.mjs <kind> <mask> <offset> <m,ng,panel,ngi,mw,ngw,rk,fk> [--bin path] [--wasm path] [--parts f] [--out f]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { KDIR, hex, wasmKernel, Images, writeJob, runGpu, tmpdir, BIN } from './l2gpu_lib.mjs';

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const [kind, mask, off] = a.slice(0, 3).map(Number);
const rule = a[3].split(',').map(Number);
const bin = opt('--bin', BIN), wasm = opt('--wasm', join(KDIR, 'kernel.wasm'));
const X = await wasmKernel(wasm);
if (X.l2_world(kind, mask, off) !== 1 || X.l2_rule2(...rule) !== 1) throw new Error('refused');
const ndir = X.l2_ndir(), nrad = X.l2_nrad();
const images = new Images(); images.add(X);
const dir = tmpdir(`cal_${kind}_${mask}_${off}_${rule.join('_')}_${process.pid}`);
const items = []; for (let d = 0; d < ndir; d++) items.push([['u32', 0], ['i32', d]]);
writeJob(join(dir, 'cal.in'), images, items);
const t0 = performance.now();
const { json, out } = runGpu('cal', join(dir, 'cal.in'), join(dir, 'cal.out'), [], bin);
const s = new Float64Array(8), c = new Float64Array(8);
let bad = 0, pts = 0;
for (let d = 0; d < ndir; d++) {
  const k = out.readDoubleLE(d * 72 + 64);
  if (k !== nrad) bad++; else pts += k;
  for (let i = 0; i < 8; i++) {
    const p = out.readDoubleLE(d * 72 + 8 * i); const t = s[i] + p;
    if (Math.abs(s[i]) >= Math.abs(p)) c[i] += (s[i] - t) + p; else c[i] += (p - t) + s[i];
    s[i] = t;
  }
}
const tot = Array.from(s, (x, i) => x + c[i]);
if (opt('--parts', null)) writeFileSync(opt('--parts'), out);
const rec = { kind, mask, off, rule, ndir, nrad, points: pts, dirs_with_wrong_count: bad, cal: tot, cal_hex: tot.map(hex),
  error_flags: json.error_flags, void: json.error_flags !== 0 || bad !== 0, secs: (performance.now() - t0) / 1000,
  kernel_digest: createHash('sha256').update(readFileSync(wasm)).digest('hex'), gpu_digest: createHash('sha256').update(readFileSync(bin)).digest('hex') };
if (opt('--out', null)) writeFileSync(opt('--out'), JSON.stringify(rec) + '\n');
console.log(JSON.stringify(rec));
