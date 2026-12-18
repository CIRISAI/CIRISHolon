// SPEC_S1X amendment 7, XD6 (the device's bits, lane D): every pin of section 6 (pinsd.json) run on the device lane (sxd)
// equals the WebAssembly kernel's bits on all KTAB (src=0) and spectrum/draw/refuse records, and refuses source 1 (KBLD)
// records cleanly per section 3.1 & section 6, at launch shapes covering blocks {64, 256, 1024}, grids {1, 127, largest},
// split over {1, 2, 5} launches, and twice (byte-identical); zero guard flags; plus the PTX build gate (amendment 3).
// sxd_kernel, sxd_coh and sxd_pctl are kernel-only (section 5).
// usage: node gate_s1x/xd6.mjs <outdir> [--plant XD-P3]    exit 0 green, 1 red
import './gpu_guard.mjs';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const kdir = resolve(here, '..');
const gpudir = resolve(kdir, '../crates/holon-gpu/s1x');
const args = process.argv.slice(2);
const outDir = resolve(args[0]);
const plant = args.includes('--plant') ? args[args.indexOf('--plant') + 1] : '';
mkdirSync(outDir, { recursive: true });

const log = [];
const say = (s) => { console.log(s); log.push(s); };
const pins = JSON.parse(readFileSync(join(kdir, 'pinsd.json'), 'utf8'));
const wasm = join(kdir, 'kernel.wasm');

const SHAPES = [[64, 1, 1], [256, 127, 1], [1024, 0, 1], [256, 0, 2], [256, 0, 5]];

const devDir = join(outDir, 'dev' + (plant ? '_' + plant : ''));
const bp = plant ? ['--plant', plant] : [];
const b = spawnSync('bash', [join(gpudir, 'build.sh'), 'sxd', wasm, 'sxd_rec', devDir, ...bp], { encoding: 'utf8' });
const blog = b.stdout || '';
if (b.status !== 0) {
  say(`build failed: ${(b.stdout + b.stderr).trim().split('\n').slice(-5).join(' | ')}`);
  say('XD6 RED: build');
  writeFileSync(join(outDir, `xd6${plant ? '_' + plant : ''}.txt`), log.join('\n') + '\n');
  process.exit(1);
}
const kv = Object.fromEntries(blog.split('\n').filter((l) => /^[a-z_0-9]+=/.test(l) && !/ /.test(l.split('=')[0])).map((l) => [l.split('=')[0], l.slice(l.indexOf('=') + 1)]));
say(`build: ptx_gate=${kv.ptx_gate}; ${(blog.match(/^ptx_f64_arith=.*$/m) || [''])[0]}; ${(blog.match(/^ptx_allowed:.*$/m) || [''])[0]}; ptx ${kv.ptx_sha256}; leaves ${kv.leaves_sha256}; wasm ${kv.wasm_sha256}; ${kv.nvcc}; driver ${kv.driver}; plant ${plant || 'none'}`);
say(`build: ${(blog.match(/^ptx_forms:.*$/m) || [''])[0]}`);
const red = [];
if (kv.ptx_gate !== 'GREEN') red.push('PTX gate');

const sxdBin = join(devDir, 'sxd');
const nvsmi = () => execFileSync('nvidia-smi', ['--query-gpu=name,memory.used,temperature.gpu,clocks_throttle_reasons.active', '--format=csv,noheader']).toString().trim();
say('device at start: ' + nvsmi());

const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasm)), {}).exports;
const HEADD = 0x3AE0000, DIO = HEADD + 0x1000;
const dvK = () => new DataView(K.memory.buffer);
const bits = (s) => BigInt('0x' + s);
const dvb = new DataView(new ArrayBuffer(8));
const f64bits = (x) => { dvb.setFloat64(0, x, true); return dvb.getBigUint64(0, true); };
const hx = (b) => b.toString(16).padStart(16, '0');
const ONE_BITS = 0x3ff0000000000000n;

function expandRecords(c) {
  if (c.recs) return c.recs.map((r) => r.map(bits));
  const base = c.base.map(bits);
  const out = [];
  for (let i = c.sweep.i0; i < c.sweep.i0 + c.sweep.n; i++) {
    const r = base.slice();
    r[c.sweep.at] = f64bits(i);
    out.push(r);
  }
  return out;
}

K.sxd_init();
K.sxd_kernel(0);

