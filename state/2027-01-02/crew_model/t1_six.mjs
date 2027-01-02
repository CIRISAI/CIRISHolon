// The ruled rule at six walkers, beside its second writing: the whole box of side 2, 16,777,216 amplitudes, marks and charges mixed
import { model, randomState } from './crew_model.mjs';
import { crew, ruled } from './crew.mjs';
const T = Math.PI / 60, c = { N: 6, L: 2, marks: [0, 1, 1, 0, 1, 0] }, q = [1, 2 / 3, -1 / 3, -1, 1 / 3, 1];
const M = model({ ...c, theta: T, g: (j, k) => T * q[j] * q[k], q: null }), K = await crew({ ...c, law: ruled(q) }), [a, b] = randomState(M.n, 11);
M.set(a, b); for (let k = 0; k < a.length; k++) { K.state[2 * k] = a[k]; K.state[2 * k + 1] = b[k]; }
let t = performance.now(); await K.beat(); const host = performance.now() - t; t = performance.now(); M.beat(); const second = performance.now() - t;
let d2 = 0, far = 0; for (let k = 0; k < M.n; k++) { const x = K.state[2 * k] - M.re[k], y = K.state[2 * k + 1] - M.im[k]; d2 += x * x + y * y; far = Math.max(far, Math.abs(K.state[2 * k] - a[k])); }
console.log(`N=6 L=2  ${M.n} amplitudes  2-norm ${Math.sqrt(d2).toExponential(2)}  (the beat moved a double by up to ${far.toExponential(2)})  host ${host.toFixed(0)} ms, second writing ${second.toFixed(0)} ms`);
process.exit(0);
