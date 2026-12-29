#!/usr/bin/env node
// A model of part 4 of engine/kernel/briefs/CHARGE.md, in whole numbers, written to see that the brief's scripts and
// planted faults do what its part 5 says. It is not the referee and makes no pin. The second moment of `flux` (FQ3)
// is a first measurement and is not formed here: no line below reads it.
//   node charge_model.mjs            the scripts, the tests, the planted faults
//   node charge_model.mjs --large    also `free`, `flux`, `demo` and `twist` on sides 30 and 32
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const M64 = (1n << 64n) - 1n, IMAX = (1n << 63n) - 1n, abs = (v) => (v < 0n ? -v : v);
const sm = (seed, n) => { let z = (BigInt(seed) + BigInt(n) * 0x9E3779B97F4A7C15n) & M64; z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M64; z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M64; return Number((z ^ (z >> 31n)) & 3n); };
const fnv = (...arrs) => { let h = 0xcbf29ce484222325n; for (const a of arrs) for (const b of new Uint8Array(a.buffer, a.byteOffset, a.byteLength)) h = ((h ^ BigInt(b)) * 0x100000001b3n) & M64; return '0x' + h.toString(16).padStart(16, '0'); };
const FR = [[[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]], [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]], [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
const rot = (e, p, q) => (e === 0 ? [p, q] : e === 1 ? [-q, p] : e === 2 ? [-p, -q] : [q, -p]);
const N3 = [-3, -2, -2, -1, -2, -1, -1, 0, 0, 1, 1, 2, 1, 2, 2, 3]; // q6 / 2, WordCurrent.q6_table

class Q {
  constructor(p = '') { this.p = p; this.L = 0; this.zero(0); this.REF = 0; this.LAST = 0; }
  zero(L) {
    const N = L ** 3; Object.assign(this, { L, N, W: 0, RES: 0, C: 0, SUBS: 0, REF: 0, LAST: 0, EMAX: 0n, X: Array(16).fill(null), n3: Array(16).fill(0) });
    this.K = [0, 1, 2].map(() => new Int32Array(N)); this.E = [0, 1, 2].map(() => new BigInt64Array(N)); this.T = new Map();
  }
  shift(a, d) {
    const key = a * 64 + d; let t = this.T.get(key); if (t) return t; const { L, N } = this, s = [1, L, L * L][a]; t = new Int32Array(N);
    for (let x = 0; x < N; x++) { const c = Math.floor(x / s) % L; t[x] = x + ((this.p === 'mask' ? (c + d) & (L - 1) : (c + d + 4 * L) % L) - c) * s; }
    this.T.set(key, t); return t;
  }
  co(x, a) { return Math.floor(x / [1, this.L, this.L ** 2][a]) % this.L; }
  at(x, y, z) { return x + this.L * (y + this.L * z); }
  // ---- the law
  parts(X, a) { // F: what moves up, R: what moves down, at the new scale
    const F = new BigInt64Array(this.N), R = new BigInt64Array(this.N), k = this.p === 'dep1' && a === 1 ? 1n : 2n, S = (u, v) => BigInt(u) * BigInt(u) + BigInt(v) * BigInt(v);
    for (let y = 0; y < this.N; y++) {
      const p = X[4 * y], q = X[4 * y + 1], r = X[4 * y + 2], t = X[4 * y + 3]; if (!(p || q || r || t)) continue;
      if (a === 0) { F[y] = k * S(p + r, q + t); R[y] = k * S(p - r, q - t); } else if (a === 1) { F[y] = k * S(p + t, q - r); R[y] = k * S(p - t, q + r); } else { F[y] = S(p, q); R[y] = S(r, t); }
    } return [F, R];
  }
  J(X, a, n) { const [F, R] = this.parts(X, a), J = new BigInt64Array(this.N); for (let j = 0; j < n; j++) { const b = this.shift(a, -j), f = this.shift(a, j + 1); for (let y = 0; y < this.N; y++) J[y] += F[b[y]] - R[f[y]]; } return J; }
  step(a, n) {
    const { p, N } = this, k = this.K[a], x4 = () => { for (const e of this.E) for (let i = 0; i < N; i++) if (e[i]) e[i] *= 4n; };
    if (a < 2) { if (p !== 'no4' && p !== 'x4field') x4(); this.W++; }
    const m = this.shift(a, -n), r = this.shift(a, n), fw = Array.from({ length: n }, (_, j) => this.shift(a, j));
    for (let s = 0; s < 16; s++) {
      const X = this.X[s]; if (!X) continue; const q = this.n3[s];
      if (a < 2 && p === 'x4field') x4();
      const dep = (Y) => { if (p === 'nodep2' && a === 2) return; const J = this.J(Y, a, n), E = this.E[a]; for (let y = 0; y < N; y++) E[y] -= BigInt(q) * J[y] + (p === 'loop' ? 1n : 0n); };
      if (p !== 'late') dep(X);
      const O = new Int32Array(4 * N), qq = p === 'sixths' ? 2 * q : q;
      for (let x = 0; x < N; x++) {
        const u = 4 * m[x], v = 4 * r[x]; if (!(X[u] || X[u + 1] || X[u + 2] || X[u + 3] || X[v] || X[v + 1] || X[v + 2] || X[v + 3])) continue;
        let kf = 0, kb = 0; for (let j = 0; j < n; j++) { if (!(p === 'kf1' && j)) kf += k[fw[j][p === 'kfx' ? x : m[x]]]; kb += k[fw[j][p === 'kbm' ? m[x] : x]]; }
        const ef = (qq * kf) & 3, eb = ((p === 'bsign' ? 1 : -1) * qq * kb) & 3;
        const [A0, A1] = rot(ef, X[u], X[u + 1]), [A2, A3] = rot(ef, X[u + 2], X[u + 3]), [B0, B1] = rot(eb, X[v], X[v + 1]), [B2, B3] = rot(eb, X[v + 2], X[v + 3]);
        let o; if (a === 0) { const t = A0 + A2, w = B0 - B2, t1 = A1 + A3, w1 = B1 - B3; o = [t + w, t1 + w1, t - w, t1 - w1]; }
        else if (a === 1) { const g = p === 'sig2' ? -1 : 1, pr = A0 + g * A3, pi = A1 - g * A2, qr = B0 - g * B3, qi = B1 + g * B2; o = [pr + qr, pi + qi, g * (qi - pi), g * (pr - qr)]; } else o = [A0, A1, B2, B3];
        O.set(o, 4 * x);
      }
      this.X[s] = O; if (p === 'late') dep(O);
    }
    this.SUBS++; if (p !== 'noemax') this.em();
  }
  back(a, n) { // the inverse sub-step: 2 P+ X' from ahead and 2 P- X' from behind, the links undone, over 4
    const { N } = this, k = this.K[a], m = this.shift(a, -n), r = this.shift(a, n), fw = Array.from({ length: n }, (_, j) => this.shift(a, j)); let exact = true;
    for (let s = 0; s < 16; s++) {
      const X = this.X[s]; if (!X) continue; const q = this.n3[s], O = new Int32Array(4 * N);
      const pr = (y, g) => { const [u, v, d, e] = X.subarray(4 * y, 4 * y + 4); return a === 0 ? [u + g * d, v + g * e, d + g * u, e + g * v] : a === 1 ? [u + g * e, v - g * d, d - g * v, e + g * u] : g > 0 ? [u, v, 0, 0] : [0, 0, d, e]; };
      for (let x = 0; x < N; x++) {
        let kf = 0, kb = 0; for (let j = 0; j < n; j++) { kf += k[fw[j][x]]; kb += k[fw[j][m[x]]]; }
        const A = pr(r[x], 1), B = pr(m[x], -1), ea = (-q * kf) & 3, eb = (q * kb) & 3, o = [...rot(ea, A[0], A[1]), ...rot(ea, A[2], A[3])], w = [...rot(eb, B[0], B[1]), ...rot(eb, B[2], B[3])];
        for (let i = 0; i < 4; i++) { const v = o[i] + w[i]; if (a < 2 && v % 4) exact = false; O[4 * x + i] = a < 2 ? v / 4 : v; }
      } this.X[s] = O;
    } return exact;
  }
  em() { let m = 0n; for (const e of this.E) for (const v of e) { const w = abs(v); if (w > m) m = w; } this.EMAX = m; }
  rho(s) { const X = this.X[s], o = new BigInt64Array(this.N); if (X) for (let y = 0; y < this.N; y++) for (let i = 0; i < 4; i++) { const v = X[4 * y + i]; if (v) o[y] += BigInt(v) * BigInt(v); } return o; }
  count(first = false) { const G = new BigInt64Array(this.N); for (let b = 0; b < 3; b++) { const m = this.shift(b, -1), e = this.E[b]; for (let y = 0; y < this.N; y++) G[y] += e[y] - e[m[y]]; } for (let s = 0; s < 16; s++) if (this.X[s]) { const r = this.rho(s), q = BigInt(this.n3[s]); for (let y = 0; y < this.N; y++) G[y] -= q * r[y]; } let c = 0; for (const g of G) if (g) { c++; if (first) break; } return c; }
  // ---- the calls and their codes
  end(code) { this.LAST = code; if (code) this.REF++; return code; }
  laid() { this.em(); this.RES = this.count(this.p === 'first'); return this.end(0); }
  bad(...rs) { return rs.some(([v, lo, hi]) => v < lo || v > hi); }
  lay6() { return this.SUBS > 0 && this.p !== 'no6'; }
  reset(L) { if (this.bad([L, 6, 32]) && this.p !== 'no3') return this.end(3); this.zero(L); return 0; }
  lay(s, n3, site, c) {
    if (!this.L || this.bad([s, 0, 15], [n3, -3, 3], [site, 0, this.N - 1], [c, 0, 3])) return this.end(3); if (this.lay6() || (this.X[s] && this.p !== 'no6')) return this.end(6);
    this.X[s] = new Int32Array(4 * this.N); this.X[s][4 * site + (this.p === 'c2' ? c & 2 : c)] = 1; this.n3[s] = n3; this.C += Math.abs(n3); return this.laid();
  }
  string(a, site, len, k) {
    if (!this.L || this.bad([a, 0, 2], [site, 0, this.N - 1], [len, 1, this.L], [k, -24, 24])) return this.end(3); if (this.lay6()) return this.end(6); if (this.EMAX + BigInt(Math.abs(k)) > 127n && this.p !== 'no5s') return this.end(5);
    let y = site; for (let j = 0; j < len; j++) { this.E[a][y] += BigInt(this.p === 'strsign' ? -k : this.p === 'strabs' ? Math.abs(k) : k); y = this.p === 'strwrap' ? (y + this.L ** a) % this.N : this.shift(this.p === 'strstride' && a === 2 ? 1 : a, 1)[y]; } return this.laid();
  }
  link(a, site, k) { if (!this.L || this.bad([a, 0, 2], [site, 0, this.N - 1], [k, 0, 3])) return this.end(3); if (this.lay6()) return this.end(6); this.K[this.p === 'linkaxis' ? (a + 1) % 3 : a][site] = k; return this.laid(); }
  even(a, k) { if (!this.L || this.bad([a, 0, 2], [k, 0, 3])) return this.end(3); if (this.lay6()) return this.end(6); for (let x = 0; x < this.N; x++) if (!(this.p === 'seam' && this.co(x, a) === this.L - 1)) this.K[a][x] = k; return this.laid(); }
  rand(seed) { if (!this.L) return this.end(3); if (this.lay6()) return this.end(6); for (let b = 0; b < 3; b++) for (let x = 0; x < this.N; x++) this.K[b][x] = sm(seed, b * this.N + x); return this.laid(); }
  flux(a, b, phi) {
    if (!this.L || this.bad([a, 0, 2], [b, 0, 2], [phi, 1, 3]) || a === b) return this.end(3); if (this.lay6()) return this.end(6);
    if (this.p !== 'no4c' && ((this.L % 2 && this.p !== 'noodd') || ((this.L >> 1) * phi) % 4)) return this.end(4);
    for (let x = 0; x < this.N; x++) if (this.co(x, b) % 2 === 0) this.K[b][x] = (this.K[b][x] + phi * (this.p === 'half' ? this.co(x, a) : this.co(x, a) >> 1)) & 3; return this.laid();
  }
  dress(g, sg) { for (let s = 0; s < 16; s++) { const X = this.X[s]; if (X) for (let x = 0; x < this.N; x++) { const e = (sg * this.n3[s] * g(x)) & 3; X.set([...rot(e, X[4 * x], X[4 * x + 1]), ...rot(e, X[4 * x + 2], X[4 * x + 3])], 4 * x); } } }
  gauge(seed) { if (!this.L) return this.end(3); if (this.lay6()) return this.end(6); if (this.p !== 'nolinks') for (let b = 0; b < 3; b++) { const f = this.shift(b, 1); for (let x = 0; x < this.N; x++) this.K[b][x] = (this.K[b][x] + sm(seed, f[x]) - sm(seed, x)) & 3; } this.dress((x) => sm(seed, x), 1); return this.laid(); }
  look(H, c) {
    if (this.RES && this.p !== 'no1') return 1; const V = this.W + H; if (V > 28 && this.p !== 'no2') return 2; if (this.p === 'no5') return 0;
    const cC = BigInt(c * this.C), v = BigInt(2 * V); return cC > (IMAX >> v) || this.EMAX > ((IMAX - (cC << v)) >> BigInt(2 * H)) ? 5 : 0;
  }
  sub(a, n) { if (!this.L || this.bad([a, 0, 2], [n, 1, 2])) return this.end(3); const k = this.look(a < 2 ? 1 : 0, 1); if (!k) this.step(a, n); return this.end(k); }
  frame(r) { if (!this.L || this.bad([r, 0, 2])) return this.end(3); const k = this.look(r ? 3 : 4, 2); if (!k) for (const s of FR[r]) this.step(...s); return this.end(k); }
  beat() { if (!this.L) return this.end(3); const k = this.look(this.p === 'beatH' ? 4 : 10, this.p === 'beatc' ? 2 : 5); if (!k) for (const f of FR) for (const s of f) this.step(...s); return this.end(k); }
  norm(s) { return s < 0 || s > 15 || !this.X[s] ? 0n : this.rho(s).reduce((a, b) => a + b, 0n); }
  fields() { return [...Array(16).keys()].filter((s) => this.X[s]); }
  state() { return [...this.fields().map((s) => fnv(this.X[s])), fnv(...this.K), fnv(...this.E)].join(' '); }
  record(ret) { const r = [ret, this.W, this.RES, this.EMAX, ...this.fields().map((s) => this.norm(s)), this.state()]; this.RES = this.count(this.p === 'first'); r.push(this.RES); return r.join(' '); }
  links() { return this.E.map((e) => e.filter((v) => v !== 0n).length).reduce((a, b) => a + b); }
}

// ---- the scripts of part 4, as lists of calls. A call is [name, ...arguments].
const at = (L, x, y, z) => x + L * (y + L * z);
const subs = (...rs) => rs.flatMap((r) => FR[r].map((s) => ['sub', ...s])), rep = (n, c) => Array.from({ length: n }, () => c);
const BEATLAY = [['reset', 6], ['lay', 0, 3, at(6, 5, 5, 5), 0], ['lay', 1, -3, at(6, 2, 5, 5), 2], ['string', 0, at(6, 5, 5, 5), 3, 3], ['lay', 2, 1, 0, 0], ['lay', 3, -1, 0, 2], ['rand', 41]];
const set = (ix) => [['reset', 6], ...ix.map((i) => ['lay', i, N3[i], 0, 0]), ['rand', 41]];
const PLUS = [0, 7, 8, 15], ALL = [...Array(16).keys()], MINUS = ALL.filter((i) => !PLUS.includes(i));
const twist = (L, k) => [['reset', L], ['lay', 0, 3, L - 1, 0], ['lay', 1, -3, L - 1, 0], ['even', 0, k], ...rep(7, ['frame', 0])];
const round = (k) => [['reset', 6], ['lay', 0, 3, 5, 0], ['lay', 1, -3, 5, 0], ['even', 0, k], ...rep(3, ['sub', 0, 2])]; // once round side 6
const ODD = [['reset', 7], ['lay', 4, -2, at(7, 3, 5, 6), 1], ['lay', 9, 2, at(7, 3, 1, 6), 3], ['string', 1, at(7, 3, 5, 6), 3, -2], ['lay', 5, -1, at(7, 0, 0, 5), 3], ['lay', 12, 1, at(7, 0, 0, 1), 1], ['string', 2, at(7, 0, 0, 5), 3, -1],
  ['rand', 7], ['link', 0, at(7, 2, 5, 6), 3], ['link', 1, at(7, 3, 5, 6), 1], ['link', 2, at(7, 0, 0, 5), 2], ...subs(0, 1, 2)];
const SMALL = { beat: [...BEATLAY, ...subs(0, 1, 2, 0, 1)], gauge: [...BEATLAY, ['gauge', 9], ...subs(0, 1, 2, 0, 1)], plus: [...set(PLUS), ['beat'], ['beat']], minus: [...set(MINUS), ...subs(0, 1, 2), ['beat']], sixteen: [...set(ALL), ['beat'], ['beat']], odd: ODD, 'twist 6 0': twist(6, 0), 'twist 6 2': twist(6, 2), 'twist 6 1': twist(6, 1), 'round 0': round(0), 'round 1': round(1), 'round 2': round(2), 'round 3': round(3) };
const loops = (j) => [['reset', 6], ['lay', 0, 3, 0, 0], ['lay', 1, -3, at(6, 2, 0, 0), 2], ['string', 0, 0, 2, 3], ...rep(j, ['string', 0, at(6, 0, 3, 3), 6, 24])];
// `refuse`: [call, code]
const z = (l) => l.map((c) => [c, 0]);
const REFUSE = [
  [['lay', 0, 3, 0, 0], 3], [['sub', 0, 1], 3], [['reset', 5], 3], [['reset', 33], 3], [['reset', 6], 0],
  ...[[-1, 3, 0, 0], [16, 3, 0, 0], [0, -4, 0, 0], [0, 4, 0, 0], [0, 3, -1, 0], [0, 3, 216, 0], [0, 3, 0, -1], [0, 3, 0, 4]].map((v) => [['lay', ...v], 3]),
  ...[[-1, 0, 2, 3], [3, 0, 2, 3], [0, -1, 2, 3], [0, 216, 2, 3], [0, 0, 0, 3], [0, 0, 7, 3], [0, 0, 2, -25], [0, 0, 2, 25]].map((v) => [['string', ...v], 3]),
  ...[[-1, 0, 1], [3, 0, 1], [0, -1, 1], [0, 216, 1], [0, 0, -1], [0, 0, 4]].map((v) => [['link', ...v], 3]),
  ...[[-1, 1], [3, 1], [0, -1], [0, 4]].map((v) => [['even', ...v], 3]),
  ...[[-1, 1, 1], [3, 1, 1], [0, -1, 1], [0, 3, 1], [0, 1, 0], [0, 1, 4], [1, 1, 1]].map((v) => [['flux', ...v], 3]),
  ...[[-1, 1], [3, 1], [0, 0], [0, 3]].map((v) => [['sub', ...v], 3]), [['frame', -1], 3], [['frame', 3], 3],
  [['flux', 0, 1, 1], 4], [['flux', 0, 1, 2], 4], [['reset', 9], 0], [['flux', 0, 1, 1], 4], [['reset', 30], 0], [['flux', 0, 1, 1], 4], [['reset', 8], 0], [['flux', 0, 1, 1], 0], [['flux', 2, 0, 3], 0],
  [['reset', 6], 0], [['lay', 0, 3, 0, 0], 0], [['sub', 0, 1], 1], [['frame', 0], 1], [['beat'], 1], [['lay', 0, 3, 0, 0], 6], [['lay', 1, -3, 0, 0], 0], [['sub', 2, 1], 0],
  [['lay', 5, 0, 0, 0], 6], [['string', 0, 0, 2, 3], 6], [['link', 0, 0, 1], 6], [['even', 0, 1], 6], [['rand', 1], 6], [['flux', 0, 1, 1], 6], [['gauge', 1], 6], [['lay', 16, 0, 0, 0], 3],
  ...z([['reset', 6], ...[0, 1, 4, 5, 8, 9, 12, 13].map((i) => ['lay', i, N3[i], 0, 0])]), [['sub', 0, 1], 1],
  ...z([...SMALL.beat, ['frame', 2], ['frame', 0], ['frame', 1]].slice(0, -1)), [['frame', 1], 0], [['frame', 1], 2],
  ...z([['reset', 6], ...ALL.map((s) => ['lay', s, s % 2 ? -3 : 3, 0, 0]), ...[0, 0, 0, 1, 2].map((r) => ['frame', r])]), [['beat'], 5], [['frame', 0], 0],
  ...z(loops(5)), [['string', 0, at(6, 0, 3, 3), 6, 24], 5], [['rand', 41], 0], ...z(rep(6, ['frame', 0])), [['frame', 0], 5], [['sub', 0, 1], 0],
  ...z([...loops(4), ['rand', 41], ...rep(7, ['frame', 0])]), [['sub', 0, 1], 2], [['sub', 2, 2], 0],
];

// ---- the tests, for a module p against the clean one
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const run = (p, script, each) => { const q = new Q(p), rec = []; for (const c of script) { const before = each ? { X: q.X.slice(), E: q.E.map((e) => e.slice()), W: q.W } : null; const ret = q[c[0]](...c.slice(1)); rec.push(q.record(ret)); if (each) each(q, c, ret, before); } return { q, rec }; };
const clean = {}; const T0 = new Q(); T0.zero(1);
function tests(p, note = {}) {
  const red = new Set(), R = {}, inst = (q) => Object.assign(new Q(), { L: q.L, N: q.N, T: q.L % 2 || p !== 'mask' ? q.T : new Map(), E: q.E, X: q.X, n3: q.n3 });
  for (const [nm, sc] of Object.entries(SMALL)) {
    let moved = 0; const st = [];
    R[nm] = run(p, sc, (q, c, ret, b) => {
      if (ret) red.add('G1'); const g = inst(q); g.T = new Map(); const cnt = g.count(); const stepping = ['sub', 'frame', 'beat'].includes(c[0]);
      if (stepping || c === sc[sc.findIndex((d) => ['sub', 'frame', 'beat'].includes(d[0])) - 1] ? cnt !== 0 : cnt !== q.RES) red.add('G2'); if (cnt !== q.RES) red.add('G2');
      g.em(); if (g.EMAX !== q.EMAX) red.add('G2'); for (const s of q.fields()) if (g.norm(s) !== 4n ** BigInt(q.W)) red.add('G2');
      if (c[0] === 'sub' && ['beat', 'minus', 'odd'].includes(nm)) { // G3: from memory before and after
        const [, a, n] = c, h = a < 2 ? 4n : 1n, D = new BigInt64Array(q.N), m = g.shift(a, -1), w = inst(q); w.T = g.T;
        for (const s of q.fields()) { const J = w.J(b.X[s], a, n), r1 = g.rho(s), bb = Object.assign(inst(q), { X: b.X }), r0 = bb.rho(s), qn = BigInt(q.n3[s]); for (let y = 0; y < q.N; y++) { D[y] += qn * J[y]; if (r1[y] !== h * r0[y]) moved++; if (r1[y] - h * r0[y] + J[y] - J[m[y]]) red.add('G3'); } }
        for (let x = 0; x < 3; x++) for (let y = 0; y < q.N; y++) if (q.E[x][y] !== h * b.E[x][y] - (x === a ? D[y] : 0n)) red.add('G3:links');
      }
      st.push({ X: q.X.slice(), E: q.E.map((e) => e.slice()) });
    }); R[nm].st = st; note[nm] = { links: R[nm].q.links(), moved, units: Number(R[nm].q.EMAX) / 4 ** R[nm].q.W };
  }
  { // G4
    const A = R.beat.st.slice(BEATLAY.length - 1), B = R.gauge.st.slice(BEATLAY.length); let differs = false;
    A.forEach((a, i) => { const g = new Q(); g.zero(6); g.X = B[i].X.map((x) => x && x.slice()); g.n3 = R.beat.q.n3; for (const s of g.fields()) if (!same(g.X[s], a.X[s])) differs = true; g.dress((x) => sm(9, x), -1); for (const s of g.fields()) if (!same(g.X[s], a.X[s])) red.add('G4'); a.E.forEach((e, j) => { if (!same(e, B[i].E[j])) red.add('G4'); }); }); if (!differs) red.add('G4');
  }
  { const o = twistTest(R['twist 6 0'], R['twist 6 2'], R['twist 6 1'], 6, 2); note.twist = o.dens; if (!o.ok) red.add('G6'); }
  note.round = [0, 1, 2, 3].map((k) => { // G6, the round: every stored number is 8 times its start, or -8 times (LinkKernel.gate_round_one)
    const r = R['round ' + k], a = r.st[3].X, b = r.st[6].X, m = [8, -8].find((v) => r.q.fields().every((s) => b[s].every((w, j) => w === v * a[s][j])));
    if (m !== (k % 2 ? -8 : 8)) red.add('G6'); return m ?? 'neither'; });
  const rf = run(p, REFUSE.map((r) => r[0]), null); R.refuse = rf; const got = rf.rec.map((r) => Number(r.split(' ')[0])); note.codes = got.map((g, i) => [i + 1, REFUSE[i][0].join(','), g, REFUSE[i][1]]).filter((v) => v[2] !== v[3]); if (note.codes.length) red.add('G7');
  for (const nm of Object.keys(R)) { if (!p) clean[nm] = R[nm].rec; else if (!same(R[nm].rec, clean[nm])) { red.add('G1'); (note.g1 ??= []).push(nm); } }
  return { red: [...red].sort(), R };
}
const dens = (X, q) => { const g = new Q(); g.zero(q.L); g.X = X; return g.fields().map((s) => g.rho(s)); };
function twistTest(R0, R2, R1, L, k) {
  let ok = true; const d = []; const S = 4;
  for (let t = 0; t < 7; t++) { const a = R0.st[S + t], b = R2.st[S + t]; const g = new Q(); g.zero(L); g.X = a.X.map((x) => x && x.slice()); g.n3 = R0.q.n3; g.dress((x) => k * ((x % L) - (L - 1)), 1); for (const s of g.fields()) if (!same(g.X[s], b.X[s])) ok = false;
    if (R1) { const u = dens(a.X, R0.q), v = dens(R1.st[S + t].X, R0.q); let c = 0; for (let y = 0; y < L ** 3; y++) if (u[0][y] !== v[0][y]) c++; d.push(c); } }
  if (R1 && !(d[1] > 0)) ok = false; return { ok, dens: d };
}

const note = {}; const c = tests('', note); console.log('clean module:', c.red.join(' ') || 'every test green');
for (const [k, v] of Object.entries(note)) if (v.links !== undefined) console.log(`  ${k}: links with field at the end ${v.links}, sites moved ${v.moved}, EMAX ${v.units.toFixed(2)} units of 4^W`);
console.log('  twist side 6, k = 1: sites whose density differs from k = 0, frames 1 to 7:', note.twist.join(' '));
console.log('  round side 6, k = 0 1 2 3: both fields after three sub-steps of two along axis 0, as a multiple of the start:', note.round.join(' '));
console.log(`  refuse: ${REFUSE.length} calls, codes unlike the table: ${note.codes.length ? JSON.stringify(note.codes) : 'none'}`);
console.log('  RES after each laying call of beat:', clean.beat.slice(1, BEATLAY.length).map((r) => r.split(' ')[2]).join(' '));
{ const q = new Q(); for (const k of BEATLAY) q[k[0]](...k.slice(1)); const s0 = q.fields().map((s) => fnv(q.X[s])).join(); const l = subs(0, 1, 2, 0, 1); for (const k of l) q.sub(...k.slice(1)); let ex = true; for (const k of l.reverse()) ex = q.back(...k.slice(1)) && ex; console.log('  beat taken back 25 sub-steps: every division exact', ex, 'start by bits', q.fields().map((s) => fnv(q.X[s])).join() === s0); }
{ // with the links still, the ledger is the sum of the fields' own ledgers
  const one = (keep) => { const q = new Q(); for (const k of BEATLAY) q[k[0]](...k.slice(1)); for (let s = 0; s < 16; s++) if (keep >= 0 && s !== keep) q.X[s] = null; if (keep > 0) q.E.forEach((e) => e.fill(0n)); for (const k of subs(0, 1, 2)) q.step(...k.slice(1)); return q.E; };
  const all = one(-1), p = [0, 1, 2, 3].map(one); let d = 0; for (let a = 0; a < 3; a++) for (let y = 0; y < 216; y++) if (all[a][y] !== p.reduce((t, e) => t + e[a][y], 0n)) d++; console.log('  links where the joint ledger is not the sum of the four single ones:', d); }
const PL = ['nolinks', 'bsign', 'kbm', 'kfx', 'kf1', 'sixths', 'nodep2', 'no4', 'x4field', 'late', 'dep1', 'strsign', 'strwrap', 'sig2', 'mask', 'first', 'loop', 'seam', 'linkaxis', 'strstride', 'strabs', 'c2', 'noemax', 'half', 'no3', 'no1', 'no2', 'no4c', 'noodd', 'no5', 'no5s', 'no6', 'beatH', 'beatc'];
for (const p of PL) { const n = {}; let r; try { r = tests(p, n).red.join(' '); } catch (e) { r = 'stopped: ' + e.message; } console.log(`  plant ${p.padEnd(9)} ${r || 'NOT CAUGHT'}${n.g1 ? '   records: ' + n.g1.join(', ') : ''}`); }

if (process.argv.includes('--large')) {
  const st = (sc) => { const s = []; const r = run('', sc, (q) => s.push({ X: q.X.slice() })); r.st = s; return r; };
  const pins = JSON.parse(readFileSync(fileURLToPath(new URL('../../../../engine/kernel/pins3.json', import.meta.url)))).exact3, o = 16912;
  const free = st([['reset', 32], ['lay', 0, 3, o, 0], ['lay', 1, -3, o, 0], ...rep(7, ['frame', 0])]);
  console.log('free: digests of S1 for both fields, frames 1 to 7:', pins.slice(0, 7).every((v, t) => [0, 1].every((s) => fnv(free.st[3 + t].X[s]) === v.digest)), 'links with field', free.q.links());
  console.log('twist side 32 k 1 the dressed k 0:', twistTest(st(twist(32, 0)), st(twist(32, 1)), null, 32, 1).ok, '; side 30 k 2:', twistTest(st(twist(30, 0)), st(twist(30, 2)), null, 30, 2).ok);
  const fl = st([['reset', 32], ['lay', 0, 3, o, 0], ['lay', 1, -3, o, 0], ['flux', 0, 1, 1], ...rep(7, ['frame', 0])]), D = dens(fl.q.X, fl.q);
  console.log('flux: codes', fl.rec.map((r) => r[0]).join(''), 'links with field', fl.q.links(), '; the two fields\' densities equal at every site of frame 7:', same(D[0], D[1]));
  const dm = run('', [['reset', 32], ['lay', 0, 3, at(32, 15, 16, 16), 0], ['lay', 1, -3, at(32, 18, 16, 16), 0], ['string', 0, at(32, 15, 16, 16), 3, 3], ['flux', 0, 2, 1], ...[0, 1, 2, 0, 1, 2, 0, 1].map((r) => ['frame', r])]);
  console.log('demo: codes', dm.rec.map((r) => r[0]).join(''), 'W', dm.q.W, 'residual', dm.q.RES, 'links with field', dm.q.links(), 'EMAX units', (Number(dm.q.EMAX) / 4 ** dm.q.W).toFixed(2));
}
