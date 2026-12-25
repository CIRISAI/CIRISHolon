// The S5k tests (briefs/BENCH.md, brief 8, section 5): the bench, on the bench module.
// usage: node gate5k.mjs [path/to/kernel_s5k.wasm] [--no-cost] [--no-flow] [--first] [--older-from dir]
//   reads ./pins5k.json, ./pins5k.sha256 and ./pins5f.sha256; the scripts are ./scripts5k.mjs;
//   for K2 it reads the six older modules and their fragments (from dir when --older-from is given: a planted
//   fault's copies) and runs ./gate5f.mjs --no-cost --no-phases on the bench module (--no-flow leaves that run
//   out: the planted faults' runs); for K9 it runs ./step_time5k.mjs in five processes, one after another
//   (--no-cost leaves K9 unread: the planted faults but one, and CI). --first stops at the first red test (a
//   quick reading of a planted fault).
// K is kernel_s5k.wasm (1,180 pages): src_s5k/00_memory.wat, the seven other fragments of the flow module,
// src_s5k/9i_bench5.wat and the generated ice table src_s5k/9j_table5k.wat.
// K0 is the referee's (cargo test --release -p holon-kernel-ref --test kernel5k_ref) and is read before this file.
// K1 bits, K2 nothing moved, K3 the column, K4 the twin, K5 the hold and the zones, K6 the bins, K7 the refusals,
// K8 regime, K9 cost and K10 the ice holds run here.
// A fresh module instance before every script. A script that traps is read no further and K1 is red. The table's
// digest, the column's sites, the twin's hold, zones and bins, the sums and the bars are this file's own arithmetic
// on the module's memory and its readings.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import * as S from './scripts5k.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const oi = args.indexOf('--older-from');
const paths = args.filter((a, i) => !a.startsWith('--') && !(oi >= 0 && i === oi + 1));
const OLDER = oi >= 0 ? resolve(args[oi + 1]) : here;
const NO_COST = args.includes('--no-cost'), NO_FLOW = args.includes('--no-flow'), FIRST = args.includes('--first');
const readJson = (name) => (existsSync(join(here, name)) ? JSON.parse(readFileSync(join(here, name), 'utf8')) : null);
const pins = readJson('pins5k.json');

const GATES = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'K8', 'K9', 'K10'].filter((g) => !(g === 'K9' && NO_COST));
const NAMES = { K1: 'bits', K2: 'nothing moved', K3: 'the column', K4: 'the twin', K5: 'the hold and the zones', K6: 'the bins', K7: 'the refusals', K8: 'regime', K9: 'cost', K10: 'the ice holds' };
const TAIL = NO_COST ? ' (K9 not read)' : '';
const fails = {};
const fail = (g, msg) => {
  (fails[g] ??= []).push(msg);
  if (FIRST) { console.log(`${g} ${NAMES[g]}: FAIL (${msg})`); console.log(`S5k kernel tests: red at ${g}, read no further (--first)`); process.exit(1); }
};
const reads = {};
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
function bail(msg) {
  console.log(`gate5k: ${msg}`);
  console.log(`S5k kernel tests: 0/${GATES.length}${TAIL}`);
  process.exit(1);
}
if (!pins) bail('pins5k.json absent (cargo run --release -p holon-kernel-ref --example pin5k writes it)');

const { hex64, f64hex, KB5, KBIN5, KICE5, R5, V5, MTYPE5, MOLTYPE5, CONST5, H } = S;
const hx = (v) => '0x' + (v >>> 0).toString(16).toUpperCase();
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const fromBits = (b) => { const v = new DataView(new ArrayBuffer(8)); v.setBigUint64(0, b); return v.getFloat64(0); };
// S5's constants by their bits (99_water5.wat's globals)
const K_B = fromBits(0x3F81072C479B44F6n), ACCEL = 100.0, DT = fromBits(0x3F647AE147AE147Bn), OH = fromBits(0x3FEEA161E4F765FEn);
const U = 2 ** -53;
const EXPORTS = ['k_reset', 'k_column', 'k_zone', 'k_bins', 'k_hold', 'k_steps', 'k_heat', 'k_held', 'k_zone_n', 'k_zone_t', 'k_count', 'k_refusals', 'k_why', 'k_digest'];

