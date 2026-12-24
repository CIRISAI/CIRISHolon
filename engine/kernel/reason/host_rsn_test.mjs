#!/usr/bin/env node
// host_rsn_test.mjs: the tests of host_rsn.mjs. Node 22, built-in modules only. Run through the slot wrapper:
//   SLOTS=2 /home/user/sched/bin/slot node host_rsn_test.mjs [--only a|b|c|d] [--host <file>] [--wasm <file>]
//       [--work <dir>] [--text <file>]
// a. The sheet protocol against the reader. On the reader's planted set (reader_a/fit.mjs synth, SHEET.md 8.2) and
//    three tables files (planted.tables, beat1 with the copy turn, mode 0, n = 1; the reader's fit of free5, mode 1,
//    P = 5, n = 1; the reader's fit of beat5 with the copy turn, mode 0, n = 5), the host's "score --protocol sheet"
//    prints the same bits as the reader's m6 for the process alone and at every hand-over: bp, bm, diff and the
//    refusals of each framing, bt and the word, every real compared by its 16 hex digits.
// b. The logits against the Rust referee. For each of pinsrsn.json's twelve scripts the host draws its tables file
//    ("draw", PINSRSN_SHAPE.md's fill at the used sizes), writes it at R1's strides and makes the script's calls
//    ("calls"); after every call the return, why, refusals, r_digest and the FNV-1a 64 of the 256 logits equal the
//    pins the referee wrote (holon-kernel-ref examples/pinrsn.rs).
// c. The arm protocol. On 64 windows of 129 bytes cut from ORIGIN-1's scoring text (sha256 checked) and drawn tables
//    (mode 0, k = 30, n = 1 and n = 5): "score" reads exactly N x 128 bytes; "logp" writes N x 128 x 256 f32 and,
//    with --target-only, N x 128 f32; the score equals the mean of -logp(target) / ln 2 within the f32 rounding of
//    the logp file (bound: the mean of |ln p| times 2^-24 over ln 2, plus 2^-40); and when byte p of a window is
//    changed, every log-probability of the positions t <= p of that window, and of every other window, keeps its
//    bits, while position p + 1 moves (for p < 128): no prediction reads the byte it predicts or a later one.
// d. Refusals. Six tables files the kernel refuses (a NaN in E: code 4; mode 0 with P = 4, n = 2, mode 0 with k = 13,
//    a header with k = 33: code 2; mode 2: code 8): "law" exits 1 with the code the kernel gives when the test
//    calls r_law itself, the code R2 names; "score --protocol arm" refuses them alike; an accepted file exits 0.
// Exit 0 when every test run is green; 1 otherwise. One JSON line a test.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const opt = (f, def) => { const i = argv.indexOf('--' + f); return i >= 0 ? argv[i + 1] : def; };
const HOST = resolve(opt('host', join(here, 'host_rsn.mjs')));
const WASM = resolve(opt('wasm', join(here, '..', 'kernel_rsn.wasm')));
const WORK = resolve(opt('work', join(tmpdir(), 'host_rsn_test')));
const TEXT = resolve(opt('text', '/home/user/data/tinystories-score/TinyStories-train.80000000-82000000.bin'));
const TEXT_SHA = '325732e6a1c58f4ddb8df8ce5e7243a6b49adb2cef6c8b35aa3caee1d10d7144';
const ONLY = opt('only', null);
const READER = join(here, 'reader_a', 'fit.mjs');
const PINS = join(here, '..', 'pinsrsn.json');
const RSN = 0x23B0000;
mkdirSync(WORK, { recursive: true });
const sha256 = (b) => createHash('sha256').update(b).digest('hex');

function run(cmd, args, { allowFail = false } = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0 && !allowFail) throw new Error(`${[cmd, ...args].join(' ')} exited ${r.status}: ${r.stderr.slice(0, 400)}`);
  return r;
}
const host = (args, o) => run(process.execPath, [HOST, ...args, '--wasm', WASM], o);
const lines = (s) => s.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));

