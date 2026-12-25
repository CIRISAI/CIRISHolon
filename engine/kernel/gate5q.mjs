// The S5q tests (briefs/PRICE.md section 5): the allocator's price for each composite, on the price module.
// usage: node gate5q.mjs [path/to/kernel_s5q.wasm] [--no-cost] [--no-worth] [--no-flow] [--first] [--older-from dir]
//   reads ./pins5q.json, ./pins5q_w.json, ./pins5q.sha256 and ./pins5f.sha256; the scripts are ./scripts5q.mjs;
//   for Q2 it reads the six older modules and their fragments (from dir when --older-from is given: a planted
//   fault's copies) and runs ./gate5f.mjs --no-cost on the price module (--no-flow leaves that run out: the
//   planted faults' runs); for Q11 it runs worth5 (--no-worth leaves Q11 unread and worth5 out of Q1: every run
//   before PRICE.md section 6 is read, and the planted faults' runs); for Q12 it runs ./step_time5q.mjs five
//   times in turn, a process each (--no-cost leaves Q12 unread: the planted faults but one, and CI). --first
//   stops at the first red test.
// The module is kernel_s5q.wasm (1,182 pages): src_s5q/00_memory.wat, the seven other fragments of the flow
// module and src_s5q/9h_price5.wat.
// Q0 is the referee's (cargo test --release -p holon-kernel-ref --test kernel5q_ref) and is read before this file.
// Q1 bits, Q2 nothing moved, Q3 the energy is the hand-over's, Q4 the order and the spend, Q5 the rows, Q6 the
// record's allocator, Q7 the two ends, Q8 the cap, Q9 the refusals, Q10 regime, Q11 the worth and Q12 cost run
// here. A fresh module instance before every script. A script that traps is read no further and Q1 is red. The
// records, the hashes, the rows, the two energies, the order, the spend and the worth are this file's own
// arithmetic on the module's memory and its readings.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { PAGES, MEM_END, HEAD, B, N_MAX, SCRIPTS, NAMES, REFUSE_CODES, WORTH5, ARMS5, opsText, fresh, runOp, worthSet, hex64, f64bits, f64hex, f64of, fnvNew, fnvFeed, fnvHexOf } from './scripts5q.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const oi = args.indexOf('--older-from');
const paths = args.filter((a, i) => !a.startsWith('--') && !(oi >= 0 && i === oi + 1));
const OLDER = oi >= 0 ? resolve(args[oi + 1]) : here;
const NO_COST = args.includes('--no-cost'), NO_WORTH = args.includes('--no-worth'), NO_FLOW = args.includes('--no-flow'), FIRST = args.includes('--first');
const readJson = (name) => (existsSync(join(here, name)) ? JSON.parse(readFileSync(join(here, name), 'utf8')) : null);
const pins = readJson('pins5q.json'), pinsW = NO_WORTH && NO_COST ? null : readJson('pins5q_w.json');

const GATES = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9', 'Q10', 'Q11', 'Q12'].filter((g) => !(g === 'Q12' && NO_COST) && !(g === 'Q11' && NO_WORTH));
const GNAMES = { Q1: 'bits', Q2: 'nothing moved', Q3: 'the energy is the hand-over\'s', Q4: 'the order and the spend', Q5: 'the rows', Q6: 'the record\'s allocator', Q7: 'the two ends', Q8: 'the cap', Q9: 'the refusals', Q10: 'regime', Q11: 'the worth', Q12: 'cost' };
const TAIL = [NO_WORTH ? 'Q11' : null, NO_COST ? 'Q12' : null].filter(Boolean).join(' and ');
const TAILTEXT = TAIL ? ` (${TAIL} not read)` : '';
const fails = {};
const fail = (g, msg) => {
  (fails[g] ??= []).push(msg);
  if (FIRST) { console.log(`${g} ${GNAMES[g]}: FAIL (${msg})`); console.log(`S5q kernel tests: red at ${g}, read no further (--first)`); process.exit(1); }
};
const reads = {};
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
function bail(msg) {
  console.log(`gate5q: ${msg}`);
  console.log(`S5q kernel tests: 0/${GATES.length}${TAILTEXT}`);
  process.exit(1);
}
if (!pins) bail('pins5q.json absent (cargo run --release -p holon-kernel-ref --example pin5q writes it)');
if (!NO_WORTH && !pinsW) bail('pins5q_w.json absent (cargo run --release -p holon-kernel-ref --example pin5q -- --worth writes it)');
const fnv1 = BigInt(pins.fnv1);
const hx = (v) => '0x' + (v >>> 0).toString(16).toUpperCase();
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const fnvOf = (u8) => fnvHexOf(fnvFeed(fnvNew(), u8));
const CAP = 1n << 40n, MOL_END = B.MOL5 + 32 * N_MAX;

const P = { path: paths[0] ?? join(here, 'kernel_s5q.wasm') };
if (!existsSync(P.path)) bail(`${P.path} absent`);
P.file = P.path.split('/').pop();
P.bytes = readFileSync(P.path);
try { P.mod = new WebAssembly.Module(P.bytes); } catch (e) { bail(`${P.file} is not a module: ${String(e.message).slice(0, 200)}`); }

