// enumerate.mjs -- second instrument, written from the definitions alone.
// Exact arithmetic only: BigInt rationals inside the field Q(sqrt2, sqrt3, i).
// Run: node enumerate.mjs        (ORDER=reversed reverses every loop over occupants, modes, permutations)
const REV = process.env.ORDER === 'reversed';
const log = (...a) => process.stderr.write(a.join(' ') + '\n');
const rng = n => { const a = []; for (let i = 0; i < n; i++) a.push(i); if (REV) a.reverse(); return a; };
const arr = a => (REV ? a.slice().reverse() : a);

// ---------------------------------------------------------------- exact field
const babs = x => (x < 0n ? -x : x);
function gcd(a, b) { a = babs(a); b = babs(b); while (b) { const t = a % b; a = b; b = t; } return a; }
// basis index k: bit0 = sqrt2, bit1 = sqrt3, bit2 = i  (k=3 is sqrt6)
const MF = new Array(64);
for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) {
  let f = 1n; if (a & b & 1) f *= 2n; if (a & b & 2) f *= 3n; if (a & b & 4) f = -f; MF[a * 8 + b] = f;
}
class Fx { constructor(n, d, nz) { this.n = n; this.d = d; this.nz = nz; } }
const Z = new Fx([0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n], 1n, []);
function mk(n, d) {
  let g = d;
  for (let k = 0; k < 8; k++) if (n[k] !== 0n) { g = gcd(g, n[k]); if (g === 1n) break; }
  const nz = [];
  let any = false;
  for (let k = 0; k < 8; k++) if (n[k] !== 0n) { any = true; break; }
  if (!any) return Z;
  if (g !== 1n) { for (let k = 0; k < 8; k++) n[k] /= g; d /= g; }
  for (let k = 0; k < 8; k++) if (n[k] !== 0n) nz.push(k);
  return new Fx(n, d, nz);
}
function frat(p, q = 1n) { p = BigInt(p); q = BigInt(q); if (q < 0n) { p = -p; q = -q; } const n = [p, 0n, 0n, 0n, 0n, 0n, 0n, 0n]; return mk(n, q); }
function fbasis(k, p = 1n, q = 1n) { const n = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n]; n[k] = BigInt(p); return mk(n, BigInt(q)); }
const ONE = frat(1), IU = fbasis(4);
function fadd(x, y) {
  if (x === Z) return y; if (y === Z) return x;
  const n = new Array(8);
  if (x.d === y.d) { for (let k = 0; k < 8; k++) n[k] = x.n[k] + y.n[k]; return mk(n, x.d); }
  for (let k = 0; k < 8; k++) n[k] = x.n[k] * y.d + y.n[k] * x.d;
  return mk(n, x.d * y.d);
}
function fneg(x) { if (x === Z) return Z; return new Fx(x.n.map(v => -v), x.d, x.nz); }
function fsub(x, y) { return fadd(x, fneg(y)); }
function fmul(x, y) {
  if (x === Z || y === Z) return Z;
  const n = [0n, 0n, 0n, 0n, 0n, 0n, 0n, 0n];
  for (const a of x.nz) { const xa = x.n[a]; for (const b of y.nz) n[a ^ b] += MF[a * 8 + b] * xa * y.n[b]; }
  return mk(n, x.d * y.d);
}
function fconj(x) { if (x === Z) return Z; const n = x.n.slice(); for (let k = 4; k < 8; k++) n[k] = -n[k]; return new Fx(n, x.d, x.nz); }
function fpar(x, s) { if (x === Z) return Z; const n = x.n.slice(); for (let k = 0; k < 8; k++) { let c = k & s, p = 0; while (c) { p ^= c & 1; c >>= 1; } if (p) n[k] = -n[k]; } return new Fx(n, x.d, x.nz); }
function finv(x) {
  if (x === Z) throw new Error('inverse of zero');
  let prod = ONE;
  for (let s = 1; s < 8; s++) prod = fmul(prod, fpar(x, s));
  const nrm = fmul(prod, x);
  if (nrm.nz.length !== 1 || nrm.nz[0] !== 0) throw new Error('norm not rational');
  // inverse = prod / nrm  (nrm is a rational p/q)
  const q = frat(nrm.d, nrm.n[0]);
  return fmul(prod, q);
}
function fsc(x, p, q = 1n) { return fmul(x, frat(p, q)); }
const NAMES = ['', 'r2', 'r3', 'r6', 'i', 'i*r2', 'i*r3', 'i*r6'];
function fstr(x) {
  if (x === Z) return '0';
  const parts = [];
  for (const k of x.nz) {
    const g = gcd(x.n[k], x.d); const p = x.n[k] / g, q = x.d / g;
    const c = q === 1n ? `${p}` : `${p}/${q}`;
    parts.push(k === 0 ? c : `${c}*${NAMES[k]}`);
  }
  return parts.join(' + ');
}
const fisreal = x => x === Z || x.nz.every(k => k < 4);
function fequal(x, y) { return fsub(x, y) === Z; }

