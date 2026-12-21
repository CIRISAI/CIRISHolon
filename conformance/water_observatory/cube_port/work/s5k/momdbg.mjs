import { readFileSync } from 'node:fs';
const { instance } = await WebAssembly.instantiate(readFileSync(process.argv[2]), {});
const k = instance.exports;
const dv = () => new DataView(k.memory.buffer);
const f64 = (a) => dv().getFloat64(a, true);
const CONST5 = 0x1E60000, R5 = 0x1E70000, V5 = 0x1E73000;
const MO = 15.9994, MH = 1.008, MASS = [MO, MH, MH], mt = (MO + MH) + MH;
k.m_boot(); k.m_init(1, dv().getBigUint64(CONST5 + 40, true)); k.m_set_bath(0, 300.0, 0.5);
const floor = f64(656), ceil = f64(664);
const P = () => { const p = [0, 0, 0]; for (let s = 0; s < 432; s++) for (let c = 0; c < 3; c++) p[c] += MASS[s % 3] * f64(V5 + 24 * s + 8 * c); return p; };
const p0 = [f64(856), f64(864), f64(872)];
console.log('p0', p0, 'P', P(), 'floor', floor, 'ceil', ceil);
let first = -1;
for (let s = 1; s <= 2500; s++) {
  k.m_advance(1);
  let zmin = Infinity, zmax = -Infinity, out = 0;
  for (let m = 0; m < 144; m++) {
    const z = (((MO * f64(R5 + 72 * m + 16)) + (MH * f64(R5 + 72 * m + 40))) + (MH * f64(R5 + 72 * m + 64))) / mt;
    zmin = Math.min(zmin, z); zmax = Math.max(zmax, z); if (z < floor || z > ceil) out++;
  }
  const p = P(), q = Math.hypot(p[0] - p0[0], p[1] - p0[1], p[2] - p0[2]);
  if ((out && first < 0) || s % 250 === 0 || (q > 1e-6 && first < 0)) {
    console.log(`step ${s}: out ${out} zmin ${zmin.toFixed(4)} zmax ${zmax.toFixed(4)} |P-p0| ${q.toExponential(3)} mom_peak ${k.m_mom_peak().toExponential(3)}`);
    if (out || q > 1e-6) first = first < 0 ? s : first;
  }
}
