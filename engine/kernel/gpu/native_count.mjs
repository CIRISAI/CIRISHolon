// Memory traffic a point on the GPU (NATIVE.md): a build made with L2GPU_COUNT=1 counts every word its instance loads or
// stores through memory (the port: every access of the map; the native layout: every WORK, image and OUT word it
// reads or writes; registers are not memory). Run in `point` mode on L2G2(b)'s points (opcount/out/), each point's
// ten outputs also compared in bits with the WASM kernel's l2_point.
// usage: node native_count.mjs <bin> <points.txt> <kind> <mask> <offset> [npoints]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUT, hex, wasmKernel, Images, writeJob, runGpu, f64s, tmpdir } from './l2gpu_lib.mjs';
const [bin, file, kind, mask, off, np] = process.argv.slice(2);
const X = await wasmKernel();
if (X.l2_world(+kind, +mask, +off) !== 1) throw new Error('refused');
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const F = (h) => { bb[0] = BigInt('0x' + h); return ff[0]; };
let pts = readFileSync(file, 'utf8').trim().split('\n').map((l) => l.split(' ').map(F));
if (np) pts = pts.slice(0, +np);
const images = new Images(); const img = images.add(X);
const want = pts.map((p) => { X.l2_point(p[0], p[1], p[2]); const d = new DataView(X.memory.buffer); return Array.from({ length: 10 }, (_, i) => hex(d.getFloat64(OUT + 8 * i, true))); });
const dir = tmpdir('count_' + process.pid);
writeJob(join(dir, 'in'), images, pts.map((p) => [['u32', img], ['f64', p[0]], ['f64', p[1]], ['f64', p[2]]]));
const { json, out } = runGpu('point', join(dir, 'in'), join(dir, 'out'), [], bin);
const got = f64s(out);
let eq = 0; pts.forEach((_, i) => { if (JSON.stringify(got.slice(10 * i, 10 * i + 10)) === JSON.stringify(want[i])) eq++; });
const c = json.count || {};
const per = (x) => (x / c.instances).toFixed(0);
console.log(JSON.stringify({ layout: json.layout, points: pts.length, bit_equal_to_wasm: eq, error_flags: json.error_flags,
  words_loaded_a_point: +per(c.words_loaded), words_stored_a_point: +per(c.words_stored),
  bytes_a_point: Math.round(8 * (c.words_loaded + c.words_stored) / c.instances) }));
process.exit(eq === pts.length && json.error_flags === 0 ? 0 : 1);