// ---- Q10: regime (read first: it is the cheapest) ----------------------------------------------------------------
const Q_EXPORTS = ['q_alloc', 'q_count', 'q_spent', 'q_heldmarks', 'q_over', 'q_read', 'q_energy', 'q_trans', 'q_take', 'q_refusals', 'q_why', 'q_digest'];
{
  const imports = WebAssembly.Module.imports(P.mod);
  if (imports.length) fail('Q10', `${P.file} imports ${imports.length} names`);
  const vt = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', P.path], { encoding: 'utf8' });
  if (vt.status !== 0) fail('Q10', `wasm-tools validate, with the four features off: ${String(vt.stderr || vt.error || '').trim().slice(0, 200)}`);
  const globalsOf = (path) => {
    const pr = spawnSync('wasm-tools', ['print', path], { encoding: 'utf8', maxBuffer: 1 << 28 });
    if (pr.status !== 0) return null;
    const mem = /\(memory \(;0;\) (\d+) (\d+)\)/.exec(pr.stdout), globals = {};
    for (const g of pr.stdout.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)) globals[g[1]] = Number(g[2]) >>> 0;
    return { mem, globals };
  };
  const mine = globalsOf(P.path), flowPath = join(OLDER, 'kernel_s5f.wasm');
  if (!mine) fail('Q10', 'wasm-tools print fails');
  else if (!existsSync(flowPath)) fail('Q10', 'kernel_s5f.wasm absent');
  else {
    if (!mine.mem || +mine.mem[1] !== PAGES || +mine.mem[2] !== PAGES) fail('Q10', `memory ${mine.mem ? mine.mem[1] + ' ' + mine.mem[2] : 'not found'}, want ${PAGES} ${PAGES}`);
    const flow = globalsOf(flowPath);
    const want = { ...(flow ? flow.globals : {}), QW5: B.QW5, QROW5: B.QROW5, QORD5: B.QORD5 };
    let bases = 0;
    for (const [nm, v] of Object.entries(want)) { if (mine.globals[nm] !== v) fail('Q10', `the base ${nm} is ${nm in mine.globals ? hx(mine.globals[nm]) : 'absent'}, B1 has ${hx(v)}`); else bases++; }
    const added = Object.keys(mine.globals).filter((nm) => !(nm in want));
    if (added.length) fail('Q10', `a base B1 does not name: ${added.map((nm) => `${nm} ${hx(mine.globals[nm])}`).join(', ')}`);
    // the price's three regions: pairwise disjoint, above the flow's pages and the page left to the bench, inside the memory
    const regions = [['QW5', mine.globals.QW5 ?? B.QW5, 4096], ['QROW5', mine.globals.QROW5 ?? B.QROW5, 64 * N_MAX], ['QORD5', mine.globals.QORD5 ?? B.QORD5, 4 * N_MAX]].sort((a, b) => a[1] - b[1]);
    for (let i = 0; i < regions.length; i++) {
      const [nm, at, n] = regions[i];
      if (at < B.QW5 || at + n > MEM_END) fail('Q10', `${nm} at ${hx(at)} with ${n} bytes is not between ${hx(B.QW5)} and the memory's end`);
      if (i > 0 && regions[i - 1][1] + regions[i - 1][2] > at) fail('Q10', `${regions[i - 1][0]} and ${nm} overlap`);
    }
    const flowTop = flow ? Math.max(...Object.values(flow.globals)) : 0;
    if (flowTop >= B.FLOW_END) fail('Q10', `a base of the flow's stands at ${hx(flowTop)}, not under ${hx(B.FLOW_END)}`);
    const have = WebAssembly.Module.exports(P.mod).map((e) => e.name);
    const older = WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(flowPath))).map((e) => e.name);
    const wantX = [...older, ...Q_EXPORTS];
    const missing = wantX.filter((n) => !have.includes(n)), extra = have.filter((n) => !wantX.includes(n));
    if (missing.length || extra.length || have.length !== wantX.length) fail('Q10', `the exports are not the flow's ${older.length} and the price's ${Q_EXPORTS.length}: missing ${missing.join(' ') || 'none'}, more ${extra.join(' ') || 'none'}`);
    else if (!('Q10' in fails)) read('Q10', `no imports; the validator passes with relaxed-simd, bulk-memory, threads and reference-types off; memory ${PAGES} ${PAGES}; the ${bases} bases are B1's (the flow module's ${bases - 3} and QW5, QROW5, QORD5), the price's three regions disjoint, above ${hx(B.QW5)} and inside the memory, every base of the flow's under ${hx(B.FLOW_END)}; the exports are the flow's ${older.length} and the price's ${Q_EXPORTS.length}`);
  }
  try { const m = fresh(P.mod); if (m.buf.byteLength !== MEM_END) fail('Q10', `the memory holds ${m.buf.byteLength} bytes`); } catch (e) { fail('Q10', `the module does not start: ${String(e.message).slice(0, 120)}`); }
}

// ---- Q2 (1): the older modules and the fragments are the committed bytes ------------------------------------------
{
  const listPath = join(here, 'pins5q.sha256'), olderList = join(here, 'pins5f.sha256');
  const rowsOf = (p) => Object.fromEntries(readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => { const [h, f] = l.trim().split(/\s+/); return [f, h]; }));
  const want = ['kernel_s5.wasm', 'kernel_s5m.wasm', 'kernel_s5w.wasm', 'kernel_s5t.wasm', 'kernel_s5p.wasm', 'kernel_s5f.wasm', 'src_s5/00_memory.wat', 'src_s5/99_water5.wat', 'src_s5/9a_table5.wat', 'src_s5/9b_table5b.wat', 'src_s5m/00_memory.wat', 'src_s5w/00_memory.wat', 'src_s5w/9c_walk5.wat', 'src_s5t/00_memory.wat', 'src_s5t/9d_clock5.wat', 'src_s5p/00_memory.wat', 'src_s5p/9e_phase5.wat', 'src_s5f/00_memory.wat', 'src_s5f/9f_flow5.wat'];
  if (!existsSync(listPath)) fail('Q2', 'pins5q.sha256 absent');
  else {
    const listed = rowsOf(listPath), older = existsSync(olderList) ? rowsOf(olderList) : {};
    let n = 0, same = 0;
    for (const f of want) {
      if (!(f in listed)) { fail('Q2', `pins5q.sha256 does not list ${f}`); continue; }
      if (f in older) { if (older[f] !== listed[f]) fail('Q2', `${f}: pins5q.sha256 lists ${listed[f]}, pins5f.sha256 ${older[f]}`); else same++; }
      if (!existsSync(join(OLDER, f))) { fail('Q2', `${f} absent`); continue; }
      const h = sha256(readFileSync(join(OLDER, f)));
      if (h !== listed[f]) fail('Q2', `${f}: sha256 ${h}, not ${listed[f]}`); else n++;
    }
    if (n === want.length) read('Q2', `the six older modules and the thirteen fragments they are built from are the bytes pins5q.sha256 lists; ${same} of the nineteen are listed in pins5f.sha256 too, with the same sha256`);
  }
}

