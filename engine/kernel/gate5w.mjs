// The S5w kernel gates (SCAFFOLD.md section 15.8; SPEC_S5.md Amendments 26 to 28): the window on the folded cube,
// the generator's record, the bank, the placement and the counts of 26 levels, on the walk module.
// usage: node gate5w.mjs [path/to/kernel_s5w.wasm] [path/to/kernel_s5.wasm] [path/to/kernel_s5m.wasm] [--no-cost]
//   reads ./pins5w.json, ./pins5m.json (mesh6(1), reprinted with no walk begun), ./pins5.json (fnv1) and
//   ./pins5b.json (S5's region list); for W10 it runs ./step_time5w.mjs and the referee's example step_time5m
//   (cargo, from ..), each in a process of its own.
// W is kernel_s5w.wasm (1,440 molecules in memory, 558 pages): src_s5w/00_memory.wat, src_s5/99_water5.wat with
// its two tables, and src_s5w/9c_walk5.wat. The second and third paths are W2's two older modules (the plants').
// W0 is the referee's (cargo test --release -p holon-kernel-ref --test kernel5w_ref) and is read before this file.
// W1 bits, W2 nothing moved, W3 the same bits at any address, W4 an excursion leaves no trace, W5 the counts
// close, W6 the seam and rest, W7 the bank, the placements and the refusals and W9 the regime run here.
// W10 is staked; --no-cost leaves it unread (the plants, and CI).
// A fresh module instance before every script. A script that traps is read no further and W1 is red.
// The scripts' programs are written here from Amendment 26 item 11 and read against each pinned ops_fnv.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const paths = args.filter((a) => !a.startsWith('--'));
const NO_COST = args.includes('--no-cost');
const readJson = (name) => (existsSync(join(here, name)) ? JSON.parse(readFileSync(join(here, name), 'utf8')) : null);
const pins = readJson('pins5w.json'), pins5m = readJson('pins5m.json'), pins5 = readJson('pins5.json'), pins5b = readJson('pins5b.json');

const GATES = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W9', 'W10'].filter((g) => !(g === 'W10' && NO_COST));
const NAMES = { W1: 'bits', W2: 'nothing moved', W3: 'the same bits at any address', W4: 'an excursion leaves no trace',
                W5: 'the counts close', W6: 'the seam, and rest', W7: 'the bank, the placements and the refusals',
                W9: 'regime', W10: 'cost' };
const fails = {};
const fail = (g, msg) => { (fails[g] ??= []).push(msg); };
const reads = {};
const read = (g, msg) => { (reads[g] ??= []).push(msg); };

// ---- helpers (gate5m.mjs's) -----------------------------------------------------------------------
const u64 = (v) => BigInt.asUintN(64, BigInt(v));
const i64 = (v) => BigInt.asIntN(64, BigInt(v));
const hex64 = (v) => '0x' + u64(v).toString(16).padStart(16, '0');
const f64bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); return d.getBigUint64(0); };
const f64hex = (x) => hex64(f64bits(x));
const unhex = (h) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt(h)); return d.getFloat64(0); };
const lc = (s) => String(s).toLowerCase();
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
const med = (v) => { const q = [...v].sort((a, b) => a - b); return q.length % 2 ? q[(q.length - 1) / 2] : (q[q.length / 2 - 1] + q[q.length / 2]) / 2; };
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

// ---- the contract's constants (SPEC_S5 sections 1 to 3; Amendment 26 items 1, 2, 7 and 11) ---------
const CONST5 = 0x1E60000, LEDGER = 0x10000, HEADER_END = 968;
const LEDGER_COUNT = 60, STEPS5 = 672, CLOSES5 = 680, FCX = 696, EXT5 = 888, WALK5 = 932;
const RC = 6.0, OH = 0.9572, R_MOL = RC + (2.0 * OH);
const ROW = 320, GEN_ROWS = 1296, FRAMES_MESH = 512;
const W_BASES = { HEAD0: 0, LEDGER: 0x10000, CONST5: 0x1E60000, SPECIES5: 0x1E60040, TERM5: 0x1E600C0, SCENE0: 0x1E61000,
  SCENE1: 0x1E66000, MOLTYPE5: 0x1E8F900, R5: 0x1E90000, V5: 0x1EAA000, F5: 0x1EC4000, RELV5: 0x1EDE000, VB5: 0x1EF8000,
  MOL5: 0x1F12000, ELEM5: 0x1F1E000, CAND5: 0x1F21000, ORDER5: 0x1F32000, ROW5: 0x1F34000, DEG5: 0x1F35000,
  MTYPE5: 0x1F37000, SCR5: 0x1F39000, MARKS5: 0x1F3A000, WALK5: 0x1F84000, GEN5: 0x1F86000, NEXT5: 0x1FEC000,
  BANK5: 0x205D000 };
// the walk module's regions above S5's pages, by Amendment 26 item 1's sizes at 1,440 molecules and 324 cells
const W_SIZES = { R5: 103680, V5: 103680, F5: 103680, RELV5: 103680, VB5: 103680, MOL5: 46080, ELEM5: 10368, CAND5: 69120,
  ORDER5: 5760, ROW5: 120, DEG5: 5760, MTYPE5: 5760, SCR5: 144, MARKS5: 302848, WALK5: 8192, GEN5: ROW * GEN_ROWS,
  NEXT5: ROW * 1440, BANK5: 10288 * 256 };
const W_GLOBALS = { N_MAX: 1440, SITE_BYTES: 103680, MOL_BYTES: 46080, CELLS_MAX: 324, ELEM_BYTES: 10368, CAND_BYTES: 69120,
  IDX_BYTES: 5760, MARK_BYTES: 302848 };
const W = { file: 'kernel_s5w.wasm', path: resolve(paths[0] ?? join(here, 'kernel_s5w.wasm')), PAGES: 558, MEM_END: 0x22E0000, B: W_BASES, pageReads: 0 };
// W2: the two older modules as committed, and the four texts S5M_RESULTS.md was read on (commit b807a1cb)
const OLDER = [
  { file: 'kernel_s5.wasm', path: resolve(paths[1] ?? join(here, 'kernel_s5.wasm')), sha: 'aa11f17690de17d019ddaebc31c1739ad75751a313556f96674eed7830aa1e55' },
  { file: 'kernel_s5m.wasm', path: resolve(paths[2] ?? join(here, 'kernel_s5m.wasm')), sha: '115ccdf0dee7a1a0d64a13d37843a6999ece8bf6c6777730e2fa78298f9080af' },
  { file: 'src_s5/99_water5.wat', path: join(here, 'src_s5', '99_water5.wat'), sha: 'be928f085e9eb8387372c99075a9be04dab1ee024d8c0c988e40f25eb9dddf2f' },
  { file: 'src_s5/9a_table5.wat', path: join(here, 'src_s5', '9a_table5.wat'), sha: 'f23e377f3d88626a78fa77cc0318eb8f8f5d84004b11e374c21eefb2a8387609' },
  { file: 'src_s5/9b_table5b.wat', path: join(here, 'src_s5', '9b_table5b.wat'), sha: '1a8897d2aa749ed3e5ee3174292dc73c17305d47e6289e18d921c290b81fad8e' },
  { file: 'src_s5m/00_memory.wat', path: join(here, 'src_s5m', '00_memory.wat'), sha: '5ca6b306dd766bc43e11858933c3d67a39b04550fc88337ec026fa9cf5ba3cc7' },
];

function bail(msg) {
  console.log(`W9 regime: FAIL (${msg})`);
  for (const g of GATES) if (g !== 'W9') console.log(`${g} ${NAMES[g]}: FAIL (not run: ${msg})`);
  console.log(`S5w kernel gates: 0/${GATES.length}`);
  process.exit(1);
}
if (!pins || !pins5m || !pins5 || !pins5b) bail(`${!pins ? 'pins5w.json' : !pins5m ? 'pins5m.json' : !pins5 ? 'pins5.json' : 'pins5b.json'} absent`);

