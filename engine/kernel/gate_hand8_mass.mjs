// SPEC_HAND8_MASS section 4, G-M0 (i) on the WebAssembly kernel: the light kernel with the form selector against the
// referee's lines (hand6_checks pins8 <form> <lam> [plants]) at HAND-6's 1,400 G-Z1 modes and the twelve combinations:
// the point's output and the masses the kernel holds at H5_MS (mk, mq[g], mb[g], ou[g], bk[g], m2k), every bit.
// usage: node gate_hand8_mass.mjs <kernel.wasm> <pins file> [--pm0]   (--pm0: the kernel's word gains P-M0, bit 0x100; exit 0 when every bit is equal)
import { readFileSync } from 'node:fs';
const args = process.argv.slice(2);
const wasm = args[0], pinsFile = args[1];
const pi = args.indexOf("--pm0");
const wbit = pi >= 0 ? 0x100 : 0; const kplants = pi >= 0 ? 1 : null;
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasm)), {}).exports;
X.h5_init();
const dv = new DataView(X.memory.buffer);
const OUT = X.h5_out_ptr();
const MS = X.h5_in_ptr() + 0x2F40; // H5_MS = 0x1F42F40 = H5_IN + 0x2F40
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const f = (h) => { bb[0] = BigInt('0x' + h); return ff[0]; };
const hx = (x) => { ff[0] = x; return bb[0].toString(16).padStart(16, '0'); };
let n = 0, bad = 0, badOut = 0, badMass = 0, refused = 0, first = null;
for (const ln of readFileSync(pinsFile, 'utf8').split('\n')) {
  const w = ln.trim().split(/\s+/);
  if (w.length !== 23) continue;
  const form = (Number(w[0]) | wbit), lam = f(w[1]), plants = Number(w[2]), field = Number(w[3]);
  const k = [f(w[5]), f(w[6]), f(w[7])], q = [f(w[8]), f(w[9]), f(w[10])];
  if (X.h5_form(form) !== 1) { refused++; continue; }
  const rc = X.h5_eval_args(field, plants, lam, q[0], q[1], q[2], k[0], k[1], k[2]);
  n++;
  if (rc !== 1) { refused++; bad++; continue; }
  const out = [hx(dv.getFloat64(OUT, true)), hx(dv.getFloat64(OUT + 8, true))];
  const offs = [0, 8, 16, 24, 32, 40, 48, 56, 64, 72];
  const ms = offs.map((o) => hx(dv.getFloat64(MS + o, true)));
  const want = w.slice(11);
  const okOut = out[0] === want[0] && out[1] === want[1];
  const nm = field === 0 ? 5 : 10;
  let okMass = true;
  for (let i = 0; i < nm; i++) if (ms[i] !== want[2 + i]) okMass = false;
  if (!okOut) badOut++;
  if (!okMass) badMass++;
  if (!okOut || !okMass) { bad++; if (!first) first = `${ln.slice(0, 60)}... out ${out} mass ${ms.slice(0, nm)}`; }
}
X.h5_form(0);
console.log(`G-M0 (i) ${pinsFile.split('/').pop()}${kplants !== null ? ` [kernel word + P-M0 0x100]` : ''}: ${n} points, output differs at ${badOut}, masses differ at ${badMass}, refused ${refused}`);
if (first) console.log(`  first: ${first}`);
process.exit(bad === 0 && n > 0 ? 0 : 1);