// ---- a ----------------------------------------------------------------------------------------------------------
function testA() {
  const set = join(WORK, 'planted');
  if (!existsSync(join(set, 'planted.tables')))
    run(process.execPath, [READER, 'synth', '--kind', 'planted', '--seed', '52534E504C4E5431', '--useed', '52534E4259545031', '--N', '256', '--out', set]);
  const ctx = join(set, 'windows.ctx'), chart = join(set, 'planted.chart');
  const tag = sha256(readFileSync(READER)).slice(0, 12);
  const tables = [['beat1-planted', join(set, 'planted.tables')]];
  for (const [name, args] of [['free5', ['--law', 'free', '--P', '5', '--n', '1']], ['beat5-copy', ['--law', 'beat', '--P', '5', '--n', '5', '--turn', 'copy']]]) {
    const pre = join(WORK, `fit_${name}_${tag}`);
    if (!existsSync(pre + '.tables')) run(process.execPath, [READER, 'fit', '--set', set, '--ctx', ctx, '--stage', '0', '--chart', chart, ...args, '--label', 'host', '--out', pre]);
    tables.push([name, pre + '.tables']);
  }
  const out = [];
  let equal = 0, total = 0, first = null;
  for (const [name, tp] of tables) {
    const pre = join(WORK, `m6_${name}_${tag}_${sha256(readFileSync(tp)).slice(0, 12)}`);
    if (!existsSync(pre + '.jsonl')) run(process.execPath, [READER, 'm6', '--set', set, '--ctx', ctx, '--stage', '0', '--chart', chart, '--tables', tp, '--label', 'host', '--out', pre]);
    const want = lines(readFileSync(pre + '.jsonl', 'utf8'));
    const got = lines(host(['score', '--protocol', 'sheet', '--set', set, '--ctx', ctx, '--stage', '0', '--chart', chart, '--tables', tp]).stdout);
    const cmp = (what, a, b) => { total++; if (a === b) equal++; else first ??= `${name} ${what}: host ${a}, reader ${b}`; };
    for (const fr of ['alone', 255, 15, 5, 1]) {
      const w = want.find((l) => l.kind === 'm6' && l.framing === fr), g = got.find((l) => l.kind === 'm6' && l.framing === fr);
      if (!w || !g) { total++; first ??= `${name} framing ${fr} missing`; continue; }
      for (const f of ['bp', 'bm', 'diff']) cmp(`${fr} ${f}`, g[f]?.x, w[f]?.x);
      cmp(`${fr} refusals`, g.refusals, w.refusals);
      if (fr === 'alone') out.push({ tables: name, bp: g.bp.d, bm: g.bm.d });
    }
    const wp = want.find((l) => l.kind === 'pair'), gp = got.find((l) => l.kind === 'pair');
    cmp('bt', gp?.bt?.x, wp?.bt?.x); cmp('word', gp?.word, wp?.word);
  }
  return { test: 'a', green: equal === total && total === 3 * 22, equal, total, first, alone: out };
}

// ---- b ----------------------------------------------------------------------------------------------------------
function testB() {
  const pins = JSON.parse(readFileSync(PINS, 'utf8'));
  let equal = 0, total = 0, first = null;
  for (const sc of pins.scripts) {
    const law = sc.calls.map((c) => c[0]).find((op) => op[0] === 'law' && (op[1] === 0 || op[1] === 1)) ?? ['law', 0, sc.k, sc.maps, 1];
    const tp = join(WORK, `pin_${sc.name}.tables`);
    host(['draw', '--seed', String(sc.seed), '--mode', String(law[1]), '--k', String(sc.k), '--P', String(sc.maps), '--n', String(law[4]), '--gain', String(sc.gain), '--out', tp]);
    const got = lines(host(['calls', '--tables', tp, '--script', PINS, '--name', sc.name]).stdout);
    sc.calls.forEach(([op, ret, why, refusals, digest, lg], q) => {
      total++;
      const g = got[q];
      if (g && g.op === op[0] && g.ret === ret && g.why === why && g.refusals === refusals && g.digest === digest && g.lg === lg) equal++;
      else first ??= `${sc.name} call ${q} ${JSON.stringify(op)}: host ${JSON.stringify(g)}; pinned ${[ret, why, refusals, digest, lg].join(' ')}`;
    });
  }
  return { test: 'b', green: equal === total && total > 0, equal, total, scripts: pins.scripts.length, first };
}