// ---- the module: instantiate with an EMPTY import object ----------------------------------------
const REQUIRED = ['memory', 'm_boot', 'm_init_m', 'm_set_frame', 'm_frame', 'm_advance', 'm_e_kin', 'm_e_pot', 'm_work', 'm_side',
  'm_n', 'm_live', 'm_refusals', 'm_across', 'm_fine', 'm_skip', 'm_transitions', 'm_state_digest', 'm_marks_digest', 'm_drain',
  'm_set_rule', 'm_set_guard', 'm_ground', 'm_walk_begin', 'm_walk_look', 'm_walk_away', 'm_walk_place', 'm_walk_cap',
  'm_walk_count', 'm_walk_digest', 'm_walk_bank', 'm_walk_bank_digest', 'm_walk_touched', 'm_walk_span', 'm_walk_addr',
  'm_walk_legs', 'm_walk_work', 'm_walk_ground', 'm_walk_cz', 'm_walk_refusals', 'm_walk_why'];
if (!existsSync(W.path)) bail(`${W.file} absent`);
W.bytes = readFileSync(W.path);
try {
  W.module = new WebAssembly.Module(W.bytes);
  new WebAssembly.Instance(W.module, {});
} catch (e) { bail(`${W.file}: instantiate with empty imports: ${e.message}`); }
{
  const missing = REQUIRED.filter((n) => !WebAssembly.Module.exports(W.module).some((e) => e.name === n));
  if (missing.length) bail(`${W.file}: missing exports: ${missing.join(', ')}`);
}
W.importCount = WebAssembly.Module.imports(W.module).length;
function pages(X, script, when) {
  const p = X.memory.buffer.byteLength / 65536;
  W.pageReads++;
  if (p !== W.PAGES) fail('W9', `${W.file}: ${script} ${when}: memory ${p} pages, want ${W.PAGES}`);
}
function fresh(script) {
  const X = new WebAssembly.Instance(W.module, {}).exports;
  pages(X, script, 'before');
  return { X, d: new DataView(X.memory.buffer), mem: X.memory.buffer, w32: new Uint32Array(X.memory.buffer), B: W.B };
}
const i32 = (d, a) => d.getInt32(a, true);
const f64 = (d, a) => d.getFloat64(a, true);
const ledgerCount = (d) => i32(d, LEDGER_COUNT);
const ledgerBytes = (s) => new Uint8Array(s.mem, LEDGER, 32 * ledgerCount(s.d));
const fnv1 = BigInt(pins5.const5.fnv1);

// ---- the addresses and the scripts' programs (Amendment 26 item 11) -------------------------------
const P25 = 3n ** 25n, P26 = 3n ** 26n;
const A0 = [4n, 4n, 0n], A1 = [13n, 4n, 0n], A0z = [4n, 4n, 1n], A4 = [4n + (9n * (2n ** 32n)), 4n, 0n];
const A2 = [P25 + 4n, P25 + 4n, 423644304721n], A3 = [P26 - 5n, P26 - 5n, P25 - 1n], A3w = [P26 - 14n, P26 - 5n, P25 - 1n];
const E0 = [8n, 4n, 0n], E2 = [P25 - 1n, 4n, 0n];
const plus = (a, dv) => [a[0] + BigInt(dv[0]), a[1] + BigInt(dv[1]), a[2] + BigInt(dv[2])];
const A0p3 = plus(A0, [3, 0, 0]), A2p3 = plus(A2, [3, 0, 0]);
const SCRIPTS = [
  ...[A0, A1, A2, A3].map((a) => ({ kind: 'home', a })),
  ...[A0, A2, A3w].map((a) => ({ kind: 'walk', a })),
  ...[A0, A2].map((a) => ({ kind: 'cross', a })),
  ...[[A0, A1], [A0, A0z], [A0, A4], [A0, A3], [A3, A0], [A0, A0p3], [A2, A2p3]].map(([a, b]) => ({ kind: 'hop', a, b })),
  ...[A0, A3].map((a) => ({ kind: 'stay', a })),
  ...[E0, E2].map((a) => ({ kind: 'edge', a })),
];
const at = (x) => x.map(String).join(',');
const nameOf = (sc) => `${sc.kind}(${at(sc.a)}${sc.b ? ';' + at(sc.b) : ''})`;
for (const sc of SCRIPTS) sc.name = nameOf(sc);
// a script's calls after its beginning: ['L', u, v] a look, ['F'] a frame, ['A'] away, ['P', address] a placement,
// ['C'] the counts
function program(sc) {
  const p = [], { kind, a, b } = sc;
  const frames = (k) => { for (let i = 0; i < k; i++) p.push(['F']); };
  if (kind === 'home') { p.push(['L', 512, 512]); frames(64); p.push(['C']); }
  if (kind === 'walk') {
    let was = 0;
    for (let h = 1; h <= 512; h++) {
      const u = 512 + (6 * (h - 1)), q = Math.floor(u / 1024);
      if (q > was) { was = q; p.push(['P', plus(a, [q, 0, 0])]); }
      p.push(['L', u % 1024, 512], ['F']);
    }
    p.push(['C']);
  }
  if (kind === 'cross') {
    let ax = 0, ay = 0;
    for (let h = 1; h <= 64; h++) {
      const u = 928 + (12 * (h - 1)), v = 784 + (12 * (h - 1));
      if (Math.floor(u / 1024) > ax) { ax = Math.floor(u / 1024); p.push(['P', plus(a, [ax, ay, 0])]); }
      if (Math.floor(v / 1024) > ay) { ay = Math.floor(v / 1024); p.push(['P', plus(a, [ax, ay, 0])]); }
      p.push(['L', u % 1024, v % 1024], ['F']);
    }
    p.push(['C']);
  }
  if (kind === 'hop' || kind === 'stay') {
    const there = kind === 'hop' ? b : a;
    p.push(['L', 512, 512]); frames(24);
    p.push(['A'], ['F'], ['P', there]);
    if (kind === 'hop') p.push(['L', 512, 512]);
    frames(16);
    p.push(['A'], ['F'], ['P', a], ['L', 512, 512]); frames(24);
    p.push(['C']);
  }
  if (kind === 'edge') {
    p.push(['L', 942, 512], ['C']);
    for (let h = 1; h <= 128; h++) { p.push(['F']); if (h % 8 === 0) p.push(['C']); }
  }
  return p;
}
const opsText = (ops) => ops.map((o) => (o[0] === 'L' ? `L${o[1]},${o[2]}` : o[0] === 'P' ? `P${at(o[1])}` : o[0])).join(';');

// ---- the gate's own reading of the generated form (W6), from memory -------------------------------
// the record's rows by column: the rows whose home is in column c, in the record's order
function genColumns(gen) {
  const gd = new DataView(gen.buffer), cols = Array.from({ length: 81 }, () => []);
  for (let q = 0; q < GEN_ROWS; q++) {
    const grp = gd.getInt32((ROW * q) + 296, true), cell = gd.getInt32((ROW * q) + 304, true);
    cols[(grp >= 0 ? grp : cell) % 81].push(q);
  }
  return cols;
}
// the window's columns that are not their generated form (Amendment 26 item 7): the count, each k-th molecule's
// R5, V5 and RELV5 by bits, its grp, its cell, and its dwell advanced from the record's close
function notGenerated(s, G) {
  const { X, d, B, w32 } = s, n = X.m_n();
  const closes = d.getBigInt64(CLOSES5, true);
  const cols = Array.from({ length: 81 }, () => []);
  for (let m = 0; m < n; m++) {
    const grp = i32(d, B.MOL5 + (32 * m) + 8), cell = i32(d, B.MOL5 + (32 * m) + 16);
    cols[(grp >= 0 ? grp : cell) % 81].push(m);
  }
  let k = 0;
  for (let c = 0; c < 81; c++) {
    let same = cols[c].length === G.cols[c].length;
    for (let j = 0; same && j < cols[c].length; j++) {
      const m = cols[c][j], q = G.cols[c][j], mp = B.MOL5 + (32 * m);
      for (const [base, off] of [[B.R5, 0], [B.V5, 72], [B.RELV5, 144]]) {
        const a0 = (base + (72 * m)) >> 2, g0 = ((ROW * q) + off) >> 2;
        for (let b = 0; same && b < 18; b++) if (w32[a0 + b] !== G.w32[g0 + b]) same = false;
      }
      if (!same) break;
      if (i32(d, mp + 8) !== G.d.getInt32((ROW * q) + 296, true) || i32(d, mp + 16) !== G.d.getInt32((ROW * q) + 304, true)) same = false;
      else {
        const want = BigInt(G.d.getInt32((ROW * q) + 308, true)) + (closes - G.closes);
        if (BigInt(i32(d, mp + 20)) !== (want > 255n ? 255n : want)) same = false;
      }
    }
    if (!same) k++;
  }
  return k;
}

