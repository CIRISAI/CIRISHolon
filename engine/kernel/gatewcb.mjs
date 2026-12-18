// SPEC_WC amendment 2's kernel gates (SPEC_WC_AMEND2.md section 6): WB0 (kind 0 byte for byte: the frozen gatewc.mjs and amendment
// 1's gatewca.mjs, unedited, on the amended kernel, plain and with wc_kind(0) after every wc_init through wcb_kind0_preload.mjs;
// c1_table_wc.wat's digest), WB1 (every script of section 5 run on the kernel, the same text as words_pins_a2::pins_a2_json on the
// referee in kernel mode, compared section by section with pinswcb.json), WB2's host check (the moving matrices the host writes:
// BM1 before beat t equals BM0 before beat t + 1, and BM1 before beat T - 1 is I), and WB5's module checks. WB2's other parts, WB3
// and WA4 (iii) in both kinds read the referee and the kernel's text in gatewcb_ref.rs (`--dump` writes the kernel's text for it).
// The kernel never forms a matrix: every entry is read from bmats_a2.json (the referee's bits) and written with wc_bmat.
// usage: node gatewcb.mjs [kernel_wc.wasm] [pinswcb.json] [--rows wca_rows.json] [--bmats bmats_a2.json] [--dump path] [--json]
//        [--skip=WB0,WB1] [--only-sections=a,b]
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, execFileSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { instantiate, hex, HEADWC, F0, F1, F2, RENT, PAGES } from './wclib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const VALUED = ['--rows', '--bmats', '--dump'];
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
const JSON_OUT = argv.includes('--json');
const skipArg = argv.find((a) => a.startsWith('--skip='));
const SKIP = new Set(skipArg ? skipArg.slice(7).split(',') : []);
const pos = argv.filter((a, i) => !a.startsWith('--') && !VALUED.includes(argv[i - 1]));
const wasmPath = pos[0] ?? join(here, 'kernel_wc.wasm');
const pinsPath = pos[1] ?? join(here, 'pinswcb.json');
const rowsPath = opt('--rows') ?? join(here, 'wca_rows.json');
const bmatsPath = opt('--bmats') ?? join(here, 'bmats_a2.json');
const dumpPath = opt('--dump');

// ---------------------------------------------------------------------------------------------------------------- numbers
const fromHex = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(s), true); return d.getFloat64(0, true); };
const q = (x) => `"${hex(x)}"`;
function fnvFast(bytes, lo = 0x84222325, hi = 0xcbf29ce4) {
  for (let k = 0; k < bytes.length; k++) {
    lo = (lo ^ bytes[k]) >>> 0;
    const a = lo * 0x1b3;
    const carry = Math.floor(a / 4294967296);
    const nlo = a >>> 0;
    hi = (hi * 0x1b3 + carry + ((lo << 8) >>> 0)) >>> 0;
    lo = nlo;
  }
  return (BigInt(hi) << 32n) | BigInt(lo);
}
const hd = (v) => `"0x${v.toString(16).padStart(16, '0')}"`;
const f64le = (xs) => { const b = Buffer.alloc(8 * xs.length); xs.forEach((x, i) => b.writeDoubleLE(x, 8 * i)); return b; };

// ---------------------------------------------------------------------------------------------------------------- rows and matrices
const R = JSON.parse(readFileSync(rowsPath, 'utf8'));
const mat = (a) => a.map((r) => r.map(fromHex));
const rows = { axes: mat(R.axes), record: R.record.map(fromHex), nodes_g: mat(R.nodes45_g) };
rows.axis = (d) => { const r = [...rows.axes, rows.record].find((a) => a[0] === d); if (!r) throw new Error('axis not in the rows ' + d); return [r[1], r[2]]; };

const SCRIPT_AXES = [7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5];
const NODE_H = [3.0 / 512.0, 5.0 / 512.0];
const H_HELD = 0.02;
const MOVE_KEYS = [[22.0, 1.0], [67.0, 1.0], [37.0, 1.3]];
const T_MOVE = 256;
const AXIS_ONE = 37.0;
const PLACES3 = (1 << 0) | (1 << 5) | (1 << 10);
const AT = [1, 2, 10, 100, 4000], AT_OFF = [1, 2, 10, 100], AT_MOVE = [1, 2, 10, 100, 256];
const SETS = [0x1880, 0x1480, 0xFFFF, 0x0114, 0x1440, 0x0003, 0xFFFC];
const HALF16 = 0, CORNERS = 1, TABLE = 3;

