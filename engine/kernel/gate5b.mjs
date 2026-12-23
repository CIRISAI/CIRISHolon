// The S5b kernel gates (SCAFFOLD.md section 15.5; SPEC_S5.md section 10 as Amendments 13, 14 and 15 settle it).
// usage: node gate5b.mjs [path/to/kernel_s5.wasm] [--no-horizon] [--no-cost]
//   reads ./pins5b.json, ./pins5.json (rows5's table, fnv1, framed5's state digests), ./pins5b_h.json when it is
//   there, and ./certified/<S5a's sha256>.wasm for the M10 report; runs ./gate5.mjs on the same module.
// M8, M12, M13 and M9 run here. M13's reading (viii) is gate5.mjs's 8 of 8 on this module: this file runs it and
// relays its lines behind "  | ". M5 and M5b (the staked reads, script horizon5) run only when pins5b_h.json is
// there, the four gates above are green in this run and --no-horizon is not given (Amendment 13 item 8: gates
// before reads; `pin5b --horizon` writes that file after two green runs and the plants). horizon5 ends at a
// crossing or a halt (Amendments 14 and 15): after frame max(16, H), H the first frame whose ratio reaches 1.0;
// or before the frame in which the framed half traps, which the pins name; or after 128 frames. Then the M10
// report; --no-cost leaves its timing out (the plants).
// A fresh module instance before every script. The gate computes no table value: rows5's table, the changed
// MOLTYPE5 rows and the default rows are the pins' bytes (PINS5B_SHAPE.md).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const wasmPath = args.find((a) => !a.startsWith('--')) ?? join(here, 'kernel_s5.wasm');
const NO_HORIZON = args.includes('--no-horizon'), NO_COST = args.includes('--no-cost');
const readJson = (name) => (existsSync(join(here, name)) ? JSON.parse(readFileSync(join(here, name), 'utf8')) : null);
const pins = readJson('pins5b.json'), pins5 = readJson('pins5.json'), pinsH = readJson('pins5b_h.json');
const bytes = readFileSync(wasmPath);

const GATES = ['M8', 'M12', 'M13', 'M9'];
const HGATES = ['M5', 'M5b'];
const NAMES = { M5: 'fine meets coarse at 16 frames', M5b: 'the horizon', M8: 'Ring against Bits', M12: 'the kinds together',
                M13: 'the molecule-type column', M9: 'regime' };
const fails = {};
const fail = (g, msg) => { (fails[g] ??= []).push(msg); };
const reads = {};
const read = (g, msg) => { (reads[g] ??= []).push(msg); };

// ---- helpers (gate5.mjs's) ------------------------------------------------------------------------
const u64 = (v) => BigInt.asUintN(64, BigInt(v));
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));
const lc = (s) => String(s).toLowerCase();
const toHex = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('hex');
const fromHex = (s) => Uint8Array.from(Buffer.from(s, 'hex'));
const e6 = (x) => Number(x).toExponential(6);
const FNV_PRIME = 0x100000001b3n, M64 = (1n << 64n) - 1n, FNV_BASIS = 0xcbf29ce484222325n;
function fnvOver(u8) {
  let h = FNV_BASIS;
  for (let i = 0; i < u8.length; i++) h = ((h ^ BigInt(u8[i])) * FNV_PRIME) & M64;
  return h;
}
// Rust's f64::round: half away from zero.
function rustRound(x) {
  const t = Math.trunc(x);
  const fr = x - t;
  return Math.abs(fr) >= 0.5 ? t + (x < 0 || Object.is(x, -0) ? -1 : 1) : t;
}

// ---- the contract's constants (SPEC_S5 sections 1 to 3 and 10; Amendment 13 items 1 and 7) ------
const CONST5 = 0x1E60000, SPECIES5_OFF = 64, ROWS_BYTES = 640, SCENE1 = 0x1E66000;
const R5 = 0x1E70000, V5 = 0x1E73000, F5 = 0x1E76000, MOL5 = 0x1E7C000, ELEM5 = 0x1E7E000, CAND5 = 0x1E82000;
const ORDER5 = 0x1E84000, MARKS5 = 0x1E87000, MTYPE5 = 0x1E8F400, MOLTYPE5 = 0x1E8F900, TYPE_ROW = 168, TYPE_ROWS = 4;
const LEDGER = 0x10000, REC = 52, PAGES = 489, MEM_END = 0x1E90000;
const OH = 0.9572, ACCEL = 100.0, DT = 0.0025, K_WALL = 40.0;
const BASES = { HEAD0: 0, CONST5: 0x1E60000, SPECIES5: 0x1E60040, TERM5: 0x1E600C0, SCENE0: 0x1E61000, SCENE1: 0x1E66000,
  R5: 0x1E70000, V5: 0x1E73000, F5: 0x1E76000, RELV5: 0x1E79000, MOL5: 0x1E7C000, ELEM5: 0x1E7E000, VB5: 0x1E7F000,
  CAND5: 0x1E82000, ORDER5: 0x1E84000, ROW5: 0x1E85000, DEG5: 0x1E86000, MARKS5: 0x1E87000, SCR5: 0x1E8F800,
  MTYPE5: 0x1E8F400, MOLTYPE5: 0x1E8F900 };
const S5A_SHA = 'a6a863fe37e5564879cc01ef6253acd90bf8c9a25b1f4e33e93c01419f2051a9', S5A_BYTES = 163809;
const FRAMES_H = 128;

function bail(msg) {
  console.log(`M9 regime: FAIL (${msg})`);
  for (const g of GATES) if (g !== 'M9') console.log(`${g} ${NAMES[g]}: FAIL (not run: ${msg})`);
  console.log(`S5b kernel gates: 0/${GATES.length}`);
  process.exit(1);
}
if (!pins || !pins5) bail(`${!pins ? 'pins5b.json' : 'pins5.json'} absent`);

// ---- the module: instantiate with an EMPTY import object --------------------------------------
const REQUIRED = ['memory', 'm_boot', 'm_init', 'm_set_frame', 'm_set_bath', 'm_run', 'm_frame', 'm_swap_top', 'm_advance',
  'm_rigid', 'm_temp', 'm_e_kin', 'm_e_pot', 'm_energy', 'm_e_test', 'm_work', 'm_wander', 'm_mom_peak', 'm_mom_bound',
  'm_side', 'm_fhalf', 'm_n', 'm_live', 'm_refusals', 'm_init_refusals', 'm_across', 'm_maxdeg', 'm_steps', 'm_fine',
  'm_skip', 'm_transitions', 'm_closes', 'm_cell', 'm_grp', 'm_coarse', 'm_state_digest', 'm_marks_digest',
  'm_init_b', 'm_set_focus', 'm_use_alloc', 'm_drain', 'm_alloc'];
let module;
try {
  module = new WebAssembly.Module(bytes);
  new WebAssembly.Instance(module, {});
} catch (e) { bail(`instantiate with empty imports: ${e.message}`); }
{
  const missing = REQUIRED.filter((n) => !WebAssembly.Module.exports(module).some((e) => e.name === n));
  if (missing.length) bail(`missing exports: ${missing.join(', ')}`);
}
const importCount = WebAssembly.Module.imports(module).length;
let pageReads = 0;
function pages(X, script, when) {
  const p = X.memory.buffer.byteLength / 65536;
  pageReads++;
  if (p !== PAGES) fail('M9', `${script} ${when}: memory ${p} pages, want ${PAGES}`);
}
function fresh(script, mod = module) {
  const X = new WebAssembly.Instance(mod, {}).exports;
  if (mod === module) pages(X, script, 'before');
  return { X, d: new DataView(X.memory.buffer), mem: X.memory.buffer };
}
const i32 = (d, a) => d.getInt32(a, true);
const f64 = (d, a) => d.getFloat64(a, true);
const ledgerCount = (d) => i32(d, 60);
const f5digest = (s) => hex64(fnvOver(new Uint8Array(s.mem, F5, 72 * s.X.m_n())));
const ledgerBytes = (s) => new Uint8Array(s.mem, LEDGER, 32 * ledgerCount(s.d));
function ledgerRows(s) {
  const rows = [];
  for (let k = 0; k < ledgerCount(s.d); k++) {
    const o = LEDGER + 32 * k;
    rows.push({ t: Number(s.d.getBigInt64(o, true)), tier: i32(s.d, o + 8), dir: i32(s.d, o + 12), q: f64(s.d, o + 16), price: f64(s.d, o + 24) });
  }
  return rows;
}
const fnv1 = BigInt(pins5.const5.fnv1);
function writeRows(s, hex) { new Uint8Array(s.mem, CONST5 + SPECIES5_OFF, ROWS_BYTES).set(fromHex(hex)); }
function writeType(s, row, hex) { new Uint8Array(s.mem, MOLTYPE5 + TYPE_ROW * row, TYPE_ROW).set(fromHex(hex)); }

