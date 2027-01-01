// A bound on how fast the electron's price can rise with the strength on F3 or F5 (HAND-LADDER-1), the strength inside the read.
// The price is the integral of the electron's integrand over its region, which is its own image under the walk's 24 symmetries, so its
// slope in the strength is at most P, the integral of max(D, 0), D the strength's derivative of the integrand averaged over the 24
// images. It prints P alone: not the slope, not the price.
// usage: node slope_electron.mjs <dir> <F3|F5> <halvings> <order> <threads> <lam> ...
//        node slope_electron.mjs <dir> known <halvings> <order> <threads>    F5 less F3 at the whole strength (HAND-8) and F0 from 0.90 to 0.95 (HAND-6)
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { U } from '../cone_law.mjs';
import { G24, TWO, gl, shared, workers, edge } from './common.mjs';
const OUT = 0x1F50100, FORM = { F0: 0, F3: 3, F5: 5 };
if (!isMainThread) {
  const X = new WebAssembly.Instance(new WebAssembly.Module(workerData.wasm), {}).exports; X.l2_init(); if (X.l2_world(0, 0, 0) !== 1) throw new Error('refused'); X.h5e_init();
  const v = new Float64Array(X.memory.buffer, OUT, 3); let bare = 0; const take = (form, lam) => { const whole = form === 'F0' ? lam : 1.0; if (X.h5e_form(FORM[form]) !== 1 || X.h5e_set(whole, 0) !== 1) throw new Error('refused'); X.h12e_lin(form === 'F0' ? 1.0 : lam); };
  // delta_f is the mean over the axes of -(S_j / (2 pi)^3 + C), so its integrand is minus the mean of the three
  const at = (k) => { if (X.h5e_point(k[0], k[1], k[2]) !== 1) throw new Error('refused'); bare = -(v[0] + v[1]) / 3; return -(v[0] + v[1] + v[2]) / 3; };
  parentPort.on('message', ({ pts, A, B, over }) => { let pos = 0, all = 0, lost = 0; const K = [];
    for (let i = 0; i < pts.length; i += 4) for (const act of G24) K.push([act([pts[i], pts[i + 1], pts[i + 2]]), i]);
    const D = new Float64Array(pts.length); take(...A); for (const [k, i] of K) { D[i] += at(k); D[i + 1] += bare; } take(...B); for (const [k, i] of K) { D[i] -= at(k); D[i + 1] -= bare; }
    for (let i = 0; i < pts.length; i += 4) { const d = D[i] / over, w = pts[i + 3]; all += w * d; lost += w * D[i + 1] / over; if (d > 0) pos += w * d; }
    parentPort.postMessage({ pos, all, lost }); });
} else {
  const [dir, ...arg] = process.argv.slice(2), known = arg[0] === 'known', m = Number(arg[1]), n = Number(arg[2]), T = Number(arg[3]), [x, w] = gl(n), seg = (a, b) => x.map((t, i) => [(a + b) / 2 + (b - a) / 2 * t, (b - a) / 2 * w[i]]);
  // the directions (1, u, u v) with u, v in (0, 1), u's cells halved toward the axis; the radius from 0 to the region's edge, halved toward both ends; both signs
  const us = [[0, 2 ** -m], ...Array.from({ length: m }, (_, i) => [2 ** (i - m), 2 ** (i - m + 1)])].flatMap(([a, b]) => seg(a, b)), vs = [[0, 0.5], [0.5, 1]].flatMap(([a, b]) => seg(a, b)), P = [];
  for (const [u, wu] of us) for (const [v, wv] of vs) { const q = Math.sqrt(1 + u * u + u * u * v * v), e = [1 / q, u / q, u * v / q], wo = wu * wv * u / q ** 3;
    for (const c of [1, -1]) { const d = e.map((z) => c * z), rf = edge(U, d), len = rf - 0.5, pan = [[0, 0.125], [0.125, 0.25], [0.25, 0.5]]; for (let t = 0; t <= m; t++) pan.push([rf - len / 2 ** t, rf - (t === m ? 0 : len / 2 ** (t + 1))]);
      for (const [a, b] of pan) for (const [r, wr] of seg(a, b)) P.push([r * d[0], r * d[1], r * d[2], wo * wr * r * r]); } }
  const ws = workers(fileURLToPath(import.meta.url), `${dir}/slope_electron.wasm`, T), f = TWO ** 3, run = (A, B, over) => shared(ws, P, { A, B, over });
  if (known) { const ra = 0.0219487408 - 0.0187215122, r0 = await run(['F0', 0.95], ['F0', 0.90], 1), a = (await run(['F5', 1], ['F3', 1], 1)).all / f, b = r0.all / f, rb = 0.021659187058 - 0.021923451550;
    console.log(`the electron's price on F5 less F3's at the whole strength: ${a.toFixed(7)}; HAND-8's ${ra.toFixed(7)}; off by ${(100 * Math.abs(a / ra - 1)).toFixed(2)} %`);
    console.log(`on F0 at 0.95 less at 0.90: ${b.toFixed(7)}; HAND-6's ${rb.toFixed(7)}; off by ${(100 * Math.abs(b / rb - 1)).toFixed(2)} %; ${P.length * 24} points a strength`);
    console.log(`   plant, one axis left out: ${(r0.lost / f).toFixed(7)}, off by ${(100 * Math.abs(r0.lost / f / rb - 1)).toFixed(0)} %`); }
  else for (const lam of arg.slice(4).map(Number)) { const t0 = Date.now(), d = 1e-3 * lam, r = await run([arg[0], lam + d], [arg[0], lam - d], 2 * d); console.log(`${arg[0]} at ${lam}: P = ${(r.pos / f).toExponential(4)}; lam P = ${(r.pos / f * lam).toFixed(5)}; ${P.length * 24} points a strength, halvings ${m}, order ${n}, ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
  for (const k of ws) k.terminate();
}
