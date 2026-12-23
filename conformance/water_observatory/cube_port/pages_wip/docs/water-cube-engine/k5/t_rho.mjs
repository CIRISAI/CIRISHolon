// Scratch: the sheet's density against the source's at the same temperature and pressure, steam and liquid, at nine
// places of every one-phase element (the source's density by Newton from the sheet's own).
import { readFileSync } from 'node:fs';
import { pack, Phases } from './phases_model.mjs';
import { state } from './iapws95.mjs';
const S = JSON.parse(readFileSync(process.argv[2] || 'sheet5.json', 'utf8')); const M = new Phases(); M.boot(pack(S)); const { ne, EK, EA, SH, OUT } = M;
const R = {}; let bad = 0;
for (let e = 0; e < ne; e++) { if (EK[e] !== 0 || EA[e] > 1 || SH[e] === 3) continue;
  for (const s of [0.1, 0.5, 0.9]) for (const t of [0.1, 0.5, 0.9]) { M.fill(e, s, t); const T = OUT[0], p = OUT[1], r0 = 1 / OUT[2]; let r = r0, ok = false;
    for (let i = 0; i < 60; i++) { const f = state(r, T).p - p, d = (state(r * (1 + 1e-6), T).p - state(r * (1 - 1e-6), T).p) / (2e-6 * r); if (!(d > 0)) break; let rn = r - f / d; if (rn < 0.5 * r) rn = 0.5 * r; if (rn > 2 * r) rn = 2 * r; if (Math.abs(rn - r) <= 1e-13 * r) { r = rn; ok = true; break; } r = rn; }
    if (!ok) { bad++; continue; }
    const g = r0 / r - 1, band = T < 273.16 ? '<273' : T < 400 ? '273-400' : T < 600 ? '400-600' : T < 640 ? '600-640' : T < 647.096 ? '640-647' : T < 660 ? '647-660' : '>660';
    const key = (EA[e] === 0 ? 'steam  ' : 'liquid ') + band.padEnd(8), o = R[key] || (R[key] = [0, 0, 0, '']); o[0]++; o[1] += Math.abs(g); if (Math.abs(g) > Math.abs(o[2])) { o[2] = g; o[3] = `T ${T.toFixed(2)} K p ${p.toExponential(3)} Pa rho ${r.toPrecision(5)} el ${e}`; } } }
for (const k of Object.keys(R).sort()) { const o = R[k]; console.log(`${k} ${String(o[0]).padStart(6)} places: density at the same (T, p): mean ${(o[1] / o[0]).toExponential(2)}, worst ${o[2].toExponential(2)} of itself  (${o[3]})`); }
console.log('places where the source has no density above zero slope (inside its own spinodal, or no convergence): ' + bad);
