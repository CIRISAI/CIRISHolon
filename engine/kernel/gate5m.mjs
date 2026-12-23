// The S5m kernel gates (SCAFFOLD.md section 15.7; SPEC_S5.md Amendments 21 to 24): the element of elements on the
// ground (rule 3), the guard, scene 6 (the slab tiled 3 x 3) and the mesh module.
// usage: node gate5m.mjs [path/to/kernel_s5.wasm] [path/to/kernel_s5m.wasm] [--no-l2] [--no-cost]
//   reads ./pins5m.json, ./pins5r.json, ./pins5.json (fnv1) and ./pins5b.json (S5's region list); for L2 it runs
//   ./gate5r.mjs on the first module, which runs gate5b.mjs, which runs gate5.mjs; for L10 it runs
//   ./step_time5m.mjs and the referee's example step_time5m (cargo, from ..), each in a process of its own.
// S is kernel_s5.wasm (144 molecules, 489 pages) and M is kernel_s5m.wasm (1,296 molecules, 503 pages): one text.
// L0 is the referee's (cargo test --release -p holon-kernel-ref --test kernel5m_ref) and is read before this file.
// L1 bits, L3 at rest and whole, L4 the ground's impulse, L5 the price one level up (L5b beside it, gating
// nothing), L6 the frame returns what it borrowed, L7 beyond the reach nothing enters and L9 the regime run here.
// L2 here is the three older gate files on S (their plant files are run apart), left out by --no-l2 (the plants).
// L10 is staked; --no-cost leaves it unread (the plants, and CI).
// A fresh module instance before every script. A script that traps is read no further: L6 is unread, which is red,
// and L1 is red where the pins go on.
// The bound B, the far set's threshold and the referee's readings are the pins' (the referee forms them in the run
// that wrote them).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const paths = args.filter((a) => !a.startsWith('--'));
const NO_L2 = args.includes('--no-l2'), NO_COST = args.includes('--no-cost');
const readJson = (name) => (existsSync(join(here, name)) ? JSON.parse(readFileSync(join(here, name), 'utf8')) : null);
const pins = readJson('pins5m.json'), pins5r = readJson('pins5r.json'), pins5 = readJson('pins5.json'), pins5b = readJson('pins5b.json');

const GATES = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L9', 'L10'].filter((g) => !(g === 'L2' && NO_L2) && !(g === 'L10' && NO_COST));
const NAMES = { L1: 'bits', L2: 'nothing moved', L3: 'at rest, whole or not at all', L4: 'the ground\'s impulse',
                L5: 'the price one level up', L6: 'the frame returns what it borrowed', L7: 'beyond the reach nothing enters',
                L9: 'regime', L10: 'cost' };
const fails = {};
const fail = (g, msg) => { (fails[g] ??= []).push(msg); };
const reads = {};
const read = (g, msg) => { (reads[g] ??= []).push(msg); };

// ---- helpers (gate5r.mjs's) -----------------------------------------------------------------------
const u64 = (v) => BigInt.asUintN(64, BigInt(v));
const i64 = (v) => BigInt.asIntN(64, BigInt(v));
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));
const unhex = (h) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(h)); return d.getFloat64(0); };
const lc = (s) => String(s).toLowerCase();
const toHex = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('hex');
const e3 = (x) => Number(x).toExponential(3);
const ZERO = '0x0000000000000000';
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
// Rust's f64::round: half away from zero.
function rustRound(x) {
  const t = Math.trunc(x);
  const fr = x - t;
  return Math.abs(fr) >= 0.5 ? t + (x < 0 || Object.is(x, -0) ? -1 : 1) : t;
}

// ---- the contract's constants (SPEC_S5 sections 1 to 3 and 10; Amendment 18 item 1; Amendment 21 items 1, 2) ----
const CONST5 = 0x1E60000, MOLTYPE5 = 0x1E8F900, TYPE_ROW = 168, LEDGER = 0x10000, HEADER_END = 968;
const FCX = 696, FCY = 704, FCZ = 712, FHALF = 720;
const FRAMES = 512, WINDOW = 64, FAR_AFTER = 16, FAR_LIFT = 0.25, GUARD_LONE = 1.0, DT = 0.0025;
const S_BASES = { HEAD0: 0, CONST5: 0x1E60000, SPECIES5: 0x1E60040, TERM5: 0x1E600C0, SCENE0: 0x1E61000, SCENE1: 0x1E66000,
  R5: 0x1E70000, V5: 0x1E73000, F5: 0x1E76000, RELV5: 0x1E79000, MOL5: 0x1E7C000, ELEM5: 0x1E7E000, VB5: 0x1E7F000,
  CAND5: 0x1E82000, ORDER5: 0x1E84000, ROW5: 0x1E85000, DEG5: 0x1E86000, MARKS5: 0x1E87000, SCR5: 0x1E8F800,
  MTYPE5: 0x1E8F400, MOLTYPE5: 0x1E8F900 };
const M_BASES = { HEAD0: 0, LEDGER: 0x10000, CONST5: 0x1E60000, SPECIES5: 0x1E60040, TERM5: 0x1E600C0, SCENE0: 0x1E61000,
  SCENE1: 0x1E66000, MOLTYPE5: 0x1E8F900, R5: 0x1E90000, V5: 0x1EA7000, F5: 0x1EBE000, RELV5: 0x1ED5000, VB5: 0x1EEC000,
  MOL5: 0x1F03000, ELEM5: 0x1F0E000, CAND5: 0x1F11000, ORDER5: 0x1F21000, ROW5: 0x1F23000, DEG5: 0x1F24000,
  MTYPE5: 0x1F26000, SCR5: 0x1F28000, MARKS5: 0x1F29000 };
// the mesh module's regions above S5's pages, by Amendment 21 item 1's sizes at 1,296 molecules and 324 cells
const M_SIZES = { R5: 93312, V5: 93312, F5: 93312, RELV5: 93312, VB5: 93312, MOL5: 41472, ELEM5: 10368, CAND5: 62208,
  ORDER5: 5184, ROW5: 120, DEG5: 5184, MTYPE5: 5184, SCR5: 144, MARKS5: 272896 };
const S = { tag: 'S', file: 'kernel_s5.wasm', path: resolve(paths[0] ?? join(here, 'kernel_s5.wasm')), PAGES: 489, MEM_END: 0x1E90000, NMAX: 144, B: S_BASES, pageReads: 0 };
const M = { tag: 'M', file: 'kernel_s5m.wasm', path: resolve(paths[1] ?? join(here, 'kernel_s5m.wasm')), PAGES: 503, MEM_END: 0x1F70000, NMAX: 1296, B: M_BASES, pageReads: 0 };
const S5R_SHA = 'b1769a4f61f446a0f601a9f836adb4b018b910bbcd2cbf3b99a7988315a84da9', S5R_BYTES = 170118;

function bail(msg) {
  console.log(`L9 regime: FAIL (${msg})`);
  for (const g of GATES) if (g !== 'L9') console.log(`${g} ${NAMES[g]}: FAIL (not run: ${msg})`);
  console.log(`S5m kernel gates: 0/${GATES.length}`);
  process.exit(1);
}
if (!pins || !pins5r || !pins5 || !pins5b) bail(`${!pins ? 'pins5m.json' : !pins5r ? 'pins5r.json' : !pins5 ? 'pins5.json' : 'pins5b.json'} absent`);

// ---- the modules: instantiate with an EMPTY import object -------------------------------------
const REQUIRED = ['memory', 'm_boot', 'm_init', 'm_init_m', 'm_set_frame', 'm_set_bath', 'm_frame', 'm_advance', 'm_e_kin', 'm_e_pot',
  'm_work', 'm_wander', 'm_side', 'm_n', 'm_live', 'm_refusals', 'm_init_refusals', 'm_across', 'm_maxdeg', 'm_fine',
  'm_skip', 'm_transitions', 'm_grp', 'm_coarse', 'm_state_digest', 'm_marks_digest', 'm_drain', 'm_set_rule', 'm_rule',
  'm_set_guard', 'm_guard', 'm_ground'];