// MOLTYPE5's rows (Amendment 13 item 1), parsed from pinned bytes: the gate forms no row value of its own
function parseRows(u8) {
  const d = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), rows = [];
  for (let t = 0; TYPE_ROW * (t + 1) <= u8.length; t++) {
    const o = TYPE_ROW * t;
    const row = { nsites: d.getInt32(o, true), ncons: d.getInt32(o + 4, true), mass: [], mtot: d.getFloat64(o + 64, true), cons: [] };
    for (let k = 0; k < 4; k++) row.mass.push(d.getFloat64(o + 32 + 8 * k, true));
    for (let c = 0; c < 6; c++) row.cons.push({ a: d.getInt32(o + 72 + 16 * c, true), b: d.getInt32(o + 76 + 16 * c, true), d: d.getFloat64(o + 80 + 16 * c, true) });
    rows.push(row);
  }
  return rows;
}
const ROWS = parseRows(fromHex(pins.moltype));
const typesOf = (s) => { const t = []; for (let m = 0; m < 144; m++) t.push(i32(s.d, MTYPE5 + 4 * m)); return t; };
const site = (s, base, st) => [f64(s.d, base + 24 * st), f64(s.d, base + 24 * st + 8), f64(s.d, base + 24 * st + 16)];
const dist2 = (a, b) => { const d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; return ((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2]); };
// a molecule's centre of mass z as the wall forms it (SPEC_S5 section 3): the first product, then the rest in site order
function comZ(s, rows, types, m) {
  const row = rows[types[m]];
  let zs = row.mass[0] * f64(s.d, R5 + 24 * (3 * m) + 16);
  for (let k = 1; k < row.nsites; k++) zs = zs + (row.mass[k] * f64(s.d, R5 + 24 * (3 * m + k) + 16));
  return zs / row.mtot;
}
function momentum(s, rows, types) {
  const P = [0.0, 0.0, 0.0];
  for (let m = 0; m < s.X.m_n(); m++) for (let k = 0; k < rows[types[m]].nsites; k++) for (let c = 0; c < 3; c++) P[c] = P[c] + (rows[types[m]].mass[k] * f64(s.d, V5 + 24 * (3 * m + k) + 8 * c));
  return P;
}
function wallPush(s, rows, types, fl, ce) {
  let push = 0.0, past = 0;
  for (let m = 0; m < s.X.m_n(); m++) {
    const z = comZ(s, rows, types, m);
    if (z < fl) { push = push + (K_WALL * (fl - z)); past++; } else if (z > ce) { push = push + (-K_WALL * (z - ce)); past++; }
  }
  return [push, past];
}
// the closure bound's reads: sum of m|v|_1, the largest |coordinate| and the largest |velocity component| of a site
function bracket(s, rows, types) {
  let smv = 0.0, xmax = 0.0, vmax = 0.0;
  for (let m = 0; m < s.X.m_n(); m++) for (let k = 0; k < rows[types[m]].nsites; k++) {
    const r = site(s, R5, 3 * m + k), v = site(s, V5, 3 * m + k);
    smv = smv + rows[types[m]].mass[k] * ((Math.abs(v[0]) + Math.abs(v[1])) + Math.abs(v[2]));
    for (let c = 0; c < 3; c++) { xmax = Math.max(xmax, Math.abs(r[c])); vmax = Math.max(vmax, Math.abs(v[c])); }
  }
  return { smv, xmax, vmax };
}
// the largest | |r_a - r_b| - d | over every constraint of every molecule
function constraintDev(s, rows, types) {
  let worst = 0.0;
  for (let m = 0; m < s.X.m_n(); m++) {
    const row = rows[types[m]];
    for (let c = 0; c < row.ncons; c++) {
      const { a, b, d } = row.cons[c];
      worst = Math.max(worst, Math.abs(Math.sqrt(dist2(site(s, R5, 3 * m + a), site(s, R5, 3 * m + b))) - d));
    }
  }
  return worst;
}
// cz as framed5 forms it: the 144 site-0 z summed from 0.0 ascending and divided by 144.0
function meanZ(s) {
  let cz = 0.0;
  for (let i = 0; i < s.X.m_n(); i++) cz = cz + f64(s.d, R5 + 24 * (3 * i) + 16);
  return cz / 144.0;
}
const frameRec = (s, r) => ({ ret: r, state: hex64(s.X.m_state_digest()), ekin: f64hex(s.X.m_e_kin()), epot: f64hex(s.X.m_e_pot()),
  work: f64hex(s.X.m_work()), elf: f64hex(s.X.m_energy()), wander: f64hex(s.X.m_wander()), fine: Number(s.X.m_fine()),
  skip: Number(s.X.m_skip()), transitions: Number(s.X.m_transitions()), refusals: s.X.m_refusals(), across: s.X.m_across(),
  live: s.X.m_live(), maxdeg: s.X.m_maxdeg(), marks: hex64(s.X.m_marks_digest()), count: i32(s.d, 824) });

// the scripts a gate reads; a trap fails every gate that reads the script
const READERS = { scene4: ['M12'], types5: ['M13'], types5b: ['M13'], refused: ['M13'], alloc5: ['M8'], horizon5: ['M5', 'M5b'] };
const got = {};
const ms = {};
function runScript(name, fn) {
  const t0 = performance.now();
  try { got[name] = fn(); } catch (e) {
    got[name] = null;
    for (const g of READERS[name]) fail(g, `${name} trapped: ${e.message}`);
  }
  ms[name] = performance.now() - t0;
}
function cmpTree(path, a, w, file = 'pins5b.json') {
  if (Array.isArray(w)) {
    if (!Array.isArray(a) || a.length !== w.length) return `${path}: length ${Array.isArray(a) ? a.length : typeof a}, pinned ${w.length}`;
    for (let i = 0; i < w.length; i++) { const r = cmpTree(`${path}[${i}]`, a[i], w[i], file); if (r) return r; }
    return null;
  }
  if (w !== null && typeof w === 'object') {
    if (a === null || typeof a !== 'object') return `${path}: not recorded`;
    for (const k of Object.keys(w)) { if (!(k in a)) return `${path}.${k}: not recorded by the gate`; const r = cmpTree(`${path}.${k}`, a[k], w[k], file); if (r) return r; }
    for (const k of Object.keys(a)) if (!(k in w)) return `${path}.${k}: not in ${file}`;
    return null;
  }
  return lc(a) === lc(w) ? null : `${path} got=${a} pinned=${w}`;
}