// bmats_a2.json, positionally (words_pins_a2::Bmats::to_json's order)
const bmText = readFileSync(bmatsPath, 'utf8');
const bm = (() => {
  const toks = bmText.split('"0x').slice(1).map((t) => fromHex('0x' + t.slice(0, 16)));
  let k = 0;
  const next = () => { if (k >= toks.length) throw new Error('bmats: short'); return toks[k++]; };
  const take = (n) => Array.from({ length: n }, next);
  const stationary = [], origin = [], moving = [];
  for (let j = 0; j < SCRIPT_AXES.length * 3; j++) stationary.push({ d: next(), h: next(), kernel: take(9), platform: take(9) });
  for (let j = 0; j < SCRIPT_AXES.length * 2; j++) origin.push({ d: next(), h: next(), kernel: take(9), platform: take(9) });
  for (let j = 0; j < MOVE_KEYS.length; j++) {
    const d = next(), s = next();
    const kernel = Array.from({ length: T_MOVE }, () => take(18));
    const platform = Array.from({ length: T_MOVE }, () => take(18));
    moving.push({ d, s, kernel, platform });
  }
  return { stationary, origin, moving, plant: Number(/"plant":(\d+)/.exec(bmText)[1]) };
})();
const st = (d, h) => bm.stationary.find((x) => x.d === d && x.h === h).kernel;
const org = (d, h) => bm.origin.find((x) => x.d === d && x.h === h).kernel;
const mv = (d, s) => bm.moving.find((x) => x.d === d && x.s === s).kernel;

// ---------------------------------------------------------------------------------------------------------------- the engine
const k0 = instantiate(wasmPath);
const MOD = k0.module;
const IO = {};
for (const im of WebAssembly.Module.imports(MOD)) { IO[im.module] ??= {}; IO[im.module][im.name] = im.kind === 'function' ? () => 0 : im.kind === 'memory' ? new WebAssembly.Memory({ initial: PAGES, maximum: PAGES }) : 0; }
const BM0 = HEADWC + 0x91C00;
class E {
  constructor() { this.inst = new WebAssembly.Instance(MOD, IO); this.x = this.inst.exports; this.mem = this.x.memory; }
  dv() { return new DataView(this.mem.buffer); }
  ns() { return this.dv().getInt32(HEADWC + 4, true); }
  t() { return this.dv().getBigInt64(HEADWC + 16, true); }
  bcount() { return this.dv().getInt32(HEADWC + 108, true); }
  refusals() { return this.dv().getInt32(HEADWC + 48, true); }
  f(i) { const d = this.dv(); return [d.getFloat64(F0 + 8 * i, true), d.getFloat64(F1 + 8 * i, true), d.getFloat64(F2 + 8 * i, true)]; }
  rent(i) { return this.dv().getFloat64(RENT + 8 * i, true); }
  flavBytes() { const n = this.ns(); const u = new Uint8Array(this.mem.buffer); return Buffer.concat([u.slice(F0, F0 + 8 * n), u.slice(F1, F1 + 8 * n), u.slice(F2, F2 + 8 * n)]); }
  rentBytes() { const n = this.ns(); return Buffer.from(new Uint8Array(this.mem.buffer).slice(RENT, RENT + 8 * n)); }
  headerA2() { const u = new Uint8Array(this.mem.buffer); return Buffer.concat([u.slice(HEADWC, HEADWC + 0x70), u.slice(BM0, BM0 + 144)]); }
}
const must = (v, what) => { if (v !== 1) throw new Error(`${what} refused`); };

