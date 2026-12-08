// Campaign 131, BREAK-RANK-ONE-1 amendment 3: synthetic tables for d8read.mjs's plants (never a D8 table). Each table has the
// lane's key form '<name>|<hi>|<mode>|<l>' and answer form (512 per-beat fidelities, then the three final fidelities), with
// F_l(t) = exp(-G_l(h) t), G_l(h) = a_l h + b_l h^2, at h = 2/512, h/2, h/4, for 1,296 modes; leakage zero.
// usage: node d8plant.mjs <control|third|unequal> <out>
//   control: a_0 = a_1 = ell, a_2 = 0 (must read D8-TWO-EQUAL)
//   third:   as control, a_2 = 100 z_R (must read D8-THIRD-MOVES)
//   unequal: as control, a_1 = ell + 100 z_R (must read D8-TWO-UNEQUAL)
import { writeFileSync } from 'node:fs';

const L = 12, f = 1 / (2 * L), ell = 3 * f * (1 - f), n = 4 * L, eps = 2 ** -52, H = 2 / 512, T = 512;
const zR = (5 * n * eps) / H;
const [kind, out] = process.argv.slice(2);
const a = { control: [ell, ell, 0], third: [ell, ell, 100 * zR], unequal: [ell, ell + 100 * zR, 0] }[kind];
if (!a) { console.log('kind?'); process.exit(2); }
const hx = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true).toString(16); };
const lines = [];
for (let hi = 0; hi < 3; hi++) {
  const h = H / 2 ** hi;
  for (let mi = 0; mi < 1296; mi++) for (let l = 0; l < 3; l++) {
    const G = a[l] * h;
    const F = Array.from({ length: T }, (_, t) => Math.exp(-G * (t + 1)));
    const fin = [0, 1, 2].map((j) => (j === l ? F[T - 1] : 0));
    lines.push(`D8|${hi}|${mi}|${l} ${[...F, ...fin].map(hx).join(' ')}`);
  }
}
writeFileSync(out, lines.join('\n') + '\n');
console.log(`d8plant ${kind}: a = ${a.map((x) => x.toExponential(6)).join(', ')}; ${lines.length} rows`);