for (const mod of [S, M]) {
  if (!existsSync(mod.path)) bail(`${mod.file} absent`);
  mod.bytes = readFileSync(mod.path);
  try {
    mod.module = new WebAssembly.Module(mod.bytes);
    new WebAssembly.Instance(mod.module, {});
  } catch (e) { bail(`${mod.file}: instantiate with empty imports: ${e.message}`); }
  const missing = REQUIRED.filter((n) => !WebAssembly.Module.exports(mod.module).some((e) => e.name === n));
  if (missing.length) bail(`${mod.file}: missing exports: ${missing.join(', ')}`);
  mod.importCount = WebAssembly.Module.imports(mod.module).length;
}
function pages(mod, X, script, when) {
  const p = X.memory.buffer.byteLength / 65536;
  mod.pageReads++;
  if (p !== mod.PAGES) fail('L9', `${mod.file}: ${script} ${when}: memory ${p} pages, want ${mod.PAGES}`);
}
function fresh(mod, script, count = true) {
  const X = new WebAssembly.Instance(mod.module, {}).exports;
  if (count) pages(mod, X, script, 'before');
  return { X, d: new DataView(X.memory.buffer), mem: X.memory.buffer, B: mod.B, mod };
}
const i32 = (d, a) => d.getInt32(a, true);
const f64 = (d, a) => d.getFloat64(a, true);
const ledgerCount = (d) => i32(d, 60);
const f5digest = (s) => fnvHex(new Uint8Array(s.mem, s.B.F5, 72 * s.X.m_n()));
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
const nsites = (s, m) => i32(s.d, MOLTYPE5 + TYPE_ROW * i32(s.d, s.B.MTYPE5 + 4 * m));
// every molecule's first site, three f64 a molecule
function oxy(s) {
  const n = s.X.m_n(), o = new Float64Array(3 * n);
  for (let m = 0; m < n; m++) for (let c = 0; c < 3; c++) o[3 * m + c] = f64(s.d, s.B.R5 + 72 * m + 8 * c);
  return o;
}
const d2 = (a, b, m) => { const dx = a[3 * m] - b[3 * m], dy = a[3 * m + 1] - b[3 * m + 1], dz = a[3 * m + 2] - b[3 * m + 2]; return ((dx * dx) + (dy * dy)) + (dz * dz); };
// the f64 mean of the oxygens' z, left to right: scene 1's divides by 144.0 (framed5's), scene 6's by its count
function meanZ(s, by) {
  let cz = 0.0;
  for (let i = 0; i < s.X.m_n(); i++) cz = cz + f64(s.d, s.B.R5 + 72 * i + 16);
  return cz / by;
}
// SPEC_S5 section 5's box test at half-width h
function inBox(q, c, side, h) {
  let dx = q[0] - c[0];
  dx = dx - (side * rustRound(dx / side));
  let dy = q[1] - c[1];
  dy = dy - (side * rustRound(dy / side));
  const dz = q[2] - c[2];
  return Math.abs(dx) <= h && Math.abs(dy) <= h && Math.abs(dz) <= h;
}
const got = {};
const ms = {};
function runScript(name, readers, fn) {
  const t0 = performance.now();
  try { got[name] = fn(); } catch (e) {
    got[name] = null;
    for (const g of readers) fail(g, `${name} trapped: ${e.message}`);
  }
  ms[name] = performance.now() - t0;
}

// ---- the readings of L3 and L4 (Amendment 21 item 7, as Amendment 22 item 3 places the guard's) ----
let restReads = 0, restMols = 0, wholeReads = 0, wholeElems = 0, guardReads = 0, guardMols = 0, impulseSteps = 0, impulseZero = 0;
// the molecules' flags and the three regions, as they stand
function snap(s) {
  const { X, B } = s, n = X.m_n();
  const coarse = new Uint8Array(n), grp = new Int32Array(n), ns = new Uint8Array(n);
  for (let m = 0; m < n; m++) { coarse[m] = X.m_coarse(m) ? 1 : 0; grp[m] = X.m_grp(m); ns[m] = nsites(s, m); }
  const rb = s.mem.slice(B.R5, B.R5 + 72 * n);
  return { n, coarse, grp, ns, r: new BigUint64Array(rb), rf: new Float64Array(rb), v: new BigUint64Array(s.mem.slice(B.V5, B.V5 + 72 * n)),
    f: new Float64Array(s.mem.slice(B.F5, B.F5 + 72 * n)) };
}
const coarseCount = (s) => { let k = 0; for (let m = 0; m < s.X.m_n(); m++) if (s.X.m_coarse(m)) k++; return k; };
// at rest: every site of a molecule coarse before and after a step holds its R5 and V5 by bits
function atRest(a, b, where) {
  restReads++;
  for (let m = 0; m < a.n; m++) {
    if (!a.coarse[m] || !b.coarse[m]) continue;
    restMols++;
    for (let j = 9 * m; j < 9 * m + 3 * a.ns[m]; j++) {
      if (a.r[j] !== b.r[j] || a.v[j] !== b.v[j]) {
        fail('L3', `${where}: molecule ${m}, coarse before and after the step, holds another ${a.r[j] !== b.r[j] ? 'R5' : 'V5'} word at site ${Math.floor((j - 9 * m) / 3)} axis ${(j - 9 * m) % 3}`);
        return;
      }
    }
  }
}
// whole or not at all: the members of an element are all coarse or all fine
function whole(q, where) {
  wholeReads++;
  const seen = new Map();   // grp -> the flag of its first member
  for (let m = 0; m < q.n; m++) {
    const g = q.grp[m];
    if (g < 0) continue;
    if (!seen.has(g)) { seen.set(g, q.coarse[m]); wholeElems++; continue; }
    if (seen.get(g) !== q.coarse[m]) { fail('L3', `${where}: element ${g} has coarse and fine members (molecule ${m} is ${q.coarse[m] ? 'coarse' : 'fine'})`); return; }
  }
}
// under a guard: no molecule that is fine and in no element has every site outside the widened box
function guarded(s, q, where) {
  const { X, d } = s, g = X.m_guard();
  if (!(g > 0.0)) return;
  guardReads++;
  const side = X.m_side(), c = [f64(d, FCX), f64(d, FCY), f64(d, FCZ)], h = f64(d, FHALF) + g;
  for (let m = 0; m < q.n; m++) {
    if (q.coarse[m] || q.grp[m] >= 0) continue;
    guardMols++;
    let out = true;
    for (let k = 0; k < q.ns[m] && out; k++) if (inBox([q.rf[9 * m + 3 * k], q.rf[9 * m + 3 * k + 1], q.rf[9 * m + 3 * k + 2]], c, side, h)) out = false;
    if (out) { fail('L3', `${where}: molecule ${m} is fine, in no element, and has every site outside the widened box (half ${h})`); return; }
  }
}
// the impulse: the sum of the coarse sites' forces before a step, times dt, added to jg5 as it stood (item 4)
function impulseWant(s, q) {
  const F = [0.0, 0.0, 0.0];
  let any = false;
  for (let m = 0; m < q.n; m++) {
    if (!q.coarse[m]) continue;
    any = true;
    for (let k = 0; k < q.ns[m]; k++) for (let c = 0; c < 3; c++) F[c] = F[c] + (q.f[9 * m + 3 * k + c] + 0.0);
  }
  const jg = [0, 1, 2].map((c) => s.X.m_ground(c));
  return { any, F, want: any ? jg.map((j, c) => j + (F[c] * DT)) : jg };
}

// ---- refuse6 (Amendment 22 item 5) ---------------------------------------------------------------
function refuse6(mod) {
  const name = `refuse6 on ${mod.tag}`;
  const s = fresh(mod, name), { X } = s;
  X.m_boot();
  const out = [];
  for (const [scene, f] of [[1, fnv1], [6, fnv1 ^ 1n], [6, fnv1]]) {
    const r = X.m_init_m(scene, i64(f));
    out.push([r, X.m_n(), X.m_init_refusals()]);
  }
  pages(mod, X, name, 'after');
  return out;
}

// ---- fence5m and lone5 (Amendment 21 item 6) -----------------------------------------------------
function fenceRec(s, ret) {
  const { X, d } = s;
  return { ret, n: X.m_n(), live: X.m_live(), init_refusals: X.m_init_refusals(), refusals: X.m_refusals(),
    across: X.m_across(), fine: Number(X.m_fine()), skip: Number(X.m_skip()), transitions: Number(X.m_transitions()),
    ledger_count: ledgerCount(d), state: hex64(X.m_state_digest()), marks: hex64(X.m_marks_digest()), count: i32(d, 824), f5: f5digest(s),
    rule: X.m_rule(), work: f64hex(X.m_work()), ground: [0, 1, 2].map((c) => f64hex(X.m_ground(c))), guard: f64hex(X.m_guard()) };
}
function fence5m(mod) {
  const name = `fence5m on ${mod.tag}`;
  const s = fresh(mod, name), { X } = s;
  const recs = [];
  X.m_boot();
  recs.push(fenceRec(s, X.m_init(4, 0n)));
  recs.push(fenceRec(s, X.m_init(1, i64(fnv1 ^ 1n))));
  recs.push(fenceRec(s, X.m_init(2, 0n)));
  const set_ret = X.m_set_rule(3);
  for (const [y, half, frames] of [[9.0, 0.2, [1]], [9.0, 1.9, [2, 1]], [18.3, 1.0, [1]], [9.0, 1.9, [1]], [0.0, Infinity, [1]]]) {
    if (half === Infinity) X.m_set_frame(0.0, 0.0, 0.0, Infinity); else X.m_set_frame(7.2, y, 0.0, half);
    for (const nf of frames) {
      recs.push(fenceRec(s, X.m_frame(nf)));
      whole(snap(s), `${name} after call ${recs.length}`);
    }
  }
  const rows = ledgerRows(s);
  pages(mod, X, name, 'after');
  return { set_ret, guard_refused: 0, guard_ret: 0, recs, rows, ledger: toHex(ledgerBytes(s)), f5: f5digest(s), work: X.m_work() };
}
// fence5m's fourth frame a step at a time on a second instance, and one step after the box returns: the sites
// between the coarsen (the hand-over of step 33) and the refine (the hand-over of step 41)
function fenceSteps(mod) {
  const name = `fence5m by single steps on ${mod.tag}`;
  const s = fresh(mod, name), { X } = s;
  X.m_boot();
  X.m_init(4, 0n); X.m_init(1, i64(fnv1 ^ 1n)); X.m_init(2, 0n);
  X.m_set_rule(3);
  X.m_set_frame(7.2, 9.0, 0.0, 0.2); X.m_frame(1);
  X.m_set_frame(7.2, 9.0, 0.0, 1.9); X.m_frame(2); X.m_frame(1);
  X.m_set_frame(7.2, 18.3, 0.0, 1.0);
  const snaps = [];
  for (let k = 0; k < 8; k++) { X.m_advance(1); snaps.push(snap(s)); }
  const digest = hex64(X.m_state_digest());
  X.m_set_frame(7.2, 9.0, 0.0, 1.9);
  X.m_advance(1);
  const after = snap(s);
  pages(mod, X, name, 'after');
  return { snaps, digest, after };
}
function lone5(mod) {
  const name = `lone5 on ${mod.tag}`;
  const s = fresh(mod, name), { X } = s;
  const recs = [];
  X.m_boot();
  recs.push(fenceRec(s, X.m_init(2, 0n)));
  const guard_refused = X.m_set_guard(GUARD_LONE);
  const set_ret = X.m_set_rule(3);
  const guard_ret = X.m_set_guard(GUARD_LONE);
  for (const [y, half] of [[9.0, 3.0], [9.0, 1.5], [18.3, 1.0], [9.0, 5.0], [0.0, Infinity]]) {
    if (half === Infinity) X.m_set_frame(0.0, 0.0, 0.0, Infinity); else X.m_set_frame(7.2, y, 0.0, half);
    recs.push(fenceRec(s, X.m_frame(1)));
    const q = snap(s);
    whole(q, `${name} after frame ${recs.length - 1}`);
    guarded(s, q, `${name} after frame ${recs.length - 1}`);
  }
  const rows = ledgerRows(s);
  pages(mod, X, name, 'after');
  return { set_ret, guard_refused, guard_ret, recs, rows, ledger: toHex(ledgerBytes(s)), f5: f5digest(s), work: X.m_work() };
}

