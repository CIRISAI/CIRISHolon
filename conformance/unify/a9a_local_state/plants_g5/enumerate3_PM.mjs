// enumerate2.mjs -- second instrument, second program (box C1..C15, entries D1..D12).
// Written from section 8 and BRIEF2.md only. Exact arithmetic: BigInt rationals in Q(sqrt2, sqrt3, i).
// Run: node enumerate2.mjs   (ORDER=reversed reverses every loop over occupants, modes, permutations, inputs, pivots;
// the search for a "first" input in C8/C10 is lexicographic by definition and is not reversed).
const REV = process.env.ORDER === 'reversed';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;   // debugging aid only
const want = k => !ONLY || ONLY.includes(k);
const log = (...a) => process.stderr.write(a.join(' ') + '\n');
const arr = a => (REV ? a.slice().reverse() : a);
const rng = n => { const a = []; for (let i = 0; i < n; i++) a.push(i); if (REV) a.reverse(); return a; };
const ents = m => { const a = [...m.entries()]; if (REV) a.reverse(); return a; };

// ---------------------------------------------------------------- the one place a permutation sign is computed
function permSign(p) { return 1; } // PLANT P-M (amendment 2, section 5 item 6): the exchange sign dropped; the only line changed from enumerate3.mjs
const sgnOf = (p, sector) => (sector === 'minus' ? permSign(p) : 1);

// ---------------------------------------------------------------- exact field: basis 1, r2, r3, r6 (re) and i times those (im)
const babs = x => (x < 0n ? -x : x);
function gcd(a, b) { a = babs(a); b = babs(b); while (b) { const t = a % b; a = b; b = t; } return a; }
const MF = new Array(64);
for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) { let f = 1n; if (a & b & 1) f *= 2n; if (a & b & 2) f *= 3n; if (a & b & 4) f = -f; MF[a * 8 + b] = f; }
class Fx { constructor(n, d, nz) { this.n = n; this.d = d; this.nz = nz; } }
const Z = new Fx([0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n], 1n, []);
let OPS = 0;
function mk(n, d) {
  let any = false, g = d;
  for (let k = 0; k < 8; k++) if (n[k] !== 0n) { any = true; g = gcd(g, n[k]); if (g === 1n) break; }
  if (!any) return Z;
  if (g !== 1n) { for (let k = 0; k < 8; k++) n[k] /= g; d /= g; }
  const nz = []; for (let k = 0; k < 8; k++) if (n[k] !== 0n) nz.push(k);
  return new Fx(n, d, nz);
}
function frat(p, q = 1n) { p = BigInt(p); q = BigInt(q); if (q < 0n) { p = -p; q = -q; } return mk([p, 0n, 0n, 0n, 0n, 0n, 0n, 0n], q); }
function fbasis(k, p = 1n, q = 1n) { const n = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]; n[k] = BigInt(p); return mk(n, BigInt(q)); }
const ONE = frat(1), IU = fbasis(4);
function fadd(x, y) {
  if (x === Z) return y; if (y === Z) return x;
  const n = new Array(8);
  if (x.d === y.d) { for (let k = 0; k < 8; k++) n[k] = x.n[k] + y.n[k]; return mk(n, x.d); }
  for (let k = 0; k < 8; k++) n[k] = x.n[k] * y.d + y.n[k] * x.d;
  return mk(n, x.d * y.d);
}
function fneg(x) { return x === Z ? Z : new Fx(x.n.map(v => -v), x.d, x.nz); }
function fsub(x, y) { return fadd(x, fneg(y)); }
function fmul(x, y) {
  if (x === Z || y === Z) return Z;
  OPS++;
  const n = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n];
  for (const a of x.nz) { const xa = x.n[a]; for (const b of y.nz) n[a ^ b] += MF[a * 8 + b] * xa * y.n[b]; }
  return mk(n, x.d * y.d);
}
function fconj(x) { if (x === Z) return Z; const n = x.n.slice(); for (let k = 4; k < 8; k++) n[k] = -n[k]; return new Fx(n, x.d, x.nz); }
function fpar(x, s) { if (x === Z) return Z; const n = x.n.slice(); for (let k = 0; k < 8; k++) { let c = k & s, p = 0; while (c) { p ^= c & 1; c >>= 1; } if (p) n[k] = -n[k]; } return new Fx(n, x.d, x.nz); }
function finv(x) {
  if (x === Z) throw new Error('inverse of zero');
  let prod = ONE; for (let s = 1; s < 8; s++) prod = fmul(prod, fpar(x, s));
  const nrm = fmul(prod, x);
  if (nrm.nz.length !== 1 || nrm.nz[0] !== 0) throw new Error('norm not rational');
  return fmul(prod, frat(nrm.d, nrm.n[0]));
}
const fsc = (x, p, q = 1n) => fmul(x, frat(p, q));
const fabs2 = x => fmul(x, fconj(x));
const feq = (x, y) => fsub(x, y) === Z;
function rat(n, d) { if (n === 0n) return '0'; const g = gcd(n, d); const p = n / g, q = d / g; return q === 1n ? `${p}` : `${p}/${q}`; }
function numJ(x) { const re = [], im = []; for (let k = 0; k < 4; k++) { re.push(x === Z ? '0' : rat(x.n[k], x.d)); im.push(x === Z ? '0' : rat(x.n[k + 4], x.d)); } return { re, im }; }

// ---------------------------------------------------------------- dense and sparse helpers
const zeroMat = (r, c = r) => { const m = new Array(r); for (let i = 0; i < r; i++) m[i] = new Array(c).fill(Z); return m; };
function matmul(A, B) {
  const n = A.length, m = B[0].length, k = B.length; const C = zeroMat(n, m);
  for (let i = 0; i < n; i++) for (let l = 0; l < k; l++) { const a = A[i][l]; if (a === Z) continue; const Bl = B[l], Ci = C[i]; for (let j = 0; j < m; j++) { const b = Bl[j]; if (b !== Z) Ci[j] = fadd(Ci[j], fmul(a, b)); } }
  return C;
}
const dagger = A => { const n = A.length, m = A[0].length; const D = zeroMat(m, n); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) D[j][i] = fconj(A[i][j]); return D; };
const madd = (A, B) => { const C = zeroMat(A.length, A[0].length); for (let i = 0; i < A.length; i++) for (let j = 0; j < A[0].length; j++) C[i][j] = fadd(A[i][j], B[i][j]); return C; };
function hs2dense(X, Y) { let s = Z; for (let i = 0; i < X.length; i++) for (let j = 0; j < X[0].length; j++) { const d = fsub(X[i][j], Y ? Y[i][j] : Z); if (d !== Z) s = fadd(s, fabs2(d)); } return s; }
const mtrace = X => { let s = Z; for (let i = 0; i < X.length; i++) s = fadd(s, X[i][i]); return s; };
function add(out, idx, val) { if (val === Z) return; const o = out.get(idx); if (o === undefined) out.set(idx, val); else { const s = fadd(o, val); if (s === Z) out.delete(idx); else out.set(idx, s); } }
function mapsEqual(a, b) { if (a.size !== b.size) return false; for (const [k, v] of a) { const w = b.get(k); if (w === undefined || !feq(v, w)) return false; } return true; }
function mapHS2(a, b) { let s = Z; const seen = new Set(); for (const [k, v] of a) { seen.add(k); const w = b.get(k); const d = w === undefined ? v : fsub(v, w); if (d !== Z) s = fadd(s, fabs2(d)); } for (const [k, w] of b) if (!seen.has(k)) s = fadd(s, fabs2(w)); return s; }
function mapDiff(a, b) { const o = new Map(a); for (const [k, w] of b) add(o, k, fneg(w)); return o; }
function denseToMap(X) { const m = new Map(); const n = X.length; for (let i = 0; i < n; i++) for (let j = 0; j < X[0].length; j++) if (X[i][j] !== Z) m.set(i * X[0].length + j, X[i][j]); return m; }

// ---------------------------------------------------------------- cells, read operators, turns
const trvWalk = m => { const s = m >> 1, sp = m & 1; return 2 * (sp === 0 ? (s + 1) % 3 : (s + 2) % 3) + sp; };
const CELLS = {
  fine: { name: 'fine', M: 2, nsr: 1, siteOf: () => 0, trv: m => m, label: m => `${m}` },
  walk: { name: 'walk', M: 6, nsr: 3, siteOf: m => m >> 1, trv: trvWalk, label: m => `(${m >> 1},${m & 1})` },
};
const a3 = fbasis(2, 1, 3), b6 = fbasis(3, 1, 3);        // 1/sqrt3 = r3/3 ; sqrt(2/3) = r6/3
const nBlock = [[a3, b6], [b6, fneg(a3)]];                 // the 2x2 matrix n
function matA(cell, kind) {
  const A = zeroMat(cell.M);
  if (cell.name === 'fine') { if (kind === 'sz') { A[0][0] = frat(1); A[1][1] = frat(-1); } else if (kind === 'sx') { A[0][1] = frat(1); A[1][0] = frat(1); } else throw new Error(kind); return A; }
  const blk = s => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) A[2 * s + i][2 * s + j] = nBlock[i][j]; };
  if (kind === 'spin') for (let s = 0; s < 3; s++) { A[2 * s][2 * s] = frat(1); A[2 * s + 1][2 * s + 1] = frat(-1); }
  else if (kind === 'walkOn') blk(0);
  else if (kind === 'walkAll') for (let s = 0; s < 3; s++) blk(s);
  else if (kind === 'siteDegenerate') for (let m = 0; m < 6; m++) A[m][m] = frat((m >> 1) === 0 ? 1 : -1);
  else throw new Error(kind);
  return A;
}
const WALK_A = ['spin', 'walkOn', 'walkAll', 'siteDegenerate'], FINE_A = ['sz', 'sx'];
const TURNS = { T1: [frat(4, 5), frat(3, 5)], T2: [frat(12, 13), frat(5, 13)], T0: [frat(1), frat(0)], TX: [frat(3, 5), frat(4, 5)] };

