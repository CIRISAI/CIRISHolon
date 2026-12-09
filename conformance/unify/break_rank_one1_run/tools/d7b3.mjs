// Campaign 131, BREAK-RANK-ONE-1 line D7, B3's read (beside, deciding nothing): the all-orders G(h) (minus the least-squares slope
// of ln F over beats 64..512, br1_host.mjs's rate_fit, copied unchanged) of every untouched class (sigma_l(N) = 0: N = 256 class 1;
// N = 512 classes 1 and 2), at h = 2/512, from the lane's committed tables.
// usage: node d7b3.mjs <table> <name> <class>[,<class>]
import { readFileSync } from 'node:fs';
const T = 512;
function slope(y) {
  let sx = 0, sy = 0, sxx = 0, sxy = 0, m = 0;
  for (let t = 64; t <= 512; t++) { const x = t, v = y(t); sx += x; sy += v; sxx += x * x; sxy += x * v; m += 1; }
  return (m * sxy - sx * sy) / (m * sxx - sx * sx);
}
const G = (F) => -slope((t) => Math.log(F[t - 1]));
const fx = (w) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + w), true); return d.getFloat64(0, true); };
const [path, nm, cl] = process.argv.slice(2);
const tab = new Map();
for (const line of readFileSync(path, 'utf8').split('\n')) { if (!line) continue; const i = line.indexOf(' '); tab.set(line.slice(0, i), line.slice(i + 1).split(' ')); }
for (const l of cl.split(',').map(Number)) {
  let lo = Infinity, hi = -Infinity, amax = 0, m = 0;
  for (let mi = 0; tab.has(`${nm}|0|${mi}|${l}`); mi++) { const g = G(tab.get(`${nm}|0|${mi}|${l}`).slice(0, T).map(fx)); lo = Math.min(lo, g); hi = Math.max(hi, g); amax = Math.max(amax, Math.abs(g)); m++; }
  console.log(`${nm} class ${l}: G(h) at h = 2/512 over ${m} modes in [${lo.toExponential(3)}, ${hi.toExponential(3)}], largest |G(h)| ${amax.toExponential(3)}`);
}
