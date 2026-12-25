// Scratch helpers for queue item 5 (the allocator's price). Drives the committed flow module through its
// exports and memory. Nothing here is a referee: these runs set estimates and settle design questions.
import { readFileSync } from 'node:fs';

export const KDIR = process.env.KDIR ?? new URL('../../', import.meta.url).pathname;   // engine/kernel/
// the flow module's bases (src_s5f/00_memory.wat)
export const B = {
  HEAD0: 0, LEDGER: 0x10000, CONST5: 0x1E60000, R5: 0x1E90000, V5: 0x1EAA000, F5: 0x1EC4000, RELV5: 0x1EDE000,
  VB5: 0x1EF8000, MOL5: 0x1F12000, ELEM5: 0x1F1E000, CAND5: 0x1F21000, ORDER5: 0x1F32000,
};
export const MASS = [15.9994, 1.008, 1.008];   // tip3p.rs MASS, SPEC_S5 section 3
const bytes = readFileSync(KDIR + 'kernel_s5f.wasm');
export const module = new WebAssembly.Module(bytes);
const pins5 = JSON.parse(readFileSync(KDIR + 'pins5.json', 'utf8'));
export const fnv1 = BigInt(pins5.const5.fnv1);

export function fresh() {
  const X = new WebAssembly.Instance(module, {}).exports;
  const s = { X, mem: X.memory.buffer, d: new DataView(X.memory.buffer) };
  return s;
}
export const i32 = (s, a) => s.d.getInt32(a, true);
export const f64 = (s, a) => s.d.getFloat64(a, true);
export const pos = (s, site) => [f64(s, B.R5 + 24 * site), f64(s, B.R5 + 24 * site + 8), f64(s, B.R5 + 24 * site + 16)];
export const vel = (s, site) => [f64(s, B.V5 + 24 * site), f64(s, B.V5 + 24 * site + 8), f64(s, B.V5 + 24 * site + 16)];
export const relv = (s, site) => [f64(s, B.RELV5 + 24 * site), f64(s, B.RELV5 + 24 * site + 8), f64(s, B.RELV5 + 24 * site + 16)];
export const frc = (s, site) => [f64(s, B.F5 + 24 * site), f64(s, B.F5 + 24 * site + 8), f64(s, B.F5 + 24 * site + 16)];
export const mol = (s, m) => ({
  coarse: i32(s, B.MOL5 + 32 * m), cprev: i32(s, B.MOL5 + 32 * m + 4), grp: i32(s, B.MOL5 + 32 * m + 8),
  ins: i32(s, B.MOL5 + 32 * m + 12), cell: i32(s, B.MOL5 + 32 * m + 16), dwell: i32(s, B.MOL5 + 32 * m + 20),
  afine: i32(s, B.MOL5 + 32 * m + 24), next: i32(s, B.MOL5 + 32 * m + 28),
});
export const setAfine = (s, m, v) => s.d.setInt32(B.MOL5 + 32 * m + 24, v, true);
export function meanZ(s) {
  let cz = 0.0;
  const n = s.X.m_n();
  for (let i = 0; i < n; i++) cz = cz + f64(s, B.R5 + 24 * (3 * i) + 16);
  return cz / 144.0;
}
export function oxy(s) {
  const n = s.X.m_n(), o = new Float64Array(3 * n);
  for (let m = 0; m < n; m++) { const p = pos(s, 3 * m); o[3 * m] = p[0]; o[3 * m + 1] = p[1]; o[3 * m + 2] = p[2]; }
  return o;
}
// the composites as the kernel takes them: by lowest member ascending
export function composites(s) {
  const n = s.X.m_n(), out = [], seen = new Map();
  for (let m = 0; m < n; m++) {
    const g = mol(s, m).grp;
    if (g < 0) { out.push({ first: m, grp: -1, members: [m] }); continue; }
    if (seen.has(g)) { seen.get(g).members.push(m); continue; }
    const c = { first: m, grp: g, members: [m] };
    seen.set(g, c); out.push(c);
  }
  return out;
}
// M5's form over a set S of molecules: rms distance of site 0 between two position arrays
export function rms(a, b, S) {
  let acc = 0.0;
  for (const m of S) {
    const dx = a[3 * m] - b[3 * m], dy = a[3 * m + 1] - b[3 * m + 1], dz = a[3 * m + 2] - b[3 * m + 2];
    acc = acc + ((dx * dx + dy * dy) + dz * dz);
  }
  return Math.sqrt(acc / S.length);
}
export function snapshot(s) { return new Uint8Array(s.mem.slice(0)); }
export function restore(s, snap) { new Uint8Array(s.mem).set(snap); }
export const rustRound = (x) => { const t = Math.trunc(x); const fr = x - t; return Math.abs(fr) >= 0.5 ? t + (x < 0 ? -1 : 1) : t; };
export const image = (d, L) => d - (L * rustRound(d / L));