const P = { path: paths[0] ?? join(here, 'kernel_s5k.wasm') };
if (!existsSync(P.path)) bail(`${P.path} absent`);
P.file = P.path.split('/').pop();
P.bytes = readFileSync(P.path);
try { P.mod = new WebAssembly.Module(P.bytes); } catch (e) { bail(`${P.file} is not a module: ${String(e.message).slice(0, 200)}`); }
const fresh = () => S.fresh(P.mod);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---- K8: regime (read first: it is the cheapest) ----------------------------------------------------------------------
{
  const imports = WebAssembly.Module.imports(P.mod);
  if (imports.length) fail('K8', `${P.file} imports ${imports.length} names`);
  const vt = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', P.path], { encoding: 'utf8' });
  if (vt.status !== 0) fail('K8', `wasm-tools validate, with the four features off: ${String(vt.stderr || vt.error || '').trim().slice(0, 200)}`);
  const pr = spawnSync('wasm-tools', ['print', P.path], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (pr.status !== 0) fail('K8', 'wasm-tools print fails');
  else {
    const mem = /\(memory \(;0;\) (\d+) (\d+)\)/.exec(pr.stdout);
    if (!mem || +mem[1] !== S.PAGES || +mem[2] !== S.PAGES) fail('K8', `memory ${mem ? mem[1] + ' ' + mem[2] : 'not found'}, want ${S.PAGES} ${S.PAGES}`);
    const globals = {};
    for (const g of pr.stdout.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)) globals[g[1]] = Number(g[2]) >>> 0;
    const want = { KB5, KBIN5, KICE5 };
    for (const [nm, v] of Object.entries(want)) if (globals[nm] !== v) fail('K8', `the base ${nm} is ${nm in globals ? hx(globals[nm]) : 'absent'}, B1 has ${hx(v)}`);
    const added = Object.entries(globals).filter(([nm, v]) => v >= S.FLOW_END && v < S.MEM_END && !(nm in want));
    if (added.length) fail('K8', `a global names an address in the bench's page that B1 does not: ${added.map(([nm, v]) => `${nm} ${hx(v)}`).join(', ')}`);
    const data = [...pr.stdout.matchAll(/\(data \(;\d+;\) \(i32\.const (-?\d+)\)/g)].map((x) => Number(x[1]) >>> 0).filter((at) => at >= S.FLOW_END);
    if (data.length !== 1 || data[0] !== KICE5) fail('K8', `the data above the flow's pages is at ${data.map(hx).join(', ') || 'no address'}, not at ${hx(KICE5)} alone`);
  }
  const regions = [['KB5', KB5, 4096], ['KBIN5', KBIN5, S.KBIN_BYTES], ['KICE5', KICE5, S.KICE_BYTES]];
  for (let i = 0; i < regions.length; i++) {
    const [nm, at, n] = regions[i];
    if (at < S.FLOW_END || at + n > S.MEM_END) fail('K8', `${nm} at ${hx(at)} with ${n} bytes is not inside the bench's page`);
    if (i > 0 && regions[i - 1][1] + regions[i - 1][2] > at) fail('K8', `${regions[i - 1][0]} and ${nm} overlap`);
  }
  const flowPath = join(OLDER, 'kernel_s5f.wasm');
  const have = WebAssembly.Module.exports(P.mod).map((e) => e.name);
  if (existsSync(flowPath)) {
    let older = null;
    try { older = WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(flowPath))).map((e) => e.name); } catch { fail('K8', 'kernel_s5f.wasm is not a module'); }
    if (older) {
      const want = [...older, ...EXPORTS];
      const missing = want.filter((n) => !have.includes(n)), extra = have.filter((n) => !want.includes(n));
      if (missing.length || extra.length || have.length !== want.length) fail('K8', `the exports are not the flow's ${older.length} and section 1's ${EXPORTS.length}: missing ${missing.join(' ') || 'none'}, more ${extra.join(' ') || 'none'}`);
      else if (!('K8' in fails)) read('K8', `no imports; the validator passes with relaxed-simd, bulk-memory, threads and reference-types off; memory ${S.PAGES} ${S.PAGES}; the three bases are B1's, their regions disjoint and inside the bench's page, and the one data segment above the flow's pages is the ice table's; ${have.length} exports, the flow's ${older.length} and section 1's ${EXPORTS.length}`);
    }
  } else fail('K8', 'kernel_s5f.wasm absent');
  try { const m = fresh(); if (m.buf.byteLength !== S.MEM_END) fail('K8', `the memory holds ${m.buf.byteLength} bytes`); } catch (e) { fail('K8', `the module does not start: ${String(e.message).slice(0, 200)}`); }
}

// ---- K2 (1): the older modules and the fragments are the committed bytes -------------------------------------------
{
  const listPath = join(here, 'pins5k.sha256'), olderList = join(here, 'pins5f.sha256');
  const rowsOf = (p) => Object.fromEntries(readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => { const [h, f] = l.trim().split(/\s+/); return [f, h]; }));
  const want = ['kernel_s5.wasm', 'kernel_s5m.wasm', 'kernel_s5w.wasm', 'kernel_s5t.wasm', 'kernel_s5p.wasm', 'kernel_s5f.wasm',
    'src_s5/00_memory.wat', 'src_s5/99_water5.wat', 'src_s5/9a_table5.wat', 'src_s5/9b_table5b.wat', 'src_s5m/00_memory.wat', 'src_s5w/00_memory.wat', 'src_s5w/9c_walk5.wat',
    'src_s5t/00_memory.wat', 'src_s5t/9d_clock5.wat', 'src_s5p/00_memory.wat', 'src_s5p/9e_phase5.wat', 'src_s5f/00_memory.wat', 'src_s5f/9f_flow5.wat'];
  if (!existsSync(listPath)) fail('K2', 'pins5k.sha256 absent');
  else {
    const listed = rowsOf(listPath), older = existsSync(olderList) ? rowsOf(olderList) : {};
    let n = 0, both = 0;
    for (const f of want) {
      if (!(f in listed)) { fail('K2', `pins5k.sha256 does not list ${f}`); continue; }
      if (f in older) { if (older[f] !== listed[f]) fail('K2', `${f}: pins5k.sha256 lists ${listed[f]}, pins5f.sha256 ${older[f]}`); else both++; }
      if (!existsSync(join(OLDER, f))) { fail('K2', `${f} absent`); continue; }
      const h = sha256(readFileSync(join(OLDER, f)));
      if (h !== listed[f]) fail('K2', `${f}: sha256 ${h}, not ${listed[f]}`); else n++;
    }
    if (n === want.length) read('K2', `the six older modules and the thirteen fragments they are built from are the bytes pins5k.sha256 lists; ${both} of the nineteen are listed in pins5f.sha256 too, with the same sha256`);
  }
}

// ---- K1, K2 (3), K7: the scripts against the pins ------------------------------------------------------------------------
const tableFnv = (() => { const m = fresh(); return hex64(m.env.fnvIce); })();
if (tableFnv !== pins.ice.fnv) fail('K1', `the module's ice table has the digest ${tableFnv}, the pins' ${pins.ice.fnv}`);
if (f64hex(S.SIDE) !== pins.column.side || f64hex(S.RISE) !== pins.column.rise || f64hex(S.HEAD) !== pins.column.head || f64hex(S.DT) !== pins.dt || f64hex(DT) !== pins.dt)
  fail('K1', 'the scripts\' column or step is not the pins\'');
const upper = (m) => sha256(m.u8.subarray(S.CLK5, S.FLOW_END));
const ms = {};
let records = 0, upperRead = 0;
const refuseCalls = [];
for (const name of S.NAMES) {
  const ops = S.script(name), pin = pins.scripts.find((s) => s.name === name);
  if (!pin) { fail('K1', `${name}: not in the pins`); continue; }
  if (ops.length !== pin.ops || hex64(S.fnvText(S.opsText(ops))) !== pin.ops_fnv) { fail('K1', `${name}: this file's calls are not the referee's (ops_fnv ${pin.ops_fnv})`); continue; }
  const m = fresh(), t0 = performance.now();
  let k = 0, booted = null, firstBad = -1;
  try {
    for (; k < ops.length; k++) {
      const rec = S.record(m, S.call(m, ops[k]));
      if (k === 0) booted = upper(m);
      if (name === 'refuse') refuseCalls.push(rec);
      if (firstBad < 0 && !same(rec, pin.calls[k])) {
        firstBad = k;
        const at = rec.findIndex((x, i) => x !== pin.calls[k][i]);
        fail('K1', `${name}: call ${k + 1} (${S.text(ops[k])}): ${pins.call_fields[at]} is ${rec[at]}, the pins' ${pin.calls[k][at]}`);
      }
      records++;
    }
  } catch (e) { fail('K1', `${name}: a trap at call ${k + 1} (${S.text(ops[k])}): ${String(e.message).slice(0, 120)}`); continue; }
  const rd = S.readAll(m);
  if (!same(rd, pin.read)) {
    const key = Object.keys(pin.read).find((q) => !same(rd[q], pin.read[q]));
    fail('K1', `${name}: the last state's ${key} is not the pins'`);
  }
  if (upper(m) !== booted) fail('K2', `${name}: a byte of the clock's, the phases' or the flow's regions (${hx(S.CLK5)} to ${hx(S.FLOW_END)}) moved after the boot`); else upperRead++;
  ms[name] = performance.now() - t0;
}
if (!('K1' in fails)) read('K1', `the six scripts' ${records} records and six last states are the pins' by bits; the module's ice table has the pins' digest ${tableFnv}; each script's text of its calls has the pins' ops_fnv`);

