// The S5r kernel gates (SCAFFOLD.md section 15.6; SPEC_S5.md Amendments 18 and 19): the rule between coarse
// elements (one object, one motion) and the hand-over's place in the step.
// usage: node gate5r.mjs [path/to/kernel_s5.wasm] [--no-r2] [--no-cost]
//   reads ./pins5r.json, ./pins5.json (fnv1), ./pins5b.json (the region list) and, for the R10 report,
//   ./certified/<S5a's sha256>.wasm; for R2 it runs ./gate5b.mjs, which runs ./gate5.mjs, on the same module.
// R0 is the referee's (cargo test --release -p holon-kernel-ref --test kernel5r_ref) and is read before this
// file. R1 bits, R3 one object one motion, R4 the frame returns what it borrowed, R5 the read and R9 the regime
// run here; R2 here is the two older gate files on this module (their plant files are run apart), left out by
// --no-r2 (the plants). R10 is reported and gates nothing; --no-cost leaves its timing out.
// A fresh module instance before every script. A script that traps is read no further: R5 is red, R4 is unread,
// which is red, R1 is red where the pins go on, and R3's windows that were not reached are not read (Amendment 19).
// R9 reads the header's new bytes against the first region above HEAD0 (Amendment 20).
// The bound B and the referee's readings of R5 are the pins' (the referee forms them in the run that wrote them).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const wasmArg = args.find((a) => !a.startsWith('--'));
const wasmPath = resolve(wasmArg ?? join(here, 'kernel_s5.wasm'));
const NO_R2 = args.includes('--no-r2'), NO_COST = args.includes('--no-cost');
const readJson = (name) => (existsSync(join(here, name)) ? JSON.parse(readFileSync(join(here, name), 'utf8')) : null);
const pins = readJson('pins5r.json'), pins5 = readJson('pins5.json'), pins5b = readJson('pins5b.json');
const bytes = readFileSync(wasmPath);

const GATES = NO_R2 ? ['R1', 'R3', 'R4', 'R5', 'R9'] : ['R1', 'R2', 'R3', 'R4', 'R5', 'R9'];
const NAMES = { R1: 'bits', R2: 'nothing moved', R3: 'one object, one motion', R4: 'the frame returns what it borrowed',
                R5: 'the read', R9: 'regime' };
const fails = {};
const fail = (g, msg) => { (fails[g] ??= []).push(msg); };
const reads = {};
const read = (g, msg) => { (reads[g] ??= []).push(msg); };

// ---- helpers (gate5.mjs's) ------------------------------------------------------------------------
const u64 = (v) => BigInt.asUintN(64, BigInt(v));
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));
const unhex = (h) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(h)); return d.getFloat64(0); };
const lc = (s) => String(s).toLowerCase();
const toHex = (u8) => Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('hex');
const e3 = (x) => Number(x).toExponential(3);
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

// ---- the contract's constants (SPEC_S5 sections 1 to 3 and 10; Amendment 18 item 1) ----------------
const CONST5 = 0x1E60000, R5 = 0x1E70000, V5 = 0x1E73000, F5 = 0x1E76000, MTYPE5 = 0x1E8F400, MOLTYPE5 = 0x1E8F900, TYPE_ROW = 168;
const LEDGER = 0x10000, PAGES = 489, MEM_END = 0x1E90000, RULE5 = 928, HEADER_END = 936;
const BASES = { HEAD0: 0, CONST5: 0x1E60000, SPECIES5: 0x1E60040, TERM5: 0x1E600C0, SCENE0: 0x1E61000, SCENE1: 0x1E66000,
  R5: 0x1E70000, V5: 0x1E73000, F5: 0x1E76000, RELV5: 0x1E79000, MOL5: 0x1E7C000, ELEM5: 0x1E7E000, VB5: 0x1E7F000,
  CAND5: 0x1E82000, ORDER5: 0x1E84000, ROW5: 0x1E85000, DEG5: 0x1E86000, MARKS5: 0x1E87000, SCR5: 0x1E8F800,
  MTYPE5: 0x1E8F400, MOLTYPE5: 0x1E8F900 };
const S5A_SHA = 'a6a863fe37e5564879cc01ef6253acd90bf8c9a25b1f4e33e93c01419f2051a9', S5A_BYTES = 163809, S5B_BYTES = 168912;
const FRAMES = 512, WINDOW = 64;
const P52 = 2 ** -52;

function bail(msg) {
  console.log(`R9 regime: FAIL (${msg})`);
  for (const g of GATES) if (g !== 'R9') console.log(`${g} ${NAMES[g]}: FAIL (not run: ${msg})`);
  console.log(`S5r kernel gates: 0/${GATES.length}`);
  process.exit(1);
}
if (!pins || !pins5 || !pins5b) bail(`${!pins ? 'pins5r.json' : !pins5 ? 'pins5.json' : 'pins5b.json'} absent`);

