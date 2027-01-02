// HAND-9, beside the read, deciding nothing: where in the zone light's price comes from. Each box's own sixteen sums from the main line's
// checkpoint, in the box's place. The boxes add to the line's EXT; the origin's ball and the constant are the line's own.
// usage: node where.mjs <main.ck> <main.txt>
import { readFileSync } from 'node:fs';
import { decode } from '../../../hand9_layout/layout.mjs';
import { U, MASS, NODES } from '../../../hand_ladder1_runs/cone_law.mjs';
const H = new URL('../../../', import.meta.url), dv = new DataView(new ArrayBuffer(8)), num = (h) => { dv.setBigUint64(0, BigInt(h)); return dv.getFloat64(0); };
const B = decode(readFileSync(new URL('hand9_layout/A.txt', H), 'utf8')).boxes, N = B.length, P3 = (2 * Math.PI) ** 3, CO = -1 / (40 * Math.PI ** 2);
const part = new Float64Array(N); 
const pr = []; for (let j = 0; j < 3; j++) for (const a of [(j + 1) % 3, (j + 2) % 3]) pr.push([j, a]);
const ax = [new Float64Array(3), new Float64Array(3)];
for (const l of readFileSync(process.argv[2], 'utf8').split('\n').slice(1)) { if (!l) continue; const t = l.split(' '), u = +t[0], e = t.slice(2).map(num); let s = 0; for (const [j, a] of pr) { const v = -(e[a] + e[3 * (a + 1) + j]) / 6 / 2 / P3; s += v / 6; } if (u < N) part[u] = s; }
const kv = new Map(readFileSync(process.argv[3], 'utf8').split(/\s+/).map((x) => x.split('='))), L = (n) => num(kv.get(n + '_bits')), of = (p) => pr.reduce((s, [j, a]) => s - (L(p + a) + L(p + (3 * (a + 1) + j))) / 72, 0), ball = of('BALL'), ext = of('EXT');
const wrap = (d) => d - 2 * Math.PI * Math.round(d / (2 * Math.PI));
const gap = (k) => { const u = U(k), m = MASS.K9(1, k), v2 = u[1] ** 2 + u[2] ** 2 + u[3] ** 2; return [Math.atan2(Math.sqrt(v2 + (1 - v2) * Math.sin(m) ** 2), Math.abs(Math.cos(m) * u[0])), Math.sign(Math.cos(m) * u[0]), m]; };
const tot = part.reduce((a, b) => a + b, 0), ok = Math.abs(tot - ext) < 1e-12 && Math.abs(tot + ball + CO / 2 - of('E') - CO / 2) < 1e-12;
console.log(`boxes ${tot.toFixed(9)} (the line's ${ext.toFixed(9)}: ${ok ? 'green' : 'RED'}), the origin's ball ${ball.toFixed(9)}, constant ${(CO / 2).toFixed(9)}: light's price ${(tot + ball + CO / 2).toFixed(9)}`);
const cut = [0.02, 0.05, 0.1, 0.2, 0.4, 0.8, 1.6], bin = cut.map(() => [0, 0, 0, 0]);
const byN = new Map(), rc = [0.1, 0.25, 0.5, 0.8, 9], byR = rc.map(() => 0);
for (let i = 0; i < N; i++) { const b = B[i], k = b.slice(0, 3), v = b[3] * b[4] * b[5] / P3, [g, s] = gap(k), q = cut.findIndex((x) => g < x); bin[q][0] += part[i]; bin[q][1] += v; bin[q][s > 0 ? 2 : 3] += part[i];
  let best = [9, '']; for (const [n, c] of NODES) { const d = Math.hypot(...k.map((x, a) => wrap(x - c[a]))); if (d < best[0]) best = [d, n]; } byN.set(best[1], (byN.get(best[1]) ?? 0) + part[i]); byR[rc.findIndex((x) => best[0] < x)] += part[i]; }
cut.forEach((x, i) => console.log(`half-gap a beat under ${x}: adds ${bin[i][0].toFixed(5)} from ${(100 * bin[i][1]).toFixed(3)} % of the zone; of it at the turn +1 ${bin[i][2].toFixed(5)}, at the turn -1 ${bin[i][3].toFixed(5)}`));
console.log('by the nearest of the 36 places: ' + [...byN].map(([n, x]) => `${n} ${x.toFixed(4)}`).join('; '));
console.log('by the distance to it: ' + rc.map((x, i) => `under ${x}: ${byR[i].toFixed(4)}`).join('; '));
process.exitCode = ok ? 0 : 1;