// ---------------------------------------------------------------- dense helpers
const zeroMat = (r, c = r) => { const m = new Array(r); for (let i = 0; i < r; i++) m[i] = new Array(c).fill(Z); return m; };
function matmul(A, B) {
  const n = A.length, m = B[0].length, k = B.length; const C = zeroMat(n, m);
  for (let i = 0; i < n; i++) for (let l = 0; l < k; l++) { const a = A[i][l]; if (a === Z) continue; for (let j = 0; j < m; j++) { const b = B[l][j]; if (b !== Z) C[i][j] = fadd(C[i][j], fmul(a, b)); } }
  return C;
}
const dagger = A => { const n = A.length, m = A[0].length; const D = zeroMat(m, n); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) D[j][i] = fconj(A[i][j]); return D; };
function madd(A, B) { const C = zeroMat(A.length, A[0].length); for (let i = 0; i < A.length; i++) for (let j = 0; j < A[0].length; j++) C[i][j] = fadd(A[i][j], B[i][j]); return C; }
function hs2(X, Y) { // sum |x-y|^2
  let s = Z;
  for (let i = 0; i < X.length; i++) for (let j = 0; j < X[0].length; j++) { const d = fsub(X[i][j], Y[i][j]); if (d !== Z) s = fadd(s, fmul(d, fconj(d))); }
  return s;
}
function mtrace(X) { let s = Z; for (let i = 0; i < X.length; i++) s = fadd(s, X[i][i]); return s; }
function ptrace(rho, n, axis) { // rho on 6^n, trace out occupant `axis`, others keep order
  const dim = rho.length, stride = 6 ** (n - 1 - axis), nd = dim / 6;
  const red = i => { const hi = Math.floor(i / (stride * 6)), lo = i % stride; return hi * stride + lo; };
  const out = zeroMat(nd);
  for (let r = 0; r < dim; r++) {
    const x = Math.floor(r / stride) % 6;
    for (let c = 0; c < dim; c++) { if (Math.floor(c / stride) % 6 !== x) continue; const v = rho[r][c]; if (v !== Z) { const rr = red(r), cc = red(c); out[rr][cc] = fadd(out[rr][cc], v); } }
  }
  return out;
}

// ---------------------------------------------------------------- the walk and its read operators
const NM = 6;                              // modes (site, spin): m = 2*site + spin
const siteOf = m => m >> 1, spinOf = m => m & 1;
const trv = m => { const s = siteOf(m), sp = spinOf(m); return 2 * (sp === 0 ? (s + 1) % 3 : (s + 2) % 3) + sp; };
const a3 = fbasis(2, 1, 3);               // 1/sqrt3
const b6 = fbasis(3, 1, 3);                // sqrt(2/3)
function matA(kind) {
  const A = zeroMat(NM);
  const block = s => { A[2 * s][2 * s] = a3; A[2 * s][2 * s + 1] = b6; A[2 * s + 1][2 * s] = b6; A[2 * s + 1][2 * s + 1] = fneg(a3); };
  if (kind === 'spin') { for (let s = 0; s < 3; s++) { A[2 * s][2 * s] = frat(1); A[2 * s + 1][2 * s + 1] = frat(-1); } }
  else if (kind === 'walkOn') block(0);
  else if (kind === 'walkAll') { for (let s = 0; s < 3; s++) block(s); }
  else if (kind === 'siteDegenerate') { for (let m = 0; m < NM; m++) A[m][m] = frat(siteOf(m) === 0 ? 1 : -1); }
  return A;
}
const AKINDS = ['spin', 'walkOn', 'walkAll', 'siteDegenerate'];

class Ctx {
  constructor(kind, cosv, sinv) {
    this.kind = kind; this.A = matA(kind); this.A2 = matmul(this.A, this.A);
    this.c = cosv; this.s = sinv;
    for (let i = 0; i < NM; i++) for (let j = 0; j < NM; j++) if (this.A[i][j] !== Z && siteOf(i) !== siteOf(j)) throw new Error('A couples sites');
    const omc = fsub(ONE, cosv), mis = fneg(fmul(IU, sinv));
    this.D = []; this.O = [];
    for (let m = 0; m < NM; m++) {
      const d = [], o = [];
      for (let m2 = 0; m2 < NM; m2++) {
        let cd = fneg(fmul(omc, this.A2[m2][m])); if (m2 === m) cd = fadd(cd, ONE);
        if (cd !== Z) d.push([m2, cd]);
        const co = fmul(mis, this.A[m2][m]); if (co !== Z) o.push([m2, co]);
      }
      this.D.push(d); this.O.push(o);
    }
    this.sysCache = new Map(); this.krausCache = new Map();
  }
  sys(variant, N) { const k = variant + N; if (!this.sysCache.has(k)) this.sysCache.set(k, new Sys(this, variant, N)); return this.sysCache.get(k); }
}

