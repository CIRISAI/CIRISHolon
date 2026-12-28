// the rows' own words of the arms beside the parts formed here
import { readFileSync } from 'node:fs';
import * as M from '/tmp/claude-0/s/584917408965/scratchpad/tmp/l8/engine/kernel/map5a.mjs';
const D = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/map/', file = M.readRows(), parts = { pairs: [], thirds: [] };
for (const f of ['w1.json', 'w2.json']) { const t = JSON.parse(readFileSync(D + f)); for (const k of ['pairs', 'thirds']) for (const [i, ...v] of t[k]) parts[k][i] = v; }
for (const which of ['pairs', 'thirds']) {
  let s = 0, n = 0, big = 0, sum = 0, own = 0; for (let i = 0; i < file.counts[which]; i++) { const p = M.rowOf(file, which, i), mine = which === 'pairs' ? parts.pairs[i][0] : parts.thirds[i][0] + parts.thirds[i][1], d = mine - p.arms; s += d * d; n++; big = Math.max(big, Math.abs(d)); sum += p.arms * p.meets; own += mine * p.meets; }
  console.log(which, n, 'rms of the difference', Math.sqrt(s / n).toFixed(5), 'largest', big.toFixed(4), 'weighed by meets: the file', sum.toFixed(3), 'here', own.toFixed(3));
}
console.log(file.json.draws.map((d) => `${d.name} ${d.kind} ${d.rows ?? ''} ${d.twins ?? ''}`).join('\n'));
