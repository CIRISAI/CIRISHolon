// The certified kernel with the ruled tables beside the model written from the Lean statements, full box, random starts.
import { model, randomState } from './crew_model.mjs';
import { host } from './crew_host.mjs';
const T = Math.PI / 60;
const cases = [
  { N: 1, L: 3, marks: [0] }, { N: 1, L: 4, marks: [1] },
  { N: 2, L: 3, marks: [0, 0] }, { N: 2, L: 3, marks: [0, 1] }, { N: 2, L: 4, marks: [1, 0], q: [2 / 3, -1 / 3] },
  { N: 3, L: 2, marks: [0, 1, 0], q: [1, -1, 2 / 3] }, { N: 3, L: 3, marks: [0, 0, 1] }, { N: 3, L: 3, marks: [0, 0, 0], q: [2 / 3, 2 / 3, -1 / 3] },
  { N: 4, L: 2, marks: [0, 1, 1, 0], q: [1, 2 / 3, -1 / 3, -1] }, { N: 5, L: 2, marks: [0, 1, 1, 0, 1], q: [1, 2 / 3, -1 / 3, -1, 1 / 3] }];
for (const c of cases.slice(0, +(process.argv[2] ?? 99))) { const t0 = Date.now(), q = c.q ?? Array(c.N).fill(1), g = (j, k) => T * q[j] * q[k];
  const M = model({ ...c, theta: T, g, q: null }), K = host({ ...c, theta: T, g }), [a, b] = randomState(M.n, 11 + c.N * c.L);
  M.set(a, b); const s = K.state; for (let k = 0; k < M.n; k++) { s[2 * k] = a[k]; s[2 * k + 1] = b[k]; }
  M.beat(); const t1 = Date.now(); K.beat(); const t2 = Date.now(); let d = 0, d2 = 0, u = K.state; for (let k = 0; k < M.n; k++) { const x = u[2 * k] - M.re[k], y = u[2 * k + 1] - M.im[k]; d = Math.max(d, Math.abs(x), Math.abs(y)); d2 += x * x + y * y; }
  let nk = 0; for (const x of u) nk += x * x;
  K.beat(true); u = K.state; let back = 0; for (let k = 0; k < M.n; k++) back = Math.max(back, Math.abs(u[2 * k] - a[k]), Math.abs(u[2 * k + 1] - b[k]));
  console.log(`N=${c.N} L=${c.L} marks ${c.marks.join('')} q ${q.map((x) => x.toFixed(2)).join(',')}  amplitudes ${M.n}  largest difference ${d.toExponential(2)}  2-norm ${Math.sqrt(d2).toExponential(2)}  norm-1 ${(nk - 1).toExponential(1)}  back ${back.toExponential(1)}  model ${t1 - t0} ms, kernel ${t2 - t1} ms`); }
