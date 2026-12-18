// SPEC_S1X XP21, read on XG5's record with xg5.mjs's own decision rules: (1) the speed gate fed the instrument's time as the device's;
// (2) the saturation read fed one instance's throughput at every count. Each must turn red. usage: node xp21.mjs <step5_xg5.txt>
import { readFileSync } from 'node:fs';
const L = readFileSync(process.argv[2], 'utf8').split('\n');
const rate = (l) => Number(l.match(/beats_per_second ([0-9.e+-]+)/)[1]);
const ins = L.filter((l) => l.startsWith('XG5 instrument fn 10 threads 16')).map(rate);
const sat = L.filter((l) => l.startsWith('XG5 saturation')).map((l) => ({ n: Number(l.match(/records (\d+)/)[1]), rate: rate(l) }));
const med = (v) => v.slice().sort((x, y) => x - y)[Math.floor(v.length / 2)];
// (1) the device's passes replaced by the instrument's
const r1 = med(ins) / med(ins);
console.log(`XP21 (1): ratio with the instrument's time as the device's ${r1.toFixed(2)} -> ${r1 >= 10 ? 'MISSED' : 'CAUGHT (red)'}`);
// (2) every count's throughput replaced by one record's: the doubling rule of xg5.mjs
const one = sat[0].rate; const s2 = sat.map((s) => ({ n: s.n, rate: one }));
let satN = s2[s2.length - 1].n;
for (let k = 2; k < s2.length; k++) if (s2[k].rate < 1.05 * s2[k - 1].rate && s2[k - 1].rate < 1.05 * s2[k - 2].rate) { satN = s2[k - 2].n; break; }
const scales = !(satN < 16 || one < 8 * one);
console.log(`XP21 (2): saturation read fed one record's throughput: saturates at ${satN}, ${(one / one).toFixed(1)} times one record's -> ${scales ? 'MISSED' : 'CAUGHT ("does not scale", red)'}`);
