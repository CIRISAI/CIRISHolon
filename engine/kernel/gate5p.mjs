// The S5p tests (briefs/PHASES.md, brief 3, section 5): the phases, read from the sheet, on the phases module.
// usage: node gate5p.mjs [path/to/kernel_s5p.wasm] [--no-cost] [--no-clock] [--older-from dir]
//   reads ./pins5p.json, ./pins5p.sha256 and ./sheet5.bin;
//   for P2 it reads the four older modules and their fragments (from dir when --older-from is given: a planted
//   fault's copies) and runs ./gate5t.mjs --no-cost on the phases module (--no-clock leaves that run out: the
//   planted faults' runs but one); for P8 it runs ./step_time5p.mjs and the referee's example step_time5p
//   (cargo, from ..), each in a process of its own (--no-cost leaves P8 unread: the planted faults, and CI).
// P is kernel_s5p.wasm (1,041 pages): src_s5p/00_memory.wat, src_s5/99_water5.wat with its two tables,
// src_s5w/9c_walk5.wat, src_s5t/9d_clock5.wat and src_s5p/9e_phase5.wat.
// P0 is the referee's (cargo test --release -p holon-kernel-ref --test kernel5p_ref) and is read before this file.
// P1 bits, P2 nothing moved, P3 the sheet, P4 the reads, P5 the demo, P6 the refusals, P7 regime and P8 cost run
// here.
// A fresh module instance before every script. A script that traps is read no further and P1 is red.
// The scripts' programs are written here from the brief's B12 and read against each pinned ops_fnv. The sheet's
// records, the boot's products (shapes, enthalpies, bounds, words, the two grids), the digest, the places, the
// bars of P3 to P6 and water's equation (./iapws95.mjs) are this file's own arithmetic.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { state, sound2, R as RW, CHECK } from './iapws95.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const oi = args.indexOf('--older-from');
const paths = args.filter((a, i) => !a.startsWith('--') && !(oi >= 0 && i === oi + 1));
const OLDER = oi >= 0 ? resolve(args[oi + 1]) : here;
const NO_COST = args.includes('--no-cost');
const NO_CLOCK = args.includes('--no-clock');
const readJson = (name) => (existsSync(join(here, name)) ? JSON.parse(readFileSync(join(here, name), 'utf8')) : null);
const pins = readJson('pins5p.json');

const GATES = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'].filter((g) => !(g === 'P8' && NO_COST));
const NAMES = { P1: 'bits', P2: 'nothing moved', P3: 'the sheet', P4: 'the reads', P5: 'the demo', P6: 'the refusals', P7: 'regime', P8: 'cost' };
const fails = {};
const fail = (g, msg) => { (fails[g] ??= []).push(msg); };
const reads = {};
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
function bail(msg) {
  console.log(`gate5p: ${msg}`);
  console.log(`S5p kernel tests: 0/${GATES.length}${NO_COST ? ' (P8 not read)' : ''}`);
  process.exit(1);
}
if (!pins) bail('pins5p.json absent (cargo run --release -p holon-kernel-ref --example pin5p writes it)');

// ---- helpers (gate5t.mjs's) -----------------------------------------------------------------------
const u64 = (v) => BigInt.asUintN(64, BigInt(v));
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const fb = new DataView(new ArrayBuffer(8));
const f64bits = (x) => { fb.setFloat64(0, x); return fb.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));
const f64digits = (x) => f64bits(x).toString(16).padStart(16, '0');
const unhex = (h) => { fb.setBigUint64(0, BigInt(h)); return fb.getFloat64(0); };
const lc = (s) => String(s).toLowerCase();
const hx = (v) => '0x' + (v >>> 0).toString(16).toUpperCase();
// FNV-1a, 64 bits, held as two 32-bit words: h <- (h xor byte) * (2^40 + 435) mod 2^64
function fnvNew() { return { hi: 0xcbf29ce4, lo: 0x84222325 }; }
function fnvFeed(h, u8, n = u8.length) {
  let hi = h.hi, lo = h.lo;
  for (let i = 0; i < n; i++) {
    lo = (lo ^ u8[i]) >>> 0;
    const t = lo * 435;
    hi = ((hi * 435) + Math.floor(t / 4294967296) + ((lo << 8) >>> 0)) >>> 0;
    lo = t >>> 0;
  }
  h.hi = hi; h.lo = lo;
  return h;
}
const fnvHexOf = (h) => '0x' + h.hi.toString(16).padStart(8, '0') + h.lo.toString(16).padStart(8, '0');
const fnvHex = (u8) => fnvHexOf(fnvFeed(fnvNew(), u8));
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const med = (v) => { const s = [...v].sort((a, b) => a - b); return s.length % 2 ? s[(s.length - 1) / 2] : (s[(s.length / 2) - 1] + s[s.length / 2]) / 2; };
const ex = (x) => x.toExponential(3);

// ---- the module, and the contract's addresses (B1, B2) --------------------------------------------
const P = { file: 'kernel_s5p.wasm', path: resolve(paths[0] ?? join(here, 'kernel_s5p.wasm')), PAGES: 1041, MEM_END: 0x4110000, pageReads: 0 };
const BASES = { PH5: 0x23B0000, PSH5: 0x23B1000, PSHP5: 0x27F2000, PHLO5: 0x2802000, PHHI5: 0x2882000, PGS5: 0x2902000, PGL5: 0x290B000, PGC5: 0x310B000, PTB5: 0x3110000 };
const SIZES = { PH5: 4096, PSH5: 4460544, PSHP5: 65536, PHLO5: 524288, PHHI5: 524288, PGS5: 36864, PGL5: 8388608, PGC5: 16384, PTB5: 16777216 };
const CLOCK_MEM_END = 0x23B0000, FIRST_END = 0x310F000, PHASE_END = 0x4110000, P_CAP = 4456464, WORDS_END = 304, ROW = 256;
const PH = BASES.PH5;
const P_EXPORTS = ['p_boot', 'p_vu', 'p_ph', 'p_c2', 'p_tp', 'p_lens', 'p_out', 'p_tph', 'p_bound', 'p_count', 'p_nn', 'p_ne',
  'p_refusals', 'p_why', 'p_last', 'p_kind', 'p_phase', 'p_base', 'p_cap', 'p_digest'];
if (!existsSync(P.path)) bail(`${P.file} absent`);
P.bytes = readFileSync(P.path);
try {
  P.module = new WebAssembly.Module(P.bytes);
  new WebAssembly.Instance(P.module, {});
} catch (e) { bail(`${P.file}: instantiate with empty imports: ${e.message}`); }
{
  const missing = ['memory', ...P_EXPORTS].filter((n) => !WebAssembly.Module.exports(P.module).some((e) => e.name === n));
  if (missing.length) bail(`${P.file}: missing exports: ${missing.join(', ')}`);
}
P.importCount = WebAssembly.Module.imports(P.module).length;
function pages(X, script, when) {
  const p = X.memory.buffer.byteLength / 65536;
  P.pageReads++;
  if (p !== P.PAGES) fail('P7', `${P.file}: ${script} ${when}: memory ${p} pages, want ${P.PAGES}`);
}
function fresh(script) {
  const X = new WebAssembly.Instance(P.module, {}).exports;
  pages(X, script, 'before');
  return { X, mem: X.memory.buffer, u8: new Uint8Array(X.memory.buffer), d: new DataView(X.memory.buffer) };
}

// ---- water's equation, green first on the release's own check rows -------------------------------
for (const [T, rho, p, s] of CHECK) {
  const q = state(rho, T);
  if (!(Math.abs((q.p / 1e6 / p) - 1) <= 5e-9 && Math.abs((q.s / 1e3 / s) - 1) <= 5e-9)) bail(`iapws95.mjs: the release's check row at ${T} K and ${rho} kg/m3 does not come out (p ${q.p / 1e6} MPa for ${p}, s ${q.s / 1e3} kJ/kg/K for ${s})`);
}
// the temperature at a density and an energy: Newton's steps at the fixed density
function tempAt(rho, u, T0) {
  let T = T0;
  for (let i = 0; i < 50; i++) {
    const f = state(rho, T).u - u, dd = (state(rho, T + 1e-3).u - state(rho, T - 1e-3).u) / 2e-3;
    if (!(dd > 0)) return NaN;
    const Tn = T - (f / dd);
    if (Math.abs(Tn - T) < 1e-10) return Tn;
    T = Tn;
  }
  return NaN;
}
// the density at a temperature and a pressure, from a start: Newton's steps
function rhoAt(T, p, rho0) {
  let r = rho0;
  for (let i = 0; i < 60; i++) {
    const f = state(r, T).p - p, dd = (state(r * (1 + 1e-7), T).p - state(r * (1 - 1e-7), T).p) / (2e-7 * r);
    const rn = r - (f / dd);
    if (Math.abs(rn - r) < 1e-13 * r) return rn;
    r = rn;
  }
  return NaN;
}

