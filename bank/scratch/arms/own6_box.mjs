// The own pull of three waters on one of them, as slopes and curves (issue #551; briefs/PULLS.md, choices 1 and 2).
// S4r holds what three waters do to an arm that no two of them do as a finished word. Here the same solves, the 482
// triples with nineteen places of s4r_runs/rows4r.bin, form the pull itself: for water w of a triple with the others
// j and k, six targets, PULLS.md B3's, of the third's gain at w's six moves. Its columns are law 7's own numbers,
// what a water gathers of a neighbour (FINE.md B4, 68 in four kinds, the nine plain ones with the switch from 12 to
// 14 bohr), crossed three ways:
//   A  what w gathers of j times what w gathers of k, kind with kind (even targets, 751), or even with across and
//      out with both (odd targets, 635): w stands in the middle
//   B  what w gathers of j, its even kind (even targets) or its across kind (odd), times the even kind of what j
//      gathers of k, and the same with j and k exchanged, 784 and 560: a neighbour stands in the middle
//   C  what j gathers of w times what j gathers of k, kind with kind, and the same exchanged, 1,434: even targets
// The numbers are a ridge's, by ten folds of whole triples, a twin whole in one fold.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S5 from '../../scripts5s_box.mjs';

export const here = dirname(fileURLToPath(import.meta.url)), KERNEL = join(here, '..', '..');
export const KINDS = [28, 20, 15, 5], WIDTH = { even: 751 + 784 + 1434, odd: 635 + 560 }, TARGETS = 6;
export const parityOf = (t) => (t < 4 ? 'even' : 'odd');
const dot = (f, n) => (f[0] * n[0]) + (f[1] * n[1]) + (f[2] * n[2]);
// what each water of a list gathers of each partner under 14 bohr: of[a] is a Map from the partner to its four
// kinds. r in bohr, O H H a water; side the period of x and y, 0 for none
export function gathers(law, r, side = 0.0) {
  const { w, of } = S5.around(law, r, { side, every: false });
  return { w, of: of.map((list, a) => new Map(list.map(({ j, on, f, v }) => {
    const [x, y, z] = w[a].axes, [o, p, q] = f.map((e) => [dot(e, x), dot(e, y), dot(e, z)]);
    const both = (c) => (p[c] + q[c]) - (2.0 * o[c]), u = v.map((k) => Float64Array.from(k));
    [o[2], both(2), p[0] - q[0]].forEach((t, i) => { u[0][19 + i] += on * t; });
    [o[0], both(0), p[2] - q[2]].forEach((t, i) => { u[1][12 + i] += on * t; });
    [o[1], both(1)].forEach((t, i) => { u[2][8 + i] += on * t; });
    u[3][3] += on * (p[1] - q[1]);
    return [j, u];
  }))) };
}
const NONE = KINDS.map((n) => new Float64Array(n));
// the columns of the own pull of w with j and k into `even` and `odd`; a pair that gathers nothing counts as nothing
export function columns(of, w, j, k, even, odd) {
  const vj = of[w].get(j) ?? NONE, vk = of[w].get(k) ?? NONE, jk = of[j].get(k) ?? NONE, kj = of[k].get(j) ?? NONE;
  const jw = of[j].get(w) ?? NONE, kw = of[k].get(w) ?? NONE;
  let e = 0, o = 0;
  for (let K = 0; K < 4; K++) {
    const n = KINDS[K], a = vj[K], b = vk[K];
    for (let p = 0; p < n; p++) {
      even[e++] = a[p] * b[p];
      for (let q = p + 1; q < n; q++) even[e++] = (a[p] * b[q]) + (a[q] * b[p]);
    }
  }
  for (let p = 0; p < 28; p++) for (let q = 0; q < 28; q++) even[e++] = (vj[0][p] * jk[0][q]) + (vk[0][p] * kj[0][q]);
  for (let K = 0; K < 4; K++) {
    const n = KINDS[K];
    for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) even[e++] = (jw[K][p] * jk[K][q]) + (kw[K][p] * kj[K][q]);
  }
  for (const [P, Q] of [[0, 1], [2, 3]]) {
    for (let p = 0; p < KINDS[P]; p++) for (let q = 0; q < KINDS[Q]; q++) {
      odd[o++] = (vj[P][p] * vk[Q][q]) + (vk[P][p] * vj[Q][q]);
    }
  }
  for (let p = 0; p < 20; p++) for (let q = 0; q < 28; q++) odd[o++] = (vj[1][p] * jk[0][q]) + (vk[1][p] * kj[0][q]);
}
// the six targets of three slopes and three curves, and the way back (PULLS.md, B3)
export const targetsOf = ([g0, g1, g2, c0, c1, c2]) => [0.5 * (g0 + g1), g2, 0.5 * (c0 + c1), c2, 0.5 * (g0 - g1),
  0.5 * (c0 - c1)];
export const pullBy = (y) => [y[0] + y[4], y[0] - y[4], y[1], y[2] + y[5], y[2] - y[5], y[3]];
// the formed numbers: { json, numbers: six Float64Arrays }
export function readForm(file = join(here, 'own6.json')) {
  const json = JSON.parse(readFileSync(file, 'utf8')), b = readFileSync(file.replace(/\.json$/, '.bin'));
  const all = new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  let at = 0;
  const numbers = Array.from({ length: TARGETS }, (_, t) => { const n = WIDTH[parityOf(t)];
    at += n; return all.subarray(at - n, at); });
  return { json, numbers };
}
// a reader of own pulls on formed numbers: said(of, w, j, k) is g0, g1, g2, c0, c1, c2 in hartree and bohr
export function reader({ numbers }) {
  const even = new Float64Array(WIDTH.even), odd = new Float64Array(WIDTH.odd), y = new Float64Array(TARGETS);
  return (of, w, j, k) => {
    columns(of, w, j, k, even, odd);
    for (let t = 0; t < TARGETS; t++) {
      const z = t < 4 ? even : odd, c = numbers[t]; let s = 0.0;
      for (let i = 0; i < z.length; i++) s += c[i] * z[i];
      y[t] = s;
    }
    return pullBy(y);
  };
}
