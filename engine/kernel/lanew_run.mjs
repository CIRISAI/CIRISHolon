// Lane W's runner for the stakes that bind it (RANK-JOIN-1 amendment 1, FIRST-HEAT-3's binding): loads wframes' table files into
// the kernel's tables 0, 1, 2 and runs the exports of SPEC_S1X_AMEND8 section 5. It forms no table and no walk state; every number
// it returns is the kernel's bits (hexadecimal), with the kernel's sha256 and each table's FNV-1a 64.
// As a module: walkRoot(tdir, prefix, reader) and cell(tdir, prefix, kappa, p). As a command:
//   node lanew_run.mjs root <tables_dir> <prefix> <c> <y> <h> <d> <eta> <scale> [<lo> <hi> <ng> <nlo> <nhi> <npts>]
//   node lanew_run.mjs cell <tables_dir> <prefix> <kappa> [p]
// prints one JSON line.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.env.LANEW_WASM || join(here, 'kernel.wasm');
const wasmBytes = readFileSync(wasmPath);
export const kernelSha = createHash('sha256').update(wasmBytes).digest('hex');
const mod = new WebAssembly.Module(wasmBytes);
const tmp = new DataView(new ArrayBuffer(8));
export const bits = (x) => { tmp.setFloat64(0, x, true); return tmp.getBigUint64(0, true).toString(16).padStart(16, '0'); };
export const unbits = (s) => { tmp.setBigUint64(0, BigInt('0x' + s), true); return tmp.getFloat64(0, true); };
const RUNGS = [32, 64, 128];

function fnv(u8) {
  let lo = 0x84222325, hi = 0xcbf29ce4;
  for (let i = 0; i < u8.length; i++) {
    lo = (lo ^ u8[i]) >>> 0;
    const t = lo * 435; const nlo = t >>> 0; const carry = (t - nlo) / 4294967296;
    hi = (Math.imul(hi, 435) + carry + (lo << 8)) >>> 0; lo = nlo;
  }
  return hi.toString(16).padStart(8, '0') + lo.toString(16).padStart(8, '0');
}

function load(K, tdir, prefix, rungs, labels) {
  const tabs = [];
  rungs.forEach((n, t) => {
    const buf = readFileSync(join(tdir, `${prefix}_t${n}.bin`));
    const m = Number(buf.readBigUInt64LE(0)), d = buf.readDoubleLE(8);
    const base = K.sxw_base(10 + t);
    const u8 = new Uint8Array(K.memory.buffer);
    u8.set(buf.subarray(16, 16 + 8 * m), base); u8.set(buf.subarray(16 + 8 * m, 16 + 16 * m), base + 0x400000); u8.set(buf.subarray(16 + 16 * m, 16 + 24 * m), base + 0x800000);
    const ok = K.sxw_frames(t, m, d, labels[t]);
    if (ok !== 1) throw new Error(`sxw_frames refused table ${prefix}_t${n}`);
    tabs.push({ name: `${prefix}_t${n}`, m, decays: bits(d), fnv: fnv(new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength)), sha256: sha256(buf) });
  });
  return tabs;
}

/// The record's fixed point at one K (FRAME-JOIN-1's procedure on lane W): grid, solve, direct.
export function walkRoot(tdir, prefix, r) {
  const K = new WebAssembly.Instance(mod, {}).exports;
  K.sxw_init();
  const tabs = load(K, tdir, prefix, RUNGS, RUNGS);
  const g = r.grid || [0.5, 150, 1e-8, 2.0];
  const sc = r.scan || [1.0, 1.0e9, 1200];
  const r0 = K.sxw_refusals();
  const ng = K.sxw_grid(g[0], g[1], g[2], g[3]);
  if (K.sxw_refusals() !== r0 || ng !== g[1]) return { kernel: kernelSha, tables: tabs, refused: 'sxw_grid' };
  const nr = K.sxw_solve(r.c, r.y, r.h, r.d, r.eta, r.scale, sc[0], sc[1], sc[2]);
  const solveOk = new DataView(K.memory.buffer).getInt32(K.sxw_base(0) + 24, true);
  if (K.sxw_refusals() !== r0 || solveOk !== 1) return { kernel: kernelSha, tables: tabs, refused: 'sxw_solve' };
  const nd = K.sxw_direct(g[0]);
  if (K.sxw_refusals() !== r0 || nd !== nr) return { kernel: kernelSha, tables: tabs, refused: 'sxw_direct' };
  const dv = new DataView(K.memory.buffer), H = K.sxw_base(0);
  const roots = [];
  for (let q = 0; q < nr; q++) roots.push([0, 8, 16, 24].map((o) => bits(dv.getFloat64(H + 0x400 + 32 * q + o, true))));
  return {
    kernel: kernelSha, tables: tabs, reader: Object.fromEntries(Object.entries(r).filter(([k]) => !['grid', 'scan'].includes(k)).map(([k, v]) => [k, typeof v === 'number' ? bits(v) : v])),
    refused: null, solve_ok: solveOk, nroots: nr, refusals: K.sxw_refusals(),
    roots, imax: dv.getInt32(H + 12, true), amax: bits(dv.getFloat64(H + 208, true)), kstar: bits(dv.getFloat64(H + 216, true)), nmax: bits(dv.getFloat64(H + 224, true)),
    aimax_sign: dv.getFloat64(H + 0x9000 + 8 * dv.getInt32(H + 12, true), true) > 0 ? '+' : '-',
    a_digest: fnv(new Uint8Array(K.memory.buffer, H + 0x9000, 8 * 150)), fscan_digest: fnv(new Uint8Array(K.memory.buffer, H + 0xB000, 8 * sc[2])),
  };
}

/// FIRST-HEAT-2's cell on lane W: the three rungs' nets and the Richardson value A at kappa (tables 0, 1, 2 = rungs 32, 64, 128).
export function cell(tdir, prefix, kappa, p = 0.5, labels = RUNGS, built = RUNGS) {
  const K = new WebAssembly.Instance(mod, {}).exports;
  K.sxw_init();
  const tabs = load(K, tdir, prefix, built, labels);
  const nets = [0, 1, 2].map((t) => bits(K.sxw_net(t, p, kappa)));
  const a = bits(K.sxw_aphys(p, kappa));
  return { kernel: kernelSha, tables: tabs, kappa: bits(kappa), p: bits(p), labels, built, nets, a, refusals: K.sxw_refusals() };
}

if (process.argv[1] && process.argv[1].endsWith('lanew_run.mjs')) {
  const a = process.argv.slice(2);
  if (a[0] === 'root') {
    const num = a.slice(3).map(Number);
    const r = { c: num[0], y: num[1], h: num[2], d: num[3], eta: num[4], scale: num[5] };
    if (num.length > 6) { r.grid = [0.5, num[8], num[6], num[7]]; r.scan = [num[9], num[10], num[11]]; }
    console.log(JSON.stringify(walkRoot(a[1], a[2], r)));
  } else if (a[0] === 'cell') {
    console.log(JSON.stringify(cell(a[1], a[2], Number(a[3]), a[4] ? Number(a[4]) : 0.5)));
  } else { console.error('usage: node lanew_run.mjs root|cell ...'); process.exit(2); }
}