// ---- the gate's own reading of a state (B4, B5): the composites, the rows, the two energies ---------------------
const rustRound = (x) => { const t = Math.trunc(x), fr = x - t; return Math.abs(fr) >= 0.5 ? t + (x < 0 ? -1 : 1) : t; };
const sameF = (a, b) => f64bits(a) === f64bits(b) || (Number.isNaN(a) && Number.isNaN(b));   // a NaN where a NaN is formed
function stateOf(m) {
  const d = m.d, n = d.getInt32(HEAD.n5, true), L = d.getFloat64(HEAD.side5, true);
  const S = { d, n, L, rule: d.getInt32(HEAD.rule5, true), guard5: d.getFloat64(HEAD.guard5, true), fhalf: d.getFloat64(HEAD.fhalf, true), fc: [d.getFloat64(HEAD.fcx, true), d.getFloat64(HEAD.fcy, true), d.getFloat64(HEAD.fcz, true)] };
  S.image = (x) => x - (L * rustRound(x / L));
  S.row = (q) => B.MOLTYPE5 + 168 * d.getInt32(B.MTYPE5 + 4 * q, true);
  S.nsites = (q) => d.getInt32(S.row(q), true);
  S.mass = (q, k) => d.getFloat64(S.row(q) + 32 + 8 * k, true);
  S.vec = (base, s) => [d.getFloat64(base + 24 * s, true), d.getFloat64(base + 24 * s + 8, true), d.getFloat64(base + 24 * s + 16, true)];
  S.grp = (q) => d.getInt32(B.MOL5 + 32 * q + 8, true);
  S.coarse = (q) => d.getInt32(B.MOL5 + 32 * q, true) !== 0;
  S.afine = (q) => d.getInt32(B.MOL5 + 32 * q + 24, true);
  // the composites by lowest member ascending, read from every molecule's grp
  S.comps = [];
  const seen = new Map();
  for (let q = 0; q < n; q++) {
    const g = S.grp(q);
    if (g < 0) S.comps.push({ first: q, members: [q] });
    else if (seen.has(g)) seen.get(g).members.push(q);
    else { const c = { first: q, members: [q] }; seen.set(g, c); S.comps.push(c); }
  }
  return S;
}
function energies(S, c, coarse, ground) {
  const object = !coarse && !ground;
  let P = [0.0, 0.0, 0.0], mt = 0.0, vc = [0.0, 0.0, 0.0];
  if (object) {
    for (const q of c.members) for (let k = 0; k < S.nsites(q); k++) { const v = S.vec(B.V5, 3 * q + k), w = S.mass(q, k); for (let a = 0; a < 3; a++) P[a] = P[a] + (w * v[a]); mt = mt + w; }
    vc = [P[0] / mt, P[1] / mt, P[2] / mt];
  }
  let ke = 0.0, kt = 0.0;
  for (const q of c.members) {
    const mom = [0.0, 0.0, 0.0];
    let mq = 0.0;
    for (let k = 0; k < S.nsites(q); k++) {
      const v = S.vec(B.V5, 3 * q + k), b = S.vec(B.RELV5, 3 * q + k), w = S.mass(q, k);
      const u = coarse ? (ground ? [v[0] + b[0], v[1] + b[1], v[2] + b[2]] : b) : (object ? [v[0] - vc[0], v[1] - vc[1], v[2] - vc[2]] : v);
      ke = ke + (((0.5 * w) * (((u[0] * u[0]) + (u[1] * u[1])) + (u[2] * u[2]))) / 100.0);
      for (let a = 0; a < 3; a++) mom[a] = mom[a] + (w * u[a]);
      mq = mq + w;
    }
    const U = [mom[0] / mq, mom[1] / mq, mom[2] / mq];
    kt = kt + (((0.5 * mq) * (((U[0] * U[0]) + (U[1] * U[1])) + (U[2] * U[2]))) / 100.0);
  }
  return { ke, kt };
}
function beyond(S, q, h) {
  for (let k = 0; k < S.nsites(q); k++) {
    const r = S.vec(B.R5, 3 * q + k);
    if (Math.abs(S.image(r[0] - S.fc[0])) <= h && Math.abs(S.image(r[1] - S.fc[1])) <= h && Math.abs(r[2] - S.fc[2]) <= h) return false;
  }
  return true;
}
// the rows as B4 states them, from MOL5, the header, R5, V5, RELV5 and the type rows
function formRows(S, sel) {
  const ground = S.rule === 3, guardOn = S.rule >= 2 && S.guard5 > 0.0, wide = S.fhalf + S.guard5;
  let caps = 0;
  const rows = S.comps.map((c) => {
    const ref = S.vec(B.R5, 3 * c.first), sx = [0.0, 0.0, 0.0];
    let mtc = 0.0, work = 0;
    for (const q of c.members) {
      const ns = S.nsites(q);
      for (let k = 0; k < ns; k++) {
        const r = S.vec(B.R5, 3 * q + k), w = S.mass(q, k);
        const dd = [S.image(r[0] - ref[0]), S.image(r[1] - ref[1]), r[2] - ref[2]];
        for (let a = 0; a < 3; a++) sx[a] = sx[a] + (w * dd[a]);
        mtc = mtc + w;
      }
      work += ns;
    }
    const cm = [sx[0] / mtc, sx[1] / mtc, sx[2] / mtc];
    const dx = S.image((ref[0] + cm[0]) - S.fc[0]), dy = S.image((ref[1] + cm[1]) - S.fc[1]), dz = (ref[2] + cm[2]) - S.fc[2];
    const coarse = S.coarse(c.first);
    const held = !coarse && S.grp(c.first) < 0 && !(guardOn && beyond(S, c.first, wide));
    const { ke, kt } = energies(S, c, coarse, ground);
    let rd = 1n;
    if (sel === 1) { const x = kt * 1048576.0; if (x < 1099511627776.0) rd = BigInt(Math.trunc(x)); else { rd = CAP; caps++; } }
    return { first: c.first, g: c.members.length, dist: Math.sqrt(((dx * dx) + (dy * dy)) + (dz * dz)), work: BigInt(work), read: rd, held: held ? 1 : 0, ke, kt, coarse: coarse ? 1 : 0, members: c.members };
  });
  return { rows, caps };
}
// the module's rows and order as they stand in its memory
function moduleRows(m) {
  const d = m.d, qn = d.getInt32(B.QW5 + 16, true), rows = [], order = [];
  for (let i = 0; i < qn; i++) {
    const p = B.QROW5 + 64 * i;
    rows.push({ first: d.getInt32(p, true), g: d.getInt32(p + 4, true), dist: d.getFloat64(p + 8, true), work: d.getBigInt64(p + 16, true), read: d.getBigInt64(p + 24, true), take: d.getInt32(p + 32, true), held: d.getInt32(p + 36, true), ke: d.getFloat64(p + 40, true), kt: d.getFloat64(p + 48, true), coarse: d.getInt32(p + 56, true), zero: d.getInt32(p + 60, true), bytes: Buffer.from(m.u8.subarray(p, p + 64)) });
    order.push(d.getInt32(B.QORD5 + 4 * i, true));
  }
  return { qn, rows, order };
}
const words = (m) => ({ refusals: m.d.getInt32(B.QW5, true), why: m.d.getInt32(B.QW5 + 4, true), calls: m.d.getBigInt64(B.QW5 + 8, true), qn: m.d.getInt32(B.QW5 + 16, true), sel: m.d.getInt32(B.QW5 + 20, true), budget: m.d.getBigInt64(B.QW5 + 24, true), spent: m.d.getBigInt64(B.QW5 + 32, true), held: m.d.getBigInt64(B.QW5 + 40, true), over: m.d.getBigInt64(B.QW5 + 48, true), taken: m.d.getInt32(B.QW5 + 56, true), cap: m.d.getInt32(B.QW5 + 60, true) });
// B6 in whole numbers of this file
function before(rows, a, b) {
  const x = rows[a], y = rows[b];
  if (x.held !== y.held) return x.held === 1;
  const l = x.read * y.work, r = y.read * x.work;
  if (l !== r) return l > r;
  if (x.dist !== y.dist) return x.dist < y.dist;
  return a < b;
}

// ---- the records (B11; PINS5Q_SHAPE.md) --------------------------------------------------------------------------
function afineBytes(m) {
  const n = m.d.getInt32(HEAD.n5, true), out = new Uint8Array(n);
  for (let q = 0; q < n; q++) out[q] = m.u8[B.MOL5 + 32 * q + 24];
  return out;
}
function handRow(m) {
  const cnt = m.d.getInt32(HEAD.ledger_count, true);
  for (let r = 0; r < cnt; r++) {
    const p = B.LEDGER + 32 * r, dir = m.d.getInt32(p + 12, true);
    if (dir === 1 || dir === 2 || dir === 4) return { dir, quantity: m.d.getFloat64(p + 16, true), qbits: hex64(m.d.getBigUint64(p + 16, true)), cbits: hex64(m.d.getBigUint64(p + 24, true)) };
  }
  return null;
}
function record(m, op, ret) {
  const X = m.X, r = [ret, X.q_why(), X.q_refusals(), hex64(X.q_digest()), hex64(X.m_state_digest()), fnvOf(afineBytes(m)), Number(X.q_spent()), Number(X.q_heldmarks()), Number(X.q_over())];
  if (op[0] === 'm') {
    const nc = stateOf(m).comps.length;
    r.push(fnvOf(m.u8.subarray(B.CAND5, B.CAND5 + 48 * nc)), fnvOf(m.u8.subarray(B.ORDER5, B.ORDER5 + 4 * nc)));
  } else if (op[0] === 'frame') {
    const h = handRow(m);
    r.push(h ? h.dir : 0, h ? h.qbits : hex64(0n), h ? h.cbits : hex64(0n));
  }
  return r;
}

