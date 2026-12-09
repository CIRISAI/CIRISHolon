// SPEC_S1X amendment 7, XC6 (the device's bits, lane C): every pin of section 6 (pinsc.json) run on the device lane (sxc)
// equals the WebAssembly kernel's bits, at launch shapes covering blocks {64, 256, 1024}, grids {1, 127, largest}, split
// over {1, 2, 5} launches, and twice (byte-identical); zero guard flags; plus the PTX build gate (amendment 3).
// sxc_slab is kernel-only (section 5); the 27^3 fft cube is also verified through the device's 3-pass line route (sxc cube).
// usage: node gate_s1x/xc6.mjs <outdir> [--plant XC-P7|XC-P8|XC-P9]    exit 0 green, 1 red
import './gpu_guard.mjs';
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync } from 'node:fs';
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
const pins = JSON.parse(readFileSync(join(kdir, 'pinsc.json'), 'utf8'));
const wasm = join(kdir, 'kernel.wasm');

const SHAPES = [[64, 1, 1], [256, 127, 1], [1024, 0, 1], [256, 0, 2], [256, 0, 5]];

// ---- build the device lane (plant XC-P9 modifies a copy of d6_corrx.wat to store at HEADC + 0x1000 inside bsum)
let devWasm = wasm;
if (plant === 'XC-P9') {
  const pdir = join(outDir, 'xcp9_src');
  rmSync(pdir, { recursive: true, force: true });
  mkdirSync(pdir, { recursive: true });
  for (const f of readdirSync(join(kdir, 'src'))) copyFileSync(join(kdir, 'src', f), join(pdir, f));
  const fp = join(pdir, 'd6_corrx.wat');
  let s = readFileSync(fp, 'utf8');
  const anchor = '(call $sx_out (local.get $rec) (i32.const 0) (call $sc_end (i32.const 0) (local.get $n)))\n          (call $sx_out (local.get $rec) (i32.const 1) (call $sc_end (i32.const 1) (local.get $n)))';
  const matches = s.split(anchor).length - 1;
  if (matches !== 1) throw new Error(`XC-P9 anchor matched ${matches} times, want 1`);
  s = s.replace(anchor, () => `(f64.store (i32.add (global.get $HEADC) (i32.const 0x1000)) (f64.const 0.0))\n          ${anchor}`);
  writeFileSync(fp, s);
  devWasm = join(outDir, 'kernel_xcp9.wasm');
  execFileSync('bash', [join(kdir, 'build.sh'), pdir, devWasm]);
}

const devDir = join(outDir, 'dev' + (plant ? '_' + plant : ''));
const bp = plant && plant !== 'XC-P9' ? ['--plant', plant] : [];
const b = spawnSync('bash', [join(gpudir, 'build.sh'), 'sxc', devWasm, 'sxc_rec', devDir, ...bp], { encoding: 'utf8' });
const blog = b.stdout || '';
if (b.status !== 0) {
  say(`build failed: ${(b.stdout + b.stderr).trim().split('\n').slice(-5).join(' | ')}`);
  say('XC6 RED: build');
  writeFileSync(join(outDir, `xc6${plant ? '_' + plant : ''}.txt`), log.join('\n') + '\n');
  process.exit(1);
}
const kv = Object.fromEntries(blog.split('\n').filter((l) => /^[a-z_0-9]+=/.test(l) && !/ /.test(l.split('=')[0])).map((l) => [l.split('=')[0], l.slice(l.indexOf('=') + 1)]));
say(`build: ptx_gate=${kv.ptx_gate}; ${(blog.match(/^ptx_f64_arith=.*$/m) || [''])[0]}; ${(blog.match(/^ptx_allowed:.*$/m) || [''])[0]}; ptx ${kv.ptx_sha256}; leaves ${kv.leaves_sha256}; wasm ${kv.wasm_sha256}; ${kv.nvcc}; driver ${kv.driver}; plant ${plant || 'none'}`);
say(`build: ${(blog.match(/^ptx_forms:.*$/m) || [''])[0]}`);
const red = [];
if (kv.ptx_gate !== 'GREEN') red.push('PTX gate');

const sxcBin = join(devDir, 'sxc');
const nvsmi = () => execFileSync('nvidia-smi', ['--query-gpu=name,memory.used,temperature.gpu,clocks_throttle_reasons.active', '--format=csv,noheader']).toString().trim();
say('device at start: ' + nvsmi());

