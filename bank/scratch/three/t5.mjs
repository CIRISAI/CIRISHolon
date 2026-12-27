import { readFileSync } from 'node:fs';
import * as T from './lib.mjs';
import * as C from './core.mjs';
const n = 4, kT = C.GAS * 300, cosT = Math.cos(60 * Math.PI / 180), HOLD = 1;
const ice = JSON.parse(readFileSync('fake.json', 'utf8')), mod = T.moduleOf(), m = T.lone(mod), e = T.cluster(m, n + 1), r = new Float64Array(9 * (n + 1));
ice.waters.slice(0, n + 1).forEach((w, j) => r.set(w, 9 * j));
const { c: c0, a: a0 } = T.rigidOf(m.body, ice.waters[0]), rnd = C.draws(11);
const cosOf = (a) => (a[0] * a0[0] + a[1] * a0[1] + a[2] * a0[2] + a[3] * a0[3] + a[4] * a0[4] + a[5] * a0[5] + a[6] * a0[6] + a[7] * a0[7] + a[8] * a0[8] - 1) / 2;
let c = c0.slice(), a = a0.slice(), v = e(r), shown = 0; const v0 = v, trail = [];
for (let s = 0; s < 60000 && shown < 1; s++) {
  const cn = c.map((x) => x + 0.07 * (2 * rnd.u() - 1)); if (Math.hypot(...cn.map((x, k) => x - c0[k])) > HOLD) continue;
  const an = C.spun(a, [0, 1, 2].map(() => 0.09 * (2 * rnd.u() - 1))); if (cosOf(an) < cosT) continue;
  T.put(m.body, cn, an, r, 0); const vn = e(r);
  if (vn <= v || rnd.u() < Math.exp(-(vn - v) / kT)) { trail.push([s, (v - v0).toFixed(1), (vn - v0).toFixed(1), (Math.acos(Math.min(1, cosOf(an))) * 180 / Math.PI).toFixed(0)]); c = cn; a = an; v = vn; if (s % 250 === 0) process.stdout.write(`${(v - v0).toFixed(0)}@${(Math.acos(Math.min(1, cosOf(a))) * 180 / Math.PI).toFixed(0)} `); if (v - v0 > 60) { console.log('reached', (v - v0).toFixed(1), 'at step', s, '; the last steps taken [step, from, to, angle]:', trail.slice(-25).map((x) => x.join(' ')).join(' | ')); shown++; } }
}
console.log('end', v - v0);
