// paths.mjs: where every path of the relational SIMD family and its relatives puts its pulses,
// against Lean's beat (StraightLine.beat_list, CubeWalk.pos, CubeWalk.oddCount) and Lean's strata
// (RelationalEndToEnd.pairA, pairB, schedule). Then the amendment (a) fd_hit reads bit h+1, and (b)
// the pulse before the shift, built in scratch and measured the same way.
//
// A pulse's place is n, the number of the beat's sub-steps taken before it (CubeWalk.pos n is where
// the forward piece is then). For an inverse beat, n is the number of sub-steps still applied when the
// inverse pulse acts; a mirror has the same n forward and backward.
//
// Nothing in the repository is written. Builds go to ./build, a mirror of the JS hosts to ./mirror,
// the output to ./out.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { BEAT, POS_DEF, pos, oddCount, LEAN_PAIRS, place, KIND, checkModel } from './lean.mjs';
import { build, sha256, REPO, KDIR, FAM, PROTO } from './build.mjs';
import * as E from './edits.mjs';

const HERE = '/tmp/claude-0/s/139123152730/scratchpad/work/amend1/paths';
const OUT = join(HERE, 'out'), MIRROR = join(HERE, 'mirror');
mkdirSync(OUT, { recursive: true });
const lines = [];
const say = (...a) => { const s = a.join(' '); lines.push(s); console.log(s); };
const J = {}; // JSON record
const t0 = Date.now();
say('# paths.mjs', new Date().toISOString(), 'node', process.version);
say('uptime at start:', execSync('uptime').toString().trim());

const fdref = await import(pathToFileURL(join(REPO, 'conformance/unify/reader_explore/tier-reader/fdref.mjs')).href);

