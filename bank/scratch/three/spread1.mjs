// LINE THREE, part 1 (d) (on trial): the spread walk's free energy for one water among n fixed neighbours, on the
// places of one.mjs. V_s(q) is the mean of the law over the six motions spread by their widths: by coins (each motion
// at +-s, 64 places) and by three values (each at -sqrt3 s, 0, +sqrt3 s with weights 1/6, 2/3, 1/6, 729 places).
// Four widths: one for the place, one for each turning about the body's own axes. Each is the quantum spring's own,
// s² = (kT/kappa)(f coth f - 1), f = hbar w/2kT, on the mean second slope kappa of V_s over the spread walk itself;
// the widths are walked to that fixed place, which is the least of
//   F_d = F_cl[V_s] - F_cl[V] + sum over the six motions of kT ln(sinh f/f) - kT(f coth f - 1)/2.
//   node spread1.mjs PREFIX_T<kelvin> [--places 4096] [--three 1536] [--iters 7]
import { readFileSync, writeFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';
const args = process.argv.slice(2), NAME = args[0], flag = (nm, o) => (args.includes(nm) ? args[args.indexOf(nm) + 1] : o);
const PLACES = Number(flag('--places', 4096)), THREE = Number(flag('--three', 1536)), ITERS = Number(flag('--iters', 7));
const meta = JSON.parse(readFileSync(`${NAME}.json`, 'utf8')), buf = readFileSync(`${NAME}.bin`), rows = new Float64Array(buf.buffer, buf.byteOffset, buf.byteLength / 8);
const { n, T: TK, width: W, layout: L } = meta, N = meta.rows, kT = C.GAS * TK, mod = T.moduleOf(), law = T.among(mod, n + 1, meta.fixed), body = C.bodyOf(law.m.body), t00 = T.cpu();
const U2 = [100 / C.M, 1 / body.I[0], 1 / body.I[1], 1 / body.I[2]];   // kappa (kJ/mol/A² or /rad²) times this is w², ps⁻²
// the quantum spring's width² and its word, from a second slope kappa (which may push away)
function spring(kappa, k) {
  const w2 = kappa * U2[k], f2 = Math.abs(w2) * (C.HB / (2 * kT)) ** 2, f = Math.sqrt(f2), free = (C.HB * C.HB * U2[k]) / (12 * kT);   // A² or rad²
  if (f < 1e-3) return { s2: free * (1 - (w2 > 0 ? 1 : -1) * f2 / 15), word: 0, half: (w2 > 0 ? 1 : -1) * kT * f2 / 6, f, w2 };
  if (w2 > 0) { const q = f / Math.tanh(f) - 1; return { s2: (kT / kappa) * q, word: kT * (f + Math.log(-Math.expm1(-2 * f) / (2 * f))) - 0.5 * kT * q, half: 0.5 * kT * q, f, w2 }; }
  const g = Math.min(f, 2.8), q = g / Math.tan(g) - 1;
  return { s2: (kT / kappa) * q * (f / g) ** 2, word: kT * Math.log(Math.sin(g) / g) - 0.5 * kT * q, half: 0.5 * kT * q, f, w2 };
}
// the patterns
const COINS = [], THREES = [];
for (let b = 0; b < 64; b++) COINS.push({ xi: [0, 1, 2, 3, 4, 5].map((k) => ((b >> k) & 1 ? 1 : -1)), wt: 1 / 64 });
{ const v = [-Math.sqrt(3), 0, Math.sqrt(3)], w = [1 / 6, 2 / 3, 1 / 6]; for (let b = 0; b < 729; b++) { const xi = [], d = []; let x = b, wt = 1; for (let k = 0; k < 6; k++) { xi.push(v[x % 3]); wt *= w[x % 3]; d.push(x % 3); x = Math.floor(x / 3); } THREES.push({ xi, wt }); } }
const g = new Float64Array(6), cc = [0, 0, 0], vv = [0, 0, 0];
// the slope with the turning's vector at a finite turn v, from the slopes about the turned body's own axes
let SIGN = 1;
function slopeOf(v, gb, out) {
  const t2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], t = Math.sqrt(t2), al = t < 1e-6 ? 0.5 : (1 - Math.cos(t)) / t2, be = t < 1e-6 ? 1 / 6 : (t - Math.sin(t)) / (t2 * t);
  const x = [v[1] * gb[2] - v[2] * gb[1], v[2] * gb[0] - v[0] * gb[2], v[0] * gb[1] - v[1] * gb[0]], xx = [v[1] * x[2] - v[2] * x[1], v[2] * x[0] - v[0] * x[2], v[0] * x[1] - v[1] * x[0]];
  for (let k = 0; k < 3; k++) out[k] = gb[k] + SIGN * al * x[k] + be * xx[k];
  return out;
}
// the test of slopeOf against the law's own differences at a finite turn; the sign of its odd part is found here
{
  const o = 0, c = [0, 1, 2].map((k) => meta.c0[k] + rows[o + L.c + k]), a = Array.from(rows.subarray(o + L.a, o + L.a + 9)), v = [0.21, -0.13, 0.17], h = 1e-4, num = [0, 0, 0], out = [0, 0, 0];
  for (let k = 0; k < 3; k++) { const vp = v.slice(), vm = v.slice(); vp[k] += h; vm[k] -= h; num[k] = (law.ev(c, C.spun(a, vp), null) - law.ev(c, C.spun(a, vm), null)) / (2 * h); }
  law.ev(c, C.spun(a, v), g); const gb = [g[3], g[4], g[5]], err = [1, -1].map((sg) => { SIGN = sg; slopeOf(v, gb, out); return Math.max(...out.map((x, k) => Math.abs(x - num[k]))); });
  SIGN = err[0] < err[1] ? 1 : -1;
  const scale = Math.max(...num.map(Math.abs)) + 1;
  console.log(`slope at a finite turn: the law's differences are met within ${(Math.min(...err) / scale).toExponential(1)} of their size (the other sign ${(Math.max(...err) / scale).toExponential(1)})`);
  if (!(Math.min(...err) / scale < 1e-5)) throw new Error('the slope at a finite turn is not the law\'s');
}
const gphi = [0, 0, 0];
// V_s and the four mean second slopes of it at a place
function spreadAt(c, a, s, pats, out) {
  let Vs = 0, ct = 0; const cr = [0, 0, 0];
  for (const { xi, wt } of pats) {
    cc[0] = c[0] + s[0] * xi[0]; cc[1] = c[1] + s[0] * xi[1]; cc[2] = c[2] + s[0] * xi[2]; vv[0] = s[1] * xi[3]; vv[1] = s[2] * xi[4]; vv[2] = s[3] * xi[5];
    const e = law.ev(cc, C.spun(a, vv), g);
    Vs += wt * e; ct += wt * (xi[0] * g[0] + xi[1] * g[1] + xi[2] * g[2]);
    slopeOf(vv, [g[3], g[4], g[5]], gphi); for (let k = 0; k < 3; k++) cr[k] += wt * xi[3 + k] * gphi[k];
  }
  out[0] = Vs; out[1] = ct / (3 * s[0]); out[2] = cr[0] / s[1]; out[3] = cr[1] / s[2]; out[4] = cr[2] / s[3];
  return out;
}
const placeOf = (i) => ({ c: [0, 1, 2].map((k) => meta.c0[k] + rows[i * W + L.c + k]), a: Array.from(rows.subarray(i * W + L.a, i * W + L.a + 9)), v: rows[i * W + L.v], d: [0, 1, 2].map((k) => rows[i * W + L.c + k]) });
function walkTo(pats, count, start, iters, label, check = true) {
  const stride = Math.floor(N / count), idx = Array.from({ length: count }, (_, k) => k * stride), pl = idx.map(placeOf), tab = new Float64Array(5 * count), o5 = new Float64Array(5);
  let s = start.slice(), kap = null, hist = [];
  const lay = (ss) => { pl.forEach((p, k) => { spreadAt(p.c, p.a, ss, pats, o5); tab.set(o5, 5 * k); }); };
  const kappas = () => { let sw = 0; const sk = [0, 0, 0, 0]; pl.forEach((p, k) => { const w = Math.exp(-(tab[5 * k] - p.v) / kT); sw += w; for (let j = 0; j < 4; j++) sk[j] += w * tab[5 * k + 1 + j]; }); return sk.map((x) => x / sw); };
  for (let it = 0; it < iters; it++) {
    lay(s); kap = kappas();
    const next = kap.map((kp, k) => Math.sqrt(spring(kp, k).s2)), move = Math.max(...next.map((x, k) => Math.abs(x / s[k] - 1)));
    hist.push({ s: s.slice(), kap: kap.slice(), move });
    if (move < 2e-3 && it > 0) break;
    s = next;
  }
  // the reading at the last widths walked (tab is at s of the last lay)
  const sp = kap.map((kp, k) => spring(kp, k)), word = 3 * sp[0].word + sp[1].word + sp[2].word + sp[3].word, half = 3 * sp[0].half + sp[1].half + sp[2].half + sp[3].half;
  const sLaid = hist[hist.length - 1].s;
  const est = C.jack(count, (lo, hi, a, b) => { let m = 0, sw = 0, swV = 0, sV = 0, sd = 0, swd = 0; const swc = [0, 0, 0], sc = [0, 0, 0]; for (let k = lo; k < hi; k++) { if (k >= a && k < b) continue; m++; const p = pl[k], dv = tab[5 * k] - p.v, w = Math.exp(-dv / kT); sw += w; swV += w * tab[5 * k]; sV += p.v; sd += dv; swd += w * dv; for (let y = 0; y < 3; y++) { swc[y] += w * p.d[y]; sc[y] += p.d[y]; } } const Fcl = -kT * Math.log(sw / m); return [Fcl + word, Fcl, swV / sw - sV / m + half, 0.5 * (sd / m + swd / sw) + word, Math.hypot(...[0, 1, 2].map((y) => swc[y] / sw - sc[y] / m)), sd / m, swd / sw]; });
  // the least: all four widths 0.9 and 1.1 times, the springs' words at their own widths
  const scaled = (check ? [0.9, 1.1] : []).map((q) => { const ss = sLaid.map((x) => x * q), t2 = new Float64Array(count); pl.forEach((p, k) => { spreadAt(p.c, p.a, ss, pats, o5); t2[k] = o5[0]; });
    // the springs whose widths these are: solve s2(kappa) = ss² for kappa by halving
    const wordOf = ss.map((x, k) => { let lo = -1e5, hi = 1e7; for (let i = 0; i < 200; i++) { const mid = 0.5 * (lo + hi); if (spring(mid, k).s2 > x * x) lo = mid; else hi = mid; } return spring(0.5 * (lo + hi), k).word; });
    const wd = 3 * wordOf[0] + wordOf[1] + wordOf[2] + wordOf[3];
    const d = C.jack(count, (lo, hi, a, b) => { let m = 0, sw = 0, sw0 = 0; for (let k = lo; k < hi; k++) { if (k >= a && k < b) continue; m++; sw += Math.exp(-(t2[k] - pl[k].v) / kT); sw0 += Math.exp(-(tab[5 * k] - pl[k].v) / kT); } return [(-kT * Math.log(sw / m) + wd) - (-kT * Math.log(sw0 / m) + word)]; });
    return { times: q, F_less_least: d[0] }; });
  const out = { label, places: count, patterns: pats.length, widths: sLaid, kappa: kap, w_cm: sp.map((x) => Math.sign(x.w2) * Math.sqrt(Math.abs(x.w2)) * 5.30884), f: sp.map((x) => x.f), word, half, F: est[0], Fcl: est[1], E: est[2], F_halves: est[3], shift: est[4], dV_classical: est[5], dV_spread: est[6], iterations: hist.length, last_move: hist[hist.length - 1].move, scaled };
  console.log(`${label}: ${count} places, ${pats.length} a place, ${hist.length} rounds (last move ${(100 * out.last_move).toFixed(2)}%); widths ${sLaid[0].toFixed(4)} A, ${sLaid.slice(1).map((x) => x.toFixed(4)).join(' ')} rad; springs ${out.w_cm.map((x) => x.toFixed(0)).join(' ')} cm-1; F ${est[0][0].toFixed(3)} ± ${est[0][1].toFixed(3)} (walk's part ${est[1][0].toFixed(3)}, springs' ${word.toFixed(3)}); by halves ${est[3][0].toFixed(3)}; E ${est[2][0].toFixed(3)} ± ${est[2][1].toFixed(3)}; place moves ${est[4][0].toFixed(4)} A${check ? `; at 0.9 and 1.1 of the widths F is higher by ${scaled.map((x) => `${x.F_less_least[0].toFixed(4)} ± ${x.F_less_least[1].toFixed(4)}`).join(' and ')}` : ''}`);
  return out;
}
const free = [0, 1, 2, 3].map((k) => Math.sqrt((C.HB * C.HB * U2[k]) / (12 * kT)));
const coins = walkTo(COINS, Math.min(PLACES, N), free.map((x) => 0.9 * x), ITERS, `n ${n}, ${TK} K, coins`);
const three = walkTo(THREES, Math.min(THREE, N), coins.widths, 3, `n ${n}, ${TK} K, three values`, args.includes('--check3'));
writeFileSync(`${NAME}.spread.json`, `${JSON.stringify({ name: NAME.split('/').pop(), n, T: TK, free_widths: free, coins, three, seconds: T.cpu() - t00, passes: law.passes() })}\n`);
console.log(`${(T.cpu() - t00).toFixed(0)} s, ${law.passes()} passes`);