// ---- helpers matching gatec.mjs
const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasm)), {}).exports;
const HEADC = 0x38E0000, PAR = HEADC + 0x40, OUTC = HEADC + 0x80, LINE = HEADC + 0x1000, PAIR = HEADC + 0x4000, CIO = HEADC + 0xCF000, FFT = HEADC + 0x100000;
const dvK = () => new DataView(K.memory.buffer);
const bits = (s) => BigInt('0x' + s);
const dvb = new DataView(new ArrayBuffer(8));
const f64bits = (x) => { dvb.setFloat64(0, x, true); return dvb.getBigUint64(0, true); };
const f64of = (s) => { dvb.setBigUint64(0, bits(s), true); return dvb.getFloat64(0, true); };
const hx = (b) => b.toString(16).padStart(16, '0');

function expandRecords(c) {
  if (c.recs) return c.recs.map((r) => r.map(bits));
  const base = c.base.map(bits);
  const out = [];
  for (let i = c.sweep.i0; i < c.sweep.i0 + c.sweep.n; i++) {
    const r = base.slice();
    const k = c.sweep.kind;
    if (k === 'm') {
      const l = Number(f64of(c.base[0]));
      const m = [i % l, Math.floor(i / l) % l, Math.floor(i / (l * l))];
      for (let a = 0; a < 3; a++) r[1 + a] = f64bits(m[a]);
    } else if (k === 'alias') {
      const bi = 3 ** Number(f64of(c.base[0]));
      const m = [i % bi, Math.floor(i / bi) % bi, Math.floor(i / (bi * bi))];
      for (let a = 0; a < 3; a++) r[10 + a] = f64bits(m[a]);
    } else r[c.sweep.at] = f64bits(i);
    out.push(r);
  }
  return out;
}

K.sxc_init();

