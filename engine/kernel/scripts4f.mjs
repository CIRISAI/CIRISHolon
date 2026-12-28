// The words that the hosts, the gate and the planted faults of the triples' own pull share (briefs/OWN.md, B1 to B7):
// the field's constants out of S4d's solves, the moved rest, the four records, the triples with nineteen places, and
// the forming. Lengths are in bohr and a record is in hartree; what is told is in kJ/mol.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import * as R from './scripts4r.mjs';
import * as W from './scripts4m.mjs';
import * as V from './scripts4s.mjs';

export const { here, KJ, upTo, need, rms, sum, mean } = R;
export const RUNS = join(here, 's4f_runs'), WASM = join(here, 'kernel_s4f.wasm'), WAT = join(here, 'src_s4f');
export const OWN_RUNS = join(here, 'water_runs', 'own');
export const NNUM4 = 0x13CD0000, NWRK4 = 0x13CD1000, PAGES = 5070, RECORD = 1928, DIGEST = 1920;
export const CONSTANTS = 159, NUMBERS = 160, SHAPES = 13, RS = 3.8, NEAR = 5.3, LAW = join(here, 'map5s.json');
export const PARTS = ['own', 'first', 'rest', 'near'], OF = { even: [0, 1, 2, 3], odd: [4, 5] };
export const DRAWS = 644;
export const FILES = { pulls: '9n_pulls4.wat', summed: '9m_summed4.wat', shared: '9m_shared4.wat',
  own: '9m_own4.wat' };

// ---- the field's constants (B3) -----------------------------------------------------------------------------------
// The 159 words after the first. A dipole and three bendings of the lone water at its seven shapes, from its solves in
// a field along each of its axes by CCSD(T), times law 7's at rest over the solved one at rest
export function constants(law = JSON.parse(readFileSync(LAW, 'utf8')).head, { water, lone } = R.readRows().json) {
  const { q: q0, seat: d, bend: AL, arm, sin: s, cos: c } = law, [h, ht] = water.step, E = water.fields, F = R.FIELD;
  const own = [0.0, ...lone['CCSD(T)'].map((x) => x / KJ)], half = 0.5 * Math.acos((c * c) - (s * s));
  const arms = (n) => [n === 1 ? -h : n === 2 ? h : 0.0, n === 3 ? -h : n === 4 ? h : 0.0].map((x) => arm + x);
  const turn = (n) => half + (0.5 * (n === 5 ? -ht : n === 6 ? ht : 0.0));
  const dipole = (a, n) => (E[a][0][n] - E[a][1][n]) / (2.0 * F), scale = (2.0 * q0 * ((arm * c) - d)) / dipole(2, 0);
  const bending = (a, n) => ((2.0 * (water.bare + own[n])) - (E[a][0][n] + E[a][1][n])) / (F * F);
  const out = [q0, d, ...AL, RS, arm, s, c, h, ht, NEAR];
  for (let n = 0; n < 7; n++) {
    const [r1, r2] = arms(n), t = turn(n), H = [[r1 * Math.sin(t), 0.0, r1 * Math.cos(t)], [-r2 * Math.sin(t), 0.0,
      r2 * Math.cos(t)]];
    // the charges on the hydrogens that give the dipole about the seat, the seat's own their sum's other sign
    const [a, b] = H.map((p) => [p[0], p[2] - d]), D = (a[0] * b[1]) - (a[1] * b[0]);
    const m = [dipole(0, n) * scale, dipole(2, n) * scale];
    const q1 = ((m[0] * b[1]) - (b[0] * m[1])) / D, q2 = ((a[0] * m[1]) - (a[1] * m[0])) / D;
    const g = AL.map((x, k) => (bending(k, n) * x) / bending(k, 0));
    let xz = 0.0;
    if (n > 0 && n < 5) {
      // the change along the axes as a part p along the bond and q across it, by least squares
      const rows = [[s * s, c * c], [0.0, 1.0], [c * c, s * s]], w = g.map((x, k) => x - AL[k]);
      const S = (f) => sum(rows.map((r, k) => f(r, w[k]))), aa = S(([u]) => u * u), ab = S(([u, v]) => u * v);
      const bb = S(([, v]) => v * v), ya = S(([u], y) => u * y), yb = S(([, v], y) => v * y), De = (aa * bb) - (ab * ab);
      const p = ((ya * bb) - (ab * yb)) / De, q = ((aa * yb) - (ab * ya)) / De;
      xz = (n < 3 ? 1.0 : -1.0) * (p - q) * s * c;
    }
    out.push(-(q1 + q2), q1, q2, 0.0, 0.0, d, ...H[0], ...H[1], g[0], 0.0, xz, 0.0, g[1], 0.0, xz, 0.0, g[2]);
  }
  need(out.length === CONSTANTS, `${out.length} constants`);
  return out;
}

