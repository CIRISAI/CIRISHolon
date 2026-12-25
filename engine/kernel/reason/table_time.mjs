// REASON R44, KW: the packed counted table's reader in WebAssembly, the trainer's Rust compiled (crate
// holon-count-wasm); not the kernel. It reads what a counted table costs on part 6.3's scale of
// engine/kernel/briefs/REASON.md: bytes a second on one core, and the cold time to the first 2,000 bytes.
//
//   node table_time.mjs check <module.wasm> <table.knt> <native.knw> <windows.u8> <scoring text> <mean bits, nine places>
//       the module against the native build before any timing: the 400 window means bit for bit; their mean the one
//       given; at 2,000 places the distribution's sum and its entry for the byte inside the bounds below; a stream
//       read inside the module equal to the same stream read a call a byte; the bad files refused. Exit 1 when red.
//   node table_time.mjs time <module.wasm> <plain|simd128> <table.knt> <scoring text> <native_table> <out.json>
//                            [warm 100000] [n 300000] [readings 7]
//       KS's procedure for each rate, a call a byte from the host and then inside the module, and the native rate read
//       straight after them by the same procedure. Exit 1 when a count or a sum is not what is printed.
//   node table_time.mjs cold <module.wasm> <plain|simd128> <table.knt> <scoring text> <out.json> [instances 7]
//       each instance in a Node process of its own: V8 keeps the code of a module it has compiled for the life of a
//       process, so a second instance in one process is not cold.
//   node table_time.mjs bar <time plain.json> <cold plain.json> <time simd128.json> <cold simd128.json>
//       the bar lines of row KW, on the 5-byte table.
//   node table_time.mjs barkf <time plain.json> <cold plain.json> <time simd128.json> <cold simd128.json>
//       the bar lines of row KF (REASON R50), on KR's two files.
//   node table_time.mjs again <text file>...
//       from the printed files alone (time's, cold's, a bar's): the median, lowest and highest of every line of
//       readings formed again from the readings that line prints, and every bar line's three among them. Exit 1 when red.
//
// Row KF: a table of two files read by Kneser and Ney's reading is named <first file>,<second file> wherever a table
// stands above. check, time and cold then call the module's kf_ exports (two KNT1 files) or kt_ (two KNT2 trees, a
// module built with the crate's feature "tree"); the native side is the example native_two; the mean is given to as
// many places as it is held to; and time prints beside each rate the same a processor second, and the process's
// largest resident size at the end.
//
// The stream is the scoring text, and after its last byte its first again: 100,000 + 7 x 300,000 bytes are 200,000
// more than it holds. The seven readings are seven consecutive stretches of it.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadavg } from 'node:os';

const SCORE_SHA256 = '325732e6a1c58f4ddb8df8ce5e7243a6b49adb2cef6c8b35aa3caee1d10d7144';
const W = 129, FIRST = 2000;
const BAR_RATE = 100000, BAR_MS = 100;
const REFUSAL = { magic: -1, size: -2, context: -3, buffer: -4, noSecond: -5, notAPair: -6, second: -10 };

const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const f64 = new Float64Array(1), u64 = new BigUint64Array(f64.buffer);
const hex = (x) => { f64[0] = x; return u64[0].toString(16).padStart(16, '0'); };
const unhex = (s) => { u64[0] = BigInt('0x' + s); return f64[0]; };
const sorted = (xs) => [...xs].sort((a, b) => a - b);
const median = (xs) => sorted(xs)[(xs.length - 1) / 2];
const need = (v, what) => { if (v === undefined) { console.error(`table_time: ${what} is missing; see the head of this file`); process.exit(2); } return v; };

function scoring(path) {
  const b = readFileSync(path), h = sha256(b);
  if (h !== SCORE_SHA256) throw new Error(`scoring text ${path}: sha256 ${h}, not ${SCORE_SHA256}`);
  return b;
}

function put(x, bytes) {
  const p = x.cw_alloc(bytes.length);
  new Uint8Array(x.memory.buffer, p, bytes.length).set(bytes);
  return p;
}
const load = (wasm) => new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasm)), {}).exports;
const open = (x, bytes) => x.cw_open(put(x, bytes), bytes.length);

// A table's files, one or two; the exports that read them, under KW's names; the same calls open and time either.
const files = (table) => table.split(',').map((p) => readFileSync(p));
const two = (fs) => fs.length === 2;
const READS = ['reset', 'prob', 'dist', 'push', 'window_bits', 'window_bits_std', 'stream_prob', 'stream_dist', 'order', 'seen'];
function reader(x, fs) {
  if (!two(fs)) return x;
  const pre = fs[0].toString('latin1', 0, 4) === 'KNT2' ? 'kt' : 'kf';
  const y = { memory: x.memory, cw_alloc: x.cw_alloc, cw_bits: x.cw_bits, open_two: x[`${pre}_open`] };
  for (const k of READS) y[`cw_${k}`] = x[`${pre}_${k}`];
  return y;
}
const openAll = (x, fs) => (two(fs) ? x.open_two(put(x, fs[0]), fs[0].length, put(x, fs[1]), fs[1].length) : open(x, fs[0]));
const shas = (fs) => fs.map(sha256).join(' + ');
const sizes = (fs) => (two(fs) ? `${fs[0].length} + ${fs[1].length} = ${fs[0].length + fs[1].length}` : `${fs[0].length}`);