// ------------------------------------------------------------------ helpers
const { schedA, schedB } = LEAN_PAIRS;
const LEAN_SET = { 0: schedA, 1: schedB };
const fmtPlaces = (ns) => ns.map((n) => { const p = place(n); return `${n}(f${p.frame} i${p.i} odd${oddCount(pos(n))})`; }).join(' ');
function perFrame(ns) {
  // the places i (1..5, 5 the far corner; 0 the start corner) per frame, and their oddCounts
  const by = [[], [], []];
  for (const n of ns) { const p = place(n); by[p.frame].push(n === 0 ? 0 : p.i); }
  return by.map((is) => is.join(','));
}
function describe(ns) {
  const frames = perFrame(ns);
  const same = frames.every((f) => f === frames[0]);
  const odd = [...new Set(ns.map((n) => oddCount(pos(n))))].sort();
  return { n: ns, frames, placesPerFrame: same ? frames[0] : frames.join(' | '), oddCounts: odd,
    kinds: ns.map((n) => KIND[oddCount(pos(n))]) };
}
const eqSet = (a, b) => a.length === b.length && [...a].sort((x, y) => x - y).every((x, i) => x === [...b].sort((x, y) => x - y)[i]);
function verdict(ns, pair) {
  if (pair === null) return ns.length === 0 ? 'no pulse' : 'n/a';
  return eqSet(ns, LEAN_SET[pair]) ? 'MATCHES Lean' : 'DIFFERS from Lean';
}
function bitsDiff(a, b) {
  const A = new BigUint64Array(a.buffer, a.byteOffset, a.length), B = new BigUint64Array(b.buffer, b.byteOffset, b.length);
  let n = 0; for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) n++;
  return n;
}
const maxAbs = (a, b) => { let m = 0; for (let i = 0; i < a.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m; };
const inst = (bytes, imports = {}) => new WebAssembly.Instance(new WebAssembly.Module(bytes), imports).exports;
const R = {}; // results per path
function record(key, obj) { R[key] = obj; }

// ------------------------------------------------------------------ 1. Lean
say('\n## 1. Lean: the beat, the places, the strata');
say(POS_DEF);
for (const [name, val, ok] of checkModel()) say(`  ${ok ? 'ok ' : 'BAD'} ${name}: ${val}`);
say('  n  sub-step before  pos(n)      oddCount  place');
for (let n = 0; n <= 15; n++) {
  const p = place(n), st = n ? BEAT[n - 1] : null;
  const tag = schedA.includes(n) ? 'pairA' : schedB.includes(n) ? 'pairB' : '';
  say(`  ${String(n).padStart(2)} ${st ? ('XYZ'[st[0]] + st[1]).padEnd(16) : '-'.padEnd(16)} ${JSON.stringify(pos(n)).padEnd(11)} ${oddCount(pos(n))}         frame ${p.frame} i ${p.i} ${KIND[oddCount(pos(n))]} ${tag}`);
}
J.lean = { beat: BEAT, pairA: LEAN_PAIRS.pairA, pairB: LEAN_PAIRS.pairB, schedA, schedB, checks: checkModel() };

// ------------------------------------------------------------------ 2. committed bytes
const BYTES = {
  relational: readFileSync(join(KDIR, 'kernel_relational_simd.wasm')),
  contact: readFileSync(join(KDIR, 'kernel_contact_simd.wasm')),
  walkers: readFileSync(join(KDIR, 'kernel_walkers_simd.wasm')),
  collective: readFileSync(join(KDIR, 'kernel_collective_simd.wasm')),
  ladder: readFileSync(join(KDIR, 'kernel_ladder.wasm')),
  reader: readFileSync('/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/kernel_reader_simd.wasm'),
  docsRelational: readFileSync(join(REPO, 'docs/ladder/kernel_relational_simd.wasm')),
  docsReader: readFileSync(join(REPO, 'docs/holon-draw/kernel_reader_simd.wasm')),
};
say('\n## 2. The committed bytes measured');
for (const [k, b] of Object.entries(BYTES)) say(`  ${k.padEnd(15)} ${sha256(b)} ${b.length} B`);
J.bytes = Object.fromEntries(Object.entries(BYTES).map(([k, b]) => [k, { sha256: sha256(b), size: b.length }]));

// ------------------------------------------------------------------ 3. the family's hop codes against Lean
say('\n## 3. Hop codes against Lean\'s beat');
{
  const e = inst(BYTES.relational);
  e.rs_init(2, 0);
  const cube = new Int32Array(e.memory.buffer, e.rs_cube_ptr(), 48);
  let bad = 0;
  for (let n = 0; n <= 15; n++) { const p = pos(n); if (cube[3 * n] !== p[0] || cube[3 * n + 1] !== p[1] || cube[3 * n + 2] !== p[2]) bad++; }
  say(`  family $hopcode via $build_geometry's CUBE[n] (rs_cube_ptr): ${16 - bad} of 16 places equal Lean's pos(n)`);
  const r = inst(BYTES.reader);
  let rb = 0;
  for (let p = 0; p < 15; p++) { const c = r.rd_hopcode(p); if ((c >> 2) !== BEAT[p][0] || (c & 3) !== BEAT[p][1]) rb++; }
  say(`  reader rd_hopcode(0..14) = axis*4+size: ${15 - rb} of 15 equal StraightLine.beat_list; rd_hopcode(15) = ${r.rd_hopcode(15)}`);
  const ld = inst(BYTES.ladder);
  ld.ld_encounter_set(1, 0, 15.0, 0, 0, 0, 0);
  const lc = new Int32Array(ld.memory.buffer, ld.ld_encounter_cube_ptr(), 48);
  let lb = 0;
  for (let n = 0; n <= 15; n++) { const p = pos(n); if (lc[3 * n] !== p[0] || lc[3 * n + 1] !== p[1] || lc[3 * n + 2] !== p[2]) lb++; }
  say(`  ladder scene 14 ECUBE[n] (ld_encounter_cube_ptr): ${16 - lb} of 16 equal Lean's pos(n)`);
  let fb = 0; for (let h = 0; h < 15; h++) if (fdref.HOPS[h][0] !== BEAT[h][0] || fdref.HOPS[h][1] !== BEAT[h][1]) fb++;
  say(`  fdref.mjs HOPS: ${15 - fb} of 15 equal Lean's beat`);
  // the JS hosts' formula a=(f+min(r,4-r))%3, size r===2?2:1, read from each file
  for (const f of ['engine/kernel/walkers.mjs', 'engine/kernel/collective.mjs', 'conformance/unify/reader_explore/triple-cell/tri.mjs']) {
    const src = readFileSync(join(REPO, f), 'utf8');
    const okA = /\(f\+Math\.min\(r,4-r\)\)%3|\(Math\.floor\(step\/5\)\+Math\.min\(r,4-r\)\)%3/.test(src), okW = /r===2\?2:1/.test(src);
    let good = 0;
    for (let step = 0; step < 15; step++) { const fr = Math.floor(step / 5), rr = step % 5; if ((fr + Math.min(rr, 4 - rr)) % 3 === BEAT[step][0] && (rr === 2 ? 2 : 1) === BEAT[step][1]) good++; }
    say(`  ${f}: hop formula present ${okA && okW}; it gives Lean's sub-step at ${good} of 15 steps`);
  }
  J.hopcodes = { cubeEqualLean: 16 - bad, readerEqualLean: 15 - rb, ladderEqualLean: 16 - lb, fdrefEqualLean: 15 - fb };
}

// ------------------------------------------------------------------ 4. scratch builds
say('\n## 4. Scratch builds (wasm-tools parse + validate; the repository is not written)');
const B = {};
const mk = (key, tier, edits) => { B[key] = build(tier, key, edits); say(`  ${key.padEnd(26)} ${B[key].sha256} ${B[key].size} B`); };
mk('relational', 'relational', []);
mk('contact', 'contact', []);
mk('walkers', 'walkers', []);
mk('reader', 'reader', []);
mk('relational_instr', 'relational', E.INSTR_FAMILY);
mk('contact_instr', 'contact', [...E.INSTR_FAMILY, ...E.INSTR_CONTACT]);
mk('reader_instr', 'reader', E.INSTR_FAMILY);
mk('relational_a', 'relational', E.AMEND_A_FAMILY);
mk('contact_a', 'contact', [...E.AMEND_A_FAMILY, ...E.AMEND_A_CONTACT]);
mk('walkers_a', 'walkers', [...E.AMEND_A_FAMILY, ...E.AMEND_A_CONTACT]);
mk('reader_a', 'reader', E.AMEND_A_FAMILY);
mk('relational_a_instr', 'relational', [...E.INSTR_FAMILY, ...E.AMEND_A_FAMILY]);
mk('contact_a_instr', 'contact', [...E.INSTR_FAMILY, ...E.INSTR_CONTACT, ...E.AMEND_A_FAMILY, ...E.AMEND_A_CONTACT]);
mk('reader_a_instr', 'reader', [...E.INSTR_FAMILY, ...E.AMEND_A_FAMILY]);
mk('relational_b', 'relational', E.AMEND_B_FAMILY);
mk('contact_b', 'contact', [...E.AMEND_B_FAMILY, ...E.AMEND_B_CONTACT]);
mk('reader_b', 'reader', [...E.AMEND_B_FAMILY, ...E.AMEND_B_READER]);
mk('relational_b_instr', 'relational', [...E.INSTR_FAMILY, ...E.AMEND_B_FAMILY]);
mk('contact_b_instr', 'contact', [...E.INSTR_FAMILY, ...E.INSTR_CONTACT, ...E.AMEND_B_FAMILY, ...E.AMEND_B_CONTACT]);
mk('reader_b_instr', 'reader', [...E.INSTR_FAMILY, ...E.AMEND_B_FAMILY, ...E.AMEND_B_READER]);
mk('reader_prd2_old', 'reader', E.PLANT_PRD2);
mk('reader_prd2_old_instr', 'reader', [...E.INSTR_FAMILY, ...E.PLANT_PRD2]);
mk('reader_a_prd2', 'reader', [...E.AMEND_A_FAMILY, ...E.PLANT_PRD2]);
mk('reader_a_prd2_instr', 'reader', [...E.INSTR_FAMILY, ...E.AMEND_A_FAMILY, ...E.PLANT_PRD2]);
mk('reader_a_late', 'reader', [...E.AMEND_A_FAMILY, ...E.PLANT_LATE]);
mk('reader_a_late_instr', 'reader', [...E.INSTR_FAMILY, ...E.AMEND_A_FAMILY, ...E.PLANT_LATE]);
const same = (k, b) => B[k].sha256 === sha256(b);
say(`  plain rebuilds equal the committed bytes: relational ${same('relational', BYTES.relational)}, contact ${same('contact', BYTES.contact)}, walkers ${same('walkers', BYTES.walkers)}, reader ${same('reader', BYTES.reader)}`);
J.builds = Object.fromEntries(Object.entries(B).map(([k, b]) => [k, { sha256: b.sha256, size: b.size }]));

// ------------------------------------------------------------------ log helpers
function clearLog(mem) { new DataView(mem.buffer).setInt32(E.LOG, 0, true); }
function readLog(mem) {
  const dv = new DataView(mem.buffer), n = dv.getInt32(E.LOG, true), ev = [];
  if (n > 4000) throw new Error('log overflow ' + n);
  for (let i = 0; i < n; i++) {
    const p = E.LOG + 16 + 16 * i, k = dv.getInt32(p, true);
    ev.push({ kind: k & 0xff, L: k >>> 8, a: dv.getInt32(p + 4, true), b: dv.getInt32(p + 8, true), c: dv.getInt32(p + 12, true) });
  }
  return ev;
}
// field walk trace (kinds 1, 2) of one field of side L, one beat forward or back
function fieldPulses(ev, L, dir) {
  let n = dir === 'fwd' ? 0 : 15, ok = true, shifts = 0; const ns = [];
  for (const e of ev) {
    if (e.L !== L) continue;
    if (e.kind === 1) {
      shifts++;
      if (dir === 'fwd') { if (n === 15) n = 0; const [ax, sz] = BEAT[n]; if (e.a !== ax || e.b !== sz || e.c !== 0) ok = false; n++; }
      else { if (n === 0) n = 15; n--; const [ax, sz] = BEAT[n]; if (e.a !== ax || e.b !== sz || e.c !== 1) ok = false; }
    } else if (e.kind === 2) { ns.push(n); if (e.a !== (dir === 'fwd' ? 0 : 1)) ok = false; }
  }
  return { ns, ok, shifts };
}
// contact tier trace (kinds 5, 6, 7)
function pairPulses(ev, dir) {
  let k = 0, ok = true, lastPort = false; const ns = [];
  for (const e of ev) {
    if (e.kind === 5) {
      const idx = Math.floor(k / 2), hop = dir === 'fwd' ? idx : 14 - idx, [ax, sz] = BEAT[hop];
      if ((e.b & 15) !== ax || (e.b >> 4) !== sz || e.c !== (dir === 'fwd' ? 0 : 1)) ok = false;
      k++; lastPort = false;
    } else if (e.kind === 6 || e.kind === 7) {
      if (e.kind === 6 && lastPort) { lastPort = false; continue; } // $port(p, 0) calls $contact(0) inside
      if (k % 2) ok = false;
      const done = k / 2; ns.push(dir === 'fwd' ? Math.floor(done) : 15 - Math.floor(done));
      lastPort = e.kind === 7;
    }
  }
  return { ns, ok, hops: k / 2 };
}

// ------------------------------------------------------------------ 5. the family's legacy trajectory paths (committed bytes)
say('\n## 5. rs_step / rs_beat, $build_geometry HITS, rs_prefix_pulses (committed kernel_relational_simd.wasm, black box)');
for (const pair of [0, 1]) {
  const e = inst(BYTES.relational);
  if (e.rs_init(2, pair) !== 0) throw new Error('rs_init');
  if (e.rs_begin(0) !== 0) throw new Error('rs_begin');
  const ns = []; let prev = e.rs_pulses(), h = 0;
  while (h < 15) { h = e.rs_step(); const p = e.rs_pulses(); if (p !== prev) ns.push(h); prev = p; }
  const d = describe(ns);
  say(`  rs_step pair ${pair}: pulses after n = ${fmtPlaces(ns)}; places per frame ${d.placesPerFrame}; ${verdict(ns, pair)}`);
  record(`rs_step pair ${pair}`, { ns, ...d, verdict: verdict(ns, pair) });
  const e2 = inst(BYTES.relational); e2.rs_init(2, pair);
  const cnt = new Int32Array(e2.memory.buffer, 48, 1)[0];
  const hits = new Int32Array(e2.memory.buffer, e2.rs_contacts_ptr(), 24);
  const hn = [], posOk = [];
  for (let i = 0; i < cnt; i++) { const n = hits[4 * i]; hn.push(n); const p = pos(n); posOk.push(hits[4 * i + 1] === p[0] && hits[4 * i + 2] === p[1] && hits[4 * i + 3] === p[2]); }
  say(`  HITS pair ${pair}: ${cnt} records, h = ${hn.join(',')}, (x,y,z) = Lean's pos(h) in ${posOk.filter(Boolean).length} of ${cnt}; ${verdict(hn, pair)}`);
  record(`HITS pair ${pair}`, { ns: hn, ...describe(hn), verdict: verdict(hn, pair) });
  const pre = []; for (let hop = 0; hop <= 15; hop++) pre.push(e2.rs_prefix_pulses(1, pair, hop));
  const pn = []; for (let hop = 0; hop <= 15; hop++) if (pre[hop] > (hop ? pre[hop - 1] : 0)) pn.push(hop);
  say(`  rs_prefix_pulses(1,${pair},hop) for hop 0..15 = ${pre.join(',')}: it rises at n = ${pn.join(',')}; ${verdict(pn, pair)}`);
  record(`rs_prefix_pulses pair ${pair}`, { ns: pn, ...describe(pn), verdict: verdict(pn, pair) });
}
{
  // ladder scene 14 (kernel_ladder.wasm): contacts and prefix
  for (const pair of [0, 1]) {
    const ld = inst(BYTES.ladder);
    ld.ld_encounter_set(1, pair, 15.0, 0, 0, 0, 0);
    const c = new Int32Array(ld.memory.buffer, ld.ld_encounter_contacts_ptr(), 24);
    const hn = [], posOk = [];
    for (let i = 0; i < 6; i++) { hn.push(c[4 * i]); const p = pos(c[4 * i]); posOk.push(c[4 * i + 1] === p[0] && c[4 * i + 2] === p[1] && c[4 * i + 3] === p[2]); }
    const pre = []; for (let hop = 0; hop <= 15; hop++) { ld.ld_encounter_set(1, pair, hop, 0, 0, 0, 0); pre.push(ld.ld_encounter_pulses()); }
    const pn = []; for (let hop = 0; hop <= 15; hop++) if (pre[hop] > (hop ? pre[hop - 1] : 0)) pn.push(hop);
    say(`  ladder scene 14 pair ${pair}: ECONTACT h = ${hn.join(',')} at Lean's pos(h) in ${posOk.filter(Boolean).length} of 6; ld_encounter_pulses rises at n = ${pn.join(',')}; ${verdict(hn, pair)}`);
    record(`ladder scene 14 pair ${pair}`, { ns: hn, ...describe(hn), verdict: verdict(hn, pair), prefix: pn });
  }
}

// ------------------------------------------------------------------ 6. fd_beat / fd_beat_inv: traces and the black box
say('\n## 6. fd_beat / fd_beat_inv');
const L6 = 6, TWIST = [0.3, -0.7, 1.1], THETA = Math.PI / 24, Q = -1 / 3, MIX = 0.25;
function randomField(L, seed) { const r = fdref.rng(seed), f = new Float64Array(12 * L ** 3); for (let i = 0; i < f.length; i++) f[i] = r() - 0.5; return f; }
const F0 = randomField(L6, 20261221);
function famRun(bytes, sched, f, dirs = ['fwd']) {
  const e = inst(bytes);
  if (e.fd_init(L6, sched, THETA, Q, MIX) !== 0) throw new Error('fd_init');
  if (e.fd_set_twist(...TWIST) !== 0) throw new Error('twist');
  const view = () => new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12 * L6 ** 3);
  view().set(f);
  const rot = new Float64Array(e.memory.buffer, 0x2e8040, 8), tw = new Float64Array(e.memory.buffer, 0x2e8000, 6);
  const P = { schedule: sched, rot: [rot[0], rot[1], rot[2], rot[4], rot[5], rot[6]], tw: Array.from(tw) };
  const out = {}, logs = {};
  for (const d of dirs) {
    clearLog(e.memory);
    if (d === 'fwd') e.fd_beat(1); else e.fd_beat_inv(1);
    out[d] = Float64Array.from(view()); logs[d] = readLog(e.memory);
  }
  return { out, logs, P };
}
function composeFwd(f, L, P, set) {
  let g = Float64Array.from(f);
  if (set.includes(0)) fdref.encounter(g, P.rot, false);
  for (let h = 0; h < 15; h++) { g = fdref.shift(g, L, BEAT[h][0], BEAT[h][1], P.tw, false); if (set.includes(h + 1)) fdref.encounter(g, P.rot, false); }
  return g;
}
function composeInv(f, L, P, set) {
  let g = Float64Array.from(f);
  for (let h = 14; h >= 0; h--) { if (set.includes(h + 1)) fdref.encounter(g, P.rot, true); g = fdref.shift(g, L, BEAT[h][0], BEAT[h][1], P.tw, true); }
  if (set.includes(0)) fdref.encounter(g, P.rot, true);
  return g;
}
const MASKS = [0x4a52, 0x318c];
const LATE = (s) => s === 2 ? [...Array(15)].map((_, h) => h + 1) : [...Array(15)].map((_, h) => h).filter((h) => (MASKS[s] >> h) & 1).map((h) => h + 1);
const LEANP = (s) => s === 2 ? [...Array(15)].map((_, h) => h + 1) : LEAN_SET[s];
const BEFORE = (s) => s === 2 ? [...Array(15)].map((_, h) => h) : LEAN_SET[s];
J.fd = {};
for (const s of [0, 1, 2]) {
  const pair = s === 2 ? null : s;
  // traces on the instrumented committed bytes (shift and encounter events)
  const tr = famRun(B.relational_instr.bytes, s, F0, ['fwd']);
  const fwd = fieldPulses(tr.logs.fwd, L6, 'fwd');
  const tri = famRun(B.relational_instr.bytes, s, tr.out.fwd, ['inv']);
  const inv = fieldPulses(tri.logs.inv, L6, 'inv');
  // the committed bytes, black box
  const c = famRun(BYTES.relational, s, F0, ['fwd']);
  const ci = famRun(BYTES.relational, s, c.out.fwd, ['inv']);
  const late = composeFwd(F0, L6, c.P, LATE(s)), lean = composeFwd(F0, L6, c.P, LEANP(s));
  const lateI = composeInv(c.out.fwd, L6, c.P, LATE(s)), leanI = composeInv(c.out.fwd, L6, c.P, LEANP(s));
  const neutral = bitsDiff(tr.out.fwd, c.out.fwd) + bitsDiff(tri.out.inv, ci.out.inv);
  const d = describe(fwd.ns);
  say(`  schedule ${s} committed, trace: forward pulses after n = ${fmtPlaces(fwd.ns)}`);
  say(`    inverse pulses at n = ${inv.ns.join(',')} (mirror ${eqSet(fwd.ns, inv.ns)}); sub-steps follow Lean's beat: ${fwd.ok && inv.ok} (${fwd.shifts}+${inv.shifts} shifts)`);
  say(`    places per frame ${d.placesPerFrame}, oddCounts {${d.oddCounts}}; ${s === 2 ? 'every sub-step' : verdict(fwd.ns, pair)}`);
  say(`    black box: committed fd_beat(1) against Lean's beat composed in JS (fdref shift, encounter; the kernel's TW and ROT): late set {${LATE(s)}} ${bitsDiff(c.out.fwd, late)} differing doubles of ${late.length}; Lean's set {${LEANP(s)}} ${bitsDiff(c.out.fwd, lean)} differing, max |diff| ${maxAbs(c.out.fwd, lean).toExponential(3)}`);
  say(`    black box: committed fd_beat_inv(1) against the inverse compositions: late ${bitsDiff(ci.out.inv, lateI)} differing; Lean's ${bitsDiff(ci.out.inv, leanI)} differing`);
  say(`    instrumentation neutral: ${neutral} differing doubles between the instrumented and committed bytes`);
  const rt = maxAbs(ci.out.inv, F0);
  record(`fd_beat schedule ${s}`, { ns: fwd.ns, inv: inv.ns, ...d, verdict: s === 2 ? 'every sub-step n=1..15' : verdict(fwd.ns, pair),
    blackBox: { lateDiff: bitsDiff(c.out.fwd, late), leanDiff: bitsDiff(c.out.fwd, lean), lateInvDiff: bitsDiff(ci.out.inv, lateI), leanInvDiff: bitsDiff(ci.out.inv, leanI), leanMaxAbs: maxAbs(c.out.fwd, lean) },
    roundTripMaxAbs: rt, neutral });
  J.fd[s] = R[`fd_beat schedule ${s}`];
}