// ---- the module: instantiate with an EMPTY import object --------------------------------------
const REQUIRED = ['memory', 'm_boot', 'm_init', 'm_set_frame', 'm_set_bath', 'm_frame', 'm_advance', 'm_e_kin', 'm_e_pot',
  'm_work', 'm_wander', 'm_side', 'm_n', 'm_live', 'm_refusals', 'm_init_refusals', 'm_across', 'm_maxdeg', 'm_fine',
  'm_skip', 'm_transitions', 'm_grp', 'm_coarse', 'm_state_digest', 'm_marks_digest', 'm_drain', 'm_set_rule', 'm_rule'];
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
  if (p !== PAGES) fail('R9', `${script} ${when}: memory ${p} pages, want ${PAGES}`);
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
const site = (s, base, st) => [f64(s.d, base + 24 * st), f64(s.d, base + 24 * st + 8), f64(s.d, base + 24 * st + 16)];
const dist2 = (a, b) => { const d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; return ((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2]); };
const site0 = (s) => { const o = []; for (let m = 0; m < s.X.m_n(); m++) o.push(site(s, R5, 3 * m)); return o; };
const nsites = (s, m) => i32(s.d, MOLTYPE5 + TYPE_ROW * i32(s.d, MTYPE5 + 4 * m));
function meanZ(s) {
  let cz = 0.0;
  for (let i = 0; i < s.X.m_n(); i++) cz = cz + f64(s.d, R5 + 24 * (3 * i) + 16);
  return cz / 144.0;
}
// a script's trap fails the gates that read it; the scripts themselves catch the halt of a framed run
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

// ---- R3's readings (Amendment 18 item 5) ---------------------------------------------------------
let velReads = 0, velElems = 0, dispReads = 0, dispSites = 0, dispWorst = 0.0;
// the molecules' flags and the two regions, as they stand
function snap(s) {
  const n = s.X.m_n(), coarse = [], grp = [], ns = [];
  for (let m = 0; m < n; m++) { coarse.push(s.X.m_coarse(m)); grp.push(s.X.m_grp(m)); ns.push(nsites(s, m)); }
  return { n, coarse, grp, ns, r: new Float64Array(s.mem.slice(R5, R5 + 72 * n)), v: new BigUint64Array(s.mem.slice(V5, V5 + 72 * n)) };
}
// the sites of every coarse element hold one V5 by bits
function oneVelocity(q, where) {
  velReads++;
  const first = new Map();   // grp -> the element's lowest coarse molecule
  for (let m = 0; m < q.n; m++) {
    if (!q.coarse[m]) continue;
    if (!first.has(q.grp[m])) { first.set(q.grp[m], m); velElems++; }
    const a = 9 * first.get(q.grp[m]);
    for (let k = 0; k < q.ns[m]; k++) for (let c = 0; c < 3; c++) {
      if (q.v[9 * m + 3 * k + c] !== q.v[a + c]) {
        fail('R3', `${where}: molecule ${m} site ${k} axis ${c} holds ${hex64(q.v[9 * m + 3 * k + c])}, its element's first site ${hex64(q.v[a + c])}`);
        return;
      }
    }
  }
}
// over one step: every site of an object coarse before the step is displaced as the object's first site
function oneMotion(rule, before, after, where) {
  dispReads++;
  const first = new Map();   // object -> its lowest molecule: under rule 1 an element, under rule 2 the coarse set
  for (let m = 0; m < before.n; m++) {
    if (!before.coarse[m]) continue;
    const key = rule === 1 ? before.grp[m] : 0;
    if (!first.has(key)) first.set(key, m);
    const a = 9 * first.get(key);
    for (let k = 0; k < before.ns[m]; k++) for (let c = 0; c < 3; c++) {
      const b = 9 * m + 3 * k;
      const da = after.r[a + c] - before.r[a + c], db = after.r[b + c] - before.r[b + c];
      const bar = P52 * (((Math.abs(after.r[a + c]) + Math.abs(after.r[b + c])) + Math.abs(da)) + Math.abs(db));
      const off = Math.abs(db - da);
      dispSites++;
      if (bar > 0) dispWorst = Math.max(dispWorst, off / bar);
      if (!(off <= bar)) {
        fail('R3', `${where}: molecule ${m} site ${k} axis ${c} moves by ${db}, its object's first site by ${da}: apart by ${e3(off)}, bar ${e3(bar)}`);
        return;
      }
    }
  }
}

// ---- fence5r(k) (Amendment 18 item 4) -------------------------------------------------------------
function fence5r(k) {
  const name = `fence5r(${k})`;
  const s = fresh(name), { X, d } = s;
  const recs = [];
  const F = (r, call) => {
    recs.push({ ret: r, n: X.m_n(), live: X.m_live(), init_refusals: X.m_init_refusals(), refusals: X.m_refusals(),
      across: X.m_across(), fine: Number(X.m_fine()), skip: Number(X.m_skip()), transitions: Number(X.m_transitions()),
      ledger_count: ledgerCount(d), state: hex64(X.m_state_digest()), marks: hex64(X.m_marks_digest()), count: i32(d, 824), f5: f5digest(s),
      rule: X.m_rule(), work: f64hex(X.m_work()) });
    oneVelocity(snap(s), `${name} after call ${call}`);
  };
  X.m_boot();
  F(X.m_init(4, 0n), 1);
  F(X.m_init(1, u64(fnv1 ^ 1n)), 2);
  F(X.m_init(2, 0n), 3);
  const set_ret = X.m_set_rule(k);
  X.m_set_frame(7.2, 9.0, 0.0, 0.2);
  const head = new Uint8Array(s.mem.slice(640, HEADER_END));
  const refused_ret = X.m_set_rule(0);
  const refusedMoved = toHex(head) !== toHex(new Uint8Array(s.mem.slice(640, HEADER_END)));
  F(X.m_frame(1), 4);
  X.m_set_frame(7.2, 9.0, 0.0, 1.9); F(X.m_frame(2), 5);
  F(X.m_frame(1), 6);
  X.m_set_frame(7.2, 18.3, 0.0, 1.0); F(X.m_frame(1), 7);
  const midCoarse = snap(s).coarse.filter((c) => c).length;
  X.m_set_frame(7.2, 9.0, 0.0, 1.9); F(X.m_frame(1), 8);
  X.m_set_frame(0.0, 0.0, 0.0, Infinity); F(X.m_frame(1), 9);
  const rows = ledgerRows(s);
  pages(X, name, 'after');
  return { k, set_ret, refused_ret, refusedMoved, midCoarse, recs, rows, ledger: toHex(ledgerBytes(s)), f5: f5digest(s), work: X.m_work() };
}

