// G-W6's identity, pointwise, on the certified kernel (kernel_h5.wasm): the reversed carrier's integrand (plants 0x10)
// at (q, k) against the forward carrier's at the mirrored point (-q, -k), at lam = 1 (HAND5_STAKE.md section 3, G-W6:
// the carrier on beat_rev_list() is tau_x W(-k) tau_x). Prints counts and differences only, never a value.
// k uniform on [-pi, pi)^3, q along a random axis with |q| uniform on [0.00625, 0.035], field uniform on 0..3, from a
// fixed linear congruential sequence. HAND5_AMEND2 section 2 (part (a)): with --bounds <file> (each point's bound b,
// f64 little-endian, from gpu/h5count) it counts the points whose |difference| / (1 + |value|) exceeds b; with
// --plants 0x20 the reversed side is P-W10's carrier. usage: node gw6_identity.mjs [n] [seed] [--bounds f] [--plants p]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const av = process.argv.slice(2);
const opt = (k) => { const i = av.indexOf(k); if (i < 0) return null; const v = av[i + 1]; av.splice(i, 2); return v; };
const boundsPath = opt('--bounds');
const revPlants = Number(opt('--plants') ?? 0x10);
const n = Number(av[0] ?? 100000);
let s = BigInt(av[1] ?? 0x47573621);
const bounds = boundsPath ? new Float64Array(readFileSync(boundsPath).buffer.slice(0)) : null;
if (bounds && bounds.length !== n) throw new Error(`bounds: ${bounds.length} for ${n} points`);
let over = 0, worstRatio = 0;
const u = () => { s = (s * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n); return Number(s >> 11n) / 2 ** 53; };
const X = (await WebAssembly.instantiate(readFileSync(join(here, 'kernel_h5.wasm')), {})).instance.exports;
X.h5_init();
const dv = new DataView(X.memory.buffer);
const OUT = X.h5_out_ptr();
const f = (field, plants, q, k) => {
  const rc = X.h5_eval_args(field, plants, 1.0, q[0], q[1], q[2], k[0], k[1], k[2]);
  if (rc !== 1) throw new Error(`refused at ${k}`);
  return [dv.getFloat64(OUT, true), dv.getFloat64(OUT + 8, true)];
};
const bits = new BigUint64Array(1), fl = new Float64Array(bits.buffer);
const ulps = (a, b) => { fl[0] = a; const x = bits[0]; fl[0] = b; const y = bits[0]; const d = x > y ? x - y : y - x; return Number(d); };
let equal = 0, maxAbs = 0, maxRel = 0, maxUlp = 0, maxStake = 0;
const byField = [0, 0, 0, 0], nField = [0, 0, 0, 0];
for (let i = 0; i < n; i++) {
  const field = Math.floor(4 * u());
  const ax = Math.floor(3 * u());
  const qm = 0.00625 + (0.035 - 0.00625) * u();
  const q = [0, 0, 0]; q[ax] = qm;
  const k = [(2 * u() - 1) * Math.PI, (2 * u() - 1) * Math.PI, (2 * u() - 1) * Math.PI];
  const [rr, ri] = f(field, revPlants, q, k);
  const [fr, fi] = f(field, 0, q.map((x) => -x), k.map((x) => -x));
  nField[field]++;
  if (rr === fr && ri === fi && Object.is(rr, fr) && Object.is(ri, fi)) { equal++; byField[field]++; continue; }
  const d = Math.max(Math.abs(rr - fr), Math.abs(ri - fi));
  const m = Math.max(Math.abs(fr), Math.abs(fi), 1e-300);
  maxAbs = Math.max(maxAbs, d); maxRel = Math.max(maxRel, d / m); maxStake = Math.max(maxStake, d / (1 + m));
  if (bounds) { const r = (d / (1 + m)) / bounds[i]; if (r > 1) over++; if (r > worstRatio) worstRatio = r; }
  maxUlp = Math.max(maxUlp, ulps(rr, fr));
}
console.log(`G-W6 pointwise identity at lam = 1 (reversed side plants 0x${revPlants.toString(16)}): ${n} points; bit-equal ${equal} (by field ${byField.map((x, j) => `${x}/${nField[j]}`).join(', ')}); ` +
  `largest |difference| ${maxAbs.toExponential(3)}, largest relative ${maxRel.toExponential(3)}, largest |difference| / (1 + |value|) ${maxStake.toExponential(3)}, largest real-part distance ${maxUlp} units in the last place`);
if (bounds) console.log(`G-W6 part (a): ${over} of ${n} points over their own bound 2 N u M / (1 + |value|); largest ratio to the bound ${worstRatio.toExponential(3)}`);
