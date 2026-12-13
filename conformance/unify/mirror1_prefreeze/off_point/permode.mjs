// scratch, off the staked point: mode by mode, the order of each start's rate in the turn and in the read
import { readFileSync } from 'node:fs';
const dv = new DataView(new ArrayBuffer(8)); const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const slope = (a, b, F) => { let sx = 0, sy = 0, sxx = 0, sxy = 0, m = 0; for (let t = a; t <= b; t++) { const y = Math.log(F[t - 1]); sx += t; sy += y; sxx += t * t; sxy += t * y; m++; } return -(m * sxy - sx * sy) / (m * sxx - sx * sx); };
const lsq = (xs, ys) => { const m = xs.length; let sx = 0, sy = 0, sxx = 0, sxy = 0; for (let i = 0; i < m; i++) { sx += xs[i]; sy += ys[i]; sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; } return (m * sxy - sx * sy) / (m * sxx - sx * sx); };
const med = (v) => { const s = [...v].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const R = {};
for (const line of readFileSync('all.tab', 'utf8').split('\n')) if (line) { const i = line.indexOf(' '); const [tag, key, st] = line.slice(0, i).split('|'); const v = line.slice(i + 1).trim().split(' ').map(fx); ((R[tag] ??= {})[key] ??= [])[Number(st)] = slope(64, 512, v); }
const gam = { S: -Math.log(1 - 0), B: 0, W: 0 };
const names = ['b', 'o_1', 'o_2', 'e_1', 'e_2', 'e_3'], eps = [0.0015, 0.003, 0.006], G = [2.468601e-1, 1.400305e-1, 6.257473e-2];
for (let i = 1; i < 6; i++) { const p = [], q = [];
  for (const key of Object.keys(R.B)) { p.push(lsq(eps.map(Math.log), ['A', 'B', 'C'].map((t) => Math.log(R[t][key][i])))); q.push(lsq(G.map(Math.log), ['S', 'B', 'W'].map((t) => Math.log(R[t][key][i])))); }
  console.log(`${names[i]}: order in the turn, mode by mode: median ${med(p).toFixed(3)} (${Math.min(...p).toFixed(3)} to ${Math.max(...p).toFixed(3)}); order in the read: median ${med(q).toFixed(3)} (${Math.min(...q).toFixed(3)} to ${Math.max(...q).toFixed(3)})`); }
for (const [nm, idx] of [['odd pair', [1, 2]], ['even three', [3, 4, 5]]]) { const p = [], q = [];
  for (const key of Object.keys(R.B)) { const sum = (t) => idx.reduce((s, i) => s + R[t][key][i], 0); p.push(lsq(eps.map(Math.log), ['A', 'B', 'C'].map((t) => Math.log(sum(t))))); q.push(lsq(G.map(Math.log), ['S', 'B', 'W'].map((t) => Math.log(sum(t))))); }
  console.log(`${nm}, summed: order in the turn median ${med(p).toFixed(3)} (${Math.min(...p).toFixed(3)} to ${Math.max(...p).toFixed(3)}); in the read ${med(q).toFixed(3)} (${Math.min(...q).toFixed(3)} to ${Math.max(...q).toFixed(3)})`); }
