// Is the pool at rest flat? Prints the spread of the surface layer's fill and of the speeds after some seconds.
import { Cube } from '../cube_ctl.mjs';
const n = 15, C = new Cube(n, { faces: 'all' }), F = C.F, SZ = n * n;
C.set({ tempK: 300, pressAtm: 1, faces: 'all', gravG: 1 });
const keys = Object.keys(F).filter((k) => F[k] && F[k].length !== undefined && typeof F[k] !== 'string'); console.log('arrays:', keys.join(' '));
const probe = () => { for (let k = n - 1; k >= 0; k--) { let lo = 1e9, hi = -1e9, w = 0; for (let q = 0; q < SZ; q++) { const c = k * SZ + q; if (F.ST[c] === 0) continue; const f = F.PHI[c]; if (f < lo) lo = f; if (f > hi) hi = f; w++; } if (w) { console.log(`t ${F.time.toFixed(1)} top wet layer ${k}: cells ${w}, PHI ${lo.toFixed(9)} .. ${hi.toFixed(9)}  spread ${(hi - lo).toExponential(2)}`); break; } }
  let vmax = 0; for (const nm of ['U', 'VV', 'W', 'MX', 'MY', 'MZ', 'PX', 'PY', 'PZ']) if (F[nm]) { let m = 0; for (const x of F[nm]) if (Math.abs(x) > m) m = Math.abs(x); console.log(`   max |${nm}| ${m.toExponential(3)}`); } };
probe(); for (const t of [6, 46]) { while (F.time < t) C.tick(); probe(); }
