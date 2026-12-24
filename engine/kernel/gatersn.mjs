#!/usr/bin/env node
// The reasoning process's tests (briefs/REASON.md, part 5) on kernel_rsn.wasm: the clock module's fragments with
// src_rsn/00_memory.wat and src_rsn/9f_reason5.wat.
// usage: node gatersn.mjs [path/to/kernel_rsn.wasm] [--from dir]
//   reads ./pinsrsn.json, ./pinsrsn.sha256, ./pins5t.sha256 and the files these two name; --from dir: a file that
//   stands under dir is read in place of the committed one (the planted faults' changed copies). It runs
//   ./gate5t.mjs twice, each in a process of its own, and needs wasm-tools on the path for that.
// T0 files, T1 bits, T3 the counter, T4 the beat, T4a nothing moved, T5 refusals. T2 is the reference's and T6 to
// T9 are the reader's: none is read here.
// T0's digests are the committed files'; its imports and pages, and every other test, are the module's given.
// A fresh module instance before every script and every table. A test that throws is red, and the gate goes on.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const fi = args.indexOf('--from');
const FROM = fi >= 0 ? resolve(args[fi + 1]) : null;
const given = args.filter((a, i) => !a.startsWith('--') && !(fi >= 0 && i === fi + 1))[0];
const at = (name) => (FROM && existsSync(join(FROM, name)) ? join(FROM, name) : join(here, name));

const TESTS = [['T0', 'files'], ['T1', 'bits'], ['T3', 'the counter'], ['T4', 'the beat'], ['T4a', 'nothing moved'], ['T5', 'refusals']];
const fails = {}, reads = {};
const fail = (g, msg) => { (fails[g] ??= []).push(msg); };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };

const PAGES = 578, CLOCK_PAGES = 571;
// R1: $RSN and the regions' offsets
const RSN = 0x23B0000, O = { law: 0, k: 4, P: 8, why: 12, t: 16, mode: 24, g: 28, n: 32, s: 36, refusals: 40, c: 64, c0: 320, b: 576,
  E: 8768, A: 74304, W: 336448, w0: 401984, lg: 404032 };
const TABLE_END = 406080, RSN_END = 408640; // the end of lg; the end of the scratch above it

const path = resolve(given ?? join(here, 'kernel_rsn.wasm'));
const wasm = readFileSync(path);
const module = new WebAssembly.Module(wasm);
function fresh() {
  const X = new WebAssembly.Instance(module, {}).exports;
  return { X, d: new DataView(X.memory.buffer), u8: new Uint8Array(X.memory.buffer) };
}

// ---- helpers ----------------------------------------------------------------------------------------
const U = (x) => BigInt.asUintN(64, x);
const hex = (x) => '0x' + U(x).toString(16).padStart(16, '0');
const word = new DataView(new ArrayBuffer(8));
const num = (h) => { word.setBigUint64(0, BigInt(h)); return word.getFloat64(0); };
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const digests = (name) => Object.fromEntries(readFileSync(at(name), 'utf8').trim().split('\n').map((l) => l.split(/\s+/).reverse()));
const setI = (S, o, i, x) => S.d.setFloat64(RSN + o + 8 * i, x, true);
const getI = (S, o, i) => S.d.getFloat64(RSN + o + 8 * i, true);
const I32 = (S, o) => S.d.getInt32(RSN + o, true);
const T64 = (S) => S.d.getBigInt64(RSN + O.t, true);
// the index, in numbers, of an entry in its table
const AT = { b: (j, i) => 32 * j + i, E: (v, i) => 32 * v + i, W: (v, m) => 32 * v + m, A: (j, i, m) => 1024 * j + 32 * i + m };

