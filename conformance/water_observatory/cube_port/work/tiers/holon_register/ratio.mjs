// Register's own numbers: cell (cosmos.frame parameters note) and one molecule (ladder.water plain).
const planck = 1.616255e-35;               // m, cosmos.frame parameters.cell.value
const cell = 4*Math.sqrt(Math.log(2))/3*planck; // 1.110073 Planck lengths
const molecule = 3.1e-10;                  // m, "3.1 A a molecule" (ladder.water plain)
const r = molecule/cell;
console.log('cell m', cell.toExponential(6), 'ratio', r.toExponential(4), 'log3', (Math.log(r)/Math.log(3)).toFixed(3));
// span_z bands (log10 m per device pixel): walk top -37.25, water bottom -12.0, centres
const d1 = (-12.0) - (-37.25), d2 = (-11.25) - (-37.625);
console.log('band gap decades', d1, 'in triplings', (d1/Math.log10(3)).toFixed(3), '; centre gap decades', d2, 'triplings', (d2/Math.log10(3)).toFixed(3));
// cube: water.json box 1.86 nm; drop 2 mm (ladder.drop)
for (const [n,L] of [['box 1.86 nm',1.86e-9],['drop 2 mm',2e-3]]) console.log(n, 'log3(L/cell)', (Math.log(L/cell)/Math.log(3)).toFixed(3));
