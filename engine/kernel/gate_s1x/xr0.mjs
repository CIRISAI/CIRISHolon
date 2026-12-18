// SPEC_S1X amendment 2 gates XR0 (the slot row's bits) and XR0e ($a_exp on the device), and amendment 3's XR0r (rcp.rn.f64 against
// the kernel's f64.div of 1.0, and x / y), each in step 1's form: device bits against the kernel's (WebAssembly, run here), NaN by
// class (amendment 1), at the launch shapes below, the same launch twice, with the PTX build gate (rule 1 as amendment 3 reads it).
// XR0 also splits its blocks over 1, 2 and 5 launches, and runs its operations in two launches (the second reads what the first stored).
// usage: node gate_s1x/xr0.mjs <outdir> xr0|xr0e|xr0r [--plant XR-P17|XR-P18|XR-P20|XR-P21|XR-P22|...]   exit 0 green, 1 red
import './gpu_guard.mjs';
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const kdir = resolve(here, '..');
const gpudir = resolve(kdir, '../crates/holon-gpu/s1x');
const args = process.argv.slice(2);
const outDir = resolve(args[0]); const gate = args[1];
const plant = args.includes('--plant') ? args[args.indexOf('--plant') + 1] : '';
mkdirSync(outDir, { recursive: true });
const say = (s) => console.log(s);
const ROOTS_R = 'sxr_subs_s,sxr_block_s,sxr_pure_s,sxr_rho_set_s,sxr_walk_s,sxr_fid_s,sxr_read_l1,r_read_a2,r_read_a3,sxr_deriv_s,sxr_fid_out_s,sxr_branch_s,a_exp,export:l1_sin,export:l1_cos';
const SHAPES = [[64, 1, 1], [128, 0, 1], [256, 127, 1], [1024, 0, 1], [256, 0, 2], [128, 0, 5]];

// ---- the kernels: the shipped one (XR0e) and the gate build (src + the gate leaves; XR0, XR0r)
let wasm = join(kdir, 'kernel.wasm');
if (gate !== 'xr0e') {
  const gdir = join(outDir, 'gate_src'); rmSync(gdir, { recursive: true, force: true }); mkdirSync(gdir, { recursive: true });
  for (const f of readdirSync(join(kdir, 'src'))) copyFileSync(join(kdir, 'src', f), join(gdir, f));
  for (const f of readdirSync(join(here, 'xr0'))) if (f.endsWith('.wat')) copyFileSync(join(here, 'xr0', f), join(gdir, f));
  wasm = join(outDir, 'kernel_gate.wasm');
  execFileSync('bash', [join(kdir, 'build.sh'), gdir, wasm]);
}
const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasm)), {}).exports;
const roots = gate === 'xr0e' ? ROOTS_R : ROOTS_R + ',x0_op,xr_div';
process.env.SX_INLINE = process.env.SX_INLINE || 'all';
const devDir = join(outDir, 'dev_' + gate + (plant ? '_' + plant : ''));
const b = spawnSync('bash', [join(gpudir, 'build.sh'), 'sxr', wasm, roots, devDir, ...(plant ? ['--plant', plant] : [])], { encoding: 'utf8' });
const blog = b.stdout || '';
if (b.status !== 0) { say(`build failed: ${(b.stdout + b.stderr).trim().split('\n').slice(-3).join(' | ')}`); say(`${gate.toUpperCase()} RED (build)`); process.exit(1); }
const kv = Object.fromEntries(blog.split('\n').filter((l) => /^[a-z_0-9]+=/.test(l) && !/ /.test(l.split('=')[0])).map((l) => [l.split('=')[0], l.slice(l.indexOf('=') + 1)]));
say(`build: ptx_gate=${kv.ptx_gate}; ${(blog.match(/^ptx_f64_arith=.*$/m) || [''])[0]}; ${(blog.match(/^ptx_allowed:.*$/m) || [''])[0]}; ptx ${kv.ptx_sha256}; leaves ${kv.leaves_sha256}; wasm ${kv.wasm_sha256}; ${kv.nvcc}; driver ${kv.driver}; plant ${plant || 'none'}`);
say(`build: ${(blog.match(/^ptx_forms:.*$/m) || [''])[0]}`);
const red = kv.ptx_gate !== 'GREEN' ? ['the PTX gate'] : [];
const bin = join(devDir, 'sxr');