// ---- M13 (v): the marks after an m_frame, M7's reading with each molecule's own nsites -------------
let marksReads = 0, marksPeak = 0;
function marks(s, rows, types, script, call) {
  const { X, d } = s;
  const where = `${script} frame ${call}`;
  marksReads++;
  const n = X.m_n(), count = i32(d, 824);
  marksPeak = Math.max(marksPeak, count);
  if (count > 576) fail('M13', `${where}: ${count} mark records, at most 576`);
  const coarse = [], grp = [];
  for (let m = 0; m < n; m++) { coarse.push(i32(d, MOL5 + 32 * m)); grp.push(i32(d, MOL5 + 32 * m + 8)); }
  const members = new Map();
  for (let m = 0; m < n; m++) if (grp[m] >= 0) { if (!members.has(grp[m])) members.set(grp[m], []); members.get(grp[m]).push(m); }
  const want = [];
  for (let m = 0; m < n; m++) if (grp[m] < 0) want.push(1 + m);
  let inElements = 0;
  for (const [g, ms_] of members) {
    want.push(1 + ms_[0]);
    inElements += ms_.length;
    if (g >= 36 || i32(d, ELEM5 + 32 * g) === 0) fail('M13', `${where}: molecules ${ms_.join(',')} in element ${g}, which is not alive`);
    if (new Set(ms_.map((m) => coarse[m] !== 0)).size !== 1) fail('M13', `${where}: element ${g}'s members carry mixed coarse flags`);
  }
  want.sort((a, b) => a - b);
  let sumCount = 0;
  for (let c = 0; c < 36; c++) if (i32(d, ELEM5 + 32 * c) !== 0) sumCount += i32(d, ELEM5 + 32 * c + 4);
  if (sumCount !== inElements) fail('M13', `${where}: sum of the alive elements' counts ${sumCount}, molecules with grp >= 0 ${inElements}`);
  let fineSites = 0;
  for (let m = 0; m < n; m++) if (coarse[m] === 0) fineSites += rows[types[m]].nsites;
  const recs = [];
  for (let k = 0; k < count; k++) {
    const o = MARKS5 + REC * k;
    recs.push({ tag: d.getUint32(o + 44, true), kind: d.getUint8(o + 48), flags: d.getUint8(o + 50) });
  }
  const untagged = [], tagged = [];
  recs.forEach((r, k) => (r.tag === 0 ? untagged : tagged).push([r, k]));
  if (tagged.length !== want.length) fail('M13', `${where}: ${tagged.length} tagged marks, ${want.length} composites`);
  if (untagged.length !== fineSites) fail('M13', `${where}: ${untagged.length} untagged marks, ${fineSites} sites below nsites of the fine molecules`);
  const tags = tagged.map(([r]) => r.tag);
  if (new Set(tags).size !== tags.length) fail('M13', `${where}: tags not distinct`);
  const sorted = [...tags].sort((a, b) => a - b);
  if (sorted.join(',') !== want.join(',')) fail('M13', `${where}: tag set {${sorted.slice(0, 8).join(',')}...} against {${want.slice(0, 8).join(',')}...}`);
  if (untagged.length && tagged.length && untagged[untagged.length - 1][1] > tagged[0][1]) fail('M13', `${where}: a tagged mark before an untagged one`);
  recs.forEach((r, k) => {
    if (r.kind !== 7) fail('M13', `${where}: mark ${k} kind ${r.kind}, want 7`);
    if (((r.flags >> 2) & 1) !== 1) fail('M13', `${where}: mark ${k} flags ${r.flags}, DECLARED bit 2 clear`);
  });
  for (const [r] of tagged) {
    const m = r.tag - 1;
    if ((r.flags & 1) !== 1 || ((r.flags >> 1) & 1) !== (coarse[m] !== 0 ? 1 : 0)) fail('M13', `${where}: tag ${r.tag} flags ${r.flags}, coarse ${coarse[m]}`);
  }
  for (const [r, k] of untagged) if ((r.flags & 3) !== 0) fail('M13', `${where}: untagged mark ${k} flags ${r.flags}`);
  return { fineSites, composites: want.length };
}

// ---- scene4 (Amendment 13 item 7; gate M12) ---------------------------------------------------------
const s4 = {};
runScript('scene4', () => {
  const s = fresh('scene4'), { X, d } = s;
  const recs = [];
  const R = (call, ret) => recs.push({ call, ret, n: X.m_n(), live: X.m_live(), init_refusals: X.m_init_refusals(), refusals: X.m_refusals(),
    across: X.m_across(), fine: Number(X.m_fine()), skip: Number(X.m_skip()), transitions: Number(X.m_transitions()),
    ledger_count: ledgerCount(d), state: hex64(X.m_state_digest()), marks: hex64(X.m_marks_digest()), count: i32(d, 824), f5: f5digest(s),
    epot: f64hex(X.m_e_pot()), ekin: f64hex(X.m_e_kin()), work: f64hex(X.m_work()), bath_on: i32(d, 728), coarse: [X.m_coarse(0), X.m_coarse(1)] });
  X.m_boot(); R('m_boot', 0);
  R('m_init_b', X.m_init_b(4, 0n));
  const types = typesOf(s);
  const fl = f64(d, SCENE1 + 8), ce = 0.3;   // scene 4: floor the f64 value SCENE1 holds (scene 2's), ceiling 0.3
  s4.header = { floor: f64(d, 656), ceil: f64(d, 664), fl, ce };
  s4.z0 = [0, 1].map((m) => comZ(s, ROWS, types, m));
  X.m_set_frame(9.4, 9.0, 0.5, 4.0); R('m_set_frame', 0);
  R('m_frame', X.m_frame(3));
  X.m_set_frame(7.2, 18.3, 0.0, 1.0); R('m_set_frame', 0);
  const brk = [bracket(s, ROWS, types)];
  const P0 = momentum(s, ROWS, types);
  let pushSum = 0.0;
  s4.steps = [];
  for (let k = 0; k < 8; k++) {
    const [push, past] = wallPush(s, ROWS, types, fl, ce);   // from R5 before the step: the pass this step's kick uses
    pushSum = pushSum + push;
    X.m_advance(1); R('m_advance', 0);
    let eWall = 0.0;
    const zs = [];
    for (let m = 0; m < X.m_n(); m++) {
      const z = comZ(s, ROWS, types, m);
      zs.push(z);
      const t = z < fl ? (0.5 * K_WALL) * ((fl - z) * (fl - z)) : z > ce ? (0.5 * K_WALL) * ((z - ce) * (z - ce)) : null;
      if (t !== null) eWall = eWall + t;
    }
    s4.steps.push({ push, past, coarse: [X.m_coarse(0), X.m_coarse(1)], epot: X.m_e_pot(), eWall, zs });
  }
  brk.push(bracket(s, ROWS, types));
  const P1 = momentum(s, ROWS, types);
  const impulse = (ACCEL * DT) * pushSum;
  s4.dP = [P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]];
  s4.impulse = impulse;
  s4.resid = [s4.dP[0], s4.dP[1], s4.dP[2] - impulse];
  s4.momBound = X.m_mom_bound();
  const smv = Math.max(brk[0].smv, brk[1].smv), xmax = Math.max(brk[0].xmax, brk[1].xmax), vmax = Math.max(brk[0].vmax, brk[1].vmax);
  s4.bound = { smv, xmax, vmax, bound: (smv * (8 * (((2 * 2 ** -52 * xmax) / DT) + (2 ** -52 * vmax)))) / ACCEL };
  X.m_set_frame(9.4, 9.0, 0.5, 4.0); R('m_set_frame', 0);
  R('m_frame', X.m_frame(1));
  s4.rows = ledgerRows(s);
  s4.work = X.m_work();
  pages(X, 'scene4', 'after');
  return { recs, end: { ledger: toHex(ledgerBytes(s)), f5: f5digest(s) } };
});