// ---- the sheet and the boot's products, in this file's own arithmetic (B3, B4) --------------------
const V0 = 2.0e-3, EPS2 = 1.0e-9, MARGIN = 1.0e-8, LIST_MAX = 1048576, NAME = 'HSHEET05';
const SHA_BRIEF = '1a7edd5460cf21d9ff57e40ef3990810b6be1f8758502719f5936c89016d630d', LEN_BRIEF = 2118808, NE_BRIEF = 31098;
const fa = new Float64Array(1), ua = new BigUint64Array(fa.buffer);
const lg = (x) => { fa[0] = x; const b = ua[0]; return (Number((b >> 52n) & 0x7ffn) - 1023) + (Number(b & 0xfffffffffffffn) * (2 ** -52)); };
const cl = (x) => { const y = Math.floor(x * 64 * 0.999999); return !(y > 0) ? 0 : (y > 63 ? 63 : y); };
const fin = (x) => x - x === 0;
// B4, on a sheet's bytes: the code that refuses it, or 0 and the boot's products
function ownBoot(b) {
  const len = b.length, d = new DataView(b.buffer, b.byteOffset, len);
  if (!(len >= 16)) return { code: 3 };
  for (let i = 0; i < 8; i++) if (b[i] !== NAME.charCodeAt(i)) return { code: 3 };
  const nn = d.getUint32(8, true), ne = d.getUint32(12, true);
  if (!(nn >= 3 && nn <= 65536 && ne >= 1 && ne <= 65536 && len === 16 + (32 * nn) + (36 * ne))) return { code: 3 };
  const NV = new Float64Array(nn), NU = new Float64Array(nn), NT = new Float64Array(nn), NP = new Float64Array(nn);
  for (let i = 0; i < nn; i++) {
    const o = 16 + (32 * i);
    const v = NV[i] = d.getFloat64(o, true), u = NU[i] = d.getFloat64(o + 8, true), t = NT[i] = d.getFloat64(o + 16, true), p = NP[i] = d.getFloat64(o + 24, true);
    if (!(fin(v) && fin(u) && fin(t) && fin(p) && v > 0 && t > 0 && p > 0)) return { code: 4, at: i };
  }
  const E0 = 16 + (32 * nn);
  const EN = new Int32Array(4 * ne), EK = new Uint8Array(ne), EPH = new Int8Array(3 * ne), NB = new Int32Array(4 * ne), SH = new Uint8Array(ne);
  const one = (i, j) => NV[i] === NV[j] && NU[i] === NU[j];
  const isNode = (n) => n >= 0 && n < nn, isPhase = (x) => x >= 0 && x <= 7;
  for (let e = 0; e < ne; e++) {
    const o = E0 + (36 * e);
    for (let j = 0; j < 4; j++) { EN[(4 * e) + j] = d.getInt32(o + (4 * j), true); NB[(4 * e) + j] = d.getInt32(o + 20 + (4 * j), true); }
    const kind = EK[e] = d.getUint8(o + 16);
    const A = EPH[3 * e] = d.getInt8(o + 17), B = EPH[(3 * e) + 1] = d.getInt8(o + 18), C = EPH[(3 * e) + 2] = d.getInt8(o + 19);
    const a = EN[4 * e], bb = EN[(4 * e) + 1], c = EN[(4 * e) + 2], dd = EN[(4 * e) + 3];
    let ok = kind <= 2 && isNode(a) && isNode(bb) && isNode(c) && (kind === 2 ? dd === -1 : isNode(dd)) && isPhase(A);
    if (ok && kind === 0) ok = B === -1 && C === -1;
    if (ok && kind === 1) ok = isPhase(B) && B !== A && C === -1;
    if (ok && kind === 2) ok = isPhase(B) && isPhase(C) && A !== B && A !== C && B !== C;
    for (let j = 0; ok && j < 4; j++) ok = NB[(4 * e) + j] >= -1 && NB[(4 * e) + j] < ne;
    if (!ok) return { code: 5, at: e };
    if (kind === 2) {
      if (one(a, bb) || one(bb, c) || one(a, c)) return { code: 6, at: e };
      SH[e] = 3;
    } else {
      const ad = one(a, dd), bc = one(bb, c);
      if (one(a, bb) || one(c, dd) || one(a, c) || one(bb, dd) || (ad && bc)) return { code: 6, at: e };
      SH[e] = ad ? 1 : (bc ? 2 : 0);
    }
  }
  let vmin = NV[0], vmax = NV[0], umin = NU[0], umax = NU[0], pmin = NP[0], pmax = NP[0];
  for (let i = 1; i < nn; i++) {
    if (NV[i] < vmin) vmin = NV[i];
    if (NV[i] > vmax) vmax = NV[i];
    if (NU[i] < umin) umin = NU[i];
    if (NU[i] > umax) umax = NU[i];
    if (NP[i] < pmin) pmin = NP[i];
    if (NP[i] > pmax) pmax = NP[i];
  }
  if (!(vmin < V0 && V0 < vmax && umin < umax && pmin < pmax)) return { code: 7 };
  const HLO = new Float64Array(ne), HHI = new Float64Array(ne);
  let hmin = 0, hmax = 0;
  for (let e = 0; e < ne; e++) {
    const k = SH[e] === 3 ? 3 : 4;
    let pl = NP[EN[4 * e]], ph = pl;
    for (let j = 1; j < k; j++) { const p = NP[EN[(4 * e) + j]]; if (p < pl) pl = p; if (p > ph) ph = p; }
    let lo = 0, hi = 0;
    for (let j = 0; j < k; j++) {
      const n = EN[(4 * e) + j], h1 = NU[n] + (pl * NV[n]), h2 = NU[n] + (ph * NV[n]);
      const lesser = h1 < h2 ? h1 : h2, greater = h1 < h2 ? h2 : h1;
      if (j === 0) { lo = lesser; hi = greater; } else { if (lesser < lo) lo = lesser; if (greater > hi) hi = greater; }
    }
    HLO[e] = lo; HHI[e] = hi;
    if (e === 0) { hmin = lo; hmax = hi; } else { if (lo < hmin) hmin = lo; if (hi > hmax) hmax = hi; }
  }
  if (!(hmin < hmax)) return { code: 7 };
  const lv0 = lg(V0), lvd = lg(vmax) - lv0, lp0 = lg(pmin), lpd = lg(pmax) - lp0, ud = umax - umin, vd = V0 - vmin, hd = hmax - hmin;
  const xv = (v) => (v < V0 ? (0.5 * (v - vmin)) / vd : 0.5 + ((0.5 * (lg(v) - lv0)) / lvd));
  const xp = (p) => (p > 0 ? (lg(p) - lp0) / lpd : 0);
  const yu = (u) => (u - umin) / ud, yh = (h) => (h - hmin) / hd;
  const range = (e, g) => {
    const k = SH[e] === 3 ? 3 : 4, X = g === 0 ? NV : NP;
    let ax = X[EN[4 * e]], bx = ax, ay = NU[EN[4 * e]], by = ay;
    for (let j = 1; j < k; j++) {
      const n = EN[(4 * e) + j];
      if (X[n] < ax) ax = X[n];
      if (X[n] > bx) bx = X[n];
      if (NU[n] < ay) ay = NU[n];
      if (NU[n] > by) by = NU[n];
    }
    if (g === 1) { ay = HLO[e]; by = HHI[e]; }
    const mx = MARGIN * (bx - ax), my = MARGIN * (by - ay);
    return g === 0 ? [cl(xv(ax - mx)), cl(xv(bx + mx)), cl(yu(ay - my)), cl(yu(by + my))] : [cl(xp(ax - mx)), cl(xp(bx + mx)), cl(yh(ay - my)), cl(yh(by + my))];
  };
  const start = [], list = [];
  for (let g = 0; g < 2; g++) {
    const count = new Int32Array(4096);
    for (let e = 0; e < ne; e++) {
      if (g === 1 && EK[e] === 2) continue;
      const [i0, i1, j0, j1] = range(e, g);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) count[(64 * j) + i]++;
    }
    const st = new Int32Array(4097);
    let all = 0;
    for (let q = 0; q < 4096; q++) { st[q] = all; all += count[q]; }
    st[4096] = all;
    if (all > LIST_MAX) return { code: 8, grid: g, entries: all };
    const li = new Int32Array(all), at = new Int32Array(4096);
    for (let e = 0; e < ne; e++) {
      if (g === 1 && EK[e] === 2) continue;
      const [i0, i1, j0, j1] = range(e, g);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = (64 * j) + i; li[st[q] + at[q]++] = e; }
    }
    start.push(st); list.push(li);
  }
  // the table (B4): a row an element, 0 but for an element of shape 0 whose box has dx > 0 and dy > 0
  const TB = Buffer.alloc(ROW * ne), td = new DataView(TB.buffer, TB.byteOffset, TB.length);
  let held = 0;
  for (let e = 0; e < ne; e++) {
    if (SH[e] !== 0) continue;
    const na = EN[4 * e], nb = EN[(4 * e) + 1], nc = EN[(4 * e) + 2], nd = EN[(4 * e) + 3];
    const xa = NV[na], xb = NV[nb], xc = NV[nc], xd = NV[nd], ya = NU[na], yb = NU[nb], yc = NU[nc], yd = NU[nd];
    let xlo = xa, xhi = xa, ylo = ya, yhi = ya;
    if (xb < xlo) xlo = xb;
    if (xc < xlo) xlo = xc;
    if (xd < xlo) xlo = xd;
    if (xb > xhi) xhi = xb;
    if (xc > xhi) xhi = xc;
    if (xd > xhi) xhi = xd;
    if (yb < ylo) ylo = yb;
    if (yc < ylo) ylo = yc;
    if (yd < ylo) ylo = yd;
    if (yb > yhi) yhi = yb;
    if (yc > yhi) yhi = yc;
    if (yd > yhi) yhi = yd;
    const dx = xhi - xlo, dy = yhi - ylo;
    if (!(dx > 0 && dy > 0)) continue;
    const rx = 1 / dx, ry = 1 / dy;
    const ex = (xb - xa) * rx, ey = (yb - ya) * ry, fx = (xd - xa) * rx, fy = (yd - ya) * ry;
    const gx = (((xa - xb) + xc) - xd) * rx, gy = (((ya - yb) + yc) - yd) * ry;
    const k2 = (gx * fy) - (gy * fx), c1 = (ex * fy) - (ey * fx);
    const r = ROW * e;
    TB[r] = 1; TB[r + 1] = EK[e]; TB[r + 2] = EPH[3 * e] === 0 ? 1 : 0;
    [xlo, xhi, ylo, yhi, rx, ry, ex, ey, fx, fy, gx, gy, k2, c1].forEach((x, i) => td.setFloat64(r + 8 + (8 * i), x, true));
    [na, nb, nc, nd].forEach((n, j) => TB.set(b.subarray(16 + (32 * n), 48 + (32 * n)), r + 128 + (32 * j)));
    held++;
  }
  return { code: 0, len, nn, ne, NV, NU, NT, NP, EN, EK, EPH, NB, SH, HLO, HHI, bounds: [vmin, vmax, umin, umax, pmin, pmax, hmin, hmax], words: [lv0, lvd, lp0, lpd, ud, vd, hd], start, list, TB, held };
}
if (!existsSync(join(here, 'sheet5.bin'))) bail('sheet5.bin absent');
const SHEET = new Uint8Array(readFileSync(join(here, 'sheet5.bin')));
const OWN = ownBoot(SHEET);
if (OWN.code !== 0) bail(`sheet5.bin: this file's own B4 refuses it with code ${OWN.code}${'at' in OWN ? ` at ${OWN.at}` : ''}`);
const { nn, ne, NV, NU, NT, NP, EN, EK, EPH, NB, SH, HLO, HHI } = OWN;
const four = (e) => EN[(4 * e) + 3] >= 0;
const cornersOf = (e) => (four(e) ? 4 : 3);
const rangeOf = (e, A) => { let lo = A[EN[4 * e]], hi = lo; for (let j = 1; j < cornersOf(e); j++) { const x = A[EN[(4 * e) + j]]; if (x < lo) lo = x; if (x > hi) hi = x; } return [lo, hi]; };
// B11's digest, from this file's own products
function ownDigest(O = OWN, bytes = SHEET) {
  const h = fnvNew();
  fnvFeed(h, bytes);
  fnvFeed(h, O.SH);
  const b = new Uint8Array(8), dv = new DataView(b.buffer);
  for (const A of [O.HLO, O.HHI]) for (let e = 0; e < O.ne; e++) { dv.setFloat64(0, A[e], true); fnvFeed(h, b); }
  dv.setInt32(0, O.nn, true); fnvFeed(h, b, 4);
  dv.setInt32(0, O.ne, true); fnvFeed(h, b, 4);
  for (const x of [...O.bounds, ...O.words]) { dv.setFloat64(0, x, true); fnvFeed(h, b); }
  return fnvHexOf(h);
}
const OWN_DIGEST = ownDigest();
// a place of an element (B12)
function place4(e, s, t) {
  const a = EN[4 * e], b = EN[(4 * e) + 1], c = EN[(4 * e) + 2], d = EN[(4 * e) + 3];
  const w0 = (1 - s) * (1 - t), w1 = s * (1 - t), w2 = s * t, w3 = (1 - s) * t;
  return [w0 * NV[a] + w1 * NV[b] + w2 * NV[c] + w3 * NV[d], w0 * NU[a] + w1 * NU[b] + w2 * NU[c] + w3 * NU[d], w0 * NP[a] + w1 * NP[b] + w2 * NP[c] + w3 * NP[d], w0 * NT[a] + w1 * NT[b] + w2 * NT[c] + w3 * NT[d]];
}
function place3(e, w0, w1, w2) {
  const a = EN[4 * e], b = EN[(4 * e) + 1], c = EN[(4 * e) + 2];
  return [w0 * NV[a] + w1 * NV[b] + w2 * NV[c], w0 * NU[a] + w1 * NU[b] + w2 * NU[c]];
}
// the repository's generator (B12)
function gen(seed) {
  let x = BigInt(seed);
  const step = () => { x = BigInt.asUintN(64, (x * 6364136223846793005n) + 1442695040888963407n); };
  return { frac: () => { step(); return Number(x >> 11n) * (2 ** -53); }, below: (n) => { step(); return Number((x >> 33n) % BigInt(n)); } };
}

// ---- the scripts (B12), written here, and their records (B13) --------------------------------------
const SCRIPTS = ['heat', 'press', 'scenes', 'lines', 'each', 'search', 'corners', 'edge', 'chain', 'triple', 'refuse', 'bent'];
const FULL = new Set(['heat', 'press', 'scenes', 'lines', 'edge', 'triple', 'refuse', 'bent']);
const AUDITED = new Set(['each', 'search', 'corners', 'chain', 'edge']);
const FIELDS = ['return', 'p_last', 'p_refusals', 'p_why', 'p_tph', ...Array.from({ length: 14 }, (_, i) => `p_out(${i})`), ...Array.from({ length: 5 }, (_, i) => `p_count(${i})`), 'p_kind', 'p_phase(0)', 'p_phase(1)', 'p_phase(2)'];
const pinOf = Object.fromEntries((pins.scripts ?? []).map((s) => [s.name, s]));
const NAN = unhex('0x7ff8000000000000');
const PL = [0.125, 0.5, 0.875], W3 = [[0.5, 0.25, 0.25], [0.25, 0.5, 0.25], [0.25, 0.25, 0.5]];
const SCENES = [[300.0, 1.0], [213.0, 1.0], [466.0, 1.0], [273.16, 0.006], [305.0, 12000.0], [440.0, 50000.0], [665.0, 260.0],
  [205.0, 0.001], [690.0, 0.001], [205.0, 60000.0], [690.0, 60000.0], [150.0, 1.0], [900.0, 1.0], [300.0, 100000.0], [300.0, 1.0e-9]];
const le32 = (x) => { const b = new Uint8Array(4); new DataView(b.buffer).setInt32(0, x, true); return b; };
const le64 = (x) => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, x, true); return b; };
// refuse's two small sheets
function smallSheet(nodes, els) {
  const b = new Uint8Array(16 + (32 * nodes.length) + (36 * els.length)), d = new DataView(b.buffer);
  for (let i = 0; i < 8; i++) b[i] = NAME.charCodeAt(i);
  d.setUint32(8, nodes.length, true); d.setUint32(12, els.length, true);
  nodes.forEach((n, i) => n.forEach((x, j) => d.setFloat64(16 + (32 * i) + (8 * j), x, true)));
  els.forEach((el, e) => {
    const o = 16 + (32 * nodes.length) + (36 * e);
    el.n.forEach((x, j) => d.setInt32(o + (4 * j), x, true));
    d.setUint8(o + 16, el.kind);
    el.ph.forEach((x, j) => d.setInt8(o + 17 + j, x));
    for (let j = 0; j < 4; j++) d.setInt32(o + 20 + (4 * j), -1, true);
  });
  return b;
}
const FLAT = smallSheet([[1.0e-3, 0.0, 300.0, 1.0e5], [1.5e-3, 0.0, 300.0, 1.0e5], [1.0e-3, 1.0e3, 300.0, 1.0e5]], [{ n: [0, 1, 2, -1], kind: 2, ph: [0, 1, 2] }]);
const WIDE = smallSheet([[1.0e-3, 0.0, 300.0, 1.0e5], [1.0e-3, 1.0e6, 310.0, 2.0e5], [1.0, 1.0e6, 310.0, 2.0e5], [1.0, 0.0, 300.0, 1.0e5]], Array.from({ length: 300 }, () => ({ n: [0, 1, 2, 3], kind: 0, ph: [1, -1, -1] })));
// bent's sheet (B12): one element of the liquid whose corner c lies inside the triangle of the other three, so
// the places near c are covered twice and B5's inverse has two roots that pass. The place read is 0.33 of the
// box along each axis: hx = hy = 0.33, k2 = -0.7, k1 = 1, k0 = -0.33, and B5's first root is t = k0 / q.
const BENT = smallSheet([[1.0e-3, 0.0, 300.0, 1.0e5], [3.0e-3, 0.0, 310.0, 2.0e5], [1.6e-3, 3.0e5, 320.0, 3.0e5], [1.0e-3, 1.0e6, 330.0, 4.0e5]], [{ n: [0, 1, 2, 3], kind: 0, ph: [1, -1, -1] }]);
const OWN_BENT = ownBoot(BENT);
if (OWN_BENT.code !== 0) bail(`this file's own B4 refuses bent's sheet with code ${OWN_BENT.code}`);
const BENT_DIGEST = ownDigest(OWN_BENT, BENT);
const BENT_ROOT = 0.66 / (1 + Math.sqrt(0.076)), BENT_ROOT2 = (1 + Math.sqrt(0.076)) / 1.4;
// refuse: every call's return, pwhy after it, and whether it is a refusal (B12). 'L' is the liquid's element.
const REFUSE_WANT = [[-2, 1, 1], [-2, 1, 1], [-2, 1, 1], [-2, 1, 1], [0.0, 1, 1], [0n, 1, 1],
  [-2, 3, 1], [-2, 3, 1], [-2, 3, 1], [-2, 3, 1], [-2, 4, 1], [-2, 4, 1], [-2, 4, 1], [-2, 5, 1], [-2, 5, 1], [-2, 5, 1], [-2, 5, 1], [-2, 6, 1], [-2, 7, 1], [-2, 8, 1],
  [NE_BRIEF, 8, 0], [-2, 9, 1],
  ['L', 9, 0],
  [-2, 2, 1], [-2, 2, 1], [-2, 2, 1], [-2, 2, 1], [-2, 2, 1], [-2, 2, 1], [-2, 2, 1],
  ['L', 2, 0], ['L', 2, 0], [-1, 2, 0], [0.0, 2, 0], [-1, 2, 0]];
