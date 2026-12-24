// The S5t tests (briefs/CLOCK.md, brief 2, section 5): the coarse clock with heat and phase on it, on the clock
// module.
// usage: node gate5t.mjs [path/to/kernel_s5t.wasm] [--no-cost] [--no-fold] [--older-from dir]
//   reads ./pins5t.json, ./pins5t.sha256, ./pins5w.json (the fold's records, for both(g)) and ./pins5.json (fnv1);
//   for C2 it reads the three older modules and their fragments (from dir when --older-from is given: a planted
//   fault's copies) and runs ./gate5w.mjs --no-cost on the clock module (--no-fold leaves that run out: the
//   planted faults' runs but one); for C8 it runs ./step_time5t.mjs and the referee's example step_time5t
//   (cargo, from ..), each in a process of its own (--no-cost leaves C8 unread: the planted faults, and CI).
// T is kernel_s5t.wasm (571 pages): src_s5t/00_memory.wat, src_s5/99_water5.wat with its two tables,
// src_s5w/9c_walk5.wat and src_s5t/9d_clock5.wat.
// C0 is the referee's (cargo test --release -p holon-kernel-ref --test kernel5t_ref) and is read before this file.
// C1 bits, C2 nothing moved, C3 the ledger closes to the unit, C4 each level's clock is its law's, C5 the front,
// C6 the refusals, C7 regime and C8 cost run here.
// A fresh module instance before every script. A script that traps is read no further and C1 is red.
// The scripts' programs are written here from the brief's B11 and read against each pinned ops_fnv. The ledger,
// the mesh's own equations, Neumann's root and the list of refusals are this file's own arithmetic.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const oi = args.indexOf('--older-from');
const paths = args.filter((a, i) => !a.startsWith('--') && !(oi >= 0 && i === oi + 1));
const OLDER = oi >= 0 ? resolve(args[oi + 1]) : here;
const NO_COST = args.includes('--no-cost');
const NO_FOLD = args.includes('--no-fold');
const readJson = (name) => (existsSync(join(here, name)) ? JSON.parse(readFileSync(join(here, name), 'utf8')) : null);
const pins = readJson('pins5t.json'), pins5w = readJson('pins5w.json'), pins5 = readJson('pins5.json');

const GATES = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8'].filter((g) => !(g === 'C8' && NO_COST));
const NAMES = { C1: 'bits', C2: 'nothing moved', C3: 'the ledger closes to the unit', C4: 'each level\'s clock is its law\'s',
                C5: 'the front', C6: 'the refusals', C7: 'regime', C8: 'cost' };
const fails = {};
const fail = (g, msg) => { (fails[g] ??= []).push(msg); };
const reads = {};
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
function bail(msg) {
  console.log(`gate5t: ${msg}`);
  console.log(`S5t kernel tests: 0/${GATES.length}${NO_COST ? ' (C8 not read)' : ''}`);
  process.exit(1);
}
if (!pins) bail('pins5t.json absent (cargo run --release -p holon-kernel-ref --example pin5t writes it)');

