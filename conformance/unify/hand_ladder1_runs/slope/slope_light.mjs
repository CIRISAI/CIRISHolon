// Two one-sided bounds on how light's price moves with the strength on F3 or F5 (HAND-LADDER-1), the strength inside the read.
// The price is the zone's mean of light's integrand s(k). The zone is its own image under the walk's 24 symmetries, so the price's
// slope in the strength is the zone's mean of D(k), the strength's derivative of s averaged over the 24 images of k. With a weight
// 0 <= chi <= 1 about named slow places,
//     slope  >=  mean of chi max(D, 0)  -  mean of max(-D, 0)   =   Pchi - N.
// It prints N and Pchi. What is positive outside the weight is never formed, so neither the slope nor the price is known from it.
// chi is 1 to half the named radius and falls as (1 - t^2)^2 to 0 at the radius, the distance in the place's own metric, in gaps:
// (k - c) G (k - c) = (radius x g)^2 (cone_law.mjs).
// usage: node slope_light.mjs <dir> <F3|F5> <q> <order> <threads> <place:radius[,place:radius]|none> <lam> ...    u<M> in place of q: a plain
//        grid of M points an axis, half a step off the axes, in place of the boxes
//        node slope_light.mjs <dir> known <q> <order> <threads>    F0 from 0.90 to 0.95 (HAND-6) and F5 less F3 at the whole strength (HAND-8)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { cones, MASS, U } from '../cone_law.mjs';
import { G24, PI, TWO, wrap, gl, shared, workers } from './common.mjs';
/** a mode against its closings: the beat's turning part and the sine of the mass; its length is the mode's gap a beat */
const place = (form, lam, k) => { const [, a, b, c] = U(k); return [a, b, c, Math.sin(MASS[form](lam, k))]; }, len = (w) => Math.hypot(...w);
if (!isMainThread) {
  const X = new WebAssembly.Instance(new WebAssembly.Module(workerData.wasm), {}).exports; X.h5_init();
  const dv = new DataView(X.memory.buffer), OUT = X.h5_out_ptr(); let mul = 1, bare = 0;
  const call = (f, q, k) => { if (X.h5_eval_args(f, 0, mul, q[0], q[1], q[2], k[0], k[1], k[2]) !== 1) throw new Error('refused'); return dv.getFloat64(OUT, true); };
  // light's integrand: -(1/12) [the scalar's mean over the axes + the links' mean over the six pairs], each a second difference in q
  const light = (k, h) => { let sc = 0, li = 0;
    for (let f = 0; f < 4; f++) { const i0 = call(f, [0, 0, 0], k);
      for (let x = 0; x < 3; x++) { if (f === x + 1) continue; const e = (v) => [0, 1, 2].map((a) => (a === x ? v : 0)), l = (call(f, e(h), k) + call(f, e(-h), k) - 2 * i0) / (2 * h * h); if (f === 0) sc += l; else li += l; } }
    bare = -sc / 36; return -(sc / 3 + li / 6) / 12; };
  const take = ([form, lam]) => { X.h5_form({ F0: 0, F3: 3, F5: 5 }[form]); mul = form === 'F0' ? lam : 1; X.h12_lin(form === 'F0' ? 1 : lam); };
  parentPort.on('message', ({ pts, A, B, over, known, nodes }) => { let neg = 0, pos = 0, all = 0, lost = 0;
    for (let i = 0; i < pts.length; i += 4) for (const c of [1, -1]) { const k0 = [c * pts[i], c * pts[i + 1], c * pts[i + 2]], w = pts[i + 3]; let D = 0, chi = 0, few = 0;
      const h = Math.min(Math.hypot(...k0) / 50, len(place(...A, k0)) / 150, len(place(...B, k0)) / 150, 2 ** -10);                       // a fiftieth of the gap a frame
      for (const { p, rho, G, o, g } of nodes) { const y = [0, 1, 2].map((j) => wrap(k0[j] - p[j]) - o[j]), e = Math.sqrt(G.reduce((u, row, a) => u + y[a] * (row[0] * y[0] + row[1] * y[1] + row[2] * y[2]), 0)) / g;
        if (e < rho) { const t = Math.max(0, 2 * e / rho - 1); chi = Math.max(chi, (1 - t * t) ** 2); } }
      for (const act of G24) { const k = act(k0); take(A); D += light(k, h) / over; few += bare / over; take(B); D -= light(k, h) / over; few -= bare / over; }
      if (D < 0) neg -= w * D; else pos += w * chi * D; if (known) { all += w * D; lost += w * few; } }
    parentPort.postMessage({ neg, pos, all, lost }); });
} else {
  const [dir, ...arg] = process.argv.slice(2), known = arg[0] === 'known', form = known ? 'F0' : arg[0], plain = arg[1][0] === 'u' ? Number(arg[1].slice(1)) : 0, q = Number(arg[1]), n = Number(arg[2]), T = Number(arg[3]), xs = Math.sqrt(3 / 5);
  const keep = new Map((known || arg[4] === 'none' ? [] : arg[4].split(',')).map((z) => z.split(':'))), lams = known ? [...[-xs, 0, xs].map((z) => 0.925 + 0.025 * z), 1] : arg.slice(5).map(Number), [x, w] = gl(n);
  // the simplex kx >= ky >= kz >= 0 as k = t (1, u, u v), measure t^2 u, and its inversion. A box is halved along the side that moves the
  // mode most until no side moves it by more than q of the least gap in the box, and no side is over 0.8. Near the origin light's own
  // cone holds no strength, and the gap is taken no less than 0.3 a beat.
  const grid = (form, lam) => { const out = [], go = (b) => { const [t0, t1, u0, u1, v0, v1] = b, lo = [t0, u0, v0], dx = [t1 - t0, u1 - u0, v1 - v0], mv = [0, 0, 0]; let least = t1 < 0.9 ? 0.3 : 0, low = Infinity;
      for (const c of [1, -1]) { const P = []; for (let i = 0; i < 27; i++) { const [t, u, v] = [Math.floor(i / 9), Math.floor(i / 3) % 3, i % 3].map((z, a) => lo[a] + dx[a] * z / 2); P.push(place(form, lam, [c * t, c * t * u, c * t * u * v])); low = Math.min(low, len(P[i])); }
        for (let a = 0; a < 3; a++) { const s = [9, 3, 1][a], d = (A, B) => Math.hypot(...A.map((z, j) => z - B[j])); for (let i = 0; i < 27; i++) if (Math.floor(i / s) % 3 === 0) mv[a] = Math.max(mv[a], d(P[i], P[i + s]) + d(P[i + s], P[i + 2 * s])); } }
      least = Math.max(least, low); const a = mv.indexOf(Math.max(...mv)), side = [t1 - t0, t1 * (u1 - u0), t1 * u1 * (v1 - v0)], big = side.indexOf(Math.max(...side)), c = mv[a] > q * least ? a : side[big] > 0.8 ? big : -1;
      if (c < 0) { out.push(b); return; } const i = 2 * c, mid = (b[i] + b[i + 1]) / 2, l = [...b], r = [...b]; l[i + 1] = mid; r[i] = mid; go(l); go(r); };
    go([0, PI, 0, 1, 0, 1]); return out; };
  const points = (bs) => { const o = []; for (const [t0, t1, u0, u1, v0, v1] of bs) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let l = 0; l < n; l++) {
    const t = (t0 + t1) / 2 + (t1 - t0) / 2 * x[i], u = (u0 + u1) / 2 + (u1 - u0) / 2 * x[j], v = (v0 + v1) / 2 + (v1 - v0) / 2 * x[l];
    o.push([t, t * u, t * u * v, w[i] * w[j] * w[l] * (t1 - t0) * (u1 - u0) * (v1 - v0) / 8 * t * t * u]); } return o; };
  const even = () => { const o = [], h = TWO / plain, at = (i) => (i + 0.5) * h; for (let i = 0; i < plain / 2; i++) for (let j = 0; j <= i; j++) for (let l = 0; l <= j; l++) o.push([at(i), at(j), at(l), h ** 3 * (i === j && j === l ? 1 : i === j || j === l ? 3 : 6) / 6]); return o; };
  const ws = workers(fileURLToPath(import.meta.url), `${dir}/slope_light.wasm`, T), f = TWO ** 3; let sum = 0, gone = 0;
  for (const [il, lam] of lams.entries()) { const t0 = Date.now(), pair = known && il === 3, cs = cones(form, lam), m = (l, k) => MASS[form](l, k);
    // the strength's step: a thousandth of it, and no more than a 64th of the way to the nearest closing
    const away = Math.min(...cs.map((c) => { const e = 1e-5 * lam, g = Math.abs(m(lam + e, c.k) - m(lam - e, c.k)) / (2 * e); return g > 0 ? c.half / g : Infinity; })), dl = Math.min(1e-3 * lam, away / 64);
    const nodes = cs.map((c) => ({ p: c.k, rho: Number(keep.get(c.name.replace(/[^a-z0-9-]/gi, '')) ?? 0), G: c.G, o: c.c, g: c.g })).filter((c) => c.rho > 0), bs = plain ? [] : grid(pair ? 'F5' : form, lam), P = plain ? even() : points(bs),
      r = await shared(ws, P, pair ? { A: ['F5', 1], B: ['F3', 1], over: 1, known, nodes } : { A: [form, lam + dl], B: [form, lam - dl], over: 2 * dl, known, nodes });
    const head = `${plain ? `a plain grid of ${plain}` : `${bs.length} boxes of order ${n}`}, ${P.length * 48} modes, ${((Date.now() - t0) / 1000).toFixed(0)} s`;
    if (pair) { const rec = -0.0931269890 + 0.0410062778; console.log(`light's price on F5 less F3's at the whole strength: ${(r.all / f).toFixed(7)}; HAND-8's ${rec.toFixed(7)}; off by ${(100 * Math.abs(r.all / f / rec - 1)).toFixed(2)} %; ${head}`);
      console.log(`   plant, the links' loops left out: ${(r.lost / f).toFixed(7)}, off by ${(100 * Math.abs(r.lost / f / rec - 1)).toFixed(0)} %`); }
    else if (known) { sum += [5, 8, 5][il] / 18 * 0.05 * r.all / f; gone += [5, 8, 5][il] / 18 * 0.05 * r.lost / f; console.log(`   F0 at ${lam.toFixed(6)}: ${head}`); }
    else console.log(`${form} at ${lam}: N = ${(r.neg / f).toExponential(4)}, Pchi = ${(r.pos / f).toExponential(4)}; lam N = ${(r.neg / f * lam).toFixed(5)}, lam Pchi = ${(r.pos / f * lam).toFixed(5)}; ${head}`); }
  if (known) { const rec = 2.282753457e-2 - 6.614754691e-3; console.log(`light's price on F0 at 0.95 less at 0.90: ${sum.toFixed(7)}; HAND-6's ${rec.toFixed(7)}; off by ${(100 * Math.abs(sum / rec - 1)).toFixed(2)} %`);
    console.log(`   plant, the links' loops left out: ${gone.toFixed(7)}, off by ${(100 * Math.abs(gone / rec - 1)).toFixed(0)} %`); }
  for (const k of ws) k.terminate();
}
