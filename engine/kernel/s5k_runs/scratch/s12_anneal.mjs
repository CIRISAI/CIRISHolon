// The ice column through a list of temperatures: does a spell warm first leave the energy flat afterwards?
// node s12_anneal.mjs <nz> <side> <rise> <T:ps> [<T:ps> ...]
// A column on kernel_s5k.wasm by its exports (../../row5k.mjs's column); a line every 2 ps: the energy a molecule,
// the temperature, the mean spacing of the cells inside along z, the share with four neighbours inside. One
// scratch reading; nothing reads this file.
import { Col, neighbours, BLOCK, EVERY } from '../../row5k.mjs';
const nz = Number(process.argv[2]), side = Number(process.argv[3]), rise = Number(process.argv[4]), plan = process.argv.slice(5).map((s) => s.split(':').map(Number));
const c = new Col(); c.lay(nz, side, rise);
console.log(`${nz} cells, side ${side} A, laid at rise ${rise} A, ${c.n} molecules`);
let t = 0;
for (const [T, ps] of plan) {
  c.bath(1, T);
  for (let b = 0; b < ps / 2; b++) {
    let se = 0.0, st = 0.0, sg = 0.0;
    for (let r = 0; r < BLOCK / EVERY; r++) {
      c.k('k_steps', EVERY); c.steps += EVERY; se += c.E(); st += c.X.m_temp();
      const o = c.oxygens(), zc = new Array(nz).fill(0); for (let q = 0; q < c.n; q++) zc[Math.floor(q / 120)] += o[3 * q + 2] / 120.0;
      sg += (zc[nz - 2] - zc[1]) / (nz - 3);
    }
    t += 2;
    const k = BLOCK / EVERY, nb = neighbours(c.oxygens(), c.n, side); let f4 = 0; for (let q = 120; q < c.n - 120; q++) if (nb[q] === 4) f4++;
    console.log(`${String(t).padStart(4)} ps, bath ${T} K: E/n ${(se / k / c.n).toFixed(4)} kJ/mol at ${(st / k).toFixed(2)} K; spacing ${(sg / k).toFixed(4)} A; four neighbours inside ${(f4 / (c.n - 240)).toFixed(3)}`);
  }
}
