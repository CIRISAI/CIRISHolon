// SPEC_S1X amendment 8, amendment 6: lane W2's runner. Loads a dlcell/dlode table file (m, decays, OM_P, SV, H, OM_PERP) into the
// fork's tables and runs dl_net; returns the kernel's bits (hexadecimal), the end states and the kernel's sha256. Also lane W's
// sxw_net on the same OM_P, SV, H, in any module that carries lane W (XD3: the fork's own module and the certified 488faa8a).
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
export function module(path = join(here, 'kernel_dl2.wasm')) {
  if (!mods.has(path)) { const b = readFileSync(path); mods.set(path, { mod: new WebAssembly.Module(b), sha: sha256(b) }); }
  return mods.get(path);
}
function table(path) {
  const buf = readFileSync(path);
  const m = Number(buf.readBigUInt64LE(0)), d = buf.readDoubleLE(8);
  return { buf, m, d, arr: (q) => buf.subarray(16 + 8 * q * m, 16 + 8 * (q + 1) * m) };
}

/// The fork's walk on one table file; `start` = [A, B, X] of the lepton then of the antilepton, as 6 hex strings (or null).
export function dlNet(path, p, kappa, read = 1, start = null, wasm) {
  const { mod, sha } = module(wasm);
  const K = new WebAssembly.Instance(mod, {}).exports;
  K.dl_init();
  const t = table(path);
  const u8 = new Uint8Array(K.memory.buffer);
  for (let q = 0; q < 4; q++) u8.set(t.arr(q), K.dl_base(q));
  if (K.dl_frames(t.m, t.d) !== 1) return { kernel: sha, refused: 'dl_frames' };
  if (start) { K.dl_start(0, unbits(start[0]), unbits(start[1]), unbits(start[2])); K.dl_start(1, unbits(start[3]), unbits(start[4]), unbits(start[5])); }
  const net = K.dl_net(p, kappa, read);
  const dv = new DataView(K.memory.buffer), H = K.dl_base(4);
  const ends = [0x200, 0x280].map((o) => [0, 48, 16].map((f) => bits(dv.getFloat64(H + o + f, true))));
  return { kernel: sha, net: bits(net), ends: [...ends[0], ...ends[1]], refusals: K.dl_refusals() };
}

/// Lane W's sxw_net on the file's OM_P, SV, H (table 0), in the given module.
export function sxwNet(path, p, kappa, wasm) {
  const { mod, sha } = module(wasm);
  const K = new WebAssembly.Instance(mod, {}).exports;
  K.sxw_init();
  const t = table(path);
  const base = K.sxw_base(10);
  const u8 = new Uint8Array(K.memory.buffer);
  u8.set(t.arr(0), base); u8.set(t.arr(1), base + 0x400000); u8.set(t.arr(2), base + 0x800000);
  if (K.sxw_frames(0, t.m, t.d, 32) !== 1) return { kernel: sha, refused: 'sxw_frames' };
  return { kernel: sha, net: bits(K.sxw_net(0, p, kappa)) };
}

/// $a_exp at -0.0 and +0.0, through the fork's dl_exp.
export function exp0(wasm) {
  const { mod } = module(wasm);
  const K = new WebAssembly.Instance(mod, {}).exports;
  return { m0: bits(K.dl_exp(-0.0)), p0: bits(K.dl_exp(0.0)) };
}
