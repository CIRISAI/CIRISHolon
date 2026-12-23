// Prototype helpers for the world-model design checks. Scratch only; nothing here is the page.
import { readFileSync } from 'node:fs';
export const PROTO = '/tmp/claude-0/s/139123152730/scratchpad/proto/proto.wasm';
export const REL = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel/kernel_relational_simd.wasm';
const cache = new Map();
export async function load(path = PROTO) {
  if (!cache.has(path)) cache.set(path, await WebAssembly.compile(readFileSync(path)));
  return (await WebAssembly.instantiate(cache.get(path), {})).exports;
}
export const view = (e) => new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12 * e.fd_volume());
export const other = (e) => new Float64Array(e.memory.buffer, e.fd_field_ptr() === 0x40000 ? 0x190000 : 0x40000, 12 * e.fd_volume());
export const idx = (L, x, y, z, s, c) => 12 * (x + L * (y + L * z)) + 6 * s + 2 * c;
// reduce27, block origin (0,0,0), children in raster order x fastest; a = sum * 0.19245008972987526
export function reduce27(f, L) {
  const Lc = L / 3, out = new Float64Array(12 * Lc ** 3), W = new Float64Array(6 * Lc ** 3);
  for (let Z = 0; Z < Lc; Z++) for (let Y = 0; Y < Lc; Y++) for (let X = 0; X < Lc; X++) {
    const o = 12 * (X + Lc * (Y + Lc * Z)), ow = 6 * (X + Lc * (Y + Lc * Z));
    for (let dz = 0; dz < 3; dz++) for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) {
      const i = 12 * ((3 * X + dx) + L * ((3 * Y + dy) + L * (3 * Z + dz)));
      for (let k = 0; k < 12; k++) out[o + k] += f[i + k];
      for (let k = 0; k < 6; k++) W[ow + k] += f[i + 2 * k] ** 2 + f[i + 2 * k + 1] ** 2;
    }
    for (let k = 0; k < 12; k++) out[o + k] *= 0.19245008972987526;
  }
  return { a: out, W };
}
export const norm2 = (f) => { let s = 0; for (let i = 0; i < f.length; i++) s += f[i] * f[i]; return s; };
export const dist2 = (f, g) => { let s = 0; for (let i = 0; i < f.length; i++) s += (f[i] - g[i]) ** 2; return s; };
export function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 - 0.5; }; }
