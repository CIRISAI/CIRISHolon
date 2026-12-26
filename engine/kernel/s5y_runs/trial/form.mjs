// Trial of y_fit (briefs/GROWN.md, B3): one function of a contact, added over a pair's four contacts, for all that
// the field and the walls leave of a pair's exact energy. usage: node form.mjs [--pairs pairs.json]
// It reads the pairs beside it, takes the field's charge and the walls from the S5x kernel's own fit, forms the
// numbers at every rate and ridge of the grid, and prints the errors: on the pairs of the fit, on each pair left out
// of it, on the last walks' pairs under the numbers formed before them, and on the pairs of after.json, which walks
// under the numbers of all the pairs visited and no fit has seen.
import fs from 'node:fs';
import * as C from '../../cross5x.mjs';
import * as S from '../../scripts5x.mjs';
import { bankRecord } from '../../law5l.mjs';
const KT = 9.278758e-4, CUT = 8, BAND = 2, K = 4, D = 5;   // hartree at 293 K; bohr; the powers and the degree
const named = process.argv.indexOf('--pairs');
const file = named > 0 ? process.argv[named + 1] : new URL('./pairs.json', import.meta.url);
const map = JSON.parse(fs.readFileSync(file, 'utf8'));
export const kinds = Object.keys(map.counts);
export const rows = map.pairs.map(([k, e, ...c]) => ({ k, e, c }));
const m5 = S.fresh(new WebAssembly.Module(fs.readFileSync(new URL('../../kernel_s5x.wasm', import.meta.url))));
m5.X.m_boot(); m5.X.k_reset(); C.fitted(m5);
const q = m5.d.getFloat64(S.XMAP5 + 16, true);
const wall = [0, 1, 2].map((k) => [m5.X.x_const(2 * k), m5.X.x_const(2 * k + 1)]);
const U = bankRecord(m5.d, 1).E;   // kJ/mol a hartree, the law's own unit

const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.sqrt(dot(a, a)), unit = (a) => a.map((v) => v / len(a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// the four contacts of a pair as (r, c, p, w): the distance, the cosine at the hydrogen, the direction along the
// acceptor's bisector, and 2 (u n)^2 + p^2 - 1
const ORDER = [[1, 0, 3, 4, 5], [2, 0, 3, 4, 5], [4, 3, 0, 1, 2], [5, 3, 0, 1, 2]];
const contacts = (s) => ORDER.map((o) => o.map((i) => s[i])).map(([h, od, oa, h1, h2]) => {
  const v = sub(h, oa), r = len(v), u = unit(v), v1 = sub(h1, oa), v2 = sub(h2, oa);
  const c = -dot(unit(sub(od, h)), u), p = dot(u, unit(v1.map((x, i) => x + v2[i]))), n = dot(u, unit(cross(v1, v2)));
  return [r, c, p, 2 * n * n + p * p - 1];
});
const base = (s) => {
  let f = 0, w = 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const r = len(sub(s[i], s[3 + j])), [a, b] = wall[(i > 0) + (j > 0)];
    f += (i ? q : -2 * q) * (j ? q : -2 * q) / r;
    w += a * Math.exp(-b * r);
  }
  return f + w;
};
const sw = (r) => { if (r <= CUT - BAND) return 1; if (r >= CUT) return 0; const x = (r - CUT + BAND) / BAND;
  return 1 - 10 * x ** 3 + 15 * x ** 4 - 6 * x ** 5; };
export const terms = [];
for (let k = 1; k <= K; k++) for (let d = 0; 2 * d <= D; d++) for (let b = 0; b + 2 * d <= D; b++)
  for (let a = 0; a + b + 2 * d <= D; a++) terms.push([k, a, b, d]);
const M = terms.length;
// a pair with its contacts inside the cut, its remainder and its weight
export const laid = (p) => {
  const s = [0, 1, 2, 3, 4, 5].map((i) => p.c.slice(3 * i, 3 * i + 3));
  p.f = contacts(s).filter((c) => c[0] < CUT);
  p.y = p.e - base(s);
  p.w = 1 / (1 + Math.max(0, p.e) / (4 * KT));
  return p;
};
rows.forEach(laid);
const row = (p, rate) => {
  const v = new Float64Array(M);
  for (const [r, c, b, w] of p.f) {
    const x = Math.exp(-rate * r), s = sw(r);
    for (let i = 0; i < M; i++) { const [k, a, e, d] = terms[i]; v[i] += s * x ** k * c ** a * b ** e * w ** d; }
  }
  return v;
};
// ridge least squares on features scaled to their root mean square, by Cholesky; the error of a pair left out is
// e / (1 - h), h = |L^-1 z|^2
export function fit(list, rate, lam) {
  const n = list.length, X = list.map((p) => row(p, rate)), s = new Float64Array(M), g = new Float64Array(M);
  for (let j = 0; j < M; j++) {
    for (let i = 0; i < n; i++) s[j] += X[i][j] ** 2;
    s[j] = 1 / Math.sqrt(s[j] / n || 1);
  }
  const Z = X.map((r, i) => r.map((v, j) => v * s[j] * list[i].w));
  const N = Array.from({ length: M }, () => new Float64Array(M));
  for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) {
    g[j] += Z[i][j] * list[i].y * list[i].w;
    for (let l = 0; l <= j; l++) N[j][l] += Z[i][j] * Z[i][l];
  }
  for (let j = 0; j < M; j++) N[j][j] += lam * M;
  for (let j = 0; j < M; j++) for (let i = j; i < M; i++) {
    let t = N[i][j]; for (let k = 0; k < j; k++) t -= N[i][k] * N[j][k];
    N[i][j] = i === j ? Math.sqrt(t) : t / N[j][j];
  }
  const down = (v) => { const x = new Float64Array(M); for (let i = 0; i < M; i++) { let t = v[i];
    for (let k = 0; k < i; k++) t -= N[i][k] * x[k]; x[i] = t / N[i][i]; } return x; };
  const u = down(g), x = new Float64Array(M);
  for (let i = M - 1; i >= 0; i--) {
    let t = u[i]; for (let k = i + 1; k < M; k++) t -= N[k][i] * x[k];
    x[i] = t / N[i][i];
  }
  const at = Z.map((z, i) => z.reduce((t, v, j) => t + v * x[j], 0) - list[i].y * list[i].w);
  const left = Z.map((z, i) => at[i] / (1 - down(z).reduce((t, v) => t + v * v, 0)));
  return { C: x.map((v, j) => v * s[j]), rate, lam, at, left };
}
const rms = (a) => Math.sqrt(a.reduce((t, v) => t + v * v, 0) / a.length);
const RATES = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0], RIDGES = [1e-10, 1e-9, 1e-8, 1e-7, 1e-6, 1e-5];
export const best = (list) => {
  let b = null;
  for (const r of RATES) for (const l of RIDGES) {
    const f = fit(list, r, l);
    f.loss = rms(f.left);
    if (!b || f.loss < b.loss) b = f;
  }
  return b;
};
export const read = (f, p) => row(p, f.rate).reduce((t, v, j) => t + v * f.C[j], 0) - p.y;

