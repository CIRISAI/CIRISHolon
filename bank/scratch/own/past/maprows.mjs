// the triples of law 7's map as rows for deepcols.mjs: node maprows.mjs OUT.json
import { writeFileSync } from 'node:fs';
const L8 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/l8/engine/kernel/', M = await import(L8 + 'map5a.mjs'), file = M.readRows(L8 + 'map5a.json'), n = file.counts.thirds, out = [];
for (let i = 0; i < n; i++) { const r = M.rowOf(file, 'thirds', i); out.push({ i, x: Array.from(r.c), flag: r.flag, draw: r.draw, deep: r.deep, meets: r.meets }); }
writeFileSync(process.argv[2], JSON.stringify(out)); console.log(n, out[0]);
