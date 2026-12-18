// SPEC_WC amendment 1's kernel gates (SPEC_WC_AMEND1.md section 7): WA1 bits (every script of section 6 run on the kernel, the
// same text as words_pins_a1::pins_a1_json on the referee, compared section by section with pinswca.json), the kernel's half
// of WA3 (the frozen gatewc.mjs, unedited, on the amended kernel; again with wc_axis(N0, N2) and wc_wscale(1.0) after every
// wc_init, through wca_record_preload.mjs), WA6's module checks, and WA7 (speed, reported). WA2 and WA4 read the referee and
// the kernel's columns in gatewca_ref.rs (`--dump` writes the kernel's text for it).
// usage: node gatewca.mjs [kernel_wc.wasm] [pinswca.json] [--rows wca_rows.json] [--dump path] [--json] [--skip=WA3,WA7]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, execFileSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { instantiate, hex, HEADWC, F0, F1, F2, RENT, PAGES } from './wclib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
const JSON_OUT = argv.includes('--json');
const skipArg = argv.find((a) => a.startsWith('--skip='));
const SKIP = new Set(skipArg ? skipArg.slice(7).split(',') : []);
const pos = argv.filter((a, i) => !a.startsWith('--') && !['--rows', '--dump'].includes(argv[i - 1]));
const wasmPath = pos[0] ?? join(here, 'kernel_wc.wasm');
const pinsPath = pos[1] ?? join(here, 'pinswca.json');
const rowsPath = opt('--rows') ?? join(here, 'wca_rows.json');
const dumpPath = opt('--dump');

// ---------------------------------------------------------------------------------------------------------------- numbers
const fromHex = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(s), true); return d.getFloat64(0, true); };
const q = (x) => `"${hex(x)}"`;
// FNV-1a 64 on two 32-bit halves: h * 0x100000001b3 = h * 0x1b3 + (h << 40) mod 2^64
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

// ---------------------------------------------------------------------------------------------------------------- rows
const R = JSON.parse(readFileSync(rowsPath, 'utf8'));
const mat = (a) => a.map((r) => r.map(fromHex));
const rows = {
  axes: mat(R.axes), record: R.record.map(fromHex),
  nodes_k: mat(R.nodes45_k), nodes_g: mat(R.nodes45_g), held_k: mat(R.held108_k), held_g: mat(R.held108_g),
  corners_g: mat(R.corners_g), axis32_g: mat(R.axis32_g), half_g: mat(R.half128_g),
};
rows.axis = (d) => { const r = [...rows.axes, rows.record].find((a) => a[0] === d); if (!r) throw new Error('axis not in the rows ' + d); return [r[1], r[2]]; };
const kDigest = (ks) => fnvFast(f64le(ks.flat()));

const SCRIPT_AXES = [7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5];
const NODE_H = [3.0 / 512.0, 5.0 / 512.0];
const SCALES = [0.7, 1.3];
const T_MOVE = 256;
const AXIS_ONE = 37.0;
const HELD_AXES = [22.0, 67.0];
const PLACES3 = (1 << 0) | (1 << 5) | (1 << 10);
const AT = [1, 2, 10, 100, 4000], AT_OFF = [1, 2, 10, 100], AT_MOVE = [1, 2, 10, 100, 256];
const SETS = [0x1880, 0x1480, 0xFFFF, 0x0114, 0x1440, 0x0003, 0xFFFC];
const HALF16 = 0, CORNERS = 1, TABLE = 3;

