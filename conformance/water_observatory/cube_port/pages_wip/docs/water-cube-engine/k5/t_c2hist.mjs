// Scratch: the sheet's sound speed (its own slopes) against the source's, by band of temperature, steam and liquid.
import { readFileSync } from 'node:fs';
import { pack, Phases } from './phases_model.mjs';
import { sound2 } from './iapws95.mjs';
const S = JSON.parse(readFileSync(process.argv[2] || 'sheet5.json', 'utf8')); const M = new Phases(); M.boot(pack(S)); const { ne, EK, EA, SH, OUT } = M;
const bands = [200, 273.16, 373, 473, 573, 600, 620, 630, 640, 643, 645, 647.096, 650, 660, 700, 801], H = {};
for (let e = 0; e < ne; e++) { if (EK[e] !== 0 || EA[e] > 1 || SH[e] === 3) continue;
  for (const s of [0.1, 0.5, 0.9]) for (const t of [0.1, 0.5, 0.9]) { M.fill(e, s, t); M.last = e; const c = Math.sqrt(M.c2()), T = OUT[0], rho = 1 / OUT[2], w = Math.sqrt(Math.max(0, sound2(rho, T))), r = Math.abs(c - w) / w;
    let b = 0; while (T >= bands[b + 1]) b++; const key = (EA[e] === 0 ? 'steam ' : 'liquid ') + String(bands[b]).padStart(7) + '..' + String(bands[b + 1]).padEnd(7); const o = H[key] || (H[key] = [0, 0, 0, 0, 0, 0]);
    o[0]++; o[1] += r; if (r > o[2]) o[2] = r; if (r > 0.02) o[3]++; if (r > 0.05) o[4]++; if (r > 0.2) o[5]++; } }
for (const k of Object.keys(H).sort()) { const o = H[k]; console.log(`${k} ${String(o[0]).padStart(6)} places  mean ${(100 * o[1] / o[0]).toFixed(2).padStart(6)}%  worst ${(100 * o[2]).toFixed(1).padStart(6)}%  over 2%: ${String(o[3]).padStart(5)}  over 5%: ${String(o[4]).padStart(5)}  over 20%: ${String(o[5]).padStart(4)}`); }
