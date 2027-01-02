// What the programs of this folder share: the walk's 24 symmetries of the zone, a Gauss rule, and the workers. Node v22.
import { Worker } from 'node:worker_threads';
import { readFileSync } from 'node:fs';
export const PI = Math.PI, TWO = 2 * PI;
const P6 = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]], S4 = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
/** every permutation of the axes with an even number of sign flips: the 24 maps of the zone onto itself (DISC-03) */
export const G24 = P6.flatMap((p) => S4.map((s) => (k) => [0, 1, 2].map((a) => s[a] * k[p[a]])));
export const wrap = (d) => d - TWO * Math.round(d / TWO);
export const key = (name) => name.replace(/[^a-z0-9-]/gi, '');
/** the Gauss rule of n points on (-1, 1) */
export const gl = (n) => { const x = [], w = [];
  for (let i = 0; i < n; i++) { let t = Math.cos(PI * (i + 0.75) / (n + 0.5)), d = 1;
    for (let it = 0; it < 60; it++) { let a = 1, b = t; for (let k = 2; k <= n; k++) [a, b] = [b, ((2 * k - 1) * t * b - (k - 1) * a) / k];
      d = n * (t * b - a) / (t * t - 1); const u = b / d; t -= u; if (Math.abs(u) < 1e-16) break; }
    x.push(t); w.push(2 / ((1 - t * t) * d * d)); }
  return [x, w]; };
/** the points (x, y, z, weight) shared among the workers of one program, four at a time; each worker's sums added up */
export async function shared(ws, P, job) { const chunks = []; for (let i = 0; i < P.length; i += 4) chunks.push(Float64Array.from(P.slice(i, i + 4).flat())); let next = 0; const sum = {};
  await Promise.all(ws.map((k) => new Promise((res, rej) => { k.removeAllListeners('message'); const send = () => { if (next < chunks.length) k.postMessage({ pts: chunks[next++], ...job }); else res(); };
    k.on('message', (r) => { for (const [n, v] of Object.entries(r)) sum[n] = (sum[n] ?? 0) + v; send(); }); k.once('error', rej); send(); }))); return sum; }
export const workers = (url, wasm, T) => Array.from({ length: T }, () => new Worker(url, { workerData: { wasm: readFileSync(wasm) } }));
/** the electron's region ends where the half beat's scalar part first falls to zero along a direction */
export const edge = (U, n) => { const s = (r) => U(n.map((x) => r / 2 * x))[0]; let lo = 1; while (s(lo + 0.01) > 0) { lo += 0.01; if (lo > 1.6) throw new Error('no edge'); }
  let hi = lo + 0.01; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (s(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; };