function stateJson(w, full) {
  const n = w.ns();
  let s = `{"flav_digest":${hd(fnvFast(w.flavBytes()))},"rent_digest":${hd(fnvFast(w.rentBytes()))}`;
  const upto = full ? n : 8;
  const f = [], r = [];
  for (let i = 0; i < upto; i++) { const v = w.f(i); f.push(`[${q(v[0])},${q(v[1])},${q(v[2])}]`); r.push(q(w.rent(i))); }
  s += `,"f":[${f.join(',')}],"rent":[${r.join(',')}]`;
  s += `,"rho_all":${q(w.x.wc_rho(0, n))},"rent_all":${q(w.x.wc_rent(0, n))}}`;
  return s;
}
function setsJson(w) {
  const rs = SETS.map((b) => q(w.x.wc_rent_set(b)));
  const ps = SETS.map((b) => q(w.x.wc_rho_set(b)));
  return `"rent_set":[${rs.join(',')}],"rho_set":[${ps.join(',')}]`;
}
const withSets = (w, s) => s.slice(0, -1) + `,${setsJson(w)}}`;
function beatScript(w, full, sets) {
  const rws = [], rets = [];
  for (let b = 1; b <= 4000; b++) {
    const r = w.x.wc_beat(1);
    if (AT.includes(b)) { rets.push(q(r)); let s = stateJson(w, full); if (sets) s = withSets(w, s); rws.push(`{"beat":${b},"state":${s}}`); }
  }
  w.x.wc_save();
  for (let b = 1; b <= 100; b++) {
    const r = w.x.wc_beat(0);
    if (AT_OFF.includes(b)) { rets.push(q(r)); rws.push(`{"beat_off":${b},"state":${stateJson(w, full)}}`); }
  }
  w.x.wc_load();
  w.x.wc_push(1.0);
  return [rws, rets, stateJson(w, full)];
}
function loadTable(w, g, modes) {
  must(w.x.wc_table(g.length, modes.length), 'wc_table');
  g.forEach((row, m) => row.forEach((x, s) => must(w.x.wc_gtab(m, s, x), 'wc_gtab')));
  modes.forEach((m, i) => must(w.x.wc_mode(i, m), 'wc_mode'));
}
const writeB = (w, b9, slot = 0) => b9.forEach((x, k) => must(w.x.wc_bmat(slot, k, x), 'wc_bmat'));
const write18 = (w, x18) => x18.forEach((x, k) => must(w.x.wc_bmat(Math.floor(k / 9), k % 9, x), 'wc_bmat'));

// the host's record of what it wrote before each moving beat (WB2's host check)
const written = [];

function heldK(w, d, kind, mask, b9) {
  const [n0, n2] = rows.axis(d);
  w.x.wc_init();
  must(w.x.wc_axis(n0, n2), 'wc_axis');
  must(w.x.wc_carrier(kind), 'wc_carrier');
  must(w.x.wc_params(0.02, H_HELD, 0.01, 0, 1), 'wc_params');
  must(w.x.wc_reads(0, w.ns(), mask), 'wc_reads');
  if (b9) { must(w.x.wc_kind(1), 'wc_kind'); writeB(w, b9); }
}
function movingK(w, d, s, kind, mask, k1) {
  const [n0, n2] = rows.axis(d);
  w.x.wc_init();
  must(w.x.wc_axis(n0, n2), 'wc_axis');
  must(w.x.wc_carrier(kind), 'wc_carrier');
  must(w.x.wc_params(0.02, H_HELD, 0.01, 1, T_MOVE), 'wc_params');
  must(w.x.wc_reads(0, w.ns(), mask), 'wc_reads');
  if (s !== 1.0) must(w.x.wc_wscale(s), 'wc_wscale');
  if (k1) must(w.x.wc_kind(1), 'wc_kind');
}
function nodesK(w, d, h, b9) {
  const [n0, n2] = rows.axis(d);
  w.x.wc_init();
  must(w.x.wc_axis(n0, n2), 'wc_axis');
  loadTable(w, rows.nodes_g, Array.from({ length: 45 }, (_, i) => i));
  must(w.x.wc_carrier(TABLE), 'wc_carrier(3)');
  must(w.x.wc_params(1.5 * h, h, 0.0, 0, 1), 'wc_params');
  must(w.x.wc_reads(0, 45, 1), 'wc_reads');
  if (b9) { must(w.x.wc_kind(1), 'wc_kind'); writeB(w, b9); }
}
function columns(w, ns) {
  const cols = Array.from({ length: ns }, () => []);
  const rets = [];
  for (let j = 0; j < 3; j++) {
    const e = [0, 0, 0]; e[j] = 1.0;
    for (let i = 0; i < ns; i++) must(w.x.wc_fset(i, e[0], e[1], e[2]), 'wc_fset');
    rets.push(q(w.x.wc_beat(0)));
    for (let i = 0; i < ns; i++) for (let k = 0; k < 3; k++) cols[i].push(w.x.wc_flav(i, k));
  }
  return [cols, rets];
}
const colsJson = (cols) => cols.map((v) => `[${v.map(q).join(',')}]`).join(',');
function movingK1(w, list, full, sets) {
  const rws = [];
  const rec = [];
  for (let b = 1; b <= T_MOVE; b++) {
    write18(w, list[b - 1]);
    rec.push(list[b - 1]);
    const r = w.x.wc_beat(0);
    if (AT_MOVE.includes(b)) { let s = stateJson(w, full); if (sets) s = withSets(w, s); rws.push(`{"beat":${b},"ret":${q(r)},"state":${s}}`); }
  }
  written.push(rec);
  return rws;
}
function movingK0(w, full) {
  const rws = [];
  for (let b = 1; b <= T_MOVE; b++) {
    const r = w.x.wc_beat(0);
    if (AT_MOVE.includes(b)) { let s = stateJson(w, full); if (full) s = withSets(w, s); rws.push(`{"beat":${b},"ret":${q(r)},"state":${s}}`); }
  }
  return rws;
}

