import { writeFileSync } from 'node:fs';
const L8 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/l8/engine/kernel/', M = await import(L8 + 'map5a.mjs'), file = M.readRows(L8 + 'map5a.json'), n = file.counts.thirds, out = [];
const r0 = M.rowOf(file, 'thirds', 0); console.log(Object.keys(r0).join(' '), 'draws', JSON.stringify((file.head.draws || file.draws || []).slice?.(0, 40)).slice(0, 3000)); console.log(Object.keys(file).join(' '), Object.keys(file.head).join(' '));
for (let i = 0; i < n; i++) { const r = M.rowOf(file, 'thirds', i); out.push([r.third, r.flag, r.draw, r.meets]); }
writeFileSync(process.argv[2], JSON.stringify(out));
