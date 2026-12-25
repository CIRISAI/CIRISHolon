// The budgeted mode 2 run with prices that keep state between closes (the measured one-frame defect). Scratch.
import { fresh, fnv1, pos, vel, relv, mol, composites, meanZ, MASS, oxy, setAfine, snapshot, restore, image, rms } from './lib.mjs';

export const TAU = 0.02;

export function boot({ rule, guard, W, P, scene = 1 }) {
  const s = fresh();
  s.X.m_boot(); s.X.m_init(scene, fnv1);
  if (rule) s.X.m_set_rule(rule);
  if (guard > 0) s.X.m_set_guard(guard);
  s.X.m_set_bath(0, 300.0, 0.5);
  const L = s.X.m_side(), cz = meanZ(s);
  const c = P === 1 ? [0.5 * L, 0.5 * L, cz] : [0.25 * L, 0.75 * L, cz];
  s.X.m_set_focus(c[0], c[1], c[2]);
  s.focus = c; s.L = L; s.hist = [oxy(s)];
  for (let f = 0; f < W; f++) { s.X.m_frame(1); s.X.m_drain(); s.hist.unshift(oxy(s)); if (s.hist.length > 9) s.hist.pop(); }
  return s;
}

function base(s) {
  const L = s.L;
  return composites(s).map((c, ci) => {
    const coarse = mol(s, c.first).coarse;
    const ref = pos(s, 3 * c.first);
    let M = 0, Xc = [0, 0, 0], Pm = [0, 0, 0];
    for (const m of c.members) for (let k = 0; k < 3; k++) {
      const r = pos(s, 3 * m + k), v = vel(s, 3 * m + k);
      const d = [image(r[0] - ref[0], L), image(r[1] - ref[1], L), r[2] - ref[2]];
      for (let a = 0; a < 3; a++) { Xc[a] += MASS[k] * d[a]; Pm[a] += MASS[k] * v[a]; }
      M += MASS[k];
    }
    const cm = Xc.map((x) => x / M), vc = Pm.map((p) => p / M);
    const dd = [image(ref[0] + cm[0] - s.focus[0], L), image(ref[1] + cm[1] - s.focus[1], L), ref[2] + cm[2] - s.focus[2]];
    const dist = Math.sqrt((dd[0] * dd[0] + dd[1] * dd[1]) + dd[2] * dd[2]);
    return { ci, first: c.first, g: c.members.length, members: c.members, lone: c.grp < 0, coarse, dist, vc, work: 3 * c.members.length };
  });
}

// A pricer: shares[m] is molecule m's part of its composite's price, renewed at a close while the molecule is
// fine and held while it is coarse. kind: 'one' | 'g' | 'vel' (banked relative speed squared times tau^2) |
// 'disp' (measured over the last `win` frames). carriage: 'object' (the composite's mean) | 'rest' (zero).
export function makePricer({ kind, carriage = 'object', win = 1, quantum = 1e-4, age = null }) {
  return {
    kind, carriage, win, quantum, age,
    reset(s) { this.share = new Float64Array(s.X.m_n()); this.ageOf = new Int32Array(s.X.m_n()); this.mean = 0; },
    atClose(s, cs) {
      const now = s.hist[0], then = s.hist[Math.min(win, s.hist.length - 1)];
      let sum = 0, cnt = 0;
      for (const c of cs) {
        if (c.coarse) { for (const m of c.members) this.ageOf[m]++; continue; }
        if (kind === 'disp') {
          const mean = [0, 0, 0];
          if (carriage === 'object') { for (const m of c.members) for (let a = 0; a < 3; a++) mean[a] += now[3 * m + a] - then[3 * m + a]; for (let a = 0; a < 3; a++) mean[a] /= c.g; }
          for (const m of c.members) {
            const d = [now[3 * m] - then[3 * m] - mean[0], now[3 * m + 1] - then[3 * m + 1] - mean[1], now[3 * m + 2] - then[3 * m + 2] - mean[2]];
            this.share[m] = (d[0] * d[0] + d[1] * d[1]) + d[2] * d[2];
          }
        } else if (kind === 'ke') {
          // the kinetic energy of the motion the carriage does not carry, kJ/mol, m_ekin's term form
          for (const m of c.members) {
            let e = 0;
            for (let k = 0; k < 3; k++) {
              const v = vel(s, 3 * m + k);
              const d = carriage === 'object' ? [v[0] - c.vc[0], v[1] - c.vc[1], v[2] - c.vc[2]] : v;
              e = e + ((0.5 * MASS[k]) * ((d[0] * d[0] + d[1] * d[1]) + d[2] * d[2])) / 100.0;
            }
            this.share[m] = e;
          }
        } else if (kind === 'vel') {
          for (const m of c.members) {
            const v = vel(s, 3 * m);
            const d = carriage === 'object' ? [v[0] - c.vc[0], v[1] - c.vc[1], v[2] - c.vc[2]] : v;
            this.share[m] = ((d[0] * d[0] + d[1] * d[1]) + d[2] * d[2]) * TAU * TAU;
          }
        }
        for (const m of c.members) { this.ageOf[m] = 0; sum += this.share[m]; cnt++; }
      }
      this.mean = cnt ? sum / cnt : 0;
    },
    price(c) {
      if (kind === 'one') return 1n;
      if (kind === 'g') return BigInt(c.g);
      let p = 0;
      for (const m of c.members) {
        let x = this.share[m];
        if (age && c.coarse) { const w = Math.pow(age, this.ageOf[m]); x = this.mean + (x - this.mean) * w; }
        p += x;
      }
      return BigInt(Math.floor(p / quantum));
    },
  };
}