// K7: refuse, by this file's own list
{
  const want = S.refused();
  if (!same(want, pins.refused)) fail('K7', 'this file\'s list of refuse\'s refusals is not the referee\'s');
  const codes = new Set(want.map((w) => w[2]));
  for (let c = 1; c <= 13; c++) if (!codes.has(c)) fail('K7', `code ${c} is not in refuse`);
  if (refuseCalls.length !== S.script('refuse').length) fail('K7', `refuse was read to call ${refuseCalls.length}`);
  else {
    let refusals = 0, inits = 0, moved = 0, wrong = 0;
    for (let k = 0; k < refuseCalls.length; k++) {
      const c = refuseCalls[k], w = want.find((x) => x[0] === k + 1);
      if (w) {
        refusals++; if (w[1] === 0) inits++;
        if (c[0] !== String(w[1]) || c[1] !== w[2] || c[2] !== refusals || c[3] !== inits) { wrong++; fail('K7', `refuse: call ${k + 1} returns ${c[0]} with kwhy ${c[1]}, krefusals ${c[2]} and init_refusals5 ${c[3]}; B9 has ${w[1]}, ${w[2]}, ${refusals} and ${inits}`); }
        if (c[4] !== refuseCalls[k - 1][4] || c[5] !== refuseCalls[k - 1][5]) { moved++; fail('K7', `refuse: call ${k + 1}, refused, moved a digest`); }
      } else if (c[2] !== refusals || c[3] !== inits) { wrong++; fail('K7', `refuse: call ${k + 1} is counted as refused and B9 does not refuse it`); }
    }
    if (!wrong && !moved) read('K7', `refuse: ${refuseCalls.length} calls, ${refusals} refused with B9's returns and the codes 1 to 13, ${inits} of them k_column's, counted in init_refusals5 too; no refused call moves m_state_digest or k_digest`);
  }
}