// ---- a script on the fold ---------------------------------------------------------------------------
const FIELDS = pins.frame_fields;
const WANT_FIELDS = ['state', 'walk', 'marks', 'work', 'ground_x', 'ground_y', 'ground_z', 'e_kin', 'e_pot', 'n', 'live', 'fine',
  'skip', 'transitions', 'refusals', 'across', 'span_x', 'span_y', 'touched', 'rows', 'rows_fnv'];
if (JSON.stringify(FIELDS) !== JSON.stringify(WANT_FIELDS)) bail('pins5w.json: frame_fields are not Amendment 26 item 12\'s');
const IX = Object.fromEntries(FIELDS.map((f, i) => [f, i]));
const COUNTERS = ['fine', 'skip', 'transitions', 'refusals', 'across'];
const pinOf = Object.fromEntries(pins.scripts.map((p) => [p.name, p]));
if (pins.scripts.length !== SCRIPTS.length || SCRIPTS.some((sc, k) => pins.scripts[k].name !== sc.name)) {
  fail('W1', `pins5w.json holds ${pins.scripts.length} scripts (${pins.scripts.map((p) => p.name).join(' ')}), not item 11's ${SCRIPTS.length} in its order`);
}
let callsBits = 0, countWords = 0, frameReads = 0, touchedReads = 0;
const begin = (X, a) => {
  X.m_boot();
  const init = X.m_init_m(6, i64(fnv1));
  if (init !== 1) throw new Error(`m_init_m(6, fnv1) returns ${init}`);
  X.m_set_rule(3);
  X.m_set_guard(X.m_side() / 9.0);
  return X.m_walk_begin(a[0], a[1], a[2]);
};
const addrOf = (X) => [0, 1, 2].map((c) => X.m_walk_addr(c).toString());
// every m_walk_count(L, j, w) in the order L, j, w: 27 levels of whole numbers
function readCounts(X) {
  const levels = [];
  for (let L = 1; L <= 27; L++) {
    const nj = L === 1 ? 36 : L === 27 ? 1 : 27, row = [];
    for (let j = 0; j < nj; j++) {
      const lo = u64(X.m_walk_count(L, j, 0)), hi = u64(X.m_walk_count(L, j, 1));
      row.push((hi << 64n) | lo);
      countWords += 2;
    }
    levels.push(row);
  }
  return levels;
}
const levelsText = (levels) => levels.map((row) => (row.every((v) => v === row[0]) ? [row[0].toString()] : row.map(String)));
function runFold(sc) {
  const name = sc.name, pin = pinOf[name];
  const s = fresh(name), { X, d } = s;
  const ops = program(sc);
  const run = { name, sc, ops_fnv: fnvHex(Buffer.from(opsText(ops), 'utf8')), frames: [], places: [], counts: [], diff: null, calls: 0,
    spanMost: [0.0, 0.0], touchedMost: 0, bankMost: 0, touchedOff: null, halted: null };
  const part = (what, got, want) => { if (run.diff === null && lc(got) !== lc(want)) run.diff = `${what}: the kernel ${got}, the pin ${want}`; };
  if (!pin) { run.diff = 'pins5w.json holds no such script'; return run; }
  part('the gate\'s own program against ops_fnv', run.ops_fnv, pin.ops_fnv);
  const beginRet = begin(X, sc.a);
  run.calls += 5;
  run.begin = { ret: beginRet, addr: addrOf(X) };
  part('m_walk_begin', beginRet, pin.begin.ret);
  part('the address after m_walk_begin', run.begin.addr.join(','), pin.begin.addr.join(','));
  if (beginRet !== 1) { run.halted = `m_walk_begin returns ${beginRet} (why ${X.m_walk_why()})`; return run; }
  const side = X.m_side(), E = side / 9.0, cz = X.m_walk_cz(), half = side / 12.0;
  run.E = E; run.side = side;
  part('m_side', f64hex(side), pins.side); part('E', f64hex(E), pins.e); part('m_walk_cz', f64hex(cz), pins.cz);
  if (f64(d, EXT5) !== OH) fail('W6', `${name}: ext5 reads ${f64(d, EXT5)}, not water's OH ${OH}: R_MOL is not ${R_MOL}`);
  // the generator's record as it stands in memory, for the gate's own reading of the generated form
  const genBuf = new Uint8Array(s.mem.slice(W.B.GEN5, W.B.GEN5 + (ROW * GEN_ROWS)));
  const G = { d: new DataView(genBuf.buffer), w32: new Uint32Array(genBuf.buffer), cols: genColumns(genBuf), closes: d.getBigInt64(CLOSES5, true) };
  run.genCloses = Number(G.closes);
  run.counters0 = [Number(X.m_fine()), Number(X.m_skip()), Number(X.m_transitions()), X.m_refusals(), X.m_across()];
  const looks = fnvNew();
  let looksN = 0;
  for (const op of ops) {
    try {
      if (op[0] === 'L') {
        const r = X.m_walk_look((op[1] / 1024.0) * E, (op[2] / 1024.0) * E, cz, half);
        run.calls++;
        if (r !== 0) { part(`look ${looksN + 1}`, r, 0); run.halted = `look ${looksN + 1} at (${op[1]}, ${op[2]}) returns ${r} (why ${X.m_walk_why()})`; break; }
        fnvFeed(looks, new Uint8Array(s.mem, FCX, 32));
        looksN++;
      } else if (op[0] === 'A') {
        const r = X.m_walk_away();
        run.calls++;
        if (r !== 0) { part('m_walk_away', r, 0); run.halted = `m_walk_away returns ${r}`; break; }
      } else if (op[0] === 'F') {
        X.m_frame(1);
        run.calls++;
        const rows = ledgerCount(d), rowsFnv = fnvHex(ledgerBytes(s));
        const rec = [hex64(X.m_state_digest()), hex64(X.m_walk_digest()), hex64(X.m_marks_digest()), f64hex(X.m_work()),
          f64hex(X.m_ground(0)), f64hex(X.m_ground(1)), f64hex(X.m_ground(2)), f64hex(X.m_e_kin()), f64hex(X.m_e_pot()),
          X.m_n(), X.m_live(), Number(X.m_fine()), Number(X.m_skip()), Number(X.m_transitions()), X.m_refusals(), X.m_across(),
          f64hex(X.m_walk_span(0)), f64hex(X.m_walk_span(1)), X.m_walk_touched(), rows, rowsFnv];
        const h = run.frames.length + 1;
        // W6, the gate's own: the columns not their generated form, read from memory beside m_walk_touched
        const own = notGenerated(s, G);
        touchedReads++;
        if (own !== rec[IX.touched] && run.touchedOff === null) run.touchedOff = `after frame ${h} m_walk_touched reads ${rec[IX.touched]} and the gate's own comparison with the record finds ${own} columns not generated`;
        run.bankMost = Math.max(run.bankMost, X.m_walk_bank());
        const drained = X.m_drain();
        if (drained !== rows || ledgerCount(d) !== 0) part(`frame ${h}: m_drain`, `${drained} with ledger_count ${ledgerCount(d)} after`, `${rows} with 0 after`);
        const pf = pin.frames[h - 1];
        if (!pf) part(`frame ${h}`, 'taken', 'no such frame');
        else for (let i = 0; i < FIELDS.length; i++) part(`frame ${h} ${FIELDS[i]}`, rec[i], pf[i]);
        run.frames.push(rec);
        run.spanMost = [Math.max(run.spanMost[0], unhex(rec[IX.span_x])), Math.max(run.spanMost[1], unhex(rec[IX.span_y]))];
        run.touchedMost = Math.max(run.touchedMost, rec[IX.touched]);
        frameReads++;
      } else if (op[0] === 'P') {
        const touchedBefore = X.m_walk_touched();
        const ret = X.m_walk_place(op[1][0], op[1][1], op[1][2]);
        run.calls++;
        const rec = { before: run.frames.length + 1, ret, n: X.m_n(), bank: X.m_walk_bank(), bank_digest: hex64(X.m_walk_bank_digest()),
          touched: X.m_walk_touched(), walk: hex64(X.m_walk_digest()), legs: X.m_walk_legs(), work: f64hex(X.m_walk_work()),
          ground: [0, 1, 2].map((c) => f64hex(X.m_walk_ground(c))), addr: addrOf(X) };
        const k = run.places.length, pp = pin.places[k];
        if (!pp) part(`placement ${k + 1}`, 'made', 'no such placement');
        else {
          for (const f of ['before', 'ret', 'n', 'bank', 'bank_digest', 'touched', 'walk', 'legs', 'work']) part(`placement ${k + 1} (before frame ${rec.before}) ${f}`, rec[f], pp[f]);
          part(`placement ${k + 1} ground`, rec.ground.join(','), pp.ground.join(','));
          part(`placement ${k + 1} addr`, rec.addr.join(','), pp.addr.join(','));
        }
        rec.touchedBefore = touchedBefore;
        rec.ePot = X.m_e_pot();
        run.places.push(rec);
        run.bankMost = Math.max(run.bankMost, rec.bank);
        if (ret < 0) { run.halted = `the placement before frame ${rec.before} returns ${ret} (why ${X.m_walk_why()})`; break; }
      } else {
        const levels = readCounts(X);
        const rec = { after: run.frames.length, addr: addrOf(X), levels };
        const k = run.counts.length, pc = pin.counts[k];
        if (!pc) part(`counts read ${k + 1}`, 'taken', 'no such read');
        else {
          part(`counts read ${k + 1} after`, rec.after, pc.after);
          part(`counts read ${k + 1} addr`, rec.addr.join(','), pc.addr.join(','));
          const lt = levelsText(levels);
          for (let L = 1; L <= 27; L++) part(`counts read ${k + 1} (after frame ${rec.after}) level ${L}`, lt[L - 1].join(','), pc.levels[L - 1].join(','));
        }
        run.counts.push(rec);
      }
    } catch (e) {
      if (!(e instanceof WebAssembly.RuntimeError)) throw e;
      run.halted = `${op[0] === 'F' ? `frame ${run.frames.length + 1}` : op[0] === 'P' ? `the placement before frame ${run.frames.length + 1}` : `a ${op[0]} call`} traps: ${e.message}`;
      break;
    }
  }
  run.looks_n = looksN; run.looks_fnv = fnvHexOf(looks);
  if (!run.halted) {
    part('looks_n', looksN, pin.looks_n); part('looks_fnv', run.looks_fnv, pin.looks_fnv);
    part('frames', run.frames.length, pin.frames.length); part('placements', run.places.length, pin.places.length);
    part('counts reads', run.counts.length, pin.counts.length);
  }
  pages(X, name, 'after');
  return run;
}

