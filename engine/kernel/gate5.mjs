// The S5a kernel gates (SCAFFOLD.md section 15.4, SPEC_S5.md section 9 and Amendment 2).
// usage: node gate5.mjs [path/to/kernel_s5.wasm]   (reads ./pins5.json and ../crates/holon-render/data/water_slab.txt)
// M1, M2, M3, M4, M6, M7, M9 (in-module) and M11 run here, then the M10 report. M0 (the record, the referee's) is
// `cargo test -p holon-kernel-ref --test kernel5_ref`, read first. M9's other half (S0's to S4's gates and plants on the
// joined kernel, the fork-base check) is gate5_m9.sh.
// A fresh module instance before every script (SPEC_S5 section 9), so no table rewritten for wall5b or rows5 persists.
// The gate computes no table value: rows5's and M2's tables are pins5.json's bytes (Amendment 2 item 5).
// Amendment 4 item 2 and Amendment 7: M4's momentum residual is read less the walls' impulse and ledger_count against
// 2 E (pins5.json's m4.E); M6 reads every dir-3 quantity against the pinned ledger by bits; M2 reads SCENE0's rows.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawnSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const wasmPath = process.argv[2] ?? join(here, 'kernel_s5.wasm');
const pinsPath = join(here, 'pins5.json');
const pins = existsSync(pinsPath) ? JSON.parse(readFileSync(pinsPath, 'utf8')) : null;
const slabText = readFileSync(join(here, '..', 'crates', 'holon-render', 'data', 'water_slab.txt'), 'utf8');
const bytes = readFileSync(wasmPath);

const GATES = ['M1', 'M2', 'M3', 'M4', 'M6', 'M7', 'M9', 'M11'];
const NAMES = { M1: 'bits', M2: 'the DECLARED inputs', M3: 'the record regenerated', M4: 'conservation',
                M6: 'closure, the fence, and the across-the-face rule', M7: 'one holon per composite', M9: 'regime',
                M11: 'the table kinds' };
const fails = {};
const fail = (g, msg) => { (fails[g] ??= []).push(msg); };
const reads = {};
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
const NOPINS = 'pins5.json absent';

// ---- helpers -----------------------------------------------------------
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

// Rust's `{:.p}` for an f64: the exact decimal expansion of its bits scaled by 10^p, ties to even, the sign from the
// sign bit (so -0.0 and the negatives that round to zero print "-0.000000"). Exact BigInt arithmetic, no toFixed.
function rustFixed(x, p) {
  const b = f64bits(x);
  const neg = (b >> 63n) === 1n;
  const ex = Number((b >> 52n) & 0x7ffn);
  const frac = b & ((1n << 52n) - 1n);
  if (ex === 0x7ff) return frac !== 0n ? 'NaN' : (neg ? '-inf' : 'inf');
  const mant = ex === 0 ? frac : frac | (1n << 52n);
  const e2 = ex === 0 ? -1074 : ex - 1075;
  const num = mant * 10n ** BigInt(p);
  let q;
  if (e2 >= 0) q = num << BigInt(e2);
  else {
    const den = 1n << BigInt(-e2);
    q = num / den;
    const r2 = 2n * (num % den);
    if (r2 > den || (r2 === den && (q & 1n) === 1n)) q += 1n;
  }
  const s = q.toString().padStart(p + 1, '0');
  const body = p === 0 ? s : `${s.slice(0, s.length - p)}.${s.slice(s.length - p)}`;
  return (neg ? '-' : '') + body;
}
// Rust's f64::round: half away from zero (not f64.nearest, not Math.round on negative ties).
function rustRound(x) {
  const t = Math.trunc(x);
  const fr = x - t;
  return Math.abs(fr) >= 0.5 ? t + (x < 0 || Object.is(x, -0) ? -1 : 1) : t;
}

// ---- the contract's constants (SPEC_S5 sections 1 to 3; tip3p.rs) -----------------------------
const CONST5 = 0x1E60000, SPECIES5_OFF = 64, ROWS_BYTES = 640, SCENE0 = 0x1E61000, SCENE1 = 0x1E66000, SCENE_BYTES = 17312;
const R5 = 0x1E70000, V5 = 0x1E73000, F5 = 0x1E76000, MOL5 = 0x1E7C000, ELEM5 = 0x1E7E000, MARKS5 = 0x1E87000;
const LEDGER = 0x10000, REC = 52, PAGES = 489, MEM_END = 0x1E90000;
const MASS = [15.9994, 1.008, 1.008], OH = 0.9572, ACCEL = 100.0, DT = 0.0025, K_WALL = 40.0;
const MT = (MASS[0] + MASS[1]) + MASS[2];
// SPEC_S5 section 2 and Amendment 2 item 2: the S5 bases by name, and the per-pair scratch of Amendment 1 item 1.
const BASES = { HEAD0: 0, CONST5: 0x1E60000, SPECIES5: 0x1E60040, TERM5: 0x1E600C0, SCENE0: 0x1E61000, SCENE1: 0x1E66000,
  R5: 0x1E70000, V5: 0x1E73000, F5: 0x1E76000, RELV5: 0x1E79000, MOL5: 0x1E7C000, ELEM5: 0x1E7E000, VB5: 0x1E7F000,
  CAND5: 0x1E82000, ORDER5: 0x1E84000, ROW5: 0x1E85000, DEG5: 0x1E86000, MARKS5: 0x1E87000, SCR5: 0x1E8F800 };
const FORK_BASE_BYTES = 105253;   // kernel.wasm at 65e35171, the fork base (SCAFFOLD.md section 15.4, M10)
const RECORD_TOKEN = 'examples/export_water.rs';   // line 1's file token (M0 (a), SPEC_S5 section 9): a constant here
const QUENCH = [[0.0005, 0.01, 6], [0.001, 0.1, 5], [0.0025, 0.5, 8]];

// ---- the module: instantiate with an EMPTY import object --------------------------------------
const REQUIRED = ['memory', 'm_boot', 'm_init', 'm_set_frame', 'm_set_bath', 'm_run', 'm_frame', 'm_swap_top', 'm_advance',
  'm_rigid', 'm_temp', 'm_e_kin', 'm_e_pot', 'm_energy', 'm_e_test', 'm_work', 'm_wander', 'm_mom_peak', 'm_mom_bound',
  'm_side', 'm_fhalf', 'm_n', 'm_live', 'm_refusals', 'm_init_refusals', 'm_across', 'm_maxdeg', 'm_steps', 'm_fine',
  'm_skip', 'm_transitions', 'm_closes', 'm_cell', 'm_grp', 'm_coarse', 'm_state_digest', 'm_marks_digest'];