// ---- check ----------------------------------------------------------------------------------------------------
// With u = 2^-53 and g(k) = k u / (1 - k u): `prob` and `dist` each round at most three times a length onto the exact
// value they share, so after L = C + 1 lengths they differ by at most 2 g(3L) / (1 - g(3L)) of either, and the 256
// entries, which sum to one exactly, sum to one within g(3L + 255) (the derivation is at the crate's tests/count.rs).
const g = (k) => { const ku = k * 2 ** -53; return ku / (1 - ku); };

function check([wasm, table, knw, windows, score, mean]) {
  need(mean, 'the mean bits');
  if (table.includes(',')) return checkTwo(wasm, table, knw, windows, score, mean);
  const x = load(wasm), file = readFileSync(table), text = scoring(score), win = readFileSync(windows), nat = readFileSync(knw);
  const fails = [];
  // the refusals, before a table is open and after
  const bad = (f) => open(x, f(Buffer.from(file)));
  const refusals = {
    'the magic changed': [bad((b) => { b[3] = 0x32; return b; }), REFUSAL.magic],
    'cut at half its bytes': [bad((b) => b.subarray(0, b.length >> 1)), REFUSAL.size],
    'cut by its last byte': [bad((b) => b.subarray(0, b.length - 1)), REFUSAL.size],
    'eight bytes over': [bad((b) => Buffer.concat([b, Buffer.alloc(8)])), REFUSAL.size],
    'a context of nine bytes': [bad((b) => { b.writeUInt32LE(9, 4); return b; }), REFUSAL.context],
  };
  for (const [name, [got, want]] of Object.entries(refusals)) if (got !== want) fails.push(`a file ${name} returned ${got}, not ${want}`);
  if (x.cw_order() !== -1) fails.push('a refused file left a table open');
  const opened = open(x, file);
  if (opened !== 1) { console.log(`FAIL cw_open returned ${opened}\nRED`); process.exit(1); }
  const L = x.cw_order() + 1;
  // the 400 windows
  const n = nat.readUInt32LE(4);
  if (nat.toString('latin1', 0, 4) !== 'KNW1' || n !== 400 || n * W !== win.length || nat.length !== 8 + 8 * (W + 1) * n) fails.push(`${knw}: not the native bits of 400 windows`);
  const wp = x.cw_alloc(W), REC = 8 * (W + 1), at = (o) => nat.readBigUInt64LE(o).toString(16).padStart(16, '0');
  let same = 0, sameStd = 0, sum = 0, each = 0;
  for (let i = 0; i < n; i++) {
    new Uint8Array(x.memory.buffer, wp, W).set(win.subarray(i * W, (i + 1) * W));
    x.cw_push(win[i]); // the stream has read bytes: a window takes none of them
    const b = x.cw_window_bits(wp), s = x.cw_window_bits_std(wp);
    sum += b;
    if (hex(b) === at(8 + REC * i)) same++;
    if (hex(s) === at(16 + REC * i)) sameStd++;
    x.cw_reset();
    x.cw_push(win[i * W]);
    for (let j = 1; j < W; j++) if (hex(x.cw_bits(x.cw_prob(win[i * W + j]))) === at(16 + REC * i + 8 * j)) each++;
  }
  const m = (sum / n).toFixed(9);
  if (same !== n) fails.push(`${n - same} of ${n} window means differ from the native build's in their bits`);
  if (each !== n * (W - 1)) fails.push(`${n * (W - 1) - each} of ${n * (W - 1)} predictions differ from the native build's in their bits`);
  if (m !== mean) fails.push(`the mean is ${m}, not ${mean}`);
  // the distribution at 2,000 places, against one byte's probability
  const out = x.cw_alloc(2048);
  x.cw_reset();
  let worstSum = 0, worstRel = 0, equal = 0;
  for (let i = 0; i < FIRST; i++) {
    x.cw_dist(out);
    const v = new Float64Array(x.memory.buffer, out, 256);
    let s = 0;
    for (let k = 0; k < 256; k++) s += v[k];
    const d = v[text[i]], p = x.cw_prob(text[i]);
    worstSum = Math.max(worstSum, Math.abs(s - 1));
    worstRel = Math.max(worstRel, Math.abs(p - d) / p);
    if (hex(p) === hex(d)) equal++;
  }
  const bSum = g(3 * L + 255), bRel = 2 * g(3 * L) / (1 - g(3 * L));
  if (!(worstSum <= bSum)) fails.push(`a distribution sums off one by ${worstSum.toExponential(3)}, over ${bSum.toExponential(3)}`);
  if (!(worstRel <= bRel)) fails.push(`dist and prob differ by ${worstRel.toExponential(3)} of prob, over ${bRel.toExponential(3)}`);
  // a stream inside the module, and a call a byte
  const len = 20000, tp = put(x, text.subarray(0, len));
  let a = 0, b = 0;
  x.cw_reset(); for (let i = 0; i < len; i++) a += x.cw_bits(x.cw_prob(text[i]));
  x.cw_reset(); const ia = x.cw_stream_prob(tp, len);
  x.cw_reset(); for (let i = 0; i < len; i++) { x.cw_dist(out); b += x.cw_bits(new Float64Array(x.memory.buffer, out, 256)[text[i]]); x.cw_push(text[i]); }
  x.cw_reset(); const ib = x.cw_stream_dist(tp, len);
  if (hex(a) !== hex(ia)) fails.push(`one byte's probability: the stream inside gives ${ia}, a call a byte ${a}`);
  if (hex(b) !== hex(ib)) fails.push(`the whole distribution: the stream inside gives ${ib}, a call a byte ${b}`);
  console.log(`check ${wasm} sha256 ${sha256(readFileSync(wasm))}\n  table ${table} sha256 ${sha256(file)}, ${file.length} bytes, ${L - 1} bytes of context; windows sha256 ${sha256(win)}`);
  console.log(`  equal bits: ${same === n ? 'yes' : 'no'}, ${same} of ${n} window means equal the native build's bit for bit; mean ${m}; ${each} of ${n * (W - 1)} predictions equal bit for bit`);
  console.log(`  by ntable::window_bits with each build's own log2: ${sameStd} of ${n} window means equal bit for bit`);
  console.log(`  ${FIRST} places: largest |sum - 1| ${worstSum.toExponential(3)} (bound ${bSum.toExponential(3)}); largest |dist - prob| / prob ${worstRel.toExponential(3)} (bound ${bRel.toExponential(3)}), ${equal} equal bit for bit`);
  console.log(`  a stream of ${len} bytes inside and by calls: prob ${hex(ia)} ${hex(a)}, dist ${hex(ib)} ${hex(b)}`);
  console.log(`  refusals: ${Object.entries(refusals).map(([k, v]) => `${k} ${v[0]}`).join('; ')}`);
  for (const f of fails) console.log(`FAIL ${f}`);
  console.log(fails.length ? 'RED' : 'GREEN');
  process.exit(fails.length ? 1 : 0);
}

