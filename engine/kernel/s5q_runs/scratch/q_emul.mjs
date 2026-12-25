// q_alloc as PRICE.md states it (B4 to B7), emulated by the host on kernel_s5f.wasm. The candidates' first, g,
// dist and work are the kernel's own: m_alloc is called and its rows read. The two energies, the price, the
// order, the spend and the marks are formed here, in the brief's order of operations.
import { B, i32, f64, pos, vel, relv, mol, MASS, image } from './lib.mjs';

export const QTOP = 1n << 40n;          // the cap: 2^40 units
export const QUNIT = 1048576.0;         // units a kJ/mol: 2^20
const ACCEL = 100.0;

export function rowsOf(s) {
  const n = s.X.m_n(), seen = new Set(), rows = [];
  let nc = 0;
  for (let m = 0; m < n; m++) { const g = s.X.m_grp(m); if (g < 0) nc++; else if (!seen.has(g)) { seen.add(g); nc++; } }
  for (let i = 0; i < nc; i++) {
    const p = B.CAND5 + 48 * i;
    rows.push({ i, first: i32(s, p), g: i32(s, p + 4), dist: f64(s, p + 8), work: s.d.getBigInt64(p + 16, true) });
  }
  return rows;
}
export function membersOf(s, first) {
  const g = s.X.m_grp(first);
  if (g < 0) return [first];
  const out = [], n = s.X.m_n();
  for (let m = first; m < n; m++) if (s.X.m_grp(m) === g) out.push(m);
  return out;
}
// B5. ke: the kinetic energy of the motion the carriage does not carry, kJ/mol; kt: the part of it that is the
// member molecules' translation; ko (scratch only): the oxygens' part as a sum of squared speeds
export function energies(s, members, coarse, ground) {
  const object = !coarse && !ground;
  let P = [0.0, 0.0, 0.0], mt = 0.0, vc = [0.0, 0.0, 0.0];
  if (object) {
    for (const m of members) for (let k = 0; k < 3; k++) { const v = vel(s, 3 * m + k); for (let a = 0; a < 3; a++) P[a] = P[a] + (MASS[k] * v[a]); mt = mt + MASS[k]; }
    vc = [P[0] / mt, P[1] / mt, P[2] / mt];
  }
  let ke = 0.0, kt = 0.0, ko = 0.0;
  for (const m of members) {
    let q = [0.0, 0.0, 0.0], mq = 0.0;
    for (let k = 0; k < 3; k++) {
      const v = vel(s, 3 * m + k), b = relv(s, 3 * m + k);
      const u = coarse ? (ground ? [v[0] + b[0], v[1] + b[1], v[2] + b[2]] : b) : (object ? [v[0] - vc[0], v[1] - vc[1], v[2] - vc[2]] : v);
      ke = ke + (((0.5 * MASS[k]) * ((u[0] * u[0] + u[1] * u[1]) + u[2] * u[2])) / ACCEL);
      for (let a = 0; a < 3; a++) q[a] = q[a] + (MASS[k] * u[a]);
      mq = mq + MASS[k];
      if (k === 0) ko = ko + ((u[0] * u[0] + u[1] * u[1]) + u[2] * u[2]);
    }
    const U = [q[0] / mq, q[1] / mq, q[2] / mq];
    kt = kt + (((0.5 * mq) * ((U[0] * U[0] + U[1] * U[1]) + U[2] * U[2])) / ACCEL);
  }
  return { ke, kt, ko };
}
export const units = (e) => { const x = e * QUNIT; return x < 1099511627776.0 ? BigInt(Math.trunc(x)) : QTOP; };
export function beyond(s, m, h) {   // $m_beyond
  const L = s.X.m_side(), fx = f64(s, 696), fy = f64(s, 704), fz = f64(s, 712);
  for (let k = 0; k < 3; k++) {
    const r = pos(s, 3 * m + k);
    if (Math.abs(image(r[0] - fx, L)) <= h && Math.abs(image(r[1] - fy, L)) <= h && Math.abs(r[2] - fz) <= h) return false;
  }
  return true;
}
// sel 0: read = 1. sel 1: the price, the units of kt. Scratch only, not in the build: sel 2 read = work (the
// distance alone); sel 3 the oxygens' part; sel 5 the units of ke, the whole energy
export function qAlloc(s, sel, budget) {
  const rule = i32(s, 928);
  if (rule === 2) throw new Error('refused: rule 2');
  s.X.m_alloc(1, BigInt(budget));
  const rows = rowsOf(s), ground = rule === 3;
  const guardOn = rule >= 2 && f64(s, 936) > 0.0, wide = f64(s, 720) + f64(s, 936);
  let held = 0n;
  for (const c of rows) {
    c.members = membersOf(s, c.first);
    c.coarse = mol(s, c.first).coarse !== 0;
    c.held = !c.coarse && s.X.m_grp(c.first) < 0 && !(guardOn && beyond(s, c.first, wide));
    if (c.held) held += c.work;
    Object.assign(c, energies(s, c.members, c.coarse, ground));
    c.price = units(c.kt);
    c.read = sel === 0 ? 1n : sel === 1 ? c.price : sel === 2 ? c.work : sel === 3 ? units(c.ko / 1024.0) : units(c.ke);
  }
  const before = (a, b) => {
    if (a.held !== b.held) return a.held;
    const l = a.read * b.work, r = b.read * a.work;
    if (l !== r) return l > r;
    if (a.dist !== b.dist) return a.dist < b.dist;
    return a.i < b.i;
  };
  const order = rows.slice();
  for (let i = 0; i < order.length; i++) {
    let best = i;
    for (let j = i + 1; j < order.length; j++) if (before(order[j], order[best])) best = j;
    const t = order[i]; order[i] = order[best]; order[best] = t;
  }
  let left = BigInt(budget), spent = 0n, taken = 0;
  for (const c of order) {
    if (c.held || c.work <= left) { left -= c.work; spent += c.work; c.take = 1; taken++; } else c.take = 0;
  }
  for (const c of rows) for (const m of c.members) s.d.setInt32(B.MOL5 + 32 * m + 24, c.take, true);
  return { rows, order, taken, spent: Number(spent), held: Number(held), over: Number(held > BigInt(budget) ? held - BigInt(budget) : 0n) };
}
