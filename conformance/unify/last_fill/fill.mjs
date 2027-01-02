// The last frame's fill: the identities of LastFill.lean in numbers, and how many things a cell holds by what is measured.
// usage: node fill.mjs [power|gap|turn|cell]
const plant = process.argv[2] || ''; let bad = 0;
const ok = (t, good, v) => { if (!good) bad++; console.log(`${good ? 'ok  ' : 'MISS'} ${t}${v === undefined ? '' : ': ' + v}`); };
const PI = Math.PI, EPL = 1.22089e28, N = 1.026028e61;                     // the Planck energy in eV and the last horizon in Planck lengths, the record's
const rho = 3 / (8 * PI * N * N), ball = 4 * PI * N ** 3 / 3, turn = (plant === 'turn' ? 1 : 2) * PI * N, holds = PI * N * N;
const m1 = plant === 'power' ? rho ** (1 / 3) : rho ** 0.25;               // the whole mass, in Planck units
const near = (a, b, e) => Math.abs(a / b - 1) < e;

console.log('1. The last horizon, N = 1.026028e61 Planck lengths');
ok('   the ball weighs half its radius', near(rho * ball, N / 2, 1e-12), (rho * ball).toExponential(6));
ok('   its energy over one turn of the horizon is what it holds, in nats', near(rho * ball * turn, holds, 1e-12), `${(rho * ball * turn).toExponential(4)} and ${holds.toExponential(4)}`);
ok('   one thing in each of its own cells weighs what the ball weighs', near(ball * m1 ** 4, rho * ball, 1e-12), `${(ball * m1 ** 3).toExponential(4)} cells, the lightest at ${(m1 * EPL * 1e3).toFixed(4)} meV`);
ok('   its ticks in one turn of the horizon are the nats', near(ball * m1 ** 3 * m1 * turn, holds, 1e-12), (ball * m1 ** 4 * turn).toExponential(4));
console.log('     a thing four times as heavy makes', (4 ** 4).toFixed(0), 'ticks a nat, one 12 + 6 sqrt 3 times as heavy', ((12 + 6 * Math.sqrt(3)) ** 4).toExponential(3));

console.log('\n2. How many things a cell holds, by what is measured: c = rho / m1^4, the lightest from a gap by the rule 1, 4, 12 + 6 sqrt 3');
const R = (EPL ** 4) * rho, wide = 251 + 144 * Math.sqrt(3) + (plant === 'gap' ? 40 : 0);
const gaps = [['the wider gap, 2.513 +- 0.020 e-3 eV^2', 2.513e-3, 0.020e-3, wide], ['the narrower gap, 7.49 +- 0.19 e-5 eV^2', 7.49e-5, 0.19e-5, 15]];
const sr = 0.0267;                                                          // the measured error of ln rho (COSMO_POINT1_RESULTS.md)
const c = gaps.map(([t, D, s, k]) => { const v = R / (D / k) ** 2, e = v * Math.hypot(2 * s / D, sr); ok(`   ${t}`, Math.abs(v - 1) < 2 * e, `c = ${v.toFixed(4)} +- ${e.toFixed(4)}`); return [v, 2 * s / D]; });
const w = c.map(([, e]) => 1 / e / e), W = w[0] + w[1], C = (c[0][0] * w[0] + c[1][0] * w[1]) / W, E = C * Math.hypot(1 / Math.sqrt(W), sr);
console.log(`     together: c = ${C.toFixed(4)} +- ${E.toFixed(4)}`);

console.log('\n3. Other units a cell could hold, and how far each stands from what is measured');
const other = [['one bit, ln 2', Math.LN2], ['one of each spin', 2], ['one in a ball as wide as its own length', 3 / (4 * PI)], ['one in the cube of its whole wave', 1 / (2 * PI) ** 3], ['a sea filled up to its own clock', 1 / (6 * PI * PI)], ['one', plant === 'cell' ? 1.2 : 1]];
for (const [t, v] of other) { const z = (v - C) / E; if (t === 'one') ok('   one', Math.abs(z) < 1, `${z.toFixed(2)} errors off`); else ok(`   ${t}, c = ${v.toFixed(4)}: refused`, Math.abs(z) > 5, `${z.toFixed(1)} errors off`); }

console.log('\n4. What it joins');
const v = 174.10e9, M = v * v / (m1 * EPL);
ok('   the last horizon from the meeting scale, sqrt(3/8 pi) (M_Pl M / v^2)^2', near(Math.sqrt(3 / (8 * PI)) * (EPL * M / v / v) ** 2, N, 1e-9) && near(M, 1.3529e25, 1e-3), `M = ${(M / 1e9).toExponential(4)} GeV gives N = ${(Math.sqrt(3 / (8 * PI)) * (EPL * M / v / v) ** 2).toExponential(6)}`);
console.log(bad ? `\n${bad} lines miss` : '\nevery line holds');