// ---------------------------------------------------------------------------------------------------------------- the engine
const k0 = instantiate(wasmPath);
const MOD = k0.module;
// stubs for any import (a planted import must reach WA6, not stop the host), as wclib.mjs does
const IO = {};
for (const im of WebAssembly.Module.imports(MOD)) { IO[im.module] ??= {}; IO[im.module][im.name] = im.kind === "function" ? () => 0 : im.kind === "memory" ? new WebAssembly.Memory({ initial: PAGES, maximum: PAGES }) : 0; }
class E {
  constructor() { this.inst = new WebAssembly.Instance(MOD, IO); this.x = this.inst.exports; this.mem = this.x.memory; }
  dv() { return new DataView(this.mem.buffer); }
  ns() { return this.dv().getInt32(HEADWC + 4, true); }
  f(i) { const d = this.dv(); return [d.getFloat64(F0 + 8 * i, true), d.getFloat64(F1 + 8 * i, true), d.getFloat64(F2 + 8 * i, true)]; }
  rent(i) { return this.dv().getFloat64(RENT + 8 * i, true); }
  flavBytes() { const n = this.ns(); const u = new Uint8Array(this.mem.buffer); return Buffer.concat([u.slice(F0, F0 + 8 * n), u.slice(F1, F1 + 8 * n), u.slice(F2, F2 + 8 * n)]); }
  rentBytes() { const n = this.ns(); return Buffer.from(new Uint8Array(this.mem.buffer).slice(RENT, RENT + 8 * n)); }
  header() { return Buffer.from(new Uint8Array(this.mem.buffer).slice(HEADWC, HEADWC + 0x68)); }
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
function movingScript(w, sets) {
  const rws = [];
  for (let b = 1; b <= T_MOVE; b++) {
    const r = w.x.wc_beat(0);
    if (AT_MOVE.includes(b)) { let s = stateJson(w, true); if (sets) s = withSets(w, s); rws.push(`{"beat":${b},"ret":${q(r)},"state":${s}}`); }
  }
  return rws;
}
function rhoStates(w) {
  const n = w.ns();
  const rs = [];
  for (let i = 0; i < n; i++) rs.push(w.x.wc_rho(i, i + 1));
  return `{"rho_digest":${hd(fnvFast(f64le(rs)))},"rho_first":[${rs.slice(0, 32).map(q).join(',')}],"flav_digest":${hd(fnvFast(w.flavBytes()))}}`;
}
function loadTable(w, g, modes) {
  must(w.x.wc_table(g.length, modes.length), 'wc_table');
  g.forEach((row, m) => row.forEach((x, s) => must(w.x.wc_gtab(m, s, x), 'wc_gtab')));
  modes.forEach((m, i) => must(w.x.wc_mode(i, m), 'wc_mode'));
}
const heldModes = () => Array.from({ length: 108 * 16 }, (_, i) => Math.floor(i / 16));
function heldSetup(w, d) {
  const [n0, n2] = rows.axis(d);
  w.x.wc_init();
  must(w.x.wc_axis(n0, n2), 'wc_axis');
  loadTable(w, rows.held_g, heldModes());
  must(w.x.wc_carrier(TABLE), 'wc_carrier(3)');
  must(w.x.wc_params(0.02, 0.02, 0.0, 1, T_MOVE), 'wc_params');
  for (let i = 0; i < w.ns(); i++) must(w.x.wc_reads(i, i + 1, 1 << (i % 16)), 'wc_reads');
}

// ---------------------------------------------------------------------------------------------------------------- the sections
const SECTIONS = {
  axes: { needs: ['wc_axis'], run() {
    const parts = [];
    for (const d of SCRIPT_AXES) {
      const [n0, n2] = rows.axis(d);
      for (const kind of [HALF16, CORNERS]) for (const mask of [1, PLACES3]) {
        const w = new E();
        w.x.wc_init();
        must(w.x.wc_params(0.02, 0.02, 0.01, 0, 1), 'wc_params');
        must(w.x.wc_carrier(kind), 'wc_carrier');
        must(w.x.wc_reads(0, w.ns(), mask), 'wc_reads');
        must(w.x.wc_axis(n0, n2), 'wc_axis');
        const [r, rets, push] = beatScript(w, kind !== HALF16, kind === CORNERS);
        parts.push(`{"d":${q(d)},"carrier":${kind},"mask":${mask},"rows":[${r.join(',')}],"returns":[${rets.join(',')}],"push":${push}}`);
      }
    }
    return `,"axes":[${parts.join(',')}]`;
  } },
  b8: { needs: ['wc_axis', 'wc_wscale'], run() {
    const [n0, n2] = rows.axis(AXIS_ONE);
    const st = [];
    for (const s of [1.0, 1.3]) {
      const w = new E();
      w.x.wc_init(); w.x.wc_params(0.02, 0.02, 0.01, 0, 1); w.x.wc_carrier(CORNERS); w.x.wc_reads(0, 16, PLACES3);
      must(w.x.wc_axis(n0, n2), 'wc_axis'); must(w.x.wc_wscale(s), 'wc_wscale');
      for (let b = 0; b < 4000; b++) w.x.wc_beat(1);
      st.push(stateJson(w, true));
    }
    return `,"b8":{"d":${q(AXIS_ONE)},"s1":${st[0]},"s13":${st[1]},"equal":${st[0] === st[1]}}`;
  } },
  nodes: { needs: ['wc_axis', 'wc_table', 'wc_gtab', 'wc_mode', 'wc_fset', 'wc_flav'], run() {
    const parts = [];
    const ident = Array.from({ length: 45 }, (_, i) => i);
    for (const d of SCRIPT_AXES) {
      const [n0, n2] = rows.axis(d);
      for (const h of NODE_H) {
        const delta = 1.5 * h;
        const w = new E();
        w.x.wc_init();
        must(w.x.wc_axis(n0, n2), 'wc_axis');
        loadTable(w, rows.nodes_g, ident);
        must(w.x.wc_carrier(TABLE), 'wc_carrier(3)');
        must(w.x.wc_params(delta, h, 0.0, 0, 1), 'wc_params');
        must(w.x.wc_reads(0, 45, 1), 'wc_reads');
        const cols = Array.from({ length: 45 }, () => []);
        const rets = [];
        for (let j = 0; j < 3; j++) {
          const e = [0, 0, 0]; e[j] = 1.0;
          for (let i = 0; i < 45; i++) must(w.x.wc_fset(i, e[0], e[1], e[2]), 'wc_fset');
          rets.push(q(w.x.wc_beat(0)));
          for (let i = 0; i < 45; i++) for (let c = 0; c < 3; c++) cols[i].push(q(w.x.wc_flav(i, c)));
        }
        must(w.x.wc_carrier(TABLE), 'wc_carrier(3)');
        for (let b = 0; b < 1000; b++) w.x.wc_beat(0);
        parts.push(`{"d":${q(d)},"h":${q(h)},"cols":[${cols.map((v) => `[${v.join(',')}]`).join(',')}],"returns":[${rets.join(',')}],"after":${stateJson(w, true)}}`);
      }
    }
    return `,"nodes":[${parts.join(',')}]`;
  } },
  held: { needs: ['wc_axis', 'wc_table', 'wc_wscale'], run() {
    const parts = [];
    for (const d of HELD_AXES) for (const s of [1.0, SCALES[0], SCALES[1]]) {
      const w = new E();
      heldSetup(w, d);
      must(w.x.wc_wscale(s), 'wc_wscale');
      for (let b = 0; b < T_MOVE; b++) w.x.wc_beat(0);
      parts.push(`{"d":${q(d)},"s":${q(s)},"read":${rhoStates(w)}}`);
    }
    return `,"held":[${parts.join(',')}]`;
  } },
  moving_scaled: { needs: ['wc_axis', 'wc_wscale'], run() {
    const parts = [];
    const [n0, n2] = rows.axis(AXIS_ONE);
    for (const mask of [1, PLACES3]) for (const s of SCALES) {
      const w = new E();
      w.x.wc_init();
      must(w.x.wc_params(0.02, 0.02, 0.01, 1, T_MOVE), 'wc_params');
      must(w.x.wc_carrier(CORNERS), 'wc_carrier');
      must(w.x.wc_reads(0, 16, mask), 'wc_reads');
      must(w.x.wc_axis(n0, n2), 'wc_axis');
      must(w.x.wc_wscale(s), 'wc_wscale');
      parts.push(`{"mask":${mask},"s":${q(s)},"rows":[${movingScript(w, true).join(',')}]}`);
    }
    return `,"moving_scaled":[${parts.join(',')}]`;
  } },
  axis_clears: { needs: ['wc_axis', 'wc_table'], run() {
    const [a0, a2] = rows.axis(HELD_AXES[0]);
    const [b0, b2] = rows.axis(HELD_AXES[1]);
    const w = new E();
    w.x.wc_init(); w.x.wc_params(0.02, 0.02, 0.01, 0, 1); w.x.wc_carrier(CORNERS); w.x.wc_reads(0, 16, PLACES3);
    must(w.x.wc_axis(a0, a2), 'wc_axis');
    for (let b = 0; b < 100; b++) w.x.wc_beat(1);
    w.x.wc_save();
    must(w.x.wc_axis(b0, b2), 'wc_axis');
    const rent = Array.from({ length: 16 }, (_, i) => q(w.rent(i)));
    w.x.wc_load();
    const after = stateJson(w, true);
    const m = new E();
    heldSetup(m, HELD_AXES[0]);
    for (let b = 0; b < 100; b++) m.x.wc_beat(0);
    must(m.x.wc_axis(b0, b2), 'wc_axis');
    for (let b = 0; b < T_MOVE; b++) m.x.wc_beat(0);
    return `,"axis_clears":{"rent":[${rent.join(',')}],"after_load":${after},"moving":${rhoStates(m)}}`;
  } },
  imitation: { needs: ['wc_axis', 'wc_table'], run() {
    const parts = [];
    const [n0, n2] = rows.axis(AXIS_ONE);
    const cases = [
      ['corners', rows.corners_g, Array.from({ length: 16 }, (_, i) => i >> 1)],
      ['axis32', rows.axis32_g, Array.from({ length: 12 }, (_, i) => i)],
      ['half128', rows.half_g, Array.from({ length: 128 }, (_, i) => i)],
    ];
    for (const [name, g, modes] of cases) {
      const ns = modes.length;
      for (const mask of [1, PLACES3]) {
        const w = new E();
        w.x.wc_init(); must(w.x.wc_axis(n0, n2), 'wc_axis');
        loadTable(w, g, modes);
        must(w.x.wc_carrier(TABLE), 'wc_carrier(3)');
        must(w.x.wc_params(0.02, 0.02, 0.01, 0, 1), 'wc_params');
        must(w.x.wc_reads(0, ns, mask), 'wc_reads');
        const [r, rets, push] = beatScript(w, true, false);
        parts.push(`{"rows":"${name}","mode":"held","mask":${mask},"pins":[${r.join(',')}],"returns":[${rets.join(',')}],"push":${push}}`);
      }
      for (const mask of [1 << 0, 1 << 5, 1 << 10, 1 << 15]) {
        const w = new E();
        w.x.wc_init(); must(w.x.wc_axis(n0, n2), 'wc_axis');
        loadTable(w, g, modes);
        must(w.x.wc_carrier(TABLE), 'wc_carrier(3)');
        must(w.x.wc_params(0.02, 0.02, 0.01, 1, T_MOVE), 'wc_params');
        must(w.x.wc_reads(0, ns, mask), 'wc_reads');
        parts.push(`{"rows":"${name}","mode":"moving","mask":${mask},"pins":[${movingScript(w, false).join(',')}]}`);
      }
    }
    return `,"imitation":[${parts.join(',')}]`;
  } },
  over: { needs: ['wc_axis', 'wc_table'], run() {
    const [n0, n2] = rows.axis(AXIS_ONE);
    const w = new E();
    w.x.wc_init();
    must(w.x.wc_params(0.02, 0.02, 0.01, 0, 1), 'wc_params');
    must(w.x.wc_axis(n0, n2), 'wc_axis');
    loadTable(w, rows.corners_g, Array.from({ length: 16 }, (_, i) => i >> 1));
    must(w.x.wc_carrier(CORNERS), 'wc_carrier(1)');
    must(w.x.wc_carrier(TABLE), 'wc_carrier(3)');
    const rets = [];
    for (let b = 0; b < 10; b++) rets.push(q(w.x.wc_beat(1)));
    return `,"over":{"returns":[${rets.join(',')}],"state":${stateJson(w, true)}}`;
  } },
  refuse: { needs: ['wc_axis', 'wc_table', 'wc_gtab', 'wc_mode', 'wc_wscale', 'wc_fset', 'wc_flav'], run() {
    const [n0, n2] = rows.axis(AXIS_ONE);
    const w = new E(), x = w.x;
    const r = [];
    const i = (v) => r.push(String(v));
    x.wc_init();
    i(x.wc_carrier(3));
    i(x.wc_axis(NaN, n2)); i(x.wc_axis(Infinity, n2)); i(x.wc_axis(-0.1, n2)); i(x.wc_axis(1.1, n2));
    i(x.wc_axis((1.0 + 1e-9) * n0, (1.0 + 1e-9) * n2));
    i(x.wc_table(0, 1)); i(x.wc_table(129, 1)); i(x.wc_table(1, 4097));
    i(x.wc_gtab(0, 0, 0.0));
    i(x.wc_table(2, 3));
    i(x.wc_gtab(0, 1, 0.5)); i(x.wc_gtab(2, 0, 0.5)); i(x.wc_gtab(0, 15, 0.5));
    i(x.wc_gtab(0, 0, -1e-300)); i(x.wc_gtab(0, 0, 2.0000000000000004)); i(x.wc_gtab(0, 0, NaN));
    for (let slot = 0; slot < 29; slot++) i(x.wc_gtab(Math.floor(slot / 15), slot % 15, slot / 16.0));
    i(x.wc_mode(0, 0)); i(x.wc_mode(2, 1)); i(x.wc_mode(1, 2)); i(x.wc_mode(1, 1)); i(x.wc_mode(2, 0)); i(x.wc_mode(3, 0));
    i(x.wc_carrier(3));
    i(x.wc_gtab(1, 14, 0.25));
    i(x.wc_table(2, 3));
    for (let slot = 0; slot < 30; slot++) i(x.wc_gtab(Math.floor(slot / 15), slot % 15, (30 - slot) / 16.0));
    i(x.wc_mode(0, 1)); i(x.wc_mode(1, 0));
    i(x.wc_carrier(3));
    i(x.wc_mode(2, 1));
    i(x.wc_carrier(3));
    i(x.wc_carrier(4));
    i(x.wc_wscale(0.0)); i(x.wc_wscale(4.000000000000001)); i(x.wc_wscale(1.3));
    i(x.wc_fset(0, NaN, 0.0, 0.0)); i(x.wc_fset(3, 0.0, 0.0, 1.0)); i(x.wc_fset(1, 0.6, 0.0, 0.8));
    r.push(hex(x.wc_flav(1, 3))); r.push(hex(x.wc_flav(1, 0))); r.push(hex(x.wc_flav(3, 0)));
    const dig = fnvFast(Buffer.concat([w.flavBytes(), w.rentBytes(), w.header()]));
    return `,"refuse":{"returns":[${r.map((v) => `"${v}"`).join(',')}],"refusals":${x.wc_refusals()},"digest":${hd(dig)}}`;
  } },
};
const ORDER = ['axes', 'b8', 'nodes', 'held', 'moving_scaled', 'axis_clears', 'imitation', 'over', 'refuse'];

// ---------------------------------------------------------------------------------------------------------------- WA1
const GATES = ['WA1', 'WA3', 'WA6'];
const fails = {}, info = {};
const fail = (g, m) => { if (!(g in fails)) fails[g] = m; };
const pinsText = readFileSync(pinsPath, 'utf8');
const headOf = (s) => s.slice(0, s.indexOf(',"axes":['));
function sectionOf(s, name) {
  const at = s.indexOf(`,"${name}":`);
  if (at < 0) return null;
  const nexts = ORDER.slice(ORDER.indexOf(name) + 1).map((n) => s.indexOf(`,"${n}":`, at + 1)).filter((v) => v > 0);
  const end = nexts.length ? Math.min(...nexts) : s.lastIndexOf('}');
  return s.slice(at, end);
}
const exportsHave = (names) => names.every((n) => typeof k0.x[n] === 'function');
const t0 = performance.now();
const mine = [`{"spec":"SPEC_WC_AMEND1","trig":"kernel","nodes45_digest":${hd(kDigest(rows.nodes_k))},"held108_digest":${hd(kDigest(rows.held_k))}`];
const read = [], unread = [];
if (mine[0] !== headOf(pinsText)) fail('WA1', `header: ${mine[0]} vs ${headOf(pinsText)}`);
for (const name of ORDER) {
  const sec = SECTIONS[name];
  if (!exportsHave(sec.needs)) { unread.push(`${name} (export ${sec.needs.filter((n) => typeof k0.x[n] !== 'function').join(', ')} absent)`); continue; }
  const got = sec.run();
  mine.push(got);
  const want = sectionOf(pinsText, name);
  if (got !== want) {
    let j = 0; while (j < got.length && got[j] === want?.[j]) j++;
    fail('WA1', `section ${name} differs at char ${j}: kernel …${got.slice(Math.max(0, j - 80), j + 60)}… pins …${(want ?? '').slice(Math.max(0, j - 80), j + 60)}…`);
  }
  read.push(`${name} (${got.length} chars)`);
}
const whole = mine.join('') + '}\n';
if (unread.length === 0 && whole !== pinsText) fail('WA1', 'the whole text differs from pinswca.json');
if (dumpPath) writeFileSync(dumpPath, whole);
info.WA1 = `sections equal to pinswca.json: ${read.join(', ')}${unread.length ? '; not read at this build step: ' + unread.join('; ') : '; the whole file byte for byte'} (${((performance.now() - t0) / 1000).toFixed(1)} s)`;

// ---------------------------------------------------------------------------------------------------------------- WA3 (kernel half)
if (!SKIP.has('WA3')) {
  const run = (extra) => spawnSync('node', [...extra, join(here, 'gatewc.mjs'), wasmPath, join(here, 'pinswc.json'), '--json', '--skip=WCG8'], { encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, WCA_ROWS: rowsPath } });
  const verdict = (r) => { const last = (r.stdout || '').trim().split('\n').reverse().find((l) => l.startsWith('{')); try { return JSON.parse(last); } catch { return null; } };
  const plain = run([]);
  const vp = verdict(plain);
  const wcg3 = (plain.stdout || '').split('\n').find((l) => l.startsWith('WCG3')) ?? '';
  const ins = run(['--import', join(here, 'wca_record_preload.mjs')]);
  const vi = verdict(ins);
  const insNote = (ins.stdout || '').split('\n').find((l) => l.startsWith('wca_record_preload')) ?? '';
  const okP = vp && Object.values(vp).every(Boolean);
  const okI = vi && Object.values(vi).every(Boolean);
  if (!okP) fail('WA3', `the frozen gatewc.mjs on the amended kernel: ${JSON.stringify(vp)} ${(plain.stdout || '').split('\n').filter((l) => /FAIL/.test(l)).join(' | ').slice(0, 300)} ${(plain.stderr || '').slice(-200)}`);
  if (!okI) fail('WA3', `with the inserts: ${JSON.stringify(vi)} ${(ins.stdout || '').split('\n').filter((l) => /FAIL/.test(l)).join(' | ').slice(0, 300)} ${(ins.stderr || '').slice(-200)}`);
  info.WA3 = `frozen gatewc.mjs unedited: ${JSON.stringify(vp)}; with ${insNote.replace('wca_record_preload: ', '')}: ${JSON.stringify(vi)}; ${wcg3.trim()}`;
}

