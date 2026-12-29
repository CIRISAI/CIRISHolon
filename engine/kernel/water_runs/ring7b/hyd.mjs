// How the hydrogens of a front's crystal half stand at the walk's end, beside the crystal it was laid from: by layers of the lower half,
// turn: the cosine between a water's axis now and at the start; own: the share of O-H's that still point to a neighbour of the water's own
// net (each water of ice VII has four neighbours of its own net and four of the other at one distance: a free turning gives 0.5);
// four: 1 where the O-H's lie along the cube's body diagonals, 0 where they lie anyhow; far: the mean square way from the site, A^2.
// usage: node hyd.mjs FILE.json …
import { drawn, places } from './lib7.mjs';
import { readFileSync } from 'node:fs';
const M = [15.9994, 1.00794, 1.00794], TOT = 18.01528;
for (const f of process.argv.slice(2)) {
  const j = JSON.parse(readFileSync(f)), { a, na, nz, n, seed, side } = j, r0 = places(drawn(na, nz, seed), a), r = j.r, per = na * na, L = Math.round(n / per);
  const cm = (r, q) => [0, 1, 2].map((k) => (M[0] * r[9 * q + k] + M[1] * (r[9 * q + 3 + k] + r[9 * q + 6 + k])) / TOT), oh = (r, q, h) => { const v = [0, 1, 2].map((k) => r[9 * q + 3 * h + k] - r[9 * q + k]), l = Math.hypot(...v); return v.map((x) => x / l); };
  const net = (v) => Math.sign(v[0] * v[1] * v[2]), rows = [];
  // the crystal's drift: the median of the lower waters' ways, folded into the box
  const way = Array.from({ length: n }, (_, q) => { const x = cm(r0, q), y = cm(r, q); return [0, 1, 2].map((k) => { let d = y[k] - x[k]; if (k < 2) d -= side * Math.round(d / side); return d; }); });
  const lo = Math.floor(0.08 * L) * per, hi = Math.floor(0.42 * L) * per, med = [0, 1, 2].map((k) => way.slice(lo, hi).map((w) => w[k]).sort((x, y) => x - y)[Math.floor((hi - lo) / 2)]);
  for (let l = 0; l < L / 2; l++) {
    let t = 0, s = 0, c = 0, w2 = 0; for (let q = l * per; q < (l + 1) * per; q++) {
      const ax = (r) => { const u = oh(r, q, 1), v = oh(r, q, 2), b = u.map((x, k) => x + v[k]), m = Math.hypot(...b); return b.map((x) => x / m); }, p = ax(r0), z = ax(r); t += p[0] * z[0] + p[1] * z[1] + p[2] * z[2];
      for (const h of [1, 2]) { const v = oh(r, q, h); s += net(v) === net(oh(r0, q, h)) ? 0.5 : 0; c += (0.6 - (v[0] ** 4 + v[1] ** 4 + v[2] ** 4)) / (0.6 - 1 / 3) / 2; }
      w2 += way[q].reduce((x, y, k) => x + (k < 2 ? (y - med[k] - side * Math.round((y - med[k]) / side)) ** 2 : (y - med[k]) ** 2), 0);
    }
    rows.push([t / per, s / per, c / per, w2 / per]);
  }
  const mean = (k) => rows.slice(2, Math.floor(0.36 * L)).reduce((x, y) => x + y[k], 0) / (Math.floor(0.36 * L) - 2);
  console.log(`${j.name.padEnd(11)} ${j.mode ?? 'ring'} ${j.kelvin} K ${j.rows.length} ps  inner layers: turn ${mean(0).toFixed(3)} own ${mean(1).toFixed(3)} four ${mean(2).toFixed(3)} far ${mean(3).toFixed(3)}  by layers own ${rows.map((x) => x[1].toFixed(2)).join(' ')}  turn ${rows.map((x) => x[0].toFixed(2)).join(' ')}`);
}
