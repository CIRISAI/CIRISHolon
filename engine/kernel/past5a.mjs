// The part of three waters past second order, one word on every row of the law's triples (briefs/EIGHT.md, part 8).
// What CCSD(T) holds of a triple over second order is solved on some 1,230 triples: the law's own `deep` rows and the
// draws of past_runs/ (list.json, and *.jsonl as the solves were written). It has three parts, formed together:
//   the field's own third (what the charges and the bending of three waters hold less their pairs') at one strength.
//     A lone water's dipole squared times its answer is 2.9% less by CCSD(T) than by second order, and the solves of
//     three waters say the same;
//   the far third, C9's, at one strength;
//   the near third's own 748 squares and products (SPREAD.md's law, scripts5s.mjs PLACES).
// The first and the third are handed as a word on all of the map's triples, which the forming reads beside the solve
// and the arms' word. The second goes to C9 itself: the deep rows take the far third at its strength, and the
// kernel's own line through them gives C9.
//   The form b makes least   sum over the solves ((y - a.b)/s)^2  +  L [ mean over the map's rows ((a.b)/s)^2
//                            + E sum over the numbers b_k^2 mean over the map's rows (a_k/s)^2 ].
//   So every row of the map stands as a solve whose answer is nothing, all of them together of the weight L, and each
//   number is held by E of its own share of it. s is a size a shell of the triple's middle side. The two strengths
//   are held by nothing.
// usage: node past5a.mjs OUT.json [--map map5a.json] [--runs past_runs] [--wide W] [--folds]    (from engine/kernel)
//   OUT.json   { rows, by, solves, field, c9, thirds: [28,085 words, kJ/mol], deep: [[row, kJ/mol], ...] }, bound to
//              the map's rows as the arms' words are; field and c9 the two strengths, a unit of law 7's own,
//              whose module is read: this tier's own C9 is what the call makes
//   --wide     what the far third grows by in the wider space, 1 if none is given
//   --folds    ten folds of whole groups (a draw with its twin; near copies of the older rows) and what they leave
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from './map5a.mjs';
import * as S from './scripts5s.mjs';

const here = dirname(fileURLToPath(import.meta.url)), KJ = 2625.499639479163, B0 = 0.529177210903;
export const EDGES = [2.9, 3.2, 3.6, 4.0, 4.6, 5.6];                         // the middle side's shells, angstrom
export const SIZES = [0.02, 0.012, 0.012, 0.008, 0.004, 0.002, 0.001];        // kJ/mol
export const HOLD = 10.0, OWN = 1.0, K = S.PLACES.length, N = K + 2;         // L, E, 748, and the two strengths
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const sides = (c) => [[0, 1], [0, 2], [1, 2]].map(([a, b]) => B0
  * Math.hypot(...[0, 1, 2].map((k) => c[(9 * a) + k] - c[(9 * b) + k]))).sort((p, q) => p - q);
export const shellOf = (c) => { const m = sides(c)[1]; return EDGES.filter((e) => m >= e).length; };