// ---- types5, types5b, the refused rows (Amendment 13 item 9; gate M13) ------------------------------
const t5 = {};
runScript('types5', () => {
  const s = fresh('types5'), { X, d } = s;
  t5.moltype = toHex(new Uint8Array(s.mem, MOLTYPE5, TYPE_ROW * TYPE_ROWS));   // the module's rows as shipped
  writeRows(s, pins5.tables.rows5);
  X.m_boot();
  const init_ret = X.m_init_b(5, fnv1);
  const init_refusals = X.m_init_refusals();
  const f5_init = f5digest(s);
  const ext = f64(d, 888);
  const types = typesOf(s);
  const n = X.m_n();
  t5.floor = f64(d, 656);
  t5.past = [];
  for (let m = 0; m < n; m++) { const z = comZ(s, ROWS, types, m); if (z < -9.0) t5.past.push({ m, type: types[m], depth: -9.0 - z }); }
  const steps = [];
  t5.temps = [];
  for (let k = 0; k < 64; k++) {
    X.m_advance(1);
    steps.push({ ekin: f64hex(X.m_e_kin()), epot: f64hex(X.m_e_pot()), etest: f64hex(X.m_e_test()), elf: f64hex(X.m_energy()), temp: f64hex(X.m_temp()), state: hex64(X.m_state_digest()) });
    t5.temps.push(X.m_temp());
  }
  const rigid = [];
  for (const m of [0, 2, 4]) { const a = X.m_rigid(m); for (let c = 0; c < 15; c++) rigid.push(f64hex(f64(d, a + 8 * c))); }
  const mid = { rigid, wander: f64hex(X.m_wander()), mom_peak: f64hex(X.m_mom_peak()), mom_bound: f64hex(X.m_mom_bound()), f5: f5digest(s) };
  t5.devMid = constraintDev(s, ROWS, types);
  const side = X.m_side(), cz = meanZ(s);
  X.m_set_frame(0.5 * side, 0.5 * side, cz, 0.25 * side);
  const frames = [];
  t5.marks = [];
  for (let k = 0; k < 6; k++) { const r = X.m_frame(1); frames.push(frameRec(s, r)); t5.marks.push(marks(s, ROWS, types, 'types5', k + 1)); }
  t5.devEnd = constraintDev(s, ROWS, types);
  // (vii): every site slot at or above its molecule's nsites is +0.0 in R5, V5 and F5
  t5.slots = 0; t5.slotsZero = 0; t5.slotsBad = [];
  for (let m = 0; m < n; m++) for (let k = ROWS[types[m]].nsites; k < 3; k++) {
    t5.slots++;
    let zero = true;
    for (const [nm, base] of [['R5', R5], ['V5', V5], ['F5', F5]]) for (let c = 0; c < 3; c++) if (d.getBigUint64(base + 24 * (3 * m + k) + 8 * c, true) !== 0n) { zero = false; t5.slotsBad.push(`${nm} molecule ${m} slot ${k}`); }
    if (zero) t5.slotsZero++;
  }
  t5.types = types; t5.ext = ext; t5.n = n;
  const end = { ledger_count: ledgerCount(d), ledger: toHex(ledgerBytes(s)), f5: f5digest(s) };
  pages(X, 'types5', 'after');
  return { init_ret, init_refusals, f5_init, ext: f64hex(ext), types, steps, mid, cz: f64hex(cz), frames, end };
});
const t5b = {};
runScript('types5b', () => {
  const s = fresh('types5b'), { X, d } = s;
  writeType(s, 0, pins.tables.types5b_row0);
  X.m_boot();
  const init_ret = X.m_init(1, fnv1);
  const ext = f64(d, 888);
  t5b.ext = ext;
  X.m_set_bath(0, 300.0, 0.5);
  const states = [];
  for (let k = 0; k < 8; k++) { X.m_advance(1); states.push(hex64(X.m_state_digest())); }
  pages(X, 'types5b', 'after');
  return { init_ret, ext: f64hex(ext), states };
});
runScript('refused', () => {
  const out = [];
  const changed = [pins.tables.refused_row1, pins.tables.refused_row2];
  for (const [which, scene5] of [[0, true], [1, true], [0, false]]) {
    const s = fresh(`refused ${out.length}`), { X } = s;
    writeRows(s, pins5.tables.rows5);
    writeType(s, changed[which].row, changed[which].bytes);
    X.m_boot();
    const ret = scene5 ? X.m_init_b(5, fnv1) : X.m_init(1, fnv1);
    out.push({ ret, init_refusals: X.m_init_refusals() });
    pages(X, `refused ${out.length - 1}`, 'after');
  }
  return out;
});

// ---- alloc5 (SPEC_S5 section 10 item 4, Amendment 13 item 10; gate M8) ------------------------------
const a5 = {};
runScript('alloc5', () => {
  const s = fresh('alloc5'), { X, d } = s;
  const init_ret = X.m_init(1, fnv1);
  X.m_set_bath(0, 300.0, 0.5);
  const side = X.m_side(), cz = meanZ(s);
  X.m_set_focus(0.5 * side, 0.5 * side, cz);
  const n = X.m_n();
  const ncand = () => {   // the composites: every molecule outside an element, and one an element
    const seen = new Set();
    let c = 0;
    for (let m = 0; m < n; m++) { const g = X.m_grp(m); if (g < 0) c++; else if (!seen.has(g)) { seen.add(g); c++; } }
    return c;
  };
  const byteCol = (off) => { const b = new Uint8Array(144); for (let m = 0; m < 144; m++) b[m] = d.getUint8(MOL5 + 32 * m + off); return b; };
  a5.afine = [];
  const call = (kind, budget) => {
    const ret = X.m_alloc(kind, BigInt(budget));
    const nc = ncand();
    const afine = byteCol(24);
    a5.afine.push(afine);
    const h = hex64(fnvOver(afine));
    // draw: the pins carry holon_draw's selection on Mirror's candidates; the kernel's own return and digest are held to it
    return { kind, budget, ret, afine: h, cand: hex64(fnvOver(new Uint8Array(s.mem, CAND5, 48 * nc))), order: hex64(fnvOver(new Uint8Array(s.mem, ORDER5, 4 * nc))), draw: { ret, afine: h } };
  };
  const frames = [], calls = [];
  for (const nf of [1, 2]) {
    const r = X.m_frame(nf);
    frames.push({ ret: r, live: X.m_live(), ncand: ncand() });
    for (const kind of [0, 1]) for (let j = 1; j <= 6; j++) calls.push(call(kind, 72 * j));
  }
  const c2 = call(1, 216);
  a5.handed = [];
  for (let m = 0; m < n; m++) if (X.m_grp(m) >= 0 && i32(d, MOL5 + 32 * m + 24) === 0) a5.handed.push(m);
  X.m_use_alloc();
  const framed = i32(d, 688), mode = i32(d, 692), bath_on = i32(d, 728);
  const frame_ret = X.m_frame(1);
  a5.coarse = [];
  for (let m = 0; m < n; m++) if (X.m_coarse(m) !== 0) a5.coarse.push(m);
  const mode2 = { call: c2, framed, mode, bath_on, frame_ret, state: hex64(X.m_state_digest()), live: X.m_live(), transitions: Number(X.m_transitions()),
    refusals: X.m_refusals(), ledger_count: ledgerCount(d), coarse: hex64(fnvOver(byteCol(0))), marks: hex64(X.m_marks_digest()), count: i32(d, 824) };
  pages(X, 'alloc5', 'after');
  return { init_ret, cz: f64hex(cz), frames, calls, mode2 };
});