let module;
try {
  module = new WebAssembly.Module(bytes);
  new WebAssembly.Instance(module, {});
} catch (e) {
  console.log(`M9 regime: FAIL (instantiate with empty imports: ${e.message})`);
  for (const g of GATES) if (g !== 'M9') console.log(`${g} ${NAMES[g]}: FAIL (not run, no instance)`);
  console.log(`S5a kernel gates: 0/${GATES.length}`);
  process.exit(1);
}
{
  const missing = REQUIRED.filter((n) => !WebAssembly.Module.exports(module).some((e) => e.name === n));
  if (missing.length) {
    console.log(`M9 regime: FAIL (missing exports: ${missing.join(', ')})`);
    for (const g of GATES) if (g !== 'M9') console.log(`${g} ${NAMES[g]}: FAIL (not run, missing exports)`);
    console.log(`S5a kernel gates: 0/${GATES.length}`);
    process.exit(1);
  }
}
const importCount = WebAssembly.Module.imports(module).length;
let pageReads = 0;
function pages(X, script, when) {
  const p = X.memory.buffer.byteLength / 65536;
  pageReads++;
  if (p !== PAGES) fail('M9', `${script} ${when}: memory ${p} pages, want ${PAGES}`);
}
// a fresh instance before every script; the memory is fixed at 489 pages, so one DataView serves the script
function fresh(script) {
  const X = new WebAssembly.Instance(module, {}).exports;
  pages(X, script, 'before');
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
const fnvPin = (s, k) => (pins ? BigInt(pins.const5[k]) : s.d.getBigUint64(CONST5 + (k === 'fnv0' ? 32 : 40), true));
function writeRows(s, hex) { new Uint8Array(s.mem, CONST5 + SPECIES5_OFF, ROWS_BYTES).set(fromHex(hex)); }

// the scripts a gate reads; a trap fails every gate that reads the script
const READERS = { m2: ['M2'], quench5: ['M3'], slab5_0: ['M4'], slab5_1: ['M4'], rows5: ['M11'], framed5: ['M4', 'M7'],
  wall5: ['M11'], wall5b: ['M11'], fence5: ['M2', 'M6', 'M7'] };
const got = {};
const ms = {};
function runScript(name, fn) {
  const t0 = performance.now();
  try { got[name] = fn(); } catch (e) {
    got[name] = null;
    for (const g of ['M1', ...READERS[name]]) fail(g, `${name} trapped: ${e.message}`);
  }
  ms[name] = performance.now() - t0;
}

// ---- M7: the marks after every m_frame (SPEC_S5 section 7) -------------------------------------
let marksReads = 0, marksPeak = 0;
function marks(s, script, call) {
  const { X, d } = s;
  const where = `${script} call ${call}`;
  marksReads++;
  const n = X.m_n(), count = i32(d, 824);
  marksPeak = Math.max(marksPeak, count);
  if (count > 576) fail('M7', `${where}: ${count} mark records, at most 576`);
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
    if (g >= 36 || i32(d, ELEM5 + 32 * g) === 0) fail('M7', `${where}: molecules ${ms_.join(',')} in element ${g}, which is not alive`);
    if (new Set(ms_.map((m) => coarse[m] !== 0)).size !== 1) fail('M7', `${where}: element ${g}'s members carry mixed coarse flags`);
  }
  want.sort((a, b) => a - b);
  let sumCount = 0;
  for (let c = 0; c < 36; c++) if (i32(d, ELEM5 + 32 * c) !== 0) sumCount += i32(d, ELEM5 + 32 * c + 4);
  if (sumCount !== inElements) fail('M7', `${where}: sum of the alive elements' counts ${sumCount}, molecules with grp >= 0 ${inElements}`);
  const nfine = coarse.filter((c) => c === 0).length;
  const recs = [];
  for (let k = 0; k < count; k++) {
    const o = MARKS5 + REC * k;
    recs.push({ tag: d.getUint32(o + 44, true), kind: d.getUint8(o + 48), flags: d.getUint8(o + 50) });
  }
  const untagged = [], tagged = [];
  recs.forEach((r, k) => (r.tag === 0 ? untagged : tagged).push([r, k]));
  if (tagged.length !== want.length) fail('M7', `${where}: ${tagged.length} tagged marks, ${want.length} composites`);
  if (untagged.length !== 3 * nfine) fail('M7', `${where}: ${untagged.length} untagged marks, 3 x ${nfine} fine molecules`);
  const tags = tagged.map(([r]) => r.tag);
  if (new Set(tags).size !== tags.length) fail('M7', `${where}: tags not distinct`);
  const sorted = [...tags].sort((a, b) => a - b);
  if (sorted.join(',') !== want.join(',')) fail('M7', `${where}: tag set {${sorted.slice(0, 8).join(',')}...} against {${want.slice(0, 8).join(',')}...}`);
  if (untagged.length && tagged.length && untagged[untagged.length - 1][1] > tagged[0][1]) fail('M7', `${where}: a tagged mark before an untagged one`);
  recs.forEach((r, k) => {
    if (r.kind !== 7) fail('M7', `${where}: mark ${k} kind ${r.kind}, want 7`);
    if (((r.flags >> 2) & 1) !== 1) fail('M7', `${where}: mark ${k} flags ${r.flags}, DECLARED bit 2 clear`);
  });
  for (const [r] of tagged) {
    const m = r.tag - 1;
    if ((r.flags & 1) !== 1 || ((r.flags >> 1) & 1) !== (coarse[m] !== 0 ? 1 : 0)) fail('M7', `${where}: tag ${r.tag} flags ${r.flags}, coarse ${coarse[m]}`);
  }
  for (const [r, k] of untagged) if ((r.flags & 3) !== 0) fail('M7', `${where}: untagged mark ${k} flags ${r.flags}`);
}

// ---- the scripts (SPEC_S5 section 9, Amendment 2 item 6; pin5.rs runs the same) ----------------
function chunk(X) {
  return { steps: Number(X.m_steps()), state: hex64(X.m_state_digest()), ekin: f64hex(X.m_e_kin()), epot: f64hex(X.m_e_pot()), temp: f64hex(X.m_temp()) };
}
let quenchRows = null;
runScript('quench5', () => {
  const s = fresh('quench5'), { X, d } = s;
  X.m_boot();
  const rec = { init_ret: X.m_init(0, fnvPin(s, 'fnv0')), f5_init: f5digest(s), chunks: [] };
  for (const [dt, tau, times] of QUENCH) for (let c = 0; c < times; c++) { X.m_run(dt, tau, 1000); rec.chunks.push(chunk(X)); }
  X.m_swap_top();
  const rigid = [], vals = [];
  for (let m = 0; m < 144; m++) {
    const a = X.m_rigid(m);
    for (let c = 0; c < 15; c++) { const x = f64(d, a + 8 * c); rigid.push(f64hex(x)); vals.push(x); }
  }
  const temp = X.m_temp(), side = X.m_side(), floor = f64(d, 656), ceil = f64(d, 664);
  rec.end = { rigid, temp: f64hex(temp), side: f64hex(side), floor: f64hex(floor), ceil: f64hex(ceil), state: hex64(X.m_state_digest()), f5: f5digest(s) };
  quenchRows = { n: X.m_n(), temp, side, floor, ceil, vals, steps: Number(X.m_steps()) };
  pages(X, 'quench5', 'after');
  return rec;
});