// ---- fence5r(k) on the mesh module, as gate5r.mjs runs it (Amendment 18 item 4) -------------------
function fence5r(mod, k) {
  const name = `fence5r(${k}) on ${mod.tag}`;
  const s = fresh(mod, name), { X } = s;
  const recs = [];
  const F = (r) => recs.push(fenceRec(s, r));
  X.m_boot();
  F(X.m_init(4, 0n));
  F(X.m_init(1, i64(fnv1 ^ 1n)));
  F(X.m_init(2, 0n));
  const set_ret = X.m_set_rule(k);
  X.m_set_frame(7.2, 9.0, 0.0, 0.2);
  const refused_ret = X.m_set_rule(0);
  F(X.m_frame(1));
  X.m_set_frame(7.2, 9.0, 0.0, 1.9); F(X.m_frame(2));
  F(X.m_frame(1));
  X.m_set_frame(7.2, 18.3, 0.0, 1.0); F(X.m_frame(1));
  X.m_set_frame(7.2, 9.0, 0.0, 1.9); F(X.m_frame(1));
  X.m_set_frame(0.0, 0.0, 0.0, Infinity); F(X.m_frame(1));
  pages(mod, X, name, 'after');
  return { k, set_ret, refused_ret, recs, ledger: toHex(ledgerBytes(s)), f5: f5digest(s), work: f64hex(X.m_work()) };
}

// ---- free5, free6 and floor6 (Amendment 18 item 4; Amendment 21 item 6) ---------------------------
function free(mod, scene, nudged) {
  const name = `${nudged ? 'floor' : 'free'}${scene === 6 ? 6 : 5} on ${mod.tag}`;
  const s = fresh(mod, name), { X, d } = s;
  X.m_boot();
  const ret = scene === 6 ? X.m_init_m(6, i64(fnv1)) : X.m_init(1, i64(fnv1));
  if (ret !== 1) throw new Error(`scene ${scene} refused`);
  X.m_set_bath(0, 300.0, 0.5);
  if (nudged) d.setFloat64(s.B.R5, d.getFloat64(s.B.R5, true) + 1.0e-10, true);
  const states = [], o = [oxy(s)], energy = [f64hex(X.m_e_pot() + X.m_e_kin())];
  for (let h = 1; h <= FRAMES; h++) {
    X.m_frame(1);
    states.push(hex64(X.m_state_digest()));
    o.push(oxy(s));
    energy.push(f64hex(X.m_e_pot() + X.m_e_kin()));
  }
  pages(mod, X, name, 'after');
  return { ret, states, o, energy, wander: X.m_wander(), ekin: X.m_e_kin(), epot: X.m_e_pot() };
}

