// the field's own third (the bent seats' and charges' answer of three less the three pairs) of every row of fit_all.json, second.json and list.json: node bendrows.mjs -> bend_{fit,second,list}.json
import { readFileSync, writeFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', O = T + 'own/past/', K7 = T + 'walks/k/engine/kernel/', S = await import(K7 + 'scripts5s.mjs'), G = await import(K7 + 'grow5s.mjs'), KJ = 2625.4996;
const rig = S.lawOf(G.start(new WebAssembly.Module(readFileSync(T + 'crowd/map/rigid.wasm')), 7));
const third = (c) => { const p = (a, b) => [...c.slice(9 * a, 9 * a + 9), ...c.slice(9 * b, 9 * b + 9)], w = S.answerOf(rig, c), q = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => S.answerOf(rig, p(a, b))), d = (k) => KJ * (w[k] - q[0][k] - q[1][k] - q[2][k]); return [d('bend'), d('near'), KJ * w.far]; };
for (const [n, f] of [['fit', 'fit_all.json'], ['list', 'list.json'], ['second', 'second/second.json']]) { const L = JSON.parse(readFileSync(O + f)); writeFileSync(`${O}bend_${n}.json`, JSON.stringify(L.map((r) => third(r.x)))); console.log(n, L.length); }