// ---- the columns: what the near third of a triple less its pairs' is, a unit of each number, kJ/mol ---------------
// what a partner's field and moments lay into a water's four kinds, the field at full weight
function felt([x, y, z], F, v) {
  const e = F.map((f) => [dot(f, x), dot(f, y), dot(f, z)]), two = (c) => (e[1][c] + e[2][c]) - (2.0 * e[0][c]);
  const put = (k, at, ...n) => n.forEach((t, i) => { v[k][at + i] += t; });
  put(0, 19, e[0][2], two(2), e[1][0] - e[2][0]);
  put(1, 12, e[0][0], two(0), e[1][2] - e[2][2]);
  put(2, 8, e[0][1], two(1));
  put(3, 3, e[1][1] - e[2][1]);
  return v;
}
export function columns(law, c, out = new Float64Array(N)) {
  const { w, of } = S.around(law, c, { every: true });
  out.fill(0.0);
  w.forEach((a, i) => {
    const [u, v] = of[i].map((p) => felt(a.axes, p.f, p.v));
    S.PLACES.forEach(([k, m, n], q) => {
      out[q] += KJ * (m === n ? u[k][m] * v[k][m] : (u[k][m] * v[k][n]) + (u[k][n] * v[k][m]));
    });
  });
  const pair = (a, b) => S.answerOf(law, [...c.slice(9 * a, (9 * a) + 9), ...c.slice(9 * b, (9 * b) + 9)]).bend;
  const all = S.answerOf(law, c);
  out[K] = KJ * (((all.bend - pair(0, 1)) - pair(0, 2)) - pair(1, 2));
  out[K + 1] = KJ * all.far;
  return out;
}
// ---- the solves ---------------------------------------------------------------------------------------------------
// the map's own rows past second order, and the draws of a folder: list.json { id, x } and *.jsonl { id, tier, why,
// said }, said the triple's third by the field, second order, CCSD and CCSD(T)
export function solves(law, file, dir) {
  const out = [];
  for (let i = 0; i < file.counts.thirds; i++) {
    const r = M.rowOf(file, 'thirds', i);
    if (r.deep === null) continue;
    const c = Array.from(r.c);
    out.push({ from: 'map', id: `map:${i}`, row: i, c, y: r.deep });
  }
  const list = JSON.parse(readFileSync(join(dir, 'list.json'), 'utf8')), got = new Map();
  const x = new Map(list.map((p) => [String(p.id), p.x]));
  for (const f of readdirSync(dir).filter((q) => q.endsWith('.jsonl')).sort()) {
    for (const l of readFileSync(join(dir, f), 'utf8').split('\n').filter(Boolean)) {
      const r = JSON.parse(l);
      if (r.tier === 'c' && r.why === 0 && x.has(String(r.id))) got.set(String(r.id), r.said[3] - r.said[1]);
    }
  }
  for (const [id, c] of x) if (got.has(id)) out.push({ from: 'draw', id, c, y: got.get(id) });
  return out;
}
// ---- the form -----------------------------------------------------------------------------------------------------
// the lower triangle of the sum of weighted squares of rows, added to H; rows is a flat array of n rows of N numbers
function squares(H, rows, n, w) {
  const L = 64, t = new Float64Array(L);
  for (let at = 0; at < n; at += L) {
    const m = Math.min(L, n - at);
    for (let a = 0; a < N; a++) {
      for (let r = 0; r < m; r++) t[r] = rows[((at + r) * N) + a] * w[at + r];
      for (let b = 0; b <= a; b++) {
        let s = 0.0;
        for (let r = 0; r < m; r++) s += t[r] * rows[((at + r) * N) + b];
        H[(a * N) + b] += s;
      }
    }
  }
}
function solved(H, v) {                       // H b = v by its lower triangle, in place
  for (let a = 0; a < N; a++) {
    for (let b = 0; b <= a; b++) {
      let s = H[(a * N) + b];
      for (let k = 0; k < b; k++) s -= H[(a * N) + k] * H[(b * N) + k];
      if (a !== b) { H[(a * N) + b] = s / H[(b * N) + b]; continue; }
      if (!(s > 0.0)) throw new Error(`the form's square ${a} is ${s}`);
      H[(a * N) + a] = Math.sqrt(s);
    }
  }
  const b = Float64Array.from(v);
  for (let a = 0; a < N; a++) {
    for (let k = 0; k < a; k++) b[a] -= H[(a * N) + k] * b[k];
    b[a] /= H[(a * N) + a];
  }
  for (let a = N - 1; a >= 0; a--) {
    for (let k = a + 1; k < N; k++) b[a] -= H[(k * N) + a] * b[k];
    b[a] /= H[(a * N) + a];
  }
  return b;
}
// the map's share: the mean over its rows of the weighted squares
export function holdOf(A, shell) {
  const H = new Float64Array(N * N), n = shell.length;
  squares(H, A, n, Float64Array.from(shell, (s) => 1.0 / (SIZES[s] * SIZES[s] * n)));
  return H.fill(0.0, K * N);                                               // the two strengths are held by nothing
}
export function formed(P, rows, hold = HOLD, own = OWN) {     // rows: [{ a, s, y }]
  const H = P.map((x) => hold * x), v = new Float64Array(N), flat = new Float64Array(rows.length * N);
  for (let k = 0; k < K; k++) H[(k * N) + k] *= 1.0 + own;
  rows.forEach((r, i) => {
    const w = r.y / (SIZES[r.s] ** 2);
    flat.set(r.a, i * N);
    for (let k = 0; k < N; k++) v[k] += w * r.a[k];
  });
  squares(H, flat, rows.length, Float64Array.from(rows, (r) => 1.0 / (SIZES[r.s] ** 2)));
  return solved(H, v);
}
export const said = (a, b, n = N) => { let s = 0.0; for (let k = 0; k < n; k++) s += a[k] * b[k]; return s; };

