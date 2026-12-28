// the near third's 748 numbers of a law's module, in the order of nearcols.mjs: node numbers.mjs OUT.json NAME=MODULE.wasm ...
import { readFileSync, writeFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', K7 = T + 'walks/k/engine/kernel/', S = await import(K7 + 'scripts5s.mjs'), G = await import(K7 + 'grow5s.mjs'), out = {};
for (const a of process.argv.slice(3)) { const [n, f] = a.split('='), law = S.lawOf(G.start(new WebAssembly.Module(readFileSync(f)), 7)); out[n] = { C: S.PLACES.map(([k, x, y]) => law.C[k][(x * S.KINDS[k]) + y]), c9: law.c9, damp: law.damp }; }
writeFileSync(process.argv[2], JSON.stringify(out)); console.log(Object.keys(out).map((n) => `${n} c9 ${out[n].c9}`).join(', '));
