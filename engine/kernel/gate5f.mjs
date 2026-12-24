// The S5f tests (briefs/FLOW.md, brief 4, section 5): the flow, on the flow module.
// usage: node gate5f.mjs [path/to/kernel_s5f.wasm] [--no-cost] [--no-phases] [--first] [--older-from dir]
//   reads ./pins5f.json, ./pins5f.sha256, ./pins5p.sha256 and ./sheet5.bin; the scripts, the refusals and the
//   scenes' readings are ./scripts5f.mjs, ./refuse5f.mjs, ./scenes5f.mjs and ./checks5f.mjs;
//   for F2 it reads the five older modules and their fragments (from dir when --older-from is given: a planted
//   fault's copies) and runs ./gate5p.mjs --no-cost on the flow module (--no-phases leaves that run out: the
//   planted faults' runs); for F14 it runs ./step_time5f.mjs in three processes at once, three of B16's nine
//   scripts in each (--no-cost leaves F14 unread: the planted faults but one, and CI). --first stops at the first
//   red test (a quick reading of a planted fault).
// F is kernel_s5f.wasm (1,179 pages): src_s5f/00_memory.wat, the six fragments of the phases module and
// src_s5f/9f_flow5.wat.
// F0 is the referee's (cargo test --release -p holon-kernel-ref --test kernel5f_ref) and is read before this file.
// F1 bits, F2 nothing moved, F3 the ledgers, F4 rest, F5 waves, F6 freeze and melt, F7 boil, F8 the triple point,
// F9 dense ices and one fluid, F10 the pump, F11 kept and clean, F12 the refusals, F13 regime and F14 cost run here.
// A fresh module instance, with the sheet booted, before every script. A script that traps is read no further
// and F1 is red. The records, the chain, the state hash, the ledgers' sums and the bars are this file's own
// arithmetic on the module's memory and its readings.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawnSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { SCRIPTS, SHORT, SCENES, run } from './scripts5f.mjs';
import { refuse } from './refuse5f.mjs';
import { xCentre } from './scenes5f.mjs';
import { CHECKS } from './checks5f.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const oi = args.indexOf('--older-from');
const paths = args.filter((a, i) => !a.startsWith('--') && !(oi >= 0 && i === oi + 1));
const OLDER = oi >= 0 ? resolve(args[oi + 1]) : here;
const NO_COST = args.includes('--no-cost'), NO_PHASES = args.includes('--no-phases'), FIRST = args.includes('--first');
const readJson = (name) => (existsSync(join(here, name)) ? JSON.parse(readFileSync(join(here, name), 'utf8')) : null);
const pins = readJson('pins5f.json');

const GATES = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', 'F13', 'F14'].filter((g) => !(g === 'F14' && NO_COST));
const NAMES = { F1: 'bits', F2: 'nothing moved', F3: 'the ledgers', F4: 'rest', F5: 'waves', F6: 'freeze and melt', F7: 'boil', F8: 'the triple point', F9: 'dense ices, one fluid', F10: 'the pump', F11: 'kept and clean', F12: 'the refusals', F13: 'regime', F14: 'cost' };
const SCENE_GATE = { rest9: 'F4', wave9: 'F5', wave15: 'F5', freeze9: 'F6', boil9: 'F7', triple9: 'F8', ice6_9: 'F9', ice7_9: 'F9', sc9: 'F9', pump: 'F10' };
const TAIL = NO_COST ? ' (F14 not read)' : '';
const fails = {};
const fail = (g, msg) => {
  (fails[g] ??= []).push(msg);
  if (FIRST) { console.log(`${g} ${NAMES[g]}: FAIL (${msg})`); console.log(`S5f kernel tests: red at ${g}, read no further (--first)`); process.exit(1); }
};
const reads = {};
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
function bail(msg) {
  console.log(`gate5f: ${msg}`);
  console.log(`S5f kernel tests: 0/${GATES.length}${TAIL}`);
  process.exit(1);
}
if (!pins) bail('pins5f.json absent (cargo run --release -p holon-kernel-ref --example pin5f writes it)');

// ---- helpers (gate5p.mjs's) -----------------------------------------------------------------------
const u64 = (v) => BigInt.asUintN(64, BigInt(v));
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const fb = new DataView(new ArrayBuffer(8));
const f64bits = (x) => { fb.setFloat64(0, x); return fb.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));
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
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const s128 = (lo, hi) => ((BigInt.asIntN(64, hi) << 64n) + BigInt.asUintN(64, lo)).toString();
const w128 = (x) => BigInt.asIntN(128, x);

