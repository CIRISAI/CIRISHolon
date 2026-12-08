// Campaign 131, BREAK-RANK-ONE-1, line D8's read (a second read, B8), on the lane's table of the host's D8 schedule (read A at
// plane A, read B at plane A + 2 cells, then walk; h = 2/512, h/2, h/4; 512 beats). br1_host.mjs holds no D8 read; this file
// is it, with br1_host.mjs's own fit (rate_fit over beats 64..512), bars and constants copied unchanged.
// Reads, every mode: a_0, a_1, a_2 (a(h) = (4 G(h/2) - G(h)) / h), A_0, A_1 (A = (4 a(h/2) - a(h)) / 3), r_0, r_1 (r = |a(h) - A|);
// class 2: the all-orders G(h), b_2 = 2 (G(h) - 2 G(h/2)) / h^2 (the h^2 coefficient of G = a h + b h^2 + O(h^3), from h and
// h/2, truncation (3/2) c_3 h; G(0) = 0, no read; rounding bar z_b = 6 n eps / h^2) and 1 - F_2(512) at h
// (B3's read, beside, deciding nothing); the leakage lambda_{l l'} (D-MIXES).
// Branches, first that applies: D-MIXES; D8-THIRD-MOVES (|a_2| > z_R at any mode); D8-TWO-UNEQUAL (|a_0 - a_1| > 2 z_R at some
// mode); D8-TWO-EQUAL (at every mode A_0 and A_1 meet the dose bar at ell: |A_l - ell| <= r_l + 3 z_R); D8-OTHER.
// usage: node d8read.mjs <lane table> [<name>]      (name: the schedule's key, default D8)
import { readFileSync } from 'node:fs';