// ---- K3: the column ---------------------------------------------------------------------------------------------------------
const X2 = [0, 0, 1, 1, 1, 1, 0, 0], Y6 = [2, 2, 1, 1, 5, 5, 4, 4], Z16 = [1, 7, 9, 15, 1, 7, 9, 15];
// each type's four bonds by this file's own search: squared length 36 in units of (a/2, b/6, c/16), ordered by (dj, dl, di, t')
function ownBonds() {
  const out = [];
  for (let t = 0; t < 8; t++) {
    const found = [];
    for (let dj = -1; dj <= 1; dj++) for (let dl = -1; dl <= 1; dl++) for (let di = -1; di <= 1; di++) for (let t2 = 0; t2 < 8; t2++) {
      const x = 2 * di + X2[t2] - X2[t], y = 6 * dj + Y6[t2] - Y6[t], z = 16 * dl + Z16[t2] - Z16[t];
      if (24 * x * x + 8 * y * y + z * z === 36) found.push({ di, dj, dl, t2 });
    }
    out.push(found);
  }
  return out;
}
const BONDS = ownBonds();
function columnCheck(m, nz, label) {
  const d = m.d, u8 = m.u8, n = d.getInt32(H.n5, true);
  const bad = (msg) => fail('K3', `${label}: ${msg}`);
  if (n !== 120 * nz) return bad(`n5 is ${n}, not ${120 * nz}`);
  if (d.getInt32(H.scene5, true) !== 7) bad(`scene5 is ${d.getInt32(H.scene5, true)}`);
  if (d.getFloat64(H.side5, true) !== S.SIDE || d.getFloat64(H.floor5, true) !== 0.0 - S.HEAD || d.getFloat64(H.ceil5, true) !== (nz * S.RISE) + S.HEAD) bad('side5, floor5 or ceil5 is not B4\'s');
  // the table's bonds are this file's
  for (let t = 0; t < 8; t++) {
    if (BONDS[t].length !== 4) return bad(`type ${t} has ${BONDS[t].length} bonds of squared length 36`);
    for (let k = 0; k < 4; k++) {
      const at = KICE5 + 16 * t + 4 * k, b = BONDS[t][k];
      if (d.getInt8(at) !== b.di || d.getInt8(at + 1) !== b.dj || d.getInt8(at + 2) !== b.dl || u8[at + 3] !== b.t2) return bad(`the table's bond ${k} of type ${t} is not this file's`);
    }
  }
  const r = (s, c) => d.getFloat64(R5 + 24 * s + 8 * c, true);
  // every velocity +0.0
  for (let s = 0; s < 3 * n; s++) for (let c = 0; c < 3; c++) if (d.getBigUint64(V5 + 24 * s + 8 * c, true) !== 0n) return bad(`site ${s} is not at rest`);
  // constraints to SHAKE's bar: type 0's three, read from its row
  const row = MOLTYPE5, nc = d.getInt32(row + 4, true);
  let badCons = 0;
  for (let q = 0; q < n; q++) for (let c = 0; c < nc; c++) {
    const a = d.getInt32(row + 72 + 16 * c, true), b = d.getInt32(row + 76 + 16 * c, true), dist = d.getFloat64(row + 80 + 16 * c, true);
    let s2 = 0; for (let x = 0; x < 3; x++) { const e = r(3 * q + a, x) - r(3 * q + b, x); s2 += e * e; }
    if (!(Math.abs((dist * dist) - s2) / (dist * dist) < 1e-12)) badCons++;
  }
  if (badCons) bad(`${badCons} constraints are past SHAKE's bar`);
  // B4's sites by this file's arithmetic
  const half = (104.52 / 2) * Math.PI / 180, sn = Math.sin(half), cs = Math.cos(half);
  const unit = (t, k) => {
    const b = BONDS[t][k];
    const v = [((2 * b.di + X2[b.t2] - X2[t]) * S.SIDE) / 10.0, ((16 * b.dl + Z16[b.t2] - Z16[t]) * S.SIDE) / 48.0, ((6 * b.dj + Y6[b.t2] - Y6[t]) * S.RISE) / 6.0];
    const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    return v.map((x) => x / len);
  };
  let worst = 0, badH = 0, doubled = 0, loose = 0;
  const seen = new Set();
  const image = (e) => e - S.SIDE * Math.round(e / S.SIDE);
  for (let q = 0; q < n; q++) {
    const t = q % 8, cell = Math.floor(q / 8) % 15, i = cell % 5, l = Math.floor(cell / 5), j = Math.floor(q / 120);
    const o = [((2 * i + X2[t]) * S.SIDE) / 10.0, ((16 * l + Z16[t]) * S.SIDE) / 48.0, ((6 * j + Y6[t]) * S.RISE) / 6.0];
    const code = u8[KICE5 + 128 + q], ks = [code & 3, (code >> 2) & 3];
    const u1 = unit(t, ks[0]), u2 = unit(t, ks[1]);
    const sv = [u1[0] + u2[0], u1[1] + u2[1], u1[2] + u2[2]], sl = Math.hypot(...sv), wv = [u1[0] - u2[0], u1[1] - u2[1], u1[2] - u2[2]], wl = Math.hypot(...wv);
    for (let c = 0; c < 3; c++) {
      const b = sv[c] / sl, p = wv[c] / wl;
      worst = Math.max(worst, Math.abs(r(3 * q, c) - o[c]), Math.abs(r(3 * q + 1, c) - (o[c] + b * OH * cs + p * OH * sn)), Math.abs(r(3 * q + 2, c) - (o[c] + b * OH * cs - p * OH * sn)));
    }
    // hydrogen 1 on the code's first bond, hydrogen 2 on its second
    for (let hk = 1; hk <= 2; hk++) {
      const b = BONDS[t][ks[hk - 1]], j2 = j + b.dj;
      if (j2 < 0 || j2 >= nz) { loose++; continue; }
      const want = 120 * j2 + 8 * (5 * ((l + b.dl + 3) % 3) + ((i + b.di + 5) % 5)) + b.t2;
      let best = Infinity, who = -1;
      for (let o2 = 0; o2 < n; o2++) {
        if (o2 === q) continue;
        const ex = image(r(3 * q + hk, 0) - r(3 * o2, 0)), ey = image(r(3 * q + hk, 1) - r(3 * o2, 1)), ez = r(3 * q + hk, 2) - r(3 * o2, 2);
        const e2 = ex * ex + ey * ey + ez * ez;
        if (e2 < best) { best = e2; who = o2; }
      }
      if (who !== want) badH++;
      const key = Math.min(q, want) * 4096 + Math.max(q, want);
      if (seen.has(key)) doubled++; else seen.add(key);
    }
  }
  if (!(worst < 1e-12)) bad(`a site is ${worst.toExponential(2)} A from B4's`);
  if (badH) bad(`${badH} hydrogens do not have their bond's oxygen nearest`);
  if (doubled) bad(`${doubled} bonds hold two hydrogens`);
  if (loose !== 30) bad(`${loose} hydrogens lie on the bonds that leave the column, not 30`);
  return { worst, loose };
}
{
  const out = [];
  for (const [name, nz] of [['col2', 2], ['zone3', 3], ['col10', 10]]) {
    const m = fresh();
    try {
      for (const op of S.script(name).slice(0, 3)) S.call(m, op);
      const c = columnCheck(m, nz, name);
      if (c) out.push(`${nz} cells ${c.worst.toExponential(1)} A`);
    } catch (e) { fail('K3', `${name}: a trap: ${String(e.message).slice(0, 120)}`); }
  }
  if (!('K3' in fails)) read('K3', `after k_column in col2, zone3 and col10: n5, side5, floor5 and ceil5 are B4's; the table's 32 bonds are this file's own; every constraint holds to 1e-12; the farthest site from B4's by this file's arithmetic: ${out.join(', ')}; every hydrogen whose bond is in the column has its bond's oxygen nearest, no bond holds two, and 30 lie on the bonds that leave at the two ends`);
}

