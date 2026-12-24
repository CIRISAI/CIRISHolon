// Scratch probe for item 6: the kernel's water step driven through its exports.
//   node s1_probe.mjs <scene 1|6> <T> <steps bath> <steps free>
import fs from 'node:fs';
const K = new URL('../../', import.meta.url).pathname;
const pins5 = JSON.parse(fs.readFileSync(K + 'pins5.json', 'utf8'));
const fnv1 = BigInt.asIntN(64, BigInt(pins5.const5.fnv1));
const mod = new WebAssembly.Module(fs.readFileSync(K + 'kernel_s5f.wasm'));
const X = new WebAssembly.Instance(mod, {}).exports;
const scene = +(process.argv[2] || 1), T = +(process.argv[3] || 300), nb = +(process.argv[4] || 2000), nf = +(process.argv[5] || 2000);
X.m_boot();
const r = scene === 6 ? X.m_init_m(6, fnv1) : X.m_init(1, fnv1);
if (r !== 1) throw new Error('init refused');
const n = X.m_n();
console.log(`scene ${scene}: n ${n}, side ${X.m_side().toFixed(6)}, T0 ${X.m_temp().toFixed(2)} K, epot ${X.m_e_pot().toFixed(3)}, ekin ${X.m_e_kin().toFixed(3)}`);
const d = new DataView(X.memory.buffer);
console.log(`floor ${d.getFloat64(656, true)}, ceil ${d.getFloat64(664, true)}, bath_on ${d.getInt32(728, true)} t0 ${d.getFloat64(736, true)} tau ${d.getFloat64(744, true)}`);
X.m_set_bath(1, T, 0.5);
let t0 = performance.now();
const CH = 200;
for (let k = 0; k < nb; k += CH) X.m_advance(CH);
let ms = (performance.now() - t0) / nb;
console.log(`bath at ${T} K for ${nb} steps: ${ms.toFixed(3)} ms a step; T ${X.m_temp().toFixed(2)}, epot/n ${(X.m_e_pot() / n).toFixed(4)}, elf/n ${(X.m_energy() / n).toFixed(4)}`);
X.m_set_bath(0, T, 0.5);
let sT = 0, sE = 0, sP = 0, c = 0, e0 = null, eMin = Infinity, eMax = -Infinity;
t0 = performance.now();
for (let k = 0; k < nf; k += 20) {
  X.m_advance(20);
  const e = X.m_energy(); if (e0 === null) e0 = e; eMin = Math.min(eMin, e); eMax = Math.max(eMax, e);
  sT += X.m_temp(); sE += e; sP += X.m_e_pot(); c++;
}
ms = (performance.now() - t0) / nf;
console.log(`free for ${nf} steps: ${ms.toFixed(3)} ms a step; <T> ${(sT / c).toFixed(2)} K, <E>/n ${(sE / c / n).toFixed(4)}, <epot>/n ${(sP / c / n).toFixed(4)} kJ/mol; E wander ${(eMax - eMin).toFixed(4)} kJ/mol over all, drift ${(X.m_energy() - e0).toFixed(4)}`);
process.exit(0);