const REFUSE_NAMES = ['p_vu with no sheet', 'p_ph with no sheet', 'p_tp with no sheet', 'p_lens with no sheet', 'p_c2 with no sheet', 'p_digest with no sheet',
  'p_boot(15)', 'p_boot(2,118,807)', 'the first byte X', 'nn 65,537', 'node 7\'s v a NaN', 'node 7\'s v -1.0', 'node 7\'s p 0.0', 'element 0\'s kind 3', 'element 0\'s n1 = nn',
  'element 0\'s A 8', 'element 0\'s first neighbour = ne', 'element 0\'s n1 = n0', 'the sheet of three nodes', 'the sheet of 300 elements', 'the sheet', 'the sheet again',
  'p_vu(1.0e-3, 0.0, -1)',
  'p_vu(NaN, 0.0, -1)', 'p_vu(1.0e-3, +inf, -1)', 'p_ph(NaN, 0.0, -1)', 'p_tp(NaN, 101325.0)', 'p_tp(300.0, -inf)', 'p_lens(NaN, 0)', 'p_lens(101325.0, 2)',
  'p_vu(1.0e-3, 0.0, 99999)', 'p_vu(1.0e-3, 0.0, -7)', 'p_vu(1.0e9, 0.0, -1)', 'p_c2 after it', 'p_ph(1.0e11, 0.0, -1)'];

const PROGRAMS = {
  heat(K) {
    const p = 101325.0;
    let e = -1;
    for (let i = 0; i <= 4096; i++) { e = K.ph(p, -459000.0 + (i * 921.0), e); K.c2(); }
  },
  press(K) { for (let k = 0; k <= 150; k++) K.tp(300.0, 1.0e5 + (k * 4.0e7)); },
  scenes(K) {
    for (const [T, a] of SCENES) { K.tp(T, a * 101325.0); K.c2(); }
    K.lens(101325.0, 0); K.lens(101325.0, 1);
  },
  lines(K) {
    let p = 0.5;
    for (let k = 0; k < 64; k++) {
      // the dense side of the lens at a pressure a thousandth higher: the step of B7
      if (K.lens(p, 0) >= 0) { const pp = p * 1.001; K.ph(pp, K.OUT[12] + (pp * K.OUT[9]), -1); }
      K.lens(p, 1);
      p = p * 1.4375;
    }
  },
  each(K, bad, A) {
    for (let e = 0; e < ne; e++) {
      if (!four(e)) {
        for (let k = 0; k < 3; k++) {
          const [v, u] = place3(e, W3[k][0], W3[k][1], W3[k][2]);
          const q = K.vu(v, u, e);
          if (q !== e) bad('P4', 'each: a read with a hint does not return the hint', `element ${e} gives ${q}`);
          if (k === 0) {
            const q2 = K.vu(v, u, -1);
            if (q2 !== e) bad('P4', 'each: a read with no hint at a middle does not return its element', `element ${e} gives ${q2}`);
            K.c2();
          }
        }
        continue;
      }
      for (const s of PL) for (const t of PL) {
        const [v, u] = place4(e, s, t);
        const q = K.vu(v, u, e);
        if (q !== e) bad('P4', 'each: a read with a hint does not return the hint', `element ${e} at (${s}, ${t}) gives ${q}`);
        if (q >= 0) {
          const p = K.OUT[1];
          const q3 = K.ph(p, u + (p * v), q);
          if (q3 !== q) bad('P4', 'each: a read by pressure and enthalpy does not return the element the volume and energy gave', `element ${q} at (${s}, ${t}) gives ${q3}`);
        }
        if (s === 0.5 && t === 0.5) {
          const q2 = K.vu(v, u, -1);
          if (q2 !== e) bad('P4', 'each: a read with no hint at a middle does not return its element', `element ${e} gives ${q2}`);
          const c = K.c2();
          if (EK[e] === 0 && q2 === e) {
            if (!(c > 0)) bad('P4', 'each: p_c2 is not above 0 in an element of one phase', `element ${e}: ${c}`);
            else if (EPH[3 * e] <= 1 && K.OUT[0] < 600) {
              const off = Math.abs((Math.sqrt(c) / Math.sqrt(sound2(1 / K.OUT[2], K.OUT[0]))) - 1);
              A.sounds++;
              if (off > A.sound) { A.sound = off; A.soundAt = `element ${e}, ${K.OUT[0].toFixed(2)} K, ${(1 / K.OUT[2]).toPrecision(5)} kg/m3`; }
              if (!(off <= 0.1)) bad('P4', 'each: the sound speed is more than 10% from IAPWS-95\'s', `element ${e}: ${ex(off)}`);
            }
          }
        }
      }
      // a two-phase element: the middle of its side from b to c, and the sound speed there
      if (EK[e] === 1) {
        const [v, u] = place4(e, 1.0, 0.5);
        const q = K.vu(v, u, e), c = K.c2();
        A.sides++;
        if (q < 0) bad('P4', 'each: the middle of a two-phase element\'s side is off the sheet', `element ${e}`);
        else if (EK[q] === 0) bad('P4', 'each: the middle of a two-phase element\'s side is read in an element of one phase', `element ${e} gives ${q}`);
        if (q >= 0 && EK[q] === 2) A.sidesTri++;
        if (q === e) A.sidesOwn++;
        if (f64bits(c) === 0n) { A.sidesHeld++; A.sidesHeldAt.push(q); }
      }
    }
  },
  search(K) {
    const g = gen(5);
    for (let i = 0; i < 20000; i++) {
      const e = g.below(ne), s = -0.125 + (1.25 * g.frac()), t = -0.125 + (1.25 * g.frac());
      if (four(e)) {
        const [v, u, p] = place4(e, s, t);
        K.vu(v, u, -1);
        K.ph(p, u + (p * v), -1);
      } else {
        const [v, u] = place3(e, 1 - s - (t * (1 - s)), s, t * (1 - s));
        K.vu(v, u, -1);
      }
    }
  },
  corners(K) { for (let i = 0; i < nn; i++) K.vu(NV[i], NU[i], -1); },
  edge(K) {
    let n = 0;
    for (let e = 0; e < ne && n < 64; e++) {
      if (SH[e] !== 0) continue;
      let k = -1;
      for (let j = 0; j < 4 && k < 0; j++) if (NB[(4 * e) + j] < 0) k = j;
      if (k < 0) continue;
      n++;
      for (const dd of [1.0e-11, 1.0e-7]) {
        const [s, t] = k === 0 ? [0.5, -dd] : (k === 1 ? [1 + dd, 0.5] : (k === 2 ? [0.5, 1 + dd] : [-dd, 0.5]));
        const [v, u] = place4(e, s, t);
        K.vu(v, u, -1);
        K.vu(v, u, e);
      }
    }
  },
  chain(K) {
    const g = gen(7);
    let e = g.below(ne);
    while (!four(e)) e = g.below(ne);
    for (let i = 0; i < 200000; i++) {
      const k = g.below(4), prev = e, n = NB[(4 * e) + k];
      if (n >= 0 && four(n)) e = n;
      const s = 0.25 + (0.5 * g.frac()), t = 0.25 + (0.5 * g.frac());
      const [v, u] = place4(e, s, t);
      const q = K.vu(v, u, prev);
      if (q >= 0) { const p = K.OUT[1]; K.ph(p, u + (p * v), prev); }
    }
  },
  triple(K) {
    for (let e = 0; e < ne; e++) {
      if (four(e)) continue;
      for (const [w0, w1, w2] of W3) {
        const [v, u] = place3(e, w0, w1, w2);
        K.vu(v, u, -1);
        const p = K.OUT[1];
        K.c2();
        K.ph(p, u + (p * v), -1);
      }
      // the side from b to c from outside it: the first share is held at 0 (B6)
      for (const w1 of [0.25, 0.5, 0.75]) { const [v, u] = place3(e, -4.0e-15, w1, (1 - w1) + 4.0e-15); K.vu(v, u, e); }
    }
  },
  refuse(K) {
    const E0 = 16 + (32 * nn), N7 = 16 + (32 * 7);
    K.vu(1.0e-3, 0.0, -1); K.ph(101325.0, 0.0, -1); K.tp(300.0, 101325.0); K.lens(101325.0, 0); K.c2(); K.digest();
    K.boot(15);                                           // on memory with nothing written
    K.write(SHEET);
    K.boot(SHEET.length - 1);
    const changed = (off, bytes) => { K.poke(off, bytes); K.boot(SHEET.length); K.poke(off, SHEET.subarray(off, off + bytes.length)); };
    changed(0, [0x58]);
    changed(8, le32(65537));
    changed(N7, le64(NAN)); changed(N7, le64(-1.0)); changed(N7 + 24, le64(0.0));
    changed(E0 + 16, [3]); changed(E0 + 4, le32(nn)); changed(E0 + 17, [8]); changed(E0 + 20, le32(ne)); changed(E0 + 4, SHEET.slice(E0, E0 + 4));
    K.write(FLAT); K.boot(FLAT.length);
    K.write(WIDE); K.boot(WIDE.length);
    K.write(SHEET); K.boot(SHEET.length); K.boot(SHEET.length);
    K.vu(1.0e-3, 0.0, -1);                                // a state is read first, for the refused reads to leave
    K.vu(NAN, 0.0, -1); K.vu(1.0e-3, Infinity, -1); K.ph(NAN, 0.0, -1); K.tp(NAN, 101325.0); K.tp(300.0, -Infinity); K.lens(NAN, 0); K.lens(101325.0, 2);
    K.vu(1.0e-3, 0.0, 99999); K.vu(1.0e-3, 0.0, -7); K.vu(1.0e9, 0.0, -1); K.c2(); K.ph(1.0e11, 0.0, -1);
  },
  bent(K) {
    K.write(BENT); K.boot(BENT.length);
    K.vu(1.66e-3, 3.3e5, 0);
    K.c2();
    const p = K.OUT[1];
    K.ph(p, 3.3e5 + (p * 1.66e-3), 0);
    K.vu(1.66e-3, 3.3e5, -1);
    K.vu(2.2e-3, 6.0e5, -1);
    K.digest();
  },
};

// P3 (d): the boot's products in memory against this file's own, by bits
function productsAre(s, when, O = OWN) {
  const { u8, d } = s;
  const bad = (what) => fail('P3', `${when}: ${what}`);
  if (d.getInt32(PH + 16, true) !== O.nn || d.getInt32(PH + 20, true) !== O.ne) bad(`nn and ne in memory are ${d.getInt32(PH + 16, true)} and ${d.getInt32(PH + 20, true)}`);
  for (let i = 0; i < 8; i++) if (d.getBigUint64(PH + 32 + (8 * i), true) !== f64bits(O.bounds[i])) { bad(`bound ${i} is ${f64hex(d.getFloat64(PH + 32 + (8 * i), true))}, this file's ${f64hex(O.bounds[i])}`); break; }
  for (let i = 0; i < 7; i++) if (d.getBigUint64(PH + 96 + (8 * i), true) !== f64bits(O.words[i])) { bad(`word ${i} of lv0 to hd is ${f64hex(d.getFloat64(PH + 96 + (8 * i), true))}, this file's ${f64hex(O.words[i])}`); break; }
  for (let e = 0; e < O.ne; e++) if (u8[BASES.PSHP5 + e] !== O.SH[e]) { bad(`element ${e}'s shape is ${u8[BASES.PSHP5 + e]}, this file's ${O.SH[e]}`); break; }
  for (let e = 0; e < O.ne; e++) if (d.getBigUint64(BASES.PHLO5 + (8 * e), true) !== f64bits(O.HLO[e])) { bad(`element ${e}'s HLO is ${f64hex(d.getFloat64(BASES.PHLO5 + (8 * e), true))}, this file's ${f64hex(O.HLO[e])}`); break; }
  for (let e = 0; e < O.ne; e++) if (d.getBigUint64(BASES.PHHI5 + (8 * e), true) !== f64bits(O.HHI[e])) { bad(`element ${e}'s HHI is ${f64hex(d.getFloat64(BASES.PHHI5 + (8 * e), true))}, this file's ${f64hex(O.HHI[e])}`); break; }
  for (let g = 0; g < 2; g++) {
    const st = O.start[g], li = O.list[g];
    let ok = true;
    for (let q = 0; q <= 4096 && ok; q++) if (d.getInt32(BASES.PGS5 + (16388 * g) + (4 * q), true) !== st[q]) { bad(`grid ${g}: start[${q}] is ${d.getInt32(BASES.PGS5 + (16388 * g) + (4 * q), true)}, this file's ${st[q]}`); ok = false; }
    for (let k = 0; k < li.length && ok; k++) if (d.getInt32(BASES.PGL5 + (4194304 * g) + (4 * k), true) !== li[k]) { bad(`grid ${g}: entry ${k} of the list is ${d.getInt32(BASES.PGL5 + (4194304 * g) + (4 * k), true)}, this file's ${li[k]}`); ok = false; }
  }
  // the table: every row of the sheet's elements by bits, and no byte set past them
  if (Buffer.compare(Buffer.from(s.mem, BASES.PTB5, O.TB.length), O.TB) !== 0) {
    let i = 0;
    while (u8[BASES.PTB5 + i] === O.TB[i]) i++;
    bad(`the table's row of element ${Math.floor(i / ROW)} differs from this file's at its byte ${i % ROW}: ${u8[BASES.PTB5 + i]}, this file's ${O.TB[i]}`);
  }
  for (let i = BASES.PTB5 + O.TB.length; i < BASES.PTB5 + SIZES.PTB5; i++) if (u8[i] !== 0) { bad(`the byte at ${hx(i)}, in the table past the last element's row, is not 0`); break; }
}