// ---- 1. Record scripts (fns 1..15)
let totalRecs = 0;
for (const s of pins.scripts) {
  const flat = []; // [fn, I0..I15]
  const kerOuts = []; // array of 48 BigInt per record
  for (const c of s.calls) {
    const recs = expandRecords(c);
    const d = dvK();
    recs.forEach((r, i) => r.forEach((w, j) => d.setBigUint64(CIO + 512 * i + 8 * j, w, true)));
    K.sxc_batch(c.fn, recs.length);
    const d2 = dvK();
    for (let i = 0; i < recs.length; i++) {
      flat.push([BigInt(c.fn), ...recs[i]]);
      kerOuts.push(Array.from({ length: 48 }, (_, j) => d2.getBigUint64(CIO + 512 * i + 128 + 8 * j, true)));
    }
  }
  const n = flat.length;
  totalRecs += n;
  const inPath = join(devDir, `in_${s.name}.bin`);
  const inBuf = Buffer.alloc(8 + 8 * 17 * n);
  inBuf.writeBigInt64LE(BigInt(n), 0);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 17; j++) inBuf.writeBigUInt64LE(flat[i][j], 8 + 8 * (17 * i + j));
  }
  writeFileSync(inPath, inBuf);

  const shapeLines = [];
  let bad = 0, flagCount = 0;
  let first = null;
  for (const [blk, grd, L] of SHAPES) {
    const op = join(devDir, 'out.bin');
    execFileSync(sxcBin, ['rec', inPath, op, String(blk), String(grd), String(L), '1']);
    const raw = readFileSync(op);
    rmSync(op);
    let nd = 0, nf = 0;
    for (let i = 0; i < n; i++) {
      const fl = raw.readBigUInt64LE(8 * (49 * i + 48));
      if (fl !== 0n) { nf++; if (!first) first = `record ${i} (fn ${flat[i][0]}): guard flag ${fl}`; }
      for (let q = 0; q < 48; q++) {
        const dv = raw.readBigUInt64LE(8 * (49 * i + q));
        if (dv !== kerOuts[i][q]) {
          nd++;
          if (!first) first = `record ${i} (fn ${flat[i][0]}) O${q}: device ${hx(dv)} kernel ${hx(kerOuts[i][q])} (fl ${fl})`;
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
    execFileSync(sxcBin, ['rec', inPath, op, '1024', '0', '1', '2']);
    const raw = readFileSync(op);
    rmSync(op);
    const half = 8 * 49 * n;
    const same = raw.subarray(0, half).equals(raw.subarray(half, 2 * half));
    if (!same) bad++;
    shapeLines.push(`twice: ${same ? 'identical' : 'DIFFER'}`);
  }
  rmSync(inPath);
  say(`XC6 ${s.name}: ${n} records; ${shapeLines.join('; ')}${first ? ' (first: ' + first + ')' : ''}`);
  if (bad) red.push(s.name);
  if (flagCount) red.push(`${s.name} guard flag (${flagCount})`);
}

// ---- 2. pairsum exports (aligned groups of <= 1024)
{
  const ps = pins.exports.filter((e) => e.op === 'pairsum');
  const ker = ps.map((e) => {
    const d = dvK();
    e.pair.forEach((s, i) => d.setBigUint64(PAIR + 8 * i, bits(s), true));
    return f64bits(K.sxc_pairsum(e.n));
  });
  const totalWords = ps.reduce((a, e) => a + 1 + e.n, 1);
  const inBuf = Buffer.alloc(8 * totalWords);
  let pos = 0;
  inBuf.writeBigInt64LE(BigInt(ps.length), pos); pos += 8;
  for (const e of ps) {
    inBuf.writeBigInt64LE(BigInt(e.n), pos); pos += 8;
    for (const s of e.pair) { inBuf.writeBigUInt64LE(bits(s), pos); pos += 8; }
  }
  const inPath = join(devDir, 'in_pairsum.bin');
  writeFileSync(inPath, inBuf);
  const shapeLines = [];
  let bad = 0, flagCount = 0, first = null;
  for (const [blk, grd, L] of SHAPES) {
    const op = join(devDir, 'out.bin');
    execFileSync(sxcBin, ['pairsum', inPath, op, String(blk), String(grd), String(L), '1']);
    const raw = readFileSync(op); rmSync(op);
    let nd = 0, nf = 0;
    for (let i = 0; i < ps.length; i++) {
      const val = raw.readBigUInt64LE(16 * i);
      const fl = raw.readBigUInt64LE(16 * i + 8);
      if (fl !== 0n) { nf++; if (!first) first = `pairsum[${i}] n=${ps[i].n}: flag ${fl}`; }
      if (val !== ker[i]) { nd++; if (!first) first = `pairsum[${i}] n=${ps[i].n}: device ${hx(val)} kernel ${hx(ker[i])}`; }
    }
    bad += nd; flagCount += nf;
    shapeLines.push(`${blk}x${grd || 'largest'}/${L}L: diff=${nd}${nf ? ` flags=${nf}` : ''}`);
  }
  {
    const op = join(devDir, 'out_tw.bin');
    execFileSync(sxcBin, ['pairsum', inPath, op, '1024', '0', '1', '2']);
    const raw = readFileSync(op); rmSync(op);
    const half = 16 * ps.length;
    const same = raw.subarray(0, half).equals(raw.subarray(half, 2 * half));
    if (!same) bad++;
    shapeLines.push(`twice: ${same ? 'identical' : 'DIFFER'}`);
  }
  rmSync(inPath);
  say(`XC6 export pairsum: ${ps.length} tasks (up to n=${Math.max(...ps.map((e) => e.n))}); ${shapeLines.join('; ')}${first ? ' (first: ' + first + ')' : ''}`);
  if (bad) red.push('export pairsum');
  if (flagCount) red.push(`pairsum guard flag (${flagCount})`);
}

// ---- 3. line exports (N = 729, forward and inverse)
{
  const ls = pins.exports.filter((e) => e.op === 'line');
  const N = ls[0].N;
  const tasks = []; // { inv, words, kerRet, kerWords }
  for (const e of ls) {
    const words = e.in.map(bits);
    for (const inv of [0, 1]) {
      const d = dvK();
      words.forEach((w, i) => d.setBigUint64(LINE + 8 * i, w, true));
      const ret = BigInt(K.sxc_line(e.N, inv));
      const d2 = dvK();
      const out = Array.from({ length: 2 * N }, (_, i) => d2.getBigUint64(LINE + 8 * i, true));
      tasks.push({ inv, words, kerRet: ret, kerWords: out });
    }
  }
  const inW = 1 + 2 * N, outW = 2 + 2 * N;
  const inBuf = Buffer.alloc(16 + 8 * tasks.length * inW);
  inBuf.writeBigInt64LE(BigInt(tasks.length), 0);
  inBuf.writeBigInt64LE(BigInt(N), 8);
  for (let i = 0; i < tasks.length; i++) {
    let p = 16 + 8 * i * inW;
    inBuf.writeBigInt64LE(BigInt(tasks[i].inv), p); p += 8;
    for (let j = 0; j < 2 * N; j++) { inBuf.writeBigUInt64LE(tasks[i].words[j], p); p += 8; }
  }
  const inPath = join(devDir, 'in_line.bin');
  writeFileSync(inPath, inBuf);
  const shapeLines = [];
  let bad = 0, flagCount = 0, first = null;
  for (const [blk, grd, L] of SHAPES) {
    const op = join(devDir, 'out.bin');
    execFileSync(sxcBin, ['line', inPath, op, String(blk), String(grd), String(L), '1']);
    const raw = readFileSync(op); rmSync(op);
    let nd = 0, nf = 0;
    for (let i = 0; i < tasks.length; i++) {
      const base = 8 * i * outW;
      const ret = raw.readBigUInt64LE(base);
      const fl = raw.readBigUInt64LE(base + 8);
      if (fl !== 0n) { nf++; if (!first) first = `line[${i}]: flag ${fl}`; }
      let diff = ret !== tasks[i].kerRet;
      if (!diff) {
        for (let j = 0; j < 2 * N; j++) {
          if (raw.readBigUInt64LE(base + 16 + 8 * j) !== tasks[i].kerWords[j]) {
            diff = true;
            if (!first) first = `line[${i}] word ${j}: device ${hx(raw.readBigUInt64LE(base + 16 + 8 * j))} kernel ${hx(tasks[i].kerWords[j])}`;
            break;
          }
        }
      } else if (!first) first = `line[${i}] ret: device ${ret} kernel ${tasks[i].kerRet}`;
      if (diff) nd++;
    }
    bad += nd; flagCount += nf;
    shapeLines.push(`${blk}x${grd || 'largest'}/${L}L: diff=${nd}${nf ? ` flags=${nf}` : ''}`);
  }
  {
    const op = join(devDir, 'out_tw.bin');
    execFileSync(sxcBin, ['line', inPath, op, '1024', '0', '1', '2']);
    const raw = readFileSync(op); rmSync(op);
    const half = 8 * tasks.length * outW;
    const same = raw.subarray(0, half).equals(raw.subarray(half, 2 * half));
    if (!same) bad++;
    shapeLines.push(`twice: ${same ? 'identical' : 'DIFFER'}`);
  }
  rmSync(inPath);
  say(`XC6 export line: ${tasks.length} lines (N=${N}, fwd+inv); ${shapeLines.join('; ')}${first ? ' (first: ' + first + ')' : ''}`);
  if (bad) red.push('export line');
  if (flagCount) red.push(`line guard flag (${flagCount})`);
}

// ---- 4. chain exports (C-4, slot 0xCF000)
{
  const cs = pins.exports.filter((e) => e.op === 'chain');
  const ker = cs.map((e) => {
    const d = dvK();
    e.par.forEach((s, i) => d.setBigUint64(PAR + 8 * i, bits(s), true));
    const ret = BigInt(K.sxc_chain(e.L, e.R, e.axis, e.p, e.state, e.cone, e.mb, e.mc, e.drop));
    const d2 = dvK();
    const out = [0, 1, 2, 3].map((i) => d2.getBigUint64(OUTC + 8 * i, true));
    return { ret, out };
  });
  const inBuf = Buffer.alloc(8 + 8 * 17 * cs.length);
  inBuf.writeBigInt64LE(BigInt(cs.length), 0);
  for (let i = 0; i < cs.length; i++) {
    const e = cs[i];
    const ints = [e.L, e.R, e.axis, e.p, e.state, e.cone, e.mb, e.mc, e.drop];
    let p = 8 + 8 * 17 * i;
    for (const v of ints) { inBuf.writeBigInt64LE(BigInt(v), p); p += 8; }
    for (let j = 0; j < 8; j++) { inBuf.writeBigUInt64LE(j < e.par.length ? bits(e.par[j]) : 0n, p); p += 8; }
  }
  const inPath = join(devDir, 'in_chain.bin');
  writeFileSync(inPath, inBuf);
  const shapeLines = [];
  let bad = 0, flagCount = 0, first = null;
  for (const [blk, grd, L] of SHAPES) {
    const op = join(devDir, 'out.bin');
    execFileSync(sxcBin, ['chain', inPath, op, String(blk), String(grd), String(L), '1']);
    const raw = readFileSync(op); rmSync(op);
    let nd = 0, nf = 0;
    for (let i = 0; i < cs.length; i++) {
      const base = 48 * i;
      const ret = raw.readBigUInt64LE(base);
      const fl = raw.readBigUInt64LE(base + 8);
      if (fl !== 0n) { nf++; if (!first) first = `chain[${i}]: flag ${fl}`; }
      let diff = ret !== ker[i].ret;
      for (let j = 0; j < 4; j++) {
        const w = raw.readBigUInt64LE(base + 16 + 8 * j);
        if (w !== ker[i].out[j]) {
          diff = true;
          if (!first) first = `chain[${i}] OUTC[${j}] (L=${cs[i].L},R=${cs[i].R}): device ${hx(w)} kernel ${hx(ker[i].out[j])}`;
        }
      }
      if (diff) nd++;
    }
    bad += nd; flagCount += nf;
    shapeLines.push(`${blk}x${grd || 'largest'}/${L}L: diff=${nd}${nf ? ` flags=${nf}` : ''}`);
  }
  {
    const op = join(devDir, 'out_tw.bin');
    execFileSync(sxcBin, ['chain', inPath, op, '1024', '0', '1', '2']);
    const raw = readFileSync(op); rmSync(op);
    const half = 48 * cs.length;
    const same = raw.subarray(0, half).equals(raw.subarray(half, 2 * half));
    if (!same) bad++;
    shapeLines.push(`twice: ${same ? 'identical' : 'DIFFER'}`);
  }
  rmSync(inPath);
  say(`XC6 export chain: ${cs.length} chains (up to L=144, R=64, n=128); ${shapeLines.join('; ')}${first ? ' (first: ' + first + ')' : ''}`);
  if (bad) red.push('export chain');
  if (flagCount) red.push(`chain guard flag (${flagCount})`);
}

// ---- 5. 27^3 cube FFT via 3-pass device sxc cube against kernel sxc_fft(3, 0/1)
{
  const ff = pins.exports.find((e) => e.op === 'fft');
  if (ff) {
    const N = 3 ** ff.n;
    const words = ff.in.map(bits);
    const d = dvK();
    words.forEach((w, i) => d.setBigUint64(FFT + 8 * i, w, true));
    K.sxc_fft(ff.n, 0);
    const kerFwd = Array.from({ length: words.length }, (_, i) => dvK().getBigUint64(FFT + 8 * i, true));
    K.sxc_fft(ff.n, 1);
    const kerInv = Array.from({ length: words.length }, (_, i) => dvK().getBigUint64(FFT + 8 * i, true));

    const inPath = join(devDir, 'in_cube.bin');
    const fwdPath = join(devDir, 'fwd_cube.bin');
    const invPath = join(devDir, 'inv_cube.bin');
    const inBuf = Buffer.alloc(8 * words.length);
    words.forEach((w, i) => inBuf.writeBigUInt64LE(w, 8 * i));
    writeFileSync(inPath, inBuf);

    let ndFwd = 0, ndInv = 0, flTot = 0;
    execFileSync(sxcBin, ['cube', inPath, fwdPath, String(N), '0', '256', '0', '2']);
    const rawFwd = readFileSync(fwdPath);
    flTot += Number(rawFwd.readBigUInt64LE(0));
    for (let i = 0; i < words.length; i++) if (rawFwd.readBigUInt64LE(8 + 8 * i) !== kerFwd[i]) ndFwd++;

    writeFileSync(inPath, rawFwd.subarray(8));
    execFileSync(sxcBin, ['cube', inPath, invPath, String(N), '1', '256', '0', '2']);
    const rawInv = readFileSync(invPath);
    flTot += Number(rawInv.readBigUInt64LE(0));
    for (let i = 0; i < words.length; i++) if (rawInv.readBigUInt64LE(8 + 8 * i) !== kerInv[i]) ndInv++;

    rmSync(inPath); rmSync(fwdPath); rmSync(invPath);
    say(`XC6 cube (3-pass sxc_line, ${N}^3): fwd diff=${ndFwd}, inv diff=${ndInv}, flags=${flTot}`);
    if (ndFwd || ndInv) red.push('cube');
    if (flTot) red.push(`cube guard flag (${flTot})`);
  }
}

say(`XC6 kernel-only note (section 5): sxc_slab (8 pins) runs on kernel only (certified in XC1).`);
say('device at end: ' + nvsmi());
say(red.length ? `XC6 RED: ${red.join('; ')}` : `XC6 GREEN (${totalRecs} records + 14 pairsum + 128 lines + 147 chains + 27^3 cube)`);
writeFileSync(join(outDir, `xc6${plant ? '_' + plant : ''}.txt`), log.join('\n') + '\n');
process.exit(red.length ? 1 : 0);