// ---- Q2, around a q_alloc call and after a script ------------------------------------------------------------------
const view = (m) => Buffer.from(m.buf, 0, MEM_END);
const sameBytes = (a, b, from, to) => Buffer.compare(a.subarray(from, to), b.subarray(from, to)) === 0;
const firstDiff = (a, b, from, to, skip) => { for (let i = from; i < to; i++) if (a[i] !== b[i] && !(skip && skip(i))) return i; return -1; };
let q2Taken = 0, q2Refused = 0, q2After = 0;
// a call that is taken: below the price's words no byte changes but the afine word of a molecule below n5
function checkTaken(name, k, m, snap) {
  const now = view(m), n = m.d.getInt32(HEAD.n5, true);
  const afine = (i) => i >= B.MOL5 && i < B.MOL5 + 32 * n && ((i - B.MOL5) & 31) >= 24 && ((i - B.MOL5) & 31) < 28;
  let ok = sameBytes(now, snap, 0, B.MOL5) && sameBytes(now, snap, MOL_END, B.QW5);
  for (let q = 0; ok && q < N_MAX; q++) {
    const p = B.MOL5 + 32 * q;
    ok = q < n ? sameBytes(now, snap, p, p + 24) && sameBytes(now, snap, p + 28, p + 32) : sameBytes(now, snap, p, p + 32);
  }
  if (!ok) fail('Q2', `${name} call ${k}: the byte at ${hx(firstDiff(now, snap, 0, B.QW5, afine))}, below the price's words and not an afine word, changed across a q_alloc call`);
  if (!sameBytes(now, snap, B.QEND, MEM_END)) fail('Q2', `${name} call ${k}: a byte past ${hx(B.QEND)} changed across a q_alloc call`);
  q2Taken++;
}
// a refused call: no byte changes but qrefusals and qwhy
function checkRefused(name, k, m, snap) {
  const now = view(m);
  if (!sameBytes(now, snap, 0, B.QW5) || !sameBytes(now, snap, B.QW5 + 8, MEM_END)) fail('Q2', `${name} call ${k}: the byte at ${hx(firstDiff(now, snap, 0, MEM_END, (i) => i >= B.QW5 && i < B.QW5 + 8))} changed across a refused call`);
  q2Refused++;
}
function afterScript(name, m) {
  const u8 = m.u8;
  for (let i = B.FLOW_END; i < B.QW5; i++) if (u8[i] !== 0) { fail('Q2', `${name}: the byte at ${hx(i)}, in the page left to the bench, is ${u8[i]}`); break; }
  for (let i = B.QEND; i < MEM_END; i++) if (u8[i] !== 0) { fail('Q2', `${name}: the byte at ${hx(i)}, past the price's regions, is ${u8[i]}`); break; }
  for (let i = B.QW5 + 64; i < B.QROW5; i++) if (u8[i] !== 0) { fail('Q2', `${name}: the byte at offset ${i - B.QW5} of the price's words, which B2 does not name, is ${u8[i]}`); break; }
  q2After++;
}

// ---- a script on the module -------------------------------------------------------------------------------------
const ms = {}, got = {};
let scriptsEqual = 0, recordsEqual = 0, callsMade = 0;
const tally = { q4: 0, q5: 0, q5rows: 0, q6: 0, q3rows: 0, q3none: 0, q3worst: 0, q3tol: 0, q7frames: 0, q7calls: 0, q8: 0, q9: 0 };
const WITH_ROWS = new Set(['price5', 'rows5', 'book5', 'ends5a1', 'ends5a3', 'ends5b1', 'ends5b3', 'cap5n', 'cap5b']);
const WITH_SNAP = new Set(['price5', 'rows5', 'refuse']);