// ---------------------------------------------------------------------------------------------------------------- the sections
const SECTIONS = {
  matrices() {
    const s9 = (a) => a.map(q).join(',');
    const ss = bm.stationary.map((x) => `{"d":${q(x.d)},"h":${q(x.h)},"kernel":[${s9(x.kernel)}],"platform":[${s9(x.platform)}]}`);
    const os = bm.origin.map((x) => `{"d":${q(x.d)},"h":${q(x.h)},"kernel":[${s9(x.kernel)}],"platform":[${s9(x.platform)}]}`);
    const all = [];
    for (const m of bm.moving) for (const l of [m.kernel, m.platform]) for (const x of l) all.push(...x);
    return `,"matrices":{"stationary":[${ss.join(',')}],"origin":[${os.join(',')}],"moving_digest":${hd(fnvFast(f64le(all)))}}`;
  },
  held_k1() { return heldSection('held_k1', true); },
  held_k0() { return heldSection('held_k0', false); },
  moving_k1() { return movingSection('moving_k1', true); },
  moving_k0() { return movingSection('moving_k0', false); },
  columns_k1() { return columnsSection('columns_k1', true); },
  columns_k0() { return columnsSection('columns_k0', false); },
  origin() {
    const parts = [];
    for (const d of SCRIPT_AXES) for (const h of NODE_H) {
      const w1 = new E(); nodesK(w1, d, h, org(d, h)); const [c1] = columns(w1, 45);
      const w0 = new E(); nodesK(w0, d, h, null); const [c0] = columns(w0, 45);
      must(w0.x.wc_carrier(TABLE), 'wc_carrier(3)');
      for (let b = 0; b < 1000; b++) w0.x.wc_beat(0);
      const f = w0.f(0);
      parts.push(`{"d":${q(d)},"h":${q(h)},"cols_k0":[${colsJson(c0.slice(0, 1))}],"cols_k1":[${colsJson(c1.slice(0, 1))}],"flav1000_k0":[${q(f[0])},${q(f[1])},${q(f[2])}]}`);
    }
    return `,"origin":[${parts.join(',')}]`;
  },
  after_init() {
    const b = st(AXIS_ONE, H_HELD);
    const out = [];
    for (const k1 of [true, false]) {
      const w = new E();
      if (k1) {
        heldK(w, AXIS_ONE, CORNERS, PLACES3, b);
        if (w.bcount() !== 9) throw new Error('after_init: bcount');
        writeB(w, b, 1);
      }
      w.x.wc_init();
      must(w.x.wc_params(0.02, H_HELD, 0.01, 0, 1), 'wc_params');
      must(w.x.wc_carrier(CORNERS), 'wc_carrier');
      must(w.x.wc_reads(0, 16, PLACES3), 'wc_reads');
      for (let i = 0; i < 10; i++) w.x.wc_beat(1);
      out.push(stateJson(w, true));
    }
    return `,"after_init":{"k1":${out[0]},"k0":${out[1]},"equal":${out[0] === out[1]}}`;
  },
  refuse() { return `,"refuse":${refuseA2()}`; },
};
const ORDER = Object.keys(SECTIONS);

