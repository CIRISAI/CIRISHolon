// Run slab5(0) on the stand-in with x6, x12 replaced by the powi multiplication chain; report the first wall contact.
import { readFileSync } from 'node:fs';
const x = 3.15061 / 6.0, x2 = x * x, x4 = x2 * x2, x8 = x4 * x4;
const chain6 = x2 * x4, chain12 = x4 * x8;
console.log('Math.pow x6', Math.pow(x, 6), 'chain', chain6, Math.pow(x, 6) === chain6 ? 'same' : 'DIFFER');
console.log('Math.pow x12', Math.pow(x, 12), 'chain', chain12, Math.pow(x, 12) === chain12 ? 'same' : 'DIFFER');
const MO = 15.9994, MH = 1.008, mt = (MO + MH) + MH;
for (const variant of ['standin', 'chain', 'nudged']) {
  const { instance } = await WebAssembly.instantiate(readFileSync(process.argv[2]), {});
  const k = instance.exports, dv = new DataView(k.memory.buffer);
  const T = 0x1E600C0 + 64;
  if (variant === 'chain') { dv.setFloat64(T + 40, chain6, true); dv.setFloat64(T + 48, chain12, true); }
  if (variant === 'nudged') { const b = dv.getBigUint64(T + 40, true); dv.setBigUint64(T + 40, b + 1n, true); }
  k.m_boot(); k.m_init(1, dv.getBigUint64(0x1E60000 + 40, true)); k.m_set_bath(0, 300.0, 0.5);
  let first = 0, zmx = -Infinity;
  for (let s = 1; s <= 2500; s++) {
    k.m_advance(1);
    const d = new DataView(k.memory.buffer);
    for (let m = 0; m < 144; m++) {
      const a = 0x1E70000 + 72 * m;
      const z = (((MO * d.getFloat64(a + 16, true)) + (MH * d.getFloat64(a + 40, true))) + (MH * d.getFloat64(a + 64, true))) / mt;
      zmx = Math.max(zmx, z);
      if (!first && (z > 12.0 || z < -10.815491)) first = s;
    }
  }
  console.log(`${variant}: first wall contact at step ${first || 'none'}; highest COM z ${zmx.toFixed(4)}; wander ${k.m_wander().toFixed(3)} mom_peak ${k.m_mom_peak().toExponential(3)} bound ${k.m_mom_bound().toExponential(3)} digest ${k.m_state_digest().toString(16)}`);
}
