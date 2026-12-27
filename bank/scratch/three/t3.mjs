// where the law falls on the made cluster: the state before the fall and the first steps of it, by parts
import { readFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';
const ice = JSON.parse(readFileSync(process.argv[2], 'utf8')), mod = T.moduleOf(), m = T.lone(mod), n = 4, e = T.cluster(m, n + 1), r = new Float64Array(9 * (n + 1));
ice.waters.forEach((w, j) => r.set(w, 9 * j));
const m2 = T.lone(mod), e2 = T.cluster(m2, 2), r2 = new Float64Array(18), m3 = T.lone(mod), e3 = T.cluster(m3, 3), r3 = new Float64Array(27);
const mq = T.lone(mod); const word = (w) => T.S.word(m, w) * m.E;
const parts = (r) => { const tot = e(r), nm = ['near', 'bend', 'far', 'charges'].map((w) => word(w).toFixed(1)); let p = 0, pl = []; for (let j = 1; j <= 4; j++) { r2.set(r.subarray(0, 9), 0); r2.set(r.subarray(9 * j, 9 * j + 9), 9); const x = e2(r2); p += x; pl.push(x.toFixed(1)); } let t3 = 0, tl = []; for (let j = 1; j <= 4; j++) for (let k = j + 1; k <= 4; k++) { r3.set(r.subarray(0, 9), 0); r3.set(r.subarray(9 * j, 9 * j + 9), 9); r3.set(r.subarray(9 * k, 9 * k + 9), 18); const x3 = e3(r3); r2.set(r.subarray(0, 9), 0); r2.set(r.subarray(9 * j, 9 * j + 9), 9); const a = e2(r2); r2.set(r.subarray(9 * k, 9 * k + 9), 9); const b = e2(r2); r2.set(r.subarray(9 * j, 9 * j + 9), 0); const c = e2(r2); const x = x3 - a - b - c; t3 += x; tl.push(x.toFixed(1)); } return `E ${tot.toFixed(1)} [near ${nm[0]} bend ${nm[1]} far ${nm[2]} charges ${nm[3]}] pairs with 0: ${pl.join(' ')} (sum ${p.toFixed(1)}); thirds with 0: ${tl.join(' ')} (sum ${t3.toFixed(1)})`; };
const dline = (r, i, j) => Math.hypot(r[3 * i] - r[3 * j], r[3 * i + 1] - r[3 * j + 1], r[3 * i + 2] - r[3 * j + 2]).toFixed(2);
console.log('start', parts(r));
const { c: c0, a: a0 } = T.rigidOf(m.body, ice.waters[0]), rnd = C.draws(3), kT = C.GAS * 300; let c = c0.slice(), a = a0.slice(), v = e(r), shown = 0;
for (let s = 0; s < 40000 && shown < 6; s++) { const cn = c.map((x) => x + 0.08 * (2 * rnd.u() - 1)); if (Math.hypot(...cn.map((x, k) => x - c0[k])) > 1) continue; const an = C.spun(a, [0, 1, 2].map(() => 0.1 * (2 * rnd.u() - 1))); T.put(m.body, cn, an, r, 0); const vn = e(r); if (vn <= v || rnd.u() < Math.exp(-(vn - v) / kT)) { if (vn < -125) { if (!shown) { T.put(m.body, c, a, r, 0); console.log('before the fall, step', s, parts(r), 'lines O0-H13', dline(r, 0, 13), 'H2-H7', dline(r, 2, 7), 'H1-H7', dline(r, 1, 7), 'O0-O6', dline(r, 0, 6), 'O0-O12', dline(r, 0, 12), 'off', Math.hypot(...c.map((x, k) => x - c0[k])).toFixed(2));
        // the line from before to after, in ten parts
        for (let q = 1; q <= 10; q++) { const cm = c.map((x, k) => x + (cn[k] - x) * q / 10); const dv = [0, 0, 0]; /* turn by parts: not a straight line, shown at the end alone */ if (q === 10) { T.put(m.body, cn, an, r, 0); console.log('after', parts(r), 'lines O0-H13', dline(r, 0, 13), 'H2-H7', dline(r, 2, 7), 'H1-H7', dline(r, 1, 7)); } } }
      shown++; }
    c = cn; a = an; v = vn; } }
