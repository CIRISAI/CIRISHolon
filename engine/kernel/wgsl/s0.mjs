// s0.mjs -- S0 on WebGPU (SPEC_WGSL amendments 2 and 3): the gate builds, the translation with the memory map, the source
// gate, and one call on every instance window. Shared by gate_mem.mjs (G-W-MEM) and gate_marks.mjs (G-D-MARKS).
import { readFileSync, mkdirSync, symlinkSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import * as H from './host.mjs';

export const kdir = resolve(H.here, '..');
export const W = 0x40000; // S0's 4 pages (amendment 2)

// a gate build: src/*.wat plus, when given, one exports file joined last (exports and nothing else)
export function gateBuild(outDir, exportsFile, name) {
  const gsrc = join(outDir, 'gate_src_' + name);
  if (existsSync(gsrc)) rmSync(gsrc, { recursive: true });
  mkdirSync(gsrc, { recursive: true });
  for (const f of readdirSync(join(kdir, 'src')).filter((x) => x.endsWith('.wat'))) symlinkSync(join(kdir, 'src', f), join(gsrc, f));
  if (exportsFile) symlinkSync(join(H.here, exportsFile), join(gsrc, 'zz_' + exportsFile));
  const gwasm = join(outDir, name + '.wasm');
  execFileSync('bash', [join(kdir, 'build.sh'), gsrc, gwasm]);
  return gwasm;
}

export function translate(gwasm, dir, roots, plant = '', mem = W) {
  mkdirSync(dir, { recursive: true });
  const leaves = join(dir, `leaves${plant ? '_' + plant : ''}.wgsl`);
  const log = execFileSync('node', [join(H.here, 'translate_wgsl.mjs'), gwasm, leaves, roots, ...(mem ? ['--mem', String(mem)] : []), ...(plant ? ['--plant', plant] : [])]).toString();
  const counts = JSON.parse(log.match(/^f64_counts=(.*)$/m)[1]);
  return { leaves: readFileSync(leaves, 'utf8'), counts, log: log.trim() };
}

// ---- the source gate (SPEC_WGSL section 5), as unit_step1.mjs's, on the lexical tokens with comments removed; mainText is
// the hand-written entry. Amendment 3's operations have their library names here.
const FLOAT_BUILTINS = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh', 'exp', 'exp2', 'log', 'log2', 'pow', 'sqrt',
  'inverseSqrt', 'fma', 'fract', 'floor', 'ceil', 'round', 'trunc', 'mix', 'step', 'smoothstep', 'normalize', 'length', 'distance', 'cross', 'ldexp', 'frexp', 'modf',
  'quantizeToF16', 'degrees', 'radians', 'faceForward', 'reflect', 'refract', 'saturate', 'determinant', 'transpose', 'pack2x16float', 'unpack2x16float',
  'pack4x8unorm', 'pack4x8snorm', 'unpack4x8unorm', 'unpack4x8snorm', 'pack2x16unorm', 'pack2x16snorm', 'unpack2x16unorm', 'unpack2x16snorm', 'dpdx', 'dpdy', 'fwidth'];
const KIND_FN = { 'f64.add': 'f64e_add', 'f64.sub': 'f64e_sub', 'f64.mul': 'f64e_mul', 'f64.div': 'f64e_div', 'f64.sqrt': 'f64e_sqrt', 'f64.abs': 'f64e_abs', 'f64.neg': 'f64e_neg',
  'f64.nearest': 'f64e_nearest', 'f64.floor': 'f64e_floor', 'f64.ceil': 'f64e_ceil', 'f64.trunc': 'f64e_trunc', 'f64.copysign': 'f64e_copysign', 'f64.eq': 'f64e_eq', 'f64.ne': 'f64e_ne',
  'f64.lt': 'f64e_lt', 'f64.le': 'f64e_le', 'f64.gt': 'f64e_gt', 'f64.ge': 'f64e_ge', 'f64.convert_i32_s': 'f64e_convert_i32_s', 'f64.convert_i32_u': 'f64e_convert_i32_u',
  'f64.convert_i64_s': 'f64e_convert_i64_s', 'f64.convert_i64_u': 'f64e_convert_i64_u', 'f64.min': 'f64e_min', 'f64.max': 'f64e_max', 'f32.demote_f64': 'f64e_demote' };