const runs = {}, ms = {};
let ZEROS = null;
let callsBits = 0, productReads = 0;
function runScript(name) {
  const pin = pinOf[name];
  const s = fresh(name), { X, u8, d } = s;
  const run = { name, diff: null, halted: null, recs: [], marks: [], calls: 0, counts: null, refusals: null, boots: 0,
    A: { n: 0, rv: 0, ru: 0, rh: 0, rp: 0, sum: 0, sum3: 0, held: 0, tout: 0, sounds: 0, sound: 0, soundAt: '', sides: 0, sidesOwn: 0, sidesTri: 0, sidesHeld: 0, sidesHeldAt: [] } };
  // the sheet this script boots: bent's own, the brief's for every other
  const S = name === 'bent' ? { bytes: BENT, own: OWN_BENT, digest: BENT_DIGEST, pinned: false } : { bytes: SHEET, own: OWN, digest: OWN_DIGEST, pinned: true };
  const part = (what, got, want) => { if (run.diff === null && lc(got) !== lc(want)) run.diff = `${what}: the kernel ${got}, the pin ${want}`; };
  if (!pin) { run.diff = 'pins5p.json holds no such script'; return run; }
  const full = FULL.has(name), audited = AUDITED.has(name), A = run.A;
  const seen = new Set();
  const bad = (g, what, where) => { if (!seen.has(g + what)) { seen.add(g + what); fail(g, `${name}: ${what} (${where})`); } };
  if (X.p_base() !== BASES.PSH5) fail('P7', `${name}: p_base is ${hx(X.p_base())}, B1's ${hx(BASES.PSH5)}`);
  if (X.p_cap() !== P_CAP) fail('P7', `${name}: p_cap is ${X.p_cap()}, B11's ${P_CAP}`);
  const below = Buffer.from(u8.subarray(0, CLOCK_MEM_END));
  let upper = null;
  const ops = fnvNew(), rec = fnvNew(), SEMI = Buffer.from(';');
  const rb = new Uint8Array(136), rd = new DataView(rb.buffer), OUT = new Float64Array(14);
  const words = () => Buffer.from(u8.subarray(PH, PH + 4096));
  // P4 (a) to (c), at an answered read of an audited script
  function audit(grid, x, y, q) {
    A.n++;
    let sv = 0, su = 0, sh = 0, ss = 0;
    for (let k = 0; k < 3; k++) {
      const w = OUT[5 + k];
      sv += w * OUT[8 + k]; su += w * OUT[11 + k]; sh += w * (OUT[11 + k] + (x * OUT[8 + k])); ss += w;
      if (!(w >= 0 && w <= 1)) bad('P4', 'a share is not from 0 to 1', `element ${q}: share ${k} is ${w}`);
    }
    const held = !four(q) && OUT[5] === 0, off = Math.abs(ss - 1);
    if (held) { A.held++; if (off > A.sum3) A.sum3 = off; } else if (off > A.sum) A.sum = off;
    if (!(off <= (held ? 1.0e-9 + (2 ** -50) : 2 ** -50))) bad('P4', 'the three shares do not sum to 1', `element ${q}: off by ${ex(off)}`);
    const [tl, th] = rangeOf(q, NT);
    const to = OUT[0] < tl ? (tl - OUT[0]) / tl : (OUT[0] > th ? (OUT[0] - th) / th : 0);
    if (to > A.tout) A.tout = to;
    if (!(OUT[0] >= tl - (1e-12 * tl) && OUT[0] <= th + (1e-12 * th))) bad('P4', 'the temperature is outside its element\'s nodes\'', `element ${q}: ${OUT[0]} K outside ${tl} to ${th}`);
    if (grid === 0) {
      const [vl, vh] = rangeOf(q, NV), [ul, uh] = rangeOf(q, NU), dv = Math.abs(sv - x), du = Math.abs(su - y);
      if (dv / (vh - vl) > A.rv) A.rv = dv / (vh - vl);
      if (du / (uh - ul) > A.ru) A.ru = du / (uh - ul);
      if (!(dv <= 4.0e-9 * (vh - vl))) bad('P4', 'a read by volume and energy does not give the volume back', `element ${q}: off by ${ex(dv / (vh - vl))} of its box`);
      if (!(du <= 4.0e-9 * (uh - ul))) bad('P4', 'a read by volume and energy does not give the energy back', `element ${q}: off by ${ex(du / (uh - ul))} of its box`);
    } else {
      const [pl, ph] = rangeOf(q, NP), dh = Math.abs(sh - y), dp = Math.abs(OUT[1] - x);
      if (dh / (HHI[q] - HLO[q]) > A.rh) A.rh = dh / (HHI[q] - HLO[q]);
      if (ph > pl && dp / (ph - pl) > A.rp) A.rp = dp / (ph - pl);
      if (!(dh <= 4.0e-9 * (HHI[q] - HLO[q]))) bad('P4', 'a read by pressure and enthalpy does not give the enthalpy back', `element ${q}: off by ${ex(dh / (HHI[q] - HLO[q]))} of HHI - HLO`);
      if (!(dp <= 4.0e-9 * (ph - pl))) bad('P4', 'a read by pressure and enthalpy does not give the pressure back', `element ${q}: off by ${dp} Pa in a range of ${ph - pl}`);
    }
  }
  function afterBoot() {
    run.boots++;
    upper = Buffer.from(u8.subarray(BASES.PSHP5, P.MEM_END));
    productsAre(s, `${name}, after the boot`, S.own);
    productReads++;
    if (d.getInt32(PH, true) !== 1 || d.getInt32(PH + 4, true) !== -1) fail('P3', `${name}: after the boot ph5 is ${d.getInt32(PH, true)} and plast ${d.getInt32(PH + 4, true)}`);
    const dg = hex64(X.p_digest());
    if (S.pinned && dg !== lc(pins.sheet.digest)) fail('P1', `${name}: p_digest after the boot is ${dg}, the pin ${pins.sheet.digest}`);
    if (dg !== S.digest) fail('P3', `${name}: p_digest after the boot is ${dg}, this file's own ${S.digest}`);
  }
  function done(text, ret, kind) {
    if (run.calls > 0) fnvFeed(ops, SEMI);
    fnvFeed(ops, Buffer.from(text, 'latin1'));
    run.calls++; callsBits++;
    const last = X.p_last(), tph = X.p_tph();
    for (let i = 0; i < 14; i++) OUT[i] = X.p_out(i);
    if (full) {
      const r = { ret, last, refusals: X.p_refusals(), why: X.p_why(), tph, out: Float64Array.from(OUT), counts: [0, 1, 2, 3, 4].map((i) => X.p_count(i)), kind: X.p_kind(), ph: [X.p_phase(0), X.p_phase(1), X.p_phase(2)] };
      run.recs.push(r);
      const row = [kind === 0 ? ret : (kind === 1 ? f64hex(ret) : String(ret)), r.last, r.refusals, r.why, f64hex(tph), ...Array.from(OUT, f64hex), ...r.counts.map(String), r.kind, ...r.ph];
      const pr = pin.full?.[run.calls - 1];
      if (!pr) part(`call ${run.calls}`, 'made', 'no such call');
      else for (let i = 0; i < FIELDS.length; i++) part(`call ${run.calls} (${text.split(' ')[0]}) ${FIELDS[i]}`, row[i], pr[i]);
    } else {
      let n = 4;
      if (kind === 0) rd.setInt32(0, ret, true); else { rd.setFloat64(0, ret, true); n = 8; }
      rd.setInt32(n, last, true); rd.setFloat64(n + 4, tph, true);
      for (let i = 0; i < 14; i++) rd.setFloat64(n + 12 + (8 * i), OUT[i], true);
      fnvFeed(rec, rb, n + 124);
      if (run.calls % 4096 === 0) {
        run.marks.push(fnvHexOf(rec));
        part(`the hash after call ${run.calls}`, run.marks[run.marks.length - 1], pin.marks?.[run.marks.length - 1] ?? 'no such mark');
      }
    }
  }
  const K = {
    OUT,
    vu(v, u, hint) { const r = X.p_vu(v, u, hint); done(`vu ${f64digits(v)} ${f64digits(u)} ${hint}`, r, 0); if (audited && r >= 0) audit(0, v, u, r); return r; },
    ph(p, h, hint) { const r = X.p_ph(p, h, hint); done(`ph ${f64digits(p)} ${f64digits(h)} ${hint}`, r, 0); if (audited && r >= 0) audit(1, p, h, r); return r; },
    c2() { const r = X.p_c2(); done('c2', r, 1); if (!(r >= 0)) bad('P4', 'p_c2 is under 0, or no number', `call ${run.calls}: ${r}`); return r; },
    tp(t, p) { const r = X.p_tp(t, p); done(`tp ${f64digits(t)} ${f64digits(p)}`, r, 0); return r; },
    lens(p, mode) { const r = X.p_lens(p, mode); done(`lens ${f64digits(p)} ${mode}`, r, 0); return r; },
    digest() { const r = X.p_digest(); done('digest', r, 2); return r; },
    write(bytes) { u8.set(bytes, BASES.PSH5); },
    poke(off, bytes) { u8.set(bytes, BASES.PSH5 + off); },
    boot(len) {
      const text = `boot ${len} ${fnvHex(u8.subarray(BASES.PSH5, BASES.PSH5 + len)).slice(2)}`;
      const r = X.p_boot(len);
      done(text, r, 0);
      if (r >= 0) afterBoot();
      return r;
    },
  };
  const t0 = performance.now();
  try {
    if (name === 'bent') PROGRAMS.bent(K, bad, A);
    else if (name !== 'refuse') {
      u8.set(SHEET, BASES.PSH5);
      const r = X.p_boot(SHEET.length);
      if (r !== ne || r !== NE_BRIEF) { run.halted = `p_boot(${SHEET.length}) returns ${r} (p_why ${X.p_why()}), not ${NE_BRIEF}`; return run; }
      afterBoot();
      PROGRAMS[name](K, bad, A);
    } else {
      // P6: every return, pwhy and prefusals as B12 counts them; no refused call changes another word
      let refused = 0, liquid = null, before = words();
      const calls = [];
      const wrap = (f) => (...a) => { before = words(); const r = f(...a); calls.push(r); check(calls.length, r); return r; };
      const check = (k, r) => {
        const want = REFUSE_WANT[k - 1], what = REFUSE_NAMES[k - 1];
        if (!want) { fail('P6', `refuse: call ${k} is no call of B12`); return; }
        if (want[2]) refused++;
        if (want[0] === 'L') {
          if (liquid === null) liquid = r;
          if (!(r >= 0 && r === liquid && X.p_kind() === 0 && X.p_phase(0) === 1)) fail('P6', `refuse: ${what} returns ${r} (kind ${X.p_kind()}, phase ${X.p_phase(0)}), not the liquid's element${liquid !== null && liquid !== r ? ` ${liquid}` : ''}`);
        } else if (!Object.is(r, want[0])) fail('P6', `refuse: ${what} returns ${r}, B12's ${want[0]}`);
        if (X.p_why() !== want[1]) fail('P6', `refuse: after ${what} p_why is ${X.p_why()}, B12's ${want[1]}`);
        if (X.p_refusals() !== refused) fail('P6', `refuse: after ${what} p_refusals is ${X.p_refusals()}, B12's ${refused}`);
        const after = words();
        if (want[2]) {
          for (let i = 0; i < 4096; i++) if (!(i >= 8 && i < 16) && after[i] !== before[i]) { fail('P6', `refuse: ${what} is refused and changes the byte at offset ${i} of the reader's words`); break; }
          // a refused call made while a state is held: OUT[0], its temperature, is not 0 before it
          if (before.readDoubleLE(152) !== 0) run.keptState = (run.keptState ?? 0) + 1;
        }
        if (want[1] === 8 && want[2]) {
          for (let i = 0; i < WORDS_END; i++) if (!(i >= 8 && i < 16) && after[i] !== 0) { fail('P6', `refuse: after the boot refused with code 8 the byte at offset ${i} of the reader's words is ${after[i]}`); break; }
        }
        // a refused boot writes no byte of the table: with no sheet booted its region is as the module was made
        if (want[2] && d.getInt32(PH, true) !== 1) {
          ZEROS ??= Buffer.alloc(SIZES.PTB5);
          if (Buffer.compare(Buffer.from(s.mem, BASES.PTB5, SIZES.PTB5), ZEROS) !== 0) {
            let i = 0;
            while (u8[BASES.PTB5 + i] === 0) i++;
            fail('P6', `refuse: after ${what}, refused with no sheet booted, the byte at ${hx(BASES.PTB5 + i)} of the table is ${u8[BASES.PTB5 + i]}`);
          } else if (what.startsWith('p_boot') || k >= 9) run.cleanBoots = (run.cleanBoots ?? 0) + 1;
        }
      };
      for (const f of ['vu', 'ph', 'c2', 'tp', 'lens', 'digest', 'boot']) K[f] = wrap(K[f].bind(K));
      PROGRAMS.refuse(K, bad, A);
      run.liquid = liquid;
      if (calls.length !== REFUSE_WANT.length) fail('P6', `refuse: ${calls.length} calls, B12's ${REFUSE_WANT.length}`);
      if (refused !== 28) fail('P6', `refuse: ${refused} refusals by this file's list, B12's 28`);
    }
  } catch (e) {
    if (!(e instanceof WebAssembly.RuntimeError)) throw e;
    run.halted = `call ${run.calls + 1} traps: ${e.message}`;
    return run;
  }
  ms[name] = performance.now() - t0;
  if (!full) { run.marks.push(fnvHexOf(rec)); part('the hash after the last call', run.marks[run.marks.length - 1], pin.marks?.[run.marks.length - 1] ?? 'no such mark'); part('marks', run.marks.length, pin.marks?.length); }
  part('the gate\'s own program against ops_fnv', fnvHexOf(ops), pin.ops_fnv);
  part('calls', run.calls, pin.calls);
  run.counts = [0, 1, 2, 3, 4].map((i) => X.p_count(i));
  run.refusals = X.p_refusals();
  for (let i = 0; i < 5; i++) part(`p_count(${i}) after the last call`, String(run.counts[i]), pin.counts[i]);
  part('p_refusals after the last call', run.refusals, pin.refusals);
  {
    const dg = hex64(X.p_digest()), want = S.pinned ? lc(pins.sheet.digest) : S.digest;
    if (dg !== want) fail('P1', `${name}: p_digest after the last call is ${dg}, ${S.pinned ? 'the pin' : 'this file\'s own'} ${want}`);
  }
  // P2: nothing below the reader's words moved; the sheet is the file's; the boot's products are as the boot left them
  if (Buffer.compare(Buffer.from(s.mem, 0, CLOCK_MEM_END), below) !== 0) {
    let i = 0;
    while (u8[i] === below[i]) i++;
    fail('P2', `${name}: a p_* call wrote the byte at ${hx(i)}, below PH5`);
  }
  if (Buffer.compare(Buffer.from(s.mem, BASES.PSH5, S.bytes.length), S.bytes) !== 0) fail('P2', `${name}: the sheet's bytes in memory are not the ones written after the last call`);
  for (let i = BASES.PSH5 + S.bytes.length; i < BASES.PSHP5; i++) if (u8[i] !== 0) { fail('P2', `${name}: the byte at ${hx(i)}, past the sheet in its region, is not 0`); break; }
  if (upper === null) fail('P2', `${name}: no boot took the sheet`);
  else if (Buffer.compare(Buffer.from(s.mem, BASES.PSHP5, P.MEM_END - BASES.PSHP5), upper) !== 0) {
    let i = 0;
    while (u8[BASES.PSHP5 + i] === upper[i]) i++;
    fail('P2', `${name}: the byte at ${hx(BASES.PSHP5 + i)}, in the regions from PSHP5 up, is not what it was after the boot`);
  }
  for (let i = FIRST_END; i < BASES.PTB5; i++) if (u8[i] !== 0) { fail('P2', `${name}: the byte at ${hx(i)}, between the boot's counts and the table, is not 0`); break; }
  for (let i = WORDS_END; i < 4096; i++) if (u8[PH + i] !== 0) { fail('P2', `${name}: the byte at offset ${i} of the reader's words, which B2 does not name, is not 0`); break; }
  productsAre(s, `${name}, after the last call`, S.own);
  productReads++;
  pages(X, name, 'after');
  return run;
}
for (const name of SCRIPTS) {
  const run = runs[name] = runScript(name);
  if (run.halted) fail('P1', `${name}: ${run.halted}`);
  if (run.diff) fail('P1', `${name}: ${run.diff}`);
}
if (!('P1' in fails)) {
  const rows = SCRIPTS.filter((n) => FULL.has(n)).reduce((a, n) => a + runs[n].recs.length, 0), marks = SCRIPTS.filter((n) => !FULL.has(n)).reduce((a, n) => a + runs[n].marks.length, 0);
  read('P1', `the phases module equals the referee's pins after ${callsBits} calls of ${SCRIPTS.length} scripts: ${rows} records in full of ${FIELDS.length} readings each, ${marks} hashes of the four hashed scripts, the five counts and p_refusals of each, and p_digest ${OWN_DIGEST} after every boot of the sheet and every last call on it, which is the pin's and this file's own; on bent's sheet it is ${BENT_DIGEST}, the pin's in bent's last record and this file's own`);
}