// Systems: 'perWalker' (every occupant carries a bit) and 'perSite' (three shared site readers).
class Sys {
  constructor(ctx, variant, N) {
    this.ctx = ctx; this.v = variant; this.N = N;
    this.PW = variant === 'perWalker';
    this.nmode = 6 ** N;
    this.nb = this.PW ? 2 ** N : 8;                   // number of reader records
    this.dim = this.PW ? 12 ** N : this.nmode * 8;
    this.p = []; for (let i = 0; i < N; i++) this.p.push((this.PW ? 12 : 6) ** (N - 1 - i));
    this.occ = []; for (let i = 0; i < N; i++) this.occ.push(i);
    this.tr = new Array(this.dim);
    for (let idx = 0; idx < this.dim; idx++) this.tr[idx] = this.travelIdx(idx);
  }
  digits(idx) { // [modes[], code]
    const N = this.N; const modes = [];
    if (this.PW) { let code = 0; for (let i = 0; i < N; i++) { const d = Math.floor(idx / this.p[i]) % 12; modes.push(d >> 1); code = code * 2 + (d & 1); } return [modes, code]; }
    const mi = Math.floor(idx / 8), code = idx % 8;
    for (let i = 0; i < N; i++) modes.push(Math.floor(mi / this.p[i]) % 6);
    return [modes, code];
  }
  build(modes, code) {
    const N = this.N;
    if (this.PW) { let idx = 0; for (let i = 0; i < N; i++) { const b = (code >> (N - 1 - i)) & 1; idx += (modes[i] * 2 + b) * this.p[i]; } return idx; }
    let mi = 0; for (let i = 0; i < N; i++) mi += modes[i] * this.p[i]; return mi * 8 + code;
  }
  modeIndex(modes) { let mi = 0; for (let i = 0; i < this.N; i++) mi += modes[i] * 6 ** (this.N - 1 - i); return mi; }
  modesOf(mi) { const r = []; for (let i = 0; i < this.N; i++) r.push(Math.floor(mi / 6 ** (this.N - 1 - i)) % 6); return r; }
  travelIdx(idx) { const [modes, code] = this.digits(idx); return this.build(modes.map(trv), code); }
  embed(mi) { return this.build(this.modesOf(mi), 0); }
  read(cur, i) { // read of occupant i
    const { D, O } = this.ctx; const out = new Array(this.dim).fill(null);
    const add = (idx, val) => { const o = out[idx]; if (o === null) out[idx] = val; else { const s = fadd(o, val); out[idx] = s === Z ? null : s; } };
    for (const idx of rng(this.dim)) {
      const x = cur[idx]; if (x === null) continue;
      if (this.PW) {
        const pi = this.p[i]; const dg = Math.floor(idx / pi) % 12, m = dg >> 1, b = dg & 1, base = idx - dg * pi;
        for (const [m2, co] of D[m]) add(base + (m2 * 2 + b) * pi, fmul(co, x));
        for (const [m2, co] of O[m]) add(base + (m2 * 2 + (1 - b)) * pi, fmul(co, x));
      } else {
        const mi = Math.floor(idx / 8), r = idx % 8, pi = this.p[i]; const m = Math.floor(mi / pi) % 6; const base = mi - m * pi;
        const mask = 1 << (2 - siteOf(m));
        for (const [m2, co] of D[m]) add((base + m2 * pi) * 8 + r, fmul(co, x));
        for (const [m2, co] of O[m]) add((base + m2 * pi) * 8 + (r ^ mask), fmul(co, x));
      }
    }
    return out;
  }
  frame(v) {
    const w = new Array(this.dim).fill(null);
    for (const idx of rng(this.dim)) if (v[idx] !== null) w[this.tr[idx]] = v[idx];
    let cur = w;
    const order = REV ? [...this.occ].reverse() : this.occ;
    for (const i of order) cur = this.read(cur, i);
    return cur;
  }
  // push mode-space vectors (length nmode, null for zero) through `nf` frames from readers 0; return per-record vectors
  push(vecs, nf) {
    const res = [];
    for (let b = 0; b < this.nb; b++) res.push([]);
    for (const vec of vecs) {
      let cur = new Array(this.dim).fill(null);
      for (let mi = 0; mi < this.nmode; mi++) if (vec[mi] !== null) cur[this.embed(mi)] = vec[mi];
      for (let f = 0; f < nf; f++) cur = this.frame(cur);
      const outs = []; for (let b = 0; b < this.nb; b++) outs.push(new Array(this.nmode).fill(null));
      for (let idx = 0; idx < this.dim; idx++) if (cur[idx] !== null) { const [modes, code] = this.digits(idx); outs[code][this.modeIndex(modes)] = cur[idx]; }
      for (let b = 0; b < this.nb; b++) res[b].push(outs[b]);
    }
    return res;
  }
  // Kraus matrices (dense nmode x nmode), one per reader record
  kraus(nf) {
    const key = this.v + this.N + ':' + nf; const ctx = this.ctx;
    if (ctx.krausCache.has(key)) return ctx.krausCache.get(key);
    const vecs = []; for (const j of rng(this.nmode)) { const e = new Array(this.nmode).fill(null); e[j] = ONE; vecs.push([j, e]); }
    const res = this.push(vecs.map(x => x[1]), nf);
    const Ks = []; for (let b = 0; b < this.nb; b++) Ks.push(zeroMat(this.nmode));
    vecs.forEach(([j], t) => { for (let b = 0; b < this.nb; b++) for (let m = 0; m < this.nmode; m++) { const x = res[b][t][m]; if (x !== null) Ks[b][m][j] = x; } });
    ctx.krausCache.set(key, Ks); return Ks;
  }
}
function sparseCols(K) { const cols = []; for (let j = 0; j < K[0].length; j++) { const c = []; for (let i = 0; i < K.length; i++) if (K[i][j] !== Z) c.push([i, K[i][j]]); cols.push(c); } return cols; }

