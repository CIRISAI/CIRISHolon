// HAND-9 G-K2's second clause: kept_nodes.mjs's leak at 1,000 LCG modes (the 64-bit LCG of HAND-6's hosts, seed
// 0x48392026, k uniform in [-pi, pi)^3), STEP and SIZE at starts 0, 1, 2, each value as the hex of its f64 bits.
// usage: node gk2_modes.mjs > GK2_MODES.txt
import { leak } from '../kept_hand/kept_nodes.mjs';
const PI = Math.PI;
let s = 0x48392026n;
const u = () => { s = (s * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n); return Number(s >> 11n) / 9007199254740992; };
const hx = (x) => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x); return [...Array(8)].map((_, i) => b.getUint8(i).toString(16).padStart(2, '0')).join(''); };
console.log('# k[3] then STEP start 0, 1, 2, SIZE start 0, 1, 2 (hex)');
for (let i = 0; i < 1000; i++) {
  const k = [0, 1, 2].map(() => PI * (2 * u() - 1));
  const v = [];
  for (const pl of ['STEP', 'SIZE']) for (const st of [0, 1, 2]) v.push(hx(leak(k, st, pl)));
  console.log([...k.map(hx), ...v].join(' '));
}
