// SPEC_WC amendment 3's kernel gate (SPEC_WC_AMEND3.md sections 2 and 3): WB1 (full), every script of the section "full" run on
// the kernel, the same text as words_pins_a3::pins_a3_json on the referee in kernel mode, compared section by section and whole
// with pinswcc.json. The kernel never forms a matrix: every entry is read from bmats_a3.json (the referee's bits, platform mode)
// and written with wc_bmat. gatewcb.mjs (amendment 2's gates) is not edited.
// usage: node gatewcc.mjs [kernel_wc.wasm] [pinswcc.json] [--rows wca_rows.json] [--bmats bmats_a3.json] [--dump path] [--json]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { instantiate, hex, HEADWC, F0, F1, F2, RENT, PAGES } from './wclib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const VALUED = ['--rows', '--bmats', '--dump'];
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
const JSON_OUT = argv.includes('--json');
const pos = argv.filter((a, i) => !a.startsWith('--') && !VALUED.includes(argv[i - 1]));
const wasmPath = pos[0] ?? join(here, 'kernel_wc.wasm');
const pinsPath = pos[1] ?? join(here, 'pinswcc.json');
const rowsPath = opt('--rows') ?? join(here, 'wca_rows.json');
const bmatsPath = opt('--bmats') ?? join(here, 'bmats_a3.json');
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

// ---------------------------------------------------------------------------------------------------------------- rows and matrices
const R = JSON.parse(readFileSync(rowsPath, 'utf8'));
const mat = (a) => a.map((r) => r.map(fromHex));
const rows = { axes: mat(R.axes), half_g: mat(R.half128_g) };
rows.axis = (d) => { const r = rows.axes.find((a) => a[0] === d); if (!r) throw new Error('axis not in the rows ' + d); return [r[1], r[2]]; };

const HEADER_D = 37.0;
const H3 = [0.03, 0.1], S3 = [0.7, 1.3];
const T_MOVE = 256;
const PLACES3 = (1 << 0) | (1 << 5) | (1 << 10);
const AT = [1, 2, 10, 100, 4000], AT_OFF = [1, 2, 10, 100], AT_MOVE = [1, 2, 10, 100, 256];
const SETS = [0x1880, 0x1480, 0xFFFF, 0x0114, 0x1440, 0x0003, 0xFFFC];
const HALF16 = 0, CORNERS = 1, TABLE = 3;
const MOVE_CASES3 = [[HALF16, 1], [HALF16, 1 << 5], [HALF16, 1 << 10], [HALF16, 1 << 15], [TABLE, 1], [CORNERS, 1]];

// bmats_a3.json, positionally (words_pins_a3::Bmats3::to_json's order)
const bmText = readFileSync(bmatsPath, 'utf8');
const bm = (() => {
  const toks = bmText.split('"0x').slice(1).map((t) => fromHex('0x' + t.slice(0, 16)));
  let k = 0;
  const next = () => { if (k >= toks.length) throw new Error('bmats3: short'); return toks[k++]; };
  const take = (n) => Array.from({ length: n }, next);
  const axes = [take(3), take(3), take(3)];
  const stationary = [], moving = [];
  for (let a = 0; a < 3; a++) for (let j = 0; j < H3.length; j++) stationary.push({ axis: a, h: next(), b: take(9) });
  for (let a = 0; a < 3; a++) for (let j = 0; j < S3.length; j++) moving.push({ axis: a, s: next(), list: Array.from({ length: T_MOVE }, () => take(18)) });
  if (k !== toks.length) throw new Error('bmats3: long');
  return { axes, stationary, moving, plant: Number(/"plant":(\d+)/.exec(bmText)[1]) };
})();

