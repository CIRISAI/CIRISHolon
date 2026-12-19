// SPEC_S1X amendment 8, XW6 (the device's bits, lane W): every unit lane W's scripts make, run on the device lane (sxw), equals
// the WebAssembly kernel's bits. WALK records: every walk inside sxw_net, sxw_aphys, sxw_grid and sxw_direct, each recorded from the
// kernel by sxw_net on an oracle instance holding the same table (the walk is the same unit at table 0), and checked against the
// replay's own NET1, NET2, NETD1, NETD2 and returns. GRID, SOLVE and TAIL records: the region after each call that ran the unit, with
// the unit's outputs cleared in the input and compared in the output. Launch shapes: blocks 1, 64, 256; grids 1, 7, the largest;
// split over 1, 2 and 5 launches; and twice (byte-identical). Zero guard flags; the PTX build gate.
// usage: node gate_s1x/xw6.mjs <tables_dir> <outdir> [--plant WP13] [--wasm planted.wasm] [--scripts w-net,...] [--shapes 0,1,..]    exit 0 green, 1 red
import './gpu_guard.mjs';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { spawnSync, execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const kdir = resolve(here, '..');
const gpudir = resolve(kdir, '../crates/holon-gpu/s1x');
const args = process.argv.slice(2);
const tdir = resolve(args[0]);
const outDir = resolve(args[1]);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const plant = opt('--plant', '');
const devWasm = resolve(opt('--wasm', join(kdir, 'kernel.wasm')));
const names = opt('--scripts', 'w-net,w-aphys,w-grid,w-solve,w-refuse').split(',');
mkdirSync(outDir, { recursive: true });
const log = [];
const say = (s) => { console.log(s); log.push(s); };
const tag = plant || (devWasm.endsWith('kernel/kernel.wasm') ? '' : 'wasm');

const devDir = join(outDir, 'dev' + (tag ? '_' + tag : ''));
const b = spawnSync('bash', [join(gpudir, 'build.sh'), 'sxw', devWasm, 'sxw_walk', devDir, ...(plant ? ['--plant', plant] : [])], { encoding: 'utf8' });
const blog = b.stdout || '';
if (b.status !== 0) {
  say(`build failed: ${(b.stdout + b.stderr).trim().split('\n').slice(-5).join(' | ')}`);
  say('XW6 RED: build');
  writeFileSync(join(outDir, `xw6${tag ? '_' + tag : ''}.txt`), log.join('\n') + '\n');
  process.exit(1);
}
const kv = Object.fromEntries(blog.split('\n').filter((l) => /^[a-z_0-9]+=/.test(l)).map((l) => [l.split('=')[0], l.slice(l.indexOf('=') + 1)]));
say(`build: ptx_gate=${kv.ptx_gate}; ${(blog.match(/^ptx_f64_arith=.*$/m) || [''])[0]}; ${(blog.match(/^ptx_allowed:.*$/m) || [''])[0]}; ptx ${kv.ptx_sha256}; leaves ${kv.leaves_sha256}; wasm ${kv.wasm_sha256}; ${kv.nvcc}; driver ${kv.driver}; plant ${plant || 'none'}`);
say(`build: ${(blog.match(/^ptx_forms:.*$/m) || [''])[0]}`);
const red = [];
if (kv.ptx_gate !== 'GREEN') red.push('PTX gate');
const bin = join(devDir, 'sxw');
process.env.SXW_PAUSE = join(devDir, 'pause');
const nvsmi = () => execFileSync('nvidia-smi', ['--query-gpu=name,memory.used,temperature.gpu,clocks_throttle_reasons.active', '--format=csv,noheader']).toString().trim();
say('device at start: ' + nvsmi());

// ---- the kernel: the replay (as gatew.mjs) and the oracle
const mod = new WebAssembly.Module(readFileSync(join(kdir, 'kernel.wasm')));
const newK = () => new WebAssembly.Instance(mod, {}).exports;
const tmp = new DataView(new ArrayBuffer(8));
const f64bits = (x) => { tmp.setFloat64(0, x, true); return tmp.getBigUint64(0, true); };
const X = (s) => { tmp.setBigUint64(0, BigInt('0x' + s), true); return tmp.getFloat64(0, true); };
const hx = (v) => v.toString(16).padStart(16, '0');
const tabFiles = []; const tabIndex = new Map();   // name -> index into tables.lst
const tabBytes = new Map();
function fileOf(name) { if (!tabBytes.has(name)) tabBytes.set(name, readFileSync(join(tdir, name + '.bin'))); return tabBytes.get(name); }
let pokeN = 0;
function indexOf(name, bytes) {
  if (!tabIndex.has(name)) {
    let p = join(tdir, name + '.bin');
    if (bytes) { p = join(devDir, `poked_${pokeN++}.bin`); writeFileSync(p, bytes); }
    tabIndex.set(name, tabFiles.length); tabFiles.push(p);
  }
  return tabIndex.get(name);
}

const walks = [];      // [tableName, p, kappa, label, expectedFromReplay (net bits or null)]
const regions = [];    // [unit, inputImage (Buffer), expected checks: {ranges, status}]
let K = null, HEADW = 0, TAB = [];
const slotName = [null, null, null], slotBytes = [null, null, null];
const region = () => Buffer.from(Buffer.from(new Uint8Array(K.memory.buffer, HEADW, 0x20000)));
for (const name of names) {
  K = newK(); HEADW = K.sxw_base(0); TAB = [K.sxw_base(10), K.sxw_base(11), K.sxw_base(12)];
  const lines = readFileSync(join(kdir, 'w_calls', name + '.calls'), 'utf8').trim().split('\n').map((l) => l.split(' '));
  for (const w of lines) {
    const dv = () => new DataView(K.memory.buffer);
    const hdrI = (o) => dv().getInt32(HEADW + o, true), hdrF = (o) => dv().getFloat64(HEADW + o, true);
    const arr = (o, i) => dv().getFloat64(HEADW + o + 8 * i, true);
    const before = K.sxw_refusals();
    switch (w[0]) {
      case 'I': K.sxw_init(); break;
      case 'T': {
        const t = +w[1], buf = fileOf(w[2]);
        const m = Number(buf.readBigUInt64LE(0));
        const u8 = new Uint8Array(K.memory.buffer);
        u8.set(buf.subarray(16, 16 + 8 * m), TAB[t]); u8.set(buf.subarray(16 + 8 * m, 16 + 16 * m), TAB[t] + 0x400000); u8.set(buf.subarray(16 + 16 * m, 16 + 24 * m), TAB[t] + 0x800000);
        slotName[t] = w[2]; slotBytes[t] = Buffer.from(buf);
        break;
      }
      case 'W': {
        const t = +w[1], a = +w[2], k = +w[3], v = X(w[4]);
        dv().setFloat64(TAB[t] + 0x400000 * a + 8 * k, v, true);
        const m = Number(slotBytes[t].readBigUInt64LE(0));
        if (k < m) slotBytes[t].writeDoubleLE(v, 16 + 8 * (a * m + k));
        slotName[t] = `${slotName[t]}+poke${pokeN}_${a}_${k}`;
        indexOf(slotName[t], slotBytes[t]);
        break;
      }
      case 'F': K.sxw_frames(+w[1], +w[2], X(w[3]), X(w[4])); break;
      case 'FO': { const t = +w[1]; const buf = slotBytes[t]; K.sxw_frames(t, Number(buf.readBigUInt64LE(0)), buf.readDoubleLE(8), X(w[2])); break; }
      case 'N': {
        const t = +w[1], p = X(w[2]), k = X(w[3]);
        const r = K.sxw_net(t, p, k);
        if (K.sxw_refusals() === before) walks.push([slotName[t], p, k, hdrF(120 + 8 * t), f64bits(r)]);
        break;
      }
      case 'A': {
        const p = X(w[1]), k = X(w[2]);
        K.sxw_aphys(p, k);
        if (K.sxw_refusals() === before) { walks.push([slotName[1], p, k, hdrF(128), null]); walks.push([slotName[2], p, k, hdrF(136), f64bits(hdrF(232))]); }
        break;
      }
      case 'G': {
        const p = X(w[1]), ng = +w[2], lo = X(w[3]), hi = X(w[4]);
        const r = K.sxw_grid(p, ng, lo, hi);
        const ran = hdrI(8) === ng && hdrF(80) === lo && hdrF(88) === hi && hdrF(64) === p;
        if (ran) {
          const want = region();
          let strict = 1;
          for (let i = 1; i < ng; i++) if (!(arr(0x1000, i) > arr(0x1000, i - 1))) strict = 0;
          const img = Buffer.from(want);
          img.fill(0, 0x1000, 0x5000);   // LNK, KAP cleared in the input
          regions.push([1, img, { status: strict ? 0 : 1, want, ranges: [[0x1000, 0x1000 + 8 * ng], [0x3000, 0x3000 + 8 * ng]], name }]);
        }
        if (r !== 0) for (let i = 0; i < ng; i++) {
          walks.push([slotName[1], p, arr(0x3000, i), hdrF(128), f64bits(arr(0x5000, i))]);
          walks.push([slotName[2], p, arr(0x3000, i), hdrF(136), f64bits(arr(0x7000, i))]);
        }
        break;
      }
      case 'S': {
        const a = w.slice(1, 9).map(X), np = +w[9];
        const r = K.sxw_solve(...a, np);
        const ran = [144, 152, 160, 168, 176, 184, 192, 200].every((o, j) => f64bits(hdrF(o)) === f64bits(a[j])) && hdrI(52) === np;
        if (ran) {
          const refused = K.sxw_refusals() !== before;
          const ng = hdrI(8), nr = hdrI(4);
          const want = region();
          const img = Buffer.from(want);
          img.fill(0, 0x9000, 0xB000); img.fill(0, 0xB000, 0x13000); img.fill(0, 0x400, 0x1000);
          img.writeInt32LE(0, 4); img.writeInt32LE(0, 12); img.fill(0, 208, 232);
          const ranges = [[0x9000, 0x9000 + 8 * ng], [0xB000, 0xB000 + 8 * np], [12, 16], [208, 232]];
          if (!refused) ranges.push([4, 8], [0x400, 0x400 + 32 * nr]);
          regions.push([2, img, { status: refused ? 1 : 0, want, ranges, name }]);
        }
        break;
      }
      case 'D': {
        const p = X(w[1]);
        const r = K.sxw_direct(p);
        if (K.sxw_refusals() === before) {
          for (let q = 0; q < r; q++) {
            const kr = arr(0x400, 4 * q + 1);
            walks.push([slotName[1], p, kr, hdrF(128), f64bits(arr(0xC00, q))]);
            walks.push([slotName[2], p, kr, hdrF(136), f64bits(arr(0xE00, q))]);
          }
          const want = region();
          const img = Buffer.from(want);
          for (let q = 0; q < r; q++) img.fill(0, 0x400 + 32 * q + 16, 0x400 + 32 * q + 32);
          regions.push([3, img, { status: 0, want, ranges: [[0x400, 0x400 + 32 * r]], name }]);
        }
        break;
      }
      case 'R': K.sxw_rhs(X(w[1])); break;
      case 'B': K.sxw_base(+w[1]); break;
      case 'E': dv().setFloat64(HEADW + (w[1] === '1' ? 0x5000 : 0x7000) + 8 * +w[2], X(w[3]), true); break;
      default: throw new Error('unknown call ' + w[0]);
    }
  }
}
// the kernel's own WALK records: the oracle, sxw_net at table 0
const O = newK(); const OH = O.sxw_base(0), OT = O.sxw_base(10);
let oracleLoaded = null, oracleLabel = null, consist = 0, consistBad = 0;
const wantWalk = [];
const fbuf = new Map();
const bufOf = (ti) => { if (!fbuf.has(ti)) fbuf.set(ti, readFileSync(tabFiles[ti])); return fbuf.get(ti); };
for (const [tn, p, k, label, rep] of walks) {
  const ti = indexOf(tn, null);
  const buf = bufOf(ti);
  const m = Number(buf.readBigUInt64LE(0));
  if (oracleLoaded !== tn) {
    const u8 = new Uint8Array(O.memory.buffer);
    u8.set(buf.subarray(16, 16 + 8 * m), OT); u8.set(buf.subarray(16 + 8 * m, 16 + 16 * m), OT + 0x400000); u8.set(buf.subarray(16 + 16 * m, 16 + 24 * m), OT + 0x800000);
  }
  if (oracleLoaded !== tn || oracleLabel !== label) { O.sxw_frames(0, m, buf.readDoubleLE(8), label); oracleLoaded = tn; oracleLabel = label; }
  const before = O.sxw_refusals();
  const r = O.sxw_net(0, p, k);
  const st = O.sxw_refusals() === before ? 0n : 1n;
  const dv = new DataView(O.memory.buffer);
  const e = [st, 0n, dv.getBigUint64(OH + 232, true)];
  for (let i = 0; i < 32; i++) e.push(dv.getBigUint64(OH + 0x200 + 8 * i, true));
  wantWalk.push(e);
  if (rep !== null) { consist++; if (f64bits(r) !== rep) consistBad++; }
}
say(`kernel: ${walks.length} WALK records (${tabFiles.length} tables), the oracle against the replay's own nets: ${consist - consistBad}/${consist} equal; ${regions.length} region records (GRID ${regions.filter((r) => r[0] === 1).length}, SOLVE ${regions.filter((r) => r[0] === 2).length}, TAIL ${regions.filter((r) => r[0] === 3).length})`);
if (consistBad) red.push('oracle');

// ---- the device
// blocks of 1, 64, 256; grids of 1, 7, the largest; split over 1, 2, 5 launches (a single thread for all 11,883 walks would hold the
// card for about two hours, so the grid of 1 is read at blocks of 64 and the block of 1 at the largest grid)
const ALL_SHAPES = [[1, 0, 1], [64, 7, 1], [256, 0, 1], [64, 0, 2], [256, 0, 5], [64, 1, 1]];
// --shapes i,j runs those shapes only (one device job per shape, so the card cools between them under gpu_run.sh's 75 C rule)
const SHAPES = opt('--shapes', null) ? opt('--shapes').split(',').map((i) => ALL_SHAPES[+i]) : ALL_SHAPES;
writeFileSync(join(devDir, 'tables.lst'), tabFiles.join('\n') + '\n');
const win = Buffer.alloc(8 + 32 * walks.length);
win.writeBigInt64LE(BigInt(walks.length), 0);
walks.forEach(([tn, p, k, label], i) => { win.writeBigUInt64LE(BigInt(tabIndex.get(tn)), 8 + 32 * i); win.writeBigUInt64LE(f64bits(p), 16 + 32 * i); win.writeBigUInt64LE(f64bits(k), 24 + 32 * i); win.writeBigUInt64LE(f64bits(label), 32 + 32 * i); });
writeFileSync(join(devDir, 'walk_in.bin'), win);
const RW = 1 + 0x20000 / 8;
const rin = Buffer.alloc(8 + 8 * RW * regions.length);
rin.writeBigInt64LE(BigInt(regions.length), 0);
regions.forEach(([u, img], i) => { rin.writeBigUInt64LE(BigInt(u), 8 + 8 * RW * i); img.copy(rin, 16 + 8 * RW * i); });
writeFileSync(join(devDir, 'region_in.bin'), rin);
let bad = 0, flags = 0, first = [];
const shapeLines = [];
for (const [blk, grd, L] of SHAPES) {
  // WALK
  const op = join(devDir, 'walk_out.bin');
  const t0 = Date.now();
  execFileSync('bash', [join(here, '../gate_w/dev_guard.sh'), join(devDir, 'pause'), '--', bin, 'walk', join(devDir, 'tables.lst'), join(devDir, 'walk_in.bin'), op, String(blk), String(grd), String(L), '2'], { maxBuffer: 1 << 26 });
  const raw = readFileSync(op); rmSync(op);
  const half = 8 * 35 * walks.length;
  const twice = raw.subarray(0, half).equals(raw.subarray(half, 2 * half));
  let nd = 0, nf = 0;
  for (let i = 0; i < walks.length; i++) {
    const fl = raw.readBigUInt64LE(8 * (35 * i + 1));
    if (fl !== 0n) { nf++; if (first.length < 8) first.push(`walk ${i}: guard flag ${fl}`); }
    for (let q = 0; q < 35; q++) {
      if (q === 1) continue;
      const v = raw.readBigUInt64LE(8 * (35 * i + q));
      if (v !== wantWalk[i][q]) { nd++; if (first.length < 8) first.push(`walk ${i} (${walks[i][0]}, kappa ${walks[i][2]}) word ${q}: device ${hx(v)} kernel ${hx(wantWalk[i][q])}`); break; }
    }
  }
  // regions
  const ro = join(devDir, 'region_out.bin');
  execFileSync('bash', [join(here, '../gate_w/dev_guard.sh'), join(devDir, 'pause'), '--', bin, 'region', join(devDir, 'region_in.bin'), ro, String(blk), String(grd), String(L), '2'], { maxBuffer: 1 << 26 });
  const rr = readFileSync(ro); rmSync(ro);
  const OW = 2 + 0x20000 / 8, rhalf = 8 * OW * regions.length;
  const rtwice = rr.subarray(0, rhalf).equals(rr.subarray(rhalf, 2 * rhalf));
  let rd = 0, rf = 0;
  regions.forEach(([u, img, exp], i) => {
    const base = 8 * OW * i;
    const st = rr.readBigUInt64LE(base), fl = rr.readBigUInt64LE(base + 8);
    if (fl !== 0n) { rf++; if (first.length < 8) first.push(`region ${i} unit ${u}: guard flag ${fl}`); }
    if (exp.status !== null && st !== BigInt(exp.status)) { rd++; if (first.length < 8) first.push(`region ${i} unit ${u} (${exp.name}): status ${st} want ${exp.status}`); return; }
    for (const [a, z] of exp.ranges) {
      const dev = rr.subarray(base + 16 + a, base + 16 + z), ker = exp.want.subarray(a, z);
      if (!dev.equals(ker)) { rd++; if (first.length < 8) first.push(`region ${i} unit ${u} (${exp.name}): bytes [0x${a.toString(16)}, 0x${z.toString(16)}) differ`); return; }
    }
  });
  bad += nd + rd + (twice ? 0 : 1) + (rtwice ? 0 : 1); flags += nf + rf;
  shapeLines.push(`${blk}x${grd || 'largest'}/${L}L: walk diff ${nd}${nf ? ` flags ${nf}` : ''}, twice ${twice ? 'identical' : 'DIFFER'}; region diff ${rd}${rf ? ` flags ${rf}` : ''}, twice ${rtwice ? 'identical' : 'DIFFER'} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
say(`XW6 ${walks.length} WALK and ${regions.length} region records: ${shapeLines.join('; ')}`);
for (const f of first) say('XW6 first differences: ' + f);
say('device at end: ' + nvsmi());
if (bad || flags) red.push(`bits (${bad} differ, ${flags} flags)`);
say(red.length ? `XW6 RED: ${red.join('; ')}` : 'XW6 GREEN');
writeFileSync(join(outDir, `xw6${tag ? '_' + tag : ''}${opt('--shapes', null) ? '_s' + opt('--shapes').replace(/,/g, '') : ''}.txt`), log.join('\n') + '\n');
process.exit(red.length ? 1 : 0);