// ---- K4, K5, K6: the twin ------------------------------------------------------------------------------------------------------
// The molecule's row, and B7's sums, by this file's arithmetic in the kernel's order
function view(m) {
  const d = m.d;
  const row = (q) => MOLTYPE5 + 168 * d.getInt32(MTYPE5 + 4 * q, true);
  const ns = (rw) => d.getInt32(rw, true), nc = (rw) => d.getInt32(rw + 4, true);
  const mass = (rw, k) => d.getFloat64(rw + 32 + 8 * k, true), mtot = (rw) => d.getFloat64(rw + 64, true);
  const v = (q, k, c) => d.getFloat64(V5 + 72 * q + 24 * k + 8 * c, true);
  const setv = (q, k, c, x) => d.setFloat64(V5 + 72 * q + 24 * k + 8 * c, x, true);
  const height = (q) => d.getFloat64(R5 + 72 * q + 16, true);
  const keOn = (e, q) => {
    const rw = row(q), sites = ns(rw);
    for (let k = 0; k < sites; k++) {
      const vx = v(q, k, 0), vy = v(q, k, 1), vz = v(q, k, 2);
      e = e + (((0.5 * mass(rw, k)) * (((vx * vx) + (vy * vy)) + (vz * vz))) / ACCEL);
    }
    return e;
  };
  const n = () => d.getInt32(H.n5, true);
  const ekin = () => { let e = 0.0; for (let q = 0, nn = n(); q < nn; q++) e = keOn(e, q); return e; };
  const pax = (c) => { let p = 0.0; for (let q = 0, nn = n(); q < nn; q++) { const rw = row(q), sites = ns(rw); for (let k = 0; k < sites; k++) p = p + (mass(rw, k) * v(q, k, c)); } return p; };
  return { d, row, ns, nc, mass, mtot, v, setv, height, keOn, n, ekin, pax };
}
// B7's items 2 to 5 on an instance's memory, by this file's arithmetic
function ownBench(m) {
  const w = view(m), d = w.d, n = w.n();
  if (d.getInt32(KB5 + 8, true) !== 0) {
    const before = w.ekin();
    const p = [w.pax(0), w.pax(1), w.pax(2)];
    let mt = 0.0;
    for (let q = 0; q < n; q++) mt = mt + w.mtot(w.row(q));
    const vc = [p[0] / mt, p[1] / mt, p[2] / mt];
    for (let q = 0; q < n; q++) { const sites = w.ns(w.row(q)); for (let k = 0; k < sites; k++) for (let c = 0; c < 3; c++) w.setv(q, k, c, w.v(q, k, c) - vc[c]); }
    const e5 = w.ekin();
    d.setFloat64(H.ekin5, e5, true);
    d.setFloat64(KB5 + 24, d.getFloat64(KB5 + 24, true) + (e5 - before), true);
  }
  let any = false;
  for (let i = 0; i < 4; i++) {
    const z = KB5 + 64 + 64 * i;
    if (d.getInt32(z, true) === 0) continue;
    any = true;
    const lo = d.getFloat64(z + 16, true), hi = d.getFloat64(z + 24, true), t0 = d.getFloat64(z + 32, true), tau = d.getFloat64(z + 40, true);
    let ke = 0.0, dof = 0, members = 0;
    for (let q = 0; q < n; q++) {
      const h = w.height(q);
      if (h >= lo && h < hi) { ke = w.keOn(ke, q); const rw = w.row(q); dof += 3 * w.ns(rw) - w.nc(rw); members++; }
    }
    let tz = 0.0;
    if (dof > 0) {
      tz = (2.0 * ke) / (K_B * dof);
      const t = Math.max(tz, 1.0);
      const lam = Math.sqrt(Math.max(1.0 + ((DT / tau) * ((t0 / t) - 1.0)), 0.0));
      for (let q = 0; q < n; q++) {
        const h = w.height(q);
        if (h >= lo && h < hi) { const sites = w.ns(w.row(q)); for (let k = 0; k < sites; k++) for (let c = 0; c < 3; c++) w.setv(q, k, c, w.v(q, k, c) * lam); }
      }
      d.setFloat64(z + 48, d.getFloat64(z + 48, true) + (ke * ((lam * lam) - 1.0)), true);
    }
    d.setInt32(z + 4, members, true); d.setInt32(z + 8, dof, true); d.setFloat64(z + 56, tz, true);
  }
  if (any) d.setFloat64(H.ekin5, w.ekin(), true);
  const knb = d.getInt32(KB5 + 12, true);
  if (knb > 0) {
    const lo = d.getFloat64(KB5 + 32, true), bw = d.getFloat64(KB5 + 40, true);
    for (let q = 0; q < n; q++) {
      const x = (w.height(q) - lo) / bw;
      if (x >= 0.0 && x < knb) {
        const bin = KBIN5 + 24 * Math.trunc(x), rw = w.row(q);
        d.setBigInt64(bin, d.getBigInt64(bin, true) + 1n, true);
        d.setBigInt64(bin + 8, d.getBigInt64(bin + 8, true) + BigInt(3 * w.ns(rw) - w.nc(rw)), true);
        d.setFloat64(bin + 16, d.getFloat64(bin + 16, true) + w.keOn(0.0, q), true);
      }
    }
  }
  d.setBigInt64(KB5 + 16, d.getBigInt64(KB5 + 16, true) + 1n, true);
}
const eqBytes = (a, b, at, len) => { for (let i = 0; i < len; i++) if (a.u8[at + i] !== b.u8[at + i]) return at + i; return -1; };
{
  const seen = { steps: 0, hold: 0, worstHold: 0, mom: 0, worstMom: 0, zone: 0, worstKe: 0, worstHeat: 0, thermo: 0, worstThermo: 0, bins: 0, worstBin: 0, recs: 0, resets: 0 };
  for (const name of ['col2', 'zone3', 'two3', 'film6']) {
    const ops = S.script(name), pin = pins.scripts.find((s) => s.name === name);
    const A = fresh(), B = fresh();
    let stepsHere = 0;
    try {
      for (let k = 0; k < ops.length; k++) {
        const op = ops[k];
        let ret = 0n;
        if (op[0] !== 'steps') { ret = S.call(A, op); S.call(B, op); } else {
          for (let s = 0; s < op[1]; s++) {
            const wa = view(A), wb = view(B), d = A.d, n = wa.n(), sites = 3 * n;
            // before the step: the bench's words and bins
            const heldBefore = d.getFloat64(KB5 + 24, true);
            const heatBefore = [0, 1, 2, 3].map((i) => d.getFloat64(KB5 + 64 + 64 * i + 48, true));
            const binsBefore = Array.from({ length: 64 }, (_, b) => [d.getBigInt64(KBIN5 + 24 * b, true), d.getBigInt64(KBIN5 + 24 * b + 8, true), d.getFloat64(KBIN5 + 24 * b + 16, true)]);
            B.X.m_advance(1);
            // the twin's velocities after its plain step: this file's sums
            let ek = 0, mt = 0, s1 = 0; const p = [0, 0, 0];
            for (let q = 0; q < n; q++) {
              ek = wb.keOn(ek, q);
              const rw = wb.row(q);
              for (let kk = 0; kk < wb.ns(rw); kk++) { const mass = wb.mass(rw, kk); mt += mass; for (let c = 0; c < 3; c++) { p[c] += mass * wb.v(q, kk, c); s1 += mass * Math.abs(wb.v(q, kk, c)); } }
            }
            const pabs = Math.abs(p[0]) + Math.abs(p[1]) + Math.abs(p[2]);
            ret = BigInt(A.X.k_steps(1));
            if (ret !== 0n) { fail('K4', `${name}: k_steps(1) returns ${ret} at call ${k + 1}`); break; }
            // K4: the twin, by bits
            ownBench(B);
            const at = [eqBytes(A, B, R5, 72 * n), eqBytes(A, B, V5, 72 * n), eqBytes(A, B, 640, 328), eqBytes(A, B, KB5, S.KB_BYTES), eqBytes(A, B, KBIN5, S.KBIN_BYTES)];
            const which = at.findIndex((x) => x >= 0);
            if (which >= 0) { fail('K4', `${name}: step ${stepsHere + 1}: the ${['places', 'velocities', 'header', 'bench\'s words', 'bins'][which]} are not the twin's (byte ${hx(at[which])})`); throw new Error('twin'); }
            stepsHere++; seen.steps++;
            // K5 and K6 at the single steps of the script
            if (op[1] !== 1) continue;
            const zones = [0, 1, 2, 3].map((i) => { const z = KB5 + 64 + 64 * i; return { on: d.getInt32(z, true), n: d.getInt32(z + 4, true), dof: d.getInt32(z + 8, true), lo: d.getFloat64(z + 16, true), hi: d.getFloat64(z + 24, true), t0: d.getFloat64(z + 32, true), tau: d.getFloat64(z + 40, true), heat: d.getFloat64(z + 48, true), tz: d.getFloat64(z + 56, true) }; });
            const noneOn = zones.every((z) => z.on === 0);
            if (d.getInt32(KB5 + 8, true) !== 0) {
              const held = d.getFloat64(KB5 + 24, true);
              const fall = 0.5 * (p[0] * p[0] + p[1] * p[1] + p[2] * p[2]) / mt / ACCEL;
              const e = (2 * sites + 3) * U * s1;
              const bar = ((2 * (8 * sites + 16) + 4) * U * ek) + (((pabs * e) + (0.5 * e * e)) / (mt * ACCEL)) + (2 * U * Math.abs(held));
              const off = Math.abs((held - heldBefore) + fall) / bar;
              seen.hold++; seen.worstHold = Math.max(seen.worstHold, off);
              if (!(off <= 1)) fail('K5', `${name}: step ${stepsHere}: kheld rose by ${(held - heldBefore).toExponential(6)}, the centre's kinetic energy is ${fall.toExponential(6)}: ${off.toExponential(2)} of the bar`);
              if (noneOn) {
                let sa = 0; const pa = [0, 0, 0];
                for (let q = 0; q < n; q++) { const rw = wa.row(q); for (let kk = 0; kk < wa.ns(rw); kk++) { const mass = wa.mass(rw, kk); for (let c = 0; c < 3; c++) { pa[c] += mass * wa.v(q, kk, c); sa += mass * Math.abs(wa.v(q, kk, c)); } } }
                const mbar = (4 * sites + n + 5) * U * (sa + pabs);
                const moff = Math.max(Math.abs(pa[0]), Math.abs(pa[1]), Math.abs(pa[2])) / mbar;
                seen.mom++; seen.worstMom = Math.max(seen.worstMom, moff);
                if (!(moff <= 1)) fail('K5', `${name}: step ${stepsHere}: the held momentum is ${moff.toExponential(2)} of its bar`);
              }
            }
            const inside = (z, q) => { const h = wa.height(q); return h >= z.lo && h < z.hi; };
            for (let i = 0; i < 4; i++) {
              const z = zones[i];
              if (!z.on) continue;
              const members = []; for (let q = 0; q < n; q++) if (inside(z, q)) members.push(q);
              if (members.length !== z.n || 6 * members.length !== z.dof || A.X.k_zone_n(i) !== members.length) fail('K5', `${name}: step ${stepsHere}: zone ${i} counts ${z.n} members and ${z.dof} freedoms, this file ${members.length} and ${6 * members.length}`);
              const later = zones.slice(i + 1).some((y) => y.on && members.some((q) => inside(y, q)));
              if (later || !members.length) continue;
              let ke = 0; for (const q of members) ke = wa.keOn(ke, q);
              const halfk = 0.5 * K_B * z.dof, was = halfk * z.tz;
              const bar = (2 * (8 * 3 * members.length + 16)) * U * Math.max(ke, was);
              if (z.tau > 1e29) {
                const off = Math.abs(was - ke) / bar;
                seen.thermo++; seen.worstThermo = Math.max(seen.worstThermo, off);
                if (!(off <= 1)) fail('K5', `${name}: step ${stepsHere}: the thermometer zone ${i} reads ${z.tz}, ${off.toExponential(2)} of the bar off`);
                if (d.getBigUint64(KB5 + 64 + 64 * i + 48, true) !== 0n) fail('K5', `${name}: step ${stepsHere}: the thermometer zone ${i} has the heat ${z.heat}`);
              } else if (z.tz >= 1.0) {
                const want = halfk * (z.tz + ((DT / z.tau) * (z.t0 - z.tz)));
                const off = Math.abs(ke - want) / bar;
                const hoff = Math.abs((z.heat - heatBefore[i]) - (ke - was)) / (bar + (4 * U * Math.abs(z.heat)));
                seen.zone++; seen.worstKe = Math.max(seen.worstKe, off); seen.worstHeat = Math.max(seen.worstHeat, hoff);
                if (!(off <= 1)) fail('K5', `${name}: step ${stepsHere}: zone ${i}'s kinetic energy after its reset is ${off.toExponential(2)} of the bar off`);
                if (!(hoff <= 1)) fail('K5', `${name}: step ${stepsHere}: zone ${i}'s heat is ${hoff.toExponential(2)} of the bar off`);
              }
            }
            const knb = d.getInt32(KB5 + 12, true);
            if (knb > 0) {
              const lo = d.getFloat64(KB5 + 32, true), bw = d.getFloat64(KB5 + 40, true);
              const ownN = new Array(knb).fill(0), ownKe = new Array(knb).fill(0);
              for (let q = 0; q < n; q++) { const x = (wa.height(q) - lo) / bw; if (x >= 0 && x < knb) { ownN[Math.trunc(x)]++; ownKe[Math.trunc(x)] += wa.keOn(0, q); } }
              seen.bins++;
              for (let b = 0; b < knb; b++) {
                const at2 = KBIN5 + 24 * b, nNow = d.getBigInt64(at2, true), dofNow = d.getBigInt64(at2 + 8, true), keNow = d.getFloat64(at2 + 16, true);
                if (nNow - binsBefore[b][0] !== BigInt(ownN[b]) || dofNow - binsBefore[b][1] !== BigInt(6 * ownN[b])) fail('K6', `${name}: step ${stepsHere}: bin ${b} gained ${nNow - binsBefore[b][0]} molecules and ${dofNow - binsBefore[b][1]} freedoms, this file ${ownN[b]} and ${6 * ownN[b]}`);
                const off = keNow > 0 ? Math.abs((keNow - binsBefore[b][2]) - ownKe[b]) / ((ownN[b] + 50) * U * keNow) : (ownKe[b] === 0 ? 0 : Infinity);
                seen.worstBin = Math.max(seen.worstBin, off);
                if (!(off <= 1)) fail('K6', `${name}: step ${stepsHere}: bin ${b}'s kinetic energy is ${off.toExponential(2)} of the bar off`);
              }
              for (let b = knb; b < 64; b++) if (d.getBigInt64(KBIN5 + 24 * b, true) !== 0n) fail('K6', `${name}: bin ${b}, past the ${knb} set, holds a count`);
            }
          }
        }
        // the script's record, the steps taken one at a time
        const rec = S.record(A, ret);
        if (!same(rec, pin.calls[k])) { fail('K4', `${name}: call ${k + 1} (${S.text(op)}), its steps taken one at a time, is not the pins' record`); break; }
        seen.recs++;
      }
      // k_reset after the script: no word of the bench and no bin keeps a byte
      A.X.k_reset();
      let left = 0;
      for (let i = 0; i < 4096; i++) if (A.u8[KB5 + i]) left++;
      for (let i = 0; i < S.KBIN_BYTES; i++) if (A.u8[KBIN5 + i]) left++;
      if (left) fail('K6', `${name}: after k_reset ${left} bytes of the bench's words and bins are not 0`); else seen.resets++;
    } catch (e) { if (e.message !== 'twin') fail('K4', `${name}: a trap: ${String(e.message).slice(0, 120)}`); }
  }
  if (!('K4' in fails)) read('K4', `col2, zone3, two3 and film6 with every k_steps(n) taken as n calls of k_steps(1): at each of ${seen.steps} steps the places, the velocities, the header, the bench's words and the bins are those of a twin stepped by m_advance(1) with B7's items 2 to 5 done here, by bits; the ${seen.recs} records are the pins'`);
  const f3 = (x) => x.toFixed(3);
  if (!seen.hold || !seen.mom || !seen.zone || !seen.thermo) fail('K5', `a reading was not taken: ${seen.hold} of the hold's energy, ${seen.mom} of its momentum, ${seen.zone} of a reset zone, ${seen.thermo} of the thermometer`);
  if (!('K5' in fails)) read('K5', `at the scripts' single steps: the hold's energy within ${f3(seen.worstHold)} of its bar at ${seen.hold} steps and its momentum within ${f3(seen.worstMom)} at ${seen.mom}; a reset zone's kinetic energy within ${f3(seen.worstKe)} and its heat within ${f3(seen.worstHeat)} at ${seen.zone} readings; the thermometer within ${f3(seen.worstThermo)} at ${seen.thermo} readings, its heat 0.0 by bits; every zone's count and freedoms this file's`);
  if (!seen.bins) fail('K6', 'no bin was read');
  if (seen.resets !== 4) fail('K6', `k_reset was read after ${seen.resets} of the four scripts`);
  if (!('K6' in fails)) read('K6', `at ${seen.bins} single steps of zone3 and film6 every bin's count and freedoms rose by this file's, and its kinetic energy within ${f3(seen.worstBin)} of the bar; no bin past the set ones holds a count; k_reset after each of the four scripts leaves every byte of the bench's words and bins 0`);
}

