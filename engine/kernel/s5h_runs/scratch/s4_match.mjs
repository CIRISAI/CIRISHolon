// s4_match.mjs -- scratch read 4: the match, by the protocol the brief writes for the build's first measurement.
// Ensembles of members (a focus stack, a look offset), each read on the joint (T of the fine molecules over the
// frames after the return, hydrogen bonds donated, first-shell count, first-shell distance):
//   R    kept-member returns on offsets list A: the reference
//   R2   kept-member returns on offsets list B: the second kept-member ensemble
//   D    drawn returns on list B, the surface rule
//   P    drawn returns on list B with the removal by the seed: the planted fault
//   G    drawn returns on list B at the record's count (the count not met): a control
// The cost of two ensembles is the least sum of distances over the couplings (an assignment), a member.
import { fresh, begin, look, frames, frame, away, place, bankRecords, genColumns, colOf, writeRow, seti, i32, f64, MOL5, R5, V5, MASS, ACCEL, KB, OH, i64, WALK5 } from './lib.mjs';
import { keyOf, totals, drawVelocities, columnAt, QK } from './draw.mjs';
import { writeFileSync, readFileSync } from 'node:fs';

const F1 = Number(process.env.F1 ?? 24), F2 = Number(process.env.F2 ?? 48), CZ_SHIFT = Number(process.env.CZ_SHIFT ?? 0);
const LONE = process.env.LONE === '1';   // every drawn molecule in no element
const LIST_A = [[512, 512], [128, 896], [896, 128], [256, 256], [768, 768], [384, 640], [640, 384], [64, 64]];
const LIST_B = [[448, 576], [192, 832], [832, 192], [320, 320], [704, 704], [576, 448], [960, 960], [0, 512]];
const RULES = { D: { rem: 'least', ins: 'min', dmin: 2.5 }, P: { rem: 'seed', ins: 'min', dmin: 2.5 }, DC: { rem: 'least', ins: 'min', dmin: 2.5 }, DV: { rem: 'least', ins: 'min', dmin: 2.5 }, PV: { rem: 'seed', ins: 'min', dmin: 2.5 } };
// DV: the surface rule with the record's own velocities moved and scaled to the totals; PV: the same with the
// removal by the seed (the planted fault of that draw)
const BASE = { DV: 'rec', PV: 'rec', DVM: 'rec' };
RULES.DVM = RULES.DV; RULES.DM = RULES.D;
// DM, DVM: as D and DV, with a cell's element kept only where the kept stack's cell held one as it left (four
// bits a stack); the other drawn molecules are in no element
const MASK = { DM: true, DVM: true };
// DC: a control: the surface rule with the stack's kinetic total split over its four cells as the kept stack's was
const ARMS = (process.env.ARMS ?? 'R,R2,D,P').split(',');
const SCALE = [8.0, 0.5, 0.5, 0.175];   // K, bonds, molecules, A: the joint's units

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
      if (d1 < 3.3) { acc.shell++; acc.shellR += d1; }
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
const stats = { stacks: 0, moved: 0, lone: 0, mols: 0, out: 0, n: 0, lam: [], cut: 0 };
function member(home, off, arm, seed) {
  const far = [home[0] + 9000n, home[1], home[2]];
  const s = begin(fresh(), home);
  s.cz = s.cz + CZ_SHIFT;
  const G = genColumns(s), genCloses = i64(s, WALK5 + 24);
  look(s, off[0], off[1]); frames(s, F1); away(s); frame(s);
  place(s, far);
  const bank = bankRecords(s);
  if (arm === 'R' || arm === 'R2') for (const rec of bank) { stats.stacks++; stats.moved += Math.abs(rec.n - G.count[colOf(rec.X, rec.Y)]); stats.mols += rec.n; for (const row of rec.rows) if (row.grp < 0) stats.lone++; if (Math.abs(rec.n - G.count[colOf(rec.X, rec.Y)]) > 4) stats.out++; }
  if (arm !== 'R' && arm !== 'R2') {
    for (const rec of bank) {
      const c = colOf(rec.X, rec.Y), g = G.count[c], t = totals(rec.rows), key = keyOf(seed, rec.X, rec.Y, rec.Z, 1);
      const rows = arm === 'G' ? columnAt(s, c, g, null, key).rows : columnAt(s, c, rec.n, RULES[arm], key).rows;
      if (LONE) for (const row of rows) row.grp = -1;
      if (MASK[arm]) { const alive = new Set(rec.rows.filter((r) => r.grp >= 0).map((r) => r.grp)); for (const row of rows) if (row.grp >= 0 && !alive.has(row.grp)) { row.grp = -1; stats.cut++; } }
      const Kint = rows.length === rec.n ? t.K : Math.round((t.raw.K * rows.length / rec.n) / QK);
      let shares = null;
      if (arm === 'DC') {
        const kc = [0, 0, 0, 0], nc = [0, 0, 0, 0];
        for (const row of rec.rows) { const iz = Math.floor((row.grp >= 0 ? row.grp : row.cell) / 81); nc[iz]++; for (let k = 0; k < 3; k++) { const vx = row.v[3 * k] + row.relv[3 * k], vy = row.v[3 * k + 1] + row.relv[3 * k + 1], vz = row.v[3 * k + 2] + row.relv[3 * k + 2]; kc[iz] += ((0.5 * MASS[k]) * (vx * vx + vy * vy + vz * vz)) / ACCEL; } }
        const all = kc.reduce((x, y) => x + y, 0) / rec.n;
        shares = kc.map((x, iz) => (nc[iz] > 0 ? x / nc[iz] : all));
      }
      const res = drawVelocities(rows, key, t.P, Kint, shares, BASE[arm] ?? 'gen');
      if (!res.ok) throw new Error('the totals are not met');
      stats.lam.push(res.lam);
      seti(s, rec.p + 24, rows.length);
      rows.forEach((row, k) => writeRow(s, rec.p + 48 + 320 * k, { ...row, coarse: 1, cprev: 1, ins: 0, afine: 0, next: 0, dwell: row.q >= 0 ? row.dwell + Number(rec.closes - genCloses) : 1 }));
    }
  }
  place(s, home);
  look(s, off[0], off[1]);
  const T = [], NF = [], acc = { donors: 0, shell: 0, shellR: 0.0, hb: 0 };
  for (let f = 1; f <= F2; f++) { frame(s); const F = fineSet(s); T.push(tFine(s, F)); NF.push(F.length); if (f % 4 === 0) structure(s, F, acc); }
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  return { o: [mean(T), acc.hb / acc.donors, acc.shell / acc.donors, acc.shellR / acc.shell], nf: mean(NF), Tfirst: mean(T.slice(0, 8)), Tlast: mean(T.slice(-8)) };
}
// the least cost over the couplings of two ensembles of one size (the Hungarian method on the distances)
function assign(cost) {
  const n = cost.length, u = new Array(n + 1).fill(0), v = new Array(n + 1).fill(0), p = new Array(n + 1).fill(0), way = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) {
    p[0] = i; let j0 = 0; const minv = new Array(n + 1).fill(Infinity), used = new Array(n + 1).fill(false);
    do {
      used[j0] = true; const i0 = p[j0]; let delta = Infinity, j1 = 0;
      for (let j = 1; j <= n; j++) if (!used[j]) { const cur = cost[i0 - 1][j - 1] - u[i0] - v[j]; if (cur < minv[j]) { minv[j] = cur; way[j] = j0; } if (minv[j] < delta) { delta = minv[j]; j1 = j; } }
      for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
      j0 = j1;
    } while (p[j0] !== 0);
    do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
  }
  let total = 0; for (let j = 1; j <= n; j++) total += cost[p[j] - 1][j - 1];
  return total;
}
const dist = (a, b) => a.reduce((t, x, k) => t + Math.abs(x - b[k]) / SCALE[k], 0);
const cost = (A, B) => assign(A.map((a) => B.map((b) => dist(a.o, b.o)))) / A.length;

