// JP11 on the lane (SPEC_L2_AMEND3 section 6): at the order-10 depth-21 rule (21, 10, 0.125, 10, 21, 10, 5, 2), L = 440,
// the named direction d* = 383,230 and its neighbours run on the lane's production path; the plant zeroes d*'s partials
// (as LP15zero does) and L2G7 (ii), every direction's tot_3 against the WASM kernel's l2_vol_dir in bits, is read on the
// slice, with and without the plant. (A full run of the rule is 1.34e9 points; the audit reads each direction alone.)
import { join } from 'node:path';
import { H2, hex, wasmKernel, Images, writeJob, runGpu, tmpdir, BIN } from './l2gpu_lib.mjs';
const X = await wasmKernel();
if (X.l2_world(0, 0, 0) !== 1 || X.l2_rule2(21, 10, 0.125, 10, 21, 10, 5, 2) !== 1) throw new Error('refused');
const L = 440, iu = L / 2 + 21 * 10, dStar = (L + iu) * L + iu;
const ds = [dStar - 2, dStar - 1, dStar, dStar + 1, dStar + 2];
const images = new Images(); images.add(X);
const dir = tmpdir('jp11');
writeJob(join(dir, 'in'), images, ds.map((d) => [['u32', 0], ['i32', d]]));
const { json, out } = runGpu('dirs', join(dir, 'in'), join(dir, 'out'), [], process.env.L2GPU_BIN || BIN);
for (const plant of [false, true]) {
  let bad = 0;
  ds.forEach((d, j) => {
    let t3 = out.readDoubleLE(j * 200 + 24);
    if (plant && d === dStar) t3 = 0;
    if (hex(t3) !== hex(X.l2_vol_dir(d))) bad++;
  });
  console.log(`${plant ? 'PLANT JP11 (d* zeroed)' : 'unplanted'}: d* = ${dStar}; L2G7 (ii) on ${ds.length} directions: ${bad} differ -> ${bad ? 'RED' : 'green'}; error flags ${json.error_flags}`);
}