// ---- P2: nothing moved -----------------------------------------------------------------------------
// (1) the older modules and the shared fragments are the bytes pins5p.sha256 lists, which are pins5t.sha256's
{
  const listPath = join(here, 'pins5p.sha256'), olderList = join(here, 'pins5t.sha256');
  if (!existsSync(listPath)) fail('P2', 'pins5p.sha256 absent');
  else {
    const want = ['kernel_s5.wasm', 'kernel_s5m.wasm', 'kernel_s5w.wasm', 'kernel_s5t.wasm', 'src_s5/99_water5.wat', 'src_s5/9a_table5.wat', 'src_s5/9b_table5b.wat',
      'src_s5/00_memory.wat', 'src_s5m/00_memory.wat', 'src_s5w/00_memory.wat', 'src_s5w/9c_walk5.wat', 'src_s5t/00_memory.wat', 'src_s5t/9d_clock5.wat'];
    const rowsOf = (p) => Object.fromEntries(readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => l.split(/\s+/)).map(([sha, file]) => [file, sha]));
    const listed = rowsOf(listPath), older = existsSync(olderList) ? rowsOf(olderList) : {};
    let n = 0, same = 0;
    for (const f of want) {
      if (!(f in listed)) { fail('P2', `pins5p.sha256 does not list ${f}`); continue; }
      if (f in older) { if (older[f] !== listed[f]) fail('P2', `${f}: pins5p.sha256 lists ${listed[f]}, pins5t.sha256 ${older[f]}`); else same++; }
      if (!existsSync(join(OLDER, f))) { fail('P2', `${f} absent`); continue; }
      const h = sha256(readFileSync(join(OLDER, f)));
      if (h !== listed[f]) fail('P2', `${f}: sha256 ${h}, not ${listed[f]}`); else n++;
    }
    if (n === want.length) read('P2', `the four older modules and the nine fragments they are built from are the bytes pins5p.sha256 lists; ${same} of the thirteen are listed in pins5t.sha256 too, with the same sha256`);
  }
}
// (2) the clock and the fold on the phases module, with no sheet booted: gate5t.mjs's own tests
if (!NO_CLOCK) {
  const t0 = performance.now();
  const r = spawnSync(process.execPath, [join(here, 'gate5t.mjs'), P.path, '--no-cost'], { cwd: here, encoding: 'utf8', maxBuffer: 1 << 26 });
  const lines = (r.stdout ?? '').split('\n');
  const green = [];
  for (const g of ['C1', 'C2', 'C3', 'C4', 'C5', 'C6']) {
    const line = lines.find((l) => l.startsWith(`${g} `)) ?? '';
    if (/: PASS$/.test(line)) green.push(g); else fail('P2', `gate5t.mjs on ${P.file}: ${line.slice(0, 300) || `${g} unread`}`);
  }
  if (green.length === 6) read('P2', `gate5t.mjs --no-cost on ${P.file}, with no sheet booted: C1 to C6 green (${((performance.now() - t0) / 1000).toFixed(0)} s), and no byte past the clock's end is set after any of its scripts; its C7 reads 571 pages for this module's ${P.PAGES} and is not this module's`);
} else read('P2', 'gate5t.mjs on the phases module: not run (--no-clock)');
// (3) is read in every script above
if (!('P2' in fails)) read('P2', `in each of the ${SCRIPTS.length} scripts the memory below ${hx(CLOCK_MEM_END)} is the same before the boot and after the last call, the sheet's bytes in memory are the file's, the regions from PSHP5 to the memory's end are after the last call what they were after the boot, and no byte of the reader's words past offset ${WORDS_END} is set`);