// ---- the records (B2) ---------------------------------------------------------------------------------------------
const view = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);
const sealed = (b, at) => { view(b).setBigUint64(at, W.fnv(b.subarray(0, at)), true); return b; };
export const wordOf = (b, i) => view(b).getFloat64(8 * i, true);
// the field's record: its constants, and with `numbers`, 80 in the record's order, whole
export function recordBy(words, numbers = null) {
  const b = new Uint8Array(RECORD), d = view(b);
  d.setInt32(0, numbers ? 3 : 1, true);
  words.forEach((v, k) => d.setFloat64(8 * (1 + k), v, true));
  (numbers ?? []).forEach((v, k) => d.setFloat64(8 * (NUMBERS + k), v, true));
  return sealed(b, DIGEST);
}
// S4r's record with the rest moved by S4i's two moves; its three words are 28 to 30, and the digest is the last
export function restMoved(pulls, by) {
  const b = Uint8Array.from(pulls), at = b.length - 8;
  need(W.fnv(pulls.subarray(0, at)) === view(pulls).getBigUint64(at, true), 'S4r\'s record is not sealed as it stands');
  [by[0], by[0], by[1]].forEach((v, k) => view(b).setFloat64(8 * (28 + k), wordOf(b, 28 + k) + v, true));
  return sealed(b, at);
}
// the two moves of the lone water's rest, bohr and radians, of S4i's own lines (run4i.mjs rests)
export async function moves() {
  const I = await import('./run4i.mjs');
  return I.rests({ dir: join(here, 's4i_runs'), kernel: join(here, 'kernel_s4i.wasm') }, false).record.both;
}
export function segment(b, at, what) {
  const lines = [];
  for (let i = 0; i < b.length; i += 32) lines.push(`  "${Array.from(b.subarray(i, i + 32), (x) => (
    `\\${x.toString(16).padStart(2, '0')}`)).join('')}"`);
  return `${what.map((l) => `;; ${l}\n`).join('')}(data (i32.const 0x${at.toString(16).toUpperCase()})\n`
    + `${lines.join('\n')})\n`;
}
// the bytes that a text of segment() holds
export const bytesOf = (file) => Uint8Array.from([...readFileSync(file, 'utf8').matchAll(/\\([0-9a-f]{2})/g)].map((m) => (
  parseInt(m[1], 16))));
// where each record stands, its bytes, and the first line of its text
export const AT = { pulls: [R.RNUM4, 78984], summed: [W.MNUM4, W.RECORD], shared: [V.TNUM4, V.RECORD],
  own: [NNUM4, RECORD] };
export const recordsOf = (dir = WAT) => Object.fromEntries(Object.entries(FILES).filter(([, f]) => existsSync(join(dir,
  f))).map(([k, f]) => [k, bytesOf(join(dir, f))]));
// the records of the tiers below, as they stand in the tree
export const olderRecords = () => ({ pulls: bytesOf(join(here, 'src_s4r', FILES.pulls)), summed: W.readRecord(),
  shared: V.readRecord(), own: new Uint8Array(RECORD) });
// the module, booted; a record that is named stands in the stead of its own
export function opened(wasm = WASM, records = {}) {
  const m = R.FRESH(new WebAssembly.Module(readFileSync(wasm)));
  m.X.m_boot(); m.X.k_reset();
  for (const [k, b] of Object.entries(records)) { need(b.length === AT[k][1], `${k}: ${b.length} bytes`);
    m.u8.set(b, AT[k][0]); }
  return m;
}
const floats = (m, at, n) => Array.from(new Float64Array(m.u8.slice(at, at + (8 * n)).buffer));
export function partsOf(m, i) {
  const at = m.X.n_parts(i); need(at !== 0, `n_parts is refused, code ${m.X.s_reason()}`);
  const v = floats(m, at, 24); return upTo(4, (p) => v.slice(6 * p, (6 * p) + 6));
}
export function pullOf(m, i) {
  const at = m.X.n_pull(i); need(at !== 0, `n_pull is refused, code ${m.X.s_reason()}`); return floats(m, at, 6);
}

