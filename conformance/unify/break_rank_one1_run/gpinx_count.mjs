// BREAK-RANK-ONE-1, G-PIN's plant (carrier X) as a count: the same fits as br1_host.mjs gpinx (rate_fit's slope of ln F over
// t = 64 .. 512, a(h) = (4 G(h/2) - G(h)) / h), read from the same lane table, with the non-finite fits counted beside the range of
// the finite ones. br1_host.mjs is bound by digest (amendment 1) and is not edited; this reader decides nothing new: a fit that is
// not a number fails AS1 (iii)'s comparison (Gamma > z_R, |a| <= z_R, |a| <= z_R) because every comparison with NaN is false.
// usage: node gpinx_count.mjs <pinx.tab>
import { readFileSync } from 'node:fs';
const L = 12, n = 4 * L, eps = 2 ** -52, H = 2 / 512, T = 512, zR = (5 * n * eps) / H;
function slope(y) { let sx = 0, sy = 0, sxx = 0, sxy = 0, m = 0; for (let t = 64; t <= 512; t++) { const x = t, v = y(t); sx += x; sy += v; sxx += x * x; sxy += x * v; m += 1; } return (m * sxy - sx * sy) / (m * sxx - sx * sx); }
const G = (F) => -slope((t) => Math.log(F[t - 1]));
const fx = (w) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + w), true); return d.getFloat64(0, true); };
const lane = new Map();
for (const line of readFileSync(process.argv[2], 'utf8').split('\n')) { if (!line) continue; const i = line.indexOf(' '); lane.set(line.slice(0, i), line.slice(i + 1).split(' ')); }
let modes = 0, fail = 0, nonfin = [0, 0, 0], nonpos = [0, 0, 0], fin = [[Infinity, 0], [Infinity, 0], [Infinity, 0]], failNan = 0, failFinite = 0;
for (let mi = 0; mi < 1296; mi++) {
  if (!lane.has(`X_AS1|0|${mi}|0`)) continue;
  modes++;
  const a = [0, 1, 2].map((l) => {
    const F0 = lane.get(`X_AS1|0|${mi}|${l}`).slice(0, T).map(fx), F1 = lane.get(`X_AS1|1|${mi}|${l}`).slice(0, T).map(fx);
    if ([...F0, ...F1].some((x) => !(x > 0))) nonpos[l]++;
    return (4 * G(F1) - G(F0)) / H;
  });
  a.forEach((x, l) => { if (!Number.isFinite(x)) nonfin[l]++; else { fin[l][0] = Math.min(fin[l][0], Math.abs(x)); fin[l][1] = Math.max(fin[l][1], Math.abs(x)); } });
  const ok = a[0] > zR && Math.abs(a[1]) <= zR && Math.abs(a[2]) <= zR;
  if (!ok) { fail++; if (a.some((x) => !Number.isFinite(x))) failNan++; else failFinite++; }
}
console.log(`G-PIN plant (carrier X), counted: ${fail} of ${modes} modes fail; ${failNan} with a fit that is not a number, ${failFinite} on finite fits`);
for (let l = 0; l < 3; l++) console.log(`  class ${l}: non-finite fits ${nonfin[l]} of ${modes} (series with a fidelity <= 0: ${nonpos[l]}); finite |a(h)| from ${fin[l][0] === Infinity ? '-' : fin[l][0].toExponential(3)} to ${fin[l][1].toExponential(3)}; z_R ${zR.toExponential(3)}`);
