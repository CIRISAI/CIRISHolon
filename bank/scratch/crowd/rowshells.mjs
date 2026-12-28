import { readFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/l8/engine/kernel/'; const M = await import(K + 'map5a.mjs'); const file = M.readRows(K + 'map5a.json');
const h = {}; let hi = 0; for (let i = 0; i < file.counts.pairs; i++) { const p = M.rowOf(file, 'pairs', i), c = p.c, d = Math.hypot(c[9] - c[0], c[10] - c[1], c[11] - c[2]) * 0.529177210903; const k = Math.floor(d * 2) / 2; h[k] = (h[k] ?? 0) + 1; if (i < 2) console.log(JSON.stringify(p).slice(0, 700)); }
console.log(JSON.stringify(h)); console.log(file.counts, Object.keys(file.json), JSON.stringify(file.json.head));