// ---- P3: the sheet ---------------------------------------------------------------------------------
{
  // (a) the file
  const sha = sha256(SHEET);
  if (sha !== SHA_BRIEF || SHEET.length !== LEN_BRIEF) fail('P3', `sheet5.bin: ${SHEET.length} bytes, sha256 ${sha}; the brief's ${LEN_BRIEF} and ${SHA_BRIEF}`);
  if (pins.sheet.sha256 !== sha || pins.sheet.bytes !== SHEET.length || pins.sheet.nn !== nn || pins.sheet.ne !== ne) fail('P3', 'sheet5.bin: the pins hold another length, sha256, nn or ne');
  if (ne !== NE_BRIEF) fail('P3', `sheet5.bin: ${ne} elements, the brief's ${NE_BRIEF}`);
  // (b) the neighbours, the sides and the areas (the indices and fields are B4's, read by ownBoot above)
  const one = (i, j) => NV[i] === NV[j] && NU[i] === NU[j];
  const sidesOf = (e) => { const a = EN[4 * e], b = EN[(4 * e) + 1], c = EN[(4 * e) + 2], dd = EN[(4 * e) + 3]; return dd < 0 ? [[a, b], [b, c], [c, a]] : [[a, b], [b, c], [c, dd], [dd, a]]; };
  const key = (i, j) => (i < j ? (i * 65536) + j : (j * 65536) + i);
  const sideMap = new Map();
  for (let e = 0; e < ne; e++) for (const [i, j] of sidesOf(e)) { if (i === j || one(i, j)) continue; const k = key(i, j); if (!sideMap.has(k)) sideMap.set(k, []); sideMap.get(k).push(e); }
  let over = 0, nbBad = 0, shared = 0, outline = 0;
  for (const l of sideMap.values()) { if (l.length > 2) over++; else if (l.length === 2) shared++; else outline++; }
  if (over) fail('P3', `${over} pairs of nodes are the side of more than two elements`);
  for (let e = 0; e < ne && !nbBad; e++) {
    const sd = sidesOf(e);
    for (let j = 0; j < 4; j++) {
      let want = -1;
      if (j < sd.length && sd[j][0] !== sd[j][1] && !one(sd[j][0], sd[j][1])) { const l = sideMap.get(key(sd[j][0], sd[j][1])); want = l.length === 2 ? (l[0] === e ? l[1] : l[0]) : -1; }
      if (NB[(4 * e) + j] !== want) { nbBad++; fail('P3', `element ${e}: its neighbour across side ${j} is ${NB[(4 * e) + j]}, B3's ${want}`); break; }
    }
  }
  // areas in the plane of volume and energy, each coordinate as a share of the element's own range
  let turned = 0, flat = 0, least = Infinity;
  for (let e = 0; e < ne; e++) {
    const [vl, vh] = rangeOf(e, NV), [ul, uh] = rangeOf(e, NU);
    const x = (n) => (NV[n] - vl) / (vh - vl), y = (n) => (NU[n] - ul) / (uh - ul);
    const area = (i, j, k) => ((x(j) - x(i)) * (y(k) - y(i))) - ((y(j) - y(i)) * (x(k) - x(i)));
    const a = EN[4 * e], b = EN[(4 * e) + 1], c = EN[(4 * e) + 2], dd = EN[(4 * e) + 3];
    const tris = SH[e] === 0 ? [area(a, b, dd), area(b, c, a), area(c, dd, b), area(dd, a, c)] : [SH[e] === 2 ? area(a, b, dd) : area(a, b, c)];
    for (const t of tris) { if (t === 0 || !(t === t)) flat++; if (Math.abs(t) < least) least = Math.abs(t); }
    if (tris.some((t) => (t > 0) !== (tris[0] > 0))) turned++;
  }
  if (flat) fail('P3', `${flat} triangles of the sheet have no area`);
  if (turned) fail('P3', `${turned} elements of shape 0 have corner triangles of two signs`);
  // (c) by bits: T and p along a tie-line, at a triple point, and at two nodes that are one place
  const same = (i, j) => f64bits(NT[i]) === f64bits(NT[j]) && f64bits(NP[i]) === f64bits(NP[j]);
  let tie = 0, tri = 0, twins = 0, twinPairs = 0;
  for (let e = 0; e < ne; e++) {
    const a = EN[4 * e], b = EN[(4 * e) + 1], c = EN[(4 * e) + 2], dd = EN[(4 * e) + 3];
    if (EK[e] === 1 && !(same(a, dd) && same(b, c))) tie++;
    if (EK[e] === 2 && !(same(a, b) && same(a, c))) tri++;
  }
  {
    const first = new Map();
    for (let i = 0; i < nn; i++) {
      const k = f64hex(NV[i]) + f64hex(NU[i]);
      if (first.has(k)) { twinPairs++; if (!same(first.get(k), i)) twins++; } else first.set(k, i);
    }
  }
  if (tie) fail('P3', `${tie} two-phase elements differ in T or p along a tie-line`);
  if (tri) fail('P3', `${tri} triangles differ in T or p at their nodes`);
  if (twins) fail('P3', `${twins} nodes at another's place differ from it in T or p`);
  const kinds = [0, 0, 0], shapes = [0, 0, 0, 0];
  for (let e = 0; e < ne; e++) { kinds[EK[e]]++; shapes[SH[e]]++; }
  if (!('P3' in fails)) {
    read('P3', `sheet5.bin: ${SHEET.length} bytes, sha256 the brief's; ${nn} nodes and ${ne} elements (${kinds[0]} of one phase, ${kinds[1]} of two, ${kinds[2]} triangles; shapes 0 to 3: ${shapes.join(', ')}); every index and field is B4's; every neighbour is B3's (${shared} sides shared by two elements, ${outline} on the outline, none by more); every corner triangle has an area, of one sign in each element of shape 0 (the least ${ex(least)} of its box); T and p are equal by bits along ${kinds[1]} pairs of tie-lines, at ${kinds[2]} triple points and at ${twinPairs} nodes that are another's place`);
    read('P3', `the shapes, HLO, HHI, the eight bounds, the seven words, the two grids' starts and their lists (${OWN.list[0].length} and ${OWN.list[1].length} entries) and the table (${OWN.held} rows held of ${ne}, every other byte of its region 0) are this file's own by bits at ${productReads} reads: after the boot and after the last call of every script, refuse's boot after fourteen refused ones and bent's boot of its own sheet among them`);
  }
  // (e) the steam and liquid nodes against IAPWS-95, and the boiling tie-lines' two Gibbs energies
  const phaseOf = new Int8Array(nn).fill(-1), onLine = new Uint8Array(nn);
  let twoPhases = 0;
  const carry = (n, q, line) => { if (phaseOf[n] >= 0 && phaseOf[n] !== q && !(phaseOf[n] <= 1 && q <= 1)) twoPhases++; phaseOf[n] = q; if (line) onLine[n] = 1; };
  for (let e = 0; e < ne; e++) {
    const a = EN[4 * e], b = EN[(4 * e) + 1], c = EN[(4 * e) + 2], dd = EN[(4 * e) + 3], A = EPH[3 * e], B = EPH[(3 * e) + 1], C = EPH[(3 * e) + 2];
    if (EK[e] === 0) for (const n of [a, b, c, dd]) carry(n, A, false);
    if (EK[e] === 1) { carry(a, A, true); carry(b, A, true); carry(dd, B, true); carry(c, B, true); }
    if (EK[e] === 2) { carry(a, A, true); carry(b, B, true); carry(c, C, true); }
  }
  if (twoPhases) fail('P3', `${twoPhases} nodes carry two phases that are not steam and the liquid`);
  let nf = 0, nl = 0, wp = 0, wl = 0, wu = 0;
  for (let i = 0; i < nn; i++) {
    if (phaseOf[i] !== 0 && phaseOf[i] !== 1) continue;
    const q = state(1 / NV[i], NT[i]);
    nf++;
    const du = Math.abs(q.u - NU[i]) / (Math.abs(NU[i]) + (RW * NT[i]));
    if (du > wu) wu = du;
    if (!(du <= 1e-11)) { fail('P3', `node ${i}: IAPWS-95 gives u ${q.u} J/kg for the sheet's ${NU[i]} (${ex(du)} of abs(u) + R T)`); break; }
    if (onLine[i]) {
      nl++;
      const dp = Math.abs(q.p - NP[i]) / NP[i];
      if (dp > wl) wl = dp;
      if (!(dp <= 1e-6)) { fail('P3', `node ${i}, on a phase line: IAPWS-95 gives p ${q.p} Pa for the sheet's ${NP[i]} (${ex(dp)} of p)`); break; }
    } else {
      const dp = Math.abs(q.p - NP[i]) / q.pScale;
      if (dp > wp) wp = dp;
      if (!(dp <= 1e-11)) { fail('P3', `node ${i}: IAPWS-95 gives p ${q.p} Pa for the sheet's ${NP[i]} (${ex(dp)} of the sizes of its terms)`); break; }
    }
  }
  let nb = 0, wg = 0;
  for (let e = 0; e < ne; e++) {
    if (!(EK[e] === 1 && EPH[3 * e] === 0 && EPH[(3 * e) + 1] === 1)) continue;
    for (const [x, y] of [[EN[4 * e], EN[(4 * e) + 3]], [EN[(4 * e) + 1], EN[(4 * e) + 2]]]) {
      const qa = state(1 / NV[x], NT[x]), qb = state(1 / NV[y], NT[y]), dg = Math.abs(qa.g - qb.g) / (RW * NT[x]);
      nb++;
      if (dg > wg) wg = dg;
      if (!(dg <= 1e-9)) fail('P3', `element ${e}: the two ends of a boiling tie-line at ${NT[x]} K have Gibbs energies ${ex(dg)} of R T apart`);
    }
  }
  read('P3', `IAPWS-95, this file's own, at ${nf} steam and liquid nodes: u within ${ex(wu)} of abs(u) + R T (bar 1e-11); p within ${ex(wp)} of the sizes of its terms off a line (bar 1e-11) and within ${ex(wl)} of p at the ${nl} nodes on a line (bar 1e-6); the two phases' Gibbs energies at ${nb} ends of boiling tie-lines within ${ex(wg)} of R T (bar 1e-9)`);
  // (f) Clapeyron in every two-phase element
  let nc = 0, wc = 0, wstep = 0, steps = 0, tops = 0;
  for (let e = 0; e < ne; e++) {
    if (EK[e] !== 1) continue;
    const a = EN[4 * e], b = EN[(4 * e) + 1], c = EN[(4 * e) + 2], dd = EN[(4 * e) + 3];
    if (NT[a] === NT[b]) { fail('P3', `element ${e}: a two-phase element with both rows at ${NT[a]} K`); continue; }
    // a row's own slope; where its two corners are one place (the dome's top) the two phases are one, and the
    // slope is IAPWS-95's slope of the pressure with the temperature at that volume
    const own = (x, y) => {
      if (NV[x] === NV[y] && NU[x] === NU[y]) { tops++; return (state(1 / NV[x], NT[x] + 1e-4).p - state(1 / NV[x], NT[x] - 1e-4).p) / 2e-4; }
      return ((NU[y] - NU[x]) + (NP[x] * (NV[y] - NV[x]))) / (NT[x] * (NV[y] - NV[x]));
    };
    const k0 = own(a, dd), k1 = own(b, c);
    const chord = (NP[b] - NP[a]) / (NT[b] - NT[a]), lo = k0 < k1 ? k0 : k1, hi = k0 < k1 ? k1 : k0, size = Math.max(Math.abs(k0), Math.abs(k1));
    const out = (chord < lo ? lo - chord : (chord > hi ? chord - hi : 0)) / size;
    const tl = Math.min(NT[a], NT[b]), th = Math.max(NT[a], NT[b]);
    const step = (EPH[3 * e] === 1 || EPH[(3 * e) + 1] === 1) && (EPH[3 * e] === 5 || EPH[(3 * e) + 1] === 5) && Math.abs(tl - 354.473) < 1e-3 && Math.abs(th - 354.973) < 1e-3;
    nc++;
    if (step) { steps++; if (out > wstep) wstep = out; } else if (out > wc) wc = out;
    if (!(out <= (step ? 1e-3 : 1e-5))) fail('P3', `element ${e}: the line's slope between its rows at ${NT[a]} and ${NT[b]} K is ${ex(out)} of the slope outside the two rows' own Clapeyron slopes`);
  }
  if (steps !== 1) fail('P3', `${steps} elements of the liquid with ice VII between 354.473 K and 354.973 K, not one`);
  if (tops !== 1) fail('P3', `${tops} rows of two-phase elements have their two corners at one place, not the dome's top alone`);
  read('P3', `Clapeyron in ${nc} two-phase elements: the line's slope between its rows is outside the two rows' own by ${ex(wc)} of the slope at most (bar 1e-5), and by ${ex(wstep)} in the one element that holds the declared step (bar 1e-3); at the dome's top, the one row whose two corners are one place, the row's own slope is IAPWS-95's slope of the pressure with the temperature at that volume`);
  // (g) the temperature at the middle of every steam and liquid element of one phase
  let ng = 0, wout = 0, wband = 0, nband = 0, noRoot = 0;
  for (let e = 0; e < ne; e++) {
    if (EK[e] !== 0 || EPH[3 * e] > 1) continue;
    const [v, u, , Ts] = place4(e, 0.5, 0.5);
    const Ti = tempAt(1 / v, u, Ts);
    if (!(Ti === Ti)) { noRoot++; continue; }
    const [tl, th] = rangeOf(e, NT), band = tl >= 646.85 && th <= 647.096, g = Math.abs(Ts - Ti);
    ng++;
    if (band) { nband++; if (g > wband) wband = g; } else if (g > wout) wout = g;
    if (!(g <= (band ? 0.246 : 0.1))) fail('P3', `element ${e}: the sheet's temperature at its middle is ${Ts} K, IAPWS-95's at the same volume and energy ${Ti} K`);
  }
  if (noRoot) fail('P3', `${noRoot} steam and liquid elements: IAPWS-95 gives no temperature at the middle's volume and energy`);
  read('P3', `the temperature at the middle of ${ng} steam and liquid elements of one phase is within ${wout.toFixed(4)} K of IAPWS-95's at the same volume and energy (bar 0.1 K), and within ${wband.toFixed(4)} K in the ${nband} between the rows at 646.85 K and 647.096 K (bar 0.246 K)`);
}

// ---- P4: the reads -----------------------------------------------------------------------------------
// lines' calls in turn (B12): at each of the 64 pressures steam's lens, the read a thousandth over its pressure
// where the lens is found, and the liquid's lens with an ice
function linesWalk(L) {
  const a = [], b = [], after = [];
  let i = 0, p = 0.5;
  for (let k = 0; k < 64; k++) {
    const r0 = L.recs[i++];
    if (r0 && r0.ret >= 0) { a.push(r0.out[0]); after.push({ p, pp: p * 1.001, lens: r0, read: L.recs[i++] }); }
    const r1 = L.recs[i++];
    if (r1 && r1.ret >= 0) b.push(r1.out[0]);
    p = p * 1.4375;
  }
  return { a, b, after, used: i };
}
{
  const A = { n: 0, rv: 0, ru: 0, rh: 0, rp: 0, sum: 0, sum3: 0, held: 0, tout: 0 };
  const halted = [...AUDITED, 'lines', 'triple', 'bent'].filter((n) => runs[n].halted);
  if (halted.length) fail('P4', `${halted.join(', ')} did not run to the end, so the reads are not all read`);
  else {
    for (const name of AUDITED) {
      const a = runs[name].A;
      A.n += a.n; A.held += a.held;
      for (const k of ['rv', 'ru', 'rh', 'rp', 'sum', 'sum3', 'tout']) if (a[k] > A[k]) A[k] = a[k];
    }
    const E = runs.each, G = runs.edge, C = runs.chain, L = runs.lines, B = runs.bent;
    if (E.A.sounds === 0) fail('P4', 'each: no sound speed was read against IAPWS-95');
    // each: the 434 sides of two-phase elements; the sound speed's term is held at 0.0 from below at some
    if (E.A.sides !== 434) fail('P4', `each: ${E.A.sides} sides of two-phase elements were read, the sheet's 434`);
    if (!(E.A.sidesHeld >= 1)) fail('P4', 'each: at no side of a two-phase element is p_c2 held at 0.0');
    // edge: no read is the hint's, each being outside its element by more than the first width; a read with the
    // hint is the read with none before it, by bits
    if (!(G.counts[3] > 0n && G.counts[0] === 0n)) fail('P4', `edge: npass2 ends at ${G.counts[3]} and nhint at ${G.counts[0]}`);
    let pairs = 0;
    for (let i = 0; i + 1 < G.recs.length; i += 2) {
      const x = G.recs[i], y = G.recs[i + 1];
      pairs++;
      if (x.ret !== y.ret || x.out.some((v, k) => f64bits(v) !== f64bits(y.out[k]))) { fail('P4', `edge: read ${i + 2}, with the hint, is not read ${i + 1}, with none, by bits`); break; }
    }
    if (pairs !== 128) fail('P4', `edge: ${pairs} pairs of reads, B12's 128`);
    if (!(C.counts[1] > 300000n && C.counts[2] === 0n)) fail('P4', `chain: nnb ends at ${C.counts[1]} and nsearch at ${C.counts[2]}`);
    // lines: the read a thousandth over a lens's pressure, at the lens's dense side (the step of B7)
    const W = linesWalk(L);
    let step = 0, past = 0, off = 0;
    for (const { p, pp, lens, read: r } of W.after) {
      if (!r) { fail('P4', `lines: no read after the lens at ${p} Pa`); break; }
      if (r.ret < 0) off++;
      else if (r.ret === lens.ret) {
        step++;
        if (f64bits(r.out[1]) !== f64bits(pp)) fail('P4', `lines: the step at ${p} Pa is answered with ${r.out[1]} Pa, not the ${pp} asked`);
        if (!(r.out[4] === 1 && r.out[5] === 0 && r.out[6] === 1)) fail('P4', `lines: the step at ${p} Pa is not the dense side alone (t ${r.out[4]}, shares ${r.out[5]} and ${r.out[6]})`);
        // the place along the line is the lens's own, so the temperature is
        if (!(Math.abs(r.out[0] - lens.out[0]) <= 1e-9 * lens.out[0])) fail('P4', `lines: the step at ${p} Pa reads ${r.out[0]} K, the lens ${lens.out[0]} K`);
      } else {
        past++;
        if (r.kind !== 0) fail('P4', `lines: past the step at ${p} Pa the read is not of one phase (kind ${r.kind})`);
      }
    }
    if (!(step === 41 && past === 8 && off === 0 && W.after.length === 49)) fail('P4', `lines: of ${W.after.length} reads a thousandth over a lens's pressure ${step} fall in the step, ${past} past it and ${off} off the sheet; B12's 41, 8 and 0 of 49`);
    // bent: the place covered twice is read at B5's first root by the hint's test and by the search's
    {
      const r = B.recs;
      if (r.length !== 7 || r[0].ret !== 1) fail('P4', `bent: ${r.length} calls, the boot returns ${r[0]?.ret}`);
      else {
        for (const k of [1, 4]) {
          if (!(r[k].ret === 0 && Math.abs(r[k].out[3] - BENT_ROOT) <= 1e-12 && Math.abs(r[k].out[4] - BENT_ROOT) <= 1e-12)) fail('P4', `bent: call ${k + 1} returns ${r[k].ret} at the place (${r[k].out[3]}, ${r[k].out[4]}); B5's first root is ${BENT_ROOT} on each axis, the second ${BENT_ROOT2}`);
        }
        if (r[1].out.some((v, k) => f64bits(v) !== f64bits(r[4].out[k]))) fail('P4', 'bent: the read with the hint and the read with none differ in a bit');
        if (!(r[3].ret === 0 && Math.abs(r[3].out[3] - BENT_ROOT) <= 1e-9 && Math.abs(r[3].out[0] - r[1].out[0]) <= 1e-9)) fail('P4', `bent: the read by the state's own pressure and enthalpy returns ${r[3].ret} at (${r[3].out[3]}, ${r[3].out[4]})`);
        if (r[5].ret !== -1) fail('P4', `bent: the place past the fold returns ${r[5].ret}, not -1`);
        if (!(B.counts[0] === 2n && B.counts[2] === 2n && B.counts[4] === 1n)) fail('P4', `bent: the counts end at ${B.counts.join(', ')}`);
      }
    }
    if (!('P4' in fails)) {
      read('P4', `${A.n} answered reads of each, search, corners, chain and edge: the shares give the volume back within ${ex(A.rv)} of the element's box and the energy within ${ex(A.ru)}; a read by pressure and enthalpy gives the enthalpy back within ${ex(A.rh)} of HHI - HLO and the pressure within ${ex(A.rp)} of the element's range (bar 4.0e-9 each); every share is from 0 to 1 and the three sum to 1 within ${ex(A.sum)} (bar 2^-50 = ${ex(2 ** -50)}), and within ${ex(A.sum3)} in the ${A.held} reads of a triangle whose first share is 0 (bar 1.0e-9 + 2^-50); the temperature is outside its element's nodes' by ${ex(A.tout)} of itself at most (bar 1e-12)`);
      read('P4', `each: every read with a hint inside its element returns the hint, every read with none at a middle returns its element, every read by pressure and enthalpy returns the element the volume and energy gave, p_c2 is above 0 in every element of one phase, and its root is within ${(E.A.sound * 100).toFixed(2)}% of IAPWS-95's sound speed at the ${E.A.sounds} middles of steam and liquid elements under 600 K (bar 10%; the most at ${E.A.soundAt}); at the middle of the side from b to c of the 434 two-phase elements the read is the hint's own at ${E.A.sidesOwn}, a triangle's at ${E.A.sidesTri} and another two-phase element's at the rest, and p_c2 is 0.0 there at ${E.A.sidesHeld} (in elements ${E.A.sidesHeldAt.join(', ')}), held from below in the two-phase ones; no p_c2 of any script is under 0`);
      read('P4', `edge: npass2 ends at ${G.counts[3]} and nhint at 0, and each of the 128 reads with a hint is the read with none before it by bits; chain: nnb ends at ${C.counts[1]} and nsearch at ${C.counts[2]}; lines: of the 49 reads a thousandth over a lens's pressure, 41 fall in the step and are the lens's element at its dense side with the pressure asked by bits and the lens's temperature within 1e-9 of itself, and 8 fall past it in an element of one phase; bent: the place covered twice reads (${B.recs[1].out[3].toFixed(15)}, ${B.recs[1].out[4].toFixed(15)}), B5's first root, by the hint's test and by the search's (the second root is ${BENT_ROOT2.toFixed(15)}), and the place past the fold is off the sheet`);
    }
  }
}

