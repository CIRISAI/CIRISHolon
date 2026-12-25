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
//       straight after them by the same procedure. Exit 1 when a count, a sum, a rate or a median is not what is printed.
//   node table_time.mjs cold <module.wasm> <plain|simd128> <table.knt> <scoring text> <out.json> [instances 7]
//       each instance in a Node process of its own: V8 keeps the code of a module it has compiled for the life of a
//       process, so a second instance in one process is not cold. Seven instances score the 2,000 bytes by one byte's
//       probability a byte, which is what scoring asks and what the bar reads; seven more form the whole distribution
//       at each of them, printed with no bar.
//   node table_time.mjs bar <time plain.json> <cold plain.json> <time simd128.json> <cold simd128.json>
//       the bar lines of row KW, on the 5-byte table.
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
const REFUSAL = { magic: -1, size: -2, context: -3, buffer: -4 };

const sha256 = (b) => createHash('sha256').update(b).digest('hex');
const f64 = new Float64Array(1), u64 = new BigUint64Array(f64.buffer);
const hex = (x) => { f64[0] = x; return u64[0].toString(16).padStart(16, '0'); };
const unhex = (s) => { u64[0] = BigInt('0x' + s); return f64[0]; };
const sorted = (xs) => [...xs].sort((a, b) => a - b);
const median = (xs) => sorted(xs)[(xs.length - 1) / 2];
const stat = (xs) => ({ median: median(xs), lowest: Math.min(...xs), highest: Math.max(...xs) });
// The three by what they are, with no sort: each is one of the readings, none lies outside the range, and more than
// half of an odd number of readings lie at or under the median and more than half at or over it.
function statFails(s, xs, what) {
  const count = (f) => xs.filter(f).length, half = xs.length / 2;
  const ok = xs.length % 2 === 1 && Object.values(s).every((v) => xs.includes(v)) && xs.every((v) => v >= s.lowest && v <= s.highest)
    && count((v) => v <= s.median) > half && count((v) => v >= s.median) > half;
  return ok ? [] : [`${what}: median ${s.median}, lowest ${s.lowest} and highest ${s.highest} are not those of ${xs.join(', ')}`];
}
// A time printed is held between two brackets read by calls of their own: `outer` opens before the clock and closes
// after it, `inner` opens after it and closes before it. On one monotonic clock inner <= time <= outer whatever the
// load does; the slack is one step of the clock, a nanosecond, over the rounding of milliseconds held in f64.
const STEP_MS = 1e-6;
const timeFails = (ms, r, what) => (ms <= r.outer + STEP_MS && ms >= r.inner - STEP_MS ? [] : [`${what}: ${ms} ms printed, between ${r.inner} and ${r.outer} by the brackets`]);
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

// ---- check ----------------------------------------------------------------------------------------------------
// With u = 2^-53 and g(k) = k u / (1 - k u): `prob` and `dist` each round at most three times a length onto the exact
// value they share, so after L = C + 1 lengths they differ by at most 2 g(3L) / (1 - g(3L)) of either, and the 256
// entries, which sum to one exactly, sum to one within g(3L + 255) (the derivation is at the crate's tests/count.rs).
const g = (k) => { const ku = k * 2 ** -53; return ku / (1 - ku); };

