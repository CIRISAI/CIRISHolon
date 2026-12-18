// Spike bench: microseconds per h5_eval_args call on random k (LCG) at fixed (lam, field, q); optional bit-compare
// against a reference kernel (counts only; no value is printed).
// usage: node bench.mjs <wasm> [--ref ref.wasm] [--field f] [--lam x] [--q x] [--axis a] [--n N] [--reps R] [--plants p]
//        [--entry args|d3|box]   (d3: the three calls of a link's D at one k; box: h5_eval_box64 over random boxes)
import { readFileSync } from 'node:fs';
const a = process.argv.slice(2);
const opt = (n, d) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : d; };
const wasm = a[0];
const ref = opt('--ref', null);
const field = +opt('--field', 0), lam = +opt('--lam', 1.0), qv = +opt('--q', 0.035), axis = +opt('--axis', 0);
const N = +opt('--n', 20000), R = +opt('--reps', 3), plants = +opt('--plants', 0), entry = opt('--entry', 'args');
const load = (p) => { const i = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(p)), {}); i.exports.h5_init(); return i.exports; };
const X = load(wasm);
const q = [0, 0, 0]; q[axis] = qv;
let s = 0x48352030n;
const rnd = () => { s = (s * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn; return Number(s >> 11n) / 9007199254740992; };
const K = new Float64Array(3 * N), H = new Float64Array(3 * N);
for (let i = 0; i < 3 * N; i++) { K[i] = (2 * rnd() - 1) * Math.PI; H[i] = 0.01 + 0.49 * rnd(); }
function run(E, out) {
  const dv = new DataView(E.memory.buffer); const op = E.h5_out_ptr();
  let calls = 0;
  for (let i = 0; i < N; i++) {
    const k0 = K[3 * i], k1 = K[3 * i + 1], k2 = K[3 * i + 2];
    if (entry === 'box') {
      E.h5_eval_box64(field, plants, lam, q[0], q[1], q[2], k0, k1, k2, H[3 * i], H[3 * i + 1], H[3 * i + 2]); calls += 64;
      if (out) { out[2 * i] = dv.getFloat64(op, true); out[2 * i + 1] = dv.getFloat64(op + 8, true); }
    } else if (entry === 'd3') {
      E.h5_eval_args(field, plants, lam, q[0], q[1], q[2], k0, k1, k2);
      E.h5_eval_args(field, plants, lam, -q[0], -q[1], -q[2], k0, k1, k2);
      E.h5_eval_args(field, plants, lam, 0, 0, 0, k0, k1, k2); calls += 3;
      if (out) { out[2 * i] = dv.getFloat64(op, true); out[2 * i + 1] = dv.getFloat64(op + 8, true); }
    } else {
      E.h5_eval_args(field, plants, lam, q[0], q[1], q[2], k0, k1, k2); calls += 1;
      if (out) { out[2 * i] = dv.getFloat64(op, true); out[2 * i + 1] = dv.getFloat64(op + 8, true); }
    }
  }
  return calls;
}
run(X, null); // warm
let best = Infinity, calls = 0;
for (let r = 0; r < R; r++) { const t = process.hrtime.bigint(); calls = run(X, null); const dt = Number(process.hrtime.bigint() - t) / 1e3; best = Math.min(best, dt); }
let line = `wasm=${wasm.split('/').pop()} entry=${entry} field=${field} plants=${plants} n=${N} us_per_call=${(best / calls).toFixed(3)}`;
if (ref) {
  const Y = load(ref);
  const o1 = new Float64Array(2 * N), o2 = new Float64Array(2 * N);
  run(X, o1); run(Y, o2);
  const b1 = new BigUint64Array(o1.buffer), b2 = new BigUint64Array(o2.buffer);
  let diff = 0; for (let i = 0; i < 2 * N; i++) if (b1[i] !== b2[i]) diff++;
  line += ` vs_ref=${ref.split('/').pop()} differing_f64=${diff}/${2 * N}`;
}
console.log(line);
