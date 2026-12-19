// G-C6's smooth-window route on lane C (SPEC_S1X_AMEND7 section 2.5; RIPPLES1_AMEND3.md item 7): the cube A_j(k) = b^3 W(b |q~(k)|)
// of L = 729, formed by the referee in kernel mode and piped in as bits (`ripples1_host cube-input <win> <j>`), transformed by the
// kernel's sxc_line over every line of the cube (axis 0, then 1, then 2), inverse (conjugate, forward, conjugate, then every entry
// times INV = fl(1 / 729^3)), then forward. The result T_j(k) is digested per m2 plane (word-level FNV-1a 64 over (re, im) bits in
// index order); `ripples1_host cube-gate` repeats the transforms on the referee, compares the plane digests and reads the gate on its
// own bits. Nothing here forms a gate.
// usage: node ripples_cube.mjs <win 1|2|3> <tier 0..5> <out.tsv> --input-cmd <referee binary> [--workers N]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// the certified 950-page kernel, and the joined 5788-page kernel of amendment 9 (XW0: every earlier pin byte-identical on it)
const CERTS = ['60a466815a693614e8848bbc1bd7323139b418eaacafde498a3d5170ece73be9', '4134a5bc22149e92f0d6bae7974aef9c8c194e584f9e33e4fec87b585955e4ed'];
const CERT = CERTS[0];
const N = 729, N2 = N * N, N3 = N * N * N;
const HEADC = 0x38E0000, LINE = HEADC + 0x1000;
const P64 = 0x100000001b3n, M64 = 0xffffffffffffffffn;

function lineBase(axis, o) {
  if (axis === 0) return [o * N, 1];
  if (axis === 1) return [(o % N) + Math.floor(o / N) * N2, N];
  return [o, N2];
}

if (isMainThread) {
  const argv = process.argv.slice(2);
  const opt = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
  const [win, tier, outPath] = argv;
  const W = +opt('--workers', '8');
  const ref = opt('--input-cmd');
  const wasm = readFileSync(join(here, '..', 'kernel.wasm'));
  if (!CERTS.includes(createHash('sha256').update(wasm).digest('hex'))) { console.error('ripples_cube: the kernel is not the certified one'); process.exit(4); }
  const t0 = Date.now();
  const sab = new SharedArrayBuffer(2 * N3 * 8);
  const cube = new Float64Array(sab);
  // the input, real, from the referee
  await new Promise((resolve, reject) => {
    const p = spawn(ref, ['cube-input', win, tier], { stdio: ['ignore', 'pipe', 'inherit'] });
    let k = 0, carry = Buffer.alloc(0);
    p.stdout.on('data', (chunk) => {
      const b = carry.length ? Buffer.concat([carry, chunk]) : chunk;
      const n = Math.floor(b.length / 8);
      for (let i = 0; i < n; i++) { cube[2 * k] = b.readDoubleLE(8 * i); cube[2 * k + 1] = 0; k++; }
      carry = b.subarray(8 * n);
    });
    p.on('close', (c) => (c === 0 && k === N3 ? resolve() : reject(new Error(`input: exit ${c}, ${k} of ${N3} entries`))));
  });
  const pool = Array.from({ length: W }, () => new Worker(new URL(import.meta.url), { workerData: { wasm, sab } }));
  const run = (task, parts) => Promise.all(pool.map((wk, w) => new Promise((res) => { wk.once('message', res); wk.postMessage({ ...task, lo: Math.floor((parts * w) / W), hi: Math.floor((parts * (w + 1)) / W) }); })));
  for (const axis of [0, 1, 2]) await run({ op: 'lines', axis, inv: 1 }, N2);
  const INV = 1.0 / (N3);
  for (let i = 0; i < 2 * N3; i++) cube[i] = cube[i] * INV;
  for (const axis of [0, 1, 2]) await run({ op: 'lines', axis, inv: 0 }, N2);
  const dig = (await run({ op: 'digest' }, N)).flat();
  dig.sort((a, b) => a.p - b.p);
  pool.forEach((w) => w.terminate());
  writeFileSync(outPath, ['#plane\tdigest\tbad_lines', ...dig.map((d) => `${d.p}\t0x${d.h.toString(16).padStart(16, '0')}\t${d.bad}`)].join('\n') + '\n');
  console.log(`ripples_cube win ${win} tier ${tier}: ${dig.length} planes digested, bad lines ${dig.reduce((a, d) => a + d.bad, 0)}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} else {
  const K = new WebAssembly.Instance(new WebAssembly.Module(workerData.wasm), {}).exports;
  K.sxc_init();
  const cube = new Float64Array(workerData.sab);
  let bad = 0;
  parentPort.on('message', (t) => {
    if (t.op === 'lines') {
      for (let o = t.lo; o < t.hi; o++) {
        const [base, stride] = lineBase(t.axis, o);
        const line = new Float64Array(K.memory.buffer, LINE, 2 * N);
        for (let i = 0; i < N; i++) { line[2 * i] = cube[2 * (base + i * stride)]; line[2 * i + 1] = cube[2 * (base + i * stride) + 1]; }
        if (K.sxc_line(N, t.inv) !== 1) bad++;
        const l2 = new Float64Array(K.memory.buffer, LINE, 2 * N);
        for (let i = 0; i < N; i++) { cube[2 * (base + i * stride)] = l2[2 * i]; cube[2 * (base + i * stride) + 1] = l2[2 * i + 1]; }
      }
      parentPort.postMessage({ bad });
    } else {
      const u = new BigUint64Array(workerData.sab);
      const out = [];
      for (let p = t.lo; p < t.hi; p++) {
        let h = 0xcbf29ce484222325n;
        for (let i = 2 * p * N2; i < 2 * (p + 1) * N2; i++) { h ^= u[i]; h = (h * P64) & M64; }
        out.push({ p, h, bad });
      }
      parentPort.postMessage(out);
    }
  });
}
