// Line three's shared words (on trial): draws, the rigid body's numbers, free rings of copies, the table of second
// slopes and its springs, the count's weight. Angstrom and radian for places, kJ/mol, g/mol, ps; a spring is w² in
// ps⁻².
import { GAS, HB, MO, MH, M, spun } from './lib.mjs';

export { GAS, HB, MO, MH, M, spun };

// ---- draws (sfc32): u in (0, 1), nor a normal, unit(n) a direction -------------------------------------------------
export function draws(seed) {
  let a = (0x9E3779B9 ^ Math.imul(seed | 0, 0x85EBCA6B)) | 0, b = 0x243F6A88 | 0, c = 0xB7E15162 | 0, d = 1;
  const next = () => {
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); c = (c + t) | 0;
    return t >>> 0;
  };
  for (let i = 0; i < 24; i++) next();
  const u = () => (next() + 0.5) / 4294967296;
  let keep = null;
  const nor = () => {
    if (keep !== null) { const k = keep; keep = null; return k; }
    const r = Math.sqrt(-2 * Math.log(u())), t = 2 * Math.PI * u();
    keep = r * Math.sin(t);
    return r * Math.cos(t);
  };
  const unit = (n) => { const v = Array.from({ length: n }, nor), l = Math.hypot(...v); return v.map((x) => x / l); };
  return { u, nor, unit, next };
}
// rows x, y, z of the axes of a unit quaternion
export const mat = ([a, b, c, d]) => [1 - 2 * (c * c + d * d), 2 * (b * c + a * d), 2 * (b * d - a * c),
  2 * (b * c - a * d), 1 - 2 * (b * b + d * d), 2 * (c * d + a * b), 2 * (b * d + a * c), 2 * (c * d - a * b),
  1 - 2 * (b * b + c * c)];

// ---- the body ------------------------------------------------------------------------------------------------------
// its moments about its own x, y, z and its atoms' second moments along them, g/mol nm²
export function bodyOf({ x, zo, zh }) {
  const I = [2 * MH * zh * zh + MO * zo * zo, 2 * MH * (zh * zh + x * x) + MO * zo * zo, 2 * MH * x * x]
    .map((v) => v * 0.01);
  const S2 = [2 * MH * x * x, 0, MO * zo * zo + 2 * MH * zh * zh].map((v) => v * 0.01);
  return { x, zo, zh, I, S2, mass: [M, M, M, ...I], u: [10 / Math.sqrt(M), 10 / Math.sqrt(M), 10 / Math.sqrt(M),
    ...I.map((v) => 1 / Math.sqrt(v))] };
}