// ---- the module's map (B1, B2) -----------------------------------------------------------------------
const PAGES = 1179, MEM_END = PAGES * 65536, PH5 = 0x23B0000, PH5_END = PH5 + 4096, FW = 0x4110000, A0 = 0x4120000, STRIDE = 0x28000;
const ORDER = ['M', 'E', 'PX', 'PY', 'PZ', 'UX', 'UY', 'UZ', 'FMX', 'FMY', 'FMZ', 'FEX', 'FEY', 'FEZ', 'DPX', 'DPY', 'DPZ', 'WVX', 'WVY', 'WVZ', 'CRX', 'CRY', 'CRZ', 'TH', 'P', 'PT', 'PL', 'Q', 'T', 'VS', 'PHI', 'VW', 'KS', 'FL', 'FI', 'FV', 'XV', 'XI', 'XL', 'VL', 'UL', 'XH', 'VH', 'UH', 'ML', 'MH', 'KC', 'CC', 'HH', 'HQ', 'IX', 'IY', 'IZ'];
const BASE = Object.fromEntries(ORDER.map((n, i) => [n, A0 + i * STRIDE]));
Object.assign(BASE, { ELV: 0x4968000, ELP: 0x497C000, ST: 0x4990000, ST0: 0x4995000, SET: 0x499A000, ICE: 0x499F000, LPH: 0x49A4000 });
const SIZE = Object.fromEntries(ORDER.map((n) => [n, STRIDE]));
Object.assign(SIZE, { ELV: 0x14000, ELP: 0x14000, ST: 0x5000, ST0: 0x5000, SET: 0x5000, ICE: 0x5000, LPH: 0x5000 });
const KEPT_C = ['P', 'PT', 'PL', 'Q', 'T', 'VS', 'PHI', 'VW', 'KS', 'FL', 'FI', 'FV', 'XV', 'XI', 'XL', 'VL', 'UL', 'XH', 'VH', 'UH', 'ML', 'MH'];
const KEPT_BYTES = ['ST', 'SET', 'ICE', 'LPH'];
const WORDS_NAMED = 1587;  // 1560 + 27: the pool's column of states ends the words B2 names
const ELEMENTS = 31098;    // what p_boot returns for the sheet (brief 3)
const ACC = pins.accounts;
const CALLS = ['f_begin', 'f_guard', 'f_pool', 'f_settle', 'f_heat', 'f_face', 'f_lid', 'f_push', 'f_pull', 'f_medium', 'f_ticks', 'f_tick'];
const EXPORTS = ['f_begin', 'f_pool', 'f_settle', 'f_tick', 'f_ticks', 'f_medium', 'f_pull', 'f_push', 'f_face', 'f_heat', 'f_lid', 'f_guard', 'f_dt', 'f_time', 'f_count', 'f_acc', 'f_book', 'f_digest', 'f_refusals', 'f_why', 'f_base'];

const P = { path: paths[0] ?? join(here, 'kernel_s5f.wasm') };
if (!existsSync(P.path)) bail(`${P.path} absent`);
P.file = P.path.split('/').pop();
P.bytes = readFileSync(P.path);
try { P.mod = new WebAssembly.Module(P.bytes); } catch (e) { bail(`${P.file} is not a module: ${String(e.message).slice(0, 200)}`); }
const sheetPath = join(here, 'sheet5.bin');
if (!existsSync(sheetPath)) bail('sheet5.bin absent');
const sheet = readFileSync(sheetPath);
if (sheet.length !== pins.sheet.bytes || sha256(sheet) !== pins.sheet.sha256) bail(`sheet5.bin is not the sheet the pins were written on (${pins.sheet.sha256})`);