// apply sum_K K rho K^dagger where K is sparse (columns), dense rho
function applySparseKraus(rho, Ks) {
  const dim = rho.length; const out = zeroMat(dim);
  for (const K of Ks) {
    const cols = sparseCols(K); if (cols.every(c => c.length === 0)) continue;
    const T = zeroMat(dim);
    for (let j = 0; j < dim; j++) { const row = rho[j]; for (const [i, v] of cols[j]) { const tr = T[i]; for (let c = 0; c < dim; c++) { const x = row[c]; if (x !== Z) tr[c] = fadd(tr[c], fmul(v, x)); } } }
    for (let j = 0; j < dim; j++) for (const [i, v] of cols[j]) { const cv = fconj(v); for (let r = 0; r < dim; r++) { const x = T[r][j]; if (x !== Z) out[r][i] = fadd(out[r][i], fmul(x, cv)); } }
  }
  return out;
}
// staged single-occupant Kraus application on axis `axis` of a 6^n space
function stage(rho, n, axis, Ks) {
  const dim = 6 ** n, stride = 6 ** (n - 1 - axis); const out = zeroMat(dim);
  for (const K of Ks) {
    const cols = sparseCols(K); const colsC = cols.map(c => c.map(([i, v]) => [i, fconj(v)]));
    const T = zeroMat(dim);
    for (let r = 0; r < dim; r++) {
      const x = Math.floor(r / stride) % 6, base = r - x * stride, row = rho[r];
      for (const [x2, v] of cols[x]) { const tr = T[base + x2 * stride]; for (let c = 0; c < dim; c++) { const e = row[c]; if (e !== Z) tr[c] = fadd(tr[c], fmul(v, e)); } }
    }
    for (let r = 0; r < dim; r++) {
      const row = T[r], orow = out[r];
      for (let c = 0; c < dim; c++) { const e = row[c]; if (e === Z) continue; const y = Math.floor(c / stride) % 6, base = c - y * stride; for (const [y2, v] of colsC[y]) { const cc = base + y2 * stride; orow[cc] = fadd(orow[cc], fmul(e, v)); } }
    }
  }
  return out;
}
function loneProduct(rho, n, Ks1) { let cur = rho; for (let ax = 0; ax < n; ax++) cur = stage(cur, n, ax, Ks1); return cur; }
// contract the first axis of a 6^n matrix with M (tr(M rho) over that axis): out[a][a'] = sum_{x,y} M[y][x] rho[x a][y a']
function contractFirst(rho, M) {
  const dim = rho.length, nd = dim / 6; const out = zeroMat(nd);
  for (let x = 0; x < 6; x++) for (let y = 0; y < 6; y++) { const m = M[y][x]; if (m === Z) continue; for (let a = 0; a < nd; a++) for (let b = 0; b < nd; b++) { const e = rho[x * nd + a][y * nd + b]; if (e !== Z) out[a][b] = fadd(out[a][b], fmul(m, e)); } }
  return out;
}
function loneRecord(rho, Ks1) { // returns Map from (r0,r1,r2) -> probability, r_i is Kraus index of occupant i
  const nk = Ks1.length; const M = Ks1.map(K => matmul(dagger(K), K)); const res = [];
  for (let r0 = 0; r0 < nk; r0++) { const R0 = contractFirst(rho, M[r0]);
    for (let r1 = 0; r1 < nk; r1++) { const R1 = contractFirst(R0, M[r1]);
      for (let r2 = 0; r2 < nk; r2++) res.push([[r0, r1, r2], mtrace(contractFirst(R1, M[r2]))]); } }
  return res;
}

// ---------------------------------------------------------------- permutations, projectors, ranks
function permsOf(n) { if (n === 0) return [[]]; const out = []; for (const p of permsOf(n - 1)) for (let i = 0; i <= p.length; i++) { const q = p.slice(); q.splice(i, 0, n - 1); out.push(q); } return out; }
const psign = p => { let s = 1; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) s = -s; return s; };
function youngGroup(blocks) { // list of {perm, sign} for the product of symmetric groups on the blocks of labels
  let cur = [{ perm: [], sign: 1 }]; let off = 0;
  for (const b of blocks) {
    const ps = permsOf(b); const nx = [];
    for (const c of cur) for (const p of ps) nx.push({ perm: c.perm.concat(p.map(x => x + off)), sign: c.sign * psign(p) });
    cur = nx; off += b;
  }
  return cur;
}
function mulmod(a, b, p) { return (a * b) % p; }
function powmod(a, e, p) { let r = 1n, b = BigInt(a), m = BigInt(p), x = BigInt(e); while (x > 0n) { if (x & 1n) r = r * b % m; b = b * b % m; x >>= 1n; } return Number(r); }
function rankModP(cols, p) {
  const piv = new Map(); let rank = 0;
  for (const col of arr(cols)) {
    const v = new Map();
    for (const [r, c] of col) { const x = ((c % p) + p) % p; if (x) v.set(r, x); }
    while (v.size) {
      let lead = REV ? -1 : Infinity;
      for (const k of v.keys()) { if (REV ? k > lead : k < lead) lead = k; }
      const pv = piv.get(lead);
      if (!pv) { const inv = powmod(v.get(lead), p - 2, p); for (const [k, x] of v) v.set(k, mulmod(x, inv, p)); piv.set(lead, v); rank++; break; }
      const f = v.get(lead);
      for (const [k, x] of pv) { const nv = (((v.get(k) || 0) - mulmod(f, x, p)) % p + p) % p; if (nv) v.set(k, nv); else v.delete(k); }
    }
  }
  return rank;
}
function projectorStats(K, N, blocks, signed) {
  const G = youngGroup(blocks); const dim = K ** N; const g = G.length;
  const cols = new Array(dim); let tr = 0;
  const pw = []; for (let i = 0; i < N; i++) pw.push(K ** (N - 1 - i));
  for (const f of rng(dim)) {
    const d = []; for (let i = 0; i < N; i++) d.push(Math.floor(f / pw[i]) % K);
    const col = new Map();
    for (const { perm, sign } of arr(G)) {
      const gg = new Array(N); for (let j = 0; j < N; j++) gg[perm[j]] = d[j];   // g(pi(j)) = f(j), i.e. f o pi^-1
      let row = 0; for (let i = 0; i < N; i++) row += gg[i] * pw[i];
      col.set(row, (col.get(row) || 0) + (signed ? sign : 1));
    }
    for (const [r, c] of col) if (c === 0) col.delete(r);
    cols[f] = col; tr += col.get(f) || 0;
  }
  // idempotence of M/g : M*M = g*M
  let idem = true;
  for (let c = 0; c < dim && idem; c++) {
    const acc = new Map();
    for (const [r, v] of cols[c]) for (const [r2, w] of cols[r]) acc.set(r2, (acc.get(r2) || 0) + v * w);
    for (const [r, v] of acc) if (v !== g * (cols[c].get(r) || 0)) { idem = false; break; }
    if (idem) for (const [r, v] of cols[c]) if (!acc.has(r) && v !== 0) { idem = false; break; }
  }
  const rank = tr / g;
  const list = []; for (let c = 0; c < dim; c++) list.push(Array.from(cols[c]));
  return { dim, groupOrder: g, trace: tr, rank, integralRank: Number.isInteger(rank), idempotent: idem, rankModP1000003: rankModP(list, 1000003), rankModP67108859: rankModP(list, 67108859) };
}
const binom = (n, k) => { if (k < 0 || k > n) return 0; let r = 1n; for (let i = 1; i <= k; i++) r = r * BigInt(n - k + i) / BigInt(i); return Number(r); };
function partitions(n, mx = n) { if (n === 0) return [[]]; const out = []; for (let k = Math.min(n, mx); k >= 1; k--) for (const r of partitions(n - k, k)) out.push([k, ...r]); return out; }

