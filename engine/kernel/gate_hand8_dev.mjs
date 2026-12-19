// SPEC_HAND8_MASS section 4, G-M0 (ii): the device layout (gpu/build_h8/hand8_points, hand8_reg2.cuh) against the referee's
// and the WebAssembly kernel's lines (hand6_checks pins8; G-M0 (i) holds them equal to kernel_h8.wasm) at HAND-6's 1,400 G-Z1
// modes and the twelve combinations: the server's call j = 13 f + 1 + 4 x is the point at q = +h e_x, its real part compared
// in every bit. Under the GPU lock in slices at or below 75 C (hand6_device.mjs's runDevice).
// usage: node gate_hand8_dev.mjs <hand8_points> <pins file> [--pm0]   (exit 0 when every bit is equal)
import { readFileSync } from 'node:fs';
import { runDevice } from './hand6_device.mjs';
const args = process.argv.slice(2);
const server = args[0], pinsFile = args[1], pm0 = args.includes('--pm0');
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const f = (h) => { bb[0] = BigInt('0x' + h); return ff[0]; };
const hx = (x) => { ff[0] = x; return bb[0].toString(16).padStart(16, '0'); };
const modes = new Map(); // key k bits -> { k, h, want: Map(j -> re bits) }
let word = null, lam = null, plants = null;
for (const ln of readFileSync(pinsFile, 'utf8').split('\n')) {
  const w = ln.trim().split(/\s+/);
  if (w.length !== 23) continue;
  word = Number(w[0]) | (pm0 ? 0x100 : 0); lam = f(w[1]); plants = Number(w[2]);
  const fld = Number(w[3]), x = Number(w[4]);
  const key = w[5] + w[6] + w[7];
  if (!modes.has(key)) modes.set(key, { k: [f(w[5]), f(w[6]), f(w[7])], h: f(w[8 + x]), want: new Map() });
  modes.get(key).want.set(13 * fld + 1 + 4 * x, w[11]);
}
const list = [...modes.values()];
const per = 100, nUnits = Math.ceil(list.length / per);
const sums = new Array(nUnits), counts = new Array(nUnits);
const got = new Array(nUnits);
await runDevice({ rules: server, devThreads: 32768, slice: 20, lam, plants, nUnits, active: () => true, form: word,
  modesOf: (u) => { const m = list.slice(u * per, (u + 1) * per); const ks = []; for (const e of m) ks.push(e.k[0], e.k[1], e.k[2], e.h); return { ks, ws: m.map(() => 1) }; },
  sumsOf: (ks, ws, I) => { return I; }, sums, counts });
let n = 0, bad = 0, first = null;
for (let u = 0; u < nUnits; u++) {
  const I = sums[u];
  list.slice(u * per, (u + 1) * per).forEach((e, i) => {
    for (const [j, want] of e.want) { n++; const g = hx(I[52 * i + j]); if (g !== want) { bad++; if (!first) first = `k=${e.k} j=${j} got ${g} want ${want}`; } }
  });
}
console.log(`G-M0 (ii) ${pinsFile.split('/').pop()}${pm0 ? ' [device word + P-M0]' : ''}: ${n} points (${list.length} modes), device differs at ${bad}`);
if (first) console.log(`  first: ${first}`);
process.exit(bad === 0 && n > 0 ? 0 : 1);