function fresh(boot) {
  const X = new WebAssembly.Instance(P.mod, {}).exports;
  const buf = X.memory.buffer, m = { X, buf, u8: new Uint8Array(buf), d: new DataView(buf) };
  m.boot = () => { m.u8.set(sheet, X.p_base()); const n = X.p_boot(sheet.length); if (n !== ELEMENTS) throw new Error(`the sheet's boot gave ${n}, not ${ELEMENTS}`); m.below = Buffer.from(m.u8.subarray(0, FW)); };
  if (boot) m.boot();
  return m;
}
function dims(m) {
  const d = m.d, nx = d.getInt32(FW + 12, true), ny = d.getInt32(FW + 16, true), nz = d.getInt32(FW + 20, true);
  return { laid: d.getInt32(FW, true) === 1, nx, ny, nz, nc: nx * ny * nz, nf: [(nx + 1) * ny * nz, nx * (ny + 1) * nz, nx * ny * (nz + 1)] };
}
// how many entries of a kept array the box has
function extent(name, D) {
  if (name === 'PX' || name === 'UX') return D.nf[0];
  if (name === 'PY' || name === 'UY') return D.nf[1];
  if (name === 'PZ' || name === 'UZ') return D.nf[2];
  return D.nc;
}
const KEPT = ['M', 'E', 'PX', 'PY', 'PZ', 'UX', 'UY', 'UZ', ...KEPT_C, 'ELV', 'ELP', ...KEPT_BYTES];
const widthOf = (name) => (KEPT_BYTES.includes(name) ? 1 : (name === 'ELV' || name === 'ELP' ? 4 : 8));
function stateHash(m) {
  const D = dims(m);
  if (!D.laid) return '0x0000000000000000';
  const h = fnvNew();
  for (const name of KEPT) fnvFeed(h, m.u8.subarray(BASE[name], BASE[name] + extent(name, D) * widthOf(name)));
  return fnvHexOf(h);
}
function record(m, label, chain) {
  const X = m.X, r = [label, hex64(X.f_digest()), f64hex(X.f_time()), [], [], [], stateHash(m)];
  for (let i = 0; i < 5; i++) r[3].push(X.f_count(i).toString());
  for (let i = 0; i < 33; i++) r[4].push(s128(X.f_acc(i, 0), X.f_acc(i, 1)));
  for (let i = 0; i < 5; i++) r[5].push(s128(X.f_book(i, 0), X.f_book(i, 1)));
  if (chain) r.push(fnvHexOf(chain));
  return r;
}
const FIELDS = pins.record_fields ?? ['label', 'digest', 'time', 'counts', 'accounts', 'ledgers', 'state', 'chain'];
function compareRecords(name, got, want) {
  for (let i = 0; i < Math.max(got.length, want.length); i++) {
    const a = got[i], b = want[i];
    if (!a || !b) { fail('F1', `${name}: record ${i} is ${a ? 'one the pins do not have' : 'missing'}`); return false; }
    for (let f = 0; f < b.length; f++) if (JSON.stringify(a[f]) !== JSON.stringify(b[f])) {
      let detail;
      if (Array.isArray(b[f])) { const j = b[f].findIndex((x, q) => x !== a[f][q]); detail = `[${j}${f === 4 ? ' ' + ACC[j] : ''}] ${a[f][j]} for ${b[f][j]}`; } else detail = `${a[f]} for ${b[f]}`;
      fail('F1', `${name}: record ${i} (${b[0]}): ${FIELDS[f] ?? 'field ' + f} ${detail}`);
      return false;
    }
  }
  return true;
}

// ---- F3: the five ledgers, summed here from the stores, the accounts and the bases in memory (B12) ------------
let ledgerReads = 0, ledgerCalls = 0, afterRead = 0;
const sceneRead = {};
function ledgers(m, name, where) {
  const D = dims(m);
  if (!D.laid) return;
  const sum = (arr, n) => { const v = new BigInt64Array(m.buf, BASE[arr], n); let s = 0n; for (let i = 0; i < n; i++) s += v[i]; return s; };
  const d = m.d, at = FW + 520, acc = (i) => (d.getBigInt64(at + 16 * i + 8, true) << 64n) + d.getBigUint64(at + 16 * i, true);
  const base = (i) => (d.getBigInt64(FW + 1048 + 16 * i + 8, true) << 64n) + d.getBigUint64(FW + 1048 + 16 * i, true);
  const A = Object.fromEntries(ACC.map((nm, i) => [nm, acc(i)]));
  let full = 0n; for (let c = 0; c < D.nc; c++) if (m.u8[BASE.ST + c] === 2) full++;
  const qv = d.getBigInt64(FW + 184, true);
  const L = [
    sum('M', D.nc) + A.outM + A.lostM - base(0),
    sum('E', D.nc) + qv * full - base(1) - (A.flow + A.ext + A.vdp + A.guard + A.face0 + A.face1 + A.face2 + A.face3 + A.face4 + A.face5 - A.lid - A.outE - A.lostE + A.dampE),
    sum('PX', D.nf[0]) - base(2) - (A.gp0 + A.pw0 - A.pw1 - A.aw0 - A.tp0),
    sum('PY', D.nf[1]) - base(3) - (A.gp1 + A.pw2 - A.pw3 - A.aw1 - A.tp1),
    sum('PZ', D.nf[2]) - base(4) - (A.gp2 + A.pw4 - A.pw5 - A.aw2 - A.tp2 - A.dp),
  ].map(w128);
  ledgerReads++;
  for (let i = 0; i < 5; i++) {
    const book = (BigInt.asIntN(64, m.X.f_book(i, 1)) << 64n) + BigInt.asUintN(64, m.X.f_book(i, 0));
    if (L[i] !== 0n) fail('F3', `${name}, ${where}: ledger ${i} summed here is ${L[i]}`);
    if (book !== L[i]) fail('F3', `${name}, ${where}: f_book(${i}) reads ${book}, the sum here is ${L[i]}`);
  }
}

