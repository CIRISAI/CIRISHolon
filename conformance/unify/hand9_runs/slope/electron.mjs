// A bound on how fast the electron's price can rise with the strength on HAND-9's carrier (HAND9_SLOPE_FORMS.md with its amendment). The
// price is the integral of the electron's integrand over the first band, out to the fold, which is its own image under the walk's 24
// symmetries, so its slope in the strength is at most P, the integral of max(D, 0), D the strength's derivative of the integrand averaged
// over the 24 images. It prints P alone: not the slope, not the price. The kernel is HAND-9's certified one; the strength sits inside its reads.
// usage: node electron.mjs <kernel_h9e.wasm> <q> <order> <threads> <lam> ...
//        node electron.mjs <kernel_h9e.wasm> <q> <order> <threads> known       f = 9 less f = 5 at full strength, against the two records
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { MASS, U } from '../../hand_ladder1_runs/cone_law.mjs';
import { G24, TWO, gl, shared, workers, edge } from './common.mjs';
const OUT = 0x1F50100;
if (!isMainThread) {
  const X = new WebAssembly.Instance(new WebAssembly.Module(workerData.wasm), {}).exports; X.l2_init(); if (X.l2_world(0, 0, 0) !== 1) throw new Error('refused'); X.h5e_init();
  const v = new Float64Array(X.memory.buffer, OUT, 3); let bare = 0; const take = ([form, lam]) => { if (X.h5e_form(form) !== 1 || X.h5e_set(lam, 0) !== 1) throw new Error('refused'); };
  // delta_f is the mean over the axes of -(S_j / (2 pi)^3 + C), so its integrand is minus the mean of the three
  const at = (k) => { if (X.h5e_point(k[0], k[1], k[2]) !== 1) throw new Error('refused'); bare = -(v[0] + v[1]) / 3; return -(v[0] + v[1] + v[2]) / 3; };
  parentPort.on('message', ({ pts, A, B, over }) => { let pos = 0, all = 0, lost = 0; const K = [];
    for (let i = 0; i < pts.length; i += 4) for (const act of G24) K.push([act([pts[i], pts[i + 1], pts[i + 2]]), i]);
    const D = new Float64Array(pts.length); take(A); for (const [k, i] of K) { D[i] += at(k); D[i + 1] += bare; } take(B); for (const [k, i] of K) { D[i] -= at(k); D[i + 1] -= bare; }
    for (let i = 0; i < pts.length; i += 4) { const d = D[i] / over, w = pts[i + 3]; all += w * d; lost += w * D[i + 1] / over; if (d > 0) pos += w * d; }
    parentPort.postMessage({ pos, all, lost }); });
} else {
  const [wasm, ...arg] = process.argv.slice(2), q = Number(arg[0]), n = Number(arg[1]), T = Number(arg[2]), known = arg[3] === 'known', [x, w] = gl(n), len = (p) => Math.hypot(...p);
  const mode = (lam, k) => { const [, a, b, c] = U(k); return [a, b, c, Math.sin(MASS.K9(lam, k))]; };
  // k = s R(n) n with n along (1, u, u v), the simplex and its inversion; R the fold. A box is halved as light's are, the gap taken no less
  // than 0.3 a beat inside |k| = 0.5; the first cuts in s are halvings toward the origin.
  const fold = new Map(), R = (c, u, v) => { const id = `${c} ${u} ${v}`; let r = fold.get(id); if (r === undefined) { const m = Math.sqrt(1 + u * u + u * u * v * v); r = edge(U, [c / m, c * u / m, c * u * v / m]); fold.set(id, r); } return r; };
  const at = (c, s, u, v) => { const m = Math.sqrt(1 + u * u + u * u * v * v), r = s * R(c, u, v) / m * c; return [r, r * u, r * u * v]; };
  const grid = (lam, c) => { const out = [], go = (b) => { const lo = [b[0], b[2], b[4]], dx = [b[1] - b[0], b[3] - b[2], b[5] - b[4]]; let worst = 1, cut = -1; const K = []; for (let i = 0; i < 27; i++) K.push(at(c, ...[Math.floor(i / 9), Math.floor(i / 3) % 3, i % 3].map((z, a) => lo[a] + dx[a] * z / 2)));
      const floor = Math.max(...K.map(len)) < 0.5 ? 0.3 : 0;
      for (const act of G24) { const P = K.map((k) => mode(lam, act(k))), least = Math.max(floor, Math.min(...P.map(len)));
        for (let a = 0; a < 3; a++) { const s = [9, 3, 1][a], d = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2], A[3] - B[3]); for (let i = 0; i < 27; i++) if (Math.floor(i / s) % 3 === 0) { const r = (d(P[i], P[i + s]) + d(P[i + s], P[i + 2 * s])) / (q * least); if (r > worst) { worst = r; cut = a; } } } }
      if (cut < 0) { out.push(b); return; } const i = 2 * cut, mid = (b[i] + b[i + 1]) / 2, l = [...b], r = [...b]; l[i + 1] = mid; r[i] = mid; go(l); go(r); };
    for (const [a, b] of [[0, 1 / 16], [1 / 16, 1 / 8], [1 / 8, 1 / 4], [1 / 4, 1 / 2], [1 / 2, 1]]) for (const [u0, u1] of [[0, 0.5], [0.5, 1]]) for (const [v0, v1] of [[0, 0.5], [0.5, 1]]) go([a, b, u0, u1, v0, v1]); return out; };
  const points = (bs, c) => bs.flatMap(([s0, s1, u0, u1, v0, v1]) => { const o = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let l = 0; l < n; l++) { const s = (s0 + s1) / 2 + (s1 - s0) / 2 * x[i], u = (u0 + u1) / 2 + (u1 - u0) / 2 * x[j], v = (v0 + v1) / 2 + (v1 - v0) / 2 * x[l], r = R(c, u, v), m = Math.sqrt(1 + u * u + u * u * v * v);
    o.push([...at(c, s, u, v), w[i] * w[j] * w[l] * (s1 - s0) * (u1 - u0) * (v1 - v0) / 8 * (s * r) ** 2 * r * u / m ** 3]); } return o; });
  const ws = workers(fileURLToPath(import.meta.url), wasm, T), f = TWO ** 3;
  for (const lam of known ? [1] : arg.slice(3).map(Number)) { const t0 = Date.now(), d = 1e-3 * lam, gs = [1, -1].map((c) => [grid(lam, c), c]), P = gs.flatMap(([b, c]) => points(b, c)), nb = gs[0][0].length + gs[1][0].length;
    const r = await shared(ws, P, known ? { A: [9, 1], B: [5, 1], over: 1 } : { A: [9, lam + d], B: [9, lam - d], over: 2 * d }), vol = 24 * P.reduce((s, p) => s + p[3], 0), head = `${nb} boxes of order ${n}, ${P.length * 24} points a strength, the band's volume ${vol.toFixed(6)}, ${((Date.now() - t0) / 1000).toFixed(0)} s`;
    if (known) { const rec = -0.040427893 - 0.0219487408, a = r.all / f; console.log(`the electron's price on f = 9 less f = 5's at full strength: ${a.toFixed(6)}; the records' ${rec.toFixed(6)}; off by ${(100 * Math.abs(a / rec - 1)).toFixed(2)} %; ${head}`);
      console.log(`   plant, one axis left out: ${(r.lost / f).toFixed(6)}, off by ${(100 * Math.abs(r.lost / f / rec - 1)).toFixed(0)} %`); }
    else console.log(`electron at ${lam}: P = ${(r.pos / f).toExponential(4)}; lam P = ${(r.pos / f * lam).toFixed(5)}; ${head}`); }
  for (const k of ws) k.terminate();
}
