// on trial: the raw arms' words of any list of triples, as words9.mjs gives them of the map's rows: node wordsx.mjs OWN.json LIST.json OUT.json ; LIST [{ x or c: 27 numbers }] -> [[i, both, own, moved rest]] kJ/mol
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as R from './scripts4r.mjs';
import * as V from './scripts4s.mjs';
import * as W from './scripts4m.mjs';
import { own9 } from './own9.mjs';
const [ownFile, listFile, out] = process.argv.slice(2), { KJ, upTo } = R, FAR = 14.0, REST = [-0.001452, -0.001452, 0.000870], LIST = JSON.parse(readFileSync(resolve(listFile))).map((r) => r.x ?? r.c);
const plus = (x, y) => x.map((v, i) => v + y[i]), dist = (c, i, j) => Math.hypot(...[0, 1, 2].map((k) => c[(9 * i) + k] - c[(9 * j) + k])), moved = (g) => (g[0] * REST[0]) + (g[1] * REST[1]) + (g[2] * REST[2]);
  const own = own9(ownFile), m = V.opened(), raw = [], ans = (p) => m.X.r_answer(...p), pull = (q, j) => { m.X.r_pull(q, 0, j); return upTo(6, (k) => m.X.r_said(k)); };
  const mine = upTo(LIST.length, (i) => i), L = 40;
  for (let at = 0; at < mine.length; at += L) {
    const list = mine.slice(at, at + L), rows = list.map((i) => LIST[i]), turned = rows.flatMap((c) => [0, 1, 2].map((w) => W.first(c, w))); R.layRows(m, turned.map((x) => ({ x })));
    rows.forEach((c, r) => { let both = 0, mineOwn = 0, rest = 0;
      for (const w of [0, 1, 2]) { const q = (3 * r) + w, x = turned[q], v1 = dist(x, 0, 1) < FAR ? pull(q, 0) : null, v2 = dist(x, 0, 2) < FAR ? pull(q, 1) : null; if (!v1 && !v2) continue; if ((!v1 || !v2) && !(dist(x, 1, 2) < FAR)) continue;
        const g = v1 && v2 ? plus(v1, v2) : (v1 ?? v2), e = ans(g), o = own(m, q, x); if (v1 && v2) both += e - ans(v1) - ans(v2); mineOwn += ans(plus(g, o)) - e; rest += moved(o); }
      raw.push([list[r], KJ * both, KJ * mineOwn, KJ * rest]); });
  }
writeFileSync(out, JSON.stringify(raw)); console.log(raw.length, 'triples', raw[0]);