// ---- refuse (Amendment 26 item 11) -------------------------------------------------------------------
function refuseRun() {
  const s = fresh('refuse'), { X } = s;
  const out = [];
  const rec = (ret) => out.push([Number(ret), X.m_walk_why(), X.m_walk_refusals(), hex64(X.m_walk_digest())]);
  X.m_boot(); rec(0);
  rec(X.m_walk_begin(...A0));
  rec(X.m_init_m(6, i64(fnv1)));
  rec(X.m_walk_begin(...A0));
  rec(X.m_set_rule(3));
  rec(X.m_walk_begin(...A0));
  const side = X.m_side(), E = side / 9.0, half = side / 12.0;
  rec(X.m_set_guard(side / 9.0));
  for (const a of [[3n, 4n, 0n], [P26 - 4n, 4n, 0n], [4n, 4n, P25], [4n, 4n, -1n]]) rec(X.m_walk_begin(...a));
  rec(X.m_walk_place(...A0));
  rec(X.m_walk_look(0.5 * E, 0.5 * E, 0.0, half));
  rec(X.m_walk_away());
  rec(X.m_walk_count(2, 0, 0));
  rec(X.m_walk_cap(8));
  rec(X.m_walk_begin(...A0));
  let cz = X.m_walk_cz();
  rec(X.m_walk_begin(...A0));
  rec(X.m_walk_place(3n, 4n, 0n));
  for (const [ox, hf] of [[E, half], [-1.0e-9, half], [0.5 * E, 1.0000001 * half], [NaN, half]]) rec(X.m_walk_look(ox, 0.5 * E, cz, hf));
  for (const [l, j, w] of [[0, 0, 0], [1, 36, 0], [2, 27, 0], [27, 1, 0], [28, 0, 0], [2, 0, 2]]) rec(X.m_walk_count(l, j, w));
  for (const k of [0, 257]) rec(X.m_walk_cap(k));
  rec(X.m_walk_look(0.5 * E, 0.5 * E, cz, half));
  for (let k = 0; k < 4; k++) { const r = X.m_frame(1); X.m_drain(); rec(r); }
  rec(X.m_walk_place(...A1));
  rec(X.m_walk_place(...A0));
  X.m_advance(1); rec(0);
  rec(X.m_walk_place(...A0));
  // on the same module, the beginning of every other script
  X.m_boot(); rec(0);
  rec(X.m_init_m(6, i64(fnv1)));
  rec(X.m_set_rule(3));
  rec(X.m_set_guard(X.m_side() / 9.0));
  rec(X.m_walk_begin(...A0));
  cz = X.m_walk_cz();
  rec(X.m_walk_cap(1));
  rec(X.m_walk_look(0.5 * E, 0.5 * E, cz, half));
  for (let k = 0; k < 24; k++) { const r = X.m_frame(1); X.m_drain(); rec(r); }
  rec(X.m_walk_away());
  { const r = X.m_frame(1); X.m_drain(); rec(r); }
  rec(X.m_walk_place(...A1));
  rec(X.m_walk_cap(256));
  rec(X.m_walk_place(...A1));
  pages(X, 'refuse', 'after');
  return out;
}
// item 11's returns, codes and refusals, counted by hand: [return or null for a frame's mark count, why, refusals,
// refused]
function refuseByHand() {
  const v = [];
  let n = 0, why = 0;
  const ok = (ret) => v.push([ret, why, n, false]);
  const no = (ret, code) => { n++; why = code; v.push([ret, code, n, true]); };
  ok(0);                                   // m_boot
  no(-1, 1); ok(1);                        // m_walk_begin before a scene; m_init_m
  no(-1, 1); ok(0);                        // before the rule; m_set_rule(3)
  no(-1, 1); ok(0);                        // before the guard; m_set_guard
  for (let k = 0; k < 4; k++) no(-1, 3);   // four addresses outside the interior
  no(-1, 1); no(-1, 1); no(-1, 1);         // m_walk_place, m_walk_look, m_walk_away with no walk
  no(0, 1); no(-1, 1);                     // m_walk_count, m_walk_cap with no walk
  ok(1); no(-1, 1);                        // m_walk_begin(A0); a second beginning
  no(-1, 3);                               // m_walk_place(3, 4, 0)
  for (let k = 0; k < 4; k++) no(-1, 8);   // four looks out of range
  for (let k = 0; k < 6; k++) no(0, 9);    // six counts out of range
  no(-1, 9); no(-1, 9);                    // m_walk_cap(0), m_walk_cap(257)
  ok(0);                                   // a look at (512, 512)
  for (let k = 0; k < 4; k++) ok(null);    // 4 frames
  no(-1, 4); ok(0);                        // m_walk_place(A1) with matter in play; m_walk_place(A0), no column
  ok(0); no(-1, 2);                        // m_advance(1); m_walk_place(A0) inside a frame
  const first = n;
  ok(0); ok(1); ok(0); ok(0); ok(1);       // m_boot; m_init_m; m_set_rule; m_set_guard; m_walk_begin(A0)
  ok(0); ok(0);                            // m_walk_cap(1); a look
  for (let k = 0; k < 24; k++) ok(null);   // 24 frames
  ok(0); ok(null);                         // m_walk_away; a frame
  no(-1, 5); ok(0); ok(81);                // m_walk_place(A1) over the cap; m_walk_cap(256); m_walk_place(A1)
  return { v, first, last: n };
}