// ---- K5, K6: a layer's two ends ------------------------------------------------------------------------------------------------
// A zone holds lo <= z < hi and the bins hold 0.0 <= q < knb. The twin takes the step first, so the gate knows a
// molecule's height after it to the bit: that height is made one zone's hi, the next zone's lo and the bins' top.
{
  const A = fresh(), B = fresh();
  try {
    for (const op of S.script('col2').slice(0, 6)) { S.call(A, op); S.call(B, op); }
    B.X.m_advance(1);
    const wb = view(B), n = wb.n();
    const hs = Array.from({ length: n }, (_, q) => wb.height(q));
    const q0 = [...hs.keys()].sort((a, b) => hs[a] - hs[b])[n >> 1], h = hs[q0], lo = h - 4.0;
    const set = [A.X.k_zone(0, 1, lo, h, 100.0, 0.5), A.X.k_zone(1, 1, h, h + 4.0, 100.0, 0.5), A.X.k_bins(4, lo, h), A.X.k_steps(1)];
    if (set.some((r) => r !== 0)) fail('K5', `the ends: a call returns ${set.join(', ')}`);
    if (eqBytes(A, B, R5, 72 * n) >= 0) fail('K5', 'the ends: the places after the step are not the twin\'s');
    const below = hs.filter((x) => x >= lo && x < h).length, above = hs.filter((x) => x >= h && x < h + 4.0).length;
    const z0 = A.X.k_zone_n(0), z1 = A.X.k_zone_n(1);
    if (z0 !== below || z1 !== above) fail('K5', `the ends: the zone under molecule ${q0}'s height holds ${z0} and the zone from it ${z1}; this file counts ${below} and ${above}, the molecule in the second`);
    const bw = (h - lo) / 4, own = [0, 0, 0, 0];
    let past = 0;
    for (const x of hs) { const q = (x - lo) / bw; if (q >= 0.0 && q < 4) own[Math.trunc(q)]++; else if (q >= 4) past++; }
    const got = [0, 1, 2, 3].map((b) => Number(A.d.getBigInt64(KBIN5 + 24 * b, true)));
    if (!same(got, own)) fail('K6', `the ends: the four bins under molecule ${q0}'s height hold ${got.join(', ')}, this file counts ${own.join(', ')}`);
    let spilt = 0;
    for (let i = 4 * 24; i < S.KBIN_BYTES; i++) if (A.u8[KBIN5 + i]) spilt++;
    if (spilt) fail('K6', `the ends: ${spilt} bytes of the bins past the four set are not 0, with ${past} molecules at or over the top`);
    if (!past || !below || !above) fail('K5', `the ends: the reading needs molecules on both sides (${below} under, ${above} from it, ${past} at or over the bins' top)`);
    if (!('K5' in fails)) read('K5', `the ends: with a molecule's own height after the step as one zone's hi and the next zone's lo, the first holds ${z0} molecules and the second ${z1}, this file's counts, the molecule in the second`);
    if (!('K6' in fails)) read('K6', `the ends: with that height as the top of four bins they hold ${got.join(', ')}, this file's counts, and the ${past} molecules at or over the top are in no bin`);
  } catch (e) { fail('K5', `the ends: a trap: ${String(e.message).slice(0, 120)}`); }
}

