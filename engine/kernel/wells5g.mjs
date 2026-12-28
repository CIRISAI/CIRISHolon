// The joined wells of T3 (briefs/SPREAD.md, choice 8): a stretch and a turning of a water's own size, joined, solved
// by exact states on a grid, by the classical sum, and by the spread walk with each kind of draw. This file is the
// gate's own arithmetic: the kernel gives the draws (g_fill), the width of a spring (g_wide) and the unit of action.
//   V(u, t) = D [(1 - exp(-a u))^2 - 1] + (k0 / n^2) exp(-b u) (1 - cos n t) + w4 u^4 + eps u
// u is the stretch from its rest, angstrom, and t the turning, rad. D is the depth, kJ/mol. The stretch's spring is
// mu (wR c)^2 and a its root over 2 D; the turning's is I (wT c)^2. wR and wT are waves a cm, c = 2 pi 0.0299792458
// turns them to a ps. mu and I are in amu and amu angstrom^2, and a motion's mass is the hundredth of them (a push of
// 1 kJ/mol/angstrom on 1 amu is 100 angstrom/ps^2). w4 is a weak wall that keeps the bond, kJ/mol/angstrom^4.
export const KB = 0.0083144626, ACCEL = 100.0, WAVE = 2.0 * Math.PI * 0.0299792458;
// the four wells: the kelvin, then what differs from the first
export const WELLS = [
  { kelvin: 240.0, b: 3.0, wT: 700.0, n: 2, wR: 200.0 },
  { kelvin: 240.0, b: 6.0, wT: 700.0, n: 2, wR: 200.0 },
  { kelvin: 240.0, b: 6.0, wT: 850.0, n: 3, wR: 200.0 },
  { kelvin: 300.0, b: 6.0, wT: 600.0, n: 3, wR: 180.0 },
];
// the grids: the states' in u and in t, and the classical sum's
export const GRID = { lo: -0.5, hi: 1.35, h: 0.05, nt: 24, fine: 741, turns: 400 };
// the two kinds of draw as their values and weights
const ROOT3 = Math.sqrt(3.0);
export const DRAWS = { 1: [[-1.0, 0.5], [1.0, 0.5]], 2: [[-ROOT3, 1 / 6], [0.0, 2 / 3], [ROOT3, 1 / 6]] };

export function well({ D = 25.0, wR = 200.0, mu = 9.0, wT = 700.0, I = 0.6146, b = 3.0, n = 2, w4 = 25.0 } = {}) {
  const kR = (mu / ACCEL) * ((wR * WAVE) ** 2), a = Math.sqrt(kR / (2.0 * D)), k0 = (I / ACCEL) * ((wT * WAVE) ** 2);
  const turn = k0 / (n * n);
  return { D, a, b, n, w4, kR, k0, amu: [mu, I], m: [mu / ACCEL, I / ACCEL],
    V: (u, t, eps = 0.0) => {
      const e = Math.exp(-a * u), u2 = u * u;
      return (D * (((1.0 - e) ** 2) - 1.0)) + (turn * Math.exp(-b * u) * (1.0 - Math.cos(n * t))) + (w4 * u2 * u2)
        + (eps * u);
    },
    // the slopes by u and by t
    G: (u, t, eps = 0.0) => {
      const e = Math.exp(-a * u), w = turn * Math.exp(-b * u);
      return [(2.0 * D * a * e * (1.0 - e)) - (b * w * (1.0 - Math.cos(n * t))) + (4.0 * w4 * u * u * u) + eps,
        w * n * Math.sin(n * t)];
    } };
}

