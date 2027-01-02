// The quadrature's own error: the finer passes and the plain grid against the run's own lines. What the readings use is N + P and Pchi,
// each taken a twentieth the wrong way (slope_read.mjs); here each finer pass has to come within that twentieth of the run.
// P-NEXT: on F3 the same passes read against the next strength of the run must fall outside it.      usage: node slope_finer.mjs <folder>
import { readFileSync } from 'node:fs';
const dir = process.argv[2], off = 0.05, lines = (f) => readFileSync(`${dir}/${f}`, 'utf8').split('\n');
const read = (l) => { const m = /^(F\d) at (\S+): /.exec(l); if (!m) return null; const v = { form: m[1], lam: Number(m[2]), grid: /plain grid/.test(l) };
  for (const [, k, x] of l.split(';')[0].matchAll(/\b(N|Pchi|P) = ([-\d.e+]+)/g)) v[k] = Number(x); return v; };
const run = new Map(); for (const f of ['light.out', 'electron.out']) for (const v of lines(f).map(read)) if (v) { const k = `${v.form} ${v.lam}`; run.set(k, { ...run.get(k), ...v }); }
const fine = lines('finer.out').map(read).filter(Boolean), order = [...run.values()].filter((v) => v.form === 'F3').map((v) => v.lam).sort((a, b) => b - a);
const gaps = (v, lam) => { const r = run.get(`${v.form} ${lam}`), out = [], sum = (v.N ?? r.N) + (v.P ?? r.P); out.push(Math.abs(sum / (r.N + r.P) - 1)); if (v.Pchi !== undefined) out.push(Math.abs(v.Pchi / r.Pchi - 1)); return out; };
let worst = 0, alone = 0, where = '', plant = Infinity;
for (const v of fine) { const g = gaps(v, v.lam), r = run.get(`${v.form} ${v.lam}`), one = v.P !== undefined ? v.P / r.P - 1 : null;
  console.log(`${v.form} at ${v.lam}, ${v.N === undefined ? 'the electron, order 3' : v.grid ? 'light, a plain grid of 48' : 'light, boxes of one gap'}: N + P off by ${(100 * g[0]).toFixed(2)} %${g[1] === undefined ? `; P alone ${(100 * one).toFixed(1)} %, a part ${(r.P / (r.N + r.P)).toFixed(4)} of N + P` : `; Pchi by ${(100 * g[1]).toFixed(2)} %`}`);
  for (const x of g) if (x > worst) { worst = x; where = `${v.form} at ${v.lam}`; } if (one !== null && Math.abs(one) > Math.abs(alone)) alone = one;
  if (v.form === 'F3' && v.N !== undefined) { const next = order[order.indexOf(v.lam) + 1]; plant = Math.min(plant, Math.max(...gaps(v, next))); } }
console.log(`FINER: every pass within ${(100 * worst).toFixed(2)} % of the run, the most at ${where}, against 5 %: ${worst < off && fine.length === 12 ? 'green' : 'RED'}; the electron's part alone within ${(100 * Math.abs(alone)).toFixed(1)} %, the run's the ${alone < 0 ? 'greater' : 'lesser'} there`);
console.log(`P-NEXT: the same passes against the next strength of the run, the least off by ${(100 * plant).toFixed(0)} %: ${plant > off ? 'convicted' : 'MISSED'}`);
