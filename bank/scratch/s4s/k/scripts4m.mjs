// The words that the hosts, the gate and the planted faults of the summed pull share (briefs/SUMMED.md, B1 to B7):
// the record and its head, the lone water's states out of S4d, the rooms of a molecule's neighbours, the forming of
// the own pull, and the same numbers in this file's own lines, which the gate reads the module against. Lengths are
// in bohr and a record is in hartree.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as D from './run4d.mjs';
import * as R from './scripts4r.mjs';
import * as S4 from './scripts4d.mjs';

export const { here, KJ, upTo, need, rms } = R;
export const RUNS = join(here, 's4m_runs'), RECORD_FILE = join(RUNS, 'record4m.bin'), WASM = join(here,
  'kernel_s4m.wasm'), WAT = join(here, 'src_s4m');
export const MNUM4 = 0x13C90000, MWRK4 = 0x13CB1000, RECORD = 133528, DIGEST = 133520, PAGES = 5068;
export const STATES = 20, EVEN = 2969, ODD = 1195, DEL = 1, LEVELS = 4, XK = 24, OWN = 2424, ZO = 0x6000;
export const WIDTH = { even: EVEN, odd: ODD }, TARGETS = 6, parityOf = (t) => (t < 4 ? 'even' : 'odd');
export const fromOf = (t) => (t < 4 ? OWN + (EVEN * t) : OWN + (4 * EVEN) + (ODD * (t - 4)));

// ---- the lone water's states (briefs/ARMS.md, B3 and B4; referee arms4.rs) ----------------------------------------
// kernel_s4d.wasm forms the lone water on 7 x 7 x 7 places, 196 states that are even under the arms' exchange and
// 147 odd ones, and keeps the ten lowest. All of them stand in its memory after v_lone.
const BASE = 0x5F280000, SEVEN = 7, EV = 196, OD = 147, WIDE = 148;
const CV = 832, EA = 6912, EC = 45328, OA = 83744, OC = 105500;   // arms4.rs, the memory's words
const both = (u) => { let a = 0, left = u; while (left >= SEVEN - a) { left -= SEVEN - a; a += 1; }
  return [a, a + left]; };
const apart = (u) => { let a = 0, left = u; while (left >= (SEVEN - 1) - a) { left -= (SEVEN - 1) - a; a += 1; }
  return [a, a + 1 + left]; };
