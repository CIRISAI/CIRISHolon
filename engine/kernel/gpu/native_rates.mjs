// Rates on worlds other than P and d9, at gate-sized point sets only (NATIVE.md): the 38 directions of the dir script
// at level 2 that L2G8 already carries for the world (SPEC_L2_AMEND1 section 5 (c)), the list repeated R times in one
// launch of the production path (kfold, kpoint, ksum) so that the card is filled. Each direction's 24 partials are
// compared in bits with the WASM kernel's l2_dir at that direction and reported only as equal or not; no sum over
// directions is formed and no partial is printed (the census's blindness).
// usage: node native_rates.mjs <kind> <mask> <offset> --bin path [--reps R] [--level L]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { KDIR, PART, wasmKernel, Images, writeJob, runGpu, tmpdir } from './l2gpu_lib.mjs';
const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
const [kind, mask, off] = a.slice(0, 3).map(Number);
const bin = opt('--bin'), reps = Number(opt('--reps', '64')), level = Number(opt('--level', '2'));
const pins = JSON.parse(readFileSync(join(KDIR, 'pinsl2.json'), 'utf8'));
let lv = 0; const ds = [];
for (const c of pins.calls) {
  if (c.s !== 'dir') continue;
  if (c.op === 'l2_level') { lv = c.a[0]; continue; }
  if (c.op === 'l2_dir' && lv === level && !ds.includes(c.a[0])) ds.push(c.a[0]);
}
const d38 = ds.slice(0, 38);
const X = await wasmKernel();
if (X.l2_world(kind, mask, off) !== 1 || X.l2_level(level) !== 1) throw new Error('refused');
const images = new Images(); images.add(X);
const want = d38.map((d) => { const cnt = X.l2_dir(d); return Buffer.concat([Buffer.from(new Uint8Array(X.memory.buffer, PART, 192)), (() => { const b = Buffer.alloc(8); b.writeBigInt64LE(BigInt(cnt)); return b; })()]); });
const items = []; for (let r = 0; r < reps; r++) for (const d of d38) items.push([['u32', 0], ['i32', d]]);
const dir = tmpdir(`rates_${kind}_${mask}_${off}_${process.pid}`);
writeJob(join(dir, 'in'), images, items);
const { json, out } = runGpu('dirs', join(dir, 'in'), join(dir, 'out'), [], bin);
let eq = 0;
for (let i = 0; i < items.length; i++) if (out.subarray(200 * i, 200 * i + 200).equals(want[i % d38.length])) eq++;
console.log(JSON.stringify({ layout: json.layout, world: [kind, mask, off], level, directions: d38.length, reps, dirs: json.dirs,
  points: json.points, secs_run: json.secs_run, pts_per_s: json.pts_per_s, partials_bit_equal_to_wasm: `${eq} of ${items.length}`,
  error_flags: json.error_flags }));
process.exit(eq === items.length && json.error_flags === 0 ? 0 : 1);