const foci = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) foci.push([4n + BigInt(a), 4n + BigInt(b), 0n]);
const NOFF = Number(process.env.NOFF ?? 8);
const ens = {};
// REF: a file of kept-member readings saved by an earlier run of this protocol (its R and R2), read in place of
// running those arms again
if (process.env.REF) { const E = JSON.parse(readFileSync(process.env.REF, 'utf8')); ens.R = E.R; ens.R2 = E.R2; }
console.log(`${9 * NOFF} members an ensemble; a history of ${F1} frames; ${F2} frames read after the return; the frame's centre ${CZ_SHIFT} A from the record's mean oxygen in z${LONE ? '; every drawn molecule in no element' : ''}`);
for (const arm of ARMS) {
  const list = arm === 'R' ? LIST_A : LIST_B;
  ens[arm] = []; stats.lam = [];
  for (const home of foci) for (const off of list.slice(0, NOFF)) ens[arm].push(member(home, off, arm, 1));
  if (stats.lam.length) { const l = stats.lam.slice().sort((x, y) => x - y); console.log(`${arm}: the scale of the peculiar velocities over ${l.length} draws: from ${l[0].toFixed(4)} to ${l.at(-1).toFixed(4)}, the middle ${l[l.length >> 1].toFixed(4)}`); }
  const L = ens[arm], mean = (f) => L.reduce((x, y) => x + f(y), 0) / L.length, sdv = (f) => { const m = mean(f); return Math.sqrt(L.reduce((x, y) => x + (f(y) - m) ** 2, 0) / (L.length - 1)); };
  console.log(`${arm.padEnd(3)} T ${mean((x) => x.o[0]).toFixed(2)} K (sd ${sdv((x) => x.o[0]).toFixed(2)}; first 8 frames ${mean((x) => x.Tfirst ?? NaN).toFixed(2)}, last 8 ${mean((x) => x.Tlast ?? NaN).toFixed(2)}); bonds donated ${mean((x) => x.o[1]).toFixed(4)} (sd ${sdv((x) => x.o[1]).toFixed(4)}); first shell ${mean((x) => x.o[2]).toFixed(4)} (sd ${sdv((x) => x.o[2]).toFixed(4)}) at ${mean((x) => x.o[3]).toFixed(4)} A (sd ${sdv((x) => x.o[3]).toFixed(4)}); fine molecules ${mean((x) => x.nf).toFixed(1)}`);
}
if (stats.stacks) console.log(`kept stacks banked: ${stats.stacks}, sum |n - g| ${stats.moved}, with |n - g| over 4: ${stats.out}; their molecules in no element ${stats.lone} of ${stats.mols} (${(100 * stats.lone / stats.mols).toFixed(1)} %)`);
if (ens.R) for (const arm of Object.keys(ens)) if (arm !== 'R') {
  const c = cost(ens[arm], ens.R);
  const marg = [0, 1, 2, 3].map((k) => { const a = ens[arm].map((x) => x.o[k]).sort((x, y) => x - y), b = ens.R.map((x) => x.o[k]).sort((x, y) => x - y); return (a.reduce((t, x, i) => t + Math.abs(x - b[i]), 0) / a.length / SCALE[k]).toFixed(4); });
  console.log(`cost(${arm}, R) = ${c.toFixed(4)} a member on the joint; on each reading alone ${marg.join(', ')}`);
}
if (ens.R2) for (const arm of ARMS) if (arm !== 'R' && arm !== 'R2') {
  // paired by member: a drawn arm and R2 share each member's history
  const d = [0, 1, 2, 3].map((k) => { const x = ens[arm].map((m, i) => m.o[k] - ens.R2[i].o[k]); const mu = x.reduce((a, b) => a + b, 0) / x.length; const se = Math.sqrt(x.reduce((a, b) => a + (b - mu) ** 2, 0) / (x.length - 1) / x.length); return `${mu.toFixed(4)} (se ${se.toFixed(4)})`; });
  console.log(`${arm} less R2, member by member: T ${d[0]} K; bonds ${d[1]}; first shell ${d[2]}; its distance ${d[3]} A`);
}
if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(Object.fromEntries(Object.entries(ens).map(([k, v]) => [k, v.map((x) => ({ o: x.o, nf: x.nf, Tfirst: x.Tfirst, Tlast: x.Tlast }))]))));
process.exit(0);