// ------------------------------------------------------------------ 7. the reader prototype rd_hop / rd_hop_inv
say('\n## 7. Reader prototype rd_hop / rd_hop_inv (60_reader_simd.wat rd_step, rd_unstep)');
function readerRun(bytes, { L = 6, tiers = 1, encmask = 1, sched = 1, theta = THETA, q = Q, mix = MIX, hops = 15, field = null, inv = true }) {
  const e = inst(bytes);
  if (e.rd_init(L, tiers, encmask, sched, theta, q, mix) !== 0) throw new Error('rd_init');
  e.fd_set_twist(...TWIST);
  if (field) new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * L ** 3).set(field);
  clearLog(e.memory); e.rd_hop(hops); const fwd = readLog(e.memory);
  const out = Float64Array.from(new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * L ** 3));
  let back = null;
  if (inv) { clearLog(e.memory); e.rd_hop_inv(hops); back = readLog(e.memory); }
  return { fwd, back, out, e };
}
J.reader = {};
for (const s of [0, 1]) {
  const r = readerRun(B.reader_instr.bytes, { sched: s });
  const f = fieldPulses(r.fwd, 6, 'fwd'), b = fieldPulses(r.back, 6, 'inv');
  say(`  tiers 1, encmask 1, schedule ${s}: rd_hop(15) pulses after n = ${fmtPlaces(f.ns)}; rd_hop_inv(15) at n = ${b.ns.join(',')}; Lean's beat ${f.ok && b.ok}; ${verdict(f.ns, s)}`);
  record(`rd_hop schedule ${s}`, { ns: f.ns, inv: b.ns, ...describe(f.ns), verdict: verdict(f.ns, s) });
  const r2 = readerRun(B.reader_instr.bytes, { L: 6, tiers: 2, encmask: 2, sched: s, hops: 45 });
  const f1 = fieldPulses(r2.fwd, 2, 'fwd'), f0 = fieldPulses(r2.fwd, 6, 'fwd'), b1 = fieldPulses(r2.back, 2, 'inv');
  say(`  tiers 2, encmask 2 (tier 1 only), schedule ${s}: rd_hop(45): tier 1 (side 2) ${f1.shifts} hops, pulses after n = ${f1.ns.join(',')}; tier 0 (side 6) ${f0.shifts} hops, ${f0.ns.length} pulses; rd_hop_inv(45) tier 1 at n = ${b1.ns.join(',')}; ${verdict(f1.ns, s)}`);
  record(`rd_hop tier 1 schedule ${s}`, { ns: f1.ns, inv: b1.ns, ...describe(f1.ns), verdict: verdict(f1.ns, s) });
}
{
  const r = readerRun(B.reader_instr.bytes, { L: 18, tiers: 2, encmask: 0, sched: 1, theta: 0, mix: 0, hops: 45 });
  const enc = r.fwd.filter((x) => x.kind === 2).length + r.back.filter((x) => x.kind === 2).length;
  const sh = r.fwd.filter((x) => x.kind === 1).length;
  say(`  docs/water-cube/cube.mjs's walk rd_init(L, tiers, 0, 1, 0, -1/3, 0) at L 18, tiers 2: rd_hop(45) and rd_hop_inv(45) take ${sh} shifts forward and ${enc} encounters: no pulse`);
  record('cube.mjs rd_init encmask 0', { ns: [], verdict: 'no pulse', shifts: sh, encounters: enc });
}

