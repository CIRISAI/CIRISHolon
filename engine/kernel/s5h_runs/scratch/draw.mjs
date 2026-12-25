// draw.mjs -- the draw, emulated in JavaScript for the brief's scratch reads (engine/kernel/briefs/DRAW.md).
// A stack's totals are whole numbers in declared quanta; its members are made from the record's column, a
// count rule, and velocities from a counter-based integer generator, moved and scaled to the totals.
import { MASS, MT, ACCEL, KB, OH, COULOMB, RC, SIGMA, EPSILON, CHARGE, f64, genRow, genColumns, solve3, sums } from './lib.mjs';

export const QP = 2 ** -30, QK = 2 ** -30;   // the quanta: amu A/ps and kJ/mol
const M64 = (1n << 64n) - 1n, GOLD = 0x9E3779B97F4A7C15n;
export const fmix = (z) => { z &= M64; z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M64; z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M64; return z ^ (z >> 31n); };
// the key of a draw: the seed, the address and the visit, folded one word at a time
export function keyOf(seed, X, Y, Z, visit) {
  let k = fmix((BigInt.asUintN(64, BigInt(seed)) + GOLD) & M64);
  for (const w of [X, Y, Z, BigInt(visit)]) k = fmix(((k ^ BigInt.asUintN(64, BigInt(w))) + GOLD) & M64);
  return k;
}
export const word = (key, i) => fmix((key + GOLD * BigInt(i + 1)) & M64);
const isum = (w) => Number(w & 0xFFFFn) + Number((w >> 16n) & 0xFFFFn) + Number((w >> 32n) & 0xFFFFn) + Number((w >> 48n) & 0xFFFFn);
// the i-th variate of a key: eight 16-bit fields of two words summed, less their mean: a whole number in
// [-262140, 262140], near normal with variance (2/3)(2^32 - 1)
export const gint = (key, i) => (isum(word(key, 2 * i)) + isum(word(key, 2 * i + 1))) - 262140;

// the totals of a set of rows, as whole numbers
export const rnd = (x) => { const t = Math.trunc(x), fr = x - t; return Math.abs(fr) >= 0.5 ? t + Math.sign(x) : t; };
export function totals(rows) {
  const t = sums(rows);
  return { n: t.n, P: t.P.map((p) => rnd(p / QP)), K: rnd(t.K / QK), raw: t };
}

