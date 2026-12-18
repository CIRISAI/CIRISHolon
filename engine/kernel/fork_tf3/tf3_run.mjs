// SPEC_S1X amendment 8, amendment 5: lane W3's runner. Loads a tf3 table file (m, decays, H, W1..3, Q1..3, SV1..3) into the fork's
// tables and runs tf_net; returns the kernel's bits (hexadecimal), the end states and the kernel's sha256.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const tmp = new DataView(new ArrayBuffer(8));
export const bits = (x) => { tmp.setFloat64(0, x, true); return tmp.getBigUint64(0, true).toString(16).padStart(16, '0'); };
export const unbits = (s) => { tmp.setBigUint64(0, BigInt('0x' + s), true); return tmp.getFloat64(0, true); };
export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const mods = new Map();
export function module(path = join(here, 'kernel_tf3.wasm')) {
  if (!mods.has(path)) { const b = readFileSync(path); mods.set(path, { mod: new WebAssembly.Module(b), sha: sha256(b) }); }
  return mods.get(path);
}

/// The fork's walk on one table file; `start` = 12 hex strings (lepton six, antilepton six) or null; `pc`, `ps` = cos, sin of phi.
export function tfNet(path, p, pc, ps, kappa, read = 1, start = null, wasm) {
  const { mod, sha } = module(wasm);
  const K = new WebAssembly.Instance(mod, {}).exports;
  K.tf_init();
  const buf = readFileSync(path);
  const m = Number(buf.readBigUInt64LE(0)), d = buf.readDoubleLE(8);
  const u8 = new Uint8Array(K.memory.buffer);
  for (let q = 0; q < 10; q++) u8.set(buf.subarray(16 + 8 * q * m, 16 + 8 * (q + 1) * m), K.tf_base(q));
  if (K.tf_frames(m, d) !== 1) return { kernel: sha, refused: 'tf_frames', refusals: K.tf_refusals() };
  if (start) { const v = start.map(unbits); K.tf_start(0, ...v.slice(0, 6)); K.tf_start(1, ...v.slice(6, 12)); }
  const net = K.tf_net(p, pc, ps, kappa, read);
  const dv = new DataView(K.memory.buffer), H = K.tf_base(10);
  const ends = []; for (let q = 0; q < 12; q++) ends.push(bits(dv.getFloat64(H + 0x200 + 8 * q, true)));
  return { kernel: sha, net: bits(net), ends, refusals: K.tf_refusals(), m };
}

export function tfExp(x, wasm) {
  const { mod } = module(wasm);
  const K = new WebAssembly.Instance(mod, {}).exports;
  return bits(K.tf_exp(x));
}