// ---------------------------------------------------------------------------------------------------------------- WA6 (module) and WA7
{
  const w = new E();
  const pagesBefore = w.mem.buffer.byteLength / 65536;
  const imps = WebAssembly.Module.imports(MOD).length;
  const wat = execFileSync('wasm-tools', ['print', wasmPath], { maxBuffer: 1 << 28 }).toString();
  const grows = (wat.match(/memory\.grow/g) || []).length;
  const decl = /\(memory \(;0;\) (\d+) (\d+)\)/.exec(wat);
  // after every script above, on a fresh instance and on the first one
  const pagesAfter = k0.x.memory.buffer.byteLength / 65536;
  info.WA6 = `imports ${imps}, memory.grow ${grows}, pages before ${pagesBefore} after ${pagesAfter}, declared ${decl ? decl[1] + ' ' + decl[2] : '?'} (the earlier tiers: regimewca.sh)`;
  if (imps !== 0) fail('WA6', `imports ${imps}`);
  if (grows !== 0) fail('WA6', `memory.grow ${grows}`);
  if (pagesBefore !== PAGES || pagesAfter !== PAGES) fail('WA6', `pages ${pagesBefore} ${pagesAfter}`);
  if (!decl || decl[1] !== '509' || decl[2] !== '509') fail('WA6', `declared ${decl}`);
}
if (!SKIP.has('WA7') && typeof k0.x.wc_axis === 'function') {
  const w = new E();
  const [n0, n2] = rows.axis(AXIS_ONE);
  w.x.wc_init(); w.x.wc_params(0.02, 0.02, 0.01, 0, 1); w.x.wc_carrier(HALF16); w.x.wc_reads(0, 4096, 1); w.x.wc_axis(n0, n2);
  for (let b = 0; b < 50; b++) w.x.wc_beat(1);
  const ts = performance.now();
  for (let b = 0; b < 500; b++) w.x.wc_beat(1);
  info.WA7 = `kernel ${((performance.now() - ts) / 500 * 1000).toFixed(1)} us per beat (HALF16, mask {0}, axis 37 deg, single thread); WCG8's frozen figure 42 to 49 us`;
}

for (const g of GATES) {
  if (SKIP.has(g)) { console.log(`${g}: skipped`); continue; }
  console.log(`${g}: ${g in fails ? 'FAIL ' + fails[g] : 'PASS'}${info[g] ? '  ' + info[g] : ''}`);
}
if (info.WA7) console.log(`WA7 (reported): ${info.WA7}`);
const nfail = GATES.filter((g) => !SKIP.has(g) && g in fails).length;
console.log(`WC amendment 1 kernel: ${GATES.length - [...SKIP].filter((g) => GATES.includes(g)).length - nfail} of ${GATES.length - [...SKIP].filter((g) => GATES.includes(g)).length} gates green`);
if (JSON_OUT) console.log(JSON.stringify(Object.fromEntries(GATES.filter((g) => !SKIP.has(g)).map((g) => [g, !(g in fails)]))));
process.exit(nfail ? 1 : 0);
