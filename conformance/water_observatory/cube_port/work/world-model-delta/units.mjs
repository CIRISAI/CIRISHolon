// Tier numbers for the world-model delta. Cell and frame: conformance/omega/FRAME_SUMMARY.txt:27-28.
const CELL = 1.794161e-35, FRAME = 5.984677e-44;
const l3 = (x) => Math.log(x) / Math.log(3);
const row = (name, v) => console.log(name.padEnd(44), v);
row('c = cell/frame (m/s)', (CELL / FRAME).toPrecision(7));
// lengths: tier by length = log3(width / cell)
for (const [n, m] of [['O-H bond 0.957 A', 0.957e-10], ['O-O spacing 3.1 A', 3.1e-10], ['S5a element edge 6.2103 A', 6.2103e-10], ['S5a slab 18.631 A', 18.631e-10], ['S5a shifted-force cut 6 A', 6e-10]]) {
  row(n + ' cells', (m / CELL).toExponential(4));
  row(n + ' tier by length', l3(m / CELL).toFixed(4));
}
row('3^52 cells (m)', (3 ** 52 * CELL).toExponential(5));
row('3^51 cells (m)', (3 ** 51 * CELL).toExponential(5));
row('bond reader frame (s) = bond_cells * frame', ((0.957e-10 / CELL) * FRAME).toExponential(5));
// times: tier by time = log3(span / frame)
for (const [n, s] of [['S5a step 2.5 fs', 2.5e-15], ['O-H stretch 9.12 fs', 9.12e-15], ['bend 20.9 fs', 20.9e-15], ['free rotation 535 fs', 535e-15], ['census window 834 fs', 834e-15], ['1 ps', 1e-12], ['S5a bath 0.5 ps', 0.5e-12], ['S5a frame of 8 steps, 20 fs', 20e-15], ['S5a element dwell 3 closes = 60 fs', 60e-15], ['census held 893.8 fs', 893.8e-15]]) {
  row(n + ' frames', (s / FRAME).toExponential(5));
  row(n + ' tier by time', l3(s / FRAME).toFixed(4));
}
row('3^61 frames (s)', (3 ** 61 * FRAME).toExponential(5));
row('3^62 frames (s)', (3 ** 62 * FRAME).toExponential(5));
// sound: one cell a frame over water's sound
for (const [n, v] of [['sound 1,497 m/s (RESPONSE1_PREREG:79)', 1497], ['sound 1,482 m/s at 20 C (RX/kinetic:109)', 1482]]) {
  row(n + ' c/v', ((CELL / FRAME) / v).toExponential(5));
  row(n + ' tiers', l3((CELL / FRAME) / v).toFixed(4));
}
// the horizon
row('n_own tier', l3(7.649854e60).toFixed(4));
row('N tier', l3(9.242892e60).toFixed(4));
row('3^127 cells', (3 ** 127).toExponential(4));
row('3^128 cells', (3 ** 128).toExponential(4));
row('tier 3 cell (m) 27 cells', (27 * CELL).toExponential(5));
row('2 pi / 18.631 A (1/A)', (2 * Math.PI / 18.631).toFixed(6));
row('water 1.002e-3 / 4.4e-4', (1.002e-3 / 4.4e-4).toFixed(5));
// both senses of one molecule: the bond by length, the stretch by time, and the reader that holds each
const bondT = l3(0.957e-10 / CELL), stretchT = l3(9.12e-15 / FRAME);
row('stretch tier minus bond tier', (stretchT - bondT).toFixed(4));
row('stretch-wide reader width (m) = 9.12 fs x c', (9.12e-15 * CELL / FRAME).toExponential(4));
row('3^52 frames (s)', (3 ** 52 * FRAME).toExponential(5));
row('stretch over bond-reader frame', (9.12e-15 / ((0.957e-10 / CELL) * FRAME)).toFixed(1));
row('two instances (bytes) = 2 x 35,979,264', 2 * 35979264);
// the frozen contract's bars, evaluated (engine/kernel/SPEC_READER.md section 8; u = 2^-53)
const u = 2 ** -53;
row('G-RD4 bar (95 kappa + 41) u, one site, kappa = sqrt 27', ((95 * Math.sqrt(27) + 41) * u).toExponential(4));
row('three hops at 2u (two unit moves and one double)', (6 * u).toExponential(4));
row('the family buffer less the box lines', 2048 - 12);