// ---- M12: the kinds together -------------------------------------------------------------------------
if (got.scene4) {
  const g = got.scene4, recs = g.recs;
  const r = cmpTree('scene4', g, pins.scene4);
  if (r) fail('M12', r);
  read('M12', `scene4: ${r ? 'differs from' : 'every pinned value equals'} Mirror's at the fifteen calls and the end`);
  if (f64bits(s4.header.floor) !== f64bits(s4.header.fl) || f64bits(s4.header.ceil) !== f64bits(0.3)) fail('M12', `the header's floor ${s4.header.floor} and ceiling ${s4.header.ceil}, want SCENE1's floor ${s4.header.fl} and 0.3`);
  // (i) the wall while the element is coarse
  let wallEq = 0;
  s4.steps.forEach((st, k) => {
    if (st.coarse[0] === 0 || st.coarse[1] === 0) fail('M12', `coarse step ${k + 1}: coarse flags ${st.coarse.join(',')}, want both set`);
    if (!(st.epot > 0.0)) fail('M12', `coarse step ${k + 1}: m_e_pot ${st.epot}, want above 0.0`);
    if (f64bits(st.epot) === f64bits(st.eWall)) wallEq++;
    else fail('M12', `coarse step ${k + 1}: m_e_pot ${f64hex(st.epot)} (${st.epot}) against 0.5 K delta^2 from the kernel's sites ${f64hex(st.eWall)} (${st.eWall})`);
  });
  read('M12', `(i) the first molecule's centre of mass at ${s4.z0[0].toFixed(6)} at the start (ceiling ${s4.header.ce}); at the eight coarse steps both coarse at ${s4.steps.filter((st) => st.coarse[0] !== 0 && st.coarse[1] !== 0).length} of 8, m_e_pot ${s4.steps.map((st) => st.epot.toFixed(6)).join(', ')} kJ/mol, bit-equal to 0.5 K delta^2 from the kernel's sites at ${wallEq} of 8`);
  // (ii) the ledger closes
  const L = s4.rows;
  const wantRows = [[24, 5, 1, 2], [25, 5, 3, 1], [32, 5, 2, 2], [33, 5, 3, 1]];
  const gotRows = L.map((x) => [x.t, x.tier, x.dir, x.price]);
  if (JSON.stringify(gotRows) !== JSON.stringify(wantRows)) fail('M12', `ledger (t, tier, dir, price) ${JSON.stringify(gotRows)}, want ${JSON.stringify(wantRows)}`);
  else {
    const q1 = L[0].q, q2 = L[2].q;
    if (!(q1 < 0)) fail('M12', `q1 ${q1}, want < 0`);
    if (!(Math.abs(q1 + q2) <= s4.bound.bound)) fail('M12', `|q1 + q2| ${e6(Math.abs(q1 + q2))} over the closure bound ${e6(s4.bound.bound)}`);
    read('M12', `(ii) q1 ${q1.toFixed(13)}, -U ${L[1].q.toFixed(13)}, q2 ${q2.toFixed(13)}, +U' ${L[3].q.toFixed(13)}; |q1 + q2| ${e6(Math.abs(q1 + q2))} against ${e6(s4.bound.bound)} (sum m|v|_1 ${e6(s4.bound.smv)}, x_max ${s4.bound.xmax.toFixed(6)}, v_max ${s4.bound.vmax.toFixed(6)})`);
  }
  let sq = 0.0;
  for (const row of L) sq = sq + row.q;
  if (f64bits(s4.work) !== f64bits(sq)) fail('M12', `m_work ${f64hex(s4.work)} against the rows' left-to-right sum ${f64hex(sq)}`);
  // (iii) the element's momentum against the pushed impulse
  if (!s4.resid.every((q) => Math.abs(q) <= s4.momBound)) fail('M12', `momentum change over the coarse steps less the wall's impulse x ${e6(s4.resid[0])}, y ${e6(s4.resid[1])}, z ${e6(s4.resid[2])} amu A/ps, not within m_mom_bound ${e6(s4.momBound)}`);
  if (s4.steps.some((st) => st.past === 0)) fail('M12', `the wall presses at ${s4.steps.filter((st) => st.past > 0).length} of the 8 coarse steps' kicks, want 8`);
  read('M12', `(iii) over the eight coarse steps the momentum changed by x ${e6(s4.dP[0])}, y ${e6(s4.dP[1])}, z ${e6(s4.dP[2])} amu A/ps; the wall's impulse in z ${e6(s4.impulse)} (push ${s4.steps.map((st) => st.push.toFixed(4)).join(', ')} kJ/mol/A); residual x ${e6(s4.resid[0])}, y ${e6(s4.resid[1])}, z ${e6(s4.resid[2])} against m_mom_bound ${e6(s4.momBound)}`);
  // (iv) no bath under the frame
  const bath = recs.map((x) => x.bath_on);
  if (bath[1] !== 1 || bath.slice(2).some((b) => b !== 0)) fail('M12', `bath_on5 after each call ${bath.join(',')}, want 1 after m_init_b and 0 after every later call`);
  if (L.some((x) => ![1, 2, 3].includes(x.dir))) fail('M12', `a ledger row's dir is not 1, 2 or 3: ${L.map((x) => x.dir).join(',')}`);
  // (v) counted by hand
  const z = recs[recs.length - 1];
  if (z.live !== 1 || z.across !== 0 || z.refusals !== 0 || z.transitions !== 4 || z.fine !== 32 || z.skip !== 8) fail('M12', `at the end live ${z.live}, across ${z.across}, refusals ${z.refusals}, transitions ${z.transitions}, fine ${z.fine}, skip ${z.skip}; want 1, 0, 0, 4, 32, 8`);
  read('M12', `(iv) bath_on5 after each call ${bath.join(',')}; ledger dirs ${L.map((x) => x.dir).join(',')}; (v) live ${z.live}, across ${z.across}, refusals ${z.refusals}, transitions ${z.transitions}, fine ${z.fine}, skip ${z.skip}; m_work ${f64bits(s4.work) === f64bits(sq) ? 'equals' : 'DIFFERS from'} the rows' sum`);
}

// ---- M13: the molecule-type column -------------------------------------------------------------------
if (got.types5) {
  const r = cmpTree('types5', got.types5, pins.types5);
  if (r) fail('M13', r);
  if (lc(t5.moltype) !== lc(pins.moltype)) fail('M13', `MOLTYPE5 on a fresh instance is not the pinned default rows (FNV ${hex64(fnvOver(fromHex(t5.moltype)))}, pinned ${hex64(fnvOver(fromHex(pins.moltype)))})`);
  const count = (ty) => t5.types.slice(0, t5.n).filter((x) => x === ty).length;
  read('M13', `(i) types5: ${r ? 'differs from' : 'every pinned value equals'} Mirror's (init, 64 steps, m_rigid of 0, 2, 4, six frames, the ledger); MOLTYPE5 as shipped ${lc(t5.moltype) === lc(pins.moltype) ? 'equals' : 'DIFFERS from'} the pinned rows; types 0/1/2: ${count(0)}/${count(1)}/${count(2)}; T after step 1 ${t5.temps[0].toFixed(2)} K, after step 64 ${t5.temps[63].toFixed(2)} K`);
  // (ii) a molecule of type 1 and one of type 2 past the floor at the start
  if (f64bits(t5.floor) !== f64bits(-9.0)) fail('M13', `scene 5's floor reads ${t5.floor}, want -9.0`);
  if (!t5.past.some((p) => p.type === 1) || !t5.past.some((p) => p.type === 2)) fail('M13', `past the floor at the start: ${t5.past.map((p) => `molecule ${p.m} (type ${p.type})`).join(', ') || 'none'}; want one of type 1 and one of type 2`);
  read('M13', `(ii) past the floor at the start: ${t5.past.map((p) => `molecule ${p.m} (type ${p.type}) by ${p.depth.toFixed(4)}`).join(', ') || 'none'}`);
  // (iii) the reach
  if (f64bits(t5.ext) !== f64bits(1.2)) fail('M13', `ext5 in scene 5 ${f64hex(t5.ext)} (${t5.ext}), want 1.2`);
  // (iv) the constraints
  if (!(t5.devMid < 1e-6) || !(t5.devEnd < 1e-6)) fail('M13', `largest constraint deviation ${e6(t5.devMid)} after the steps, ${e6(t5.devEnd)} after the frames; want under 1e-6`);
  // (vii) the slots above nsites
  if (t5.slotsBad.length) fail('M13', `a site slot at or above nsites is not +0.0: ${t5.slotsBad.slice(0, 3).join('; ')}`);
  read('M13', `(iv) largest constraint deviation ${e6(t5.devMid)} A after the 64 steps, ${e6(t5.devEnd)} A after the frames; (v) marks read at ${t5.marks.length} frames: ${t5.marks.map((x) => `${x.fineSites}+${x.composites}`).join(', ')} (site marks + composites), most records ${marksPeak}; (vii) ${t5.slotsZero} of ${t5.slots} slots at or above nsites read +0.0 in R5, V5 and F5`);
}
if (got.types5b) {
  const r = cmpTree('types5b', got.types5b, pins.types5b);
  if (r) fail('M13', r);
  if (f64bits(t5b.ext) !== f64bits(OH)) fail('M13', `ext5 after m_init(1, fnv1) ${f64hex(t5b.ext)} (${t5b.ext}), want OH ${OH}`);
  read('M13', `(i) types5b (row 0 with mass[2] = 1.5): ${r ? 'differs from' : 'the eight state digests equal'} Mirror's; (iii) ext5 ${t5.ext ?? 'not read'} in scene 5, ${t5b.ext} after m_init(1, fnv1)`);
}
if (got.refused) {
  const g = got.refused.map((x) => [x.ret, x.init_refusals]);
  const r = cmpTree('refused', got.refused, pins.refused);
  if (r) fail('M13', r);
  if (JSON.stringify(g) !== JSON.stringify([[0, 1], [0, 1], [1, 0]])) fail('M13', `the refused rows (ret, init_refusals): ${JSON.stringify(g)}, want [[0,1],[0,1],[1,0]]`);
  read('M13', `(vi) the refused rows (untied row 1 and m_init_b; row 2 of four sites and m_init_b; untied row 1 and m_init): ${JSON.stringify(g)}`);
}
// (viii) S5a's gates on this module
let s5aLines = [];
{
  const run = spawnSync(process.execPath, [join(here, 'gate5.mjs'), wasmPath], { encoding: 'utf8', maxBuffer: 1 << 26 });
  s5aLines = (run.stdout ?? '').split('\n').filter((l) => l.length);
  const tail = s5aLines.find((l) => /^S5a kernel gates: /.test(l));
  const red = s5aLines.map((l) => /^(M\d+) [^:]*: FAIL/.exec(l)).filter(Boolean).map((m) => m[1]);
  if (run.error || !tail || !/^S5a kernel gates: 8\/8$/.test(tail)) fail('M13', `gate5.mjs on this module: ${run.error ? run.error.message : tail ?? 'no result line'}${red.length ? ` (red: ${red.join(', ')})` : ''}`);
  read('M13', `(viii) gate5.mjs on this module: ${tail ?? 'no result line'}`);
}