// ---- mesh6(1) with no walk begun (gate W1), as gate5m.mjs runs it on the mesh module -----------------
function meshReprint() {
  const name = 'mesh6(1) with no walk begun';
  const s = fresh(name), { X, d, B } = s;
  X.m_boot();
  if (X.m_init_m(6, i64(fnv1)) !== 1) throw new Error('m_init_m(6, fnv1) refused');
  X.m_set_rule(3);
  const side = X.m_side(), n = X.m_n();
  X.m_set_guard(side / 9.0);
  const s1 = side / 3.0;
  let cz = 0.0;
  for (let i = 0; i < n; i++) cz = cz + f64(d, B.R5 + (72 * i) + 16);
  cz = cz / n;
  X.m_set_frame(1.5 * s1, 1.5 * s1, cz, 0.25 * s1);
  const w = pins5m.mesh6[0].frames;
  let diff = null, frames = 0;
  for (let h = 1; h <= FRAMES_MESH; h++) {
    X.m_frame(1);
    const rows = ledgerCount(d), fnv = fnvHex(ledgerBytes(s));
    X.m_drain();
    const got = { state: hex64(X.m_state_digest()), rows, fnv, work: f64hex(X.m_work()), gx: f64hex(X.m_ground(0)),
      gy: f64hex(X.m_ground(1)), gz: f64hex(X.m_ground(2)) };
    for (const k of Object.keys(got)) if (diff === null && lc(got[k]) !== lc(w[k][h - 1])) diff = `frame ${h} ${k}: the walk module ${got[k]}, pins5m.json ${w[k][h - 1]}`;
    frames++;
  }
  // Amendment 26 item 10: with no walk begun each reading but m_walk_digest, m_walk_refusals and m_walk_why is 0
  const before = [hex64(X.m_state_digest()), hex64(X.m_walk_digest())];
  const zeros = [X.m_walk_bank(), X.m_walk_bank_digest(), X.m_walk_touched(), X.m_walk_span(0), X.m_walk_span(1), X.m_walk_addr(0),
    X.m_walk_addr(1), X.m_walk_addr(2), X.m_walk_legs(), X.m_walk_work(), X.m_walk_ground(0), X.m_walk_ground(1), X.m_walk_ground(2),
    X.m_walk_cz(), X.m_walk_refusals(), X.m_walk_why(), i32(d, WALK5)];
  const after = [hex64(X.m_state_digest()), hex64(X.m_walk_digest())];
  const nonzero = zeros.filter((z) => !(Number(z) === 0)).length;
  pages(X, name, 'after');
  return { diff, frames, nonzero, readings: zeros.length, held: before.join() === after.join() };
}

// ---- the runs -------------------------------------------------------------------------------------
const got = {}, ms = {};
for (const sc of SCRIPTS) {
  const t0 = performance.now();
  try { got[sc.name] = runFold(sc); } catch (e) { got[sc.name] = null; fail('W1', `${sc.name}: ${e.message}`); }
  ms[sc.name] = performance.now() - t0;
}
let refuse = null, mesh = null;
{
  const t0 = performance.now();
  try { refuse = refuseRun(); } catch (e) { fail('W1', `refuse traps: ${e.message}`); fail('W7', `refuse traps: ${e.message}`); }
  ms.refuse = performance.now() - t0;
  const t1 = performance.now();
  try { mesh = meshReprint(); } catch (e) { fail('W1', `mesh6(1) with no walk begun: ${e.message}`); }
  ms['mesh6(1)'] = performance.now() - t1;
}
const runs = SCRIPTS.map((sc) => got[sc.name]).filter((r) => r);
const whole = runs.filter((r) => !r.halted);

// ---- W1: bits -------------------------------------------------------------------------------------
{
  for (const r of runs) {
    if (r.halted) fail('W1', `${r.name}: ${r.halted}`);
    if (r.diff) fail('W1', `${r.name}: ${r.diff}`);
    callsBits += r.calls;
  }
  let refCalls = 0;
  if (refuse) {
    if (refuse.length !== pins.refuse.length) fail('W1', `refuse: ${refuse.length} calls, the pins hold ${pins.refuse.length}`);
    for (let k = 0; k < Math.min(refuse.length, pins.refuse.length); k++) {
      const a = refuse[k], b = pins.refuse[k];
      if (a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2] || lc(a[3]) !== lc(b[3])) { fail('W1', `refuse: call ${k + 1} reads (${a.join(', ')}), the pin (${b.join(', ')})`); break; }
      refCalls++;
    }
  }
  if (mesh) {
    if (mesh.diff) fail('W1', `with no walk begun, mesh6(1): ${mesh.diff}`);
    if (mesh.nonzero) fail('W1', `with no walk begun ${mesh.nonzero} of the walk's ${mesh.readings} readings are not 0`);
    if (!mesh.held) fail('W1', 'with no walk begun the walk\'s readings changed the window');
  }
  if (!('W1' in fails)) {
    read('W1', `the walk module equals Mirror's pins after ${callsBits + refCalls} calls and ${countWords} words of counts: ${SCRIPTS.length} scripts (home at 4 addresses, walk at 3, cross at 2, hop at 7 pairs, stay at 2, edge at 2: ${frameReads} frames of 21 readings, ${runs.reduce((a, r) => a + r.places.length, 0)} placements, ${runs.reduce((a, r) => a + r.counts.length, 0)} reads of the counts) and refuse's ${refCalls} calls; each script's program, written here from item 11, has the pinned ops_fnv`);
    read('W1', `with no walk begun the walk module reprints pins5m.json's mesh6(1) over ${mesh.frames} frames (the state digest, the drained rows' count and FNV, m_work and the three m_ground), and the walk's ${mesh.readings} readings are 0 and change nothing`);
  }
}

// ---- W2: nothing moved ----------------------------------------------------------------------------
{
  const okFiles = [];
  for (const f of OLDER) {
    if (!existsSync(f.path)) { fail('W2', `${f.file} absent`); continue; }
    const h = sha256(readFileSync(f.path));
    if (h !== f.sha) fail('W2', `${f.file}: sha256 ${h}, not ${f.sha}`);
    else okFiles.push(f.file);
  }
  if (!('W2' in fails)) read('W2', `kernel_s5.wasm is ${OLDER[0].sha.slice(0, 8)}…${OLDER[0].sha.slice(-4)} and kernel_s5m.wasm ${OLDER[1].sha.slice(0, 8)}…${OLDER[1].sha.slice(-4)}, the committed bytes; ${okFiles.slice(2).join(', ')} are the bytes S5M_RESULTS.md was read on (commit b807a1cb)`);
}

// ---- W3: the same bits at any address ---------------------------------------------------------------
// a record: every frame's 21 readings (the five counters by their change over a frame) and every placement's
// return, m_n, bank count, m_walk_touched, window digest, legs, m_walk_work and the three m_walk_ground; not the
// address, the bank's digest or the counts' words
function frameForm(run, h) {
  const f = run.frames[h - 1];
  return f.map((v, i) => {
    const c = COUNTERS.indexOf(FIELDS[i]);
    return c < 0 ? v : v - (h > 1 ? run.frames[h - 2][i] : run.counters0[c]);
  });
}
const placeForm = (p) => [p.before, p.ret, p.n, p.bank, p.touched, p.walk, p.legs, p.work, ...p.ground];
function sameRecords(a, b) {
  if (a.frames.length !== b.frames.length) return `${a.frames.length} frames against ${b.frames.length}`;
  if (a.places.length !== b.places.length) return `${a.places.length} placements against ${b.places.length}`;
  for (let h = 1; h <= a.frames.length; h++) {
    const x = frameForm(a, h), y = frameForm(b, h);
    for (let i = 0; i < x.length; i++) if (lc(x[i]) !== lc(y[i])) return `frame ${h} ${FIELDS[i]}: ${x[i]} against ${y[i]}`;
  }
  const PF = ['before', 'ret', 'n', 'bank', 'touched', 'walk', 'legs', 'work', 'ground_x', 'ground_y', 'ground_z'];
  for (let k = 0; k < a.places.length; k++) {
    const x = placeForm(a.places[k]), y = placeForm(b.places[k]);
    for (let i = 0; i < x.length; i++) if (lc(x[i]) !== lc(y[i])) return `placement ${k + 1} ${PF[i]}: ${x[i]} against ${y[i]}`;
  }
  return null;
}
{
  const groups = [
    ['home', [A0, A1, A2, A3].map((a) => nameOf({ kind: 'home', a }))],
    ['walk', [A0, A2, A3w].map((a) => nameOf({ kind: 'walk', a }))],
    ['cross', [A0, A2].map((a) => nameOf({ kind: 'cross', a }))],
    ['hop to a far place', [[A0, A1], [A0, A0z], [A0, A4], [A0, A3], [A3, A0]].map(([a, b]) => nameOf({ kind: 'hop', a, b }))],
    ['hop by three stacks', [[A0, A0p3], [A2, A2p3]].map(([a, b]) => nameOf({ kind: 'hop', a, b }))],
    ['stay', [A0, A3].map((a) => nameOf({ kind: 'stay', a }))],
    ['edge', [E0, E2].map((a) => nameOf({ kind: 'edge', a }))],
  ];
  const lines = [];
  for (const [what, names] of groups) {
    const rs = names.map((nm) => got[nm]);
    if (rs.some((r) => !r || r.halted)) { fail('W3', `${what}: unread, ${names.filter((nm) => !got[nm] || got[nm].halted).join(', ')} did not run to its end`); continue; }
    for (let k = 1; k < rs.length; k++) {
      const dfr = sameRecords(rs[0], rs[k]);
      if (dfr) fail('W3', `${names[0]} and ${names[k]}: ${dfr}`);
    }
    lines.push(`${what} at ${names.length} (${rs[0].frames.length} frames${rs[0].places.length ? `, ${rs[0].places.length} placements` : ''})`);
  }
  if (!('W3' in fails)) read('W3', `the kernel's own records are equal by bits within each group: ${lines.join('; ')}; a record is every frame's 21 readings (m_fine, m_skip, m_transitions, m_refusals and m_across by their change over a frame) and every placement's return, m_n, bank count, m_walk_touched, window digest, legs, m_walk_work and m_walk_ground; the far corner is 1,578.6 m and 2,104.8 m from the origin`);
}