function rankSection() {
  const res = [];
  for (let N = 1; N <= 4; N++) for (const blocks of partitions(N)) {
    const W = blocks.length; const entry = { occupants: N, wordBlocks: blocks };
    const plus = projectorStats(12, N, blocks, false), minus = projectorStats(12, N, blocks, false);
    entry.labelledWithReaderBit = { dimension: 12 ** N, plus, minus };
    const plus6 = projectorStats(6, N, blocks, false), minus6 = projectorStats(6, N, blocks, false);
    entry.labelledModesOnly = { dimension: 6 ** N, plus: plus6, minus: minus6 };
    entry.readingB = { wordsInSupport: W, modes: 6 * W, dimension: binom(6 * W, N) * 2 ** N };
    entry.checks = {
      plusRankIsSymmetricPowers: blocks.reduce((a, b) => a * binom(12 + b - 1, b), 1) === plus.rank,
      minusRankIsExteriorPowers: blocks.reduce((a, b) => a * binom(12, b), 1) === minus.rank,
    };
    log('rank section', N, blocks.join(','));
    res.push(entry);
  }
  return res;
}

// ---------------------------------------------------------------- states in sectors on 6^3 modes
const N3 = 3, DIM3 = 216;
const permIdx = (() => { const out = []; for (const p of permsOf(3)) { const t = new Array(DIM3); for (let f = 0; f < DIM3; f++) { const d = [Math.floor(f / 36) % 6, Math.floor(f / 6) % 6, f % 6]; const g = new Array(3); for (let j = 0; j < 3; j++) g[p[j]] = d[j]; t[f] = g[0] * 36 + g[1] * 6 + g[2]; } out.push({ t, sign: psign(p) }); } return out; })();
function sectorProject(u, sector) { // P u, u a length-216 vector (null for zero)
  const out = new Array(DIM3).fill(null);
  for (const { t, sign } of arr(permIdx)) for (let f = 0; f < DIM3; f++) { const x = u[f]; if (x === null) continue; const val = (sector === 'minus' && sign < 0) ? fneg(x) : x; const o = out[t[f]]; if (o === null) out[t[f]] = val; else { const s = fadd(o, val); out[t[f]] = s === Z ? null : s; } }
  for (let f = 0; f < DIM3; f++) if (out[f] !== null) out[f] = fsc(out[f], 1, 6);
  return out;
}
function vadd(a, b) { const o = a.slice(); for (let i = 0; i < b.length; i++) if (b[i] !== null) { if (o[i] === null) o[i] = b[i]; else { const s = fadd(o[i], b[i]); o[i] = s === Z ? null : s; } } return o; }
function vdot(a, b) { let s = Z; for (let i = 0; i < a.length; i++) if (a[i] !== null && b[i] !== null) s = fadd(s, fmul(fconj(a[i]), b[i])); return s; }
function vscale(a, c) { return a.map(x => (x === null ? null : (fmul(x, c) === Z ? null : fmul(x, c)))); }
function stateFromVectors(cand, expectedRank) {
  // cand: list of vectors spanning the range of a projector Q (columns of Q).  Pick independent ones, form C = G^-1 / rank.
  const basis = []; const chosen = [];
  for (const v of cand) {
    if (chosen.length === expectedRank) break;
    let w = v.slice();
    for (const { p, row } of basis) { if (w[p] === null) continue; const f = w[p], g = row[p]; w = w.map((x, i) => { const a = x === null ? Z : fmul(g, x), bb = row[i] === null ? Z : fmul(f, row[i]); const d = fsub(a, bb); return d === Z ? null : d; }); }
    let p = -1; for (let i = 0; i < w.length; i++) if (w[i] !== null) { p = i; break; }
    if (p < 0) continue;
    basis.push({ p, row: w }); chosen.push(v);
  }
  const r = chosen.length;
  const G = zeroMat(r); for (let i = 0; i < r; i++) for (let j = 0; j < r; j++) G[i][j] = vdot(chosen[i], chosen[j]);
  // Gauss-Jordan inverse
  const M = G.map((row, i) => row.concat(Array.from({ length: r }, (_, j) => (i === j ? ONE : Z))));
  for (let c = 0; c < r; c++) {
    let pr = -1; for (let i = c; i < r; i++) if (M[i][c] !== Z) { pr = i; break; }
    if (pr < 0) throw new Error('singular Gram');
    [M[c], M[pr]] = [M[pr], M[c]];
    const iv = finv(M[c][c]); M[c] = M[c].map(x => fmul(x, iv));
    for (let i = 0; i < r; i++) if (i !== c && M[i][c] !== Z) { const f = M[i][c]; M[i] = M[i].map((x, j) => fsub(x, fmul(f, M[c][j]))); }
  }
  const C = zeroMat(r); for (let i = 0; i < r; i++) for (let j = 0; j < r; j++) C[i][j] = fsc(M[i][r + j], 1, r);
  return { V: chosen, C, r };
}
function denseRho(V, C) {
  const r = V.length; const rho = zeroMat(DIM3);
  const T = []; // T[k] = sum_j V[j] C[j][k]
  for (let k = 0; k < r; k++) { let t = new Array(DIM3).fill(null); for (let j = 0; j < r; j++) if (C[j][k] !== Z) t = vadd(t, vscale(V[j], C[j][k])); T.push(t); }
  for (let k = 0; k < r; k++) for (let m = 0; m < DIM3; m++) { const a = T[k][m]; if (a === null) continue; for (let m2 = 0; m2 < DIM3; m2++) { const b = V[k][m2]; if (b !== null) rho[m][m2] = fadd(rho[m][m2], fmul(a, fconj(b))); } }
  return rho;
}
function patternState(ctx, sector, signs) { // signs: array of three +1/-1 (a multiset pattern of eigenvalues)
  const E = [[], []];  // E[0] = E_+, E[1] = E_-  as sparse columns
  for (let t = 0; t < 2; t++) { const sg = t === 0 ? 1 : -1; for (let m = 0; m < NM; m++) { const col = []; for (let m2 = 0; m2 < NM; m2++) { let v = fsc(ctx.A[m2][m], sg); if (m2 === m) v = fadd(v, ONE); v = fsc(v, 1, 2); if (v !== Z) col.push([m2, v]); } E[t].push(col); } }
  const seen = new Set(); const orderings = [];
  for (const p of permsOf(3)) { const o = p.map(i => signs[i]); const key = o.join(','); if (!seen.has(key)) { seen.add(key); orderings.push(o); } }
  const cand = []; let trace = Z;
  for (let f = 0; f < DIM3; f++) {
    const d = [Math.floor(f / 36) % 6, Math.floor(f / 6) % 6, f % 6];
    let u = new Array(DIM3).fill(null);
    for (const o of orderings) {
      for (const [a, va] of E[o[0] > 0 ? 0 : 1][d[0]]) for (const [b, vb] of E[o[1] > 0 ? 0 : 1][d[1]]) for (const [c, vc] of E[o[2] > 0 ? 0 : 1][d[2]]) { const idx = a * 36 + b * 6 + c; const val = fmul(fmul(va, vb), vc); const x = u[idx]; if (x === null) u[idx] = val; else { const s = fadd(x, val); u[idx] = s === Z ? null : s; } }
    }
    const q = sectorProject(u, sector);
    if (q[f] !== null) trace = fadd(trace, q[f]);
    if (q.some(x => x !== null)) cand.push(q);
  }
  if (trace === Z) return { empty: true, orderings: orderings.length };
  if (!(trace.nz.length === 1 && trace.nz[0] === 0 && trace.d === 1n)) throw new Error('rank not integral ' + fstr(trace));
  const rank = Number(trace.n[0]);
  const st = stateFromVectors(cand, rank);
  return { empty: false, orderings: orderings.length, rank, ...st, selected: st.r === rank };
}
function seedState(sector, f) {
  const e = new Array(DIM3).fill(null); e[f] = ONE; const psi = sectorProject(e, sector);
  const nrm = vdot(psi, psi); return { empty: false, rank: 1, V: [psi], C: [[finv(nrm)]], r: 1, selected: true };
}

