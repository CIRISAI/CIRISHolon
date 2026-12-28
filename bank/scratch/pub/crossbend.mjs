// the bends' pulls of the 96 pairs at rest and their crosses with the bonded arm, by the kernel's own second order (aug-cc-pVDZ): node crossbend.mjs a/b OUT.jsonl
import { readFileSync, appendFileSync, existsSync } from 'node:fs'; import { join } from 'node:path';
const KR = process.env.KR, PUB = process.env.PUB, D = await import(join(KR, 'scripts4d.mjs')), L = await import(join(KR, 'scripts4l.mjs')), [share, OUT] = process.argv.slice(2), [a, b] = share.split('/').map(Number), KJ = 2625.4996394799;
const X = L.load(join(KR, 'kernel_s4b.wasm')); X.b_basis(1); X.b_reach(1); const arm = 1.826444257670242, A = [arm * 0.78766998466527, arm * 0.6160973910490234], H = [0.2265398977419864, 0.2265398977419864, 0.2664712974193606];
const list = JSON.parse(readFileSync(join(PUB, 'senddirect/rest.json'))), len = (x, i, j) => Math.hypot(x[3 * i] - x[3 * j], x[3 * i + 1] - x[3 * j + 1], x[3 * i + 2] - x[3 * j + 2]), e = (w) => { const t = D.solved(X, 'p', w, 1); return (t[2][1] - t[0][1] - t[1][1]) * KJ; };
const has = new Set(existsSync(OUT) ? readFileSync(OUT, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).i) : []);
list.forEach(({ i, x }, k) => { if (k % b !== a - 1 || has.has(i)) return; const cand = [[0, 0, len(x, 1, 3)], [0, 1, len(x, 2, 3)], [1, 0, len(x, 4, 0)], [1, 1, len(x, 5, 0)]].sort((p, q) => p[2] - q[2])[0], [q, h] = cand, w = D.waters(x);
  const at = (m) => e(w.map((v, n) => D.moved(v, A, m[n]))), z = () => [[0, 0, 0], [0, 0, 0]], go = (...l) => { const m = z(); for (const [n, c, s] of l) m[n][c] += s * H[c]; return at(m); };
  const one = (n, c) => [go([n, c, -1]), go([n, c, 1])], two = (n, c, p, d) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([s, t]) => go([n, c, s], [p, d, t]));
  const o = { i, q, h, R: len(x, 0, 3) * 0.529177210903, rest: at(z()), bonded: one(q, h), giver: one(q, 2), taker: one(1 - q, 2), xg: two(q, h, q, 2), xt: two(q, h, 1 - q, 2) }; appendFileSync(OUT, JSON.stringify(o) + '\n'); });