// ---- K10: the ice holds -----------------------------------------------------------------------------------------------------------
{
  const m = fresh(), t0 = performance.now();
  try {
    for (const op of S.script('col10')) S.call(m, op);
    // a column that is not ice at rest in a well is read no further (a planted fault's: 1,600 steps of it are slow)
    const e0 = (m.X.m_e_pot() + m.X.m_e_kin()) / Math.max(1, m.X.m_n());
    if (!(e0 < -40)) throw new Error(`after col10 the energy a molecule is ${e0} kJ/mol, not under -40; the 1,600 steps are not taken`);
    m.X.m_set_bath(1, 100.0, 0.5);
    const ret = m.X.k_steps(1600);
    const d = m.d, n = d.getInt32(H.n5, true);
    const ox = new Float64Array(3 * n);
    for (let q = 0; q < n; q++) for (let c = 0; c < 3; c++) ox[3 * q + c] = d.getFloat64(R5 + 72 * q + 8 * c, true);
    const image = (e) => e - S.SIDE * Math.round(e / S.SIDE);
    let four = 0, inner = 0;
    for (let q = 120; q < n - 120; q++) {
      let nb = 0;
      for (let o = 0; o < n; o++) {
        if (o === q) continue;
        const ex = image(ox[3 * q] - ox[3 * o]), ey = image(ox[3 * q + 1] - ox[3 * o + 1]), ez = ox[3 * q + 2] - ox[3 * o + 2];
        if (ex * ex + ey * ey + ez * ez < 3.3 * 3.3) nb++;
      }
      inner++; if (nb === 4) four++;
    }
    const share = four / inner, e = (m.X.m_e_pot() + m.X.m_e_kin()) / n;
    if (ret !== 0 || n !== 1200) fail('K10', `k_steps returns ${ret} on ${n} molecules`);
    if (!(share >= 0.98)) fail('K10', `${four} of the ${inner} molecules inside have four neighbours within 3.3 A: ${share.toFixed(4)}, under 0.98`);
    if (!(e < -40)) fail('K10', `the energy a molecule is ${e.toFixed(3)} kJ/mol, not under -40`);
    if (!('K10' in fails)) read('K10', `col10 run on at 100 K with tau 0.5 ps for 1,600 steps (${((performance.now() - t0) / 1000).toFixed(0)} s): ${four} of the ${inner} molecules of the eight cells inside have four neighbours within 3.3 A, a share of ${share.toFixed(4)}; ${e.toFixed(3)} kJ/mol a molecule at ${m.X.m_temp().toFixed(1)} K`);
  } catch (e) { fail('K10', `not read to its end: ${String(e.message).slice(0, 160)}`); }
}