// ---- free5 and floor5 (Amendment 18 item 4) -------------------------------------------------------
function free5(nudged) {
  const name = nudged ? 'floor5' : 'free5';
  const s = fresh(name), { X, d } = s;
  X.m_boot();
  if (X.m_init(1, BigInt.asIntN(64, fnv1)) !== 1) throw new Error('m_init(1, fnv1) refused');
  X.m_set_bath(0, 300.0, 0.5);
  if (nudged) d.setFloat64(R5, d.getFloat64(R5, true) + 1.0e-10, true);
  const states = [], o = [site0(s)];
  for (let h = 1; h <= FRAMES; h++) {
    X.m_frame(1);
    states.push(hex64(X.m_state_digest()));
    o.push(site0(s));
  }
  pages(X, name, 'after');
  return { states, o, wander: X.m_wander(), ekin: X.m_e_kin(), epot: X.m_e_pot() };
}

// ---- rescue5(k, p) (Amendment 18 item 4) ----------------------------------------------------------
function rescue5(k, p, free) {
  const name = `rescue5(${k}, ${p})`;
  const s = fresh(name), { X, d } = s;
  X.m_boot();
  if (X.m_init(1, BigInt.asIntN(64, fnv1)) !== 1) throw new Error('m_init(1, fnv1) refused');
  const set_ret = X.m_set_rule(k);
  const side = X.m_side(), cz = meanZ(s), half = 0.25 * side;
  const c = p === 1 ? [0.5 * side, 0.5 * side, cz] : [0.25 * side, 0.75 * side, cz];
  X.m_set_frame(c[0], c[1], cz, half);
  const inside = (q) => {   // SPEC_S5 section 5's test
    let dx = q[0] - c[0];
    dx = dx - (side * rustRound(dx / side));
    let dy = q[1] - c[1];
    dy = dy - (side * rustRound(dy / side));
    const dz = q[2] - c[2];
    return Math.abs(dx) <= half && Math.abs(dy) <= half && Math.abs(dz) <= half;
  };
  const S = [];
  for (let m = 0; m < X.m_n(); m++) if ([0, 1, 2].every((j) => inside(site(s, R5, 3 * m + j)))) S.push(m);
  const count = S.length;
  const col = { state: [], rows: [], fnv: [], work: [], wander: [], fine: [], skip: [], transitions: [], refusals: [], across: [],
    live: [], maxdeg: [], marks: [], count: [], fu: [], uu: [], ratio: [] };
  const num = { ratio: [], wander: [], fine: [], skip: [], transitions: [] };
  let workSum = 0.0, halt = -1, haltMsg = '', rowsPeak = 0;
  const drain = () => {
    const rows = ledgerRows(s), digest = hex64(fnvOver(ledgerBytes(s)));
    const cnt = X.m_drain();
    for (const row of rows) workSum = workSum + row.q;
    if (ledgerCount(d) !== 0) fail('R4', `${name}: ledger_count ${ledgerCount(d)} after m_drain, want 0`);
    rowsPeak = Math.max(rowsPeak, cnt);
    return { cnt, digest };
  };
  const out = { k, p, set_ret, cz: f64hex(cz), centre: [f64hex(c[0]), f64hex(c[1])], half: f64hex(half), S, halt, frames: col };
  for (let h = 1; h <= FRAMES; h++) {
    try { X.m_frame(1); } catch (e) {
      if (!(e instanceof WebAssembly.RuntimeError)) throw e;
      halt = h; haltMsg = e.message;   // the run is read no further
      break;
    }
    const dr = drain();
    const of = site0(s);
    let a = 0.0, b = 0.0;
    for (const m of S) { a = a + dist2(of[m], free.o[h][m]); b = b + dist2(free.o[h][m], free.o[0][m]); }
    const x = Math.sqrt(a / count), y = Math.sqrt(b / count), q = x / y;
    col.state.push(hex64(X.m_state_digest())); col.rows.push(dr.cnt); col.fnv.push(dr.digest);
    col.work.push(f64hex(X.m_work())); col.wander.push(f64hex(X.m_wander()));
    col.fine.push(Number(X.m_fine())); col.skip.push(Number(X.m_skip())); col.transitions.push(Number(X.m_transitions()));
    col.refusals.push(X.m_refusals()); col.across.push(X.m_across()); col.live.push(X.m_live()); col.maxdeg.push(X.m_maxdeg());
    col.marks.push(hex64(X.m_marks_digest())); col.count.push(i32(d, 824));
    col.fu.push(f64hex(x)); col.uu.push(f64hex(y)); col.ratio.push(f64hex(q));
    num.ratio.push(q); num.wander.push(X.m_wander()); num.fine.push(Number(X.m_fine())); num.skip.push(Number(X.m_skip()));
    num.transitions.push(Number(X.m_transitions()));
  }
  out.halt = halt;
  const meta = { name, num, haltMsg, rowsPeak, windowOk: false };
  if (halt >= 0) { pages(X, name, 'after'); return { pin: out, meta }; }
  // the 64 single steps: R3's two readings, and the steps at which the transition counter changed
  let before = snap(s);
  out.window_coarse = before.coarse.filter((x) => x).length;
  const elems0 = new Set(before.grp.filter((g, m) => before.coarse[m])).size;
  if (elems0 < 1) fail('R3', `${name}: no element is coarse before the first of the ${WINDOW} single steps`);
  out.window = { state: [], transitions: [] };
  let changed = 0, trans = Number(X.m_transitions());
  try {
    for (let w = 1; w <= WINDOW; w++) {
      X.m_advance(1);
      const after = snap(s);
      oneMotion(k, before, after, `${name} single step ${w}`);
      oneVelocity(after, `${name} after single step ${w}`);
      out.window.state.push(hex64(X.m_state_digest()));
      const t = Number(X.m_transitions());
      out.window.transitions.push(t);
      if (t !== trans) changed++;
      trans = t;
      before = after;
    }
    meta.windowRows = ledgerCount(d);
    meta.changed = changed;
    meta.elems0 = elems0;
    const dw = drain();
    out.window_rows = dw.cnt; out.window_fnv = dw.digest;
    X.m_set_frame(0.0, 0.0, 0.0, Infinity);
    X.m_advance(1);
    const dl = drain();
    out.last_rows = dl.cnt; out.last_fnv = dl.digest;
    out.last_state = hex64(X.m_state_digest());
    out.last_coarse = snap(s).coarse.filter((x) => x).length;
    out.work = f64hex(X.m_work());
    out.work_sum = f64hex(workSum);
    meta.work = X.m_work(); meta.workSum = workSum;
    meta.windowOk = true;
  } catch (e) {
    if (!(e instanceof WebAssembly.RuntimeError)) throw e;
    out.halt = FRAMES + 1; meta.haltMsg = e.message;   // a trap inside the single steps
  }
  pages(X, name, 'after');
  return { pin: out, meta };
}