// Row KF's check. The bound on the distribution's sum is g(6L + 255), derived at the crate's tests/two.rs; the byte's
// probability and the distribution's entry are the same operations, so they are held equal bit for bit with no bound.
function checkTwo(wasm, table, knw, windows, score, mean) {
  const fs = files(table), x = reader(load(wasm), fs), text = scoring(score), win = readFileSync(windows), nat = readFileSync(knw);
  const fails = [], tree = fs[0].toString('latin1', 0, 4) === 'KNT2';
  const refusals = {};
  if (!tree) {
    const bad = (k, f) => { const g = fs.map((b) => Buffer.from(b)); g[k] = f(g[k]); return openAll(x, g); };
    const magic = (b) => { b[3] = 0x32; return b; }, short = (b) => b.subarray(0, b.length - 1);
    Object.assign(refusals, {
      "the first's magic changed": [bad(0, magic), REFUSAL.magic],
      'the first cut by its last byte': [bad(0, short), REFUSAL.size],
      'the first of nine bytes of context': [bad(0, (b) => { b.writeUInt32LE(9, 4); return b; }), REFUSAL.context],
      "the second's magic changed": [bad(1, magic), REFUSAL.magic + REFUSAL.second],
      'the second cut by its last byte': [bad(1, short), REFUSAL.size + REFUSAL.second],
      'the second missing': [bad(1, () => Buffer.alloc(0)), REFUSAL.noSecond],
      'the first in the second\'s place': [bad(1, () => fs[0]), REFUSAL.notAPair],
    });
    for (const [name, [got, want]] of Object.entries(refusals)) if (got !== want) fails.push(`${name}: returned ${got}, not ${want}`);
  }
  if (x.cw_order() !== -1) fails.push('a refused pair left a table open');
  const opened = openAll(x, fs);
  if (opened !== 1) { console.log(`FAIL the two files are refused: ${opened}\nRED`); process.exit(1); }
  const L = x.cw_order() + 1, n = nat.readUInt32LE(4), T = W - 1, REC = 8 * (2 + 2 * T);
  if (nat.toString('latin1', 0, 4) !== 'KNW2' || n !== 400 || n * W !== win.length || nat.length !== 8 + REC * n) fails.push(`${knw}: not the native bits of 400 windows`);
  const wp = x.cw_alloc(W), at = (o) => nat.readBigUInt64LE(o).toString(16).padStart(16, '0');
  let same = 0, sameStd = 0, sum = 0, each = 0, probs = 0;
  for (let i = 0; i < n; i++) {
    new Uint8Array(x.memory.buffer, wp, W).set(win.subarray(i * W, (i + 1) * W));
    x.cw_push(win[i]); // the stream has read bytes: a window takes none of them
    const b = x.cw_window_bits(wp), o = 8 + REC * i;
    sum += b;
    if (hex(b) === at(o)) same++;
    if (hex(x.cw_window_bits_std(wp)) === at(o + 8)) sameStd++;
    x.cw_reset();
    x.cw_push(win[i * W]);
    for (let j = 0; j < T; j++) {
      const p = x.cw_prob(win[i * W + j + 1]);
      if (hex(p) === at(o + 16 + 8 * (T + j))) probs++;
      if (hex(x.cw_bits(p)) === at(o + 16 + 8 * j)) each++;
    }
  }
  const m = (sum / n).toFixed(mean.split('.')[1].length);
  if (same !== n) fails.push(`${n - same} of ${n} window means differ from the native build's in their bits`);
  if (each !== n * T || probs !== n * T) fails.push(`of ${n * T} predictions ${n * T - probs} probabilities and ${n * T - each} bits differ from the native build's`);
  if (m !== mean) fails.push(`the mean is ${m}, not ${mean}`);
  // the distribution at the stream's first 2,000 places, its first 8 among them, against one byte's probability
  const out = x.cw_alloc(2048);
  x.cw_reset();
  let worstSum = 0, equal = 0;
  for (let i = 0; i < FIRST; i++) {
    x.cw_dist(out);
    const v = new Float64Array(x.memory.buffer, out, 256);
    let s = 0;
    for (let k = 0; k < 256; k++) s += v[k];
    worstSum = Math.max(worstSum, Math.abs(s - 1));
    const d = hex(v[text[i]]);
    if (hex(x.cw_prob(text[i])) === d) equal++;
  }
  const bSum = g(6 * L + 255);
  if (!(worstSum <= bSum)) fails.push(`a distribution sums off one by ${worstSum.toExponential(3)}, over ${bSum.toExponential(3)}`);
  if (equal !== FIRST) fails.push(`dist's entry is not prob at ${FIRST - equal} of ${FIRST} places`);
  // a stream inside the module, and a call a byte
  const len = 20000, tp = put(x, text.subarray(0, len));
  let a = 0, b = 0;
  x.cw_reset(); for (let i = 0; i < len; i++) a += x.cw_bits(x.cw_prob(text[i]));
  x.cw_reset(); const ia = x.cw_stream_prob(tp, len);
  x.cw_reset(); for (let i = 0; i < len; i++) { x.cw_dist(out); b += x.cw_bits(new Float64Array(x.memory.buffer, out, 256)[text[i]]); x.cw_push(text[i]); }
  x.cw_reset(); const ib = x.cw_stream_dist(tp, len);
  if (hex(a) !== hex(ia)) fails.push(`one byte's probability: the stream inside gives ${ia}, a call a byte ${a}`);
  if (hex(b) !== hex(ib)) fails.push(`the whole distribution: the stream inside gives ${ib}, a call a byte ${b}`);
  if (hex(a) !== hex(b)) fails.push(`the stream's bits by prob ${a}, by dist ${b}`);
  console.log(`check ${wasm} sha256 ${sha256(readFileSync(wasm))}\n  table ${table} sha256 ${shas(fs)}, ${sizes(fs)} bytes, ${L - 1} bytes of context, Kneser and Ney's reading by KQ's place rule; windows sha256 ${sha256(win)}`);
  console.log(`  equal bits: ${same === n && probs === n * T ? 'yes' : 'no'}, ${same} of ${n} window means equal the native build's bit for bit; mean ${m}; ${probs} of ${n * T} probabilities and ${each} of their bits equal bit for bit`);
  console.log(`  by the trainer's window_bits (the whole distribution at every place) with each build's own log2: ${sameStd} of ${n} window means equal bit for bit`);
  console.log(`  ${FIRST} places from the stream's first: largest |sum - 1| ${worstSum.toExponential(3)} (bound ${bSum.toExponential(3)}); dist's entry is prob bit for bit at ${equal}`);
  console.log(`  a stream of ${len} bytes inside and by calls: prob ${hex(ia)} ${hex(a)}, dist ${hex(ib)} ${hex(b)}`);
  console.log(`  refusals: ${Object.entries(refusals).map(([k, v]) => `${k} ${v[0]}`).join('; ') || 'not read for trees'}`);
  for (const f of fails) console.log(`FAIL ${f}`);
  console.log(fails.length ? 'RED' : 'GREEN');
  process.exit(fails.length ? 1 : 0);
}

