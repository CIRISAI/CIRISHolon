// ENCOUNTER-2's committed rows (run1/rows.csv, 940) remade from the certified many-walker kernel with the ruled tables: eight
// runs with the readers in marks for each start, relative places, the bits put back at the end. Order rows (ORDB, ORDC, 40)
// have no counterpart: one matrix a set of walkers has no order in it.
import { readFileSync } from 'node:fs';
import { crew, ROOT, ruleOf } from './crew.mjs';
const T = Math.PI / 60, S3 = Math.sqrt(3), PL = 729, n = PL * 64;
const Z = [0, 0, 0], E = [1, 0, 0], madd = (a, b) => a.map((v, k) => (v + b[k]) % 3), BASE = [];
for (const k1 of [Z, E]) for (const s1 of ['+z', '-z']) for (const k2 of [Z, E]) for (const s2 of ['+z', '-z']) BASE.push([k1, s1, k2, s2, madd(k1, k2).map((v) => (3 - v) % 3), '+z']);
BASE.push([[1, 1, 2], '+x', [1, 2, 2], '+y', [1, 0, 2], '-z'], [Z, '+z', Z, '+z', Z, '-z'], [E, '+x', E, '+y', E, '-z'], [[1, 1, 1], '+z', [1, 1, 1], '+z', [1, 1, 1], '+z']);
const r2 = Math.SQRT1_2, CHI = { '+z': [[1, 0], [0, 0]], '-z': [[0, 0], [1, 0]], '+x': [[r2, 0], [r2, 0]], '+y': [[r2, 0], [0, r2]] };
const z3 = (m) => [[1, 0], [-0.5, S3 / 2], [-0.5, -S3 / 2]][((m % 3) + 3) % 3], cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const xyz = (s) => [s % 3, Math.floor(s / 3) % 3, Math.floor(s / 9)], sid = (x) => x[0] + 3 * (x[1] + 3 * x[2]), md = (v) => ((v % 3) + 3) % 3;
const add = (s, t) => sid(xyz(s).map((v, k) => md(v + xyz(t)[k]))), neg = (s) => sid(xyz(s).map((v) => md(-v)));
const ADD = Array.from({ length: 27 }, (_, s) => Array.from({ length: 27 }, (_, t) => add(s, t))), NEG = Array.from({ length: 27 }, (_, s) => neg(s));
function start(q) { const [k1, s1, k2, s2, , s3] = q, o = new Float64Array(2 * PL * 8), dot = (k, s) => xyz(s).reduce((t, v, a) => t + v * k[a], 0);
  for (let a = 0; a < 27; a++) for (let b = 0; b < 27; b++) { const ph = z3(dot(k1, a) + dot(k2, b)); for (let c = 0; c < 8; c++) { const v = cm(cm(ph, CHI[s1][c >> 2]), cm(CHI[s2][(c >> 1) & 1], CHI[s3][c & 1])), i = 2 * (c + 8 * (a + 27 * b)); o[i] = v[0] / 27; o[i + 1] = v[1] / 27; } } return o; }
const g = (ps) => (j, k) => (ps.includes(`${j + 1}${k + 1}`) ? T : 0), ALL = ['12', '13', '23'];
const MAPS = { PAIR: { g: g(ALL) }, SET: { g: g(ALL), three: T }, SETM: { g: g(ALL), three: -T }, FREE: { g: g([]) }, TWO12: { g: g(['12']) }, TWO13: { g: g(['13']) }, TWO23: { g: g(['23']) }, REVP: { g: g(ALL), line: -1 }, REVS: { g: g(ALL), three: T, line: -1 } };
// walkers as 0, 1, 2; a full state: re, im over place (a + 27 b), spins (3 bits), reader bits (3 bits)
const par = (x) => ((x >> 2) ^ (x >> 1) ^ x) & 1, ST = {};
const cs = (t) => [Math.cos(t), Math.sin(t)], lawOf = (o) => ({ read: [0, 1, 2].map(() => cs(T)), meet: [0, 1, 2].map((j) => [0, 1, 2].map((k) => cs(o.g(Math.min(j, k), Math.max(j, k))))) });
// the set's reading: three on one site turn by the product of their three values, beside their reads; the reversed line: each matrix with the line's value turned over
const setRule = (t, line) => (S, l, m) => { const flip = line === -1, mm = flip ? m.map((x) => 1 - x) : m; if (S.length < 3 || t === undefined) return ruleOf(S, l, mm); const R = ruleOf(S, { read: l.read, meet: l.meet.map((r) => r.map(() => [1, 0])) }, mm), W = new Float64Array(128), A = [[[1 / S3, 0], [1 / S3, -1 / S3]], [[1 / S3, 1 / S3], [-1 / S3, 0]]], c = Math.cos(t), s = (flip ? -1 : 1) * Math.sin(t);
  for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) { let v = [1, 0]; for (let k = 0; k < 3; k++) v = cm(v, A[(r >> (2 - k)) & 1][(q >> (2 - k)) & 1]); W[2 * (8 * r + q)] = (r === q ? c : 0) + s * v[1]; W[2 * (8 * r + q) + 1] = -s * v[0]; }
  const M = new Float64Array(128); for (let r = 0; r < 8; r++) for (let q = 0; q < 8; q++) for (let k = 0; k < 8; k++) { const v = cm([W[2 * (8 * r + k)], W[2 * (8 * r + k) + 1]], [R[2 * (8 * k + q)], R[2 * (8 * k + q) + 1]]); M[2 * (8 * r + q)] += v[0]; M[2 * (8 * r + q) + 1] += v[1]; } return M; };