function heldSection(key, k1) {
  const parts = [];
  for (const d of SCRIPT_AXES) {
    const b = st(d, H_HELD);
    for (const kind of [HALF16, CORNERS]) for (const mask of [1, PLACES3]) {
      const w = new E();
      heldK(w, d, kind, mask, k1 ? b : null);
      const [r, rets, push] = beatScript(w, kind !== HALF16, kind === CORNERS);
      parts.push(`{"d":${q(d)},"carrier":${kind},"mask":${mask},"rows":[${r.join(',')}],"returns":[${rets.join(',')}],"push":${push}}`);
    }
  }
  return `,"${key}":[${parts.join(',')}]`;
}
function movingSection(key, k1) {
  const parts = [];
  for (const [d, s] of MOVE_KEYS) {
    const list = mv(d, s);
    const cases = s === 1.0 ? [[HALF16, 1], [HALF16, 1 << 5], [HALF16, 1 << 10], [HALF16, 1 << 15], [CORNERS, 1]] : [[CORNERS, 1], [HALF16, 1 << 5]];
    for (const [kind, mask] of cases) {
      const w = new E();
      movingK(w, d, s, kind, mask, k1);
      const full = kind === CORNERS;
      const r = k1 ? movingK1(w, list, full, full) : movingK0(w, full);
      parts.push(`{"d":${q(d)},"s":${q(s)},"carrier":${kind},"mask":${mask},"rows":[${r.join(',')}]}`);
    }
  }
  return `,"${key}":[${parts.join(',')}]`;
}
function columnsSection(key, k1) {
  const parts = [];
  for (const d of SCRIPT_AXES) for (const h of NODE_H) {
    const w = new E();
    nodesK(w, d, h, k1 ? st(d, h) : null);
    const [cols, rets] = columns(w, 45);
    parts.push(`{"d":${q(d)},"h":${q(h)},"cols":[${colsJson(cols)}],"returns":[${rets.join(',')}]}`);
  }
  return `,"${key}":[${parts.join(',')}]`;
}
function refuseA2() {
  const b = st(AXIS_ONE, H_HELD);
  const list = mv(MOVE_KEYS[2][0], MOVE_KEYS[2][1]);
  const [n0, n2] = rows.axis(AXIS_ONE);
  const [o0, o2] = rows.axis(SCRIPT_AXES[1]);
  const w = new E();
  const r = [];
  const i = (v) => r.push(String(v));
  const bc = () => r.push(`bcount ${w.bcount()}`);
  const beat = (p) => { const x = w.x.wc_beat(p); r.push(`${hex(x)} t ${w.t()}`); };
  const nine = (slot, upto) => { for (let k = 0; k < upto; k++) must(w.x.wc_bmat(slot, k, b[k]), 'wc_bmat'); };
  const e18 = (x) => { for (let k = 0; k < 18; k++) must(w.x.wc_bmat(Math.floor(k / 9), k % 9, x[k]), 'wc_bmat'); };
  w.x.wc_init();
  i(w.x.wc_kind(2)); i(w.x.wc_kind(-1));
  i(w.x.wc_bmat(0, 0, 0.5)); bc();
  must(w.x.wc_axis(n0, n2), 'wc_axis');
  must(w.x.wc_carrier(CORNERS), 'wc_carrier');
  must(w.x.wc_params(0.02, H_HELD, 0.01, 0, 1), 'wc_params');
  must(w.x.wc_reads(0, 16, 1), 'wc_reads');
  i(w.x.wc_kind(1));
  i(w.x.wc_bmat(0, 1, 0.5)); bc();
  i(w.x.wc_bmat(2, 0, 0.5)); bc();
  i(w.x.wc_bmat(0, 9, 0.5)); bc();
  i(w.x.wc_bmat(0, 0, NaN)); bc();
  i(w.x.wc_bmat(0, 0, 1.0000000000000002)); bc();
  nine(0, 8);
  beat(1);
  must(w.x.wc_bmat(0, 8, b[8]), 'wc_bmat');
  beat(1);
  must(w.x.wc_params(0.02, H_HELD, 0.01, 1, 2), 'wc_params'); bc();
  for (let k = 0; k < 17; k++) must(w.x.wc_bmat(Math.floor(k / 9), k % 9, list[0][k]), 'wc_bmat');
  beat(0);
  must(w.x.wc_bmat(1, 8, list[0][17]), 'wc_bmat');
  beat(0); bc();
  beat(0);
  e18(list[1]); beat(0);
  e18(list[2]); beat(0);
  must(w.x.wc_params(0.02, H_HELD, 0.01, 0, 1), 'wc_params');
  nine(0, 9); i(w.x.wc_axis(o0, o2)); bc(); beat(1);
  nine(0, 9); i(w.x.wc_params(0.02, H_HELD, 0.01, 0, 1)); bc(); beat(1);
  must(w.x.wc_params(0.02, H_HELD, 0.01, 1, 4), 'wc_params');
  e18(list[0]); i(w.x.wc_wscale(1.3)); bc(); beat(0);
  must(w.x.wc_params(0.02, H_HELD, 0.01, 0, 1), 'wc_params');
  nine(0, 9); i(w.x.wc_carrier(CORNERS)); bc(); beat(1);
  const dg = Buffer.concat([w.flavBytes(), w.rentBytes(), w.headerA2()]);
  return `{"returns":[${r.map((x) => `"${x}"`).join(',')}],"refusals":${w.refusals()},"t":${w.t()},"digest":${hd(fnvFast(dg))}}`;
}