// ---- W4: an excursion leaves no trace ---------------------------------------------------------------
{
  const hop = got[nameOf({ kind: 'hop', a: A0, b: A1 })], stay = got[nameOf({ kind: 'stay', a: A0 })];
  if (!hop || !stay || hop.halted || stay.halted) fail('W4', 'unread: hop(A0, A1) or stay(A0) did not run to its end');
  else if (hop.places.length !== 2 || stay.places.length !== 2 || hop.frames.length !== 66 || stay.frames.length !== 66) fail('W4', `hop(A0, A1) holds ${hop.places.length} placements and ${hop.frames.length} frames, stay(A0) ${stay.places.length} and ${stay.frames.length}`);
  else {
    if (lc(hop.places[1].walk) !== lc(stay.places[1].walk)) fail('W4', `after the second placement the window's digest is ${hop.places[1].walk} in hop(A0, A1) and ${stay.places[1].walk} in stay(A0)`);
    let parted = null;
    for (let h = 43; h <= 66 && parted === null; h++) {
      const x = frameForm(hop, h), y = frameForm(stay, h);
      for (let i = 0; i < x.length && parted === null; i++) if (lc(x[i]) !== lc(y[i])) parted = `frame ${h} ${FIELDS[i]}: hop ${x[i]}, stay ${y[i]}`;
    }
    if (parted) fail('W4', parted);
    const ca = JSON.stringify(levelsText(hop.counts.at(-1).levels)), cb = JSON.stringify(levelsText(stay.counts.at(-1).levels));
    if (ca !== cb) fail('W4', 'the counts at the scripts\' ends differ');
    if (!('W4' in fails)) read('W4', `hop(A0, A1) and stay(A0): the window's digest after the second placement is ${hop.places[1].walk} in both; over the 24 frames that follow (43 to 66) every one of the 21 readings is equal by bits (the five counters by their change over a frame), and the 1,424 words of counts at the end are equal; the bank holds ${hop.places[1].bank} stacks after the hop and ${stay.places[1].bank} after the stay`);
  }
}

// ---- W5: the counts close -----------------------------------------------------------------------------
const G_OF = (L) => 16n * (3n ** BigInt((3 * L) - 4));   // G_L = 3888 * 27^(L - 3), L >= 3
{
  let readsN = 0, sums = 0, cubeBad = null, closeBad = null;
  // the focus's child index at level M, 2 <= M <= 26, within its ancestor at level M + 1
  const childOf = (F, M) => {
    const wxy = 3n ** BigInt(M - 1), wz = 3n ** BigInt(M - 2);
    return Number((((F[2] / wz) % 3n) * 9n) + (((F[1] / wxy) % 3n) * 3n) + ((F[0] / wxy) % 3n));
  };
  for (const r of whole) for (const c of r.counts) {
    readsN++;
    const F = c.addr.map(BigInt);
    for (let L = 1; L <= 26; L++) {
      const sum = c.levels[L - 1].reduce((a, v) => a + v, 0n);
      const parent = L === 26 ? c.levels[26][0] : c.levels[L][childOf(F, L + 1)];
      sums++;
      if (sum !== parent) closeBad ??= `${r.name}, the read after frame ${c.after}: the ${c.levels[L - 1].length} composites of level ${L} add to ${sum} and their parent at level ${L + 1} reads ${parent}`;
    }
    if (c.levels[26][0] !== G_OF(27)) cubeBad ??= `${r.name}, the read after frame ${c.after}: the cube reads ${c.levels[26][0]}, not 16·3^77 = ${G_OF(27)}`;
  }
  if (closeBad) fail('W5', closeBad);
  if (cubeBad) fail('W5', cubeBad);
  if (whole.length !== SCRIPTS.length) fail('W5', `${SCRIPTS.length - whole.length} scripts did not run to their end: their counts are unread`);
  // edge: the two composites on either side of the boundary the frame stands at
  const e0 = got[nameOf({ kind: 'edge', a: E0 })], e2 = got[nameOf({ kind: 'edge', a: E2 })];
  let edgeLine = null;
  if (!e0 || !e2 || e0.halted || e2.halted) fail('W5', 'edge(E0) or edge(E2) did not run to its end');
  else if (e0.counts.length !== 17 || e2.counts.length !== 17) fail('W5', `edge(E0) holds ${e0.counts.length} reads of the counts and edge(E2) ${e2.counts.length}, not 17`);
  else {
    const ks = [];
    for (let k = 0; k < 17; k++) {
      const a = e0.counts[k].levels[2], b = e2.counts[k].levels[25];
      const k0 = a[1] - G_OF(3), k2 = b[1] - G_OF(26);
      if (a[0] !== G_OF(3) - k0) fail('W5', `edge(E0), read ${k + 1}: the level-3 composites on either side of X = 9 read ${a[0]} and ${a[1]}, not G_3 − k and G_3 + k`);
      if (b[0] !== G_OF(26) - k2) fail('W5', `edge(E2), read ${k + 1}: the level-26 composites on either side of X = 3^25 read G_26 ${b[0] - G_OF(26)} and G_26 +${k2}, not G_26 − k and G_26 + k`);
      if (k0 !== k2) fail('W5', `read ${k + 1}: k is ${k0} at E0's level 3 and ${k2} at E2's level 26`);
      ks.push(k0);
    }
    if (!ks.some((k) => k !== 0n)) fail('W5', 'edge: no read has k ≠ 0: no molecule crossed the boundary');
    edgeLine = `edge: at the 17 reads (after 0, 8, …, 128 frames) the composite across the boundary reads G + k with k = ${ks.join(', ')}, and the focus's own G − k, at E0's level 3 on either side of X = 9 (G_3 = 3,888) and at E2's level 26 on either side of X = 3^25 (G_26 = 16·3^74) with the same k; k ≠ 0 at ${ks.filter((k) => k !== 0n).length} reads`;
  }
  if (!('W5' in fails)) {
    read('W5', `at ${readsN} reads of ${SCRIPTS.length} scripts, for each level 1 to 26 the children of the focus's ancestor, added here in whole numbers, are that ancestor's count (${sums} sums), and the cube reads 16·3^77 = ${G_OF(27)} at every read`);
    read('W5', edgeLine);
  }
}