// velocities for rows that hold positions, grp and cell: V5 and RELV5 written so the stack's sums are the totals
export function drawVelocities(rows, key, Pint, Kint, shares = null, base = 'gen') {
  const n = rows.length;
  if (n === 0) return { ok: Pint.every((p) => p === 0) && Kint === 0 };
  const Pt = Pint.map((p) => p * QP), Kt = Kint * QK;
  const w = [], dds = [];
  let i = 0;
  for (const row of rows) {
    const u = [];
    for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) u.push(gint(key, 9 * i + 3 * k + a) / Math.sqrt(MASS[k]));
    const c = [0, 0, 0], cv = [0, 0, 0];
    for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) { c[a] = c[a] + (MASS[k] * row.r[3 * k + a]) / MT; cv[a] = cv[a] + (MASS[k] * u[3 * k + a]) / MT; }
    const l = [0, 0, 0], I = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], dd = [];
    for (let k = 0; k < 3; k++) {
      const d = [row.r[3 * k] - c[0], row.r[3 * k + 1] - c[1], row.r[3 * k + 2] - c[2]], q = [u[3 * k] - cv[0], u[3 * k + 1] - cv[1], u[3 * k + 2] - cv[2]];
      const x = [d[1] * q[2] - d[2] * q[1], d[2] * q[0] - d[0] * q[2], d[0] * q[1] - d[1] * q[0]];
      const d2 = (d[0] * d[0] + d[1] * d[1]) + d[2] * d[2];
      for (let a = 0; a < 3; a++) { l[a] = l[a] + MASS[k] * x[a]; for (let b = 0; b < 3; b++) I[a][b] = I[a][b] + MASS[k] * ((a === b ? d2 : 0.0) - d[a] * d[b]); }
      dd.push(d);
    }
    const om = solve3(I, l);
    for (let k = 0; k < 3; k++) {
      const d = dd[k], x = [om[1] * d[2] - om[2] * d[1], om[2] * d[0] - om[0] * d[2], om[0] * d[1] - om[1] * d[0]];
      w.push([cv[0] + x[0], cv[1] + x[1], cv[2] + x[2]]);
    }
    i++;
  }
  if (base === 'rec') {
    // the record's own velocities for the rows that stand; a row put in keeps the generator's, scaled to the
    // mean kinetic energy a molecule of the rows that stand
    const ke = (j) => { let x = 0.0; for (let k = 0; k < 3; k++) { const q = w[3 * j + k]; x = x + ((0.5 * MASS[k]) * ((q[0] * q[0] + q[1] * q[1]) + q[2] * q[2])) / ACCEL; } return x; };
    let kb = 0.0, nb = 0;
    rows.forEach((row, j) => { if (row.q >= 0) { for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) w[3 * j + k][a] = row.v[3 * k + a] + row.relv[3 * k + a]; kb = kb + ke(j); nb++; } });
    rows.forEach((row, j) => { if (row.q < 0) { const mu = Math.sqrt((kb / nb) / ke(j)); for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) w[3 * j + k][a] = mu * w[3 * j + k][a]; } });
  }
  if (shares) {
    // a control: each cell's molecules scaled to that cell's kept kinetic energy a molecule (shares[iz]), before
    // the stack's own move and scale, which keep the stack's totals exact
    const kc = [0, 0, 0, 0], nc = [0, 0, 0, 0];
    rows.forEach((row, j) => { const iz = Math.floor((row.grp >= 0 ? row.grp : row.cell) / 81); nc[iz]++; for (let k = 0; k < 3; k++) { const x = w[3 * j + k]; kc[iz] += ((0.5 * MASS[k]) * (x[0] * x[0] + x[1] * x[1] + x[2] * x[2])) / ACCEL; } });
    rows.forEach((row, j) => { const iz = Math.floor((row.grp >= 0 ? row.grp : row.cell) / 81); if (shares[iz] > 0 && kc[iz] > 0) { const mu = Math.sqrt((shares[iz] * nc[iz]) / kc[iz]); for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) w[3 * j + k][a] *= mu; } });
  }
  const M = n * MT, Pr = [0, 0, 0];
  for (let s = 0; s < 3 * n; s++) for (let a = 0; a < 3; a++) Pr[a] = Pr[a] + MASS[s % 3] * w[s][a];
  const V = [Pt[0] / M, Pt[1] / M, Pt[2] / M];
  let Kp = 0.0;
  for (let s = 0; s < 3 * n; s++) {
    for (let a = 0; a < 3; a++) w[s][a] = (w[s][a] + (Pt[a] - Pr[a]) / M) - V[a];   // the peculiar velocity
    Kp = Kp + ((0.5 * MASS[s % 3]) * ((w[s][0] * w[s][0] + w[s][1] * w[s][1]) + w[s][2] * w[s][2])) / ACCEL;
  }
  const Kc = ((0.5 * M) * ((V[0] * V[0] + V[1] * V[1]) + V[2] * V[2])) / ACCEL;
  if (!(Kt - Kc >= 0.0) || !(Kp > 0.0)) return { ok: false, why: 'energy under the momentum\'s' };
  const lam = Math.sqrt((Kt - Kc) / Kp);
  const v = w.map((x) => [V[0] + lam * x[0], V[1] + lam * x[1], V[2] + lam * x[2]]);
  // the composites: an element's members share V5, the element's velocity; a lone molecule is one of one
  const groups = new Map();
  rows.forEach((row, j) => { const g = row.grp >= 0 ? `e${row.grp}` : `m${j}`; if (!groups.has(g)) groups.set(g, []); groups.get(g).push(j); });
  for (const mem of groups.values()) {
    const P = [0, 0, 0]; let mt = 0.0;
    for (const j of mem) for (let k = 0; k < 3; k++) { for (let a = 0; a < 3; a++) P[a] = P[a] + MASS[k] * v[3 * j + k][a]; mt = mt + MASS[k]; }
    const vc = [P[0] / mt, P[1] / mt, P[2] / mt];
    for (const j of mem) for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) { rows[j].v[3 * k + a] = vc[a]; rows[j].relv[3 * k + a] = v[3 * j + k][a] - vc[a]; }
  }
  const t = totals(rows);
  const ok = t.n === n && t.P.every((p, a) => p === Pint[a]) && t.K === Kint;
  return { ok, lam, offP: t.raw.P.map((p, a) => p - Pt[a]), offK: t.raw.K - Kt };
}