// ---- the eigenvalues of a symmetric matrix ------------------------------------------------------------------------
// Householder's three diagonals, then the implicit QL steps; a is n by n in rows and is spent
export function eigenvalues(a, n) {
  const d = new Float64Array(n), e = new Float64Array(n);
  for (let i = n - 1; i > 0; i--) {
    const l = i - 1, row = i * n;
    let h = 0.0, scale = 0.0;
    if (l > 0) {
      for (let k = 0; k <= l; k++) scale += Math.abs(a[row + k]);
      if (scale === 0.0) e[i] = a[row + l];
      else {
        for (let k = 0; k <= l; k++) { a[row + k] /= scale; h += a[row + k] * a[row + k]; }
        const f = a[row + l], g = f >= 0.0 ? -Math.sqrt(h) : Math.sqrt(h);
        e[i] = scale * g; h -= f * g; a[row + l] = f - g;
        let sum = 0.0;
        for (let j = 0; j <= l; j++) {
          let g2 = 0.0;
          for (let k = 0; k <= j; k++) g2 += a[(j * n) + k] * a[row + k];
          for (let k = j + 1; k <= l; k++) g2 += a[(k * n) + j] * a[row + k];
          e[j] = g2 / h; sum += e[j] * a[row + j];
        }
        const hh = sum / (h + h);
        for (let j = 0; j <= l; j++) {
          const f2 = a[row + j], g2 = e[j] - (hh * f2);
          e[j] = g2;
          for (let k = 0; k <= j; k++) a[(j * n) + k] -= (f2 * e[k]) + (g2 * a[row + k]);
        }
      }
    } else e[i] = a[row + l];
    d[i] = h;
  }
  for (let i = 0; i < n; i++) d[i] = a[(i * n) + i];
  for (let i = 1; i < n; i++) e[i - 1] = e[i];
  e[n - 1] = 0.0;
  for (let l = 0; l < n; l++) {
    for (let turn = 0; ; turn++) {
      let m = l;
      for (; m < n - 1; m++) {
        const dd = Math.abs(d[m]) + Math.abs(d[m + 1]);
        if (Math.abs(e[m]) <= 2.3e-16 * dd) break;
      }
      if (m === l) break;
      if (turn === 60) throw new Error('the QL steps do not settle');
      let g = (d[l + 1] - d[l]) / (2.0 * e[l]), r = Math.hypot(g, 1.0);
      g = (d[m] - d[l]) + (e[l] / (g + (g >= 0.0 ? Math.abs(r) : -Math.abs(r))));
      let s = 1.0, c = 1.0, p = 0.0, i = m - 1;
      for (; i >= l; i--) {
        const f = s * e[i], b = c * e[i];
        r = Math.hypot(f, g); e[i + 1] = r;
        if (r === 0.0) { d[i + 1] -= p; e[m] = 0.0; break; }
        s = f / r; c = g / r; g = d[i + 1] - p;
        r = ((d[i] - g) * s) + (2.0 * c * b); p = s * r; d[i + 1] = g + p; g = (c * r) - b;
      }
      if (r === 0.0 && i >= l) continue;
      d[l] -= p; e[l] = g; e[m] = 0.0;
    }
  }
  return d.sort();
}

// ---- the exact states ---------------------------------------------------------------------------------------------
// the free energy of the states on the grid at eps, kJ/mol
export function exactF(w, kelvin, hbar, eps = 0.0) {
  const { lo, hi, h, nt } = GRID, nu = Math.round((hi - lo) / h) + 1, n = nu * nt, L = (2.0 * Math.PI) / w.n;
  const H = new Float64Array(n * n), tr = (hbar * hbar) / (2.0 * w.m[0] * h * h), tt = (hbar * hbar) / (2.0 * w.m[1]);
  const t = Array.from({ length: nt }, (_, j) => ((j - (nt / 2)) * L) / nt);
  const TT = t.map((x) => t.map((y) => {
    let s = 0.0;
    for (let q = -nt / 2; q < nt / 2; q++) s += ((w.n * q) ** 2) * Math.cos(w.n * q * (x - y));
    return (tt * s) / nt;
  }));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nt; j++) {
    const row = ((i * nt) + j) * n;
    for (let k = 0; k < nu; k++) {
      const d = i - k;
      H[row + (k * nt) + j] += tr * (d === 0 ? (Math.PI ** 2) / 3.0 : (2.0 * (d % 2 === 0 ? 1.0 : -1.0)) / (d * d));
    }
    for (let k = 0; k < nt; k++) H[row + (i * nt) + k] += TT[j][k];
    H[row + (i * nt) + j] += w.V(lo + (i * h), t[j], eps);
  }
  const e = eigenvalues(H, n), kt = KB * kelvin;
  let z = 0.0;
  for (const x of e) z += Math.exp(-(x - e[0]) / kt);
  return e[0] - (kt * Math.log(z));
}
// the exact free energy and the stretch's mean place, which is the free energy's slope by eps
export function exact(w, kelvin, hbar, eps = 0.02) {
  const [below, at, above] = [-eps, 0.0, eps].map((x) => exactF(w, kelvin, hbar, x));
  return { F: at, R: (above - below) / (2 * eps) };
}