// ---------------------------------------------------------------- analysis of a state on 3 occupants
const hashStr = s => { let h = 0xcbf29ce484222325n; for (let i = 0; i < s.length; i++) { h ^= BigInt(s.charCodeAt(i)); h = (h * 0x100000001b3n) & 0xffffffffffffffffn; } return h.toString(16); };
const FRESH3 = true;
function analyze(ctx, st, tag) {
  const { V, C } = st; const res = {};
  const rho = denseRho(V, C);
  res.traceOfState = fstr(mtrace(rho));
  const lone = {};
  for (const variant of ['perWalker', 'perSite']) {
    const out = {}; const sys = ctx.sys(variant, 3);
    const W = sys.push(V, 3);                       // W[b][j]: vector of mode amplitudes
    const T = W.map(Wb => { const t = []; for (let k = 0; k < V.length; k++) { let u = new Array(DIM3).fill(null); for (let j = 0; j < V.length; j++) if (C[j][k] !== Z) u = vadd(u, vscale(Wb[j], C[j][k])); t.push(u); } return t; });
    const X = zeroMat(DIM3);
    for (let b = 0; b < sys.nb; b++) for (let k = 0; k < V.length; k++) { const u = T[b][k], w = W[b][k]; for (let m = 0; m < DIM3; m++) { const a = u[m]; if (a === null) continue; for (let m2 = 0; m2 < DIM3; m2++) { const bb = w[m2]; if (bb !== null) X[m][m2] = fadd(X[m][m2], fmul(a, fconj(bb))); } } }
    out.outputTrace = fstr(mtrace(X));
    // reader record (readers kept, modes summed out)
    const RR = zeroMat(sys.nb);
    for (let b = 0; b < sys.nb; b++) for (let b2 = 0; b2 < sys.nb; b2++) { let s = Z; for (let k = 0; k < V.length; k++) { const u = T[b][k], w = W[b2][k]; for (let m = 0; m < DIM3; m++) if (u[m] !== null && w[m] !== null) s = fadd(s, fmul(u[m], fconj(w[m]))); } RR[b][b2] = s; }
    out.readerRecordDiagonal = RR.map((row, b) => fstr(row[b]));
    let off = Z; for (let b = 0; b < sys.nb; b++) for (let b2 = 0; b2 < sys.nb; b2++) if (b !== b2) off = fadd(off, fmul(RR[b][b2], fconj(RR[b][b2])));
    out.readerRecordOffDiagonalHS2 = fstr(off);
    out.readerRecordFullHash = hashStr(RR.map(r => r.map(fstr).join(';')).join('|'));
    out.readerRecordHermitian = RR.every((row, b) => row.every((x, b2) => fequal(x, fconj(RR[b2][b]))));
    // lone-walker product
    const sys1 = ctx.sys(variant, 1); const K1 = sys1.kraus(3);
    const L = loneProduct(rho, 3, K1);
    out.hsDistance2_actualBeat_vs_loneWalkerProduct = fstr(hs2(X, L));
    // lone reader record, folded onto the shared record (per site: xor of the occupants' copies of each site reader; per walker: the bits)
    const rec = loneRecord(rho, K1); const dist = new Array(8).fill(Z);
    for (const [[r0, r1, r2], p] of rec) { const code = variant === 'perWalker' ? (r0 * 4 + r1 * 2 + r2) : (r0 ^ r1 ^ r2); dist[code] = fadd(dist[code], p); }
    out.loneWalkerReaderRecordDiagonal = dist.map(fstr);
    out.readerRecordDiagonal_equals_loneWalker = dist.every((d, b) => fequal(d, RR[b][b]));
    // pair marginals
    out.pairMarginal = [];
    const sys2 = ctx.sys(variant, 2); const K2 = sys2.kraus(3);
    for (let t = 0; t < 3; t++) {
      const rp = ptrace(rho, 3, t); const Y1 = ptrace(X, 3, t);
      let Y2 = zeroMat(36); for (const K of K2) Y2 = madd(Y2, matmul(matmul(K, rp), dagger(K)));
      out.pairMarginal.push({ occupantSummedOut: t, hsDistance2_marginalAfterBeat_vs_beatOfMarginal: fstr(hs2(Y1, Y2)), beatOfMarginalTrace: fstr(mtrace(Y2)) });
    }
    // fresh channel
    if (FRESH3) {
      const F = sys.kraus(1); let cur = rho; for (let f = 0; f < 3; f++) cur = applySparseKraus(cur, F);
      out.freshChannelTrace = fstr(mtrace(cur));
      out.hsDistance2_freshChannel_vs_R = fstr(hs2(cur, X));
      const F1 = sys1.kraus(1); let cl = rho; for (let f = 0; f < 3; f++) cl = loneProduct(cl, 3, F1);
      out.hsDistance2_freshChannel_vs_loneFresh = fstr(hs2(cur, cl));
    }
    res[variant] = out; lone[variant] = X;
    log('  ', tag, variant, 'done');
  }
  // the two variants against each other
  res.hsDistance2_perWalkerOutput_vs_perSiteOutput = fstr(hs2(lone.perWalker, lone.perSite));
  // symmetric-sector output stays in sector?  (output is checked against projector)
  return res;
}

