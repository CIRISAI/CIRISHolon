// REASON R33: an arm's forward in WebAssembly, the trainer's Rust compiled (crate holon-reason-wasm); not the kernel.
// It reads what an arm costs on part 6.3's scale of engine/kernel/briefs/REASON.md: bytes a second on one core.
//
//   node arm_time.mjs check <arm.wasm> <tag> <weights.bin> <native.hrp> <scoring text>
//       the WebAssembly build's probabilities on the native build's three windows: each row sums to one within
//       256 u (u = 2^-24), every probability within the tolerance the native example derived and wrote; a wrong
//       arm tag is refused. Exit 1 on any failure.
//   node arm_time.mjs same <a.wasm> <b.wasm> <tag> <weights.bin> <scoring text>
//       the two builds (plain and simd128) give the same probabilities bit for bit on three windows.
//   node arm_time.mjs time <arm.wasm> <tag> <weights.bin> <scoring text> [seconds 20] [readings 3]
//       whole-window forwards on consecutive 129-byte windows of the scoring text; each reading runs at least
//       `seconds`; bytes a second = 128 x forwards / seconds.
//
// The forward reads the 128 bytes of a window; the 129th, the byte after, is read only for the mean nats.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const SCORE_SHA256 = '325732e6a1c58f4ddb8df8ce5e7243a6b49adb2cef6c8b35aa3caee1d10d7144';
const T = 128, V = 256, W = T + 1;
const U = 2 ** -24;
const REFUSAL = { tag: -1, magic: -2, count: -3, length: -4, size: -5, finite: -6 };

function text(path) {
  const b = readFileSync(path);
  const h = createHash('sha256').update(b).digest('hex');
  if (h !== SCORE_SHA256) throw new Error(`scoring text ${path}: sha256 ${h}, not ${SCORE_SHA256}`);
  return b;
}

async function arm(wasmPath) {
  const { instance } = await WebAssembly.instantiate(readFileSync(wasmPath), {});
  const x = instance.exports;
  const put = (bytes) => {
    const p = x.rw_alloc(bytes.length);
    new Uint8Array(x.memory.buffer, p, bytes.length).set(bytes);
    return p;
  };
  const winp = x.rw_alloc(W);
  return {
    load(tag, bytes) {
      const t = Buffer.from(tag, 'utf8');
      const tp = put(t.length ? t : Buffer.from([0]));
      const bp = put(bytes);
      return x.rw_load(tp, t.length, bp, bytes.length);
    },
    forward(win) {
      new Uint8Array(x.memory.buffer, winp, W).set(win);
      return x.rw_forward(winp);
    },
    probs() {
      return new Float32Array(x.memory.buffer, x.rw_probs(), T * V).slice();
    },
    count: () => x.rw_count(),
  };
}

function readHrp(path) {
  const b = readFileSync(path);
  if (b.subarray(0, 4).toString('latin1') !== 'HRP1') throw new Error(`${path}: not HRP1`);
  const n = b.readUInt32LE(4);
  const tau = b.readDoubleLE(8);
  const wins = [];
  let o = 16;
  for (let i = 0; i < n; i++) {
    const start = Number(b.readBigUInt64LE(o));
    const nats = b.readDoubleLE(o + 8);
    const p = new Float32Array(T * V);
    for (let j = 0; j < T * V; j++) p[j] = b.readFloatLE(o + 16 + 4 * j);
    wins.push({ start, nats, p });
    o += 16 + 4 * T * V;
  }
  return { tau, wins };
}

function rowSums(p) {
  let worst = 0;
  for (let r = 0; r < T; r++) {
    let s = 0;
    for (let v = 0; v < V; v++) s += p[r * V + v];
    worst = Math.max(worst, Math.abs(s - 1));
  }
  return worst;
}