const slabReads = {};
function slab(which) {
  const name = `slab5_${which}`;
  const s = fresh(name), { X, d } = s;
  if (which === 0) X.m_boot();
  const init_ret = X.m_init(1, fnvPin(s, 'fnv1'));
  const f5_init = f5digest(s);
  if (which === 0) X.m_set_bath(0, 300.0, 0.5);
  const N = which === 0 ? 2500 : 2000;
  const steps = [], states = [], etr = [];
  let t = 0.0;
  const hist = new Array(80).fill(0);
  let hb = 0.0;
  // Amendment 7 item 4: the total momentum from V5, and the walls' summed z force from R5 (the pass a step's kick uses)
  const momentum = () => {
    const P = [0.0, 0.0, 0.0];
    for (let st = 0; st < 3 * X.m_n(); st++) for (let c = 0; c < 3; c++) P[c] = P[c] + (MASS[st % 3] * f64(d, V5 + 24 * st + 8 * c));
    return P;
  };
  const fl5 = f64(d, 656), ce5 = f64(d, 664);
  const wallPush = () => {
    let push = 0.0, past = 0;
    for (let m = 0; m < X.m_n(); m++) {
      const z = (((MASS[0] * f64(d, R5 + 24 * (3 * m) + 16)) + (MASS[1] * f64(d, R5 + 24 * (3 * m + 1) + 16))) + (MASS[2] * f64(d, R5 + 24 * (3 * m + 2) + 16))) / MT;
      if (z < fl5) { push = push + (K_WALL * (fl5 - z)); past++; } else if (z > ce5) { push = push + (-K_WALL * (z - ce5)); past++; }
    }
    return [push, past];
  };
  const P0 = which === 0 ? momentum() : null;
  let pushSum = 0.0, wallPasses = 0;
  let usSteps = 0.0;
  const t0 = performance.now();
  for (let k = 1; k <= N; k++) {
    if (which === 0) { const [push, past] = wallPush(); pushSum = pushSum + push; if (past) wallPasses++; }
    const ta = performance.now();
    X.m_advance(1);
    usSteps += performance.now() - ta;
    steps.push({ ekin: f64hex(X.m_e_kin()), epot: f64hex(X.m_e_pot()), etest: f64hex(X.m_e_test()), elf: f64hex(X.m_energy()) });
    etr.push(X.m_e_test());
    if (k % 50 === 0) states.push(hex64(X.m_state_digest()));
    if (which === 1) {
      t += X.m_temp() / 2000.0;
      if ((k - 1) % 20 === 19) {   // tests/tip3p.rs: k % 20 == 19 on the 0-based step
        const n = X.m_n(), side = X.m_side();
        const r = (sIdx, c) => f64(d, R5 + 24 * sIdx + 8 * c);
        let top = -Number.MAX_VALUE;
        for (let m = 0; m < n; m++) top = Math.max(top, r(3 * m, 2));
        const bulk = [];
        for (let m = 0; m < n; m++) { const z = r(3 * m, 2); if (z < top - 4.0 && z > top - 9.0) bulk.push(m); }
        for (const i of bulk) {
          for (let j = 0; j < n; j++) {
            if (i === j) continue;
            const dd = [r(3 * i, 0) - r(3 * j, 0), r(3 * i, 1) - r(3 * j, 1), r(3 * i, 2) - r(3 * j, 2)];
            dd[0] -= side * rustRound(dd[0] / side);
            dd[1] -= side * rustRound(dd[1] / side);
            const rr = Math.sqrt(dd[0] * dd[0] + dd[1] * dd[1] + dd[2] * dd[2]);
            if (rr < 4.0) hist[Math.trunc(rr / 0.05)] += 1;
            for (let h = 1; h < 3; h++) {
              const v = [r(3 * j, 0) - r(3 * i + h, 0), r(3 * j, 1) - r(3 * i + h, 1), r(3 * j, 2) - r(3 * i + h, 2)];
              v[0] -= side * rustRound(v[0] / side);
              v[1] -= side * rustRound(v[1] / side);
              const rv = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
              const b = [r(3 * i, 0) - r(3 * i + h, 0), r(3 * i, 1) - r(3 * i + h, 1), r(3 * i, 2) - r(3 * i + h, 2)];
              const cos = (v[0] * b[0] + v[1] * b[1] + v[2] * b[2]) / (rv * OH);
              if (rv < 2.4 && cos < -0.766) hb += 1.0 / (bulk.length * 100.0);
            }
          }
        }
      }
    }
  }
  const usPerStep = ((performance.now() - t0) * 1000) / N;
  const end = { wander: f64hex(X.m_wander()), mom_peak: f64hex(X.m_mom_peak()), mom_bound: f64hex(X.m_mom_bound()), f5: f5digest(s), ledger_count: ledgerCount(d) };
  const R = { ke: X.m_e_kin(), momPeak: X.m_mom_peak(), momBound: X.m_mom_bound(), usPerStep, usAdvance: (usSteps * 1000) / N, t, hist, hb };
  if (which === 0) {
    const P1 = momentum();
    const impulse = (ACCEL * DT) * pushSum;
    R.dP = [P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]];
    R.impulse = impulse;
    R.resid = [R.dP[0], R.dP[1], R.dP[2] - impulse];
    R.wallPasses = wallPasses;
  }
  if (which === 0) {   // tests/tip3p.rs's bonds, from R5 at the end
    let worst = 0.0;
    for (let m = 0; m < X.m_n(); m++) {
      const dist = (a, b) => {
        const p = [0, 1, 2].map((c) => f64(d, R5 + 24 * (3 * m + a) + 8 * c)), q = [0, 1, 2].map((c) => f64(d, R5 + 24 * (3 * m + b) + 8 * c));
        return Math.sqrt((p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]) + (p[2] - q[2]) * (p[2] - q[2]));
      };
      worst = Math.max(worst, Math.abs(dist(0, 1) - OH), Math.abs(dist(0, 2) - OH));
    }
    R.ohWorst = worst;
  }
  R.trace = etr;
  slabReads[which] = R;
  pages(X, name, 'after');
  return { init_ret, f5_init, steps, states, end };
}
runScript('slab5_0', () => slab(0));
runScript('slab5_1', () => slab(1));

if (pins) runScript('rows5', () => {
  const s = fresh('rows5'), { X } = s;
  writeRows(s, pins.tables.rows5);
  const init_ret = X.m_init(1, fnvPin(s, 'fnv1'));
  const f5_init = f5digest(s);
  const steps = [], states = [];
  for (let k = 1; k <= 64; k++) {
    X.m_advance(1);
    steps.push({ ekin: f64hex(X.m_e_kin()), epot: f64hex(X.m_e_pot()), etest: f64hex(X.m_e_test()), elf: f64hex(X.m_energy()) });
    states.push(hex64(X.m_state_digest()));
  }
  const end = { wander: f64hex(X.m_wander()), mom_peak: f64hex(X.m_mom_peak()), mom_bound: f64hex(X.m_mom_bound()), f5: f5digest(s), ledger_count: ledgerCount(s.d) };
  pages(X, 'rows5', 'after');
  return { init_ret, f5_init, steps, states, end };
});

const framedReads = { per: [], usHalf: [] };
runScript('framed5', () => {
  const s = fresh('framed5'), { X, d } = s;
  const frameRec = (r) => ({ ret: r, state: hex64(X.m_state_digest()), ekin: f64hex(X.m_e_kin()), epot: f64hex(X.m_e_pot()),
    work: f64hex(X.m_work()), elf: f64hex(X.m_energy()), wander: f64hex(X.m_wander()), fine: Number(X.m_fine()),
    skip: Number(X.m_skip()), transitions: Number(X.m_transitions()), refusals: X.m_refusals(), across: X.m_across(),
    live: X.m_live(), maxdeg: X.m_maxdeg(), marks: hex64(X.m_marks_digest()), count: i32(d, 824) });
  const per = () => {   // M4's reads at a frame: work against the ledger's left-to-right sum, the balance, sum |q|
    const rows = ledgerRows(s);
    let sq = 0.0, sa = 0.0;
    for (const row of rows) { sq = sq + row.q; sa = sa + Math.abs(row.q); }
    framedReads.per.push({ work: X.m_work(), sq, sa, dev: Math.abs((X.m_energy() - X.m_work()) - f64(d, 776)), ekin: X.m_e_kin(),
      wander: X.m_wander(), count: rows.length, trans: Number(X.m_transitions()) });
  };
  const fnv1 = fnvPin(s, 'fnv1');
  const i0 = X.m_init(1, fnv1);
  const f0 = f5digest(s);
  X.m_set_bath(0, 300.0, 0.5);
  const frames = [];
  let t0 = performance.now();
  for (let k = 0; k < 16; k++) { const r = X.m_frame(1); frames.push(frameRec(r)); marks(s, 'framed5', k + 1); per(); }
  framedReads.usHalf.push(((performance.now() - t0) * 1000) / 128);
  const i1 = X.m_init(1, fnv1);
  const f1 = f5digest(s);
  const side = X.m_side();
  let cz = 0.0;
  for (let i = 0; i < X.m_n(); i++) cz = cz + f64(d, R5 + 24 * (3 * i) + 16);
  cz = cz / 144.0;
  X.m_set_frame(0.5 * side, 0.5 * side, cz, 0.25 * side);
  t0 = performance.now();
  for (let k = 0; k < 16; k++) { const r = X.m_frame(1); frames.push(frameRec(r)); marks(s, 'framed5', 17 + k); per(); }
  framedReads.usHalf.push(((performance.now() - t0) * 1000) / 128);
  const end = { ledger_count: ledgerCount(d), ledger: toHex(ledgerBytes(s)), asum: f64hex(f64(d, 896)), bsum: f64hex(f64(d, 904)), f5: f5digest(s) };
  pages(X, 'framed5', 'after');
  return { init_ret: [i0, i1], f5_init: [f0, f1], cz: f64hex(cz), frames, end };
});