// ---------------------------------------------------------------- single-walker tables and checks
function singleWalker(ctx) {
  const out = {};
  const A = ctx.A; const A2 = ctx.A2;
  out.A_squared_is_identity = A2.every((row, i) => row.every((x, j) => fequal(x, i === j ? ONE : Z)));
  out.A_squared_is_projector = fequal(fsub(matmul(A2, A2)[0][0], A2[0][0]), Z) && matmul(A2, A2).every((row, i) => row.every((x, j) => fequal(x, A2[i][j])));
  out.A_symmetric = A.every((row, i) => row.every((x, j) => fequal(x, A[j][i])));
  const spec = new Set(); // eigenvalue check for two-valued: A^2 = I
  out.twoValued = out.A_squared_is_identity;
  for (const variant of ['perWalker', 'perSite']) {
    const o = {}; const sys = ctx.sys(variant, 1);
    // unitarity of the single read acting on (mode, readers)
    let unitary = true;
    const cols = [];
    for (let idx = 0; idx < sys.dim; idx++) { const v = new Array(sys.dim).fill(null); v[idx] = ONE; cols.push(sys.read(v, 0)); }
    for (let i = 0; i < sys.dim; i++) for (let j = 0; j < sys.dim; j++) { let s = Z; for (let m = 0; m < sys.dim; m++) if (cols[i][m] !== null && cols[j][m] !== null) s = fadd(s, fmul(fconj(cols[i][m]), cols[j][m])); if (!fequal(s, i === j ? ONE : Z)) unitary = false; }
    o.readIsUnitary = unitary;
    for (const [nm, nf] of [['beat', 3], ['frame', 1]]) {
      const K = sys.kraus(nf);
      const prob = []; // P(record | start mode)
      for (let m = 0; m < NM; m++) { const row = []; for (let b = 0; b < sys.nb; b++) { let s = Z; for (let m2 = 0; m2 < NM; m2++) if (K[b][m2][m] !== Z) s = fadd(s, fmul(K[b][m2][m], fconj(K[b][m2][m]))); row.push(fstr(s)); } prob.push(row); }
      let sumKK = zeroMat(NM); for (const Kb of K) sumKK = madd(sumKK, matmul(dagger(Kb), Kb));
      o[nm] = { krausCount: sys.nb, tracePreserving: sumKK.every((row, i) => row.every((x, j) => fequal(x, i === j ? ONE : Z))), probabilityOfRecordGivenStartMode: prob };
      if (nm === 'beat') {
        let st = zeroMat(NM); for (const Kb of K) st = madd(st, matmul(dagger(Kb), Kb));
        // channel on the lone walker: image of each mode projector (diagonal of output) as a column-stochastic map
        const T = []; for (let m = 0; m < NM; m++) { const row = []; for (let m2 = 0; m2 < NM; m2++) { let s = Z; for (const Kb of K) if (Kb[m2][m] !== Z) s = fadd(s, fmul(Kb[m2][m], fconj(Kb[m2][m]))); row.push(fstr(s)); } T.push(row); }
        o.beat.modeToModeProbability = T;
      }
    }
    out[variant] = o;
  }
  return out;
}