// { levels, states, x }: the levels rising, hartree; state n on the 343 places, 49 a + 7 b + t; x a place's three
// coordinates, bohr, bohr and radians, from the rigid water
export function loneStates() {
  const V = S4.load(join(S4.here, 'kernel_s4d.wasm')), book = D.opened();
  D.lone(book, V);
  const d = new DataView(V.memory.buffer), f = (i) => d.getFloat64(BASE + (8 * i), true), half = Math.sqrt(0.5);
  const arm = upTo(SEVEN, (a) => f(CV + 16 + a)), turn = arm.map((_, t) => f(CV + 128 + 16 + t)), all = [];
  for (let at = 0; at < EV; at++) {
    const u = new Float64Array(343);
    for (let i = 0; i < EV; i++) {
      const [a, b] = both(Math.floor(i / SEVEN)), t = i % SEVEN, v = f(EC + (EV * at) + i) * (a === b ? 1.0 : half);
      u[(49 * a) + (7 * b) + t] = v; u[(49 * b) + (7 * a) + t] = v;
    }
    all.push({ level: f(EA + (EV * at) + at), u });
  }
  for (let at = 0; at < OD; at++) {
    const u = new Float64Array(343);
    for (let i = 0; i < OD; i++) {
      const [a, b] = apart(Math.floor(i / SEVEN)), t = i % SEVEN, v = half * f(OC + (WIDE * at) + i);
      u[(49 * a) + (7 * b) + t] = v; u[(49 * b) + (7 * a) + t] = -v;
    }
    all.push({ level: f(OA + (WIDE * at) + at), u });
  }
  all.sort((p, q) => p.level - q.level);
  const x = upTo(343, (g) => [arm[Math.floor(g / 49)], arm[Math.floor(g / 7) % 7], turn[g % 7]]);
  return { levels: all.map((s) => s.level), states: all.map((s) => s.u), x };
}
// the levels of a symmetric matrix of n rows, rising: Householder's three diagonals, then QL with shifts. The gate's
// own reading of a lowest level, by another way than the module's turns
export function levelsOf(A, n) {
  const a = Float64Array.from(A), d = new Float64Array(n), e = new Float64Array(n);
  for (let i = n - 1; i > 0; i--) {
    const l = i - 1; let h = 0.0, scale = 0.0;
    if (l > 0) {
      for (let k = 0; k <= l; k++) scale += Math.abs(a[(i * n) + k]);
      if (scale === 0.0) e[i] = a[(i * n) + l];
      else {
        for (let k = 0; k <= l; k++) { a[(i * n) + k] /= scale; h += a[(i * n) + k] ** 2; }
        let f = a[(i * n) + l]; const g = f >= 0.0 ? -Math.sqrt(h) : Math.sqrt(h);
        e[i] = scale * g; h -= f * g; a[(i * n) + l] = f - g; f = 0.0;
        for (let j = 0; j <= l; j++) {
          a[(j * n) + i] = a[(i * n) + j] / h; let s = 0.0;
          for (let k = 0; k <= j; k++) s += a[(j * n) + k] * a[(i * n) + k];
          for (let k = j + 1; k <= l; k++) s += a[(k * n) + j] * a[(i * n) + k];
          e[j] = s / h; f += e[j] * a[(i * n) + j];
        }
        const hh = f / (h + h);
        for (let j = 0; j <= l; j++) {
          const p = a[(i * n) + j], q = e[j] - (hh * p); e[j] = q;
          for (let k = 0; k <= j; k++) a[(j * n) + k] -= (p * e[k]) + (q * a[(i * n) + k]);
        }
      }
    } else e[i] = a[(i * n) + l];
    d[i] = h;
  }
  d[0] = 0.0; e[0] = 0.0;
  for (let i = 0; i < n; i++) {
    const l = i - 1;
    if (d[i]) for (let j = 0; j <= l; j++) {
      let s = 0.0;
      for (let k = 0; k <= l; k++) s += a[(i * n) + k] * a[(k * n) + j];
      for (let k = 0; k <= l; k++) a[(k * n) + j] -= s * a[(k * n) + i];
    }
    d[i] = a[(i * n) + i]; a[(i * n) + i] = 1.0;
    for (let j = 0; j <= l; j++) { a[(j * n) + i] = 0.0; a[(i * n) + j] = 0.0; }
  }
  for (let i = 1; i < n; i++) e[i - 1] = e[i];
  e[n - 1] = 0.0;
  for (let l = 0; l < n; l++) {
    for (let iter = 0; iter < 200; iter++) {
      let m = l;
      for (; m < n - 1; m++) { const dd = Math.abs(d[m]) + Math.abs(d[m + 1]); if (Math.abs(e[m]) <= 1e-17 * dd) break; }
      if (m === l) break;
      let g = (d[l + 1] - d[l]) / (2.0 * e[l]), r = Math.hypot(g, 1.0);
      g = (d[m] - d[l]) + (e[l] / (g + (g >= 0.0 ? Math.abs(r) : -Math.abs(r))));
      let s = 1.0, c = 1.0, p = 0.0, i = m - 1;
      for (; i >= l; i--) {
        let f = s * e[i]; const b = c * e[i];
        r = Math.hypot(f, g); e[i + 1] = r;
        if (r === 0.0) { d[i + 1] -= p; e[m] = 0.0; break; }
        s = f / r; c = g / r; g = d[i + 1] - p; r = ((d[i] - g) * s) + (2.0 * c * b); p = s * r; d[i + 1] = g + p;
        g = (c * r) - b;
        for (let k = 0; k < n; k++) {
          f = a[(k * n) + i + 1]; a[(k * n) + i + 1] = (s * a[(k * n) + i]) + (c * f);
          a[(k * n) + i] = (c * a[(k * n) + i]) - (s * f);
        }
      }
      if (r === 0.0 && i >= l) continue;
      d[l] -= p; e[l] = g; e[m] = 0.0;
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((p, q) => d[p] - d[q]);
  return { levels: order.map((i) => d[i]), states: order.map((i) => Float64Array.from({ length: n }, (_, k) => (
    a[(k * n) + i]))) };
}

// ---- the record (B2) ----------------------------------------------------------------------------------------------
export function fnv(b) {
  let h = 0xcbf29ce484222325n;
  for (const x of b) h = BigInt.asUintN(64, (h ^ BigInt(x)) * 0x100000001b3n);
  return h;
}
export function sealed(bytes) {
  new DataView(bytes.buffer, bytes.byteOffset).setBigUint64(DIGEST, fnv(bytes.subarray(0, DIGEST)), true);
  return bytes;
}
// The head: the rest's move of S4r's record, and the twenty lowest of the lone water's states with x and x squared
// of the three coordinates between them. A sum over the 343 places starts at 0 and takes them in rising order
export function headOf(rest, lone = loneStates()) {
  const bytes = new Uint8Array(RECORD), d = new DataView(bytes.buffer);
  d.setInt32(0, 1, true);
  rest.forEach((v, k) => d.setFloat64(8 * (DEL + k), v, true));
  for (let m = 0; m < STATES; m++) d.setFloat64(8 * (LEVELS + m), lone.levels[m], true);
  for (let k = 0; k < 3; k++) for (let m = 0; m < STATES; m++) for (let n = 0; n < STATES; n++) {
    let one = 0.0, two = 0.0; const u = lone.states[m], v = lone.states[n];
    for (let g = 0; g < 343; g++) { const x = lone.x[g][k], w = u[g] * v[g]; one += w * x; two += w * (x * x); }
    d.setFloat64(8 * (XK + (400 * k) + (STATES * m) + n), one, true);
    d.setFloat64(8 * (XK + (400 * (3 + k)) + (STATES * m) + n), two, true);
  }
  return sealed(bytes);
}
export const readRecord = (file = RECORD_FILE) => { need(existsSync(file), `no record at ${file}: run4m.mjs head`);
  const b = new Uint8Array(readFileSync(file)); need(b.length === RECORD, `${file} is no record`); return b; };
export const wordOf = (bytes, i) => new DataView(bytes.buffer, bytes.byteOffset).getFloat64(8 * i, true);
// the record as the data segment that the module's text takes
export function fragment(b) {
  const lines = [];
  for (let i = 0; i < b.length; i += 32) {
    lines.push(`  "${Array.from(b.subarray(i, i + 32), (x) => `\\${x.toString(16).padStart(2, '0')}`).join('')}"`);
  }
  return ';; written by run4m.mjs head and form: $MNUM4, the record of the summed pull (briefs/SUMMED.md B2): what\n'
    + ';; stands, the rest\'s move, the lone water\'s twenty levels with x and x squared between them, the own pull\'s\n'
    + `;; numbers, the digest.\n(data (i32.const 0x${MNUM4.toString(16).toUpperCase()})\n${lines.join('\n')})\n`;
}
// the module, booted; with `record` those bytes stand in the stead of its own
export function opened(wasm = WASM, record = null) {
  const m = R.FRESH(new WebAssembly.Module(readFileSync(wasm)));
  m.X.m_boot(); m.X.k_reset();
  if (record) m.u8.set(record, MNUM4);
  return m;
}
export const recordOf = (m) => m.u8.slice(MNUM4, MNUM4 + RECORD);
export const restOf = (m) => { const r = R.recordOf(m); return [28, 29, 30].map((i) => r.word(i)); };
// the columns of the own pull of water 0 of the triple in row i of the room: { even, odd }, copies
export function columnsOf(m, i) {
  const at = m.X.a_columns(i);
  need(at !== 0, `a_columns is refused, code ${m.X.s_reason()}`);
  return { even: new Float64Array(m.u8.slice(at, at + (8 * EVEN)).buffer), odd: new Float64Array(m.u8.slice(at + ZO,
    at + ZO + (8 * ODD)).buffer) };
}
// a triple's 27 coordinates with water w first and the two others in rising order
export const first = (x, w) => [w, ...[0, 1, 2].filter((q) => q !== w)].flatMap((q) => x.slice(9 * q, (9 * q) + 9));

// ---- the forming of the own pull (B4) -----------------------------------------------------------------------------
export const RIDGES = [0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1.0], FOLDS = 10;
export const NAMES = R.TARGETS;
// the rows of the forming: the three waters of every triple with nineteen places of s4r_runs/rows4r.bin, each with
// the module's columns and PULLS.md B3's six targets of the third's gain at its six moves
export function rowsOf(m, rows = R.readRows(), keep = () => true) {
  const { step } = rows.json.water, list = [];
  rows.own.filter(keep).forEach((r) => {
    R.layRows(m, upTo(3, (w) => ({ x: first(r.x, w) })));
    for (let w = 0; w < 3; w++) {
      list.push({ group: r.group, shell: R.shellOf(r.x), ...columnsOf(m, w),
        y: R.targetsOf(R.pullOf(step, r.third[w].map((e) => e / KJ))) });
    }
  });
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
// weighs one over the size of its shell's rows of the first target of its parity. Ten folds of whole triples, a twin
// whole in one fold, choose the ridge of a target: the least sum over the shells of the squares of what is left out
// over the shell's size. Each target: { t, ridge, size, left, numbers }
export function formed(list, parity) {
  const targets = upTo(TARGETS, (t) => t).filter((t) => parityOf(t) === parity), n = list.length;
  const p = WIDTH[parity], X = list.map((r) => r[parity]), shells = upTo(7, (s) => s);
  const size = (t) => shells.map((s) => rms(list.filter((r) => r.shell === s).map((r) => r.y[t])));
  const one = size(targets[0]), w = list.map((r) => 1.0 / (one[r.shell] || 1.0)), scale = new Float64Array(p);
  for (let j = 0; j < p; j++) { let s = 0.0; for (let i = 0; i < n; i++) s += (w[i] * X[i][j]) ** 2;
    scale[j] = Math.sqrt(s / n) || 1.0; }
  const Z = X.map((x, i) => Float64Array.from(x, (v, j) => (w[i] * v) / scale[j])), K = new Float64Array(n * n);
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = 0.0; const a = Z[i], b = Z[j];
    for (let c = 0; c < p; c++) s += a[c] * b[c];
    K[(i * n) + j] = s; K[(j * n) + i] = s;
  }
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
    const score = by.map((v) => Math.sqrt(v.reduce((a, x, s) => a + ((x / (one[s] || 1.0)) ** 2), 0.0)));
    const best = score.indexOf(Math.min(...score)), L = Float64Array.from(K);
    for (let a = 0; a < n; a++) L[(a * n) + a] += RIDGES[best] * n;
    factor(L, n);
    const alpha = solve(L, n, list.map((r, i) => w[i] * r.y[t])), numbers = new Float64Array(p);
    for (let i = 0; i < n; i++) for (let j = 0; j < p; j++) numbers[j] += alpha[i] * Z[i][j];
    for (let j = 0; j < p; j++) numbers[j] /= scale[j];
    return { t, ridge: RIDGES[best], size: all, left: by[best], numbers };
  });
}
// a record with the own pull's numbers of both parities' targets
export function withOwn(head, got) {
  const bytes = Uint8Array.from(head), d = new DataView(bytes.buffer);
  for (const { t, numbers } of got) numbers.forEach((v, j) => d.setFloat64(8 * (fromOf(t) + j), v, true));
  d.setInt32(0, 3, true);
  return sealed(bytes);
}

