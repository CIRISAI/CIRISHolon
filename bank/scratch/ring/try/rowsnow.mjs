// the rows as they stand, one line each, and I3's reading of them (scratch)
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import * as RI from '/tmp/claude-0/s/584917408965/scratchpad/wt/b_ring/engine/kernel/ring5i.mjs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_ring/engine/kernel';
const rows = fs.readFileSync(`${K}/s5i_runs/rows.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const m = (v) => v.reduce((a, x) => a + x, 0) / v.length, pm = (v, k) => v.map((x) => x.toFixed(k)).join(' ± ');
for (const r of rows) {
  const k = RI.kept(r.series.rho), p = RI.kept(r.series.push), h = k.length >> 1;
  const mu = m(k), d = k.map((x) => x - mu), c0 = m(d.map((x) => x * x));
  const ac = (l) => (m(d.slice(l).map((x, i) => x * d[i])) / c0).toFixed(2);
  console.log(`${r.name} P${r.P} ${r.ps}ps g${r.gamma ?? '-'} rho ${pm(r.rho, 4)} push ${pm(r.push, 1)} U ${pm(r.U, 3)} K ${pm(r.K, 3)} `
    + `speeds ${r.speeds.toFixed(1)} halves ${m(k.slice(0, h)).toFixed(4)} ${m(k.slice(h)).toFixed(4)} | ${m(p.slice(0, h)).toFixed(1)} `
    + `${m(p.slice(h)).toFixed(1)} sd ${Math.sqrt(c0).toFixed(4)} lags ${ac(1)} ${ac(2)} ${ac(3)} cpu ${Math.round(r.cpu)}`);
}
const hash = createHash('sha256').update(fs.readFileSync(`${K}/kernel_s5i.wasm`)).digest('hex');
const o = RI.ice(rows, hash);
console.log('I3 fails:', o.fails.join(' | ') || 'none');
for (const [s, v] of Object.entries(o.sides)) console.log(`side ${s}: rho ${pm(v.rho, 4)} push ${pm(v.push, 1)} U ${pm(v.U, 3)} K ${pm(v.K, 3)}`);
if (o.rest) console.log(`rest ${pm(o.rest, 4)}`);