// ---- F2, after a script's last call ----------------------------------------------------------------------------
function afterChecks(m, name) {
  const u8 = m.u8;
  if (!m.below) { fail('F2', `${name}: no boot took the sheet`); return; }
  afterRead++;
  if (Buffer.compare(Buffer.from(m.buf, 0, PH5), m.below.subarray(0, PH5)) !== 0 || Buffer.compare(Buffer.from(m.buf, PH5_END, FW - PH5_END), m.below.subarray(PH5_END, FW)) !== 0) {
    let i = 0; while (i < FW && ((i >= PH5 && i < PH5_END) || u8[i] === m.below[i])) i++;
    fail('F2', `${name}: the byte at ${hx(i)}, below the flow's words and not in the reader's, is not what it was after the boot`);
  }
  for (let i = WORDS_NAMED; i < 65536; i++) if (u8[FW + i] !== 0) { fail('F2', `${name}: the byte at offset ${i} of the flow's words, which B2 does not name, is ${u8[FW + i]}`); break; }
  const D = dims(m);
  for (const nm of KEPT) {
    const from = D.laid ? extent(nm, D) * widthOf(nm) : 0;
    for (let i = from; i < SIZE[nm]; i++) if (u8[BASE[nm] + i] !== 0) { fail('F2', `${name}: ${nm}, a kept array, holds ${u8[BASE[nm] + i]} at byte ${i}, past the box's ${from}`); break; }
  }
}

// ---- a script on the module ------------------------------------------------------------------------------------
const b4 = new Uint8Array(4), b8 = new Uint8Array(8), v4 = new DataView(b4.buffer), v8 = new DataView(b8.buffer);
function feedCall(chain, X, r, kind) {
  if (kind === 'f') { v8.setFloat64(0, r, true); fnvFeed(chain, b8); } else if (kind === 'l') { v8.setBigInt64(0, r, true); fnvFeed(chain, b8); } else { v4.setInt32(0, r, true); fnvFeed(chain, b4); }
  v4.setInt32(0, X.f_why(), true); fnvFeed(chain, b4);
  v4.setInt32(0, X.f_refusals(), true); fnvFeed(chain, b4);
  v8.setBigInt64(0, X.f_digest(), true); fnvFeed(chain, b8);
}
function view(m, copy) {
  const D = dims(m), d = m.d, V = { nx: D.nx, ny: D.ny, nz: D.nz, dx: d.getFloat64(FW + 48, true), dz: d.getFloat64(FW + 64, true) };
  const I = (nm, n) => new BigInt64Array(m.buf, BASE[nm], n), F = (nm) => new Float64Array(m.buf, BASE[nm], D.nc), B = (nm) => new Uint8Array(m.buf, BASE[nm], D.nc);
  Object.assign(V, { M: I('M', D.nc), PX: I('PX', D.nf[0]), PY: I('PY', D.nf[1]), PZ: I('PZ', D.nf[2]), T: F('T'), PT: F('PT'), XI: F('XI'), XV: F('XV'), XL: F('XL'), ST: B('ST'), ICE: B('ICE') });
  if (copy) for (const k of ['M', 'PX', 'PY', 'PZ', 'T', 'PT', 'XI', 'XV', 'XL', 'ST', 'ICE']) V[k] = V[k].slice();
  return V;
}
const ms = {};
let scriptsEqual = 0, recordsEqual = 0, callsMade = 0, checksGreen = 0, checksRead = 0;
function play(name) {
  const pin = pins.scripts.find((s) => s.name === name);
  if (!pin) { fail('F1', `${name}: the pins hold no such script`); return; }
  const t0 = performance.now();
  const chained = SHORT.includes(name), scene = SCENES.includes(name), wave = name.startsWith('wave');
  let m;
  try { m = fresh(true); } catch (e) { fail('F1', `${name}: ${String(e.message).slice(0, 200)}`); return; }
  const X = m.X, chain = chained ? fnvNew() : null, recs = [], snaps = [], series = [];
  let calls = 0;
  const K = { f_time: () => X.f_time(), f_why: () => X.f_why() };
  for (const c of CALLS) K[c] = (...a) => {
    const r = X[c](...a);
    calls++;
    if (chain) { feedCall(chain, X, r, 'i'); ledgers(m, name, `call ${calls}, ${c}`); ledgerCalls++; }
    return r;
  };
  const snapshot = (label) => {
    const acc = {}; ACC.forEach((nm, i) => { acc[nm] = (BigInt.asIntN(64, X.f_acc(i, 1)) << 64n) + BigInt.asUintN(64, X.f_acc(i, 0)); });
    return { label, time: X.f_time(), ticks: Number(X.f_count(0)), pamb: m.d.getFloat64(FW + 72, true), V: view(m, true), acc, counts: [0, 1, 2, 3, 4].map((i) => Number(X.f_count(i))) };
  };
  try {
    run(K, SCRIPTS[name], (label) => { recs.push(record(m, label, chain)); if (scene) { ledgers(m, name, `record ${label}`); snaps.push(snapshot(label)); } },
      wave ? () => { series.push([X.f_time(), xCentre(view(m, false))]); } : null);
  } catch (e) { fail('F1', `${name}: ${String(e.message).slice(0, 200)} after ${calls} calls`); return; }
  if (compareRecords(name, recs, pin.records)) {
    if (calls !== pin.calls) fail('F1', `${name}: ${calls} calls, the pins count ${pin.calls}`); else { scriptsEqual++; recordsEqual += recs.length; callsMade += calls; }
  }
  afterChecks(m, name);
  if (scene) {
    const env = { dx: m.d.getFloat64(FW + 48, true), dz: m.d.getFloat64(FW + 64, true) };
    let out;
    try { out = CHECKS[name](snaps, series, env); } catch (e) { fail(SCENE_GATE[name], `${name}: its readings cannot be taken: ${String(e.message).slice(0, 200)}`); out = []; }
    sceneRead[name] = out.length;
    for (const [what, ok, got] of out) {
      const g = (what === 'all the water kept' || what === 'a clean run') ? 'F11' : SCENE_GATE[name];
      checksRead++;
      if (ok) checksGreen++; else fail(g, `${name}: ${what}: ${got}`);
      read(g, `${name}: ${what}: ${got}`);
    }
  }
  ms[name] = performance.now() - t0;
}

