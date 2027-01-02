// Amendment 6 of HAND9_SLOPE_FORMS.md. The run's grid took the gap no less than 0.3 a beat in every box with kx under 0.9, and theta, at
// kx = 0.666, is closed far below that on this carrier. This makes that part of the zone on both grids, the run's own and the one whose
// floor ends at kx = 0.5, and writes the run's lines with the new part in the old one's place. The workers are light.mjs's.
// A line whose count of boxes is not the run's own is refused.
// usage: node theta.mjs <kernel_h9.wasm> <threads> <the run's folder> <output folder>
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync, appendFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { cones, MASS, U } from '../../hand_ladder1_runs/cone_law.mjs';
import { G24, PI, TWO, key, gl, shared, workers } from './common.mjs';
const [wasm, T, run, out] = process.argv.slice(2), q = 2, CORNER = [PI, PI, PI], REACH = 0.9, f = TWO ** 3, KEEP = { theta: 3, '1pi3e': 3 };
const len = (w) => Math.hypot(...w), place = (lam, k) => { const [, a, b, c] = U(k); return [a, b, c, Math.sin(MASS.K9(lam, k))]; };
/** light.mjs's grid, its floor near the origin ending at `end` in place of REACH; `known` has no floor at the far corner */
const grid = (lam, end, known) => { const boxes = [], go = (b) => { const [t0, t1, u0, u1, v0, v1] = b, lo = [t0, u0, v0], dx = [t1 - t0, u1 - u0, v1 - v0], far = Math.max(...[t0, t0 * u0, t0 * u0 * v0].map((z, a) => CORNER[a] - z));
  const floor = t1 < end ? 0.3 : far < 0.1 && !known ? 0.01 : 0; let worst = 1, cut = -1; const K = []; for (let i = 0; i < 27; i++) { const [t, u, v] = [Math.floor(i / 9), Math.floor(i / 3) % 3, i % 3].map((z, a) => lo[a] + dx[a] * z / 2); K.push([t, t * u, t * u * v]); }
  for (const c of [1, -1]) for (const act of G24) { const P = K.map((k) => place(lam, act(k.map((z) => c * z)))), least = Math.max(floor, Math.min(...P.map(len)));
    for (let a = 0; a < 3; a++) { const s = [9, 3, 1][a], d = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2], A[3] - B[3]); for (let i = 0; i < 27; i++) if (Math.floor(i / s) % 3 === 0) { const r = (d(P[i], P[i + s]) + d(P[i + s], P[i + 2 * s])) / (q * least); if (r > worst) { worst = r; cut = a; } } } }
  const side = [t1 - t0, t1 * (u1 - u0), t1 * u1 * (v1 - v0)], big = side.indexOf(Math.max(...side)), c = cut >= 0 ? cut : side[big] > 0.8 ? big : -1;
  if (c < 0) { boxes.push(b); return; } const i = 2 * c, mid = (b[i] + b[i + 1]) / 2, l = [...b], r = [...b]; l[i + 1] = mid; r[i] = mid; go(l); go(r); };
  go([0, PI, 0, 1, 0, 1]); return boxes; };
const points = (bs, n) => { const o = [], [x, w] = gl(n); for (const [t0, t1, u0, u1, v0, v1] of bs) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let l = 0; l < n; l++) {
  const t = (t0 + t1) / 2 + (t1 - t0) / 2 * x[i], u = (u0 + u1) / 2 + (u1 - u0) / 2 * x[j], v = (v0 + v1) / 2 + (v1 - v0) / 2 * x[l];
  o.push([t, t * u, t * u * v, w[i] * w[j] * w[l] * (t1 - t0) * (u1 - u0) * (v1 - v0) / 8 * t * t * u]); } return o; };
