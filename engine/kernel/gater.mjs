// SPEC_S1X amendment 2 (lane R) XR1 (bits): every call of section 6's scripts (pinsr.json, written by holon-kernel-ref's pinr.rs in
// kernel mode) replayed on the kernel gives the referee's result, call by call, and the same refusal count after each call.
// usage: node gater.mjs [kernel.wasm] [pinsr.json] [--scripts trig,block,read,refuse]     exit 0 green, 1 red
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const wasmPath = argv[0] && !argv[0].startsWith('--') ? argv[0] : join(here, 'kernel.wasm');
const pinsPath = argv[1] && !argv[1].startsWith('--') ? argv[1] : join(here, 'pinsr.json');
const want = argv.includes('--scripts') ? argv[argv.indexOf('--scripts') + 1].split(',') : null;
const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
const MOD = new WebAssembly.Module(readFileSync(wasmPath));
let K = new WebAssembly.Instance(MOD, {}).exports;
const HR = 0x1FC0000;
const dv = () => new DataView(K.memory.buffer);
const B = (s) => BigInt('0x' + s);
const parse = (s) => (s === '' ? [] : s.split(' '));
const bitsF = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const isNaNb = (b) => (b & 0x7ff0000000000000n) === 0x7ff0000000000000n && (b & 0xfffffffffffffn) !== 0n;
const canon = (b) => (isNaNb(b) ? 0x7ff8000000000000n : b);
const fnv = (list) => { let h = 0xcbf29ce484222325n; for (const b0 of list) { let b = canon(b0); for (let i = 0; i < 8; i++) { h ^= b & 0xffn; h = (h * 0x100000001b3n) & 0xffffffffffffffffn; b >>= 8n; } } return h; };
const hdr = (off) => dv().getInt32(HR + off, true);
const read64 = (addr, count) => { const d = dv(); return Array.from({ length: count }, (_, i) => d.getBigUint64(addr + 8 * i, true)); };
const write64 = (addr, list) => { const d = dv(); list.forEach((b, i) => d.setBigUint64(addr + 8 * i, b, true)); };
const f64 = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, B(s), true); return d.getFloat64(0, true); };

function exec(call) {
  const [op, ...a] = call;
  const n = hdr(16);
  switch (op) {
    case 'subs': { const v = parse(a[1]).map(B); write64(HR + 0x100, v.slice(0, 90)); return K.sxr_subs(a[0]); }
    case 'block': { const k = parse(a[1]).map(f64); const ax = parse(a[3]).map(f64); return K.sxr_block(a[0], k[0], k[1], k[2], a[2], ax[0], ax[1], ax[2]); }
    case 'vec': { const v = parse(a[0]).map(B); if (v.length === 2 * n) write64(HR + 0x3000, v); return 1; }
    case 'pure': return K.sxr_pure();
    case 'rhoset': { const v = parse(a[0]).map(B); if (hdr(28) === 0 || v.length !== 2 * n * n) return refuseRhoSet(); write64(HR + 0x10000, v); return K.sxr_rho_set(); }
    case 'walk': return K.sxr_walk();
    case 'read': return K.sxr_read(a[0], a[1], f64(a[2]));
    case 'fid': return bitsF(K.sxr_fid()).toString(16);
    case 'deriv': return K.sxr_deriv(a[0], a[1]);
    case 'fidout': return bitsF(K.sxr_fid_out()).toString(16);
    case 'branch': return K.sxr_branch(a[0], a[1], f64(a[2]));
    case 'pinrho': return fnv(read64(HR + 0x10000, 2 * n * n)).toString(16);
    case 'pinout': return fnv(read64(HR + 0x50000, 2 * n * n)).toString(16);
    case 'pinbq': return hdr(28) ? fnv(read64(HR + 0x1000, 8 * hdr(12))).toString(16) : '0';
    case 'pinphi': return read64(HR + 0x2000, 2 * hdr(12)).map((b) => b.toString(16)).join(' ');
    case 'pinvec': return read64(HR + 0x3000, 2 * n).map((b) => canon(b).toString(16)).join(' ');
    case 'exp': return bitsF(K.a_exp(f64(a[0]))).toString(16);
    case 'sin': return bitsF(K.l1_sin(f64(a[0]))).toString(16);
    case 'cos': return bitsF(K.l1_cos(f64(a[0]))).toString(16);
  }
  throw new Error('unknown call ' + op);
}
// the referee refuses an sxr_rho_set whose matrix is not n x n or that comes before a block: the kernel's own refusal is the
// export called before a block (the host cannot write a matrix of the wrong size into RHO)
function refuseRhoSet() { return K.sxr_rho_set(); }

let red = [];
for (const s of pins.scripts) {
  if (want && !want.includes(s.name)) continue;
  K = new WebAssembly.Instance(MOD, {}).exports; // each script on a fresh instance, as the referee starts each on a fresh ApiR
  let n = 0, bad = 0, first = null;
  for (const [call, res, refusals] of s.calls) {
    n++;
    let got;
    try { got = exec(call); } catch (e) { got = 'TRAP ' + e.message; }
    const exp = typeof res === 'number' ? res : res;
    const same = typeof exp === 'number' ? got === exp : String(got) === String(exp);
    const rf = K.sx_refusals();
    if (!same || rf !== refusals) {
      bad++;
      if (!first) first = `call ${n - 1} ${JSON.stringify(call).slice(0, 80)}: kernel ${String(got).slice(0, 40)} referee ${String(exp).slice(0, 40)}; refusals ${rf}/${refusals}`;
    }
  }
  console.log(`XR1 ${s.name}: ${n} calls, ${n - bad} as pinned${first ? ' (first: ' + first + ')' : ''}`);
  if (bad) red.push(s.name);
}
const mem = K.memory.buffer.byteLength / 65536;
console.log(`XR4 regime (this lane): memory ${mem} pages (want 1785)`);
if (mem !== 1785) red.push('regime');
console.log(red.length ? `XR1 RED: ${red.join('; ')}` : 'XR1 GREEN');
process.exit(red.length ? 1 : 0);