// ---- the classical sum, plain and spread --------------------------------------------------------------------------
// The classical ensemble under the mean of V over the draws' values at widths s (roots; zeros give V itself): the
// free energy, the stretch's mean, the mean potential, the mean of V_s - V and the springs that the two sides' pushes
// show, a motion: the mean of c (G(q + s c) - G(q - s c)) / 2 s over the mean of c^2
export function classical(w, kelvin, hbar, s = [0.0, 0.0], kind = 1) {
  const { lo, hi, fine, turns } = GRID, kt = KB * kelvin, du = (hi - lo) / (fine - 1);
  const dt = (2 * Math.PI) / (w.n * turns), values = DRAWS[kind], on = s[0] > 0.0 || s[1] > 0.0, pats = [];
  if (on) for (const [c0, w0] of values) for (const [c1, w1] of values) pats.push([c0, c1, w0 * w1]);
  const vs = new Float64Array(fine * turns), v = new Float64Array(fine * turns), ku = new Float64Array(fine * turns);
  const kt2 = new Float64Array(fine * turns);
  let least = Infinity;
  for (let i = 0; i < fine; i++) for (let j = 0; j < turns; j++) {
    const u = lo + (i * du), t = (-Math.PI / w.n) + (j * dt), at = (i * turns) + j;
    v[at] = w.V(u, t);
    if (!on) vs[at] = v[at];
    else for (const [c0, c1, wt] of pats) {
      const p = [u + (s[0] * c0), t + (s[1] * c1)], g = w.G(p[0], p[1]);
      vs[at] += wt * w.V(p[0], p[1]);
      if (s[0] > 0.0) ku[at] += (wt * c0 * g[0]) / s[0];
      if (s[1] > 0.0) kt2[at] += (wt * c1 * g[1]) / s[1];
    }
    least = Math.min(least, vs[at]);
  }
  let z = 0.0, r = 0.0, pot = 0.0, gap = 0.0, k0 = 0.0, k1 = 0.0, z0 = 0.0, gap0 = 0.0, low = Infinity;
  for (let at = 0; at < v.length; at++) low = Math.min(low, v[at]);
  for (let i = 0; i < fine; i++) for (let j = 0; j < turns; j++) {
    const at = (i * turns) + j, p = Math.exp(-(vs[at] - least) / kt), p0 = Math.exp(-(v[at] - low) / kt);
    z += p; r += p * (lo + (i * du)); pot += p * vs[at]; gap += p * (vs[at] - v[at]);
    k0 += p * ku[at]; k1 += p * kt2[at]; z0 += p0; gap0 += p0 * (vs[at] - v[at]);
  }
  const lam = (Math.sqrt((w.m[0] * kt) / (2 * Math.PI)) * Math.sqrt((w.m[1] * kt) / (2 * Math.PI))) / (hbar * hbar);
  return { F: least - (kt * Math.log(z * du * dt * lam)), R: r / z, U: pot / z, gap: gap / z, k: [k0 / z, k1 / z],
    gap0: gap0 / z0 };
}
// copies drawn of the classical ensemble under V: the stretch by its own sum over the turnings, then the turning at
// that stretch, each by the place where the summed weights pass a uniform number
export function drawn(w, kelvin, copies, uniform) {
  const { lo, hi, fine, turns } = GRID, kt = KB * kelvin, du = (hi - lo) / (fine - 1);
  const dt = (2 * Math.PI) / (w.n * turns), rows = [], sums = new Float64Array(fine);
  let low = Infinity;
  for (let i = 0; i < fine; i++) {
    const row = new Float64Array(turns);
    for (let j = 0; j < turns; j++) {
      row[j] = w.V(lo + (i * du), (-Math.PI / w.n) + (j * dt));
      low = Math.min(low, row[j]);
    }
    rows.push(row);
  }
  for (let i = 0; i < fine; i++) {
    for (let j = 0; j < turns; j++) { rows[i][j] = Math.exp(-(rows[i][j] - low) / kt); sums[i] += rows[i][j]; }
  }
  const pick = (weights, x) => {
    let total = 0.0, run = 0.0;
    for (const p of weights) total += p;
    for (let k = 0; k < weights.length; k++) {
      if (run + weights[k] >= x * total) return k + (((x * total) - run) / weights[k]) - 0.5;
      run += weights[k];
    }
    return weights.length - 0.5;
  };
  const q = new Float64Array(2 * copies);
  for (let c = 0; c < copies; c++) {
    const i = pick(sums, uniform()), row = rows[Math.min(fine - 1, Math.max(0, Math.round(i)))];
    q[2 * c] = lo + (i * du); q[(2 * c) + 1] = (-Math.PI / w.n) + (pick(row, uniform()) * dt);
  }
  return q;
}
// what a spring's own count adds past the spread potential, kJ/mol: kT ln(sinh f / f) less kT (f coth f - 1) / 2
export function counted(k, amu, kelvin, hbar) {
  if (!(k > 0.0)) return 0.0;
  const kt = KB * kelvin, f = (hbar * Math.sqrt((k * ACCEL) / amu)) / (2.0 * kt);
  return kt * (Math.log(Math.sinh(f) / f) - (0.5 * ((f / Math.tanh(f)) - 1.0)));
}
// The spread walk with no noise in it: the widths that its own springs give by `wide(k, amu, kelvin)`, the kernel's
// g_wide, found on the ensemble that they make, then the free energy, the place and the potential
export function spreadSum(w, kelvin, hbar, kind, wide) {
  let s = w.amu.map((m) => Math.sqrt(wide(0.0, m, kelvin))), c = null;
  for (let it = 0; it < 60; it++) {
    c = classical(w, kelvin, hbar, s, kind);
    const next = c.k.map((k, q) => Math.sqrt(wide(k, w.amu[q], kelvin)));
    const moved = Math.max(...next.map((x, q) => Math.abs((x / s[q]) - 1.0)));
    s = next;
    if (moved < 1e-9) break;
  }
  c = classical(w, kelvin, hbar, s, kind);
  const adds = c.k.reduce((sum, k, q) => sum + counted(k, w.amu[q], kelvin, hbar), 0.0);
  return { ...c, s, adds, F: c.F + adds, Fcl: c.F };
}