// ---- the record's molecules as a field: one molecule's energy against all the others ----------------
export function field(s) {
  if (s.field) return s.field;
  const side = s.side, x6 = f64(s, 0x1E60000 + 16), x12 = f64(s, 0x1E60000 + 24);
  const sinh = f64(s, 0x1E60000 + 0), cosh = f64(s, 0x1E60000 + 8);
  const N = 1296, R = new Float64Array(9 * N);
  for (let q = 0; q < N; q++) { const r = genRow(s, q).r; for (let i = 0; i < 9; i++) R[9 * q + i] = r[i]; }
  const vljc = (4.0 * EPSILON) * (x12 - x6), fljc = ((24.0 * EPSILON) * ((2.0 * x12) - x6)) / RC, rc2 = RC * RC, RM = RC + 2.0 * OH, rm2 = RM * RM;
  const rr = (x) => { const t = Math.trunc(x), fr = x - t; return Math.abs(fr) >= 0.5 ? t + Math.sign(x) : t; };
  // the energy of the molecule `a` (nine coordinates) with molecule sites `b` at offset ob of array B
  const pair = (a, B, ob) => {
    const ox = a[0] - B[ob], oy = a[1] - B[ob + 1], oz = a[2] - B[ob + 2];
    const sx = side * rr(ox / side), sy = side * rr(oy / side);
    const px = ox - sx, py = oy - sy;
    if ((px * px + py * py) + oz * oz >= rm2) return 0.0;
    let u = 0.0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const dx = (a[3 * i] - B[ob + 3 * j]) - sx, dy = (a[3 * i + 1] - B[ob + 3 * j + 1]) - sy, dz = a[3 * i + 2] - B[ob + 3 * j + 2];
      const r2 = (dx * dx + dy * dy) + dz * dz;
      if (r2 >= rc2) continue;
      const inv = 1.0 / Math.sqrt(r2), r = r2 * inv, qq = (COULOMB * CHARGE[i]) * CHARGE[j];
      let e = qq * ((inv - (1.0 / RC)) + ((r - RC) / rc2));
      if (i === 0 && j === 0) { const s2 = (SIGMA * SIGMA) / r2, s6 = (s2 * s2) * s2; e = e + ((((4.0 * EPSILON) * ((s6 * s6) - s6)) - vljc) + ((r - RC) * fljc)); }
      u = u + e;
    }
    return u;
  };
  // against the record, leaving out the rows in `skip` (a Set of record rows), and against `extra` molecules
  const energy = (a, skip, extra = []) => {
    let u = 0.0;
    for (let q = 0; q < N; q++) { if (skip && skip.has(q)) continue; u += pair(a, R, 9 * q); }
    for (const b of extra) u += pair(a, b, 0);
    return u;
  };
  const dminO = (p, skip, extra = []) => {
    let best = Infinity;
    const one = (bx, by, bz) => { let dx = p[0] - bx, dy = p[1] - by; const dz = p[2] - bz; dx -= side * rr(dx / side); dy -= side * rr(dy / side); const d2 = dx * dx + dy * dy + dz * dz; if (d2 < best) best = d2; };
    for (let q = 0; q < N; q++) { if (skip && skip.has(q)) continue; one(R[9 * q], R[9 * q + 1], R[9 * q + 2]); }
    for (const b of extra) one(b[0], b[1], b[2]);
    return Math.sqrt(best);
  };
  const eint = new Float64Array(N);
  for (let q = 0; q < N; q++) eint[q] = energy(R.subarray(9 * q, 9 * q + 9), new Set([q]));
  // 64 orientations of the body's hydrogens, the k-th from the generator's words under a fixed key
  const okey = keyOf(0x6f7269656e74n, 0n, 0n, 0n, 0);
  const orient = [];
  for (let k = 0; k < 64; k++) {
    let q = [gint(okey, 4 * k), gint(okey, 4 * k + 1), gint(okey, 4 * k + 2), gint(okey, 4 * k + 3)];
    const nq = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]);
    q = q.map((x) => x / nq);
    const [a, b, c, d] = q;
    const Rm = [[a * a + b * b - c * c - d * d, 2 * (b * c - a * d), 2 * (b * d + a * c)], [2 * (b * c + a * d), a * a - b * b + c * c - d * d, 2 * (c * d - a * b)], [2 * (b * d - a * c), 2 * (c * d + a * b), a * a - b * b - c * c + d * d]];
    const h1 = [OH * sinh, 0.0, OH * cosh], h2 = [-OH * sinh, 0.0, OH * cosh];
    const rot = (h) => [Rm[0][0] * h[0] + Rm[0][1] * h[1] + Rm[0][2] * h[2], Rm[1][0] * h[0] + Rm[1][1] * h[1] + Rm[1][2] * h[2], Rm[2][0] * h[0] + Rm[2][1] * h[1] + Rm[2][2] * h[2]];
    orient.push([rot(h1), rot(h2)]);
  }
  s.field = { R, energy, dminO, eint, orient, pair };
  return s.field;
}

