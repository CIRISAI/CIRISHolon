// L2G5 kernel side: l2_point on a file of points (hex bits, one point a line), single thread, passes of at least
// `secs` seconds; prints ns per point of each pass. usage: node benchl2.mjs <kind> <mask> <off> <points file> <secs> [wasm]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const [kind, mask, off] = process.argv.slice(2, 5).map(Number);
const file = process.argv[5], secs = Number(process.argv[6]);
const wasm = process.argv[7] ?? join(here, 'kernel.wasm');
const X = (await WebAssembly.instantiate(new WebAssembly.Module(readFileSync(wasm)), {})).exports;
X.l2_init();
if (X.l2_world(kind, mask, off) !== 1) throw new Error('refused');
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const F = (h) => { bb[0] = BigInt('0x' + h); return ff[0]; };
const pts = readFileSync(file, 'utf8').trim().split('\n').map((l) => l.split(' ').map(F));
const t0 = performance.now();
for (;;) {
  const t = performance.now();
  for (const p of pts) X.l2_point(p[0], p[1], p[2]);
  const ns = ((performance.now() - t) * 1e6) / pts.length;
  console.log(`kernel pass: ${ns.toFixed(0)} ns a point`);
  if (performance.now() - t0 >= secs * 1000) break;
}