// ---- F13: regime (read first: it is the cheapest) ----------------------------------------------------------------
{
  const imports = WebAssembly.Module.imports(P.mod);
  if (imports.length) fail('F13', `${P.file} imports ${imports.length} names`);
  const vt = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', P.path], { encoding: 'utf8' });
  if (vt.status !== 0) fail('F13', `wasm-tools validate, with the four features off: ${String(vt.stderr || vt.error || '').trim().slice(0, 200)}`);
  const pr = spawnSync('wasm-tools', ['print', P.path], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (pr.status !== 0) fail('F13', 'wasm-tools print fails');
  else {
    const mem = /\(memory \(;0;\) (\d+) (\d+)\)/.exec(pr.stdout);
    if (!mem || +mem[1] !== PAGES || +mem[2] !== PAGES) fail('F13', `memory ${mem ? mem[1] + ' ' + mem[2] : 'not found'}, want ${PAGES} ${PAGES}`);
    const globals = {};
    for (const g of pr.stdout.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)) globals[g[1]] = Number(g[2]) >>> 0;
    const want = { FW5: FW }; for (const nm of Object.keys(BASE)) want['a' + nm] = BASE[nm];
    for (const [nm, v] of Object.entries(want)) if (globals[nm] !== v) fail('F13', `the base ${nm} is ${nm in globals ? hx(globals[nm]) : 'absent'}, B1 has ${hx(v)}`);
    const added = Object.entries(globals).filter(([nm, v]) => v >= FW && v < MEM_END && !(nm in want));
    if (added.length) fail('F13', `a global names an address in the flow's pages that B1 does not: ${added.map(([nm, v]) => `${nm} ${hx(v)}`).join(', ')}`);
  }
  const regions = [['FW5', FW, 65536], ...Object.keys(BASE).map((nm) => ['a' + nm, BASE[nm], SIZE[nm]])].sort((a, b) => a[1] - b[1]);
  for (let i = 0; i < regions.length; i++) {
    const [nm, at, n] = regions[i];
    if (at < FW || at + n > MEM_END) fail('F13', `${nm} at ${hx(at)} with ${n} bytes is not inside the flow's pages`);
    if (i > 0 && regions[i - 1][1] + regions[i - 1][2] > at) fail('F13', `${regions[i - 1][0]} and ${nm} overlap`);
  }
  const phasesPath = join(OLDER, 'kernel_s5p.wasm');
  const have = WebAssembly.Module.exports(P.mod).map((e) => e.name);
  if (existsSync(phasesPath)) {
    const older = WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(phasesPath))).map((e) => e.name);
    const want = [...older, ...EXPORTS];
    const missing = want.filter((n) => !have.includes(n)), extra = have.filter((n) => !want.includes(n));
    if (missing.length || extra.length || have.length !== want.length) fail('F13', `the exports are not the phases' ${older.length} and section 1's ${EXPORTS.length}: missing ${missing.join(' ') || 'none'}, more ${extra.join(' ') || 'none'}`);
    else if (!('F13' in fails)) read('F13', `no imports; the validator passes with relaxed-simd, bulk-memory, threads and reference-types off; memory ${PAGES} ${PAGES}; the ${Object.keys(BASE).length + 1} bases are B1's, their regions disjoint and inside the memory; ${have.length} exports, the phases' ${older.length} and section 1's ${EXPORTS.length}`);
  } else fail('F13', 'kernel_s5p.wasm absent');
  try { const m = fresh(false); if (m.buf.byteLength !== MEM_END) fail('F13', `the memory holds ${m.buf.byteLength} bytes`); if (m.X.f_base() !== FW) fail('F13', `f_base reads ${hx(m.X.f_base())}`); } catch (e) { fail('F13', `the module does not start: ${String(e.message).slice(0, 200)}`); }
}

