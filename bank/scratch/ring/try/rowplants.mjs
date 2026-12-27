// the rows' faults alone on the rows as they stand (scratch): which walks leave I3 green under each fault
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import * as RI from '/tmp/claude-0/s/584917408965/scratchpad/wt/b_ring/engine/kernel/ring5i.mjs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/b_ring/engine/kernel';
const rows = fs.readFileSync(`${K}/s5i_runs/rows.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const hash = createHash('sha256').update(fs.readFileSync(`${K}/kernel_s5i.wasm`)).digest('hex');
const shifted = (key, by) => (rs, name) => rs.map((r) => (r.name !== name ? r
  : { ...r, series: { ...r.series, [key]: r.series[key].map((x, i) => x + by(i, r.series[key].length)) } }));
const clean = RI.ice(rows, hash);
console.log('clean:', clean.fails.join(' | '));
for (const size of [0.008, 0.010, 0.012, 0.015]) for (const w of Object.values(RI.WALKS).flat()) {
  if (!rows.some((r) => r.name === w)) continue;
  const f = RI.ice(shifted('rho', () => size)(rows, w), hash).fails.filter((x) => !clean.fails.includes(x));
  console.log(`+${size} in ${w}: ${f.length ? f.map((x) => x.slice(0, 110)).join(' | ') : 'GREEN'}`);
}
for (const size of [0.03, 0.04, 0.05]) for (const w of Object.values(RI.WALKS).flat()) {
  if (!rows.some((r) => r.name === w)) continue;
  const f = RI.ice(shifted('rho', (i, n) => -size * (i / n))(rows, w), hash).fails.filter((x) => !clean.fails.includes(x));
  console.log(`drift ${size} in ${w}: ${f.some((x) => x.includes('not level')) ? 'named not level' : 'NOT NAMED not level'}`);
}