// ---- W6: the seam, and rest -----------------------------------------------------------------------------
{
  const E = unhex(pins.e), bar = (9.0 * E) - R_MOL;
  let rMost = 0.0, spanMost = [0.0, 0.0], touchedMost = 0;
  for (const sc of SCRIPTS) {
    const pin = pinOf[sc.name], r = got[sc.name];
    if (!pin) continue;
    const rr = unhex(pin.ref.r);
    rMost = Math.max(rMost, rr);
    if (!(((2.0 * rr) + R_MOL) < (9.0 * E))) fail('W6', `${sc.name}: the referee's r is ${rr.toFixed(3)} Å: 2r + R_MOL = ${((2.0 * rr) + R_MOL).toFixed(3)} Å is not under 9E = ${(9.0 * E).toFixed(3)} Å`);
    if (pin.ref.rest_moved !== 0 || pin.ref.ret_neq !== 0) fail('W6', `${sc.name}: the referee reads ${pin.ref.rest_moved} sites at rest that moved and ${pin.ref.ret_neq} returned pairs unequal`);
    if (!r || r.halted) { fail('W6', `${sc.name}: unread, the script did not run to its end`); continue; }
    for (let h = 1; h <= r.frames.length; h++) for (const [k, f] of [[0, 'span_x'], [1, 'span_y']]) {
      const sp = unhex(r.frames[h - 1][IX[f]]);
      if (!((sp + R_MOL) < (9.0 * E))) fail('W6', `${sc.name}: after frame ${h} m_walk_span(${k}) is ${sp.toFixed(3)} Å: span + R_MOL is not under 9E`);
    }
    if (r.touchedOff) fail('W6', `${sc.name}: ${r.touchedOff}`);
    spanMost = [Math.max(spanMost[0], r.spanMost[0]), Math.max(spanMost[1], r.spanMost[1])];
    touchedMost = Math.max(touchedMost, r.touchedMost);
  }
  if (!('W6' in fails)) {
    read('W6', `the referee's r is at most ${rMost.toFixed(3)} Å over the ${SCRIPTS.length} scripts against the seam's bar (9E − R_MOL)/2 = ${(bar / 2.0).toFixed(3)} Å (E = ${E.toFixed(6)} Å, R_MOL = ${R_MOL.toFixed(4)} Å); the kernel's own span is at most ${spanMost[0].toFixed(3)} Å in x and ${spanMost[1].toFixed(3)} Å in y after ${frameReads} frames against 9E − R_MOL = ${bar.toFixed(3)} Å`);
    read('W6', `after each of ${touchedReads} frames the gate's own comparison of the window with the generator's record, read from memory, finds not generated exactly as many columns as m_walk_touched counts (at most ${touchedMost} of 81); the referee reads no site at rest that moved and no returned pair unequal in any script`);
  }
}

// ---- W7: the bank, the placements and the refusals ------------------------------------------------------
{
  const hand = refuseByHand();
  let refused = 0;
  if (refuse) {
    if (refuse.length !== hand.v.length) fail('W7', `refuse: ${refuse.length} calls, item 11 counts ${hand.v.length}`);
    for (let k = 0; k < Math.min(refuse.length, hand.v.length); k++) {
      const [ret, why, n, isRefused] = hand.v[k], a = refuse[k];
      if ((ret !== null && a[0] !== ret) || a[1] !== why || a[2] !== n) { fail('W7', `refuse: call ${k + 1} returns ${a[0]} with why ${a[1]} and ${a[2]} refusals; by hand ${ret === null ? 'a frame\'s count' : ret}, ${why}, ${n}`); break; }
      if (isRefused) {
        refused++;
        if (lc(a[3]) !== lc(refuse[k - 1][3])) { fail('W7', `refuse: the refused call ${k + 1} changed the window's digest`); break; }
      }
    }
  }
  const far = (sc) => { const dx = sc.b[0] - sc.a[0], dy = sc.b[1] - sc.a[1]; return (dx >= 9n || dx <= -9n || dy >= 9n || dy <= -9n || sc.b[2] !== sc.a[2]); };
  const want = (sc) => (sc.kind === 'walk' ? [9, 9, 9] : sc.kind === 'cross' ? [9, 9] : sc.kind === 'stay' ? [0, 0] : sc.kind === 'hop' ? (far(sc) ? [81, 81] : [27, 27]) : []);
  const rets = {};
  for (const sc of SCRIPTS) {
    const r = got[sc.name];
    if (!r || r.halted) { fail('W7', `${sc.name}: unread, the script did not run to its end`); continue; }
    const g = r.places.map((p) => p.ret), w = want(sc);
    if (g.join() !== w.join()) fail('W7', `${sc.name}: the placements return ${g.join(', ') || 'none'}, not ${w.join(', ') || 'none'}`);
    const key = sc.kind === 'hop' ? (far(sc) ? 'hop to a far place' : 'hop by three stacks') : sc.kind;
    if (w.length) rets[key] = w.join(', ');
    if (sc.kind === 'stay' && r.bankMost !== 0) fail('W7', `${sc.name}: the bank holds ${r.bankMost} stacks at a read`);
  }
  const hop = got[nameOf({ kind: 'hop', a: A0, b: A1 })];
  let bankLine = null;
  if (hop && !hop.halted && hop.places.length === 2) {
    const [p1, p2] = hop.places;
    if (!(p1.touchedBefore > 0)) fail('W7', `hop(A0, A1): m_walk_touched reads ${p1.touchedBefore} before place(A1)`);
    if (p1.bank !== p1.touchedBefore) fail('W7', `hop(A0, A1): after place(A1) the bank holds ${p1.bank} stacks; m_walk_touched read ${p1.touchedBefore} before it`);
    if (p2.bank !== p2.touchedBefore) fail('W7', `hop(A0, A1): after place(A0) the bank holds ${p2.bank} stacks; m_walk_touched read ${p2.touchedBefore} before it`);
    bankLine = `hop(A0, A1): m_walk_touched reads ${p1.touchedBefore} before place(A1) and the bank holds ${p1.bank} stacks after it; it reads ${p2.touchedBefore} before place(A0) and the bank holds ${p2.bank} after, with ${p2.touched} columns of the window not generated again`;
  } else fail('W7', 'hop(A0, A1): unread');
  if (!('W7' in fails)) {
    read('W7', `refuse: ${refuse.length} calls return, and read m_walk_why and m_walk_refusals, as item 11 counts them by hand; ${refused} refused calls, each leaving the window's digest as it was; m_walk_refusals reads ${hand.first} before the second beginning and ${hand.last} after the last call`);
    read('W7', `the placements return ${Object.entries(rets).map(([k, v]) => `${v} (${k})`).join('; ')}; ${bankLine}; stay: the bank holds nothing after any frame or placement`);
  }
}

