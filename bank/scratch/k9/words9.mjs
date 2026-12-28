// on trial: the arms' words of law 7's rows with another own pull and the moved rest: node words9.mjs OWN.json LINE.json MAP5A.mjs MAP.json WORDS_OLD.json OUT.json a/b|join
//   LINE.json: [constant, pairs', both, own, the old line's pairs'] ; WORDS_OLD: S4s's words, whose pairs' words are scaled by the line and whose held rows of the wall stay
// writes the raw words first (OUT.raw_a.json: triples [i, both, own, moved rest], pairs [i, moved rest]), then with join puts the words together
// the moved rest (S4i, FI6): the lone water's arms stand -0.001452 bohr and its angle +0.000870 rad past the place the forming holds; to first order a pull g adds g0 d + g1 d + g2 t
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as R from './scripts4r.mjs';
import * as V from './scripts4s.mjs';
import * as W from './scripts4m.mjs';
import { own9 } from './own9.mjs';
const [ownFile, lineFile, mapHost, map, wordsFile, out, share] = process.argv.slice(2), M = await import(resolve(mapHost)), file = M.readRows(resolve(map)), { KJ, upTo } = R, FAR = 14.0, REST = [-0.001452, -0.001452, 0.000870];
const plus = (x, y) => x.map((v, i) => v + y[i]), dist = (c, i, j) => Math.hypot(...[0, 1, 2].map((k) => c[(9 * i) + k] - c[(9 * j) + k])), moved = (g) => (g[0] * REST[0]) + (g[1] * REST[1]) + (g[2] * REST[2]);
if (share !== 'join') {
  const [a, b] = share.split('/').map(Number), own = own9(ownFile), m = V.opened(), raw = [], ans = (p) => m.X.r_answer(...p), pull = (q, j) => { m.X.r_pull(q, 0, j); return upTo(6, (k) => m.X.r_said(k)); };
  const mine = upTo(file.counts.thirds, (i) => i).filter((i) => i % b === a - 1), L = 40;
  for (let at = 0; at < mine.length; at += L) {
    const list = mine.slice(at, at + L), rows = list.map((i) => Array.from(M.rowOf(file, 'thirds', i).c)), turned = rows.flatMap((c) => [0, 1, 2].map((w) => W.first(c, w))); R.layRows(m, turned.map((x) => ({ x })));
    rows.forEach((c, r) => { let both = 0, mineOwn = 0, rest = 0;
      for (const w of [0, 1, 2]) { const q = (3 * r) + w, x = turned[q], v1 = dist(x, 0, 1) < FAR ? pull(q, 0) : null, v2 = dist(x, 0, 2) < FAR ? pull(q, 1) : null; if (!v1 && !v2) continue; if ((!v1 || !v2) && !(dist(x, 1, 2) < FAR)) continue;
        const g = v1 && v2 ? plus(v1, v2) : (v1 ?? v2), e = ans(g), o = own(m, q, x); if (v1 && v2) both += e - ans(v1) - ans(v2); mineOwn += ans(plus(g, o)) - e; rest += moved(o); }
      raw.push([list[r], KJ * both, KJ * mineOwn, KJ * rest]); });
  }
  const two = []; if (a === 1) for (let at = 0; at < file.counts.pairs; at += 60) {
    const rows = upTo(Math.min(60, file.counts.pairs - at), (k) => Array.from(M.rowOf(file, 'pairs', at + k).c).slice(0, 18)), turned = rows.flatMap((c) => [c, [...c.slice(9), ...c.slice(0, 9)]]); R.layRows(m, turned.map((x) => ({ x })));
    rows.forEach((c, r) => two.push([at + r, dist(c, 0, 1) < FAR ? KJ * (moved(pull(2 * r, 0)) + moved(pull((2 * r) + 1, 0))) : 0])); }
  writeFileSync(`${out}.raw_${a}of${b}.json`, JSON.stringify({ raw, two })); console.log(raw.length, 'triples', two.length, 'pairs');
} else {
  const { readdirSync } = await import('node:fs'), { dirname, basename, join } = await import('node:path'), dir = dirname(resolve(out)), all = readdirSync(dir).filter((f) => f.startsWith(`${basename(out)}.raw_`)).map((f) => JSON.parse(readFileSync(join(dir, f)))), T = all.flatMap((f) => f.raw).sort((p, q) => p[0] - q[0]), P = all.flatMap((f) => f.two).sort((p, q) => p[0] - q[0]);
  if (T.length !== file.counts.thirds || T.some((t, i) => t[0] !== i) || P.length !== file.counts.pairs || P.some((t, i) => t[0] !== i)) throw new Error('not whole');
  const N = JSON.parse(readFileSync(lineFile)), old = JSON.parse(readFileSync(wordsFile)), rest = process.argv.includes('--rest') ? 1 : 0, kept = old.pairs.map((v, i) => Math.abs(v - M.rowOf(file, 'pairs', i).arms) < 1e-12);
  const pairs = old.pairs.map((v, i) => (kept[i] ? v : (v * N[1] / N[4]) + (rest * P[i][1]))), thirds = T.map(([, b, o, r]) => (N[2] * b) + (N[3] * o) + (rest * r));
  const d = thirds.map((v, i) => v - old.thirds[i]); console.log(`${kept.filter(Boolean).length} pairs keep the file's; the triples' words move by ${R.rms(d).toFixed(4)} kJ/mol rms of ${R.rms(old.thirds).toFixed(4)}, mean ${(d.reduce((p, v) => p + v, 0) / d.length).toFixed(5)}; the moved rest ${rest ? 'in' : 'out'}: pairs' ${R.rms(P.map((p) => p[1])).toFixed(4)} rms, triples' ${R.rms(T.map((t) => t[3])).toFixed(4)}`);
  writeFileSync(out, `${JSON.stringify({ rows: old.rows, by: `on trial: S4s's words with the own pull of ${basename(ownFile)} and the line ${N.slice(0, 4).join(' ')}${rest ? ', the rest moved by S4i' : ''}`, head: old.head, pairs, thirds })}\n`);
}