// ---- c ----------------------------------------------------------------------------------------------------------
function testC() {
  const text = readFileSync(TEXT);
  if (sha256(text) !== TEXT_SHA) throw new Error(`${TEXT}: sha256 differs`);
  const N = 64, win = Buffer.alloc(N * 129);
  for (let w = 0; w < N; w++) text.copy(win, 129 * w, 31013 * w, 31013 * w + 129);
  const wp = join(WORK, 'c.win'); writeFileSync(wp, win);
  const res = [];
  let green = true, first = null;
  const bad = (m) => { green = false; first ??= m; };
  for (const n of [1, 5]) {
    const tp = join(WORK, `c_n${n}.tables`);
    host(['draw', '--seed', '9', '--mode', '0', '--k', '30', '--P', '5', '--n', String(n), '--gain', '1', '--out', tp]);
    const sc = lines(host(['score', '--protocol', 'arm', '--tables', tp, '--windows', wp]).stdout)[0];
    if (sc.bytes !== N * 128) bad(`n ${n}: score read ${sc.bytes} bytes, want ${N * 128}`);
    if (sc.refusals.step || sc.refusals.logits) bad(`n ${n}: refusals ${JSON.stringify(sc.refusals)}`);
    const lpFull = join(WORK, `c_n${n}.lp`), lpT = join(WORK, `c_n${n}.lpt`);
    host(['logp', '--tables', tp, '--windows', wp, '--out', lpFull]);
    host(['logp', '--tables', tp, '--windows', wp, '--out', lpT, '--target-only']);
    const F = readFileSync(lpFull), Tt = readFileSync(lpT);
    if (F.length !== N * 128 * 256 * 4) bad(`n ${n}: logp is ${F.length} bytes, want ${N * 128 * 256 * 4}`);
    if (Tt.length !== N * 128 * 4) bad(`n ${n}: target logp is ${Tt.length} bytes, want ${N * 128 * 4}`);
    const tf = new Float32Array(Tt.buffer, Tt.byteOffset, Tt.length / 4), ff = new Float32Array(F.buffer, F.byteOffset, F.length / 4);
    let s = 0, sa = 0, same = true;
    for (let w = 0; w < N; w++) for (let t = 1; t <= 128; t++) {
      const x = tf[w * 128 + t - 1]; s += -x; sa += Math.abs(x);
      if (!Object.is(x, ff[(w * 128 + t - 1) * 256 + win[129 * w + t]])) same = false;
    }
    if (!same) bad(`n ${n}: the target logp differs from the full logp at the target`);
    const meanBits = s / (N * 128) / Math.LN2, bound = (sa / (N * 128)) * 2 ** -24 / Math.LN2 + 2 ** -40;
    if (!(Math.abs(meanBits - sc.bits.d) <= bound)) bad(`n ${n}: score ${sc.bits.d} against the logp's ${meanBits}, bound ${bound}`);
    // causality: change byte p of window w and compare every log-probability
    let checks = 0;
    for (const [w, p] of [[0, 0], [3, 1], [17, 40], [31, 64], [50, 127], [63, 128]]) {
      const w2 = Buffer.from(win); w2[129 * w + p] = w2[129 * w + p] ^ 0x20;
      const wq = join(WORK, `c_changed.win`); writeFileSync(wq, w2);
      const lq = join(WORK, `c_changed.lp`);
      host(['logp', '--tables', tp, '--windows', wq, '--out', lq]);
      const G = readFileSync(lq);
      const stride = 128 * 256 * 4;
      for (let x = 0; x < N; x++) {
        if (x === w) continue;
        if (Buffer.compare(G.subarray(x * stride, (x + 1) * stride), F.subarray(x * stride, (x + 1) * stride)) !== 0) bad(`n ${n}: changing byte ${p} of window ${w} moved window ${x}`);
      }
      const keep = Math.min(p, 128) * 256 * 4; // positions t = 1 .. p, indices 0 .. p - 1
      if (Buffer.compare(G.subarray(w * stride, w * stride + keep), F.subarray(w * stride, w * stride + keep)) !== 0) bad(`n ${n}: changing byte ${p} of window ${w} moved a prediction at t <= ${p}`);
      if (p < 128 && Buffer.compare(G.subarray(w * stride + keep, w * stride + keep + 1024), F.subarray(w * stride + keep, w * stride + keep + 1024)) === 0) bad(`n ${n}: changing byte ${p} of window ${w} left position ${p + 1} unmoved`);
      checks++;
    }
    res.push({ n, bits: sc.bits.d, bytes: sc.bytes, logp_bits: meanBits, bound, causal_checks: checks });
  }
  return { test: 'c', green, first, reads: res };
}