// ---- F2 (1): the older modules and the fragments are the committed bytes ------------------------------------------
{
  const listPath = join(here, 'pins5f.sha256'), olderList = join(here, 'pins5p.sha256');
  const rowsOf = (p) => Object.fromEntries(readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => { const [h, f] = l.trim().split(/\s+/); return [f, h]; }));
  const want = ['kernel_s5.wasm', 'kernel_s5m.wasm', 'kernel_s5w.wasm', 'kernel_s5t.wasm', 'kernel_s5p.wasm', 'src_s5/00_memory.wat', 'src_s5/99_water5.wat', 'src_s5/9a_table5.wat', 'src_s5/9b_table5b.wat', 'src_s5m/00_memory.wat', 'src_s5w/00_memory.wat', 'src_s5w/9c_walk5.wat', 'src_s5t/00_memory.wat', 'src_s5t/9d_clock5.wat', 'src_s5p/00_memory.wat', 'src_s5p/9e_phase5.wat'];
  if (!existsSync(listPath)) fail('F2', 'pins5f.sha256 absent');
  else {
    const listed = rowsOf(listPath), older = existsSync(olderList) ? rowsOf(olderList) : {};
    let n = 0, same = 0;
    for (const f of want) {
      if (!(f in listed)) { fail('F2', `pins5f.sha256 does not list ${f}`); continue; }
      if (f in older) { if (older[f] !== listed[f]) fail('F2', `${f}: pins5f.sha256 lists ${listed[f]}, pins5p.sha256 ${older[f]}`); else same++; }
      if (!existsSync(join(OLDER, f))) { fail('F2', `${f} absent`); continue; }
      const h = sha256(readFileSync(join(OLDER, f)));
      if (h !== listed[f]) fail('F2', `${f}: sha256 ${h}, not ${listed[f]}`); else n++;
    }
    if (n === want.length) read('F2', `the five older modules and the eleven fragments they are built from are the bytes pins5f.sha256 lists; ${same} of the sixteen are listed in pins5p.sha256 too, with the same sha256`);
  }
}

// ---- the short scripts: F1, F2, F3 ----------------------------------------------------------------------------------
for (const name of SHORT) play(name);