// ---- P5: the demo ------------------------------------------------------------------------------------
const lensOf = (r) => (r.kind === 1 ? `${r.ph[0]},${r.ph[1]}` : '');
{
  const H = runs.heat;
  if (!H.halted) {
    const p = 101325.0;
    let answered = 0, fall = 0, prev = null;
    const ice = [], boil = [];
    for (let i = 0; i <= 4096; i++) {
      const r = H.recs[2 * i];
      if (!r) break;
      if (r.ret < 0) { fail('P5', `heat: read ${i} is off the sheet`); continue; }
      answered++;
      const t = r.out[0];
      if (prev !== null && prev - t > fall) fall = prev - t;
      prev = t;
      if (lensOf(r) === '2,1' || lensOf(r) === '1,2') ice.push(r);
      if (lensOf(r) === '0,1') boil.push(r);
    }
    if (!(fall <= 1e-8)) fail('P5', `heat: the temperature falls by ${ex(fall)} K from one read to the next`);
    const spread = (l) => l.reduce((m, r) => Math.max(m, r.out[0]), -Infinity) - l.reduce((m, r) => Math.min(m, r.out[0]), Infinity);
    if (!ice.length || !boil.length) fail('P5', `heat: ${ice.length} reads inside ice Ih with the liquid and ${boil.length} inside steam with the liquid`);
    else {
      const tm = ice[0].out[0], tb = boil[0].out[0];
      if (!(spread(ice) <= 1e-9)) fail('P5', `heat: the reads inside ice Ih with the liquid spread over ${ex(spread(ice))} K`);
      if (!(Math.abs(tm - 273.152519) <= 0.1)) fail('P5', `heat: ice Ih stands with the liquid at ${tm} K`);
      if (!(spread(boil) <= 1e-9)) fail('P5', `heat: the reads inside steam with the liquid spread over ${ex(spread(boil))} K`);
      // the boiling plateau against this file's IAPWS-95
      const o = boil[0].out, vv = o[8], vl = o[9], dh = Math.abs((o[12] + (p * o[9])) - (o[11] + (p * o[8])));
      const sv = state(1 / vv, tb), rl = rhoAt(tb, p, 1 / vl), sl = state(rl, tb);
      const offP = Math.abs((sv.p / p) - 1), offV = Math.abs((vl * rl) - 1), offG = Math.abs(sv.g - sl.g), barG = (dh / tb) * 0.1;
      if (!(offP <= 0.005)) fail('P5', `heat: at ${tb} K and steam's volume IAPWS-95 gives ${sv.p} Pa`);
      if (!(offV <= 1e-4)) fail('P5', `heat: the liquid's volume is ${vl}, IAPWS-95's at ${tb} K and 101,325 Pa ${1 / rl}`);
      if (!(offG <= barG)) fail('P5', `heat: the two phases' Gibbs energies are ${offG} J/kg apart, the bar ${barG}`);
      const M = runs.scenes.recs[31];
      const melt = M ? Math.abs((M.out[12] + (p * M.out[9])) - (M.out[11] + (p * M.out[8]))) : NaN;
      if (!(Math.abs((melt / 333430) - 1) <= 0.005)) fail('P5', `scenes: the heat of melting at 101,325 Pa is ${melt} J/kg`);
      if (!('P5' in fails)) read('P5', `heat: ${answered} reads answer; the temperature falls by ${ex(fall)} K at most from one read to the next (bar 1e-8); ${ice.length} reads inside ice Ih with the liquid at ${tm.toFixed(6)} K (spread ${ex(spread(ice))} K; 273.152519 K within ${ex(Math.abs(tm - 273.152519))}); the heat of melting ${(melt / 1e3).toFixed(3)} kJ/kg (333.43 within ${(Math.abs((melt / 333430) - 1) * 100).toFixed(4)}%); ${boil.length} reads inside steam with the liquid at ${tb.toFixed(6)} K (spread ${ex(spread(boil))} K), where IAPWS-95 gives ${sv.p.toFixed(3)} Pa at steam's volume, the liquid's volume within ${ex(offV)} of the read's, and Gibbs energies ${offG.toFixed(3)} J/kg apart (bar ${barG.toFixed(1)})`);
    }
  }
  const Pr = runs.press;
  if (!Pr.halted) {
    let ok = true, prev = 0;
    for (let k = 0; k <= 150; k++) {
      const r = Pr.recs[k], want = k <= 24 ? 1 : (k <= 53 ? 4 : 5);
      if (!r || r.ret < 0 || r.kind !== 0 || r.ph[0] !== want) { fail('P5', `press: step ${k} reads ${r ? `kind ${r.kind}, phase ${r.ph[0]}, return ${r.ret}` : 'nothing'}, not phase ${want} alone`); ok = false; break; }
      const rho = 1 / r.out[2];
      if (!(rho > prev)) { fail('P5', `press: the density does not rise at step ${k} (${prev} to ${rho})`); ok = false; break; }
      prev = rho;
    }
    if (ok) read('P5', `press: the liquid for k up to 24, ice VI from 25 to 53, ice VII from 54; the density rises at every step, ${(1 / Pr.recs[0].out[2]).toFixed(3)} to ${(1 / Pr.recs[150].out[2]).toFixed(3)} kg/m3`);
  }
  const S = runs.scenes;
  if (!S.halted) {
    let worst = 0, ok = true;
    for (let i = 0; i < 15; i++) {
      const r = S.recs[2 * i];
      if (i < 11) {
        const g = r && r.ret >= 0 ? Math.abs(r.out[0] - SCENES[i][0]) : Infinity;
        if (g > worst) worst = g;
        if (!(g <= 1e-6)) { fail('P5', `scenes: the state asked at ${SCENES[i][0]} K and ${SCENES[i][1]} atm reads ${r && r.ret >= 0 ? `${r.out[0]} K` : 'off the sheet'}`); ok = false; }
      } else if (!r || r.ret !== -1) { fail('P5', `scenes: the state asked at ${SCENES[i][0]} K and ${SCENES[i][1]} atm returns ${r?.ret}, not -1`); ok = false; }
    }
    const l0 = S.recs[30], l1 = S.recs[31];
    if (!(l0 && l0.ret >= 0 && lensOf(l0) === '0,1')) { fail('P5', 'scenes: p_lens(101325.0, 0) is not steam with the liquid'); ok = false; }
    if (!(l1 && l1.ret >= 0 && (lensOf(l1) === '2,1' || lensOf(l1) === '1,2'))) { fail('P5', 'scenes: p_lens(101325.0, 1) is not ice Ih with the liquid'); ok = false; }
    if (ok) read('P5', `scenes: the first eleven states answer within ${ex(worst)} K of the temperature asked (bar 1e-6), the next four return -1, and the two lenses at 101,325 Pa are steam with the liquid at ${l0.out[0].toFixed(6)} K and ice Ih with the liquid at ${l1.out[0].toFixed(6)} K`);
  }
  const Tr = runs.triple;
  if (!Tr.halted) {
    // the table of the brief's section 2, by the three phases: T to three places; p in Pa or MPa to the table's places
    const TABLE = { '0,1,2': ['273.160', 'Pa', '611.655'], '1,2,7': ['251.301', 'MPa', '207.562'], '1,3,7': ['256.437', 'MPa', '349.896'], '1,3,4': ['273.606', 'MPa', '634.060'],
      '1,4,5': ['354.473', 'MPa', '2205.61'], '2,6,7': ['238.238', 'MPa', '209.888'], '3,6,7': ['249.420', 'MPa', '355.504'], '3,4,6': ['201.933', 'MPa', '670.841'] };
    let k = 0, worst = 0, ok = true, sideReads = 0;
    const seenT = new Set();
    for (let e = 0; e < ne; e++) {
      if (four(e)) continue;
      const a = EN[4 * e];
      for (const w of W3) {
        const r = Tr.recs[k], c = Tr.recs[k + 1];
        k += 3;
        if (!r || !c) { fail('P5', `triple: element ${e} is not read`); ok = false; break; }
        if (r.ret !== e) { fail('P5', `triple: a place of element ${e} reads element ${r.ret}`); ok = false; continue; }
        const g = Math.max(Math.abs(r.out[5] - w[0]), Math.abs(r.out[6] - w[1]), Math.abs(r.out[7] - w[2]));
        if (g > worst) worst = g;
        if (!(g <= 1e-12)) { fail('P5', `triple: element ${e}: the shares are ${ex(g)} from the place's weights`); ok = false; }
        if (f64bits(r.out[0]) !== f64bits(NT[a]) || f64bits(r.out[1]) !== f64bits(NP[a])) { fail('P5', `triple: element ${e} reads ${r.out[0]} K and ${r.out[1]} Pa, the triangle's ${NT[a]} and ${NP[a]}`); ok = false; }
        if (f64bits(c.ret) !== 0n) { fail('P5', `triple: element ${e}: p_c2 is ${c.ret}`); ok = false; }
      }
      // the side from b to c from outside it: the hint answers, with its first share held at 0.0
      for (let j = 0; j < 3; j++) {
        const r = Tr.recs[k];
        k += 1;
        if (!r) { fail('P5', `triple: element ${e}'s side is not read`); ok = false; break; }
        if (r.ret !== e) { fail('P5', `triple: a place on element ${e}'s side reads element ${r.ret}`); ok = false; continue; }
        if (f64bits(r.out[5]) !== 0n || !(r.out[6] > 0 && r.out[7] > 0 && Math.abs((r.out[6] + r.out[7]) - 1) <= 1e-9)) { fail('P5', `triple: on element ${e}'s side the shares are ${r.out[5]}, ${r.out[6]} and ${r.out[7]}`); ok = false; }
        if (f64bits(r.out[0]) !== f64bits(NT[a]) || f64bits(r.out[1]) !== f64bits(NP[a])) { fail('P5', `triple: on element ${e}'s side the read is ${r.out[0]} K and ${r.out[1]} Pa`); ok = false; }
        sideReads++;
      }
      const id = [EPH[3 * e], EPH[(3 * e) + 1], EPH[(3 * e) + 2]].sort((x, y) => x - y).join(','), row = TABLE[id];
      seenT.add(id);
      if (!row) { fail('P5', `triple: element ${e} holds phases ${id}, which the brief's table does not`); ok = false; continue; }
      const tp = NT[a].toFixed(3), pp = row[1] === 'Pa' ? NP[a].toFixed(3) : (NP[a] / 1e6).toFixed(row[2].split('.')[1].length);
      if (tp !== row[0] || pp !== row[2]) { fail('P5', `triple: the triangle of phases ${id} is at ${tp} K and ${pp} ${row[1]}, the brief's ${row[0]} and ${row[2]}`); ok = false; }
    }
    if (seenT.size !== 8 || k !== Tr.recs.length || sideReads !== 24) { fail('P5', `triple: ${seenT.size} triangles of the table's eight, ${k} records of ${Tr.recs.length}, ${sideReads} reads on a side`); ok = false; }
    if (ok) read('P5', `triple: each of the 24 places reads its own element with shares within ${ex(worst)} of the place's weights (bar 1e-12), T and p the triangle's by bits and p_c2 0.0; each of the 24 places on a side from outside it reads its hint with the first share held at 0.0 and T and p the triangle's by bits; the eight triangles' T and p are the brief's table to its digits`);
  }
  const L = runs.lines;
  if (!L.halted) {
    const { a, b, used } = linesWalk(L);
    if (used !== L.recs.length) fail('P5', `lines: ${L.recs.length} records, B12's program reads ${used}`);
    let rises = 0, falls = 0;
    for (let i = 1; i < a.length; i++) if (a[i] > a[i - 1]) rises++;
    let seq = '';
    for (let i = 1; i < b.length; i++) seq += b[i] < b[i - 1] ? '-' : (b[i] > b[i - 1] ? '+' : '0');
    for (const ch of seq) if (ch === '-') falls++;
    const ok = a.length === 49 && rises === 48 && b.length === 44 && seq === '-'.repeat(35) + '+'.repeat(8);
    if (!ok) fail('P5', `lines: steam's line found at ${a.length} pressures, rising at ${rises} steps; the melting line found at ${b.length}, its steps ${seq}`);
    else read('P5', `lines: steam's line is found at 49 of the 64 pressures and rises at every step, ${a[0].toFixed(3)} K to ${a[48].toFixed(3)} K; the melting line is found at 44, falls at the first 35 steps to ${b[35].toFixed(3)} K and rises at the last 8 to ${b[43].toFixed(3)} K`);
  }
}

