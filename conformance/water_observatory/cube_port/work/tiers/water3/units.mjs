// cell and frame of the walk, as the tier-reader report and cube-port use them
const cell = 1.794161e-35;   // m
const frame = 5.984677e-44;  // s
const l3 = x => Math.log(x) / Math.log(3);
const rows = [
  ['O-H bond 0.957 A', 0.957e-10 / cell],
  ['water diameter 3.1 A', 3.1e-10 / cell],
  ['RESPONSE-1 box 2.35 nm', 2.35e-9 / cell],
  ['S5a slab 18.631 A', 18.631e-10 / cell],
  ['S5a element edge 6.2103 A', 6.2103e-10 / cell],
  ['shear wavelength 2pi/0.27 A^-1', (2*Math.PI/0.27)*1e-10 / cell],
  ['1 fs', 1e-15 / frame],
  ['2.5 fs step', 2.5e-15 / frame],
  ['9.12 fs O-H stretch', 9.12e-15 / frame],
  ['834 fs census window', 834e-15 / frame],
  ['1 ps', 1e-12 / frame],
];
for (const [n, v] of rows) console.log(n.padEnd(34), v.toExponential(4), 'log3 =', l3(v).toFixed(3));
console.log('c from cell/frame', (cell/frame).toExponential(6));
console.log('tier 52 frame (3^52 frames) s', (3**52*frame).toExponential(4), 'beat 3^53', (3**53*frame).toExponential(4));
console.log('tier 52 cell (3^52 cells) m', (3**52*cell).toExponential(4));
console.log('c / 1497 m/s', ((cell/frame)/1497).toExponential(4));
console.log('ratio of tiers by length vs by time for 1 fs vs 0.957 A', (l3(1e-15/frame)-l3(0.957e-10/cell)).toFixed(3));
// walker-gas nu read: kinetic REPORT tier 41.83 + log3 n ; sound-like speed 7.707e7
console.log('7.707e7/1497', (7.707e7/1497).toFixed(1));
// eta to nu for water at 293 K
console.log('nu from eta 4.4e-4 Pa s at rho 998', (4.4e-4/998).toExponential(4), '[3.9,5.0]', (3.9e-4/998).toExponential(3), (5.0e-4/998).toExponential(3));
console.log('Kestin 1.002e-3/998.2', (1.002e-3/998.2).toExponential(4));
console.log('ratio Kestin/RESPONSE1', (1.002e-3/4.4e-4).toFixed(3));
