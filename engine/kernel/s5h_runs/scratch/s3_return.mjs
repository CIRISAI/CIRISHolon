// s3_return.mjs -- scratch read 3: what the refined window does after a drawn return.
// A member: a focus stack and a look offset. Its history: a look of F1 frames, away, one frame, a far placement
// (the touched stacks are in the bank), and the placement back. Arms differ in what the bank's records hold
// when the window comes back:
//   kept      the bank's rows as they left (the fold as built)
//   kept2     the same member with a history 24 frames longer (a second kept-member ensemble: the floor)
//   vel       the kept positions with velocities drawn to the kept totals (a control: positions are not carried)
//   gcount    the record's column at the record's count, velocities drawn (a control: the count is not met)
//   rules     the record's column at the kept count by a count rule, velocities drawn to the kept totals
// After the return: the same look, F2 frames, and the readings of the fine molecules.
import { fresh, begin, look, frames, frame, away, place, bankRecords, genColumns, colOf, writeRow, seti, i32, f64, MOL5, R5, V5, MASS, ACCEL, KB, OH, i64, WALK5 } from './lib.mjs';
import { keyOf, totals, drawVelocities, columnAt, QK } from './draw.mjs';

const F1 = Number(process.env.F1 ?? 24), F2 = Number(process.env.F2 ?? 24), SEEDS = Number(process.env.SEEDS ?? 1);
const OFFS = [[512, 512], [128, 896], [896, 128], [256, 256]];
const CZ_SHIFT = Number(process.env.CZ_SHIFT ?? 0);   // the frame's centre in z, from the record's mean oxygen
const RULES = {
  surface: { rem: 'least', ins: 'min', dmin: 2.5 },
  cavity: { rem: 'seed', ins: 'cavity', ztop: 6.0 },
  target: { rem: 'target', estar: -35.0, ins: 'min', dmin: 2.5 },
  seedmin: { rem: 'seed', ins: 'min', dmin: 2.5 },
  leastcav: { rem: 'least', ins: 'cavity', ztop: 6.0 },
};
const ARMS = (process.env.ARMS ?? 'kept,kept2,vel,gcount,surface,cavity,target').split(',');

const rr = (x) => { const t = Math.trunc(x), fr = x - t; return Math.abs(fr) >= 0.5 ? t + Math.sign(x) : t; };
function fineSet(s) { const out = []; for (let m = 0; m < s.X.m_n(); m++) if (i32(s, MOL5 + 32 * m) === 0) out.push(m); return out; }
function tFine(s, F) {
  let K = 0.0;
  for (const m of F) for (let k = 0; k < 3; k++) { const p = V5 + 72 * m + 24 * k; const vx = f64(s, p), vy = f64(s, p + 8), vz = f64(s, p + 16); K += ((0.5 * MASS[k]) * (vx * vx + vy * vy + vz * vz)) / ACCEL; }
  return F.length ? (2.0 * K) / ((KB * 6.0) * F.length) : 0.0;
}
function structure(s, F, acc) {
  const n = s.X.m_n(), side = s.side, r = (si, c) => f64(s, R5 + 24 * si + 8 * c);
  for (const i of F) {
    acc.donors++;
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const dd = [r(3 * i, 0) - r(3 * j, 0), r(3 * i, 1) - r(3 * j, 1), r(3 * i, 2) - r(3 * j, 2)];
      dd[0] -= side * rr(dd[0] / side); dd[1] -= side * rr(dd[1] / side);
      const d2 = dd[0] * dd[0] + dd[1] * dd[1] + dd[2] * dd[2];
      if (d2 >= 16.0) continue;
      const d1 = Math.sqrt(d2);
      acc.hist[Math.trunc(d1 / 0.05)]++;
      if (d1 < 3.3) { acc.shell++; acc.shellR += d1; }
      if (d1 < acc.closest) acc.closest = d1;
      for (let h = 1; h < 3; h++) {
        const v = [r(3 * j, 0) - r(3 * i + h, 0), r(3 * j, 1) - r(3 * i + h, 1), r(3 * j, 2) - r(3 * i + h, 2)];
        v[0] -= side * rr(v[0] / side); v[1] -= side * rr(v[1] / side);
        const rv = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        const b = [r(3 * i, 0) - r(3 * i + h, 0), r(3 * i, 1) - r(3 * i + h, 1), r(3 * i, 2) - r(3 * i + h, 2)];
        const cos = (v[0] * b[0] + v[1] * b[1] + v[2] * b[2]) / (rv * OH);
        if (rv < 2.4 && cos < -0.766) acc.hb++;
      }
    }
  }
}

