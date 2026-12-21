// Arithmetic on the record's own numbers: tier j = log_3(scale / cell) in space, log_3(time / frame) in time.
const cell = 1.79e-35;   // m, OBJECT.md:54 (1.110 Planck lengths)
const frame = 5.98e-44;  // s, OBJECT.md:55 (1.110 Planck times)
const l3 = (x) => Math.log(x) / Math.log(3);
const rows = [
  ['space: O-O peak 2.778 A (STANCE.md:106)', l3(2.778e-10 / cell)],
  ['space: box wavelength 2*pi/0.27 A^-1 (STANCE.md:115)', l3((2 * Math.PI / 0.27) * 1e-10 / cell)],
  ['space: cube coarse budget 0.25 m (STANCE.md:147)', l3(0.25 / cell)],
  ['time: molecule closure 893.8 fs (STANCE.md:108)', l3(893.8e-15 / frame)],
  ['time: staked window 834 fs (STANCE.md:108)', l3(834e-15 / frame)],
  ['check: ln K1 = 62.411 / ln 3 (RipplesTilt; CAMPAIGNS 1587 says 56.86)', 62.411 / Math.log(3)],
];
for (const [k, v] of rows) console.log(v.toFixed(2).padStart(7), ' ', k);