// ------------------------------------------------------------------ 8. contact tier pair_beat / pair_ports
say('\n## 8. Contact tier: pair_beat, pair_ports ($pair_run reads rs_hit(1, h) of hop h)');
function contactRun(bytes, { rel = 1, L = 4, mode = 'beat', seed = 7 } = {}) {
  const e = inst(bytes);
  if (e.pair_init(L, rel, THETA, Q) !== 0) throw new Error('pair_init');
  const count = e.pair_count(), view = () => new Float64Array(e.memory.buffer, e.pair_ptr(), 8 * count), r = fdref.rng(seed);
  const f0 = view(); for (let i = 0; i < f0.length; i++) f0[i] = r() - 0.5;
  const init = Float64Array.from(f0);
  if (rel) for (let a = 0; a < 3; a++) e.pair_momentum(a, 0.4 + 0.3 * a);
  clearLog(e.memory);
  let fwd, back = null, out;
  if (mode === 'beat') {
    e.pair_beat(0); fwd = readLog(e.memory); out = Float64Array.from(view());
    clearLog(e.memory); e.pair_beat(1); back = readLog(e.memory);
  } else if (mode === 'ports0') { e.pair_ports(0); fwd = readLog(e.memory); out = Float64Array.from(view()); }
  else { e.pair_ports(1); fwd = readLog(e.memory); out = Float64Array.from(view()); }
  return { fwd, back, out, end: Float64Array.from(view()), init, e };
}
for (const [label, rel] of [['relative', 1], ['full', 0]]) {
  const r = contactRun(B.contact_instr.bytes, { rel, L: rel ? 4 : 2 });
  const f = pairPulses(r.fwd, 'fwd'), b = pairPulses(r.back, 'inv');
  const c = contactRun(BYTES.contact, { rel, L: rel ? 4 : 2 });
  const neutral = bitsDiff(r.out, c.out) + bitsDiff(r.end, c.end);
  say(`  pair_beat ${label}: forward pulses after n = ${fmtPlaces(f.ns)}; inverse at n = ${b.ns.join(',')}; Lean's beat ${f.ok && b.ok}; ${verdict(f.ns, 1)}; instrumentation neutral (${neutral} differing doubles)`);
  record(`pair_beat ${label}`, { ns: f.ns, inv: b.ns, ...describe(f.ns), verdict: verdict(f.ns, 1), neutral });
}
for (const mode of ['ports0', 'ports1']) {
  const r = contactRun(B.contact_instr.bytes, { rel: 1, L: 4, mode });
  const f = pairPulses(r.fwd, 'fwd');
  say(`  pair_ports(${mode === 'ports0' ? 0 : 1}): port records after n = ${fmtPlaces(f.ns)}; ${verdict(f.ns, 1)}`);
  record(`pair_ports(${mode === 'ports0' ? 0 : 1})`, { ns: f.ns, ...describe(f.ns), verdict: verdict(f.ns, 1) });
}