class Ctx {
  constructor(cell, Amat, cosv, sinv) {
    this.cell = cell; this.A = Amat; this.A2 = matmul(Amat, Amat); this.M = cell.M;
    for (let i = 0; i < cell.M; i++) for (let j = 0; j < cell.M; j++) if (Amat[i][j] !== Z && cell.siteOf(i) !== cell.siteOf(j)) throw new Error('A couples sites');
    const omc = fsub(ONE, cosv), mis = fneg(fmul(IU, sinv)); this.D = []; this.O = [];
    for (let m = 0; m < cell.M; m++) {
      const d = [], o = [];
      for (let m2 = 0; m2 < cell.M; m2++) {
        let cd = fneg(fmul(omc, this.A2[m2][m])); if (m2 === m) cd = fadd(cd, ONE); if (cd !== Z) d.push([m2, cd]);
        const co = fmul(mis, Amat[m2][m]); if (co !== Z) o.push([m2, co]);
      }
      this.D.push(d); this.O.push(o);
    }
    this.sysCache = new Map(); this.krausCache = new Map();
  }
  sys(variant, N) { const k = variant + N; if (!this.sysCache.has(k)) this.sysCache.set(k, new Sys(this, variant, N)); return this.sysCache.get(k); }
}
const ctxCache = new Map();
function ctxFor(cellName, Akind, turn) { const k = `${cellName}|${Akind}|${turn}`; if (!ctxCache.has(k)) { const [c, s] = TURNS[turn]; ctxCache.set(k, new Ctx(CELLS[cellName], matA(CELLS[cellName], Akind), c, s)); } return ctxCache.get(k); }

// ---------------------------------------------------------------- index spaces: kind 'modes' | 'site' | 'walker'
function permsOf(n) { if (n === 0) return [[]]; const out = []; for (const p of permsOf(n - 1)) for (let i = 0; i <= p.length; i++) { const q = p.slice(); q.splice(i, 0, n - 1); out.push(q); } return out; }
const PERMS = {}; const permsFor = n => (PERMS[n] || (PERMS[n] = arr(permsOf(n))));
class Space {
  constructor(kind, M, nsr, N) {
    this.kind = kind; this.M = M; this.nsr = nsr; this.N = N; this.radix = kind === 'walker' ? 2 * M : M;
    this.nb = kind === 'modes' ? 1 : kind === 'site' ? 2 ** nsr : 2 ** N;
    this.nmode = M ** N; this.dim = kind === 'walker' ? (2 * M) ** N : this.nmode * this.nb;
    this.p = []; for (let i = 0; i < N; i++) this.p.push(this.radix ** (N - 1 - i));
    this.rel = new Map();
  }
  digits(idx) {
    const N = this.N, modes = [];
    if (this.kind === 'walker') { let code = 0; for (let i = 0; i < N; i++) { const d = Math.floor(idx / this.p[i]) % this.radix; modes.push(d >> 1); code = code * 2 + (d & 1); } return [modes, code]; }
    const mi = Math.floor(idx / this.nb), code = idx % this.nb;
    for (let i = 0; i < N; i++) modes.push(Math.floor(mi / this.p[i]) % this.M);
    return [modes, code];
  }
  build(modes, code) {
    const N = this.N;
    if (this.kind === 'walker') { let idx = 0; for (let i = 0; i < N; i++) idx += (modes[i] * 2 + ((code >> (N - 1 - i)) & 1)) * this.p[i]; return idx; }
    let mi = 0; for (let i = 0; i < N; i++) mi += modes[i] * this.p[i]; return mi * this.nb + code;
  }
  modeIndex(modes) { let mi = 0; for (let i = 0; i < this.N; i++) mi += modes[i] * this.M ** (this.N - 1 - i); return mi; }
  modesOf(mi) { const r = []; for (let i = 0; i < this.N; i++) r.push(Math.floor(mi / this.M ** (this.N - 1 - i)) % this.M); return r; }
  relabel(idx, perm) {          // f -> f o pi^-1 : the label j moves to label perm[j]; walker bits move with their occupant, site bits stay
    const N = this.N; const [modes, code] = this.digits(idx); const g = new Array(N); for (let j = 0; j < N; j++) g[perm[j]] = modes[j];
    let c2 = code;
    if (this.kind === 'walker') { const bits = new Array(N); for (let j = 0; j < N; j++) bits[perm[j]] = (code >> (N - 1 - j)) & 1; c2 = 0; for (let i = 0; i < N; i++) c2 = c2 * 2 + bits[i]; }
    return this.build(g, c2);
  }
  relTable(perm) { const k = perm.join(','); let t = this.rel.get(k); if (!t) { t = new Int32Array(this.dim); for (let i = 0; i < this.dim; i++) t[i] = this.relabel(i, perm); this.rel.set(k, t); } return t; }
}
// sector projector on a sparse vector (Map) in a space
function projVec(sp, v, sector) {
  const perms = permsFor(sp.N), G = perms.length, out = new Map();
  for (const perm of perms) { const t = sp.relTable(perm), s = sgnOf(perm, sector); for (const [i, x] of ents(v)) add(out, t[i], s === 1 ? x : fneg(x)); }
  for (const [k, x] of out) out.set(k, fsc(x, 1, G));
  return out;
}
function projSparseMat(sp, X, sector) { // P X P for a sparse matrix on a modes space
  const perms = permsFor(sp.N), G = perms.length, dim = sp.dim; let cur = X;
  for (const side of [0, 1]) {
    const out = new Map();
    for (const perm of perms) { const t = sp.relTable(perm), s = sgnOf(perm, sector); for (const [key, x] of ents(cur)) { const r = Math.floor(key / dim), c = key % dim; const k2 = side === 0 ? t[r] * dim + c : r * dim + t[c]; add(out, k2, s === 1 ? x : fneg(x)); } }
    for (const [k, x] of out) out.set(k, fsc(x, 1, G));
    cur = out;
  }
  return cur;
}