// ---- the same numbers in this file's own lines --------------------------------------------------------------------
// A(g, c) on the lowest `keep` of a record's twenty states by levelsOf, hartree
export function answerBy(bytes, p, keep = STATES) {
  const A = new Float64Array(keep * keep), del = upTo(3, (k) => wordOf(bytes, DEL + k));
  for (let m = 0; m < keep; m++) for (let n = 0; n <= m; n++) {
    let s = m === n ? wordOf(bytes, LEVELS + m) : 0.0;
    for (let k = 0; k < 3; k++) { const i = (STATES * m) + n;
      s += ((p[k] + (p[3 + k] * del[k])) * wordOf(bytes, XK + (400 * k) + i))
        + (0.5 * p[3 + k] * wordOf(bytes, XK + (400 * (3 + k)) + i)); }
    A[(m * keep) + n] = s; A[(n * keep) + m] = s;
  }
  let k0 = 0.0;
  for (let k = 0; k < 3; k++) k0 += (p[k] * del[k]) + (0.5 * p[3 + k] * del[k] * del[k]);
  return (levelsOf(A, keep).levels[0] - wordOf(bytes, LEVELS)) + k0;
}
// the columns of an own pull from the six gatherings a to f, 68 words each (sum4.rs, part 2)
export function columnsBy([a, b, c, d, e, f]) {
  const AT = [0, 28, 48, 63], LEN = [28, 20, 15, 5], even = [], odd = [];
  for (let k = 0; k < 4; k++) for (let p = 0; p < LEN[k]; p++) {
    even.push(a[AT[k] + p] * b[AT[k] + p]);
    for (let q = p + 1; q < LEN[k]; q++) even.push((a[AT[k] + p] * b[AT[k] + q]) + (a[AT[k] + q] * b[AT[k] + p]));
  }
  for (let p = 0; p < 28; p++) for (let q = 0; q < 28; q++) even.push((a[p] * e[q]) + (b[p] * f[q]));
  for (let k = 0; k < 4; k++) for (let p = 0; p < LEN[k]; p++) for (let q = 0; q < LEN[k]; q++) {
    even.push((c[AT[k] + p] * e[AT[k] + q]) + (d[AT[k] + p] * f[AT[k] + q]));
  }
  for (const [k, l] of [[0, 1], [2, 3]]) for (let p = 0; p < LEN[k]; p++) for (let q = 0; q < LEN[l]; q++) {
    odd.push((a[AT[k] + p] * b[AT[l] + q]) + (b[AT[k] + p] * a[AT[l] + q]));
  }
  for (let p = 0; p < 20; p++) for (let q = 0; q < 28; q++) odd.push((a[28 + p] * e[q]) + (b[28 + p] * f[q]));
  return { even, odd };
}
// the own pull that a record's numbers say of columns
export function ownBy(bytes, { even, odd }) {
  const y = upTo(TARGETS, (t) => { const z = t < 4 ? even : odd; let s = 0.0;
    for (let j = 0; j < z.length; j++) s += wordOf(bytes, fromOf(t) + j) * z[j];
    return s; });
  return R.pullBy(y);
}