const wallReads = {};
function wall(name, hex, K) {
  const s = fresh(name), { X, d } = s;
  if (hex) writeRows(s, hex);
  X.m_boot();
  const init_ret = X.m_init(3, 0n);
  const f5_init = f5digest(s);
  const epot0 = X.m_e_pot();
  const fl = f64(d, SCENE1 + 8), ce = f64(d, SCENE1 + 16);   // scene 3's floor and ceiling: the f64 values SCENE1 holds
  const term = (z) => (z < fl ? (0.5 * K) * ((fl - z) * (fl - z)) : z > ce ? (0.5 * K) * ((z - ce) * (z - ce)) : null);
  let eKernel = 0.0, eDecl = 0.0;
  const zk = [], zdecl = [];
  const cosh = f64(d, CONST5 + 8);
  const oz = [12.4, -11.2];
  for (let i = 0; i < 2; i++) {
    const z = (((MASS[0] * f64(d, R5 + 24 * (3 * i) + 16)) + (MASS[1] * f64(d, R5 + 24 * (3 * i + 1) + 16))) + (MASS[2] * f64(d, R5 + 24 * (3 * i + 2) + 16))) / MT;
    zk.push(z);
    const tk = term(z);
    if (tk !== null) eKernel = eKernel + tk;
    const hz = oz[i] + (OH * cosh);
    const zd = (((MASS[0] * oz[i]) + (MASS[1] * hz)) + (MASS[2] * hz)) / MT;
    zdecl.push(zd);
    const td = term(zd);
    if (td !== null) eDecl = eDecl + td;
  }
  X.m_set_bath(0, 300.0, 0.5);
  const steps = [];
  for (let k = 0; k < 8; k++) {
    X.m_advance(1);
    let pz = 0.0;
    for (let st = 0; st < 3 * X.m_n(); st++) pz = pz + (MASS[st % 3] * f64(d, V5 + 24 * st + 16));
    steps.push({ state: hex64(X.m_state_digest()), epot: f64hex(X.m_e_pot()), ekin: f64hex(X.m_e_kin()), pz: f64hex(pz) });
  }
  const vz = [0, 1].map((i) => (((MASS[0] * f64(d, V5 + 24 * (3 * i) + 16)) + (MASS[1] * f64(d, V5 + 24 * (3 * i + 1) + 16))) + (MASS[2] * f64(d, V5 + 24 * (3 * i + 2) + 16))) / MT);
  const voz = [0, 1].map((i) => f64(d, V5 + 24 * (3 * i) + 16));
  wallReads[name] = { init_ret, epot0, eKernel, eDecl, zk, zdecl, fl, ce, vz, voz, K };
  const rec = { init_ret, f5_init, epot0: f64hex(epot0), steps, end: { f5: f5digest(s) } };
  pages(X, name, 'after');
  return rec;
}
runScript('wall5', () => wall('wall5', null, 40.0));
if (pins) runScript('wall5b', () => wall('wall5b', pins.tables.rows5, 30.0));

let fenceRows = null, fenceBound = null;
runScript('fence5', () => {
  const s = fresh('fence5'), { X, d } = s;
  const recs = [];
  const F = (r) => {
    recs.push({ ret: r, n: X.m_n(), live: X.m_live(), init_refusals: X.m_init_refusals(), refusals: X.m_refusals(),
      across: X.m_across(), fine: Number(X.m_fine()), skip: Number(X.m_skip()), transitions: Number(X.m_transitions()),
      ledger_count: ledgerCount(d), state: hex64(X.m_state_digest()), marks: hex64(X.m_marks_digest()), count: i32(d, 824), f5: f5digest(s) });
  };
  const brk = [];   // the closure bound's reads: sum of m|v|_1 and the largest |coordinate| of the sites
  const bracket = () => {
    let smv = 0.0, xmax = 0.0;
    for (let st = 0; st < 3 * X.m_n(); st++) {
      smv = smv + MASS[st % 3] * ((Math.abs(f64(d, V5 + 24 * st)) + Math.abs(f64(d, V5 + 24 * st + 8))) + Math.abs(f64(d, V5 + 24 * st + 16)));
      for (let c = 0; c < 3; c++) xmax = Math.max(xmax, Math.abs(f64(d, R5 + 24 * st + 8 * c)));
    }
    brk.push({ smv, xmax });
  };
  X.m_boot();
  F(X.m_init(4, 0n));
  F(X.m_init(1, u64(fnvPin(s, 'fnv1') ^ 1n)));
  F(X.m_init(2, 0n));
  const frame = (nf, call) => { const r = X.m_frame(nf); F(r); marks(s, 'fence5', call); };
  X.m_set_frame(7.2, 9.0, 0.0, 0.2); frame(1, 4);
  X.m_set_frame(7.2, 9.0, 0.0, 1.9); frame(2, 5);
  frame(1, 6); bracket();
  X.m_set_frame(7.2, 18.3, 0.0, 1.0); frame(1, 7); bracket();
  X.m_set_frame(7.2, 9.0, 0.0, 1.9); frame(1, 8);
  X.m_set_frame(0.0, 0.0, 0.0, Infinity); frame(1, 9);
  fenceRows = ledgerRows(s);
  const smv = Math.max(brk[0].smv, brk[1].smv), xmax = Math.max(brk[0].xmax, brk[1].xmax);
  fenceBound = { smv, xmax, bound: (smv * ((8 * (2 * 2 ** -52 * xmax)) / DT)) / ACCEL };
  pages(X, 'fence5', 'after');
  return { recs, end: { ledger: toHex(ledgerBytes(s)), f5: f5digest(s) } };
});

let m2got = null;
runScript('m2', () => {
  const s = fresh('m2'), { X } = s;
  X.m_boot();
  const scenes = [];
  for (const [sc, fnv] of [[2, 1n], [3, 1n], [0, fnvPin(s, 'fnv0')], [1, fnvPin(s, 'fnv1')], [2, 0n], [3, 0n]]) {
    const ret = X.m_init(sc, fnv);
    scenes.push({ ret, init_refusals: X.m_init_refusals() });
  }
  pages(X, 'm2', 'after');
  const tables = [];
  if (pins) for (const k of ['m2_cutoffs', 'm2_two_coulomb', 'm2_no_bath']) {
    const t = fresh(`m2 ${k}`);
    writeRows(t, pins.tables[k]);
    t.X.m_boot();
    const ret = t.X.m_init(1, fnvPin(t, 'fnv1'));
    tables.push({ ret, init_refusals: t.X.m_init_refusals() });
    pages(t.X, `m2 ${k}`, 'after');
  }
  m2got = { scenes, tables };
  return m2got;
});