// Q4 and Q5 at a call that is taken
function checkCall(name, k, m, op, ret) {
  const S = stateOf(m), M = moduleRows(m), W = words(m), sel = op[1], budget = BigInt(op[2]);
  // Q5: the rows formed again here
  const F = formRows(S, sel);
  if (F.rows.length !== M.qn) fail('Q5', `${name} call ${k}: ${M.qn} candidates, ${F.rows.length} composites formed here`);
  else {
    for (let i = 0; i < M.qn; i++) {
      const a = M.rows[i], b = F.rows[i], bad = [];
      if (a.first !== b.first) bad.push(`first ${a.first}, here ${b.first}`);
      if (a.g !== b.g) bad.push(`g ${a.g}, here ${b.g}`);
      if (!sameF(a.dist, b.dist)) bad.push(`dist ${f64hex(a.dist)}, here ${f64hex(b.dist)}`);
      if (a.work !== b.work) bad.push(`work ${a.work}, here ${b.work}`);
      if (a.coarse !== b.coarse) bad.push(`coarse ${a.coarse}, here ${b.coarse}`);
      if (a.held !== b.held) bad.push(`held ${a.held}, here ${b.held}`);
      if (!sameF(a.ke, b.ke)) bad.push(`ke ${f64hex(a.ke)}, here ${f64hex(b.ke)}`);
      if (!sameF(a.kt, b.kt)) bad.push(`kt ${f64hex(a.kt)}, here ${f64hex(b.kt)}`);
      if (a.read !== b.read) bad.push(`read ${a.read}, here ${b.read}`);
      if (a.zero !== 0) bad.push(`the row's last word ${a.zero}`);
      if (bad.length) { fail('Q5', `${name} call ${k}, candidate ${i}: ${bad.slice(0, 3).join('; ')}`); break; }
      tally.q5rows++;
    }
    if (W.cap !== F.caps) fail('Q5', `${name} call ${k}: qcap ${W.cap}, ${F.caps} prices at the cap here`);
  }
  if (W.qn !== ret && ret >= 0 && m.X.q_count() !== M.qn) fail('Q5', `${name} call ${k}: q_count ${m.X.q_count()}, qn ${M.qn}`);
  for (let i = 0; i < M.qn; i++) {
    const a = M.rows[i];
    if (m.X.q_read(i) !== a.read || !sameF(m.X.q_energy(i), a.ke) || !sameF(m.X.q_trans(i), a.kt) || m.X.q_take(i) !== a.take) { fail('Q5', `${name} call ${k}: a reading of candidate ${i} is not its row's`); break; }
  }
  if (m.X.q_read(-1) !== 0n || m.X.q_read(M.qn) !== 0n || m.X.q_energy(M.qn) !== 0.0 || m.X.q_trans(-1) !== 0.0 || m.X.q_take(M.qn) !== 0) fail('Q5', `${name} call ${k}: a reading outside the candidates is not 0`);
  tally.q5++;
  // Q4: the order and the spend from the module's rows, in whole numbers and a sort of this file
  const idx = M.rows.map((_, i) => i).sort((a, b) => (before(M.rows, a, b) ? -1 : 1));
  for (let i = 0; i < M.qn; i++) if (idx[i] !== M.order[i]) { fail('Q4', `${name} call ${k}: place ${i} of the order holds ${M.order[i]}, the sort here ${idx[i]}`); break; }
  let left = budget, spent = 0n, heldm = 0n, taken = 0;
  const take = new Array(M.qn).fill(0);
  for (const c of idx) {
    const r = M.rows[c];
    let t = false;
    if (r.held === 1) { t = true; heldm += r.work; } else if (r.work <= left) t = true;
    if (t) { take[c] = 1; spent += r.work; left -= r.work; taken++; }
  }
  const over = heldm > budget ? heldm - budget : 0n;
  for (let i = 0; i < M.qn; i++) if (M.rows[i].take !== take[i]) { fail('Q4', `${name} call ${k}: candidate ${i}'s take is ${M.rows[i].take}, the spend here ${take[i]}`); break; }
  if (W.spent !== spent || W.held !== heldm || W.over !== over || W.taken !== taken || ret !== taken) fail('Q4', `${name} call ${k}: qspent ${W.spent}, qheld ${W.held}, qover ${W.over}, qtaken ${W.taken}, return ${ret}; here ${spent}, ${heldm}, ${over}, ${taken}`);
  if (m.X.q_spent() !== W.spent || m.X.q_heldmarks() !== W.held || m.X.q_over() !== W.over) fail('Q4', `${name} call ${k}: a reading is not its word`);
  if (W.sel !== sel || W.budget !== budget || W.qn !== M.qn) fail('Q4', `${name} call ${k}: qsel ${W.sel}, qbudget ${W.budget}, qn ${W.qn}`);
  // every molecule's afine is its composite's take: the composites are this file's
  if (S.comps.length === M.qn) {
    let marked = 0;
    for (let i = 0; i < M.qn; i++) for (const q of S.comps[i].members) { if (S.afine(q) !== M.rows[i].take) { fail('Q4', `${name} call ${k}: molecule ${q}'s afine is ${S.afine(q)}, its composite's take ${M.rows[i].take}`); i = M.qn; break; } marked++; }
    if (marked !== S.n && !('Q4' in fails)) fail('Q4', `${name} call ${k}: ${marked} of ${S.n} molecules are in a candidate`);
  }
  tally.q4++;
  return { S, M, W };
}