// ---------------------------------------------------------------------------------------------------------------- gates
const GATES = ['WB0', 'WB1', 'WB2host', 'WB5'];
const fails = {}, info = {};
const fail = (g, m) => { if (!(g in fails)) fails[g] = m; };

if (!SKIP.has('WB1')) {
  const pinsText = readFileSync(pinsPath, 'utf8');
  const head = '{"spec":"SPEC_WC_AMEND2","trig":"kernel"';
  const t0 = performance.now();
  const mine = [head];
  const read = [];
  // each section is compared at its own offset in pinswcb.json (a section's text can hold another section's key, as the
  // matrices hold "origin")
  let off = head.length;
  if (pinsText.slice(0, off) !== head) fail('WB1', 'header differs');
  for (const name of ORDER) {
    // a script the kernel refuses part way (a call the script must have accepted) is WB1 red, not a stopped gate
    let got;
    try { got = SECTIONS[name](); } catch (e) { fail('WB1', `section ${name}: the kernel's script stopped: ${e.message}`); read.push(`${name} (stopped)`); break; }
    mine.push(got);
    const want = pinsText.slice(off, off + got.length);
    off += got.length;
    if (got !== want) {
      let j = 0; while (j < got.length && got[j] === want?.[j]) j++;
      fail('WB1', `section ${name} differs at char ${j}: kernel …${got.slice(Math.max(0, j - 80), j + 60)}… pins …${(want ?? '').slice(Math.max(0, j - 80), j + 60)}…`);
    }
    read.push(`${name} (${got.length} chars)`);
  }
  const whole = mine.join('') + '}\n';
  if (whole !== pinsText && !('WB1' in fails)) fail('WB1', 'the whole text differs from pinswcb.json');
  if (dumpPath) writeFileSync(dumpPath, whole);
  info.WB1 = `sections equal to pinswcb.json: ${read.join(', ')}; ${whole === pinsText ? 'the whole file byte for byte' : 'the whole file differs'} (${((performance.now() - t0) / 1000).toFixed(1)} s)`;

  // WB2's host check, on every moving list the host wrote (S3)
  let checked = 0;
  const eq = (a, b) => a.every((x, k) => Object.is(x, b[k]));
  const I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  for (const rec of written) {
    for (let t = 0; t < rec.length; t++) {
      if (t < rec.length - 1) { if (!eq(rec[t].slice(9), rec[t + 1].slice(0, 9))) fail('WB2host', `BM1 before beat ${t} differs from BM0 before beat ${t + 1}`); }
      else if (!eq(rec[t].slice(9), I)) fail('WB2host', `BM1 before beat ${t} (T - 1) is not I: ${rec[t].slice(9).map(hex).join(' ')}`);
      checked++;
    }
  }
  info.WB2host = `${written.length} moving runs, ${checked} beats: BM1 before beat t equals BM0 before beat t + 1 for t < T - 1, BM1 before beat T - 1 is I`;
}