// ---- M1: every pinned value, by bits --------------------------------------------------------------
function cmpTree(path, a, w) {
  if (Array.isArray(w)) {
    if (!Array.isArray(a) || a.length !== w.length) return `${path}: length ${Array.isArray(a) ? a.length : typeof a}, pinned ${w.length}`;
    for (let i = 0; i < w.length; i++) { const r = cmpTree(`${path}[${i}]`, a[i], w[i]); if (r) return r; }
    return null;
  }
  if (w !== null && typeof w === 'object') {
    if (a === null || typeof a !== 'object') return `${path}: not recorded`;
    for (const k of Object.keys(w)) { if (!(k in a)) return `${path}.${k}: not recorded by the gate`; const r = cmpTree(`${path}.${k}`, a[k], w[k]); if (r) return r; }
    for (const k of Object.keys(a)) if (!(k in w)) return `${path}.${k}: not in pins5.json`;
    return null;
  }
  return lc(a) === lc(w) ? null : `${path} got=${a} pinned=${w}`;
}
const M1_SCRIPTS = ['quench5', 'slab5_0', 'slab5_1', 'framed5', 'fence5', 'wall5', 'wall5b', 'rows5'];
const m1diff = {};
if (!pins) fail('M1', `${NOPINS}: no pinned value to compare`);
else {
  for (const sc of M1_SCRIPTS) {
    if (got[sc] === undefined || got[sc] === null) { m1diff[sc] = 'not run'; continue; }
    const r = sc === 'fence5'
      ? cmpTree('fence5', got.fence5.recs, pins.fence5) ?? cmpTree('fence5_end', got.fence5.end, pins.fence5_end)
      : cmpTree(sc, got[sc], pins[sc]);
    if (r) m1diff[sc] = r;
  }
  for (const [sc, r] of Object.entries(m1diff)) fail('M1', r);
}
read('M1', pins ? `${M1_SCRIPTS.length - Object.keys(m1diff).length} of ${M1_SCRIPTS.length} scripts equal their pins at every call${Object.keys(m1diff).length ? '; differ: ' + Object.keys(m1diff).join(', ') : ''}` : 'not read');

// ---- M2: the DECLARED inputs -------------------------------------------------------------------
{
  const s = fresh('M2 reads');
  const { d, mem } = s;
  // SCENE1's rows against the record's parse (Number() is the correctly rounded parse, as Rust's str::parse::<f64>)
  const lines = slabText.split('\n');
  const head = lines[1].trim().split(/\s+/);
  let rowsEqual = 0, firstDiff = null;
  const chk = (addr, tok, what) => { if (f64bits(f64(d, addr)) !== f64bits(Number(tok))) { firstDiff ??= `${what}: SCENE1 ${f64hex(f64(d, addr))}, the record's ${tok}`; return false; } return true; };
  let headOk = chk(SCENE1, head[0], 'side') & chk(SCENE1 + 8, head[1], 'floor') & chk(SCENE1 + 16, head[2], 'ceil');
  if (i32(d, SCENE1 + 24) !== Number(head[3])) { headOk = 0; firstDiff ??= `n: SCENE1 ${i32(d, SCENE1 + 24)}, the record's ${head[3]}`; }
  for (let m = 0; m < 144; m++) {
    const tok = lines[2 + m].trim().split(/\s+/);
    let ok = tok.length === 15;
    for (let c = 0; c < 15 && ok; c++) ok = chk(SCENE1 + 32 + 120 * m + 8 * c, tok[c], `row ${m} value ${c}`);
    if (ok) rowsEqual++;
  }
  if (!headOk || rowsEqual !== 144) fail('M2', `SCENE1 against the record's parse: header ${headOk ? 'equal' : 'differs'}, ${rowsEqual} of 144 rows equal; ${firstDiff}`);
  read('M2', `SCENE1: header and ${rowsEqual} of 144 rows equal the record's parse`);
  // the contract's returns: m2.scenes (SPEC_S5 section 4), and fence5's scene 4 and wrong digest
  const wantScenes = [[0, 1], [0, 2], [1, 2], [1, 2], [1, 2], [1, 2]];
  if (m2got) {
    const g = m2got.scenes.map((r) => [r.ret, r.init_refusals]);
    if (JSON.stringify(g) !== JSON.stringify(wantScenes)) fail('M2', `m_init on m_init(2,1), (3,1), (0,fnv0), (1,fnv1), (2,0), (3,0): ${JSON.stringify(g)}, the contract's ${JSON.stringify(wantScenes)}`);
    read('M2', `scenes ${JSON.stringify(g)}`);
  }
  if (got.fence5) {
    const f = got.fence5.recs;
    if (f[0].ret !== 0 || f[0].init_refusals !== 1 || f[1].ret !== 0 || f[1].init_refusals !== 2) fail('M2', `scene 4 and the wrong digest: returns ${f[0].ret}, ${f[1].ret}, init_refusals ${f[0].init_refusals}, ${f[1].init_refusals}; want 0, 0 and 1, 2`);
  }
  const scene0 = fnvOver(new Uint8Array(mem, SCENE0, SCENE_BYTES)), scene1 = fnvOver(new Uint8Array(mem, SCENE1, SCENE_BYTES));
  const stored0 = d.getBigUint64(CONST5 + 32, true), stored1 = d.getBigUint64(CONST5 + 40, true);
  if (scene0 !== stored0 || scene1 !== stored1) fail('M2', `the scenes' FNV ${hex64(scene0)}, ${hex64(scene1)} against CONST5's fnv0, fnv1 ${hex64(stored0)}, ${hex64(stored1)}`);
  const c5 = { sinh: f64hex(f64(d, CONST5)), cosh: f64hex(f64(d, CONST5 + 8)), x6: f64hex(f64(d, CONST5 + 16)), x12: f64hex(f64(d, CONST5 + 24)), fnv0: hex64(stored0), fnv1: hex64(stored1) };
  const tableFnv = hex64(fnvOver(new Uint8Array(mem, CONST5, 4096)));
  read('M2', `CONST5 sinh ${c5.sinh} cosh ${c5.cosh} x6 ${c5.x6} x12 ${c5.x12}; fnv0 ${c5.fnv0} fnv1 ${c5.fnv1}; SCENE0 hashes to ${hex64(scene0)}, SCENE1 to ${hex64(scene1)}; CONST5's FNV ${tableFnv}`);
  if (!pins) fail('M2', `${NOPINS}: CONST5's four f64, fnv0, fnv1, the table's FNV, SCENE0's rows and M2's three refused tables are not read`);
  else {
    // Amendment 7 item 3: SCENE0's header and 144 rows against the referee's lattice rows
    if (typeof pins.scene0 !== 'string' || pins.scene0.length !== 2 * SCENE_BYTES) fail('M2', `pins5.json carries no scene0 of ${SCENE_BYTES} bytes: SCENE0's rows are not read`);
    else {
      const want = fromHex(pins.scene0), have = new Uint8Array(mem, SCENE0, SCENE_BYTES);
      const eq = (a, n) => { for (let k = a; k < a + n; k++) if (want[k] !== have[k]) return false; return true; };
      const head0 = eq(0, 32);
      let rows0 = 0, firstRow = null;
      for (let m = 0; m < 144; m++) { if (eq(32 + 120 * m, 120)) rows0++; else firstRow ??= m; }
      if (!head0 || rows0 !== 144) fail('M2', `SCENE0 against the referee's lattice rows: header ${head0 ? 'equal' : 'differs'}, ${rows0} of 144 rows equal${firstRow === null ? '' : `, first differing row ${firstRow}`}`);
      read('M2', `SCENE0: header ${head0 ? 'equal' : 'differs'} and ${rows0} of 144 rows equal the referee's lattice rows`);
    }
    for (const k of Object.keys(c5)) if (lc(c5[k]) !== lc(pins.const5[k])) fail('M2', `CONST5 ${k} ${c5[k]}, pinned ${pins.const5[k]}`);
    if (lc(tableFnv) !== lc(pins.table_fnv)) fail('M2', `CONST5's FNV ${tableFnv}, pinned ${pins.table_fnv}`);
    if (m2got) {
      const r = cmpTree('m2', m2got, pins.m2);
      if (r) fail('M2', r);
      const t = m2got.tables.map((x) => [x.ret, x.init_refusals]);
      if (JSON.stringify(t) !== JSON.stringify([[0, 1], [0, 1], [0, 1]])) fail('M2', `the three refused tables: ${JSON.stringify(t)}, want [0,1] each`);
      read('M2', `refused tables ${JSON.stringify(t)}`);
    }
  }
}

