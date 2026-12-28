// the lag's two parts of every pair of law 7's map, by S4g's form: [the hydrogens' sum, the oxygens'], kJ/mol times u
import { readFileSync, writeFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/l8/engine/kernel/', A = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/', D = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/map/', B0 = 0.529177210903;
const M = await import(K + 'map5a.mjs'), file = M.readRows(K + 'map5a.json'), F = JSON.parse(readFileSync(A + 's4g_runs/form.json')), out = [];
const len = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) * B0;
for (let i = 0; i < file.counts.pairs; i++) { const p = M.rowOf(file, 'pairs', i), c = p.c, at = (k) => c.slice(3 * k, (3 * k) + 3); const sums = {};
  for (const part of ['oxygens', 'hydrogens']) { const f = F[part]; let s = 0; for (const x of [0, 1, 2]) for (const y of [3, 4, 5]) { const kind = (x > 0) + (y > 3), r = len(at(x), at(y)); s += (f.strengths[kind] * Math.exp(-f.rates[kind] * (r - 2))) + (f.far[kind] / r); } sums[part] = s; }
  out.push([sums.hydrogens * 1.0, sums.oxygens * 16.0]); }
writeFileSync(D + 'lag5s.json', JSON.stringify({ rows: M.boundOf(file), by: 'S4g form, module ' + F.module, pairs: out }));
const v = out.map(([h, o]) => (h / 1.00782503223) + (o / 15.9949146196)); console.log(out.length, 'mean', v.reduce((a, b) => a + b, 0) / v.length, 'least', Math.min(...v), 'most', Math.max(...v));