const all = best(rows), bound = rows.map((_, i) => i).filter((i) => rows[i].e < 0);
console.log(`${rows.length} pairs: ${kinds.map((k) => `${map.counts[k]} ${k}`).join(', ')}`);
const aside = [0.4, 0.8].map((r) => `${(rms(fit(rows, r, 1e-7).left) * U).toFixed(3)} at ${r}`);
console.log(`${M} numbers; rate ${all.rate} a bohr, ridge ${all.lam}; the weighted error of a pair left out ` +
  `${(all.loss * U).toFixed(3)} kJ/mol, ${aside.join(' and ')} with the ridge 1e-7`);
console.log(`the ${bound.length} bound pairs: ${(rms(bound.map((i) => all.at[i])) * U).toFixed(3)} at the pairs, ` +
  `${(rms(bound.map((i) => all.left[i])) * U).toFixed(3)} left out`);
const last = map.counts[kinds.at(-1)], before = rows.slice(0, -last), seen = rows.slice(-last), first = best(before);
const miss = seen.map((p) => read(first, p) * U);
console.log(`numbers formed on the ${before.length} pairs before the last walks (rate ${first.rate}, ridge ` +
  `${first.lam}) read the ${last} pairs those walks visited within ${rms(miss).toFixed(3)} kJ/mol, the largest ` +
  `miss ${Math.max(...miss.map(Math.abs)).toFixed(2)}`);
const none = seen.filter((p) => p.f.length === 0);
console.log(`${none.length} of them have no contact inside the cut: field and walls alone miss by ` +
  `${(rms(none.map((p) => p.y)) * U).toFixed(3)}`);
const file2 = new URL('./after.json', import.meta.url), SHELL = [0, 2.75, 3.1, 3.6, 4.5, 6.0], A0 = 0.529177210544;
const later = JSON.parse(fs.readFileSync(file2, 'utf8')).pairs.map(([k, e, ...c]) => laid({ k, e, c }));
const apart = (p) => A0 * len(sub(p.c.slice(9, 12), p.c.slice(0, 3))), off = later.map((p) => read(all, p) * U);
console.log(`the numbers of all ${rows.length} pairs read the ${later.length} pairs their own walks visited afterwards ` +
  `within ${rms(off).toFixed(3)} kJ/mol, the largest miss ${Math.max(...off.map(Math.abs)).toFixed(2)}`);
for (let i = 0; i < 5; i++) {
  const on = later.map((_, j) => j).filter((j) => apart(later[j]) >= SHELL[i] && apart(later[j]) < SHELL[i + 1]);
  const mean = (v) => v.reduce((t, x) => t + x, 0) / v.length;
  console.log(`  oxygens ${SHELL[i]} to ${SHELL[i + 1]} angstrom apart: ${on.length} pairs, ` +
    `${mean(on.map((j) => later[j].e * U)).toFixed(1)} kJ/mol in the mean; within ` +
    `${rms(on.map((j) => off[j])).toFixed(3)}, ${mean(on.map((j) => off[j])).toFixed(3)} in the mean`);
}