// ---------------------------------------------------------------------------------------------------------------- the engine
const k0 = instantiate(wasmPath);
const MOD = k0.module;
const IO = {};
for (const im of WebAssembly.Module.imports(MOD)) { IO[im.module] ??= {}; IO[im.module][im.name] = im.kind === 'function' ? () => 0 : im.kind === 'memory' ? new WebAssembly.Memory({ initial: PAGES, maximum: PAGES }) : 0; }
class E {
  constructor() { this.inst = new WebAssembly.Instance(MOD, IO); this.x = this.inst.exports; this.mem = this.x.memory; }
  dv() { return new DataView(this.mem.buffer); }
  ns() { return this.dv().getInt32(HEADWC + 4, true); }
  f(i) { const d = this.dv(); return [d.getFloat64(F0 + 8 * i, true), d.getFloat64(F1 + 8 * i, true), d.getFloat64(F2 + 8 * i, true)]; }
  rent(i) { return this.dv().getFloat64(RENT + 8 * i, true); }
  flavBytes() { const n = this.ns(); const u = new Uint8Array(this.mem.buffer); return Buffer.concat([u.slice(F0, F0 + 8 * n), u.slice(F1, F1 + 8 * n), u.slice(F2, F2 + 8 * n)]); }
  rentBytes() { const n = this.ns(); return Buffer.from(new Uint8Array(this.mem.buffer).slice(RENT, RENT + 8 * n)); }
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
function beatScript(w) {
  const rws = [], rets = [];
  for (let b = 1; b <= 4000; b++) {
    const r = w.x.wc_beat(1);
    if (AT.includes(b)) { rets.push(q(r)); rws.push(`{"beat":${b},"state":${stateJson(w, false)}}`); }
  }
  w.x.wc_save();
  for (let b = 1; b <= 100; b++) {
    const r = w.x.wc_beat(0);
    if (AT_OFF.includes(b)) { rets.push(q(r)); rws.push(`{"beat_off":${b},"state":${stateJson(w, false)}}`); }
  }
  w.x.wc_load();
  w.x.wc_push(1.0);
  return [rws, rets, stateJson(w, false)];
}
function loadTable(w, g, modes) {
  must(w.x.wc_table(g.length, modes.length), 'wc_table');
  g.forEach((row, m) => row.forEach((x, s) => must(w.x.wc_gtab(m, s, x), 'wc_gtab')));
  modes.forEach((m, i) => must(w.x.wc_mode(i, m), 'wc_mode'));
}
const writeB = (w, b9) => b9.forEach((x, k) => must(w.x.wc_bmat(0, k, x), 'wc_bmat'));
const write18 = (w, x18) => x18.forEach((x, k) => must(w.x.wc_bmat(Math.floor(k / 9), k % 9, x), 'wc_bmat'));

// section 2's setup, amendment 2's call order
function setup3(w, carrier, h, moving, mask, s) {
  const [n0, n2] = rows.axis(HEADER_D);
  w.x.wc_init();
  must(w.x.wc_axis(n0, n2), 'wc_axis');
  if (carrier === TABLE) loadTable(w, rows.half_g, Array.from({ length: 128 }, (_, i) => i));
  must(w.x.wc_carrier(carrier), 'wc_carrier');
  if (moving) must(w.x.wc_params(0.02, 0.02, 0.01, 1, T_MOVE), 'wc_params');
  else must(w.x.wc_params(0.02, h, 0.01, 0, 1), 'wc_params');
  must(w.x.wc_reads(0, w.ns(), mask), 'wc_reads');
  if (s !== 1.0) must(w.x.wc_wscale(s), 'wc_wscale');
  must(w.x.wc_kind(1), 'wc_kind');
}
function movingK1(w, list, full) {
  const rws = [];
  for (let b = 1; b <= T_MOVE; b++) {
    write18(w, list[b - 1]);
    const r = w.x.wc_beat(0);
    if (AT_MOVE.includes(b)) { let s = stateJson(w, full); if (full) s = withSets(w, s); rws.push(`{"beat":${b},"ret":${q(r)},"state":${s}}`); }
  }
  return rws;
}

// ---------------------------------------------------------------------------------------------------------------- the sections
const SECTIONS = {
  matrices() { return `,"matrices":{${bmText.slice(bmText.indexOf('"axes"'), bmText.length - 2)}}`; },
  held() {
    const parts = [];
    for (const { axis, h, b } of bm.stationary) for (const carrier of [HALF16, TABLE]) for (const mask of [1, PLACES3]) {
      const w = new E();
      setup3(w, carrier, h, false, mask, 1.0);
      writeB(w, b);
      const [r, rets, push] = beatScript(w);
      parts.push(`{"axis":${axis},"h":${q(h)},"carrier":${carrier},"mask":${mask},"rows":[${r.join(',')}],"returns":[${rets.join(',')}],"push":${push}}`);
    }
    return `,"held":[${parts.join(',')}]`;
  },
  moving() {
    const parts = [];
    for (const { axis, s, list } of bm.moving) for (const [carrier, mask] of MOVE_CASES3) {
      const w = new E();
      setup3(w, carrier, 0.02, true, mask, s);
      const r = movingK1(w, list, carrier === CORNERS);
      parts.push(`{"axis":${axis},"s":${q(s)},"carrier":${carrier},"mask":${mask},"rows":[${r.join(',')}]}`);
    }
    return `,"moving":[${parts.join(',')}]`;
  },
};
const ORDER = Object.keys(SECTIONS);

// ---------------------------------------------------------------------------------------------------------------- WB1 (full)
const fails = {}, info = {};
const fail = (g, m) => { if (!(g in fails)) fails[g] = m; };
{
  const pinsText = readFileSync(pinsPath, 'utf8');
  const head = '{"spec":"SPEC_WC_AMEND3","trig":"kernel"';
  const t0 = performance.now();
  const mine = [head];
  const read = [];
  let off = head.length;
  if (pinsText.slice(0, off) !== head) fail('WB1full', 'header differs');
  for (const name of ORDER) {
    let got;
    try { got = SECTIONS[name](); } catch (e) { fail('WB1full', `section ${name}: the kernel's script stopped: ${e.message}`); read.push(`${name} (stopped)`); break; }
    mine.push(got);
    const want = pinsText.slice(off, off + got.length);
    off += got.length;
    if (got !== want) {
      let j = 0; while (j < got.length && got[j] === want?.[j]) j++;
      fail('WB1full', `section ${name} differs at char ${j}: kernel …${got.slice(Math.max(0, j - 80), j + 60)}… pins …${(want ?? '').slice(Math.max(0, j - 80), j + 60)}…`);
    }
    read.push(`${name} (${got.length} chars)`);
  }
  const whole = mine.join('') + '}\n';
  if (whole !== pinsText && !('WB1full' in fails)) fail('WB1full', 'the whole text differs from pinswcc.json');
  if (dumpPath) writeFileSync(dumpPath, whole);
  info.WB1full = `sections equal to pinswcc.json: ${read.join(', ')}; ${whole === pinsText ? 'the whole file byte for byte' : 'the whole file differs'}; 24 held and 36 moving runs on ${bm.stationary.length + 2 * T_MOVE * bm.moving.length} matrices (${((performance.now() - t0) / 1000).toFixed(1)} s)`;
}

const verdict = { WB1full: !('WB1full' in fails) };
console.log(`WB1full: ${verdict.WB1full ? 'PASS' : 'FAIL ' + fails.WB1full}  ${info.WB1full ?? ''}`);
console.log(`WC amendment 3 kernel (bmats plant ${bm.plant}): ${Object.values(verdict).filter(Boolean).length} of ${Object.keys(verdict).length} gates green`);
if (JSON_OUT) console.log(JSON.stringify(verdict));
process.exit(Object.values(verdict).every(Boolean) ? 0 : 1);