// ---------------------------------------------------------------- main
function main() {
  const out = {};
  out.instrument = 'second instrument: exact arithmetic in Q(sqrt2, sqrt3, i) with BigInt rationals';
  out.settings = {
    modeIndex: 'mode = 2*site + spin, three sites in a ring, two spins, one word',
    travel: 'spin 0 moves site -> site+1, spin 1 moves site -> site-1 (mod 3), every frame, before the read',
    frameIs: 'travel then read; beat is three frames; per-site occupant reads the reader of the site it stands at after the travel',
    readOperator: '1 - (1 - cos t) A^2 (x) 1 - i sin t A (x) sigma_x',
    thetas: [{ name: 'cos 3/5, sin 4/5', cos: '3/5', sin: '4/5' }, { name: 'theta = pi/2', cos: '0', sin: '1' }],
    A: 'spin: diag(+1,-1); walkOn: 2x2 [[1/r3, r(2/3)],[r(2/3), -1/r3]] at site 0 only; walkAll: same at every site; siteDegenerate: diag(+1 at site 0, -1 at sites 1,2)',
    parityWitnessPatterns: 'multisets of three eigenvalues; even = {+++},{+--}; odd = {++-},{---}; uniform mixture over the non-empty ones, each the normalized sector projection of the sum of the eigenprojector products over its distinct orderings',
    seedState: 'normalized sector projection of the basis function with modes (0,5,2) i.e. (site0,spin0),(site2,spin1),(site1,spin0); the first two land on site 1 after one travel'
  };
  log('ranks');
  out.ranks = rankSection();
  const thetas = [[frat(3, 5), frat(4, 5), 'cos3/5 sin4/5'], [frat(0), frat(1), 'theta=pi/2']];
  out.singleWalker = {};
  for (const [c, s, nm] of thetas) { out.singleWalker[nm] = {}; for (const k of AKINDS) { log('single', nm, k); out.singleWalker[nm][k] = singleWalker(new Ctx(k, c, s)); } }
  out.threeOccupants = {};
  const [c0, s0, nm0] = thetas[0];
  for (const k of AKINDS) {
    const ctx = new Ctx(k, c0, s0); const o = {}; log('three occupants', k);
    const two = ctx.A2.every((row, i) => row.every((x, j) => fequal(x, i === j ? ONE : Z)));
    o.twoValued = two; o.states = {};
    for (const sector of ['plus', 'minus']) {
      if (two) {
        const pats = { even: [[1, 1, 1], [1, -1, -1]], odd: [[1, 1, -1], [-1, -1, -1]] };
        for (const par of ['even', 'odd']) {
          const members = []; const info = [];
          for (const sg of pats[par]) { const ps = patternState(ctx, sector, sg); info.push({ pattern: sg.map(x => (x > 0 ? '+' : '-')).join(''), orderings: ps.orderings, empty: ps.empty, rank: ps.empty ? 0 : ps.rank, independentColumnsFound: ps.empty ? null : ps.selected }); if (!ps.empty) members.push(ps); }
          const name = `witness_${par}_${sector}`;
          if (members.length === 0) { o.states[name] = { patterns: info, empty: true }; continue; }
          // uniform mixture of the normalized pattern states
          const nm = members.length; const Vs = [], blocks = [];
          const Vall = [], Call = [];
          for (const m of members) { Vall.push(...m.V); }
          const R = Vall.length; const Cbig = zeroMat(R); let off = 0;
          for (const m of members) { for (let i = 0; i < m.r; i++) for (let j = 0; j < m.r; j++) Cbig[off + i][off + j] = fsc(m.C[i][j], 1, nm); off += m.r; }
          const st = { V: Vall, C: Cbig, r: R };
          o.states[name] = { patterns: info, rankOfMixtureSupport: R, memberCount: nm, analysis: analyze(ctx, st, name) };
        }
      }
      const seed = seedState(sector, 0 * 36 + 5 * 6 + 2);
      const name = `seed_${sector}`;
      o.states[name] = { analysis: analyze(ctx, seed, name) };
    }
    out.threeOccupants[k] = o;
  }
  process.stdout.write(JSON.stringify(out) + '\n');
}
main();