const L = 12, f = 1 / (2 * L), ell = 3 * f * (1 - f), n = 4 * L, eps = 2 ** -52, H = 2 / 512, T = 512;
const zR = (5 * n * eps) / H, zW = n * eps * T;
// b_2's rounding bar (amendment 3): G carries at most n eps, so 2 (G(h) - 2 G(h/2)) / h^2 at most 2 (1 + 2) n eps / h^2
const zB = (6 * n * eps) / (H * H);
function slope(y) {
  let sx = 0, sy = 0, sxx = 0, sxy = 0, m = 0;
  for (let t = 64; t <= 512; t++) { const x = t, v = y(t); sx += x; sy += v; sxx += x * x; sxy += x * v; m += 1; }
  return (m * sxy - sx * sy) / (m * sxx - sx * sx);
}
const G = (F) => -slope((t) => Math.log(F[t - 1]));
const fx = (w) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + w), true); return d.getFloat64(0, true); };
const e = (x, p = 6) => x.toExponential(p);
const tab = new Map();
for (const line of readFileSync(process.argv[2], 'utf8').split('\n')) { if (!line) continue; const i = line.indexOf(' '); tab.set(line.slice(0, i), line.slice(i + 1).split(' ')); }
const nm = process.argv[3] || 'D8';
console.log(`== ${nm}: V-C L = 12, place 0; read A (C3's plane, class 0), read B (plane A + 2 cells, class 1), then walk; h = 2/512, h/2, h/4; 512 beats, fit 64..512`);
console.log(`ell ${e(ell, 7)}; z_R ${e(zR, 4)}, z_W ${e(zW, 4)}; equality bar 2 z_R ${e(2 * zR, 4)}`);
let modes = 0, mix = 0, lamMax = 0, third = 0, a2max = 0, uneq = 0, dmax = 0, dose = 0;
const rng = () => ({ lo: Infinity, hi: -Infinity, add(x) { this.lo = Math.min(this.lo, x); this.hi = Math.max(this.hi, x); } });
const R = { a: [rng(), rng(), rng()], A: [rng(), rng()], r: [rng(), rng()], G2: rng(), b2: rng(), L2: rng(), margin: [Infinity, Infinity] };
const firsts = [];
for (let mi = 0; tab.has(`${nm}|0|${mi}|0`); mi++) {
  modes++;
  const a = [], A = [], r = [];
  for (let l = 0; l < 3; l++) {
    const s = [0, 1, 2].map((hi) => tab.get(`${nm}|${hi}|${mi}|${l}`));
    const Gs = s.map((x) => G(x.slice(0, T).map(fx)));
    const aH = (4 * Gs[1] - Gs[0]) / H, aH2 = (4 * Gs[2] - Gs[1]) / (H / 2), Ax = (4 * aH2 - aH) / 3;
    a.push(aH); A.push(Ax); r.push(Math.abs(aH - Ax));
    R.a[l].add(aH);
    const fin = s[0].slice(T).map(fx);
    for (let l2 = 0; l2 < 3; l2++) if (l2 !== l) { lamMax = Math.max(lamMax, fin[l2]); if (fin[l2] > zW) mix++; }
    if (l === 2) { R.G2.add(Gs[0]); R.b2.add((2 * (Gs[0] - 2 * Gs[1])) / (H * H)); R.L2.add(1 - fx(s[0][T - 1])); }
  }
  for (let l = 0; l < 2; l++) { R.A[l].add(A[l]); R.r[l].add(r[l]); const dev = Math.abs(A[l] - ell), bar = r[l] + 3 * zR; R.margin[l] = Math.min(R.margin[l], bar - dev); if (dev <= bar) dose++; else if (firsts.length < 5) firsts.push(`mode ${mi} class ${l}: |A - ell| ${e(dev, 3)} > ${e(bar, 3)}`); }
  if (Math.abs(a[2]) > zR) third++;
  a2max = Math.max(a2max, Math.abs(a[2]));
  const d = Math.abs(a[0] - a[1]); dmax = Math.max(dmax, d); if (d > 2 * zR) uneq++;
}
for (let l = 0; l < 3; l++) console.log(`a_${l} in [${e(R.a[l].lo)}, ${e(R.a[l].hi)}]`);
for (let l = 0; l < 2; l++) console.log(`A_${l} in [${e(R.A[l].lo, 7)}, ${e(R.A[l].hi, 7)}] against ell ${e(ell, 7)}; r_${l} in [${e(R.r[l].lo, 3)}, ${e(R.r[l].hi, 3)}]; smallest margin (r + 3 z_R) - |A - ell| ${e(R.margin[l], 3)}`);
console.log(`|a_0 - a_1| up to ${e(dmax, 3)} (2 z_R ${e(2 * zR, 3)}), over at ${uneq} modes; |a_2| up to ${e(a2max, 3)} (z_R ${e(zR, 3)}), over at ${third} modes`);
console.log(`B3's read, beside (class 2, deciding nothing): G(h) in [${e(R.G2.lo, 3)}, ${e(R.G2.hi, 3)}]; b_2 in [${e(R.b2.lo, 3)}, ${e(R.b2.hi, 3)}] (z_b ${e(zB, 3)}, largest |b_2| / z_b ${e(Math.max(Math.abs(R.b2.lo), Math.abs(R.b2.hi)) / zB, 3)}); 1 - F_2(512) in [${e(R.L2.lo, 3)}, ${e(R.L2.hi, 3)}]`);
console.log(`modes ${modes}; leakage: largest lambda_{l l'} ${e(lamMax, 3)} (z_W ${e(zW, 3)}), ${mix} above; dose bar met on ${dose} of ${2 * modes} (mode, class) pairs${firsts.length ? ' (first misses: ' + firsts.join('; ') + ')' : ''}`);
const branch = mix > 0 ? 'D-MIXES' : third > 0 ? 'D8-THIRD-MOVES' : uneq > 0 ? 'D8-TWO-UNEQUAL' : dose === 2 * modes && modes === 1296 ? 'D8-TWO-EQUAL' : 'D8-OTHER';
console.log(`BRANCH ${nm}: ${branch}`);