const near = (bs) => bs.filter((b) => b[1] < REACH), size = (bs) => bs.reduce((s, [t0, t1, u0, u1, v0, v1]) => s + (t1 ** 3 - t0 ** 3) / 3 * (u1 ** 2 - u0 ** 2) / 2 * (v1 - v0), 0);
const ws = workers(fileURLToPath(new URL('./light.mjs', import.meta.url)), wasm, Number(T)), say = (s) => { console.log(s); appendFileSync(`${out}/theta.txt`, `${s}\n`); };
mkdirSync(out, { recursive: true }); for (const n of ['light.txt', 'known.txt', 'finer.txt', 'theta.txt']) writeFileSync(`${out}/${n}`, '');
for (const n of ['electron.txt', 'limit.txt']) copyFileSync(`${run}/${n}`, `${out}/${n}`);
const lines = (n) => readFileSync(`${run}/${n}`, 'utf8').split('\n').filter((l) => l);
/** both parts at one strength and one order; the old grid's whole count has to be the run's */
const parts = async (lam, n, known, count) => { const t0 = Date.now(), old = grid(lam, REACH, known), now = grid(lam, 0.5, known), A = near(old), B = near(now);
  if (old.length !== count) throw new Error(`${old.length} boxes, the run had ${count}`); if (old.length - A.length !== now.length - B.length || Math.abs(size(A) / size(B) - 1) > 1e-12) throw new Error('the two grids differ outside the part');
  const dl = 1e-3 * lam, nodes = known ? [] : cones('K9', lam).map((c) => ({ p: c.k, rho: KEEP[key(c.name)] ?? 0, G: c.G, o: c.c, g: c.g })).filter((c) => c.rho > 0);
  const job = known ? { A: ['K9', 1], B: ['F5', 1], over: 1, known, nodes } : { A: ['K9', lam + dl], B: ['K9', lam - dl], over: 2 * dl, known: false, nodes };
  const a = await shared(ws, points(A, n), job), b = await shared(ws, points(B, n), job); return { a, b, A, B, whole: now.length, s: ((Date.now() - t0) / 1000).toFixed(0) }; };
{ const [l, p] = lines('known.txt'), m = /strength: (\S+); the records' (\S+); .*?(\d+) boxes/.exec(l), r = await parts(1, 4, true, Number(m[3])), rec = -1.162994657 + 0.093126989, swap = (x, k) => x + (r.b[k] - r.a[k]) / f;
  const all = swap(Number(m[1]), 'all'), axis = swap(Number(/left out: (\S+),/.exec(p)[1]), 'axis'), lost = swap(Number(/loops left out: (\S+),/.exec(p)[1]), 'lost'), pc = (x) => 100 * Math.abs(x / rec - 1);
  appendFileSync(`${out}/known.txt`, `light's price on f = 9 less f = 5's at full strength: ${all.toFixed(6)}; the records' ${rec.toFixed(6)}; off by ${pc(all).toFixed(2)} %; ${r.whole} boxes of order 4\n   plant, one axis left out: ${axis.toFixed(6)}, off by ${pc(axis).toFixed(0)} %; the links' loops left out: ${lost.toFixed(6)}, by ${pc(lost).toFixed(1)} %\n${lines('known.txt').slice(2).join('\n')}\n`);
  say(`light's known answer, the part with kx under ${REACH}: ${(r.a.all / f).toFixed(6)} on the run's ${r.A.length} boxes, ${(r.b.all / f).toFixed(6)} on ${r.B.length}; ${r.s} s`); }
for (const [name, n] of [['light.txt', 4], ['finer.txt', 5]]) for (const l of lines(name)) { const m = /^light at (\S+): N = (\S+), Pchi = (\S+);.*?(\d+) boxes/.exec(l); if (!m) { appendFileSync(`${out}/${name}`, `${l}\n`); continue; }
  const lam = Number(m[1]), r = await parts(lam, n, false, Number(m[4])), N = Number(m[2]) + (r.b.neg - r.a.neg) / f, Q = Number(m[3]) + (r.b.pos - r.a.pos) / f;
  appendFileSync(`${out}/${name}`, `light at ${lam}: N = ${N.toExponential(4)}, Pchi = ${Q.toExponential(4)}; lam N = ${(N * lam).toFixed(5)}, lam Pchi = ${(Q * lam).toFixed(5)}; ${r.whole} boxes of order ${n}\n`);
  say(`at ${lam}, order ${n}, the part with kx under ${REACH}: lam N ${(r.a.neg / f * lam).toFixed(5)}, lam Pchi ${(r.a.pos / f * lam).toFixed(5)} on the run's ${r.A.length} boxes; ${(r.b.neg / f * lam).toFixed(5)}, ${(r.b.pos / f * lam).toFixed(5)} on ${r.B.length}; ${r.s} s`); }
for (const k of ws) k.terminate();
