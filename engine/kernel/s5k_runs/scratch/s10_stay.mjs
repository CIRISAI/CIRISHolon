// How far an oxygen of the ice column sits from where it was, at a temperature: the spread of the inner cells'
// oxygens about their mean places, the share that lies past 1.0 A after a lag, and the share with four neighbours.
// node s10_stay.mjs <T> <side> <rise>
// A column of 5 cells on kernel_s5k.wasm by its exports (../../row5k.mjs's column): 4 ps at 100 K, 8 ps at T, then
// 16 ps read every 80 steps. The inner cells are the three between the two end cells; their own mean travel is
// taken off. One scratch reading; nothing reads this file.
import { Col, neighbours } from '../../row5k.mjs';
const T = Number(process.argv[2] ?? 172), side = Number(process.argv[3] ?? 22.15), rise = Number(process.argv[4] ?? 7.818), nz = 5;
const c = new Col(); c.lay(nz, side, rise);
c.bath(1, 100.0); c.run(2);
c.bath(1, T); c.run(4);
c.follow();
const pics = [];
for (let b = 0; b < 80; b++) { c.k('k_steps', 80); c.steps += 80; c.followOn(); pics.push(Float64Array.from(c.track.un)); }
const n = c.n, inner = []; for (let q = 120; q < n - 120; q++) inner.push(q);
const avg = new Float64Array(3 * n); for (const p of pics) for (let i = 0; i < 3 * n; i++) avg[i] += p[i] / pics.length;
const s2 = [0, 0, 0]; for (const p of pics) for (const q of inner) for (let k = 0; k < 3; k++) s2[k] += (p[3 * q + k] - avg[3 * q + k]) ** 2;
const rms = s2.map((v) => Math.sqrt(v / (pics.length * inner.length)));
console.log(`T ${T} K, side ${side} A, rise ${rise} A, ${n} molecules: ${c.X.m_temp().toFixed(1)} K at the end; the inner three cells' spread about their mean places, by axis: ${rms.map((v) => v.toFixed(3)).join(' ')} A; in all ${Math.hypot(...rms).toFixed(3)} A`);
for (const lag of [10, 20, 40, 70]) {
  let out = 0, tot = 0, d2 = 0;
  for (let i = 0; i + lag < pics.length; i += 5) {
    const a = pics[i], b = pics[i + lag], m = [0, 0, 0];
    for (const q of inner) for (let k = 0; k < 3; k++) m[k] += (b[3 * q + k] - a[3 * q + k]) / inner.length;
    for (const q of inner) { let r2 = 0; for (let k = 0; k < 3; k++) r2 += (b[3 * q + k] - a[3 * q + k] - m[k]) ** 2; d2 += r2; tot++; if (r2 > 1.0) out++; }
  }
  console.log(`  after ${(lag * 80 * 0.0025).toFixed(0)} ps: rms travel ${Math.sqrt(d2 / tot).toFixed(3)} A; share past 1.0 A ${(out / tot).toFixed(4)}`);
}
const nb = neighbours(c.oxygens(), n, side); let f4 = 0; for (const q of inner) if (nb[q] === 4) f4++;
console.log(`  four neighbours among the inner three cells after ${(c.steps * 0.0025).toFixed(0)} ps: ${(f4 / inner.length).toFixed(3)}`);