// ---- M3: the record regenerated ----------------------------------------------------------------
if (quenchRows) {
  const q = quenchRows;
  const out = [`# TIP3P slab, ${q.n} molecules, box ${rustFixed(q.side, 4)} A across, rigid (SHAKE), 2.5 fs, shifted force at 6 A, 300 K bath tau 0.5 ps; 6 ps of quench and 25 ps of equilibration from a seeded lattice (${RECORD_TOKEN}); T ${rustFixed(q.temp, 1)} K`,
    `${rustFixed(q.side, 6)} ${rustFixed(q.floor, 6)} ${rustFixed(q.ceil, 6)} ${q.n}`];
  for (let m = 0; m < 144; m++) out.push(q.vals.slice(15 * m, 15 * m + 15).map((x) => rustFixed(x, 6)).join(' '));
  const rec = slabText.endsWith('\n') ? slabText.slice(0, -1).split('\n') : slabText.split('\n');
  let same = 0;
  const diff = [];
  for (let i = 0; i < Math.max(out.length, rec.length); i++) { if (out[i] === rec[i]) same++; else diff.push(i + 1); }
  if (rec.length !== 146 || same !== 146) fail('M3', `${same} of ${rec.length} lines equal; first differing line ${diff[0]}: "${out[diff[0] - 1]}" against "${rec[diff[0] - 1]}"`);
  if (q.steps !== 19000) fail('M3', `quench5 took ${q.steps} steps, want 19000`);
  read('M3', `${same} of ${rec.length} lines equal data/water_slab.txt; ${q.steps} steps; T ${rustFixed(q.temp, 4)} K`);
}

// ---- M4: conservation --------------------------------------------------------------------------
if (slabReads[0]) {
  const R = slabReads[0];
  const tr = R.trace;
  let s1 = 0.0, s2 = 0.0;
  for (let k = 0; k < 250; k++) s1 += tr[k];
  for (let k = 2250; k < 2500; k++) s2 += tr[k];
  const first = s1 / 250.0, last = s2 / 250.0;
  let wander = 0.0;
  for (const e of tr) wander = Math.max(wander, Math.abs(e - first));
  if (!(wander < 0.05 * R.ke)) fail('M4', `slab5(0): wander ${e6(wander)} kJ/mol, not under 0.05 x ke = ${e6(0.05 * R.ke)}`);
  if (!(Math.abs(last - first) < 0.003 * R.ke)) fail('M4', `slab5(0): drift ${e6(last - first)} kJ/mol, not under 0.003 x ke = ${e6(0.003 * R.ke)}`);
  if (!(R.ohWorst < 1e-6)) fail('M4', `slab5(0): an O-H distance ${e6(R.ohWorst)} A from 0.9572`);
  // Amendment 4 item 2: the change in total momentum less the walls' impulse, per axis, at most mom_bound5
  const residOk = R.resid.every((q) => Math.abs(q) <= R.momBound);
  if (!residOk) fail('M4', `slab5(0): momentum residual less the walls' impulse x ${e6(R.resid[0])}, y ${e6(R.resid[1])}, z ${e6(R.resid[2])} amu A/ps, not within m_mom_bound ${e6(R.momBound)}`);
  read('M4', `slab5(0): wander ${e6(wander)} against 0.05 x ke ${e6(0.05 * R.ke)}; drift ${e6(last - first)} against 0.003 x ke ${e6(0.003 * R.ke)}; largest O-H deviation ${e6(R.ohWorst)}; momentum change x ${e6(R.dP[0])}, y ${e6(R.dP[1])}, z ${e6(R.dP[2])}, the walls' impulse in z ${e6(R.impulse)} (walls pressed at ${R.wallPasses} of 2500 kicked passes), residual x ${e6(R.resid[0])}, y ${e6(R.resid[1])}, z ${e6(R.resid[2])} against m_mom_bound ${e6(R.momBound)}; m_mom_peak ${e6(R.momPeak)} (pinned by M1)`);
}
if (slabReads[1]) {
  const R = slabReads[1];
  let best = 0;
  for (let i = 0; i < 80; i++) if (R.hist[i] >= R.hist[best]) best = i;   // max_by_key: the last maximum
  const peak = best * 0.05 + 0.025;
  if (!(Math.abs(R.t - 300.0) < 8.0)) fail('M4', `slab5(1): mean temperature ${R.t.toFixed(4)} K, not within 8 K of 300`);
  if (!(peak >= 2.6 && peak < 2.95)) fail('M4', `slab5(1): first O-O peak at ${peak} A, not in [2.6, 2.95)`);
  if (!(R.hb >= 1.2 && R.hb < 2.2)) fail('M4', `slab5(1): ${R.hb.toFixed(6)} hydrogen bonds donated, not in [1.2, 2.2)`);
  read('M4', `slab5(1): mean T ${R.t.toFixed(4)} K; first O-O peak ${peak.toFixed(3)} A; hydrogen bonds donated ${R.hb.toFixed(6)}`);
}
if (framedReads.per.length === 32) {
  const P = framedReads.per;
  const Wu = P[15].wander, keU = P[15].ekin;
  let workEq = 0, worstRatio = 0, worstAt = -1, devMax = 0, boundAt = 0;
  for (let f = 0; f < 32; f++) {
    if (f64bits(P[f].work) === f64bits(P[f].sq)) workEq++;
    else fail('M4', `framed5 frame ${f + 1}: work ${f64hex(P[f].work)} against the ledger's sum ${f64hex(P[f].sq)}`);
    const bound = Wu + (Wu / keU) * P[f].sa;
    if (!(P[f].dev <= bound)) fail('M4', `framed5 frame ${f + 1}: |(elf - work) - l0| ${e6(P[f].dev)} over the bound ${e6(bound)}`);
    if (P[f].dev / bound > worstRatio) { worstRatio = P[f].dev / bound; worstAt = f + 1; devMax = P[f].dev; boundAt = bound; }
  }
  // ledger_count <= 2 E (Amendment 7 item 1): E is pins5.json's m4.E, the framed5 steps at whose refresh the
  // transition counter changed, counted by Mirror; M1 holds the kernel's ledger and counters to Mirror's by bits.
  const E = pins ? pins.m4?.E : undefined;
  if (!pins) fail('M4', `${NOPINS}: framed5's ledger_count ${P[31].count} <= 2 E not read`);
  else if (!Number.isInteger(E)) fail('M4', `pins5.json carries no m4.E: framed5's ledger_count ${P[31].count} <= 2 E not read`);
  else if (!(P[31].count <= 2 * E)) fail('M4', `framed5: ledger_count ${P[31].count} > 2 E = ${2 * E}`);
  read('M4', `framed5: ledger_count ${P[31].count} against 2 E = ${Number.isInteger(E) ? 2 * E : 'not read'}`);
  read('M4', `framed5: work equals the ledger's left-to-right sum at ${workEq} of 32 frames; largest |(elf - work) - l0| ${e6(devMax)} at frame ${worstAt} against its bound ${e6(boundAt)} (W_u ${e6(Wu)}, ke_u ${e6(keU)}, sum |q| ${e6(P[31].sa)}); framed wander ${e6(P[31].wander)}; ledger_count ${P[31].count}; transitions ${P[31].trans}`);
}

