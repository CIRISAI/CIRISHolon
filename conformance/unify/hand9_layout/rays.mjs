// HAND-9 amendment 3, the electron: the first band's shell 1/2 < r < R(n) on one tree of direction cells, written as data.
// usage: node rays.mjs lay <form F0|F3|F5|K9|K10|K11> <strength> [--q q] [--qx qx] [--floor side] > file
//        node rays.mjs count <file> <order>
// The cells come from the carrier's gap at the photon's fold alone; nothing here reads the electron's integrand. A cell (c, l, i, j) is a
// square of the cube's face c (axis c >> 1, side + where c & 1), its side 2^-(l+1), its corner at (-1, -1) + side (i, j). The six faces
// start as 4 x 4 cells. A cell is quartered while the gap varies over it (5 x 5 points, the edges in) by more than the factor 1 + q and its
// side is above the floor. The shell over a cell is cut from the fold inward into k + 1 panels, each twice the one before, k the least
// for which the first is at most qx times the cell's least gap over 4, the largest slope of the phase there (the photon's 3 and the electron's 1).
// The file: comment lines (#), then the line `rays`, then 96 lines, one a first cell in the order 16 c + 4 i + j, each a tree in
// pre-order: `+` quarters the cell (children (0,0), (0,1), (1,0), (1,1)), a letter closes it with its k (a = 0, b = 1, ...).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { U, MASS } from '../hand_ladder1_runs/cone_law.mjs';
import './beside.mjs'; // K10 and K11, the two carriers read beside (item 13)

export const R1 = 0.5;
/** the fold along a unit vector: the photon's phase at the top of its band, the beat's scalar part at r n / 2 zero (route_r.rs, fold_radius) */
export const fold = (n) => {
  const s = (r) => U([0.5 * r * n[0], 0.5 * r * n[1], 0.5 * r * n[2]])[0];
  let lo = 1, hi = 1;
  do { lo = hi; hi = lo + 0.01; if (hi > 1.6) throw new Error('no fold'); } while (s(hi) > 0);
  for (let t = 0; t < 60; t++) { const m = 0.5 * (lo + hi); if (s(m) > 0) lo = m; else hi = m; }
  return 0.5 * (lo + hi);
};
export const unit = (c, u, v) => { const e = [0, 0, 0], a = c >> 1; e[a] = c & 1 ? 1 : -1; e[(a + 1) % 3] = u; e[(a + 2) % 3] = v; const r = Math.hypot(...e); return e.map((x) => x / r); };
/** the electron's gap at the fold along n: pi - Phi at k = -R(n) n, cos Phi = cos m cos omega */
export const gapAt = (form, lam, n) => {
  const R = fold(n), k = n.map((x) => -x * R), q = U(k), m = MASS[form](lam, k);
  return [Math.atan2(Math.hypot(q[0] * Math.sin(m), q[1], q[2], q[3]), -q[0] * Math.cos(m)), R];
};
/** the cells as text */
export function lay(form, lam, { q = 1, qx = 1, floor = 2 ** -12 } = {}) {
  const memo = new Map(), at = (c, u, v) => { const key = `${c},${u},${v}`; if (!memo.has(key)) memo.set(key, gapAt(form, lam, unit(c, u, v))); return memo.get(key); };
  const lines = [];
  for (let c = 0; c < 6; c++) for (let i0 = 0; i0 < 4; i0++) for (let j0 = 0; j0 < 4; j0++) {
    let t = '';
    const go = (l, i, j) => {
      const h = 2 ** -(l + 1);
      let lo = Infinity, hi = 0, R = 0;
      for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) { const [d, r] = at(c, -1 + h * (i + a / 4), -1 + h * (j + b / 4)); lo = Math.min(lo, d); hi = Math.max(hi, d); R = Math.max(R, r); }
      if (hi > (1 + q) * lo && h > floor) { t += '+'; for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) go(l + 1, 2 * i + a, 2 * j + b); return; }
      t += String.fromCharCode(97 + Math.max(0, Math.ceil(Math.log2((R - R1) / (qx * Math.max(lo, floor / 4) / 4)))));
    };
    go(0, i0, j0);
    lines.push(t);
  }
  return lines;
}
/** the file's cells: [c, side, u0, v0, k] */
export function decode(text) {
  const L = text.split('\n').filter((l) => l !== '' && l[0] !== '#');
  if (L[0] !== 'rays' || L.length !== 97) throw new Error('not a layout of rays');
  const out = [];
  for (let b = 0; b < 96; b++) {
    const t = L[1 + b]; let p = 0;
    const go = (l, i, j) => { const ch = t[p++]; if (ch === '+') { for (const [x, y] of [[0, 0], [0, 1], [1, 0], [1, 1]]) go(l + 1, 2 * i + x, 2 * j + y); return; } const k = ch ? ch.charCodeAt(0) - 97 : -1; if (!(k >= 0 && k < 26)) throw new Error(`cell ${b} ends badly`); const h = 2 ** -(l + 1); out.push([b >> 4, h, -1 + h * i, -1 + h * j, k]); };
    go(0, (b >> 2) & 3, b & 3);
    if (p !== t.length) throw new Error(`cell ${b} has text left over`);
  }
  return out;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : Number(a[i + 1]); };
  if (a[0] === 'lay') {
    const o = { q: opt('q', 1), qx: opt('qx', 1), floor: opt('floor', 2 ** -12) }, lines = lay(a[1], Number(a[2]), o), C = decode(['rays', ...lines].join('\n'));
    console.log(`# the electron's shell, carrier ${a[1]} at strength ${a[2]}, laid by rays.mjs lay ${a.slice(1).join(' ')}`);
    console.log(`# ${C.length} cells, least side ${Math.min(...C.map((x) => x[1]))}, ${C.reduce((s, x) => s + x[4] + 1, 0)} panels`);
    console.log(['rays', ...lines].join('\n'));
  } else if (a[0] === 'count') {
    const C = decode(readFileSync(a[1], 'utf8')), n = Number(a[2]), p = C.reduce((s, x) => s + x[4] + 1, 0);
    console.log(`${C.length} cells, ${p} panels, ${p * n ** 3} points at order ${n}, ${16 * 32 * 12 * 8} inside r < ${R1} on the driver's own rule`);
  } else throw new Error('usage: lay or count');
}