// ---- the solved triples (B7) --------------------------------------------------------------------------------------
// The whole lines of water_runs/own/runs by place and move; the first good line of a move stands
export function linesOf(dir = join(OWN_RUNS, 'runs')) {
  const at = new Map();
  let lines = 0, refused = 0;
  for (const f of readdirSync(dir).filter((n) => /^triples_.*\.jsonl$/.test(n)).sort()) {
    for (const l of readFileSync(join(dir, f), 'utf8').split('\n')) {
      if (!l) continue;
      const r = JSON.parse(l); lines += 1;
      if (r.why) { refused += 1; continue; }
      if (!at.has(r.i)) at.set(r.i, []);
      at.get(r.i)[r.move] ??= { x: r.x, third: Buffer.from(r.said[0].replace(/^0x/, ''), 'hex')
        .readDoubleBE(0) };
    }
  }
  return { at, lines, refused };
}
// Every triple with nineteen places: the 482 of rows4r.bin and the fresh ones, { x, group, third: a water's six gains
// in hartree, fresh: its place or -1 }. A draw's two volumes, place i and i + 28 in a block of 56, are one group
export function triplesOf(rows = R.readRows(), { at } = linesOf()) {
  const old = rows.own.map((r) => ({ x: r.x, group: r.group, fresh: -1, third: r.third.map((w) => w.map((e) => e / KJ)) }));
  const past = 1 + Math.max(...old.map((r) => r.group));
  const list = [...at.entries()].sort((a, b) => a[0] - b[0]).map(([i, moved]) => {
    need(upTo(19, (k) => moved[k]).every(Boolean), `place ${i} is not whole`);
    return { x: moved[0].x, group: past + (28 * Math.floor(i / 56)) + (i % 28), fresh: i, third: upTo(3, (w) => upTo(6,
      (k) => moved[1 + (6 * w) + k].third - moved[0].third)) };
  });
  return [...old, ...list];
}
// the rows of the forming: a triple's three waters, each first in turn, with S4m's columns and the parts' targets
export function rowsOf(m, triples, step = R.readRows().json.water.step) {
  return triples.flatMap((r) => {
    R.layRows(m, upTo(3, (w) => ({ x: W.first(r.x, w) })));
    return upTo(3, (w) => ({ group: r.group, fresh: r.fresh, w, shell: R.shellOf(r.x), ...W.columnsOf(m, w),
      parts: partsOf(m, w).map(R.targetsOf), y: R.targetsOf(R.pullOf(step, r.third[w])) }));
  });
}

