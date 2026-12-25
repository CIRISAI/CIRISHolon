// lib.mjs -- scratch helpers for the brief of the totals and the draw (engine/kernel/briefs/DRAW.md).
// Drives the walk module, kernel_s5w.wasm, through its exports and its memory. Nothing here is the build:
// the draw is emulated in JavaScript by writing a bank record's rows before the kernel's own placement
// installs them. The kernel directory is KERNEL_DIR, or two directories above this file.
import { readFileSync } from 'node:fs';

const KD = process.env.KERNEL_DIR ?? new URL('../../', import.meta.url).pathname;
export const pins5 = JSON.parse(readFileSync(`${KD}/pins5.json`, 'utf8'));
const MOD = new WebAssembly.Module(readFileSync(`${KD}/kernel_s5w.wasm`));

export const R5 = 0x1E90000, V5 = 0x1EAA000, F5 = 0x1EC4000, RELV5 = 0x1EDE000, VB5 = 0x1EF8000, MOL5 = 0x1F12000;
export const ELEM5 = 0x1F1E000, DEG5 = 0x1F35000, WALK5 = 0x1F84000, GEN5 = 0x1F86000, NEXT5 = 0x1FEC000, BANK5 = 0x205D000;
export const ROW = 320, REC = 10288, NREC = 256;
export const MASS = [15.9994, 1.008, 1.008], MT = (15.9994 + 1.008) + 1.008, ACCEL = 100.0, KB = 0.0083144626, OH = 0.9572;
export const COULOMB = 1389.354576, RC = 6.0, SIGMA = 3.15061, EPSILON = 0.6364, CHARGE = [-0.834, 0.417, 0.417];
export const A0 = [4n, 4n, 0n], A1 = [13n, 4n, 0n];

export function fresh() {
  const X = new WebAssembly.Instance(MOD, {}).exports;
  const mem = X.memory.buffer;
  return { X, mem, d: new DataView(mem), u8: new Uint8Array(mem) };
}
export const f64 = (s, a) => s.d.getFloat64(a, true);
export const i32 = (s, a) => s.d.getInt32(a, true);
export const i64 = (s, a) => s.d.getBigInt64(a, true);
export const setf = (s, a, v) => s.d.setFloat64(a, v, true);
export const seti = (s, a, v) => s.d.setInt32(a, v, true);

export function begin(s, a = A0) {
  const { X } = s;
  X.m_boot();
  if (X.m_init_m(6, BigInt.asIntN(64, BigInt(pins5.const5.fnv1))) !== 1) throw new Error('m_init_m refused');
  X.m_set_rule(3);
  X.m_set_guard(X.m_side() / 9.0);
  if (X.m_walk_begin(a[0], a[1], a[2]) !== 1) throw new Error('m_walk_begin refused');
  s.E = X.m_side() / 9.0; s.cz = X.m_walk_cz(); s.half = X.m_side() / 12.0; s.side = X.m_side();
  s.floor = f64(s, 656); s.ceil = f64(s, 664);
  return s;
}
export const look = (s, u = 512, v = 512) => { if (s.X.m_walk_look((u / 1024.0) * s.E, (v / 1024.0) * s.E, s.cz, s.half) !== 0) throw new Error('look refused'); };
export const frame = (s) => { s.X.m_frame(1); s.X.m_drain(); };
export const frames = (s, k) => { for (let i = 0; i < k; i++) frame(s); };
export const away = (s) => { if (s.X.m_walk_away() !== 0) throw new Error('away refused'); };
export const place = (s, a) => { const r = s.X.m_walk_place(a[0], a[1], a[2]); if (r < 0) throw new Error(`place refused, code ${s.X.m_walk_why()}`); return r; };