// ---- the framed runs: rest5(p), mesh6(p), walk6, far6(p); and rescue5(2, 1)'s first frames ---------
// the far set, from the kernel's own memory: the molecules whose oxygen's minimum image from (cx, cy) has |dx| or
// |dy| above reach (Amendment 21 item 6; the threshold is the pins', Amendment 22 item 6)
function farSet(s, cx, cy, reach) {
  const { X, d, B } = s, l = X.m_side(), out = [];
  for (let m = 0; m < X.m_n(); m++) {
    let dx = f64(d, B.R5 + 72 * m) - cx;
    dx = dx - (l * rustRound(dx / l));
    let dy = f64(d, B.R5 + 72 * m + 8) - cy;
    dy = dy - (l * rustRound(dy / l));
    if (Math.abs(dx) > reach || Math.abs(dy) > reach) out.push(m);
  }
  return out;
}
// FNV-1a over R5 and then V5 of the molecules `near`, ascending: m_state_digest's form on those molecules
function outsideDigest(s, near) {
  const h = fnvNew();
  for (const base of [s.B.R5, s.B.V5]) for (const m of near) fnvFeed(h, new Uint8Array(s.mem, base + 72 * m, 24 * nsites(s, m)));
  return fnvHexOf(h);
}
const CFG = {
  rest5: (p) => ({ name: `rest5(${p})`, scene: 1, rule: 3, guard: false, p, walk: false, farSet: false, lift: false, readings: true }),
  mesh6: (p) => ({ name: `mesh6(${p})`, scene: 6, rule: 3, guard: true, p, walk: false, farSet: true, lift: false, readings: true }),
  walk6: () => ({ name: 'walk6', scene: 6, rule: 3, guard: true, p: 1, walk: true, farSet: false, lift: false, readings: true }),
  far6: (p) => ({ name: `far6(${p})`, scene: 6, rule: 3, guard: true, p, walk: false, farSet: true, lift: true, readings: false }),
  rescue5: (k, p) => ({ name: `rescue5(${k}, ${p})`, scene: 1, rule: k, guard: false, p, walk: false, farSet: false, lift: false, readings: false, frames: 64, noWindow: true }),
};
function framed(mod, cfg, fr, farReach) {
  const name = `${cfg.name} on ${mod.tag}`;
  const s = fresh(mod, name), { X, d, B } = s;
  X.m_boot();
  const init_ret = cfg.scene === 6 ? X.m_init_m(6, i64(fnv1)) : X.m_init(1, i64(fnv1));
  if (init_ret !== 1) throw new Error(`scene ${cfg.scene} refused`);
  const set_ret = X.m_set_rule(cfg.rule);
  const side = X.m_side(), n = X.m_n();
  const guard_ret = cfg.guard ? X.m_set_guard(side / 9.0) : 0;
  // the slab's side and the box: scene 6 is nine slabs and the box stands in the middle one
  const s1 = cfg.scene === 6 ? side / 3.0 : side;
  const cz = meanZ(s, cfg.scene === 6 ? n : 144.0);
  const c = cfg.scene === 6 ? (cfg.p === 1 ? [1.5 * s1, 1.5 * s1, cz] : [1.25 * s1, 1.75 * s1, cz])
    : (cfg.p === 1 ? [0.5 * s1, 0.5 * s1, cz] : [0.25 * s1, 0.75 * s1, cz]);
  const half = 0.25 * s1;
  X.m_set_frame(c[0], c[1], cz, half);
  const site = (st) => [f64(d, B.R5 + 24 * st), f64(d, B.R5 + 24 * st + 8), f64(d, B.R5 + 24 * st + 16)];
  const inS = [];
  for (let m = 0; m < n; m++) if ([0, 1, 2].every((j) => inBox(site(3 * m + j), c, side, half))) inS.push(m);
  const count = inS.length;
  const col = { state: [], rows: [], fnv: [], work: [], wander: [], fine: [], skip: [], transitions: [], refusals: [], across: [],
    live: [], maxdeg: [], marks: [], count: [], fu: [], uu: [], ratio: [], gx: [], gy: [], gz: [], outside: [] };
  const num = { ratio: [], wander: [], fine: [], skip: [], transitions: [] };
  let workSum = 0.0, halt = -1, haltMsg = '', rowsPeak = 0;
  const drain = () => {
    const rows = ledgerRows(s), digest = fnvHex(ledgerBytes(s));
    const cnt = X.m_drain();
    for (const row of rows) workSum = workSum + row.q;
    if (ledgerCount(d) !== 0) fail('L6', `${name}: ledger_count ${ledgerCount(d)} after m_drain, want 0`);
    rowsPeak = Math.max(rowsPeak, cnt);
    return { cnt, digest };
  };
  const out = { name: cfg.name, scene: cfg.scene, p: cfg.p, rule: X.m_rule(), init_ret, set_ret, guard_ret, guard: f64hex(X.m_guard()),
    cz: f64hex(cz), centre: [f64hex(c[0]), f64hex(c[1])], half: f64hex(half), S: inS, halt, frames: col,
    far_count: 0, far_fnv: ZERO };
  let far = null, near = null, farX = null;
  const outside = () => (near ? outsideDigest(s, near) : ZERO);
  const nframes = cfg.frames ?? FRAMES;
  for (let h = 1; h <= nframes; h++) {
    if (cfg.walk) X.m_set_frame(c[0] + ((h - 1) * (s1 / 512.0)), c[1], cz, half);
    try { X.m_frame(1); } catch (e) {
      if (!(e instanceof WebAssembly.RuntimeError)) throw e;
      halt = h; haltMsg = e.message;   // the run is read no further
      break;
    }
    const dr = drain();
    const of = oxy(s);
    let a = 0.0, b = 0.0;
    for (const m of inS) { a = a + d2(of, fr.o[h], m); b = b + d2(fr.o[h], fr.o[0], m); }
    const x = Math.sqrt(a / count), y = Math.sqrt(b / count), q = x / y;
    col.state.push(hex64(X.m_state_digest())); col.rows.push(dr.cnt); col.fnv.push(dr.digest);
    col.work.push(f64hex(X.m_work())); col.wander.push(f64hex(X.m_wander()));
    col.fine.push(Number(X.m_fine())); col.skip.push(Number(X.m_skip())); col.transitions.push(Number(X.m_transitions()));
    col.refusals.push(X.m_refusals()); col.across.push(X.m_across()); col.live.push(X.m_live()); col.maxdeg.push(X.m_maxdeg());
    col.marks.push(hex64(X.m_marks_digest())); col.count.push(i32(d, 824));
    col.fu.push(f64hex(x)); col.uu.push(f64hex(y)); col.ratio.push(f64hex(q));
    col.gx.push(f64hex(X.m_ground(0))); col.gy.push(f64hex(X.m_ground(1))); col.gz.push(f64hex(X.m_ground(2)));
    col.outside.push(outside());
    num.ratio.push(q); num.wander.push(X.m_wander()); num.fine.push(Number(X.m_fine())); num.skip.push(Number(X.m_skip()));
    num.transitions.push(Number(X.m_transitions()));
    if (h === FAR_AFTER && cfg.farSet) {
      far = farSet(s, c[0], c[1], farReach);
      const mask = new Uint8Array(n);
      for (const m of far) mask[m] = 1;
      near = [];
      for (let m = 0; m < n; m++) if (!mask[m]) near.push(m);
      out.far_count = far.length;
      const idx = new Uint8Array(4 * far.length), iv = new DataView(idx.buffer);
      far.forEach((m, k) => iv.setInt32(4 * k, m, true));
      out.far_fnv = fnvHex(idx);
      if (cfg.lift) {
        // far6's move: 0.25 added to the x of every site of every molecule of the set; the bytes it held are kept
        farX = [];
        for (const m of far) for (let k = 0; k < nsites(s, m); k++) {
          const a0 = B.R5 + 24 * (3 * m + k);
          farX.push(d.getBigUint64(a0, true));
          d.setFloat64(a0, d.getFloat64(a0, true) + FAR_LIFT, true);
        }
      }
    }
  }
  out.halt = halt;
  const meta = { name, cfg, num, haltMsg, rowsPeak, windowOk: false, far, c, half, s1 };
  if (halt >= 0 || cfg.noWindow) { pages(mod, X, name, 'after'); return { pin: out, meta }; }
  // the 64 single steps: L3's and L4's readings, and the steps at which the transition counter changed
  let before = cfg.readings ? snap(s) : null;
  out.window_coarse = coarseCount(s);
  if (cfg.readings) {
    if (out.window_coarse < 1) fail('L4', `${name}: no molecule is coarse before the first of the ${WINDOW} single steps`);
    whole(before, `${name} before single step 1`);
  }
  out.window = { state: [], transitions: [], outside: [], work: [], fine: [], gx: [], gy: [], gz: [] };
  const stepRec = (w) => {
    w.state.push(hex64(X.m_state_digest())); w.transitions.push(Number(X.m_transitions())); w.outside.push(outside());
    w.work.push(f64hex(X.m_work())); w.fine.push(Number(X.m_fine()));
    w.gx.push(f64hex(X.m_ground(0))); w.gy.push(f64hex(X.m_ground(1))); w.gz.push(f64hex(X.m_ground(2)));
  };
  let changed = 0, trans = Number(X.m_transitions());
  try {
    for (let w = 1; w <= WINDOW; w++) {
      const imp = cfg.readings ? impulseWant(s, before) : null;
      X.m_advance(1);
      if (cfg.readings) {
        const after = snap(s), where = `${name} single step ${w}`;
        atRest(before, after, where);
        whole(after, `${name} after single step ${w}`);
        guarded(s, after, `${name} after single step ${w}`);
        impulseSteps++;
        if (w === 1 && !(imp.any && imp.F.every((x) => x !== 0.0))) fail('L4', `${where}: the sum of the coarse sites' forces is ${imp.F.join(', ')} (a molecule coarse: ${imp.any}); the reading needs it other than zero on every axis`);
        if (imp.F.some((x) => x === 0.0)) impulseZero++;
        for (let ax = 0; ax < 3; ax++) {
          const have = X.m_ground(ax);
          if (f64bits(have) !== f64bits(imp.want[ax])) { fail('L4', `${where}: m_ground(${ax}) ${f64hex(have)}, the gate's jg5 + (F dt) ${f64hex(imp.want[ax])}`); break; }
        }
        before = after;
      }
      stepRec(out.window);
      const t = Number(X.m_transitions());
      if (t !== trans) changed++;
      trans = t;
    }
    meta.windowRows = ledgerCount(d);
    meta.changed = changed;
    const dw = drain();
    out.window_rows = dw.cnt; out.window_fnv = dw.digest;
    out.guard = f64hex(X.m_guard());
    if (cfg.lift) {
      // Amendment 22 item 1: the far set's sites take back the bytes they held before the move
      let k = 0;
      for (const m of far) for (let j = 0; j < nsites(s, m); j++) d.setBigUint64(B.R5 + 24 * (3 * m + j), farX[k++], true);
    }
    X.m_set_frame(0.0, 0.0, 0.0, Infinity);
    X.m_advance(1);
    const dl = drain();
    out.last_rows = dl.cnt; out.last_fnv = dl.digest;
    out.last_coarse = coarseCount(s);
    out.last = { state: [], transitions: [], outside: [], work: [], fine: [], gx: [], gy: [], gz: [] };
    stepRec(out.last);
    out.work = f64hex(X.m_work());
    out.work_sum = f64hex(workSum);
    meta.work = X.m_work(); meta.workSum = workSum;
    meta.windowOk = true;
  } catch (e) {
    if (!(e instanceof WebAssembly.RuntimeError)) throw e;
    out.halt = FRAMES + 1; meta.haltMsg = e.message;   // a trap inside the single steps
  }
  pages(mod, X, name, 'after');
  return { pin: out, meta };
}

// ---- the scripts -----------------------------------------------------------------------------------
const key = (nm, mod) => `${nm} on ${mod.tag}`;
for (const mod of [S, M]) {
  runScript(key('refuse6', mod), ['L1'], () => refuse6(mod));
  runScript(key('fence5m', mod), ['L1', 'L3', 'L4', 'L6'], () => fence5m(mod));
  runScript(key('fence5m by single steps', mod), ['L3'], () => fenceSteps(mod));
  runScript(key('lone5', mod), ['L1', 'L3', 'L4', 'L6'], () => lone5(mod));
  runScript(key('free5', mod), ['L1', 'L5'], () => free(mod, 1, false));
  for (const p of [1, 2]) {
    const nm = key(`rest5(${p})`, mod);
    if (got[key('free5', mod)]) runScript(nm, ['L1', 'L3', 'L4', 'L6'], () => framed(mod, CFG.rest5(p), got[key('free5', mod)], 0.0));
    else { got[nm] = null; for (const g of ['L1', 'L3', 'L4', 'L6']) fail(g, `${nm} not run: free5 trapped`); }
  }
}
runScript('free6', ['L1', 'L5'], () => free(M, 6, false));
runScript('floor6', ['L1', 'L5'], () => free(M, 6, true));
const MESH = [['mesh6(1)', CFG.mesh6(1), 0], ['mesh6(2)', CFG.mesh6(2), 1], ['walk6', CFG.walk6(), -1], ['far6(1)', CFG.far6(1), 0], ['far6(2)', CFG.far6(2), 1]];
const pinOf = (nm, i) => (nm.startsWith('mesh6') ? pins.mesh6[i] : nm.startsWith('far6') ? pins.far6[i] : pins.walk6);
for (const [nm, cfg, i] of MESH) {
  const readers = nm.startsWith('far6') ? ['L1', 'L6', 'L7'] : nm.startsWith('mesh6') ? ['L1', 'L3', 'L4', 'L5', 'L6', 'L7'] : ['L1', 'L3', 'L4', 'L6'];
  if (got.free6) runScript(nm, readers, () => framed(M, cfg, got.free6, unhex(pinOf(nm, i).far_reach)));
  else { got[nm] = null; for (const g of readers) fail(g, `${nm} not run: free6 trapped`); }
}
// S5r's scripts on the mesh module, against pins5r.json
for (const k of [1, 2]) runScript(`fence5r(${k}) on M`, ['L1'], () => fence5r(M, k));
if (got[key('free5', M)]) runScript('rescue5(2, 1) on M', ['L1'], () => framed(M, CFG.rescue5(2, 1), got[key('free5', M)], 0.0));
else { got['rescue5(2, 1) on M'] = null; fail('L1', 'rescue5(2, 1) on M not run: free5 trapped'); }

// pinned values against the gate's: every key of the pinned side, by bits
function cmp(path, a, w) {
  if (Array.isArray(w)) {
    if (!Array.isArray(a) || a.length !== w.length) return `${path}: length ${Array.isArray(a) ? a.length : typeof a}, pinned ${w.length}`;
    for (let i = 0; i < w.length; i++) { const r = cmp(`${path}[${i}]`, a[i], w[i]); if (r) return r; }
    return null;
  }
  if (w !== null && typeof w === 'object') {
    if (a === null || typeof a !== 'object') return `${path}: not recorded`;
    for (const k of Object.keys(w)) { if (!(k in a)) return `${path}.${k}: not recorded by the gate`; const r = cmp(`${path}.${k}`, a[k], w[k]); if (r) return r; }
    return null;
  }
  return lc(a) === lc(w) ? null : `${path} got=${a} pinned=${w}`;
}
const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]));
const FENCE_KEYS = ['set_ret', 'guard_refused', 'guard_ret', 'recs', 'ledger', 'f5', 'work'];
const X_KEYS = ['name', 'scene', 'p', 'rule', 'init_ret', 'set_ret', 'guard_ret', 'guard', 'cz', 'centre', 'half', 'S', 'halt', 'frames',
  'far_count', 'far_fnv', 'window_coarse', 'window', 'window_rows', 'window_fnv', 'last', 'last_coarse', 'last_rows', 'last_fnv', 'work', 'work_sum'];