export function allocate(s, kindA, pricer, budget, loneFixed) {
  const cs = base(s);
  pricer.atClose(s, cs);
  for (const c of cs) c.read = pricer.price(c);
  const before = (a, b) => {
    if (loneFixed && a.lone !== b.lone) return a.lone;
    if (kindA === 1) {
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
    if (c.work <= left) { left -= c.work; c.take = 1; taken++; } else { c.take = 0; if (kindA === 0) break; }
  }
  for (const c of cs) for (const m of c.members) setAfine(s, m, c.take ? 1 : 0);
  return { cs, taken, left };
}

export function compare({ rule, guard, W, P, budget, H, arms, reads }) {
  const loneFixed = !(rule >= 2 && guard > 0);
  const s = boot({ rule, guard, W, P });
  const n = s.X.m_n();
  const T0 = snapshot(s), hist0 = s.hist.map((h) => h.slice());
  const o0 = oxy(s);
  const half = 0.25 * s.L;
  const Sall = [...Array(n).keys()];
  const Sbox = Sall.filter((m) => [0, 1, 2].every((k) => { const r = pos(s, 3 * m + k); return Math.abs(image(r[0] - s.focus[0], s.L)) <= half && Math.abs(image(r[1] - s.focus[1], s.L)) <= half && Math.abs(r[2] - s.focus[2]) <= half; }));
  const U = [];
  for (let h = 1; h <= H; h++) { s.X.m_frame(1); s.X.m_drain(); U[h] = oxy(s); }
  const out = { n, Sbox: Sbox.length, uuAll: reads.map((h) => rms(U[h], o0, Sall)), uuBox: reads.map((h) => rms(U[h], o0, Sbox)), arms: {} };
  for (const [label, kindA, spec] of arms) {
    restore(s, T0); s.hist = hist0.map((h) => h.slice());
    const pricer = makePricer(spec); pricer.reset(s);
    const a0 = allocate(s, kindA, pricer, budget, loneFixed);
    s.X.m_use_alloc();
    const r = { fuAll: [], fuBox: [], taken0: a0.taken };
    let fineSum = 0, ccSum = 0;
    for (let h = 1; h <= H; h++) {
      try { s.X.m_frame(1); s.X.m_drain(); } catch (e) { r.trap = h; break; }
      s.hist.unshift(oxy(s)); if (s.hist.length > 9) s.hist.pop();
      let fine = 0;
      for (let m = 0; m < n; m++) if (!mol(s, m).coarse) fine++;
      fineSum += fine;
      if (reads.includes(h)) { const o = s.hist[0]; r.fuAll.push(rms(o, U[h], Sall)); r.fuBox.push(rms(o, U[h], Sbox)); }
      allocate(s, kindA, pricer, budget, loneFixed);
    }
    r.fineMean = fineSum / H;
    r.trans = Number(s.X.m_transitions()); r.refusals = s.X.m_refusals();
    out.arms[label] = r;
  }
  return out;
}