function play(name) {
  const ops = SCRIPTS[name](), pin = pins.scripts.find((s) => s.name === name);
  if (!pin) { fail('Q1', `${name}: no pins`); return; }
  if (fnvOf(Buffer.from(opsText(ops), 'utf8')) !== pin.ops_fnv) fail('Q1', `${name}: the script written here is not the referee's (ops_fnv ${pin.ops_fnv})`);
  if (ops.length !== pin.calls.length) { fail('Q1', `${name}: ${ops.length} calls here, ${pin.calls.length} pinned`); return; }
  const m = fresh(P.mod), t0 = performance.now(), recs = [];
  got[name] = { recs, ops };
  let equal = 0, qk = 0, last0 = null, firstRows = null, pending = null, transitionsSeen = 0n;
  try {
    for (let k = 0; k < ops.length; k++) {
      const op = ops[k];
      const snap = op[0] === 'q' && WITH_SNAP.has(name) ? Buffer.from(view(m)) : null;
      const digestBefore = op[0] === 'q' ? m.X.q_digest() : 0n;
      const ret = runOp(m, op, fnv1);
      callsMade++;
      const r = record(m, op, ret);
      recs.push(r);
      if (JSON.stringify(r) === JSON.stringify(pin.calls[k])) equal++;
      else fail('Q1', `${name}: call ${k} (${op.join(' ')}) reads ${JSON.stringify(r).slice(0, 150)}, the pins ${JSON.stringify(pin.calls[k]).slice(0, 150)}`);
      if (op[0] === 'q') {
        const taken = ret >= 0;
        if (snap) { if (taken) checkTaken(name, k, m, snap); else checkRefused(name, k, m, snap); }
        if (name === 'refuse') {
          // Q9: the returns and the codes B10 lists; a refused call moves no digest
          const [wantRet, wantWhy] = REFUSE_CODES[qk];
          const refusals = REFUSE_CODES.slice(0, qk + 1).filter((c) => c[0] < 0).length;
          if (wantRet < 0 ? ret !== -1 : !(ret > 0)) fail('Q9', `refuse call ${k}: returns ${ret}`);
          if (m.X.q_why() !== wantWhy || m.X.q_refusals() !== refusals) fail('Q9', `refuse call ${k}: q_why ${m.X.q_why()}, q_refusals ${m.X.q_refusals()}; B10 has ${wantWhy} and ${refusals}`);
          if (wantRet < 0 && m.X.q_digest() !== digestBefore) fail('Q9', `refuse call ${k}: a refused call moved q_digest`);
          tally.q9++;
        }
        qk++;
        if (taken && WITH_ROWS.has(name)) {
          const { S, M, W } = checkCall(name, k, m, op, ret);
          if (name === 'price5' && op[1] === 0) last0 = { M, W, afine: Buffer.from(afineBytes(m)), budget: op[2] };
          if (name === 'book5') {
            // Q3: what the next frame's hand-over books, from the module's ke: the refined less the handed up
            let want = 0.0, up = 0, down = 0;
            for (const row of M.rows) {
              if (row.coarse === 1 && row.take === 1) { want = want + row.ke; down++; }
              if (row.coarse === 0 && row.take === 0 && row.held === 0) { want = want - row.ke; up++; }
            }
            const ekin = m.X.m_e_kin(), epot = m.X.m_e_pot();
            pending = { want, up, down, tol: (14 * S.n + 16) * 2 ** -52 * Math.max(Math.abs(ekin), Math.abs(ekin + epot)), k };
          }
          if (name === 'ends5a1' || name === 'ends5a3') {
            if (ret !== M.qn || W.taken !== M.qn) fail('Q7', `${name} call ${k}: ${ret} of ${M.qn} candidates taken at a budget of every site`);
            tally.q7calls++;
          }
          if (name === 'ends5b1' || name === 'ends5b3') {
            if (W.spent !== W.held || W.over !== W.held) fail('Q7', `${name}: q_alloc(1, 0) spends ${W.spent}, the held ${W.held}, over ${W.over}`);
            if (name === 'ends5b3' && W.spent !== 0n) fail('Q7', `${name}: q_alloc(1, 0) spends ${W.spent} under rule 3`);
            for (const row of M.rows) if (row.take !== row.held) { fail('Q7', `${name}: q_alloc(1, 0) takes a candidate that is not held, or leaves a held one`); break; }
            read('Q7', `${name}: q_alloc(1, 0) takes ${ret} of ${M.qn} candidates, the held and no other: qspent ${W.spent}, qheld ${W.held}, qover ${W.over}`);
            tally.q7calls++;
          }
          if (name === 'cap5n' || name === 'cap5b') {
            if (!firstRows) firstRows = M;
            else {
              // Q8: after the write
              const j = recs[k - 1][0], rowJ = M.rows[j];
              if (rowJ.read !== CAP) fail('Q8', `${name}: candidate ${j}'s read is ${rowJ.read} after the write, not 2^40`);
              if (W.cap !== 1) fail('Q8', `${name}: qcap is ${W.cap} after the write`);
              const firstFree = M.order.find((c) => M.rows[c].held === 0);
              if (firstFree !== j) fail('Q8', `${name}: candidate ${firstFree} stands first of the candidates not held, not ${j}`);
              if (M.qn !== firstRows.qn) fail('Q8', `${name}: ${M.qn} candidates after the write, ${firstRows.qn} before`);
              else for (let i = 0; i < M.qn; i++) {
                if (i === j) continue;
                const a = Buffer.from(M.rows[i].bytes), b = Buffer.from(firstRows.rows[i].bytes);
                a.fill(0, 32, 36); b.fill(0, 32, 36);
                if (Buffer.compare(a, b) !== 0) { fail('Q8', `${name}: candidate ${i}'s row changed with the write on candidate ${j}`); break; }
              }
              read('Q8', `${name}: both calls return; after the write on candidate ${j} (${rowJ.g} members) its kt reads ${Number.isNaN(rowJ.kt) ? 'a NaN' : String(rowJ.kt)}, its read 2^40, qcap 1; it stands first of the ${M.rows.filter((x) => x.held === 0).length} not held; the other ${M.qn - 1} rows are the first call's but for take`);
              tally.q8++;
            }
          }
        }
      } else if (op[0] === 'm' && name === 'price5') {
        // Q6: the record's allocator on the same state
        const d = m.d, { M, W, afine, budget } = last0;
        if (budget !== op[2]) fail('Q6', `price5 call ${k}: the budgets are not one`);
        if (stateOf(m).comps.length !== M.qn) fail('Q6', `price5 call ${k}: ${M.qn} candidates, ${stateOf(m).comps.length} composites`);
        let bad = null, takes = 0;
        for (let i = 0; i < M.qn && !bad; i++) {
          const p = B.CAND5 + 48 * i, a = M.rows[i];
          if (d.getInt32(p, true) !== a.first || d.getInt32(p + 4, true) !== a.g || d.getBigUint64(p + 8, true) !== f64bits(a.dist) || d.getBigInt64(p + 16, true) !== a.work) bad = `candidate ${i}'s first, g, dist or work is not m_alloc's`;
          else if (d.getBigInt64(p + 24, true) !== 1n || a.read !== 1n) bad = `candidate ${i}'s read is not 1`;
          else if (d.getInt32(B.ORDER5 + 4 * i, true) !== M.order[i]) bad = `place ${i} of the order is not m_alloc's`;
          else if (W.over === 0n && d.getInt32(p + 32, true) !== a.take) bad = `candidate ${i}'s take is not m_alloc's, with nothing over the budget`;
          if (d.getInt32(p + 32, true) === a.take) takes++;
        }
        if (!bad && W.over === 0n && Buffer.compare(Buffer.from(afineBytes(m)), afine) !== 0) bad = 'the marks are not m_alloc\'s, with nothing over the budget';
        if (!bad && ret !== W.taken && W.over === 0n) bad = `m_alloc takes ${ret}, q_alloc ${W.taken}`;
        if (bad) fail('Q6', `price5 call ${k}: ${bad}`);
        (tally.q6over ??= []).push(W.over === 0n ? 0 : 1);
        tally.q6++;
      } else if (op[0] === 'frame') {
        if (name === 'book5' && pending) {
          const h = handRow(m);
          if (!h) { if (pending.up + pending.down !== 0) fail('Q3', `book5 call ${pending.k}: ${pending.up} composites handed up and ${pending.down} refined, and the frame books no hand-over row`); tally.q3none++; }
          else {
            const diff = Math.abs(h.quantity - pending.want);
            if (!(diff <= pending.tol)) fail('Q3', `book5 call ${pending.k}: the hand-over row books ${h.quantity}, the candidates' ke sum to ${pending.want}: apart by ${diff.toExponential(2)}, over ${pending.tol.toExponential(2)}`);
            if (diff > tally.q3worst) { tally.q3worst = diff; tally.q3tol = pending.tol; }
            tally.q3rows++;
          }
          pending = null;
        }
        if (name === 'ends5a1' || name === 'ends5a3') { transitionsSeen = m.X.m_transitions(); if (transitionsSeen !== 0n) fail('Q7', `${name} call ${k}: m_transitions is ${transitionsSeen}`); }
      }
    }
  } catch (e) {
    fail('Q1', `${name}: the script traps at call ${recs.length} (${String(e.message).slice(0, 100)})`);
    if (name === 'cap5n' || name === 'cap5b') fail('Q8', `${name}: a call does not return (${String(e.message).slice(0, 80)})`);
  }
  if (equal === ops.length) scriptsEqual++;
  recordsEqual += equal;
  afterScript(name, m);
  ms[name] = performance.now() - t0;
}

for (const name of NAMES) play(name);

// ---- Q7: the framed run at a budget of every site is the unframed run, frame by frame --------------------------
for (const name of ['ends5a1', 'ends5a3']) {
  const a = got[name], u = got.ends5u;
  if (!a || !u) { fail('Q7', `${name}: not run`); continue; }
  const fa = a.ops.map((op, k) => (op[0] === 'frame' ? a.recs[k] : null)).filter(Boolean), fu = u.ops.map((op, k) => (op[0] === 'frame' ? u.recs[k] : null)).filter(Boolean);
  if (fa.length !== 28 || fu.length !== 28) { fail('Q7', `${name}: ${fa.length} frames against ${fu.length}`); continue; }
  let same = 0;
  for (let f = 12; f < 28; f++) { if (fa[f][4] === fu[f][4]) same++; else fail('Q7', `${name}: after frame ${f + 1} m_state_digest is ${fa[f][4]}, the unframed run's ${fu[f][4]}`); }
  tally.q7frames += same;
  if (same === 16) read('Q7', `${name}: after each of the 16 framed frames m_state_digest is the unframed run's; every call takes every candidate; m_transitions 0`);
}

