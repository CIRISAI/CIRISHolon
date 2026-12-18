// Interleaved timing: every variant in one process, B batches of n calls each in round-robin; the minimum batch time
// per variant (robust to load from other jobs). Also bit-compares each variant with the first on all batch points.
// usage: node benchmulti.mjs --field f [--lam x] [--q x] [--plants p] [--entry args|d3|box] [--n 400] [--B 60] a.wasm b.wasm ...
import { readFileSync } from 'node:fs';
const a = process.argv.slice(2);
const opt = (n, d) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : d; };
const files = a.filter((x) => x.endsWith('.wasm'));
const field = +opt('--field', 0), lam = +opt('--lam', 1.0), qv = +opt('--q', 0.035), plants = +opt('--plants', 0);
const n = +opt('--n', 400), B = +opt('--B', 60), entry = opt('--entry', 'args');
const q = [qv, 0, 0];
let s = 0x48352031n;
const rnd = () => { s = (s * 6364136223846793005n + 1442695040888963407n) & 0xffffffffffffffffn; return Number(s >> 11n) / 9007199254740992; };
const M = n * 8;
const K = new Float64Array(3 * M), H = new Float64Array(3 * M);
for (let i = 0; i < 3 * M; i++) { K[i] = (2 * rnd() - 1) * Math.PI; H[i] = 0.01 + 0.2 * rnd(); }
const inst = files.map((f) => { const x = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(f)), {}).exports; x.h5_init(); return x; });
function batch(E, off, out) {
  const dv = new DataView(E.memory.buffer), op = E.h5_out_ptr(); let c = 0;
  for (let t = 0; t < n; t++) {
    const i = (off + t) % M, k0 = K[3 * i], k1 = K[3 * i + 1], k2 = K[3 * i + 2];
    if (entry === 'box') { E.h5_eval_box64(field, plants, lam, q[0], q[1], q[2], k0, k1, k2, H[3 * i], H[3 * i + 1], H[3 * i + 2]); c += 64; }
    else if (entry === 'd3') {
      E.h5_eval_args(field, plants, lam, q[0], q[1], q[2], k0, k1, k2);
      if (out) { out.push(dv.getFloat64(op, true), dv.getFloat64(op + 8, true)); }
      E.h5_eval_args(field, plants, lam, -q[0], -q[1], -q[2], k0, k1, k2);
      if (out) { out.push(dv.getFloat64(op, true), dv.getFloat64(op + 8, true)); }
      E.h5_eval_args(field, plants, lam, 0, 0, 0, k0, k1, k2); c += 3;
    } else { E.h5_eval_args(field, plants, lam, q[0], q[1], q[2], k0, k1, k2); c += 1; }
    if (out) out.push(dv.getFloat64(op, true), dv.getFloat64(op + 8, true));
  }
  return c;
}
for (const E of inst) batch(E, 0, null);
const best = files.map(() => Infinity); let calls = 0;
for (let b = 0; b < B; b++) for (let v = 0; v < inst.length; v++) {
  const t = process.hrtime.bigint(); calls = batch(inst[v], b * n, null); const dt = Number(process.hrtime.bigint() - t) / 1e3;
  if (dt < best[v]) best[v] = dt;
}
const outs = inst.map((E) => { const o = []; for (let b = 0; b < 8; b++) batch(E, b * n, o); return new BigUint64Array(new Float64Array(o).buffer); });
for (let v = 0; v < files.length; v++) {
  let d = 0; for (let i = 0; i < outs[0].length; i++) if (outs[v][i] !== outs[0][i]) d++;
  console.log(`${files[v].split('/').pop().padEnd(22)} entry=${entry} field=${field} plants=${plants} us_per_call=${(best[v] / calls).toFixed(3)} ratio_to_first=${(best[0] / best[v]).toFixed(3)} differing_f64_vs_first=${d}/${outs[0].length}`);
}