// ---- bits
const dv = new DataView(new ArrayBuffer(8));
const f64of = (u) => { dv.setBigUint64(0, u, true); return dv.getFloat64(0, true); };
const bitsOf = (x) => { dv.setFloat64(0, x, true); return dv.getBigUint64(0, true); };
const isNaNb = (u) => (u & 0x7ff0000000000000n) === 0x7ff0000000000000n && (u & 0xfffffffffffffn) !== 0n;
const same = (a, c) => a === c || (isNaNb(a) && isNaNb(c));
const M64 = (1n << 64n) - 1n;
const sm64 = (x0) => { let x = (x0 + 0x9e3779b97f4a7c15n) & M64; x = ((x ^ (x >> 30n)) * 0xbf58476d1ce4e5b9n) & M64; x = ((x ^ (x >> 27n)) * 0x94d049bb133111ebn) & M64; return x ^ (x >> 31n); };
const hx = (u) => '0x' + u.toString(16).padStart(16, '0');
function devRun(mode, inPath, outPath, shape, extra = []) {
  const [blk, grid, launches] = shape;
  const a = mode === 'x0' ? [mode, ...extra, outPath, String(blk), String(grid), String(launches)] : [mode, inPath, outPath, String(blk), String(grid)];
  const r = spawnSync(bin, a, { encoding: 'utf8', timeout: 3600000 });
  if (r.status !== 0) throw new Error(`device run ${mode} ${shape} failed: rc ${r.status} ${(r.stderr || '').trim().slice(0, 200)}`);
  return readFileSync(outPath);
}
const u64s = (buf, n, off = 0) => { const d = new DataView(buf.buffer, buf.byteOffset + off, 8 * n); return Array.from({ length: n }, (_, i) => d.getBigUint64(8 * i, true)); };

function compareArgs(mode, inBuf, want, n, describe) {
  const inPath = join(devDir, mode + '_in.bin'); writeFileSync(inPath, inBuf);
  let bad = 0; const outs = [];
  const shapes = SHAPES.filter((s) => s[2] === 1).slice(0, 3).concat([SHAPES[3]]);
  for (const sh of [...shapes, shapes[0]]) {
    const out = u64s(devRun(mode, inPath, join(devDir, mode + '_out.bin'), sh), n);
    outs.push(out);
    let nd = 0, first = null;
    for (let i = 0; i < n; i++) if (!same(out[i], want[i])) { nd++; if (!first) first = `${describe(i)}: device ${hx(out[i])} kernel ${hx(want[i])}`; }
    say(`  shape (block ${sh[0]}, grid ${sh[1] || 'largest'}): ${n} arguments, ${nd} differ${first ? ' (first: ' + first + ')' : ''}`);
    bad += nd;
  }
  let tw = 0; for (let i = 0; i < n; i++) if (outs[0][i] !== outs[outs.length - 1][i]) tw++;
  say(`  twice: ${tw} differ between the two runs of the first shape`);
  return bad + tw;
}

