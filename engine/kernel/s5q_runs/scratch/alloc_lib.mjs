// The budgeted mode 2 run with the allocation renewed after every close, as a function. Scratch.
import { fresh, fnv1, pos, vel, relv, mol, composites, meanZ, MASS, oxy, setAfine, snapshot, restore, image, rms } from './lib.mjs';

export const TAU = 0.02; // one frame, ps (8 steps of 2.5 fs)

export function boot({ rule, guard, W, P }) {
  const s = fresh();
  s.X.m_boot(); s.X.m_init(1, fnv1);
  if (rule) s.X.m_set_rule(rule);
  if (guard > 0) s.X.m_set_guard(guard);
  s.X.m_set_bath(0, 300.0, 0.5);
  const L = s.X.m_side(), cz = meanZ(s);
  const c = P === 1 ? [0.5 * L, 0.5 * L, cz] : [0.25 * L, 0.75 * L, cz];
  s.X.m_set_focus(c[0], c[1], c[2]);
  s.focus = c; s.L = L; s.prev = null;
  for (let f = 0; f < W; f++) { s.prev = oxy(s); s.X.m_frame(1); s.X.m_drain(); }
  return s;
}

// candidates with their state. A coarse composite's relative velocities are the bank's.
export function cands(s) {
  const L = s.L;
  return composites(s).map((c, ci) => {
    const coarse = mol(s, c.first).coarse;
    const ref = pos(s, 3 * c.first);
    let Pm = [0, 0, 0], M = 0, Xc = [0, 0, 0];
    for (const m of c.members) for (let k = 0; k < 3; k++) {
      const v = vel(s, 3 * m + k), r = pos(s, 3 * m + k);
      const d = [image(r[0] - ref[0], L), image(r[1] - ref[1], L), r[2] - ref[2]];
      for (let a = 0; a < 3; a++) { Pm[a] += MASS[k] * v[a]; Xc[a] += MASS[k] * d[a]; }
      M += MASS[k];
    }
    const vc = Pm.map((p) => p / M), cm = Xc.map((x) => x / M);
    let relO = 0, relK = 0, absO = 0;
    const relOm = [], absOm = [];
    for (const m of c.members) for (let k = 0; k < 3; k++) {
      const v = vel(s, 3 * m + k);
      const dv = coarse ? relv(s, 3 * m + k) : [v[0] - vc[0], v[1] - vc[1], v[2] - vc[2]];
      const q = (dv[0] * dv[0] + dv[1] * dv[1]) + dv[2] * dv[2];
      relK += 0.5 * MASS[k] * q;
      if (k === 0) {
        relO += q; relOm.push(q);
        const w = coarse ? [dv[0] + vc[0], dv[1] + vc[1], dv[2] + vc[2]] : v;
        const qa = (w[0] * w[0] + w[1] * w[1]) + w[2] * w[2];
        absO += qa; absOm.push(qa);
      }
    }
    const dd = [image(ref[0] + cm[0] - s.focus[0], L), image(ref[1] + cm[1] - s.focus[1], L), ref[2] + cm[2] - s.focus[2]];
    const dist = Math.sqrt((dd[0] * dd[0] + dd[1] * dd[1]) + dd[2] * dd[2]);
    return { ci, first: c.first, g: c.members.length, members: c.members, lone: c.grp < 0, coarse, relO, relK, absO, relOm, absOm, dist, work: 3 * c.members.length };
  });
}

const ilog2 = (x) => (x < 1 ? 0 : Math.floor(Math.log2(x) + 1e-12));
// prices: whole numbers (BigInt)
export const PRICES = {
  one: () => 1n,
  g: (c) => BigInt(c.g),
  g2: (c) => BigInt(c.g * c.g),
  relO: (c) => BigInt(Math.floor(c.relO * 1024)),
  relK: (c) => BigInt(Math.floor(c.relK * 16)),
  absO: (c) => BigInt(Math.floor(c.absO * 1024)),
};
// description lengths: per member, half bits of log2(1 + d^2/eps^2), d the member's distance in one frame
for (const eps of [0.01, 0.03, 0.1, 0.3]) {
  PRICES[`dl${eps}`] = (c) => { let b = 0; for (const q of c.relOm) { const x = 1 + Math.floor((q * TAU * TAU) / (eps * eps)); b += ilog2(x * x); } return BigInt(b); };
  PRICES[`dla${eps}`] = (c) => { let b = 0; for (const q of c.absOm) { const x = 1 + Math.floor((q * TAU * TAU) / (eps * eps)); b += ilog2(x * x); } return BigInt(b); };
  PRICES[`sq${eps}`] = (c) => BigInt(Math.floor((c.relO * TAU * TAU) / (eps * eps)));
}