// a molecule's fields, its home and its column
export const mol = (s, m) => ({ coarse: i32(s, MOL5 + 32 * m), cprev: i32(s, MOL5 + 32 * m + 4), grp: i32(s, MOL5 + 32 * m + 8), ins: i32(s, MOL5 + 32 * m + 12), cell: i32(s, MOL5 + 32 * m + 16), dwell: i32(s, MOL5 + 32 * m + 20) });
export const home = (s, m) => { const g = i32(s, MOL5 + 32 * m + 8); return g >= 0 ? g : i32(s, MOL5 + 32 * m + 16); };
export const column = (s, m) => home(s, m) % 81;
export function columns(s) {   // the window's molecules by column, a column's in memory order
  const out = Array.from({ length: 81 }, () => []);
  for (let m = 0; m < s.X.m_n(); m++) out[column(s, m)].push(m);
  return out;
}
// a row of 320 bytes at address p, as numbers
export function readRow(s, p) {
  const g = (o) => { const a = new Array(9); for (let i = 0; i < 9; i++) a[i] = f64(s, p + o + 8 * i); return a; };
  return { r: g(0), v: g(72), relv: g(144), f: g(216), coarse: i32(s, p + 288), cprev: i32(s, p + 292), grp: i32(s, p + 296), ins: i32(s, p + 300), cell: i32(s, p + 304), dwell: i32(s, p + 308), afine: i32(s, p + 312), next: i32(s, p + 316) };
}
export function writeRow(s, p, row) {
  for (let i = 0; i < 9; i++) { setf(s, p + 8 * i, row.r[i]); setf(s, p + 72 + 8 * i, row.v[i]); setf(s, p + 144 + 8 * i, row.relv[i]); setf(s, p + 216 + 8 * i, row.f[i]); }
  seti(s, p + 288, row.coarse); seti(s, p + 292, row.cprev); seti(s, p + 296, row.grp); seti(s, p + 300, row.ins);
  seti(s, p + 304, row.cell); seti(s, p + 308, row.dwell); seti(s, p + 312, row.afine); seti(s, p + 316, row.next);
}
export function molRow(s, m) {   // molecule m's row as it stands in the window
  const g = (base) => { const a = new Array(9); for (let i = 0; i < 9; i++) a[i] = f64(s, base + 72 * m + 8 * i); return a; };
  const q = mol(s, m);
  return { r: g(R5), v: g(V5), relv: g(RELV5), f: g(F5), coarse: q.coarse, cprev: q.cprev, grp: q.grp, ins: q.ins, cell: q.cell, dwell: q.dwell, afine: 0, next: 0 };
}
// the record's columns: first row and count, and the rows
export function genColumns(s) {
  const first = [], count = [];
  for (let c = 0; c < 81; c++) { first.push(i32(s, WALK5 + 512 + 4 * c)); count.push(i32(s, WALK5 + 840 + 4 * c)); }
  return { first, count };
}
export const genRow = (s, q) => readRow(s, GEN5 + ROW * q);
export function genColumnRows(s, c) {
  const G = s.G ?? (s.G = genColumns(s));
  const out = [];
  for (let k = 0; k < G.count[c]; k++) out.push(genRow(s, G.first[c] + k));
  return out;
}
// the bank's records in use
export function bankRecords(s) {
  const out = [];
  for (let r = 0; r < NREC; r++) {
    const p = BANK5 + REC * r;
    if (i32(s, p + 28) === 0) continue;
    const n = i32(s, p + 24), rows = [];
    for (let k = 0; k < n; k++) rows.push(readRow(s, p + 48 + ROW * k));
    out.push({ r, p, X: i64(s, p), Y: i64(s, p + 8), Z: i64(s, p + 16), n, closes: i64(s, p + 32), rows });
  }
  return out;
}
export const colOf = (X, Y) => Number(9n * (Y % 9n) + (X % 9n));

// a stack's sums over its members' sites: the full velocity of a coarse molecule's site is V5 + RELV5
export const siteV = (row, k) => [row.v[3 * k] + row.relv[3 * k], row.v[3 * k + 1] + row.relv[3 * k + 1], row.v[3 * k + 2] + row.relv[3 * k + 2]];
export function sums(rows) {
  const P = [0.0, 0.0, 0.0]; let K = 0.0, M = 0.0;
  for (const row of rows) for (let k = 0; k < 3; k++) {
    const v = siteV(row, k);
    for (let c = 0; c < 3; c++) P[c] = P[c] + (MASS[k] * v[c]);
    K = K + (((0.5 * MASS[k]) * ((v[0] * v[0] + v[1] * v[1]) + v[2] * v[2])) / ACCEL);
    M += MASS[k];
  }
  return { n: rows.length, P, K, M };
}
export const tempOf = (K, n) => (n > 0 ? (2.0 * K) / ((KB * 6.0) * n) : 0.0);
// a molecule's centre of mass, its velocity and its angular velocity from its row (full velocities)
export function rigid(row) {
  const c = [0, 0, 0], cv = [0, 0, 0];
  for (let k = 0; k < 3; k++) { const v = siteV(row, k); for (let a = 0; a < 3; a++) { c[a] += (MASS[k] * row.r[3 * k + a]) / MT; cv[a] += (MASS[k] * v[a]) / MT; } }
  const l = [0, 0, 0], I = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let k = 0; k < 3; k++) {
    const v = siteV(row, k);
    const dd = [row.r[3 * k] - c[0], row.r[3 * k + 1] - c[1], row.r[3 * k + 2] - c[2]], u = [v[0] - cv[0], v[1] - cv[1], v[2] - cv[2]];
    const x = [dd[1] * u[2] - dd[2] * u[1], dd[2] * u[0] - dd[0] * u[2], dd[0] * u[1] - dd[1] * u[0]];
    const d2 = dd[0] * dd[0] + dd[1] * dd[1] + dd[2] * dd[2];
    for (let a = 0; a < 3; a++) { l[a] += MASS[k] * x[a]; for (let b = 0; b < 3; b++) I[a][b] += MASS[k] * ((a === b ? d2 : 0.0) - dd[a] * dd[b]); }
  }
  return { c, cv, l, I, om: solve3(I, l) };
}
export function det3(m) { return (m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]); }
export function solve3(a, b) {
  const dd = det3(a), out = [0, 0, 0];
  for (let c = 0; c < 3; c++) { const m = a.map((r) => r.slice()); for (let i = 0; i < 3; i++) m[i][c] = b[i]; out[c] = det3(m) / dd; }
  return out;
}
export const snapshot = (s) => new Uint8Array(s.mem.slice(0));
export const restore = (s, snap) => { s.u8.set(snap); };
