// Scratch: Clapeyron along every lens, from the sheet's own nodes: the line's slope between the lens's two rows against
// (h_b - h_a) / (T (v_b - v_a)) at each row.
import { readFileSync } from 'node:fs';
import { pack, Phases } from './phases_model.mjs';
const S = JSON.parse(readFileSync(process.argv[2] || 'sheet5.json', 'utf8')); const M = new Phases(); M.boot(pack(S)); const { ne, EN, EK, EA, EB, NV, NU, NT, NP } = M, PH = S.phases;
const by = {}; let out = 0, n = 0, flat = 0;
for (let e = 0; e < ne; e++) { if (EK[e] !== 1) continue; const a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3];
  const T0 = NT[a], T1 = NT[b], p0 = NP[a], p1 = NP[b]; if (T0 === T1) { flat++; continue; }
  const k0 = ((NU[d] - NU[a]) + p0 * (NV[d] - NV[a])) / (T0 * (NV[d] - NV[a])), k1 = ((NU[c] - NU[b]) + p1 * (NV[c] - NV[b])) / (T1 * (NV[c] - NV[b]));
  const ch = (p1 - p0) / (T1 - T0), lo = Math.min(k0, k1), hi = Math.max(k0, k1), mid = 0.5 * (k0 + k1), sc = Math.max(Math.abs(k0), Math.abs(k1));
  const outside = ch < lo ? (lo - ch) / sc : ch > hi ? (ch - hi) / sc : 0, offMid = Math.abs(ch - mid) / sc, spread = (hi - lo) / sc;
  const key = PH[EA[e]] + ' + ' + PH[EB[e]], o = by[key] || (by[key] = { n: 0, out: 0, worstOut: 0, worstMid: 0, at: '', spread: 0 }); o.n++; n++;
  if (outside > 0) { o.out++; out++; if (outside > o.worstOut) { o.worstOut = outside; o.at = `el ${e}, rows ${T0} and ${T1} K: chord ${ch.toExponential(6)}, ends ${k0.toExponential(6)} ${k1.toExponential(6)}`; } }
  if (offMid > o.worstMid) o.worstMid = offMid; if (spread > o.spread) o.spread = spread; }
console.log(`${n} lenses (${flat} with both rows at one temperature): the chord's slope outside the two rows' Clapeyron slopes at ${out}`);
for (const k of Object.keys(by).sort()) { const o = by[k]; console.log(`  ${k.padEnd(20)} ${String(o.n).padStart(4)} lenses; outside ${String(o.out).padStart(3)} (worst ${o.worstOut.toExponential(2)} of the slope); chord from the ends' mean ${o.worstMid.toExponential(2)}; the ends apart by ${o.spread.toExponential(2)} at most  ${o.at}`); }