function member(home, off, arm, seed) {
  const far = [home[0] + 9000n, home[1], home[2]];
  const s = begin(fresh(), home);
  s.cz = s.cz + CZ_SHIFT;
  const G = genColumns(s), genCloses = i64(s, WALK5 + 24);
  look(s, off[0], off[1]); frames(s, arm === 'kept2' ? F1 + 24 : F1); away(s); frame(s);
  place(s, far);
  const bank = bankRecords(s);
  const info = { stacks: bank.length, moved: 0, dU: 0.0, bad: 0 };
  for (const rec of bank) info.moved += Math.abs(rec.n - G.count[colOf(rec.X, rec.Y)]);
  if (arm !== 'kept' && arm !== 'kept2') {
    for (const rec of bank) {
      const c = colOf(rec.X, rec.Y), g = G.count[c], t = totals(rec.rows), key = keyOf(seed, rec.X, rec.Y, rec.Z, 1);
      let rows;
      if (arm === 'vel') rows = rec.rows;
      else if (arm === 'gcount') rows = columnAt(s, c, g, null, key).rows;
      else { const r = columnAt(s, c, rec.n, RULES[arm], key); rows = r.rows; for (const e of r.insertedE) info.dU += e; for (const e of r.removedE) info.dU -= e; }
      // the kinetic total follows the count where the count is not met (gcount): the same energy a molecule
      const Kint = rows.length === rec.n ? t.K : Math.round((t.raw.K * rows.length / rec.n) / QK);
      const res = drawVelocities(rows, key, t.P, Kint);
      if (!res.ok) info.bad++;
      seti(s, rec.p + 24, rows.length);
      rows.forEach((row, k) => {
        const dw = row.q >= 0 || arm === 'vel' ? (arm === 'vel' ? row.dwell : row.dwell + Number(rec.closes - genCloses)) : 1;
        writeRow(s, rec.p + 48 + 320 * k, { ...row, coarse: 1, cprev: 1, ins: 0, afine: 0, next: 0, dwell: dw });
      });
    }
  }
  place(s, home);
  look(s, off[0], off[1]);
  const T = [], NF = [], acc = { hist: new Array(80).fill(0), donors: 0, shell: 0, shellR: 0.0, hb: 0, closest: Infinity };
  for (let f = 1; f <= F2; f++) {
    frame(s);
    const F = fineSet(s);
    T.push(tFine(s, F)); NF.push(F.length);
    if (f % 4 === 0) structure(s, F, acc);
  }
  return { T, NF, acc, info, refusals: s.X.m_refusals() };
}

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / Math.max(1, a.length - 1)); };
const members = [];
for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (const off of OFFS) members.push({ home: [4n + BigInt(a), 4n + BigInt(b), 0n], off });
const NM = Number(process.env.MEMBERS ?? members.length);
const out = {};
console.log(`${NM} members, a history of ${F1} frames, ${F2} frames read after the return, ${SEEDS} seeds a drawn arm, the frame's centre ${CZ_SHIFT} A from the record's mean oxygen in z`);
for (const arm of ARMS) {
  out[arm] = [];
  const t0 = Date.now();
  for (let i = 0; i < NM; i++) {
    const mb = members[i];
    for (let sdx = 0; sdx < (arm.startsWith('kept') ? 1 : SEEDS); sdx++) {
      const r = member(mb.home, mb.off, arm, 1 + sdx);
      const pk = r.acc.hist.indexOf(Math.max(...r.acc.hist.slice(48, 70)), 48) * 0.05 + 0.025;
      out[arm].push({ i, Tall: mean(r.T), Tfirst: mean(r.T.slice(0, 8)), Tlast: mean(r.T.slice(-8)), Tmax: Math.max(...r.T), nf: mean(r.NF), hb: r.acc.hb / r.acc.donors, shell: r.acc.shell / r.acc.donors, shellR: r.acc.shellR / r.acc.shell, peak: pk, closest: r.acc.closest, ...r.info, refusals: r.refusals });
    }
  }
  const L = out[arm];
  const col = (k) => L.map((x) => x[k]);
  console.log(`${arm.padEnd(8)} ${L.length} runs: T over ${F2} frames ${mean(col('Tall')).toFixed(2)} K (sd ${sd(col('Tall')).toFixed(2)}), first 8 ${mean(col('Tfirst')).toFixed(2)}, last 8 ${mean(col('Tlast')).toFixed(2)}, largest frame ${Math.max(...col('Tmax')).toFixed(1)}; fine molecules ${mean(col('nf')).toFixed(1)}; bonds donated ${mean(col('hb')).toFixed(4)} (sd ${sd(col('hb')).toFixed(4)}); first shell ${mean(col('shell')).toFixed(4)} at ${mean(col('shellR')).toFixed(4)} A; closest O-O ${Math.min(...col('closest')).toFixed(3)} A; stacks ${mean(col('stacks')).toFixed(2)}, sum |n - g| ${mean(col('moved')).toFixed(2)}, energy brought ${mean(col('dU')).toFixed(1)} kJ/mol (sd ${sd(col('dU')).toFixed(1)}); totals unmet ${col('bad').reduce((x, y) => x + y, 0)}; refusals ${col('refusals').reduce((x, y) => x + y, 0)}`);
}
// the costs: paired by member, on the joint (T over the frames / 8 K, bonds donated / 0.5, first-shell count / 0.5)
const joint = (x) => [x.Tall / 8.0, x.hb / 0.5, x.shell / 0.5];
const dist = (a, b) => a.reduce((t, v, k) => t + Math.abs(v - b[k]), 0);
if (out.kept) {
  for (const arm of ARMS) {
    if (arm === 'kept') continue;
    const L = out[arm];
    let cost = 0, dT = [], dH = [], dS = [];
    for (const x of L) { const y = out.kept[x.i]; cost += dist(joint(x), joint(y)); dT.push(x.Tall - y.Tall); dH.push(x.hb - y.hb); dS.push(x.shell - y.shell); }
    console.log(`cost ${arm.padEnd(8)} against kept: ${(cost / L.length).toFixed(4)} a member; T difference mean ${mean(dT).toFixed(2)} K (sd ${sd(dT).toFixed(2)}, se ${(sd(dT) / Math.sqrt(dT.length)).toFixed(2)}); bonds ${mean(dH).toFixed(4)} (se ${(sd(dH) / Math.sqrt(dH.length)).toFixed(4)}); shell ${mean(dS).toFixed(4)} (se ${(sd(dS) / Math.sqrt(dS.length)).toFixed(4)})`);
  }
}
process.exit(0);
