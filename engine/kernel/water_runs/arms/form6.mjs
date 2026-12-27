// The forming of the own pull (own6.mjs): node form6.mjs [--out own6.json] [--leave n]
// It reads s4r_runs/rows4r.bin's 482 triples with nineteen places, forms the six targets by a ridge and writes
// own6.json with own6.bin beside it: the numbers, 8-byte floats, the targets in their order. What it prints is what
// ten folds of whole triples leave out, a shell a column, in kJ/mol a bohr, a radian and their squares.
// --leave n keeps every triple whose group is n modulo 10 out of the forming, for a test on rows it never read.
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import * as R from '../../scripts4r.mjs';
import * as O from './own6.mjs';

const argv = process.argv.slice(2), flag = (n, or) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : or);
const out = flag('--out', join(O.here, 'own6.json')), leave = argv.includes('--leave') ? Number(flag('--leave')) : -1;
const { KJ, upTo, rms } = R, RIDGES = [0.01, 0.03, 0.1, 0.3, 1.0], FOLDS = 10;
const NAMES = ['the arms\' slopes, half their sum', 'the angle\'s slope', 'the arms\' curves, half their sum',
  'the angle\'s curve', 'the arms\' slopes, half their difference', 'the arms\' curves, half their difference'];
export function rowsOf(rows = R.readRows()) {
  const law = R.lawOf(rows.json), { step } = rows.json.water, list = [];
  for (const r of rows.own) {
    const { of } = O.gathers(law, r.x);
    for (let w = 0; w < 3; w++) {
      const [j, k] = [0, 1, 2].filter((q) => q !== w), even = new Float64Array(O.WIDTH.even);
      const odd = new Float64Array(O.WIDTH.odd);
      O.columns(of, w, j, k, even, odd);
      list.push({ group: r.group, shell: R.shellOf(r.x), even, odd,
        y: O.targetsOf(R.pullOf(step, r.third[w].map((e) => e / KJ))) });
    }
  }
  return list;
}
// the lower triangle's factor of a positive matrix, in place, and the solve by it
function factor(L, n) {
  for (let j = 0; j < n; j++) {
    const oj = j * n;
    for (let k = 0; k <= j; k++) {
      let s = L[oj + k]; const ok = k * n;
      for (let t = 0; t < k; t++) s -= L[oj + t] * L[ok + t];
      L[oj + k] = k === j ? Math.sqrt(s) : s / L[ok + k];
    }
  }
}
function solve(L, n, b) {
  const c = Float64Array.from(b);
  for (let i = 0; i < n; i++) { let s = c[i]; for (let k = 0; k < i; k++) s -= L[(i * n) + k] * c[k];
    c[i] = s / L[(i * n) + i]; }
  for (let i = n - 1; i >= 0; i--) { let s = c[i]; for (let k = i + 1; k < n; k++) s -= L[(k * n) + i] * c[k];
    c[i] = s / L[(i * n) + i]; }
  return c;
}
// One parity's targets formed on rows: the ridge in its dual form, on columns scaled by their weighed size. A row
// weighs one over the size of its shell's rows of the first target of its parity
export function formed(list, parity, say = () => {}) {
  const targets = upTo(O.TARGETS, (t) => t).filter((t) => O.parityOf(t) === parity), n = list.length;
  const p = O.WIDTH[parity], X = list.map((r) => r[parity]), shells = upTo(7, (s) => s);
  const size = (t) => shells.map((s) => rms(list.filter((r) => r.shell === s).map((r) => r.y[t])));
  const first = size(targets[0]), w = list.map((r) => 1.0 / (first[r.shell] || 1.0)), scale = new Float64Array(p);
  for (let j = 0; j < p; j++) { let s = 0.0; for (let i = 0; i < n; i++) s += (w[i] * X[i][j]) ** 2;
    scale[j] = Math.sqrt(s / n) || 1.0; }
  const Z = X.map((x, i) => Float64Array.from(x, (v, j) => (w[i] * v) / scale[j])), K = new Float64Array(n * n);
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = 0.0; const a = Z[i], b = Z[j];
    for (let c = 0; c < p; c++) s += a[c] * b[c];
    K[(i * n) + j] = s; K[(j * n) + i] = s;
  }
  // what the folds leave out, a ridge a list of rows' misses
  const left = RIDGES.map(() => targets.map(() => new Float64Array(n)));
  for (let f = 0; f < FOLDS; f++) {
    const inn = upTo(n, (i) => i).filter((i) => list[i].group % FOLDS !== f), m = inn.length;
    const held = upTo(n, (i) => i).filter((i) => list[i].group % FOLDS === f);
    RIDGES.forEach((ridge, q) => {
      const L = new Float64Array(m * m);
      for (let a = 0; a < m; a++) for (let b = 0; b <= a; b++) L[(a * m) + b] = K[(inn[a] * n) + inn[b]];
      for (let a = 0; a < m; a++) L[(a * m) + a] += ridge * m;
      factor(L, m);
      targets.forEach((t, c) => {
        const alpha = solve(L, m, inn.map((i) => w[i] * list[i].y[t]));
        for (const i of held) { let s = 0.0; for (let a = 0; a < m; a++) s += K[(i * n) + inn[a]] * alpha[a];
          left[q][c][i] = list[i].y[t] - (s / w[i]); }
      });
    });
  }
  return targets.map((t, c) => {
    const by = RIDGES.map((_, q) => shells.map((s) => rms(upTo(n, (i) => i).filter((i) => list[i].shell === s)
      .map((i) => left[q][c][i])))), all = size(t);
    const score = by.map((v) => Math.sqrt(v.reduce((a, x, s) => a + ((x / (first[s] || 1.0)) ** 2), 0.0)));
    const best = score.indexOf(Math.min(...score)), L = Float64Array.from(K);
    for (let a = 0; a < n; a++) L[(a * n) + a] += RIDGES[best] * n;
    factor(L, n);
    const alpha = solve(L, n, list.map((r, i) => w[i] * r.y[t])), numbers = new Float64Array(p);
    for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) numbers[j] += alpha[i] * Z[i][j];
    for (let j = 0; j < p; j++) numbers[j] /= scale[j];
    say(t, RIDGES[best], all, by[best]);
    return { t, ridge: RIDGES[best], size: all, left: by[best], numbers };
  });
}
if (process.argv[1].endsWith('form6.mjs')) {
  const rows = R.readRows(), all = rowsOf(rows), list = all.filter((r) => leave < 0 || r.group % FOLDS !== leave);
  const f3 = (v) => v.map((x) => (KJ * x).toFixed(3)).join(' ');
  console.log(`${rows.own.length} triples with nineteen places, ${list.length} rows of ${all.length}; the shells end `
    + 'at 2.9, 3.2, 3.6, 4.0, 4.6, 5.6 angstrom of the middle side and past it; rows a shell '
    + upTo(7, (s) => list.filter((r) => r.shell === s).length).join(' '));
  const say = (t, ridge, size, left) => console.log(`${NAMES[t]}: the ridge ${ridge}\n  its size ${f3(size)}\n  `
    + `left out ${f3(left)}`);
  const got = [...formed(list, 'even', say), ...formed(list, 'odd', say)].sort((a, b) => a.t - b.t);
  const b = new Float64Array(got.reduce((s, g) => s + g.numbers.length, 0));
  got.reduce((at, g) => { b.set(g.numbers, at); return at + g.numbers.length; }, 0);
  const bytes = new Uint8Array(b.buffer);
  writeFileSync(out.replace(/\.json$/, '.bin'), bytes);
  writeFileSync(out, `${JSON.stringify({ what: 'the own pull of three waters on one of them, formed by form6.mjs of '
    + 'the triples with nineteen places of s4r_runs/rows4r.bin; sizes in hartree a bohr, a radian and their squares, '
    + 'a shell a number', rows: rows.json.sha256, left_out: leave, triples: rows.own.length, widths: O.WIDTH,
  targets: got.map((g) => ({ name: NAMES[g.t], ridge: g.ridge, size: g.size, left: g.left })),
  sha256: createHash('sha256').update(bytes).digest('hex') }, null, 1)}\n`);
  console.log(`${out} and its .bin hold ${b.length} numbers`);
}