// ---- helpers (gate5w.mjs's) -----------------------------------------------------------------------
const u64 = (v) => BigInt.asUintN(64, BigInt(v));
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));
const unhex = (h) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(h)); return d.getFloat64(0); };
const lc = (s) => String(s).toLowerCase();
const hx = (v) => '0x' + (v >>> 0).toString(16).toUpperCase();
// FNV-1a, 64 bits, held as two 32-bit words: h <- (h xor byte) * (2^40 + 435) mod 2^64
function fnvNew() { return { hi: 0xcbf29ce4, lo: 0x84222325 }; }
function fnvFeed(h, u8) {
  let hi = h.hi, lo = h.lo;
  for (let i = 0; i < u8.length; i++) {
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

// ---- the module, and the contract's addresses (B1, B2) --------------------------------------------
const T = { file: 'kernel_s5t.wasm', path: resolve(paths[0] ?? join(here, 'kernel_s5t.wasm')), PAGES: 571, MEM_END: 0x23B0000, pageReads: 0, pastReads: 0 };
const BASES = { CLK5: 0x22E0000, CFIN5: 0x22E1000, CLEV5: 0x232E000, CFINN5: 0x2331000, CLEVN5: 0x237E000, CW5: 0x2381000 };
const SIZES = { CLK5: 4096, CFIN5: 314928, CLEV5: 10800, CFINN5: 314928, CLEVN5: 10800, CW5: 157464 };
const FOLD_END = 0x22E0000, CLOCK_END = 0x23A7718;
const CLK = BASES.CLK5, O_TICKS = 128, O_WALL = 216, O_ROWS = 512, ROW_BYTES = 80;
const REQUIRED = ['memory', 'm_boot', 'm_init_m', 'm_frame', 'm_walk_begin', 'm_walk_place', 'm_walk_digest',
  'c_law', 'c_u', 'c_begin', 'c_face', 'c_paint', 'c_tick', 'c_settle', 'c_place', 'c_h', 'c_temp', 'c_ice', 'c_reg',
  'c_rem', 'c_book', 'c_wall', 'c_digit', 'c_ticks', 'c_leaves', 'c_digest', 'c_refusals', 'c_why'];
if (!existsSync(T.path)) bail(`${T.file} absent`);
T.bytes = readFileSync(T.path);
try {
  T.module = new WebAssembly.Module(T.bytes);
  new WebAssembly.Instance(T.module, {});
} catch (e) { bail(`${T.file}: instantiate with empty imports: ${e.message}`); }
{
  const missing = REQUIRED.filter((n) => !WebAssembly.Module.exports(T.module).some((e) => e.name === n));
  if (missing.length) bail(`${T.file}: missing exports: ${missing.join(', ')}`);
}
T.importCount = WebAssembly.Module.imports(T.module).length;
function pages(X, script, when) {
  const p = X.memory.buffer.byteLength / 65536;
  T.pageReads++;
  if (p !== T.PAGES) fail('C7', `${T.file}: ${script} ${when}: memory ${p} pages, want ${T.PAGES}`);
  // a module with pages past the clock's end (the phases module, which gate5p.mjs hands to this file): no call of
  // a script sets a byte there
  if (when !== 'before' && X.memory.buffer.byteLength > T.MEM_END) {
    const past = new BigUint64Array(X.memory.buffer, T.MEM_END);
    T.pastReads++;
    for (let i = 0; i < past.length; i++) if (past[i] !== 0n) { fail('C2', `${T.file}: ${script} ${when}: the eight bytes at ${hx(T.MEM_END + (8 * i))}, past the clock's end, are set`); break; }
  }
}
function fresh(script) {
  const X = new WebAssembly.Instance(T.module, {}).exports;
  pages(X, script, 'before');
  return { X, d: new DataView(X.memory.buffer), mem: X.memory.buffer };
}

// ---- the brief's rows, addresses and scripts (B11), written here ----------------------------------
const WATER = [115.0, 14.0, 6.0, 0.0375, 0.075, 273.0], EVEN = [115.0, 115.0, 6.0, 0.0375, 0.075, 273.0];
const P25 = 3n ** 25n, P26 = 3n ** 26n;
const C1 = [P25 - 1n, 4n, 0n], C2 = [P25 + 4n, P25 + 4n, 423644304721n], C3 = [4n, P25 + 4n, 423644304721n];
const plus = (a, dv) => [a[0] + BigInt(dv[0]), a[1] + BigInt(dv[1]), a[2] + BigInt(dv[2])];
// c_u(t) under a row: above t_m the liquid's, ell + c_l (t - t_m); else the ice's, c_s (t - t_m)
const uOf = (row, t) => (t > row[5] ? row[2] + (row[4] * (t - row[5])) : row[3] * (t - row[5]));
const TW = 1.0 / 12.0;
const BOTH = { 'both(hop)': 'hop', 'both(edge)': 'edge' };
// the fold's two scripts that both(g) ticks beside (gate5w.mjs's programs of the same kinds)
const FA0 = [4n, 4n, 0n], FA1 = [13n, 4n, 0n], FE0 = [8n, 4n, 0n];
function foldProgram(kind) {
  const p = [];
  const frames = (k) => { for (let i = 0; i < k; i++) p.push(['F']); };
  if (kind === 'hop') {
    p.push(['L', 512, 512]); frames(24);
    p.push(['A'], ['F'], ['P', FA1], ['L', 512, 512]); frames(16);
    p.push(['A'], ['F'], ['P', FA0], ['L', 512, 512]); frames(24);
    p.push(['C']);
  } else {
    p.push(['L', 942, 512], ['C']);
    for (let h = 1; h <= 128; h++) { p.push(['F']); if (h % 8 === 0) p.push(['C']); }
  }
  return p;
}
const foldName = (kind) => (kind === 'hop' ? `hop(${FA0.join(',')};${FA1.join(',')})` : `edge(${FE0.join(',')})`);
const deepHead = () => [['law', WATER], ['begin', C1, 2, 1, TW, 0.0, uOf(WATER, 277.0)], ['paint', 2, 14, uOf(WATER, 253.0)],
  ['paint', 26, 1, uOf(WATER, 253.0)]];
const rep = (op, n) => Array.from({ length: n }, () => op);
function program(name) {
  const m = /^cool\(1\/(12|24|48)\)$/.exec(name);
  if (m) {
    const k = Number(m[1]);
    return [['law', EVEN], ['begin', C1, 22, 1, 1.0 / k, 0.5625, uOf(EVEN, 303.0)], ['face', 0, 1, uOf(EVEN, 283.0)],
      ...rep(['tick', 6561 * (k / 12)], 8)];
  }
  if (name === 'front') {
    return [['law', WATER], ['begin', C2, 24, 3, TW, 0.0, uOf(WATER, 277.0)], ['face', 0, 1, uOf(WATER, 253.0)], ...rep(['tick', 64], 67)];
  }
  if (name === 'deep') return [...deepHead(), ...rep(['tick', 729], 9), ['settle'], ['tick', 100], ['settle']];
  if (name === 'move' || name === 'still') {
    return [['law', WATER], ['begin', C2, 20, 2, TW, 0.0, uOf(WATER, 277.0)],
      ...(name === 'move' ? [['paint', 20, 364, uOf(WATER, 253.0)]] : []),
      ['tick', 300], ['place', plus(C2, [3n ** 22n, 0, 0]), 20, 2], ['tick', 300], ['place', C2, 20, 2], ['settle'],
      ['place', plus(C2, [0, P25, 0]), 23, 1], ['place', C2, 20, 2], ['tick', 300], ['place', C2, 11, 2], ['tick', 300],
      ['place', C1, 20, 3], ['tick', 30]];
  }
  if (name in BOTH) return [...deepHead(), ...rep(['tick', 81], foldProgram(BOTH[name]).filter((o) => o[0] === 'F').length)];
  if (name === 'refuse') {
    const b = (a, f, p, fo, kz, u0) => ['begin', a, f, p, fo, kz, u0];
    return [b(C2, 9, 1, TW, 0.0, 1.0), ['tick', 1], ['face', 0, 1, -0.75], ['place', C2, 9, 1],
      ['law', [0.0, 14.0, 6.0, 0.0375, 0.075, 273.0]], ['law', [115.0, 14.0, 6.0, 0.0375, 0.075, NaN]], ['law', WATER],
      b([3n * P25, 4n, 0n], 9, 1, TW, 0.0, 1.0), b([4n, 4n, -1n], 9, 1, TW, 0.0, 1.0), b(C2, 1, 1, TW, 0.0, 1.0),
      b(C2, 9, 4, TW, 0.0, 1.0), b(C2, 25, 3, TW, 0.0, 1.0), b(C2, 9, 1, 0.0, 0.0, 1.0), b(C2, 9, 1, 0.0834, 0.0, 1.0),
      b(C2, 9, 1, TW, -0.5, 1.0), b(C2, 9, 1, TW, 0.0, 4096.0), b(C2, 9, 1, TW, 0.0, NaN), b(C2, 9, 1, TW, 0.0, 1.0),
      ['face', 6, 1, 0.0], ['face', 0, 2, 0.0], ['face', 0, 1, 4096.0], ['paint', 9, 27, 0.0], ['paint', 12, 9, 0.0],
      ['paint', 27, 0, 0.0], ['place', [3n * P25, 4n, 0n], 9, 1], ['place', C2, 1, 1], ['tick', -1]];
  }
  const lv = /^live\(([123])\)$/.exec(name);
  if (lv) {
    const p = Number(lv[1]);
    return [['law', WATER], ['begin', C3, 11, p, TW, 0.5625, uOf(WATER, 273.0) + 6.0], ['face', 0, 1, uOf(WATER, 263.0)],
      ...rep(['tick', p === 3 ? 50 : 1000], 4)];
  }
  throw new Error(`no script ${name}`);
}
const SCRIPTS = ['cool(1/12)', 'cool(1/24)', 'cool(1/48)', 'front', 'deep', 'move', 'still', 'both(hop)', 'both(edge)', 'refuse',
  'live(1)', 'live(2)', 'live(3)'];
// a call as text: its name, then its arguments, integers in decimal and doubles as their 64 bits
function opText(o) {
  switch (o[0]) {
    case 'law': return `law ${o[1].map(f64hex).join(' ')}`;
    case 'begin': return `begin ${o[1].join(' ')} ${o[2]} ${o[3]} ${f64hex(o[4])} ${f64hex(o[5])} ${f64hex(o[6])}`;
    case 'face': return `face ${o[1]} ${o[2]} ${f64hex(o[3])}`;
    case 'paint': return `paint ${o[1]} ${o[2]} ${f64hex(o[3])}`;
    case 'tick': return `tick ${o[1]}`;
    case 'settle': return 'settle';
    default: return `place ${o[1].join(' ')} ${o[2]} ${o[3]}`;
  }
}
const opsText = (ops) => ops.map(opText).join(';');
// a call made on the module; its return as a decimal string
function call(X, o) {
  switch (o[0]) {
    case 'law': return String(X.c_law(...o[1]));
    case 'begin': return String(X.c_begin(o[1][0], o[1][1], o[1][2], o[2], o[3], o[4], o[5], o[6]));
    case 'face': return String(X.c_face(o[1], o[2], o[3]));
    case 'paint': return String(X.c_paint(o[1], o[2], o[3]));
    case 'tick': return String(X.c_tick(BigInt(o[1])));
    case 'settle': return String(X.c_settle());
    default: return String(X.c_place(o[1][0], o[1][1], o[1][2], o[2], o[3]));
  }
}

// ---- the mesh by this file's own arithmetic (B3) ----------------------------------------------------
const pow3 = (n) => 3n ** BigInt(n);
// the focus's composite of level L: (X div 3^(L-1), Y div 3^(L-1), Z div 3^(L-2))
const pIdx = (F, L) => [F[0] / pow3(L - 1), F[1] / pow3(L - 1), F[2] / pow3(L - 2)];
const pDig = (F, L, ax) => Number(pIdx(F, L)[ax] % 3n);
const pJ = (F, L) => (((pDig(F, L, 2) * 3) + pDig(F, L, 1)) * 3) + pDig(F, L, 0);
// the levels present, each with its block's address, its cells along an axis, its refined cell and its first
// composite's index
function meshOf(F, f, p) {
  const N = 3 ** p, top = pIdx(F, f + p);
  const levels = [{ L: f, base: BASES.CFIN5, n: N, jr: -1, org: top.map((v) => v * BigInt(N)) }];
  for (let L = f + p; L <= 26; L++) {
    levels.push({ L, base: BASES.CLEV5 + (432 * (L - 2)), n: 3, jr: pJ(F, L), org: pIdx(F, L + 1).map((v) => v * 3n) });
  }
  return { F, f, p, levels, leaves: (27 ** p) + (26 * (27 - f - p)) };
}
// every leaf of the mesh, read from memory: its level, its j, its composite's name and its h
function leavesOf(d, mesh) {
  const out = [];
  for (const lv of mesh.levels) {
    const n = lv.n, n3 = n * n * n;
    for (let j = 0; j < n3; j++) {
      if (j === lv.jr) continue;
      const jx = j % n, jy = Math.floor(j / n) % n, jz = Math.floor(j / (n * n));
      out.push({ L: lv.L, j, id: `${lv.L}:${lv.org[0] + BigInt(jx)},${lv.org[1] + BigInt(jy)},${lv.org[2] + BigInt(jz)}`,
        h: d.getBigInt64(lv.base + (16 * j), true) });
    }
  }
  return out;
}
// the leaf that faces side s of level L's block: { M, j } a leaf of level M, or null for the cube's face
function facing(mesh, L, s) {
  const ax = s >> 1, up = s & 1, st = [1, 3, 9][ax];
  for (let M = (L === mesh.f ? mesh.f + mesh.p : L + 1); M <= 26; M++) {
    if (pDig(mesh.F, M, ax) !== (up ? 2 : 0)) return { M, j: pJ(mesh.F, M) + (up ? st : -st) };
  }
  return null;
}
// the nearest integer, ties to even, of a double under 2^52 in size
function rne(x) {
  const r = Math.round(x);
  return Math.abs(x - Math.trunc(x)) === 0.5 ? 2 * Math.round(x / 2) : r;
}
const hOf = (u) => BigInt(rne(u * 1099511627776.0));
// the ledger of C3, in level 2's units, by this file's own integers: one unit of level L is 27^(L - 2)
function ledger(d, mesh) {
  let total = 0n;
  const sums = new Map();
  for (const lf of leavesOf(d, mesh)) sums.set(lf.L, (sums.get(lf.L) ?? 0n) + lf.h);
  for (let L = 2; L <= 26; L++) {
    const row = CLK + O_ROWS + (ROW_BYTES * (L - 2));
    let v = sums.get(L) ?? 0n;
    for (let s = 0; s < 6; s++) v += d.getBigInt64(row + (8 * s), true);
    v += d.getBigInt64(row + 48, true) - d.getBigInt64(row + 56, true);
    total += v * pow3(3 * (L - 2));
  }
  let wall = 0n;
  for (let s = 0; s < 6; s++) wall += d.getBigInt64(CLK + O_WALL + (8 * s), true);
  return total + (wall * pow3(75));
}

// ---- C1, C3, C5, C6: every script on the module, against the pins and this file's own readings -----
const pinOf = Object.fromEntries((pins.scripts ?? []).map((p) => [p.name, p]));
if ((pins.scripts ?? []).length !== SCRIPTS.length || SCRIPTS.some((n, k) => pins.scripts[k].name !== n)) {
  fail('C1', `pins5t.json holds ${(pins.scripts ?? []).length} scripts (${(pins.scripts ?? []).map((p) => p.name).join(' ')}), not B11's ${SCRIPTS.length} in its order`);
}
let callsBits = 0, readsBits = 0, ledgerReads = 0, leavesRead = 0;
const ms = {}, runs = {};
// the refusals of B11, by hand: each call's return and c_why after it
const REFUSE_WANT = [[-1, 1], [-1, 1], [-1, 1], [-1, 1], [-1, 8], [-1, 8], [1, 8], [-1, 2], [-1, 2], [-1, 3], [-1, 3], [-1, 3], [-1, 4],
  [-1, 4], [-1, 5], [-1, 6], [-1, 6], [469, 6], [-1, 7], [-1, 7], [-1, 6], [-1, 7], [-1, 7], [-1, 7], [-1, 2], [-1, 3], [-1, 7]];
function readAt(s, name, mesh, pr, part) {
  const { X, d } = s;
  const refusals = X.c_refusals();
  part(`read after call ${pr.after}: c_ticks`, String(X.c_ticks()), pr.ticks);
  part(`read after call ${pr.after}: c_leaves`, X.c_leaves(), pr.leaves);
  for (let L = 2; L <= 26; L++) {
    const got = [0, 1, 2, 3, 4, 5].map((q) => String(X.c_reg(L, q))).concat([String(X.c_rem(L)), String(X.c_book(L)), X.c_digit(L)]);
    part(`read after call ${pr.after}: level ${L}'s words`, got.join(','), pr.rows[L - 2].join(','));
  }
  part(`read after call ${pr.after}: walls`, [0, 1, 2, 3, 4, 5].map((q) => String(X.c_wall(q))).join(','), pr.walls.join(','));
  for (const [L, j, h] of pr.upper) part(`read after call ${pr.after}: c_h(${L}, ${j})`, String(X.c_h(L, j)), h);
  // the finest block from memory, in the order of j
  const cells = 27 ** mesh.p, fine = new Uint8Array(8 * cells), fd = new DataView(fine.buffer);
  for (let j = 0; j < cells; j++) fd.setBigInt64(8 * j, d.getBigInt64(BASES.CFIN5 + (16 * j), true), true);
  part(`read after call ${pr.after}: the finest block's cells`, cells, pr.fine_cells);
  part(`read after call ${pr.after}: the finest block's FNV-1a`, fnvHex(fine), pr.fine_fnv);
  if (pr.fine) for (let j = 0; j < cells; j++) part(`read after call ${pr.after}: c_h(${mesh.f}, ${j})`, String(X.c_h(mesh.f, j)), pr.fine[j]);
  for (const [L, j, t, ice] of pr.probe) {
    part(`read after call ${pr.after}: c_temp(${L}, ${j})`, f64hex(X.c_temp(L, j)), t);
    part(`read after call ${pr.after}: c_ice(${L}, ${j})`, f64hex(X.c_ice(L, j)), ice);
  }
  if (pr.row13_h) {
    for (let jx = 0; jx < 27; jx++) {
      const j = (((13 * 27) + 13) * 27) + jx;
      part(`read after call ${pr.after}: row 13's h at ${jx}`, String(X.c_h(mesh.f, j)), pr.row13_h[jx]);
      part(`read after call ${pr.after}: row 13's c_ice at ${jx}`, f64hex(X.c_ice(mesh.f, j)), pr.row13_ice[jx]);
    }
  }
  if (X.c_refusals() !== refusals) part(`read after call ${pr.after}`, 'a reading of a leaf was refused', 'none refused');
  readsBits++;
}
// this file's own readings of temperature and ice from h, against the module's, for every leaf
function ownReadings(s, name, mesh, row, part) {
  const { X, d } = s;
  for (const lf of leavesOf(d, mesh)) {
    const u = Number(lf.h) * (1.0 / 1099511627776.0);
    const t = u <= 0.0 ? row[5] + (u / row[3]) : (u < row[2] ? row[5] : row[5] + ((u - row[2]) / row[4]));
    const ice = u <= 0.0 ? 1.0 : (u >= row[2] ? 0.0 : 1.0 - (u / row[2]));
    if (f64hex(X.c_temp(lf.L, lf.j)) !== f64hex(t)) part(`c_temp(${lf.L}, ${lf.j}) against this file's own`, f64hex(X.c_temp(lf.L, lf.j)), f64hex(t));
    if (f64hex(X.c_ice(lf.L, lf.j)) !== f64hex(ice)) part(`c_ice(${lf.L}, ${lf.j}) against this file's own`, f64hex(X.c_ice(lf.L, lf.j)), f64hex(ice));
    leavesRead++;
  }
}
function runScript(name) {
  const pin = pinOf[name];
  const s = fresh(name), { X, d } = s;
  const ops = program(name);
  const run = { name, diff: null, halted: null, calls: [], states: [], front: [] };
  const part = (what, got, want) => { if (run.diff === null && lc(got) !== lc(want)) run.diff = `${what}: the kernel ${got}, the pin ${want}`; };
  if (!pin) { run.diff = 'pins5t.json holds no such script'; return run; }
  part('the gate\'s own program against ops_fnv', fnvHex(Buffer.from(opsText(ops), 'utf8')), pin.ops_fnv);
  part('the calls', ops.length, pin.ops);
  let mesh = null, row = null, h0 = null;
  const below = new Uint8Array(s.mem.slice(0, FOLD_END));
  const t0 = performance.now();
  for (let k = 0; k < ops.length; k++) {
    const o = ops[k], d0 = X.c_digest();
    let ret;
    try { ret = call(X, o); } catch (e) {
      if (!(e instanceof WebAssembly.RuntimeError)) throw e;
      run.halted = `call ${k + 1} (${o[0]}) traps: ${e.message}`;
      break;
    }
    const rec = [ret, X.c_why(), X.c_refusals(), hex64(X.c_digest())];
    run.calls.push(rec);
    callsBits++;
    const pc = pin.calls[k];
    if (!pc) part(`call ${k + 1}`, 'made', 'no such call');
    else for (let i = 0; i < 4; i++) part(`call ${k + 1} (${o[0]}) ${pins.call_fields[i]}`, rec[i], pc[i]);
    // C6: a refused call changes nothing the digest covers
    if (ret === '-1' && hex64(d0) !== rec[3]) fail('C6', `${name}: refused call ${k + 1} (${o[0]}) changed the digest`);
    if (o[0] === 'law' && ret === '1') {
      row = o[1];
      // c_u against this file's own, at the temperatures the scripts use
      for (const t of [253.0, 263.0, 273.0, 277.0, 283.0, 303.0]) {
        if (f64hex(X.c_u(t)) !== f64hex(uOf(row, t))) part(`c_u(${t}) against this file's own`, f64hex(X.c_u(t)), f64hex(uOf(row, t)));
      }
    }
    if ((o[0] === 'begin' || o[0] === 'place') && Number(ret) > 0) {
      mesh = meshOf(o[1], o[2], o[3]);
      if (o[0] === 'begin') h0 = hOf(o[6]);
      if (Number(ret) !== mesh.leaves) part(`call ${k + 1} (${o[0]}): the leaves by this file's count`, ret, mesh.leaves);
    }
    if (mesh) {
      // C3: the ledger after every call, by this file's own integers
      const total = ledger(d, mesh), want = h0 * pow3(75);
      ledgerReads++;
      if (total !== want) fail('C3', `${name}: after call ${k + 1} (${o[0]}) the ledger is ${total - want} units of level 2 off`);
      run.states.push({ k, op: o[0], ret, leaves: (name === 'move' || name === 'still') ? new Map(leavesOf(d, mesh).map((lf) => [lf.id, lf.h])) : null });
      if (name === 'still') {
        for (const lf of leavesOf(d, mesh)) if (lf.h !== h0) { fail('C3', `still: after call ${k + 1} the leaf ${lf.id} holds ${lf.h}, not its start's ${h0}`); break; }
      }
    }
    const pr = pin.reads.find((r) => r.after === k + 1);
    if (pr) {
      if (!mesh) part(`read after call ${k + 1}`, 'no mesh', 'a mesh');
      else {
        readAt(s, name, mesh, pr, part);
        ownReadings(s, name, mesh, row, part);
        if (name === 'front') {
          // C5's reading, from memory: the 729 rows, and the ice of the row jy = jz = 13
          const hs = new BigInt64Array(27);
          let rowsEqual = true, ice = 0.0;
          for (let jx = 0; jx < 27; jx++) hs[jx] = d.getBigInt64(BASES.CFIN5 + (16 * jx), true);
          for (let r = 1; r < 729 && rowsEqual; r++) for (let jx = 0; jx < 27; jx++) if (d.getBigInt64(BASES.CFIN5 + (16 * ((r * 27) + jx)), true) !== hs[jx]) { rowsEqual = false; break; }
          for (let jx = 0; jx < 27; jx++) {
            const u = Number(d.getBigInt64(BASES.CFIN5 + (16 * ((((13 * 27) + 13) * 27) + jx)), true)) * (1.0 / 1099511627776.0);
            ice += u <= 0.0 ? 1.0 : (u >= row[2] ? 0.0 : 1.0 - (u / row[2]));
          }
          run.front.push({ ticks: Number(X.c_ticks()), ice, rowsEqual });
        }
      }
    }
  }
  ms[name] = performance.now() - t0;
  if (!run.halted) {
    part('calls made', run.calls.length, pin.calls.length);
    part('reads', pin.reads.filter((r) => r.after <= run.calls.length).length, pin.reads.length);
    // B1: no c_* function writes a byte below $CLK5
    const after = new Uint8Array(s.mem, 0, FOLD_END);
    for (let i = 0; i < FOLD_END; i++) if (after[i] !== below[i]) { fail('C2', `${name}: a clock call wrote the byte at ${hx(i)}, below CLK5`); break; }
  }
  pages(X, name, 'after');
  run.refusals = X.c_refusals();
  return run;
}
for (const name of SCRIPTS) {
  const run = runs[name] = runScript(name);
  if (run.halted) fail('C1', `${name}: ${run.halted}`);
  if (run.diff) fail('C1', `${name}: ${run.diff}`);
}
if (!('C1' in fails)) read('C1', `the clock module equals the referee's pins after ${callsBits} calls of ${SCRIPTS.length} scripts (cool at three ticks, front, deep, move, still, both beside two of the fold's scripts, refuse, live at three sizes), with ${readsBits} reads of every word and every leaf, and ${leavesRead} readings of c_temp and c_ice equal to this file's own from h`);

if (T.pastReads && !('C2' in fails)) read('C2', `${T.file} holds pages past the clock's end at ${hx(T.MEM_END)}: no byte there is set after any of ${T.pastReads} scripts`);

// ---- C3: the hand-overs of move -------------------------------------------------------------------
{
  const st = runs.move?.states ?? [];
  // the two placements in a row: the state before the first, between them, and after the second
  const k2 = st.findIndex((x, i) => i > 0 && x.op === 'place' && st[i - 1].op === 'place');
  if (k2 < 2 || st[k2 - 2].op !== 'settle' || st[k2 - 2].ret !== '0') fail('C3', 'move: no two placements in a row after a settle that returns 0');
  else {
    const before = st[k2 - 2].leaves, mid = st[k2 - 1].leaves, after = st[k2].leaves;
    let s1 = 0, s2 = 0, round = 0;
    for (const [id, h] of mid) if (before.has(id)) { s1++; if (before.get(id) !== h) fail('C3', `move: the leaf ${id}, shared across the hand-down, moved`); }
    for (const [id, h] of after) if (mid.has(id)) { s2++; if (mid.get(id) !== h) fail('C3', `move: the leaf ${id}, shared across the hand-up, moved`); }
    // handed down and handed up: a leaf before and after, with leaves of the mesh between inside it
    const inside = (child, parent) => {
      const [cl, cxyz] = child.split(':'), [pl, pxyz] = parent.split(':');
      let L = Number(cl);
      const PL = Number(pl);
      if (L >= PL) return false;
      let [x, y, z] = cxyz.split(',').map(BigInt);
      for (; L < PL; L++) { x /= 3n; y /= 3n; z /= 3n; }
      return `${x},${y},${z}` === pxyz;
    };
    const midIds = [...mid.keys()];
    for (const [id, h] of after) {
      if (mid.has(id) || !before.has(id)) continue;
      if (midIds.some((m) => inside(m, id))) { round++; if (before.get(id) !== h) fail('C3', `move: the composite ${id}, handed down and handed up with no tick between, moved`); }
    }
    if (!(s1 > 0 && s2 > 0 && round > 0)) fail('C3', `move: the hand-over shares ${s1} and ${s2} leaves and hands ${round} composites down and up: one of them is 0`);
    if (!('C3' in fails)) read('C3', `the ledger closes to the unit after ${ledgerReads} calls of ${SCRIPTS.length} scripts, by this file's own integers; in move the two placements with no tick between share ${s1} and ${s2} leaves, each held by bits, and ${round} composite handed down and up holds its h; still: every h is its start's after every call`);
  }
}

// ---- C2: nothing moved -----------------------------------------------------------------------------
// (1) the older modules and the shared fragments are the bytes pins5t.sha256 lists
{
  const listPath = join(here, 'pins5t.sha256');
  if (!existsSync(listPath)) fail('C2', 'pins5t.sha256 absent');
  else {
    const want = ['kernel_s5.wasm', 'kernel_s5m.wasm', 'kernel_s5w.wasm', 'src_s5/99_water5.wat', 'src_s5/9a_table5.wat', 'src_s5/9b_table5b.wat',
      'src_s5/00_memory.wat', 'src_s5m/00_memory.wat', 'src_s5w/00_memory.wat', 'src_s5w/9c_walk5.wat'];
    const rows = readFileSync(listPath, 'utf8').split('\n').filter(Boolean).map((l) => l.split(/\s+/));
    const listed = Object.fromEntries(rows.map(([sha, file]) => [file, sha]));
    let n = 0;
    for (const f of want) {
      if (!(f in listed)) { fail('C2', `pins5t.sha256 does not list ${f}`); continue; }
      if (!existsSync(join(OLDER, f))) { fail('C2', `${f} absent`); continue; }
      const h = sha256(readFileSync(join(OLDER, f)));
      if (h !== listed[f]) fail('C2', `${f}: sha256 ${h}, not ${listed[f]}`); else n++;
    }
    if (n === want.length) read('C2', `the three older modules and the seven fragments they are built from are the bytes pins5t.sha256 lists`);
  }
}
// (2) the fold on the clock module, with no clock begun: gate5w.mjs's own tests
if (!NO_FOLD) {
  const t0 = performance.now();
  const r = spawnSync(process.execPath, [join(here, 'gate5w.mjs'), T.path, '--no-cost'], { cwd: here, encoding: 'utf8', maxBuffer: 1 << 26 });
  const lines = (r.stdout ?? '').split('\n');
  const green = [];
  for (const g of ['W1', 'W3', 'W4', 'W5', 'W6', 'W7']) {
    const line = lines.find((l) => l.startsWith(`${g} `)) ?? '';
    if (/: PASS$/.test(line)) green.push(g); else fail('C2', `gate5w.mjs on ${T.file}: ${line || `${g} unread`}`);
  }
  if (green.length === 6) read('C2', `gate5w.mjs --no-cost on ${T.file}, with no clock begun: W1 and W3 to W7 green (${((performance.now() - t0) / 1000).toFixed(0)} s); its W9 reads 558 pages for this module's 571 and is not this module's`);
} else read('C2', 'gate5w.mjs on the clock module: not run (--no-fold)');
// (3) both(g): the fold's script with a clock begun before m_boot and ticked after every frame
{
  if (!pins5w || !pins5) fail('C2', 'pins5w.json or pins5.json absent');
  else {
    const fnv1 = BigInt(pins5.const5.fnv1);
    const FIELDS = pins5w.frame_fields;
    const LEDGER = 0x10000, LEDGER_COUNT = 60;
    let frames = 0, places = 0;
    for (const [name, kind] of Object.entries(BOTH)) {
      const pin = pinOf[name], fpin = pins5w.scripts.find((p) => p.name === foldName(kind));
      if (!pin || !fpin) { fail('C2', `${name}: no pins (pins5t.json ${pin ? 'holds' : 'lacks'} it, pins5w.json ${fpin ? 'holds' : 'lacks'} ${foldName(kind)})`); continue; }
      const s = fresh(name), { X, d } = s;
      let diff = null;
      const part = (what, got, want) => { if (diff === null && lc(got) !== lc(want)) diff = `${what}: the kernel ${got}, the pin ${want}`; };
      try {
        const cops = program(name);
        let ck = 0;
        const clockCall = () => {
          const ret = call(X, cops[ck]);
          const rec = [ret, X.c_why(), X.c_refusals(), hex64(X.c_digest())];
          for (let i = 0; i < 4; i++) part(`${name}: the clock's call ${ck + 1} beside the window, ${pins.call_fields[i]}`, rec[i], pin.calls[ck][i]);
          ck++;
        };
        // the clock's law, begin and paints before the fold's boot: m_boot and the inits do not touch it
        for (let i = 0; i < 4; i++) clockCall();
        X.m_boot();
        if (X.m_init_m(6, BigInt.asIntN(64, fnv1)) !== 1) throw new Error('m_init_m(6, fnv1) is refused');
        X.m_set_rule(3);
        X.m_set_guard(X.m_side() / 9.0);
        const a = kind === 'hop' ? FA0 : FE0;
        part('m_walk_begin', X.m_walk_begin(a[0], a[1], a[2]), fpin.begin.ret);
        part('the clock\'s digest after the fold\'s begin', hex64(X.c_digest()), pin.calls[3][3]);
        const side = X.m_side(), E = side / 9.0, cz = X.m_walk_cz(), half = side / 12.0;
        let fk = 0, pk = 0;
        for (const op of foldProgram(kind)) {
          if (op[0] === 'L') { if (X.m_walk_look((op[1] / 1024.0) * E, (op[2] / 1024.0) * E, cz, half) !== 0) throw new Error('a look is refused'); }
          else if (op[0] === 'A') { if (X.m_walk_away() !== 0) throw new Error('m_walk_away is refused'); }
          else if (op[0] === 'F') {
            X.m_frame(1);
            const rows = d.getInt32(LEDGER_COUNT, true), rowsFnv = fnvHex(new Uint8Array(s.mem, LEDGER, 32 * rows));
            const rec = [hex64(X.m_state_digest()), hex64(X.m_walk_digest()), hex64(X.m_marks_digest()), f64hex(X.m_work()),
              f64hex(X.m_ground(0)), f64hex(X.m_ground(1)), f64hex(X.m_ground(2)), f64hex(X.m_e_kin()), f64hex(X.m_e_pot()),
              X.m_n(), X.m_live(), Number(X.m_fine()), Number(X.m_skip()), Number(X.m_transitions()), X.m_refusals(), X.m_across(),
              f64hex(X.m_walk_span(0)), f64hex(X.m_walk_span(1)), X.m_walk_touched(), rows, rowsFnv];
            X.m_drain();
            const pf = fpin.frames[fk];
            if (!pf) part(`${name}: frame ${fk + 1}`, 'taken', 'no such frame');
            else for (let i = 0; i < FIELDS.length; i++) part(`${name}: the fold's frame ${fk + 1} ${FIELDS[i]} beside the clock`, rec[i], pf[i]);
            fk++; frames++;
            clockCall();
          } else if (op[0] === 'P') {
            const ret = X.m_walk_place(op[1][0], op[1][1], op[1][2]);
            const pp = fpin.places[pk];
            if (!pp) part(`${name}: placement ${pk + 1}`, 'made', 'no such placement');
            else {
              part(`${name}: the fold's placement ${pk + 1} ret beside the clock`, ret, pp.ret);
              part(`${name}: the fold's placement ${pk + 1} walk beside the clock`, hex64(X.m_walk_digest()), pp.walk);
              part(`${name}: the fold's placement ${pk + 1} bank_digest beside the clock`, hex64(X.m_walk_bank_digest()), pp.bank_digest);
            }
            pk++; places++;
          }
        }
        part(`${name}: the fold's frames`, fk, fpin.frames.length);
        part(`${name}: the clock's calls`, ck, pin.calls.length);
      } catch (e) {
        if (!(e instanceof WebAssembly.RuntimeError) && !/refused/.test(e.message)) throw e;
        diff ??= `${name}: ${e.message}`;
      }
      pages(X, name, 'after the fold');
      if (diff) fail('C2', diff);
    }
    if (!('C2' in fails)) read('C2', `both(hop) and both(edge): with a clock begun before m_boot and ticked 81 times after every frame, the fold's ${frames} frames (${FIELDS.length} fields each) and ${places} placements are pins5w.json's, and the clock's digests are those of the same ticks on an instance with no window; no clock call of any script wrote a byte below CLK5`);
  }
}

// ---- C4: cool(Fo) against this file's own solution of the mesh's equations ------------------------
{
  // the mesh of cool: C1, f = 22, p = 1; a leaf's place in u is its level's first place plus its count before it
  const mesh = meshOf(C1, 22, 1), row = EVEN, kz = 0.5625;
  const al = Math.max(row[0], row[1]), rs = row[0] / al, rl = row[1] / al, ell = row[2];
  const w = (u) => (u <= 0.0 ? rs * u : (u < ell ? 0.0 : rl * (u - ell)));
  const place = new Map();
  let nl = 0;
  const G = [];
  for (const lv of mesh.levels) {
    const n3 = lv.n ** 3;
    for (let j = 0; j < n3; j++) if (j !== lv.jr) { place.set(`${lv.L}:${j}`, nl++); G.push(27 ** (lv.L - mesh.f)); }
  }
  // the faces: [i, o, c, back] a flux c (w_i - w_o) leaves i, and back times it enters o; o = -1 is the held wall
  const faces = [];
  const wallU = uOf(EVEN, 283.0);
  for (const lv of mesh.levels) {
    const n = lv.n, r = 1.0 / (9 ** (lv.L - mesh.f)), st = [1, n, n * n];
    for (let j = 0; j < n ** 3; j++) {
      if (j === lv.jr) continue;
      const i = place.get(`${lv.L}:${j}`), c3 = [j % n, Math.floor(j / n) % n, Math.floor(j / (n * n))];
      for (let ax = 0; ax < 3; ax++) {
        const zf = ax === 2 ? kz : 1.0;
        // the cell one up on the axis, inside the block
        if (c3[ax] + 1 < n && j + st[ax] !== lv.jr) faces.push([i, place.get(`${lv.L}:${j + st[ax]}`), r * zf, 1.0]);
        // the block's two sides on the axis
        for (const up of [0, 1]) {
          if (c3[ax] !== (up ? n - 1 : 0)) continue;
          const fc = facing(mesh, lv.L, (2 * ax) + up);
          if (fc) faces.push([i, place.get(`${fc.M}:${fc.j}`), r * zf * (2.0 / (1.0 + (3 ** (fc.M - lv.L)))), 1.0 / (27 ** (fc.M - lv.L))]);
          else if (ax === 0 && up === 0) faces.push([i, -1, r * zf * 2.0, 0.0]);   // face 0 is held; the others are insulated
        }
      }
    }
  }
  const NF = faces.length, fi = new Int32Array(NF), fo = new Int32Array(NF), fc = new Float64Array(NF), fb = new Float64Array(NF);
  faces.forEach((f, k) => { fi[k] = f[0]; fo[k] = f[1]; fc[k] = f[2]; fb[k] = f[3]; });
  const wWall = w(wallU);
  const wv = new Float64Array(nl);
  const rhs = (u, du) => {
    for (let i = 0; i < nl; i++) { wv[i] = w(u[i]); du[i] = 0.0; }
    for (let k = 0; k < NF; k++) {
      const o = fo[k], fl = fc[k] * (wv[fi[k]] - (o < 0 ? wWall : wv[o]));
      du[fi[k]] -= fl;
      if (o >= 0) du[o] += fb[k] * fl;
    }
  };
  const k1 = new Float64Array(nl), k2 = new Float64Array(nl), k3 = new Float64Array(nl), k4 = new Float64Array(nl), tmp = new Float64Array(nl);
  const rk4 = (u, tau, steps) => {
    const dt = tau / steps;
    for (let s = 0; s < steps; s++) {
      rhs(u, k1);
      for (let i = 0; i < nl; i++) tmp[i] = u[i] + (0.5 * dt * k1[i]);
      rhs(tmp, k2);
      for (let i = 0; i < nl; i++) tmp[i] = u[i] + (0.5 * dt * k2[i]);
      rhs(tmp, k3);
      for (let i = 0; i < nl; i++) tmp[i] = u[i] + (dt * k3[i]);
      rhs(tmp, k4);
      for (let i = 0; i < nl; i++) u[i] += (dt / 6.0) * (k1[i] + (2.0 * k2[i]) + (2.0 * k3[i]) + k4[i]);
    }
  };
  const dist = (a, b) => { let s = 0.0; for (let i = 0; i < nl; i++) s += G[i] * Math.abs(a[i] - b[i]); return s; };
  // the three reads, in the time alpha t / a_f^2: after 2, 4 and 8 calls of 6,561 ticks at Fo = 1/12
  const taus = [2, 4, 8].map((c) => (c * 6561.0) / 12.0);
  const u0v = uOf(EVEN, 303.0), u0 = new Float64Array(nl).fill(Number(hOf(u0v)) * (1.0 / 1099511627776.0));
  const reference = (per) => {
    const out = [], u = Float64Array.from(u0);
    let done = 0.0;
    for (const tau of taus) { rk4(u, tau - done, Math.round((tau - done) * per)); done = tau; out.push(Float64Array.from(u)); }
    return out;
  };
  const t0 = performance.now();
  const refs = reference(192), refs2 = reference(384);   // a quarter of the finest run's tick, and an eighth
  const refMs = performance.now() - t0;
  // the module's u at the three reads of each run, read here from memory by this file's own mesh
  const es = {};
  for (const k of [12, 24, 48]) {
    const name = `cool(1/${k})`, s = fresh(`${name} for C4`), { X, d } = s, ops = program(name), e = [];
    try {
      ops.forEach((o, i) => {
        call(X, o);
        const rd = [5, 7, 11].indexOf(i + 1);
        if (rd >= 0) {
          const u = new Float64Array(nl);
          for (const lf of leavesOf(d, mesh)) u[place.get(`${lf.L}:${lf.j}`)] = Number(lf.h) * (1.0 / 1099511627776.0);
          e.push(dist(u, refs[rd]) / dist(u0, refs[rd]));
        }
      });
    } catch (err) {
      if (!(err instanceof WebAssembly.RuntimeError)) throw err;
      fail('C4', `${name} traps: ${err.message}`);
    }
    es[k] = e;
  }
  if (!('C4' in fails)) {
    const parts = [];
    for (let rd = 0; rd < 3; rd++) {
      const a = es[24][rd] / es[12][rd], b = es[48][rd] / es[24][rd];
      const own = dist(refs[rd], refs2[rd]) / dist(u0, refs[rd]) / es[48][rd];
      if (!(es[24][rd] <= (2.0 / 3.0) * es[12][rd])) fail('C4', `read ${rd + 1}: e(1/24) = ${es[24][rd].toExponential(6)} is ${a.toFixed(4)} of e(1/12) = ${es[12][rd].toExponential(6)}, above 2/3`);
      if (!(es[48][rd] <= (2.0 / 3.0) * es[24][rd])) fail('C4', `read ${rd + 1}: e(1/48) = ${es[48][rd].toExponential(6)} is ${b.toFixed(4)} of e(1/24) = ${es[24][rd].toExponential(6)}, above 2/3`);
      if (!(own < 1e-3)) fail('C4', `read ${rd + 1}: the reference at a quarter tick and at an eighth differ by ${own.toExponential(3)} of e(1/48), not under 1e-3`);
      parts.push(`read ${rd + 1}: e ${es[12][rd].toExponential(6)}, ${es[24][rd].toExponential(6)}, ${es[48][rd].toExponential(6)}, ratios ${a.toFixed(4)} and ${b.toFixed(4)}`);
    }
    read('C4', `cool at Fo = 1/12, 1/24, 1/48 against this file's own solution of the mesh's ${nl} equations on ${NF} faces (fourth-order Runge-Kutta at a quarter tick, ${refMs.toFixed(0)} ms with the same at an eighth): ${parts.join('; ')}; the bar is 2/3`);
  }
}

// ---- C5: the front against Neumann's ---------------------------------------------------------------
{
  // erf by its series, for arguments under 3 in size
  const erf = (x) => { let term = x, sum = x; for (let n = 1; n < 80; n++) { term *= (-x * x) / n; sum += term / ((2 * n) + 1); } return (2.0 / Math.sqrt(Math.PI)) * sum; };
  const [alS, alL, ell, cS, cL] = WATER;
  const stS = (cS * 20.0) / ell, stL = (cL * 4.0) / ell, nu = Math.sqrt(alS / alL);
  // lambda sqrt(pi) = St_s e^(-lambda^2) / erf(lambda) - (St_l / nu) e^(-(lambda nu)^2) / erfc(lambda nu)
  const g = (lam) => ((stS * Math.exp(-lam * lam)) / erf(lam)) - (((stL / nu) * Math.exp(-(lam * nu) * (lam * nu))) / (1.0 - erf(lam * nu))) - (lam * Math.sqrt(Math.PI));
  let lo = 1e-6, hi = 1.0;
  for (let i = 0; i < 200; i++) { const mid = 0.5 * (lo + hi); if (g(mid) > 0.0) lo = mid; else hi = mid; }
  const lam = 0.5 * (lo + hi);
  const fr = runs.front?.front ?? [];
  if (fr.length !== 60) fail('C5', `front: ${fr.length} reads, not 60`);
  let worst = 0.0, at = 0;
  for (const r of fr) {
    if (!r.rowsEqual) fail('C5', `front: at tick ${r.ticks} the 729 rows are not one row`);
    const x = 2.0 * lam * Math.sqrt(r.ticks / 12.0), dv = Math.abs(r.ice - x);
    if (dv > worst) { worst = dv; at = r.ticks; }
    if (!(dv <= 0.5)) fail('C5', `front: at tick ${r.ticks} the ice of a row is ${r.ice.toFixed(4)} composites and Neumann's ${x.toFixed(4)}: ${dv.toFixed(4)} apart, above 0.5`);
  }
  if (Math.abs(lam - 0.236344) > 5e-7) fail('C5', `Neumann's root reads ${lam.toFixed(7)}, not the brief's 0.236344`);
  if (!('C5' in fails)) read('C5', `front: lambda ${lam.toFixed(7)}; at 60 reads, ticks ${fr[0].ticks} to ${fr[fr.length - 1].ticks}, the 729 rows are one row by bits and the ice of a row is within ${worst.toFixed(4)} composites of Neumann's 2 lambda sqrt(n / 12) (the most at tick ${at}; ${fr[fr.length - 1].ice.toFixed(4)} against ${(2.0 * lam * Math.sqrt(fr[fr.length - 1].ticks / 12.0)).toFixed(4)} at the last); the bar is 0.5`);
}

// ---- C6: the refusals ------------------------------------------------------------------------------
{
  const calls = runs.refuse?.calls ?? [];
  if (calls.length !== REFUSE_WANT.length) fail('C6', `refuse: ${calls.length} calls made, not ${REFUSE_WANT.length}`);
  else {
    let refused = 0;
    calls.forEach((c, k) => {
      if (Number(c[0]) !== REFUSE_WANT[k][0] || c[1] !== REFUSE_WANT[k][1]) fail('C6', `refuse: call ${k + 1} returns ${c[0]} with why ${c[1]}, not B11's ${REFUSE_WANT[k][0]} with why ${REFUSE_WANT[k][1]}`);
      if (c[0] === '-1') refused++;
      if (c[2] !== refused) fail('C6', `refuse: after call ${k + 1} c_refusals reads ${c[2]}, not ${refused}`);
    });
    if (refused !== 25) fail('C6', `refuse: ${refused} calls refused, not 25`);
    // the three readings of a cell that is no leaf: 0, and a refusal each
    const s = fresh('refuse, the readings'), { X } = s;
    for (const o of program('refuse')) call(X, o);
    const n = X.c_refusals(), got = [String(X.c_h(12, 9)), X.c_temp(9, 27), X.c_ice(27, 0)];
    if (got[0] !== '0' || got[1] !== 0 || got[2] !== 0 || X.c_refusals() !== n + 3 || X.c_why() !== 7) fail('C6', `refuse: the readings of three cells that are no leaves return ${got.join(', ')} with ${X.c_refusals() - n} refusals and why ${X.c_why()}, not 0, 0, 0 with 3 and why 7`);
    if (!('C6' in fails)) read('C6', 'refuse: 27 calls, 25 refused, every return, c_why and c_refusals as B11 counts them; no refused call of any script changes c_digest; a reading of a cell that is no leaf returns 0 and is counted');
  }
}

// ---- C7: regime --------------------------------------------------------------------------------------
{
  if (T.importCount !== 0) fail('C7', `${T.file}: module declares ${T.importCount} imports`);
  const vt = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', T.path], { encoding: 'utf8' });
  if (vt.error || vt.status !== 0) fail('C7', `${T.file}: wasm-tools validate: ${vt.error ? vt.error.message : 'exit ' + vt.status + ' ' + (vt.stderr || '').trim()}`);
  const pr = spawnSync('wasm-tools', ['print', T.path], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (pr.error || pr.status !== 0) fail('C7', `${T.file}: wasm-tools print: ${pr.error ? pr.error.message : 'exit ' + pr.status}`);
  else {
    const text = pr.stdout;
    const mem = /\(memory \(;0;\)(?: \(export "memory"\))? (\d+) (\d+)\)/.exec(text);
    if (!mem || Number(mem[1]) !== T.PAGES || Number(mem[2]) !== T.PAGES) fail('C7', `${T.file}: memory declared (${mem ? `${mem[1]} ${mem[2]}` : 'unread'}), want (${T.PAGES} ${T.PAGES})`);
    const globals = {};
    for (const m of text.matchAll(/\(global \$(\w+) \(;\d+;\) i32 \(?i32\.const (-?\d+)\)?\)/g)) globals[m[1]] = Number(m[2]) >>> 0;
    for (const [nm, base] of Object.entries(BASES)) {
      if (!(nm in globals)) fail('C7', `${T.file}: no global $${nm}`);
      else if (globals[nm] !== base) fail('C7', `${T.file}: $${nm} is ${hx(globals[nm])}, B1's ${hx(base)}`);
    }
    // a global at or above the fold's end that B1 does not name
    const added = Object.entries(globals).filter(([nm, v]) => v >= FOLD_END && v < T.MEM_END && !(nm in BASES));
    if (added.length) fail('C7', `${T.file}: a global names an address at or above ${hx(FOLD_END)} that B1 does not: ${added.map(([nm, v]) => `${nm} ${hx(v)}`).join(', ')}`);
    // the fold's own bases are the walk module's
    if (existsSync(join(here, 'kernel_s5w.wasm'))) {
      const pw = spawnSync('wasm-tools', ['print', join(here, 'kernel_s5w.wasm')], { encoding: 'utf8', maxBuffer: 1 << 28 });
      const gw = {};
      for (const m of (pw.stdout ?? '').matchAll(/\(global \$(\w+) \(;\d+;\) i32 \(?i32\.const (-?\d+)\)?\)/g)) gw[m[1]] = Number(m[2]) >>> 0;
      const moved = Object.entries(gw).filter(([nm, v]) => globals[nm] !== v).map(([nm, v]) => `${nm} ${hx(v)} there, ${nm in globals ? hx(globals[nm]) : 'absent'} here`);
      if (!Object.keys(gw).length) fail('C7', 'kernel_s5w.wasm: no global read');
      if (moved.length) fail('C7', `${T.file}: a global of the walk module moved: ${moved.join('; ')}`);
    } else fail('C7', 'kernel_s5w.wasm absent');
    // the regions: pairwise disjoint, in order, inside the memory, above the fold's end
    const regs = Object.entries(BASES).map(([nm, base]) => ({ nm, base, end: base + SIZES[nm] })).sort((a, b) => a.base - b.base);
    if (regs[0].base !== FOLD_END) fail('C7', `the first region of the clock starts at ${hx(regs[0].base)}, the fold ends at ${hx(FOLD_END)}`);
    for (let k = 1; k < regs.length; k++) if (regs[k].base < regs[k - 1].end) fail('C7', `${regs[k - 1].nm} [${hx(regs[k - 1].base)}, ${hx(regs[k - 1].end)}) reaches ${regs[k].nm} at ${hx(regs[k].base)}`);
    if (regs[regs.length - 1].end !== CLOCK_END) fail('C7', `the last region ends at ${hx(regs[regs.length - 1].end)}, B1's ${hx(CLOCK_END)}`);
    if (CLOCK_END > T.MEM_END || T.PAGES * 65536 !== T.MEM_END) fail('C7', `${T.PAGES} pages end at ${hx(T.PAGES * 65536)}; the clock's regions end at ${hx(CLOCK_END)}`);
    // every byte of the clock's words that B2 does not name is 0, after a script that uses every word
    const s = fresh('deep, the words'), { X, d } = s;
    for (const o of program('deep')) call(X, o);
    const named = new Uint8Array(4096);
    const name = (a, n) => named.fill(1, a, a + n);
    name(0, 16); name(16, 48); name(64, 16); name(80, 24); name(104, 8); name(112, 16); name(128, 8); name(136, 4); name(144, 24); name(168, 48); name(216, 48);
    for (let L = 2; L <= 26; L++) name(O_ROWS + (ROW_BYTES * (L - 2)), 68);
    let stray = -1;
    for (let a = 0; a < 4096 && stray < 0; a++) if (!named[a] && d.getUint8(CLK + a) !== 0) stray = a;
    if (stray >= 0) fail('C7', `the clock's words: the byte at offset ${stray}, which B2 does not name, is not 0 after deep`);
    if (!('C7' in fails)) read('C7', `${T.file}: imports ${T.importCount}; the validator's flags pass; memory ${T.PAGES} ${T.PAGES}, ${T.PAGES} pages at all ${T.pageReads} reads; the six bases are B1's, ${hx(BASES.CLK5)} to ${hx(CLOCK_END)}, in order, disjoint, above the fold's end and inside the memory; every global of the walk module is where the walk module has it; no byte of the clock's words outside B2's is set`);
  }
}

// ---- C8: cost ----------------------------------------------------------------------------------------
let c8Line = '';
if (!NO_COST) {
  const TURNS = 5, BAR = 97.4;
  const node = (extra) => spawnSync(process.execPath, [join(here, 'step_time5t.mjs'), T.path, ...extra], { cwd: here, encoding: 'utf8' });
  const cargo = (extra) => spawnSync('cargo', ['run', '-q', '--release', '-p', 'holon-kernel-ref', '--example', 'step_time5t', '--', ...extra], { cwd: join(here, '..'), encoding: 'utf8' });
  const take = (r, what) => {
    const m = /tick_us=([0-9.]+)/.exec(r.stdout ?? '');
    if (!m) { fail('C8', `${what}: no tick_us (${(r.stderr ?? '').trim().slice(0, 200)})`); return null; }
    return Number(m[1]);
  };
  const kern = { 1: [], 2: [], 3: [] }, ref = { 1: [], 2: [], 3: [] };
  for (let t = 0; t < TURNS; t++) {
    for (const p of [2, 1, 3]) {
      const a = take(node(['--p', String(p)]), `step_time5t.mjs --p ${p}`), b = take(cargo(['--p', String(p)]), `the referee's step_time5t --p ${p}`);
      if (a !== null) kern[p].push(a);
      if (b !== null) ref[p].push(b);
    }
  }
  if (kern[2].length === TURNS && ref[2].length === TURNS) {
    const mk = med(kern[2]), mr = med(ref[2]);
    if (!(mk <= BAR)) fail('C8', `live(2): the module's median is ${mk.toFixed(3)} us a tick, above ${BAR}`);
    const show = (p) => `live(${p}): the module ${kern[p].map((x) => x.toFixed(3)).join(', ')} us a tick, median ${med(kern[p]).toFixed(3)} (${((med(kern[p]) * 1000) / (27 ** p)).toFixed(2)} ns a composite of the view); the referee ${ref[p].map((x) => x.toFixed(3)).join(', ')}, median ${med(ref[p]).toFixed(3)}; the referee's over the module's ${(med(ref[p]) / med(kern[p])).toFixed(2)}`;
    read('C8', `${show(2)}; the bar is ${BAR} us, one tick's own time at level 11: ${(BAR / mk).toFixed(2)} times faster than the water it reads`);
    read('C8', `reported: ${show(1)}`);
    read('C8', `reported: ${show(3)}`);
    void mr;
  }
}
{
  let line = `C8 report: ${T.file} ${T.bytes.length} bytes, ${T.bytes.length - 73587} over kernel_s5w.wasm's 73,587`;
  if (NO_COST) line += '; ticks not timed (--no-cost)';
  line += `; scripts ms: ${Object.entries(ms).map(([nm, t]) => `${nm} ${t.toFixed(0)}`).join(', ')}`;
  c8Line = line;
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
if (NO_COST) console.log('C8: not read (--no-cost)');
console.log(c8Line);
console.log(`S5t kernel tests: ${pass}/${GATES.length}${NO_COST ? ' (C8 not read)' : ''}`);
process.exit(pass === GATES.length ? 0 : 1);