// ---- the scripts -----------------------------------------------------------------------------------
for (const k of [1, 2]) runScript(`fence5r(${k})`, ['R1', 'R3', 'R4'], () => fence5r(k));
runScript('free5', ['R1', 'R5'], () => free5(false));
runScript('floor5', ['R1', 'R5'], () => free5(true));
const RUNS = [[1, 1], [1, 2], [2, 1], [2, 2]];
for (const [k, p] of RUNS) {
  if (got.free5) runScript(`rescue5(${k}, ${p})`, ['R1', 'R3', 'R4', 'R5'], () => rescue5(k, p, got.free5));
  else { got[`rescue5(${k}, ${p})`] = null; for (const g of ['R1', 'R3', 'R4', 'R5']) fail(g, `rescue5(${k}, ${p}) not run: free5 trapped`); }
}

// pinned values against the gate's: every key of `keys`, by bits
function cmp(path, a, w) {
  if (Array.isArray(w)) {
    if (!Array.isArray(a) || a.length !== w.length) return `${path}: length ${Array.isArray(a) ? a.length : typeof a}, pinned ${w.length}`;
    for (let i = 0; i < w.length; i++) { const r = cmp(`${path}[${i}]`, a[i], w[i]); if (r) return r; }
    return null;
  }
  if (w !== null && typeof w === 'object') {
    if (a === null || typeof a !== 'object') return `${path}: not recorded`;
    for (const key of Object.keys(w)) { if (!(key in a)) return `${path}.${key}: not recorded by the gate`; const r = cmp(`${path}.${key}`, a[key], w[key]); if (r) return r; }
    return null;
  }
  return lc(a) === lc(w) ? null : `${path} got=${a} pinned=${w}`;
}
const pick = (o, keys) => Object.fromEntries(keys.map((key) => [key, o[key]]));