// ---- W9: the regime -------------------------------------------------------------------------------------
function leb(b, p) { let r = 0, s = 0, x; do { x = b[p++]; r += (x & 0x7f) * 2 ** s; s += 7; } while (x & 0x80); return [r, p]; }
function sleb32(b, p) { let r = 0, s = 0, x; do { x = b[p++]; r |= (x & 0x7f) << s; s += 7; } while (x & 0x80); if (s < 32 && (x & 0x40)) r |= -1 << s; return [r, p]; }
// a module's sections, its i32 globals' initial values by name, its memory, and the bytes of its m_walk_ bodies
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
  let walkCode = 0, walkFuncs = 0;
  {
    const code = sec(10);
    let p = code.start, cnt;
    [cnt, p] = leb(b, p);
    for (let k = 0; k < cnt; k++) {
      const p0 = p;
      let sz;
      [sz, p] = leb(b, p);
      p += sz;
      const nm = fnames.get(k) ?? '';   // no imported functions: body k is function k
      if (nm.startsWith('m_walk_') || nm.startsWith('w_')) { walkCode += p - p0; walkFuncs++; }
    }
  }
  return { byName, mem, walkCode, walkFuncs };
}
const hx = (v) => '0x' + (v >>> 0).toString(16);
{
  let A = null;
  try { A = anatomy(W.bytes); } catch (e) { fail('W9', `${W.file}: the module's sections do not parse: ${e.message}`); }
  W.A = A;
  if (A) {
    const baseDiff = Object.entries(W.B).filter(([nm, b]) => A.byName[nm] !== b).map(([nm, b]) => `${nm} ${A.byName[nm] === undefined ? 'absent' : hx(A.byName[nm])} (the contract's ${hx(b)})`);
    if (baseDiff.length) fail('W9', `${W.file}: bases by name: ${baseDiff.join('; ')}`);
    const sizeDiff = Object.entries(W_GLOBALS).filter(([nm, v]) => A.byName[nm] !== v).map(([nm, v]) => `${nm} ${A.byName[nm] === undefined ? 'absent' : A.byName[nm]} (the contract's ${v})`);
    if (sizeDiff.length) fail('W9', `${W.file}: sizes by name: ${sizeDiff.join('; ')}`);
    // no region is added: every i32 global that names an address in S5's pages or above is one of the contract's
    const added = Object.entries(A.byName).filter(([nm, v]) => v !== null && (v >>> 0) >= CONST5 && (v >>> 0) < W.MEM_END && !(nm in W.B)).map(([nm, v]) => `${nm} ${hx(v)}`);
    if (added.length) fail('W9', `${W.file}: a global names an address at or above CONST5 that the contract does not: ${added.join(', ')}`);
    if (A.mem.cnt !== 1 || A.mem.mn !== W.PAGES || A.mem.mx !== W.PAGES) fail('W9', `${W.file}: memory declared (${A.mem.mn} ${A.mem.mx}), want (${W.PAGES} ${W.PAGES})`);
    if (W.importCount !== 0) fail('W9', `${W.file}: module declares ${W.importCount} imports`);
    const vt = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', W.path], { encoding: 'utf8' });
    if (vt.error || vt.status !== 0) fail('W9', `${W.file}: wasm-tools validate: ${vt.error ? vt.error.message : 'exit ' + vt.status + ' ' + (vt.stderr || '').trim()}`);
    // the regions: the header, S0's ledger, S5's tables where the generated fragments write them, and item 1's
    const regs = [{ tier: 'S5w', name: 'HEAD0', base: 0, end: HEADER_END }];
    for (const [tier, nm] of [['S0', 'LEDGER'], ['S5', 'CONST5'], ['S5', 'SCENE0'], ['S5', 'SCENE1'], ['S5', 'MOLTYPE5']]) {
      const r = pins5b.regions.find((x) => x.tier === tier && x.name === nm);
      if (!r) { fail('W9', `pins5b.json's region list holds no ${tier} ${nm}`); continue; }
      regs.push({ ...r });
    }
    for (const [nm, size] of Object.entries(W_SIZES)) regs.push({ tier: 'S5w', name: nm, base: W.B[nm], end: W.B[nm] + size });
    regs.sort((a, b) => a.base - b.base);
    let overl = null;
    for (let k = 0; k < regs.length; k++) {
      if (!(regs[k].base < regs[k].end) || regs[k].end > W.MEM_END) overl ??= `${regs[k].tier} ${regs[k].name} [${hx(regs[k].base)}, ${hx(regs[k].end)}) not inside [0, ${hx(W.MEM_END)})`;
      if (k > 0 && regs[k].base < regs[k - 1].end) overl ??= `${regs[k - 1].tier} ${regs[k - 1].name} and ${regs[k].tier} ${regs[k].name} overlap`;
    }
    for (const r of regs) if ((r.tier === 'S5' || r.tier === 'S5w') && r.name in W.B && A.byName[r.name] !== r.base) overl ??= `${r.tier} ${r.name}: the list's base ${hx(r.base)}, the module's ${A.byName[r.name] === undefined ? 'absent' : hx(A.byName[r.name])}`;
    if (overl) fail('W9', `${W.file}: ${overl}`);
    const above = regs.find((r) => r.base > 0);
    if (!above || HEADER_END > above.base) fail('W9', `${W.file}: the header to ${HEADER_END} reaches ${above ? `${above.tier} ${above.name} at ${above.base}` : 'past the list'}`);
    if (W.PAGES * 65536 !== W.MEM_END) fail('W9', `${W.file}: ${W.PAGES} pages end at ${hx(W.PAGES * 65536)}, the contract's ${hx(W.MEM_END)}`);
    if (regs[regs.length - 1].end !== W.MEM_END) fail('W9', `${W.file}: the last region ends at ${hx(regs[regs.length - 1].end)}, the memory at ${hx(W.MEM_END)}`);
    if (!('W9' in fails)) read('W9', `${W.file}: imports ${W.importCount}; the validator's flags pass; memory ${W.PAGES} ${W.PAGES}, ${W.PAGES} pages at all ${W.pageReads} reads (before and after every script); ${Object.keys(W.B).length} bases and ${Object.keys(W_GLOBALS).length} sizes by name equal Amendment 26 item 1's and no global names another address at or above CONST5; ${regs.length} regions pairwise disjoint and inside the memory, the bank ending at ${hx(W.MEM_END)}`);
  }
}

// ---- W10: cost, staked (Amendment 26 item 14) ---------------------------------------------------------
// ms a step of home(A3) over frames 17 to 48 on the walk module against WaterMd's on scene 6's 1,296 molecules over
// as many steps: each program in a process of its own, five of each in turn, the kernel first; HIT iff the median
// of the kernel's five is under the median of WaterMd's five.
let w10Line = null;
if (!NO_COST) {
  const TURNS = 5, kern = [], ref = [];
  const take = (r, who) => {
    const m = /ms_per_step=([0-9.]+)/.exec(r.stdout ?? '');
    if (r.error || r.status !== 0 || !m) { fail('W10', `${who}: ${r.error ? r.error.message : `exit ${r.status}: ${(r.stderr || r.stdout || '').trim().split('\n').slice(-2).join(' / ')}`}`); return null; }
    return Number(m[1]);
  };
  const node = (extra) => spawnSync(process.execPath, [join(here, 'step_time5w.mjs'), W.path, ...extra], { encoding: 'utf8', cwd: here });
  const cargoArgs = ['run', '-q', '--release', '-p', 'holon-kernel-ref', '--example', 'step_time5m'];
  const built = spawnSync('cargo', ['build', '-q', '--release', '-p', 'holon-kernel-ref', '--example', 'step_time5m'], { encoding: 'utf8', cwd: join(here, '..') });
  if (built.error || built.status !== 0) fail('W10', `the referee's step_time5m does not build: ${built.error ? built.error.message : (built.stderr || '').trim().split('\n').slice(-2).join(' / ')}`);
  else {
    for (let t = 0; t < TURNS; t++) {
      const a = take(node(['--at', 'A3']), 'step_time5w.mjs');
      const b = take(spawnSync('cargo', cargoArgs, { encoding: 'utf8', cwd: join(here, '..') }), 'the referee\'s step_time5m');
      if (a === null || b === null) break;
      kern.push(a); ref.push(b);
    }
    if (kern.length === TURNS && ref.length === TURNS) {
      const mk = med(kern), mr = med(ref);
      if (!(mk < mr)) fail('W10', `the walk module's median ${mk.toFixed(4)} ms a step of home(A3) over frames 17 to 48 is not under WaterMd's ${mr.toFixed(4)} ms a step on scene 6's 1,296 molecules`);
      read('W10', `home(A3) on the walk module over frames 17 to 48 (256 steps): ${kern.map((x) => x.toFixed(4)).join(', ')} ms a step, median ${mk.toFixed(4)}; WaterMd on scene 6's 1,296 molecules over 256 steps after 128: ${ref.map((x) => x.toFixed(4)).join(', ')} ms a step, median ${mr.toFixed(4)}; the quotient of the medians ${(mr / mk).toFixed(2)}`);
      // REPORTED: home(A0) by the same program, and each placement timed alone
      const home0 = [];
      for (let t = 0; t < TURNS; t++) { const a = take(node(['--at', 'A0']), 'step_time5w.mjs --at A0'); if (a !== null) home0.push(a); }
      const pl = [];
      for (let t = 0; t < TURNS; t++) {
        const r = node(['--places']);
        const m = /places_ms=([0-9., ]+)/.exec(r.stdout ?? '');
        if (m) pl.push(m[1].split(',').map(Number));
      }
      let line = `home(A0) by the same program: ${home0.map((x) => x.toFixed(4)).join(', ')} ms a step, median ${home0.length ? med(home0).toFixed(4) : 'unread'}`;
      if (pl.length === TURNS && pl.every((v) => v.length === 5)) {
        const col = (k) => pl.map((v) => v[k]);
        const show = (k) => `${Math.min(...col(k)).toFixed(3)} least and ${med(col(k)).toFixed(3)} median`;
        line += `; ms a placement, each timed alone, over ${TURNS} processes: walk(A0)'s three of 9 columns ${show(0)}, ${show(1)}, ${show(2)}; hop(A0, A1)'s two of 81 columns ${show(3)}, ${show(4)}`;
      } else line += '; the placements\' times are unread';
      read('W10', line);
    }
  }
}
{
  let line = `W10 report: ${W.file} ${W.bytes.length} bytes, ${W.bytes.length - 66207} over kernel_s5m.wasm's 66,207`;
  if (W.A) line += `; the fold's ${W.A.walkFuncs} functions are ${W.A.walkCode} bytes of code`;
  if (NO_COST) line += '; steps not timed (--no-cost)';
  line += `; scripts ms: ${Object.entries(ms).map(([nm, t]) => `${nm} ${t.toFixed(0)}`).join(', ')}`;
  w10Line = line;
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
if (NO_COST) console.log('W10: not read (--no-cost)');
console.log(w10Line);
console.log(`S5w kernel gates: ${pass}/${GATES.length}${NO_COST ? ' (W10 not read)' : ''}`);
process.exit(pass === GATES.length ? 0 : 1);
