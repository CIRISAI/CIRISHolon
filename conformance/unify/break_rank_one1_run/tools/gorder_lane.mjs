// Campaign 131, BREAK-RANK-ONE-1 amendment 3: G-ORDER on the states, on lane R's WebAssembly kernel. It answers br1ref's O request
// (holon-kernel-ref/examples/br1ref.rs) as mr1_run.mjs answers B: two fresh instances of the kernel, X and Y, each given the request's
// spec and the pure start psi; every beat each instance takes its schedule's reads (sxr_read, one a sigma2 of the token) and sxr_walk;
// then RHO is read back from both instances' memory (HR + 0x10000, 2 n^2 f64) and ||RHO_X - RHO_Y||_F is formed as the referee forms
// it: the sum of (d.re d.re + d.im d.im) over the entries in row-major order, then its square root.
// The lane has no axis-e_1 read (kernel 6e83934a): a token with an `x` read is refused. Any refused call, a refusal count above zero,
// or a memory other than 525 pages stops the runner red.
// usage: node gorder_lane.mjs <requests> <table> [threads] [kernel.wasm]      exit 0 all answered, 1 a record refused
import { readFileSync, appendFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const here = dirname(fileURLToPath(import.meta.url));
const HR = 0x1FC0000;
const f64 = (w) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + w), true); return d.getFloat64(0, true); };
const bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true).toString(16); };

function compute(MOD, line) {
  const sp = line.indexOf(' ');
  const key = line.slice(0, sp);
  const t = line.slice(sp + 1).split(' ');
  let i = 0;
  if (t[i++] !== 'O') throw new Error('not an O request');
  const l = +t[i++];
  const k = [f64(t[i++]), f64(t[i++]), f64(t[i++])];
  const place = +t[i++];
  const ax = [f64(t[i++]), f64(t[i++]), f64(t[i++])];
  const ns = +t[i++];
  const subs = t.slice(i, i + 2 * ns); i += 2 * ns;
  const ch = +t[i++], h = f64(t[i++]), beats = +t[i++];
  const inst = () => {
    const K = new WebAssembly.Instance(MOD, {}).exports;
    const d = new DataView(K.memory.buffer);
    subs.forEach((w, j) => d.setBigUint64(HR + 0x100 + 8 * j, BigInt('0x' + w), true));
    if (K.sxr_subs(ns) !== 1) throw new Error('sxr_subs refused');
    if (K.sxr_block(l, k[0], k[1], k[2], place, ax[0], ax[1], ax[2]) !== 1) throw new Error('sxr_block refused');
    return K;
  };
  const X = inst(), Y = inst();
  const n = new DataView(X.memory.buffer).getInt32(HR + 16, true);
  const psi = t.slice(i, i + 2 * n); i += 2 * n;
  for (const K of [X, Y]) {
    const d = new DataView(K.memory.buffer);
    psi.forEach((w, j) => d.setBigUint64(HR + 0x3000 + 8 * j, BigInt('0x' + w), true));
    if (K.sxr_pure() !== 1) throw new Error('sxr_pure refused');
  }
  const tx = t.slice(i, i + beats); i += beats;
  const ty = t.slice(i, i + beats); i += beats;
  if (i !== t.length) throw new Error(`${t.length - i} words left over`);
  const out = new Array(beats);
  const m = 2 * n * n;
  for (let b = 0; b < beats; b++) {
    for (const [K, tok] of [[X, tx[b]], [Y, ty[b]]]) {
      for (const s2 of tok.split(',')) {
        if (s2.endsWith('x')) throw new Error('an axis-e_1 read: not on the lane');
        if (K.sxr_read(ch, +s2, h) !== 1) throw new Error('sxr_read refused');
      }
      if (K.sxr_walk() !== 1) throw new Error('sxr_walk refused');
    }
    const a = new Float64Array(X.memory.buffer, HR + 0x10000, m), c = new Float64Array(Y.memory.buffer, HR + 0x10000, m);
    let acc = 0;
    for (let j = 0; j < m; j += 2) { const dr = a[j] - c[j], di = a[j + 1] - c[j + 1]; acc += dr * dr + di * di; }
    out[b] = bits(Math.sqrt(acc));
  }
  for (const K of [X, Y]) {
    if (K.sx_refusals() !== 0) throw new Error(`refusals ${K.sx_refusals()}`);
    if (K.memory.buffer.byteLength / 65536 !== 525) throw new Error('memory not 525 pages');
  }
  return key + ' ' + out.join(' ');
}

if (isMainThread) {
  const [reqs, table, thr = '4', wasm = join(here, 'kernel.wasm')] = process.argv.slice(2);
  const lines = readFileSync(reqs, 'utf8').split('\n').filter((x) => x.length);
  const nt = Math.max(1, Math.min(+thr, lines.length));
  let done = 0, red = null, live = nt;
  const part = Array.from({ length: nt }, (_, w) => lines.filter((_, j) => j % nt === w));
  for (let w = 0; w < nt; w++) {
    const wk = new Worker(fileURLToPath(import.meta.url), { workerData: { wasm, lines: part[w] } });
    wk.on('message', (msg) => { if (msg.err) { red = red || msg.err; return; } appendFileSync(table, msg.rows.join('\n') + '\n'); done += msg.rows.length; });
    wk.on('exit', () => { if (--live === 0) { console.log(`gorder_lane: ${done} of ${lines.length} O requests answered on ${wasm}${red ? '; RED: ' + red : ''}`); process.exit(red ? 1 : 0); } });
  }
} else {
  const MOD = new WebAssembly.Module(readFileSync(workerData.wasm));
  let rows = [];
  for (const line of workerData.lines) {
    try { rows.push(compute(MOD, line)); } catch (e) { parentPort.postMessage({ err: `${line.slice(0, 60)}: ${e.message}` }); break; }
    if (rows.length >= 16) { parentPort.postMessage({ rows }); rows = []; }
  }
  if (rows.length) parentPort.postMessage({ rows });
}