// ---- the forming (B7) ---------------------------------------------------------------------------------------------
export const RIDGES = [0.01, 0.01, 0.03, 0.1, 0.03, 0.01], FREE = 1000.0, BLOCK = 48;
// The lower factor of a positive matrix of n rows in place, in blocks of columns; what is past a block is taken off
// by rows, so that a pass reads memory in its order
export function factor(L, n) {
  for (let b = 0; b < n; b += BLOCK) {
    const e = Math.min(n, b + BLOCK);
    for (let j = b; j < e; j++) {
      let s = L[(j * n) + j];
      for (let t = b; t < j; t++) s -= L[(j * n) + t] ** 2;
      need(s > 0.0, 'the forming\'s matrix has no factor');
      const d = Math.sqrt(s); L[(j * n) + j] = d;
      for (let i = j + 1; i < n; i++) {
        let x = L[(i * n) + j]; const oi = i * n, oj = j * n;
        for (let t = b; t < j; t++) x -= L[oi + t] * L[oj + t];
        L[oi + j] = x / d;
      }
    }
    // the block's columns stand beside each other for the dots
    const w = e - b, P = new Float64Array((n - e) * w);
    for (let i = e; i < n; i++) for (let t = 0; t < w; t++) P[((i - e) * w) + t] = L[(i * n) + b + t];
    for (let i = e; i < n; i++) {
      const oi = i * n, pi = (i - e) * w;
      for (let j = e; j <= i; j++) {
        const pj = (j - e) * w;
        let s = 0.0;
        for (let t = 0; t < w; t += 1) s += P[pi + t] * P[pj + t];
        L[oi + j] -= s;
      }
    }
  }
  return L;
}
export function solved(L, n, b) {
  const c = Float64Array.from(b);
  for (let i = 0; i < n; i++) { let s = c[i]; const o = i * n; for (let k = 0; k < i; k++) s -= L[o + k] * c[k];
    c[i] = s / L[o + i]; }
  for (let i = n - 1; i >= 0; i--) { const o = i * n, x = c[i] / L[o + i]; c[i] = x;
    for (let k = 0; k < i; k++) c[k] -= L[o + k] * x; }
  return c;
}
// One parity's rows weighed and scaled: the weights, the two kinds of columns over their size, and the joints of the
// rows, X X' + 1000 P P'
export function joined(rows, parity) {
  const n = rows.length, p = W.WIDTH[parity], of = OF[parity], shells = upTo(7, (s) => s), t0 = of[0];
  const one = shells.map((s) => rms(rows.filter((r) => r.shell === s).map((r) => r.y[t0])));
  const w = Float64Array.from(rows, (r) => 1.0 / (one[r.shell] || 1.0));
  const scaled = (width, at) => {
    const Z = new Float64Array(n * width), size = new Float64Array(width);
    rows.forEach((r, i) => { const x = at(r); for (let j = 0; j < width; j++) { const v = w[i] * x[j];
      Z[(i * width) + j] = v; size[j] += v * v; } });
    for (let j = 0; j < width; j++) size[j] = Math.sqrt(size[j] / n) || 1.0;
    for (let i = 0; i < n; i++) for (let j = 0; j < width; j++) Z[(i * width) + j] /= size[j];
    return { Z, size, width };
  };
  const X = scaled(p, (r) => r[parity]), P = scaled(4 * of.length, (r) => r.parts.flatMap((v) => of.map((u) => v[u])));
  const K = new Float64Array(n * n);
  for (const [{ Z, width }, by] of [[X, 1.0], [P, FREE]]) for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = 0.0; const oi = i * width, oj = j * width;
    for (let c = 0; c < width; c++) s += Z[oi + c] * Z[oj + c];
    K[(i * n) + j] += by * s;
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) K[(j * n) + i] = K[(i * n) + j];
  return { n, parity, w, X, P, K, one };
}
// the numbers of the dual's answer on the rows `inn`, or on all of them: S4m's columns' and the parts'
export function alphas({ n, w, K }, rows, t, inn = null, made = null) {
  const at = inn ?? upTo(n, (i) => i), m = at.length;
  const L = made ?? new Float64Array(m * m);
  if (!made) {
    for (let a = 0; a < m; a++) { const o = at[a] * n; for (let b = 0; b <= a; b++) L[(a * m) + b] = K[o + at[b]];
      L[(a * m) + a] += RIDGES[t] * m; }
    factor(L, m);
  }
  return { L, alpha: solved(L, m, at.map((i) => w[i] * rows[i].y[t])) };
}
export function formed(rows, say = () => {}) {
  return ['even', 'odd'].flatMap((parity) => {
    const J = joined(rows, parity), made = new Map(); say(`${parity}: the joints of ${J.n} rows`);
    return OF[parity].map((t) => {
      const { L, alpha } = alphas(J, rows, t, null, made.get(RIDGES[t])); made.set(RIDGES[t], L);
      const back = ({ Z, size, width }, by) => { const v = new Float64Array(width);
        for (let i = 0; i < J.n; i++) for (let j = 0; j < width; j++) v[j] += alpha[i] * Z[(i * width) + j];
        return v.map((x, j) => (by * x) / size[j]); };
      say(`target ${t} at the ridge ${RIDGES[t]}`);
      return { t, ridge: RIDGES[t], numbers: back(J.X, 1.0), parts: Array.from(back(J.P, FREE)) };
    });
  });
}
// what the numbers say of a row's target
export const saidBy = ({ t, numbers, parts }, r) => { const z = r[W.parityOf(t)], of = OF[W.parityOf(t)]; let s = 0.0;
  for (let j = 0; j < z.length; j++) s += numbers[j] * z[j];
  r.parts.forEach((v, p) => of.forEach((u, k) => { s += parts[(p * of.length) + k] * v[u]; }));
  return s; };
// the arms' pull of a row that a list of six targets misses, kJ/mol a bohr, by shells (OWN.md part 2): the rms over
// the rows and both arms
export const armsBy = (rows, miss) => upTo(7, (s) => rms(rows.flatMap((r, i) => { if (r.shell !== s) return [];
  const v = R.pullBy(miss[i]); return [KJ * v[0], KJ * v[1]]; })));