if (gate === 'xr0r') {
  // ---- XR0r: 2^22 (x, y, k)
  const N = 1 << 22; const rec = []; const push = (x, y, k) => { if (rec.length < N) rec.push([x, y, k]); };
  const B = (x) => bitsOf(x);
  const edges = [0n, 0x8000000000000000n, 0x7ff0000000000000n, 0xfff0000000000000n, 0x7ff8000000000000n, 0xfff8000000000000n, 0x7ff0000000000001n, 1n, 0x8000000000000001n, 0x000fffffffffffffn, 0x0010000000000000n, 0x7fefffffffffffffn, 0xffefffffffffffffn];
  for (const x of edges) { push(x, 0n, 0); for (const y of edges) push(x, y, 1); push(B(1.0), x, 1); push(B(2.0), x, 1); }
  // the lane's own operands and quotients
  const TWO_PI = f64of(0x401921fb54442d18n);
  for (let L = 1; L <= 32; L++) {
    const t = B(2 * L); for (let d = -2n; d <= 2n; d++) push(t + d, 0n, 0);
    for (let r = 0; r < 2 * L; r++) { push(B(TWO_PI * r), B(2 * L), 1); push(B(TWO_PI * r), B(L), 1); push(B(2.0 * L), B(1.0), 1); }
    for (let m = 0; m < 2 * L; m++) push(B(TWO_PI * m), B(L), 1);
  }
  for (const h of [2 / 512, 1 / 512, 0.5 / 512]) { const e = K.a_exp ? K.a_exp(-h) : Math.exp(-h); push(B(1 + e), B(2.0), 1); push(B(1 - e), B(2.0), 1); }
  let s = 0x5358_2026n;
  const rnd = () => { s = sm64(s); return s; };
  const finite = () => { let u; do u = rnd(); while (((u >> 52n) & 0x7ffn) === 0x7ffn); return u; };
  // subnormal operands and results
  for (let i = 0; i < 1 << 16; i++) {
    const sub = rnd() & 0x800fffffffffffffn; push(sub, 0n, 0);
    const big = (rnd() & 0x800fffffffffffffn) | (BigInt(2046 - Number(rnd() % 3n)) << 52n); push(big, 0n, 0);
    push(sub, finite(), 1); push(finite(), big, 1);
    push((rnd() & 0x800fffffffffffffn) | (1n << 52n), B(2.0), 1);
  }
  // x / 2.0 at random x; the rest across the range
  for (let i = 0; i < 1 << 16; i++) push(finite(), B(2.0), 1);
  while (rec.length < N) { const k = Number(rnd() & 1n); push(finite(), k ? finite() : 0n, k); }
  const inBuf = Buffer.alloc(24 * N); const want = new Array(N);
  for (let i = 0; i < N; i++) {
    const [x, y, k] = rec[i]; inBuf.writeBigUInt64LE(x, 24 * i); inBuf.writeBigUInt64LE(y, 24 * i + 8); inBuf.writeBigUInt64LE(BigInt(k), 24 * i + 16);
    want[i] = bitsOf(K.xr_div(f64of(x), f64of(y), k));
  }
  say(`XR0r: ${N} arguments (${rec.filter((r) => r[2] === 0).length} of 1.0 / x, ${rec.filter((r) => r[2] === 1).length} of x / y)`);
  const bad = compareArgs('div', inBuf, want, N, (i) => `k ${rec[i][2]} x ${hx(rec[i][0])} y ${hx(rec[i][1])}`);
  if (bad) red.push('XR0r bits');
} else if (gate === 'xr0e') {
  // ---- XR0e: $a_exp at 2^22 arguments over [-2^-3, 0] and again over [-708, 0]; the S4 pins; the edges; the nearest boundaries
  const N = 1 << 22; const xs = [];
  let s = 0x5358_2026n; const rnd = () => { s = sm64(s); return s; };
  const U = () => Number(rnd() >> 11n) / 2 ** 53;
  for (let i = 0; i < N; i++) xs.push(bitsOf(-0.125 * U()));
  for (let i = 0; i < N; i++) xs.push(bitsOf(-708 * U()));
  const sw = JSON.parse(readFileSync(join(kdir, 'pins4.json'), 'utf8')).sweep4;
  for (const a of String(sw.args).split(',')) xs.push(BigInt(a));
  for (const x of [-708, -707.5]) xs.push(bitsOf(x)); xs.push(0x8000000000000000n, 0n);
  const inv = f64of(BigInt(new DataView(K.memory.buffer).getBigUint64(0x1E34000, true))); // EXP4's first constant: N / ln 2
  let nb = 0;
  for (let m = 0; m >= -131000; m--) { const x0 = (m - 0.5) / inv; if (x0 < -708) break; const c = bitsOf(x0); for (let d = -2n; d <= 2n; d++) xs.push(c + d); nb++; }
  const n = xs.length; const inBuf = Buffer.alloc(8 * n); const want = new Array(n);
  for (let i = 0; i < n; i++) { inBuf.writeBigUInt64LE(xs[i], 8 * i); want[i] = bitsOf(K.a_exp(f64of(xs[i]))); }
  say(`XR0e: ${n} arguments (2^22 over [-2^-3, 0], 2^22 over [-708, 0], ${String(sw.args).split(',').length} S4 sweep pins, 4 edges, 5 around each of ${nb} nearest boundaries); N/ln2 = ${inv}`);
  const bad = compareArgs('exp', inBuf, want, n, (i) => `x ${hx(xs[i])}`);
  // the S4 trap argument: the kernel traps (unreachable), the device sets the flag
  writeFileSync(join(devDir, 'trap_in.bin'), (() => { const t = Buffer.alloc(8); t.writeBigUInt64LE(BigInt(sw.trap_arg)); return t; })());
  const tr = u64s(devRun('exp', join(devDir, 'trap_in.bin'), join(devDir, 'trap_out.bin'), SHAPES[0]), 1)[0];
  let ktrap = false; try { K.a_exp(f64of(BigInt(sw.trap_arg))); } catch { ktrap = true; }
  say(`  the S4 trap argument ${sw.trap_arg}: kernel ${ktrap ? 'traps' : 'returns'}, device ${tr === 0xdeadn ? 'sets the flag' : 'returns ' + hx(tr)}`);
  if (bad || !ktrap || tr !== 0xdeadn) red.push('XR0e bits');
} else if (gate === 'xr0') {
  // ---- XR0: nblk slots drawn, nops operations each, in two launches; the guard's indices set the flag
  const nblk = 64, nops = 1 << 16, seed = 0x5358_2026n, SLOT = 0x110000, HEADR = 0x1FC0000;
  const slotWord = (b, w) => { const r = sm64(seed ^ (BigInt(b) << 40n) ^ BigInt(w)); return (r & 0x800FFFFFFFFFFFFFn) | ((0x3f0n + ((r >> 52n) & 0x1fn)) << 52n); };
  const koff = (o) => (o >= 2 && o <= 8 ? 8 * (o - 1) : o >= 9 && o <= 15 ? 8 * (o - 8) : o >= 18 && o <= 26 ? 4 * (o - 17) : o >= 27 && o <= 35 ? 4 * (o - 26) : 0);
  const wOf = (o) => (o === 16 || o === 17 || (o >= 18 && o <= 35) ? 4 : 8);
  const base = (b, t) => {
    const r = sm64(seed ^ 0x5bd1e995n ^ (BigInt(b) << 40n) ^ BigInt(t));
    const o = Number(r % 37n), K0 = koff(o), w = wOf(o); const r2 = sm64(r);
    const g = (r2 >> 7n) % 64n === 0n; let fin;
    if (g) { const k = Number((r2 >> 20n) % 3n); fin = k === 0 ? SLOT : k === 1 ? SLOT + 8 * Number((r2 >> 30n) % 16n) : (w === 8 ? 4 : 2); }
    else { const span = Math.floor((SLOT - K0) / w); const q = Number((r2 >> 24n) % BigInt(span + 2)); fin = (q === span ? 0 : q === span + 1 ? (span - 1) * w : q * w) + K0; }
    return { o, r2, g, fin };
  };
  const gen = (b, t) => {
    const { o, r2, g } = base(b, t); let { fin } = base(b, t); const w = wOf(o), K0 = koff(o);
    if (!g && t >= nops / 2 && (r2 >> 40n) % 4n === 0n) { const p = base(b, t - nops / 2); if (!p.g) { fin = p.fin & ~(w - 1); if (fin < K0) fin = K0; if (fin + w > SLOT) fin = SLOT - w; } }
    return { o, e: (fin - K0) >>> 0, v: (() => { const r = sm64((seed ^ 0x77n) ^ (BigInt(b) << 40n) ^ BigInt(t)); return (r & 0x800FFFFFFFFFFFFFn) | ((0x3f0n + ((r >> 52n) & 0x1fn)) << 52n); })(), iv: Number((r2 >> 33n) & 0xffffffffn), g };
  };
  // the kernel's side, block by block on its one slot
  const wantR = [], wantF = [], imgs = [];
  for (let b = 0; b < nblk; b++) {
    const d = new DataView(K.memory.buffer);
    for (let w = 0; w < SLOT / 8; w++) d.setBigUint64(HEADR + 8 * w, slotWord(b, w), true);
    for (let t = 0; t < nops; t++) {
      const { o, e, v, iv, g } = gen(b, t);
      if (g) { wantR.push(0n); wantF.push(1); continue; }
      wantR.push(bitsOf(K.x0_op(o, e | 0, f64of(v), iv | 0))); wantF.push(0);
    }
    imgs.push(Buffer.from(new Uint8Array(K.memory.buffer, HEADR, SLOT)));
  }
  const ng = wantF.reduce((a, c) => a + c, 0);
  say(`XR0: ${nblk} slots, ${nblk * nops} operations in two launches (${ng} of them through the guard's indices)`);
  let bad = 0; const runs = [];
  for (const sh of [...SHAPES, SHAPES[0]]) {
    const buf = devRun('x0', null, join(devDir, 'x0_out.bin'), sh, [String(nblk), String(nops), '0x53582026']);
    const n = nblk * nops; const r = u64s(buf, n); const fl = buf.subarray(8 * n, 9 * n);
    let nd = 0, ngd = 0, first = null, firstg = null;
    for (let i = 0; i < n; i++) {
      if (wantF[i]) { if (fl[i] !== 1) { ngd++; if (!firstg) firstg = `block ${Math.floor(i / nops)} op ${i % nops}`; } continue; }
      if (fl[i] !== 0 || !same(r[i], wantR[i])) { nd++; if (!first) first = `block ${Math.floor(i / nops)} op ${i % nops}: device ${hx(r[i])} flag ${fl[i]} kernel ${hx(wantR[i])}`; }
    }
    let ni = 0, firsti = null;
    for (let bb = 0; bb < nblk; bb++) {
      const img = buf.subarray(9 * n + bb * SLOT, 9 * n + (bb + 1) * SLOT);
      if (Buffer.compare(img, imgs[bb]) !== 0) {
        const a = u64s(img, SLOT / 8), c = u64s(imgs[bb], SLOT / 8);
        for (let w = 0; w < SLOT / 8; w++) if (!same(a[w], c[w])) { ni++; if (!firsti) firsti = `block ${bb} word ${w}: device ${hx(a[w])} kernel ${hx(c[w])}`; break; }
      }
    }
    say(`  shape (block ${sh[0]}, grid ${sh[1] || 'largest'}, ${sh[2]} launch${sh[2] > 1 ? 'es' : ''} a half): ${nd} operations differ${first ? ' (first: ' + first + ')' : ''}; guard lines: ${ngd} of ${ng} without the flag${firstg ? ' (first: ' + firstg + ')' : ''}; slots differing ${ni} of ${nblk}${firsti ? ' (first: ' + firsti + ')' : ''}`);
    bad += nd + ngd + ni; runs.push(buf);
  }
  const tw = Buffer.compare(runs[0], runs[runs.length - 1]) === 0 ? 0 : 1;
  say(`  twice: the first shape's two runs ${tw ? 'DIFFER' : 'are byte-identical'}`);
  if (bad + tw) red.push('XR0 bits');
}
say(red.length ? `${gate.toUpperCase()} RED: ${red.join('; ')}` : `${gate.toUpperCase()} GREEN`);
process.exit(red.length ? 1 : 0);
