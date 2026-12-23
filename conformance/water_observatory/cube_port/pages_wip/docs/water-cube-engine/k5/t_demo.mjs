// Scratch: the demo's numbers on the model: heating at 1 atm, pressing at 300 K, the triple point, each lens at a pressure.
import { readFileSync } from 'node:fs';
import { makeSheet } from './phases_model.mjs';
const S = JSON.parse(readFileSync(process.argv[2] || 'sheet5.json', 'utf8')), sh = makeSheet(S), M = sh.M, O = M.OUT, PH = S.phases;
const name = (e) => M.EK[e] === 0 ? PH[M.EA[e]] : M.EK[e] === 1 ? PH[M.EA[e]] + ' + ' + PH[M.EB[e]] : PH[M.EA[e]] + ' + ' + PH[M.EB[e]] + ' + ' + PH[M.EC[e]];
const iso = (p, T0, T1, n) => { const q0 = M.tp(T0, p), h0 = M.tph, q1 = M.tp(T1, p), h1 = M.tph; if (q0 < 0 || q1 < 0) return console.log('  no end state'); let e = q0, cur = '', from = 0, T = 0, fall = 0, prevT = -1, miss = 0;
  for (let i = 0; i <= n; i++) { const h = h0 + (h1 - h0) * i / n, q = M.ph(p, h, e); if (q < 0) { miss++; continue; } e = q; const nm = name(q); if (O[0] < prevT && prevT - O[0] > fall) fall = prevT - O[0]; prevT = O[0];
    if (nm !== cur) { if (cur) console.log(`    ${cur.padEnd(22)} h ${(from / 1e3).toFixed(1).padStart(8)} .. ${(h / 1e3).toFixed(1).padStart(8)} kJ/kg   T at its end ${T.toFixed(3)} K`); cur = nm; from = h; } T = O[0]; }
  console.log(`    ${cur.padEnd(22)} h ${(from / 1e3).toFixed(1).padStart(8)} .. ${(h1 / 1e3).toFixed(1).padStart(8)} kJ/kg   T at its end ${T.toFixed(3)} K;  reads off the sheet ${miss}; largest fall of T ${fall.toExponential(2)} K`); };
for (const [nm, p] of [['1 atm', 101325], ['0.006 atm', 607.95], ['100 atm', 1.01325e7], ['3,000 atm', 3.03975e8], ['12,000 atm', 1.2159e9], ['50,000 atm', 5.06625e9]]) { console.log(`heating at ${nm}, 205 K to 690 K:`); iso(p, 205, 690, 20000); }
for (const [p, mode, nm] of [[101325, 0, 'boiling at 1 atm'], [101325, 1, 'melting at 1 atm'], [1e5, 0, 'boiling at 1 bar'], [1e6, 0, 'boiling at 1 MPa'], [1e7, 0, 'boiling at 10 MPa'], [100, 0, 'subliming at 100 Pa'], [1e9, 1, 'melting at 1 GPa'], [5e9, 1, 'melting at 5 GPa'], [3e8, 1, 'melting at 300 MPa']]) {
  const e = M.lens(p, mode); if (e < 0) { console.log(`${nm}: no lens`); continue; } const ha = O[11] + p * O[8], hb = O[12] + p * O[9];
  console.log(`${nm}: ${name(e)}: T ${O[0].toFixed(4)} K, volumes ${O[8].toExponential(5)} and ${O[9].toExponential(5)} m3/kg, heat ${((hb - ha) / 1e3).toFixed(2)} kJ/kg`); }
// the triple point: the middle of its triangle
for (let e = 0; e < M.ne; e++) if (M.EK[e] === 2) { const [a, b, c] = [M.EN[4 * e], M.EN[4 * e + 1], M.EN[4 * e + 2]], v = (M.NV[a] + M.NV[b] + M.NV[c]) / 3, u = (M.NU[a] + M.NU[b] + M.NU[c]) / 3, q = M.vu(v, u, -1);
  console.log(`triple ${name(e)}: read ${q === e ? 'its own element' : q}: T ${O[0].toFixed(4)} K, p ${O[1].toPrecision(8)} Pa, shares ${O[5].toFixed(4)} ${O[6].toFixed(4)} ${O[7].toFixed(4)}; by (p, h) at its own pressure: ${M.ph(O[1], u + O[1] * v, -1)}`); }
// pressing at 300 K
console.log('pressing at 300 K:'); let cur = '', e = -1; for (let i = 0; i <= 6000; i++) { const p = 1e5 + (6.0e9 - 1e5) * i / 6000, q = M.tp(300, p); if (q < 0) { if (cur !== 'off') { console.log(`    off the sheet from ${(p / 1e6).toFixed(1)} MPa`); cur = 'off'; } continue; } const nm = name(q); if (nm !== cur) { console.log(`    ${nm} from ${(p / 1e6).toFixed(1)} MPa (${(1 / O[2]).toFixed(1)} kg/m3)`); cur = nm; } }
