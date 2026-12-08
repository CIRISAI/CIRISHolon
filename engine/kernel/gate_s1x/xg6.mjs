// SPEC_S1X XG6: the device's bits. Every record of section 6's scripts (trig, mode, edge, schedule, refuse; from pinsx.json) run on the
// device lane equals the kernel's (WebAssembly, run here), bit for bit (NaN against NaN by class, section 10): at three launch shapes
// (blocks of 64, 256, 1024; grids of 1, 127, the largest), with the records split over 1, 2 and 5 launches, the same launch twice, and
// the momenta formed on the device equal to the momenta handed in. The PTX build gate of rule 1 is part of it.
// usage: node gate_s1x/xg6.mjs <outdir> [--plant XP22|XP26|XP25] [--fns 1,2,...]    exit 0 green, 1 red
import './gpu_guard.mjs';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const kdir = resolve(here, '..');
const gpudir = resolve(kdir, '../crates/holon-gpu/s1x');
const args = process.argv.slice(2);
const outDir = resolve(args[0]);
const plant = args.includes('--plant') ? args[args.indexOf('--plant') + 1] : '';
mkdirSync(outDir, { recursive: true });
const pins = JSON.parse(readFileSync(join(kdir, 'pinsx.json'), 'utf8'));
const fns = args.includes('--fns') ? args[args.indexOf('--fns') + 1].split(',').map(Number) : pins.fns;
const wasm = join(kdir, 'kernel.wasm');
const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasm)), {}).exports;
const HEADX = 0x1F30000, LAMS = HEADX + 0x1000, MIO = HEADX + 0x10000;
const bits = (s) => BigInt('0x' + s);
const parse = (str) => (str === '' ? [] : str.split(' '));
const dvb = new DataView(new ArrayBuffer(8));
const f64of = (b) => { dvb.setBigUint64(0, b, true); return dvb.getFloat64(0, true); };
const bitsOf = (x) => { dvb.setFloat64(0, x, true); return dvb.getBigUint64(0, true); };
const isNaNbits = (b) => (b & 0x7ff0000000000000n) === 0x7ff0000000000000n && (b & 0xfffffffffffffn) !== 0n;
const log = []; const say = (s) => { console.log(s); log.push(s); };

// ---- build the device lane (the production build: every leaf inlined, SX_INLINE=all; a choice of code placement only)
process.env.SX_INLINE = process.env.SX_INLINE || 'all';
const roots = [...fns.flatMap((f) => (f === 8 ? ['sxm_r8_init', 'sx_adia_beat'] : f === 10 ? ['sxm_r10_init', 'sx_run_beat', 'sx_run_end'] : f === 22 ? ['sxm_r22_init', 'sx_train_beat', 'sx_train_end'] : ['sxm_r' + f])), 'sx_acos', 'sx_atan2'].join(',');
const devDir = join(outDir, 'dev' + (plant ? '_' + plant : ''));
const blog = execFileSync('bash', [join(gpudir, 'build.sh'), 'sxm', wasm, roots, devDir, ...(plant ? ['--plant', plant] : [])]).toString();
const kv = Object.fromEntries(blog.split('\n').flatMap((l) => (/^ptx_f64_arith=/.test(l) ? l.split(' ') : [l])).filter((l) => /^[a-z_0-9]+=/.test(l)).map((l) => [l.split('=')[0], l.slice(l.indexOf('=') + 1)]));
say(`build: inline=${kv.inline} ptx_gate=${kv.ptx_gate} (${kv.ptx_f64_arith} f64 ops, ${kv.ptx_f64_without_rn} without .rn, ${kv.ptx_fma_mad_rcp_approx} fma/mad/rcp/approx); ptx ${kv.ptx_sha256}; leaves ${kv.leaves_sha256}; wasm ${kv.wasm_sha256}; ${kv.nvcc}; driver ${kv.driver}; plant ${plant || 'none'}`);
say((blog.split('\n').find((l) => l.startsWith('translated')) || '').slice(0, 200));
let red = kv.ptx_gate !== 'GREEN' ? ['PTX gate'] : [];

// ---- the kernel's outputs for a list of [fn, I0..I15] under one LAMS
function kernelRun(lams, recs) {
  K.sx_init();
  const d = new DataView(K.memory.buffer);
  lams.forEach((b, i) => d.setBigUint64(LAMS + 8 * i, b, true));
  K.sxm_lams(lams.length);
  const outs = [];
  // records in runs of one function, at most 1024 a call
  let i = 0;
  while (i < recs.length) {
    const f = recs[i][0]; let j = i;
    while (j < recs.length && recs[j][0] === f && j - i < 1024) j++;
    if (f >= 100) {
      for (let r = i; r < j; r++) {
        const o = new Array(48).fill(0n);
        o[0] = bitsOf(f === 101 ? K.sx_acos(f64of(recs[r][1])) : K.sx_atan2(f64of(recs[r][1]), f64of(recs[r][2])));
        outs.push(o);
      }
    } else {
      const dd = new DataView(K.memory.buffer);
      for (let r = i; r < j; r++) for (let q = 0; q < 16; q++) dd.setBigUint64(MIO + 512 * (r - i) + 8 * q, recs[r][1 + q], true);
      K.sxm_batch(f, j - i);
      const d2 = new DataView(K.memory.buffer);
      for (let r = i; r < j; r++) outs.push(Array.from({ length: 48 }, (_, q) => d2.getBigUint64(MIO + 512 * (r - i) + 128 + 8 * q, true)));
    }
    i = j;
  }
  return outs;
}
function writeInput(path, lams, recs) {
  const buf = Buffer.alloc(16 + 8 * 4096 + 8 * 17 * recs.length);
  buf.writeBigInt64LE(BigInt(recs.length), 0); buf.writeBigInt64LE(BigInt(lams.length), 8);
  lams.forEach((b, i) => buf.writeBigUInt64LE(b, 16 + 8 * i));
  let p = 16 + 8 * 4096;
  for (const r of recs) { buf.writeDoubleLE(r[0], p); p += 8; for (let q = 0; q < 16; q++) { buf.writeBigUInt64LE(r[1 + q], p); p += 8; } }
  writeFileSync(path, buf);
}
function deviceRun(inPath, n, block, grid, launches = 1, repeat = 1) {
  const op = join(outDir, 'out.bin');
  execFileSync(join(devDir, 'sxm'), [inPath, op, String(block), String(grid), String(launches), String(repeat)]);
  const raw = readFileSync(op); rmSync(op);
  const res = [];
  for (let r = 0; r < repeat; r++) {
    const outs = [];
    for (let i = 0; i < n; i++) outs.push(Array.from({ length: 48 }, (_, q) => raw.readBigUInt64LE(8 * (r * 48 * n + 48 * i + q))));
    res.push(outs);
  }
  return res;
}
function compare(a, b) {
  let nd = 0, first = null;
  for (let i = 0; i < a.length; i++) {
    const k = a[i].findIndex((x, q) => x !== b[i][q] && !(isNaNbits(x) && isNaNbits(b[i][q])));
    if (k >= 0) { nd++; if (!first) first = `record ${i} O${k} kernel ${a[i][k].toString(16)} device ${b[i][k].toString(16)}`; }
  }
  return { nd, first };
}

