// scratch, off the staked point: the six starts' rates at the mirror modes
import { readFileSync } from 'node:fs';
const dv = new DataView(new ArrayBuffer(8)); const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const T = 512, zW = 4 * Number(process.argv[3] ?? 15) * 2 ** -52 * T;
const slope = (a, b, F) => { let sx = 0, sy = 0, sxx = 0, sxy = 0, m = 0; for (let t = a; t <= b; t++) { const y = Math.log(F[t - 1]); sx += t; sy += y; sxx += t * t; sxy += t * y; m++; } return -(m * sxy - sx * sy) / (m * sxx - sx * sx); };
const med = (v) => { const s = [...v].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const rows = new Map();
for (const line of readFileSync(process.argv[2], 'utf8').split('\n')) if (line) { const i = line.indexOf(' '); const [, key, st] = line.slice(0, i).split('|'); const v = line.slice(i + 1).trim().split(' ').map(fx); if (!rows.has(key)) rows.set(key, []); rows.get(key)[Number(st)] = v; }
const G = [[], [], [], [], [], []], one = [0, 0, 0, 0, 0, 0], kept = [0, 0, 0, 0, 0, 0]; let n = 0;
for (const [key, r] of rows) { n++; r.forEach((v, i) => { const g = slope(64, 512, v), a = slope(64, 256, v), b = slope(256, 512, v); G[i].push(g); if (Math.abs(Math.log(v[T - 1])) <= zW) kept[i]++; else if (Math.abs(a - b) <= 0.125 * Math.max(Math.abs(a), Math.abs(b))) one[i]++; }); }
const names = ['b', 'o_1', 'o_2', 'e_1', 'e_2', 'edge'];
console.log(`${n} modes`);
names.forEach((nm, i) => console.log(`  ${nm}: rate median ${med(G[i]).toExponential(3)} (${Math.min(...G[i]).toExponential(3)} to ${Math.max(...G[i]).toExponential(3)}); kept ${kept[i]}, one rate ${one[i]}`));