// ---- time -----------------------------------------------------------------------------------------------------
// The loops of a call a byte, the host's share with them: the call, the byte, the logarithm and the sum.
function probByCalls(x, text, from, to) {
  let s = 0;
  for (let i = from; i < to; i++) s -= Math.log2(x.cw_prob(text[i]));
  return s;
}
function distByCalls(x, text, from, to, out, v) {
  let s = 0;
  for (let i = from; i < to; i++) { const b = text[i]; x.cw_dist(out); s -= Math.log2(v[b]); x.cw_push(b); }
  return s;
}

const NAME = { prob: "one byte's probability", dist: 'the whole distribution' };
const WAY = { calls: 'a call a byte', inside: 'inside the module', native: 'native' };
const show = (r) => `median ${Math.round(r.median)} bytes a second (lowest ${Math.round(r.lowest)}, highest ${Math.round(r.highest)}; load ${r.load.join(' ')})`;

function time([wasm, build, table, score, native, json, warmS = '100000', nS = '300000', readingsS = '7']) {
  need(json, 'the out file');
  const warm = Number(warmS), n = Number(nS), readings = Number(readingsS);
  const bytes = readFileSync(wasm), file = files(table), text = scoring(score), kf = two(file);
  const x = reader(load(wasm), file);
  if (openAll(x, file) !== 1) throw new Error('the table is refused');
  const c = x.cw_order(), total = warm + n * readings;
  const stream = new Uint8Array(total);
  for (let i = 0; i < total; i += text.length) stream.set(text.subarray(0, Math.min(text.length, total - i)), i);
  const sp = put(x, stream), out = x.cw_alloc(2048), v = new Float64Array(x.memory.buffer, out, 256);
  const fails = [], rates = {};
  const did = { warm: 0 };
  console.log(`time ${wasm} (${build}): sha256 ${sha256(bytes)}, ${bytes.length} bytes; node ${process.version}; table ${table} sha256 ${shas(file)}, ${sizes(file)} bytes, ${c} bytes of context`);
  for (const rate of ['prob', 'dist']) {
    const ways = {
      calls: rate === 'prob' ? (a, b) => probByCalls(x, stream, a, b) : (a, b) => distByCalls(x, stream, a, b, out, v),
      inside: rate === 'prob' ? (a, b) => x.cw_stream_prob(sp + a, b - a) : (a, b) => x.cw_stream_dist(sp + a, b - a),
    };
    const sums = {};
    for (const [way, run] of Object.entries(ways)) {
      x.cw_reset();
      const seen0 = x.cw_seen();
      run(0, warm);
      did.warm = x.cw_seen() - seen0;
      const rs = [];
      for (let r = 0; r < readings; r++) {
        const at = warm + r * n, s0 = x.cw_seen(), cpu0 = process.cpuUsage(), t0 = process.hrtime.bigint();
        const bits = run(at, at + n);
        const sec = Number(process.hrtime.bigint() - t0) / 1e9, cpu = process.cpuUsage(cpu0);
        rs.push({ bytes: n, seconds: sec, cpu: (cpu.user + cpu.system) / 1e6, bits: hex(bits), load: loadavg()[0] });
        if (x.cw_seen() - s0 !== n) fails.push(`${rate} ${way} reading ${r + 1}: ${n} bytes printed, ${x.cw_seen() - s0} read`);
      }
      if (did.warm !== warm) fails.push(`${rate} ${way}: ${warm} bytes printed as thrown away, ${did.warm} read`);
      if (x.cw_seen() - seen0 !== total) fails.push(`${rate} ${way}: ${total} bytes printed in all, ${x.cw_seen() - seen0} read`);
      sums[way] = rs.map((r) => r.bits);
      rates[`${rate} ${way}`] = rs;
    }
    const p = spawnSync(native, ['time', table, score, rate, warmS, nS, readingsS], { encoding: 'utf8' });
    if (p.status !== 0) throw new Error(`the native example: ${p.stderr}`);
    const rs = p.stdout.trim().split('\n').map((l) => JSON.parse(l));
    rates[`${rate} native`] = rs;
    if (rs.length !== readings || rs.some((r) => r.bytes !== n)) fails.push(`${rate}: the native readings are not ${readings} of ${n} bytes`);
    // the module's sums are the native build's; the host's take V8's log2, within one place a byte of the crate's
    rs.forEach((r, i) => {
      if (r.bits !== sums.inside[i]) fails.push(`${rate} reading ${i + 1}: the module's sum ${sums.inside[i]}, the native build's ${r.bits}`);
      const d = Math.abs(unhex(sums.calls[i]) - unhex(r.bits));
      if (!(d <= sumBound(n, unhex(r.bits)))) fails.push(`${rate} reading ${i + 1}: a call a byte sums ${unhex(sums.calls[i])}, the native build ${unhex(r.bits)}`);
    });
  }
  const res = { build, wasm_sha256: sha256(bytes), wasm_bytes: bytes.length, node: process.version, table_sha256: shas(file), table_bytes: kf ? file.map((b) => b.length) : file[0].length, context: c, warm, n, readings, rates: {} };
  for (const [k, rs] of Object.entries(rates)) {
    const per = rs.map((r) => r.bytes / r.seconds);
    const [rate, way] = k.split(' ');
    const e = { median: median(per), lowest: Math.min(...per), highest: Math.max(...per), load: rs.map((r) => r.load), each: per, bits_a_byte: rs.reduce((s, r) => s + unhex(r.bits), 0) / (n * readings) };
    if (rs[0].cpu !== undefined) e.cpu_share = rs.reduce((s, r) => s + r.cpu, 0) / rs.reduce((s, r) => s + r.seconds, 0);
    if (kf) {
      const per = rs.map((r) => r.bytes / r.cpu);
      e.a_processor_second = { median: median(per), lowest: Math.min(...per), highest: Math.max(...per), each: per };
      e.share_each = rs.map((r) => r.cpu / r.seconds);
    }
    res.rates[k] = e;
    console.log(`c=${c} ${NAME[rate]}, ${WAY[way]}: ${warm} bytes thrown away, ${readings} readings of ${n} bytes: ${per.map(Math.round).join(', ')}; ${show(e)}` +
      `${e.cpu_share === undefined ? '' : `; processor time over wall time ${e.cpu_share.toFixed(2)}`}${kf ? `; a processor second: median ${Math.round(e.a_processor_second.median)} bytes (lowest ${Math.round(e.a_processor_second.lowest)}, highest ${Math.round(e.a_processor_second.highest)})` : ''}; ${e.bits_a_byte.toFixed(4)} bits a byte`);
  }
  for (const rate of ['prob', 'dist']) {
    const q = (way) => (res.rates[`${rate} ${way}`].median / res.rates[`${rate} native`].median).toFixed(3);
    const calls = res.rates[`${rate} calls`].median, inside = res.rates[`${rate} inside`].median;
    console.log(`c=${c} ${NAME[rate]}: over the native median ${q('calls')} a call a byte, ${q('inside')} inside the module; the host's share ${((1e9 / calls) - (1e9 / inside)).toFixed(0)} ns of ${(1e9 / calls).toFixed(0)} ns a byte`);
  }
  if (kf) {
    res.memory = { max_rss_bytes: process.resourceUsage().maxRSS * 1024, module_memory_bytes: x.memory.buffer.byteLength };
    console.log(`memory: the node process's largest resident size ${res.memory.max_rss_bytes} bytes, the module's memory ${res.memory.module_memory_bytes} bytes; the scoring text (${text.length} bytes) and the stream (${total} bytes, twice: the host's and the module's) are in the first, the module's stream in the second`);
  }
  if (!fails.length) writeFileSync(json, JSON.stringify(res, null, 1) + '\n');
  for (const f of fails) console.log(`FAIL ${f}`);
  console.log(fails.length ? 'RED' : 'GREEN');
  process.exit(fails.length ? 1 : 0);
}