// ---- free rings ----------------------------------------------------------------------------------------------------
// The turnings of a free ring of P copies at kT with hbar² times lam: a walk of small turns under the links' own
// weights, exp(sum_k W_k e_k·e'_k), W_k = S2_k P kT / (lam hbar²) (pairring2.mjs). `held` rings are kept, and each is
// swept `sweeps` times before a use. plant 'moments' puts the moments of inertia in the second moments' place.
export function turnRings(P, kT, lam, body, rnd, { held = 256, sweeps = 4, plant = null } = {}) {
  const c = (P * kT) / (lam * HB * HB), S2 = plant === 'moments' ? body.I : body.S2, W = S2.map((s) => s * c);
  const rings = Array.from({ length: held }, () => { const r = new Float64Array(9 * P); for (let s = 0; s < P; s++) { r[9 * s] = 1; r[9 * s + 4] = 1; r[9 * s + 8] = 1; } return r; });
  const link = (r, i, q, j) => {
    let e = 0;
    for (let k = 0; k < 3; k++) if (W[k]) e += W[k] * (r[9 * i + 3 * k] * q[9 * j + 3 * k] + r[9 * i + 3 * k + 1] * q[9 * j + 3 * k + 1] + r[9 * i + 3 * k + 2] * q[9 * j + 3 * k + 2]);
    return e;
  };
  const step = 2.2 / Math.sqrt(2 * Math.min(...W.filter((w) => w > 0)) + 1e-9), n9 = new Float64Array(9), tmp = new Float64Array(9 * P);
  let took = 0, tried = 0;
  const rot = (ax, th) => {
    const [a, b, d] = ax, cs = Math.cos(th), sn = Math.sin(th), o = 1 - cs;
    n9[0] = cs + a * a * o; n9[1] = a * b * o - d * sn; n9[2] = a * d * o + b * sn; n9[3] = a * b * o + d * sn; n9[4] = cs + b * b * o; n9[5] = b * d * o - a * sn; n9[6] = a * d * o - b * sn; n9[7] = b * d * o + a * sn; n9[8] = cs + d * d * o;
  };
  // copy i of r turned by n9 into t at copy j
  const turned = (r, i, t, j) => { for (let k = 0; k < 3; k++) { const x = r[9 * i + 3 * k], y = r[9 * i + 3 * k + 1], z = r[9 * i + 3 * k + 2]; t[9 * j + 3 * k] = n9[0] * x + n9[1] * y + n9[2] * z; t[9 * j + 3 * k + 1] = n9[3] * x + n9[4] * y + n9[5] * z; t[9 * j + 3 * k + 2] = n9[6] * x + n9[7] * y + n9[8] * z; } };
  const sweep = (r) => {
    for (let s = 0; s < P; s++) {
      const i = (rnd.u() * P) | 0, n = 1 + ((rnd.u() * Math.max(1, P / 2)) | 0), ax = rnd.unit(3), th = step * (2 * rnd.u() - 1);
      if (n >= P) continue;
      const first = i, last = (i + n - 1) % P, dn = (first + P - 1) % P, up = (last + 1) % P;
      rot(ax, th); turned(r, first, tmp, 0); if (n > 1) turned(r, last, tmp, 1);
      const was = link(r, dn, r, first) + link(r, last, r, up), now = link(r, dn, tmp, 0) + link(tmp, n > 1 ? 1 : 0, r, up);
      tried++;
      if (now >= was || rnd.u() < Math.exp(now - was)) { took++; for (let j = 0, k = first; j < n; j++, k = (k + 1) % P) turned(r, k, r, k); }
    }
  };
  if (P > 1) for (const r of rings) for (let k = 0; k < 48; k++) sweep(r);
  // a ring's shape for a use, its mean turning made the unit: out[9s..] the rows of copy s in the mean's own frame
  const mean = new Float64Array(9), out = new Float64Array(9 * P);
  const draw = () => {
    const r = rings[(rnd.u() * held) | 0];
    if (P > 1) for (let k = 0; k < sweeps; k++) sweep(r);
    mean.fill(0);
    for (let s = 0; s < P; s++) for (let k = 0; k < 9; k++) mean[k] += r[9 * s + k];
    // z, then x made square to it, then y: the mean axes
    let l = Math.hypot(mean[6], mean[7], mean[8]); const z = [mean[6] / l, mean[7] / l, mean[8] / l];
    const on = mean[0] * z[0] + mean[1] * z[1] + mean[2] * z[2]; let x = [mean[0] - on * z[0], mean[1] - on * z[1], mean[2] - on * z[2]]; l = Math.hypot(...x); x = x.map((v) => v / l);
    const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], B = [x, y, z];
    for (let s = 0; s < P; s++) for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) out[9 * s + 3 * k + j] = r[9 * s + 3 * k] * B[j][0] + r[9 * s + 3 * k + 1] * B[j][1] + r[9 * s + 3 * k + 2] * B[j][2];
    return out;
  };
  return { draw, rate: () => took / Math.max(1, tried), W, sweepOne: () => sweep(rings[0]), ring0: rings[0] };
}
// The places of a free ring of P copies about its mean place, a mass `mass` at kT, hbar² whole: angstrom, by its
// normal modes. fill(out) lays 3P numbers, copy by copy; a ring at lam hbar² is sqrt(lam) times it.
export function placeRings(P, kT, mass, rnd) {
  const B = new Float64Array(P * P);
  for (let k = 1; k < P; k++) {
    const sd = Math.sqrt((HB * HB) / (4 * mass * P * kT * Math.sin(Math.PI * k / P) ** 2)) * 10;   // angstrom
    for (let q = 0; q < P; q++) B[k * P + q] = sd * (2 * k === P ? (q % 2 ? -1 : 1) / Math.sqrt(P) : 2 * k < P ? Math.sqrt(2 / P) * Math.cos(2 * Math.PI * k * q / P) : Math.sqrt(2 / P) * Math.sin(2 * Math.PI * k * q / P));
  }
  return (out) => {
    out.fill(0, 0, 3 * P);
    for (let y = 0; y < 3; y++) for (let k = 1; k < P; k++) { const a = rnd.nor(); for (let q = 0; q < P; q++) out[3 * q + y] += a * B[k * P + q]; }
    return out;
  };
}
// the copies' axes: shape (rows in the mean's frame) laid on the axes a
export function layTurn(shape, s, a, out) {
  for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) out[3 * k + j] = shape[9 * s + 3 * k] * a[j] + shape[9 * s + 3 * k + 1] * a[3 + j] + shape[9 * s + 3 * k + 2] * a[6 + j];
  return out;
}