// ---- arms5: the arms' calls, bit for bit (Q1) ---------------------------------------------------------------------
function compareSet(tag, mine, pinned) {
  let cells = 0, equal = 0;
  const head = (w) => JSON.stringify([w.w0, w.stride, w.starts, w.frames, w.reads, w.u_start, w.u_read, w.rules.map((r) => [r.rule, r.arms])]);
  if (head(mine) !== head(pinned)) fail('Q1', `${tag}: the starts, the unframed run's digests or the arms are not the pins'`);
  for (let r = 0; r < mine.rules.length; r++) for (let a = 0; a < mine.rules[r].arms.length; a++) for (let i = 0; i < mine.starts; i++) {
    cells++;
    const x = JSON.stringify(mine.rules[r].cells[a][i]), y = JSON.stringify(pinned.rules[r]?.cells[a]?.[i]);
    if (x === y) equal++; else fail('Q1', `${tag}: rule ${mine.rules[r].rule}, arm ${mine.rules[r].arms[a]}, start ${i} reads ${x.slice(0, 120)}, the pins ${String(y).slice(0, 120)}`);
  }
  return { cells, equal };
}
let armsLine = '';
try {
  const t0 = performance.now(), mine = worthSet(P.mod, fnv1, ARMS5), c = compareSet('arms5', mine, pins.arms5);
  ms.arms5 = performance.now() - t0;
  armsLine = `; arms5's ${c.equal} of ${c.cells} arms from a start equal the pins' in every chain and reading`;
} catch (e) { fail('Q1', `arms5 traps (${String(e.message).slice(0, 100)})`); }

// ---- Q11: the worth (PRICE.md section 6: read once) ----------------------------------------------------------------
const median = (v) => { const b = v.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : 0.5 * (b[n / 2 - 1] + b[n / 2]); };
const PAIRS = [[1, 288], [1, 360], [3, 144], [3, 216], [3, 288]];
// what a set reads at a pair: the counts, the worth at frame 8 and the marks the price spent over read = 1's
function pairOf(set, rule, b) {
  const wr = set.rules.find((r) => r.rule === rule), ix = (nm) => wr.arms.indexOf(nm);
  const o = ix(`O${b}`), p = ix(`P${b}`), up = ix(`O${b + 72}`);
  const col = (a, k) => wr.cells[a].map((c) => f64of(c.reads[k][2]));
  const mean = (a) => wr.cells[a].reduce((s, c) => s + c.spent, 0) / wr.cells[a].reduce((s, c) => s + c.allocs, 0);
  const out = { rule, b, count: [], ratio: [] };
  set.reads.forEach((h, k) => { const dp = col(p, k), dq = col(o, k); out.count.push(dp.filter((x, i) => x < dq[i]).length); out.ratio.push(median(dp.map((x, i) => x / dq[i]))); });
  const k8 = set.reads.indexOf(8), last = set.reads.length - 1;
  out.mo = median(col(o, k8)); out.mp = median(col(p, k8)); out.mn = median(col(up, k8));
  out.worth = 72.0 * ((out.mo - out.mp) / (out.mo - out.mn));
  out.extra = mean(p) - mean(o);
  out.trans = [median(wr.cells[p].map((c) => c.reads[last][6])), median(wr.cells[o].map((c) => c.reads[last][6]))];
  out.work = [median(wr.cells[p].map((c) => f64of(c.reads[last][7]))), median(wr.cells[o].map((c) => f64of(c.reads[last][7])))];
  out.overs = wr.cells[p].reduce((s, c) => s + c.overs, 0); out.calls = wr.cells[p].reduce((s, c) => s + c.allocs, 0);
  return out;
}
let worthOf216 = null;
if (!NO_WORTH) {
  try {
    const t0 = performance.now(), mine = worthSet(P.mod, fnv1, WORTH5), c = compareSet('worth5', mine, pinsW.worth5);
    ms.worth5 = performance.now() - t0;
    armsLine += `; worth5's ${c.equal} of ${c.cells} equal pins5q_w.json's`;
    let refusals = 0, above = 0, arms = 0;
    for (const wr of mine.rules) for (const cells of wr.cells) { arms++; for (const cell of cells) { above += cell.above; for (const r of cell.reads) refusals += r[8]; } }
    if (refusals !== 0) fail('Q11', `m_refusals reads above 0 in an arm (${refusals} summed over the reads)`);
    if (above !== 0) fail('Q11', `${above} calls of P spend more than the marks selector 0 spent`);
    const r1 = mine.rules.find((r) => r.rule === 1), whole = r1.cells[r1.arms.indexOf('O432')];
    const moved = whole.reduce((s, c) => s + c.reads.filter((r) => f64of(r[2]) !== 0.0).length, 0);
    if (moved !== 0) fail('Q11', `O(432) under rule 1 reads d above 0.0 at ${moved} reads`);
    read('Q11', `${arms} arms from ${mine.starts} starts, ${mine.frames} frames each (${(ms.worth5 / 1000).toFixed(0)} s): m_refusals 0 at every read; no call of P spends above its s; O(432) under rule 1 reads d = 0.0 at each of its ${whole.length * mine.reads.length} reads`);
    for (const [rule, b] of PAIRS) {
      const q = pairOf(mine, rule, b), k8 = mine.reads.indexOf(8);
      if (rule === 3 && b === 216) worthOf216 = q.worth;
      if (!(q.count[k8] >= 15)) fail('Q11', `rule ${rule} at ${b}: ${q.count[k8]} of ${mine.starts} starts have d_P < d_O at frame 8, under 15`);
      if (!(q.mn < q.mo)) fail('Q11', `rule ${rule} at ${b}: on the medians at frame 8, d_O(${b + 72}) ${q.mn.toFixed(4)} is not under d_O(${b}) ${q.mo.toFixed(4)}`);
      else if (!(q.worth > 0 && q.worth > q.extra)) fail('Q11', `rule ${rule} at ${b}: the worth ${q.worth.toFixed(1)} marks is not above 0 and above the ${q.extra.toFixed(2)} marks a call the price spent over read = 1's`);
      read('Q11', `rule ${rule} at ${b}: starts with d_P < d_O at frames ${mine.reads.join(', ')}: ${q.count.join(', ')}; median d_P / d_O ${q.ratio.map((x) => x.toFixed(4)).join(', ')}; at frame 8 d_O(${b}) ${q.mo.toFixed(4)}, d_P(${b}) ${q.mp.toFixed(4)}, d_O(${b + 72}) ${q.mn.toFixed(4)}: worth ${q.worth.toFixed(1)} marks, the price spent ${q.extra.toFixed(2)} marks a call over read = 1's; transitions ${q.trans[0]} against ${q.trans[1]}; booked ${q.work[0].toFixed(1)} against ${q.work[1].toFixed(1)} kJ/mol; calls with q_over above 0: ${q.overs} of ${q.calls}`);
    }
  } catch (e) { fail('Q1', `worth5 traps (${String(e.message).slice(0, 100)})`); fail('Q11', 'worth5 is not read'); }
} else if (pinsW) { try { worthOf216 = pairOf(pinsW.worth5, 3, 216).worth; } catch { worthOf216 = null; } }