// SplitMix64
function splitmix(seed) {
  let a = BigInt(seed);
  return () => {
    a = U(a + 0x9e3779b97f4a7c15n);
    let z = a;
    z = U((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n);
    z = U((z ^ (z >> 27n)) * 0x94d049bb133111ebn);
    return z ^ (z >> 31n);
  };
}
// PINSRSN_SHAPE.md's tables: the used entries in R1's order, each in [-1, 1) with 53 bits, the rate by gain / k
function fill(S, { seed, k, maps, gain }) {
  const next = splitmix(seed), unit = () => Number(next() >> 11n) * 2 ** -53 * 2.0 - 1.0, sc = gain / k;
  const row = (o, first, n, f) => { for (let i = 0; i < n; i++) setI(S, o, first + i, f()); };
  row(O.c0, 0, k, unit);
  for (let j = 0; j < maps; j++) row(O.b, AT.b(j, 0), k, unit);
  for (let v = 0; v < 256; v++) row(O.E, AT.E(v, 0), k, unit);
  for (let j = 0; j < maps; j++) for (let i = 0; i < k; i++) row(O.A, AT.A(j, i, 0), k, () => unit() * sc);
  for (let v = 0; v < 256; v++) row(O.W, AT.W(v, 0), k, unit);
  row(O.w0, 0, 256, unit);
}
function fnv(bytes, h = 0xcbf29ce484222325n) {
  for (const x of bytes) h = U((h ^ BigInt(x)) * 0x100000001b3n);
  return h;
}

// ---- T0: files ----------------------------------------------------------------------------------------
function declaredPages(b) {
  // the memory section (id 5) of a module: count, flags, least, most
  let p = 8;
  const leb = () => { let x = 0, s = 0, c; do { c = b[p++]; x |= (c & 127) << s; s += 7; } while (c & 128); return x >>> 0; };
  while (p < b.length) {
    const id = b[p++], len = leb(), end = p + len;
    if (id === 5) { const n = leb(), flags = b[p++], o = p, least = leb(), most = flags & 1 ? leb() : null; return { n, least, most, o, end }; }
    p = end;
  }
  return null;
}
function T0() {
  const want = ['pinsrsn.json', 'kernel_rsn.wasm', 'src_rsn/00_memory.wat', 'src_rsn/9f_reason5.wat'], list = digests('pinsrsn.sha256');
  if (Object.keys(list).sort().join(' ') !== [...want].sort().join(' ')) fail('T0', `pinsrsn.sha256 names ${Object.keys(list).join(', ')}; want ${want.join(', ')}`);
  for (const f of want) { const got = sha256(readFileSync(at(f))); if (got !== list[f]) fail('T0', `${f} is ${got}, listed ${list[f]}`); }
  const imports = WebAssembly.Module.imports(module).length, m = declaredPages(wasm);
  if (imports !== 0) fail('T0', `the module declares ${imports} imports`);
  if (!m || m.n !== 1 || m.least !== PAGES || m.most !== PAGES) fail('T0', `the module declares memory ${m ? `${m.least} ${m.most}` : 'none'}, want ${PAGES} ${PAGES}`);
  if (!imports) { const p = fresh().X.memory.buffer.byteLength / 65536; if (p !== PAGES) fail('T0', `an instance has ${p} pages, want ${PAGES}`); }
  read('T0', `the ${want.length} files are pinsrsn.sha256's; imports ${imports}, pages ${m?.least}`);
}

// ---- T1: bits -------------------------------------------------------------------------------------------
let scriptsRun = 0;
const strays = [];
function T1() {
  const pins = JSON.parse(readFileSync(at('pinsrsn.json'), 'utf8'));
  const start = fresh().u8;
  let equal = 0, total = 0;
  for (const sc of pins.scripts) {
    const S = fresh(), { X, u8 } = S;
    const lg = u8.subarray(RSN + O.lg, RSN + O.lg + 2048);
    fill(S, sc);
    let same = 0, first = '';
    sc.calls.forEach(([[op, ...a], ...want], q) => {
      if (op === 'set') a[1] = num(a[1]);
      const ret = String(X['r_' + op](...a)), dg = X.r_digest();
      const got = [ret, I32(S, O.why), I32(S, O.refusals), hex(dg), hex(fnv(lg))];
      // R7's digest, formed again here from t, s and c
      const own = fnv(u8.subarray(RSN + O.c, RSN + O.c + 8 * I32(S, O.k)), fnv(u8.subarray(RSN + O.s, RSN + O.s + 4), fnv(u8.subarray(RSN + O.t, RSN + O.t + 8))));
      if (got.every((x, i) => x === want[i]) && X.r_why() === want[1] && own === U(dg)) same++;
      else first ||= `call ${q} ${op}: got ${got.join(' ')}, r_why ${X.r_why()}, the digest formed here ${hex(own)}; pinned ${want.join(' ')}`;
    });
    if (first) fail('T1', `${sc.name}: ${same} of ${sc.calls.length} calls equal; ${first}`);
    equal += same; total += sc.calls.length;
    // T4a's: no byte outside the process's own regions is written
    for (const [a, b, what] of [[0, RSN, 'below $RSN'], [RSN + RSN_END, u8.length, 'above the scratch']]) {
      if (Buffer.compare(u8.subarray(a, b), start.subarray(a, b)) !== 0) strays.push(`${sc.name}: a byte ${what} was written`);
    }
    scriptsRun++;
  }
  if (!total) fail('T1', 'no call pinned');
  read('T1', `${equal} of ${total} calls of ${pins.scripts.length} scripts equal the pins: the return, why, refusals, the digest and the logits`);
}

// ---- T3: the counter --------------------------------------------------------------------------------------
function T3() {
  const STEPS = 4096, S = fresh(), { X } = S;
  setI(S, O.A, 0, 1); setI(S, O.b, 0, 1);
  if (X.r_law(1, 1, 1, 1) !== 1) { fail('T3', `r_law refused, why ${X.r_why()}`); return; }
  let count = 0n, good = 0;
  for (let q = 0; q < STEPS; q++) {
    count += 1n;
    const ret = X.r_step((q * 37 + 11) % 256), c = getI(S, O.c, 0);
    if (ret === count && T64(S) === count && Object.is(c, Number(count)) && I32(S, O.s) === 0) good++;
    else fail('T3', `step ${count}: returned ${ret}, t ${T64(S)}, the chart ${c}, s ${I32(S, O.s)}`);
  }
  read('T3', `${good} of ${STEPS} steps: the return, t and the chart are the gate's own count`);
}

// ---- T4: the beat -------------------------------------------------------------------------------------------
// where the frame-order place i stands in the fixed order after f turns: the turn undone f times
const back = (f, i, g) => (i + 3 * g - (f % 3) * g) % (3 * g);
// whole-number tables: two entries of 1 or -1 in a row of a rate, every other number in -2 .. 2. A row of
// absolute values sums to 2, so after u sub-steps no partial sum is over 6 * 2^u: exact in f64 for u <= 45.
function wholeTables(seed, k, maps) {
  const next = splitmix(seed), d = (n) => Number(next() % BigInt(n));
  const two = () => d(5) - 2;
  const row = () => { const r = Array(k).fill(0), a = d(k), b = (a + 1 + d(k - 1)) % k; r[a] = 1 - 2 * d(2); r[b] = 1 - 2 * d(2); return r; };
  return { c0: Array.from({ length: k }, two), b: Array.from({ length: maps }, () => Array.from({ length: k }, two)),
    A: Array.from({ length: maps }, () => Array.from({ length: k }, row)), E: Array.from({ length: 256 }, () => Array.from({ length: k }, two)) };
}
function write(S, T) {
  T.c0.forEach((x, i) => setI(S, O.c0, i, x));
  T.b.forEach((r, j) => r.forEach((x, i) => setI(S, O.b, AT.b(j, i), x)));
  T.A.forEach((M, j) => M.forEach((r, i) => r.forEach((x, m) => setI(S, O.A, AT.A(j, i, m), x))));
  T.E?.forEach((r, v) => r.forEach((x, i) => setI(S, O.E, AT.E(v, i), x)));
}
const diag = (k, x) => Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, m) => (i === m ? x : 0)));
function T4() {
  let points = 0;
  // the product, in whole numbers: the running affine map (M, y) of the fixed order takes Pi^f S_j Pi^-f on its
  // left at sub-step 5 f + j; M c0 + y, seen from the frame, is the chart after every call
  for (const k of [3, 9, 30]) {
    for (const n of [1, 5, 15]) {
      const g = k / 3, S = fresh(), { X } = S, T = wholeTables(1000 * k + n, k, 5);
      write(S, T);
      if (X.r_law(0, k, 5, n) !== 1) { fail('T4', `k ${k} n ${n}: r_law refused, why ${X.r_why()}`); continue; }
      let M = diag(k, 1n).map((r) => r.map(BigInt)), y = Array(k).fill(0n), v = 0, bad = '';
      for (let u = 0; u < 45; u++) {
        const f = Math.floor(u / 5) % 3, j = u % 5;
        if (u % n === 0) v = (u * 37 + 11 * k) % 256;
        const M1 = Array(k), y1 = Array(k);
        for (let i = 0; i < k; i++) {
          const r = Array(k).fill(0n);
          let z = BigInt(T.b[j][i]) + (u % n === 0 ? BigInt(T.E[v][i]) : 0n);
          for (let m = 0; m < k; m++) {
            const a = BigInt(T.A[j][i][m]);
            if (a === 0n) continue;
            const from = back(f, m, g);
            for (let q = 0; q < k; q++) r[q] += a * M[from][q];
            z += a * y[from];
          }
          M1[back(f, i, g)] = r; y1[back(f, i, g)] = z;
        }
        M = M1; y = y1;
        if ((u + 1) % n) continue;
        const ret = X.r_step(v), turned = Math.floor((u + 1) / 5) % 3;
        if (ret !== BigInt((u + 1) / n) || I32(S, O.s) !== (u + 1) % 15) bad ||= `after sub-step ${u + 1}: returned ${ret}, s ${I32(S, O.s)}`;
        for (let i = 0; i < k; i++) {
          const p = back(turned, i, g), want = M[p].reduce((acc, x, q) => acc + x * BigInt(T.c0[q]), y[p]);
          if (!Object.is(getI(S, O.c, i), Number(want))) bad ||= `after sub-step ${u + 1}: c[${i}] ${getI(S, O.c, i)}, the product's ${want}`;
        }
        points++;
      }
      if (bad) fail('T4', `the product, k ${k} n ${n}: ${bad}`);
    }
  }
  read('T4', `the chart is the gate's own product of the turned maps in whole numbers after ${points} calls, three beats at k 3, 9, 30 and n 1, 5, 15`);

  // three turns return every group
  for (const k of [3, 12, 30]) {
    const g = k / 3, S = fresh(), { X } = S;
    write(S, { c0: Array.from({ length: k }, (_, i) => i + 1), b: Array.from({ length: 5 }, () => Array(k).fill(0)), A: Array.from({ length: 5 }, () => diag(k, 1)) });
    if (X.r_law(0, k, 5, 5) !== 1) { fail('T4', `the turns, k ${k}: r_law refused`); continue; }
    for (let f = 1; f <= 3; f++) {
      X.r_step(0);
      for (let i = 0; i < k; i++) if (getI(S, O.c, i) !== back(f, i, g) + 1) { fail('T4', `the turns, k ${k}: after ${f}, c[${i}] is number ${getI(S, O.c, i)} of c0, want ${back(f, i, g) + 1}`); break; }
    }
  }
  read('T4', 'under five identity maps one turn sends group 0 to 1, 1 to 2 and 2 to 0, and three return every group');

  // mode 0 turned back is mode 1 at P = 15 with the fifteen turned maps. A byte's row is in the frame's order, so
  // it is 0 at n = 1; at n = 15 every byte falls on frame 0 and one table serves both
  for (const [k, n, calls] of [[6, 1, 45], [30, 1, 45], [12, 15, 3]]) {
    const g = k / 3, T = wholeTables(77 * k + n, k, 5), Q = { c0: T.c0, b: [], A: [] };
    if (n === 1) T.E = Array.from({ length: 256 }, () => Array(k).fill(0));
    Q.E = T.E;
    for (let f = 0; f < 3; f++) {
      for (let j = 0; j < 5; j++) {
        const b = Array(k), A = Array.from({ length: k }, () => Array(k));
        for (let i = 0; i < k; i++) { b[back(f, i, g)] = T.b[j][i]; for (let m = 0; m < k; m++) A[back(f, i, g)][back(f, m, g)] = T.A[j][i][m]; }
        Q.b.push(b); Q.A.push(A);
      }
    }
    const S0 = fresh(), S1 = fresh();
    write(S0, T); write(S1, Q);
    if (S0.X.r_law(0, k, 5, n) !== 1 || S1.X.r_law(1, k, 15, n) !== 1) { fail('T4', `fifteen maps, k ${k}: r_law refused`); continue; }
    let bad = '';
    for (let q = 1; q <= calls; q++) {
      const v = (q * 91) % 256, f = Math.floor((q * n) / 5) % 3;
      S0.X.r_step(v); S1.X.r_step(v);
      for (let i = 0; i < k; i++) if (!Object.is(getI(S0, O.c, i), getI(S1, O.c, back(f, i, g)))) bad ||= `call ${q}: c[${i}] ${getI(S0, O.c, i)} in mode 0, ${getI(S1, O.c, back(f, i, g))} in mode 1`;
    }
    if (bad) fail('T4', `fifteen maps, k ${k} n ${n}: ${bad}`);
  }
  read('T4', 'mode 0 turned back is mode 1 at P = 15 with the fifteen turned maps, at k 6 and 30 (n 1) and 12 (n 15)');

  // a chart set a frame on, or two, steps on by the bits it steps by from sub-step 0
  for (const frames of [1, 2]) {
    const k = 12, S0 = fresh(), S1 = fresh(), bits = (S, i) => S.d.getBigUint64(RSN + O.c + 8 * i, true);
    for (const S of [S0, S1]) { fill(S, { seed: 9, k, maps: 5, gain: 1.0 }); if (S.X.r_law(0, k, 5, 1) !== 1) fail('T4', 'a frame on: r_law refused'); }
    for (let q = 0; q < 5 * frames; q++) S1.X.r_step(q);
    if (I32(S1, O.s) !== 5 * frames) fail('T4', `a frame on: s ${I32(S1, O.s)}, want ${5 * frames}`);
    for (let i = 0; i < k; i++) S1.X.r_set(i, getI(S0, O.c, i));
    let bad = '';
    for (let q = 0; q < 40; q++) {
      S0.X.r_step((q * 5) % 256); S1.X.r_step((q * 5) % 256);
      for (let i = 0; i < k; i++) if (bits(S0, i) !== bits(S1, i)) bad ||= `step ${q + 1}: c[${i}] ${hex(bits(S1, i))}, from sub-step 0 ${hex(bits(S0, i))}`;
    }
    if (bad) fail('T4', `a chart set at sub-step ${5 * frames}: ${bad}`);
  }
  read('T4', 'a chart set at sub-step 5 and at 10 steps on by the bits of the same chart from sub-step 0, 40 steps each');
}