const PL_ = process.env.PLANT, one = [1, 0], planted = (f, on) => (!PL_ || !on ? f : PL_ === 'flip' ? (S, l, m) => f(S, { read: l.read, meet: l.meet.map((r, j) => r.map(([c, s], k) => (Math.min(j, k) === 0 && Math.max(j, k) === 1 ? [c, -s] : [c, s]))) }, m) : PL_ === 'drop3' ? (S, l, m) => f(S, S.length < 3 ? l : { read: l.read, meet: l.meet.map((r, j) => r.map((v, k) => (Math.min(j, k) === 0 && Math.max(j, k) === 2 ? one : v))) }, m) : PL_ === 'noread' ? (S, l, m) => f(S, S.length < 2 ? l : { read: [one, one, one], meet: l.meet }, m) : PL_ === 'turn' ? (S, l, m) => f(S, { read: l.read.map(() => cs(T + 1e-9)), meet: l.meet }, m) : (S, l, m) => f(S, l, [1 - m[0], m[1], m[2]]));
for (const [name, o] of Object.entries(MAPS)) { ST[name] = BASE.map(() => ({ re: new Float64Array(n), im: new Float64Array(n) }));
  for (let m = 0; m < 8; m++) { const H = await crew({ N: 3, L: 3, relative: true, marks: [m >> 2, (m >> 1) & 1, m & 1], law: lawOf(o), plant: { rule: planted(setRule(o.three, o.line), !process.env.PLANT_MAP || process.env.PLANT_MAP === name) } });
    for (let i = 0; i < BASE.length; i++) { H.state.set(start(BASE[i])); await H.beat(); const s = H.state, X = ST[name][i]; for (let p = 0; p < PL * 8; p++) for (let b = 0; b < 8; b++) { const e = (par(b & m) ? -1 : 1) / 8; X.re[p * 8 + b] += e * s[2 * p]; X.im[p * 8 + b] += e * s[2 * p + 1]; } } } }
// REVP, REVS end with the bits' signs turned (encounter2.mjs, `sign`)
for (const nm of ['REVP', 'REVS']) for (const X of ST[nm]) for (let p = 0; p < PL * 8; p++) for (let b = 0; b < 8; b++) if (par(b)) { X.re[p * 8 + b] *= -1; X.im[p * 8 + b] *= -1; }
const ip = (X, Y) => { let r = 0, i = 0; for (let k = 0; k < n; k++) { r += X.re[k] * Y.re[k] + X.im[k] * Y.im[k]; i += X.re[k] * Y.im[k] - X.im[k] * Y.re[k]; } return r * r + i * i; };
const D = (X, Y) => ip(X, X) + ip(Y, Y) - 2 * ip(X, Y);
const own = (w) => { const s = 2 - w, l = []; for (let q = 0; q < 4; q++) l.push(((q >> 1) << (s + 3)) | ((q & 1) << s)); return l; }, OWN = [0, 1, 2].map(own);
const REST = [0, 1, 2].map((w) => { const full = OWN[w][3], l = []; for (let c = 0; c < 64; c++) if ((c & full) === 0) l.push(c); return l; });
function corr(w, X, Y) { const R = new Float64Array(27 * 16), I = new Float64Array(27 * 16); // walker w's 108 x 108 matrix between X and Y, by the shift d
  for (let d = 0; d < 27; d++) for (let q = 0; q < 4; q++) for (let r = 0; r < 4; r++) { let sr = 0, si = 0; for (let b = 0; b < 27; b++) for (let a = 0; a < 27; a++) {
    const p = (a + 27 * b) * 64 + OWN[w][q], t = ((w === 1 ? a : ADD[a][d]) + 27 * (w === 0 ? b : ADD[b][d])) * 64 + OWN[w][r]; for (const c of REST[w]) { const xr = X.re[p + c], xi = X.im[p + c], yr = Y.re[t + c], yi = Y.im[t + c]; sr += xr * yr + xi * yi; si += xi * yr - xr * yi; } }
    R[16 * d + 4 * q + r] = sr; I[16 * d + 4 * q + r] = si; } return [R, I]; }