// ---- M6: the fence (SCAFFOLD.md section 15.4, counted by hand) ----------------------------------
if (got.fence5) {
  const f = got.fence5.recs;
  const want = { init: [1, 2, 2, 2, 2, 2, 2, 2, 2], refusals: [8, 8, 16, 16, 24, 24] };
  const gi = f.map((r) => r.init_refusals), gr = f.slice(3).map((r) => r.refusals);
  if (gi.join() !== want.init.join()) fail('M6', `init_refusals after each call ${gi.join(',')}, want ${want.init.join(',')}`);
  if (f[2].ret !== 1 || f[2].n !== 2) fail('M6', `m_init(2, 0) returned ${f[2].ret} with n ${f[2].n}, want 1 with n 2`);
  if (gr.join() !== want.refusals.join()) fail('M6', `refusals after the six frame calls ${gr.join(',')}, want ${want.refusals.join(',')}`);
  const z = f[8];
  if (z.across !== 1) fail('M6', `across5 ${z.across}, want 1`);
  if (z.live !== 1) fail('M6', `live ${z.live}, want 1`);
  if (z.transitions !== 4) fail('M6', `transitions ${z.transitions}, want 4`);
  if (z.fine !== 48 || z.skip !== 8) fail('M6', `fine ${z.fine} and skip ${z.skip} pair passes, want 48 and 8`);
  const L = fenceRows;
  const wantRows = [[32, 5, 1, 2], [33, 5, 3, 1], [40, 5, 2, 2], [41, 5, 3, 1]];
  const gotRows = L.map((r) => [r.t, r.tier, r.dir, r.price]);
  if (JSON.stringify(gotRows) !== JSON.stringify(wantRows)) fail('M6', `ledger (t, tier, dir, price) ${JSON.stringify(gotRows)}, want ${JSON.stringify(wantRows)}`);
  else {
    const q1 = L[0].q, q2 = L[2].q;
    if (!(q1 < 0)) fail('M6', `q1 ${q1}, want < 0`);
    if (!(Math.abs(q1 + q2) <= fenceBound.bound)) fail('M6', `|q1 + q2| ${e6(Math.abs(q1 + q2))} over the closure bound ${e6(fenceBound.bound)}`);
    read('M6', `q1 ${L[0].q.toFixed(13)}, -U ${L[1].q.toFixed(13)}, q2 ${L[2].q.toFixed(13)}, +U' ${L[3].q.toFixed(13)}; |q1 + q2| ${e6(Math.abs(q1 + q2))} against ${e6(fenceBound.bound)} (sum m|v|_1 ${e6(fenceBound.smv)}, x_max ${fenceBound.xmax.toFixed(6)})`);
  }
  // Amendment 5 item 1 and Amendment 7 item 2: every dir-3 quantity of fence5 and framed5 against the pinned ledger
  if (!pins) fail('M6', `${NOPINS}: the dir-3 quantities (-U, +U') are not read against the pinned ledger`);
  else {
    const dir3 = (name, gotHex, pinHex) => {
      if (typeof gotHex !== 'string' || typeof pinHex !== 'string') { fail('M6', `${name}: no ledger to read the dir-3 quantities from`); return 'not read'; }
      const rowsOf = (hex) => { const b = Buffer.from(hex, 'hex'), out = []; for (let o = 0; o + 32 <= b.length; o += 32) out.push({ k: o / 32, dir: b.readInt32LE(o + 12), q: b.readBigUInt64LE(o + 16) }); return out; };
      const g = rowsOf(gotHex).filter((r) => r.dir === 3), w = rowsOf(pinHex).filter((r) => r.dir === 3);
      let same = 0, first = null;
      for (let k = 0; k < Math.max(g.length, w.length); k++) {
        if (g[k] && w[k] && g[k].k === w[k].k && g[k].q === w[k].q) same++;
        else first ??= `${name}: dir-3 row ${k} ${g[k] ? `at ledger row ${g[k].k} quantity ${hex64(g[k].q)}` : 'absent'}, pinned ${w[k] ? `at row ${w[k].k} ${hex64(w[k].q)}` : 'absent'}`;
      }
      if (first || g.length !== w.length) fail('M6', first ?? `${name}: ${g.length} dir-3 rows, pinned ${w.length}`);
      return `${same} of ${w.length} dir-3 quantities equal the pinned ledger's by bits`;
    };
    const a = dir3('fence5', got.fence5.end.ledger, pins.fence5_end?.ledger);
    const b = got.framed5 ? dir3('framed5', got.framed5.end.ledger, pins.framed5?.end?.ledger) : (fail('M6', 'framed5 not run: its dir-3 quantities are not read'), 'not run');
    read('M6', `fence5 ${a}; framed5 ${b}`);
  }
  read('M6', `init_refusals ${gi.join(',')}; refusals ${gr.join(',')}; fine ${f.slice(3).map((r) => r.fine).join(',')}; skip ${f.slice(3).map((r) => r.skip).join(',')}; transitions ${f.slice(3).map((r) => r.transitions).join(',')}; across ${f.slice(3).map((r) => r.across).join(',')}; live ${f.slice(3).map((r) => r.live).join(',')}; ledger rows ${L.length}; m_frame returns ${f.slice(3).map((r) => r.ret).join(',')}`);
}
read('M7', `${marksReads} m_frame calls read (framed5 32, fence5 6); most mark records ${marksPeak}`);

// ---- M9: the regime, in the module ------------------------------------------------------------
function leb(b, p) { let r = 0, s = 0, x; do { x = b[p++]; r += (x & 0x7f) * 2 ** s; s += 7; } while (x & 0x80); return [r, p]; }
function sleb32(b, p) { let r = 0, s = 0, x; do { x = b[p++]; r |= (x & 0x7f) << s; s += 7; } while (x & 0x80); if (s < 32 && (x & 0x40)) r |= -1 << s; return [r, p]; }
const sections = [];
for (let p = 8; p < bytes.length;) { const id = bytes[p++]; let n; [n, p] = leb(bytes, p); sections.push({ id, start: p, end: p + n }); p += n; }
const sec = (id) => sections.find((s) => s.id === id);
const subName = (sid) => {   // a name subsection's map: index -> name
  const map = new Map();
  for (const s of sections.filter((x) => x.id === 0)) {
    let p = s.start, n;
    [n, p] = leb(bytes, p);
    if (bytes.subarray(p, p + n).toString() !== 'name') continue;
    p += n;
    while (p < s.end) {
      const id = bytes[p++];
      let len;
      [len, p] = leb(bytes, p);
      if (id === sid) {
        let q = p, cnt;
        [cnt, q] = leb(bytes, q);
        for (let k = 0; k < cnt; k++) { let idx, l; [idx, q] = leb(bytes, q); [l, q] = leb(bytes, q); map.set(idx, bytes.subarray(q, q + l).toString()); q += l; }
      }
      p += len;
    }
  }
  return map;
};
// the globals' i32 initial values, and their names (name subsection 7)
const globalInit = [];
{
  const g = sec(6);
  let p = g.start, cnt;
  [cnt, p] = leb(bytes, p);
  for (let k = 0; k < cnt; k++) {
    const ty = bytes[p++]; p++;   // value type, mutability
    const op = bytes[p++];
    let v = null;
    if (op === 0x41) [v, p] = sleb32(bytes, p);
    else if (op === 0x42) { do { p++; } while (bytes[p - 1] & 0x80); }
    else if (op === 0x44) p += 8;
    else if (op === 0x43) p += 4;
    else if (op === 0x23) [, p] = leb(bytes, p);
    p++;   // end
    globalInit.push(ty === 0x7f ? v : null);
  }
}
const gnames = subName(7);
const byName = {};
for (const [idx, nm] of gnames) byName[nm] = globalInit[idx];
const baseDiff = Object.entries(BASES).filter(([nm, b]) => byName[nm] !== b).map(([nm, b]) => `${nm} ${byName[nm] === undefined ? 'absent' : '0x' + (byName[nm] >>> 0).toString(16)} (SPEC_S5 section 2: 0x${b.toString(16)})`);
if (baseDiff.length) fail('M9', `bases by name: ${baseDiff.join('; ')}`);
// the memory's declared limits
{
  const m = sec(5);
  let p = m.start, cnt, mn, mx = null;
  [cnt, p] = leb(bytes, p);
  const flags = bytes[p++];
  [mn, p] = leb(bytes, p);
  if (flags & 1) [mx, p] = leb(bytes, p);
  if (cnt !== 1 || mn !== PAGES || mx !== PAGES) fail('M9', `memory declared (${mn} ${mx}), want (${PAGES} ${PAGES})`);
}
if (importCount !== 0) fail('M9', `module declares ${importCount} imports`);
const vt = spawnSync('wasm-tools', ['validate', '--features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types', wasmPath], { encoding: 'utf8' });
if (vt.error || vt.status !== 0) fail('M9', `wasm-tools validate: ${vt.error ? vt.error.message : 'exit ' + vt.status + ' ' + (vt.stderr || '').trim()}`);
let regionNote = 'not read';
if (!pins) fail('M9', `${NOPINS}: the region list of S0 to S5 is not read`);
else {
  const regs = [...pins.regions].sort((a, b) => a.base - b.base);
  let overl = null;
  for (let k = 0; k < regs.length; k++) {
    if (!(regs[k].base < regs[k].end) || regs[k].end > MEM_END) overl ??= `${regs[k].tier} ${regs[k].name} [0x${regs[k].base.toString(16)}, 0x${regs[k].end.toString(16)}) not inside [0, 0x${MEM_END.toString(16)})`;
    if (k > 0 && regs[k].base < regs[k - 1].end) overl ??= `${regs[k - 1].tier} ${regs[k - 1].name} and ${regs[k].tier} ${regs[k].name} overlap`;
  }
  for (const r of regs) if (r.tier === 'S5' && r.name in BASES && byName[r.name] !== r.base) overl ??= `S5 ${r.name}: pinned base 0x${r.base.toString(16)}, the module's 0x${(byName[r.name] >>> 0).toString(16)}`;
  if (overl) fail('M9', overl);
  regionNote = `${regs.length} regions, last end 0x${Math.max(...regs.map((r) => r.end)).toString(16)}`;
}
read('M9', `imports ${importCount}; memory ${PAGES} pages at all ${pageReads} reads (before and after every script); ${Object.keys(BASES).length - baseDiff.length} of ${Object.keys(BASES).length} bases by name equal SPEC_S5 section 2 (SCR5 0x${(byName.SCR5 >>> 0).toString(16)}); validate exit ${vt.status}; regions: ${regionNote}`);