// Two sums of n nonnegative terms, each term's logarithm within one place (2 u of itself) of the true one on either
// side and each sum rounded n - 1 times: they differ by at most 2 g(n + 1) of the sum. A logarithm next to zero is
// exact relative to itself in both libraries, so the bound is relative throughout.
const sumBound = (n, s) => 2 * g(n + 1) * s / (1 - g(n + 1));

// ---- cold -----------------------------------------------------------------------------------------------------
function cold1([wasm, table, score]) {
  const wb = readFileSync(wasm), tbs = files(table), text = readFileSync(score).subarray(0, FIRST);
  const now = () => Number(process.hrtime.bigint()) / 1e6;
  const t0 = now();
  const mod = new WebAssembly.Module(wb);
  const t1 = now();
  const x = reader(new WebAssembly.Instance(mod, {}).exports, tbs);
  const t2 = now();
  const ps = tbs.map((tb) => put(x, tb));
  const t3 = now();
  const ok = two(tbs) ? x.open_two(ps[0], tbs[0].length, ps[1], tbs[1].length) : x.cw_open(ps[0], tbs[0].length);
  const t4 = now();
  const bits = probByCalls(x, text, 0, FIRST);
  const t5 = now();
  console.log(JSON.stringify({ ok, seen: x.cw_seen(), bits, compile: t1 - t0, instantiate: t2 - t1, copy: t3 - t2, open: t4 - t3, score: t5 - t4, total: t5 - t0 }));
}