// ---- M8: Ring against Bits ---------------------------------------------------------------------------
if (got.alloc5) {
  const g = got.alloc5;
  const r = cmpTree('alloc5', g, pins.alloc5);
  if (r) fail('M8', r);
  const rets = (from) => g.calls.slice(from, from + 6).map((c) => c.ret);
  const same = (a, b) => a.length === b.length && a.every((x, k) => x === b[k]);
  let sameSets = 0;
  for (let j = 0; j < 6; j++) {
    if (same(a5.afine[j], a5.afine[6 + j]) && g.calls[j].ret === g.calls[6 + j].ret) sameSets++;
    else fail('M8', `before the third close at budget ${72 * (j + 1)}: Ring takes ${g.calls[j].ret}, Bits ${g.calls[6 + j].ret}, and the two sets ${same(a5.afine[j], a5.afine[6 + j]) ? 'are equal' : 'differ'}`);
    if (!(g.calls[18 + j].ret >= g.calls[12 + j].ret)) fail('M8', `after the third close at budget ${72 * (j + 1)}: Bits takes ${g.calls[18 + j].ret}, fewer than Ring's ${g.calls[12 + j].ret}`);
  }
  if (!same(a5.coarse, a5.handed)) fail('M8', `after the mode 2 frame ${a5.coarse.length} molecules are coarse and ${a5.handed.length} were members of an element with afine 0 at m_alloc(1, 216); the two sets differ`);
  read('M8', `alloc5: ${r ? 'differs from the pins' : 'the kernel equals Mirror and holon_draw (return, afine, CAND5, ORDER5) at all 24 calls and the mode 2 call'}; composites ${g.frames.map((f) => f.ncand).join(' then ')} (elements alive ${g.frames.map((f) => f.live).join(' then ')})`);
  read('M8', `before the third close Ring ${rets(0).join(', ')} and Bits ${rets(6).join(', ')}: the same set at ${sameSets} of 6 budgets; after it Ring ${rets(12).join(', ')} and Bits ${rets(18).join(', ')}`);
  read('M8', `mode 2: m_alloc(1, 216) took ${g.mode2.call.ret}; framed5 ${g.mode2.framed}, mode5 ${g.mode2.mode}, bath_on5 ${g.mode2.bath_on}; after m_frame(1) live ${g.mode2.live}, transitions ${g.mode2.transitions}, refusals ${g.mode2.refusals}, ledger rows ${g.mode2.ledger_count}; coarse molecules ${a5.coarse.length}, handed up at the call ${a5.handed.length}, the sets ${same(a5.coarse, a5.handed) ? 'equal' : 'DIFFER'}`);
}

// ---- M9: the regime, in the module ------------------------------------------------------------------
function leb(b, p) { let r = 0, s = 0, x; do { x = b[p++]; r += (x & 0x7f) * 2 ** s; s += 7; } while (x & 0x80); return [r, p]; }
function sleb32(b, p) { let r = 0, s = 0, x; do { x = b[p++]; r |= (x & 0x7f) << s; s += 7; } while (x & 0x80); if (s < 32 && (x & 0x40)) r |= -1 << s; return [r, p]; }
// a module's sections, global initial values and names, and the bytes of its S5 code bodies and data segments
function anatomy(b) {
  const sections = [];
  for (let p = 8; p < b.length;) { const id = b[p++]; let n; [n, p] = leb(b, p); sections.push({ id, start: p, end: p + n }); p += n; }
  const sec = (id) => sections.find((s) => s.id === id);
  const subName = (sid) => {
    const map = new Map();
    for (const s of sections.filter((x) => x.id === 0)) {
      let p = s.start, n;
      [n, p] = leb(b, p);
      if (b.subarray(p, p + n).toString() !== 'name') continue;
      p += n;
      while (p < s.end) {
        const id = b[p++];
        let len;
        [len, p] = leb(b, p);
        if (id === sid) {
          let q = p, cnt;
          [cnt, q] = leb(b, q);
          for (let k = 0; k < cnt; k++) { let idx, l; [idx, q] = leb(b, q); [l, q] = leb(b, q); map.set(idx, b.subarray(q, q + l).toString()); q += l; }
        }
        p += len;
      }
    }
    return map;
  };
  const globalInit = [];
  {
    const g = sec(6);
    let p = g.start, cnt;
    [cnt, p] = leb(b, p);
    for (let k = 0; k < cnt; k++) {
      const ty = b[p++]; p++;
      const op = b[p++];
      let v = null;
      if (op === 0x41) [v, p] = sleb32(b, p);
      else if (op === 0x42) { do { p++; } while (b[p - 1] & 0x80); }
      else if (op === 0x44) p += 8;
      else if (op === 0x43) p += 4;
      else if (op === 0x23) [, p] = leb(b, p);
      p++;
      globalInit.push(ty === 0x7f ? v : null);
    }
  }
  const byName = {};
  for (const [idx, nm] of subName(7)) byName[nm] = globalInit[idx];
  let mem = null;
  {
    const m = sec(5);
    let p = m.start, cnt, mn, mx = null;
    [cnt, p] = leb(b, p);
    const flags = b[p++];
    [mn, p] = leb(b, p);
    if (flags & 1) [mx, p] = leb(b, p);
    mem = { cnt, mn, mx };
  }
  const fnames = subName(1);
  let s5code = 0, s5data = 0;
  {
    const code = sec(10);
    let p = code.start, cnt;
    [cnt, p] = leb(b, p);
    for (let k = 0; k < cnt; k++) {
      const p0 = p;
      let sz;
      [sz, p] = leb(b, p);
      p += sz;
      if ((fnames.get(k) ?? '').startsWith('m_')) s5code += p - p0;   // no imported functions: body k is function k
    }
  }
  {
    const data = sec(11);
    let p = data.start, cnt;
    [cnt, p] = leb(b, p);
    for (let k = 0; k < cnt; k++) {
      const p0 = p;
      const flags = b[p++];
      let off = null;
      if (flags === 2) [, p] = leb(b, p);
      if (flags !== 1) {
        const op = b[p++];
        if (op === 0x41) [off, p] = sleb32(b, p);
        else if (op === 0x23) { let gi; [gi, p] = leb(b, p); off = globalInit[gi]; }
        p++;
      }
      let sz;
      [sz, p] = leb(b, p);
      p += sz;
      if (off !== null && (off >>> 0) >= CONST5) s5data += p - p0;
    }
  }
  return { byName, mem, s5code, s5data };
}
const A = anatomy(bytes);
{
  const baseDiff = Object.entries(BASES).filter(([nm, b]) => A.byName[nm] !== b).map(([nm, b]) => `${nm} ${A.byName[nm] === undefined ? 'absent' : '0x' + (A.byName[nm] >>> 0).toString(16)} (SPEC_S5 section 2 and Amendment 13 item 1: 0x${b.toString(16)})`);
  if (baseDiff.length) fail('M9', `bases by name: ${baseDiff.join('; ')}`);
  if (A.mem.cnt !== 1 || A.mem.mn !== PAGES || A.mem.mx !== PAGES) fail('M9', `memory declared (${A.mem.mn} ${A.mem.mx}), want (${PAGES} ${PAGES})`);
  if (importCount !== 0) fail('M9', `module declares ${importCount} imports`);
  const vt = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', wasmPath], { encoding: 'utf8' });
  if (vt.error || vt.status !== 0) fail('M9', `wasm-tools validate: ${vt.error ? vt.error.message : 'exit ' + vt.status + ' ' + (vt.stderr || '').trim()}`);
  const regs = [...pins.regions].sort((a, b) => a.base - b.base);
  let overl = null;
  for (let k = 0; k < regs.length; k++) {
    if (!(regs[k].base < regs[k].end) || regs[k].end > MEM_END) overl ??= `${regs[k].tier} ${regs[k].name} [0x${regs[k].base.toString(16)}, 0x${regs[k].end.toString(16)}) not inside [0, 0x${MEM_END.toString(16)})`;
    if (k > 0 && regs[k].base < regs[k - 1].end) overl ??= `${regs[k - 1].tier} ${regs[k - 1].name} and ${regs[k].tier} ${regs[k].name} overlap`;
  }
  for (const r of regs) if (r.tier === 'S5' && r.name in BASES && A.byName[r.name] !== r.base) overl ??= `S5 ${r.name}: pinned base 0x${r.base.toString(16)}, the module's 0x${(A.byName[r.name] >>> 0).toString(16)}`;
  for (const nm of ['MTYPE5', 'MOLTYPE5']) if (!regs.some((r) => r.tier === 'S5' && r.name === nm)) overl ??= `the region list holds no S5 ${nm}`;
  if (overl) fail('M9', overl);
  read('M9', `imports ${importCount}; memory ${PAGES} pages at all ${pageReads} reads (before and after every script); ${Object.keys(BASES).length - baseDiff.length} of ${Object.keys(BASES).length} bases by name equal the contract's (MTYPE5 0x${(A.byName.MTYPE5 >>> 0).toString(16)}, MOLTYPE5 0x${(A.byName.MOLTYPE5 >>> 0).toString(16)}); validate exit ${vt.status}; regions: ${regs.length}, last end 0x${Math.max(...regs.map((r) => r.end)).toString(16)}; exports ${REQUIRED.length} of ${REQUIRED.length} present`);
}