// ---- M11: the table kinds -----------------------------------------------------------------------
for (const nm of ['wall5', 'wall5b']) {
  const W = wallReads[nm];
  if (!W) { fail('M11', nm === 'wall5b' ? `${NOPINS}: wall5b needs rows5's table bytes, not run` : 'wall5 not run'); continue; }
  if (W.init_ret !== 1) fail('M11', `${nm}: m_init(3, 0) returned ${W.init_ret}`);
  if (f64bits(W.epot0) !== f64bits(W.eKernel)) fail('M11', `${nm}: initial epot ${f64hex(W.epot0)} (${W.epot0}) against 0.5 K delta^2 from the kernel's centre of mass ${f64hex(W.eKernel)} (${W.eKernel})`);
  const rel = Math.abs(W.eKernel - W.eDecl) / W.eDecl;
  if (!(rel <= 2 ** -44)) fail('M11', `${nm}: the kernel's wall energy ${W.eKernel} against the declared positions' ${W.eDecl}: ${e6(rel)} relative, over 2^-44`);
  if (!(W.vz[0] < 0 && W.vz[1] > 0)) fail('M11', `${nm}: z velocities after 8 steps ${W.vz[0]}, ${W.vz[1]}; want the first negative, the second positive`);
  read('M11', `${nm} (K ${W.K}): epot0 ${W.epot0.toFixed(12)} (${f64hex(W.epot0)}), from the kernel's centres of mass z ${W.zk.map((z) => z.toFixed(6)).join(', ')} ${f64bits(W.epot0) === f64bits(W.eKernel) ? 'bit-equal' : 'DIFFERS'}, from the declared positions ${W.eDecl.toFixed(12)} (${e6(rel)} relative); floor ${W.fl}, ceiling ${W.ce}; z velocity after 8 steps ${W.vz.map((v) => v.toFixed(6)).join(', ')} (oxygen ${W.voz.map((v) => v.toFixed(6)).join(', ')})`);
}
if (!pins) fail('M11', `${NOPINS}: rows5 not run; wall5, wall5b and rows5 against Mirror by bits not read`);
else for (const sc of ['wall5', 'wall5b', 'rows5']) if (m1diff[sc]) fail('M11', `${sc} against Mirror: ${m1diff[sc]}`);

// ---- report -------------------------------------------------------------------------------------
console.log('M0 the record: run by `cargo test -p holon-kernel-ref --test kernel5_ref` (release and debug), read first, not here');
let pass = 0;
const lines = [];
for (const g of GATES) {
  const label = `${g} ${NAMES[g]}:`;
  if (g in fails) {
    const f = [...new Set(fails[g])];
    lines.push(`${label} FAIL (${f.slice(0, 4).join('; ')}${f.length > 4 ? `; and ${f.length - 4} more` : ''})`);
  } else { pass++; lines.push(`${label} PASS`); }
  for (const r of reads[g] ?? []) lines.push(`  ${g} read: ${r}`);
}
for (const l of lines) console.log(l);

// ---- M10: cost, reported ----------------------------------------------------------------------
{
  const fnames = subName(1);
  let s5code = 0, s5data = 0;
  const code = sec(10);
  {
    let p = code.start, cnt;
    [cnt, p] = leb(bytes, p);
    for (let k = 0; k < cnt; k++) {
      const p0 = p;
      let sz;
      [sz, p] = leb(bytes, p);
      p += sz;
      if ((fnames.get(k) ?? '').startsWith('m_')) s5code += p - p0;   // no imported functions: body k is function k
    }
  }
  const data = sec(11);
  {
    let p = data.start, cnt;
    [cnt, p] = leb(bytes, p);
    for (let k = 0; k < cnt; k++) {
      const p0 = p;
      const flags = bytes[p++];
      let off = null;
      if (flags === 2) [, p] = leb(bytes, p);
      if (flags !== 1) {   // the offset expression: i32.const or global.get, then end
        const op = bytes[p++];
        if (op === 0x41) [off, p] = sleb32(bytes, p);
        else if (op === 0x23) { let gi; [gi, p] = leb(bytes, p); off = globalInit[gi]; }
        p++;
      }
      let sz;
      [sz, p] = leb(bytes, p);
      p += sz;
      if (off !== null && (off >>> 0) >= CONST5) s5data += p - p0;
    }
  }
  const added = bytes.length - FORK_BASE_BYTES;
  const us0 = slabReads[0] ? slabReads[0].usPerStep.toFixed(1) : '?';
  const uh = framedReads.usHalf.map((u) => u.toFixed(1));
  console.log(`M10 cost: wasm_bytes=${bytes.length} added=${added} over the fork base's ${FORK_BASE_BYTES} (S5 data segments ${s5data}, S5 code bodies ${s5code}, the rest ${added - s5data - s5code}); scene 1 us_per_step unframed=${uh[0] ?? '?'} framed=${uh[1] ?? '?'} (framed5's two halves, 128 steps each, closes and marks included; slab5(0) m_advance alone ${slabReads[0] ? slabReads[0].usAdvance.toFixed(1) : '?'}, with the gate's reads ${us0}); quench5_ms=${(ms.quench5 ?? 0).toFixed(0)} framed5_ms=${(ms.framed5 ?? 0).toFixed(0)}`);
}
console.log(`S5a kernel gates: ${pass}/${GATES.length}`);
process.exit(pass === GATES.length ? 0 : 1);