// ---- the count rule -------------------------------------------------------------------------------------
// The rows of column c at count n. n = g: the record's rows. n < g: rows removed by `rem`. n > g: molecules
// inserted by `ins`. Returns { rows, removedE, insertedE }.
const CACHE = new Map();
export function columnAt(s, c, n, rule, key) {
  // the record is the same after every beginning, so a column at a count by a rule with no seed is made once
  const gc = (s.G ?? (s.G = genColumns(s))).count[c];
  const ck = rule && (rule.rem !== 'seed' || n >= gc) ? `${JSON.stringify(rule)}:${c}:${n}` : null;
  if (ck !== null && CACHE.has(ck)) { const h = CACHE.get(ck); return { ...h, rows: h.rows.map((r) => ({ ...r, r: r.r.slice(), v: r.v.slice(), relv: r.relv.slice(), f: r.f.slice() })) }; }
  const out = columnAt0(s, c, n, rule, key);
  if (ck !== null) CACHE.set(ck, { ...out, rows: out.rows.map((r) => ({ ...r, r: r.r.slice(), v: r.v.slice(), relv: r.relv.slice(), f: r.f.slice() })) });
  return out;
}
function columnAt0(s, c, n, rule, key) {
  const G = s.G ?? (s.G = genColumns(s));
  const F = field(s), g = G.count[c], first = G.first[c];
  const rows = [];
  for (let k = 0; k < g; k++) { const r = genRow(s, first + k); r.q = first + k; rows.push(r); }
  const out = { rows, removedE: [], insertedE: [], g };
  if (n === g) return out;
  if (n < g) {
    const gone = new Set();
    for (let t = 0; t < g - n; t++) {
      const live = rows.filter((r) => !gone.has(r.q));
      let pick;
      if (rule.rem === 'seed') pick = live[Number(word(key, 1000 + t) % BigInt(live.length))];
      else {
        // the energies of the rows that stand, each against the record less the rows already gone
        const es = live.map((r) => F.energy(r.r, new Set([r.q, ...gone])));
        let bi = 0;
        if (rule.rem === 'least') { for (let j = 1; j < live.length; j++) if (es[j] > es[bi]) bi = j; }
        else if (rule.rem === 'target') { for (let j = 1; j < live.length; j++) if (Math.abs(es[j] - rule.estar) < Math.abs(es[bi] - rule.estar)) bi = j; }
        else throw new Error('rem rule');
        pick = live[bi]; out.removedE.push(es[bi]);
      }
      if (rule.rem === 'seed') out.removedE.push(F.energy(pick.r, new Set([pick.q, ...gone])));
      gone.add(pick.q);
    }
    out.rows = rows.filter((r) => !gone.has(r.q));
    return out;
  }
  // insertion: a fixed grid over the stack's box; the oxygen at a grid point, the hydrogens by an orientation
  const E = s.E, ix = c % 9, iy = Math.floor(c / 9), extra = [];
  for (let t = 0; t < n - g; t++) {
    let best = null;
    const zs = [];
    for (let j = 0; ; j++) { const z = s.floor + (j + 0.5) * (E / 8.0); if (z > s.ceil) break; zs.push(z); }
    const cand = [];
    for (let i = 1; i <= 6; i++) for (let jy = 1; jy <= 6; jy++) for (const z of zs) {
      const p = [(ix + (i + 0.5) / 8.0) * E, (iy + (jy + 0.5) / 8.0) * E, z];
      const dm = F.dminO(p, null, extra);
      if (rule.ins === 'cavity') { if (z <= rule.ztop && (best === null || dm > best.dm)) best = { p, dm }; }
      else if (dm >= rule.dmin) cand.push({ p, dm });
    }
    let sites;
    if (rule.ins === 'cavity') {
      // the largest cavity; the orientation of least energy
      let bo = null;
      for (const [h1, h2] of F.orient) {
        const a = [best.p[0], best.p[1], best.p[2], best.p[0] + h1[0], best.p[1] + h1[1], best.p[2] + h1[2], best.p[0] + h2[0], best.p[1] + h2[1], best.p[2] + h2[2]];
        const e = F.energy(a, null, extra);
        if (bo === null || e < bo.e) bo = { e, a };
      }
      sites = bo;
    } else {
      // the energy rule: over every grid point no nearer than dmin to an oxygen and every orientation, the least
      // energy ('min'), or the energy nearest the target ('target')
      let bo = null;
      for (const cd of cand) for (const [h1, h2] of F.orient) {
        const p = cd.p, a = [p[0], p[1], p[2], p[0] + h1[0], p[1] + h1[1], p[2] + h1[2], p[0] + h2[0], p[1] + h2[1], p[2] + h2[2]];
        const e = F.energy(a, null, extra);
        const score = rule.ins === 'target' ? Math.abs(e - rule.estar) : e;
        if (bo === null || score < bo.score) bo = { e, a, score };
      }
      if (bo === null) throw new Error(`no insertion site in column ${c}`);
      sites = bo;
    }
    extra.push(sites.a);
    out.insertedE.push(sites.e);
    // the inserted molecule's row: in no element, its cell from its oxygen by the close's rule
    const o = sites.a, L = s.side;
    const ux = o[0] - L * Math.floor(o[0] / L), uy = o[1] - L * Math.floor(o[1] / L);
    const cx = Math.min(8, Math.max(0, Math.trunc(ux / E))), cy = Math.min(8, Math.max(0, Math.trunc(uy / E)));
    const cz = Math.min(3, Math.max(0, Math.floor((o[2] - s.floor) / E)));
    const cell = (cz * 9 + cy) * 9 + cx;
    if (cell % 81 !== c) throw new Error('an inserted molecule left its column');
    out.rows.push({ r: sites.a.slice(), v: new Array(9).fill(0), relv: new Array(9).fill(0), f: new Array(9).fill(0), coarse: 1, cprev: 1, grp: -1, ins: 0, cell, dwell: 1, afine: 0, next: 0, q: -1 });
  }
  return out;
}
