// Scratch: the reader with buckets on lg() and G buckets a side against the prototype's reader (Math.log, 512): the same
// element and the same bits for random states, by all three reads.
import { loadSheet as load2 } from '../sheet2.mjs';
import { loadSheet as load5 } from './sheet5.mjs';
const P = new URL('../sheet4.json', import.meta.url).pathname;
const A = load2(P); const bits = (o) => Array.from(new BigUint64Array(new Float64Array(o).buffer)).join(',');
let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
for (const G of [64, 128, 256, 512]) {
  const t0 = performance.now(); const B = load5(P, G); const boot = performance.now() - t0;
  const b = A.bounds; let n = 0, diff = 0, hit = 0; seed = 12345;
  for (let i = 0; i < 300000; i++) {
    const kind = i % 3; let ea, eb, oa, ob;
    if (kind === 0) { const v = Math.exp(Math.log(b.vmin) + rnd() * Math.log(b.vmax / b.vmin)), u = b.umin + rnd() * (b.umax - b.umin); ea = A.readVU(v, u, -1); oa = bits(A.OUT); eb = B.readVU(v, u, -1); ob = bits(B.OUT); }
    else if (kind === 1) { const p = Math.exp(Math.log(b.pmin) + rnd() * Math.log(b.pmax / b.pmin)), u = b.umin + rnd() * (b.umax - b.umin); ea = A.readPU(p, u, -1); oa = bits(A.OUT); eb = B.readPU(p, u, -1); ob = bits(B.OUT); }
    else { const p = Math.exp(Math.log(b.pmin) + rnd() * Math.log(b.pmax / b.pmin)), h = b.hmin + rnd() * (b.hmax - b.hmin); ea = A.readPH(p, h, -1); oa = bits(A.OUT); eb = B.readPH(p, h, -1); ob = bits(B.OUT); }
    n++; if (ea >= 0) hit++; if (ea !== eb || (ea >= 0 && oa !== ob)) diff++;
  }
  // time of a search read
  seed = 777; const t1 = performance.now(); let s = 0; const N = 400000;
  for (let i = 0; i < N; i++) { const p = Math.exp(Math.log(b.pmin) + rnd() * Math.log(b.pmax / b.pmin)), h = b.hmin + rnd() * (b.hmax - b.hmin); s += B.readPH(p, h, -1); }
  const ns = (performance.now() - t1) * 1e6 / N;
  console.log(`G ${G}: lists vu ${B.sizes.vu} pu ${B.sizes.pu} ph ${B.sizes.ph}; boot ${boot.toFixed(0)} ms; ${n} states, ${hit} on the sheet, ${diff} differ from the prototype; ${ns.toFixed(0)} ns a searched read by (p, h)`);
}