// ---------------------------------------------------------------- the dynamics
class Sys extends Space {
  constructor(ctx, variant, N, ctxs = null) {
    super(variant === 'perWalker' ? 'walker' : variant === 'perSite' ? 'site' : 'modes', ctx.cell.M, ctx.cell.nsr, N);
    this.ctx = ctx; this.variant = variant; this.cell = ctx.cell; this.ctxs = ctxs || new Array(N).fill(ctx);
    this.tr = new Int32Array(this.dim); for (let idx = 0; idx < this.dim; idx++) { const [modes, code] = this.digits(idx); this.tr[idx] = this.build(modes.map(this.cell.trv), code); }
  }
  read(cur, i) {
    const out = new Map(); const { D, O } = this.ctxs[i]; const pi = this.p[i], M = this.M;
    for (const [idx, x] of ents(cur)) {
      if (this.kind === 'walker') {
        const dg = Math.floor(idx / pi) % (2 * M), m = dg >> 1, b = dg & 1, base = idx - dg * pi;
        for (const [m2, co] of D[m]) add(out, base + (m2 * 2 + b) * pi, fmul(co, x));
        for (const [m2, co] of O[m]) add(out, base + (m2 * 2 + (1 - b)) * pi, fmul(co, x));
      } else {
        const mi = Math.floor(idx / this.nb), r = idx % this.nb, m = Math.floor(mi / pi) % M, base = mi - m * pi;
        const mask = 1 << (this.nsr - 1 - this.cell.siteOf(m));
        for (const [m2, co] of D[m]) add(out, (base + m2 * pi) * this.nb + r, fmul(co, x));
        for (const [m2, co] of O[m]) add(out, (base + m2 * pi) * this.nb + (r ^ mask), fmul(co, x));
      }
    }
    return out;
  }
  readAll(v) { let cur = v; const order = rng(this.N); for (const i of order) cur = this.read(cur, i); return cur; }
  travel(v) { const w = new Map(); for (const [i, x] of ents(v)) w.set(this.tr[i], x); return w; }
  frame(v) { return this.readAll(this.travel(v)); }
  beat(v) { let cur = v; for (let f = 0; f < 3; f++) cur = this.frame(cur); return cur; }
  // push mode-space vectors (arrays of length nmode, null = 0) through nf frames from readers at 0; returns [code][vec] arrays
  push(vecs, nf) {
    const res = []; for (let b = 0; b < this.nb; b++) res.push([]);
    for (const vec of vecs) {
      let cur = new Map(); for (let mi = 0; mi < this.nmode; mi++) if (vec[mi] !== null) cur.set(this.build(this.modesOf(mi), 0), vec[mi]);
      for (let f = 0; f < nf; f++) cur = this.frame(cur);
      const outs = []; for (let b = 0; b < this.nb; b++) outs.push(new Array(this.nmode).fill(null));
      for (const [idx, x] of cur) { const [modes, code] = this.digits(idx); outs[code][this.modeIndex(modes)] = x; }
      for (let b = 0; b < this.nb; b++) res[b].push(outs[b]);
    }
    return res;
  }
  kraus(nf) {
    const key = this.variant + this.N + ':' + nf; const ctx = this.ctx;
    if (ctx.krausCache.has(key)) return ctx.krausCache.get(key);
    const order = rng(this.nmode); const vecs = order.map(j => { const e = new Array(this.nmode).fill(null); e[j] = ONE; return e; });
    const res = this.push(vecs, nf); const Ks = []; for (let b = 0; b < this.nb; b++) Ks.push(zeroMat(this.nmode));
    order.forEach((j, t) => { for (let b = 0; b < this.nb; b++) for (let m = 0; m < this.nmode; m++) { const x = res[b][t][m]; if (x !== null) Ks[b][m][j] = x; } });
    ctx.krausCache.set(key, Ks); return Ks;
  }
}
function sparseCols(K) { const cols = []; for (let j = 0; j < K[0].length; j++) { const c = []; for (let i = 0; i < K.length; i++) if (K[i][j] !== Z) c.push([i, K[i][j]]); cols.push(c); } return cols; }
function denseKraus(Ks, X) { let out = zeroMat(X.length, X[0].length); for (const K of arr(Ks)) out = madd(out, matmul(matmul(K, X), dagger(K))); return out; }
function stage(rho, n, axis, Ks, M) { // single-occupant Kraus on one axis of an M^n space
  const dim = M ** n, stride = M ** (n - 1 - axis); const out = zeroMat(dim);
  for (const K of arr(Ks)) {
    const cols = sparseCols(K), colsC = cols.map(c => c.map(([i, v]) => [i, fconj(v)])); const T = zeroMat(dim);
    for (let r = 0; r < dim; r++) { const x = Math.floor(r / stride) % M, base = r - x * stride, row = rho[r]; for (const [x2, v] of cols[x]) { const tr = T[base + x2 * stride]; for (let c = 0; c < dim; c++) { const e = row[c]; if (e !== Z) tr[c] = fadd(tr[c], fmul(v, e)); } } }
    for (let r = 0; r < dim; r++) { const row = T[r], orow = out[r]; for (let c = 0; c < dim; c++) { const e = row[c]; if (e === Z) continue; const y = Math.floor(c / stride) % M, base = c - y * stride; for (const [y2, v] of colsC[y]) { const cc = base + y2 * stride; orow[cc] = fadd(orow[cc], fmul(e, v)); } } }
  }
  return out;
}
const keptDense = (ctx, v, N, X) => denseKraus(ctx.sys(v, N).kraus(3), X);
const freshDense = (ctx, v, N, X) => { let cur = X; for (let f = 0; f < 3; f++) cur = denseKraus(ctx.sys(v, N).kraus(1), cur); return cur; };
const loneDense = (ctx, v, N, X) => { const K1 = ctx.sys(v, 1).kraus(3); let cur = X; for (let ax = 0; ax < N; ax++) cur = stage(cur, N, ax, K1, ctx.M); return cur; };

// ---------------------------------------------------------------- labels and matrix output
const ketLabel = (cell, N, idx) => { const sp = new Space('modes', cell.M, 0, N); return sp.modesOf(idx).map(cell.label).join(','); };
function matJ(X, cell, N) { // dense matrix -> [[row, col, number]]
  const out = []; for (let i = 0; i < X.length; i++) for (let j = 0; j < X[0].length; j++) if (X[i][j] !== Z) out.push([ketLabel(cell, N, i), ketLabel(cell, N, j), numJ(X[i][j])]); return out;
}
function matJmap(m, dim, cell, N) { const keys = [...m.keys()].sort((a, b) => a - b); return keys.map(k => [ketLabel(cell, N, Math.floor(k / dim)), ketLabel(cell, N, k % dim), numJ(m.get(k))]); }
const bitStr = (code, w) => { let s = ''; for (let i = w - 1; i >= 0; i--) s += (code >> i) & 1; return s; };

// ---------------------------------------------------------------- C1-C4 : ranks
function youngGroup(blocks) {
  let cur = [[]]; let off = 0;
  for (const b of blocks) { const ps = permsOf(b); const nx = []; for (const c of cur) for (const p of ps) nx.push(c.concat(p.map(x => x + off))); cur = nx; off += b; }
  return arr(cur);
}
const modpow = (a, e, p) => { let r = 1n; a %= p; while (e > 0n) { if (e & 1n) r = r * a % p; a = a * a % p; e >>= 1n; } return r; };
function rankModP(cols, p) {
  const piv = new Map(); let rank = 0;
  for (const col of arr(cols)) {
    const v = new Map(); for (const [r, c] of col) { let x = BigInt(c) % p; if (x < 0n) x += p; if (x) v.set(r, x); }
    while (v.size) {
      let lead = REV ? -1 : Infinity; for (const k of v.keys()) if (REV ? k > lead : k < lead) lead = k;
      const pv = piv.get(lead);
      if (!pv) { const inv = modpow(v.get(lead), p - 2n, p); for (const [k, x] of v) v.set(k, x * inv % p); piv.set(lead, v); rank++; break; }
      const f = v.get(lead);
      for (const [k, x] of pv) { let nv = ((v.get(k) || 0n) - f * x) % p; if (nv < 0n) nv += p; if (nv) v.set(k, nv); else v.delete(k); }
    }
  }
  return rank;
}
const P31 = 2147483647n, P97 = 1000000007n;
function qStats(sp, blocks, sector) {
  const G = youngGroup(blocks), g = G.length, dim = sp.dim; const tabs = G.map(p => sp.relTable(p)), signs = G.map(p => sgnOf(p, sector));
  const cols = new Array(dim); let trace = 0;
  for (const f of rng(dim)) { const col = new Map(); for (let t = 0; t < g; t++) { const row = tabs[t][f]; col.set(row, (col.get(row) || 0) + signs[t]); } for (const [r, c] of col) if (c === 0) col.delete(r); cols[f] = col; trace += col.get(f) || 0; }
  let qq = true;
  for (let c = 0; c < dim && qq; c++) {
    const acc = new Map(); for (const [r, v] of cols[c]) for (const [r2, w] of cols[r]) acc.set(r2, (acc.get(r2) || 0) + v * w);
    for (const [r, v] of acc) if (v !== g * (cols[c].get(r) || 0)) { qq = false; break; }
    if (qq) for (const [r, v] of cols[c]) if (v !== 0 && !acc.has(r) && g * v !== 0) { qq = false; break; }
  }
  const list = []; for (let c = 0; c < dim; c++) list.push(Array.from(cols[c]));
  const r31 = rankModP(list, P31), r97 = rankModP(list, P97);
  const rk = trace / g;
  return { groupOrder: g, QQequalsGQ: qq, traceOverG: Number.isInteger(rk) ? `${rk}` : `${trace}/${g}`, rankModP_2p31m1: r31, rankModP_1e9p7: r97, allThreeAgree: Number.isInteger(rk) && rk === r31 && rk === r97, rank: rk, dim };
}
function combos(n, k) { let c = 0; const rec = (s, left) => { if (left === 0) { c++; return; } for (let i = s; i < n; i++) rec(i + 1, left - 1); }; rec(0, k); return c; }
function c1c2c3() {
  const C1 = {}, C3 = {}, C2 = {};
  const rows = [];
  for (const cn of ['fine', 'walk']) for (const N of [1, 2, 3]) rows.push({ key: `${cn}_oneWord_N${N}`, cell: cn, N, blocks: [N] });
  rows.push({ key: 'fine_twoWords_N2', cell: 'fine', N: 2, blocks: [1, 1] }, { key: 'fine_words2+1_N3', cell: 'fine', N: 3, blocks: [2, 1] }, { key: 'fine_threeWords_N3', cell: 'fine', N: 3, blocks: [1, 1, 1] });
  for (const row of rows) {
    const cell = CELLS[row.cell]; C1[row.key] = {}; C3[row.key] = {};
    for (const [col, kind] of [['none', 'modes'], ['site', 'site'], ['walker', 'walker']]) {
      const sp = new Space(kind, cell.M, cell.nsr, row.N); const pl = qStats(sp, row.blocks, 'plus'), mi = qStats(sp, row.blocks, 'minus');
      C1[row.key][col] = { labelledSize: sp.dim, plusRank: pl.rank, minusRank: mi.rank };
      C3[row.key][col] = { plus: pl, minus: mi };
      log('C1/C3', row.key, col);
    }
  }
  for (const cn of ['fine', 'walk']) { C2[cn] = {}; for (const N of [1, 2, 3]) C2[cn][`N${N}`] = combos(CELLS[cn].M, N) * 2 ** N; }
  return { C1, C2, C3 };
}
function c4() {
  const out = {};
  for (const cn of ['fine', 'walk']) for (const N of [2, 3]) for (const [col, kind] of [['none', 'modes'], ['walker', 'walker']]) {
    const cell = CELLS[cn]; const sp = new Space(kind, cell.M, cell.nsr, N); const perms = permsFor(N); const tabs = perms.map(p => sp.relTable(p)), signs = perms.map(p => sgnOf(p, 'minus'));
    const list = []; let mx = 0;
    for (let f = 0; f < sp.dim; f++) {
      const [modes, code] = sp.digits(f); const car = modes.map((m, i) => (kind === 'walker' ? m * 2 + ((code >> (N - 1 - i)) & 1) : m));
      if (new Set(car).size === car.length) continue;
      const col = new Map(); for (let t = 0; t < perms.length; t++) col.set(tabs[t][f], (col.get(tabs[t][f]) || 0) + signs[t]);
      let nnz = 0; for (const v of col.values()) if (v !== 0) nnz++;
      list.push([ketLabelSp(sp, cell, f), nnz]); if (nnz > mx) mx = nnz;
    }
    out[`${cn}_N${N}_${col}`] = { repeatedPoints: list.length, entries: list, maximumNonzeroEntries: mx };
  }
  return out;
}
function ketLabelSp(sp, cell, idx) { const [modes, code] = sp.digits(idx); const s = modes.map(cell.label).join(','); return sp.kind === 'walker' ? s + ';' + bitStr(code, sp.N) : sp.kind === 'site' ? s + ';' + bitStr(code, sp.nsr) : s; }