function cold([wasm, build, table, score, json, instances = '7']) {
  need(json, 'the out file');
  scoring(score);
  const fails = [], rs = [];
  for (let i = 0; i < Number(instances); i++) {
    const p = spawnSync(process.execPath, [fileURLToPath(import.meta.url), 'cold1', wasm, table, score], { encoding: 'utf8' });
    if (p.status !== 0) throw new Error(p.stderr);
    const r = JSON.parse(p.stdout);
    r.load = loadavg()[0];
    if (r.ok !== 1 || r.seen !== FIRST) fails.push(`instance ${i + 1}: open ${r.ok}, ${r.seen} bytes scored, not ${FIRST}`);
    if (r.bits !== (rs[0] ?? r).bits) fails.push(`instance ${i + 1}: ${r.bits} bits, not ${rs[0].bits}`);
    rs.push(r);
  }
  const file = files(table), c = file[0].readUInt32LE(4), ms = rs.map((r) => r.total);
  console.log(`cold ${wasm} (${build}): sha256 ${sha256(readFileSync(wasm))}; node ${process.version}; table ${table} sha256 ${shas(file)}, ${sizes(file)} bytes`);
  const parts = {};
  for (const k of ['compile', 'instantiate', 'copy', 'open', 'score', 'total']) {
    const v = rs.map((r) => r[k]);
    parts[k] = { median: median(v), lowest: Math.min(...v), highest: Math.max(...v) };
  }
  console.log(`c=${c} cold (${build}), ${rs.length} fresh instances, the first ${FIRST} bytes: ${ms.map((m) => m.toFixed(2)).join(', ')} ms; median ${parts.total.median.toFixed(2)} ms (lowest ${parts.total.lowest.toFixed(2)}, highest ${parts.total.highest.toFixed(2)}; load ${rs.map((r) => r.load).join(' ')}); ${(rs[0].bits / FIRST).toFixed(4)} bits a byte`);
  console.log(`c=${c} cold parts, medians and ranges in ms: ` + Object.entries(parts).filter(([k]) => k !== 'total').map(([k, v]) => `${k} ${v.median.toFixed(3)} (${v.lowest.toFixed(3)} to ${v.highest.toFixed(3)})`).join('; '));
  if (!fails.length) writeFileSync(json, JSON.stringify({ build, context: c, wasm_sha256: sha256(readFileSync(wasm)), table_sha256: shas(file), bytes: rs[0].seen, load: rs.map((r) => r.load), parts }, null, 1) + '\n');
  for (const f of fails) console.log(`FAIL ${f}`);
  console.log(fails.length ? 'RED' : 'GREEN');
  process.exit(fails.length ? 1 : 0);
}