// ---- the walk -----------------------------------------------------------------------------------------------------
// N copies walked under the mean of the two sides' pushes. A copy meets no other, so a factor on the heats alone
// leaves each copy the energy it began with: the wells' bath has noise, `gamma` a ps, on each kind, and its
// temperature is steered over `hold` ps to the kind's own heat, as the kernel steers its factors. A step is half a
// kick, half a move, the bath, half a move, the pushes at fresh draws, half a kick. `draws(step)` gives a step's
// draws, two a copy, as the kernel lays them (g_fill). With spread false the walk is the classical one and the two
// sides are read alone. The start is drawn of the classical ensemble, and the noise is a small generator's of this
// file's own.
// Result: the means past `rest` ps and their errors by blocks of `block` ps: the stretch's place, the potential that
// moves the walk, V_s - V, the two heats, and the baths' temperatures at the end
export function walked(w, kelvin, s, draws, { copies = 1024, dt = 0.005, ps = 45.0, rest = 9.0, block = 3.0,
  gamma = 10.0, hold = 1.0, spread = true, seed = 1 } = {}) {
  const kt = KB * kelvin, v = new Float64Array(2 * copies), f = new Float64Array(2 * copies);
  let state = (seed * 2654435761) >>> 0;
  const uniform = () => {
    state = (state + 0x9E3779B9) >>> 0;
    let z = state;
    z = Math.imul(z ^ (z >>> 16), 0x85EBCA6B); z = Math.imul(z ^ (z >>> 13), 0xC2B2AE35); z ^= z >>> 16;
    return ((z >>> 0) + 0.5) / 4294967296;
  };
  const normal = () => Math.sqrt(-2.0 * Math.log(uniform())) * Math.cos(2.0 * Math.PI * uniform());
  const q = drawn(w, kelvin, copies, uniform);
  for (let i = 0; i < 2 * copies; i++) v[i] = normal() * Math.sqrt(kt / w.m[i % 2]);
  const bath = [kelvin, kelvin], e = Math.exp(-gamma * dt), steps = Math.round(ps / dt), blocks = [];
  const per = Math.round(block / dt);
  let acc = [0, 0, 0, 0, 0], count = 0, pot = 0.0, gap = 0.0;
  const pushes = (step) => {
    const c = draws(step);
    pot = 0.0; gap = 0.0;
    for (let i = 0; i < copies; i++) {
      const u = q[2 * i], t = q[(2 * i) + 1], d0 = s[0] * c[2 * i], d1 = s[1] * c[(2 * i) + 1];
      const a = w.G(u + d0, t + d1), b = w.G(u - d0, t - d1), mid = w.V(u, t);
      const two = 0.5 * (w.V(u + d0, t + d1) + w.V(u - d0, t - d1)), g = spread ? null : w.G(u, t);
      pot += (spread ? two : mid) / copies; gap += (two - mid) / copies;
      f[2 * i] = spread ? -0.5 * (a[0] + b[0]) : -g[0]; f[(2 * i) + 1] = spread ? -0.5 * (a[1] + b[1]) : -g[1];
    }
  };
  const heats = () => {
    const h = [0.0, 0.0];
    for (let i = 0; i < 2 * copies; i++) h[i % 2] += (w.m[i % 2] * v[i] * v[i]) / (KB * copies);
    return h;
  };
  pushes(0);
  for (let step = 0; step < steps; step++) {
    for (let i = 0; i < 2 * copies; i++) { v[i] += (0.5 * dt * f[i]) / w.m[i % 2]; q[i] += 0.5 * dt * v[i]; }
    const before = heats();
    for (let i = 0; i < 2 * copies; i++) {
      const k = i % 2;
      v[i] = (e * v[i]) + (Math.sqrt(((1.0 - (e * e)) * KB * Math.max(bath[k], 0.0)) / w.m[k]) * normal());
    }
    const after = heats(), heat = [0.5 * (before[0] + after[0]), 0.5 * (before[1] + after[1])];
    for (let i = 0; i < 2 * copies; i++) q[i] += 0.5 * dt * v[i];
    pushes(step + 1);
    for (let i = 0; i < 2 * copies; i++) v[i] += (0.5 * dt * f[i]) / w.m[i % 2];
    if (hold > 0.0) for (let k = 0; k < 2; k++) bath[k] += (dt / hold) * (kelvin - heat[k]);
    if (step * dt >= rest) {
      let place = 0.0;
      for (let i = 0; i < copies; i++) place += q[2 * i] / copies;
      acc = [acc[0] + place, acc[1] + pot, acc[2] + gap, acc[3] + heat[0], acc[4] + heat[1]];
      count++;
      if ((step + 1) % per === 0) { blocks.push(acc.map((x) => x / count)); acc = [0, 0, 0, 0, 0]; count = 0; }
    }
  }
  const mean = (k) => blocks.reduce((x, b) => x + b[k], 0.0) / blocks.length;
  const err = (k) => Math.sqrt(blocks.reduce((x, b) => x + ((b[k] - mean(k)) ** 2), 0.0)
    / (blocks.length * (blocks.length - 1)));
  const names = ['R', 'U', 'gap', 'heatR', 'heatT'];
  return { ...Object.fromEntries(names.flatMap((nm, k) => [[nm, mean(k)], [`${nm}_err`, err(k)]])), bath };
}