// ------------------------------------------------------------------ 9. JS hosts through a wrapper on WebAssembly.Instance
say('\n## 9. JS hosts: walkers.mjs, clusters.mjs, collective.mjs, tri.mjs, contactSequence (export calls logged)');
let CALLS = null;
const RealInstance = WebAssembly.Instance, realInstantiate = WebAssembly.instantiate;
const wrapExports = (ex) => { const w = {}; for (const k of Object.keys(ex)) { const v = ex[k]; w[k] = typeof v === 'function' ? (...a) => { const r = v(...a); if (CALLS) CALLS.push([k, a, r]); return r; } : v; } return w; };
WebAssembly.Instance = function (module, imports) { const i = new RealInstance(module, imports); return { exports: wrapExports(i.exports) }; };
WebAssembly.instantiate = async function (src, imports) { const r = await realInstantiate.call(WebAssembly, src, imports); if (r instanceof RealInstance) return { exports: wrapExports(r.exports) }; return { module: r.module, instance: { exports: wrapExports(r.instance.exports) } }; };
function walkerTrace(calls, N, fields, dir, weights = true) {
  let k = 0, ok = true, inCollide = false; const ns = [], per = N * fields, hits = [];
  for (const [name, a, r] of calls) {
    if (name === 'rs_hit') hits.push([a[0], a[1], r]);
    if (name === 'nw_shift') {
      const idx = Math.floor(k / per), hop = dir === 'fwd' ? idx : 14 - idx;
      if (a[6] !== BEAT[hop][0] || a[9] !== (dir === 'fwd' ? 0 : 1)) ok = false;
      if (weights && (a[7] !== BEAT[hop][1] || a[8] !== BEAT[hop][1])) ok = false;
      k++; inCollide = false;
    } else if (name === 'nw_collide') {
      if (inCollide) continue; inCollide = true;
      if (k % per) ok = false;
      ns.push(dir === 'fwd' ? k / per : 15 - k / per);
    } else if (name !== 'nw_jet') inCollide = false;
  }
  return { ns, ok, hops: k / per, hits };
}
function collectiveTrace(calls, per = 1) {
  let k = 0, inPulse = false; const ns = [], hopIds = new Map(); let ok = true;
  for (const [name, a] of calls) {
    if (name === 'travel' || name === 'travel_blocks') {
      if (per === 1) {
        const key = a[0] + ':' + a[1], st = BEAT[k % 15].join(',');
        if (hopIds.has(key) && hopIds.get(key) !== st) ok = false; hopIds.set(key, st);
      }
      k++; inPulse = false;
    } else if (name === 'contract') {
      if (inPulse) continue; inPulse = true;
      if (k % per) ok = false;
      ns.push((k / per - 1) % 15 + 1);
    }
  }
  const tables = new Set(hopIds.values()).size === hopIds.size;
  return { ns, ok: ok && tables, steps: k / per, tables: hopIds.size };
}
async function runWalkers(dir, label, pair, amended = false) {
  const mod = await import(pathToFileURL(join(dir, 'walkers.mjs')).href);
  const w = await mod.walkers({ N: 2, L: 4, workers: 1, theta: THETA, q: Q });
  CALLS = []; await w.beat(false); const f = walkerTrace(CALLS, 2, 1, 'fwd');
  CALLS = []; await w.beat(true); const b = walkerTrace(CALLS, 2, 1, 'inv'); CALLS = null;
  await w.close();
  say(`  ${label} beat(): pulses after n = ${fmtPlaces(f.ns)}; beat(true) at n = ${b.ns.join(',')}; rs_hit(1, x) returned 1 at x = ${f.hits.filter((x) => x[2]).map((x) => x[1]).join(',')}; Lean's beat ${f.ok && b.ok}; ${verdict(f.ns, pair)}`);
  return { ns: f.ns, inv: b.ns, ...describe(f.ns), verdict: verdict(f.ns, pair), hitArgs: f.hits.filter((x) => x[2]).map((x) => x[1]) };
}
async function runClusters(dir, label) {
  const mod = await import(pathToFileURL(join(dir, 'clusters.mjs')).href);
  CALLS = []; await mod.sample({ N: 2, L: 4, beats: 1 }); const calls = CALLS; CALLS = null;
  // sample: relative, even sector, jet: three fields; weights encode parity in the even sector
  const f = walkerTrace(calls.filter((c) => c[0] !== 'local_contact'), 2, 3, 'fwd', false);
  say(`  ${label} sample({N:2,L:4,beats:1}) (relative, even sector, jet): pulses after n = ${fmtPlaces(f.ns)}; axes follow Lean's beat ${f.ok}; ${verdict(f.ns, 1)}`);
  return { ns: f.ns, ...describe(f.ns), verdict: verdict(f.ns, 1) };
}
async function runCollective(dir, label) {
  const mod = await import(pathToFileURL(join(dir, 'collective.mjs')).href);
  const out = {};
  CALLS = []; mod.collective({ N: 3, L: 4, rank: 2, beats: 1, theta: THETA, q: Q }); let t = collectiveTrace(CALLS);
  say(`  ${label} collective({N:3,L:4,rank:2,beats:1}): ${t.steps} travels on ${t.tables} hop tables (one table per (axis,size), consistent with Lean's beat ${t.ok}); pulses after n = ${fmtPlaces(t.ns)}; ${verdict(t.ns, 1)}`);
  out.collective = { ns: t.ns, ...describe(t.ns), verdict: verdict(t.ns, 1) };
  CALLS = []; mod.pairReturn({ N: 3, L: 6, depth: 1, beats: 1, theta: THETA, q: Q }); t = collectiveTrace(CALLS);
  say(`  ${label} pairReturn({N:3,L:6,depth:1,beats:1}) (travel_blocks): pulses after n = ${fmtPlaces(t.ns)}; tables consistent ${t.ok}; ${verdict(t.ns, 1)}`);
  out.pairReturn = { ns: t.ns, ...describe(t.ns), verdict: verdict(t.ns, 1) };
  CALLS = []; mod.collective({ N: 3, L: 4, rank: 2, beats: 2, theta: THETA, q: Q }); t = collectiveTrace(CALLS);
  say(`  ${label} collective beats 2: ${t.steps} travels; pulses after n (per beat) = ${t.ns.join(',')}`);
  CALLS = []; mod.transverseReturn({ N: 2, L: 4, axis: 0, transverse: 1, beats: 1, theta: THETA, q: Q }); t = collectiveTrace(CALLS, 3);
  say(`  ${label} transverseReturn({N:2,L:4,axis 0,transverse 1}) (state and two sidebands, three travels a step): pulse groups after n = ${t.ns.join(',')}; ${verdict(t.ns, 1)}`);
  out.transverseReturn = { ns: t.ns, ...describe(t.ns), verdict: verdict(t.ns, 1) };
  CALLS = null;
  return out;
}
async function runTri(label) {
  const mod = await import(pathToFileURL(join(REPO, 'conformance/unify/reader_explore/triple-cell/tri.mjs')).href);
  const out = {};
  for (const [sch, pair] of [['A', 0], ['B', 1], ['S', null]]) {
    const h = await mod.host({ N: 2, L: 4, schedule: sch });
    CALLS = []; await h.beat(false); const f = walkerTrace(CALLS, 2, 1, 'fwd');
    CALLS = []; await h.beat(true); const b = walkerTrace(CALLS, 2, 1, 'inv'); CALLS = null;
    await h.close();
    say(`  ${label} host schedule '${sch}': pulses after n = ${fmtPlaces(f.ns)}; inverse at ${b.ns.join(',')}; ${pair === null ? 'every sub-step' : verdict(f.ns, pair)}`);
    out[sch] = { ns: f.ns, inv: b.ns, ...describe(f.ns), verdict: pair === null ? 'every sub-step' : verdict(f.ns, pair) };
  }
  return out;
}
record('walkers.mjs beat', await runWalkers(KDIR, 'engine/kernel/walkers.mjs', 1));
record('clusters.mjs sample', await runClusters(KDIR, 'engine/kernel/clusters.mjs'));
const col = await runCollective(KDIR, 'engine/kernel/collective.mjs');
record('collective.mjs collective', col.collective); record('collective.mjs pairReturn', col.pairReturn); record('collective.mjs transverseReturn', col.transverseReturn);
const tri = await runTri('conformance/unify/reader_explore/triple-cell/tri.mjs');
for (const [k, v] of Object.entries(tri)) record(`tri.mjs host ${k}`, v);
{
  const mod = await import(pathToFileURL(join(REPO, 'docs/ladder/encounter.mjs')).href);
  CALLS = []; await mod.contactSequence(readFileSync(join(KDIR, 'kernel_collective_simd.wasm'))); const calls = CALLS; CALLS = null;
  const tr = calls.filter((c) => c[0] === 'travel' || c[0] === 'travel_blocks').length, ct = calls.filter((c) => c[0] === 'contract').length;
  say(`  docs/ladder/encounter.mjs contactSequence: ${ct} contract calls (six pulses of twelve Horner terms), ${tr} travels: no hop, no place`);
  record('contactSequence', { ns: [], verdict: 'no hop', contracts: ct, travels: tr });
}