// ---- bar ------------------------------------------------------------------------------------------------------
function bar(paths) {
  need(paths[3], 'one of the four files');
  const [tp, cp, ts, cs] = paths.map((p) => JSON.parse(readFileSync(p, 'utf8')));
  const met = [];
  for (const [t, c, build] of [[tp, cp, 'plain'], [ts, cs, 'simd128']]) {
    if (t.build !== build || c.build !== build || t.context !== 5 || c.context !== 5 || t.wasm_sha256 !== c.wasm_sha256 || t.table_sha256 !== c.table_sha256) throw new Error(`the files of the ${build} build are not one module on the 5-byte table`);
    if (t.warm !== 100000 || t.n !== 300000 || t.readings !== 7) throw new Error("the readings are not KS's procedure");
    for (const way of ['calls', 'inside']) {
      const r = t.rates[`dist ${way}`];
      console.log(`KW bar: the 5-byte table's whole distribution in WebAssembly (${build}, ${WAY[way]}): ${show(r)}; bar (at or over 100,000): ${r.median >= BAR_RATE ? 'MET' : 'MISSED'}`);
    }
    const k = c.parts.total;
    console.log(`KW cold bar (${build}): first 2,000 bytes from the bytes in memory: median ${k.median.toFixed(2)} ms (${k.lowest.toFixed(2)}, ${k.highest.toFixed(2)}); bar (inside 100 ms): ${k.median < BAR_MS ? 'MET' : 'MISSED'}`);
    if (t.rates['dist calls'].median >= BAR_RATE && k.median < BAR_MS) met.push(build);
  }
  console.log(`KW bar: ${met.length ? 'MET' : 'MISSED'}${met.length ? ` (${met.join(' and ')}, a call a byte from the host)` : ''}`);
}