function check([wasm, table, knw, windows, score, mean]) {
  need(mean, 'the mean bits');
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
  const bytes = readFileSync(wasm), file = readFileSync(table), text = scoring(score);
  const x = load(wasm);
  if (open(x, file) !== 1) throw new Error('the table is refused');
  const c = x.cw_order(), total = warm + n * readings;
  const stream = new Uint8Array(total);
  for (let i = 0; i < total; i += text.length) stream.set(text.subarray(0, Math.min(text.length, total - i)), i);
  const sp = put(x, stream), out = x.cw_alloc(2048), v = new Float64Array(x.memory.buffer, out, 256);
  const fails = [], rates = {};
  const did = { warm: 0 };
  console.log(`time ${wasm} (${build}): sha256 ${sha256(bytes)}, ${bytes.length} bytes; node ${process.version}; table ${table} sha256 ${sha256(file)}, ${file.length} bytes, ${c} bytes of context`);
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
        const at = warm + r * n, s0 = x.cw_seen(), o0 = performance.now(), cpu0 = process.cpuUsage(), t0 = process.hrtime.bigint(), i0 = performance.now();
        const bits = run(at, at + n);
        const i1 = performance.now(), sec = Number(process.hrtime.bigint() - t0) / 1e9, cpu = process.cpuUsage(cpu0), o1 = performance.now();
        rs.push({ bytes: n, seconds: sec, outer: o1 - o0, inner: i1 - i0, cpu: (cpu.user + cpu.system) / 1e6, bits: hex(bits), load: loadavg()[0] });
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
  const res = { build, wasm_sha256: sha256(bytes), wasm_bytes: bytes.length, node: process.version, table_sha256: sha256(file), table_bytes: file.length, context: c, warm, n, readings, rates: {} };
  for (const [k, rs] of Object.entries(rates)) {
    const per = rs.map((r) => r.bytes / r.seconds);
    const [rate, way] = k.split(' ');
    const st = stat(per);
    fails.push(...statFails(st, per, k));
    rs.forEach((r, i) => fails.push(...timeFails(1e3 * r.bytes / per[i], r, `${k} reading ${i + 1}`)));
    const e = { ...st, load: rs.map((r) => r.load), each: per, bits_a_byte: rs.reduce((s, r) => s + unhex(r.bits), 0) / (n * readings) };
    if (rs[0].cpu !== undefined) e.cpu_share = rs.reduce((s, r) => s + r.cpu, 0) / rs.reduce((s, r) => s + r.seconds, 0);
    res.rates[k] = e;
    console.log(`c=${c} ${NAME[rate]}, ${WAY[way]}: ${warm} bytes thrown away, ${readings} readings of ${n} bytes: ${per.map(Math.round).join(', ')}; ${show(e)}` +
      `${e.cpu_share === undefined ? '' : `; processor time over wall time ${e.cpu_share.toFixed(2)}`}; ${e.bits_a_byte.toFixed(4)} bits a byte`);
  }
  for (const rate of ['prob', 'dist']) {
    const q = (way) => (res.rates[`${rate} ${way}`].median / res.rates[`${rate} native`].median).toFixed(3);
    const calls = res.rates[`${rate} calls`].median, inside = res.rates[`${rate} inside`].median;
    console.log(`c=${c} ${NAME[rate]}: over the native median ${q('calls')} a call a byte, ${q('inside')} inside the module; the host's share ${((1e9 / calls) - (1e9 / inside)).toFixed(0)} ns of ${(1e9 / calls).toFixed(0)} ns a byte`);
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
function cold1([wasm, table, score, rate]) {
  const wb = readFileSync(wasm), tb = readFileSync(table), text = readFileSync(score).subarray(0, FIRST);
  const now = () => Number(process.hrtime.bigint()) / 1e6;
  performance.now();
  const o0 = performance.now(), t0 = now(), i0 = performance.now();
  const mod = new WebAssembly.Module(wb);
  const t1 = now();
  const x = new WebAssembly.Instance(mod, {}).exports;
  const t2 = now();
  const p = x.cw_alloc(tb.length);
  new Uint8Array(x.memory.buffer, p, tb.length).set(tb);
  const t3 = now();
  const ok = x.cw_open(p, tb.length);
  const t4 = now();
  let bits, v;
  if (rate === 'dist') {
    const out = x.cw_alloc(2048);
    v = new Float64Array(x.memory.buffer, out, 256);
    bits = distByCalls(x, text, 0, FIRST, out, v);
  } else bits = probByCalls(x, text, 0, FIRST);
  const i1 = performance.now(), t5 = now(), o1 = performance.now();
  console.log(JSON.stringify({ ok, seen: x.cw_seen(), bits, dist_sum: v && v.reduce((s, p) => s + p, 0), outer: o1 - o0, inner: i1 - i0, compile: t1 - t0, instantiate: t2 - t1, copy: t3 - t2, open: t4 - t3, score: t5 - t4, total: t5 - t0 }));
}

const PARTS = ['compile', 'instantiate', 'copy', 'open', 'score'];
function cold([wasm, build, table, score, json, instances = '7']) {
  need(json, 'the out file');
  scoring(score);
  const fails = [], read = {}, file = readFileSync(table), c = file.readUInt32LE(4), L = c + 1;
  console.log(`cold ${wasm} (${build}): sha256 ${sha256(readFileSync(wasm))}; node ${process.version}; table ${table} sha256 ${sha256(file)}, ${file.length} bytes`);
  for (const rate of ['prob', 'dist']) {
    const rs = [];
    for (let i = 0; i < Number(instances); i++) {
      const p = spawnSync(process.execPath, [fileURLToPath(import.meta.url), 'cold1', wasm, table, score, rate], { encoding: 'utf8' });
      if (p.status !== 0) throw new Error(p.stderr);
      const r = JSON.parse(p.stdout), what = `${rate} instance ${i + 1}`;
      r.load = loadavg()[0];
      if (r.ok !== 1 || r.seen !== FIRST) fails.push(`${what}: open ${r.ok}, ${r.seen} bytes scored, not ${FIRST}`);
      if (r.bits !== (rs[0] ?? r).bits) fails.push(`${what}: ${r.bits} bits, not ${rs[0].bits}`);
      // the last place's 256 entries stand in the module's memory and sum to one within the bound of `check`
      if (rate === 'dist' && !(Math.abs(r.dist_sum - 1) <= g(3 * L + 255))) fails.push(`${what}: the last distribution sums to ${r.dist_sum}`);
      fails.push(...timeFails(r.total, r, `${what} in all`));
      // the five parts end to end: six clock readings, each held in f64 milliseconds
      const sum = PARTS.reduce((s, k) => s + r[k], 0);
      if (!(Math.abs(sum - r.total) <= STEP_MS)) fails.push(`${what}: ${r.total} ms in all, its parts ${sum} ms`);
      rs.push(r);
    }
    const parts = {};
    for (const k of [...PARTS, 'total']) {
      const v = rs.map((r) => r[k]);
      parts[k] = stat(v);
      fails.push(...statFails(parts[k], v, `${rate} ${k}`));
    }
    read[rate] = { load: rs.map((r) => r.load), each: rs.map((r) => r.total), bits: rs[0].bits, parts };
    const by = rate === 'prob' ? "one byte's probability a byte" : 'the whole distribution at each byte, no bar', t = parts.total;
    console.log(`c=${c} cold (${build}), ${rs.length} fresh instances, the first ${FIRST} bytes, ${by}: ${read[rate].each.map((m) => m.toFixed(2)).join(', ')} ms; median ${t.median.toFixed(2)} ms (lowest ${t.lowest.toFixed(2)}, highest ${t.highest.toFixed(2)}; load ${read[rate].load.join(' ')}); ${(rs[0].bits / FIRST).toFixed(4)} bits a byte`);
    console.log(`c=${c} cold parts, ${by}, medians and ranges in ms: ` + PARTS.map((k) => `${k} ${parts[k].median.toFixed(3)} (${parts[k].lowest.toFixed(3)} to ${parts[k].highest.toFixed(3)})`).join('; '));
  }
  // The two sums of bits: each term's two probabilities within the bound of `check`, r of either, so its logarithms
  // within log2(1 / (1 - r)); and the sums' own rounding.
  const rel = 2 * g(3 * L) / (1 - g(3 * L)), d = Math.abs(read.prob.bits - read.dist.bits);
  if (!(d <= sumBound(FIRST, read.prob.bits) + FIRST * rel / (1 - rel) / Math.LN2)) fails.push(`the whole distributions sum ${read.dist.bits} bits, one byte's probabilities ${read.prob.bits}`);
  if (!fails.length) writeFileSync(json, JSON.stringify({ build, context: c, wasm_sha256: sha256(readFileSync(wasm)), table_sha256: sha256(file), ...read.prob, whole: read.dist }, null, 1) + '\n');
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

const [cmd, ...rest] = process.argv.slice(2);
const run = { check, time, cold, cold1, bar }[cmd];
if (!run) { console.error('usage: table_time.mjs check|time|cold|bar ...'); process.exit(2); }
run(rest);