// ---- refuse: F1, F2, F3, F12 -------------------------------------------------------------------------------------------
{
  const name = 'refuse', pin = pins.scripts.find((s) => s.name === name), t0 = performance.now();
  const SIG = { f_begin: 'iiiddddd', f_pool: 'dd', f_settle: 'id', f_tick: 'd', f_ticks: 'i', f_medium: 'd', f_pull: 'd', f_push: 'dd', f_face: 'iid', f_heat: 'd', f_lid: 'i', f_guard: 'dd', f_dt: '', f_time: '', f_digest: '', f_count: 'i' };
  const RET = { f_dt: 'f', f_time: 'f', f_digest: 'l', f_count: 'l' };
  try {
    const m = fresh(false), X = m.X, u8 = m.u8, chain = fnvNew(), answers = [], recs = [];
    let held = 0, calls = 0;
    const K = { f_why: () => X.f_why(), f_refusals: () => X.f_refusals() };
    for (const nm of Object.keys(SIG)) K[nm] = (...a) => {
      const laid = m.d.getInt32(FW, true) === 1;
      const before = laid ? Buffer.from(u8.subarray(FW, MEM_END)) : null, dig = laid ? X.f_digest() : 0n;
      const r = X[nm](...a), k = RET[nm] || 'i';
      calls++;
      feedCall(chain, X, r, k);
      const text = `${nm}(${a.map((x, i) => (SIG[nm][i] === 'i' ? String(x) : f64bits(x).toString(16).padStart(16, '0'))).join(',')})`;
      answers.push([text, k === 'i' ? r : (k === 'f' ? f64hex(r) : r.toString()), X.f_why(), X.f_refusals()]);
      if (laid && k === 'i' && r === -2) {
        // F12: a call refused with a state held moves nothing but frefusals, fwhy and the pool's column
        held++;
        if (X.f_digest() !== dig) fail('F12', `${text}, refused, moved the digest`);
        for (let i = 0; i < 65536; i++) if (!(i >= 4 && i < 12) && !(i >= 1128 && i < WORDS_NAMED) && u8[FW + i] !== before[i]) { fail('F12', `${text}, refused, changed the byte at offset ${i} of the flow's words`); break; }
        for (const arr of KEPT) { const at = BASE[arr] - FW; if (Buffer.compare(Buffer.from(m.buf, BASE[arr], SIZE[arr]), before.subarray(at, at + SIZE[arr])) !== 0) { fail('F12', `${text}, refused, changed the kept array ${arr}`); break; } }
      }
      ledgers(m, name, `call ${calls}, ${text}`);
      return r;
    };
    const out = refuse(K, () => m.boot(), (label) => recs.push(record(m, label, chain)));
    let ok = compareRecords(name, recs, pin.records);
    for (let i = 0; i < Math.max(pin.answers.length, answers.length) && ok; i++) if (JSON.stringify(pin.answers[i]) !== JSON.stringify(answers[i])) { fail('F1', `refuse: answer ${i + 1} is ${JSON.stringify(answers[i])}, the pins have ${JSON.stringify(pin.answers[i])}`); ok = false; }
    if (ok && calls !== pin.calls) { fail('F1', `refuse: ${calls} calls, the pins count ${pin.calls}`); ok = false; }
    if (ok) { scriptsEqual++; recordsEqual += recs.length; callsMade += calls; }
    let wrong = 0, refused = 0;
    for (const o of out) { if (o.want[0] === -2) refused++; if (String(o.ret) !== String(o.want[0]) || o.why !== o.want[1]) { wrong++; fail('F12', `${o.name}(${o.args}) returns ${o.ret} with fwhy ${o.why}; B13 has ${o.want[0]} and ${o.want[1]}`); } }
    if (X.f_refusals() !== refused) fail('F12', `frefusals reads ${X.f_refusals()} after ${refused} refusals`);
    if (held !== 31) fail('F12', `${held} calls were refused with a state held, not the thirty and the tall box's pool`);
    afterChecks(m, name);
    if (!('F12' in fails)) read('F12', `refuse: ${out.length} calls, ${refused} refused, each with B13's return and code; the ${held} refused with a state held (the tall box's pool among them) leave the digest, the 36 kept arrays and every word of the flow but frefusals, fwhy and the pool's column as they were`);
  } catch (e) { fail('F1', `refuse: ${String(e.message).slice(0, 200)}`); fail('F12', 'refuse was not read to its end'); }
  ms.refuse = performance.now() - t0;
}

// ---- the scenes: F1, F2, F3, F4 to F11 ----------------------------------------------------------------------------------
for (const name of SCENES) play(name);

const total = pins.scripts.length, totalRecords = pins.scripts.reduce((a, s) => a + s.records.length, 0), totalCalls = pins.scripts.reduce((a, s) => a + s.calls, 0);
if (scriptsEqual !== total && !('F1' in fails)) fail('F1', `${scriptsEqual} scripts were read, the pins hold ${total}`);
if (!('F1' in fails)) read('F1', `${P.file} gives the referee's record in full at each of the ${recordsEqual} records of the ${scriptsEqual} scripts (${callsMade} calls), the chain at every record of the ${SHORT.length} short scripts and of refuse, and refuse's ${pins.scripts.find((s) => s.name === 'refuse').answers.length} answers`);
if (recordsEqual !== totalRecords || callsMade !== totalCalls) { if (!('F1' in fails)) fail('F1', `${recordsEqual} records and ${callsMade} calls were read; the pins hold ${totalRecords} and ${totalCalls}`); }
const shortCalls = pins.scripts.filter((s) => SHORT.includes(s.name)).reduce((a, s) => a + s.calls, 0);
if (ledgerCalls !== shortCalls) fail('F3', `the ledgers were summed after ${ledgerCalls} calls of the short scripts; the pins count ${shortCalls}`);
if (afterRead !== total) fail('F2', `the memory was read after the last call of ${afterRead} scripts, not ${total}`);
for (const name of SCENES) {
  if (!sceneRead[name]) { fail(SCENE_GATE[name], `${name}: no reading was taken`); fail('F11', `${name}: no reading was taken`); }
}
if (!('F3' in fails)) read('F3', `the five ledgers summed here from memory are each 0, and f_book reads the same, at ${ledgerReads} readings: after each of the ${ledgerCalls} calls of the ${SHORT.length} short scripts, after every call of refuse with a box laid, and at every record of the ${SCENES.length} scenes`);
read('F11', `${checksGreen} of the scenes' ${checksRead} readings are green`);

