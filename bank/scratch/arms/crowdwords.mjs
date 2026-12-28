// on trial: the parts of the arms' word of every row of a law's file, from S4r's pair pulls and own6's own pulls: what
// each water of a row answers to its neighbours, summed over the row's waters, kJ/mol
// usage: node crowdwords.mjs MAP5A.mjs MAP.json OUT.json a/b
//   a pair:   [pairs, slopes of the two arms, their curves, the angle's slope, its curve]
//   a triple: [both, own, the own pull's slopes of the arms, their curves, the angle's slope, its curve]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as R from '../../scripts4r.mjs';
import * as O from './own6.mjs';
import * as W from './whole6.mjs';
const M = await import(resolve(process.argv[2])), file = M.readRows(resolve(process.argv[3])), [a, b] = process.argv[5].split('/').map(Number), { KJ, upTo } = R;
const tool = W.opened(), { m, answer, law } = tool, said = O.reader(O.readForm()), out = { rows: M.boundOf(file), a, b, pairs: [], thirds: [] }, FAR = 14.0;
const plus = (x, y) => x.map((v, i) => v + y[i]), dist = (c, i, j) => Math.hypot(...[0, 1, 2].map((k) => c[(9 * i) + k] - c[(9 * j) + k])), pull = (q, w, j) => { m.X.r_pull(q, w, j); return upTo(6, (k) => m.X.r_said(k)); };
for (const which of ['pairs', 'thirds']) {
  const mine = upTo(file.counts[which], (i) => i).filter((i) => i % b === a - 1 && !(process.env.FEW && i > Number(process.env.FEW)));
  for (let at = 0; at < mine.length; at += R.ROOM) {
    const list = mine.slice(at, at + R.ROOM), rows = list.map((i) => M.rowOf(file, which, i)); R.layRows(m, rows.map((p) => ({ x: p.c })));
    rows.forEach((p, q) => {
      if (which === 'pairs') {
        const f = [0, 0, 0, 0, 0]; if (dist(p.c, 0, 1) < FAR) for (const w of [0, 1]) { const v = pull(q, w, 0); f[0] += answer(v); f[1] += v[0] + v[1]; f[2] += v[3] + v[4]; f[3] += v[2]; f[4] += v[5]; }
        out.pairs.push([list[q], ...f.map((x) => KJ * x)]);
      } else {
        const f = [0, 0, 0, 0, 0, 0], { of } = O.gathers(law, Float64Array.from(p.c)), other = [[1, 2], [0, 2], [0, 1]];
        for (const w of [0, 1, 2]) {
          let [j, k] = other[w], [vj, vk] = [0, 1].map((n) => (dist(p.c, w, other[w][n]) < FAR ? pull(q, w, n) : null)); if (!vj) { [j, k] = [k, j]; [vj, vk] = [vk, vj]; }
          if (!vj || (!vk && !(dist(p.c, j, k) < FAR))) continue;
          const o = said(of, w, j, k), two = vk ? plus(vj, vk) : vj, a2 = answer(two); if (vk) f[0] += a2 - answer(vj) - answer(vk);
          f[1] += answer(plus(two, o)) - a2; f[2] += o[0] + o[1]; f[3] += o[3] + o[4]; f[4] += o[2]; f[5] += o[5];
        }
        out.thirds.push([list[q], ...f.map((x) => KJ * x)]);
      }
    });
  }
}
writeFileSync(process.argv[4], JSON.stringify(out)); console.log(which4(out));
function which4(o) { return `${o.pairs.length} pairs and ${o.thirds.length} triples of slice ${a} of ${b}`; }
