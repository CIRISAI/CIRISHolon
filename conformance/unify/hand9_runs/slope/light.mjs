// Two one-sided bounds on how light's price moves with the strength on HAND-9's carrier (HAND9_SLOPE_FORMS.md). D(k) is the strength's
// derivative of light's integrand averaged over the 24 images of k; it prints N, the zone's mean of max(-D, 0), and Pchi, that of chi
// max(D, 0). What is positive outside the weight is never formed, so neither the slope nor a price is known from it. The kernel is
// HAND-9's certified one; the strength sits inside its reads.
// usage: node light.mjs <kernel_h9.wasm> <q> <order> <threads> <place:radius[,place:radius]|none> <lam> ...
//        node light.mjs <kernel_h9.wasm> <q> <order> <threads> known       f = 9 less f = 5 at full strength, against the two records
import { isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { cones, MASS, U } from '../../hand_ladder1_runs/cone_law.mjs';
import { G24, PI, TWO, wrap, key, gl, shared, workers } from './common.mjs';
const FORM = { K9: 9, F5: 5 }, CORNER = [PI, PI, PI];
/** a mode against its closings: the beat's turning part and the sine of the mass; its length is the mode's gap a beat */
const place = (form, lam, k) => { const [, a, b, c] = U(k); return [a, b, c, Math.sin(MASS[form](lam, k))]; }, len = (w) => Math.hypot(...w);
if (!isMainThread) {
  const X = new WebAssembly.Instance(new WebAssembly.Module(workerData.wasm), {}).exports; X.h5_init();
  const dv = new DataView(X.memory.buffer), OUT = X.h5_out_ptr(); let mul = 1, bare = 0, two = 0;
  const call = (f, q, k) => { if (X.h5_eval_args(f, 0, mul, q[0], q[1], q[2], k[0], k[1], k[2]) !== 1) throw new Error('refused'); return dv.getFloat64(OUT, true); };
  // light's integrand: -(1/12) [the scalar's mean over the axes + the links' mean over the six pairs], each a second difference in q
  const light = (k, h) => { let sc = 0, li = 0, sx = 0, lx = 0;
    for (let f = 0; f < 4; f++) { const i0 = call(f, [0, 0, 0], k);
      for (let x = 0; x < 3; x++) { if (f === x + 1) continue; const e = (v) => [0, 1, 2].map((a) => (a === x ? v : 0)), l = (call(f, e(h), k) + call(f, e(-h), k) - 2 * i0) / (2 * h * h); if (f === 0) { sc += l; if (x === 0) sx += l; } else { li += l; if (x === 0) lx += l; } } }
    bare = -sc / 36; two = -((sc - sx) / 3 + (li - lx) / 6) / 12; return -(sc / 3 + li / 6) / 12; };
  const take = ([form, lam]) => { if (X.h5_form(FORM[form]) !== 1) throw new Error('refused'); mul = lam; };
  parentPort.on('message', ({ pts, A, B, over, known, nodes }) => { let neg = 0, pos = 0, all = 0, lost = 0, axis = 0;
    for (let i = 0; i < pts.length; i += 4) for (const c of [1, -1]) { const k0 = [c * pts[i], c * pts[i + 1], c * pts[i + 2]], w = pts[i + 3]; let D = 0, chi = 0, few = 0, part = 0;
      for (const act of G24) { const k = act(k0), h = Math.min(Math.hypot(...k) / 50, len(place(...A, k)) / 150, len(place(...B, k)) / 150, 2 ** -10); // a fiftieth of the image's gap a frame
        for (const { p, rho, G, o, g } of nodes) { const y = [0, 1, 2].map((j) => wrap(k[j] - p[j]) - o[j]), e = Math.sqrt(G.reduce((u, row, a) => u + y[a] * (row[0] * y[0] + row[1] * y[1] + row[2] * y[2]), 0)) / g;
          if (e < rho) { const t = Math.max(0, 2 * e / rho - 1); chi = Math.max(chi, (1 - t * t) ** 2); } }
        take(A); D += light(k, h) / over; few += bare / over; part += two / over; take(B); D -= light(k, h) / over; few -= bare / over; part -= two / over; }
      if (D < 0) neg -= w * D; else pos += w * chi * D; if (known) { all += w * D; lost += w * few; axis += w * part; } }
    parentPort.postMessage({ neg, pos, all, lost, axis }); });
} else {
  const [wasm, ...arg] = process.argv.slice(2), q = Number(arg[0]), n = Number(arg[1]), T = Number(arg[2]), known = arg[3] === 'known';
  const keep = new Map((known || arg[3] === 'none' ? [] : arg[3].split(',')).map((z) => z.split(':'))), lams = known ? [1] : arg.slice(4).map(Number), [x, w] = gl(n);
  // the simplex kx >= ky >= kz >= 0 as k = t (1, u, u v), measure t^2 u, and its inversion. A box is halved along the side that moves an
  // image most, against that image's own least gap in the box, until no side moves one by more than q of it and no side is over 0.8. The floor at
  // the far corner is for the strengths, where what rises there is not counted; the known answer counts it (amendment 5).
  const grid = (form, lam) => { const out = [], go = (b) => { const [t0, t1, u0, u1, v0, v1] = b, lo = [t0, u0, v0], dx = [t1 - t0, u1 - u0, v1 - v0], far = Math.max(...[t0, t0 * u0, t0 * u0 * v0].map((z, a) => CORNER[a] - z));
      const floor = t1 < 0.9 ? 0.3 : far < 0.1 && !known ? 0.01 : 0; let worst = 1, cut = -1; const K = []; for (let i = 0; i < 27; i++) { const [t, u, v] = [Math.floor(i / 9), Math.floor(i / 3) % 3, i % 3].map((z, a) => lo[a] + dx[a] * z / 2); K.push([t, t * u, t * u * v]); }
      for (const c of [1, -1]) for (const act of G24) { const P = K.map((k) => place(form, lam, act(k.map((z) => c * z)))), least = Math.max(floor, Math.min(...P.map(len)));
        for (let a = 0; a < 3; a++) { const s = [9, 3, 1][a], d = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2], A[3] - B[3]); for (let i = 0; i < 27; i++) if (Math.floor(i / s) % 3 === 0) { const r = (d(P[i], P[i + s]) + d(P[i + s], P[i + 2 * s])) / (q * least); if (r > worst) { worst = r; cut = a; } } } }
      const side = [t1 - t0, t1 * (u1 - u0), t1 * u1 * (v1 - v0)], big = side.indexOf(Math.max(...side)), c = cut >= 0 ? cut : side[big] > 0.8 ? big : -1;
      if (c < 0) { out.push(b); return; } const i = 2 * c, mid = (b[i] + b[i + 1]) / 2, l = [...b], r = [...b]; l[i + 1] = mid; r[i] = mid; go(l); go(r); };
    go([0, PI, 0, 1, 0, 1]); return out; };
  const points = (bs) => { const o = []; for (const [t0, t1, u0, u1, v0, v1] of bs) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let l = 0; l < n; l++) {
    const t = (t0 + t1) / 2 + (t1 - t0) / 2 * x[i], u = (u0 + u1) / 2 + (u1 - u0) / 2 * x[j], v = (v0 + v1) / 2 + (v1 - v0) / 2 * x[l];
    o.push([t, t * u, t * u * v, w[i] * w[j] * w[l] * (t1 - t0) * (u1 - u0) * (v1 - v0) / 8 * t * t * u]); } return o; };
  const ws = workers(fileURLToPath(import.meta.url), wasm, T), f = TWO ** 3;
  for (const lam of lams) { const t0 = Date.now(), dl = 1e-3 * lam, bs = grid('K9', lam), P = points(bs); if (!bs.length) throw new Error('no boxes');
    const nodes = cones('K9', lam).map((c) => ({ p: c.k, rho: Number(keep.get(key(c.name)) ?? 0), G: c.G, o: c.c, g: c.g })).filter((c) => c.rho > 0);
    const r = await shared(ws, P, known ? { A: ['K9', 1], B: ['F5', 1], over: 1, known, nodes } : { A: ['K9', lam + dl], B: ['K9', lam - dl], over: 2 * dl, known, nodes });
    const head = `${bs.length} boxes of order ${n}, ${P.length * 48} modes, ${((Date.now() - t0) / 1000).toFixed(0)} s`;
    if (known) { const rec = -1.162994657 + 0.093126989; console.log(`light's price on f = 9 less f = 5's at full strength: ${(r.all / f).toFixed(6)}; the records' ${rec.toFixed(6)}; off by ${(100 * Math.abs(r.all / f / rec - 1)).toFixed(2)} %; ${head}`);
      console.log(`   plant, one axis left out: ${(r.axis / f).toFixed(6)}, off by ${(100 * Math.abs(r.axis / f / rec - 1)).toFixed(0)} %; the links' loops left out: ${(r.lost / f).toFixed(6)}, by ${(100 * Math.abs(r.lost / f / rec - 1)).toFixed(1)} %`); }
    else console.log(`light at ${lam}: N = ${(r.neg / f).toExponential(4)}, Pchi = ${(r.pos / f).toExponential(4)}; lam N = ${(r.neg / f * lam).toFixed(5)}, lam Pchi = ${(r.pos / f * lam).toFixed(5)}; ${head}`); }
  for (const k of ws) k.terminate();
}