// ---- R1: bits ---------------------------------------------------------------------------------------
{
  let calls = 0;
  for (const k of [1, 2]) {
    const g = got[`fence5r(${k})`], w = pins.fence5r[k - 1];
    if (!g) continue;
    const r = cmp(`fence5r(${k})`, { k: g.k, set_ret: g.set_ret, refused_ret: g.refused_ret, recs: g.recs, ledger: g.ledger, f5: g.f5, work: f64hex(g.work) },
      pick(w, ['k', 'set_ret', 'refused_ret', 'recs', 'ledger', 'f5', 'work']));
    if (r) fail('R1', r); else calls += g.recs.length;
    if (g.refusedMoved) fail('R1', `fence5r(${k}): the m_set_rule refused under a frame changed header bytes 640 to ${HEADER_END}`);
  }
  for (const nm of ['free5', 'floor5']) {
    const g = got[nm], w = pins[nm];
    if (!g) continue;
    const r = cmp(nm, { states: g.states, wander: f64hex(g.wander), ekin: f64hex(g.ekin), epot: f64hex(g.epot) }, pick(w, ['states', 'wander', 'ekin', 'epot']));
    if (r) fail('R1', r); else calls += g.states.length;
  }
  RUNS.forEach(([k, p], i) => {
    const g = got[`rescue5(${k}, ${p})`], w = pins.rescue5[i];
    if (!g) return;
    const keys = ['k', 'p', 'set_ret', 'cz', 'centre', 'half', 'S', 'halt', 'frames', 'window_coarse', 'window', 'window_rows', 'window_fnv',
      'last_state', 'last_coarse', 'last_rows', 'last_fnv', 'work', 'work_sum'];
    const have = pick(g.pin, keys.filter((key) => key in g.pin));
    const r = cmp(`rescue5(${k}, ${p})`, have, pick(w, keys));
    if (r) fail('R1', r); else calls += g.pin.frames.state.length + (g.pin.window?.state.length ?? 0) + 1;
    // ratio0 over the same molecules, from floor5 and free5
    if (got.free5 && got.floor5) {
      const S = g.pin.S, count = S.length;
      for (let h = 1; h <= FRAMES; h++) {
        let a = 0.0, b = 0.0;
        for (const m of S) { a = a + dist2(got.floor5.o[h][m], got.free5.o[h][m]); b = b + dist2(got.free5.o[h][m], got.free5.o[0][m]); }
        const q = Math.sqrt(a / count) / Math.sqrt(b / count);
        (g.meta.ratio0 ??= []).push(q);
        if (lc(f64hex(q)) !== lc(w.ratio0[h - 1])) { fail('R1', `rescue5(${k}, ${p}) ratio0(${h}) ${f64hex(q)}, pinned ${w.ratio0[h - 1]}`); break; }
      }
    }
  });
  read('R1', `the kernel equals Mirror's pins after ${calls} calls: fence5r(1) and fence5r(2) (9 calls each, the ledger, F5, m_rule, m_work), free5 and floor5 (${FRAMES} frames each), the four rescue5 (${FRAMES} frames, ${WINDOW} single steps and the last step each; the state digest, the drained rows, m_work, m_wander, the counters, the marks, fu, uu, ratio and ratio0 after every frame)`);
}

// ---- R3: one object, one motion ------------------------------------------------------------------
{
  for (const [k, p] of RUNS) {
    const g = got[`rescue5(${k}, ${p})`];
    if (g && !g.meta.windowOk) read('R3', `rescue5(${k}, ${p}): its ${WINDOW} single steps were not reached (${g.pin.halt <= FRAMES ? `the run traps in the m_frame of frame ${g.pin.halt}` : 'a trap inside them'}): not read`);
  }
  const win = RUNS.map(([k, p]) => got[`rescue5(${k}, ${p})`]).filter((g) => g && g.meta.windowOk);
  read('R3', `one V5 by bits over the sites of every coarse element at ${velReads} readings (${velElems} elements in all: after each of fence5r's 9 calls, and after each single step); over ${dispReads} single steps, ${dispSites} site coordinates of objects coarse before the step are displaced as the object's first site within 2^-52 (|p'_a| + |p'_b| + |D_a| + |D_b|), the largest at ${dispWorst.toFixed(3)} of its bar; coarse molecules after fence5r's call 7: ${[1, 2].map((k) => got[`fence5r(${k})`]?.midCoarse ?? 'unread').join(' and ')}; coarse elements before each window: ${win.map((g) => `${g.meta.name} ${g.meta.elems0} (${g.pin.window_coarse} molecules)`).join(', ') || 'none read'}`);
}