// ---- springs -------------------------------------------------------------------------------------------------------
// the springs of a symmetric table, by Jacobi's turns
export function springs(H) {
  const n = H.length, a = H.map((r) => Float64Array.from(r));
  for (let s = 0; s < 60; s++) {
    let off = 0, on = 0;
    for (let i = 0; i < n; i++) { on += a[i][i] ** 2; for (let j = 0; j < i; j++) off += a[i][j] ** 2; }
    if (off <= 1e-26 * on || off === 0) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), z = t * c;
      for (let k = 0; k < n; k++) { const u = a[k][p], v = a[k][q]; a[k][p] = c * u - z * v; a[k][q] = z * u + c * v; }
      for (let k = 0; k < n; k++) { const u = a[p][k], v = a[q][k]; a[p][k] = c * u - z * v; a[q][k] = z * u + c * v; }
    }
  }
  return a.map((r, i) => r[i]).sort((x, y) => x - y);
}
// The table of second slopes of a body's six motions at (c, a), by the slopes at twelve places beside it, each motion
// weighed by its mass: ps⁻². grad(c, a, g) lays the six slopes (kJ/mol/A, kJ/mol/rad) and returns the energy.
const HT = 0.004, HR = 0.004;
export function tableOf(grad, c, a, u, H = Array.from({ length: 6 }, () => new Float64Array(6))) {
  const gp = new Float64Array(6), gm = new Float64Array(6), d = [0, 0, 0];
  for (let k = 0; k < 6; k++) {
    const h = k < 3 ? HT : HR;
    for (const [s, g] of [[1, gp], [-1, gm]]) {
      if (k < 3) { const cc = c.slice(); cc[k] += s * h; grad(cc, a, g); } else { d[0] = d[1] = d[2] = 0; d[k - 3] = s * h; grad(c, spun(a, d), g); }
    }
    for (let i = 0; i < 6; i++) H[i][k] = (gp[i] - gm[i]) / (2 * h);
  }
  for (let i = 0; i < 6; i++) for (let j = 0; j <= i; j++) { const v = 0.5 * (H[i][j] + H[j][i]) * u[i] * u[j]; H[i][j] = H[j][i] = v; }
  return H;
}

// ---- the count's weight ----------------------------------------------------------------------------------------------
// of a spring w² (ps⁻²) at kT, hbar² times lam: D = ln(sinh y / y), y = hbar w / 2kT; of a spring that pushes away
// ln(max(0.02, sin(min(y, 3.1)) / y)) (pairmean.mjs). en is its energy over kT, y dD/dy.
export function weight(l, kT, lam = 1, hb = HB) {
  const y2 = Math.abs(l) * lam * (hb / (2 * kT)) ** 2, y = Math.sqrt(y2);
  if (y < 1e-4) return (l > 0 ? y2 : -y2) / 6;
  if (l > 0) return y + Math.log(-Math.expm1(-2 * y) / (2 * y));
  return Math.log(Math.max(0.02, Math.sin(Math.min(y, 3.1)) / y));
}
export function energyOf(l, kT, lam = 1, hb = HB) {
  const y2 = Math.abs(l) * lam * (hb / (2 * kT)) ** 2, y = Math.sqrt(y2);
  if (y < 1e-4) return (l > 0 ? y2 : -y2) / 3;
  if (l > 0) return y / Math.tanh(y) - 1;
  if (Math.sin(Math.min(y, 3.1)) / y <= 0.02) return 0;
  return y > 3.1 ? -1 : y / Math.tan(y) - 1;
}

// ---- means with errors -----------------------------------------------------------------------------------------------
// f(rows) -> a list of numbers; the reading over all rows and its error by `blocks` blocks left out one at a time
export function jack(n, f, blocks = 16) {
  const all = f(0, n, -1, -1), per = [];
  for (let b = 0; b < blocks; b++) per.push(f(0, n, Math.floor(n * b / blocks), Math.floor(n * (b + 1) / blocks)));
  return all.map((v, k) => { const mn = per.reduce((s, p) => s + p[k], 0) / blocks; return [v, Math.sqrt(((blocks - 1) / blocks) * per.reduce((s, p) => s + (p[k] - mn) ** 2, 0))]; });
}
