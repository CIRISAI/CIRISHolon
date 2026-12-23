// Scratch: after the triple-point seed, where the ice and the vapour sit, layer by layer.
// FACES=all (or top, floor, wall, none) runs this on the cube's faces; without it the heat is the bath's, the rule this file's logs were read on.
import { Cube } from './cube_ctl.mjs'; import { EMPTY, UNDER, FULL } from './flow3.mjs';
const n = 15, C = new Cube(n, { faces: process.env.FACES || 'bath' }), F = C.F; C.set({ tempK: 273.16, pressAtm: 0.006 }); C.advance(70); C.seed(0.5, 0.5);
for (const t of [10, 40, 80]) { C.advance(70 + t - F.time); console.log(`+${t} s after the seed`);
  for (let k = n - 1; k >= 0; k--) { let ni = 0, nv = 0, mi = 0, st = [0, 0, 0], dmin = 9, tmin = 999; for (let q = 0; q < n * n; q++) { const c = k * n * n + q; st[F.ST[c]]++; if (F.ST[c] === EMPTY) continue; if (F.XI[c] > 0.01) { ni++; mi += F.M[c] * F.XI[c]; } const d = F.FL[c] + F.FI[c]; if (d < dmin) dmin = d; if (F.FV[c] > 0.02 && d > 0.2) nv++; if (F.T[c] < tmin) tmin = F.T[c]; }
    console.log(`  k${String(k).padStart(2)} E/U/F ${st.join('/').padEnd(11)} cells with ice ${String(ni).padStart(3)} (${(mi / 1e9).toFixed(2)} Mt)  dense cells with vapour ${String(nv).padStart(3)}  least dense share ${dmin === 9 ? '-' : dmin.toFixed(3)}  coldest ${tmin === 999 ? '-' : tmin.toFixed(3)}`); } }