if (!SKIP.has('WB0')) {
  const verdict = (r) => { const last = (r.stdout || '').trim().split('\n').reverse().find((l) => l.startsWith('{')); try { return JSON.parse(last); } catch { return null; } };
  const allTrue = (v) => v && Object.values(v).every(Boolean);
  const gwc = (extra) => spawnSync('node', [...extra, join(here, 'gatewc.mjs'), wasmPath, join(here, 'pinswc.json'), '--json', '--skip=WCG8'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const gwa = (extra) => spawnSync('node', [...extra, join(here, 'gatewca.mjs'), wasmPath, join(here, 'pinswca.json'), '--json', '--skip=WA3,WA7'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const pre = ['--import', join(here, 'wcb_kind0_preload.mjs')];
  const res = { gatewc: gwc([]), gatewc_kind0: gwc(pre), gatewca: gwa([]), gatewca_kind0: gwa(pre) };
  const notes = [];
  for (const [k, r] of Object.entries(res)) {
    const v = verdict(r);
    const ins = (r.stdout || '').split('\n').find((l) => l.startsWith('wcb_kind0_preload')) ?? '';
    notes.push(`${k} ${JSON.stringify(v)}${ins ? ' (' + ins.replace('wcb_kind0_preload: ', '') + ')' : ''}`);
    if (!allTrue(v)) fail('WB0', `${k}: ${JSON.stringify(v)} ${(r.stdout || '').split('\n').filter((l) => /FAIL/.test(l)).join(' | ').slice(0, 400)} ${(r.stderr || '').slice(-300)}`);
  }
  const tw = createHash('sha256').update(readFileSync(join(here, 'src_wc', 'c1_table_wc.wat'))).digest('hex');
  if (!tw.startsWith('65fc32f2')) fail('WB0', `c1_table_wc.wat ${tw}`);
  info.WB0 = `${notes.join('; ')}; c1_table_wc.wat ${tw.slice(0, 8)} (the earlier pins' sha256 lines: regimewca.sh)`;
}

{
  const w = new E();
  const pagesBefore = w.mem.buffer.byteLength / 65536;
  const imps = WebAssembly.Module.imports(MOD).length;
  const wat = execFileSync('wasm-tools', ['print', wasmPath], { maxBuffer: 1 << 28 }).toString();
  const grows = (wat.match(/memory\.grow/g) || []).length;
  const decl = /\(memory \(;0;\) (\d+) (\d+)\)/.exec(wat);
  const pagesAfter = k0.x.memory.buffer.byteLength / 65536;
  info.WB5 = `imports ${imps}, memory.grow ${grows}, pages before ${pagesBefore} after ${pagesAfter}, declared ${decl ? decl[1] + ' ' + decl[2] : '?'} (the earlier tiers: regimewca.sh)`;
  if (imps !== 0) fail('WB5', `imports ${imps}`);
  if (grows !== 0) fail('WB5', `memory.grow ${grows}`);
  if (pagesBefore !== PAGES || pagesAfter !== PAGES) fail('WB5', `pages ${pagesBefore} ${pagesAfter}`);
  if (!decl || decl[1] !== '509' || decl[2] !== '509') fail('WB5', `declared ${decl}`);
}

const verdict = {};
for (const g of GATES) {
  if (!(g in info) && !(g in fails)) { console.log(`${g}: skipped`); continue; }
  verdict[g] = !(g in fails);
  console.log(`${g}: ${verdict[g] ? 'PASS' : 'FAIL ' + fails[g]}  ${info[g] ?? ''}`);
}
console.log(`WC amendment 2 kernel (bmats plant ${bm.plant}): ${Object.values(verdict).filter(Boolean).length} of ${Object.keys(verdict).length} gates green`);
if (JSON_OUT) console.log(JSON.stringify(verdict));
process.exit(Object.values(verdict).every(Boolean) ? 0 : 1);