let totalRecs = 0, totalSrc1 = 0;
for (const s of pins.scripts) {
  const flat = []; // [fn, I0..I15]
  const wantOuts = []; // expected 48 BigInt per record (kernel bits for src!=1; refused record for src==1)
  const isSrc1 = [];
  for (const c of s.calls) {
    const recs = expandRecords(c);
    const d = dvK();
    recs.forEach((r, i) => r.forEach((w, j) => d.setBigUint64(DIO + 512 * i + 8 * j, w, true)));
    K.sxd_batch(c.fn, recs.length);
    const d2 = dvK();
    for (let i = 0; i < recs.length; i++) {
      flat.push([BigInt(c.fn), ...recs[i]]);
      const s1 = (c.fn === 1 && recs[i][4] === ONE_BITS) || (c.fn === 2 && recs[i][3] === ONE_BITS);
      isSrc1.push(s1);
      if (s1) {
        const ref = new Array(48).fill(0n);
        ref[47] = ONE_BITS;
        wantOuts.push(ref);
      } else {
        wantOuts.push(Array.from({ length: 48 }, (_, j) => d2.getBigUint64(DIO + 512 * i + 128 + 8 * j, true)));
      }
    }
  }
  const n = flat.length;
  const nSrc1 = isSrc1.filter(Boolean).length;
  totalRecs += n; totalSrc1 += nSrc1;

  const inPath = join(devDir, `in_${s.name}.bin`);
  const inBuf = Buffer.alloc(8 + 8 * 17 * n);
  inBuf.writeBigInt64LE(BigInt(n), 0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 17; j++) inBuf.writeBigUInt64LE(flat[i][j], 8 + 8 * (17 * i + j));
  }
  writeFileSync(inPath, inBuf);

  const shapeLines = [];
  let bad = 0, flagCount = 0, first = null;
  for (const [blk, grd, L] of SHAPES) {
    const op = join(devDir, 'out.bin');
    execFileSync(sxdBin, ['rec', inPath, op, String(blk), String(grd), String(L), '1']);
    const raw = readFileSync(op); rmSync(op);
    let nd = 0, nf = 0;
    for (let i = 0; i < n; i++) {
      const fl = raw.readBigUInt64LE(8 * (49 * i + 48));
      if (fl !== 0n) { nf++; if (!first) first = `record ${i} (fn ${flat[i][0]}): guard flag ${fl}`; }
      for (let q = 0; q < 48; q++) {
        const dv = raw.readBigUInt64LE(8 * (49 * i + q));
        if (dv !== wantOuts[i][q]) {
          nd++;
          if (!first) first = `record ${i} (fn ${flat[i][0]}, src1=${isSrc1[i]}) O${q}: device ${hx(dv)} want ${hx(wantOuts[i][q])} (fl ${fl})`;
          break;
        }
      }
    }
    bad += nd; flagCount += nf;
    shapeLines.push(`${blk}x${grd || 'largest'}/${L}L: diff=${nd}${nf ? ` flags=${nf}` : ''}`);
  }
  // twice at [1024, 0, 1]
  {
    const op = join(devDir, 'out_tw.bin');
    execFileSync(sxdBin, ['rec', inPath, op, '1024', '0', '1', '2']);
    const raw = readFileSync(op); rmSync(op);
    const half = 8 * 49 * n;
    const same = raw.subarray(0, half).equals(raw.subarray(half, 2 * half));
    if (!same) bad++;
    shapeLines.push(`twice: ${same ? 'identical' : 'DIFFER'}`);
  }
  rmSync(inPath);
  say(`XD6 ${s.name}: ${n} records (${nSrc1} src=1 refused on device); ${shapeLines.join('; ')}${first ? ' (first: ' + first + ')' : ''}`);
  if (bad) red.push(s.name);
  if (flagCount) red.push(`${s.name} guard flag (${flagCount})`);
}

say(`XD6 kernel-only note (section 5): sxd_kernel, sxd_coh, sxd_pctl run on kernel only (certified in XD1).`);
say('device at end: ' + nvsmi());
say(red.length ? `XD6 RED: ${red.join('; ')}` : `XD6 GREEN (${totalRecs} records: ${totalRecs - totalSrc1} matched bit-for-bit, ${totalSrc1} src=1 refused on device)`);
writeFileSync(join(outDir, `xd6${plant ? '_' + plant : ''}.txt`), log.join('\n') + '\n');
process.exit(red.length ? 1 : 0);
