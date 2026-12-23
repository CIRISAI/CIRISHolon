// Scratch: the bars of PHASES.md's P0 (c), P4 (c), P5 that no other check here reads, on the model.
//   node t_bars.mjs [sheet5.bin]
import { readFileSync } from 'node:fs';
import { Phases } from './phases_model.mjs';
import { state, sound2, R } from './iapws95.mjs';
const bytes = new Uint8Array(readFileSync(process.argv[2] || 'sheet5.bin')); const M = new Phases(); M.boot(bytes); const { ne, EN, EK, EA, SH, NV, NU, NT, NP, OUT } = M;
// P0 (c): the forward map; P4 (c): T inside the nodes' range
let worstST = 0, worstT = 0, n = 0;
for (let e = 0; e < ne; e++) { if (EN[4 * e + 3] < 0) continue; let tl = 1 / 0, th = -1 / 0; for (let j = 0; j < 4; j++) { const x = NT[EN[4 * e + j]]; if (x < tl) tl = x; if (x > th) th = x; }
  for (const s of [0.125, 0.5, 0.875]) for (const t of [0.125, 0.5, 0.875]) { const w0 = (1 - s) * (1 - t), w1 = s * (1 - t), w2 = s * t, w3 = (1 - s) * t, a = EN[4 * e], b = EN[4 * e + 1], c = EN[4 * e + 2], d = EN[4 * e + 3];
    const v = w0 * NV[a] + w1 * NV[b] + w2 * NV[c] + w3 * NV[d], u = w0 * NU[a] + w1 * NU[b] + w2 * NU[c] + w3 * NU[d]; const q = M.vu(v, u, e); if (q !== e) throw new Error('hint'); n++;
    if (SH[e] === 0) { const g = Math.max(Math.abs(OUT[3] - s), Math.abs(OUT[4] - t)); if (g > worstST) worstST = g; }
    const o = OUT[0] < tl ? (tl - OUT[0]) / tl : OUT[0] > th ? (OUT[0] - th) / th : 0; if (o > worstT) worstT = o; } }
console.log(`${n} reads: the place given back within ${worstST.toExponential(2)} in elements of shape 0; T outside its nodes' range by ${worstT.toExponential(2)} of itself at most`);
// P5: the boiling plateau at 1 atm against the gate's own equation
{ const p = 101325.0, e = M.lens(p, 0), T = OUT[0], vv = OUT[8], vl = OUT[9], dh = (OUT[12] + p * OUT[9]) - (OUT[11] + p * OUT[8]);
  const sv = state(1 / vv, T); let r = 1 / vl; for (let i = 0; i < 60; i++) { const f = state(r, T).p - p, dd = (state(r * (1 + 1e-7), T).p - state(r * (1 - 1e-7), T).p) / (2e-7 * r); const rn = r - f / dd; if (Math.abs(rn - r) < 1e-13 * r) { r = rn; break; } r = rn; }
  const sl = state(r, T); console.log(`boiling at 1 atm: element ${e}, T ${T} K; steam's own pressure at the sheet's volume ${sv.p.toFixed(3)} Pa (${((sv.p / p - 1) * 100).toFixed(4)}% off); the liquid's volume ${vl} against the equation's at (T, p) ${1 / r} (${((vl * r - 1)).toExponential(2)} of itself); Gibbs energies apart by ${Math.abs(sv.g - sl.g).toFixed(3)} J/kg, bar (dh/T) 0.1 K = ${(Math.abs(dh) / T * 0.1).toFixed(1)} J/kg; heat ${(dh / 1e3).toFixed(3)} kJ/kg`);
  const e2 = M.lens(p, 1), T2 = OUT[0], dh2 = (OUT[12] + p * OUT[9]) - (OUT[11] + p * OUT[8]); console.log(`melting at 1 atm: element ${e2}, phases ${M.phase(0)} ${M.phase(1)}, T ${T2} K (273.152519: ${(T2 - 273.152519).toExponential(2)} K off), heat ${(Math.abs(dh2) / 1e3).toFixed(3)} kJ/kg (${((Math.abs(dh2) / 333430 - 1) * 100).toFixed(3)}% off 333.43)`); }
// P5: scenes: the temperature asked
{ let w = 0; for (const [T, a] of [[300.0, 1.0], [213.0, 1.0], [466.0, 1.0], [273.16, 0.006], [305.0, 12000.0], [440.0, 50000.0], [665.0, 260.0], [205.0, 0.001], [690.0, 0.001], [205.0, 60000.0], [690.0, 60000.0]]) { const q = M.tp(T, a * 101325.0); if (q < 0) throw new Error('off'); const g = Math.abs(OUT[0] - T); if (g > w) w = g; } console.log(`scenes: the eleven states' temperatures within ${w.toExponential(2)} K of the temperature asked`); }
// P5: lines
{ let p = 0.5, lastA = -1, upA = 0, dnA = 0, seq = [], lastB = -1; for (let k = 0; k < 64; k++) { const a = M.lens(p, 0); if (a >= 0) { if (lastA >= 0) { if (OUT[0] > lastA) upA++; else dnA++; } lastA = OUT[0]; } const b = M.lens(p, 1); if (b >= 0) { if (lastB >= 0) seq.push(OUT[0] > lastB ? '+' : '-'); lastB = OUT[0]; } p = p * 1.4375; }
  console.log(`lines: steam's line rises at ${upA} steps and falls at ${dnA}; the melting line: ${seq.join('')}`); }
// P4 (d): c at the middle of steam and liquid elements under 600 K against the equation
{ let w = 0, at = ''; for (let e = 0; e < ne; e++) { if (EK[e] !== 0 || EA[e] > 1) continue; M.fill(e, 0.5, 0.5); M.last = e; if (!(OUT[0] < 600)) continue; const c = Math.sqrt(M.c2()), ws = Math.sqrt(sound2(1 / OUT[2], OUT[0])), g = Math.abs(c / ws - 1); if (g > w) { w = g; at = `element ${e}, ${OUT[0].toFixed(2)} K, ${(1 / OUT[2]).toPrecision(5)} kg/m3`; } } console.log(`sound speed at the middles of steam and liquid elements under 600 K: within ${(100 * w).toFixed(2)}% (${at})`); }