// ------------------------------------------------------------------ 10. text paths (source read, not run)
say('\n## 10. Paths read from source');
{
  const legacy = readFileSync(join(REPO, 'conformance/unify/rca_gauge_cone1/legacy.mjs'), 'utf8');
  const m = legacy.match(/let s = hopMat\(a, w, k\[a\]\);\n\s*if \(\(mask >> h\) & 1\) s = mul\(ENC, s\);/);
  const ns = LATE(1);
  say(`  rca_gauge_cone1/legacy.mjs chain(k, mask): step h is ENC·hopMat(h) when bit h is set ${!!m}: E after hop h, after h+1 sub-steps; MASK.B gives n = ${fmtPlaces(ns)}; ${verdict(ns, 1)}`);
  record('legacy.mjs chain', { ns, ...describe(ns), verdict: verdict(ns, 1), text: !!m });
  // fdref.mjs's own hop(): shift, then the encounter if fdHit(schedule, h); run against the committed kernel
  for (const sc of [0, 1]) {
    const c = famRun(BYTES.relational, sc, F0, ['fwd']), g = fdref.beat(F0, L6, { ...c.P, schedule: sc });
    const gi = fdref.beatInv(c.out.fwd, L6, { ...c.P, schedule: sc }), ci = famRun(BYTES.relational, sc, c.out.fwd, ['inv']);
    say(`  tier-reader/fdref.mjs beat(), schedule ${sc}: against committed fd_beat(1) ${bitsDiff(g, c.out.fwd)} differing doubles of ${g.length}; beatInv against fd_beat_inv(1) ${bitsDiff(gi, ci.out.inv)}: its places are fd_beat's, n = ${LATE(sc)}`);
    record(`fdref.mjs beat schedule ${sc}`, { ns: LATE(sc), ...describe(LATE(sc)), verdict: verdict(LATE(sc), sc), diff: bitsDiff(g, c.out.fwd) });
  }
  for (const f of ['engine/kernel/channels.mjs', 'engine/kernel/collective_boxes.mjs']) {
    const t = readFileSync(join(REPO, f), 'utf8');
    say(`  ${f}: own schedule code (rs_hit, r===, a mask) ${/rs_hit|r===|0x318c|0x4a52/.test(t)}; it calls ${[...new Set(t.match(/\b(walkers|collective|pairReturn)\(/g) || [])].join(' ')}`);
  }
  const walk = readFileSync(join(REPO, 'conformance/unify/reader_explore/kinetic/walk.mjs'), 'utf8');
  const pm = walk.match(/export const PULSE=h=>\[([0-9,]+)\]\.includes\(h\);[^\n]*/);
  const uses = execSync(`grep -rn --include=*.mjs "PULSE" ${join(REPO, 'conformance/unify/reader_explore')} | grep -v "export const PULSE" | wc -l`).toString().trim();
  say(`  reader_explore/kinetic/walk.mjs: ${pm ? pm[0] : 'not found'}; other uses of PULSE: ${uses}`);
  record('kinetic walk.mjs PULSE', { ns: LATE(1), verdict: 'declared, used nowhere', uses: Number(uses) });
  const rs = readFileSync(join(REPO, 'engine/crates/holon-draw-ladder/src/scenes/frame/encounter.rs'), 'utf8');
  const a = rs.match(/PAIR_A: \[usize; 6\] = \[([0-9, ]+)\]/), b = rs.match(/PAIR_B: \[usize; 6\] = \[([0-9, ]+)\]/);
  const an = a[1].split(',').map(Number), bn = b[1].split(',').map(Number);
  say(`  holon-draw-ladder encounter.rs: PAIR_A = [${an}] ${verdict(an, 0)}; PAIR_B = [${bn}] ${verdict(bn, 1)}; test exact_pair_coordinates asserts odd_count(cube_pos(h)) = pair.odd() ${/odd_count\(cube_pos\(h\)\)/.test(rs) || /odd_count/.test(rs)}`);
  record('encounter.rs PAIR_A', { ns: an, ...describe(an), verdict: verdict(an, 0) });
  record('encounter.rs PAIR_B', { ns: bn, ...describe(bn), verdict: verdict(bn, 1) });
  const html = readFileSync(join(REPO, 'docs/ladder/live_simd.html'), 'utf8');
  const opts = [...html.matchAll(/<option value="([012])"( selected)?>((?:PAIR|STEP)[^<]*)<\/option>/g)].map((x) => [Number(x[1]), x[3]]);
  say(`  docs/ladder/live_simd.html selSched: ${opts.map(([v, t]) => `${v} "${t}"`).join('; ')}; fd_init(L, sched, Math.PI / 24, -1/3, 0.28) ${/e\.fd_init\(L, sched, Math\.PI \/ 24, -1\/3, 0\.28\)/.test(html)}`);
  J.liveLabels = opts;
}