// ---- F2 (2): the phases' gate on the flow module ---------------------------------------------------------------------------
if (!NO_PHASES) {
  const t0 = performance.now();
  const r = spawnSync(process.execPath, [join(here, 'gate5p.mjs'), P.path, '--no-cost'], { cwd: here, encoding: 'utf8', maxBuffer: 1 << 26 });
  const lines = String(r.stdout || '').split('\n'), green = [];
  for (const g of ['P1', 'P2', 'P3', 'P4', 'P5', 'P6']) {
    const line = lines.find((l) => l.startsWith(`${g} `)) ?? '';
    if (/: PASS$/.test(line)) green.push(g); else fail('F2', `gate5p.mjs on ${P.file}: ${line.slice(0, 300) || `${g} unread`}`);
  }
  if (green.length === 6) read('F2', `gate5p.mjs --no-cost on ${P.file}, with no box laid: P1 to P6 green (${((performance.now() - t0) / 1000).toFixed(0)} s); its P7 reads 1041 pages for this module's ${PAGES} and is not this module's`);
} else read('F2', 'gate5p.mjs on the flow module: not run (--no-phases)');
if (!('F2' in fails)) read('F2', `in each of the ${total} scripts the memory below ${hx(FW)} is, after the last call, what it was after the boot but for the reader's words at ${hx(PH5)}; no byte of the flow's words past offset ${WORDS_NAMED} is set; no entry of a kept array past the box's is set`);

// ---- F14: cost ----------------------------------------------------------------------------------------------------------------
let costLine = `F14 report: ${P.file} ${P.bytes.length} bytes; scripts ms: ${Object.entries(ms).map(([nm, t]) => `${nm} ${t.toFixed(0)}`).join(', ')}`;
if (!NO_COST) {
  // B16: three processes at once, three scripts in each, the host's seconds a process's own processor time
  const GROUPS = [['ice7_9', 'rest9', 'wave9'], ['freeze9', 'boil9', 'sc9'], ['ice6_9', 'triple9', 'thaw']];
  const t0 = performance.now();
  const outs = await Promise.all(GROUPS.map((g) => new Promise((done) => {
    const c = spawn(process.execPath, [join(here, 'step_time5f.mjs'), P.path, '--only', g.join(',')], { cwd: here, stdio: ['ignore', 'pipe', 'ignore'] });
    let out = '';
    c.stdout.on('data', (b) => { out += b; });
    c.on('close', () => done(out));
  })));
  const lines = outs.join('\n').split('\n');
  const rows = lines.filter((l) => l.startsWith('cost ')).map((l) => Object.fromEntries(l.slice(5).split(' ').map((kv) => kv.split('='))));
  const verdict = [];
  for (const nm of GROUPS.flat()) {
    const row = rows.find((x) => x.name === nm);
    if (!row) { fail('F14', `${nm}: step_time5f.mjs gives no reading`); verdict.push(`${nm}=unread`); continue; }
    const ratio = Number(row.ratio), worst = Number(row.worst_window);
    const under = ratio <= 1 && worst <= 1;
    verdict.push(`${nm}=${under ? 'under' : 'over'}`);
    if (!under) fail('F14', `${nm}: ${ratio.toFixed(3)} of the water's time over the script, ${worst.toFixed(3)} in its worst window of 10 s (${row.composite_ns} ns a composite a tick)`);
    const counts = (lines.find((l) => l.startsWith(`${nm}: `)) ?? '').match(/off \d+, isoFail \d+, bad \d+/);
    read('F14', `${nm}: ${row.ticks} ticks, ${row.host_s} s of the host for ${Number(row.water_s).toFixed(1)} s of the water: ${ratio.toFixed(3)}, worst window ${worst.toFixed(3)}, ${row.composite_ns} ns a composite a tick; ${counts ? counts[0] : 'counts unread'}`);
  }
  costLine += `\nF14 scripts: ${verdict.join(' ')}\nF14 report: the cost's three processes took ${((performance.now() - t0) / 1000).toFixed(0)} s by the wall clock`;
}

// ---- report ----------------------------------------------------------------------------------------------------------------------
let pass = 0;
for (const g of GATES) {
  const label = `${g} ${NAMES[g]}:`;
  if (g in fails) {
    const f = [...new Set(fails[g])];
    console.log(`${label} FAIL (${f.slice(0, 4).join('; ')}${f.length > 4 ? `; and ${f.length - 4} more` : ''})`);
  } else { pass++; console.log(`${label} PASS`); }
  for (const r of reads[g] ?? []) console.log(`  ${g} read: ${r}`);
}
if (NO_COST) console.log('F14: not read (--no-cost)');
console.log(costLine);
console.log(`S5f kernel tests: ${pass}/${GATES.length}${TAIL}`);
process.exit(pass === GATES.length ? 0 : 1);