const hs = ([R, I]) => { let s = 0; for (let k = 0; k < R.length; k++) s += R[k] * R[k] + I[k] * I[k]; return s; }, sub = (A, B) => [0, 1].map((t) => A[t].map((v, k) => v - B[t][k]));
const memo = new Map(), C = (name, i, w) => { const k = name + i + '.' + w; if (!memo.has(k)) memo.set(k, corr(w, ST[name][i], ST[name][i])); return memo.get(k); };
function rho(X) { const R = new Float64Array(64), I = new Float64Array(64); for (let p = 0; p < PL * 8; p++) for (let b = 0; b < 8; b++) for (let d = 0; d < 8; d++) { const xr = X.re[p * 8 + b], xi = X.im[p * 8 + b], yr = X.re[p * 8 + d], yi = X.im[p * 8 + d]; R[8 * b + d] += xr * yr + xi * yi; I[8 * b + d] += xi * yr - xr * yi; } return [R, I]; }
function keep(M, ks) { const d = 1 << ks.length, R = new Float64Array(d * d), I = new Float64Array(d * d), pick = (b) => ks.reduce((t, k) => (t << 1) | ((b >> (2 - k)) & 1), 0), out = (b) => [0, 1, 2].filter((k) => !ks.includes(k)).reduce((t, k) => (t << 1) | ((b >> (2 - k)) & 1), 0);
  for (let b = 0; b < 8; b++) for (let e = 0; e < 8; e++) if (out(b) === out(e)) { R[d * pick(b) + pick(e)] += M[0][8 * b + e]; I[d * pick(b) + pick(e)] += M[1][8 * b + e]; } return [R, I]; }
