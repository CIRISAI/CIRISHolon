// psl_rate.mjs (SPEC_PARTNER_SPEED_L sections 5 and 6): the processor rate of tier PSL's point and the wall time of the
// read's count. Each worker evaluates modes of the read's layout (HAND8_AMEND2: the zone at N = 128, shifted half a step,
// and the ball, 2 radial panels [0, 0.3], [0.3, 0.9] of 48 Gauss-Legendre nodes, 48 in cos theta, 96 in phi; one mode of
// two from each), each with the 52 calls of HAND-6's stencil (field 0's 13, then the links' 39), timing the scalar's and
// the links' calls apart. One worker, then two at once.
//   node psl_rate.mjs [modes_per_worker] [kernel_psl.wasm]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import os from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const HMAX = 0.0009765625;

function gaussLegendre(n, a, b) {
  const x = [], w = [];
  for (let i = 0; i < n; i++) {
    let z = Math.cos(Math.PI * (i + 0.75) / (n + 0.5)), pp = 0;
    for (let it = 0; it < 100; it++) {
      let p1 = 1, p2 = 0;
      for (let j = 0; j < n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j + 1) * z * p2 - j * p3) / (j + 1); }
      pp = n * (z * p1 - p2) / (z * z - 1);
      const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-15) break;
    }
    x.push(0.5 * (a + b) - 0.5 * (b - a) * z); w.push((b - a) / ((1 - z * z) * pp * pp));
  }
  return { x, w };
}

if (isMainThread) {
  const M = Number(process.argv[2] ?? 4000);
  const wasm = process.argv[3] ?? join(HERE, 'kernel_psl.wasm');
  const run = (T) => Promise.all(Array.from({ length: T }, (_, t) => new Promise((res, rej) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { M, wasm, seed: 0x5241 + 977 * t } });
    w.on('message', res); w.on('error', rej);
  })));
  console.log(`psl_rate: ${os.cpus()[0].model}, ${os.cpus().length} cores, load ${os.loadavg().map(x => x.toFixed(2)).join(' ')}; node ${process.version}; ` +
    `${M} modes a worker (half the zone at N = 128, half the ball), 52 calls a mode`);
  const res = {};
  for (const T of [1, 2]) {
    const r = await run(T);
    const wall = Math.max(...r.map(x => x.wall));
    const calls = r.reduce((s, x) => s + x.ns + x.nl, 0);
    const ts = r.reduce((s, x) => s + x.ts, 0) / r.reduce((s, x) => s + x.ns, 0);
    const tl = r.reduce((s, x) => s + x.tl, 0) / r.reduce((s, x) => s + x.nl, 0);
    res[T] = { ts, tl, agg: calls / wall };
    console.log(`  ${T} worker${T > 1 ? 's' : ''} at once: ${calls} calls in ${wall.toFixed(2)} s, ${(calls / wall).toFixed(0)} calls/s in all; ` +
      `a worker's scalar call ${(ts * 1e6).toFixed(2)} us (${(1 / ts).toFixed(0)}/s), link call ${(tl * 1e6).toFixed(2)} us (${(1 / tl).toFixed(0)}/s); load ${os.loadavg()[0].toFixed(2)}`);
  }
  // section 5's count, the scalar's and the links' calls apart
  const lines = [
    ['HAND-6 form (the step-halved line 24 calls a point)', 58311936, 174935808],
    ["the driver's form (52 calls a point everywhere)", 67601664, 202804992],
  ];
  for (const [name, ns, nl] of lines) {
    const t1 = ns * res[1].ts + nl * res[1].tl, t2 = (ns * res[2].ts + nl * res[2].tl) / 2;
    console.log(`  count ${ns + nl} (${name}): ${(t1 / 60).toFixed(1)} min on one thread; ${(t2 / 60).toFixed(1)} min on two threads`);
  }
} else {
  const { M, wasm, seed } = workerData;
  const { instance } = await WebAssembly.instantiate(readFileSync(wasm), {});
  const X = instance.exports;
  X.psl_init();
  let x = BigInt(seed);
  const u = () => { x = (1103515245n * x + 12345n) % 2147483648n; return Number(x) / 2147483648; };
  const N = 128, H = (2 * Math.PI) / N;
  const p0 = gaussLegendre(48, 0.0, 0.3), p1 = gaussLegendre(48, 0.3, 0.9), ct = gaussLegendre(48, -1.0, 1.0);
  const rn = [...p0.x, ...p1.x];
  const modes = [];
  for (let i = 0; i < M; i++) {
    if (i % 2 === 0) {
      modes.push([0, 1, 2].map(() => -Math.PI + (Math.floor(u() * N) + 0.5) * H));
    } else {
      const r = rn[Math.floor(u() * 96)], c = ct.x[Math.floor(u() * 48)], ph = (2 * Math.PI / 96) * Math.floor(u() * 96);
      const s = Math.sqrt(1 - c * c);
      modes.push([r * s * Math.cos(ph), r * s * Math.sin(ph), r * c]);
    }
  }
  let ts = 0, tl = 0, ns = 0, nl = 0, bad = 0;
  const t0 = process.hrtime.bigint();
  for (const k of modes) {
    const rk = Math.sqrt((k[0] * k[0] + k[1] * k[1]) + k[2] * k[2]);
    let h = rk / 64.0; if (!(h < HMAX)) h = HMAX;
    const h2 = h * 0.5;
    let a = process.hrtime.bigint();
    for (let j = 0; j < 52; j++) {
      if (j === 13) { const b = process.hrtime.bigint(); ts += Number(b - a); a = b; }
      const f = Math.floor(j / 13), c = j % 13;
      let q0 = 0, q1 = 0, q2 = 0;
      if (c > 0) { const xx = Math.floor((c - 1) / 4), s = (c - 1) % 4; const v = s === 0 ? h : s === 1 ? -h : s === 2 ? h2 : -h2; if (xx === 0) q0 = v; else if (xx === 1) q1 = v; else q2 = v; }
      if (X.psl_eval_args(f, 0, 0, 3, 1.0, q0, q1, q2, k[0], k[1], k[2]) !== 1) bad++;
    }
    tl += Number(process.hrtime.bigint() - a);
    ns += 13; nl += 39;
  }
  const wall = Number(process.hrtime.bigint() - t0) * 1e-9;
  if (bad) throw new Error(`psl_rate: ${bad} calls refused`);
  parentPort.postMessage({ wall, ts: ts * 1e-9, tl: tl * 1e-9, ns, nl });
}
