// s6_quanta.mjs -- scratch read 6: the quanta. For kept stacks as they leave: how far the sums formed in
// binary64, left to right, stand from the same sums formed exactly (whole-number arithmetic on each
// double's own value); and for drawn stacks: how far the drawn members' sums stand from the totals' quanta.
import { fresh, begin, look, frames, frame, away, place, bankRecords, genColumns, colOf, MASS, ACCEL, siteV } from './lib.mjs';
import { keyOf, totals, drawVelocities, columnAt, QP, QK } from './draw.mjs';

// a double as a whole number times 2^-1200
const buf = new DataView(new ArrayBuffer(8));
const SH = 1200n;
function exact(x) {
  if (x === 0) return 0n;
  buf.setFloat64(0, x); const hi = buf.getUint32(0), lo = buf.getUint32(4);
  const sign = hi >>> 31 ? -1n : 1n, e = (hi >>> 20) & 0x7ff;
  let m = (BigInt(hi & 0xfffff) << 32n) | BigInt(lo);
  let ex; if (e === 0) ex = -1074; else { m |= 1n << 52n; ex = e - 1075; }
  return sign * (m << (SH + BigInt(ex)));
}
const toNum = (big, shifts) => { const neg = big < 0n; let a = neg ? -big : big; const s = SH * BigInt(shifts); const top = a >> (s - 80n); return (neg ? -1 : 1) * Number(top) / 2 ** 80; };
const R = { n: 0, dP: 0, dK: 0, sumAbsP: 0, K: 0, offP: 0, offK: 0, draws: 0, nmax: 0 };
const RULE = { rem: 'least', ins: 'min', dmin: 2.5 };
for (const [a, b] of [[0, 0], [1, 1], [2, 0], [0, 2]]) for (const off of [[512, 512], [128, 896], [896, 128]]) {
  const home = [4n + BigInt(a), 4n + BigInt(b), 0n];
  const s = begin(fresh(), home); const G = genColumns(s);
  look(s, off[0], off[1]); frames(s, 24); away(s); frame(s); place(s, [home[0] + 9000n, home[1], home[2]]);
  for (const rec of bankRecords(s)) {
    // the members' sums: binary64, left to right, and exact
    const P = [0.0, 0.0, 0.0], Px = [0n, 0n, 0n]; let K = 0.0, Kx = 0n, sa = 0.0;
    for (const row of rec.rows) for (let k = 0; k < 3; k++) {
      const w = siteV(row, k);
      for (let c = 0; c < 3; c++) { P[c] = P[c] + (MASS[k] * w[c]); Px[c] += exact(MASS[k]) * exact(w[c]); sa += Math.abs(MASS[k] * w[c]); }
      K = K + (((0.5 * MASS[k]) * ((w[0] * w[0] + w[1] * w[1]) + w[2] * w[2])) / ACCEL);
      Kx += exact(0.5) * exact(MASS[k]) * (exact(w[0]) * exact(w[0]) + exact(w[1]) * exact(w[1]) + exact(w[2]) * exact(w[2]));
    }
    for (let c = 0; c < 3; c++) R.dP = Math.max(R.dP, Math.abs(P[c] - toNum(Px[c], 2)));
    R.dK = Math.max(R.dK, Math.abs(K - toNum(Kx, 4) / 100.0));
    R.sumAbsP = Math.max(R.sumAbsP, sa); R.K = Math.max(R.K, K); R.n++; R.nmax = Math.max(R.nmax, rec.n);
    // a draw to the kept totals, and how far its sums stand from the quanta
    const t = totals(rec.rows), c = colOf(rec.X, rec.Y);
    if (Math.abs(rec.n - G.count[c]) > 4) continue;
    for (let seed = 1; seed <= 4; seed++) {
      const rows = columnAt(s, c, rec.n, RULE, 0n).rows, res = drawVelocities(rows, keyOf(seed, rec.X, rec.Y, rec.Z, 1), t.P, t.K);
      if (!res.ok) throw new Error('the totals are not met');
      R.offP = Math.max(R.offP, ...res.offP.map(Math.abs)); R.offK = Math.max(R.offK, Math.abs(res.offK)); R.draws++;
    }
  }
}
const u = 2 ** -53;
console.log(`${R.n} kept stacks of at most ${R.nmax} molecules: the binary64 sum stands from the exact one by at most ${R.dP.toExponential(3)} amu A/ps (momentum) and ${R.dK.toExponential(3)} kJ/mol (kinetic energy)`);
console.log(`largest sum of |m v| over a stack's sites ${R.sumAbsP.toFixed(1)} amu A/ps; largest kinetic energy ${R.K.toFixed(2)} kJ/mol`);
console.log(`a bound: (3 n + 1) u times the sum of |terms|, n = 32, u = 2^-53: momentum ${((97) * u * R.sumAbsP * 32 / R.nmax).toExponential(3)}, kinetic ${((97 + 6) * u * R.K * 32 / R.nmax).toExponential(3)}`);
console.log(`${R.draws} draws: the drawn members' sums stand from the totals' quanta by at most ${R.offP.toExponential(3)} amu A/ps and ${R.offK.toExponential(3)} kJ/mol; half a quantum is ${(QP / 2).toExponential(3)} and ${(QK / 2).toExponential(3)}`);
process.exit(0);
