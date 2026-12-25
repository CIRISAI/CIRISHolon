#!/usr/bin/env node
// host_rsn.mjs: the host of the kernel's reasoning process. It loads kernel_rsn.wasm, writes a tables file into it
// and runs the process by the kernel's own calls (briefs/REASON.md part 4.2, R1 to R7): it scores text, writes the
// process's log-probabilities and times the kernel. Node 22, built-in modules only. Every result is one JSON line on
// standard output; a real is {"d":<decimal>,"x":"<16 hex digits of its f64 bits>"} (SHEET.md section 9).
//
// Files.
//   A tables file (SHEET.md section 2): eight i32 little-endian, mode, k, P, n, g, nV, 0, 0; then f64 little-endian
//   c0 (k), b (P x k), E (256 x k), A (P x k x k, A[j][i][m]), W (256 x k), w0 (256); then nV i32. Packed at the used
//   sizes; the host writes it into the module at R1's strides of 32 and passes mode, k, P, n to r_law.
//   A windows file (the arm protocol): N records of 129 bytes, the 128 bytes of a window and the byte after them.
//   A set (the sheet protocol, SHEET.md section 2): a directory with stage_<ss>.f32 (N windows of T positions of 192
//   f32) and logp.f32 (N x T x 256 f32, natural logs; read for the model's bits when present); a ctx file of N
//   records of T + 2 bytes (the byte before, the T bytes, the byte after); a chart file (k + 1 rows of 192 f64).
//
// Commands.
//   node host_rsn.mjs law --tables <file> [--wasm <file>]
//     writes the tables and calls r_law(mode, k, P, n). Accepted: {"cmd":"law","ok":1,"why":0,...}, exit 0.
//     Refused: {"cmd":"law","ok":0,"why":<r_why()>,...}, exit 1. A header with k or P over 32 has no room at R1's
//     strides: nothing is written and r_law is called on the header's numbers, so the code is still the kernel's.
//   node host_rsn.mjs draw --seed <int> --mode <0|1> --k <k> --P <P> --n <n> --gain <real> --out <file>
//     writes a tables file drawn as PINSRSN_SHAPE.md's fill draws (SplitMix64 from the seed, each entry in [-1, 1)
//     with 53 bits, an entry of A times gain / k, in the file's own order), g = k / 3 in mode 0, nV = 0.
//   node host_rsn.mjs score --protocol arm --tables <file> --windows <file> [--label <s>] [--per <file>]
//     for each window: r_reset; r_step(byte 0); for t = 1 .. 128: r_logits, the bits of byte t by the softmax in
//     SHEET.md 7.8's order, r_step(byte t). Prints the mean bits over the N x 128 predicted bytes (a sum a window,
//     then over windows, then divided by N x 128) and the refusals of each call. With --per, writes each window's
//     sum divided by 128, N f64 little-endian, the numbers a paired read takes window by window.
//   node host_rsn.mjs score --protocol sheet --set <dir> --stage <s> --ctx <file> --chart <file> --tables <file>
//       [--T <positions, 256 when absent>] [--label <s>]
//     M6 as SHEET.md 7.8 states it, on the read's windows N/2 .. N-1, predicting byte(w, t + 1) at t = 0 .. T - 2:
//     the process alone from c0, then framed with the model's chart handed over at t mod H = 0 for H = T - 1, 15,
//     5, 1 (255, 15, 5, 1 at T = 256). A hand-over reads s from the kernel's memory, turns the chart by f = s div 5
//     places in mode 0 (0 in mode 1), c[i] = ct[tau_f[i]], and sets each coordinate with r_set. Prints one "m6"
//     line a framing (bp, bm, diff, refusals) and the "pair" line (the byte-pair table's bits bt, the word), the
//     lines the reader's m6 prints.
//   node host_rsn.mjs logp --tables <file> --windows <file> --out <file> [--target-only]
//     the arm protocol's natural-log probabilities of every byte value at every predicted position, N x 128 x 256
//     f32 little-endian, value v of position t (t = 1 .. 128 as index t - 1) of window w at byte
//     ((w * 128 + t - 1) * 256 + v) * 4: (lg[v] - mx) - ln(se), formed in f64 and rounded to f32. With
//     --target-only, the target's alone, N x 128 f32.
//   node host_rsn.mjs time --tables <file> --text <file> [--bytes <count>] [--start <offset>]
//     bytes a second over the text, r_logits and r_step a byte: the kernel's calls alone, then with the softmax and
//     the bits of each byte. A first pass of up to 10,000 bytes is not timed. A call that takes a block of bytes is
//     timed when the module exports one; kernel_rsn.wasm exports none (r_law, r_reset, r_step, r_set, r_logits,
//     r_digest, r_why), and the line says so.
//   node host_rsn.mjs ks --tables <file> --text <file> [--warm 100000] [--bytes 300000] [--reps 7] [--start 0]
//     REASON.md part 6.3's procedure of KS: r_reset, then --warm bytes run and thrown away (r_logits, r_step a
//     byte); then --reps readings, each of --bytes bytes from --start + --warm after r_reset, every reading twice,
//     the kernel's calls alone and with the softmax and the bits of each byte, the two in alternating order from one
//     reading to the next. The host's time in a reading is its time with the softmax less its time alone, and its
//     share that time over the time with the softmax. The two times come from two runs, so on a loaded machine the
//     run with the softmax is at times the faster and the share reads below zero. Prints
//     every reading, the median and the range of each rate, the machine's load (os.loadavg) before and after, and
//     the bits a character of the readings with the softmax.
//   node host_rsn.mjs calls --tables <file> --script <json file> [--name <script>]
//     writes the tables and makes the calls of a script in pinsrsn.json's form, ["law", mode, k, P, n], ["reset"],
//     ["step", v], ["set", i, "0x<hex>"], ["logits"]; for each call one line: op, ret, why, refusals, the kernel's
//     r_digest and the FNV-1a 64 of the 256 logits as the host reads them.
// Every command takes --wasm <file> (default ../kernel_rsn.wasm beside this directory). A file that does not fit
// its layout, or a flag missing, unknown or given twice, exits 2 with a message on standard error.
import { readFileSync, writeFileSync, openSync, writeSync, closeSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { loadavg } from 'node:os';

const here = dirname(fileURLToPath(import.meta.url));
const RSN = 0x23B0000;
const O = { law: 0, k: 4, P: 8, why: 12, t: 16, mode: 24, g: 28, n: 32, s: 36, refusals: 40, c: 64, c0: 320, b: 576,
  E: 8768, A: 74304, W: 336448, w0: 401984, lg: 404032 };
const D = 192;
const _dv = new DataView(new ArrayBuffer(8));
const fromHex = (h) => { _dv.setBigUint64(0, BigInt('0x' + h)); return _dv.getFloat64(0); };
const toHex = (v) => { _dv.setFloat64(0, v); return _dv.getBigUint64(0).toString(16).padStart(16, '0'); };
const C_LN2 = fromHex('3fe62e42fefa39ef');
const R = (v) => (v === null ? null : { d: Number.isFinite(v) ? v : String(v), x: toHex(v) });
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const U64 = (x) => BigInt.asUintN(64, x);

function die(msg) { process.stderr.write(String(msg) + '\n'); process.exit(2); }
function emit(o) { process.stdout.write(JSON.stringify(o) + '\n'); }
function readFile(p) { try { return readFileSync(p); } catch (e) { die(`cannot read ${p}`); } }

// ---- the module -----------------------------------------------------------------------------------------------
function kernel(path) {
  const X = new WebAssembly.Instance(new WebAssembly.Module(readFile(path)), {}).exports;
  const buf = X.memory.buffer;
  return { X, d: new DataView(buf), f64: new Float64Array(buf), lg: new Float64Array(buf, RSN + O.lg, 256),
    u8: new Uint8Array(buf) };
}
const at = (o, i) => (RSN + o) / 8 + i; // the index of an f64 of a region in the memory's Float64Array

// ---- a tables file --------------------------------------------------------------------------------------------
function parseTables(buf, name) {
  if (buf.length < 32) die(`${name}: a tables file starts with eight i32`);
  const h = []; for (let i = 0; i < 8; i++) h.push(buf.readInt32LE(4 * i));
  const [mode, k, P, n, g, nV] = h;
  if (k < 1 || P < 1 || nV < 0 || h[6] !== 0 || h[7] !== 0 || k > 4096 || P > 4096) die(`${name}: bad tables header`);
  const nf = k + P * k + 256 * k + P * k * k + 256 * k + 256;
  if (buf.length !== 32 + 8 * nf + 4 * nV) die(`${name}: size ${buf.length} does not fit its header`);
  let off = 32;
  const get = (cnt) => { const a = new Float64Array(cnt); for (let i = 0; i < cnt; i++, off += 8) a[i] = buf.readDoubleLE(off); return a; };
  const c0 = get(k), b = get(P * k), E = get(256 * k), A = get(P * k * k), W = get(256 * k), w0 = get(256);
  return { mode, k, P, n, g, nV, c0, b, E, A, W, w0, sha256: sha256(buf) };
}
// R1: every region at strides of 32; entries the header does not use stay as the fresh module holds them (zero)
function writeTables(K, T) {
  const { f64 } = K, { k, P } = T;
  if (k > 32 || P > 32) return false;
  for (let i = 0; i < k; i++) f64[at(O.c0, i)] = T.c0[i];
  for (let j = 0; j < P; j++) for (let i = 0; i < k; i++) f64[at(O.b, 32 * j + i)] = T.b[j * k + i];
  for (let v = 0; v < 256; v++) for (let i = 0; i < k; i++) f64[at(O.E, 32 * v + i)] = T.E[v * k + i];
  for (let j = 0; j < P; j++) for (let i = 0; i < k; i++) for (let m = 0; m < k; m++) f64[at(O.A, 1024 * j + 32 * i + m)] = T.A[(j * k + i) * k + m];
  for (let v = 0; v < 256; v++) for (let m = 0; m < k; m++) f64[at(O.W, 32 * v + m)] = T.W[v * k + m];
  for (let v = 0; v < 256; v++) f64[at(O.w0, v)] = T.w0[v];
  return true;
}
function lawOf(K, T) {
  const written = writeTables(K, T);
  const ok = K.X.r_law(T.mode, T.k, T.P, T.n);
  return { ok, why: ok === 1 ? 0 : K.X.r_why(), written };
}
function loadOrDie(K, T, cmd) {
  const r = lawOf(K, T);
  if (r.ok !== 1) { emit({ cmd, kind: 'refused', ok: 0, why: r.why, mode: T.mode, k: T.k, P: T.P, n: T.n }); process.exit(1); }
}

// ---- the bits of a byte (SHEET.md 7.8) -------------------------------------------------------------------------
function bitsOf(lg, b) {
  let mx = lg[0];
  for (let v = 1; v < 256; v++) if (lg[v] > mx) mx = lg[v];
  let se = +0.0;
  for (let v = 0; v < 256; v++) se = se + Math.exp(lg[v] - mx);
  return (Math.log(se) - (lg[b] - mx)) / C_LN2;
}
function lnProbs(lg, out) {
  let mx = lg[0];
  for (let v = 1; v < 256; v++) if (lg[v] > mx) mx = lg[v];
  let se = +0.0;
  for (let v = 0; v < 256; v++) se = se + Math.exp(lg[v] - mx);
  const ls = Math.log(se);
  for (let v = 0; v < 256; v++) out[v] = (lg[v] - mx) - ls;
}

// ---- flags ----------------------------------------------------------------------------------------------------
function flags(argv, allowed, bools = []) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) die(`not a flag: ${a}`);
    const f = a.slice(2);
    if (!allowed.includes(f) && !bools.includes(f) && f !== 'wasm') die(`--${f} is not a flag of this command`);
    if (f in o) die(`--${f} given twice`);
    if (bools.includes(f)) o[f] = true;
    else { if (i + 1 >= argv.length) die(`--${f} needs a value`); o[f] = argv[++i]; }
  }
  return o;
}
const need = (o, f) => (o[f] === undefined ? die(`--${f} is missing`) : o[f]);
function int(o, f, def) {
  const s = o[f] === undefined ? (def === undefined ? need(o, f) : String(def)) : o[f];
  if (!/^-?\d+$/.test(s)) die(`--${f} takes an integer`);
  return Number(s);
}
const wasmPath = (o) => resolve(o.wasm ?? join(here, '..', 'kernel_rsn.wasm'));

