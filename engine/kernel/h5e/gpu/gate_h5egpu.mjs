// The HAND-5 electron tier on the device, gate H5E-G1 on the device (SPEC_HAND5_ELECTRON section 8): every h5e_sigma and
// h5e_point pin of pins_h5e.json computed by h5egpu equals the pin in every bit (the referee's, which the WASM kernel
// matches by H5E-G1(a)); the error flags all clear. Run it inside the GPU lock.
// With --h8e the pins are pins_h8e.json (SPEC_HAND8_MASS G-M0 (ii)): each row [f, lam, ...] sets h5e_form (f) and h5e_set (lam, 0).
// usage: node gate_h5egpu.mjs [--bin path] [--pins path] [--max N] [--wasm path] [--h8e]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { here, KDIR, H5IMG, F, hex, wasmKernel, writeJob, runGpu, tmpdir, f64s } from './h5egpu_lib.mjs';

const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const bin = opt('--bin', join(here, 'build', 'h5egpu'));
const h8e = a.includes('--h8e');
const pins = JSON.parse(readFileSync(opt('--pins', join(KDIR, h8e ? 'pins_h8e.json' : 'pins_h5e.json')), 'utf8'));
const max = Number(opt('--max', '1e12'));
const X = await wasmKernel(opt('--wasm', join(KDIR, 'kernel_h5e.wasm')));
X.l2_world(0, 0, 0);
X.l2_level(1);
X.h5e_init();
const images = new H5IMG();
const dir = tmpdir('gate_' + process.pid);
let ok = true;
for (const mode of ['sigma', 'point']) {
  const rows = pins[mode].slice(0, max);
  const items = rows.map((r) => {
    if (h8e) { X.h5e_form(r[0]); X.h5e_set(F(r[1]), 0); } else X.h5e_set(F(r[0]), r[1]);
    const im = images.add(X);
    const args = mode === 'sigma' ? r.slice(2, 9) : r.slice(2, 5);
    return [['u32', im], ...args.map((v) => ['f64', F(v)])];
  });
  const fin = join(dir, mode + '.in'), fout = join(dir, mode + '.out');
  writeJob(fin, images, items);
  const { json, out } = runGpu(mode, fin, fout, [], bin);
  const nr = mode === 'sigma' ? 41 : 15, nw = mode === 'sigma' ? 40 : 14;
  const words = f64s(out);
  let bad = 0;
  rows.forEach((r, i) => {
    const want = mode === 'sigma' ? r[9] : r[5];
    const got = words.slice(i * nr, i * nr + nw);
    const rc = F(words[i * nr + nw]);
    const k = got.findIndex((v, kk) => v !== want[kk]);
    if (k >= 0 || rc !== 1) { bad++; if (bad <= 5) console.log(`  ${mode} row ${i}: rc ${rc}, word ${k}: device ${got[k]} pin ${want[k]}`); }
  });
  const pass = bad === 0 && json.error_flags === 0;
  if (!pass) ok = false;
  console.log(`H5E-G1 device ${mode}: ${rows.length} calls, ${bad} differing, error flags ${json.error_flags}, ${json.secs_total} s: ${pass ? 'PASS' : 'FAIL'}`);
}
console.log(`H5E-G1 device ${ok ? 'PASS' : 'FAIL'} (${bin})`);
process.exit(ok ? 0 : 1);