async function check([wasm, tag, weights, hrp, score]) {
  const tx = text(score);
  const m = await arm(wasm);
  const bytes = readFileSync(weights);
  const fails = [];
  // a wrong arm tag is refused, and the right one loads
  const wrong = tag === 'b' ? 'a' : 'b';
  const rz = m.load('z', bytes), rw = m.load(wrong, bytes), r = m.load(tag, bytes);
  if (rz !== REFUSAL.tag) fails.push(`tag z returned ${rz}, not ${REFUSAL.tag}`);
  if (rw !== REFUSAL.count) fails.push(`tag ${wrong} on arm (${tag})'s file returned ${rw}, not ${REFUSAL.count}`);
  if (r !== 1) fails.push(`tag ${tag} returned ${r}, not 1`);
  const nat = readHrp(hrp);
  let worstDiff = 0, worstSum = 0, worstNats = 0, differing = 0;
  for (const w of nat.wins) {
    const win = tx.subarray(w.start, w.start + W);
    const nats = m.forward(win);
    const p = m.probs();
    worstSum = Math.max(worstSum, rowSums(p));
    worstNats = Math.max(worstNats, Math.abs(nats - w.nats));
    for (let j = 0; j < T * V; j++) {
      const d = Math.abs(p[j] - w.p[j]);
      if (d > 0) differing++;
      worstDiff = Math.max(worstDiff, d);
    }
  }
  if (!(worstSum <= 256 * U)) fails.push(`a row sums off one by ${worstSum.toExponential(3)}, over ${(256 * U).toExponential(3)}`);
  if (!(worstDiff <= nat.tau)) fails.push(`wasm and native differ by ${worstDiff.toExponential(3)}, over the tolerance ${nat.tau.toExponential(3)}`);
  console.log(`check ${wasm} arm ${tag}: windows ${nat.wins.map((w) => w.start).join(',')}; count ${m.count()}; ` +
    `largest |p_wasm - p_native| ${worstDiff.toExponential(3)} (tolerance ${nat.tau.toExponential(3)}, ${differing} of ${nat.wins.length * T * V} differ); ` +
    `largest row-sum error ${worstSum.toExponential(3)} (bound ${(256 * U).toExponential(3)}); largest nats difference ${worstNats.toExponential(3)}; ` +
    `refusals z ${rz}, ${wrong} ${rw}`);
  for (const f of fails) console.log(`FAIL ${f}`);
  console.log(fails.length ? 'RED' : 'GREEN');
  process.exit(fails.length ? 1 : 0);
}

async function same([wa, wb, tag, weights, score]) {
  const tx = text(score);
  const bytes = readFileSync(weights);
  const [a, b] = [await arm(wa), await arm(wb)];
  if (a.load(tag, bytes) !== 1 || b.load(tag, bytes) !== 1) throw new Error('load refused');
  let differ = 0;
  for (let i = 0; i < 3; i++) {
    const win = tx.subarray(i * W, (i + 1) * W);
    a.forward(win); b.forward(win);
    const [pa, pb] = [new Uint32Array(a.probs().buffer), new Uint32Array(b.probs().buffer)];
    for (let j = 0; j < T * V; j++) if (pa[j] !== pb[j]) differ++;
  }
  console.log(`same ${wa} ${wb} arm ${tag}: ${differ} of ${3 * T * V} probabilities differ in their bits`);
  console.log(differ ? 'RED' : 'GREEN');
  process.exit(differ ? 1 : 0);
}

async function time([wasm, tag, weights, score, seconds = '20', readings = '3']) {
  const tx = text(score);
  const m = await arm(wasm);
  if (m.load(tag, readFileSync(weights)) !== 1) throw new Error('load refused');
  const nwin = Math.floor(tx.length / W);
  let k = 0;
  m.forward(tx.subarray(0, W)); // the first call grows the memory; it is not counted
  for (let r = 0; r < Number(readings); r++) {
    let n = 0, sink = 0;
    const t0 = process.hrtime.bigint();
    let dt = 0;
    while (dt < Number(seconds)) {
      const s = (k++ % nwin) * W;
      sink += m.forward(tx.subarray(s, s + W));
      n++;
      dt = Number(process.hrtime.bigint() - t0) / 1e9;
    }
    console.log(`time ${wasm} arm ${tag} reading ${r + 1}: ${n} forwards in ${dt.toFixed(3)} s, ` +
      `${(T * n / dt).toFixed(1)} bytes a second (mean nats ${(sink / n).toFixed(4)})`);
  }
}

const [cmd, ...rest] = process.argv.slice(2);
const run = { check, same, time }[cmd];
if (!run) { console.error('usage: arm_time.mjs check|same|time ...'); process.exit(2); }
await run(rest);
