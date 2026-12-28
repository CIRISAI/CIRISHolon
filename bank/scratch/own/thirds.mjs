// the law's own third of three waters beside the kernel's second-order solve, on the fresh triples: node thirds.mjs MODULE.wasm OUT.json
import { readFileSync, writeFileSync } from 'node:fs';
const K7 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/k/engine/kernel/', S = await import(K7 + 'scripts5s.mjs'), G = await import(K7 + 'grow5s.mjs'), [mod, to] = process.argv.slice(2);
const m = G.start(new WebAssembly.Module(readFileSync(mod)), 7), law = S.lawOf(m), KJ = 2625.499639479163, D = '/tmp/claude-0/s/584917408965/scratchpad/tmp/own/';
const part = (r) => { const a = S.answerOf(law, r); return [a.bend + a.near, a.far]; }, out = [];
for (const f of ['new', 'old']) for (const row of JSON.parse(readFileSync(`${D}${f}.json`))) { const w = [0, 1, 2].map((i) => row.x.slice(9 * i, (9 * i) + 9)), all = part(row.x), two = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => part([...w[a], ...w[b]])); out.push([f === 'new' ? row.i : -1 - row.i, row.third0, KJ * (all[0] - two[0][0] - two[1][0] - two[2][0]), KJ * all[1]]); }
writeFileSync(to, JSON.stringify(out)); console.log(out.length, out.slice(0, 4).map((x) => x.map((v) => v.toFixed(4)).join(' ')).join(' ; '), 'c9', law.c9);