// ---- M5 and M5b: horizon5, the staked reads (Amendment 13 item 8; Amendments 14 and 15) -----------
// The two halves advance together, a frame at a time. The script ends after frame max(16, H), H the first frame
// whose ratio reaches 1.0 (Amendment 14 item 2); or at the frame in which the framed half traps, which is not
// read (Amendment 15 item 3: the referee's halt, where a cell's i32.trunc_f64_s leaves its domain); or after
// FRAMES_H frames.
const fourGreen = GATES.every((g) => !(g in fails));
let horizonNote = null;
if (NO_HORIZON) horizonNote = '--no-horizon';
else if (!pinsH) horizonNote = 'pins5b_h.json absent (Amendment 13 item 8: written by `pin5b --horizon` after two green runs and the plants)';
else if (!fourGreen) horizonNote = 'a gate above is red: no staked read is taken';
const hz = {};
if (!horizonNote) {
  runScript('horizon5', () => {
    const site0 = (s) => { const o = []; for (let m = 0; m < s.X.m_n(); m++) o.push(site(s, R5, 3 * m)); return o; };
    const u = fresh('horizon5 unframed');
    u.X.m_boot(); u.X.m_init(1, fnv1); u.X.m_set_bath(0, 300.0, 0.5);
    const o0 = site0(u);
    const f = fresh('horizon5 framed');
    f.X.m_boot(); f.X.m_init(1, fnv1);
    const side = f.X.m_side(), cz = meanZ(f), half = 0.25 * side, c = [0.5 * side, 0.5 * side, cz];
    f.X.m_set_frame(c[0], c[1], cz, half);
    const inside = (p) => {   // SPEC_S5 section 5's test
      let dx = p[0] - c[0];
      dx = dx - (side * rustRound(dx / side));
      let dy = p[1] - c[1];
      dy = dy - (side * rustRound(dy / side));
      const dz = p[2] - c[2];
      return Math.abs(dx) <= half && Math.abs(dy) <= half && Math.abs(dz) <= half;
    };
    const S = [];
    for (let m = 0; m < f.X.m_n(); m++) if ([0, 1, 2].every((k) => inside(site(f, R5, 3 * m + k)))) S.push(m);
    const count = S.length, fu = [], uu = [], ratio = [], states_u = [], states_f = [], drained = [], temps = [];
    let workSum = 0.0, rowsAll = 0, rowsPeak = 0, horizon = -1, halt = -1, haltMsg = '', frames = 0, finite = true;
    let work = f.X.m_work();
    while (frames < FRAMES_H) {
      u.X.m_frame(1);
      try { f.X.m_frame(1); } catch (e) {
        if (!(e instanceof WebAssembly.RuntimeError)) throw e;
        halt = frames + 1; haltMsg = e.message;   // the framed half is read no further
        break;
      }
      const rows = ledgerRows(f), digest = hex64(fnvOver(ledgerBytes(f)));
      const cnt = f.X.m_drain();
      for (const row of rows) workSum = workSum + row.q;
      work = f.X.m_work();
      drained.push({ rows: cnt, fnv: digest });
      rowsAll += cnt; rowsPeak = Math.max(rowsPeak, cnt);
      frames++;
      if (ledgerCount(f.d) !== 0) fail('M5b', `frame ${frames}: ledger_count ${ledgerCount(f.d)} after m_drain, want 0`);
      states_u.push(hex64(u.X.m_state_digest())); states_f.push(hex64(f.X.m_state_digest()));
      temps.push(f.X.m_temp());
      const ou = site0(u), of = site0(f);
      let a = 0.0, b = 0.0;
      for (const m of S) { a = a + dist2(of[m], ou[m]); b = b + dist2(ou[m], o0[m]); }
      const x = Math.sqrt(a / count), y = Math.sqrt(b / count), q = x / y;
      fu.push(x); uu.push(y); ratio.push(q);
      if (!(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(q))) { finite = false; fail('M5b', `frame ${frames}: fu ${x}, uu ${y}, ratio ${q}: a value is not finite`); break; }
      if (horizon < 0 && q >= 1.0) horizon = frames;
      if (horizon >= 0 && frames >= 16) break;
    }
    pages(u.X, 'horizon5 unframed', 'after');
    pages(f.X, 'horizon5 framed', 'after');
    Object.assign(hz, { S, fu, uu, ratio, horizon, halt, haltMsg, frames, finite, temps, work, workSum, rowsAll, rowsPeak, states_u, states_f });
    return { profile: pinsH.profile, frames, cz: f64hex(cz), S, fu: fu.map(f64hex), uu: uu.map(f64hex), ratio: ratio.map(f64hex), horizon, halt,
      states_u, states_f, drained, work: f64hex(hz.work), work_sum: f64hex(workSum) };
  });
  if (got.horizon5) {
    const g = got.horizon5, F = hz.frames;
    // M5: the 16 frames of framed5
    const s5 = pins5.framed5.frames.map((x) => x.state);
    let st16 = 0;
    for (let k = 0; k < 16; k++) {
      if (lc(g.states_u[k] ?? '') === lc(s5[k])) st16++; else fail('M5', `unframed frame ${k + 1}: state ${g.states_u[k]}, pins5.json's framed5 ${s5[k]}`);
      if (lc(g.states_f[k] ?? '') === lc(s5[16 + k])) st16++; else fail('M5', `framed frame ${k + 1}: state ${g.states_f[k]}, pins5.json's framed5 ${s5[16 + k]}`);
    }
    if (JSON.stringify(g.S) !== JSON.stringify(pinsH.S)) fail('M5', `S holds ${g.S.length} molecules, pinned ${pinsH.S.length}; the sets differ`);
    if (F >= 16) {
      for (const k of ['fu', 'uu']) if (lc(g[k][15]) !== lc(pinsH[k][15])) fail('M5', `${k}(16) ${g[k][15]}, pinned ${pinsH[k][15]}`);
      if (!(hz.fu[15] <= hz.uu[15])) fail('M5', `fu(16) ${hz.fu[15]} A over uu(16) ${hz.uu[15]} A`);
      read('M5', `|S| ${g.S.length} molecules wholly inside the frame at the start; at 16 frames fu ${hz.fu[15].toFixed(6)} A against uu ${hz.uu[15].toFixed(6)} A (ratio ${hz.ratio[15].toFixed(6)}); S, fu(16), uu(16) equal the pins by bits: ${JSON.stringify(g.S) === JSON.stringify(pinsH.S) && lc(g.fu[15]) === lc(pinsH.fu[15]) && lc(g.uu[15]) === lc(pinsH.uu[15])}; ${st16} of 32 state digests of the first 16 frames of the two halves equal pins5.json's framed5`);
    } else fail('M5', `the script stopped after ${F} frames, before frame 16`);
    // M5b: the frames read, the crossing, the halt, the ratio after every frame, the drained rows, m_work
    if (F !== pinsH.frames) fail('M5b', `the script read ${F} frames, the referee's ${pinsH.frames}`);
    if (g.horizon !== pinsH.horizon) fail('M5b', `the first frame with ratio >= 1.0 reads ${g.horizon}, the referee's ${pinsH.horizon}`);
    if (g.halt !== pinsH.halt) fail('M5b', g.halt < 0 ? `the framed half did not trap; the referee halts in frame ${pinsH.halt}` : `the framed half trapped in the m_frame of frame ${g.halt} (${hz.haltMsg}); the referee's halt is ${pinsH.halt}`);
    let ratioEq = 0;
    for (let k = 0; k < Math.min(F, pinsH.ratio.length); k++) if (lc(g.ratio[k]) === lc(pinsH.ratio[k])) ratioEq++; else fail('M5b', `ratio(${k + 1}) ${g.ratio[k]} (${hz.ratio[k]}), pinned ${pinsH.ratio[k]}`);
    if (f64bits(hz.work) !== f64bits(hz.workSum)) fail('M5b', `the framed half's m_work ${f64hex(hz.work)} against the drained rows' left-to-right sum ${f64hex(hz.workSum)}`);
    const r = cmpTree('horizon5', g, pinsH, 'pins5b_h.json');
    if (r) fail('M5b', r);
    const at = (H) => `frame ${H}: ${hz.ratio[H - 1].toFixed(6)} (fu ${hz.fu[H - 1].toFixed(6)} A, uu ${hz.uu[H - 1].toFixed(6)} A)`;
    const marks = [...new Set([32, 64, 128, F - 1, F].filter((H) => H >= 1 && H <= F))].sort((x, y) => x - y);
    let peakAt = 0;   // the largest ratio over the frames read
    for (let k = 1; k < F; k++) if (hz.ratio[k] > hz.ratio[peakAt]) peakAt = k;
    const crossing = hz.horizon < 0 ? `no frame's ratio reaches 1.0 in frames 1 to ${F}` : `ratio first reaches 1.0 at frame ${hz.horizon}`;
    const halting = hz.halt < 0 ? 'the framed half does not trap' : `the framed half traps in the m_frame of frame ${hz.halt} (${hz.haltMsg})`;
    read('M5b', `${F} frames read (the referee's ${pinsH.frames}); ${crossing} (the referee's ${pinsH.horizon}); ${halting} (the referee's halt ${pinsH.halt}); ratio at ${marks.map(at).join(', ')}; the largest ratio in frames 1 to ${F}: ${hz.ratio[peakAt].toFixed(6)} at frame ${peakAt + 1}`);
    read('M5b', `ratio equals the pin by bits after ${ratioEq} of ${F} frames; every fu, uu and ratio read is finite: ${hz.finite}; every pinned value of horizon5 ${r ? 'DIFFERS: ' + r : `equals the referee's by bits (fu, uu, ratio and both state digests at all ${F} frames, the drained rows by count and digest)`}; rows drained ${hz.rowsAll}, most in one frame ${hz.rowsPeak}; the framed half's m_work ${hz.work.toExponential(12)} kJ/mol ${f64bits(hz.work) === f64bits(hz.workSum) ? 'equals' : 'DIFFERS from'} the left-to-right sum of the drained rows' quantities`);
    let hot = 0;   // the framed half's largest m_temp over the frames read
    for (let k = 1; k < F; k++) if (hz.temps[k] > hz.temps[hot]) hot = k;
    let jump = 1;  // the frame with the largest rise of m_temp over the frame before
    for (let k = 2; k < F; k++) if (hz.temps[k] - hz.temps[k - 1] > hz.temps[jump] - hz.temps[jump - 1]) jump = k;
    const tk = (x) => (Math.abs(x) < 1e6 ? x.toFixed(2) : x.toExponential(3));
    read('M5b', `reported, gating nothing: the framed half's m_temp ${tk(hz.temps[15] ?? NaN)} K after frame 16, ${tk(hz.temps[F - 1])} K after frame ${F}; its largest in frames 1 to ${F}: ${tk(hz.temps[hot])} K after frame ${hot + 1}${F > 2 ? `; its largest rise in one frame: ${tk(hz.temps[jump - 1])} K after frame ${jump} to ${tk(hz.temps[jump])} K after frame ${jump + 1}` : ''}`);
  }
}

// ---- report -------------------------------------------------------------------------------------
console.log(`gate5.mjs on ${args.find((a) => !a.startsWith('--')) ?? 'kernel_s5.wasm'} (M13's reading (viii)):`);
for (const l of s5aLines) console.log(`  | ${l}`);
const READ = horizonNote ? GATES : [...GATES, ...HGATES];
let pass = 0;
for (const g of READ) {
  const label = `${g} ${NAMES[g]}:`;
  if (g in fails) {
    const f = [...new Set(fails[g])];
    console.log(`${label} FAIL (${f.slice(0, 4).join('; ')}${f.length > 4 ? `; and ${f.length - 4} more` : ''})`);
  } else { pass++; console.log(`${label} PASS`); }
  for (const r of reads[g] ?? []) console.log(`  ${g} read: ${r}`);
}
if (horizonNote) console.log(`M5, M5b: not read (${horizonNote})`);

// ---- M10: cost, reported ----------------------------------------------------------------------
{
  const s5aPath = join(here, 'certified', `${S5A_SHA}.wasm`);
  const s5a = existsSync(s5aPath) ? readFileSync(s5aPath) : null;
  const ok = s5a && s5a.length === S5A_BYTES && createHash('sha256').update(s5a).digest('hex') === S5A_SHA;
  const B = ok ? anatomy(s5a) : null;
  const rest = (len, a) => len - a.s5data - a.s5code;
  let line = `M10 cost: wasm_bytes=${bytes.length}, ${bytes.length - S5A_BYTES} over S5a's ${S5A_BYTES}`;
  line += B ? ` (S5 data segments ${A.s5data} against ${B.s5data}, S5 code bodies ${A.s5code} against ${B.s5code}, the rest ${rest(bytes.length, A)} against ${rest(S5A_BYTES, B)})`
            : ` (S5 data segments ${A.s5data}, S5 code bodies ${A.s5code}; S5a's module certified/${S5A_SHA.slice(0, 8)}... not read)`;
  if (NO_COST) line += '; step not timed (--no-cost)';
  else if (!B) line += '; step not timed beside S5a: its module is absent or its digest differs';
  else {
    // scene 1, bath off: alternating batches of m_advance on the two modules in this one process
    const WARM = 400, BATCH = 200, BATCHES = 16;
    const start = (mod) => { const s = fresh('M10', mod); s.X.m_boot(); s.X.m_init(1, fnv1); s.X.m_set_bath(0, 300.0, 0.5); s.X.m_advance(WARM); return s; };
    const two = [start(module), start(new WebAssembly.Module(s5a))];
    const us = [[], []];
    for (let b = 0; b < BATCHES; b++) for (const w of b % 2 ? [1, 0] : [0, 1]) {
      const t0 = performance.now();
      two[w].X.m_advance(BATCH);
      us[w].push(((performance.now() - t0) * 1000) / BATCH);
    }
    const med = (v) => { const q = [...v].sort((a, b) => a - b); return (q[q.length / 2 - 1] + q[q.length / 2]) / 2; };
    const same = two[0].X.m_state_digest() === two[1].X.m_state_digest();
    line += `; scene 1 us_per_step of m_advance, ${BATCHES} alternating batches of ${BATCH} steps on the two modules in one process after ${WARM} steps each: this module min ${Math.min(...us[0]).toFixed(1)} median ${med(us[0]).toFixed(1)}, S5a's min ${Math.min(...us[1]).toFixed(1)} median ${med(us[1]).toFixed(1)} (ratio of medians ${(med(us[0]) / med(us[1])).toFixed(3)}; median of the ${BATCHES} paired ratios, this module's batch over S5a's beside it, ${med(us[0].map((u, b) => u / us[1][b])).toFixed(3)}); state digests after ${WARM + BATCH * BATCHES} steps ${same ? 'equal' : 'DIFFER'}`;
  }
  line += `; scripts ms: scene4 ${(ms.scene4 ?? 0).toFixed(0)}, types5 ${(ms.types5 ?? 0).toFixed(0)}, alloc5 ${(ms.alloc5 ?? 0).toFixed(0)}${ms.horizon5 ? `, horizon5 ${ms.horizon5.toFixed(0)}` : ''}`;
  console.log(line);
}
console.log(`S5b kernel gates: ${pass}/${READ.length}${horizonNote ? ' (M5 and M5b not read)' : ''}`);
process.exit(pass === READ.length ? 0 : 1);