function prod(Ms, kss, nb) { const d = 1 << nb, R = new Float64Array(d * d), I = new Float64Array(d * d); for (let b = 0; b < d; b++) for (let e = 0; e < d; e++) { let v = [1, 0]; Ms.forEach((M, t) => { const ks = kss[t], w = 1 << ks.length, pick = (x) => ks.reduce((s, k) => (s << 1) | ((x >> (nb - 1 - k)) & 1), 0), k = w * pick(b) + pick(e); v = cm(v, [M[0][k], M[1][k]]); }); R[d * b + e] = v[0]; I[d * b + e] = v[1]; } return [R, I]; }
const rows = new Map(), put = (k, v) => rows.set(k, v), PAIRS = { 12: [0, 1], 13: [0, 2], 23: [1, 2] };
BASE.forEach((_, i) => { const S = (x) => ST[x][i], rec = (x) => { const M = rho(S(x)); return { M, one: [0, 1, 2].map((k) => keep(M, [k])), two: Object.fromEntries(Object.entries(PAIRS).map(([t, ks]) => [t, keep(M, ks)])) }; };
  for (const [x, y] of [['PAIR', 'SET'], ['SET', 'SETM']]) { put(`D,${i},${x},${y}`, D(S(x), S(y))); for (let w = 0; w < 3; w++) put(`S,${i},${x},${y},${w + 1}`, hs(sub(C(x, i, w), C(y, i, w))) / 27);
    for (const [t, ks] of Object.entries(PAIRS)) { const w = 3 - ks[0] - ks[1]; put(`P,${i},${x},${y},${t}`, (hs(C(x, i, w)) + hs(C(y, i, w)) - 2 * hs(corr(w, S(x), S(y)))) / 27); } }
  const rP = rec('PAIR'), rS = rec('SET'), rF = rec('FREE'), rT = rec('TWO12');
  for (let w = 0; w < 3; w++) put(`R1,${i},${w + 1}`, hs(sub(rP.one[w], rS.one[w]))); for (const t of Object.keys(PAIRS)) put(`R2,${i},${t}`, hs(sub(rP.two[t], rS.two[t]))); put(`R3,${i}`, hs(sub(rP.M, rS.M)));
  const K = (r) => hs(sub(r.M, prod(r.one, [[0], [1], [2]], 3))); put(`K,${i},PAIR`, K(rP)); put(`K,${i},SET`, K(rS)); put(`K,${i},FREE`, K(rF));
  for (const [nm, r] of [['PAIR', rP], ['SET', rS]]) for (let k = 0; k < 3; k++) { const o = [0, 1, 2].filter((x) => x !== k), t = `${o[0] + 1}${o[1] + 1}`; put(`B,${i},${nm},${k + 1}`, hs(sub(r.M, prod([r.two[t], r.one[k]], [o, [k]], 3)))); }
  for (let w = 0; w < 3; w++) put(`W,${i},FREE,${w + 1}`, 1 - hs(C('FREE', i, w)) / 27); put(`W,${i},TWO12,3`, 1 - hs(C('TWO12', i, 2)) / 27); put(`W,${i},TWO13,2`, 1 - hs(C('TWO13', i, 1)) / 27); put(`W,${i},TWO23,1`, 1 - hs(C('TWO23', i, 0)) / 27);
  put(`J2,${i},TWO12`, hs(sub(rT.two[12], prod([rT.one[0], rT.one[1]], [[0], [1]], 2)))); put(`D,${i},PAIR,REVP`, D(S('PAIR'), S('REVP'))); put(`D,${i},SETM,REVS`, D(S('SETM'), S('REVS')));
  for (const x of ['PAIR', 'SET']) for (const [t, [a, b]] of Object.entries(PAIRS)) { const X = S(x), Y = { re: new Float64Array(n), im: new Float64Array(n) }, perm = [0, 1, 2]; perm[a] = b; perm[b] = a; // (tau X)(m1, m2, m3) = X(m_perm)
    for (let r1 = 0; r1 < 27; r1++) for (let r2_ = 0; r2_ < 27; r2_++) { const at = [r1, r2_, 0], c = NEG[at[perm[2]]], from = ADD[at[perm[0]]][c] + 27 * ADD[at[perm[1]]][c]; for (let q = 0; q < 64; q++) { const w = [0, 1, 2].map((v) => (((q >> (5 - v)) & 1) << 1) | ((q >> (2 - v)) & 1)), u = perm.map((v) => w[v]), e = ((u[0] >> 1) << 5) | ((u[1] >> 1) << 4) | ((u[2] >> 1) << 3) | ((u[0] & 1) << 2) | ((u[1] & 1) << 1) | (u[2] & 1); Y.re[(r1 + 27 * r2_) * 64 + q] = X.re[from * 64 + e]; Y.im[(r1 + 27 * r2_) * 64 + q] = X.im[from * 64 + e]; } }
    put(`T,${i},${x},${t}`, D(X, Y)); } });
const EPS = 240000 * 2 ** -53, got = {}; let worst = 0, seen = 0, missing = [], over = 0;
for (const l of readFileSync(ROOT + 'conformance/unify/a9b_encounter2/run1/rows.csv', 'utf8').trim().split('\n')) { const c = l.lastIndexOf(','), k = l.slice(0, c), v = +l.slice(c + 1), kind = k.split(',')[0]; if (!rows.has(k)) { missing.push(k); continue; } seen++; const e = Math.abs(rows.get(k) - v); worst = Math.max(worst, e); if (!(e < EPS)) { over++; if (over < 6) console.log('OVER', k, v, rows.get(k)); } const q = (got[kind] ??= { rows: 0, worst: 0, largest: 0 }); q.rows++; q.worst = Math.max(q.worst, e); q.largest = Math.max(q.largest, Math.abs(v)); }
console.log(`rows of the record ${seen + missing.length}, remade ${seen}, without a counterpart ${missing.length} (${[...new Set(missing.map((k) => k.split(',').slice(2).join(',')))].join(' ; ')})`);
console.log(`largest difference from the committed doubles ${worst.toExponential(3)}, the record's own bar ${EPS.toExponential(3)}, over the bar ${over}`);
for (const [k, q] of Object.entries(got)) console.log(`  ${k.padEnd(3)} ${String(q.rows).padStart(3)} rows  worst difference ${q.worst.toExponential(2)}  largest value ${q.largest.toExponential(3)}`);
