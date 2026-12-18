// SPEC_HAND9_MASS section 4, G-K0 and P-K0 on the light WebAssembly fork: the kernel with the kept forms against the
// referee's lines (holon-kernel-ref examples/hand9_pins.rs `light <word> <lam> [plants]`) at HAND-6's 1,400 G-Z1 modes and
// the twelve combinations: the point's output and the masses the kernel holds at H5_MS (mk, mq[g], mb[g], ou[g], bk[g],
// m2k), every bit. Each line is evaluated twice: with the referee's word (every bit equal) and with the word | 0x100, P-K0
// on 9, 10, 11 (P-M0 on 3, 5), set in the kernel alone (some bit differs on every line at lam > 0; at lam = 0 the read's
// turn is 0 and P-K0 leaves every bit).
// usage: node gate_hand9_mass.mjs <kernel.wasm> <pins file> ...   (exit 0 when G-K0 holds and P-K0 convicts on every file)
import { readFileSync } from 'node:fs';
const args = process.argv.slice(2);
const wasm = args[0];
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(wasm)), {}).exports;
X.h5_init();
const dv = new DataView(X.memory.buffer);
const OUT = X.h5_out_ptr();
const MS = X.h5_in_ptr() + 0x2F40; // H5_MS = 0x1F42F40 = H5_IN + 0x2F40
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const f = (h) => { bb[0] = BigInt('0x' + h); return ff[0]; };
const hx = (x) => { ff[0] = x; return bb[0].toString(16).padStart(16, '0'); };
const offs = [0, 8, 16, 24, 32, 40, 48, 56, 64, 72];
function evalLine(w, wbit) {
  const form = Number(w[0]) | wbit, lam = f(w[1]), plants = Number(w[2]), field = Number(w[3]);
  const k = [f(w[5]), f(w[6]), f(w[7])], q = [f(w[8]), f(w[9]), f(w[10])];
  if (X.h5_form(form) !== 1) return null;
  const rc = X.h5_eval_args(field, plants, lam, q[0], q[1], q[2], k[0], k[1], k[2]);
  if (rc !== 1) return null;
  const out = [hx(dv.getFloat64(OUT, true)), hx(dv.getFloat64(OUT + 8, true))];
  const nm = field === 0 ? 5 : 10;
  const ms = offs.slice(0, nm).map((o) => hx(dv.getFloat64(MS + o, true)));
  return { out, ms, nm };
}
let allOk = true;
for (const pinsFile of args.slice(1)) {
  let n = 0, bad = 0, badOut = 0, badMass = 0, refused = 0, first = null, pk = 0, pkOut = 0, pkMass = 0, lam = null;
  for (const ln of readFileSync(pinsFile, 'utf8').split('\n')) {
    const w = ln.trim().split(/\s+/);
    if (w.length !== 23) continue;
    lam = f(w[1]);
    const want = w.slice(11);
    const r = evalLine(w, 0);
    n++;
    if (r === null) { refused++; bad++; continue; }
    const okOut = r.out[0] === want[0] && r.out[1] === want[1];
    let okMass = true;
    for (let i = 0; i < r.nm; i++) if (r.ms[i] !== want[2 + i]) okMass = false;
    if (!okOut) badOut++;
    if (!okMass) badMass++;
    if (!okOut || !okMass) { bad++; if (!first) first = `${ln.slice(0, 60)}... out ${r.out} mass ${r.ms}`; }
    const p = evalLine(w, 0x100);
    if (p === null) { pk++; continue; }
    const dOut = p.out[0] !== want[0] || p.out[1] !== want[1];
    let dMass = false;
    for (let i = 0; i < p.nm; i++) if (p.ms[i] !== want[2 + i]) dMass = true;
    if (dOut) pkOut++;
    if (dMass) pkMass++;
    if (dOut || dMass) pk++;
  }
  X.h5_form(0);
  const g = bad === 0 && n > 0;
  const c = lam === 0 ? pk === 0 : pk === n;
  console.log(`G-K0 ${pinsFile.split('/').pop()}: ${n} points, output differs at ${badOut}, masses differ at ${badMass}, refused ${refused}: ${g ? 'PASS' : 'FAIL'}`);
  console.log(`  P-K0 (kernel word | 0x100): ${pk} of ${n} points differ (output at ${pkOut}, masses at ${pkMass}): ${lam === 0 ? (c ? 'equal, the turn is 0 at lam = 0' : 'MOVED AT lam = 0') : (c ? 'CONVICTED' : 'NOT CONVICTED on every point')}`);
  if (first) console.log(`  first: ${first}`);
  if (!g || !c) allOk = false;
}
process.exit(allOk ? 0 : 1);
