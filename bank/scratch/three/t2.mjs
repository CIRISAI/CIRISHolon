import { readFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';
const ice = JSON.parse(readFileSync(process.argv[2], 'utf8')), mod = T.moduleOf(), m = T.lone(mod), n = 4, e = T.cluster(m, n + 1), r = new Float64Array(9 * (n + 1));
ice.waters.forEach((w, j) => r.set(w, 9 * j));
const dmin = (r) => { let d = 9, at = ''; for (let i = 0; i < 15; i++) for (let j = 0; j < 15; j++) if (Math.floor(i / 3) < Math.floor(j / 3)) { const x = Math.hypot(r[3 * i] - r[3 * j], r[3 * i + 1] - r[3 * j + 1], r[3 * i + 2] - r[3 * j + 2]); if (x < d) { d = x; at = `${i}-${j}`; } } return `${d.toFixed(3)} (${at})`; };
console.log('start: E', e(r).toFixed(3), 'least line', dmin(r));
const m2 = T.lone(mod), e2 = T.cluster(m2, 2), r2 = new Float64Array(18); r2.set(ice.waters[0], 0);
for (let j = 1; j <= 4; j++) { r2.set(ice.waters[j], 9); console.log(' pair 0', j, e2(r2).toFixed(3)); }
for (let j = 1; j <= 4; j++) for (let k = j + 1; k <= 4; k++) { r2.set(ice.waters[j], 0); r2.set(ice.waters[k], 9); console.log(' pair', j, k, e2(r2).toFixed(3)); }
// a walk at 300 K, watching the law fall
const { c: c0, a: a0 } = T.rigidOf(m.body, ice.waters[0]), rnd = C.draws(3), kT = C.GAS * 300; let c = c0.slice(), a = a0.slice(), v = e(r), low = v;
for (let s = 0; s < 40000; s++) { const cn = c.map((x) => x + 0.08 * (2 * rnd.u() - 1)); if (Math.hypot(...cn.map((x, k) => x - c0[k])) > 1) continue; const an = C.spun(a, [0, 1, 2].map(() => 0.1 * (2 * rnd.u() - 1))); T.put(m.body, cn, an, r, 0); const vn = e(r); if (vn <= v || rnd.u() < Math.exp(-(vn - v) / kT)) { if (vn < low - 5) { low = vn; console.log(s, 'E', vn.toFixed(2), 'least line', dmin(r), 'off', Math.hypot(...cn.map((x, k) => x - c0[k])).toFixed(2)); } c = cn; a = an; v = vn; if (v < -1e4) break; } }
