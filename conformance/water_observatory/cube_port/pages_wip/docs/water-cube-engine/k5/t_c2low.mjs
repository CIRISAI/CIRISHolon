// Scratch: where the sheet's own slopes give a low or zero sound speed, against the source's sound speed there.
import { readFileSync } from 'node:fs';
import { pack, Phases } from './phases_model.mjs';
import { sound2, state } from './iapws95.mjs';
const S = JSON.parse(readFileSync(process.argv[2] || 'sheet5.json', 'utf8')); const M = new Phases(); M.boot(pack(S)); const { ne, EK, EA, SH, OUT } = M;
const rows = []; let worst = 0, wAt = '', n = 0, sum = 0;
for (let e = 0; e < ne; e++) { if (EK[e] !== 0 || EA[e] > 1 || SH[e] === 3) continue;
  for (const s of [0.1, 0.5, 0.9]) for (const t of [0.1, 0.5, 0.9]) { M.fill(e, s, t); M.last = e; const c = Math.sqrt(M.c2()), T = OUT[0], rho = 1 / OUT[2], w = Math.sqrt(Math.max(0, sound2(rho, T))); const r = (c - w) / w; n++; sum += Math.abs(r);
    if (Math.abs(r) > Math.abs(worst)) { worst = r; wAt = `element ${e} T ${T.toFixed(3)} rho ${rho.toFixed(2)} sheet ${c.toFixed(1)} source ${w.toFixed(1)}`; }
    if (Math.abs(r) > 0.2) rows.push(`element ${e} (${S.phases[EA[e]]}, shape ${SH[e]}) s ${s} t ${t}: T ${T.toFixed(3)} K, ${rho.toFixed(2)} kg/m3, p ${(OUT[1] / 1e6).toFixed(3)} MPa: sheet ${c.toFixed(1)} m/s, source ${w.toFixed(1)}`); } }
console.log(`${n} places in steam and liquid: the sheet's sound speed against the source's: mean gap ${(100 * sum / n).toFixed(2)}%, worst ${(100 * worst).toFixed(1)}% (${wAt}); more than 20% off at ${rows.length}`);
const byT = {}; for (const r of rows) { const T = r.match(/T (\d+\.\d)/)[1]; byT[T] = (byT[T] || 0) + 1; } console.log(JSON.stringify(byT)); for (const r of rows.slice(0, 12)) console.log('  ' + r);