// ------------------------------------------------------------------ 11. the amendment, measured
say('\n## 11. Amendment (a): $fd_hit reads bit h+1 (and $pair_run reads rs_hit(1, h+1)); amendment (b): the pulse before the shift');
J.amend = { fd: {}, reader: {}, contact: {}, hosts: {} };
for (const s of [0, 1, 2]) {
  const pair = s === 2 ? null : s;
  const ta = famRun(B.relational_a_instr.bytes, s, F0, ['fwd']);
  const fa = fieldPulses(ta.logs.fwd, L6, 'fwd');
  const tai = famRun(B.relational_a_instr.bytes, s, ta.out.fwd, ['inv']);
  const ia = fieldPulses(tai.logs.inv, L6, 'inv');
  const tb = famRun(B.relational_b_instr.bytes, s, F0, ['fwd']);
  const fb = fieldPulses(tb.logs.fwd, L6, 'fwd');
  const a = famRun(B.relational_a.bytes, s, F0, ['fwd']), ai = famRun(B.relational_a.bytes, s, a.out.fwd, ['inv']);
  const b = famRun(B.relational_b.bytes, s, F0, ['fwd']), bi = famRun(B.relational_b.bytes, s, b.out.fwd, ['inv']);
  const c = famRun(BYTES.relational, s, F0, ['fwd']), ci = famRun(BYTES.relational, s, c.out.fwd, ['inv']);
  const lean = composeFwd(F0, L6, a.P, LEANP(s)), before = composeFwd(F0, L6, b.P, BEFORE(s));
  say(`  schedule ${s} (a): forward pulses after n = ${fmtPlaces(fa.ns)}; inverse at n = ${ia.ns.join(',')} (mirror ${eqSet(fa.ns, ia.ns)}); ${s === 2 ? 'every sub-step' : verdict(fa.ns, pair)}`);
  say(`    (a) fd_beat(1) against Lean's set composed in JS: ${bitsDiff(a.out.fwd, lean)} differing doubles; against the committed bytes: ${bitsDiff(a.out.fwd, c.out.fwd)} differing`);
  say(`    (b): forward pulses after n = ${fmtPlaces(fb.ns)}; (b) against (a): ${bitsDiff(b.out.fwd, a.out.fwd)} differing doubles forward, ${bitsDiff(bi.out.inv, ai.out.inv)} after the inverse; (b) against its own set {${BEFORE(s)}} composed: ${bitsDiff(b.out.fwd, before)}`);
  const rtc = maxAbs(ci.out.inv, F0), rta = maxAbs(ai.out.inv, F0), rtb = maxAbs(bi.out.inv, F0);
  say(`    round trip fd_beat_inv(fd_beat(f)) - f, max |diff| over ${F0.length} doubles of size <= 0.5: committed ${rtc.toExponential(3)}, (a) ${rta.toExponential(3)}, (b) ${rtb.toExponential(3)}`);
  if (s === 2) {
    // (b) schedule 2 = E^-1 (a) E: same spectrum, different bytes
    const g = Float64Array.from(F0); fdref.encounter(g, a.P.rot, false);
    const ag = composeFwd(g, L6, a.P, LEANP(2)); fdref.encounter(ag, a.P.rot, true);
    say(`    schedule 2: (b) against E^-1 (a) E composed: max |diff| ${maxAbs(b.out.fwd, ag).toExponential(3)}; (b) against (a): max |diff| ${maxAbs(b.out.fwd, a.out.fwd).toExponential(3)}`);
  }
  J.amend.fd[s] = { a: { ns: fa.ns, inv: ia.ns, ...describe(fa.ns), leanDiff: bitsDiff(a.out.fwd, lean), committedDiff: bitsDiff(a.out.fwd, c.out.fwd) },
    b: { ns: fb.ns, abDiff: bitsDiff(b.out.fwd, a.out.fwd), abInvDiff: bitsDiff(bi.out.inv, ai.out.inv), ownDiff: bitsDiff(b.out.fwd, before) },
    roundTrip: { committed: rtc, a: rta, b: rtb } };
}
// contact tier amended
for (const [label, rel] of [['relative', 1], ['full', 0]]) {
  const r = contactRun(B.contact_a_instr.bytes, { rel, L: rel ? 4 : 2 });
  const f = pairPulses(r.fwd, 'fwd'), bk = pairPulses(r.back, 'inv');
  const a = contactRun(B.contact_a.bytes, { rel, L: rel ? 4 : 2 }), b = contactRun(B.contact_b.bytes, { rel, L: rel ? 4 : 2 }), c = contactRun(BYTES.contact, { rel, L: rel ? 4 : 2 });
  say(`  pair_beat ${label} (a): pulses after n = ${fmtPlaces(f.ns)}; inverse at ${bk.ns.join(',')}; ${verdict(f.ns, 1)}; (a) against (b): ${bitsDiff(a.out, b.out)} differing doubles forward, ${bitsDiff(a.end, b.end)} after the inverse; (a) against committed ${bitsDiff(a.out, c.out)}; round trip max |diff| committed ${maxAbs(c.end, c.init).toExponential(3)}, (a) ${maxAbs(a.end, a.init).toExponential(3)}`);
  J.amend.contact[label] = { ns: f.ns, inv: bk.ns, ...describe(f.ns), verdict: verdict(f.ns, 1), abDiff: bitsDiff(a.out, b.out) };
}
for (const mode of ['ports0', 'ports1']) {
  const r = contactRun(B.contact_a_instr.bytes, { rel: 1, L: 4, mode });
  const f = pairPulses(r.fwd, 'fwd');
  say(`  pair_ports(${mode === 'ports0' ? 0 : 1}) (a): records after n = ${fmtPlaces(f.ns)}; ${verdict(f.ns, 1)}`);
  J.amend.contact[mode] = { ns: f.ns, verdict: verdict(f.ns, 1) };
}
// reader amended; G-RD2 (rd_hop(15) against fd_beat(1) on bits) and the plants
function grd2(bytes, s) {
  const e = inst(bytes);
  if (e.rd_init(6, 1, 1, s, THETA, Q, MIX) !== 0) throw new Error('rd_init');
  if (e.fd_init(6, s, THETA, Q, MIX) !== 0) throw new Error('fd_init');
  e.fd_set_twist(...TWIST);
  new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * 216).set(F0);
  new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12 * 216).set(F0);
  e.rd_hop(15); e.fd_beat(1);
  return bitsDiff(Float64Array.from(new Float64Array(e.memory.buffer, e.rd_field_ptr(0), 12 * 216)), Float64Array.from(new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12 * 216)));
}
for (const s of [0, 1]) {
  const r = readerRun(B.reader_a_instr.bytes, { sched: s }), f = fieldPulses(r.fwd, 6, 'fwd'), bk = fieldPulses(r.back, 6, 'inv');
  const r2 = readerRun(B.reader_a_instr.bytes, { L: 6, tiers: 2, encmask: 2, sched: s, hops: 45 }), f1 = fieldPulses(r2.fwd, 2, 'fwd');
  const rb = readerRun(B.reader_b_instr.bytes, { sched: s }), fb = fieldPulses(rb.fwd, 6, 'fwd');
  const p2 = readerRun(B.reader_a_prd2_instr.bytes, { sched: s }), fp = fieldPulses(p2.fwd, 6, 'fwd');
  const pl = readerRun(B.reader_a_late_instr.bytes, { sched: s }), fl = fieldPulses(pl.fwd, 6, 'fwd');
  const po = readerRun(B.reader_prd2_old_instr.bytes, { sched: s }), fo = fieldPulses(po.fwd, 6, 'fwd');
  say(`  rd_hop schedule ${s} (a): tier 0 pulses after n = ${fmtPlaces(f.ns)}; inverse at ${bk.ns.join(',')}; tier 1 (tiers 2, encmask 2) at ${f1.ns.join(',')}; ${verdict(f.ns, s)}; (b) reader at ${fb.ns.join(',')}`);
  say(`    G-RD2 bits, rd_hop(15) against fd_beat(1) in one instance: committed ${grd2(BYTES.reader, s)} differing doubles; (a) ${grd2(B.reader_a.bytes, s)}; (b) ${grd2(B.reader_b.bytes, s)}`);
  say(`    P-RD2's text on the committed family: pulses after n = ${fmtPlaces(fo.ns)} (${verdict(fo.ns, s)}); G-RD2 ${grd2(B.reader_prd2_old.bytes, s)} differing doubles`);
  say(`    P-RD2's text on the amended family (reads bit h+2): pulses after n = ${fmtPlaces(fp.ns)} (${verdict(fp.ns, s)}); G-RD2 ${grd2(B.reader_a_prd2.bytes, s)} differing doubles`);
  say(`    fd_hit(h-1) on the amended family (the old placement): pulses after n = ${fmtPlaces(fl.ns)} (${verdict(fl.ns, s)}); G-RD2 ${grd2(B.reader_a_late.bytes, s)} differing doubles`);
  J.amend.reader[s] = { a: f.ns, aInv: bk.ns, tier1: f1.ns, b: fb.ns, prd2Old: fo.ns, prd2New: fp.ns, late: fl.ns,
    grd2: { committed: grd2(BYTES.reader, s), a: grd2(B.reader_a.bytes, s), b: grd2(B.reader_b.bytes, s), prd2Old: grd2(B.reader_prd2_old.bytes, s), prd2New: grd2(B.reader_a_prd2.bytes, s), late: grd2(B.reader_a_late.bytes, s) } };
}
{
  // cube.mjs's free walk on the amended reader: still no pulse; the bytes and so the pin move
  const r = readerRun(B.reader_a_instr.bytes, { L: 18, tiers: 2, encmask: 0, sched: 1, theta: 0, mix: 0, hops: 45 });
  const enc = r.fwd.filter((x) => x.kind === 2).length + r.back.filter((x) => x.kind === 2).length;
  say(`  cube.mjs's walk on the amended reader: ${enc} encounters; reader bytes ${sha256(BYTES.reader).slice(0, 8)} -> ${B.reader_a.sha256.slice(0, 8)}`);
}
// the JS hosts on the amended bytes: a scratch mirror of engine/kernel's hosts
rmSync(MIRROR, { recursive: true, force: true }); mkdirSync(MIRROR, { recursive: true });
for (const f of ['collective_spin.mjs', 'pair_depth.mjs', 'kernel_collective_simd.wasm']) copyFileSync(join(KDIR, f), join(MIRROR, f));
writeFileSync(join(MIRROR, 'kernel_walkers_simd.wasm'), B.walkers_a.bytes);
const edit = (text, from, to) => { const n = text.split(from).length - 1; if (n !== 1) throw new Error('mirror edit matches ' + n + ': ' + from); return text.replace(from, to); };
let wsrc = readFileSync(join(KDIR, 'walkers.mjs'), 'utf8');
wsrc = edit(wsrc, 'const hit=w.rs_hit(1,step);', 'const hit=w.rs_hit(1,step+1);');
wsrc = edit(wsrc, '474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583', B.walkers_a.sha256);
writeFileSync(join(MIRROR, 'walkers.mjs'), wsrc);
let csrc = readFileSync(join(KDIR, 'collective.mjs'), 'utf8');
csrc = edit(csrc, 'if(r===2||r===3) {', 'if(r===1||r===2) {');
writeFileSync(join(MIRROR, 'collective.mjs'), csrc);
let ksrc = readFileSync(join(KDIR, 'clusters.mjs'), 'utf8');
ksrc = edit(ksrc, '  // has at most 6t-1 remaining units (PAIR_B starts after X1 Y1 Z2).\n  const kernelL=causal?Math.min(L,12*beats):L;',
  '  // has at most 6t remaining units (PAIR_B starts after X1 Y1).\n  const kernelL=causal?Math.min(L,12*beats+2):L;');