// ---- the groups that a fold holds whole ---------------------------------------------------------------------------
// two older rows are near copies where their 27 distances between waters, in their best order, differ by under 7% rms
export function groups(rows) {
  const turned = (q, h) => (h ? [3 * q, (3 * q) + 2, (3 * q) + 1] : [3 * q, (3 * q) + 1, (3 * q) + 2]);
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]
    .flatMap((w) => Array.from({ length: 8 }, (_, h) => w.flatMap((q, k) => turned(q, (h >> k) & 1))));
  const at = [];
  for (let i = 0; i < 9; i++) for (let j = 3 * (Math.floor(i / 3) + 1); j < 9; j++) at.push([i, j]);
  const ln = (c, p) => Float64Array.from(at, ([i, j]) => Math.log(Math.hypot(...[0, 1, 2]
    .map((k) => c[(3 * p[i]) + k] - c[(3 * p[j]) + k]))));
  const old = rows.map((r, i) => i).filter((i) => rows[i].from === 'map'), up = rows.map((_, i) => i);
  const root = (i) => (up[i] === i ? i : (up[i] = root(up[i])));
  const mine = old.map((i) => ln(rows[i].c, orders[0])), all = old.map((i) => orders.map((p) => ln(rows[i].c, p)));
  const close = (e, m) => e.reduce((s, x, k) => s + ((x - m[k]) ** 2), 0.0) < 27 * 0.07 * 0.07;
  old.forEach((i, a) => old.slice(0, a).forEach((j, b) => {
    if (all[b].some((e) => close(e, mine[a]))) up[root(i)] = root(j);
  }));
  return rows.map((r, i) => (r.from === 'map' ? `map${root(i)}` : r.id.split(':')[0]));
}
const me = fileURLToPath(import.meta.url);
if (process.argv[1] && resolve(process.argv[1]) === me) {
  const args = process.argv.slice(2), opt = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d);
  const file = M.readRows(resolve(opt('--map', join(here, 'map5a.json')))), n = file.counts.thirds;
  const dir = resolve(opt('--runs', join(here, 'past_runs')));
  const m = S.fresh(new WebAssembly.Module(readFileSync(join(here, 'kernel_s5s.wasm'))));
  m.X.m_boot(); m.X.k_reset();
  const law = S.lawOf(m), A = new Float64Array(n * N), shell = new Uint8Array(n), one = new Float64Array(N);
  for (let i = 0; i < n; i++) {
    const c = Array.from(M.rowOf(file, 'thirds', i).c);
    A.set(columns(law, c, one), i * N);
    shell[i] = shellOf(c);
  }
  const P = holdOf(A, shell);
  const rows = solves(law, file, dir).map((r) => ({ ...r, a: columns(law, r.c), s: shellOf(r.c) }));
  // a row's word: the field's own third and the near numbers; the far third goes to the deep rows
  const b = formed(P, rows);
  const words = Array.from({ length: n }, (_, i) => said(A.subarray(i * N, (i + 1) * N), b, K + 1));
  const wide = Number(opt('--wide', '1')), c9 = b[K + 1] * wide;
  const deep = rows.filter((r) => r.from === 'map').map((r) => [r.row, c9 * r.a[K + 1]]);
  const f4 = (x) => x.toFixed(4);
  const rms = (v) => Math.sqrt(v.reduce((s, x) => s + (x * x), 0.0) / Math.max(1, v.length));
  const shells = (v) => EDGES.concat(0).map((_, q) => f4(rms(v.filter((_x, i) => rows[i].s === q)))).join(' ');
  const y = rows.map((r) => r.y), own = rows.filter((r) => r.from === 'map').length;
  console.log(`${rows.length} solves, ${own} of them the map's own rows: ${f4(rms(y))} kJ/mol rms; the form leaves `
    + `${f4(rms(rows.map((r) => r.y - said(r.a, b))))}; the word on the map's ${n} rows ${f4(rms(words))} rms`);
  console.log(`the field's own third at ${f4(b[K])} of the law's, C9 at ${f4(b[K + 1])} of the law's`
    + (wide === 1 ? '' : `, in the wider space ${f4(c9)}`));
  if (args.includes('--folds')) {
    const g = groups(rows), names = [...new Set(g)], left = new Array(rows.length);
    const hash = (q) => parseInt(createHash('sha256').update(q).digest('hex').slice(0, 8), 16);
    const fold = new Map(names.map((q) => [q, hash(q) % 10])), two = [];
    for (let f = 0; f < 10; f++) {
      const c = formed(P, rows.filter((_, i) => fold.get(g[i]) !== f));
      rows.forEach((r, i) => { if (fold.get(g[i]) === f) left[i] = r.y - said(r.a, c); });
      two.push([c[K], c[K + 1]]);
    }
    const from = (q) => two.map((t) => t[q]).sort((p, r) => p - r);
    console.log(`the two strengths over the folds: ${[0, 1].map((q) => `${f4(from(q)[0])} to ${f4(from(q)[9])}`)
      .join(', ')}`);
    console.log(`left out by ${names.length} whole groups in ten folds: ${f4(rms(left))} kJ/mol rms; a shell of the `
      + `middle side ${shells(left)} of ${shells(y)}`);
  }
  const by = `past5a.mjs: ${rows.length} solves past second order, on the field's own third, C9's and the near `
    + `third's ${K} numbers, these held by ${HOLD} and ${OWN}`;
  const word = { rows: M.boundOf(file), by, solves: rows.length, field: b[K], c9, thirds: words, deep };
  writeFileSync(resolve(args[0]), `${JSON.stringify(word)}\n`);
}
