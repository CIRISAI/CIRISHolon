// km-viability (b): the price of the view at the tier a screen resolves, for physical wavelengths.
// Per tier boundary (tier J over tier J-1), r = 2 pi s / lambda, s the site of tier J-1 (3^(J-1) half-cells).
// Coefficients: one tier frame begun at a face 30.9561 r^3 (G-RD5 pin, (0.36,0.48,0.8)); begun inside a frame
// 3.7106 to 5.8666 r^2 (G-RD5 pins at phases 1-4, 6-9, 11-14); looked at mid-frame 0.72 r to 1.31 r (REPORT:14);
// over many tier frames the eigenphase, 8.345 r^3 a tier frame (proto_checks.out, 81 frames).
import fs from 'node:fs';
const LP = 1.616255e-35, TP = 5.391247e-44;
const K = 4 * Math.sqrt(Math.log(2)) / 3, CELL = K * LP, FRAME = K * TP, SITE = CELL / 2;
const e = (x, d = 3) => x.toExponential(d), f = (x, d = 3) => x.toFixed(d);
const out = []; const p = s => { out.push(s); console.log(s); };
const eig = 675.983 / 81;
for (const [px, J] of [[1000, 74], [1000, 73], [4000, 73], [4000, 72]]) {
  const pix = 1e3 / px, mark = 3 ** J * SITE, cell = 2 * mark, s = 3 ** (J - 1) * SITE;
  const tf = 3 ** J * FRAME, perDrawn = 1 / 60 / tf;
  p(`${px} px (${f(pix, 3)} m a pixel), tier ${J}: mark ${e(mark)} m = ${f(mark / pix, 3)} px, cell ${e(cell)} m; tier frame ${e(tf)} s; ${e(perDrawn)} tier frames a 60-Hz drawn frame`);
  for (const lam of [1e3, 100 * pix, 10 * pix]) {
    const r = 2 * Math.PI * s / lam;
    p(`   wavelength ${e(lam, 2)} m: r ${e(r)} a site below; one tier frame begun at a face ${e(30.9561 * r ** 3)}; begun inside ${e(3.7106 * r * r)} to ${e(5.8666 * r * r)}; ` +
      `looked at mid-frame ${e(0.72 * r)} to ${e(1.31 * r)}; eigenphase over one drawn frame of real time ${e(eig * r ** 3 * perDrawn)} rad`);
  }
}
fs.writeFileSync(new URL('./price_ab.out', import.meta.url), out.join('\n') + '\n');