writeFileSync(join(MIRROR, 'clusters.mjs'), ksrc);
say(`  mirror of the hosts at ${MIRROR}: walkers.mjs reads rs_hit(1,step+1) and pins ${B.walkers_a.sha256.slice(0, 8)}; collective.mjs pulses at r 1 and 2; clusters.mjs box min(L,12t+2)`);
J.amend.hosts.walkers = await runWalkers(MIRROR, 'mirror walkers.mjs (a)', 1, true);
J.amend.hosts.clusters = await runClusters(MIRROR, 'mirror clusters.mjs (a)');
J.amend.hosts.collective = await runCollective(MIRROR, 'mirror collective.mjs');
WebAssembly.Instance = RealInstance; WebAssembly.instantiate = realInstantiate;

// ------------------------------------------------------------------ 11b. a second size, and the size of each edit
{
  const L = 12, TW2 = [1.9, 0.4, -2.2], f = (() => { const r = fdref.rng(77), g = new Float64Array(12 * L ** 3); for (let i = 0; i < g.length; i++) g[i] = r() - 0.5; return g; })();
  const run = (bytes, s) => { const e = inst(bytes); e.fd_init(L, s, THETA, Q, MIX); e.fd_set_twist(...TW2); new Float64Array(e.memory.buffer, e.fd_field_ptr(), f.length).set(f); e.fd_beat(1);
    const rot = new Float64Array(e.memory.buffer, 0x2e8040, 8), tw = new Float64Array(e.memory.buffer, 0x2e8000, 6);
    return { out: Float64Array.from(new Float64Array(e.memory.buffer, e.fd_field_ptr(), f.length)), P: { rot: [rot[0], rot[1], rot[2], rot[4], rot[5], rot[6]], tw: Array.from(tw) } }; };
  for (const s of [0, 1]) {
    const c = run(BYTES.relational, s), a = run(B.relational_a.bytes, s);
    say(`  L 12, twist (${TW2}), schedule ${s}: committed against late {${LATE(s)}} ${bitsDiff(c.out, composeFwd(f, L, c.P, LATE(s)))} differing doubles of ${f.length}, against Lean's ${bitsDiff(c.out, composeFwd(f, L, c.P, LEANP(s)))}; (a) against Lean's ${bitsDiff(a.out, composeFwd(f, L, a.P, LEANP(s)))}`);
  }
  const frag = (path, edits) => { let t = readFileSync(path, 'utf8'); for (const e of edits) t = t.replace(e.from, e.to); return t; };
  const P20 = join(FAM, '20_encounter_simd.wat'), PC = join(KDIR, 'src_contact_simd/contact.wat'), P60 = join(PROTO, '60_reader_simd.wat');
  const files = { '20_a': [P20, E.AMEND_A_FAMILY], '20_b': [P20, E.AMEND_B_FAMILY], 'contact_a': [PC, E.AMEND_A_CONTACT], 'contact_b': [PC, E.AMEND_B_CONTACT], '60_b': [P60, E.AMEND_B_READER] };
  J.sources = {};
  for (const [k, [p, ed]] of Object.entries(files)) {
    const t = frag(p, ed), out = join(HERE, 'build', 'frag_' + k + '.wat'); writeFileSync(out, t);
    let d = ''; try { execSync(`diff -u ${p} ${out}`); } catch (x) { d = x.stdout.toString(); }
    const changed = d.split('\n').filter((l) => /^[-+][^-+]/.test(l) || /^[-+]$/.test(l)).length;
    say(`  edit ${k}: ${p.split('/').pop()} ${sha256(readFileSync(p))} -> ${sha256(Buffer.from(t))}; ${changed} diff lines (- and +)`);
    J.sources[k] = { file: p, before: sha256(readFileSync(p)), after: sha256(Buffer.from(t)), diffLines: changed };
  }
  say('  the edit (a) in $fd_hit:'); for (const l of execSync(`diff ${P20} ${join(HERE, 'build', 'frag_20_a.wat')} || true`).toString().trim().split('\n')) say('    ' + l);
  say('  the edit (a) in $pair_run:'); for (const l of execSync(`diff ${PC} ${join(HERE, 'build', 'frag_contact_a.wat')} || true`).toString().trim().split('\n')) say('    ' + l);
}

// ------------------------------------------------------------------ 12. the causal box of clusters.mjs
say('\n## 12. clusters.mjs causal box: remaining path after the first PAIR_B pulse');
J.box = {};
for (const [label, set] of [['committed (late)', LATE(1)], ['Lean (amended)', schedB]]) {
  const n1 = Math.min(...set), p = pos(n1);
  const rows = [];
  for (const t of [1, 2, 3, 4]) {
    const Rm = [0, 1, 2].map((a) => 6 * t - p[a]), supp = Rm.map((r) => r + 1), need = 2 * (Math.max(...Rm) + 1);
    rows.push({ t, remaining: Rm, support: supp, minEvenBox: need });
  }
  say(`  ${label}: first pulse after n = ${n1} (${BEAT.slice(0, n1).map(([a, s]) => 'XYZ'[a] + s).join(' ')}), pos ${JSON.stringify(p)}; ` + rows.map((r) => `t=${r.t}: remaining ${r.remaining.join(',')}, support at fixed parity ${r.support.join('x')}, least even box ${r.minEvenBox}`).join('; '));
  J.box[label] = rows;
}

// ------------------------------------------------------------------ 13. table
say('\n## 13. Every path, committed bytes');
say('  path | pulses after n | places per frame | oddCounts | verdict');
for (const [k, v] of Object.entries(R)) say(`  ${k} | ${(v.ns || []).join(',')} | ${v.placesPerFrame ?? '-'} | ${(v.oddCounts || []).join(',')} | ${v.verdict}`);
J.paths = R;
const secs = ((Date.now() - t0) / 1000).toFixed(1);
say(`\nwall time ${secs} s; uptime at end: ${execSync('uptime').toString().trim()}`);
writeFileSync(join(OUT, 'paths.txt'), lines.join('\n') + '\n');
writeFileSync(join(OUT, 'paths.json'), JSON.stringify(J, (k, v) => (v instanceof Float64Array ? undefined : v), 1));