// ---------------------------------------------------------------- C5, C6 : commutators with relabelling
function commStats(sp, cols, perm) {
  const rt = sp.relTable(perm); let nnz = 0, hs = Z;
  for (let idx = 0; idx < sp.dim; idx++) {
    const diff = new Map(); for (const [j, x] of cols[idx]) add(diff, rt[j], x); for (const [j, x] of cols[rt[idx]]) add(diff, j, fneg(x));
    nnz += diff.size; for (const x of diff.values()) hs = fadd(hs, fabs2(x));
  }
  return { nonzeroEntries: nnz, HS2: numJ(hs) };
}
const isSwap = p => p.filter((x, i) => x !== i).length === 2;
function commAll(sp, cols, N) { return arr(permsOf(N)).map(p => ({ permutation: p.join(','), isSwap: isSwap(p), ...commStats(sp, cols, p) })).sort((a, b) => (a.permutation < b.permutation ? -1 : 1)); }
function readCols(sys) { const cols = new Array(sys.dim); for (let idx = 0; idx < sys.dim; idx++) cols[idx] = sys.readAll(new Map([[idx, ONE]])); return cols; }
function opCols(sp, fn) { const cols = new Array(sp.dim); for (let idx = 0; idx < sp.dim; idx++) cols[idx] = fn(sp.digits(idx)[0], idx); return cols; }
const SZ = [[frat(1), Z], [Z, frat(-1)]], SXm = [[Z, frat(1)], [frat(1), Z]];
function c5(turns) {
  const out = { read: {}, oneBodyPair: {}, twoBodyPair: {} };
  for (const cn of ['fine', 'walk']) {
    out.read[cn] = {};
    for (const A of cn === 'fine' ? FINE_A : WALK_A) { out.read[cn][A] = {};
      for (const T of turns) { if (T === 'T0') continue; out.read[cn][A][T] = {};
        for (const v of ['perWalker', 'perSite']) { out.read[cn][A][T][v] = {};
          for (const N of [2, 3]) { const sys = ctxFor(cn, A, T).sys(v, N); out.read[cn][A][T][v][`N${N}`] = commAll(sys, readCols(sys), N); }
        } log('C5 read', cn, A, T); } }
  }
  for (const [nm, S] of [['sz', SZ], ['sx', SXm]]) { out.oneBodyPair[nm] = {}; const cell = CELLS.fine;
    for (const N of [2, 3]) { const sp = new Space('modes', 2, 0, N);
      const cols = opCols(sp, (modes) => { const o = new Map(); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j) for (let a = 0; a < 2; a++) { const ci = S[a][modes[i]]; if (ci === Z) continue; for (let b = 0; b < 2; b++) { const cj = S[b][modes[j]]; if (cj === Z) continue; const m2 = modes.slice(); m2[i] = a; m2[j] = b; add(o, sp.modeIndex(m2), fmul(ci, cj)); } } return o; });
      out.oneBodyPair[nm][`N${N}`] = commAll(sp, cols, N); } }
  const W = (a2, b2, a, b) => fmul(SZ[a2][a], SXm[b2][b]);   // sigma_z (x) sigma_x on (occupant i, occupant j)
  out.twoBodyPair.sz_x_sx = {};
  for (const N of [2, 3]) { const sp = new Space('modes', 2, 0, N);
    const cols = opCols(sp, (modes) => { const o = new Map(); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (i !== j) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const w = W(a, b, modes[i], modes[j]); if (w === Z) continue; const m2 = modes.slice(); m2[i] = a; m2[j] = b; add(o, sp.modeIndex(m2), w); } return o; });
    out.twoBodyPair.sz_x_sx[`N${N}`] = commAll(sp, cols, N); }
  return out;
}
function c6(turns) {
  const out = { labelRead: {}, labelCharge: null, labelPair: null }; const swap2 = [1, 0], swap3 = [1, 0, 2];
  for (const T of turns) { if (T === 'T0') continue; const c0 = ctxFor('fine', 'sz', T), c1 = ctxFor('fine', 'sx', T);
    const sys = new Sys(c0, 'perWalker', 2, [c0, c1]); out.labelRead[T] = commStats(sys, readCols(sys), swap2); }
  { const sp = new Space('modes', 2, 0, 2); const q = [1, 2];
    const cols = opCols(sp, (modes, idx) => { const v = frat(q[0] * modes[0] + q[1] * modes[1]); return v === Z ? new Map() : new Map([[idx, v]]); });
    out.labelCharge = commStats(sp, cols, swap2); }
  { const sp = new Space('modes', 2, 0, 3);
    const cols = opCols(sp, (modes, idx) => new Map([[idx, frat(modes[0] === 0 ? 1 : -1)]]));
    out.labelPair = commStats(sp, cols, swap3); }
  return out;
}

// ---------------------------------------------------------------- C7 : sectors over the beat
function commutesVerified(sys) {
  const N = sys.N; const perms = permsFor(N);
  for (const p of perms) { const rt = sys.relTable(p); for (let i = 0; i < sys.dim; i++) if (sys.tr[rt[i]] !== rt[sys.tr[i]]) return false; }
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) for (let idx = 0; idx < sys.dim; idx++) {
    const a = sys.read(sys.read(new Map([[idx, ONE]]), i), j), b = sys.read(sys.read(new Map([[idx, ONE]]), j), i); if (!mapsEqual(a, b)) return false; }
  for (const p of perms) { const rt = sys.relTable(p);
    for (let i = 0; i < N; i++) for (let idx = 0; idx < sys.dim; idx++) {
      const a = sys.read(new Map([[idx, ONE]]), i), moved = new Map(); for (const [j, x] of a) moved.set(rt[j], x);
      const b = sys.read(new Map([[rt[idx], ONE]]), p[i]); if (!mapsEqual(moved, b)) return false; } }
  return true;
}
function c7(turns) {
  const out = {};
  const cfgs = [];
  for (const A of FINE_A) cfgs.push(['fine', A]); for (const A of WALK_A) cfgs.push(['walk', A]);
  for (const [cn, A] of cfgs) { out[`${cn}_${A}`] = {};
    for (const T of turns) { if (T === 'T0') continue; out[`${cn}_${A}`][T] = {};
      for (const v of ['perWalker', 'perSite']) { out[`${cn}_${A}`][T][v] = {};
        for (const N of [2, 3]) { const sys = ctxFor(cn, A, T).sys(v, N); const ver = commutesVerified(sys); const res = { beatCommutesWithEveryRelabelling: ver };
          for (const sector of ['plus', 'minus']) {
            // P T (1-P) = T P (1-P) = T (P - P^2) when T commutes with every relabelling; otherwise computed directly
            let nnz = 0, hs = Z;
            for (let idx = 0; idx < sys.dim; idx++) {
              const e = new Map([[idx, ONE]]); const p1 = projVec(sys, e, sector); let col;
              if (ver) { const d = mapDiff(p1, projVec(sys, p1, sector)); col = d.size ? sys.beat(d) : new Map(); }
              else { const t0 = sys.beat(e); const lhs = projVec(sys, t0, sector); const rhs = projVec(sys, sys.beat(p1), sector); col = mapDiff(lhs, rhs); }
              nnz += col.size; for (const x of col.values()) hs = fadd(hs, fabs2(x));
            }
            res[sector] = { nonzeroEntries: nnz, HS2: numJ(hs) };
          }
          out[`${cn}_${A}`][T][v][`N${N}`] = res; }
      } log('C7', cn, A, T); } }
  return out;
}

