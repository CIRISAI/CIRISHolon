// Scratch: the sheet's temperature at each steam and liquid element's middle against IAPWS-95 (this folder's own code)
// solved for the temperature at the same volume and energy: Newton on T at the fixed density.
import { readFileSync } from 'node:fs';
import { pack, Phases } from './phases_model.mjs';
import { state } from './iapws95.mjs';
const S = JSON.parse(readFileSync(process.argv[2] || 'sheet5.json', 'utf8')); const M = new Phases(); M.boot(pack(S)); const { ne, EN, EK, EA, SH, NT, OUT } = M;
const TB0 = 646.85, TB1 = 647.096; let n = 0, bad = 0; const W = { out: [0, '', 0, 0], band: [0, '', 0, 0] };
for (let e = 0; e < ne; e++) { if (EK[e] !== 0 || EA[e] > 1) continue; M.fill(e, 0.5, 0.5); const Ts = OUT[0], v = OUT[2], u = OUT[11], rho = 1 / v; let T = Ts, ok = false;
  for (let i = 0; i < 50; i++) { const f = state(rho, T).u - u, d = (state(rho, T + 1e-3).u - state(rho, T - 1e-3).u) / 2e-3; if (!(d > 0)) break; const Tn = T - f / d; if (Math.abs(Tn - T) < 1e-10) { T = Tn; ok = true; break; } T = Tn; }
  if (!ok) { bad++; continue; } n++;
  let tl = NT[EN[4 * e]], th = tl; for (let j = 1; j < 4; j++) { const x = NT[EN[4 * e + j]]; if (x < tl) tl = x; if (x > th) th = x; }
  const o = (tl >= TB0 && th <= TB1) ? W.band : W.out, g = Ts - T; o[2]++; o[3] += Math.abs(g); if (Math.abs(g) > Math.abs(o[0])) { o[0] = g; o[1] = `element ${e} (${EA[e] ? 'liquid' : 'steam'}, shape ${SH[e]}): sheet ${Ts.toFixed(4)} K, source ${T.toFixed(4)} K, rho ${rho.toPrecision(5)}`; } }
console.log(`${n} middles of steam and liquid elements (${bad} with no root):`);
console.log(`  outside the band ${TB0} to ${TB1} K: ${W.out[2]} elements, mean ${(W.out[3] / W.out[2]).toFixed(4)} K, worst ${W.out[0].toFixed(4)} K at ${W.out[1]}`);
console.log(`  inside it: ${W.band[2]} elements, mean ${(W.band[3] / W.band[2]).toFixed(4)} K, worst ${W.band[0].toFixed(4)} K at ${W.band[1]}`);
