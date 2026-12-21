// scratch arithmetic for the design: every unit number printed by a program.
const cell = 1.794161e-35, frame = 5.984677e-44;        // conformance/omega/FRAME_SUMMARY.txt lines 27, 28
const c = cell / frame, D0 = cell * cell / frame;        // one cell a frame; cell^2 per frame
const p = (x, n = 4) => x.toExponential(n), l3 = (x) => Math.log(x) / Math.log(3);
console.log('c = cell/frame =', p(c, 6), 'm/s   cell^2/frame =', p(D0), 'm^2/s');
console.log('site (half cell) =', p(cell / 2), 'm; box L=18 sites = 9 cells =', p(9 * cell), 'm; tier-1 block 3 sites =', p(1.5 * cell), 'm; tier-2 block 9 sites =', p(4.5 * cell), 'm; tier-3 block 27 sites =', p(13.5 * cell));
console.log('box L=54: 27 cells =', p(27 * cell), 'm; one beat = 3 frames =', p(3 * frame), 's; light crosses 9 cells in 9 frames =', p(9 * frame), 's');
// water, the record's kill band at 293 K (conformance/mesh/FLUID0_PREREG.md:102-106) and 1,497 m/s (RESPONSE1_PREREG.md:79)
const nu = 1.00e-6, Dw = 2.3e-9, eta = 1.00e-3, rho = 998, cs = 1497, OH = 0.9572e-10, a = 3.1e-10;
console.log('nu_water / (cell^2/frame) =', p(nu / D0), ' tier where 3^j cell^2/frame = nu: j =', l3(nu / D0).toFixed(3));
console.log('D_water / (cell^2/frame) =', p(Dw / D0), ' j =', l3(Dw / D0).toFixed(3), '  Sc = nu/D =', (nu / Dw).toFixed(1), ' eta/rho =', p(eta / rho));
console.log('c_s / c =', p(cs / c), '  one cell in', (c / cs).toFixed(0), 'frames');
console.log('O-H 0.9572 A =', p(OH / cell), 'cells, tier', l3(OH / cell).toFixed(3), ';  3.1 A =', p(a / cell), 'cells, tier', l3(a / cell).toFixed(3));
console.log('time for the push to die in water over 3.1 A (a^2/nu) =', p(a * a / nu), 's =', p(a * a / nu / frame), 'frames;  nu/(c_s a) =', (nu / (cs * a)).toFixed(3));
console.log('record model eta 4.4e-4 Pa s over water 1.00e-3 =', (4.4e-4 / 1.00e-3).toFixed(2), '; model D 6.5e-10 over 2.3e-9 =', (6.5e-10 / 2.3e-9).toFixed(3));
// Bessel J1 by series, against kick.mjs H4
const J1 = (x) => { let s = 0, t = x / 2; for (let k = 0; k < 40; k++) { s += t; t *= -(x * x / 4) / ((k + 1) * (k + 2)); } return s; };
for (const [s, got] of [[0.05, 0.049938], [0.1, 0.099501], [0.2, 0.196027], [0.4, 0.368842]]) console.log('s', s, 'J1(2s) =', J1(2 * s).toFixed(6), ' kick.mjs printed', got.toFixed(6));
// swing of the kicked mode: J_z(q, t) = -J1(2s) cos(2 pi t / (L/2)) with t in frames (L/2 cells, light one cell a frame)
for (const L of [18, 24]) console.log('L', L, [0, 1, 2, 3, 4].map((t) => (-J1(0.4) * Math.cos(2 * Math.PI * t / (L / 2))).toFixed(6)).join(' '));
// memory of one field buffer and of the mark buffer
for (const L of [18, 24, 54]) console.log('L', L, 'sites', L ** 3, 'field bytes', 96 * L ** 3, '=', (96 * L ** 3 / 65536).toFixed(2), 'pages; marks at one a site', 52 * L ** 3, 'bytes');
console.log('camera distance: landscape', (1.12 * 0.8660254 / Math.sin(Math.atan(Math.tan(21 * Math.PI / 180)))).toFixed(4), ' portrait 390x844', (1.12 * 0.8660254 / Math.sin(Math.atan(Math.tan(21 * Math.PI / 180) * 390 / 844))).toFixed(4));