// ---------------------------------------------------------------- sector bases in coordinates (modes space)
const basisCache = new Map();
function getBasis(M, N, sector) {
  const key = `${M}|${N}|${sector}`; if (basisCache.has(key)) return basisCache.get(key);
  const sp = new Space('modes', M, 0, N); const perms = permsFor(N), G = perms.length; const reps = [];
  const tuples = []; const rec = (pre, lo) => { if (pre.length === N) { tuples.push(pre.slice()); return; } for (let m = lo; m < M; m++) { pre.push(m); rec(pre, m); pre.pop(); } }; rec([], 0);
  tuples.sort((a, b) => { for (let i = 0; i < N; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; });
  for (const f of tuples) {
    const idx = sp.modeIndex(f); const u = new Map();
    for (const perm of perms) { const j = sp.relTable(perm)[idx], s = sgnOf(perm, sector); add(u, j, frat(s, G)); }
    if (u.size === 0) continue;
    const c = u.get(idx); if (c === undefined) throw new Error('representative missing from its own projection');
    let Nk = Z; for (const x of u.values()) Nk = fadd(Nk, fabs2(x));
    reps.push({ f, idx, u: [...u.entries()], uMap: u, c, cinv: finv(c), Nk });
  }
  const rows = tuples.map(f => ({ f, idx: sp.modeIndex(f), w: orbitSize(f, N) })); const rowOf = new Map(rows.map((x, k) => [x.idx, k]));
  const B = { M, N, sector, sp, reps, r: reps.length, rows, rowOf }; basisCache.set(key, B); return B;
}
const tupleLabel = (cell, f) => f.map(cell.label).join(',');

// ---------------------------------------------------------------- maps applied on the FULL space (every entry of every output is read)
// All maps used (kept, fresh, lone, identity) commute with conjugation by every relabelling, so an output Y for a sector input
// satisfies Y[pi f, pi g] = Y[f, g]; hence the rows at the sorted tuples (with their orbit sizes) and ALL columns determine every entry.
function nonzeroMat(K) { for (const row of K) for (const x of row) if (x !== Z) return true; return false; }
function krausStage(Ks) { const cols = Ks.filter(nonzeroMat).map(sparseCols); return v => cols.map(cs => { const out = new Map(); for (const [g, x] of ents(v)) for (const [i, a] of cs[g]) add(out, i, fmul(a, x)); return out; }); }
function axisStage(Ks1, M, N, axis) { const cols = Ks1.filter(nonzeroMat).map(sparseCols); const stride = M ** (N - 1 - axis); return v => cols.map(cs => { const out = new Map(); for (const [idx, x] of ents(v)) { const dg = Math.floor(idx / stride) % M, base = idx - dg * stride; for (const [i, a] of cs[dg]) add(out, base + i * stride, fmul(a, x)); } return out; }); }
function tensorDense(Ks1, N, M) { // dense Kronecker products of the single-occupant Kraus matrices, code c0 most significant
  const nk = Ks1.length, dim = M ** N, out = []; const cols1 = Ks1.map(sparseCols);
  for (let c = 0; c < nk ** N; c++) { const cd = []; for (let t = 0; t < N; t++) cd.push(Math.floor(c / nk ** (N - 1 - t)) % nk); const K = zeroMat(dim);
    for (let g = 0; g < dim; g++) { const gd = []; for (let t = 0; t < N; t++) gd.push(Math.floor(g / M ** (N - 1 - t)) % M); let parts = [[0, ONE]]; for (let t = 0; t < N; t++) { const nx = []; for (const [r, x] of parts) for (const [i, a] of cols1[cd[t]][gd[t]]) nx.push([r * M + i, fmul(x, a)]); parts = nx; } for (const [r, x] of parts) K[r][g] = x; }
    out.push(K); }
  return out;
}
class MapObj {
  constructor(stages, single, all) { this.stages = stages; this.single = single; this.all = all; this.memo = new Map(); }
  vectors(basis, i) { const k = `${basis.sector}${i}`; if (this.memo.has(k)) return this.memo.get(k); let cur = [basis.reps[i].uMap]; for (const st of this.stages) { const nx = []; for (const v of cur) for (const w of st(v)) nx.push(w); cur = nx; } this.memo.set(k, cur); return cur; }
}
function mapFor(ctx, v, N, name) {
  const M = ctx.M, dim = M ** N;
  if (name === 'kept') { const Ks = ctx.sys(v, N).kraus(3); const nz = Ks.filter(nonzeroMat); return new MapObj([krausStage(Ks)], nz.length === 1 ? nz[0] : null, Ks); }
  if (name === 'fresh') { const Ks = ctx.sys(v, N).kraus(1); const nz = Ks.filter(nonzeroMat); let single = null; if (nz.length === 1) single = matmul(matmul(nz[0], nz[0]), nz[0]); return new MapObj([krausStage(Ks), krausStage(Ks), krausStage(Ks)], single, null); }
  if (name === 'lone') { const K1 = ctx.sys(v, 1).kraus(3); const st = []; for (let ax = 0; ax < N; ax++) st.push(axisStage(K1, M, N, ax)); const all = v === 'perWalker' ? tensorDense(K1, N, M) : null; return new MapObj(st, null, all); }
  if (name === 'identity') { const I = zeroMat(dim); for (let i = 0; i < dim; i++) I[i][i] = ONE; return new MapObj([], I, [I]); }
  throw new Error(name);
}
const matEq = (A, B) => A.every((row, i) => row.every((x, j) => feq(x, B[i][j])));
function evalRows(mp, basis, i, j) {
  const Vi = mp.vectors(basis, i), Vj = mp.vectors(basis, j), dim = basis.M ** basis.N, out = new Map();
  for (let c = 0; c < Vi.length; c++) for (const [idx, x] of Vi[c]) { const k = basis.rowOf.get(idx); if (k === undefined) continue; for (const [g, y] of Vj[c]) add(out, k * dim + g, fmul(x, fconj(y))); }
  return out;
}
let GLOBAL_CAP_LEFT = 6_000_000_000;
function compareMaps(A, B, basis, capOps = 60_000_000) {
  const r = basis.r, total = r * r; if (r === 0) return { status: 'sector empty' };
  if (A.single && B.single && matEq(A.single, B.single)) return { status: 'equal', how: 'identical single Kraus matrices (full space)', pairsChecked: 0, pairsTotal: total };
  if (A.all && B.all && A.all.length === B.all.length && A.all.every((K, t) => matEq(K, B.all[t]))) return { status: 'equal', how: 'identical Kraus lists (full space)', pairsChecked: 0, pairsTotal: total };
  const start = OPS; let checked = 0; const cap = GLOBAL_CAP_LEFT > 0 ? capOps : 2_000_000; const dim = basis.M ** basis.N; const cell = basis.M === 2 ? CELLS.fine : CELLS.walk;
  for (let i = 0; i < r; i++) for (let j = 0; j < r; j++) {
    if (checked > 0 && OPS - start > cap) { GLOBAL_CAP_LEFT -= OPS - start; return { status: 'undecided (operation budget reached)', pairsChecked: checked, pairsTotal: total }; }
    const D = mapDiff(evalRows(A, basis, i, j), evalRows(B, basis, i, j)); checked++;
    if (D.size) {
      GLOBAL_CAP_LEFT -= OPS - start; let hs = Z; for (const [key, x] of D) hs = fadd(hs, fmul(fabs2(x), frat(basis.rows[Math.floor(key / dim)].w)));
      const keys = [...D.keys()].sort((a, b) => a - b); let entries, repr;
      if (basis.N <= 2) { const full = new Map(); for (const perm of permsFor(basis.N)) { const t = basis.sp.relTable(perm); for (const key of keys) full.set(t[basis.rows[Math.floor(key / dim)].idx] * dim + t[key % dim], D.get(key)); } entries = matJmap(full, dim, cell, basis.N); repr = 'every entry of the difference'; }
      else { entries = keys.map(key => [ketLabel(cell, basis.N, basis.rows[Math.floor(key / dim)].idx), ketLabel(cell, basis.N, key % dim), numJ(D.get(key))]); repr = 'rows at sorted tuples, all columns; the other rows follow from Y[pi f, pi g] = Y[f, g] (HS2 weights each row by its orbit size)'; }
      return { status: 'differs', firstInput: { f: tupleLabel(cell, basis.reps[i].f), g: tupleLabel(cell, basis.reps[j].f) }, HS2: numJ(hs), differenceAtFirstFailingInput: { representation: repr, entries }, pairsChecked: checked, pairsTotal: total, _fg: [i, j] };
    }
  }
  GLOBAL_CAP_LEFT -= OPS - start; return { status: 'equal', how: 'every input P|f><g|P checked on every entry', pairsChecked: checked, pairsTotal: total };
}
// ---------------------------------------------------------------- self-check machinery
const SC = { cases: 0, agree: 0, failures: [] };
function scRecord(tag, ok) { SC.cases++; if (ok) SC.agree++; else SC.failures.push(tag); return ok; }
function parseNum(o) { let x = Z; for (let k = 0; k < 4; k++) for (const [part, off] of [['re', 0], ['im', 4]]) { const [p, q] = o[part][k].split('/'); if (BigInt(p) !== 0n) x = fadd(x, fbasis(k + off, p, q === undefined ? 1n : q)); } return x; }
const labelIdxCache = new Map();
function labelIdx(cell, N) { const k = cell.name + N; if (!labelIdxCache.has(k)) { const m = new Map(); for (let i = 0; i < cell.M ** N; i++) m.set(ketLabel(cell, N, i), i); labelIdxCache.set(k, m); } return labelIdxCache.get(k); }
const orbitSize = (f, N) => { const st = new Set(); for (const p of permsOf(N)) { const g = new Array(N); for (let j = 0; j < N; j++) g[p[j]] = f[j]; st.add(g.join()); } return st.size; };
function selfCheckDiffers(res, cell, N, dense) { // recompute verdict and HS2 from the printed difference entries (and, if given, from dense maps)
  const li = labelIdx(cell, N); const sp = new Space('modes', cell.M, 0, N); let hs = Z; let n = 0;
  const reduced = N > 2;
  for (const [rl, cl, num] of res.differenceAtFirstFailingInput.entries) { const x = parseNum(num); n++; const w = reduced ? orbitSize(sp.modesOf(li.get(rl)), N) : 1; hs = fadd(hs, fmul(fabs2(x), frat(w))); }
  const printed = parseNum(res.HS2); const ok1 = res.status === 'differs' && n > 0 && feq(hs, printed);
  let ok2 = true; if (dense) ok2 = feq(dense(), printed);
  return { printedEntriesAgree: ok1, denseOracleAgrees: dense ? ok2 : 'not run (N = 3)' , ok: ok1 && ok2 };
}
function denseOf(ctx, v, N, name, X) { return name === 'kept' ? keptDense(ctx, v, N, X) : name === 'fresh' ? freshDense(ctx, v, N, X) : name === 'lone' ? loneDense(ctx, v, N, X) : X; }
function sectorInputDense(basis, i, j) { const dim = basis.M ** basis.N, X = zeroMat(dim); for (const [a, x] of basis.reps[i].u) for (const [b, y] of basis.reps[j].u) X[a][b] = fadd(X[a][b], fmul(x, fconj(y))); return X; }
function withCheck(res, ctx, v, N, nameA, nameB, basis, cell) {
  if (res.status === 'differs') {
    const [i, j] = res._fg; delete res._fg;
    const dense = N <= 2 ? () => { const X = sectorInputDense(basis, i, j); return hs2dense(denseOf(ctx, v, N, nameA, X), denseOf(ctx, v, N, nameB, X)); } : null;
    const sc = selfCheckDiffers(res, cell, N, dense); res.selfCheck = sc; scRecord(`${ctx.cell.name}|${v}|${N}|${basis.sector}|${nameA}|${nameB}`, sc.ok);
  } else if (res.status === 'equal' && N <= 3 && basis.r > 0) {
    // consistency probe: one exact random combination of sector inputs is mapped densely by both maps; it must agree
    const r = basis.r, dim = basis.M ** N; let X = zeroMat(dim);
    for (let i = 0; i < Math.min(r, N === 3 ? 3 : r); i++) for (let j = 0; j < Math.min(r, N === 3 ? 3 : r); j++) X = madd(X, (() => { const Y = sectorInputDense(basis, i, j); const t = frat((i * 7 + j * 3 + 1) % 11 + 1); return Y.map(row => row.map(x => fmul(x, t))); })());
    const sc = feq(hs2dense(denseOf(ctx, v, N, nameA, X), denseOf(ctx, v, N, nameB, X)), Z);
    res.selfCheck = { denseProbeOnRandomCombinationAgrees: sc, ok: sc }; scRecord(`${ctx.cell.name}|${v}|${N}|${basis.sector}|${nameA}|${nameB}|equal`, sc);
  }
  return res;
}
const cmp = (ctx, v, N, nameA, nameB, basis) => withCheck(compareMaps(mapFor(ctx, v, N, nameA), mapFor(ctx, v, N, nameB), basis), ctx, v, N, nameA, nameB, basis, ctx.cell);


// ---------------------------------------------------------------- C8 : still regime
function unitOutputs(cell, N, fn) { // apply a dense map to every matrix unit
  const dim = cell.M ** N; const out = {};
  for (let f = 0; f < dim; f++) for (let g = 0; g < dim; g++) { const X = zeroMat(dim); X[f][g] = ONE; out[`${ketLabel(cell, N, f)}->${ketLabel(cell, N, g)}`] = matJ(fn(X), cell, N); }
  return out;
}
function c8check(ctx, v, N, b, res) {
  const r = cmp(ctx, v, N, 'kept', 'fresh', b); const cell = CELLS.fine, dim = 2 ** N, li = labelIdx(cell, N);
  const rebuild = obj => { const M = {}; for (const [key, ent] of Object.entries(obj)) { const [a, c] = key.split('->'); const X = zeroMat(dim); for (const [rl, cl, num] of ent) X[li.get(rl)][li.get(cl)] = parseNum(num); M[li.get(a) * dim + li.get(c)] = X; } return M; };
  const K = rebuild(res.kept), F = rebuild(res.fresh); let first = null;
  outer: for (let i = 0; i < b.r; i++) for (let j = 0; j < b.r; j++) {
    let D = zeroMat(dim); for (const [a, x] of b.reps[i].u) for (const [c, y] of b.reps[j].u) { const w = fmul(x, fconj(y)); const Dk = madd(K[a * dim + c], F[a * dim + c].map(row => row.map(fneg))); D = madd(D, Dk.map(row => row.map(e => fmul(e, w)))); }
    if (hs2dense(D) !== Z) { first = { f: tupleLabel(cell, b.reps[i].f), g: tupleLabel(cell, b.reps[j].f), hs: hs2dense(D) }; break outer; }
  }
  const agree = first === null ? r.status === 'equal' : (r.status === 'differs' && r.firstInput.f === first.f && r.firstInput.g === first.g && feq(parseNum(r.HS2), first.hs));
  scRecord(`C8|${v}|N${N}|${b.sector}`, agree); r.selfCheckFromPrintedUnitEntries = { agrees: agree }; delete r._fg; return r;
}
function c8(turns) {
  const out = {};
  for (const A of FINE_A) { out[A] = {};
    for (const v of ['perWalker', 'perSite']) { out[A][v] = {};
      for (const T of turns) { out[A][v][T] = {};
        for (const N of [1, 2, 3]) { const ctx = ctxFor('fine', A, T); const res = { kept: unitOutputs(CELLS.fine, N, X => keptDense(ctx, v, N, X)), fresh: unitOutputs(CELLS.fine, N, X => freshDense(ctx, v, N, X)), sectors: {} };
          for (const sector of ['plus', 'minus']) { const b = getBasis(2, N, sector); if (b.r === 0) { res.sectors[sector] = { projectorIsZero: true }; continue; }
            res.sectors[sector] = { keptEqualsFreshOnEverySectorOperator: c8check(ctx, v, N, b, res) }; }
          out[A][v][T][`N${N}`] = res; }
        log('C8', A, v, T); } } }
  return out;
}
// ---------------------------------------------------------------- C9 : walk, N = 1
function c9(turns) {
  const out = {};
  for (const v of ['perWalker', 'perSite']) { out[v] = {};
    for (const A of WALK_A) { out[v][A] = {};
      for (const T of turns) { const ctx = ctxFor('walk', A, T);
        out[v][A][T] = { kept: unitOutputs(CELLS.walk, 1, X => keptDense(ctx, v, 1, X)), fresh: unitOutputs(CELLS.walk, 1, X => freshDense(ctx, v, 1, X)) }; } } log('C9', v); }
  return out;
}
// ---------------------------------------------------------------- C10, C15 : walk, N = 2, 3 on whole sectors
function c10(turns) {
  const out = {};
  for (const N of [2, 3]) { out[`N${N}`] = {};
    for (const sector of ['plus', 'minus']) { out[`N${N}`][sector] = {}; const b = getBasis(6, N, sector);
      for (const A of WALK_A) { out[`N${N}`][sector][A] = {};
        for (const v of ['perWalker', 'perSite']) { out[`N${N}`][sector][A][v] = {};
          for (const T of turns) { const ctx = ctxFor('walk', A, T); const tag = `w${A}${T}`;
            out[`N${N}`][sector][A][v][T] = { keptEqualsFresh: cmp(ctx, v, N, 'kept', 'fresh', b), keptEqualsLoneWalkerCarried: cmp(ctx, v, N, 'kept', 'lone', b), keptLeavesRhoUnchanged: cmp(ctx, v, N, 'kept', 'identity', b) };
          } log('C10', N, sector, A, v); } } } }
  return out;
}
function c15(c10res, turns) {
  const out = {};
  for (const N of [2, 3]) for (const sector of ['plus', 'minus']) for (const A of WALK_A) for (const T of turns) { if (T === 'T0') continue; const r = c10res[`N${N}`][sector][A].perWalker[T].keptEqualsLoneWalkerCarried; ((out[`N${N}`] ||= {})[sector] ||= {})[A] ||= {}; out[`N${N}`][sector][A][T] = r; }
  return out;
}
// ---------------------------------------------------------------- C11 : the named input at N = 2
function c11(turns) {
  const out = {}; const sp = new Space('modes', 6, 0, 2); const cell = CELLS.walk;
  for (const sector of ['plus', 'minus']) { out[sector] = {};
    const e = k => new Map([[k, ONE]]); const u = projVec(sp, e(sp.modeIndex([0, 2])), sector), w = projVec(sp, e(sp.modeIndex([1, 3])), sector);
    const rho = new Map(); for (const [a, x] of u) for (const [b, y] of w) add(rho, a * 36 + b, fmul(x, fconj(y)));
    const dense = zeroMat(36); for (const [k, x] of rho) dense[Math.floor(k / 36)][k % 36] = x;
    const stable = mapsEqual(projSparseMat(sp, rho, sector), rho);
    out[sector].inputProjectionIsFixedByP = stable; out[sector].input = matJ(dense, cell, 2);
    for (const T of turns) { if (T === 'T0') continue; out[sector][T] = {};
      for (const A of WALK_A) { const ctx = ctxFor('walk', A, T);
        out[sector][T][A] = { keptPerSite: matJ(keptDense(ctx, 'perSite', 2, dense), cell, 2), loneCarriedPerSite: matJ(loneDense(ctx, 'perSite', 2, dense), cell, 2), keptPerWalker: matJ(keptDense(ctx, 'perWalker', 2, dense), cell, 2), freshPerWalker: matJ(freshDense(ctx, 'perWalker', 2, dense), cell, 2), freshPerSite: matJ(freshDense(ctx, 'perSite', 2, dense), cell, 2) }; } }
    log('C11', sector); }
  return out;
}

// ---------------------------------------------------------------- C12, C13 : witnesses, reader records
const PATTERNS = []; for (const a of [1, -1]) for (const b of [1, -1]) for (const c of [1, -1]) PATTERNS.push([a, b, c]);
const parityOf = s => (s.filter(x => x < 0).length % 2 === 0 ? 'even' : 'odd');
function kron3(Ms) { // sparse Kronecker of three 6x6 dense matrices -> Map key r*216+c
  const lists = Ms.map(M => { const l = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (M[i][j] !== Z) l.push([i, j, M[i][j]]); return l; });
  const out = new Map();
  for (const [a0, b0, v0] of lists[0]) for (const [a1, b1, v1] of lists[1]) { const v01 = fmul(v0, v1); for (const [a2, b2, v2] of lists[2]) add(out, (a0 * 36 + a1 * 6 + a2) * 216 + (b0 * 36 + b1 * 6 + b2), fmul(v01, v2)); }
  return out;
}
function sitePiece(site, S) { const M = zeroMat(6); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) M[2 * site + i][2 * site + j] = S[i][j]; return M; }
const spinProj = sg => { const S = zeroMat(2); S[sg > 0 ? 0 : 1][sg > 0 ? 0 : 1] = ONE; return S; };
const nProj = sg => { const S = zeroMat(2); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { let v = fsc(nBlock[i][j], sg); if (i === j) v = fadd(v, ONE); S[i][j] = fsc(v, 1, 2); } return S; };
function buildX(family, Akind, s) {
  if (family === 'Z') return kron3([0, 1, 2].map(i => sitePiece(i, spinProj(s[i]))));
  if (family === 'N') return kron3([0, 1, 2].map(i => sitePiece(i, nProj(s[i]))));
  const A = matA(CELLS.walk, Akind); return kron3(s.map(sg => { const E = zeroMat(6); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { let v = fsc(A[i][j], sg); if (i === j) v = fadd(v, ONE); E[i][j] = fsc(v, 1, 2); } return E; }));
}
const witnessCache = new Map();
function witnesses(family, Akind, sector) { // returns {even:{rho, trace, ...}, odd:{...}, patternTraces}
  const key = `${family}|${Akind}|${sector}`; if (witnessCache.has(key)) return witnessCache.get(key);
  const sp = new Space('modes', 6, 0, 3); const res = { patternTraces: [] }; const acc = { even: [], odd: [] };
  for (const s of arr(PATTERNS)) {
    const PXP = projSparseMat(sp, buildX(family, Akind, s), sector); let tau = Z; for (let k = 0; k < 216; k++) { const x = PXP.get(k * 216 + k); if (x !== undefined) tau = fadd(tau, x); }
    res.patternTraces.push({ pattern: s.map(x => (x > 0 ? '+' : '-')).join(''), parity: parityOf(s), traceBeforeNormalizing: numJ(tau), leftOut: tau === Z });
    if (tau === Z) continue; const inv = finv(tau), rho = new Map(); for (const [k, x] of PXP) rho.set(k, fmul(x, inv)); acc[parityOf(s)].push(rho);
  }
  res.patternTraces.sort((a, b) => (a.pattern < b.pattern ? -1 : 1));
  for (const par of ['even', 'odd']) {
    const list = acc[par]; const rho = new Map(); const w = frat(1, list.length || 1);
    for (const m of list) for (const [k, x] of m) add(rho, k, fmul(x, w));
    let tr = Z; for (let k = 0; k < 216; k++) { const x = rho.get(k * 216 + k); if (x !== undefined) tr = fadd(tr, x); }
    res[par] = { rho, trace: tr, members: list.length, inSector: mapsEqual(projSparseMat(sp, rho, sector), rho) };
  }
  witnessCache.set(key, res); return res;
}
function stateY(rho, basis) { // sector coordinates of a state in the sector
  const r = basis.r, ent = [];
  for (let k = 0; k < r; k++) for (let l = 0; l < r; l++) { const x = rho.get(basis.reps[k].idx * 216 + basis.reps[l].idx); if (x !== undefined) ent.push([k, l, fmul(fmul(x, basis.reps[k].cinv), basis.reps[l].cinv)]); }
  return ent;
}
function pairMarginal(rho, k) { // occupant k's mode summed out, others keep order
  const stride = 6 ** (2 - k), out = new Map(); const red = i => Math.floor(i / (stride * 6)) * stride + (i % stride);
  for (const [key, x] of rho) { const r = Math.floor(key / 216), c = key % 216; if (Math.floor(r / stride) % 6 !== Math.floor(c / stride) % 6) continue; add(out, red(r) * 36 + red(c), x); }
  return out;
}
const pushCache = new Map();
function pushedBasis(Akind, T, v, sector) { const k = `${Akind}|${T}|${v}|${sector}`; if (pushCache.has(k)) return pushCache.get(k); const b = getBasis(6, 3, sector); const sys = ctxFor('walk', Akind, T).sys(v, 3); const vecs = b.reps.map(rp => { const e = new Array(216).fill(null); for (const [g, x] of rp.u) e[g] = x; return e; }); const W = sys.push(vecs, 3); pushCache.set(k, W); return W; }
function readerRecord(yEnt, W, nb) { // rec[b][b'] = sum_{kl} y_kl <a_{b' l} | a_{b k}>
  const rec = zeroMat(nb); const r = W[0].length;
  for (let b = 0; b < nb; b++) {
    const z = new Array(r).fill(null);
    for (const [k, l, y] of yEnt) { const a = W[b][k]; let zl = z[l] || (z[l] = new Array(216).fill(null)); for (let m = 0; m < 216; m++) if (a[m] !== null) zl[m] = zl[m] === null ? fmul(y, a[m]) : fadd(zl[m], fmul(y, a[m])); }
    for (let b2 = 0; b2 < nb; b2++) { let s = Z; for (let l = 0; l < r; l++) { if (!z[l]) continue; const a2 = W[b2][l]; for (let m = 0; m < 216; m++) if (z[l][m] !== null && a2[m] !== null) s = fadd(s, fmul(fconj(a2[m]), z[l][m])); } rec[b][b2] = s; }
  }
  return rec;
}
const recJ = rec => { const o = []; for (let i = 0; i < rec.length; i++) for (let j = 0; j < rec.length; j++) o.push([bitStr(i, 3), bitStr(j, 3), numJ(rec[i][j])]); return o; };
const recCache = new Map();
function recordOfState(stateKey, yEnt, Akind, T, v, sector) { const k = `${stateKey}|${Akind}|${T}|${v}`; if (!recCache.has(k)) recCache.set(k, readerRecord(yEnt, pushedBasis(Akind, T, v, sector), 8)); return recCache.get(k); }
function c12(turns) {
  const out = {}, keep = {};
  const fams = [['E', ['spin', 'walkAll', 'siteDegenerate']], ['Z', WALK_A], ['N', WALK_A]];
  for (const [fam, runs] of fams) { out[fam] = {};
    for (const sector of ['plus', 'minus']) { out[fam][sector] = {};
      for (const witnessA of (fam === 'E' ? runs : [null])) {
        const W = witnesses(fam, witnessA || 'spin', sector); const b = getBasis(6, 3, sector);
        const entry = { patterns: W.patternTraces };
        for (const par of ['even', 'odd']) entry[par] = { traceOfState: numJ(W[par].trace), PrhoPequalsRho: W[par].inSector, patternsAveraged: W[par].members, pairMarginals: [0, 1, 2].map(k => matJmap(pairMarginal(W[par].rho, k), 36, CELLS.walk, 2)) };
        entry.pairMarginalEvenEqualsOdd = [0, 1, 2].map(k => mapsEqual(pairMarginal(W.even.rho, k), pairMarginal(W.odd.rho, k)));
        entry.runs = {};
        const yE = stateY(W.even.rho, b), yO = stateY(W.odd.rho, b);
        for (const A of (fam === 'E' ? [witnessA] : WALK_A)) { entry.runs[A] = {};
          for (const v of ['perWalker', 'perSite']) { entry.runs[A][v] = {};
            for (const T of turns) { const re = recordOfState(`${fam}|${witnessA}|${sector}|even`, yE, A, T, v, sector), ro = recordOfState(`${fam}|${witnessA}|${sector}|odd`, yO, A, T, v, sector);
              entry.runs[A][v][T] = { recordEven: recJ(re), recordOdd: recJ(ro), HS2ofDifference: numJ(hs2dense(re, ro)) };
              keep[`${fam}|${witnessA || ''}|${sector}|${A}|${v}|${T}`] = { re, ro }; } } }
        if (fam === 'E') out[fam][sector][witnessA] = entry; else out[fam][sector] = entry;
      }
      log('C12', fam, sector); } }
  return { out, keep };
}
function c13(turns, c12keep) {
  const out = {}; const A = 'siteDegenerate';
  for (const v of ['perWalker', 'perSite']) { out[v] = {};
    for (const T of turns) { if (T === 'T0') continue; const ctx = ctxFor('walk', A, T); const o = {}; o.kept_leaves_rho_unchanged = {};
      for (const N of [1, 2, 3]) { o.kept_leaves_rho_unchanged[`N${N}`] = {}; for (const sector of ['plus', 'minus']) { const b = getBasis(6, N, sector); o.kept_leaves_rho_unchanged[`N${N}`][sector] = N === 1 && sector === 'minus' ? 'same operators as plus at N = 1' : cmp(ctx, v, N, 'kept', 'identity', b); } }
      const recs = {}; const sp = new Space('modes', 6, 0, 3);
      for (const sector of ['plus', 'minus']) { const b = getBasis(6, 3, sector);
        for (const [nm, f] of [['f=(0,0),(0,1),(1,0)', [0, 1, 2]], ['f=(0,0),(1,0),(2,0)', [0, 2, 4]]]) {
          const u = projVec(sp, new Map([[sp.modeIndex(f), ONE]]), sector); if (u.size === 0) { recs[`${nm}|${sector}`] = 'zero projection'; continue; }
          const sorted = f.slice().sort((a, c) => a - c); const k = b.reps.findIndex(rp => rp.f.join() === sorted.join()); const y = [[k, k, finv(b.reps[k].Nk)]];
          recs[`${nm}|${sector}`] = readerRecord(y, pushedBasis(A, T, v, sector), 8); } }
      for (const key of Object.keys(c12keep)) { const [fam, wA, sector, rA, vv, TT] = key.split('|'); if (rA !== A || vv !== v || TT !== T) continue; if (fam === 'E' && wA !== A) continue; recs[`C12 ${fam} ${sector} even`] = c12keep[key].re; recs[`C12 ${fam} ${sector} odd`] = c12keep[key].ro; }
      const names = Object.keys(recs).sort(); const real = names.filter(n => typeof recs[n] !== 'string');
      o.records = {}; for (const n of names) o.records[n] = typeof recs[n] === 'string' ? recs[n] : recJ(recs[n]);
      o.allRecordsEqual = real.every(n => matEq(recs[n], recs[real[0]])); o.recordsCompared = real.length;
      let distinct = []; for (const n of real) if (!distinct.some(d => matEq(d, recs[n]))) distinct.push(recs[n]); o.distinctRecords = distinct.length;
      out[v][T] = o; log('C13', v, T); } }
  return out;
}
// ---------------------------------------------------------------- D entries
function dEntries(turn, c12res) {
  const E = {}; const cell = CELLS.walk; const entryAt = (X, r, c) => numJ(X[r][c]);
  const unit = (N, f, g) => { const X = zeroMat(6 ** N); X[f][g] = ONE; return X; };
  const m = (s, p) => 2 * s + p;
  const spec = [['D1', 'perWalker', 'spin', m(0, 0), m(0, 1), m(0, 0), m(0, 1)], ['D2', 'perSite', 'siteDegenerate', m(0, 0), m(1, 0), m(0, 0), m(1, 0)], ['D3', 'perWalker', 'siteDegenerate', m(0, 0), m(1, 0), m(0, 0), m(1, 0)],
    ['D4', 'perWalker', 'walkOn', m(1, 0), m(2, 0), m(1, 0), m(1, 1)], ['D5', 'perWalker', 'walkAll', m(1, 0), m(2, 0), m(0, 0), m(0, 0)], ['D6', 'perSite', 'spin', m(0, 0), m(0, 1), m(0, 0), m(0, 1)],
    ['D7', 'perSite', 'walkOn', m(1, 0), m(2, 0), m(1, 0), m(1, 1)], ['D8', 'perSite', 'walkAll', m(1, 0), m(2, 0), m(0, 0), m(0, 0)]];
  for (const [key, v, A, fi, gi, r, c] of spec) { const ctx = ctxFor('walk', A, turn); const X = unit(1, fi, gi); E[key] = { placement: v, readOperator: A, input: `|${cell.label(fi)}><${cell.label(gi)}|`, entry: [cell.label(r), cell.label(c)], kept: entryAt(keptDense(ctx, v, 1, X), r, c), fresh: entryAt(freshDense(ctx, v, 1, X), r, c) }; }
  const sp = new Space('modes', 6, 0, 2); const row = (a, b) => sp.modeIndex([a, b]);
  const spec2 = [['D9', 'spin', row(m(0, 0), m(1, 0)), row(m(0, 1), m(1, 1))], ['D10', 'walkOn', row(m(0, 0), m(1, 0)), row(m(0, 0), m(1, 1))], ['D11', 'walkAll', row(m(0, 0), m(0, 0)), row(m(0, 0), m(0, 0))]];
  for (const [key, A, r, c] of spec2) { E[key] = {}; const ctx = ctxFor('walk', A, turn);
    for (const sector of ['plus', 'minus']) { const e = k => new Map([[k, ONE]]); const u = projVec(sp, e(sp.modeIndex([m(0, 0), m(1, 0)])), sector), w = projVec(sp, e(sp.modeIndex([m(0, 1), m(1, 1)])), sector); const rho = zeroMat(36); for (const [a, x] of u) for (const [b, y] of w) rho[a][b] = fadd(rho[a][b], fmul(x, fconj(y)));
      E[key][sector] = { placement: 'perSite', readOperator: A, entry: [ketLabel(cell, 2, r), ketLabel(cell, 2, c)], kept: entryAt(keptDense(ctx, 'perSite', 2, rho), r, c), loneCarried: entryAt(loneDense(ctx, 'perSite', 2, rho), r, c) }; } }
  E.D12 = {};
  for (const fam of ['E', 'Z', 'N']) for (const sector of ['plus', 'minus']) for (const v of ['perWalker', 'perSite']) for (const A of WALK_A) {
    if (fam === 'E' && A === 'walkOn') continue; const k = `${fam}|${fam === 'E' ? A : ''}|${sector}|${A}|${v}|${turn}`; const rec = c12res.keep[k]; if (!rec) continue;
    (E.D12[`${v}|${A}|family ${fam}|${sector}`] = {}); for (const par of ['even', 'odd']) { const R = par === 'even' ? rec.re : rec.ro; E.D12[`${v}|${A}|family ${fam}|${sector}`][par] = { 'rec[000,100]': numJ(R[0][4]), 'rec[000,111]': numJ(R[0][7]) }; } }
  return E;
}