// ---- L1: bits ---------------------------------------------------------------------------------------
{
  const calls = { S: 0, M: 0, R: 0 };
  for (const mod of [S, M]) {
    let g = got[key('refuse6', mod)];
    if (g) { const r = cmp(key('refuse6', mod), g, pins.refuse6[mod.tag]); if (r) fail('L1', r); else calls[mod.tag] += 3; }
    for (const nm of ['fence5m', 'lone5']) {
      g = got[key(nm, mod)];
      if (!g) continue;
      const r = cmp(key(nm, mod), { ...pick(g, FENCE_KEYS), work: f64hex(g.work) }, pick(pins[nm], FENCE_KEYS));
      if (r) fail('L1', r); else calls[mod.tag] += g.recs.length;
    }
    g = got[key('free5', mod)];
    if (g) {
      const r = cmp(key('free5', mod), { ret: g.ret, states: g.states, wander: f64hex(g.wander), ekin: f64hex(g.ekin), epot: f64hex(g.epot), energy: g.energy },
        pick(pins.free5, ['ret', 'states', 'wander', 'ekin', 'epot', 'energy']));
      if (r) fail('L1', r); else calls[mod.tag] += g.states.length;
    }
    for (const p of [1, 2]) {
      g = got[key(`rest5(${p})`, mod)];
      if (!g) continue;
      const w = pins.rest5[p - 1];
      const r = cmp(key(`rest5(${p})`, mod), pick(g.pin, X_KEYS.filter((k) => k in g.pin)), pick(w, X_KEYS));
      if (r) fail('L1', r); else calls[mod.tag] += g.pin.frames.state.length + WINDOW + 1;
    }
  }
  for (const nm of ['free6', 'floor6']) {
    const g = got[nm];
    if (!g) continue;
    const r = cmp(nm, { ret: g.ret, states: g.states, wander: f64hex(g.wander), ekin: f64hex(g.ekin), epot: f64hex(g.epot), energy: g.energy },
      pick(pins[nm], ['ret', 'states', 'wander', 'ekin', 'epot', 'energy']));
    if (r) fail('L1', r); else calls.M += g.states.length;
  }
  for (const [nm, , i] of MESH) {
    const g = got[nm], w = pinOf(nm, i);
    if (!g) continue;
    const r = cmp(nm, pick(g.pin, X_KEYS.filter((k) => k in g.pin)), pick(w, X_KEYS));
    if (r) fail('L1', r); else calls.M += g.pin.frames.state.length + WINDOW + 1;
    // ratio0 over the same molecules, from floor6 and free6
    if (got.free6 && got.floor6) {
      const inS = g.pin.S, count = inS.length;
      g.meta.ratio0 = [];
      for (let h = 1; h <= FRAMES; h++) {
        let a = 0.0, b = 0.0;
        for (const m of inS) { a = a + d2(got.floor6.o[h], got.free6.o[h], m); b = b + d2(got.free6.o[h], got.free6.o[0], m); }
        const q = Math.sqrt(a / count) / Math.sqrt(b / count);
        g.meta.ratio0.push(q);
        if (lc(f64hex(q)) !== lc(w.ratio0[h - 1])) { fail('L1', `${nm} ratio0(${h}) ${f64hex(q)}, pinned ${w.ratio0[h - 1]}`); break; }
      }
    }
  }
  // S5r's pins on the mesh module
  for (const k of [1, 2]) {
    const g = got[`fence5r(${k}) on M`], w = pins5r.fence5r[k - 1];
    if (!g) continue;
    const keys = ['k', 'set_ret', 'refused_ret', 'recs', 'ledger', 'f5', 'work'];
    const r = cmp(`fence5r(${k}) on M`, pick(g, keys), pick(w, keys));
    if (r) fail('L1', r); else calls.R += g.recs.length;
  }
  {
    const g = got['rescue5(2, 1) on M'], w = pins5r.rescue5[2];
    if (g) {
      const cols = Object.keys(w.frames);
      const have = { k: g.pin.rule, p: g.pin.p, set_ret: g.pin.set_ret, cz: g.pin.cz, centre: g.pin.centre, half: g.pin.half, S: g.pin.S,
        frames: Object.fromEntries(cols.map((cn) => [cn, g.pin.frames[cn]])) };
      const want = { k: w.k, p: w.p, set_ret: w.set_ret, cz: w.cz, centre: w.centre, half: w.half, S: w.S,
        frames: Object.fromEntries(cols.map((cn) => [cn, w.frames[cn].slice(0, 64)])) };
      const r = (w.k === 2 && w.p === 1) ? cmp('rescue5(2, 1) on M', have, want) : 'pins5r.json\'s third rescue5 is not rescue5(2, 1)';
      if (r) fail('L1', r); else calls.R += 64;
    }
  }
  read('L1', `the mesh module equals Mirror's pins after ${calls.M} calls (refuse6, fence5m, lone5, free5, rest5(1), rest5(2), free6, floor6, mesh6(1), mesh6(2), walk6, far6(1), far6(2): a framed run is ${FRAMES} frames, ${WINDOW} single steps and the last step) and kernel_s5.wasm after ${calls.S} (refuse6, fence5m, lone5, free5, rest5(1), rest5(2)); the mesh module reprints pins5r.json after ${calls.R} calls (fence5r(1), fence5r(2), 9 each, and the first 64 frames of rescue5(2, 1)); ratio0 from the gate's own floor6 and free6 equals the pins at every frame of the five scene-6 runs`);
}

// ---- L3: at rest, whole or not at all -------------------------------------------------------------
for (const mod of [S, M]) {
  const g = got[key('fence5m by single steps', mod)], pinned = got[key('fence5m', mod)];
  if (!g) continue;
  const nm = key('fence5m', mod), a = g.snaps[0];
  if (!(a.coarse[0] && a.coarse[1])) fail('L3', `${nm}: after step 33 the two molecules are not both coarse`);
  for (let k = 1; k < 8; k++) {
    const b = g.snaps[k];
    if (!(b.coarse[0] && b.coarse[1])) { fail('L3', `${nm}: after step ${33 + k} the two molecules are not both coarse`); break; }
    let moved = -1;
    for (let j = 0; j < 18 && moved < 0; j++) if (a.r[j] !== b.r[j] || a.v[j] !== b.v[j]) moved = j;
    if (moved >= 0) { fail('L3', `${nm}: after step ${33 + k} word ${moved} of R5 or V5 is not its value after step 33`); break; }
  }
  if (pinned && lc(g.digest) !== lc(pinned.recs[6].state)) fail('L3', `${nm}: the state digest after the fourth frame's eight single steps ${g.digest} is not the frame's ${pinned.recs[6].state}`);
  if (g.after.coarse[0] || g.after.coarse[1]) fail('L3', `${nm}: after step 41 a molecule is coarse`);
  for (let j = 0; j < 18; j++) if (a.r[j] !== g.after.r[j]) { fail('L3', `${nm}: after step 41, the refine's, word ${j} of R5 is not its value after step 33`); break; }
}
read('L3', `at rest: R5 and V5 by bits over ${restMols} molecule-steps coarse before and after, at ${restReads} single steps (the 64 that end rest5(1) and rest5(2) on both modules and mesh6(1), mesh6(2) and walk6 on the mesh module); whole: no element has coarse and fine members at ${wholeReads} readings (${wholeElems} elements: before and after those steps and after every m_frame of fence5m and lone5); the guard: at ${guardReads} readings (after each single step of the three scene-6 runs and after every m_frame of lone5) none of ${guardMols} fine molecules in no element has every site outside the widened box; fence5m on both modules: over steps 34 to 40 taken one at a time no R5 or V5 word of either molecule changes, the digest after them is the pinned frame's, and R5 holds through step 41, the refine's`);

// ---- L4: the ground's impulse ----------------------------------------------------------------------
for (const mod of [S, M]) {
  let g = got[key('fence5m', mod)];
  if (g) {
    const bad = g.recs.findIndex((r) => r.ground.some((x) => lc(x) !== ZERO));
    if (bad >= 0) fail('L4', `${key('fence5m', mod)}: m_ground after call ${bad + 1} is ${g.recs[bad].ground.join(', ')}, want 0.0 three times`);
  }
  g = got[key('lone5', mod)];
  if (g && g.recs.length === 6) {
    const nm = key('lone5', mod), G = g.recs.map((r) => r.ground.map(lc));
    if (G[1][0] !== ZERO) fail('L4', `${nm}: m_ground(0) after frame 1 is ${G[1][0]}, want 0.0`);
    if (G[2][0] === G[1][0]) fail('L4', `${nm}: m_ground(0) does not change in frame 2`);
    if (G[3][0] === G[2][0]) fail('L4', `${nm}: m_ground(0) does not change in frame 3`);
    for (const k of [4, 5]) if (G[k].join() !== G[3].join()) fail('L4', `${nm}: the three m_ground after frame ${k} are not their bits after frame 3`);
  } else if (g) fail('L4', `${key('lone5', mod)}: ${g.recs.length} records, want 6`);
}
{
  const dp = [];
  for (const [nm, w] of [['rest5(1)', pins.rest5[0]], ['rest5(2)', pins.rest5[1]], ['mesh6(1)', pins.mesh6[0]], ['mesh6(2)', pins.mesh6[1]], ['walk6', pins.walk6]]) {
    const q = w.referee.dp_max.map(unhex);
    dp.push(`${nm} ${e3(q[0])}, ${e3(q[1])}`);
  }
  const l = got[key('lone5', M)];
  read('L4', `the three m_ground after a step equal the gate's jg5 + (F dt) by bits at ${impulseSteps} single steps, F the gate's sum of the coarse sites' forces before the step (${impulseZero} steps hold a zero sum on an axis); fence5m: 0.0 at every call on both modules; lone5: m_ground(0) 0.0 after frame 1, ${l ? `${unhex(l.recs[2].ground[0]).toExponential(6)} after frame 2 and ${unhex(l.recs[3].ground[0]).toExponential(6)} after frame 3` : 'unread'}, held by bits after frames 4 and 5. REPORTED, the referee's: the largest change of sum(mass V5) + ACCEL jg5 over the 512 frames, x and y (amu A/ps): ${dp.join('; ')}`);
}