// ---- law ------------------------------------------------------------------------------------------------------
function cmdLaw(argv) {
  const o = flags(argv, ['tables']);
  const p = need(o, 'tables'), T = parseTables(readFile(p), p);
  const K = kernel(wasmPath(o));
  const r = lawOf(K, T);
  emit({ cmd: 'law', ok: r.ok, why: r.why, mode: T.mode, k: T.k, P: T.P, n: T.n, g: T.g, written: r.written, tables_sha256: T.sha256 });
  process.exit(r.ok === 1 ? 0 : 1);
}

// ---- draw (PINSRSN_SHAPE.md's fill, at the used sizes, in the file's order) -------------------------------------
function cmdDraw(argv) {
  const o = flags(argv, ['seed', 'mode', 'k', 'P', 'n', 'gain', 'out']);
  const seed = BigInt(int(o, 'seed')), mode = int(o, 'mode'), k = int(o, 'k'), P = int(o, 'P'), n = int(o, 'n');
  const gain = Number(need(o, 'gain'));
  if (!(k >= 1 && k <= 32 && P >= 1 && P <= 32) || !Number.isFinite(gain)) die('draw takes 1 <= k, P <= 32 and a finite gain');
  let a = seed;
  const next = () => { a = U64(a + 0x9e3779b97f4a7c15n); let z = a; z = U64((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n); z = U64((z ^ (z >> 27n)) * 0x94d049bb133111ebn); return z ^ (z >> 31n); };
  const unit = () => Number(next() >> 11n) * 2 ** -53 * 2.0 - 1.0, sc = gain / k;
  const nf = k + P * k + 256 * k + P * k * k + 256 * k + 256;
  const buf = Buffer.alloc(32 + 8 * nf);
  [mode, k, P, n, mode === 0 ? Math.floor(k / 3) : 0, 0, 0, 0].forEach((x, i) => buf.writeInt32LE(x, 4 * i));
  let off = 32;
  const put = (cnt, f) => { for (let i = 0; i < cnt; i++, off += 8) buf.writeDoubleLE(f(), off); };
  put(k, unit); put(P * k, unit); put(256 * k, unit); put(P * k * k, () => unit() * sc); put(256 * k, unit); put(256, unit);
  const out = need(o, 'out');
  mkdirSync(dirname(resolve(out)), { recursive: true });
  writeFileSync(out, buf);
  emit({ cmd: 'draw', seed: Number(seed), mode, k, P, n, gain, bytes: buf.length, sha256: sha256(buf) });
}

// ---- the arm protocol -----------------------------------------------------------------------------------------
function readWindows(p) {
  const w = readFile(p);
  if (w.length === 0 || w.length % 129 !== 0) die(`${p}: size ${w.length} is not a whole count of 129-byte records`);
  return { w, N: w.length / 129, sha256: sha256(w) };
}
// runs one window; onByte(t, lg) is called after r_logits for t = 1 .. 128 and before r_step(byte t)
function armWindow(K, rec, onByte, ref) {
  const { X, lg } = K;
  X.r_reset();
  if (X.r_step(rec[0]) < 0n) ref.step++;
  for (let t = 1; t <= 128; t++) {
    if (X.r_logits() !== 256) ref.logits++;
    onByte(t, lg);
    if (X.r_step(rec[t]) < 0n) ref.step++;
  }
}
function scoreArm(o) {
  const tp = need(o, 'tables'), T = parseTables(readFile(tp), tp), W = readWindows(need(o, 'windows'));
  const K = kernel(wasmPath(o));
  loadOrDie(K, T, 'score');
  const ref = { step: 0, logits: 0 };
  const t0 = process.hrtime.bigint();
  let total = +0.0, count = 0;
  const per = new Float64Array(W.N);
  for (let w = 0; w < W.N; w++) {
    const rec = W.w.subarray(129 * w, 129 * w + 129);
    let ws = +0.0;
    armWindow(K, rec, (t, lg) => { ws = ws + bitsOf(lg, rec[t]); count++; }, ref);
    total = total + ws;
    per[w] = ws / 128;
  }
  // --per: each window's mean bits over its 128 predicted bytes, N f64 little-endian, for the paired read
  if (o.per !== undefined) writeFileSync(o.per, Buffer.from(per.buffer));
  const sec = Number(process.hrtime.bigint() - t0) / 1e9;
  emit({ cmd: 'score', label: o.label ?? null, protocol: 'arm', N: W.N, bytes: count, bits: R(total / (W.N * 128)),
    refusals: ref, mode: T.mode, k: T.k, P: T.P, n: T.n, tables_sha256: T.sha256, windows_sha256: W.sha256, seconds: sec });
}

// ---- the sheet protocol (SHEET.md 7.8) ------------------------------------------------------------------------
function scoreSheet(o) {
  const Tn = int(o, 'T', 256), stage = int(o, 'stage');
  if (Tn < 2) die('--T is at least 2');
  if (stage < 0 || stage > 12) die('--stage is 0 to 12');
  const dir = need(o, 'set');
  const sp = join(dir, `stage_${String(stage).padStart(2, '0')}.f32`);
  const sb = readFile(sp);
  const per = Tn * D * 4;
  if (sb.length === 0 || sb.length % per !== 0) die(`${sp}: size ${sb.length} is not a whole count of windows of ${Tn} x ${D} f32`);
  const N = sb.length / per;
  if (N % 2 !== 0) die(`${sp}: N = ${N} is not even`);
  const S = new Float32Array(sb.buffer, sb.byteOffset, sb.length / 4);
  const cp = need(o, 'ctx'), ctx = readFile(cp);
  if (ctx.length !== N * (Tn + 2)) die(`${cp}: size ${ctx.length} is not N = ${N} records of ${Tn + 2} bytes`);
  const byteAt = (w, t) => ctx[w * (Tn + 2) + 1 + t];
  const chp = need(o, 'chart'), cb = readFile(chp);
  if (cb.length === 0 || cb.length % (8 * D) !== 0) die(`${chp}: size ${cb.length} is not rows of ${D} f64`);
  const kc = cb.length / (8 * D) - 1;
  const chart = new Float64Array(cb.buffer.slice(cb.byteOffset, cb.byteOffset + cb.length));
  const tp = need(o, 'tables'), T = parseTables(readFile(tp), tp);
  if (T.k !== kc) die(`the tables (k = ${T.k}) and the chart (k = ${kc}) disagree on k`);
  let L = null;
  try {
    const lb = readFileSync(join(dir, 'logp.f32'));
    if (lb.length !== N * Tn * 256 * 4) die(`logp.f32: size ${lb.length} is not N x ${Tn} x 256 f32`);
    L = new Float32Array(lb.buffer, lb.byteOffset, lb.length / 4);
  } catch (e) { if (e.code !== 'ENOENT') throw e; }
  const K = kernel(wasmPath(o));
  loadOrDie(K, T, 'm6');
  const { X, lg, d } = K, k = T.k, g = Math.floor(k / 3), Nh = N / 2;
  // the model's chart at every position of the read's windows (SHEET.md section 2), each difference formed first
  const C = new Float64Array(Nh * Tn * k), df = new Float64Array(D);
  for (let w = Nh; w < N; w++) for (let t = 0; t < Tn; t++) {
    const b = (w * Tn + t) * D;
    for (let a = 0; a < D; a++) df[a] = S[b + a] - chart[k * D + a];
    const ob = ((w - Nh) * Tn + t) * k;
    for (let i = 0; i < k; i++) { let s = +0.0; const qi = i * D; for (let a = 0; a < D; a++) s = s + chart[qi + a] * df[a]; C[ob + i] = s; }
  }
  // tau_f (SHEET.md 1.7): tau_1[p] = p - g for p >= g, p + 2 g below; tau_2 = tau_1 o tau_1
  const tau = [[], [], []];
  for (let p = 0; p < k; p++) { tau[0][p] = p; tau[1][p] = p >= g ? p - g : p + 2 * g; }
  for (let p = 0; p < k; p++) tau[2][p] = tau[1][tau[1][p]];
  const lines = [];
  let bpAlone = null, bm = null;
  if (L) {
    let total = +0.0;
    for (let w = Nh; w < N; w++) { let ws = +0.0; for (let t = 0; t <= Tn - 2; t++) { const term = -L[(w * Tn + t) * 256 + byteAt(w, t + 1)]; ws = ws + term; } total = total + ws; }
    bm = (total / (Nh * (Tn - 1))) / C_LN2;
  }
  const t0 = process.hrtime.bigint();
  for (const Hp of [null, Tn - 1, 15, 5, 1]) {
    let total = +0.0, refusals = 0, setRefusals = 0, logitRefusals = 0;
    for (let w = Nh; w < N; w++) {
      X.r_reset();
      let ws = +0.0;
      for (let t = 0; t <= Tn - 2; t++) {
        if (Hp !== null && t % Hp === 0) {
          const f = T.mode === 0 ? Math.floor(d.getInt32(RSN + O.s, true) / 5) : 0;
          const ob = ((w - Nh) * Tn + t) * k, tf = tau[f];
          for (let i = 0; i < k; i++) if (X.r_set(i, C[ob + tf[i]]) !== 1) setRefusals++;
        }
        if (X.r_logits() !== 256) logitRefusals++;
        const b = byteAt(w, t + 1);
        ws = ws + bitsOf(lg, b);
        if (X.r_step(b) < 0n) refusals++;
      }
      total = total + ws;
    }
    const bp = total / (Nh * (Tn - 1));
    if (Hp === null) bpAlone = bp;
    lines.push({ cmd: 'm6', label: o.label ?? null, kind: 'm6', framing: Hp === null ? 'alone' : Hp, bp: R(bp), bm: R(bm),
      diff: R(bm === null ? null : bp - bm), refusals, set_refusals: setRefusals, logit_refusals: logitRefusals });
  }
  const sec = Number(process.hrtime.bigint() - t0) / 1e9;
  // the byte-pair table, Krichevsky-Trofimov, counted on the fit's windows, read on the read's
  const np = new Float64Array(65536), nu = new Float64Array(256);
  for (let w = 0; w < Nh; w++) for (let t = 0; t <= Tn - 2; t++) { const u = byteAt(w, t), v = byteAt(w, t + 1); np[u * 256 + v]++; nu[u]++; }
  let total = +0.0;
  for (let w = Nh; w < N; w++) {
    let ws = +0.0;
    for (let t = 0; t <= Tn - 2; t++) { const u = byteAt(w, t), v = byteAt(w, t + 1); const p1 = nu[u] + 128, p2 = np[u * 256 + v] + 0.5; ws = ws + (Math.log(p1) - Math.log(p2)) / C_LN2; }
    total = total + ws;
  }
  const bt = total / (Nh * (Tn - 1));
  for (const l of lines) emit(l);
  emit({ cmd: 'm6', label: o.label ?? null, kind: 'pair', bt: R(bt), word: bpAlone < bt ? 'UNDER-PAIR' : 'OVER-PAIR' });
  emit({ cmd: 'm6', label: o.label ?? null, kind: 'summary', N, T: Tn, k, mode: T.mode, P: T.P, n: T.n, tables_sha256: T.sha256,
    chart_sha256: sha256(cb), stage_sha256: sha256(sb), ctx_sha256: sha256(ctx), seconds: sec });
}

function cmdScore(argv) {
  const o = flags(argv, ['protocol', 'tables', 'windows', 'label', 'set', 'stage', 'ctx', 'chart', 'T', 'per']);
  const p = need(o, 'protocol');
  if (p === 'sheet' && 'per' in o) die('--per is a flag of the arm protocol');
  if (p === 'arm') { for (const f of ['set', 'stage', 'ctx', 'chart', 'T']) if (f in o) die(`--${f} is not a flag of the arm protocol`); scoreArm(o); }
  else if (p === 'sheet') { if ('windows' in o) die('--windows is not a flag of the sheet protocol'); scoreSheet(o); }
  else die('--protocol is arm or sheet');
}

// ---- logp -----------------------------------------------------------------------------------------------------
function cmdLogp(argv) {
  const o = flags(argv, ['tables', 'windows', 'out'], ['target-only']);
  const tp = need(o, 'tables'), T = parseTables(readFile(tp), tp), W = readWindows(need(o, 'windows'));
  const outp = need(o, 'out'), only = !!o['target-only'];
  const K = kernel(wasmPath(o));
  loadOrDie(K, T, 'logp');
  mkdirSync(dirname(resolve(outp)), { recursive: true });
  const fd = openSync(outp, 'w');
  const per = only ? 128 : 128 * 256;
  const row = new Float32Array(per), lp = new Float64Array(256), hash = createHash('sha256');
  const ref = { step: 0, logits: 0 };
  for (let w = 0; w < W.N; w++) {
    const rec = W.w.subarray(129 * w, 129 * w + 129);
    armWindow(K, rec, (t, lg) => {
      lnProbs(lg, lp);
      if (only) row[t - 1] = Math.fround(lp[rec[t]]);
      else for (let v = 0; v < 256; v++) row[(t - 1) * 256 + v] = Math.fround(lp[v]);
    }, ref);
    const bytes = new Uint8Array(row.buffer);
    hash.update(bytes); writeSync(fd, bytes);
  }
  closeSync(fd);
  emit({ cmd: 'logp', N: W.N, positions: 128, values: only ? 1 : 256, target_only: only, bytes: W.N * per * 4,
    refusals: ref, sha256: hash.digest('hex'), tables_sha256: T.sha256, windows_sha256: W.sha256 });
}

// ---- time -----------------------------------------------------------------------------------------------------
function cmdTime(argv) {
  const o = flags(argv, ['tables', 'text', 'bytes', 'start']);
  const tp = need(o, 'tables'), T = parseTables(readFile(tp), tp);
  const text = readFile(need(o, 'text')), start = int(o, 'start', 0);
  const nb = int(o, 'bytes', text.length - start);
  if (start < 0 || nb < 1 || start + nb > text.length) die('--start and --bytes do not fit the text');
  const K = kernel(wasmPath(o));
  loadOrDie(K, T, 'time');
  const { X, lg } = K;
  const run = (soft) => {
    X.r_reset();
    let bits = +0.0;
    const t0 = process.hrtime.bigint();
    if (soft) for (let i = start; i < start + nb; i++) { X.r_logits(); bits = bits + bitsOf(lg, text[i]); X.r_step(text[i]); }
    else for (let i = start; i < start + nb; i++) { X.r_logits(); X.r_step(text[i]); }
    return { sec: Number(process.hrtime.bigint() - t0) / 1e9, bits };
  };
  const warm = Math.min(10000, nb);
  X.r_reset(); for (let i = start; i < start + warm; i++) { X.r_logits(); X.r_step(text[i]); }
  const a = run(false), b = run(true);
  const exports = WebAssembly.Module.exports(new WebAssembly.Module(readFile(wasmPath(o)))).map((e) => e.name).filter((n) => n.startsWith('r_'));
  const blockCall = exports.find((n) => !['r_law', 'r_reset', 'r_step', 'r_set', 'r_logits', 'r_digest', 'r_why'].includes(n)) ?? null;
  const madds = T.n * T.k * T.k + 256 * T.k;
  emit({ cmd: 'time', mode: T.mode, k: T.k, P: T.P, n: T.n, bytes: nb, madds_a_byte: madds,
    kernel_seconds: a.sec, kernel_bytes_a_second: Math.round(nb / a.sec), kernel_madds_a_second: Math.round(nb * madds / a.sec),
    with_softmax_seconds: b.sec, with_softmax_bytes_a_second: Math.round(nb / b.sec), bits: R(b.bits / nb),
    block_call: blockCall, block_note: blockCall ? null : `the module's r_ exports are ${exports.join(', ')}: none takes a block of bytes, so one call a block is not timed`,
    node: process.version, tables_sha256: T.sha256, wasm_sha256: sha256(readFile(wasmPath(o))) });
}

// ---- ks (REASON.md part 6.3, row KS: the procedure here) --------------------------------------------------------
function cmdKs(argv) {
  const o = flags(argv, ['tables', 'text', 'warm', 'bytes', 'reps', 'start']);
  const tp = need(o, 'tables'), T = parseTables(readFile(tp), tp);
  const text = readFile(need(o, 'text'));
  const warm = int(o, 'warm', 100000), nb = int(o, 'bytes', 300000), reps = int(o, 'reps', 7), start = int(o, 'start', 0);
  if (warm < 0 || nb < 1 || reps < 1 || start < 0 || start + warm + nb > text.length) die('--start, --warm and --bytes do not fit the text');
  const K = kernel(wasmPath(o));
  loadOrDie(K, T, 'ks');
  const { X, lg } = K;
  const load0 = loadavg();
  X.r_reset();
  for (let i = start; i < start + warm; i++) { X.r_logits(); X.r_step(text[i]); }
  const a0 = start + warm, a1 = a0 + nb;
  const alone = () => { X.r_reset(); const t0 = process.hrtime.bigint(); for (let i = a0; i < a1; i++) { X.r_logits(); X.r_step(text[i]); } return Number(process.hrtime.bigint() - t0) / 1e9; };
  const soft = () => { X.r_reset(); let bits = +0.0; const t0 = process.hrtime.bigint(); for (let i = a0; i < a1; i++) { X.r_logits(); bits = bits + bitsOf(lg, text[i]); X.r_step(text[i]); } return { sec: Number(process.hrtime.bigint() - t0) / 1e9, bits: bits / nb }; };
  const rows = [];
  for (let r = 0; r < reps; r++) {
    let ka, sb;
    if (r % 2 === 0) { ka = alone(); sb = soft(); } else { sb = soft(); ka = alone(); }
    rows.push({ kernel_bytes_a_second: Math.round(nb / ka), with_softmax_bytes_a_second: Math.round(nb / sb.sec),
      kernel_seconds: ka, with_softmax_seconds: sb.sec, host_seconds: sb.sec - ka, host_share: (sb.sec - ka) / sb.sec, bits: R(sb.bits) });
  }
  const stat = (f) => { const v = rows.map(f).sort((x, y) => x - y); return { median: v[(v.length - 1) >> 1], min: v[0], max: v[v.length - 1] }; };
  const madds = T.n * T.k * T.k + 256 * T.k;
  emit({ cmd: 'ks', mode: T.mode, k: T.k, P: T.P, n: T.n, warm, bytes: nb, reps, start, madds_a_byte: madds,
    kernel: stat((x) => x.kernel_bytes_a_second), with_softmax: stat((x) => x.with_softmax_bytes_a_second),
    host_share: stat((x) => x.host_share), readings: rows, load_before: load0, load_after: loadavg(),
    node: process.version, tables_sha256: T.sha256, wasm_sha256: sha256(readFile(wasmPath(o))) });
}

// ---- calls ----------------------------------------------------------------------------------------------------
function fnv(bytes, h = 0xcbf29ce484222325n) { for (const x of bytes) h = U64((h ^ BigInt(x)) * 0x100000001b3n); return h; }
const hex64 = (x) => '0x' + U64(x).toString(16).padStart(16, '0');
function cmdCalls(argv) {
  const o = flags(argv, ['tables', 'script', 'name']);
  const tp = need(o, 'tables'), T = parseTables(readFile(tp), tp);
  const sp = need(o, 'script'), js = JSON.parse(readFile(sp).toString('utf8'));
  let calls;
  if (Array.isArray(js)) calls = js;
  else { const sc = (js.scripts ?? []).find((s) => s.name === need(o, 'name')); if (!sc) die(`${sp}: no script ${o.name}`); calls = sc.calls.map((c) => c[0]); }
  const K = kernel(wasmPath(o));
  if (!writeTables(K, T)) die('the tables have k or P over 32');
  const { X, lg, d } = K, lb = new Uint8Array(lg.buffer, lg.byteOffset, 2048);
  for (const [op, ...a] of calls) {
    if (!['law', 'reset', 'step', 'set', 'logits'].includes(op)) die(`unknown call ${op}`);
    if (op === 'set') a[1] = fromHex(String(a[1]).replace(/^0x/, ''));
    const ret = String(X['r_' + op](...a));
    emit({ op, ret, why: d.getInt32(RSN + O.why, true), refusals: d.getInt32(RSN + O.refusals, true), digest: hex64(X.r_digest()), lg: hex64(fnv(lb)) });
  }
}

const [cmd, ...rest] = process.argv.slice(2);
const CMDS = { law: cmdLaw, draw: cmdDraw, score: cmdScore, logp: cmdLogp, time: cmdTime, ks: cmdKs, calls: cmdCalls };
if (!CMDS[cmd]) die(`usage: node ${basename(fileURLToPath(import.meta.url))} <${Object.keys(CMDS).join('|')}> [flags]`);
CMDS[cmd](rest);