// ---- Q2 (2): the flow's gate on the price module ----------------------------------------------------------------------
if (!NO_FLOW) {
  const t0 = performance.now();
  const r = spawnSync(process.execPath, [join(here, 'gate5f.mjs'), P.path, '--no-cost'], { cwd: here, encoding: 'utf8', maxBuffer: 1 << 26 });
  const lines = String(r.stdout || '').split('\n'), green = [];
  for (let i = 1; i <= 12; i++) {
    const line = lines.find((l) => l.startsWith(`F${i} `)) ?? '';
    if (/: PASS$/.test(line)) green.push(i); else fail('Q2', `gate5f.mjs on ${P.file}: ${line.slice(0, 300) || `F${i} unread`}`);
  }
  // its F13 is the flow module's regime: red here for this module's pages and exports, and for nothing else
  const f13 = lines.find((l) => l.startsWith('F13 ')) ?? '';
  const wantF13 = `F13 regime: FAIL (memory ${PAGES} ${PAGES}, want 1179 1179; the exports are not the phases' 107 and section 1's 21: missing none, more ${Q_EXPORTS.join(' ')}; the memory holds ${MEM_END} bytes)`;
  if (f13 !== wantF13) fail('Q2', `gate5f.mjs on ${P.file}: its F13 reads more than this module's pages and exports: ${f13.slice(0, 300) || 'unread'}`);
  if (green.length === 12 && f13 === wantF13) read('Q2', `gate5f.mjs --no-cost on ${P.file}: F1 to F12 green (${((performance.now() - t0) / 1000).toFixed(0)} s); its F13, the flow module's regime, reads this module's ${PAGES} pages and twelve q_* exports and no other difference`);
} else read('Q2', 'gate5f.mjs on the price module: not run (--no-flow)');
if (!('Q2' in fails)) read('Q2', `across each of ${q2Taken} q_alloc calls taken in price5, rows5 and refuse no byte below ${hx(B.QW5)} changes but the afine words of MOL5, and no byte past ${hx(B.QEND)}; across each of ${q2Refused} refused calls no byte of the memory changes but qrefusals and qwhy; after each of the ${q2After} scripts page 1179 (${hx(B.FLOW_END)} to ${hx(B.QW5)}), every byte from ${hx(B.QEND)} to the memory's end and every byte of the words B2 does not name are 0`);

// ---- the readings of Q1 and Q3 to Q9 --------------------------------------------------------------------------------
read('Q1', `${scriptsEqual} of ${NAMES.length} scripts equal the pins after every call: ${recordsEqual} of ${callsMade} records${armsLine}`);
if (tally.q3rows === 0) fail('Q3', 'book5 books no hand-over row');
else if (!('Q3' in fails)) read('Q3', `book5: ${tally.q3rows} hand-over rows, each the candidates' ke summed (the refined less the handed up) within its bound; largest difference ${tally.q3worst.toExponential(2)} kJ/mol against ${tally.q3tol.toExponential(2)}; ${tally.q3none} frames book no row and hand nothing over`);
if (!('Q4' in fails)) read('Q4', `at ${tally.q4} calls the order is this file's sort of the module's rows, and every take, qspent, qheld, qover, qtaken and the return are its spend; every molecule's afine is its composite's take`);
if (!('Q5' in fails)) read('Q5', `at ${tally.q5} calls the ${tally.q5rows} rows formed here from MOL5, the header, R5, V5, RELV5 and the type rows are the module's: first, g, dist, work, coarse, held, ke and kt by bits, read; every reading is its row's and 0 outside the candidates`);
if (tally.q6 !== 18) fail('Q6', `price5 makes ${tally.q6} calls of m_alloc, not 18`);
else if (!('Q6' in fails)) read('Q6', `price5: at each of the 18 pairs q_alloc(0, B) and m_alloc(1, B) agree in first, g, dist's bits, work and the order, and read is 1; at the ${tally.q6over.filter((x) => x === 0).length} with nothing over the budget every take and every afine agree (${tally.q6over.filter((x) => x === 1).length} have the held over the budget)`);
if (tally.q7frames !== 32 || tally.q7calls !== 36) fail('Q7', `${tally.q7frames} of 32 frames and ${tally.q7calls} of 36 calls are read`);
if (tally.q8 !== 2) fail('Q8', `${tally.q8} of cap5's two instances are read`);
if (tally.q9 !== REFUSE_CODES.length) fail('Q9', `refuse makes ${tally.q9} calls of q_alloc, not ${REFUSE_CODES.length}`);
else if (!('Q9' in fails)) read('Q9', `refuse: the 8 calls of q_alloc return and leave q_why and q_refusals as B10 lists them (codes 3, 1, 1, 2, 1, 5, the call taken, 4); q_refusals reads 7; no refused call moves q_digest`);

// ---- Q12: cost ----------------------------------------------------------------------------------------------------------
let costLine = `Q12 report: ${P.file} ${P.bytes.length} bytes; scripts ms: ${Object.entries(ms).map(([nm, t]) => `${nm} ${t.toFixed(0)}`).join(', ')}`;
if (!NO_COST) {
  // B13: five runs in turn, a process each; the medians are read
  const runs = [];
  for (let i = 0; i < 5; i++) {
    const r = spawnSync(process.execPath, [join(here, 'step_time5q.mjs'), P.path], { cwd: here, encoding: 'utf8' });
    const line = String(r.stdout || '').split('\n').find((l) => l.startsWith('cost '));
    if (!line) { fail('Q12', `step_time5q.mjs gives no reading in run ${i + 1}`); continue; }
    runs.push(Object.fromEntries(line.slice(5).split(' ').map((kv) => kv.split('='))));
  }
  if (runs.length === 5) {
    const call = median(runs.map((r) => Number(r.call_ns))), frame = median(runs.map((r) => Number(r.frame_ns))), ratio = call / frame;
    if (worthOf216 === null) fail('Q12', 'the worth at 216 under rule 3 is not read (pins5q_w.json)');
    else {
      const bar = worthOf216 / 216;
      if (!(ratio < bar)) fail('Q12', `a q_alloc(1, s) call's time over a frame's is ${ratio.toFixed(5)}, not under worth(216)/216 = ${bar.toFixed(4)}`);
      read('Q12', `the median over five processes: a q_alloc(1, s) call ${call.toFixed(0)} ns, a frame ${frame.toFixed(0)} ns: ${ratio.toFixed(5)} of a frame, against worth(216)/216 = ${bar.toFixed(4)} (worth ${worthOf216.toFixed(1)} marks)`);
    }
    costLine += `\nQ12 runs: ${runs.map((r) => `${r.call_ns}/${r.frame_ns}`).join(' ')} ns a call / a frame`;
  }
}

// ---- report ----------------------------------------------------------------------------------------------------------------
let pass = 0;
for (const g of GATES) {
  const label = `${g} ${GNAMES[g]}:`;
  if (g in fails) {
    const f = [...new Set(fails[g])];
    console.log(`${label} FAIL (${f.slice(0, 4).join('; ')}${f.length > 4 ? `; and ${f.length - 4} more` : ''})`);
  } else { pass++; console.log(`${label} PASS`); }
  for (const r of reads[g] ?? []) console.log(`  ${g} read: ${r}`);
}
if (NO_WORTH) console.log('Q11: not read (--no-worth)');
if (NO_COST) console.log('Q12: not read (--no-cost)');
console.log(costLine);
console.log(`S5q kernel tests: ${pass}/${GATES.length}${TAILTEXT}`);
process.exit(pass === GATES.length ? 0 : 1);
