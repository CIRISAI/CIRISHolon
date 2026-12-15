// KEPT-READ-1 (B): the rule 4/(1-v)^2 with the beat's speeds. Arithmetic only. node rule_on_beat.mjs > rule_on_beat.out
const m = (v) => 4 / (1 - v) ** 2;
const gap = (a, b, c) => { const [x, y, z] = [a, b, c].sort((p, q) => p - q); return (z * z - x * x) / (y * y - x * x); };
const vt = 0.119136, vr = 1 / 3;
console.log('record (frame): masses 1, 4, 12+6sqrt3 =', (12 + 6 * Math.sqrt(3)).toFixed(6), 'gap', gap(1, 4, 12 + 6 * Math.sqrt(3)).toFixed(6));
console.log('carried momenta, beat speeds along the line (band of arccos; the other band turns every sign):');
console.log('  fast k1>0: v=+1 heavy (g=0); fast k1<0: v=-1 mass', m(-1).toFixed(6));
console.log('  third k1=+pi/4: v=-0.119136 mass', m(-vt).toFixed(6), '; k1=-pi/4: v=+0.119136 mass', m(vt).toFixed(6));
console.log('  rest: v=-1/3 mass', m(-vr).toFixed(6), '; other band v=+1/3 mass', m(vr).toFixed(6));
for (const [t3, tn] of [[m(-vt), 'third k1>0'], [m(vt), 'third k1<0']]) for (const [r, rn] of [[m(-vr), 'rest -1/3'], [m(vr), 'rest +1/3']])
  console.log(`  triple lightest 1, ${tn} ${t3.toFixed(6)}, ${rn} ${r.toFixed(6)}: gap ratio ${gap(1, t3, r).toFixed(6)}`);
console.log("beat's own returning patterns (PERIOD-SPEEDS-1 Beat P, lattice 32), speed along one axis, mass with (v>0) and against (v<0):");
for (const [P, lo, hi] of [[3, 0.175940, 0.433013], [4, 0, 1], [6, 0.016510, 0.560841], [8, 0, 1], [16, 0, 1], [32, 0, 1]])
  console.log(`  period ${P}: |v| ${lo} to ${hi}; with ${m(lo).toFixed(4)} to ${hi === 1 ? 'inf' : m(hi).toFixed(4)}; against ${m(-lo).toFixed(4)} to ${m(-hi).toFixed(4)}`);