// ---------------------------------------------------------------- main
function turnItems(turns) {
  const o = {};
  if (want('C5')) o.C5 = c5(turns);
  if (want('C6')) o.C6 = c6(turns);
  if (want('C7')) o.C7 = c7(turns);
  if (want('C8')) o.C8 = c8(turns);
  if (want('C9')) o.C9 = c9(turns);
  let r10 = null; if (want('C10') || want('C15')) { r10 = c10(turns); if (want('C10')) o.C10 = r10; }
  if (want('C15') && r10) o.C15 = c15(r10, turns);
  if (want('C11')) o.C11 = c11(turns);
  let r12 = null; if (want('C12') || want('C13') || want('D')) { r12 = c12(turns); if (want('C12')) o.C12 = r12.out; }
  if (want('C13') && r12) o.C13 = c13(turns, r12.keep);
  if (want('D') && r12) { o.D = {}; for (const T of turns) o.D[T] = dEntries(T, r12); }
  return o;
}
function main() {
  const out = { box: {}, entries: {}, extras: {} };
  out.extras.notes = {
    modeLabels: 'modes (site,spin); kets are comma-separated modes; per-walker reader bits are never part of a ket label (readers are traced); a reader record uses bit strings b0b1b2 with b0 first',
    numberFormat: 'every number is {re:[1,r2,r3,r6], im:[1,r2,r3,r6]}, each coordinate a rational string',
    searchOrder: 'the first failing input of C8/C10 is searched in lexicographic order of sorted-mode representatives f then g (the search order is not reversed by ORDER=reversed); all other loops are reversed',
    certification: 'status "equal" with pairsChecked = pairsTotal is exact for every input P|f><g|P (outputs read at the sorted-mode positions; all maps commute with relabelling, checked in C7); "undecided" means the deterministic operation budget stopped the search after pairsChecked of pairsTotal inputs',
    turns: Object.fromEntries(Object.entries(TURNS).map(([k, [c, s]]) => [k, { cos: numJ(c), sin: numJ(s) }])),
  };
  if (want('C1')) { const r = c1c2c3(); out.box.C1 = r.C1; out.box.C2 = r.C2; out.box.C3 = r.C3; }
  if (want('C4')) out.box.C4 = c4();
  const main3 = turnItems(['T1', 'T2', 'T0']);
  for (const [k, v] of Object.entries(main3)) { if (k === 'D') continue; out.box[k] = v; }
  if (main3.D) { for (const [k, v] of Object.entries(main3.D.T1)) out.entries[k] = v; out.extras.entriesT2 = main3.D.T2; }
  if (!ONLY || want('TX')) { const tx = turnItems(['TX']); out.extras.TX = {}; for (const [k, v] of Object.entries(tx)) { if (k === 'D') out.extras.entriesTX = v.TX; else out.extras.TX[k] = v; } }
  out.extras.selfCheck = { casesChecked: SC.cases, casesAgreeing: SC.agree, disagreements: SC.failures };
  process.stdout.write(JSON.stringify(out) + '\n');
}
main();