// ---- R4: the frame returns what it borrowed ------------------------------------------------------
for (const k of [1, 2]) {
  const g = got[`fence5r(${k})`], w = pins.fence5r[k - 1];
  if (!g) continue;
  const nm = `fence5r(${k})`, f = g.recs, B = unhex(w.bound);
  const gr = f.slice(3).map((r) => r.refusals), want = [8, 8, 16, 16, 24, 24];
  if (gr.join() !== want.join()) fail('R4', `${nm}: refusals after the six frame calls ${gr.join(',')}, want ${want.join(',')}`);
  const z = f[8];
  if (z.across !== 1) fail('R4', `${nm}: across5 ${z.across}, want 1`);
  if (z.live !== 1) fail('R4', `${nm}: live ${z.live}, want 1`);
  if (z.transitions !== 4) fail('R4', `${nm}: transitions ${z.transitions}, want 4`);
  if (z.fine !== 48 || z.skip !== 8) fail('R4', `${nm}: fine ${z.fine} and skip ${z.skip} pair passes, want 48 and 8`);
  const wantRows = [[33, 5, 1, 2], [33, 5, 3, 1], [41, 5, 2, 2], [41, 5, 3, 1]];
  const gotRows = g.rows.map((r) => [r.t, r.tier, r.dir, r.price]);
  if (JSON.stringify(gotRows) !== JSON.stringify(wantRows)) fail('R4', `${nm}: ledger (t, tier, dir, price) ${JSON.stringify(gotRows)}, want ${JSON.stringify(wantRows)}`);
  else if (!(g.rows[0].q < 0)) fail('R4', `${nm}: q1 ${g.rows[0].q}, want < 0`);
  if (!(Number.isFinite(B) && Math.abs(g.work) <= B)) fail('R4', `${nm}: |m_work| ${e3(Math.abs(g.work))} kJ/mol after the last call, over B ${e3(B)}`);
  const L = g.rows;
  read('R4', `${nm}: ${L.length === 4 ? `q1 ${L[0].q.toFixed(13)}, -U ${L[1].q.toFixed(13)}, q2 ${L[2].q.toFixed(13)}, +U' ${L[3].q.toFixed(13)} at t ${L.map((r) => r.t).join(', ')}` : `${L.length} rows`}; |m_work| ${e3(Math.abs(g.work))} against B ${e3(B)} kJ/mol`);
}
RUNS.forEach(([k, p], i) => {
  const g = got[`rescue5(${k}, ${p})`], w = pins.rescue5[i];
  if (!g) return;
  const nm = g.meta.name, B = unhex(w.bound);
  if (!g.meta.windowOk) { fail('R4', `${nm}: unread, the run traps ${g.pin.halt <= FRAMES ? `in the m_frame of frame ${g.pin.halt}` : 'inside its single steps'} (${g.meta.haltMsg})`); return; }
  if (f64bits(g.meta.work) !== f64bits(g.meta.workSum)) fail('R4', `${nm}: m_work ${f64hex(g.meta.work)} against the drained rows' left-to-right sum ${f64hex(g.meta.workSum)}`);
  if (!(g.meta.windowRows <= 2 * g.meta.changed)) fail('R4', `${nm}: ledger_count ${g.meta.windowRows} after the ${WINDOW} single steps, over 2 E = ${2 * g.meta.changed}`);
  if (g.pin.last_coarse !== 0) fail('R4', `${nm}: ${g.pin.last_coarse} molecules coarse after the frame is opened and one step taken`);
  if (!(Number.isFinite(B) && Math.abs(g.meta.work) <= B)) fail('R4', `${nm}: |m_work| ${e3(Math.abs(g.meta.work))} kJ/mol with everything refined, over B ${e3(B)}`);
  const T = w.referee.terms;
  read('R4', `${nm}: |m_work| ${e3(Math.abs(g.meta.work))} against B ${e3(B)} kJ/mol with everything refined, m_work the drained rows' sum by bits; ledger_count ${g.meta.windowRows} <= 2 E = ${2 * g.meta.changed} over the ${WINDOW} single steps; most rows drained after a frame ${g.meta.rowsPeak}; the referee's: ${T.ret_n} returned pairs of ${T.n_out} that left, sum |u_in - u_out| ${e3(unhex(T.ret_sum))}, largest ${e3(unhex(T.ret_max))} kJ/mol, skipped for at most ${T.t_max} steps`);
});

// ---- R5: the read ----------------------------------------------------------------------------------
RUNS.forEach(([k, p], i) => {
  const g = got[`rescue5(${k}, ${p})`], w = pins.rescue5[i];
  if (!g) return;
  const nm = g.meta.name, n = g.meta.num, F = n.ratio.length;
  if (g.pin.halt >= 0 && g.pin.halt <= FRAMES) { fail('R5', `${nm}: traps in the m_frame of frame ${g.pin.halt} (${g.meta.haltMsg})`); return; }
  const firstOne = (v) => { const j = v.findIndex((x) => x >= 1.0); return j < 0 ? 'none' : String(j + 1); };
  const at = (v) => [16, 32, 64, 128, 256, 512].map((H) => v[H - 1].toFixed(4)).join(', ');
  const R = w.referee, t0 = unhex(R.true0), tr = R.true.map(unhex);
  read('R5', `${nm}: returns from ${F} m_frame(1); |S| ${g.pin.S.length}; ratio at frames 16, 32, 64, 128, 256, 512: ${at(n.ratio)}, first at 1.0 in frame ${firstOne(n.ratio)}; the floor's over the same molecules: ${g.meta.ratio0 && g.meta.ratio0.length === FRAMES ? `${at(g.meta.ratio0)}, first at 1.0 in frame ${firstOne(g.meta.ratio0)}` : 'not read'}`);
  read('R5', `${nm}: m_wander ${n.wander[F - 1].toFixed(6)} beside free5's ${got.free5 ? got.free5.wander.toFixed(6) : 'unread'} kJ/mol; skipped share ${(n.skip[F - 1] / (n.skip[F - 1] + n.fine[F - 1])).toFixed(4)}; transitions ${n.transitions[F - 1]}`);
  read('R5', `${nm}, the referee's: true energy change after 512 frames ${(tr[FRAMES - 1] - t0).toFixed(6)} kJ/mol (least ${(Math.min(...tr) - t0).toFixed(6)}, most ${(Math.max(...tr) - t0).toFixed(6)}) beside free5's ${(unhex(pins.free5.energy[FRAMES]) - unhex(pins.free5.energy[0])).toFixed(6)}; smallest O-O: two coarse molecules of different elements ${unhex(R.cc).toFixed(3)}, coarse and fine ${unhex(R.cf).toFixed(3)}, two fine ${unhex(R.ff).toFixed(3)} A; largest energy of a returned pair ${unhex(R.terms.u_in_max).toFixed(3)} kJ/mol; fine molecules' temperature over frames 17 to 512 ${unhex(R.t_fine).toFixed(2)} K, of the true kinetic energy ${unhex(R.t_true).toFixed(2)} K; molecules wholly inside the box ${unhex(R.inside).toFixed(1)}`);
});

// ---- R2: nothing moved (the two older gate files on this module) -----------------------------------
let r2Lines = [];
if (!NO_R2) {
  const r = spawnSync(process.execPath, [join(here, 'gate5b.mjs'), wasmPath, '--no-cost'], { encoding: 'utf8', cwd: here, maxBuffer: 1 << 26 });
  const out = (r.stdout ?? '').split('\n');
  r2Lines = out.filter((l) => /kernel gates: \d+\/\d+/.test(l) || / FAIL/.test(l));
  const a = out.some((l) => l === '  | S5a kernel gates: 8/8'), b = out.some((l) => l === 'S5b kernel gates: 6/6');
  if (r.error) fail('R2', `gate5b.mjs: ${r.error.message}`);
  if (!a) fail('R2', `gate5.mjs on this module does not read 8/8 (${out.find((l) => /S5a kernel gates/.test(l))?.trim() ?? 'no total line'})`);
  if (!b) fail('R2', `gate5b.mjs on this module does not read 6/6 (${out.find((l) => /^S5b kernel gates/.test(l)) ?? 'no total line'})`);
  read('R2', `gate5.mjs: ${out.find((l) => /S5a kernel gates/.test(l))?.trim() ?? 'no total line'}; gate5b.mjs: ${out.find((l) => /^S5b kernel gates/.test(l)) ?? 'no total line'}; their pins are pins5.sha256's (plants5.mjs and plants5b.mjs are run apart, whole)`);
}

// ---- R9: the regime, in the module -----------------------------------------------------------------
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
let A = null;
try { A = anatomy(bytes); } catch (e) { fail('R9', `the module's sections do not parse: ${e.message}`); }
if (A) {
  const baseDiff = Object.entries(BASES).filter(([nm, b]) => A.byName[nm] !== b).map(([nm, b]) => `${nm} ${A.byName[nm] === undefined ? 'absent' : '0x' + (A.byName[nm] >>> 0).toString(16)} (the contract's 0x${b.toString(16)})`);
  if (baseDiff.length) fail('R9', `bases by name: ${baseDiff.join('; ')}`);
  // no region is added: every i32 global that names an address at or above CONST5 is one of the contract's
  const added = Object.entries(A.byName).filter(([nm, v]) => v !== null && (v >>> 0) >= CONST5 && (v >>> 0) < MEM_END && !(nm in BASES)).map(([nm, v]) => `${nm} 0x${(v >>> 0).toString(16)}`);
  if (added.length) fail('R9', `a global names an address in S5's pages that the contract does not: ${added.join(', ')}`);
  if (A.mem.cnt !== 1 || A.mem.mn !== PAGES || A.mem.mx !== PAGES) fail('R9', `memory declared (${A.mem.mn} ${A.mem.mx}), want (${PAGES} ${PAGES})`);
  if (importCount !== 0) fail('R9', `module declares ${importCount} imports`);
  const vt = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', wasmPath], { encoding: 'utf8' });
  if (vt.error || vt.status !== 0) fail('R9', `wasm-tools validate: ${vt.error ? vt.error.message : 'exit ' + vt.status + ' ' + (vt.stderr || '').trim()}`);
  const regs = [...pins5b.regions].sort((a, b) => a.base - b.base);
  let overl = null;
  for (let k = 0; k < regs.length; k++) {
    if (!(regs[k].base < regs[k].end) || regs[k].end > MEM_END) overl ??= `${regs[k].tier} ${regs[k].name} [0x${regs[k].base.toString(16)}, 0x${regs[k].end.toString(16)}) not inside [0, 0x${MEM_END.toString(16)})`;
    if (k > 0 && regs[k].base < regs[k - 1].end) overl ??= `${regs[k - 1].tier} ${regs[k - 1].name} and ${regs[k].tier} ${regs[k].name} overlap`;
  }
  for (const r of regs) if (r.tier === 'S5' && r.name in BASES && A.byName[r.name] !== r.base) overl ??= `S5 ${r.name}: pinned base 0x${r.base.toString(16)}, the module's 0x${(A.byName[r.name] >>> 0).toString(16)}`;
  if (overl) fail('R9', overl);
  // the header's new field (Amendment 20): bytes 928 to 936 lie in no region above HEAD0, whose pinned end
  // stays S5b's 928
  const above = regs.find((r) => r.base > 0);
  if (!above || HEADER_END > above.base) fail('R9', `rule5 at ${RULE5} to ${HEADER_END} reaches ${above ? `${above.tier} ${above.name} at ${above.base}` : 'past the list'}`);
  read('R9', `imports ${importCount}; memory ${PAGES} pages at all ${pageReads} reads (before and after every script); ${Object.keys(BASES).length - baseDiff.length} of ${Object.keys(BASES).length} bases by name equal the contract's and no global names another address in S5's pages; wasm-tools validate passes with relaxed SIMD, bulk memory, threads and reference types off; ${regs.length} regions pairwise disjoint (pins5b.json's list, to which S5r adds none); rule5 is header bytes ${RULE5} to ${HEADER_END}, below ${above.tier} ${above.name} at ${above.base}`);
}

// ---- report -------------------------------------------------------------------------------------
if (!NO_R2) { console.log('gate5b.mjs on this module (R2):'); for (const l of r2Lines) console.log(`  | ${l}`); }
let pass = 0;
for (const g of GATES) {
  const label = `${g} ${NAMES[g]}:`;
  if (g in fails) {
    const f = [...new Set(fails[g])];
    console.log(`${label} FAIL (${f.slice(0, 4).join('; ')}${f.length > 4 ? `; and ${f.length - 4} more` : ''})`);
  } else { pass++; console.log(`${label} PASS`); }
  for (const r of reads[g] ?? []) console.log(`  ${g} read: ${r}`);
}
if (NO_R2) console.log('R2: not read (--no-r2)');

// ---- R10: cost, reported ---------------------------------------------------------------------------
if (A) {
  const s5aPath = join(here, 'certified', `${S5A_SHA}.wasm`);
  const s5a = existsSync(s5aPath) ? readFileSync(s5aPath) : null;
  const ok = s5a && s5a.length === S5A_BYTES && createHash('sha256').update(s5a).digest('hex') === S5A_SHA;
  let line = `R10 cost: wasm_bytes=${bytes.length}, ${bytes.length - S5B_BYTES} over S5b's ${S5B_BYTES} and ${bytes.length - S5A_BYTES} over S5a's ${S5A_BYTES} (S5 code bodies ${A.s5code}, S5 data segments ${A.s5data})`;
  if (NO_COST) line += '; steps not timed (--no-cost)';
  else {
    const med = (v) => { const q = [...v].sort((a, b) => a - b); return (q[q.length / 2 - 1] + q[q.length / 2]) / 2; };
    if (!ok) line += '; step not timed beside S5a: its module is absent or its digest differs';
    else {
      // scene 1, bath off: alternating batches of m_advance on the two modules in this one process
      const WARM = 400, BATCH = 200, BATCHES = 16;
      const start = (mod) => { const s = fresh('R10', mod); s.X.m_boot(); s.X.m_init(1, BigInt.asIntN(64, fnv1)); s.X.m_set_bath(0, 300.0, 0.5); s.X.m_advance(WARM); return s; };
      const two = [start(module), start(new WebAssembly.Module(s5a))];
      const us = [[], []];
      for (let b = 0; b < BATCHES; b++) for (const w of b % 2 ? [1, 0] : [0, 1]) {
        const t0 = performance.now();
        two[w].X.m_advance(BATCH);
        us[w].push(((performance.now() - t0) * 1000) / BATCH);
      }
      const same = two[0].X.m_state_digest() === two[1].X.m_state_digest();
      line += `; unframed, scene 1 us_per_step of m_advance, ${BATCHES} alternating batches of ${BATCH} steps on the two modules in one process after ${WARM} steps each: this module min ${Math.min(...us[0]).toFixed(1)} median ${med(us[0]).toFixed(1)}, S5a's min ${Math.min(...us[1]).toFixed(1)} median ${med(us[1]).toFixed(1)} (ratio of medians ${(med(us[0]) / med(us[1])).toFixed(3)}, of mins ${(Math.min(...us[0]) / Math.min(...us[1])).toFixed(3)}; the two state digests ${same ? 'equal' : 'DIFFER'})`;
    }
    // a framed step at the first position under rules 0, 1 and 2: frames 17 to 48, timed a frame at a time
    const framed = [];
    for (const k of [0, 1, 2]) {
      const s = fresh('R10'), { X } = s;
      X.m_boot(); X.m_init(1, BigInt.asIntN(64, fnv1));
      if (k) X.m_set_rule(k);
      const side = X.m_side();
      X.m_set_frame(0.5 * side, 0.5 * side, meanZ(s), 0.25 * side);
      const us = [];
      let skip0 = 0, fine0 = 0;
      for (let h = 1; h <= 48; h++) {
        if (h === 17) { skip0 = Number(X.m_skip()); fine0 = Number(X.m_fine()); }
        const t0 = performance.now();
        X.m_frame(1);
        if (h >= 17) us.push(((performance.now() - t0) * 1000) / 8);
        X.m_drain();
      }
      const sk = Number(X.m_skip()) - skip0, fi = Number(X.m_fine()) - fine0;
      framed.push(`rule ${k} min ${Math.min(...us).toFixed(1)} median ${med(us).toFixed(1)} (skipped share ${(sk / (sk + fi)).toFixed(3)})`);
    }
    line += `; framed, the first position, us_per_step over frames 17 to 48 (32 frames of 8 steps, a frame a batch): ${framed.join(', ')}`;
  }
  line += `; scripts ms: ${Object.entries(ms).map(([nm, t]) => `${nm} ${t.toFixed(0)}`).join(', ')}`;
  console.log(line);
}
console.log(`S5r kernel gates: ${pass}/${GATES.length}${NO_R2 ? ' (R2 not read)' : ''}`);
process.exit(pass === GATES.length ? 0 : 1);