// ---- T4a: nothing moved ----------------------------------------------------------------------------------------
// the clock module's two fragments that pins5t.sha256 does not list
const CLOCK_FRAGMENTS = {
  'src_s5t/00_memory.wat': 'ed823bca7d7dc411ea9885f524c03833f3da979529ab9cc3cf527bf8585d7215',
  'src_s5t/9d_clock5.wat': '45d19e425d268502f3376f4811a373affdcbe2f7e0cba0bc49aba96455d04e68',
};
const node = (argv) => new Promise((done) => {
  const c = spawn(process.execPath, argv, { cwd: here, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '', err = '';
  c.stdout.on('data', (b) => { out += b; });
  c.stderr.on('data', (b) => { err += b; });
  c.on('close', (status) => done({ out, err, status }));
});
async function T4a() {
  const list = digests('pins5t.sha256');
  if (!('kernel_s5t.wasm' in list)) fail('T4a', 'pins5t.sha256 does not list kernel_s5t.wasm');
  const all = { ...list, ...CLOCK_FRAGMENTS };
  for (const [f, want] of Object.entries(all)) { const got = sha256(readFileSync(at(f))); if (got !== want) fail('T4a', `${f} is ${got}, on record ${want}`); }
  read('T4a', `kernel_s5t.wasm and the ${Object.keys(list).length - 1} other files of pins5t.sha256 are its lines, and the clock module's own two fragments are the digests written here`);

  if (!scriptsRun) fail('T4a', 'no script ran, so the bytes outside the process\'s regions were not read');
  for (const s of strays) fail('T4a', s);
  read('T4a', `no call of ${scriptsRun} scripts wrote a byte below $RSN or above the process's scratch`);

  // the clock's own gate, on the module as it is, and on a copy whose memory is declared at the clock's own page
  // count: gate5t.mjs prints the first four of C7's findings, so the copy says that the page count is all of them
  const m = declaredPages(wasm), copy = Buffer.from(wasm), two = (p) => [(p & 127) | 128, p >> 7];
  const patched = m && m.least === PAGES && m.most === PAGES && m.end - m.o === 4;
  if (patched) copy.set([...two(CLOCK_PAGES), ...two(CLOCK_PAGES)], m.o);
  else fail('T4a', `memory is not declared ${PAGES} ${PAGES}, so no copy at ${CLOCK_PAGES} pages was read`);
  const dir = join(here, 'build', `gatersn_${process.pid}`), at571 = join(dir, 'kernel_rsn_571.wasm');
  mkdirSync(dir, { recursive: true });
  writeFileSync(at571, copy);
  const [whole, short] = await Promise.all([node(['gate5t.mjs', path, '--no-cost']), patched ? node(['gate5t.mjs', at571, '--no-cost', '--no-fold']) : null]);
  rmSync(dir, { recursive: true, force: true });
  const lines = (r) => Object.fromEntries([...r.out.matchAll(/^(C\d+) [^\n:]*: ((?:PASS|FAIL)[^\n]*)$/gm)].map((x) => [x[1], x[2]]));
  const last = (r) => r.out.trimEnd().split('\n').pop();
  const L = lines(whole), six = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'];
  for (const c of six) if (L[c] !== 'PASS') fail('T4a', `gate5t.mjs --no-cost: ${c} ${L[c] ?? `not read (${whole.err.trim().split('\n').pop() || last(whole)})`}`);
  const found = /^FAIL \((.*)\)$/.exec(L.C7 ?? '')?.[1].split('; ') ?? [];
  const more = /^and \d+ more$/.test(found.at(-1) ?? '') ? found.pop() : '';
  const page = new RegExp(`^kernel_s5t\\.wasm: .+ (?:before|after): memory ${PAGES} pages, want ${CLOCK_PAGES}$`);
  if (!found.length || !found.every((x) => page.test(x))) fail('T4a', `gate5t.mjs --no-cost: C7 is ${L.C7 ?? 'not read'}; want its page count alone, ${PAGES} for ${CLOCK_PAGES}`);
  if (whole.status !== 1 || last(whole) !== 'S5t kernel tests: 6/7 (C8 not read)') fail('T4a', `gate5t.mjs --no-cost: exit ${whole.status}, last line "${last(whole)}"`);
  if (short) {
    const K = lines(short);
    for (const c of [...six, 'C7']) if (K[c] !== 'PASS') fail('T4a', `gate5t.mjs on the copy at ${CLOCK_PAGES} pages: ${c} ${K[c] ?? 'not read'}`);
    if (short.status !== 0 || last(short) !== 'S5t kernel tests: 7/7 (C8 not read)') fail('T4a', `gate5t.mjs on the copy at ${CLOCK_PAGES} pages: exit ${short.status}, last line "${last(short)}"`);
  }
  read('T4a', `gate5t.mjs --no-cost on the module: C1 to C6 PASS, C7 red on ${PAGES} pages for its ${CLOCK_PAGES} (${found.length} findings shown${more ? `, ${more}` : ''}); on a copy that declares ${CLOCK_PAGES} pages, C1 to C7 PASS`);
}

// ---- T5: refusals ------------------------------------------------------------------------------------------------
function T5() {
  const count = {};
  const name = (o) => Object.entries(O).filter(([, a]) => a <= o).sort((x, y) => y[1] - x[1])[0][0];
  // a call that must be refused: its return, why and refusals; no other byte from law to the end of lg changes
  const refused = (S, code, label, ret, call) => {
    const was = S.u8.slice(RSN, RSN + TABLE_END), n0 = I32(S, O.refusals);
    const got = call(S.X);
    if (got !== ret) fail('T5', `${label}: returned ${got}, want ${ret}`);
    if (I32(S, O.why) !== code || S.X.r_why() !== code) fail('T5', `${label}: why ${I32(S, O.why)}, want ${code}`);
    if (I32(S, O.refusals) !== n0 + 1) fail('T5', `${label}: refusals ${n0} to ${I32(S, O.refusals)}`);
    const now = S.u8.subarray(RSN, RSN + TABLE_END);
    was.set(now.subarray(O.why, O.why + 4), O.why); was.set(now.subarray(O.refusals, O.refusals + 4), O.refusals);
    if (Buffer.compare(was, now) !== 0) { const o = now.findIndex((x, i) => x !== was[i]); fail('T5', `${label}: the refusal changed the byte at offset ${o}, in ${name(o)}`); }
    count[code] = (count[code] ?? 0) + 1;
  };
  const taken = (S, label, ret, call) => {
    const n0 = I32(S, O.refusals), w0 = I32(S, O.why), got = call(S.X);
    if (got !== ret || I32(S, O.refusals) !== n0 || I32(S, O.why) !== w0) fail('T5', `${label}: returned ${got}, want ${ret}; refusals ${n0} to ${I32(S, O.refusals)}, why ${w0} to ${I32(S, O.why)}`);
  };
  const LEAST = -(2 ** 31), MOST = 2 ** 31 - 1;
  const ready = (law, seed = 5) => { const S = fresh(); fill(S, { seed, k: law[1], maps: law[2], gain: 1.0 }); taken(S, `r_law(${law})`, 1, (X) => X.r_law(...law)); return S; };

  // 1: no law, before any other cause
  {
    const S = fresh();
    fill(S, { seed: 5, k: 6, maps: 5, gain: 1.0 });
    refused(S, 1, 'r_reset with no law', 0, (X) => X.r_reset());
    refused(S, 1, 'r_step with no law', -1n, (X) => X.r_step(1));
    refused(S, 1, 'r_step(-1) with no law', -1n, (X) => X.r_step(-1));
    refused(S, 1, 'r_set with no law', 0, (X) => X.r_set(0, 1.0));
    refused(S, 1, 'r_set(-1, NaN) with no law', 0, (X) => X.r_set(-1, NaN));
    refused(S, 1, 'r_logits with no law', 0, (X) => X.r_logits());
  }
  // 8, then 2: over a law in use, which stands; each before the causes after it
  {
    const S = ready([0, 6, 5, 5]);
    S.X.r_step(3); S.X.r_logits();
    for (const mode of [2, -1, LEAST, MOST]) refused(S, 8, `r_law mode ${mode}`, 0, (X) => X.r_law(mode, 6, 5, 1));
    refused(S, 8, 'r_law mode 2, k 0', 0, (X) => X.r_law(2, 0, 5, 1));
    setI(S, O.c0, 0, NaN);
    for (const [law, what] of [[[1, 0, 5, 1], 'k 0'], [[1, 33, 5, 1], 'k 33'], [[1, -3, 5, 1], 'k -3'], [[0, 33, 5, 1], 'k 33'], [[0, 0, 5, 1], 'k 0'],
      [[1, 6, 0, 1], 'P 0'], [[1, 6, 33, 1], 'P 33'], [[1, 6, LEAST, 1], 'P least'], [[0, 6, 4, 1], 'P 4 in mode 0'], [[0, 6, 6, 1], 'P 6 in mode 0'],
      [[0, 6, 15, 1], 'P 15 in mode 0'], [[0, 4, 5, 1], 'k 4 in mode 0'], [[0, 32, 5, 1], 'k 32 in mode 0'], [[0, 1, 5, 1], 'k 1 in mode 0'],
      ...[0, 2, 3, 4, 6, 14, 16, -1, 30].map((n) => [[0, 6, 5, n], `n ${n}`])]) refused(S, 2, `r_law ${what}`, 0, (X) => X.r_law(...law));
    refused(S, 4, 'r_law, c0[0] NaN', 0, (X) => X.r_law(0, 6, 5, 1));
  }
  // 4: at the first and the last used entry of each table, and not just outside it
  for (const [mode, k, P] of [[0, 6, 5], [1, 5, 7], [1, 32, 32], [1, 1, 1]]) {
    const S = fresh(), law = [mode, k, P, 1];
    fill(S, { seed: 5, k, maps: P, gain: 1.0 });
    const used = [['c0', 0], ['c0', k - 1], ['b', 0], ['b', AT.b(0, k - 1)], ['b', AT.b(P - 1, k - 1)], ['E', 0], ['E', AT.E(255, k - 1)],
      ['A', 0], ['A', AT.A(P - 1, 0, k - 1)], ['A', AT.A(P - 1, k - 1, k - 1)], ['W', 0], ['W', AT.W(255, k - 1)], ['w0', 0], ['w0', 255]];
    const outside = [];
    if (k < 32) outside.push(['c0', k], ['b', AT.b(P - 1, k)], ['E', AT.E(255, k)], ['A', AT.A(P - 1, k - 1, k)], ['A', AT.A(P - 1, k, 0)], ['W', AT.W(255, k)]);
    if (P < 32) outside.push(['b', AT.b(P, 0)], ['A', AT.A(P, 0, 0)]);
    for (const [t, i] of used) {
      const keep = getI(S, O[t], i);
      for (const x of [NaN, Infinity, -Infinity]) { setI(S, O[t], i, x); refused(S, 4, `r_law(${law}), ${t} number ${i} ${x}`, 0, (X) => X.r_law(...law)); }
      setI(S, O[t], i, keep);
    }
    for (const [t, i] of outside) { setI(S, O[t], i, NaN); taken(S, `r_law(${law}), ${t} number ${i} NaN, outside the shape`, 1, (X) => X.r_law(...law)); setI(S, O[t], i, 0); }
    taken(S, `r_law(${law})`, 1, (X) => X.r_law(...law));
  }
  // 3 and 5: the byte, then the count of bytes at 2^62 and not one before
  {
    const S = ready([0, 6, 5, 5]);
    S.X.r_step(3);
    for (const v of [-1, 256, LEAST, MOST]) refused(S, 3, `r_step(${v})`, -1n, (X) => X.r_step(v));
    taken(S, 'r_step(0)', 2n, (X) => X.r_step(0)); taken(S, 'r_step(255)', 3n, (X) => X.r_step(255));
    S.d.setBigInt64(RSN + O.t, (1n << 62n) - 1n, true);
    taken(S, 'r_step at t = 2^62 - 1', 1n << 62n, (X) => X.r_step(7));
    refused(S, 5, 'r_step at t = 2^62', -1n, (X) => X.r_step(7));
    refused(S, 3, 'r_step(256) at t = 2^62', -1n, (X) => X.r_step(256));
    taken(S, 'r_reset at t = 2^62', 1, (X) => X.r_reset()); taken(S, 'r_step after it', 1n, (X) => X.r_step(7));
  }
  // 6: a sum that is not finite in the first sub-step, in the call's last, and after the chart has moved and turned
  for (const [n, sub] of [[1, 0], [5, 4], [15, 1], [15, 11], [15, 14]]) {
    const k = 6, S = fresh(), T = { c0: [1, 2, 3, 4, 5, 6].map((x) => x * 1e9), b: Array.from({ length: 5 }, () => Array(k).fill(0)), A: Array.from({ length: 5 }, () => diag(k, 1)) };
    // the map j = sub mod 5 multiplies by x, the other four by 1, and 1e9 x^(sub div 5 + 1) = 1e309 is the first
    // number of the call over the largest f64
    const x = 10 ** (300 / (Math.floor(sub / 5) + 1));
    T.A[sub % 5] = diag(k, x);
    write(S, T);
    taken(S, 'r_law for code 6', 1, (X) => X.r_law(0, k, 5, n));
    refused(S, 6, `r_step, n ${n}, not finite in sub-step ${sub}`, -1n, (X) => X.r_step(0));
    refused(S, 6, `r_step again, n ${n}`, -1n, (X) => X.r_step(0));
  }
  {
    // the last row alone, and a sum that is a NaN and no infinity at its end
    const S = ready([1, 32, 32, 1]);
    setI(S, O.A, AT.A(0, 31, 30), 1e200); setI(S, O.A, AT.A(0, 31, 31), -1e200);
    S.X.r_reset(); S.X.r_set(30, 1e200); S.X.r_set(31, 1e200);
    refused(S, 6, 'r_step, the last row a NaN', -1n, (X) => X.r_step(0));
  }
  // 7
  {
    const S = ready([0, 6, 5, 1]);
    for (const [i, x] of [[-1, 0.5], [6, 0.5], [31, 0.5], [LEAST, 0.5], [MOST, 0.5], [3, NaN], [3, Infinity], [3, -Infinity], [6, NaN]]) refused(S, 7, `r_set(${i}, ${x})`, 0, (X) => X.r_set(i, x));
    taken(S, 'r_set(5, largest)', 1, (X) => X.r_set(5, Number.MAX_VALUE));
    if (getI(S, O.c, 5) !== Number.MAX_VALUE) fail('T5', 'r_set(5, largest) did not set c[5]');
  }
  // 9: one sum of the 256 not finite, the first, one between and the last; the logits last read stand
  {
    const S = ready([0, 6, 5, 1]);
    taken(S, 'r_logits', 256, (X) => X.r_logits());
    for (const v of [0, 100, 255]) {
      const keep = getI(S, O.W, AT.W(v, 5)), keep4 = getI(S, O.W, AT.W(v, 4));
      setI(S, O.W, AT.W(v, 5), 1e200); S.X.r_set(5, 1e200); S.X.r_set(4, -1e200);
      refused(S, 9, `r_logits, sum ${v} infinite`, 0, (X) => X.r_logits());
      setI(S, O.W, AT.W(v, 4), 1e200);
      refused(S, 9, `r_logits, sum ${v} a NaN`, 0, (X) => X.r_logits());
      setI(S, O.W, AT.W(v, 5), keep); setI(S, O.W, AT.W(v, 4), keep4);
    }
    S.X.r_reset();
    taken(S, 'r_logits after a reset', 256, (X) => X.r_logits());
  }
  for (let code = 1; code <= 9; code++) if (!count[code]) fail('T5', `code ${code} was not reached`);
  read('T5', `refused calls by code: ${Object.entries(count).map(([c, n]) => `${c}: ${n}`).join(', ')}; each returned its refusal, set why, added one to refusals and changed no other byte from law to the end of the logits`);
}

// ---- report ----------------------------------------------------------------------------------------------------
const RUN = { T0, T1, T3, T4, T4a, T5 };
let pass = 0;
for (const [t, name] of TESTS) {
  try { await RUN[t](); } catch (e) { fail(t, `ended early: ${e.message}`); }
  const f = [...new Set(fails[t] ?? [])];
  if (f.length) console.log(`${t} ${name}: FAIL (${f.slice(0, 4).join('; ')}${f.length > 4 ? `; and ${f.length - 4} more` : ''})`);
  else { pass++; console.log(`${t} ${name}: PASS`); for (const r of reads[t] ?? []) console.log(`  ${t} read: ${r}`); }
}
console.log(`rsn kernel gates: ${pass}/${TESTS.length}`);
process.exit(pass === TESTS.length ? 0 : 1);
