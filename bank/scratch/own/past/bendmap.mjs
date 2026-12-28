// the field's third, the near third and C9's third of every row of the map's triples: node bendmap.mjs -> bend_map.json
import { readFileSync, writeFileSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', O = T + 'own/past/', K7 = T + 'walks/k/engine/kernel/', S = await import(K7 + 'scripts5s.mjs'), G = await import(K7 + 'grow5s.mjs'), KJ = 2625.4996;
const rig = S.lawOf(G.start(new WebAssembly.Module(readFileSync(T + 'crowd/map/rigid.wasm')), 7));
const third = (c) => { const p = (a, b) => [...c.slice(9 * a, 9 * a + 9), ...c.slice(9 * b, 9 * b + 9)], w = S.answerOf(rig, c), q = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => S.answerOf(rig, p(a, b))), d = (k) => KJ * (w[k] - q[0][k] - q[1][k] - q[2][k]); return [d('bend'), d('near'), KJ * w.far]; };
const L = JSON.parse(readFileSync(O + 'maprows.json')); writeFileSync(O + 'bend_map.json', JSON.stringify(L.map((r) => third(r.x)))); console.log(L.length);
