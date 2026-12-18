// Shared host helpers for the HAND-5 electron tier on the device (forked from hand1/kernel-lane f6db6910 gpu/l2gpu_lib.mjs):
// the WASM kernel's world-and-rule images with the electron's header after them, job files, running h5egpu.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

export const here = dirname(fileURLToPath(import.meta.url));
export const KDIR = join(here, '..', '..');
export const EH = 0x1F50000, EHDR = 32;
export const H2 = 0x1F10000, IMG_BYTES = 0x8000, LOW_BYTES = 0x100, OUT = H2 + 0x100, PART = H2 + 0x200;

const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
export const F = (s) => { bb[0] = BigInt(s); return ff[0]; };
export const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };

export async function wasmKernel(path = join(KDIR, 'kernel_h5e.wasm')) {
  const inst = await WebAssembly.instantiate(new WebAssembly.Module(readFileSync(path)), {});
  const X = inst.exports;
  X.l2_init();
  return X;
}

// the image the device reads: the WASM kernel's memory [H2, H2 + 0x8000) after l2_world and l2_level (or l2_rule)
// the electron's image: L2's, then the electron's header words (plants, refusals, lam, last_rc), h5ert.cuh's H5_HDR_WORDS
export class H5IMG {
  constructor() { this.list = []; this.byHash = new Map(); }
  add(X) {
    const b = Buffer.concat([Buffer.from(new Uint8Array(X.memory.buffer, H2, IMG_BYTES)), Buffer.from(new Uint8Array(X.memory.buffer, 0, LOW_BYTES)),
      Buffer.from(new Uint8Array(X.memory.buffer, EH, EHDR))]);
    const key = createHash('sha256').update(b.subarray(0, 0x100)).update(b.subarray(0x300)).digest('hex');
    if (this.byHash.has(key)) return this.byHash.get(key);
    const i = this.list.length; this.list.push(Buffer.from(b)); this.byHash.set(key, i); return i;
  }
}
export class Images {
  constructor() { this.list = []; this.byHash = new Map(); }
  add(X) {
    const b = Buffer.concat([Buffer.from(new Uint8Array(X.memory.buffer, H2, IMG_BYTES)), Buffer.from(new Uint8Array(X.memory.buffer, 0, LOW_BYTES))]);
    // OUT and PART are per instance on the device; the image's are not read
    const key = createHash('sha256').update(b.subarray(0, 0x100)).update(b.subarray(0x300)).digest('hex');
    if (this.byHash.has(key)) return this.byHash.get(key);
    const i = this.list.length; this.list.push(Buffer.from(b)); this.byHash.set(key, i); return i;
  }
}

// job file: u32 nimg, images, u32 n, items (each item a list of [type, value] with type 'u32' | 'i32' | 'f64')
export function writeJob(file, images, items) {
  const parts = [];
  const u32 = (v) => { const b = Buffer.alloc(4); b.writeUInt32LE(v >>> 0); parts.push(b); };
  const i32 = (v) => { const b = Buffer.alloc(4); b.writeInt32LE(v | 0); parts.push(b); };
  const f64 = (v) => { const b = Buffer.alloc(8); b.writeDoubleLE(v); parts.push(b); };
  u32(images.list.length);
  for (const im of images.list) parts.push(im);
  u32(items.length);
  for (const it of items) for (const [t, v] of it) ({ u32, i32, f64 })[t](v);
  writeFileSync(file, Buffer.concat(parts));
}

export const BIN = process.env.H5EGPU_BIN || join(here, 'build', 'h5egpu');

export function gpuIdle() {
  const o = execFileSync('nvidia-smi', ['--query-compute-apps=pid', '--format=csv,noheader']).toString().trim();
  return o === '';
}

// run l2gpu; returns {json, out: Buffer}
export function runGpu(mode, inFile, outFile, opts = [], bin = BIN) {
  const r = spawnSync(bin, [mode, inFile, outFile, ...opts], { maxBuffer: 1 << 26 });
  const text = r.stdout.toString().trim();
  let json = null;
  try { json = JSON.parse(text.split('\n').pop()); } catch { json = { raw: text }; }
  if (r.status !== 0 && r.status !== 9) throw new Error(`l2gpu ${mode} exit ${r.status}: ${r.stderr.toString()} ${text}`);
  json.status = r.status;
  json.stderr = r.stderr.toString();
  let out = Buffer.alloc(0);
  try { out = readFileSync(outFile); } catch {}
  return { json, out };
}

export function f64s(buf) { const a = []; for (let i = 0; i + 8 <= buf.length; i += 8) a.push('0x' + buf.readBigUInt64LE(i).toString(16).padStart(16, '0')); return a; }

export function tmpdir(name) { const d = join(here, 'build', 'runs', name); mkdirSync(d, { recursive: true }); return d; }

// SPEC_L2 section 3's host combination (l2run.mjs's loop), from 25-word per-direction records in rising d
export function neumaier(parts /* array of Float64Array(24) */) {
  const s = new Float64Array(24), c = new Float64Array(24);
  for (const r of parts) for (let i = 0; i < 24; i++) {
    const p = r[i]; const t = s[i] + p;
    if (Math.abs(s[i]) >= Math.abs(p)) c[i] += (s[i] - t) + p; else c[i] += (p - t) + s[i];
    s[i] = t;
  }
  return Array.from(s, (x, i) => x + c[i]);
}