// ---- the scripts as device inputs
const scripts = [];
{
  const recs = [];
  parse(pins.trig.acos_xs).forEach((s) => recs.push([101, bits(s), ...new Array(15).fill(0n)]));
  pins.trig.acos_special.forEach(([x]) => recs.push([101, bits(x), ...new Array(15).fill(0n)]));
  const yx = parse(pins.trig.atan2_yx);
  for (let i = 0; i < yx.length; i += 2) recs.push([102, bits(yx[i]), bits(yx[i + 1]), ...new Array(14).fill(0n)]);
  pins.trig.atan2_special.forEach(([y, x]) => recs.push([102, bits(y), bits(x), ...new Array(14).fill(0n)]));
  scripts.push({ name: 'trig', lams: [], recs });
}
for (const s of pins.scripts) {
  const recs = [];
  for (const b of s.batches) if (fns.includes(b.f)) for (const r of b.recs) recs.push([b.f, ...parse(r).map(bits)]);
  if (recs.length) scripts.push({ name: s.name, lams: parse(s.lams).map(bits), recs });
}
{
  const recs = [];
  for (const c of pins.refuse) if (c.op === 'batch' && c.recs && fns.includes(c.f)) for (const r of c.recs) recs.push([c.f, ...parse(r).map(bits)]);
  scripts.push({ name: 'refuse', lams: [0.1, 0.2].map(bitsOf), recs });
}
// the momenta handed in: each record with I0..2 = r n (formed here, one multiply each, as the kernel forms them) and I3 = 1
for (const s of scripts.filter((x) => x.name === 'mode' || x.name === 'edge')) {
  const recs = s.recs.map((r) => { const rr = f64of(r[4]); const o = r.slice(); for (let q = 0; q < 3; q++) o[1 + q] = bitsOf(rr * f64of(r[1 + q])); o[4] = bitsOf(1.0); return o; });
  scripts.push({ name: s.name + '-k-handed-in', lams: s.lams, recs, twinOf: s.name });
}

const nvsmi = () => execFileSync('nvidia-smi', ['--query-gpu=name,memory.used,temperature.gpu,clocks_throttle_reasons.active', '--format=csv,noheader']).toString().trim();
say('device at start: ' + nvsmi());
const devOut = {};
let total = 0;
for (const s of scripts) {
  const inPath = join(outDir, `in_${s.name}.bin`);
  writeInput(inPath, s.lams, s.recs);
  const ker = kernelRun(s.lams, s.recs);
  const lines = [];
  let bad = 0;
  // blocks <= 128 run the production kernel (launch bounds 128), larger blocks the 1,024-bound kernel
  const shapes = [[64, 1, 1], [128, 0, 1], [256, 127, 1], [1024, 0, 1], [256, 0, 2], [128, 0, 5]];
  let first;
  for (const [b, g, L] of shapes) {
    const d = deviceRun(inPath, s.recs.length, b, g, L, 1)[0];
    const c = compare(ker, d); bad += c.nd; first = first || c.first;
    lines.push(`${b}x${g || 'largest'}/${L} launch${L > 1 ? 'es' : ''}: ${c.nd}`);
    if (b === 1024) devOut[s.name] = d;
  }
  const tw = deviceRun(inPath, s.recs.length, 1024, 0, 1, 2);
  const c2 = compare(tw[0], tw[1]); bad += c2.nd; lines.push(`twice: ${c2.nd} differ between the two`);
  if (s.twinOf) { const c3 = compare(devOut[s.twinOf], tw[0]); bad += c3.nd; lines.push(`against the momenta formed on the device: ${c3.nd}`); }
  total += s.recs.length;
  say(`XG6 ${s.name}: ${s.recs.length} records; differ from the kernel at ${lines.join('; ')}${first ? ' (first: ' + first + ')' : ''}`);
  if (bad) red.push(s.name);
  rmSync(inPath);
}
say('device at end: ' + nvsmi());
say(red.length ? `XG6 RED: ${red.join('; ')}` : `XG6 GREEN (${total} records)`);
writeFileSync(join(outDir, `xg6${plant ? '_' + plant : ''}.txt`), log.join('\n') + '\n');
process.exit(red.length ? 1 : 0);
