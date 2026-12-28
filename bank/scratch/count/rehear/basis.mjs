// On trial: the terms that the factor's smooth functions are laid on, and least squares with every row left out once.
// The fluid's terms are of the density r, g/cm3, and of u = 300/T; s = r/(r + 0.1) is the share of a fluid's count
// that its bound waters hold, which rises fast in thin steam and stands near 1 in the liquid. Ice's are of T and of
// the volume a molecule, in cubic angstrom, from 31.
// REGION names the part of the fluid that a density stands in: the function's error is formed for each part.
export const REGION = (r) => (r < 0.2 ? 'thin' : r < 0.8 ? 'mid' : 'liquid');
export const TERMS = {
  1: () => 1.0,
  r: (q) => q.r, r2: (q) => q.r * q.r, r3: (q) => q.r ** 3,
  u: (q) => 300.0 / q.T, u2: (q) => (300.0 / q.T) ** 2, ru: (q) => (q.r * 300.0) / q.T, r2u: (q) => (q.r * q.r * 300.0) / q.T,
  ru2: (q) => q.r * ((300.0 / q.T) ** 2), T: (q) => q.T / 300.0, rT: (q) => (q.r * q.T) / 300.0,
  s: (q) => q.r / (q.r + 0.1), su: (q) => ((q.r / (q.r + 0.1)) * 300.0) / q.T, sT: (q) => ((q.r / (q.r + 0.1)) * q.T) / 300.0,
  s2: (q) => (q.r / (q.r + 0.1)) ** 2,
  t: (q) => q.T / 100.0, t2: (q) => (q.T / 100.0) ** 2, t3: (q) => (q.T / 100.0) ** 3, v: (q) => q.v - 31.0, tv: (q) => ((q.T / 100.0) * (q.v - 31.0)),
  w: (q) => (q.Tw ?? q.T) / 100.0,
};
export const value = (fit, q) => fit.terms.reduce((s, name, k) => s + (fit.coef[k] * TERMS[name](q)), 0.0);

// least squares by the normal equations, solved by elimination with pivots
function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    if (Math.abs(M[c][c]) < 1e-14) return null;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}
export function lay(terms, rows, y) {
  const X = rows.map((q) => terms.map((name) => TERMS[name](q))), n = terms.length;
  const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => X.reduce((s, x) => s + (x[i] * x[j]), 0.0)));
  const b = Array.from({ length: n }, (_, i) => X.reduce((s, x, k) => s + (x[i] * y[k]), 0.0));
  const coef = solve(A, b);
  return coef && { terms, coef };
}
// every group left out once: the root mean square of what the function laid on the others misses its rows by. A
// group is the rows of one walk, which share their spectrum's noise, so they are left out together.
export function left(terms, rows, y, group) {
  const names = [...new Set(rows.map(group))], each = rows.map(() => 0.0); let s = 0.0, n = 0, most = 0.0;
  for (const g of names) {
    const keep = rows.map((q, i) => i).filter((i) => group(rows[i]) !== g);
    if (keep.length <= terms.length) return null;
    const f = lay(terms, keep.map((i) => rows[i]), keep.map((i) => y[i]));
    if (!f) return null;
    rows.forEach((q, i) => { if (group(q) === g) { const d = value(f, q) - y[i]; s += d * d; n++; most = Math.max(most, Math.abs(d)); each[i] = d; } });
  }
  return { rms: Math.sqrt(s / n), most, each };
}
