// E7: the growth of a small difference, frame by frame (floor5's run: 1.0e-10 added to site 0's x), read over
// every molecule; and the growth from several later states. Gives the K of Budget.lean's horizonBudget.
import { fresh, fnv1, B, f64, oxy, rms, snapshot, restore } from './lib.mjs';
const H = 520;
function run(W, site) {
  const a = fresh(), b = fresh();
  for (const s of [a, b]) { s.X.m_boot(); s.X.m_init(1, fnv1); s.X.m_set_bath(0, 300.0, 0.5); }
  for (let f = 0; f < W; f++) { a.X.m_frame(1); a.X.m_drain(); b.X.m_frame(1); b.X.m_drain(); }
  const o = B.R5 + 24 * site;
  b.d.setFloat64(o, f64(b, o) + 1.0e-10, true);
  const n = a.X.m_n(), S = [...Array(n).keys()];
  const d = [];
  for (let h = 1; h <= H; h++) { a.X.m_frame(1); a.X.m_drain(); b.X.m_frame(1); b.X.m_drain(); d[h] = rms(oxy(a), oxy(b), S); }
  return d;
}
const fits = [];
for (const [W, site] of [[0, 0], [40, 0], [80, 150], [120, 300], [160, 420]]) {
  const d = run(W, site);
  // least squares of ln d on h where 1e-9 <= d <= 1e-3
  const xs = [], ys = [];
  for (let h = 1; h <= H; h++) if (d[h] >= 1e-9 && d[h] <= 1e-3) { xs.push(h); ys.push(Math.log(d[h])); }
  const mx = xs.reduce((p, q) => p + q, 0) / xs.length, my = ys.reduce((p, q) => p + q, 0) / ys.length;
  let sxy = 0, sxx = 0; for (let i = 0; i < xs.length; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
  const slope = sxy / sxx;
  const first = d.findIndex((x, h) => h > 0 && x >= 1.0);
  fits.push(Math.exp(slope));
  console.log(`nudge after ${W} frames at site ${site}: distance over all molecules at frames 1, 8, 64, 128, 256: ${[1, 8, 64, 128, 256].map((h) => d[h].toExponential(2)).join(' ')}; frames with 1e-9 <= d <= 1e-3: ${xs[0]} to ${xs[xs.length - 1]}; growth a frame K = ${Math.exp(slope).toFixed(4)}; first frame at 1 A: ${first}`);
}
console.log(`K: least ${Math.min(...fits).toFixed(4)}, most ${Math.max(...fits).toFixed(4)}`);
process.exit(0);