export function allocate(s, kind, priceName, budget, loneFixed) {
  const cs = cands(s);
  const price = PRICES[priceName];
  for (const c of cs) c.read = price(c);
  const before = (a, b) => {
    if (loneFixed && a.lone !== b.lone) return a.lone; // what cannot be handed up is charged first
    if (kind === 1) {
      const l = a.read * BigInt(b.work), r = b.read * BigInt(a.work);
      if (l !== r) return l > r;
    }
    if (a.dist !== b.dist) return a.dist < b.dist;
    return a.ci < b.ci;
  };
  const order = cs.slice();
  for (let i = 0; i < order.length; i++) {
    let best = i;
    for (let j = i + 1; j < order.length; j++) if (before(order[j], order[best])) best = j;
    const t = order[i]; order[i] = order[best]; order[best] = t;
  }
  let left = budget, taken = 0;
  for (const c of order) {
    if (c.work <= left) { left -= c.work; c.take = 1; taken++; } else { c.take = 0; if (kind === 0) break; }
  }
  for (const c of cs) for (const m of c.members) setAfine(s, m, c.take ? 1 : 0);
  return { cs, taken, left };
}

// One start, several arms. Returns per arm the readings at READS.
export function compare({ rule, guard, W, P, budget, H, arms, reads, every = 1 }) {
  const loneFixed = !(rule >= 2 && guard > 0);
  const s = boot({ rule, guard, W, P });
  const n = s.X.m_n();
  const T0 = snapshot(s);
  const o0 = oxy(s);
  const half = 0.25 * s.L;
  const Sall = [...Array(n).keys()];
  const Sbox = Sall.filter((m) => [0, 1, 2].every((k) => { const r = pos(s, 3 * m + k); return Math.abs(image(r[0] - s.focus[0], s.L)) <= half && Math.abs(image(r[1] - s.focus[1], s.L)) <= half && Math.abs(r[2] - s.focus[2]) <= half; }));
  const U = [];
  for (let h = 1; h <= H; h++) { s.X.m_frame(1); s.X.m_drain(); U[h] = oxy(s); }
  const out = { n, Sbox: Sbox.length, uuAll: reads.map((h) => rms(U[h], o0, Sall)), uuBox: reads.map((h) => rms(U[h], o0, Sbox)), arms: {} };
  for (const [kind, name] of arms) {
    restore(s, T0);
    const a0 = allocate(s, kind, name, budget, loneFixed);
    s.X.m_use_alloc();
    const r = { fuAll: [], fuBox: [], fuFine: [], taken0: a0.taken };
    let fineSum = 0, ccSum = 0;
    for (let h = 1; h <= H; h++) {
      try { s.X.m_frame(1); s.X.m_drain(); } catch (e) { r.trap = h; break; }
      let fine = 0;
      for (let m = 0; m < n; m++) if (!mol(s, m).coarse) fine++;
      fineSum += fine;
      ccSum += composites(s).filter((c) => mol(s, c.first).coarse).length;
      if (reads.includes(h)) { const o = oxy(s); r.fuAll.push(rms(o, U[h], Sall)); r.fuBox.push(rms(o, U[h], Sbox)); }
      if (h % every === 0) allocate(s, kind, name, budget, loneFixed);
    }
    r.fineMean = fineSum / H; r.coarseComp = ccSum / H;
    r.trans = Number(s.X.m_transitions()); r.refusals = s.X.m_refusals();
    out.arms[(kind ? 'B:' : 'R:') + name] = r;
  }
  return out;
}