export function sourceGate(full, leaves, mainText, counts) {
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');
  const code = strip(full).replace(/\b0[xX][0-9a-fA-F]+[iu]?\b/g, ' HEX ');
  const fail = [];
  const typeTok = code.match(/\b(f16|f32|f64)\b/g); if (typeTok) fail.push(`float type tokens: ${typeTok.length}`);
  const lit = code.match(/(\b\d+\.\d*|\.\d+\b|\b\d+[eE][+-]?\d+|\b\d+[fh]\b)/g); if (lit) fail.push(`float literals: ${lit.slice(0, 3).join(' ')}`);
  const fb = [...code.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)].map((m) => m[1]).filter((n) => FLOAT_BUILTINS.includes(n));
  if (fb.length) fail.push(`float builtins: ${[...new Set(fb)].join(',')}`);
  const lv = strip(leaves) + '\n' + strip(mainText);
  const fmaCalls = (lv.match(/\bf64e_fma\s*\(/g) || []).length; if (fmaCalls) fail.push(`f64e_fma calls outside the library: ${fmaCalls}`);
  const lstrip = strip(leaves);
  const countRows = [];
  for (const [k, c] of Object.entries(counts)) {
    if (k === 'f64.reinterpret_i64' || k === 'i64.reinterpret_f64') continue;
    const fn = KIND_FN[k]; if (!fn) { fail.push(`no library name for ${k}`); continue; }
    const got = (lstrip.match(new RegExp(`\\b${fn}\\s*\\(`, 'g')) || []).length;
    countRows.push(`${k} ${c}/${got}`);
    if (got !== c) fail.push(`${k}: ${c} instructions, ${got} ${fn} calls`);
  }
  return { gate: fail.length ? 'RED' : 'GREEN', fail, counts: countRows.join(', ') };
}

// ---- bits
const dv = new DataView(new ArrayBuffer(8));
export const f64Words = (x) => { dv.setFloat64(0, x, true); return [dv.getUint32(0, true), dv.getUint32(4, true)]; };
export const i64Words = (b) => { const u = BigInt.asUintN(64, b); return [Number(u & 0xffffffffn), Number(u >> 32n)]; };
export const hex64 = (lo, hi) => '0x' + (hi >>> 0).toString(16).padStart(8, '0') + (lo >>> 0).toString(16).padStart(8, '0');

// ---- the device side: a mem buffer of n windows, a result buffer, one call per dispatch on every window
export class Windows {
  constructor(dev, pipe, n, init) {
    this.dev = dev; this.pipe = pipe; this.n = n;
    const all = new Uint8Array(n * W); for (let k = 0; k < n; k++) all.set(init[k], k * W);
    this.mem = H.storage(dev, all); this.res = H.storage(dev, n * 16);
  }
  async call(fnId, a = [0, 0, 0]) {
    const ms = await H.dispatch(this.dev, this.pipe, [this.mem, this.res], [{ groups: Math.ceil(this.n / 64), uniforms: [fnId, this.n, a[0] >>> 0, a[1] >>> 0, a[2] >>> 0, 0, 0, 0] }], 2);
    return ms;
  }
  async results() { return new Uint32Array((await H.readback(this.dev, this.res, this.n * 16)).buffer); }
  async windows() { return await H.readback(this.dev, this.mem, this.n * W); }
  write(k, byteOffset, bytes) { this.dev.queue.writeBuffer(this.mem, k * W + byteOffset, bytes); }
  destroy() { this.mem.destroy(); this.res.destroy(); }
}

// ---- S0's own exports (amendment 3, s0_main.wgsl): a call names a first window k0 and a count n
export const S0_FN = { init: 1, frame: 2, digest: 3, set_view: 4 };
export const MARKS = 0x12000, LEDGER = 0x10000, RECORD = 52, LEDGER_ROW = 32;
export class S0Windows extends Windows {
  async call(fnId, a = [0, 0, 0], k0 = 0, n = this.n) {
    return await H.dispatch(this.dev, this.pipe, [this.mem, this.res], [{ groups: Math.ceil(n / 64), uniforms: [fnId, n, k0, a[0] >>> 0, a[1] >>> 0, a[2] >>> 0, 0, 0] }], 2);
  }
  async range(off, size) { // bytes [off, off + size) of the mem buffer
    const sz = Math.max(4, (size + 3) & ~3);
    const rb = this.dev.createBuffer({ size: sz, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
    const enc = this.dev.createCommandEncoder(); enc.copyBufferToBuffer(this.mem, off, rb, 0, sz); this.dev.queue.submit([enc.finish()]);
    await rb.mapAsync(GPUMapMode.READ); const out = new Uint8Array(rb.getMappedRange().slice(0, size)); rb.unmap(); rb.destroy();
    return out;
  }
}
// SPEC.md section 10's scripts, as docs/holon-draw/checks/kernel_marks.mjs runs them: a list of { view?: [cpp, w], n }
export function zoomScript() {
  const script = [];
  for (let i = 0; i < 100; i++) script.push({ n: 1 });
  script.push({ view: [2, 300], n: 50 }, { view: [8, 75], n: 50 });
  for (let i = 0; i < 100; i++) script.push(i === 0 ? { view: [1, 601], n: 1 } : { n: 1 });
  return script;
}
export const straightScript = () => Array.from({ length: 300 }, () => ({ n: 1 }));
// kernel_marks.mjs's PINNED (pins.json straight[coin].frames[299] and zoom[coin].steps[201])
export const PINNED = { '1.0': { straight: 0xfce021f9525ae63cn, zoom: 0xc1d59104aac9539en }, '0.9': { straight: 0x979ecea16f0ccd9dn, zoom: 0x291325dea087d0afn } };
const MASK = (1n << 64n) - 1n;
export function fnv(h, u8) { for (let i = 0; i < u8.length; i++) h = ((h ^ BigInt(u8[i])) * 0x100000001b3n) & MASK; return h; }