// ---- P6: the refusals (read in refuse above) ---------------------------------------------------------
{
  const Rf = runs.refuse;
  // this file's own B4 on each changed sheet of refuse: the code B12 writes
  const E0 = 16 + (32 * nn), N7 = 16 + (32 * 7);
  const withBytes = (off, bytes) => { const c = SHEET.slice(); c.set(bytes, off); return c; };
  const own = [[new Uint8Array(15), 3], [SHEET.slice(0, SHEET.length - 1), 3], [withBytes(0, [0x58]), 3], [withBytes(8, le32(65537)), 3], [withBytes(N7, le64(NAN)), 4], [withBytes(N7, le64(-1.0)), 4],
    [withBytes(N7 + 24, le64(0.0)), 4], [withBytes(E0 + 16, [3]), 5], [withBytes(E0 + 4, le32(nn)), 5], [withBytes(E0 + 17, [8]), 5], [withBytes(E0 + 20, le32(ne)), 5], [withBytes(E0 + 4, SHEET.slice(E0, E0 + 4)), 6], [FLAT, 7], [WIDE, 8]];
  own.forEach(([b, code], i) => { const c = ownBoot(b).code; if (c !== code) fail('P6', `refuse: this file's own B4 gives code ${c} to ${REFUSE_NAMES[6 + i]}, B12 writes ${code}`); });
  if (!Rf.halted && Rf.cleanBoots !== 14) fail('P6', `refuse: the table was read clean after ${Rf.cleanBoots ?? 0} refused boots, B12's fourteen`);
  if (!Rf.halted && Rf.keptState !== 7) fail('P6', `refuse: ${Rf.keptState ?? 0} refused calls were made while a state was held, B12's seven`);
  if (!Rf.halted && !('P6' in fails)) read('P6', `refuse: ${Rf.calls} calls, ${Rf.refusals} refused, every return, p_why and p_refusals as B12 counts them, and the fourteen refused boots' codes are this file's own B4's on the same bytes; no refused call changes another byte of the reader's words; after the boot refused with code 8 every word but prefusals and pwhy is 0; after each of the ${Rf.cleanBoots ?? 0} refused boots that came before a sheet was taken no byte of the table is set; the seven refused reads after the first state is read leave every word of it; the answers that are no refusal: element ${Rf.liquid}, the liquid, three times, and -1 twice`);
}

// ---- P7: regime --------------------------------------------------------------------------------------
{
  if (P.importCount !== 0) fail('P7', `${P.file}: module declares ${P.importCount} imports`);
  const vt = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', P.path], { encoding: 'utf8' });
  if (vt.error || vt.status !== 0) fail('P7', `${P.file}: wasm-tools validate: ${vt.error ? vt.error.message : 'exit ' + vt.status + ' ' + (vt.stderr || '').trim()}`);
  const pr = spawnSync('wasm-tools', ['print', P.path], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (pr.error || pr.status !== 0) fail('P7', `${P.file}: wasm-tools print: ${pr.error ? pr.error.message : 'exit ' + pr.status}`);
  else {
    const text = pr.stdout;
    const mem = /\(memory \(;0;\)(?: \(export "memory"\))? (\d+) (\d+)\)/.exec(text);
    if (!mem || Number(mem[1]) !== P.PAGES || Number(mem[2]) !== P.PAGES) fail('P7', `${P.file}: memory declared (${mem ? `${mem[1]} ${mem[2]}` : 'unread'}), want (${P.PAGES} ${P.PAGES})`);
    const globalsOf = (t) => { const g = {}; for (const m of t.matchAll(/\(global \$(\w+) \(;\d+;\) i32 \(?i32\.const (-?\d+)\)?\)/g)) g[m[1]] = Number(m[2]) >>> 0; return g; };
    const globals = globalsOf(text);
    for (const [nm, base] of Object.entries(BASES)) {
      if (!(nm in globals)) fail('P7', `${P.file}: no global $${nm}`);
      else if (globals[nm] !== base) fail('P7', `${P.file}: $${nm} is ${hx(globals[nm])}, B1's ${hx(base)}`);
    }
    // a global at or above the clock's end that B1 does not name
    const added = Object.entries(globals).filter(([nm, v]) => v >= CLOCK_MEM_END && v < P.MEM_END && !(nm in BASES));
    if (added.length) fail('P7', `${P.file}: a global names an address at or above ${hx(CLOCK_MEM_END)} that B1 does not: ${added.map(([nm, v]) => `${nm} ${hx(v)}`).join(', ')}`);
    // the clock's own bases and exports are the clock module's
    let clockExports = null;
    if (existsSync(join(here, 'kernel_s5t.wasm'))) {
      const pt = spawnSync('wasm-tools', ['print', join(here, 'kernel_s5t.wasm')], { encoding: 'utf8', maxBuffer: 1 << 28 });
      const gt = globalsOf(pt.stdout ?? '');
      const moved = Object.entries(gt).filter(([nm, v]) => globals[nm] !== v).map(([nm, v]) => `${nm} ${hx(v)} there, ${nm in globals ? hx(globals[nm]) : 'absent'} here`);
      if (!Object.keys(gt).length) fail('P7', 'kernel_s5t.wasm: no global read');
      if (moved.length) fail('P7', `${P.file}: a global of the clock module moved: ${moved.join('; ')}`);
      clockExports = WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(join(here, 'kernel_s5t.wasm')))).map((e) => `${e.name} (${e.kind})`);
    } else fail('P7', 'kernel_s5t.wasm absent');
    if (clockExports) {
      const want = new Set([...clockExports, ...P_EXPORTS.map((n) => `${n} (function)`)]), got = new Set(WebAssembly.Module.exports(P.module).map((e) => `${e.name} (${e.kind})`));
      const lacks = [...want].filter((x) => !got.has(x)), extra = [...got].filter((x) => !want.has(x));
      if (lacks.length || extra.length) fail('P7', `${P.file}: the exports are not the clock's and B1's: ${lacks.length ? `absent ${lacks.join(', ')}` : ''}${extra.length ? ` added ${extra.join(', ')}` : ''}`);
      P.exportCount = got.size; P.clockExportCount = clockExports.length;
    }
    // the regions: pairwise disjoint, in order, inside the memory, above the clock's end
    const regs = Object.entries(BASES).map(([nm, base]) => ({ nm, base, end: base + SIZES[nm] })).sort((a, b) => a.base - b.base);
    if (regs[0].base !== CLOCK_MEM_END) fail('P7', `the first region of the reader starts at ${hx(regs[0].base)}, the clock's memory ends at ${hx(CLOCK_MEM_END)}`);
    for (let k = 1; k < regs.length; k++) if (regs[k].base < regs[k - 1].end) fail('P7', `${regs[k - 1].nm} [${hx(regs[k - 1].base)}, ${hx(regs[k - 1].end)}) reaches ${regs[k].nm} at ${hx(regs[k].base)}`);
    if (regs[regs.length - 2].end !== FIRST_END) fail('P7', `the region under the table ends at ${hx(regs[regs.length - 2].end)}, B1's ${hx(FIRST_END)}`);
    if (regs[regs.length - 1].nm !== 'PTB5' || regs[regs.length - 1].end !== PHASE_END) fail('P7', `the last region, ${regs[regs.length - 1].nm}, ends at ${hx(regs[regs.length - 1].end)}; B1's is the table, ending at ${hx(PHASE_END)}`);
    if (PHASE_END > P.MEM_END || P.PAGES * 65536 !== P.MEM_END) fail('P7', `${P.PAGES} pages end at ${hx(P.PAGES * 65536)}; the reader's regions end at ${hx(PHASE_END)}`);
    if (16 + (32 * 65536) + (36 * 65536) !== P_CAP || P_CAP > SIZES.PSH5) fail('P7', `the largest sheet, ${16 + (32 * 65536) + (36 * 65536)} bytes, is not p_cap's ${P_CAP} inside the sheet's region of ${SIZES.PSH5}`);
    if (!('P7' in fails)) read('P7', `${P.file}: imports ${P.importCount}; the validator's flags pass; memory ${P.PAGES} ${P.PAGES}, ${P.PAGES} pages at all ${P.pageReads} reads; the nine bases are B1's, ${hx(BASES.PH5)} to ${hx(PHASE_END)}, in order, disjoint, above the clock's end and inside the memory; every global of the clock module is where the clock module has it; the ${P.exportCount} exports are the clock's ${P.clockExportCount} and B1's ${P_EXPORTS.length}; p_base and p_cap read ${hx(BASES.PSH5)} and ${P_CAP} in every script`);
  }
}

// ---- P8: cost ----------------------------------------------------------------------------------------
let p8Line = '';
if (!NO_COST) {
  const TURNS = 5, BAR = 48;
  const node = () => spawnSync(process.execPath, [join(here, 'step_time5p.mjs'), P.path], { cwd: here, encoding: 'utf8' });
  const cargo = () => spawnSync('cargo', ['run', '-q', '--release', '-p', 'holon-kernel-ref', '--example', 'step_time5p'], { cwd: join(here, '..'), encoding: 'utf8' });
  const numberOf = (r, key) => { const m = new RegExp(key + '=([0-9.]+)').exec(r.stdout ?? ''); return m ? Number(m[1]) : null; };
  const take = (r, what) => {
    const x = numberOf(r, 'read_ns');
    if (x === null) fail('P8', what + ': no read_ns (' + (r.stderr ?? '').trim().slice(0, 200) + ')');
    return x;
  };
  const kern = [], ref = [], beside = { sheet_ns: [], search_ns: [], tp_us: [], boot_ms: [], digest_ms: [] };
  for (let t = 0; t < TURNS; t++) {
    const rn = node(), a = take(rn, 'step_time5p.mjs'), b = take(cargo(), 'the referee\'s step_time5p');
    if (a !== null) kern.push(a);
    if (b !== null) ref.push(b);
    for (const k of Object.keys(beside)) { const x = numberOf(rn, k); if (x !== null) beside[k].push(x); }
  }
  if (kern.length === TURNS && ref.length === TURNS) {
    const mk = med(kern);
    if (!(mk <= BAR)) fail('P8', `the module's median is ${mk.toFixed(2)} ns a read, above ${BAR}`);
    read('P8', `a read by volume and energy with its hint, 2,097,152 of them timed in one call from a module of its own, on 65,536 records of a pool of 1,024 elements: the module ${kern.map((x) => x.toFixed(2)).join(', ')} ns, median ${mk.toFixed(2)}; the referee ${ref.map((x) => x.toFixed(2)).join(', ')} ns, median ${med(ref).toFixed(2)}; the bar is ${BAR} ns`);
    read('P8', `reported, and these gate nothing (medians of ${TURNS}): the same count of hinted reads on records of the whole sheet, nearly each of another element's row, ${med(beside.sheet_ns).toFixed(2)} ns; the pool's reads with no hint ${med(beside.search_ns).toFixed(1)} ns; p_tp(300.0, 101325.0) ${med(beside.tp_us).toFixed(2)} us; p_boot ${med(beside.boot_ms).toFixed(2)} ms; p_digest ${med(beside.digest_ms).toFixed(2)} ms`);
  }
}
{
  const clockBytes = existsSync(join(here, 'kernel_s5t.wasm')) ? readFileSync(join(here, 'kernel_s5t.wasm')).length : 0;
  let line = `P8 report: ${P.file} ${P.bytes.length} bytes, ${P.bytes.length - clockBytes} over kernel_s5t.wasm's ${clockBytes}`;
  if (NO_COST) line += '; reads not timed (--no-cost)';
  line += `; scripts ms: ${Object.entries(ms).map(([nm, t]) => `${nm} ${t.toFixed(0)}`).join(', ')}`;
  p8Line = line;
}

// ---- report -------------------------------------------------------------------------------------
let pass = 0;
for (const g of GATES) {
  const label = `${g} ${NAMES[g]}:`;
  if (g in fails) {
    const f = [...new Set(fails[g])];
    console.log(`${label} FAIL (${f.slice(0, 4).join('; ')}${f.length > 4 ? `; and ${f.length - 4} more` : ''})`);
  } else { pass++; console.log(`${label} PASS`); }
  for (const r of reads[g] ?? []) console.log(`  ${g} read: ${r}`);
}
if (NO_COST) console.log('P8: not read (--no-cost)');
console.log(p8Line);
console.log(`S5p kernel tests: ${pass}/${GATES.length}${NO_COST ? ' (P8 not read)' : ''}`);
process.exit(pass === GATES.length ? 0 : 1);
