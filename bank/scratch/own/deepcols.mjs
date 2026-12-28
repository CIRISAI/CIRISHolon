// columns for the part of three waters past second order: node deepcols.mjs ROWS.json OUT.json ; a row { x: 27 numbers, third, deep }: the damped far third at two rates, the field's own third, the contacts
import { readFileSync, writeFileSync } from 'node:fs';
const K7 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/walks/k/engine/kernel/', MAP = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/map/', S = await import(K7 + 'scripts5s.mjs'), G = await import(K7 + 'grow5s.mjs'), KJ = 2625.499639479163;
const law = S.lawOf(G.start(new WebAssembly.Module(readFileSync(MAP + 'plain3.wasm')), 7)), rig = S.lawOf(G.start(new WebAssembly.Module(readFileSync(MAP + 'rigid.wasm')), 7));
const thirdOf = (f, c) => { const w = [0, 1, 2].map((i) => c.slice(9 * i, (9 * i) + 9)); return f(c) - f([...w[0], ...w[1]]) - f([...w[0], ...w[2]]) - f([...w[1], ...w[2]]); };
const atm = (c, damp, how) => { const o = [0, 1, 2].map((w) => c.slice(9 * w, (9 * w) + 3)), v = (a, b) => [0, 1, 2].map((k) => o[b][k] - o[a][k]), n = (u) => Math.hypot(...u), d = [v(0, 1), v(1, 2), v(2, 0)], r = d.map(n), cs = [0, 1, 2].map((i) => -d[i].reduce((s, x, k) => s + (x * d[(i + 2) % 3][k]), 0) / (r[i] * r[(i + 2) % 3])); return r.reduce((p, x) => p * (how(x, damp) / (x ** 3)), 1) * (1 + (3 * cs[0] * cs[1] * cs[2])); };
const tt = (x, b) => { let s = 0, t = 1; for (let k = 0; k <= 6; k++) { s += t; t *= (b * x) / (k + 1); } return 1 - (Math.exp(-b * x) * s); };
const rows = JSON.parse(readFileSync(process.argv[2])), out = rows.map((q) => { const c = q.x ?? q.c, A = (l) => (r) => S.answerOf(l, r); const bend = KJ * thirdOf((r) => A(law)(r).bend, c), near = KJ * thirdOf((r) => A(law)(r).near, c), full = KJ * thirdOf((r) => A(rig)(r).near, c), far = KJ * S.answerOf(rig, c).far;
  const con = [], w = [0, 1, 2].map((i) => [0, 1, 2].map((k) => c.slice((9 * i) + (3 * k), (9 * i) + (3 * k) + 3))), len = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]);
  // contacts O..H as an exponential, given and taken, gathered by molecule: their products are the shared contacts of the third
  const g = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? [0, 0] : [0.7, 1.2].map((k) => Math.exp(-k * (len(w[i][1], w[j][0]) - 3.6)) + Math.exp(-k * (len(w[i][2], w[j][0]) - 3.6))))));
  for (const k of [0, 1]) { let dd = 0, aa = 0, da = 0; for (let i = 0; i < 3; i++) { const [j, l] = [(i + 1) % 3, (i + 2) % 3]; dd += g[i][j][k] * g[i][l][k]; aa += g[j][i][k] * g[l][i][k]; da += (g[i][j][k] * g[l][i][k]) + (g[i][l][k] * g[j][i][k]); } con.push(dd, aa, da); }
  const ox = [0.6, 1.0].map((k) => { const e = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => Math.exp(-k * (len(w[a][0], w[b][0]) - 5.3))); return [e[0] * e[1] + e[0] * e[2] + e[1] * e[2], e[0] * e[1] * e[2]]; }).flat();
  return { bend, near, wide: full - near, far, atm: [2.0, 2.8, 4.0].map((b) => atm(c, b, tt)), con, ox }; });
writeFileSync(process.argv[3], JSON.stringify(out)); console.log(out.length, JSON.stringify(out[0]));