// ---- K2 (2): the flow's gate on the bench module -------------------------------------------------------------------------------
if (!NO_FLOW) {
  const t0 = performance.now();
  const r = spawnSync(process.execPath, [join(here, 'gate5f.mjs'), P.path, '--no-cost', '--no-phases'], { cwd: here, encoding: 'utf8', maxBuffer: 1 << 26 });
  const lines = String(r.stdout || '').split('\n'), green = [];
  const want = ['F1', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'];
  for (const g of want) {
    const line = lines.find((l) => l.startsWith(`${g} `)) ?? '';
    if (/: PASS$/.test(line)) green.push(g); else fail('K2', `gate5f.mjs on ${P.file}: ${line.slice(0, 300) || `${g} unread`}`);
  }
  if (green.length === want.length) read('K2', `gate5f.mjs --no-cost --no-phases on ${P.file}: F1 and F3 to F12 green (${((performance.now() - t0) / 1000).toFixed(0)} s); its F2 and F13 read the flow module's own list and its 1,179 pages and are not this module's`);
} else read('K2', 'gate5f.mjs on the bench module: not run (--no-flow)');
if (upperRead !== S.NAMES.length) fail('K2', `the memory was read after the last call of ${upperRead} scripts, not ${S.NAMES.length}`);
if (!('K2' in fails)) read('K2', `in each of the six scripts the clock's, the phases' and the flow's regions, ${hx(S.CLK5)} to ${hx(S.FLOW_END)}, are after the last call what they were after the boot`);

// ---- K9: cost ----------------------------------------------------------------------------------------------------------------------
let costLine = `K9 report: ${P.file} ${P.bytes.length} bytes; scripts ms: ${Object.entries(ms).map(([nm, t]) => `${nm} ${t.toFixed(0)}`).join(', ')}`;
if (!NO_COST) {
  // B13: five quiet processes, one after another; the medians
  const rows = [];
  for (let i = 0; i < 5; i++) {
    const r = spawnSync(process.execPath, [join(here, 'step_time5k.mjs'), P.path], { cwd: here, encoding: 'utf8' });
    const line = String(r.stdout || '').split('\n').find((l) => l.startsWith('cost '));
    if (!line) { fail('K9', `step_time5k.mjs gives no reading in process ${i + 1}`); continue; }
    rows.push(Object.fromEntries(line.slice(5).split(' ').map((kv) => kv.split('='))));
  }
  const med = (xs) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
  if (rows.length === 5) {
    const ratio = med(rows.map((r) => Number(r.ratio))), adv = med(rows.map((r) => Number(r.advance_ms))), ben = med(rows.map((r) => Number(r.bench_ms)));
    if (!(ratio <= 1.05)) fail('K9', `k_steps with the hold, two zones and 24 bins costs ${ratio.toFixed(4)} of m_advance a step, over 1.05`);
    read('K9', `col10's column at 100 K, five processes: m_advance ${adv.toFixed(3)} ms a step and k_steps with the hold, two zones and 24 bins ${ben.toFixed(3)} ms, the medians; the ratio's median ${ratio.toFixed(4)} (the five: ${rows.map((r) => Number(r.ratio).toFixed(4)).join(', ')})`);
    costLine += `\nK9 ratio: ${ratio.toFixed(4)}`;
  }
}

// ---- report ----------------------------------------------------------------------------------------------------------------------------
let pass = 0;
for (const g of GATES) {
  const label = `${g} ${NAMES[g]}:`;
  if (g in fails) {
    const f = [...new Set(fails[g])];
    console.log(`${label} FAIL (${f.slice(0, 4).join('; ')}${f.length > 4 ? `; and ${f.length - 4} more` : ''})`);
  } else { pass++; console.log(`${label} PASS`); }
  for (const r of reads[g] ?? []) console.log(`  ${g} read: ${r}`);
}
if (NO_COST) console.log('K9: not read (--no-cost)');
console.log(costLine);
console.log(`S5k kernel tests: ${pass}/${GATES.length}${TAIL}`);
process.exit(pass === GATES.length ? 0 : 1);
