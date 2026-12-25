// How long the ice column takes to settle at a side: its energy, the spacing of its inner cells along z and the
// share with four neighbours, 2 ps a line.
// node s11_creep.mjs <side> <ps> [T] [rise]
// A column of 5 cells on kernel_s5k.wasm by its exports (../../row5k.mjs's column), laid at rise = side sqrt(3)/5
// unless a rise is given, the bath at T (60 K). One scratch reading; nothing reads this file.
import { Col, neighbours, BLOCK, EVERY } from '../../row5k.mjs';
const side = Number(process.argv[2]), ps = Number(process.argv[3] ?? 40), T = Number(process.argv[4] ?? 60), rise = Number(process.argv[5] ?? (side * Math.sqrt(3)) / 5.0);
const c = new Col(); c.lay(5, side, rise); c.bath(1, T);
console.log(`side ${side} A, laid at rise ${rise.toFixed(4)} A, ${c.n} molecules, bath ${T} K`);
for (let b = 0; b < ps / 2; b++) {
  let se = 0.0, st = 0.0, sg = 0.0;
  for (let r = 0; r < BLOCK / EVERY; r++) {
    c.k('k_steps', EVERY); c.steps += EVERY; se += c.E(); st += c.X.m_temp();
    const o = c.oxygens(), zc = [0, 0, 0, 0, 0]; for (let q = 0; q < c.n; q++) zc[Math.floor(q / 120)] += o[3 * q + 2] / 120.0;
    sg += (zc[3] - zc[1]) / 2.0;
  }
  const k = BLOCK / EVERY, o = c.oxygens(), nb = neighbours(o, c.n, side); let f4 = 0; for (let q = 120; q < c.n - 120; q++) if (nb[q] === 4) f4++;
  console.log(`${(2 * (b + 1)).toString().padStart(3)} ps: E/n ${(se / k / c.n).toFixed(4)} kJ/mol at ${(st / k).toFixed(2)} K; inner spacing ${(sg / k).toFixed(4)} A (${((sg / k) / ((side * Math.sqrt(3)) / 5.0)).toFixed(4)} of side sqrt(3)/5); volume ${((side * side * (sg / k)) / 120).toFixed(3)} A^3 a molecule; four neighbours inside ${(f4 / (c.n - 240)).toFixed(3)}`);
}
