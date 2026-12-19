// G-BIT for the RIPPLES hosts (RIPPLES-1 G-BIT, RIPPLES-2 G-BIT; ruling 1 item 2 for G-BIT-P): every record of a job file (tag 1
// batches of one lane) run on the device unit and on the certified kernel, equal in all 48 outputs and with no guard flag, EXACT.
// usage: node ripples_dev.mjs <jobs.bin> <device binary> <C|D> <workdir> [block grid launches] [--differ-out <file>]
// The device call itself runs inside engine/kernel/gate_s1x/gpu_run.sh (the scheduler and the device lock): this script is
// invoked as that command. With --prep it forms the kernel's outputs and the device's input outside the lock and exits; the device
// binary then runs alone inside the lock (<device> rec in.bin out.bin <block> <grid> <launches> 1); --cmp compares outside it.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const pos = process.argv.slice(2).filter((x, i, a) => !x.startsWith('--') && !(i > 0 && a[i - 1] === '--differ-out'));
const [jobsPath, devBin, laneS, work, blk = '256', grid = '0', launches = '1'] = pos;
const lane = laneS === 'C' ? 0 : 1;
mkdirSync(work, { recursive: true });
const wasm = readFileSync(join(here, '..', 'kernel.wasm'));
// the certified 950-page kernel, and the joined 5788-page kernel of amendment 9 (XW0: every earlier pin byte-identical on it)
const CERTS = ['60a466815a693614e8848bbc1bd7323139b418eaacafde498a3d5170ece73be9', '4134a5bc22149e92f0d6bae7974aef9c8c194e584f9e33e4fec87b585955e4ed'];
const CERT = CERTS[0];
if (!CERTS.includes(createHash('sha256').update(wasm).digest('hex'))) { console.error('ripples_dev: the kernel is not the certified one'); process.exit(4); }
const K = new WebAssembly.Instance(new WebAssembly.Module(wasm), {}).exports;
K.sxc_init(); K.sxd_init();
const io = lane === 0 ? 0x38E0000 + 0xCF000 : 0x3AE0000 + 0x1000;
const jb = readFileSync(jobsPath);
const J = new BigUint64Array(jb.buffer, jb.byteOffset, jb.length / 8);
const recs = []; // [fn, inputs(16)]
let p = 0;
while (p < J.length) {
  const tag = J[p++];
  if (tag !== 1n) throw new Error('ripples_dev: only batches');
  const l = Number(J[p]), fn = J[p + 1], n = Number(J[p + 2]);
  p += 3;
  if (l !== lane) throw new Error('ripples_dev: one lane per job file');
  for (let i = 0; i < n; i++) recs.push([fn, J.slice(p + 16 * i, p + 16 * i + 16)]);
  p += 16 * n;
}
// the kernel
const kout = [];
const split = process.argv.includes('--prep') ? 'prep' : process.argv.includes('--cmp') ? 'cmp' : '';
if (split === 'cmp') {
  const kb = readFileSync(join(work, 'kout.bin'));
  const KB = new BigUint64Array(kb.buffer.slice(kb.byteOffset, kb.byteOffset + kb.length));
  for (let i = 0; i < recs.length; i++) kout.push(KB.slice(48 * i, 48 * i + 48));
} else
for (let c0 = 0; c0 < recs.length;) {
  const fn = recs[c0][0];
  let m = 0;
  while (c0 + m < recs.length && m < 128 && recs[c0 + m][0] === fn) m++;
  const dv = new DataView(K.memory.buffer);
  for (let i = 0; i < m; i++) recs[c0 + i][1].forEach((w, j) => dv.setBigUint64(io + 512 * i + 8 * j, w, true));
  lane === 0 ? K.sxc_batch(Number(fn), m) : K.sxd_batch(Number(fn), m);
  const dv2 = new DataView(K.memory.buffer);
  for (let i = 0; i < m; i++) kout.push(BigUint64Array.from({ length: 48 }, (_, j) => dv2.getBigUint64(io + 512 * i + 128 + 8 * j, true)));
  c0 += m;
}
if (split === 'prep') {
  const KB = new BigUint64Array(48 * recs.length);
  kout.forEach((o, i) => KB.set(o, 48 * i));
  writeFileSync(join(work, 'kout.bin'), new Uint8Array(KB.buffer));
}
// the device
const inb = new BigUint64Array(1 + 17 * recs.length);
inb[0] = BigInt(recs.length);
recs.forEach(([fn, r], i) => { inb[1 + 17 * i] = fn; inb.set(r, 2 + 17 * i); });
writeFileSync(join(work, 'in.bin'), new Uint8Array(inb.buffer));
if (split === 'prep') { console.log(`ripples_dev prep: ${recs.length} records; kernel outputs and the device input in ${work}`); process.exit(0); }
if (split === '') execFileSync(devBin, ['rec', join(work, 'in.bin'), join(work, 'out.bin'), blk, grid, launches, '1'], { stdio: 'inherit' });
const ob = readFileSync(join(work, 'out.bin'));
const O = new BigUint64Array(ob.buffer, ob.byteOffset, ob.length / 8);
let differ = 0, flags = 0;
const byFn = {};
recs.forEach(([fn], i) => {
  const f = Number(fn);
  byFn[f] = byFn[f] || [0, 0];
  byFn[f][0]++;
  let same = true;
  for (let j = 0; j < 48; j++) if (O[49 * i + j] !== kout[i][j]) same = false;
  if (O[49 * i + 48] !== 0n) flags++;
  if (!same) { differ++; byFn[f][1]++; }
});
const di = process.argv.indexOf('--differ-out');
if (di > 0) { const L = []; recs.forEach((_, i) => { let d = false; for (let j = 0; j < 48; j++) if (O[49 * i + j] !== kout[i][j]) d = true; if (d) L.push(i); }); writeFileSync(process.argv[di + 1], L.join('\n') + '\n'); }
console.log(`G-BIT lane ${laneS}: ${recs.length} records, ${differ} differ from the kernel in bits, ${flags} guard flags; by fn ${JSON.stringify(byFn)}; device ${devBin}`);
console.log(differ === 0 && flags === 0 ? 'G-BIT GREEN' : 'G-BIT RED');
process.exit(differ === 0 && flags === 0 ? 0 : 1);