// ---- L5 and L5b: the price one level up, and the horizon -------------------------------------------
{
  const firstOne = (v) => { const j = v.findIndex((x) => x >= 1.0); return j < 0 ? 'none' : String(j + 1); };
  const at = (v) => [16, 32, 64, 128, 256, 512].map((H) => v[H - 1].toFixed(4)).join(', ');
  for (const p of [1, 2]) {
    const g = got[`mesh6(${p})`], r5 = got[key(`rest5(${p})`, M)];
    if (!g) continue;
    const v = g.meta.num.ratio;
    if (v.length < 16) { fail('L5', `mesh6(${p}): ${v.length} frames read, the ratio at 16 frames is not`); continue; }
    if (!(v[15] < 1.0)) fail('L5', `mesh6(${p}): the ratio at 16 frames is ${v[15].toFixed(4)}, not under 1.0`);
    const rr = r5 && r5.meta.num.ratio.length >= 16 ? r5.meta.num.ratio : null;
    if (v.length === FRAMES) {
      read('L5', `mesh6(${p}): the ratio at 16 frames ${v[15].toFixed(4)} over |S| ${g.pin.S.length} molecules against free6${rr ? `; rest5(${p})'s on the slab ${rr[15].toFixed(4)} against free5; mesh6 over rest5 ${(v[15] / rr[15]).toFixed(4)}` : ''}; the floor's over the same molecules ${g.meta.ratio0 && g.meta.ratio0.length >= 16 ? g.meta.ratio0[15].toExponential(3) : 'unread'}`);
      read('L5', `L5b, the horizon (pinned, nothing gated), mesh6(${p}): the ratio at frames 16, 32, 64, 128, 256, 512: ${at(v)}, first at or above 1.0 in frame ${firstOne(v)}${rr && rr.length === FRAMES ? `; rest5(${p}): ${at(rr)}, first in frame ${firstOne(rr)}` : ''}${g.meta.ratio0 && g.meta.ratio0.length === FRAMES ? `; the floor: ${[16, 32, 64, 128, 256, 512].map((H) => g.meta.ratio0[H - 1].toExponential(2)).join(', ')}` : ''}`);
    }
  }
  const w = got.walk6;
  if (w && w.meta.num.ratio.length === FRAMES) read('L5', `walk6 (pinned, the ratio is not read by L5): at frames 16, 32, 64, 128, 256, 512: ${at(w.meta.num.ratio)}`);
}

// ---- L6: the frame returns what it borrowed ------------------------------------------------------
for (const mod of [S, M]) {
  let g = got[key('fence5m', mod)];
  if (g) {
    const nm = key('fence5m', mod), f = g.recs, B = unhex(pins.fence5m.bound);
    const gr = f.slice(3).map((r) => r.refusals), want = [8, 8, 16, 16, 24, 24];
    if (gr.join() !== want.join()) fail('L6', `${nm}: refusals after the six frame calls ${gr.join(',')}, want ${want.join(',')}`);
    const z = f[8];
    if (z.across !== 1) fail('L6', `${nm}: across5 ${z.across}, want 1`);
    if (z.live !== 1) fail('L6', `${nm}: live ${z.live}, want 1`);
    if (z.transitions !== 4) fail('L6', `${nm}: transitions ${z.transitions}, want 4`);
    if (z.fine !== 48 || z.skip !== 1) fail('L6', `${nm}: fine ${z.fine} and skip ${z.skip} pair passes, want 48 and 1`);
    const wantRows = [[33, 5, 1, 2], [33, 5, 3, 1], [41, 5, 2, 2], [41, 5, 3, 1]];
    const gotRows = g.rows.map((r) => [r.t, r.tier, r.dir, r.price]);
    if (JSON.stringify(gotRows) !== JSON.stringify(wantRows)) fail('L6', `${nm}: ledger (t, tier, dir, price) ${JSON.stringify(gotRows)}, want ${JSON.stringify(wantRows)}`);
    else {
      if (!(g.rows[0].q < 0)) fail('L6', `${nm}: q1 ${g.rows[0].q}, want < 0`);
      if (f64bits(g.rows[3].q) !== f64bits(-g.rows[1].q)) fail('L6', `${nm}: +U' ${f64hex(g.rows[3].q)} is not U ${f64hex(-g.rows[1].q)} by bits`);
    }
    if (!(Number.isFinite(B) && Math.abs(g.work) <= B)) fail('L6', `${nm}: |m_work| ${e3(Math.abs(g.work))} kJ/mol after the last call, over B ${e3(B)}`);
    const L = g.rows;
    read('L6', `${nm}: ${L.length === 4 ? `q1 ${L[0].q.toFixed(13)}, -U ${L[1].q.toFixed(13)}, q2 ${L[2].q.toFixed(13)}, +U' ${L[3].q.toFixed(13)} at t ${L.map((r) => r.t).join(', ')}, U' = U by bits` : `${L.length} rows`}; fine ${z.fine}, skip ${z.skip}; |m_work| ${e3(Math.abs(g.work))} against B ${e3(B)} kJ/mol`);
  }
  g = got[key('lone5', mod)];
  if (g) {
    const nm = key('lone5', mod), f = g.recs, B = unhex(pins.lone5.bound);
    if (g.guard_refused !== -1 || g.guard_ret !== 0) fail('L6', `${nm}: m_set_guard returns ${g.guard_refused} before the rule and ${g.guard_ret} after it, want -1 and 0`);
    const wantRows = [[9, 5, 1, 1], [17, 5, 1, 1], [17, 5, 3, 1], [25, 5, 2, 2], [25, 5, 3, 1]];
    const gotRows = g.rows.map((r) => [r.t, r.tier, r.dir, r.price]);
    if (JSON.stringify(gotRows) !== JSON.stringify(wantRows)) fail('L6', `${nm}: ledger (t, tier, dir, price) ${JSON.stringify(gotRows)}, want ${JSON.stringify(wantRows)}`);
    else {
      if (!(g.rows[0].q <= 0)) fail('L6', `${nm}: q1 ${g.rows[0].q}, want <= 0`);
      if (f64bits(g.rows[4].q) !== f64bits(-g.rows[2].q)) fail('L6', `${nm}: +U ${f64hex(g.rows[4].q)} at step 25 is not the U ${f64hex(-g.rows[2].q)} of step 17 by bits`);
    }
    const counts = f.map((r) => r.ledger_count), wantCounts = [0, 0, 1, 3, 5, 5];
    if (counts.join() !== wantCounts.join()) fail('L6', `${nm}: ledger_count after the init and the five frames ${counts.join(',')}, want ${wantCounts.join(',')}`);
    if (f.length === 6 && f[5].transitions !== 4) fail('L6', `${nm}: transitions ${f[5].transitions}, want 4`);
    if (f.length === 6 && (f[3].live !== 0 || f[4].live !== 1)) fail('L6', `${nm}: live ${f[3].live} after the third close and ${f[4].live} after the fourth, want 0 and 1`);
    if (!(Number.isFinite(B) && Math.abs(g.work) <= B)) fail('L6', `${nm}: |m_work| ${e3(Math.abs(g.work))} kJ/mol after the last call, over B ${e3(B)}`);
    const L = g.rows;
    read('L6', `${nm}: ${L.length === 5 ? `rows at t ${L.map((r) => r.t).join(', ')}: q1 ${L[0].q.toFixed(13)}, q2 ${L[1].q.toFixed(13)}, -U ${L[2].q.toFixed(13)}, q3 ${L[3].q.toFixed(13)}, +U ${L[4].q.toFixed(13)}, the same U by bits` : `${L.length} rows`}; live ${f.map((r) => r.live).join(', ')}; |m_work| ${e3(Math.abs(g.work))} against B ${e3(B)} kJ/mol`);
  }
}
{
  const runs = [];
  for (const mod of [S, M]) for (const p of [1, 2]) runs.push([key(`rest5(${p})`, mod), pins.rest5[p - 1]]);
  for (const [nm, , i] of MESH) runs.push([nm, pinOf(nm, i)]);
  for (const [nm, w] of runs) {
    const g = got[nm];
    if (!g) continue;
    const B = unhex(w.bound);
    if (!g.meta.windowOk) { fail('L6', `${nm}: unread, the run traps ${g.pin.halt <= FRAMES ? `in the m_frame of frame ${g.pin.halt}` : 'inside its single steps'} (${g.meta.haltMsg})`); continue; }
    if (f64bits(g.meta.work) !== f64bits(g.meta.workSum)) fail('L6', `${nm}: m_work ${f64hex(g.meta.work)} against the drained rows' left-to-right sum ${f64hex(g.meta.workSum)}`);
    if (!(g.meta.windowRows <= 2 * g.meta.changed)) fail('L6', `${nm}: ledger_count ${g.meta.windowRows} after the ${WINDOW} single steps, over 2 E = ${2 * g.meta.changed}`);
    if (g.pin.last_coarse !== 0) fail('L6', `${nm}: ${g.pin.last_coarse} molecules coarse after the frame is opened and one step taken`);
    if (!(Number.isFinite(B) && Math.abs(g.meta.work) <= B)) fail('L6', `${nm}: |m_work| ${e3(Math.abs(g.meta.work))} kJ/mol with everything refined, over B ${e3(B)}`);
    const T = w.referee.terms, n = g.meta.num;
    read('L6', `${nm}: returns from ${n.ratio.length} m_frame(1); |m_work| ${e3(Math.abs(g.meta.work))} against B ${e3(B)} kJ/mol with everything refined, m_work the drained rows' sum by bits; ledger_count ${g.meta.windowRows} <= 2 E = ${2 * g.meta.changed} over the ${WINDOW} single steps; most rows a drain ${g.meta.rowsPeak}; transitions ${n.transitions[n.transitions.length - 1]}; ${g.pin.window_coarse} molecules coarse before the single steps; the referee's: In ${T.n_in}, Out ${T.n_out}, returned ${T.ret_n}`);
  }
}

// ---- L7: beyond the reach nothing enters -----------------------------------------------------------
for (const p of [1, 2]) {
  const a = got[`mesh6(${p})`], b = got[`far6(${p})`], w = pins.mesh6[p - 1];
  if (!a || !b) continue;
  const nm = `far6(${p}) against mesh6(${p})`;
  if (!a.meta.windowOk || !b.meta.windowOk) { fail('L7', `${nm}: unread, a run traps`); continue; }
  const reach = unhex(w.far_reach), rf = unhex(w.referee.mesh.reach_fine), rp = unhex(w.referee.mesh.reach_pair);
  let parted = null;
  const eq = (what, x, y) => { if (parted === null && lc(x) !== lc(y)) parted = `${what}: far6 ${x}, mesh6 ${y}`; };
  for (let h = FAR_AFTER + 1; h <= FRAMES && parted === null; h++) {
    for (const cn of ['outside', 'work', 'rows', 'fnv', 'fine', 'transitions', 'gx', 'gy', 'gz']) eq(`${cn} after frame ${h}`, b.pin.frames[cn][h - 1], a.pin.frames[cn][h - 1]);
  }
  for (let k = 0; k < WINDOW && parted === null; k++) {
    for (const cn of ['outside', 'work', 'fine', 'transitions', 'gx', 'gy', 'gz']) eq(`${cn} after single step ${k + 1}`, b.pin.window[cn][k], a.pin.window[cn][k]);
  }
  eq('the rows drained after the single steps', `${b.pin.window_rows} ${b.pin.window_fnv}`, `${a.pin.window_rows} ${a.pin.window_fnv}`);
  for (const cn of ['outside', 'work', 'fine', 'transitions', 'gx', 'gy', 'gz']) eq(`${cn} after the last step`, b.pin.last[cn][0], a.pin.last[cn][0]);
  eq('the rows drained after the last step', `${b.pin.last_rows} ${b.pin.last_fnv}`, `${a.pin.last_rows} ${a.pin.last_fnv}`);
  if (parted) fail('L7', `${nm}: ${parted}`);
  if (b.pin.far_count !== a.pin.far_count || lc(b.pin.far_fnv) !== lc(a.pin.far_fnv)) fail('L7', `${nm}: the far sets differ (${b.pin.far_count} ${b.pin.far_fnv}, ${a.pin.far_count} ${a.pin.far_fnv})`);
  if (!(b.pin.far_count >= 100)) fail('L7', `${nm}: the far set holds ${b.pin.far_count} molecules, under 100`);
  if (!(rf < reach && rp < reach)) fail('L7', `${nm}: the referee's reach for mesh6(${p}) is ${rf.toFixed(3)} A (fine) and ${rp.toFixed(3)} A (in a pair), not under ${reach.toFixed(3)} A`);
  const moved = lc(b.pin.frames.state[FAR_AFTER]) !== lc(a.pin.frames.state[FAR_AFTER]);
  if (!moved) fail('L7', `${nm}: far6's state digest after frame 17 is mesh6's: the far set was not moved`);
  read('L7', `${nm}: ${b.pin.far_count} molecules beyond ${reach.toFixed(3)} A moved ${FAR_LIFT} A in x after frame ${FAR_AFTER} and put back before the box opens; outside the set the digest of R5 and V5, m_work, the drained rows, m_fine, m_transitions and the three m_ground are equal by bits after each of frames 17 to 512, each of the ${WINDOW} single steps and the last step, while the whole-state digests differ; the referee's reach for mesh6(${p}): ${rf.toFixed(3)} A (a fine molecule) and ${rp.toFixed(3)} A (a molecule in an evaluated pair), over ${w.referee.mesh.reach_passes} force passes`);
}

// ---- L2: nothing moved (the three older gate files on S) -------------------------------------------
let l2Lines = [];
if (!NO_L2) {
  const r = spawnSync(process.execPath, [join(here, 'gate5r.mjs'), S.path, '--no-cost'], { encoding: 'utf8', cwd: here, maxBuffer: 1 << 26 });
  const out = (r.stdout ?? '').split('\n');
  l2Lines = out.filter((l) => /kernel gates: \d+\/\d+/.test(l) || / FAIL/.test(l));
  const a = out.some((l) => l === '  |   | S5a kernel gates: 8/8'), b = out.some((l) => l === '  | S5b kernel gates: 6/6'), c = out.some((l) => l === 'S5r kernel gates: 6/6');
  if (r.error) fail('L2', `gate5r.mjs: ${r.error.message}`);
  if (!a) fail('L2', `gate5.mjs on kernel_s5.wasm does not read 8/8 (${out.find((l) => /S5a kernel gates/.test(l))?.trim() ?? 'no total line'})`);
  if (!b) fail('L2', `gate5b.mjs on kernel_s5.wasm does not read 6/6 (${out.find((l) => /S5b kernel gates/.test(l))?.trim() ?? 'no total line'})`);
  if (!c) fail('L2', `gate5r.mjs on kernel_s5.wasm does not read 6/6 (${out.find((l) => /^S5r kernel gates/.test(l)) ?? 'no total line'})`);
  read('L2', `on kernel_s5.wasm: gate5.mjs ${out.find((l) => /S5a kernel gates/.test(l))?.replace(/[ |]+/, '') ?? 'no total line'}; gate5b.mjs ${out.find((l) => /S5b kernel gates/.test(l))?.replace(/[ |]+/, '') ?? 'no total line'}; gate5r.mjs ${out.find((l) => /^S5r kernel gates/.test(l)) ?? 'no total line'}; their pins are pins5.sha256's (plants5.mjs, plants5b.mjs and plants5r.mjs are run apart)`);
}

// ---- L9: the regime, in both modules ---------------------------------------------------------------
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
const hx = (v) => '0x' + (v >>> 0).toString(16);
// the regions of each module: S's are S5b's pinned list; M's are the header, S0's ledger, S5's tables where the
// generated fragments write them, and Amendment 21 item 1's regions at their sizes
function regionsOf(mod) {
  if (mod === S) return pins5b.regions.map((r) => ({ ...r }));
  const out = [{ tier: 'S5m', name: 'HEAD0', base: 0, end: HEADER_END }];
  for (const [tier, nm] of [['S0', 'LEDGER'], ['S5', 'CONST5'], ['S5', 'SCENE0'], ['S5', 'SCENE1'], ['S5', 'MOLTYPE5']]) {
    const r = pins5b.regions.find((x) => x.tier === tier && x.name === nm);
    if (!r) { fail('L9', `pins5b.json's region list holds no ${tier} ${nm}`); continue; }
    out.push({ ...r });
  }
  for (const [nm, size] of Object.entries(M_SIZES)) out.push({ tier: 'S5m', name: nm, base: M_BASES[nm], end: M_BASES[nm] + size });
  return out;
}
for (const mod of [S, M]) {
  let A = null;
  try { A = anatomy(mod.bytes); } catch (e) { fail('L9', `${mod.file}: the module's sections do not parse: ${e.message}`); }
  mod.A = A;
  if (!A) continue;
  const baseDiff = Object.entries(mod.B).filter(([nm, b]) => A.byName[nm] !== b).map(([nm, b]) => `${nm} ${A.byName[nm] === undefined ? 'absent' : hx(A.byName[nm])} (the contract's ${hx(b)})`);
  if (baseDiff.length) fail('L9', `${mod.file}: bases by name: ${baseDiff.join('; ')}`);
  // no region is added: every i32 global that names an address in S5's pages or above is one of the contract's
  const added = Object.entries(A.byName).filter(([nm, v]) => v !== null && (v >>> 0) >= CONST5 && (v >>> 0) < mod.MEM_END && !(nm in mod.B)).map(([nm, v]) => `${nm} ${hx(v)}`);
  if (added.length) fail('L9', `${mod.file}: a global names an address at or above CONST5 that the contract does not: ${added.join(', ')}`);
  if (A.mem.cnt !== 1 || A.mem.mn !== mod.PAGES || A.mem.mx !== mod.PAGES) fail('L9', `${mod.file}: memory declared (${A.mem.mn} ${A.mem.mx}), want (${mod.PAGES} ${mod.PAGES})`);
  if (mod.importCount !== 0) fail('L9', `${mod.file}: module declares ${mod.importCount} imports`);
  const vt = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', mod.path], { encoding: 'utf8' });
  if (vt.error || vt.status !== 0) fail('L9', `${mod.file}: wasm-tools validate: ${vt.error ? vt.error.message : 'exit ' + vt.status + ' ' + (vt.stderr || '').trim()}`);
  const regs = regionsOf(mod).sort((a, b) => a.base - b.base);
  let overl = null;
  for (let k = 0; k < regs.length; k++) {
    if (!(regs[k].base < regs[k].end) || regs[k].end > mod.MEM_END) overl ??= `${regs[k].tier} ${regs[k].name} [${hx(regs[k].base)}, ${hx(regs[k].end)}) not inside [0, ${hx(mod.MEM_END)})`;
    if (k > 0 && regs[k].base < regs[k - 1].end) overl ??= `${regs[k - 1].tier} ${regs[k - 1].name} and ${regs[k].tier} ${regs[k].name} overlap`;
  }
  for (const r of regs) if ((r.tier === 'S5' || r.tier === 'S5m') && r.name in mod.B && A.byName[r.name] !== r.base) overl ??= `${r.tier} ${r.name}: the list's base ${hx(r.base)}, the module's ${A.byName[r.name] === undefined ? 'absent' : hx(A.byName[r.name])}`;
  if (overl) fail('L9', `${mod.file}: ${overl}`);
  // the header's bytes to 968 (Amendment 21 item 2) lie in no region above HEAD0
  const above = regs.find((r) => r.base > 0);
  if (!above || HEADER_END > above.base) fail('L9', `${mod.file}: the header to ${HEADER_END} reaches ${above ? `${above.tier} ${above.name} at ${above.base}` : 'past the list'}`);
  if (mem4(mod) !== mod.MEM_END) fail('L9', `${mod.file}: ${mod.PAGES} pages end at ${hx(mem4(mod))}, the contract's ${hx(mod.MEM_END)}`);
  read('L9', `${mod.file}: imports ${mod.importCount}; memory ${mod.PAGES} pages at all ${mod.pageReads} reads (before and after every script); ${Object.keys(mod.B).length - baseDiff.length} of ${Object.keys(mod.B).length} bases by name equal the contract's and no global names another address at or above CONST5; the validator's flags pass; ${regs.length} regions pairwise disjoint inside [0, ${hx(mod.MEM_END)}); the header ends at ${HEADER_END}, under ${above ? `${above.name} at ${above.base}` : '?'}; ${mod.bytes.length} bytes (S5 code bodies ${A.s5code}, S5 data segments ${A.s5data})`);
}
function mem4(mod) { return mod.PAGES * 65536; }

// ---- L10: cost, staked (Amendment 24) ---------------------------------------------------------------
// ms a step of mesh6(1) over frames 17 to 48 on the mesh module against WaterMd's on the same 1,296 molecules over
// as many steps: each program in a process of its own, five of each in turn, the kernel first; HIT iff the median of
// the kernel's five is under the median of WaterMd's five.
const med = (v) => { const q = [...v].sort((a, b) => a - b); return q.length % 2 ? q[(q.length - 1) / 2] : (q[q.length / 2 - 1] + q[q.length / 2]) / 2; };
let l10Line = null;
if (!NO_COST) {
  const TURNS = 5, kern = [], ref = [];
  const take = (r, who) => {
    const m = /ms_per_step=([0-9.]+)/.exec(r.stdout ?? '');
    if (r.error || r.status !== 0 || !m) { fail('L10', `${who}: ${r.error ? r.error.message : `exit ${r.status}: ${(r.stderr || r.stdout || '').trim().split('\n').slice(-2).join(' / ')}`}`); return null; }
    return Number(m[1]);
  };
  const cargoArgs = ['run', '-q', '--release', '-p', 'holon-kernel-ref', '--example', 'step_time5m'];
  const built = spawnSync('cargo', ['build', '-q', '--release', '-p', 'holon-kernel-ref', '--example', 'step_time5m'], { encoding: 'utf8', cwd: join(here, '..') });
  if (built.error || built.status !== 0) fail('L10', `the referee's step_time5m does not build: ${built.error ? built.error.message : (built.stderr || '').trim().split('\n').slice(-2).join(' / ')}`);
  else {
    for (let t = 0; t < TURNS; t++) {
      const a = take(spawnSync(process.execPath, [join(here, 'step_time5m.mjs'), M.path], { encoding: 'utf8', cwd: here }), 'step_time5m.mjs');
      const b = take(spawnSync('cargo', cargoArgs, { encoding: 'utf8', cwd: join(here, '..') }), 'the referee\'s step_time5m');
      if (a === null || b === null) break;
      kern.push(a); ref.push(b);
    }
    if (kern.length === TURNS && ref.length === TURNS) {
      const mk = med(kern), mr = med(ref);
      if (!(mk < mr)) fail('L10', `the mesh module's median ${mk.toFixed(4)} ms a step of mesh6(1) over frames 17 to 48 is not under WaterMd's ${mr.toFixed(4)} ms a step on the same 1,296 molecules`);
      read('L10', `mesh6(1) on the mesh module over frames 17 to 48 (256 steps): ${kern.map((x) => x.toFixed(4)).join(', ')} ms a step, median ${mk.toFixed(4)}; WaterMd on the same 1,296 molecules over 256 steps after 128: ${ref.map((x) => x.toFixed(4)).join(', ')} ms a step, median ${mr.toFixed(4)}; quotient ${(mr / mk).toFixed(2)}; five processes of each in turn`);
    }
  }
}
// REPORTED beside L10 (gating nothing): the modules' bytes, and the unframed steps
{
  let line = `L10 report: kernel_s5.wasm ${S.bytes.length} bytes, ${S.bytes.length - S5R_BYTES} over S5r's ${S5R_BYTES}; kernel_s5m.wasm ${M.bytes.length} bytes`;
  if (NO_COST) line += '; steps not timed (--no-cost)';
  else {
    // the mesh module's unframed step on scene 6
    {
      const s = fresh(M, 'L10', false);
      s.X.m_boot(); s.X.m_init_m(6, i64(fnv1)); s.X.m_set_bath(0, 300.0, 0.5); s.X.m_advance(32);
      const us = [];
      for (let b = 0; b < 8; b++) { const t0 = performance.now(); s.X.m_advance(32); us.push((performance.now() - t0) / 32); }
      line += `; the mesh module's unframed step on scene 6, 8 batches of 32 steps after 32: min ${Math.min(...us).toFixed(3)} median ${med(us).toFixed(3)} ms`;
    }
    // kernel_s5.wasm's unframed step on scene 1 beside S5r's module on the same steps
    const s5rPath = join(here, 's5r_runs', `${S5R_SHA}.wasm`);
    const s5r = existsSync(s5rPath) ? readFileSync(s5rPath) : null;
    if (!(s5r && s5r.length === S5R_BYTES && createHash('sha256').update(s5r).digest('hex') === S5R_SHA)) line += '; step not timed beside S5r\'s module: it is absent or its digest differs';
    else {
      const WARM = 400, BATCH = 200, BATCHES = 16;
      const start = (m) => { const X = new WebAssembly.Instance(m, {}).exports; X.m_boot(); X.m_init(1, i64(fnv1)); X.m_set_bath(0, 300.0, 0.5); X.m_advance(WARM); return X; };
      const two = [start(S.module), start(new WebAssembly.Module(s5r))];
      const us = [[], []];
      for (let b = 0; b < BATCHES; b++) for (const w of b % 2 ? [1, 0] : [0, 1]) {
        const t0 = performance.now();
        two[w].m_advance(BATCH);
        us[w].push(((performance.now() - t0) * 1000) / BATCH);
      }
      const same = two[0].m_state_digest() === two[1].m_state_digest();
      line += `; unframed, scene 1, us a step of m_advance, ${BATCHES} alternating batches of ${BATCH} steps on the two modules in one process after ${WARM} steps each: kernel_s5.wasm min ${Math.min(...us[0]).toFixed(1)} median ${med(us[0]).toFixed(1)}, S5r's module min ${Math.min(...us[1]).toFixed(1)} median ${med(us[1]).toFixed(1)}, the state digests after them ${same ? 'equal' : 'DIFFER'}`;
    }
  }
  line += `; scripts ms: ${Object.entries(ms).map(([nm, t]) => `${nm} ${t.toFixed(0)}`).join(', ')}`;
  l10Line = line;
}

// ---- report -------------------------------------------------------------------------------------
if (!NO_L2) { console.log('gate5r.mjs on kernel_s5.wasm (L2):'); for (const l of l2Lines) console.log(`  | ${l}`); }
let pass = 0;
for (const g of GATES) {
  const label = `${g} ${NAMES[g]}:`;
  if (g in fails) {
    const f = [...new Set(fails[g])];
    console.log(`${label} FAIL (${f.slice(0, 4).join('; ')}${f.length > 4 ? `; and ${f.length - 4} more` : ''})`);
  } else { pass++; console.log(`${label} PASS`); }
  for (const r of reads[g] ?? []) console.log(`  ${g} read: ${r}`);
}
if (NO_L2) console.log('L2: not read (--no-l2)');
if (NO_COST) console.log('L10: not read (--no-cost)');
console.log(l10Line);
console.log(`S5m kernel gates: ${pass}/${GATES.length}${NO_L2 ? ' (L2 not read)' : ''}${NO_COST ? ' (L10 not read)' : ''}`);
process.exit(pass === GATES.length ? 0 : 1);