// Row KF's bar: the plain build's whole distribution a call a byte from the host, and the plain build's cold time, on
// KR's two files (KR_TABLE is their sha256, as kr pack prints them). A cold file names one load an instance and, since
// the mend of KF, the bytes each instance scored; one written before it has no such count, and its printed line gives it.
const KR_TABLE = '6496476e220219caa5e5ba7790844c194d723fa73cb5def862cd4b40894d27a6 + e1a721f8c331940e48dabb968ea45cf0e2d62ec1abda1af682c801c0ec22d30d';
function barkf(paths) {
  need(paths[3], 'one of the four files');
  const [tp, cp, ts, cs] = paths.map((p) => JSON.parse(readFileSync(p, 'utf8')));
  for (const [t, c, build] of [[tp, cp, 'plain'], [ts, cs, 'simd128']]) {
    if (t.build !== build || c.build !== build || t.context !== 8 || c.context !== 8 || t.wasm_sha256 !== c.wasm_sha256 || t.table_sha256 !== KR_TABLE || c.table_sha256 !== KR_TABLE) throw new Error(`the files of the ${build} build are not one module on KR's two files`);
    if (t.warm !== 100000 || t.n !== 300000 || t.readings !== 7) throw new Error("the readings are not KS's procedure");
    if (c.load.length !== 7) throw new Error(`the cold time of the ${build} build is of ${c.load.length} fresh instances, not 7`);
    if (c.bytes !== undefined && c.bytes !== FIRST) throw new Error(`the cold time of the ${build} build is of ${c.bytes} bytes, not ${FIRST}`);
  }
  const rate = (t) => t.rates['dist calls'], cold = (c) => c.parts.total;
  const met = (t) => rate(t).median >= BAR_RATE, inside = (c) => cold(c).median < BAR_MS;
  const again = (t) => (!met(t) && rate(t).cpu_share < 0.9 ? " (the processor's share is under 0.9: to be made again on a quiet machine, by the row)" : '');
  for (const [t, build] of [[tp, 'plain'], [ts, 'simd128']]) {
    const r = rate(t);
    console.log(`KF bar: KR's table at 8 bytes of context, Kneser and Ney's reading, the whole distribution in WebAssembly (${build}, a call a byte): median ${Math.round(r.median)} bytes a second (lowest ${Math.round(r.lowest)}, highest ${Math.round(r.highest)}; load ${r.load.join(' ')}; the processor's share ${r.cpu_share.toFixed(2)}); bar (at or over 100,000): ${met(t) ? 'MET' : 'MISSED'}${again(t)}`);
  }
  for (const [c, build] of [[cp, 'plain'], [cs, 'simd128']]) {
    const k = cold(c);
    console.log(`KF cold bar (${build}): first 2,000 bytes from the bytes in memory: median ${k.median.toFixed(2)} ms (${k.lowest.toFixed(2)}, ${k.highest.toFixed(2)}); bar (inside 100 ms): ${inside(c) ? 'MET' : 'MISSED'}`);
  }
  console.log(`KF bar: ${met(tp) && inside(cp) ? 'MET' : 'MISSED'} (the plain build: the whole distribution a call a byte from the host ${met(tp) ? 'MET' : 'MISSED'}${again(tp)}, the cold time ${inside(cp) ? 'MET' : 'MISSED'})`);
}

// ---- again ----------------------------------------------------------------------------------------------------
// The median by what it is, with no sort and no index: the reading with as many readings at or under it as at or over
// it, itself in both. Rounding keeps order, so the printed readings' median is the median printed, exactly.
function again(paths) {
  need(paths[0], 'a text file');
  const fails = [], formed = new Set(), bars = [];
  let lines = 0;
  for (const path of paths) {
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      const m = /^c=\d+ .*?(\d+) (?:readings of \d+|fresh instances, the first \d+) bytes: ([\d., ]+?)(?: ms)?; median ([\d.]+) (?:bytes a second|ms) \(lowest ([\d.]+), highest ([\d.]+);/.exec(line);
      const b = /^K[FW] (?:cold )?bar.*: median ([\d.]+) (?:bytes a second|ms) \((?:lowest )?([\d.]+), (?:highest )?([\d.]+)[;)]/.exec(line);
      if (b) bars.push([path, b.slice(1, 4).join(' ')]);
      if (!m) continue;
      lines++;
      const xs = m[2].split(', '), n = (f) => xs.filter(f).length;
      const mid = xs.find((x) => n((y) => +y <= +x) * 2 > xs.length && n((y) => +y >= +x) * 2 > xs.length);
      const low = xs.find((x) => n((y) => +y >= +x) === xs.length), high = xs.find((x) => n((y) => +y <= +x) === xs.length);
      const want = `${mid} ${low} ${high}`, got = m.slice(3, 6).join(' ');
      formed.add(want);
      if (xs.length !== +m[1]) fails.push(`${path}: ${m[1]} readings named, ${xs.length} printed`);
      if (want !== got) fails.push(`${path}: median, lowest, highest ${got} printed, ${want} formed from ${m[2]}`);
    }
  }
  for (const [path, b] of bars) if (!formed.has(b)) fails.push(`${path}: the bar line's ${b} is of no line of readings`);
  if (!lines) fails.push('no line of readings');
  console.log(`again: ${lines} lines of readings, ${bars.length} bar lines: the medians, the lowest and the highest formed again from the printed readings`);
  for (const f of fails) console.log(`FAIL ${f}`);
  console.log(fails.length ? 'RED' : 'GREEN');
  process.exit(fails.length ? 1 : 0);
}

const [cmd, ...rest] = process.argv.slice(2);
const run = { check, time, cold, cold1, bar, barkf, again }[cmd];
if (!run) { console.error('usage: table_time.mjs check|time|cold|bar|barkf|again ...'); process.exit(2); }
run(rest);