// ---- d ----------------------------------------------------------------------------------------------------------
function tablesBuf(h, fillNaN = false) {
  const [mode, k, P, n, g] = h;
  const nf = k + P * k + 256 * k + P * k * k + 256 * k + 256;
  const buf = Buffer.alloc(32 + 8 * nf);
  [mode, k, P, n, g, 0, 0, 0].forEach((x, i) => buf.writeInt32LE(x, 4 * i));
  for (let i = 0; i < nf; i++) buf.writeDoubleLE(0.01 * ((i % 7) - 3), 32 + 8 * i);
  if (fillNaN) buf.writeDoubleLE(NaN, 32 + 8 * (k + P * k + 5)); // E[0][5]
  return buf;
}
function kernelCode(h, nan) {
  const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(WASM)), {}).exports;
  const f = new Float64Array(X.memory.buffer);
  const [mode, k, P, n] = h;
  if (nan) f[(RSN + 8768) / 8 + 5] = NaN;
  return X.r_law(mode, k, P, n) === 1 ? 0 : X.r_why();
}
function testD() {
  const cases = [['nan in E', [0, 12, 5, 1, 4], true, 4], ['mode 0, P = 4', [0, 12, 4, 1, 4], false, 2], ['n = 2', [1, 8, 1, 2, 0], false, 2],
    ['mode 0, k = 13', [0, 13, 5, 1, 4], false, 2], ['k = 33', [1, 33, 1, 1, 0], false, 2], ['mode 2', [2, 12, 5, 1, 4], false, 8]];
  const wp = join(WORK, 'd.win'); writeFileSync(wp, Buffer.alloc(2 * 129, 97));
  let green = true, first = null;
  const bad = (m) => { green = false; first ??= m; };
  const got = [];
  for (const [name, h, nan, code] of cases) {
    const tp = join(WORK, `d_${name.replace(/[^a-z0-9]+/gi, '_')}.tables`);
    writeFileSync(tp, tablesBuf(h, nan));
    const kc = kernelCode(h, nan);
    if (kc !== code) bad(`${name}: the kernel itself gives ${kc}, R2 names ${code}`);
    const r = host(['law', '--tables', tp], { allowFail: true });
    const l = r.stdout.trim() ? JSON.parse(r.stdout.trim().split('\n').pop()) : {};
    if (r.status !== 1 || l.ok !== 0 || l.why !== kc) bad(`${name}: law exited ${r.status} with ${r.stdout.trim()}; the kernel's code ${kc}`);
    const s = host(['score', '--protocol', 'arm', '--tables', tp, '--windows', wp], { allowFail: true });
    const ls = s.stdout.trim() ? JSON.parse(s.stdout.trim().split('\n').pop()) : {};
    if (s.status !== 1 || ls.why !== kc) bad(`${name}: score exited ${s.status} with ${s.stdout.trim()}; the kernel's code ${kc}`);
    got.push({ name, code: l.why, kernel: kc });
  }
  const okp = join(WORK, 'd_ok.tables'); writeFileSync(okp, tablesBuf([0, 12, 5, 1, 4]));
  const r = host(['law', '--tables', okp], { allowFail: true });
  if (r.status !== 0 || JSON.parse(r.stdout).ok !== 1) bad(`an accepted file: law exited ${r.status} with ${r.stdout.trim()}`);
  return { test: 'd', green, first, refused: got };
}

const TESTS = { a: testA, b: testB, c: testC, d: testD };
let allGreen = true;
for (const [name, f] of Object.entries(TESTS)) {
  if (ONLY && ONLY !== name) continue;
  const t0 = Date.now();
  let r;
  try { r = f(); } catch (e) { r = { test: name, green: false, first: String(e.message).slice(0, 600) }; }
  r.seconds = (Date.now() - t0) / 1000;
  allGreen &&= r.green;
  process.stdout.write(JSON.stringify(r) + '\n');
}
process.exit(allGreen ? 0 : 1);
