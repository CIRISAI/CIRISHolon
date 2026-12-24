// fit.mjs: the reader, from SHEET.md. Node 22, built-in modules only.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import process from 'node:process';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';

const T_START = Date.now();
// the summary's command: the script's base name, then the arguments as given, a file, directory or prefix by its base name
const PATHS = new Set(['text', 'out', 'set', 'ctx', 'v6d', 'ds', 'charts-v6d', 'charts-ds', 'chart', 'remove', 'matched', 'spread', 'm1', 'm2', 'chart-v6d', 'chart-ds',
  'spread-v6d', 'spread-ds', 'w1', 'tables', 'planted', 'null', 'x', 'carrier', 'keys', 'files', 'table', 'windows']);
const COMMAND_LINE = [path.basename(process.argv[1] || ''), ...process.argv.slice(2).map((v, i, l) => {
  const p = i > 0 ? l[i - 1] : '';
  return p.startsWith('--') && PATHS.has(p.slice(2)) ? v.split(',').map((f) => path.basename(f)).join(',') : v;
})].join(' ');

// ---------------------------------------------------------------- constants, from their bits
const CV = new DataView(new ArrayBuffer(8));
function fromHex(h) { CV.setUint32(0, parseInt(h.slice(0, 8), 16)); CV.setUint32(4, parseInt(h.slice(8), 16)); return CV.getFloat64(0); }
function toHex(v) {
  CV.setFloat64(0, v);
  return CV.getUint32(0).toString(16).padStart(8, '0') + CV.getUint32(4).toString(16).padStart(8, '0');
}
const C_UNSCALE = fromHex('3f847ae147ae147b'), C_EXIT = fromHex('3eb0000000000000'), C_KAPPA = fromHex('42b0000000000000'),
  C_EPS = fromHex('3cb0000000000000'), C_U = fromHex('3ca0000000000000'), C_MAD = fromHex('3ff7b8bac710cb29'),
  C_TWOPI = fromHex('401921fb54442d18'), C_PI = fromHex('400921fb54442d18'), C_LN2 = fromHex('3fe62e42fefa39ef');
const D = 192, DD = D * D;

// ---------------------------------------------------------------- errors, arguments
class Refusal extends Error { constructor(cause, info) { super('refused: ' + cause); this.cause_ = cause; this.info = info; } }
function die(msg) { throw new Error(msg); }
function parseArgs(argv, spec) {
  // spec: name -> {t: type, req: bool}; type: str, int, real, seed, ints, reals, strs, flag, intsOrFlag
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const w = argv[i];
    if (!w.startsWith('--')) die('unexpected argument ' + w);
    const n = w.slice(2), s = spec[n];
    if (!s) die('unknown parameter --' + n);
    if (n in a) die('parameter given twice: --' + n);
    if (s.t === 'flag') { a[n] = true; continue; }
    if (i + 1 >= argv.length) die('missing value of --' + n);
    a[n] = parseVal(n, argv[++i], s.t);
  }
  for (const n in spec) if (spec[n].req && !(n in a)) die('missing parameter --' + n);
  return a;
}
function parseVal(n, v, t) {
  const int = (s) => { if (!/^\d+$/.test(s)) die(`--${n}: not an integer: ${s}`); return Number(s); };
  const hex = (s) => { if (!/^[0-9a-fA-F]{16}$/.test(s)) die(`--${n}: not 16 hexadecimal digits: ${s}`); return s.toLowerCase(); };
  const real = (s) => { const r = fromHex(hex(s)); if (!Number.isFinite(r)) die(`--${n}: not finite`); return r; };
  if (t === 'str') { if (v === '') die(`--${n}: empty`); return v; }
  if (t === 'int') return int(v);
  if (t === 'seed') return BigInt('0x' + hex(v));
  if (t === 'real') return real(v);
  if (t === 'ints') return v.split(',').map(int);
  if (t === 'reals') return v.split(',').map(real);
  if (t === 'strs') { const l = v.split(','); if (l.some((s) => s === '')) die(`--${n}: empty entry`); return l; }
  die('bad type');
}
const need = (c, m) => { if (!c) die(m); };

// ---------------------------------------------------------------- files
const INPUTS = [];
function noteInput(file, sha) { if (!INPUTS.some((x) => x.file === file)) INPUTS.push({ file, sha256: sha }); }
function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
const u8 = (ta) => new Uint8Array(ta.buffer, ta.byteOffset, ta.byteLength);
// a file read whole into shared memory, its sha256 noted
function readShared(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const size = fs.fstatSync(fd).size;
    const sab = new SharedArrayBuffer(size), out = new Uint8Array(sab), h = crypto.createHash('sha256');
    const chunk = Buffer.allocUnsafe(Math.min(1 << 24, Math.max(size, 1)));
    let at = 0;
    while (at < size) {
      const r = fs.readSync(fd, chunk, 0, Math.min(chunk.length, size - at), at);
      if (r <= 0) die('short read of ' + file);
      const part = chunk.subarray(0, r);
      h.update(part); out.set(part, at); at += r;
    }
    noteInput(file, h.digest('hex'));
    return sab;
  } finally { fs.closeSync(fd); }
}
function writeOut(file, bytes) { fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true }); fs.writeFileSync(file, bytes); }

// ---------------------------------------------------------------- output (E.12)
function R(v) {
  if (v === null || v === undefined) return null;
  return { d: Number.isFinite(v) ? v : String(v), x: toHex(v) };
}
function RL(list) {
  if (list === null || list === undefined) return null;
  const d = [], x = [];
  for (const v of list) {
    if (v === null || v === undefined) { d.push(null); x.push(null); } else { d.push(Number.isFinite(v) ? v : String(v)); x.push(toHex(v)); }
  }
  return { d, x };
}
const byteOrder = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));
const sorted = (o) => Object.fromEntries(Object.keys(o).sort(byteOrder).map((k) => [k, o[k]]));
// the lines of one command (section 9): compact JSON, then the summary, then the time line
class Out {
  constructor(cmd, label, prefix) { this.cmd = cmd; this.label = label === undefined ? null : label; this.prefix = prefix; this.lines = []; }
  line(kind, fields) { this.lines.push(JSON.stringify({ cmd: this.cmd, label: this.label, kind, ...fields })); }
  // keys: the four fields of the commands of E.13
  finish(refusals, madds = 0, keys = null) {
    this.line('summary', { command: COMMAND_LINE, inputs: INPUTS.map((x) => ({ file: path.basename(x.file), sha256: x.sha256 })), refusals: sorted(refusals), madds: Math.round(madds),
      ...(keys ? { keys: keys.keys, keys_refused: keys.keys_refused, det_neg: keys.det_neg, inversions: sorted(keys.inversions) } : {}) });
    this.line('time', { seconds: R((Date.now() - T_START) / 1000) });
    writeOut(this.prefix + '.jsonl', this.lines.join('\n') + '\n');
  }
}
const NOKEYS = { keys: 0, keys_refused: 0, det_neg: 0, inversions: {} };

// ---------------------------------------------------------------- generators (E.2), SplitMix64 in 32-bit halves
const M64 = (1n << 64n) - 1n, GOLD = 0x9E3779B97F4A7C15n;
function mulhi(a, b) {
  const a0 = a & 0xffff, a1 = a >>> 16, b0 = b & 0xffff, b1 = b >>> 16;
  const t = a0 * b0, u = a1 * b0 + (t >>> 16), w = (u & 0xffff) + a0 * b1;
  return (a1 * b1 + (u >>> 16) + (w >>> 16)) >>> 0;
}
class SplitMix {
  constructor(seed, skip = 0n) { this.set(seed + GOLD * BigInt(skip)); this.zh = 0; this.zl = 0; }
  set(s) { s &= M64; this.h = Number(s >> 32n) >>> 0; this.l = Number(s & 0xffffffffn) >>> 0; }
  step() {
    const l = this.l + 0x7F4A7C15;
    this.l = l >>> 0;
    this.h = (this.h + 0x9E3779B9 + (l > 0xffffffff ? 1 : 0)) >>> 0;
    let zh = this.h, zl = this.l, h;
    zl = (zl ^ ((zl >>> 30) | (zh << 2))) >>> 0; zh = (zh ^ (zh >>> 30)) >>> 0;
    h = (mulhi(zl, 0x1CE4E5B9) + Math.imul(zl, 0xBF58476D) + Math.imul(zh, 0x1CE4E5B9)) >>> 0;
    zl = Math.imul(zl, 0x1CE4E5B9) >>> 0; zh = h;
    zl = (zl ^ ((zl >>> 27) | (zh << 5))) >>> 0; zh = (zh ^ (zh >>> 27)) >>> 0;
    h = (mulhi(zl, 0x133111EB) + Math.imul(zl, 0x94D049BB) + Math.imul(zh, 0x133111EB)) >>> 0;
    zl = Math.imul(zl, 0x133111EB) >>> 0; zh = h;
    this.zl = (zl ^ ((zl >>> 31) | (zh << 1))) >>> 0; this.zh = (zh ^ (zh >>> 31)) >>> 0;
  }
  next() { this.step(); return (BigInt(this.zh) << 32n) | BigInt(this.zl); }
  U() { this.step(); return (this.zh * 1048576 + (this.zl >>> 12) + 0.5) * C_EPS; }
  permute(a) {
    for (let i = a.length - 1; i >= 1; i--) {
      const j = Number((this.next() * BigInt(i + 1)) >> 64n);
      const x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
}
class Gauss {
  // skipPairs: whole pairs of the stream already taken
  constructor(seed, skipPairs = 0n) { this.sm = new SplitMix(seed, 2n * BigInt(skipPairs)); this.has = false; this.v = 0; }
  next() {
    if (this.has) { this.has = false; return this.v; }
    const u1 = this.sm.U(), u2 = this.sm.U();
    const r = Math.sqrt(-2 * Math.log(u1)), a = C_TWOPI * u2;
    this.v = r * Math.sin(a); this.has = true;
    return r * Math.cos(a);
  }
  fill(n) { const o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = this.next(); return o; }
}

// ---------------------------------------------------------------- sums and products
// C[i][j] = C[i][j] + sum over k ascending of A(i,k) * B[k][j], one accumulator an entry, k ascending.
// A(i,k) = A[ao + i*ar + k*ac]; rows of B start at bo + k*bs. With up, only j >= i. Zero factors may be skipped (E.1).
function acc(C, co, cs, n, m, A, ao, ar, ac, K, B, bo, bs, up) {
  for (let k0 = 0; k0 < K; k0 += 32) {
    const k1 = Math.min(K, k0 + 32), k4 = k0 + ((k1 - k0) & ~3);
    for (let i = 0; i < n; i++) {
      const c0 = co + i * cs, j0 = up ? i : 0, ai = ao + i * ar;
      let k = k0;
      for (; k < k4; k += 4) {
        const a0 = A[ai + k * ac], a1 = A[ai + (k + 1) * ac], a2 = A[ai + (k + 2) * ac], a3 = A[ai + (k + 3) * ac];
        if (a0 === 0 && a1 === 0 && a2 === 0 && a3 === 0) continue;
        const b0 = bo + k * bs, b1 = b0 + bs, b2 = b1 + bs, b3 = b2 + bs;
        for (let j = j0; j < m; j++) {
          C[c0 + j] = C[c0 + j] + a0 * B[b0 + j] + a1 * B[b1 + j] + a2 * B[b2 + j] + a3 * B[b3 + j];
        }
      }
      for (; k < k1; k++) {
        const a0 = A[ai + k * ac];
        if (a0 === 0) continue;
        const b0 = bo + k * bs;
        for (let j = j0; j < m; j++) C[c0 + j] = C[c0 + j] + a0 * B[b0 + j];
      }
    }
  }
}
// MUL: (n x K)(K x m); MULTN: A^T B, A is K x n; MULNT: A B^T, B is m x K
function MUL(A, B, n = D, K = D, m = D) { const C = new Float64Array(n * m); acc(C, 0, m, n, m, A, 0, K, 1, K, B, 0, m, false); return C; }
function MULTN(A, B, K = D, n = D, m = D) { const C = new Float64Array(n * m); acc(C, 0, m, n, m, A, 0, 1, n, K, B, 0, m, false); return C; }
function transpose(B, r, c) { const T = new Float64Array(r * c); for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) T[j * r + i] = B[i * c + j]; return T; }
function MULNT(A, B, n = D, K = D, m = D) { return MUL(A, transpose(B, m, K), n, K, m); }
function mirror(C, n) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) C[j * n + i] = C[i * n + j]; }
function dot(A, B, ao = 0, bo = 0, n = A.length) { let s = 0; for (let i = 0; i < n; i++) s = s + A[ao + i] * B[bo + i]; return s; }
function fro(A) { let s = 0; for (let i = 0; i < A.length; i++) s = s + A[i] * A[i]; return Math.sqrt(s); }
function trace(A, n = D) { let s = 0; for (let i = 0; i < n; i++) s = s + A[i * n + i]; return s; }
function eye(n = D) { const I = new Float64Array(n * n); for (let i = 0; i < n; i++) I[i * n + i] = 1; return I; }

function median(list) {
  const x = Float64Array.from(list).sort(), n = x.length;
  return n % 2 ? x[(n - 1) / 2] : (x[n / 2 - 1] + x[n / 2]) / 2;
}
function meanOf(x) { let s = 0; for (const v of x) s = s + v; return s / x.length; }
function sampleSd(x) { const m = meanOf(x); let s = 0; for (const v of x) s = s + (v - m) * (v - m); return Math.sqrt(s / (x.length - 1)); }

// ---------------------------------------------------------------- threads: whole jobs, results by job index
const HANDLERS = {};
const THREADS = /^[1-4]$/.test(process.env.READER_THREADS ?? '1') ? Number(process.env.READER_THREADS ?? '1') : 0;
class Pool {
  constructor() { this.workers = []; }
  async run(fn, jobs) {
    if (THREADS === 1 || jobs.length <= 1) return jobs.map((j) => HANDLERS[fn](j));
    const nw = Math.min(THREADS, jobs.length);
    while (this.workers.length < nw) {
      const w = new Worker(new URL(import.meta.url));
      this.workers.push(w);
    }
    const res = new Array(jobs.length);
    let nextJob = 0, done = 0;
    await new Promise((ok, bad) => {
      for (const w of this.workers) { w.removeAllListeners(); }
      for (let i = 0; i < nw; i++) {
        const w = this.workers[i];
        const give = () => { if (nextJob < jobs.length) { const id = nextJob++; w.postMessage({ id, fn, job: jobs[id] }); } };
        w.on('error', bad);
        w.on('message', (m) => { if (m.error) { bad(new Error(m.error)); return; } res[m.id] = m.res; done++; if (done === jobs.length) ok(); else give(); });
        give();
      }
    });
    return res;
  }
  async close() { for (const w of this.workers) await w.terminate(); this.workers = []; }
}
const pool = new Pool();
const shared = (n) => new Float64Array(new SharedArrayBuffer(n * 8));
const sharedI = (n) => new Int32Array(new SharedArrayBuffer(n * 4));

async function mainOf(commands) {
  if (!isMainThread) {
    parentPort.on('message', ({ id, fn, job }) => {
      try { parentPort.postMessage({ id, res: HANDLERS[fn](job) }); } catch (e) { parentPort.postMessage({ id, error: e.stack || String(e) }); }
    });
    return;
  }
  try {
    if (!THREADS) die('READER_THREADS is a whole number from 1 to 4');
    const cmd = process.argv[2];
    if (!cmd || !commands[cmd]) die('unknown command ' + cmd + '; commands: ' + Object.keys(commands).join(', '));
    await commands[cmd](process.argv.slice(3));
    await pool.close();
  } catch (e) {
    process.stderr.write('error: ' + (process.env.READER_DEBUG ? e.stack : e.message) + '\n');
    await pool.close();
    process.exit(2);
  }
}

// ================================================================ fit.mjs, part 1: linear algebra of section 1
const C_JOFF = fromHex('3d70000000000000'), C_BIG = fromHex('5f30000000000000'), C_RIDGE = fromHex('3f50000000000000'),
  C_F32 = fromHex('3e70000000000000'), C_DELTA = fromHex('3eb0000000000000'), C_M64 = fromHex('c050000000000000'),
  C_09 = fromHex('3feccccccccccccd'), C_01 = fromHex('3fb999999999999a'), C_H = fromHex('3fe0000000000000'), C_Q = fromHex('3fd0000000000000'), C_98 = fromHex('3ff2000000000000');

// CHOL (1.4). Row by row: each entry takes the same subtractions in the same order as column by column. Returns {L} or {row}.
function CHOL(H, m) {
  const L = new Float64Array(m * m);
  for (let i = 0; i < m; i++) {
    const oi = i * m;
    let j = 0;
    for (; j + 4 <= i; j += 4) {
      const r0 = j * m, r1 = r0 + m, r2 = r1 + m, r3 = r2 + m;
      let s0 = H[oi + j], s1 = H[oi + j + 1], s2 = H[oi + j + 2], s3 = H[oi + j + 3];
      for (let l = 0; l < j; l++) {
        const x = L[oi + l];
        s0 = s0 - x * L[r0 + l]; s1 = s1 - x * L[r1 + l]; s2 = s2 - x * L[r2 + l]; s3 = s3 - x * L[r3 + l];
      }
      const x0 = s0 / L[r0 + j]; L[oi + j] = x0;
      s1 = s1 - x0 * L[r1 + j];
      const x1 = s1 / L[r1 + j + 1]; L[oi + j + 1] = x1;
      s2 = s2 - x0 * L[r2 + j]; s2 = s2 - x1 * L[r2 + j + 1];
      const x2 = s2 / L[r2 + j + 2]; L[oi + j + 2] = x2;
      s3 = s3 - x0 * L[r3 + j]; s3 = s3 - x1 * L[r3 + j + 1]; s3 = s3 - x2 * L[r3 + j + 2];
      L[oi + j + 3] = s3 / L[r3 + j + 3];
    }
    for (; j < i; j++) {
      const rj = j * m;
      let s = H[oi + j];
      for (let l = 0; l < j; l++) s = s - L[oi + l] * L[rj + l];
      L[oi + j] = s / L[rj + j];
    }
    let s = H[oi + i];
    for (let l = 0; l < i; l++) s = s - L[oi + l] * L[oi + l];
    if (!(s > 0)) return { L: null, row: i };
    L[oi + i] = Math.sqrt(s);
  }
  return { L, row: -1 };
}
// X[t][:] = X[t][:] - sum over l in [l0, l1) ascending of f(l) * X[l][:], f(l) = L[fo + l*fs]
function subRows(X, c, t, L, fo, fs, l0, l1) {
  const o = t * c;
  let l = l0;
  for (; l + 4 <= l1; l += 4) {
    const a0 = L[fo + l * fs], a1 = L[fo + (l + 1) * fs], a2 = L[fo + (l + 2) * fs], a3 = L[fo + (l + 3) * fs];
    const b0 = l * c, b1 = b0 + c, b2 = b1 + c, b3 = b2 + c;
    for (let j = 0; j < c; j++) X[o + j] = X[o + j] - a0 * X[b0 + j] - a1 * X[b1 + j] - a2 * X[b2 + j] - a3 * X[b3 + j];
  }
  for (; l < l1; l++) { const a0 = L[fo + l * fs], b0 = l * c; for (let j = 0; j < c; j++) X[o + j] = X[o + j] - a0 * X[b0 + j]; }
}
function SOLVE(L, B, m, c) {
  const X = Float64Array.from(B);
  for (let i = 0; i < m; i++) { subRows(X, c, i, L, i * m, 1, 0, i); const d = L[i * m + i]; for (let j = 0; j < c; j++) X[i * c + j] = X[i * c + j] / d; }
  for (let i = m - 1; i >= 0; i--) { subRows(X, c, i, L, i, m, i + 1, m); const d = L[i * m + i]; for (let j = 0; j < c; j++) X[i * c + j] = X[i * c + j] / d; }
  return X;
}
// JACOBI (1.5). Returns {refused, off, F0, val, vec(i)}; the vectors are kept as rows of VT.
function JACOBI(A, n) {
  const a = Float64Array.from(A), VT = eye(n), F0 = fro(A);
  for (let sweep = 0; sweep < 20; sweep++) for (let p = 0; p <= n - 2; p++) for (let q = p + 1; q <= n - 1; q++) {
    const apq = a[p * n + q];
    if (apq === 0) continue;
    const th = (a[q * n + q] - a[p * n + p]) / (2 * apq);
    let t;
    if (Math.abs(th) > C_BIG) t = 1 / (2 * th);
    else t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(1 + th * th));
    const c = 1 / Math.sqrt(1 + t * t), s = t * c, op = p * n, oq = q * n;
    for (let r = 0; r < n; r++) {
      if (r === p || r === q) continue;
      const o = r * n, x = a[o + p], y = a[o + q], u = c * x - s * y, v = s * x + c * y;
      a[o + p] = u; a[o + q] = v; a[op + r] = u; a[oq + r] = v;
    }
    const app = a[op + p], aqq = a[oq + q];
    a[op + p] = app - t * apq; a[oq + q] = aqq + t * apq; a[op + q] = 0; a[oq + p] = 0;
    for (let r = 0; r < n; r++) { const x = VT[op + r], y = VT[oq + r]; VT[op + r] = c * x - s * y; VT[oq + r] = s * x + c * y; }
  }
  let so = 0;
  for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) if (q !== p) so = so + a[p * n + q] * a[p * n + q];
  const off = Math.sqrt(so), val = new Float64Array(n);
  for (let i = 0; i < n; i++) val[i] = a[i * n + i];
  const refused = off > C_JOFF * F0 ? 'jacobi' : null;
  return { refused, off, F0, val, VT, n };
}
function eigOrder(J, descending) {
  const ix = Array.from({ length: J.n }, (_, i) => i);
  ix.sort((x, y) => (J.val[x] === J.val[y] ? x - y : (descending ? J.val[y] - J.val[x] : J.val[x] - J.val[y])));
  return ix;
}
// the signed vectors of the listed indices, one a row
function eigRows(J, ix) {
  const n = J.n, V = new Float64Array(ix.length * n);
  ix.forEach((i, r) => {
    let b = 0;
    for (let a = 1; a < n; a++) if (Math.abs(J.VT[i * n + a]) > Math.abs(J.VT[i * n + b])) b = a;
    const neg = J.VT[i * n + b] < 0;
    for (let a = 0; a < n; a++) V[r * n + a] = neg ? -J.VT[i * n + a] : J.VT[i * n + a];
  });
  return V;
}
// MGS (1.6); null when a row's norm is 0 (cause gs)
function MGS(G, k, n) {
  const Q = new Float64Array(k * n), v = new Float64Array(n);
  for (let i = 0; i < k; i++) {
    for (let a = 0; a < n; a++) v[a] = G[i * n + a];
    const nr = orthAgainst(Q, i, v, n);
    if (nr === 0) return null;
    for (let a = 0; a < n; a++) Q[i * n + a] = v[a] / nr;
  }
  return Q;
}
function orthAgainst(Q, i, v, n) {
  for (let pass = 0; pass < 2; pass++) for (let l = 0; l < i; l++) {
    const o = l * n;
    let d = 0; for (let a = 0; a < n; a++) d = d + Q[o + a] * v[a];
    for (let a = 0; a < n; a++) v[a] = v[a] - d * Q[o + a];
  }
  let s = 0; for (let a = 0; a < n; a++) s = s + v[a] * v[a];
  return Math.sqrt(s);
}
function PROJ(Q, C, k, n = D) { return MULNT(MUL(Q, C, k, n, n), Q, k, n, k); }
function TPROJ(Q, C, k, n = D) {
  const U = MUL(Q, C, k, n, n);
  let s = 0; for (let i = 0; i < k * n; i++) s = s + U[i] * Q[i];
  return s;
}
// tau^e (1.7) as an index list
function tauList(k, e) {
  const g = k / 3, o = new Int32Array(k);
  for (let p = 0; p < k; p++) { let x = p; for (let i = 0; i < e; i++) x = x < g ? x + 2 * g : x - g; o[p] = x; }
  return o;
}

// ================================================================ inputs (section 2)
const STAGE = (dir, s) => path.join(dir, `stage_${String(s).padStart(2, '0')}.f32`);
function readStage(file, mult = 32) {
  const sab = readShared(file);
  need(sab.byteLength > 0 && sab.byteLength % (196608 * mult) === 0, `${file}: size is not a whole multiple of ${mult} windows of states`);
  return { x: new Float32Array(sab), N: sab.byteLength / 196608 };
}
function readLogp(file) {
  const sab = readShared(file);
  need(sab.byteLength > 0 && sab.byteLength % (262144 * 32) === 0, `${file}: size is not a whole multiple of 32 windows of log-probabilities`);
  return { x: new Float32Array(sab), N: sab.byteLength / 262144 };
}
function readCtx(file) {
  const sab = readShared(file);
  need(sab.byteLength > 0 && sab.byteLength % (258 * 32) === 0, `${file}: size is not a whole multiple of 32 records of 258 bytes`);
  return { b: new Uint8Array(sab), N: sab.byteLength / 258 };
}
function readF64(file) { const s = readShared(file); need(s.byteLength % 8 === 0, `${file}: not a whole count of f64`); return new Float64Array(s); }
function readChart(file) {
  const f = readF64(file), k = f.length / D - 1;
  need(Number.isInteger(k) && k >= 1 && k <= D, `${file}: size does not fit a chart file`);
  return { Q: Float64Array.from(f.subarray(0, k * D)), mu: Float64Array.from(f.subarray(k * D)), k, sha: INPUTS.find((i) => i.file === file).sha256 };
}
function readSpread(file) {
  const f = readF64(file);
  need(f.length === (D + 1) * D, `${file}: size does not fit a spread file`);
  return { Sigma: Float64Array.from(f.subarray(0, DD)), mu: Float64Array.from(f.subarray(DD)) };
}
function chartBytes(Q, mu) { const f = new Float64Array(Q.length + D); f.set(Q); f.set(mu, Q.length); return u8(f); }
const chartName = (file) => { const b = path.basename(file).replace(/\.chart$/, ''); return b.slice(b.lastIndexOf('_') + 1); };
function tablesBytes(T) {
  const { mode, k, P, n, g, V, c0, b, E, A, W, w0 } = T, f = [c0, b, E, A, W, w0], nf = f.reduce((s, x) => s + x.length, 0);
  const buf = Buffer.alloc(32 + nf * 8 + V.length * 4), h = [mode, k, P, n, g, V.length, 0, 0];
  h.forEach((v, i) => buf.writeInt32LE(v, 4 * i));
  let at = 32;
  for (const x of f) { u8(Float64Array.from(x)).forEach((v, i) => { buf[at + i] = v; }); at += x.length * 8; }
  V.forEach((v, i) => buf.writeInt32LE(v, at + 4 * i));
  return buf;
}
function parseTables(bytes, file) {
  const buf = Buffer.from(bytes);
  need(buf.length >= 32, `${file}: too short for a tables file`);
  const [mode, k, P, n, g, nV] = Array.from({ length: 8 }, (_, i) => buf.readInt32LE(4 * i));
  need((mode === 0 || mode === 1) && k >= 1 && k <= D && P >= 1 && n >= 1 && nV >= 0 && nV <= 256 && (mode === 1 || (P === 5 && 3 * g === k)), `${file}: header out of range`);
  const sizes = [k, P * k, 256 * k, P * k * k, 256 * k, 256];
  need(buf.length === 32 + 8 * sizes.reduce((s, x) => s + x, 0) + 4 * nV, `${file}: size does not fit its header`);
  let at = 32;
  const rd = (m) => { const f = new Float64Array(m); for (let i = 0; i < m; i++) f[i] = buf.readDoubleLE(at + 8 * i); at += 8 * m; return f; };
  const [c0, b, E, A, W, w0] = sizes.map(rd), V = [];
  for (let i = 0; i < nV; i++) V.push(buf.readInt32LE(at + 4 * i));
  return { mode, k, P, n, g, V, c0, b, E, A, W, w0 };
}

// ================================================================ the stage's statistics (section 3)
HANDLERS.stageStats = ({ x, N }) => {
  const Nh = N / 2, nx = Nh * 256, ms = new Float64Array(D), mu = new Float64Array(D), mt = new Float64Array(256 * D), wv = new Float64Array(D);
  for (let w = 0; w < Nh; w++) {
    wv.fill(0);
    for (let t = 0; t < 256; t++) {
      const o = (w * 256 + t) * D, q = t * D;
      for (let a = 0; a < D; a++) { const v = x[o + a]; wv[a] = wv[a] + v; mt[q + a] = mt[q + a] + v; }
    }
    for (let a = 0; a < D; a++) ms[a] = ms[a] + wv[a];
  }
  for (let a = 0; a < D; a++) mu[a] = ms[a] / nx;
  for (let i = 0; i < mt.length; i++) mt[i] = mt[i] / Nh;
  const S = new Float64Array(DD), W = new Float64Array(DD), e = new Float64Array(256 * D);
  for (let w = 0; w < Nh; w++) {
    centreWindow(x, w, mu, e);
    W.fill(0);
    acc(W, 0, D, D, D, e, 0, 1, D, 256, e, 0, D, true);
    addUpper(S, W);
  }
  for (let i = 0; i < DD; i++) S[i] = S[i] / nx;
  mirror(S, D);
  return { mu, mt, Sigma: S, trS: trace(S) };
};
function centreWindow(x, w, mu, e) {
  const o = w * 256 * D;
  for (let t = 0; t < 256; t++) for (let a = 0; a < D; a++) e[t * D + a] = x[o + t * D + a] - mu[a];
}
function addUpper(S, W) { for (let a = 0; a < D; a++) for (let b = a; b < D; b++) S[a * D + b] = S[a * D + b] + W[a * D + b]; }
function addInto(S, W, n = S.length) { for (let i = 0; i < n; i++) S[i] = S[i] + W[i]; }
// rows j = j0 .. j1-1 of position t, centred by their own mean, as a dense array; sm: the sums before the division
function gather(x, t, j0, j1) {
  const n = j1 - j0, X = new Float64Array(n * D), m = new Float64Array(D), sm = new Float64Array(D);
  for (let j = 0; j < n; j++) { const o = ((j0 + j) * 256 + t) * D; for (let c = 0; c < D; c++) { X[j * D + c] = x[o + c]; sm[c] = sm[c] + X[j * D + c]; } }
  for (let c = 0; c < D; c++) m[c] = sm[c] / n;
  for (let j = 0; j < n; j++) for (let c = 0; c < D; c++) X[j * D + c] = X[j * D + c] - m[c];
  return { X, m, sm };
}
// sum over rows j ascending of Y[j][r] * X[j][c]
function cross(Y, X, n) { return MULTN(Y, X, n, D, D); }
HANDLERS.turnM = ({ x, N }) => {
  const Nh = N / 2, M = new Float64Array(DD);
  let a = gather(x, 0, 0, Nh);
  for (let t = 0; t <= 254; t++) { const b = gather(x, t + 1, 0, Nh); addInto(M, cross(b.X, a.X, Nh)); a = b; }
  return M;
};
const letter = (b) => (b >= 65 && b <= 90) || (b >= 97 && b <= 122);
HANDLERS.placeB = ({ x, N, ctx, mu }) => {
  const Nh = N / 2, sc = new Float64Array(4 * D), nc = [0, 0, 0, 0], W = new Float64Array(4 * D), B = new Float64Array(DD);
  for (let w = 0; w < Nh; w++) {
    W.fill(0);
    for (let t = 0; t < 256; t++) {
      const r = w * 258 + 1 + t;
      const c = !letter(ctx[r]) ? 0 : !letter(ctx[r - 1]) ? 1 : !letter(ctx[r + 1]) ? 3 : 2;
      nc[c]++;
      const o = (w * 256 + t) * D; for (let a = 0; a < D; a++) W[c * D + a] = W[c * D + a] + x[o + a];
    }
    addInto(sc, W);
  }
  for (let c = 0; c < 4; c++) if (nc[c] > 0) {
    const d = new Float64Array(D);
    for (let a = 0; a < D; a++) d[a] = sc[c * D + a] / nc[c] - mu[a];
    for (let a = 0; a < D; a++) for (let b = a; b < D; b++) { const p = d[a] * d[b]; B[a * D + b] = B[a * D + b] + nc[c] * p; }
  }
  mirror(B, D);
  return { B, nc };
};
HANDLERS.jacobi = ({ A, n }) => JACOBI(A, n);

// ================================================================ the state's pair moments (4.1)
// one set and half, in 29 pair classes: (E, t) at t = 0 .. 13, then (L, j) at 14 + j. Returns { Mr: the 15 residue moments, L: part L }.
const CLASSPAIRS = Array.from({ length: 29 }, (_, q) => { const T = []; if (q < 14) T.push(q); else for (let t = 14; t <= 254; t++) if (t % 15 === q - 14) T.push(t); return T; });
HANDLERS.pairMoments = ({ x, ctx, w0, w1, mu }) => {
  const mk = () => ({ Cxx: shared(DD), Cyy: shared(DD), Cyx: shared(DD), sx: shared(D), sy: shared(D), n: 0, Bx: shared(256 * D), By: shared(256 * D), cnt: sharedI(256) });
  const cl = CLASSPAIRS.map(mk), nw = w1 - w0;
  // places 2 .. 16 of part L; the slot of place a is a - 1, slot 0 filled from the classes at the end
  const BxL = shared(16 * 256 * D), ByL = shared(16 * 256 * D), cntL = sharedI(16 * 256), n2 = sharedI(120 * 65536);
  const e = new Float64Array(256 * D), Wx = new Float64Array(DD), Wy = new Float64Array(DD), Wc = new Float64Array(DD), wx = new Float64Array(D), wy = new Float64Array(D);
  const tx = new Float64Array(256 * D), ty = new Float64Array(256 * D), hit = new Uint8Array(256);
  const place = (T, r, a, Bx, By, cnt, base) => {
    const list = [];
    for (const t of T) {
      const u = ctx[r + t + 2 - a], o = u * D, q = t * D;
      if (!hit[u]) { hit[u] = 1; list.push(u); tx.fill(0, o, o + D); ty.fill(0, o, o + D); }
      for (let i = 0; i < D; i++) { tx[o + i] = tx[o + i] + e[q + i]; ty[o + i] = ty[o + i] + e[q + D + i]; }
      cnt[base + u]++;
    }
    for (const u of list) {
      hit[u] = 0;
      const o = u * D, d = (base + u) * D;
      for (let i = 0; i < D; i++) { Bx[d + i] = Bx[d + i] + tx[o + i]; By[d + i] = By[d + i] + ty[o + i]; }
    }
  };
  const TL = Array.from({ length: 241 }, (_, i) => 14 + i);
  for (let w = w0; w < w1; w++) {
    centreWindow(x, w, mu, e);
    const r = w * 258 + 1;
    CLASSPAIRS.forEach((T, q) => {
      const m = cl[q], K = T.length, o = T[0] * D, s = 15 * D;
      Wx.fill(0); Wy.fill(0); Wc.fill(0); wx.fill(0); wy.fill(0);
      acc(Wx, 0, D, D, D, e, o, 1, s, K, e, o, s, true);
      acc(Wy, 0, D, D, D, e, o + D, 1, s, K, e, o + D, s, true);
      acc(Wc, 0, D, D, D, e, o + D, 1, s, K, e, o, s, false);
      for (const t of T) for (let a = 0; a < D; a++) { wx[a] = wx[a] + e[t * D + a]; wy[a] = wy[a] + e[(t + 1) * D + a]; }
      addUpper(m.Cxx, Wx); addUpper(m.Cyy, Wy); addInto(m.Cyx, Wc); addInto(m.sx, wx); addInto(m.sy, wy);
      place(T, r, 1, m.Bx, m.By, m.cnt, 0);
    });
    for (let a = 2; a <= 16; a++) place(TL, r, a, BxL, ByL, cntL, (a - 1) * 256);
    for (let t = 14; t < 255; t++) {
      let p = 0;
      for (let a = 1; a < 16; a++) { const u = ctx[r + t + 2 - a] * 256; for (let b = a + 1; b <= 16; b++, p++) n2[p * 65536 + u + ctx[r + t + 2 - b]]++; }
    }
  }
  cl.forEach((m, q) => { mirror(m.Cxx, D); mirror(m.Cyy, D); m.n = nw * CLASSPAIRS[q].length; });
  const L = { Cxx: shared(DD), Cyy: shared(DD), Cyx: shared(DD), sx: shared(D), sy: shared(D), n: 0, Bx: BxL, By: ByL, cnt: cntL, n2 };
  for (let j = 0; j < 15; j++) {
    const m = cl[14 + j];
    for (const f of ['Cxx', 'Cyy', 'Cyx', 'sx', 'sy', 'Bx', 'By', 'cnt']) addInto(L[f], m[f], m[f].length);
    L.n += m.n;
  }
  for (let j = 0; j < 14; j++) { const m = cl[j]; for (const f of ['Cxx', 'Cyy', 'Cyx', 'sx', 'sy', 'Bx', 'By', 'cnt']) addInto(m[f], cl[14 + j][f]); m.n += cl[14 + j].n; }
  return { Mr: [...cl.slice(0, 14), cl[28]], L };
};

// ================================================================ the route of M1a (7.1), and a chart on every route
const pairIx = (() => { const m = new Int32Array(17 * 17); let p = 0; for (let a = 1; a < 16; a++) for (let b = a + 1; b <= 16; b++) m[a * 17 + b] = p++; return m; })();
function byteLists(F, h) {
  const Vs = [];
  for (let a = 1; a <= h; a++) { const V = []; for (let u = 0; u < 256; u++) if (F.cnt[(a - 1) * 256 + u] > 0) V.push(u); if (V.length < 2) return null; Vs.push(V); }
  return Vs;
}
function byteBlock(F, Vs, ridge) {
  const h = Vs.length, rows = [];
  for (let a = 1; a <= h; a++) { const V = Vs[a - 1], last = V[V.length - 1]; for (let i = 0; i < V.length - 1; i++) rows.push([a, V[i], last]); }
  const mb = rows.length + 1, N = new Float64Array(mb * mb), Bx = new Float64Array(mb * D), By = new Float64Array(mb * D);
  const cn = (a, u) => F.cnt[(a - 1) * 256 + u];
  const c2 = (a, u, b, v) => (a < b ? F.n2[pairIx[a * 17 + b] * 65536 + u * 256 + v] : F.n2[pairIx[b * 17 + a] * 65536 + v * 256 + u]);
  for (let i = 0; i < mb - 1; i++) {
    const [a, u, l1] = rows[i];
    for (let j = 0; j < mb - 1; j++) {
      const [b, v, l2] = rows[j];
      N[i * mb + j] = a === b ? (u === v ? cn(a, u) : 0) + cn(a, l1) : ((c2(a, u, b, v) - c2(a, u, b, l2)) - c2(a, l1, b, v)) + c2(a, l1, b, l2);
    }
    N[i * mb + mb - 1] = N[(mb - 1) * mb + i] = cn(a, u) - cn(a, l1);
    if (ridge) N[i * mb + i] = N[i * mb + i] + C_RIDGE;
    const o = ((a - 1) * 256 + u) * D, ol = ((a - 1) * 256 + l1) * D;
    for (let q = 0; q < D; q++) { Bx[i * D + q] = F.Bx[o + q] - F.Bx[ol + q]; By[i * D + q] = F.By[o + q] - F.By[ol + q]; }
  }
  N[mb * mb - 1] = F.n;
  for (let q = 0; q < D; q++) { Bx[(mb - 1) * D + q] = F.sx[q]; By[(mb - 1) * D + q] = F.sy[q]; }
  return { N, Bx, By, mb };
}
HANDLERS.route = ({ F, G, h }) => {
  // F: the fit's moments of the part, G: the read's
  const Vs = byteLists(F, h);
  if (!Vs) return { refused: 'bytes', mb: null };
  const f = byteBlock(F, Vs, true), mb = f.mb, ch = CHOL(f.N, mb);
  if (!ch.L) return { refused: 'cholesky', row: ch.row, mb };
  const Px = SOLVE(ch.L, f.Bx, mb, D), Py = SOLVE(ch.L, f.By, mb, D), g = byteBlock(G, Vs, false);
  const tn = (A, B) => MULTN(A, B, mb, D, D), o = { refused: null, mb };
  const s1 = tn(Px, f.Bx), s2 = tn(f.By, Px);
  const XX = shared(DD), YX = shared(DD), XXr = shared(DD), YXr = shared(DD), YYr = shared(DD);
  for (let i = 0; i < DD; i++) { XX[i] = F.Cxx[i] - s1[i]; YX[i] = F.Cyx[i] - s2[i]; }
  const Wx = MUL(g.N, Px, mb, mb, D), Wy = MUL(g.N, Py, mb, mb, D);
  const U1 = tn(Px, g.Bx), U2 = tn(Px, Wx), V1 = tn(Py, g.Bx), V2 = tn(g.By, Px), V3 = tn(Py, Wx), Y1 = tn(Py, g.By), Y2 = tn(Py, Wy);
  for (let p = 0; p < D; p++) for (let q = 0; q < D; q++) {
    const i = p * D + q, j = q * D + p;
    XXr[i] = ((G.Cxx[i] - U1[i]) - U1[j]) + U2[i];
    YXr[i] = ((G.Cyx[i] - V1[i]) - V2[i]) + V3[i];
    YYr[i] = ((G.Cyy[i] - Y1[i]) - Y1[j]) + Y2[i];
  }
  return Object.assign(o, { XX, YX, XXr, YXr, YYr, Cyyr: G.Cyy });
};
// one chart on one route: {both, bytes, cause}
function chartOnRoute(Q, k, r) {
  if (r.refused) return { both: null, bytes: null, cause: r.refused, inherited: true };
  const Gf = PROJ(Q, r.XX, k), Hf = PROJ(Q, r.YX, k), ch = CHOL(Gf, k);
  if (!ch.L) return { both: null, bytes: null, cause: 'cholesky' };
  const A = transpose(SOLVE(ch.L, transpose(Hf, k, k), k, k), k, k);
  const Gr = PROJ(Q, r.XXr, k), Hr = PROJ(Q, r.YXr, k), yy = TPROJ(Q, r.YYr, k), Zt = TPROJ(Q, r.Cyyr, k);
  let s1 = 0, s2 = 0;
  for (let i = 0; i < k * k; i++) s1 = s1 + A[i] * Hr[i];
  for (let i = 0; i < k; i++) for (let m = 0; m < k; m++) {
    let tv = 0; for (let l = 0; l < k; l++) tv = tv + Gr[m * k + l] * A[i * k + l];
    s2 = s2 + A[i * k + m] * tv;
  }
  const num = (yy - 2 * s1) + s2;
  return { both: num / Zt, bytes: yy / Zt, cause: null };
}

// a named or random chart on a set's residue moments (5 laws) and on its byte routes
const lean = (r) => ({ refused: r.refused, inherited: r.inherited, D: r.D, NUM: r.NUM, tz: r.tz, nV: r.nV });
// a random chart's rows, R_r of 3.6, r in [r0, r1): on every set its laws and the route at h = 16. HQ: T6's rows, for A.7's shares
HANDLERS.randomCharts = ({ seed, k, r0, r1, sets, HQ }) => {
  const gs = new Gauss(seed, 0n), res = [];
  // k * D values a chart, an even count: whole pairs
  gs.sm = new SplitMix(seed, BigInt(r0) * BigInt(k * D));
  const share = (Q, B, kb) => { const X = MULNT(Q, B, k, D, kb); let s = 0; for (let i = 0; i < X.length; i++) s = s + X[i] * X[i]; return s; };
  for (let r = r0; r < r1; r++) {
    const Q = MGS(gs.fill(k * D), k, D);
    if (!Q) { res.push({ gs: true }); continue; }
    res.push({ sets: sets.map((s) => {
      const L = fiveLaws(residueMoments(Q, k, s.F).g, residueMoments(Q, k, s.G).g, k, false), c = chartOnRoute(Q, k, s.route);
      return { laws: L.laws.map(lean), causes: [...causesOf(L.laws, L.turns), ...(c.cause && !c.inherited ? [c.cause] : [])], dif: c.both === null ? null : c.bytes - c.both };
    }), ...(HQ ? { hR: share(Q, HQ.H, HQ.nh), qR: share(Q, HQ.Q, HQ.k) } : {}) });
  }
  return res;
};
HANDLERS.namedChart = ({ Q, k, F, G, routes, Nh }) => {
  const g = residueMoments(Q, k, G, true), L = fiveLaws(residueMoments(Q, k, F).g, g.g, k, true), bar = noiseBar(g.g, g.Z2, k, Nh);
  return { laws: L.laws.map(lean), turns: L.turns.map((t) => ({ ...t, J: undefined, R: undefined })), causes: causesOf(L.laws, L.turns), xi: L.laws.map((r) => bar.xi(r.NUM, r.tz)), barCause: bar.cause,
    route: routes.map((rt) => chartOnRoute(Q, k, rt)) };
};

// ================================================================ matched charts (3.7)
HANDLERS.matched = ({ seed, k, r0, r1, l, lam, U, st, Sigma, trS }) => {
  const gs = new Gauss(seed, 0n), out = [];
  gs.sm = new SplitMix(seed, BigInt(r0) * BigInt(k * D));
  let Lsum = 0; for (let a = 0; a < D; a++) Lsum = Lsum + lam[a];
  for (let r = r0; r < r1; r++) {
    const G = gs.fill(k * D), Ge = new Float64Array(k * D), w = new Float64Array(D);
    let bad = false, Qe = null;
    const she = (al) => {
      for (let a = 0; a < D; a++) w[a] = Math.exp(al * l[a]);
      for (let i = 0; i < k; i++) for (let a = 0; a < D; a++) Ge[i * D + a] = G[i * D + a] * w[a];
      Qe = MGS(Ge, k, D);
      if (!Qe) { bad = true; return NaN; }
      let s = 0; for (let i = 0; i < k; i++) for (let a = 0; a < D; a++) s = s + lam[a] * (Qe[i * D + a] * Qe[i * D + a]);
      return s / Lsum;
    };
    let lo = 0, hi = 64, al;
    if (she(lo) >= st) al = lo;
    else if (she(hi) <= st) al = hi;
    else { for (let i = 0; i < 40 && !bad; i++) { const mid = 0.5 * (lo + hi); if (she(mid) < st) lo = mid; else hi = mid; } al = hi; }
    const s = bad ? null : she(al);
    if (bad) { out.push(null); continue; }
    const Rr = MUL(Qe, U, k, D, D);
    out.push({ al, she: s, share: TPROJ(Rr, Sigma, k) / trS, Rr });
  }
  return out;
};

// ================================================================ window-residue moments (4.3)
function coords(x, w0, w1, Q, k, mu) {
  const c = shared((w1 - w0) * 256 * k), QT = transpose(Q, k, D), e = new Float64Array(256 * D);
  for (let w = w0; w < w1; w++) { centreWindow(x, w, mu, e); acc(c, (w - w0) * 256 * k, k, 256, k, e, 0, D, 1, D, QT, 0, k, false); }
  return c;
}
HANDLERS.coords = ({ x, w0, w1, Q, k, mu }) => coords(x, w0, w1, Q, k, mu);
// layout of one record: G (k x k whole), gv, Hm (k x k), hv, tz. Z2, which only the noise bar reads (unturned), is summed over the windows a residue.
const wsOf = (k) => 2 * k * k + 2 * k + 1;
HANDLERS.windowMoments = ({ c, cw0, w0, w1, k, ctx }) => {
  const ws = wsOf(k), nw = w1 - w0, WM = shared(nw * 15 * ws), nE = sharedI(nw * 15), bv = sharedI(nw * 255), bc = sharedI(nw * 255), bs = shared(nw * 255 * 2 * k), Z2 = shared(15 * k * k);
  const oH = k * k + k, oh = oH + k * k, slot = new Int32Array(256), wz = new Float64Array(k * k);
  for (let w = w0; w < w1; w++) for (let j = 0; j < 15; j++) {
    const id = (w - w0) * 15 + j, o = id * ws, eb = id * 17;
    let ne = 0; slot.fill(-1); wz.fill(0);
    for (let t = j; t <= 254; t += 15) {
      const y = ((w - cw0) * 256 + t) * k, z = y + k;
      let q = 0;
      for (let i = 0; i < k; i++) { q = q + c[z + i] * c[z + i]; }
      for (let m = 0; m < k; m++) { const a = c[y + m]; for (let l = m; l < k; l++) WM[o + m * k + l] = WM[o + m * k + l] + a * c[y + l]; WM[o + k * k + m] = WM[o + k * k + m] + a; }
      for (let i = 0; i < k; i++) {
        const a = c[z + i];
        for (let m = 0; m < k; m++) WM[o + oH + i * k + m] = WM[o + oH + i * k + m] + a * c[y + m];
        for (let l = i; l < k; l++) wz[i * k + l] = wz[i * k + l] + a * c[z + l];
        WM[o + oh + i] = WM[o + oh + i] + a;
      }
      WM[o + oh + k] = WM[o + oh + k] + q;
      const v = ctx[w * 258 + 2 + t];
      if (slot[v] < 0) { slot[v] = ne; bv[eb + ne] = v; ne++; }
      const s = eb + slot[v], p = s * 2 * k;
      bc[s]++;
      for (let m = 0; m < k; m++) { bs[p + m] = bs[p + m] + c[y + m]; bs[p + k + m] = bs[p + k + m] + c[z + m]; }
    }
    nE[id] = ne;
    for (let m = 0; m < k; m++) for (let l = m + 1; l < k; l++) WM[o + l * k + m] = WM[o + m * k + l];
    for (let i = 0; i < k; i++) for (let l = i; l < k; l++) Z2[(j * k + i) * k + l] = Z2[(j * k + i) * k + l] + wz[i * k + l];
  }
  for (let j = 0; j < 15; j++) for (let i = 0; i < k; i++) for (let l = i + 1; l < k; l++) Z2[(j * k + l) * k + i] = Z2[(j * k + i) * k + l];
  return { WM, nE, bv, bc, bs, Z2, w0, w1, k };
};
const newMoment = (k) => ({ v: new Float64Array(wsOf(k)), Bx: new Float64Array(256 * k), Bz: new Float64Array(256 * k), cnt: new Float64Array(256), n: 0 });
const ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
// the group sums Mg(o, j) of a half, listed j ascending, then o ascending; sig: 3 bytes a window, absent for the real order
function groupSums(H, sig) {
  const { WM, nE, bv, bc, bs, k } = H, ws = wsOf(k), nw = H.w1 - H.w0, g = new Array(90).fill(null);
  for (let w = 0; w < nw; w++) {
    let o = 0;
    if (sig) { const s = 3 * (H.w0 + w); o = sig[s] * 2 + (sig[s + 1] > sig[s + 2] ? 1 : 0); }
    for (let j = 0; j < 15; j++) {
      const id = w * 15 + j, r = id * ws, T = (g[j * 6 + o] ??= { o, j, ...newMoment(k) }), v = T.v;
      for (let i = 0; i < ws; i++) v[i] = v[i] + WM[r + i];
      T.n += 17;
      for (let s = id * 17, e = s + nE[id]; s < e; s++) {
        const p = s * 2 * k, d = bv[s] * k;
        for (let i = 0; i < k; i++) { T.Bx[d + i] = T.Bx[d + i] + bs[p + i]; T.Bz[d + i] = T.Bz[d + i] + bs[p + k + i]; }
        T.cnt[bv[s]] += bc[s];
      }
    }
  }
  return g.filter((x) => x !== null);
}
// a chart's residue moments for M1 (4.5), in the shape of the group sums of the real order; Z2 on request
function residueMoments(Q, k, Mr, wantZ) {
  const QT = transpose(Q, k, D), pv = (v, n) => MUL(v, QT, n, D, k), Z2 = wantZ ? new Float64Array(15 * k * k) : null;
  const g = Mr.map((m, j) => {
    const T = newMoment(k), kk = k * k;
    T.v.set(PROJ(Q, m.Cxx, k), 0); T.v.set(pv(m.sx, 1), kk); T.v.set(PROJ(Q, m.Cyx, k), kk + k); T.v.set(pv(m.sy, 1), 2 * kk + k); T.v[2 * kk + 2 * k] = TPROJ(Q, m.Cyy, k);
    T.Bx = pv(m.Bx, 256); T.Bz = pv(m.By, 256); T.cnt = Float64Array.from(m.cnt); T.n = m.n;
    if (wantZ) Z2.set(PROJ(Q, m.Cyy, k), j * kk);
    return { o: 0, j, ...T };
  });
  return { g, Z2 };
}
// a moment's turner by M = R^-e (1.9): e -> a function of a moment; the copy turn has no arithmetic
function turner(k, turn) {
  const kk = k * k, oH = kk + k, oh = oH + kk, by = [(T) => T, null, null];
  for (const e of [1, 2]) {
    if (turn === 'copy') {
      const ta = tauList(k, e);
      by[e] = (T) => {
        const S = newMoment(k), v = T.v; S.cnt = T.cnt; S.n = T.n; S.v[oh + k] = v[oh + k];
        for (let p = 0; p < k; p++) {
          for (let q = 0; q < k; q++) { S.v[p * k + q] = v[ta[p] * k + ta[q]]; S.v[oH + p * k + q] = v[oH + ta[p] * k + ta[q]]; }
          S.v[kk + p] = v[kk + ta[p]]; S.v[oh + p] = v[oh + ta[p]];
          for (let u = 0; u < 256; u++) { S.Bx[u * k + p] = T.Bx[u * k + ta[p]]; S.Bz[u * k + p] = T.Bz[u * k + ta[p]]; }
        }
        return S;
      };
    } else {
      const Re = e === 1 ? turn : MUL(turn, turn, k, k, k), M = transpose(Re, k, k); // Re is also M^T
      by[e] = (T) => {
        const S = newMoment(k), v = T.v; S.cnt = T.cnt; S.n = T.n; S.v[oh + k] = v[oh + k];
        S.v.set(MUL(MUL(M, v.subarray(0, kk), k, k, k), Re, k, k, k), 0);
        S.v.set(MUL(MUL(M, v.subarray(oH, oH + kk), k, k, k), Re, k, k, k), oH);
        S.v.set(MUL(v.subarray(kk, kk + k), Re, 1, k, k), kk); S.v.set(MUL(v.subarray(oh, oh + k), Re, 1, k, k), oh);
        S.Bx = MUL(T.Bx, Re, 256, k, k); S.Bz = MUL(T.Bz, Re, 256, k, k);
        return S;
      };
    }
  }
  return by;
}

// ================================================================ the laws, the fit (section 5) and the defect (section 6)
// f: the frame of residue j; cl, ph, ex: class, frame table and turn exponent from the shuffled frame fr and j; frameOf: a class's frame
const third = (j) => Math.floor(j / 5), mod3 = (j) => j % 3, ZERO = () => 0;
const LAWS = {
  free1: { P: 1, F: 1, f: ZERO, cl: ZERO, ex: ZERO, frameOf: ZERO },
  free5: { P: 5, F: 1, f: ZERO, cl: (fr, j) => j % 5, ex: ZERO, frameOf: ZERO },
  free3: { P: 3, F: 3, f: mod3, cl: (fr) => fr, ex: ZERO, frameOf: (r) => r },
  free15: { P: 15, F: 3, f: third, cl: (fr, j) => 5 * fr + (j % 5), ex: ZERO, frameOf: third },
  beat5: { P: 1, F: 1, f: mod3, cl: ZERO, ex: (fr) => fr, frameOf: ZERO },
  beat1: { P: 5, F: 1, f: third, cl: (fr, j) => j % 5, ex: (fr) => fr, frameOf: ZERO },
};
const M1LAWS = ['free1', 'free3', 'free15', 'beat5', 'beat1'];
// the class moments of a law on a half's group sums; turn: 'copy' or R, read by the turned laws alone
function classMoments(groups, name, k, turn) {
  const L = LAWS[name], out = Array.from({ length: L.P }, () => newMoment(k)), by = turn === undefined ? null : turner(k, turn);
  for (const g of groups) {
    const fr = ORD[g.o][L.f(g.j)], e = L.ex(fr), T = out[L.cl(fr, g.j)], S = e ? by[e](g) : g;
    addInto(T.v, S.v); addInto(T.Bx, S.Bx); addInto(T.Bz, S.Bz); addInto(T.cnt, S.cnt); T.n += S.n;
  }
  return out;
}
// V_ph of every frame (5.1)
function frameBytes(name, cls) {
  const L = LAWS[name];
  return Array.from({ length: L.F }, (_, ph) => { const V = []; for (let v = 0; v < 256; v++) { let n = 0; cls.forEach((c, r) => { if (L.frameOf(r) === ph) n += c.cnt[v]; }); if (n > 0) V.push(v); } return V; });
}
// the normal matrix and right-hand side (5.2) with the fit's V_ph
function normal(name, cls, Vs, k) {
  const L = LAWS[name], P = cls.length, at = []; let nc = 0;
  for (const V of Vs) { at.push(nc); nc += V.length - 1; }
  const mt = nc + P * (k + 1), NN = new Float64Array(mt * mt), RR = new Float64Array(mt * k), kk = k * k, oH = kk + k, oh = oH + kk;
  Vs.forEach((V, ph) => {
    const last = V[V.length - 1], cnt = new Float64Array(256), Bz = new Float64Array(256 * k), n = V.length - 1, o = at[ph];
    cls.forEach((c, r) => { if (L.frameOf(r) === ph) { addInto(cnt, c.cnt); addInto(Bz, c.Bz); } });
    for (let a = 0; a < n; a++) {
      const u = V[a], p = o + a;
      for (let b = 0; b < n; b++) NN[p * mt + o + b] = (a === b ? cnt[u] : 0) + cnt[last];
      for (let i = 0; i < k; i++) RR[p * k + i] = Bz[u * k + i] - Bz[last * k + i];
      cls.forEach((c, r) => {
        if (L.frameOf(r) !== ph) return;
        const q = nc + r * (k + 1);
        for (let m = 0; m < k; m++) NN[p * mt + q + m] = NN[(q + m) * mt + p] = c.Bx[u * k + m] - c.Bx[last * k + m];
        NN[p * mt + q + k] = NN[(q + k) * mt + p] = c.cnt[u] - c.cnt[last];
      });
    }
  });
  let tz = 0, np = 0;
  cls.forEach((c, r) => {
    const o = nc + r * (k + 1);
    for (let m = 0; m < k; m++) {
      for (let l = 0; l < k; l++) NN[(o + m) * mt + o + l] = c.v[m * k + l];
      NN[(o + m) * mt + o + k] = NN[(o + k) * mt + o + m] = c.v[kk + m];
      for (let i = 0; i < k; i++) RR[(o + m) * k + i] = c.v[oH + i * k + m];
    }
    NN[(o + k) * mt + o + k] = c.n; np += c.n;
    for (let i = 0; i < k; i++) RR[(o + k) * k + i] = c.v[oh + i];
    tz = tz + c.v[oh + k];
  });
  return { NN, RR, tz, np, mt, nc, P, at };
}
function NUM(Th, M, k) {
  const { NN, RR, tz, mt } = M, Y = MUL(NN, Th, mt, mt, k);
  let tc = 0, tq = 0;
  for (let i = 0; i < k; i++) for (let p = 0; p < mt; p++) tc = tc + Th[p * k + i] * RR[p * k + i];
  for (let i = 0; i < k; i++) for (let p = 0; p < mt; p++) tq = tq + Th[p * k + i] * Y[p * k + i];
  return (tz - 2 * tc) + tq;
}
// one law fitted on the groups F and read on the groups G. A refusal: {refused, D: null}
function runLaw(name, F, G, k, turn) {
  const cls = classMoments(F, name, k, turn), Vs = frameBytes(name, cls), nV = Math.max(...Vs.map((V) => V.length));
  if (Vs.some((V) => V.length < 2)) return { refused: 'bytes', nV, D: null, NUM: null, tz: null };
  const M = normal(name, cls, Vs, k), ch = CHOL(M.NN, M.mt);
  if (!ch.L) return { refused: 'cholesky', row: ch.row, nV, D: null, NUM: null, tz: null };
  const Th = SOLVE(ch.L, M.RR, M.mt, k), A = [], b = [];
  for (let r = 0; r < M.P; r++) {
    const o = M.nc + r * (k + 1), Ar = new Float64Array(k * k), br = new Float64Array(k);
    for (let i = 0; i < k; i++) { for (let m = 0; m < k; m++) Ar[i * k + m] = Th[(o + m) * k + i]; br[i] = Th[(o + k) * k + i]; }
    A.push(Ar); b.push(br);
  }
  const E = Vs.map((V, ph) => {
    const T = new Float64Array(256 * k), n = V.length - 1, s = new Float64Array(k);
    for (let l = 0; l < n; l++) for (let i = 0; i < k; i++) { const v = Th[(M.at[ph] + l) * k + i]; T[V[l] * k + i] = v; s[i] = s[i] + v; }
    for (let i = 0; i < k; i++) T[V[n] * k + i] = -s[i];
    return T;
  });
  const Mr = normal(name, classMoments(G, name, k, turn), Vs, k), num = NUM(Th, Mr, k);
  return { refused: null, nV, Vs, M, Th, A, b, E, NUM: num, tz: Mr.tz, np: Mr.np, D: num / Mr.tz };
}
// POLARK (1.8)
function POLARK(X, k) {
  const J = JACOBI(MULTN(X, X, k, k, k), k);
  if (J.refused) return { refused: 'jacobi', sv: null };
  let hi = J.val[0], lo = J.val[0]; for (const l of J.val) { if (l > hi) hi = l; if (l < lo) lo = l; }
  if (!(lo > C_JOFF * hi)) return { refused: 'turn-rank', sv: null };
  const W = new Float64Array(k * k);
  for (let i = 0; i < k; i++) { const s = Math.sqrt(J.val[i]); for (let a = 0; a < k; a++) for (let c = 0; c < k; c++) W[a * k + c] = W[a * k + c] + (J.VT[i * k + a] * J.VT[i * k + c]) / s; }
  return { refused: null, R: MUL(X, W, k, k, k), sv: eigOrder(J, true).map((i) => Math.sqrt(J.val[i])) };
}
// the turn of a free fit (5.4), r: free3's or free15's; with print, the numbers printed beside it
function findTurn(r, k, print = true) {
  const none = { cube: null, n_one: null, n_third: null, n_half: null, rA: null, sv: null };
  if (r.refused) return { refused: r.refused, inherited: true, ...none };
  const X = new Float64Array(k * k);
  for (let ph = 0; ph < 3; ph++) acc(X, 0, k, k, k, r.E[(ph + 1) % 3], 0, 1, k, 256, r.E[ph], 0, k, false);
  const p = POLARK(X, k);
  if (p.refused) return { refused: p.refused, ...none };
  const R0 = p.R, o = { refused: null, R: R0, ...none, sv: p.sv, extra: null };
  if (!print) return o;
  const C = MUL(MUL(R0, R0, k, k, k), R0, k, k, k); let s = 0;
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const e = C[i * k + j] - (i === j ? 1 : 0); s = s + e * e; }
  o.cube = Math.sqrt(s);
  const Rs = new Float64Array(k * k); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) Rs[i * k + j] = 0.5 * (R0[i * k + j] + R0[j * k + i]);
  o.J = JACOBI(Rs, k);
  if (o.J.refused) o.extra = 'jacobi';
  else { o.n_one = 0; o.n_third = 0; o.n_half = 0; for (const v of o.J.val) if (v > 0.25) o.n_one++; else if (v < -0.75) o.n_half++; else o.n_third++; }
  let up = 0, dn = 0; const P = r.A.length, step = P / 3;
  for (let q = 0; q < P; q++) {
    const L = MUL(r.A[(q + step) % P], R0, k, k, k), Z = MUL(R0, r.A[q], k, k, k); let a = 0, b = 0;
    for (let i = 0; i < k * k; i++) { const e = L[i] - Z[i]; a = a + e * e; b = b + r.A[q][i] * r.A[q][i]; }
    up = up + a; dn = dn + b;
  }
  o.rA = up / dn;
  return o;
}
const turnFields = (t) => ({ cube: R(t.cube), n_one: t.n_one, n_third: t.n_third, n_half: t.n_half, rA: R(t.rA), sv: RL(t.sv), refused: t.refused });
// a turned law with its turn found from the free fit fr
function beatOf(name, fr, F, G, k, print) {
  const turn = findTurn(fr, k, print);
  return { turn, law: turn.refused ? { refused: turn.refused, inherited: true, D: null, NUM: null, tz: null, nV: null } : runLaw(name, F, G, k, turn.R) };
}
// five laws of a chart (7.2), in M1LAWS' order, and the two turns (n = 5, then 1)
function fiveLaws(F, G, k, print) {
  const free1 = runLaw('free1', F, G, k), free3 = runLaw('free3', F, G, k), free15 = runLaw('free15', F, G, k);
  const b5 = beatOf('beat5', free3, F, G, k, print), b1 = beatOf('beat1', free15, F, G, k, print);
  return { laws: [free1, free3, free15, b5.law, b1.law], turns: [b5.turn, b1.turn] };
}
// the causes a set of laws and turns raises, each counted once, where it arises
const causesOf = (laws, turns) => [...laws, ...turns].filter((r) => r.refused && !r.inherited).map((r) => r.refused).concat(turns.filter((t) => t.extra).map((t) => t.extra));
// the noise bar (6.2); hv and Z2 summed over the residues of the read's unturned groups
function noiseBar(G, Z2, k, Nh) {
  const kk = k * k, oh = 2 * kk + k, hv = new Float64Array(k), Z = new Float64Array(kk); let np = 0;
  for (const g of G) { for (let i = 0; i < k; i++) hv[i] = hv[i] + g.v[oh + i]; np += g.n; }
  for (let j = 0; j < 15; j++) for (let i = 0; i < kk; i++) Z[i] = Z[i] + Z2[j * kk + i];
  const Cz = new Float64Array(kk);
  for (let i = 0; i < k; i++) for (let l = 0; l < k; l++) Cz[i * k + l] = (Z[i * k + l] - (hv[i] * hv[l]) / np) / np;
  const J = JACOBI(Cz, k);
  if (J.refused) return { cause: 'jacobi', xi: () => null };
  if (np < 5000) return { cause: 'pairs', xi: () => null };
  let lmax = J.val[0]; for (const v of J.val) if (v > lmax) lmax = v;
  const sh = C_98 * lmax, xL = 20 * C_LN2, rho = Math.pow(2, -40), nx = Nh * 256;
  return { cause: null, xi: (num, tz) => {
    if (num === null) return null;
    const a = Math.sqrt(num) + Math.sqrt(tz), Qd = a * a, Lq = (0.5 * Math.log((Qd + rho) / rho)) + xL, Mb = Math.sqrt(((2 * sh) * (Qd + rho)) * Lq);
    const E0 = ((np * sh) * ((k + (2 * Math.sqrt(k * xL))) + (2 * xL))) / nx;
    return (((2 * Mb) + E0) + (C_DELTA * Qd)) / tz;
  } };
}
// the kernel-form chart of a found turn (5.5): its rows, or a refusal
function kernelForm(Q, k, turn) {
  const g = k / 3, no = { refused: 'turn-form' };
  if (turn.J.refused) return { refused: 'jacobi' };
  if (turn.n_one !== g) return no;
  const ev = eigRows(turn.J, eigOrder(turn.J, true)), e = (r) => ev.subarray(r * k, (r + 1) * k), R0 = turn.R, P = [], S = [];
  const less = (v, u) => { const d = dot(u, v); for (let a = 0; a < k; a++) v[a] = v[a] - d * u[a]; };
  const clean = (v) => { for (let pass = 0; pass < 2; pass++) for (let i = 0; i < P.length; i++) { less(v, P[i]); less(v, S[i]); } };
  for (let r = g; r < k && P.length < g; r++) {
    const v = Float64Array.from(e(r)); clean(v);
    const nr = Math.sqrt(dot(v, v)); if (nr <= 0.5) continue;
    const p = v.map((x) => x / nr), w = MUL(R0, p, k, k, 1), wp = new Float64Array(k);
    for (let r2 = g; r2 < k; r2++) { const u = e(r2), d = dot(u, w); for (let a = 0; a < k; a++) wp[a] = wp[a] + d * u[a]; }
    less(wp, p); clean(wp);
    const nq = Math.sqrt(dot(wp, wp)); if (nq <= 0.5) return no;
    P.push(p); S.push(wp.map((x) => x / nq));
  }
  if (P.length < g) return no;
  const C3 = Math.sqrt(3), C2 = Math.sqrt(2), U = new Float64Array(k * k);
  for (let i = 0; i < g; i++) { const F = e(i), p = P[i], q = S[i]; for (let a = 0; a < k; a++) {
    U[i * k + a] = (F[a] + C2 * p[a]) / C3;
    U[(g + i) * k + a] = (F[a] + C2 * (-0.5 * p[a] - (C3 / 2) * q[a])) / C3;
    U[(2 * g + i) * k + a] = (F[a] + C2 * (-0.5 * p[a] + (C3 / 2) * q[a])) / C3;
  } }
  return { refused: null, Q: MUL(U, Q, k, k, D) };
}
// the read-out and c0 (4.4, 5.5); c: coordinates of windows 0 .. Nh-1
function readOut(c, logp, Nh, k, mode, n) {
  const kh = k + 1, GL = new Float64Array(kh * kh), Rl = new Float64Array(kh * 256), wG = new Float64Array(kh * kh), wR = new Float64Array(kh * 256);
  const ch = new Float64Array(256 * kh), lq = new Float64Array(256 * 256), c0 = new Float64Array(k);
  const taus = mode === 0 ? [0, 1, 2].map((e) => tauList(k, e)) : null;
  for (let w = 0; w < Nh; w++) {
    const o = w * 256 * k;
    for (let t = 0; t < 256; t++) {
      const ft = mode === 0 ? Math.floor(((n * t) % 15) / 5) : 0;
      for (let p = 0; p < k; p++) ch[t * kh + p] = c[o + t * k + (ft ? taus[ft][p] : p)];
      ch[t * kh + k] = 1;
    }
    for (let i = 0; i < 65536; i++) lq[i] = logp[w * 65536 + i];
    wG.fill(0); wR.fill(0);
    acc(wG, 0, kh, kh, kh, ch, 0, 1, kh, 256, ch, 0, kh, true);
    acc(wR, 0, 256, kh, 256, ch, 0, 1, kh, 256, lq, 0, 256, false);
    addInto(GL, wG); addInto(Rl, wR);
    for (let i = 0; i < k; i++) c0[i] = c0[i] + c[o + i];
  }
  for (let i = 0; i < k; i++) c0[i] = c0[i] / Nh;
  mirror(GL, kh);
  const l = CHOL(GL, kh);
  if (!l.L) return { refused: 'cholesky', row: l.row, c0 };
  const Bt = SOLVE(l.L, Rl, kh, 256), W = new Float64Array(256 * k), w0 = new Float64Array(256);
  for (let v = 0; v < 256; v++) { for (let m = 0; m < k; m++) W[v * k + m] = Bt[m * 256 + v]; w0[v] = Bt[k * 256 + v]; }
  return { refused: null, W, w0, c0, GL, Bt };
}
// the tables of 5.7 of a kernel law
function tablesOf(name, k, r, ro) {
  const beat = name === 'beat1' || name === 'beat5', P = name === 'free1' ? 1 : 5, b = new Float64Array(P * k), A = new Float64Array(P * k * k);
  for (let j = 0; j < P; j++) { if (j < r.A.length) { A.set(r.A[j], j * k * k); b.set(r.b[j], j * k); } else A.set(eye(k), j * k * k); }
  return { mode: beat ? 0 : 1, k, P, n: name === 'beat5' ? 5 : 1, g: beat ? k / 3 : 0, V: r.Vs[0], c0: ro.c0, b, E: r.E[0], A, W: ro.W, w0: ro.w0 };
}

// ================================================================ the process (7.8)
// c: coordinates of the read's windows; Hp = 0: alone
HANDLERS.process = ({ T, c, ctx, w0, w1, Hp, trackMax }) => {
  const { mode, k, P, n, g, c0, b, E, A, W, w0: ww } = T, per = mode === 0 ? 15 : P, lg = new Float64Array(256);
  let cc = new Float64Array(k), x = new Float64Array(k), tot = 0, refusals = 0, Lg = 0;
  const taus = mode === 0 ? [0, 1, 2].map((e) => tauList(k, e)) : null, keep = new Float64Array(k);
  for (let w = w0; w < w1; w++) {
    let s = 0, ws = 0;
    for (let i = 0; i < k; i++) cc[i] = c0[i];
    for (let t = 0; t <= 254; t++) {
      if (Hp && t % Hp === 0) {
        const f = mode === 0 ? Math.floor(s / 5) : 0, o = ((w - w0) * 256 + t) * k;
        for (let i = 0; i < k; i++) cc[i] = c[o + (f ? taus[f][i] : i)];
      }
      for (let v = 0; v < 256; v++) { let a = ww[v]; const o = v * k; for (let m = 0; m < k; m++) a = a + W[o + m] * cc[m]; lg[v] = a; }
      if (trackMax) for (let v = 0; v < 256; v++) if (Math.abs(lg[v]) > Lg) Lg = Math.abs(lg[v]);
      const v = ctx[w * 258 + 2 + t];
      let mx = lg[0]; for (let u = 1; u < 256; u++) if (lg[u] > mx) mx = lg[u];
      let se = 0; for (let u = 0; u < 256; u++) se = se + Math.exp(lg[u] - mx);
      ws = ws + (Math.log(se) - (lg[v] - mx)) / C_LN2;
      // the step; a refused step leaves c, s and t as before it
      const s0 = s; for (let i = 0; i < k; i++) keep[i] = cc[i];
      let ok = true;
      for (let q = 0; q < n && ok; q++) {
        const j = mode === 0 ? s % 5 : s % P;
        for (let i = 0; i < k; i++) {
          let a = b[j * k + i]; if (q === 0) a = a + E[v * k + i];
          const o = (j * k + i) * k; for (let m = 0; m < k; m++) a = a + A[o + m] * cc[m];
          x[i] = a; if (!Number.isFinite(a)) ok = false;
        }
        if (!ok) break;
        if (mode === 0 && j === 4) for (let i = 0; i < g; i++) { cc[g + i] = x[i]; cc[2 * g + i] = x[g + i]; cc[i] = x[2 * g + i]; }
        else for (let i = 0; i < k; i++) cc[i] = x[i];
        s = (s + 1) % per;
      }
      if (!ok) { refusals++; s = s0; for (let i = 0; i < k; i++) cc[i] = keep[i]; }
    }
    tot = tot + ws;
  }
  return { bp: tot / ((w1 - w0) * 255), refusals, Lg };
};
// bits of a log-probability file on the read's windows (7.4)
function bitsOf(logp, N, ctx) {
  const Nh = N / 2; let s = 0;
  for (let w = Nh; w < N; w++) { let ws = 0; for (let t = 0; t <= 254; t++) ws = ws + -logp[(w * 256 + t) * 256 + ctx[w * 258 + 2 + t]]; s = s + ws; }
  return (s / (Nh * 255)) / C_LN2;
}
function pairTable(ctx, N) {
  const Nh = N / 2, np = new Float64Array(65536), nu = new Float64Array(256);
  for (let w = 0; w < Nh; w++) for (let t = 0; t <= 254; t++) { const r = w * 258 + 1 + t; np[ctx[r] * 256 + ctx[r + 1]]++; nu[ctx[r]]++; }
  let s = 0;
  for (let w = Nh; w < N; w++) {
    let ws = 0;
    for (let t = 0; t <= 254; t++) { const r = w * 258 + 1 + t, p1 = nu[ctx[r]] + 128, p2 = np[ctx[r] * 256 + ctx[r + 1]] + 0.5; ws = ws + (Math.log(p1) - Math.log(p2)) / C_LN2; }
    s = s + ws;
  }
  return s / (Nh * 255);
}

// ================================================================ fit.mjs, part 2: the key's reads (section E)
// INV (E.5.1). Returns {refused} or {Xi, det}
function INV(X) {
  const A = Float64Array.from(X), piv = new Int32Array(D), row = new Float64Array(D);
  let det = 1;
  for (let c = 0; c < D; c++) {
    let p = c;
    for (let r = c + 1; r < D; r++) if (Math.abs(A[r * D + c]) > Math.abs(A[p * D + c])) p = r;
    piv[c] = p;
    const oc = c * D;
    if (p !== c) { const op = p * D; for (let j = 0; j < D; j++) { const x = A[oc + j]; A[oc + j] = A[op + j]; A[op + j] = x; } det = -det; }
    const pv = A[oc + c];
    if (pv === 0) return { refused: 'pivot' };
    if (pv < 0) det = -det;
    const pinv = 1 / pv;
    A[oc + c] = 1;
    for (let j = 0; j < D; j++) { A[oc + j] = A[oc + j] * pinv; row[j] = A[oc + j]; }
    for (let r = 0; r < D; r++) {
      if (r === c) continue;
      const o = r * D, f = A[o + c];
      A[o + c] = 0;
      for (let j = 0; j < D; j++) A[o + j] = A[o + j] - f * row[j];
    }
  }
  for (let c = D - 1; c >= 0; c--) if (piv[c] !== c) { const p = piv[c]; for (let r = 0; r < D; r++) { const o = r * D, x = A[o + c]; A[o + c] = A[o + p]; A[o + p] = x; } }
  return { refused: null, Xi: A, det };
}
function powerEstimate(X) {
  const v = new Float64Array(D).fill(1 / Math.sqrt(192)), w = new Float64Array(D), z = new Float64Array(D);
  let al = 0;
  for (let it = 0; it < 30; it++) {
    for (let i = 0; i < D; i++) { let s = 0; const o = i * D; for (let k = 0; k < D; k++) s = s + X[o + k] * v[k]; w[i] = s; }
    z.fill(0);
    for (let i = 0; i < D; i++) { const o = i * D, a = w[i]; for (let k = 0; k < D; k++) z[k] = z[k] + X[o + k] * a; }
    let s = 0; for (let k = 0; k < D; k++) s = s + z[k] * z[k];
    const n = Math.sqrt(s); al = Math.sqrt(n);
    for (let k = 0; k < D; k++) v[k] = z[k] / n;
  }
  return al;
}
const SQD = Math.sqrt(192), gD = (192 * C_U) / (1 - 192 * C_U), gD1 = (193 * C_U) / (1 - 193 * C_U);
// POLAR (E.5): {refused} or every quantity of E.5.3 and E.5.4 with the key K
function POLAR(M) {
  let X = Float64Array.from(M), unscaled = false, m0 = 0, inversions = 0, normM = 0, normMinv = 0, det = 0, kappa = 0, alpha = 0, beta = 0, Rm = null;
  for (let k = 1; k <= 9; k++) {
    const iv = INV(X); inversions++;
    if (iv.refused) return { refused: 'pivot' };
    const Xi = iv.Xi;
    if (k === 1) {
      normM = fro(X); normMinv = fro(Xi); det = iv.det;
      alpha = powerEstimate(X); beta = 1 / powerEstimate(Xi); kappa = alpha / beta;
      if (kappa > C_KAPPA) return { refused: 'kappa' };
    }
    let rule;
    if (k === 1) rule = 1 / Math.sqrt(alpha * beta);
    else if (k === 2) rule = Math.sqrt((2 * Math.sqrt(alpha * beta)) / (alpha + beta));
    else rule = 1 / Math.sqrt((m0 + 1 / m0) / 2);
    m0 = rule;
    const mu = unscaled ? 1 : rule, Y = new Float64Array(DD);
    for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) Y[i * D + j] = 0.5 * ((mu * X[i * D + j]) + (Xi[j * D + i] / mu));
    let ch = 0, nn = 0;
    for (let i = 0; i < DD; i++) { const e = Y[i] - X[i]; ch = ch + e * e; }
    for (let i = 0; i < DD; i++) nn = nn + Y[i] * Y[i];
    X = Y;
    if (Math.sqrt(ch) <= C_UNSCALE * Math.sqrt(nn)) unscaled = true;
    if (Math.sqrt(ch) <= C_EXIT * Math.sqrt(nn)) {
      const f = INV(X); inversions++;
      if (f.refused) return { refused: 'pivot' };
      Rm = new Float64Array(DD);
      for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) Rm[i * D + j] = 0.5 * (X[i * D + j] + f.Xi[j * D + i]);
      break;
    }
  }
  if (!Rm) return { refused: 'newton' };
  // E.5.3
  const T1 = MULTN(Rm, Rm);
  let so = 0; for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) { const e = T1[i * D + j] - (i === j ? 1 : 0); so = so + e * e; }
  const orth = Math.sqrt(so), T2 = MULTN(Rm, M);
  let ss = 0; for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) { const e = 0.5 * (T2[i * D + j] - T2[j * D + i]); ss = ss + e * e; }
  const sk = Math.sqrt(ss), Hs = new Float64Array(DD);
  for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) Hs[i * D + j] = 0.5 * (T2[i * D + j] + T2[j * D + i]);
  const ch = CHOL(Hs, D), t1 = gD * SQD, t2 = t1 * normM, t3 = sk + t2, t4 = normMinv * t3, e_R = orth + t4;
  const q = { refused: null, det, kabsch_lambda: null, kabsch_factor: null, kabsch_res: null, s_v: null, kappa_est: kappa, normM, normMinv, inversions,
    orth, skew_ratio: sk / normM, chol: ch.L !== null, e_R, e_K: e_R, K: Rm };
  if (det > 0) return q;
  // E.5.4
  if (!ch.L) return { refused: 'cholesky' };
  const L = ch.L, v = new Float64Array(D).fill(1 / SQD), y = new Float64Array(D), z = new Float64Array(D);
  let n = 0;
  for (let it = 0; it < 100; it++) {
    for (let i = 0; i < D; i++) { let s = 0; for (let k = 0; k < i; k++) s = s + L[i * D + k] * y[k]; y[i] = (v[i] - s) / L[i * D + i]; }
    for (let i = D - 1; i >= 0; i--) { let s = 0; for (let k = i + 1; k < D; k++) s = s + L[k * D + i] * z[k]; z[i] = (y[i] - s) / L[i * D + i]; }
    let s = 0; for (let i = 0; i < D; i++) s = s + z[i] * z[i];
    n = Math.sqrt(s); for (let i = 0; i < D; i++) v[i] = z[i] / n;
  }
  q.kabsch_lambda = 1 / n;
  const K = new Float64Array(DD);
  for (let i = 0; i < D; i++) { let u = 0; for (let k = 0; k < D; k++) u = u + Rm[i * D + k] * v[k]; for (let j = 0; j < D; j++) K[i * D + j] = Rm[i * D + j] - 2 * (u * v[j]); }
  const w = new Float64Array(D);
  let nv = 0, lam = 0, r2 = 0, w2 = 0;
  for (let i = 0; i < D; i++) nv = nv + v[i] * v[i];
  for (let i = 0; i < D; i++) { let s = 0; for (let k = 0; k < D; k++) s = s + Hs[i * D + k] * v[k]; w[i] = s; }
  for (let i = 0; i < D; i++) lam = lam + v[i] * w[i];
  for (let i = 0; i < D; i++) { const r = w[i] - lam * v[i]; r2 = r2 + r * r; }
  for (let i = 0; i < D; i++) w2 = w2 + w[i] * w[i];
  const nr = Math.sqrt(r2), nw = Math.sqrt(w2), nH = fro(Hs);
  let sig = 0, LB = null, cfu = 0;
  for (const cf of [2, 1.25, 1 + Math.pow(2, -5)]) {
    sig = cf * lam;
    const B = new Float64Array(DD);
    for (let i = 0; i < D; i++) {
      const cv = (lam + 2 * sig) * v[i];
      for (let j = 0; j < D; j++) B[i * D + j] = ((Hs[i * D + j] - v[i] * w[j]) - w[i] * v[j]) + cv * v[j];
    }
    for (let i = 0; i < D; i++) B[i * D + i] = B[i * D + i] - sig;
    LB = CHOL(B, D).L;
    if (LB) { cfu = cf; break; }
  }
  if (!LB) return { refused: 'kabsch' };
  let nLB = 0; for (let i = 0; i < D; i++) for (let k = 0; k <= i; k++) nLB = nLB + LB[i * D + k] * LB[i * D + k];
  const dc = (2 * gD1) * nLB;
  const dB = ((2 * gD) * (((nH + 2 * nw) + lam) + 3 * sig)) + ((3 * Math.abs(nv - 1)) * ((nw + lam) + 2 * sig));
  const slo = (sig - dc) - dB, dH = (e_R + gD * (SQD + e_R)) * normM, den = (slo - dH) - lam;
  if (!(den > 0)) return { refused: 'kabsch' };
  const s_v = ((nr + (2 * gD) * nH) + dH) / den;
  q.e_K = ((e_R * (1 + 2 * Math.abs(nv - 1))) + (2 * Math.sqrt(2)) * s_v) + (3 * gD) * ((SQD + e_R) + 2);
  q.kabsch_factor = cfu; q.kabsch_res = nr; q.s_v = s_v; q.K = K;
  return q;
}
// eigenvalues of a symmetric matrix by E.6.1 and E.6.2
function HYP(a, b) { let x = Math.abs(a), y = Math.abs(b); if (x < y) { const t = x; x = y; y = t; } if (x === 0) return 0; const r = y / x; return x * Math.sqrt(1 + r * r); }
const SIGNED = (r, g) => (g >= 0 ? Math.abs(r) : -Math.abs(r));
function eigenvalues(S, n) {
  const a = Float64Array.from(S), d = new Float64Array(n), e = new Float64Array(n);
  for (let i = n - 1; i >= 1; i--) {
    const l = i - 1, oi = i * n;
    let h = 0, scale = 0;
    if (l > 0) {
      for (let k = 0; k <= l; k++) scale = scale + Math.abs(a[oi + k]);
      if (scale === 0) e[i] = a[oi + l];
      else {
        for (let k = 0; k <= l; k++) { a[oi + k] = a[oi + k] / scale; h = h + a[oi + k] * a[oi + k]; }
        let f = a[oi + l], g = f >= 0 ? -Math.sqrt(h) : Math.sqrt(h);
        e[i] = scale * g; h = h - f * g; a[oi + l] = f - g; f = 0;
        for (let j = 0; j <= l; j++) {
          g = 0;
          for (let k = 0; k <= j; k++) g = g + a[j * n + k] * a[oi + k];
          for (let k = j + 1; k <= l; k++) g = g + a[k * n + j] * a[oi + k];
          e[j] = g / h; f = f + e[j] * a[oi + j];
        }
        const hh = f / (h + h);
        for (let j = 0; j <= l; j++) {
          f = a[oi + j]; g = e[j] - hh * f; e[j] = g;
          for (let k = 0; k <= j; k++) a[j * n + k] = a[j * n + k] - ((f * e[k]) + (g * a[oi + k]));
        }
      }
    } else e[i] = a[oi + l];
  }
  e[0] = 0; for (let i = 0; i < n; i++) d[i] = a[i * n + i];
  for (let i = 1; i < n; i++) e[i - 1] = e[i];
  e[n - 1] = 0;
  for (let l = 0; l < n; l++) {
    let pass = 0;
    for (;;) {
      let m = l;
      while (m < n - 1) { const dd = Math.abs(d[m]) + Math.abs(d[m + 1]); if (Math.abs(e[m]) <= C_EPS * dd) break; m++; }
      if (m === l) break;
      if (pass === 60) throw new Error('implicit QL: 60 passes at one eigenvalue');
      pass++;
      let g = (d[l + 1] - d[l]) / (2 * e[l]), r = HYP(g, 1), s = 1, c = 1, p = 0, early = false;
      g = (d[m] - d[l]) + (e[l] / (g + SIGNED(r, g)));
      for (let i = m - 1; i >= l; i--) {
        const f = s * e[i], b = c * e[i];
        r = HYP(f, g); e[i + 1] = r;
        if (r === 0) { d[i + 1] = d[i + 1] - p; e[m] = 0; early = true; break; }
        s = f / r; c = g / r; g = d[i + 1] - p; r = ((d[i] - g) * s) + ((2 * c) * b); p = s * r; d[i + 1] = g + p; g = (c * r) - b;
      }
      if (early) continue;
      d[l] = d[l] - p; e[l] = g; e[m] = 0;
    }
  }
  return d;
}
function eigenphases(K) {
  const S = new Float64Array(DD);
  for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) S[i * D + j] = 0.5 * (K[i * D + j] + K[j * D + i]);
  return eigenvalues(S, D).map((d) => Math.acos(d > 1 ? 1 : d < -1 ? -1 : d)).sort();
}
const KEYFIELDS = ['refused', 'det', 'kabsch_lambda', 'kabsch_factor', 'kabsch_res', 's_v', 'kappa_est', 'normM', 'normMinv', 'inversions', 'orth', 'skew_ratio', 'chol', 'e_R', 'e_K', 'key_sha256', 'theta'],
  POOLFIELDS = ['scale', 'ta', 'tr', 'wt', 'def', 'defw', 'z', 'sc'];
// a key read from a cross-covariance: the output fields, the key into slot KS (when given), phases and tolerance
function readKey(M, KS, name, keysDir, fileTag, pooled) {
  let q;
  try { q = POLAR(M); } catch (e) { throw new Error(`key ${name}: ${e.message}`); }
  if (q.refused) return { fields: { ...Object.fromEntries((pooled ? [...KEYFIELDS, ...POOLFIELDS] : KEYFIELDS).map((n) => [n, null])), refused: q.refused }, refused: q.refused };
  let theta;
  try { theta = eigenphases(q.K); } catch (e) { throw new Error(`key ${name}: ${e.message}`); }
  if (KS) KS.set(q.K);
  const bytes = u8(q.K);
  if (keysDir) fs.writeFileSync(path.join(keysDir, fileTag + '.f64'), bytes);
  const f = { refused: null, det: q.det, kabsch_lambda: R(q.kabsch_lambda), kabsch_factor: R(q.kabsch_factor), kabsch_res: R(q.kabsch_res), s_v: R(q.s_v),
    kappa_est: R(q.kappa_est), normM: R(q.normM), normMinv: R(q.normMinv), inversions: q.inversions, orth: R(q.orth), skew_ratio: R(q.skew_ratio),
    chol: q.chol, e_R: R(q.e_R), e_K: R(q.e_K), key_sha256: sha256(bytes), theta: RL(theta) };
  const o = { fields: f, refused: null, det: q.det, inversions: q.inversions, theta, e_K: q.e_K, K: KS ? null : q.K };
  if (pooled) {
    const { Sigma, Vb, pmax } = pooled, ta = trace(Sigma);
    let tb = 0; for (let i = 0; i < D; i++) tb = tb + Vb[i];
    const tr = [], wt = [], def = [], defw = [], z = [], sc = [];
    let P = q.K;
    for (let p = 1; p <= pmax; p++) {
      if (p > 1) P = MUL(P, q.K);
      const t = trace(P);
      let ws = 0; for (let i = 0; i < D; i++) for (let k = 0; k < D; k++) ws = ws + P[i * D + k] * Sigma[k * D + i];
      const w = ws / ta;
      let s = 0; for (let i = 0; i < D; i++) s = s + Math.cos(p * theta[i]);
      tr.push(t); wt.push(w); def.push(192 - t); defw.push(192 * (1 - w)); z.push((t - (p % 2 ? 0 : 1)) / Math.sqrt(p)); sc.push(s);
    }
    Object.assign(f, { scale: R(Math.sqrt(tb) / Math.sqrt(ta)), ta: R(ta), tr: RL(tr), wt: RL(wt), def: RL(def), defw: RL(defw), z: RL(z), sc: RL(sc) });
    o.tr1 = tr[0]; o.def1 = def[0]; o.defw1 = defw[0];
  }
  return o;
}
class KeyCount {
  constructor() { this.keys = 0; this.refused = {}; this.neg = 0; this.inv = {}; }
  add(k) { this.keys++; if (k.refused) this.refused[k.refused] = (this.refused[k.refused] || 0) + 1; else { if (k.det < 0) this.neg++; this.inv[k.inversions] = (this.inv[k.inversions] || 0) + 1; } }
  finish(out) {
    const inv = {}; for (const n in this.inv) inv['inv' + n] = this.inv[n];
    out.finish(this.refused, 0, { keys: this.keys, keys_refused: Object.values(this.refused).reduce((s, v) => s + v, 0), det_neg: this.neg, inversions: inv });
  }
}
const mOf = (KA, a, KB, b) => 1 - dot(KA, KB, a * DD, b * DD, DD) / 192;
function dOf(A, B) { let s = 0; for (let i = 0; i < D; i++) { const e = A[i] - B[i]; s = s + e * e; } return s / 192; }

// ---------------------------------------------------------------- the carrier (E.4.4)
function rmsOf(x, N) {
  const mu = new Float64Array(D), SSc = new Float64Array(D);
  let SS = 0;
  for (let t = 1; t <= 255; t++) {
    mu.fill(0);
    for (let j = 0; j < N; j++) { const o = (j * 256 + t) * D; for (let c = 0; c < D; c++) mu[c] = mu[c] + x[o + c]; }
    for (let c = 0; c < D; c++) mu[c] = mu[c] / N;
    for (let j = 0; j < N; j++) { const o = (j * 256 + t) * D; for (let c = 0; c < D; c++) { const e = x[o + c] - mu[c], p = e * e; SS = SS + p; SSc[c] = SSc[c] + p; } }
  }
  const sg = new Float64Array(D); for (let c = 0; c < D; c++) sg[c] = Math.sqrt(SSc[c] / (255 * N));
  return { r: Math.sqrt(SS / (255 * N * 192)), sg };
}
function shapeE(sg) {
  const ord = Array.from({ length: D }, (_, i) => i).sort((a, b) => (sg[a] === sg[b] ? a - b : sg[b] - sg[a])), E = new Float64Array(DD);
  for (let b = 0; b < 64; b++) {
    const g = [0, 1, 2].map((i) => sg[ord[3 * b + i]]), sb = Math.sqrt(((g[0] * g[0] + g[1] * g[1]) + g[2] * g[2]) / 3);
    for (let i = 0; i < 3; i++) E[ord[3 * b + i] * D + 3 * b + i] = sb;
  }
  return E;
}
function readSchedule(file, steps) {
  const sab = readShared(file), dv = new DataView(sab), G = [];
  let at = 0;
  while (at < sab.byteLength) {
    need(at + 8 <= sab.byteLength, `${file}: a step's header is cut short`);
    const kind = dv.getUint32(at, true), zero = dv.getUint32(at + 4, true); at += 8;
    need((kind === 0 || kind === 1) && zero === 0, `${file}: a step's header is out of range`);
    const n = kind === 0 ? 576 : DD;
    need(at + 8 * n <= sab.byteLength, `${file}: a step is cut short`);
    const keep = G.length < steps, M = keep ? new Float64Array(DD) : null;
    if (keep) for (let i = 0; i < n; i++) {
      const v = dv.getFloat64(at + 8 * i, true);
      if (kind === 1) M[i] = v; else { const b = Math.floor(i / 9), r = Math.floor((i % 9) / 3), c = i % 3; M[(3 * b + r) * D + 3 * b + c] = v; }
    }
    at += 8 * n; G.push(M);
  }
  need(G.length >= steps, `${file}: ${G.length} steps, the read needs ${steps}`);
  return G;
}
// everything a carrier read shares: Bs (256 matrices), the centred v0 of each quarter, S0 of each quarter, c1 per amplitude
function carrierOf(a, x, N) {
  const { r, sg } = rmsOf(x, N), G = readSchedule(a.carrier, 255), B = shared(256 * DD), Nq = N / 4;
  const E = a.shape ? shapeE(sg) : null;
  let Bt = eye();
  for (let t = 0; t <= 255; t++) { B.set(E ? MUL(E, Bt) : Bt, t * DD); if (t < 255) Bt = MUL(G[t], Bt); }
  const v0 = new Gauss(a.vseed).fill(N * D), W = shared(N * D), S0 = shared(4 * DD);
  for (let q = 0; q < 4; q++) {
    const m = new Float64Array(D);
    for (let j = q * Nq; j < (q + 1) * Nq; j++) for (let c = 0; c < D; c++) m[c] = m[c] + v0[j * D + c];
    for (let c = 0; c < D; c++) m[c] = m[c] / Nq;
    for (let j = q * Nq; j < (q + 1) * Nq; j++) for (let c = 0; c < D; c++) W[j * D + c] = v0[j * D + c] - m[c];
    const w = W.subarray(q * Nq * D, (q + 1) * Nq * D);
    S0.set(cross(w, w, Nq), q * DD);
  }
  return { B, W, S0, c1: a.amps.map((v) => (E ? v : v * r)) };
}
// the quarter fit's cross-covariance at one position and lag: one matrix without a carrier, one an amplitude with it
function quarterM(x, N, q, t, l, car, cache) {
  const Nq = N / 4, get = (s) => {
    const key = q * 256 + s; let g = cache.get(key);
    if (!g) { g = { X: gather(x, s, q * Nq, (q + 1) * Nq).X, Y: null }; cache.set(key, g); if (cache.size > 40) cache.delete(cache.keys().next().value); }
    if (car && !g.Y) g.Y = cross(g.X, car.W.subarray(q * Nq * D, (q + 1) * Nq * D), Nq);
    return g;
  };
  const gx = get(t), gy = get(t + l), M = cross(gy.X, gx.X, Nq);
  if (!car) return [M];
  const Bt = car.B.subarray(t * DD, (t + 1) * DD), Bl = car.B.subarray((t + l) * DD, (t + l + 1) * DD), S0 = car.S0.subarray(q * DD, (q + 1) * DD);
  const P1 = MULNT(gy.Y, Bt), P2 = MULNT(Bl, gx.Y), P3 = MULNT(MUL(Bl, S0), Bt);
  return car.c1.map((c1) => {
    const c2 = c1 * c1, o = new Float64Array(DD);
    for (let i = 0; i < DD; i++) { const s = P1[i] + P2[i], u = c1 * s, w = c2 * P3[i]; o[i] = (M[i] + u) + w; }
    return o;
  });
}
// position keys: slot (amp * nT + (t - tlo)) * 4 + q of KS
HANDLERS.posKeys = ({ x, N, tlo, t0, t1, car, KS, nT, keysDir, label, suffixes }) => {
  const cache = new Map(), out = [];
  for (let q = 0; q < 4; q++) for (let t = t0; t < t1; t++) {
    quarterM(x, N, q, t, 1, car, cache).forEach((M, ia) => {
      const slot = (ia * nT + (t - tlo)) * 4 + q, tag = `position t=${t} q=${q}${suffixes[ia]}`;
      out.push({ ia, t, q, ...readKey(M, KS.subarray(slot * DD, (slot + 1) * DD), tag, keysDir, `${label}_position_${t}_${q}${suffixes[ia]}`) });
    });
  }
  return out;
};
HANDLERS.twinKeys = ({ x, N, ts, KS, i0, keysDir, label }) => {
  const out = [], Nq = N / 4;
  ts.forEach((t, i) => {
    for (let q = 0; q < 4; q++) {
      const X = gather(x, t, q * Nq, (q + 1) * Nq).X, Y = gather(x, t + 1, q * Nq, (q + 1) * Nq).X, Z = rollHalf(Y, Nq), slot = (i0 + i) * 4 + q;
      out.push({ t, q, ...readKey(cross(Z, X, Nq), KS.subarray(slot * DD, (slot + 1) * DD), `twin t=${t} q=${q}`, keysDir, `${label}_twin_${t}_${q}`) });
    }
  });
  return out;
};
// row i of the result is row (i + n/2) mod n: the twin's y side, already centred by the fit's own mean
function rollHalf(Y, n) { const Z = new Float64Array(n * D), h = n / 2; for (let i = 0; i < n; i++) { const j = (i + h) % n; Z.set(Y.subarray(j * D, (j + 1) * D), i * D); } return Z; }

HANDLERS.selfM = ({ KS, base, i0, i1, bad }) => {
  const o = [];
  for (let i = i0; i < i1; i++) for (let q = 0; q < 4; q++) { const a = base + i * 4 + q, b = base + i * 4 + (q + 1) % 4; o.push(bad[i * 4 + q] || bad[i * 4 + (q + 1) % 4] ? null : mOf(KS, a, KS, b)); }
  return o;
};
// rows i0 .. i1-1 of delta (p = 0 .. 33) and Gd (k = 1 .. Kg) on the keys seen through the position map
HANDLERS.deltaRows = ({ KS, base, map, i0, i1, bad, self, Kg }) => {
  const nT = map.length, out = [];
  const isBad = (i) => { const s = map[i] * 4; return bad[s] || bad[s + 1] || bad[s + 2] || bad[s + 3]; };
  for (let i = i0; i < i1; i++) {
    const a = map[i] * 4, delta = [], Gd = [];
    for (let p = 0; p <= 33 && i + p < nT; p++) {
      if (isBad(i) || isBad(i + p)) { delta.push(null); continue; }
      const b = map[i + p] * 4, tm = [];
      for (let q = 0; q < 4; q++) tm.push(mOf(KS, base + a + q, KS, base + b + (q + 2) % 4) - (self[a + q] + self[b + q]) / 2);
      delta.push((((tm[0] + tm[1]) + tm[2]) + tm[3]) / 4);
    }
    for (let k = 1; k <= Kg && i + k < nT; k++) {
      if (isBad(i) || isBad(i + k)) { Gd.push(null); continue; }
      const b = map[i + k] * 4; let s = 0;
      for (let q = 0; q < 4; q++) for (let r = 0; r < 4; r++) if (r !== q) s = s + mOf(KS, base + a + q, KS, base + b + r);
      Gd.push(s / 12);
    }
    out.push({ delta, Gd });
  }
  return out;
};
const has = (l) => l.length > 0 && l.every((v) => v !== null);
const medOrNull = (l) => (has(l) ? median(l) : null);
const maxAbs = (l) => { let m = Math.abs(l[0]); for (const v of l) if (Math.abs(v) > m) m = Math.abs(v); return m; };
const maxOf = (l) => { let m = l[0]; for (const v of l) if (v > m) m = v; return m; };
// DT (E.7): the detrended series and the medians it removed; null when a term is null or the series is shorter than the window
function DT(y, Wd) {
  if (!has(y)) return null;
  if (!Wd) return { y, med: null };
  const n = y.length; if (n < Wd) return null;
  const med = y.map((_, i) => { const s0 = Math.min(Math.max(i - (Wd - 1) / 2, 0), n - Wd); return median(y.slice(s0, s0 + Wd)); });
  return { y: y.map((v, i) => v - med[i]), med };
}
// every statistic of E.7 above the twin print, on the rows of delta, eps and Gd
function posStats(delta, eps, Gd, tlo, a) {
  const nT = delta.length, f = { t: delta.map((_, i) => tlo + i), delta: delta.map(RL), eps: eps.map(RL) };
  const unit = (l) => { const m = medOrNull(l.map((r) => (r[0] === null ? null : Math.abs(r[0])))); return m === null ? null : (C_MAD * m) / Math.sqrt(2); };
  const s_m = unit(delta), s_d = unit(eps);
  f.s_m = R(s_m); f.s_d = R(s_d);
  // the statistics of an absent parameter are written null
  for (const n of ['n_p', 'n_unequal', 'n_dip', 'n_repeat', 'S', 'E', 'V', 'vmax', 'Er', 'L', 'med_removed_a', 'med_removed_b', 'sb', 'cb', 'Lse', 'kurt', 'H', 'Vg', 'gmax', 'pairs', 'twin_mt', 'twin_mr', 'twin_ratio']) f[n] = null;
  if (a.Zu !== undefined) {
    const np = [], nu = [], nd = [], nr = [], S = [];
    for (let p = 1; p <= 32; p++) {
      const n = 255 - p - tlo;
      let u = 0, d = 0, r = 0, ok = s_m !== null;
      for (let i = 0; i < n && ok; i++) {
        const x = delta[i][p]; if (x === null) { ok = false; break; }
        const un = x > a.Zu * s_m;
        let dp = false;
        if (i < n - 1) { const l = delta[i][p - 1], h = delta[i][p + 1]; if (l === null || h === null) { ok = false; break; } dp = (l - x) > a.Zd * s_m && (h - x) > a.Zd * s_m; }
        if (un) u++; if (dp) d++; if (!un || dp) r++;
      }
      np.push(n); nu.push(ok ? u : null); nd.push(ok ? d : null); nr.push(ok ? r : null); S.push(ok && n > 0 ? r / n : null);
    }
    Object.assign(f, { n_p: np, n_unequal: nu, n_dip: nd, n_repeat: nr, S: RL(S) });
  }
  const c = a.cmp;
  if (a.vshifts) {
    const col = (s, end) => { const o = []; for (let t = tlo; t <= end; t++) { const x = eps[t - tlo][s], y = eps[t - tlo][c]; o.push(x === null || y === null || x === undefined || y === undefined ? null : x - y); } return o; };
    const b = col(2 * c, 254 - 2 * c), bb = DT(b, a.dwin), E = bb ? maxAbs(bb.y) : null, V = [], vmax = [], L = [], md = [], Lse = [];
    let sb = null, cb = null, kurt = null, mb = null;
    const nb = b.length;
    if (has(b)) {
      mb = median(b); sb = C_MAD * median(b.map((v) => Math.abs(v - mb)));
      const bm = meanOf(b); let vb = 0; for (const v of b) vb = vb + (v - bm) * (v - bm);
      let s = 0;
      for (let l = 1; l <= 30; l++) { let r = 0; for (let i = 0; i + l < nb; i++) r = r + (b[i] - bm) * (b[i + l] - bm); s = s + Math.max(r / vb, 0); }
      cb = 1 + 2 * s;
    }
    if (bb) {
      const m1 = meanOf(bb.y); let s2 = 0, s4 = 0;
      for (const v of bb.y) { const e = v - m1; s2 = s2 + e * e; } for (const v of bb.y) { const e = v - m1; s4 = s4 + e * e * e * e; }
      const m2 = s2 / nb, m4 = s4 / nb; kurt = m4 / (m2 * m2) - 3;
    }
    for (const s of a.vshifts) {
      const x = col(s, 254 - c), aa = DT(x, a.dwin);
      V.push(aa && E !== null ? aa.y.filter((v) => v > a.F * E).length : null);
      vmax.push(aa ? maxOf(aa.y) : null); L.push(medOrNull(x)); md.push(aa && aa.med ? median(aa.med) : null);
      Lse.push(cb === null || x.length === 0 ? null : (Math.sqrt(C_PI / 2) * sb) * Math.sqrt(cb / x.length));
    }
    Object.assign(f, { E: R(E), V, vmax: RL(vmax), Er: R(has(b) ? maxAbs(b) : null), L: RL(L), med_removed_a: RL(md), med_removed_b: R(bb && bb.med ? median(bb.med) : null),
      sb: R(sb), cb: R(cb), Lse: RL(Lse), kurt: R(kurt) });
  }
  if (a.gshift) {
    let H = null, okH = true, pairs = 0;
    const ser = (s, k) => { const o = []; for (let t = tlo; t <= 254 - c - k; t++) { const x = Gd[t - tlo + s][k - 1], y = Gd[t - tlo][k - 1]; o.push(x === null || y === null ? null : x - y); } return DT(o, a.dwin); };
    for (let k = 1; k <= a.Kg; k++) { const o = ser(c, k); if (!o) { okH = false; continue; } pairs += o.y.length; const m = maxAbs(o.y); if (H === null || m > H) H = m; }
    if (!okH) { H = null; pairs = 0; for (let k = 1; k <= a.Kg; k++) pairs += Math.max(0, 255 - c - k - tlo); }
    const Vg = [], gmax = [];
    for (const s of a.gshift) {
      let n = 0, m = null, ok = H !== null;
      for (let k = 1; k <= a.Kg && ok; k++) { const o = ser(s, k); if (!o) { ok = false; break; } for (const v of o.y) if (Math.abs(v) > a.F * H) n++; const q = maxAbs(o.y); if (m === null || q > m) m = q; }
      Vg.push(ok ? n : null); gmax.push(ok ? m : null);
    }
    Object.assign(f, { H: R(H), Vg, gmax: RL(gmax), pairs });
  }
  return f;
}
const KEYSPEC = { x: { t: 'str', req: true }, label: { t: 'str', req: true }, tlo: { t: 'int', req: true }, out: { t: 'str', req: true },
  carrier: { t: 'str' }, vseed: { t: 'seed' }, amps: { t: 'reals' }, shape: { t: 'flag' } };
function carrierArgs(a) {
  if (a.carrier) need(a.vseed !== undefined && a.amps, '--carrier needs --vseed and --amps');
  else need(a.vseed === undefined && !a.amps && !a.shape, '--vseed, --amps and --shape go with --carrier');
}
const carrierTag = (a) => (a.carrier ? a.amps.map((v) => `_${path.basename(a.carrier)}_${toHex(v)}`) : ['']);
const carrierFields = (a, ia) => (a.carrier ? { carrier: path.basename(a.carrier), amp: R(a.amps[ia]) } : {});

async function cmdPosition(argv) {
  const a = parseArgs(argv, { ...KEYSPEC, Zu: { t: 'real' }, Zd: { t: 'real' }, vshifts: { t: 'ints' }, cmp: { t: 'int' }, F: { t: 'real' }, gshift: { t: 'ints' }, Kg: { t: 'int' },
    dwin: { t: 'int' }, twins: { t: 'ints' }, 'perm-seed': { t: 'seed' }, nperm: { t: 'int' }, keys: { t: 'str' } });
  carrierArgs(a);
  need(a.tlo <= 254, '--tlo out of range');
  need((a.Zu === undefined) === (a.Zd === undefined), '--Zu and --Zd go together');
  if (a.vshifts || a.gshift) {
    need(a.cmp !== undefined && a.F !== undefined, '--vshifts and --gshift need --cmp and --F');
    need(a.cmp >= 1 && 2 * a.cmp <= 33, '--cmp out of range');
    for (const s of [...(a.vshifts || []), ...(a.gshift || [])]) need(s >= 1 && s <= a.cmp, 'a shift is out of range (1 .. --cmp)');
  }
  need((a.gshift === undefined) === (a.Kg === undefined), '--gshift and --Kg go together');
  if (a.Kg !== undefined) need(a.Kg >= 1, '--Kg out of range');
  if (a.dwin !== undefined) need(a.dwin % 2 === 1, '--dwin must be odd');
  need(a.nperm === undefined || (a['perm-seed'] !== undefined && a.nperm >= 1), '--nperm needs --perm-seed and a count of 1 or more');
  need(!(a.twins && a.carrier), '--twins is not defined for a carrier');
  if (a.twins) for (const t of a.twins) need(t >= a.tlo && t <= 254, 'a twin position is out of range');
  const { x, N } = readStage(a.x, 16), tlo = a.tlo, nT = 255 - tlo, car = a.carrier ? carrierOf(a, x, N) : null, nA = a.carrier ? a.amps.length : 1;
  if (a.keys) fs.mkdirSync(a.keys, { recursive: true });
  const KS = shared(nA * nT * 4 * DD), sfx = carrierTag(a), jobs = [];
  for (const [i0, i1] of chunksOf(nT, 8)) jobs.push({ x, N, tlo, t0: tlo + i0, t1: tlo + i1, car, KS, nT, keysDir: a.keys, label: a.label, suffixes: sfx });
  const keys = (await pool.run('posKeys', jobs)).flat(), out = new Out('position', a.label, a.out), cnt = new KeyCount();
  let twin = null;
  if (a.twins) {
    const TS = shared(a.twins.length * 4 * DD);
    const tk = (await pool.run('twinKeys', chunksOf(a.twins.length, 2).map(([i0, i1]) => ({ x, N, ts: a.twins.slice(i0, i1), KS: TS, i0, keysDir: a.keys, label: a.label })))).flat();
    twin = { TS, tk };
  }
  for (let ia = 0; ia < nA; ia++) {
    const base = ia * nT * 4, bad = new Uint8Array(nT * 4), th = new Array(nT * 4).fill(null);
    const mine = keys.filter((k) => k.ia === ia).sort((u, v) => u.t - v.t || u.q - v.q);
    for (const k of mine) {
      cnt.add(k); const s = (k.t - tlo) * 4 + k.q; if (k.refused) bad[s] = 1; else th[s] = k.theta;
      out.line('position', { t: k.t, q: k.q, ...carrierFields(a, ia), ...k.fields });
    }
    if (twin && ia === 0) for (const k of twin.tk) { cnt.add(k); out.line('twin', { t: k.t, q: k.q, ...k.fields }); }
    const self = (await pool.run('selfM', chunksOf(nT, 32).map(([i0, i1]) => ({ KS, base, i0, i1, bad })))).flat();
    const selfD = []; for (let i = 0; i < nT; i++) for (let q = 0; q < 4; q++) { const A = th[i * 4 + q], B = th[i * 4 + (q + 1) % 4]; selfD.push(A && B ? dOf(A, B) : null); }
    const statsOn = async (map) => {
      const rows = (await pool.run('deltaRows', chunksOf(nT, 16).map(([i0, i1]) => ({ KS, base, map, i0, i1, bad, self, Kg: a.gshift ? a.Kg : 0 })))).flat();
      const eps = map.map((s, i) => {
        const l = [];
        for (let p = 0; p <= 33 && i + p < nT; p++) {
          const A = s * 4, B = map[i + p] * 4, tm = [];
          for (let q = 0; q < 4; q++) { const u = th[A + q], v = th[B + (q + 2) % 4], sa = selfD[A + q], sb = selfD[B + q]; tm.push(u && v && sa !== null && sb !== null ? dOf(u, v) - (sa + sb) / 2 : null); }
          l.push(tm.includes(null) ? null : (((tm[0] + tm[1]) + tm[2]) + tm[3]) / 4);
        }
        return l;
      });
      return posStats(rows.map((r) => r.delta), eps, rows.map((r) => r.Gd), tlo, a);
    };
    const id = Array.from({ length: nT }, (_, i) => i), f = await statsOn(id);
    if (twin) {
      const medPairs = (get) => { const l = []; for (let i = 0; i < a.twins.length; i++) for (let q = 0; q < 4; q++) for (let r = q + 1; r < 4; r++) l.push(get(i, q, r)); return medOrNull(l); };
      const tb = twin.tk.map((k) => k.refused !== null);
      const mt = medPairs((i, q, r) => (tb[i * 4 + q] || tb[i * 4 + r] ? null : mOf(twin.TS, i * 4 + q, twin.TS, i * 4 + r)));
      const mr = medPairs((i, q, r) => { const s = (a.twins[i] - tlo) * 4; return bad[s + q] || bad[s + r] ? null : mOf(KS, base + s + q, KS, base + s + r); });
      Object.assign(f, { twin_mt: R(mt), twin_mr: R(mr), twin_ratio: R(mt === null || mr === null ? null : mt / mr) });
    }
    out.line('stats', { ...carrierFields(a, ia), ...f });
    if (a['perm-seed'] !== undefined) {
      const sm = new SplitMix(a['perm-seed']);
      for (let r = 1; r <= (a.nperm || 1); r++) out.line('stats', { ...carrierFields(a, ia), perm: a.nperm === undefined ? true : r, ...await statsOn(sm.permute(id.slice())) });
    }
  }
  cnt.finish(out);
}
function chunksOf(n, size) { const o = []; for (let a = 0; a < n; a += size) o.push([a, Math.min(n, a + size)]); return o; }

// ---------------------------------------------------------------- compose (E.8)
HANDLERS.composeT = ({ x, N, t, L, tlo, car, KS, bad, eK, reverse }) => {
  const cache = new Map(), C = [], M = [], dI = [], mL = [], extra = [], eps = [];
  let nM2 = 0, epsC = 0, dead = false;
  for (let q = 0; q < 4; q++) {
    M.push(quarterM(x, N, q, t, L, car, cache)[0]);
    let n2 = 0; for (let i = 0; i < D; i++) { let s = 0; for (let j = 0; j < D; j++) s = s + M[q][i * D + j] * M[q][i * D + j]; n2 = n2 + s; }
    if (q === 0 || n2 > nM2) nM2 = n2;
    const slots = Array.from({ length: L }, (_, s) => (t + (reverse ? L - 1 - s : s) - tlo) * 4 + q);
    const pk = readKey(M[q], null, `lag-${L} t=${t} q=${q}`);
    extra.push({ refused: pk.refused, det: pk.det, inversions: pk.inversions });
    if (slots.some((s) => bad[s])) { dead = true; C.push(null); dI.push(null); mL.push(null); continue; }
    let c = Float64Array.from(KS.subarray(slots[0] * DD, (slots[0] + 1) * DD)), ep = eK[slots[0]];
    for (let s = 1; s < L; s++) {
      c = MUL(KS.subarray(slots[s] * DD, (slots[s] + 1) * DD), c);
      const ek = eK[slots[s]];
      ep = (((1 + ek) * ep) + ek) + ((gD * (SQD + ek)) * (SQD + ep));
    }
    C.push(c); eps.push(ep); dI.push(1 - trace(c) / 192); mL.push(pk.refused ? null : mOf(c, 0, pk.K, 0));
  }
  if (dead) return { t, dead, e_m: [null, null, null], beta_m: [null, null, null], extra };
  epsC = eps[0]; for (const v of eps) if (v > epsC) epsC = v;
  const X = {}, Z = {}, XX = (a, b) => (X[a * 4 + b] ??= MULTN(C[a], M[b]));
  const AA = (a, b) => (Z[a * 4 + b] ??= (() => { const z = XX(a, b), o = new Float64Array(DD); for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) o[i * D + j] = (z[i * D + j] - z[j * D + i]) * 0.5; return o; })());
  const e_m = [], beta_m = [];
  for (const [[a, b], [c, e]] of [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]]) {
    const or = [[a, b, c, e], [a, b, e, c], [b, a, c, e], [b, a, e, c]];
    const A = or.map(([p, q, r, s]) => dot(AA(p, q), AA(r, s))), B = or.map(([p, q, r, s]) => dot(XX(p, q), XX(r, s)));
    const al = (((A[0] + A[1]) + A[2]) + A[3]) / 4, be = (((B[0] + B[1]) + B[2]) + B[3]) / 4;
    e_m.push(al / be); beta_m.push(be);
  }
  const eta = epsC + gD * (SQD + epsC), gS = (36872 * C_U) / (1 - 36872 * C_U), dl = ((((1 + eta) * (1 + eta)) * (1 + gS)) - 1) * nM2;
  let bmin = beta_m[0]; for (const v of beta_m) if (v < bmin) bmin = v;
  const emax = maxAbs(e_m), tauE = bmin > dl ? ((dl * (1 + emax)) / (bmin - dl)) + ((4 * C_U) * emax) : Infinity;
  return { t, e_m, beta_m, e: ((e_m[0] + e_m[1]) + e_m[2]) / 3, beta: ((beta_m[0] + beta_m[1]) + beta_m[2]) / 3, epsC, nM2, dl, bmin, tauE, dI, mL, extra };
};
function corr(x, y) {
  const mx = meanOf(x), my = meanOf(y); let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < x.length; i++) { const a = x[i] - mx, b = y[i] - my; sxy = sxy + a * b; sxx = sxx + a * a; syy = syy + b * b; }
  return sxy / Math.sqrt(sxx * syy);
}
function unitOf(rows) { // rows: per t the three values
  if (!rows.length || rows.some((r) => r.includes(null))) return { d: null, rho: null, u: null };
  const df = []; for (const r of rows) for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) df.push(Math.abs(r[a] - r[b]));
  const d = (C_MAD * median(df)) / Math.sqrt(6), c = [0, 1, 2].map((m) => rows.map((r) => r[m]));
  let rho = ((corr(c[0], c[1]) + corr(c[0], c[2])) + corr(c[1], c[2])) / 3;
  if (rho < 0) rho = 0; if (rho > 0.5) rho = 0.5;
  const n1 = 2 * rho, n2 = 1 + n1, n3 = 1 - rho;
  return { d, rho, u: d * Math.sqrt(n2 / n3) };
}
async function cmdCompose(argv) {
  const a = parseArgs(argv, { ...KEYSPEC, len: { t: 'int', req: true }, reverse: { t: 'flag' } });
  carrierArgs(a);
  need(!a.amps || a.amps.length === 1, 'compose takes one amplitude');
  need(a.len >= 1 && a.tlo + a.len <= 255, '--len or --tlo out of range');
  const { x, N } = readStage(a.x, 16), tlo = a.tlo, nT = 255 - tlo, car = a.carrier ? carrierOf(a, x, N) : null, KS = shared(nT * 4 * DD);
  const keys = (await pool.run('posKeys', chunksOf(nT, 8).map(([i0, i1]) => ({ x, N, tlo, t0: tlo + i0, t1: tlo + i1, car, KS, nT, label: a.label, suffixes: carrierTag(a) })))).flat();
  const bad = new Uint8Array(nT * 4), eK = new Float64Array(nT * 4), cnt = new KeyCount(), out = new Out('compose', a.label, a.out);
  for (const k of keys) { cnt.add(k); const s = (k.t - tlo) * 4 + k.q; if (k.refused) bad[s] = 1; else eK[s] = k.e_K; }
  const jobs = []; for (let t = tlo; t <= 255 - a.len; t++) jobs.push({ x, N, t, L: a.len, tlo, car, KS, bad, eK, reverse: !!a.reverse });
  const res = await pool.run('composeT', jobs), id = carrierFields(a, 0);
  for (const r of res) {
    for (const k of r.extra) cnt.add(k);
    if (r.dead) { out.line('compose', { t: r.t, ...id, refused: 'key' }); continue; }
    out.line('compose', { t: r.t, ...id, e_m: RL(r.e_m), beta_m: RL(r.beta_m), e_t: R(r.e), beta_t: R(r.beta), epsC_t: R(r.epsC), nM2_t: R(r.nM2), dl_t: R(r.dl), bmin_t: R(r.bmin), tauE_t: R(r.tauE),
      one_minus_tr: RL(r.dI), m_polar: RL(r.mL) });
  }
  const ue = unitOf(res.map((r) => r.e_m)), ub = unitOf(res.map((r) => r.beta_m));
  out.line('stats', { ...id, units: true, dE: R(ue.d), rho: R(ue.rho), uE: R(ue.u), dB: R(ub.d), rhoB: R(ub.rho), uB: R(ub.u) });
  cnt.finish(out);
}

// ---------------------------------------------------------------- pooled fits (E.4.2, E.4.3, E.9)
HANDLERS.groupFit = ({ x, y, lag, T, g, Ng, PS, QS, twin }) => {
  const M = new Float64Array(DD), S = new Float64Array(DD), Vb = new Float64Array(D), Mt = new Float64Array(DD), Vt = new Float64Array(D), sx = [], sy = [], V = [];
  T.forEach((t, i) => {
    const X = gather(x, t, g * Ng, (g + 1) * Ng), Y = gather(y, t + lag, g * Ng, (g + 1) * Ng), P = cross(Y.X, X.X, Ng), Q = new Float64Array(DD), v = diagOf(Y.X, Ng);
    acc(Q, 0, D, D, D, X.X, 0, 1, D, Ng, X.X, 0, D, true); mirror(Q, D);
    PS.set(P, (i * 16 + g) * DD); QS.set(Q, (i * 16 + g) * DD);
    addInto(M, P); addInto(S, Q); addInto(Vb, v); sx.push(X.sm); sy.push(Y.sm); V.push(v);
    if (twin) { const Z = rollHalf(Y.X, Ng); addInto(Mt, cross(Z, X.X, Ng)); addInto(Vt, diagOf(Z, Ng)); }
  });
  return { M, S, Vb, Mt, Vt, sx, sy, V };
};
function diagOf(Y, n) { const v = new Float64Array(D); for (let j = 0; j < n; j++) for (let r = 0; r < D; r++) { const e = Y[j * D + r]; v[r] = v[r] + e * e; } return v; }
function fullFit(G, T, N, PS, QS) {
  const M = new Float64Array(DD), S = new Float64Array(DD), Vb = new Float64Array(D), ng = N / 16, F = new Float64Array(DD), Q = new Float64Array(DD), a = [], b = [];
  T.forEach((t, i) => {
    const am = new Float64Array(D), bm = new Float64Array(D), v = new Float64Array(D);
    for (let g = 0; g < 16; g++) { addInto(am, G[g].sx[i]); addInto(bm, G[g].sy[i]); }
    for (let c = 0; c < D; c++) { am[c] = am[c] / N; bm[c] = bm[c] / N; }
    F.fill(0); Q.fill(0);
    for (let g = 0; g < 16; g++) {
      const o = (i * 16 + g) * DD, da = new Float64Array(D), db = new Float64Array(D);
      for (let c = 0; c < D; c++) { da[c] = G[g].sx[i][c] / ng - am[c]; db[c] = G[g].sy[i][c] / ng - bm[c]; }
      for (let r = 0; r < D; r++) {
        for (let c = 0; c < D; c++) {
          const k = r * D + c;
          F[k] = F[k] + (PS[o + k] + ng * (db[r] * da[c]));
          Q[k] = Q[k] + (QS[o + k] + ng * (da[r] * da[c]));
        }
        v[r] = v[r] + (G[g].V[i][r] + ng * (db[r] * db[r]));
      }
    }
    addInto(M, F); addInto(S, Q); addInto(Vb, v); a.push(am); b.push(bm);
  });
  return { M, S, Vb, a, b };
}
HANDLERS.fullTwin = ({ x, y, lag, t, N, a, b }) => {
  const X = new Float64Array(N * D), Y = new Float64Array(N * D);
  for (let j = 0; j < N; j++) { const ox = (j * 256 + t) * D, oy = (((j + N / 2) % N) * 256 + t + lag) * D; for (let c = 0; c < D; c++) { X[j * D + c] = x[ox + c] - a[c]; Y[j * D + c] = y[oy + c] - b[c]; } }
  return { P: cross(Y, X, N), v: diagOf(Y, N) };
};
HANDLERS.pooledKey = ({ M, Sigma, Vb, pmax, name, keysDir, tag, wantK }) => { const k = readKey(M, null, name, keysDir, tag, { Sigma, Vb, pmax }); if (!wantK) k.K = null; return k; };
// the seventeen fits (0 .. 15 the groups, 16 the full fit) and their keys; with twin, seventeen twin keys
async function pooledKeys({ x, y, lag, T, N, twin, pmax, kind, idx, a }) {
  const Ng = N / 16, PS = pooledKeys.PS && pooledKeys.PS.length === T.length * 16 * DD ? pooledKeys.PS : shared(T.length * 16 * DD), QS = pooledKeys.QS && pooledKeys.QS.length === PS.length ? pooledKeys.QS : shared(PS.length);
  pooledKeys.PS = PS; pooledKeys.QS = QS;
  const G = await pool.run('groupFit', Array.from({ length: 16 }, (_, g) => ({ x, y, lag, T, g, Ng, PS, QS, twin }))), f = fullFit(G, T, N, PS, QS);
  const job = (fit, kd, M, S, Vb) => ({ M, Sigma: S, Vb, pmax, name: `${kd} ${idx} ${fit}`, keysDir: a.keys, tag: `${a.label}_${kd}_${idx}_${fit}`, wantK: kind === 'between' && kd === kind });
  const jobs = G.map((g, i) => job(i, kind, g.M, g.S, g.Vb)); jobs.push(job('full', kind, f.M, f.S, f.Vb));
  if (twin) {
    const ft = await pool.run('fullTwin', T.map((t, i) => ({ x, y, lag, t, N, a: f.a[i], b: f.b[i] }))), M = new Float64Array(DD), V = new Float64Array(D);
    for (const r of ft) { addInto(M, r.P); addInto(V, r.v); }
    G.forEach((g, i) => jobs.push(job(i, 'pooled-twin', g.Mt, g.S, g.Vt))); jobs.push(job('full', 'pooled-twin', M, f.S, V));
  }
  const k = await pool.run('pooledKey', jobs);
  return { keys: k.slice(0, 17), twins: k.slice(17) };
}
const FITORDER = [16, ...Array.from({ length: 16 }, (_, i) => i)], fitName = (i) => (i === 16 ? 'full' : i);
function positions(a, top) { const T = []; for (let t = a.tlo; t <= Math.min(a.tend, top); t += a.tstep) T.push(t); need(T.length > 0, 'no position is left to read'); return T; }
async function cmdLags(argv) {
  const a = parseArgs(argv, { x: { t: 'str', req: true }, label: { t: 'str', req: true }, tlo: { t: 'int', req: true }, tstep: { t: 'int', req: true }, tend: { t: 'int', req: true },
    kmax: { t: 'int', req: true }, twins: { t: 'flag' }, keys: { t: 'str' }, out: { t: 'str', req: true } });
  need(a.tstep >= 1 && a.tend <= 255 && a.kmax >= 1 && a.tlo + a.kmax <= 255, 'a position, step or lag is out of range');
  const { x, N } = readStage(a.x, 16), out = new Out('lags', a.label, a.out), cnt = new KeyCount(), all = [];
  if (a.keys) fs.mkdirSync(a.keys, { recursive: true });
  for (let k = 1; k <= a.kmax; k++) {
    const r = await pooledKeys({ x, y: x, lag: k, T: positions(a, 255 - k), N, twin: !!a.twins, pmax: k === 1 ? 33 : 1, kind: 'lag', idx: k, a });
    all.push(r.keys);
    for (const i of FITORDER) { cnt.add(r.keys[i]); out.line('lag', { fit: fitName(i), k, ...r.keys[i].fields }); }
    if (a.twins) for (const i of FITORDER) { cnt.add(r.twins[i]); out.line('pooled-twin', { fit: fitName(i), k, ...r.twins[i].fields }); }
  }
  for (const i of FITORDER) {
    const r = all.map((ks) => (ks[i].refused ? null : ks[i].tr1 / 192)), h = [];
    for (let k = 2; k <= a.kmax - 1; k++) { const l = r[k - 2], m = r[k - 1], u = r[k]; h.push(l === null || m === null || u === null ? null : m - Math.max(l, u)); }
    out.line('stats', { fit: fitName(i), r: RL(r), def: RL(all.map((ks) => (ks[i].refused ? null : ks[i].def1))), defw: RL(all.map((ks) => (ks[i].refused ? null : ks[i].defw1))), h: RL(h) });
  }
  cnt.finish(out);
}
async function cmdBetween(argv) {
  const a = parseArgs(argv, { files: { t: 'strs', req: true }, label: { t: 'str', req: true }, tlo: { t: 'int', req: true }, tstep: { t: 'int', req: true }, tend: { t: 'int', req: true },
    pmax: { t: 'int', req: true }, twins: { t: 'flag' }, keys: { t: 'str' }, out: { t: 'str', req: true } });
  need(a.files.length >= 2, '--files needs two files or more'); need(a.tstep >= 1 && a.tend <= 255 && a.pmax >= 1, 'a position, step or --pmax is out of range');
  const T = positions(a, 255), out = new Out('between', a.label, a.out), cnt = new KeyCount(), W = a.files.length, keys = [null];
  if (a.keys) fs.mkdirSync(a.keys, { recursive: true });
  let A = readStage(a.files[0], 16);
  for (let w = 1; w <= W - 1; w++) {
    const B = readStage(a.files[w], 16); need(B.N === A.N, 'the files disagree on the count of windows');
    const r = await pooledKeys({ x: A.x, y: B.x, lag: 0, T, N: A.N, twin: !!a.twins, pmax: 33, kind: 'between', idx: w, a });
    keys.push(r.keys);
    for (const i of FITORDER) { cnt.add(r.keys[i]); out.line('between', { fit: fitName(i), w, ...r.keys[i].fields }); }
    if (a.twins) for (const i of FITORDER) { cnt.add(r.twins[i]); out.line('pooled-twin', { fit: fitName(i), w, ...r.twins[i].fields }); }
    A = B;
  }
  const ip = (u, g, v, h) => { const p = keys[u][g], q = keys[v][h]; return p.refused || q.refused ? null : dot(p.K, q.K); };
  const self = keys.map((_, w) => (w === 0 ? null : Array.from({ length: 8 }, (_, g) => { const v = ip(w, g, w, g + 8); return v === null ? null : v / 192; })));
  const lOf = {}, lg = (u, v) => (lOf[u + ',' + v] ??= Array.from({ length: 8 }, (_, g) => {
    const p = ip(u, g, v, g + 8), q = ip(u, g + 8, v, g), aa = self[u][g], bb = self[v][g];
    return p === null || q === null || aa === null || bb === null ? null : 1 - ((p + q) / 384) / Math.sqrt(aa * bb);
  }));
  const tst = (l) => (l.includes(null) ? null : meanOf(l) / (sampleSd(l) / Math.sqrt(8)));
  for (let w = 1; w <= W - 1; w++) { const s = self[w], ok = !s.includes(null); out.line('stats', { w, aAA: RL(s), aAA_mean: R(ok ? meanOf(s) : null), aAA_sd: R(ok ? sampleSd(s) : null) }); }
  for (let w = 1; w <= W - 1; w++) for (let p = 1; p <= a.pmax + 1 && w + p <= W - 1; p++) {
    const l = lg(w, w + p), f = { w, p, l: RL(l), Tst: R(tst(l)), Tdip_lo: null, Tdip_hi: null };
    if (p <= a.pmax) {
      const dip = (r) => { if (r < 1 || w + r > W - 1) return undefined; const m = lg(w, w + r); return tst(m.map((v, i) => (v === null || l[i] === null ? null : v - l[i]))); };
      const lo = dip(p - 1), hi = dip(p + 1);
      f.Tdip_lo = R(lo); f.Tdip_hi = R(hi);
    }
    out.line('stats', f);
  }
  cnt.finish(out);
}
async function cmdRms(argv) {
  const a = parseArgs(argv, { x: { t: 'str', req: true }, out: { t: 'str', req: true } }), { x, N } = readStage(a.x, 16), { r, sg } = rmsOf(x, N);
  const out = new Out('rms', undefined, a.out);
  out.line('stats', { r: R(r), sg: RL(sg) });
  out.finish({}, 0, NOKEYS);
}
// ================================================================ fit.mjs, part 3: the commands of section 10
const KLIST = [2, 3, 4, 8, 16, 32], KNAMED = [2, 4, 8, 16, 32];
const LAB = { label: { t: 'str', req: true }, out: { t: 'str', req: true } };
const S1 = { t: 'str', req: true }, I1 = { t: 'int', req: true };
const count = (o, c) => { o[c] = (o[c] || 0) + 1; };

// ---------------------------------------------------------------- section 11 at a command's own sizes, each formula as written
const cJ = (n) => 20 * (n * (n - 1) / 2) * (8 * n + 16) + n ** 2, cF = (k) => D * D * k + D * k ** 2, cT = (k) => D * D * k + D * k, cL = (m, k) => m ** 3 / 6 + 2 * m ** 2 * k;
const cMS = (kp, nV) => kp * (kp + 1) + kp ** 2 + 2 * kp + 2 + 2 * nV * kp, cTU = (kp, nV) => 90 * (cMS(kp, nV) + 4 * kp ** 3 + 2 * nV * kp ** 2), cFR = (kp, nV) => 3 * nV * kp ** 2 + cJ(kp) + 2 * kp ** 3;
const COST = {
  // R1 to R4 of one set and stage; solves: the JACOBI of D made
  charts: (Nh, solves, place) => { const Xh = Nh * 256, Ph = Nh * 255; return Xh * (3 * D + D * (D + 1) / 2) + solves * cJ(D) + (Ph * (4 * D + D * D) + 255 * D * D + 97738294 + D * D) + (place ? Xh * D + 4 * D * (D + 1) : 0); },
  MA: (k) => 5 * (4 * cF(k) + 2 * cT(k) + 4.5 * k ** 3),
  LAW: (k, nV) => 30 * (3 * cF(k) + 2 * D * k + 2 * nV * D * k) + cL(nV + k, k) + cL(3 * (nV - 1) + 3 * (k + 1), k) + cL(3 * (nV - 1) + 15 * (k + 1), k) + cL(nV - 1 + 5 * (k + 1), k) + cL(nV + k, k)
    + 2 * (30 * (4 * k ** 3 + 2 * nV * k ** 2) + 3 * nV * k ** 2 + cJ(k) + 2 * k ** 3),
  r5: (Nh, nV) => 2 * 2 * (Nh * 256 * D + Nh * 255 * (73920 + 2 * D) + 2 * Nh * 241 * 32 * D + 28 * Nh * D + 2 * Nh * (73920 + 2 * D) + 44 * (73920 + 2 * D + 2 * nV * D)),
  r6: (nV) => { let s = 0; for (const h of [1, 2, 4, 8, 16]) { const mb = (nV - 1) * h + 1; s += mb ** 3 / 6 + 4 * D * mb ** 2 + 9 * D * D * mb + 4 * mb * D; } return 2 * s; },
  r7: (ks, named, nV) => { let a = 0, b = 0; for (const k of ks) a += COST.MA(k) + COST.LAW(k, nV); for (const k of named) b += COST.MA(k) + COST.LAW(k, nV) + cJ(k); return 2 * (200 * a + b); },
  r8: (ks) => { let s = 0; for (const k of ks) s += 2 * k ** 2 * D + 4 * k * D; return 200 * s; },
  m1: (Nh, ks, named, nV) => COST.r5(Nh, nV) + COST.r6(nV) + COST.r7(ks, named, nV) + COST.r8(ks),
  match: (k) => 200 * (42 * (2 * k ** 2 * D + 3 * k * D) + 2 * k * D * D + k * D),
  m4a: (N, kp, nV, ns) => {
    const real = N * 256 * D * kp + N * 255 * cMS(kp, nV) + cT(kp) + cJ(kp) + 90 * cMS(kp, nV) + cL(nV + kp, kp) + 2 * cTU(kp, nV) + cL(nV - 1 + 5 * (kp + 1), kp) + cL(nV + kp, kp) + 2 * cJ(kp);
    const shuf = 90 * cMS(kp, nV) + cL(3 * (nV - 1) + 15 * (kp + 1), kp) + cFR(kp, nV) + cTU(kp, nV) + cL(nV - 1 + 5 * (kp + 1), kp) + 90 * cMS(kp, nV) + cL(3 * (nV - 1) + 3 * (kp + 1), kp) + cFR(kp, nV) + cTU(kp, nV) + cL(nV + kp, kp);
    return 2 * (real + (ns + 1) * shuf);
  },
  fit: (N, k, nV) => N * 256 * D * k + N * 255 * cMS(k, nV) + cL(3 * (nV - 1) + 15 * (k + 1), k) + cL(nV - 1 + 5 * (k + 1), k) + cTU(k, nV) + cJ(k) + N / 2 * 256 * (k + 1) * (256 + (k + 2) / 2) + (k + 1) ** 3 / 6 + 2 * (k + 1) ** 2 * 256,
  m6: (Nh, k) => Nh * 256 * D * k + Nh * 255 * 5 * (5 * k ** 2 + 256 * k + 512 + k * D),
  appA: (k, nV) => { const m = 3 * (nV - 1) + 15 * (k + 1); return cJ(m) + m ** 3 + m ** 3 / 3 + cJ(3 * nV) + cJ(k + 1); },
};

// ---------------------------------------------------------------- windows
async function cmdWindows(argv) {
  const a = parseArgs(argv, { ...LAB, text: { t: 'str', req: true }, sha256: { t: 'str', req: true }, start: { t: 'int', req: true }, stride: { t: 'int', req: true }, count: { t: 'int', req: true } });
  need(/^[0-9a-fA-F]{64}$/.test(a.sha256), '--sha256: not 64 hexadecimal digits');
  const b = new Uint8Array(readShared(a.text)), sha = INPUTS[0].sha256;
  need(sha === a.sha256.toLowerCase(), `the text's sha256 is ${sha}, not the one given`);
  need(a.count >= 32 && a.count % 32 === 0, '--count must be a multiple of 32');
  need(a.start >= 1 && a.start + a.stride * (a.count - 1) + 257 <= b.length, 'a window or its context leaves the text');
  const win = Buffer.alloc(a.count * 256), ctx = Buffer.alloc(a.count * 258);
  for (let w = 0; w < a.count; w++) { const s = a.start + a.stride * w; win.set(b.subarray(s, s + 256), w * 256); ctx.set(b.subarray(s - 1, s + 257), w * 258); }
  writeOut(a.out + '.win', win); writeOut(a.out + '.ctx', ctx);
  const out = new Out('windows', a.label, a.out);
  out.line('windows', { N: a.count, text_sha256: sha, win_sha256: sha256(win), ctx_sha256: sha256(ctx) });
  out.finish({}, 0);
}

// ---------------------------------------------------------------- charts (section 3); place: the letters' chart P3 is asked for
async function chartsCore(x, N, ctx, stage, ks, place) {
  const refusals = {}, st = (await pool.run('stageStats', [{ x, N }]))[0], M = (await pool.run('turnM', [{ x, N }]))[0];
  const pb = place ? HANDLERS.placeB({ x, N, ctx, mu: st.mu }) : null;
  const key = readKey(M, null, `turn stage ${stage}`);
  const jobs = [{ A: st.Sigma, n: D }], kj = key.refused ? -1 : jobs.length;
  if (!key.refused) { const S = new Float64Array(DD); for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) S[i * D + j] = 0.5 * (key.K[i * D + j] + key.K[j * D + i]); jobs.push({ A: S, n: D }); }
  if (place) jobs.push({ A: pb.B, n: D });
  const J = await pool.run('jacobi', jobs), Js = J[0], Jk = kj < 0 ? null : J[kj], Jp = place ? J[J.length - 1] : null, charts = [];
  for (const j of J) if (j.refused) count(refusals, 'jacobi');
  if (key.refused) count(refusals, key.refused);
  let lam = null, angles = null, eig = null;
  if (!Js.refused) {
    const o = eigOrder(Js, true); lam = o.map((i) => Js.val[i]);
    for (const k of ks) charts.push({ name: `S${k}`, alias: k === 2 ? 'W1' : null, k, Q: eigRows(Js, o.slice(0, k)) });
    charts.push({ name: 'W2', alias: null, k: 2, Q: eigRows(Js, [o[2], o[3]]) });
  }
  if (Jk && !Jk.refused) {
    const o = eigOrder(Jk, false);
    angles = o.slice(0, 32).map((i) => { const d = Jk.val[i]; return Math.acos(d > 1 ? 1 : d < -1 ? -1 : d); });
    for (const k of ks) charts.push({ name: `K${k}`, alias: null, k, Q: eigRows(Jk, o.slice(0, k)) });
  }
  if (Jp && !Jp.refused) { const o = eigOrder(Jp, true); eig = o.slice(0, 8).map((i) => Jp.val[i]); charts.push({ name: 'P3', alias: null, k: 3, Q: eigRows(Jp, o.slice(0, 3)) }); }
  return { st, Js, lam, key, angles, eig, nc: pb && pb.nc, placeRefused: Jp && Jp.refused, charts, refusals, madds: COST.charts(N / 2, J.length, place) };
}
function checkKs(ks, max) { for (const k of ks) need(k >= 1 && k <= max, '--ks out of range'); need(new Set(ks).size === ks.length, '--ks names a size twice'); }
async function cmdCharts(argv) {
  const a = parseArgs(argv, { ...LAB, set: S1, setname: S1, ctx: S1, stage: I1, ks: { t: 'ints' } });
  need(a.stage <= 12, '--stage out of range'); if (a.ks) checkKs(a.ks, D);
  const { x, N } = readStage(STAGE(a.set, a.stage)), c = readCtx(a.ctx); need(c.N === N, 'the context records and the states disagree on N');
  const r = await chartsCore(x, N, c.b, a.stage, a.ks || KNAMED, a.stage >= 10 && !a.ks), out = new Out('charts', a.label, a.out), id = { stage: a.stage, set: a.setname };
  out.line('stage', { ...id, trS: R(r.st.trS), lam: RL(r.lam), off: R(r.Js.off), F0: R(r.Js.F0), refused: r.Js.refused });
  out.line('key', { ...id, ...r.key.fields, angles: RL(r.angles) });
  if (r.nc) out.line('place', { ...id, nc: r.nc, eig: RL(r.eig), refused: r.placeRefused });
  for (const c of r.charts) {
    const b = chartBytes(c.Q, r.st.mu); writeOut(`${a.out}_${c.name}.chart`, b);
    out.line('chart', { ...id, name: c.name, alias: c.alias, k: c.k, share: R(TPROJ(c.Q, r.st.Sigma, c.k) / r.st.trS), sha256: sha256(b) });
  }
  writeOut(`${a.out}_posmean.f64`, u8(r.st.mt)); writeOut(`${a.out}_spread.f64`, chartBytes(r.st.Sigma, r.st.mu));
  out.finish(r.refusals, r.madds);
}

// ---------------------------------------------------------------- m1 (7.1 to 7.3)
const HS = [1, 2, 4, 8, 16], ABSENT = { refused: 'absent', cube: null, n_one: null, n_third: null, n_half: null, rA: null, sv: null };
// sets: [{name, x, mu, charts: Map name -> {Q, k}}], V6D first; names: V6D's list. HQ: T6's rows
async function m1Core(sets, N, ctx, stage, ks, names, seed, out, HQ) {
  const Nh = N / 2, refusals = {}, jobs = [], take = (l) => { for (const c of l) count(refusals, c); };
  for (const s of sets) for (const [w0, w1] of [[0, Nh], [Nh, N]]) jobs.push({ x: s.x, ctx, w0, w1, mu: s.mu });
  const mom = await pool.run('pairMoments', jobs), rj = [];
  sets.forEach((s, i) => { for (const h of HS) rj.push({ F: mom[2 * i].L, G: mom[2 * i + 1].L, h }); });
  const rt = await pool.run('route', rj), routes = sets.map((_, i) => rt.slice(5 * i, 5 * i + 5));
  sets.forEach((s, i) => HS.forEach((h, q) => { const r = routes[i][q]; if (r.refused) count(refusals, r.refused); out.line('route', { stage, set: s.name, h, mb: r.mb, refused: r.refused }); }));
  // the random charts, one seed a (stage, k)
  const sm = new SplitMix(seed, BigInt(stage * ks.length)), kseed = ks.map(() => sm.next()), rand = new Map(), rjobs = [];
  ks.forEach((k, kap) => { for (const [r0, r1] of chunksOf(200, 10)) rjobs.push({ kap, seed: kseed[kap], k, r0, r1, sets: sets.map((_, i) => ({ F: mom[2 * i].Mr, G: mom[2 * i + 1].Mr, route: routes[i][4] })), HQ }); });
  const rr = await pool.run('randomCharts', rjobs), byK = ks.map(() => []);
  rjobs.forEach((j, i) => byK[j.kap].push(...rr[i]));
  let nV = 0; const seen = (laws) => { for (const l of laws) if (l.nV > nV) nV = l.nV; }, difs = [];
  sets.forEach((s, i) => ks.forEach((k, kap) => {
    const rs = byK[kap].map((r) => (r.gs ? null : r.sets[i])), e = { minR: [] };
    byK[kap].forEach((r) => { if (r.gs) { if (i === 0) count(refusals, 'gs'); } else { take(r.sets[i].causes); seen(r.sets[i].laws); } });
    M1LAWS.forEach((law, l) => {
      const Dl = rs.map((r) => (r ? r.laws[l].D : null)); let m = null; for (const v of Dl) if (v !== null && (m === null || v < m)) m = v;
      e.minR.push(m); out.line('random', { stage, set: s.name, k, law, D: RL(Dl), minR: R(m), nulls: Dl.filter((v) => v === null).length });
    });
    const dif = rs.map((r) => (r ? r.dif : null)), ok = dif.filter((v) => v !== null);
    e.sdif = ok.length >= 2 ? sampleSd(ok) : null; rand.set(`${i},${k}`, e);
    difs.push({ stage, set: s.name, k, dif: RL(dif), sdif: R(e.sdif), mdif: R(ok.length ? meanOf(ok) : null) });
  }));
  for (const d of difs) out.line('difs', d);
  const nj = []; sets.forEach((s, i) => names.forEach((n) => { const c = s.charts.get(n); if (c) nj.push({ i, n, Q: c.Q, k: c.k, F: mom[2 * i].Mr, G: mom[2 * i + 1].Mr, routes: routes[i], Nh }); }));
  const nr = await pool.run('namedChart', nj), val = new Map();
  nj.forEach((j, q) => { val.set(`${j.i},${j.n}`, nr[q]); take(nr[q].causes); seen(nr[q].laws); for (const v of nr[q].route) if (v.cause && !v.inherited) count(refusals, v.cause); });
  const res = {};
  for (const n of names) {
    const k = sets[0].charts.get(n).k, v = sets.map((_, i) => val.get(`${i},${n}`));
    sets.forEach((s, i) => [5, 1].forEach((nn, q) => out.line('turn', { stage, set: s.name, name: n, n: nn, ...turnFields(v[i] ? v[i].turns[q] : ABSENT) })));
    let best = -1; v[0].laws.forEach((l, q) => { if (l.D !== null && (best < 0 || l.D < v[0].laws[best].D)) best = q; });
    const m = sets.map((_, i) => (best >= 0 && rand.has(`${i},${k}`) ? rand.get(`${i},${k}`).minR[best] : null)), xi = v.map((c) => (c && best >= 0 ? c.xi[best] : null));
    v.forEach((c, i) => { if (c && best >= 0 && c.laws[best].D !== null && c.barCause) count(refusals, c.barCause); });
    let word, cause = null;
    if (!v[1]) cause = 'absent';
    else if (best < 0) cause = v[0].laws[0].refused;
    else if (v[1].laws[best].D === null) cause = v[1].laws[best].refused;
    else if (m[0] === null || m[1] === null) cause = 'no-random';
    if (cause) word = 'UNRESOLVED';
    else { const both = v.map((c, i) => c.laws[best].D < m[i] && xi[i] !== null && c.laws[best].D < 1 - xi[i]); word = both[0] && !both[1] ? 'CLOSED' : 'OPEN'; }
    res[n] = { word, D: best < 0 ? null : v[0].laws[best].D };
    out.line('m1', { stage, name: n, k, law: best < 0 ? null : M1LAWS[best], D_V6D: RL(v[0].laws.map((l) => l.D)), D_DS: v[1] ? RL(v[1].laws.map((l) => l.D)) : null, minR_V6D: R(m[0]), minR_DS: R(m[1]), xi_V6D: R(xi[0]), xi_DS: R(xi[1]), word, cause });
  }
  for (const n of names) sets.forEach((s, i) => {
    const v = val.get(`${i},${n}`), k = sets[0].charts.get(n).k, id = { stage, name: n, k, set: s.name }, sd = (rand.get(`${i},${k}`) || { sdif: null }).sdif;
    if (!v) { out.line('m1a', { ...id, Drate: null, Dbytes: null, Dboth: null, dif16: null, sdif: R(sd), word: null }); return; }
    const L = v.route, z = L[4], dif = z.both === null ? null : z.bytes - z.both;
    out.line('m1a', { ...id, Drate: R(L[0].both), Dbytes: RL(L.map((q) => q.bytes)), Dboth: RL(L.map((q) => q.both)), dif16: R(dif), sdif: R(sd), word: dif === null || sd === null ? null : dif > sd ? 'CHART' : 'READ' });
  });
  return { res, byK, refusals, madds: COST.m1(Nh, ks, names.map((n) => sets[0].charts.get(n).k), nV) };
}
async function cmdM1(argv) {
  const a = parseArgs(argv, { ...LAB, v6d: S1, ds: S1, ctx: S1, stage: I1, 'charts-v6d': S1, 'charts-ds': S1, seed: { t: 'seed', req: true }, ks: { t: 'ints' } });
  need(a.stage <= 12, '--stage out of range'); if (a.ks) checkKs(a.ks, D);
  const X = [a.v6d, a.ds].map((d) => readStage(STAGE(d, a.stage))), c = readCtx(a.ctx), N = X[0].N;
  need(X[1].N === N && c.N === N, 'the sets and the context records disagree on N');
  const nk = a.ks || KNAMED, cand = [...nk.map((k) => `S${k}`), 'W2', ...nk.map((k) => `K${k}`), ...(a.stage >= 10 && !a.ks ? ['P3'] : [])], want = (n) => (n === 'P3' ? 3 : n === 'W2' ? 2 : Number(n.slice(1)));
  const sets = ['V6D', 'DS'].map((name, i) => {
    const pre = a[i ? 'charts-ds' : 'charts-v6d'], charts = new Map();
    for (const n of cand) {
      const f = `${pre}_${n}.chart`;
      if (!fs.existsSync(f)) continue;
      const q = readChart(f); need(q.k === want(n), `${f}: ${q.k} rows, not ${want(n)}`);
      charts.set(n, q);
    }
    return { name, x: X[i].x, mu: readSpread(`${pre}_spread.f64`).mu, charts };
  });
  const names = cand.filter((n) => sets[0].charts.has(n)), out = new Out('m1', a.label, a.out);
  need(names.length > 0, `no chart file of ${a['charts-v6d']} was found`);
  const r = await m1Core(sets, N, c.b, a.stage, a.ks || KLIST, names, a.seed, out);
  out.finish(r.refusals, r.madds);
}

// ---------------------------------------------------------------- match (3.7)
async function cmdMatch(argv) {
  const a = parseArgs(argv, { ...LAB, set: S1, stage: I1, chart: S1, name: { t: 'str' }, seed: { t: 'seed', req: true } });
  need(a.stage <= 12, '--stage out of range');
  const { x, N } = readStage(STAGE(a.set, a.stage)), c = readChart(a.chart), out = new Out('match', a.label, a.out), refusals = {}, name = a.name ?? chartName(a.chart), k = c.k;
  const st = HANDLERS.stageStats({ x, N }), J = JACOBI(st.Sigma, D), target = TPROJ(c.Q, st.Sigma, k) / st.trS;
  const o = eigOrder(J, true), lam = Float64Array.from(o.map((i) => J.val[i])), cause = J.refused || (lam[0] <= 0 ? 'spread' : null);
  if (cause) { count(refusals, cause); out.line('match', { stage: a.stage, name, k, st: R(target), al: null, she: null, share: null }); out.finish(refusals, COST.match(k)); return; }
  const l = lam.map((v) => 0.5 * Math.log(Math.max(v, lam[0] * (C_U * C_U)) / lam[0])), U = eigRows(J, o);
  const res = (await pool.run('matched', chunksOf(200, 10).map(([r0, r1]) => ({ seed: a.seed, k, r0, r1, l, lam, U, st: target, Sigma: st.Sigma, trS: st.trS })))).flat();
  res.forEach((q, r) => { if (q) writeOut(`${a.out}_${r}.chart`, chartBytes(q.Rr, st.mu)); else count(refusals, 'gs'); });
  out.line('match', { stage: a.stage, name, k, st: R(target), al: RL(res.map((q) => q && q.al)), she: RL(res.map((q) => q && q.she)), share: RL(res.map((q) => q && q.share)) });
  out.finish(refusals, COST.match(k));
}

// ---------------------------------------------------------------- m2, m3
function readLines(file) {
  const b = Buffer.from(readShared(file)).toString('utf8').split('\n').filter((l) => l.trim() !== '');
  return b.map((l, i) => { let o; try { o = JSON.parse(l); } catch { o = null; } need(o !== null && typeof o === 'object', `${file}: line ${i + 1} is not a JSON object`); return o; });
}
const realOf = (o, what) => { need(o && typeof o.x === 'string' && /^[0-9a-f]{16}$/.test(o.x), `${what}: not a real`); return fromHex(o.x); };
async function cmdM2(argv) {
  const a = parseArgs(argv, { ...LAB, remove: S1, chart: S1, matched: S1, spread: S1, stage: { t: 'int' }, name: { t: 'str' } });
  need(a.stage === undefined || a.stage <= 12, '--stage out of range');
  const lines = readLines(a.remove).filter((l) => l.cmd === 'remove'), base = lines.filter((l) => l.kind === 'base'); need(base.length === 1, `${a.remove}: ${base.length} base lines`);
  const q = readChart(a.chart), mc = Array.from({ length: 200 }, (_, r) => { const f = `${a.matched}_${r}.chart`, h = readChart(f); need(h.k === q.k, `${f}: ${h.k} rows, not ${q.k}`); return { f, ...h }; });
  const S = readSpread(a.spread), trS = trace(S.Sigma), share = (h) => TPROJ(h.Q, S.Sigma, h.k) / trS;
  const of = (file, h) => {
    const n = path.basename(file).replace(/\.chart$/, ''), l = lines.filter((x) => x.kind === 'chart' && x.name === n);
    need(l.length === 1, `${a.remove}: ${l.length} lines for the chart ${n}`); need(l[0].sha256 === h.sha, `${a.remove}: the sha256 of ${n} is not the file's`);
    return { bits: realOf(l[0].bits, n), rise: realOf(l[0].rise, n) };
  };
  const v = of(a.chart, q), rises = mc.map((h) => of(h.f, h).rise), rmax = maxOf(rises), out = new Out('m2', a.label, a.out);
  out.line('m2', { stage: a.stage ?? null, name: a.name ?? chartName(a.chart), k: q.k, share: R(share(q)), bits_base: R(realOf(base[0].bits, 'base')), bits: R(v.bits), rise: R(v.rise), rises: RL(rises),
    shares: RL(mc.map(share)), rmax: R(rmax), word: v.rise > rmax ? 'CARRIED' : 'NOT-CARRIED' });
  out.finish({}, 0);
}
async function cmdM3(argv) {
  const a = parseArgs(argv, { ...LAB, m1: { t: 'strs', req: true }, m2: { t: 'strs', req: true } });
  const closed = a.m1.flatMap(readLines).filter((l) => l.kind === 'm1' && l.word === 'CLOSED').map((l) => `${l.stage}/${l.name}`), m2 = a.m2.flatMap(readLines).filter((l) => l.kind === 'm2');
  let missing = false;
  const rows = [...new Set(closed)].map((name) => {
    const h = m2.filter((l) => `${l.stage}/${l.name}` === name); need(h.length <= 1, `${h.length} m2 lines answer the closed chart ${name}`);
    if (!h.length) { missing = true; return null; }
    return { name, rise: realOf(h[0].rise, name), rmax: realOf(h[0].rmax, name), carried: h[0].word === 'CARRIED' };
  });
  const out = new Out('m3', a.label, a.out), none = { Cstar: null, blo: null, bhi: null, ratio: null, empty: null };
  if (missing) out.line('m3', { ...none, word: 'UNRESOLVED', cause: 'no-m2' });
  else {
    const C = rows.filter((r) => r.carried), Cstar = C.map((r) => r.name).sort(byteOrder);
    if (!C.length) out.line('m3', { ...none, Cstar, word: 'NONE', cause: null });
    else {
      let bhi = C[0].rise; for (const r of C) if (r.rise < bhi) bhi = r.rise;
      const blo = maxOf([...rows.filter((r) => !r.carried).map((r) => r.rise), ...C.map((r) => r.rmax)]), empty = bhi <= blo, ratio = empty ? null : blo > 0 ? bhi / blo : Infinity;
      out.line('m3', { Cstar, blo: R(blo), bhi: R(bhi), ratio: R(ratio), empty, word: !empty && ratio >= 3 ? 'TIER' : 'LEVEL-RELATIVE', cause: null });
    }
  }
  out.finish({}, 0);
}

// ---------------------------------------------------------------- the window-residue moments of both halves
async function halves(x, N, ctx, c) {
  const Nh = N / 2, rng = [[0, Nh], [Nh, N]];
  const co = await pool.run('coords', rng.map(([w0, w1]) => ({ x, w0, w1, Q: c.Q, k: c.k, mu: c.mu })));
  const wm = await pool.run('windowMoments', rng.map(([w0, w1], i) => ({ c: co[i], cw0: w0, w0, w1, k: c.k, ctx })));
  return { co, F: wm[0], G: wm[1] };
}

// ---------------------------------------------------------------- m4a (7.6)
// shuffle's laws: free15 and free3 shuffled, their turns, the two turned laws
HANDLERS.shuffleLaws = ({ F, G, k, sig }) => {
  const Fg = groupSums(F, sig), Gg = groupSums(G, sig), f15 = runLaw('free15', Fg, Gg, k), b1 = beatOf('beat1', f15, Fg, Gg, k, true), f3 = runLaw('free3', Fg, Gg, k), b5 = beatOf('beat5', f3, Fg, Gg, k, true);
  return { turns: [b1.turn, b5.turn].map((t) => ({ ...t, J: undefined, R: undefined })), laws: [lean(b1.law), lean(b5.law)], causes: causesOf([f15, f3, b1.law, b5.law], [b1.turn, b5.turn]) };
};
function axesOf(c, Sigma) {
  let { Q, k } = c;
  if (k === 2) {
    const J = JACOBI(Sigma, D); if (J.refused) return null;
    const U = eigRows(J, eigOrder(J, true)), Q3 = new Float64Array(3 * D); Q3.set(Q);
    for (let a = 0; a < D; a++) { const v = Float64Array.from(U.subarray(a * D, (a + 1) * D)), nr = orthAgainst(Q, 2, v, D); if (nr > 0.5) { for (let i = 0; i < D; i++) Q3[2 * D + i] = v[i] / nr; break; } }
    Q = Q3; k = 3;
  }
  const J = JACOBI(PROJ(Q, Sigma, k), k); if (J.refused) return null;
  const o = eigOrder(J, true), kp = 3 * Math.floor(k / 3);
  return { kp, ev: o.map((i) => J.val[i]), Q: MUL(eigRows(J, o.slice(0, kp)), Q, kp, k, D) };
}
// sets: [{name, open: () => states, c, Sigma}], V6D first; save(name, bytes) writes an axes chart
async function m4aCore(sets, N, ctx, seed, ns, out, save) {
  const refusals = {}, holds = {}, kps = []; let nV = 0;
  for (const s of sets) {
    const set = s.name, ax = axesOf(s.c, s.Sigma);
    if (!ax) {
      count(refusals, 'jacobi'); out.line('axes', { set, k: s.c.k, kp: null, axes: null, sha256: null });
      for (const n of [1, 5]) out.line('m4a', { set, n, D_beat: null, D_block: null, D_free1: null, D_ref: null, xi: null, D_shufmin: null, nok: 0, signal: false, under: false, level: false, order: false, law: false });
      continue;
    }
    const k = ax.kp, bytes = chartBytes(ax.Q, s.c.mu); save(set, bytes); kps.push(k);
    out.line('axes', { set, k: s.c.k, kp: k, axes: RL(ax.ev), sha256: sha256(bytes) });
    const { F, G } = await halves(s.open(), N, ctx, { Q: ax.Q, k, mu: s.c.mu }), Fg = groupSums(F), Gg = groupSums(G), bar = noiseBar(Gg, G.Z2, k, N / 2);
    const f1 = runLaw('free1', Fg, Gg, k), f3 = runLaw('free3', Fg, Gg, k), f15 = runLaw('free15', Fg, Gg, k), b1 = beatOf('beat1', f15, Fg, Gg, k, true), b5 = beatOf('beat5', f3, Fg, Gg, k, true);
    const c1 = runLaw('beat1', Fg, Gg, k, 'copy'), c5 = runLaw('beat5', Fg, Gg, k, 'copy');
    for (const c of causesOf([f1, f3, f15, b1.law, b5.law, c1, c5], [b1.turn, b5.turn])) count(refusals, c);
    if (bar.cause) count(refusals, bar.cause);
    for (const l of [f1, f3, f15, c1, c5]) if (l.nV > nV) nV = l.nV;
    const turn = (n, r, t) => out.line('turn', { set, n, shuffle: r, ...turnFields(t) }), law = (name, n, r, l) => out.line('law', { set, law: name, n, shuffle: r, D: R(l.D), refused: l.refused });
    turn(1, 0, b1.turn); turn(5, 0, b5.turn);
    law('free1', null, 0, f1); law('free3', null, 0, f3); law('free15', null, 0, f15); law('beat', 1, 0, b1.law); law('beat', 5, 0, b5.law); law('block', 1, 0, c1); law('block', 5, 0, c5);
    const sm = new SplitMix(seed), jobs = [];
    for (let r = 1; r <= ns; r++) { const sig = new Uint8Array(3 * N); for (let w = 0; w < N; w++) sig.set(sm.permute([0, 1, 2]), 3 * w); jobs.push({ F, G, k, sig }); }
    const res = await pool.run('shuffleLaws', jobs);
    res.forEach((q, i) => { for (const c of q.causes) count(refusals, c); [1, 5].forEach((n, l) => { turn(n, i + 1, q.turns[l]); law('beat', n, i + 1, q.laws[l]); }); });
    [[1, b1.law, c1, f15], [5, b5.law, c5, f3]].forEach(([n, b, block, ref], l) => {
      const Ds = res.map((q) => q.laws[l].D), okD = Ds.filter((v) => v !== null), Db = b.D, xi = bar.xi(b.NUM, b.tz), have = Db !== null && xi !== null;
      const signal = have && Db < 1 - xi, under = have && f1.D !== null && (f1.D - Db) > xi, level = have && ref.D !== null && (Db - ref.D) <= xi, order = Db !== null && Ds.every((v) => v !== null && Db < v), lw = signal && under && level && order;
      let mn = null; for (const v of okD) if (mn === null || v < mn) mn = v;
      holds[`${set},${n}`] = lw;
      out.line('m4a', { set, n, D_beat: R(Db), D_block: R(block.D), D_free1: R(f1.D), D_ref: R(ref.D), xi: R(xi), D_shufmin: R(mn), nok: okD.length, signal, under, level, order, law: lw });
    });
    await pool.close(); // frees the moments of this set
  }
  const n = [1, 5].filter((v) => holds[`V6D,${v}`] === true && holds[`DS,${v}`] !== true), word = n.length ? 'BEAT-LAW' : 'NOT-THE-LAW';
  out.line('word', { word, n });
  return { word, n, refusals, madds: kps.length ? COST.m4a(N, Math.max(...kps), nV, ns) : 0 };
}
async function cmdM4a(argv) {
  const a = parseArgs(argv, { ...LAB, v6d: S1, ds: S1, ctx: S1, stage: I1, 'chart-v6d': S1, 'chart-ds': S1, 'spread-v6d': S1, 'spread-ds': S1, 'shuffle-seed': { t: 'seed', req: true }, nshuf: { t: 'int' } });
  const ns = a.nshuf ?? 200; need(a.stage <= 12, '--stage out of range'); need(ns >= 1, '--nshuf out of range');
  const X = [a.v6d, a.ds].map((d) => readStage(STAGE(d, a.stage))), ctx = readCtx(a.ctx), N = ctx.N; need(X.every((s) => s.N === N), 'the states and the context records disagree on N');
  const c = [a['chart-v6d'], a['chart-ds']].map(readChart), S = [a['spread-v6d'], a['spread-ds']].map(readSpread); for (const q of c) need(q.k >= 2, 'a chart of one row has no axes chart of three');
  const out = new Out('m4a', a.label, a.out), sets = ['V6D', 'DS'].map((name, i) => ({ name, open: () => { const x = X[i].x; X[i] = null; return x; }, c: c[i], Sigma: S[i].Sigma }));
  const r = await m4aCore(sets, N, ctx.b, a['shuffle-seed'], ns, out, (set, bytes) => writeOut(`${a.out}_${set}_axes.chart`, bytes));
  out.finish(r.refusals, r.madds);
}

// ---------------------------------------------------------------- fit (5, 6)
// name: a law of LAWS; turn: null, 'copy' or 'fitted'. h, Fg, Gg: the moments of the chart given
async function fitCore(x, N, ctx, logp, c, name, turn) {
  const k = c.k, beat = turn !== null, n = name === 'beat5' ? 5 : 1, no = (cause, nV = null) => ({ refused: cause, D: null, nV, chart: null });
  if (beat && (k % 3 !== 0 || k > 30)) return no('shape');
  let h = await halves(x, N, ctx, c), Fg = groupSums(h.F), Gg = groupSums(h.G), chart = null;
  if (turn === 'fitted') {
    const free = runLaw(n === 1 ? 'free15' : 'free3', Fg, Gg, k), t = findTurn(free, k); if (t.refused) return no(t.refused, free.nV);
    const f = kernelForm(c.Q, k, t); if (f.refused) return no(f.refused, free.nV);
    chart = { Q: f.Q, k, mu: c.mu }; h = await halves(x, N, ctx, chart); Fg = groupSums(h.F); Gg = groupSums(h.G);
  }
  const r = runLaw(name, Fg, Gg, k, beat ? 'copy' : undefined), o = { ...r, co: h.co, Fg, Gg, chart: null };
  if (r.refused) return o;
  const ro = readOut(h.co[0], logp, N / 2, k, beat ? 0 : 1, n); if (ro.refused) return { ...o, refused: ro.refused };
  return { ...o, chart, ro, T: tablesOf(name, k, r, ro) };
}
async function cmdFit(argv) {
  const a = parseArgs(argv, { ...LAB, set: S1, ctx: S1, stage: I1, chart: S1, law: S1, P: I1, n: I1, turn: { t: 'str' } });
  need(a.stage <= 12, '--stage out of range'); need(a.law === 'free' || a.law === 'beat', '--law is free or beat');
  if (a.law === 'free') need((a.P === 1 || a.P === 5) && a.n === 1 && a.turn === undefined, '--law free takes --P 1 or 5, --n 1 and no --turn');
  else need(a.P === 5 && (a.n === 1 || a.n === 5) && (a.turn === 'copy' || a.turn === 'fitted'), '--law beat takes --P 5, --n 1 or 5 and --turn copy or fitted');
  const { x, N } = readStage(STAGE(a.set, a.stage)), lp = readLogp(path.join(a.set, 'logp.f32')), c = readCtx(a.ctx), q = readChart(a.chart);
  need(c.N === N && lp.N === N, 'the files of the set disagree on N');
  const name = a.law === 'free' ? `free${a.P}` : `beat${a.n}`, r = await fitCore(x, N, c.b, lp.x, q, name, a.turn ?? null), out = new Out('fit', a.label, a.out), refusals = {}; let sha = null, cs = null;
  if (r.refused) count(refusals, r.refused);
  else { const b = tablesBytes(r.T); writeOut(a.out + '.tables', b); sha = sha256(b); if (r.chart) { const f = chartBytes(r.chart.Q, r.chart.mu); writeOut(a.out + '.chart', f); cs = sha256(f); } }
  out.line('fit', { law: a.law, turn: a.turn ?? null, mode: a.law === 'beat' ? 0 : 1, P: a.P, n: a.n, k: q.k, nV: r.nV, refused: r.refused, D: R(r.D), tables_sha256: sha, chart_sha256: cs });
  out.finish(refusals, r.nV ? COST.fit(N, q.k, r.nV) : 0);
}

// ---------------------------------------------------------------- m5, m6
async function cmdM5(argv) {
  const a = parseArgs(argv, { ...LAB, chart: S1, name: S1, stage: I1, w1: S1 });
  need(a.stage <= 12, '--stage out of range');
  const c = readChart(a.chart), w = readChart(a.w1); need(w.k === 2, '--w1 is not a chart of two rows');
  let s = 0;
  for (let i = 0; i < c.k; i++) for (let r = 0; r < 2; r++) { const pr = dot(c.Q, w.Q, i * D, r * D, D); s = s + pr * pr; }
  const out = new Out('m5', a.label, a.out);
  out.line('m5', { stage: a.stage, name: a.name, ov: R(s / 2), word: a.name === 'S2' && a.stage >= 1 && a.stage <= 9 ? 'RING' : 'OTHER' });
  out.finish({}, 0);
}
async function cmdM6(argv) {
  const a = parseArgs(argv, { ...LAB, set: S1, ctx: S1, stage: I1, chart: S1, tables: S1 });
  need(a.stage <= 12, '--stage out of range');
  const { x, N } = readStage(STAGE(a.set, a.stage)), lp = readLogp(path.join(a.set, 'logp.f32')), ctx = readCtx(a.ctx), c = readChart(a.chart), T = parseTables(new Uint8Array(readShared(a.tables)), a.tables);
  need(ctx.N === N && lp.N === N, 'the files of the set disagree on N'); need(T.k === c.k, 'the chart and the tables disagree on k');
  const Nh = N / 2, co = coords(x, Nh, N, c.Q, c.k, c.mu), fr = [['alone', 0], [255, 255], [15, 15], [5, 5], [1, 1]];
  const res = await pool.run('process', fr.map(([, Hp]) => ({ T, c: co, ctx: ctx.b, w0: Nh, w1: N, Hp }))), bm = bitsOf(lp.x, N, ctx.b), bt = pairTable(ctx.b, N), out = new Out('m6', a.label, a.out);
  let refused = 0;
  fr.forEach(([framing], i) => { const r = res[i]; refused += r.refusals; out.line('m6', { framing, bp: R(r.bp), bm: R(bm), diff: R(r.bp - bm), refusals: r.refusals }); });
  out.line('pair', { bt: R(bt), word: res[0].bp < bt ? 'UNDER-PAIR' : 'OVER-PAIR' });
  out.finish(refused ? { step: refused } : {}, COST.m6(Nh, c.k));
}

// ---------------------------------------------------------------- synth (section 8)
const ALPHA = [32, ...Array.from({ length: 31 }, (_, i) => 97 + i)], SIGMA = fromHex('3fa0000000000000'), SIGMAL = SIGMA, SIGMAP = fromHex('3fb0000000000000'), NHID = 24;
async function cmdSynth(argv) {
  const a = parseArgs(argv, { kind: S1, seed: { t: 'seed', req: true }, useed: { t: 'seed', req: true }, N: I1, k: { t: 'int' }, out: S1 });
  need(a.kind === 'planted' || a.kind === 'null', '--kind is planted or null'); need(a.N >= 32 && a.N % 32 === 0, '--N must be a multiple of 32');
  const N = a.N, k = a.k ?? 12; need(k >= 3 && k % 3 === 0 && k <= 30, '--k must be a multiple of 3, 30 at most');
  const gs = new Gauss(a.seed), us = new SplitMix(a.useed), X = new Float32Array(N * 256 * D), Lp = new Float32Array(N * 65536), ctx = new Uint8Array(N * 258), files = {}, refusals = {};
  const dir = a.out.replace(/\/+$/, ''); need(dir !== '', '--out names no directory');
  let sh = null, ok = true;
  if (a.kind === 'planted') { const r = planted({ gs, us, N, k, X, Lp, ctx, files }); if (r.refused) { count(refusals, r.refused); ok = false; } else sh = r.sh; }
  else {
    const sd = Float64Array.from({ length: D }, (_, i) => 1 / (1 + i / 16)), inA = new Uint8Array(256); for (const v of ALPHA) inA[v] = 1;
    for (let w = 0; w < N; w++) {
      ctx[w * 258] = 32; for (let i = 1; i <= 257; i++) ctx[w * 258 + i] = ALPHA[Number((us.next() * 32n) >> 64n)];
      for (let t = 0; t < 256; t++) {
        const o = (w * 256 + t) * D, l = (w * 256 + t) * 256;
        for (let i = 0; i < D; i++) X[o + i] = sd[i] * gs.next();
        for (let v = 0; v < 256; v++) { const g = gs.next(); Lp[l + v] = inA[v] ? SIGMAL * g : C_M64; }
      }
    }
  }
  const shas = {};
  if (ok) {
    const win = new Uint8Array(N * 256); for (let w = 0; w < N; w++) win.set(ctx.subarray(w * 258 + 1, w * 258 + 257), w * 256);
    const all = { 'stage_00.f32': u8(X), 'logp.f32': u8(Lp), 'windows.win': win, 'windows.ctx': ctx, ...files };
    for (const f in all) { writeOut(path.join(dir, f), all[f]); shas[f] = sha256(all[f]); }
  }
  const out = new Out('synth', undefined, dir);
  out.line('synth', { set_kind: a.kind, N, k: a.kind === 'planted' ? k : null, sh: R(sh), sha256: ok ? shas : null });
  out.finish(refusals, 0);
}
function planted({ gs, us, N, k, X, Lp, ctx, files }) {
  const nh = NHID, kh = k + nh, QH = MGS(gs.fill(kh * D), kh, D); if (!QH) return { refused: 'gs' };
  const Q = QH.subarray(0, k * D), Hd = QH.subarray(k * D);
  const mu = new Float64Array(D); for (let a = 0; a < D; a++) mu[a] = C_Q * gs.next();
  const A = new Float64Array(5 * k * k), b = new Float64Array(5 * k), E = new Float64Array(256 * k), W = new Float64Array(256 * k), w0 = new Float64Array(256).fill(C_M64), c0 = new Float64Array(k);
  for (let j = 0; j < 5; j++) { const O = MGS(gs.fill(k * k), k, k); if (!O) return { refused: 'gs' }; for (let i = 0; i < k * k; i++) A[j * k * k + i] = C_09 * O[i]; for (let i = 0; i < k; i++) b[j * k + i] = C_01 * gs.next(); }
  for (const v of ALPHA) for (let i = 0; i < k; i++) E[v * k + i] = C_H * gs.next();
  for (let i = 0; i < k; i++) { let s = 0; for (const v of ALPHA) s = s + E[v * k + i]; const me = s / 32; for (const v of ALPHA) E[v * k + i] = E[v * k + i] - me; }
  for (const v of ALPHA) { for (let i = 0; i < k; i++) W[v * k + i] = C_H * gs.next(); w0[v] = C_H * gs.next(); }
  for (let i = 0; i < k; i++) c0[i] = C_H * gs.next();
  const draw = (lg) => {
    let mx = lg[ALPHA[0]]; for (const v of ALPHA) if (lg[v] > mx) mx = lg[v];
    const ev = ALPHA.map((v) => Math.exp(lg[v] - mx)); let S = 0; for (const e of ev) S = S + e;
    const tg = us.U() * S; let ac = 0;
    for (let i = 0; i < 32; i++) { ac = ac + ev[i]; if (tg < ac) return ALPHA[i]; }
    return ALPHA[31];
  };
  const g = k / 3, taus = [0, 1, 2].map((e) => tauList(k, e)), q = new Float64Array(k), x2 = new Float64Array(k), lg = new Float64Array(256), qs = new Float64Array(N * 256 * k), cs = new Float64Array(N * 256 * k);
  const logits = (o) => { for (let v = 0; v < 256; v++) { let s = w0[v]; for (let m = 0; m < k; m++) s = s + W[v * k + m] * qs[o + m]; lg[v] = s; } };
  // pass 1, the process
  for (let w = 0; w < N; w++) {
    const r = w * 258; for (let i = 0; i < k; i++) q[i] = c0[i] + SIGMA * gs.next();
    ctx[r] = 32; ctx[r + 1] = draw(w0);
    for (let t = 0; t < 256; t++) {
      const o = (w * 256 + t) * k, ta = taus[(3 - Math.floor((t % 15) / 5)) % 3];
      for (let i = 0; i < k; i++) { qs[o + i] = q[i]; cs[o + i] = q[ta[i]]; }
      logits(o);
      const v = draw(lg); ctx[r + 2 + t] = v;
      if (t === 255) break;
      const j = t % 5;
      for (let i = 0; i < k; i++) { let s = b[j * k + i]; s = s + E[v * k + i]; for (let m = 0; m < k; m++) s = s + A[(j * k + i) * k + m] * q[m]; x2[i] = s; }
      for (let i = 0; i < k; i++) x2[i] = x2[i] + SIGMA * gs.next();
      if (j === 4) for (let i = 0; i < g; i++) { q[g + i] = x2[i]; q[2 * g + i] = x2[g + i]; q[i] = x2[2 * g + i]; } else q.set(x2);
    }
  }
  // the hidden scale, from the fit's windows
  const Nh = N / 2, nc = Nh * 256, mc = new Float64Array(k), Cc = new Float64Array(k * k), wm = new Float64Array(k), wC = new Float64Array(k * k), e = new Float64Array(k);
  for (let w = 0; w < Nh; w++) { wm.fill(0); for (let t = 0; t < 256; t++) for (let i = 0; i < k; i++) wm[i] = wm[i] + cs[(w * 256 + t) * k + i]; addInto(mc, wm); }
  for (let i = 0; i < k; i++) mc[i] = mc[i] / nc;
  for (let w = 0; w < Nh; w++) {
    wC.fill(0);
    for (let t = 0; t < 256; t++) { for (let i = 0; i < k; i++) e[i] = cs[(w * 256 + t) * k + i] - mc[i]; for (let i = 0; i < k; i++) for (let l = i; l < k; l++) wC[i * k + l] = wC[i * k + l] + e[i] * e[l]; }
    addInto(Cc, wC);
  }
  for (let i = 0; i < k * k; i++) Cc[i] = Cc[i] / nc;
  mirror(Cc, k);
  const J = JACOBI(Cc, k); if (J.refused) return { refused: 'jacobi' };
  const sh = Math.sqrt(0.5 * J.val[eigOrder(J, false)[0]]);
  // pass 2, the states and the log-probabilities
  const h = new Float64Array(nh), eta = new Float64Array(D), pe = new Float64Array(kh), sp = new Float64Array(D), sq = new Float64Array(D), s2 = new Float64Array(D);
  for (let w = 0; w < N; w++) for (let t = 0; t < 256; t++) {
    const p = w * 256 + t, o = p * D, l = p * 256, c = p * k;
    for (let i = 0; i < nh; i++) h[i] = sh * gs.next();
    for (let a = 0; a < D; a++) eta[a] = SIGMAP * gs.next();
    for (let i = 0; i < kh; i++) { let s = 0; for (let a = 0; a < D; a++) s = s + QH[i * D + a] * eta[a]; pe[i] = s; }
    sp.fill(0); sq.fill(0); s2.fill(0);
    for (let i = 0; i < kh; i++) for (let a = 0; a < D; a++) sp[a] = sp[a] + QH[i * D + a] * pe[i];
    for (let i = 0; i < k; i++) for (let a = 0; a < D; a++) sq[a] = sq[a] + Q[i * D + a] * cs[c + i];
    for (let i = 0; i < nh; i++) for (let a = 0; a < D; a++) s2[a] = s2[a] + Hd[i * D + a] * h[i];
    for (let a = 0; a < D; a++) X[o + a] = ((mu[a] + sq[a]) + s2[a]) + (eta[a] - sp[a]);
    logits(c);
    let mx = lg[0]; for (let v = 1; v < 256; v++) if (lg[v] > mx) mx = lg[v];
    let se = 0; for (let v = 0; v < 256; v++) se = se + Math.exp(lg[v] - mx);
    const lse = mx + Math.log(se);
    for (let v = 0; v < 256; v++) Lp[l + v] = (lg[v] - lse) + SIGMAL * gs.next();
  }
  files['planted.chart'] = chartBytes(Q, mu); files['planted.hidden'] = chartBytes(Hd, mu); files['planted.scale'] = u8(Float64Array.of(sh));
  files['planted.tables'] = tablesBytes({ mode: 0, k, P: 5, n: 1, g, V: ALPHA, c0, b, E, A, W, w0 });
  return { sh };
}

// ---------------------------------------------------------------- t6 (8.4, appendix A)
const P40 = Math.pow(2, -40), P23 = Math.pow(2, -23), gammaOf = (j) => (j * C_U) / (1 - (j * C_U));
// the parts of A.5 one design shares: null when the conditioning refuses
function boundParts(NN, m, np, nout, sig) {
  const J = JACOBI(NN, m); if (J.refused) return null;
  const lam = J.val[eigOrder(J, false)[0]]; if (!(lam > 0)) return null;
  const S = Float64Array.from(NN); for (let i = 0; i < m; i++) S[i * m + i] = S[i * m + i] + lam;
  const L2 = CHOL(S, m).L, L0 = CHOL(NN, m).L; if (!L2 || !L0) return null;
  let s = 0; for (let i = 0; i < m; i++) s = s + Math.log(L2[i * m + i]);
  const ld = 2 * s, inner = ((ld / 2) - ((m / 2) * Math.log(lam))) + Math.log(nout / C_DELTA), rad = Math.sqrt((4 * (sig * sig)) * inner);
  const NNi = SOLVE(L0, eye(m), m, m), ka = (fro(NN) * fro(NNi)) * (1 + C_DELTA), ep = gammaOf((np + 400) + (3 * m)) * Math.sqrt(m);
  if (!(ep * ka < 1)) return null;
  return { NNi, rad, root: Math.sqrt(np), fac: ((2 * ep) * ka) / (1 - (ep * ka)) };
}
const colNorm = (Th, m, c, i) => { let s = 0; for (let p = 0; p < m; p++) s = s + Th[p * c + i] * Th[p * c + i]; return Math.sqrt(s); };
const bound = (B, q, ri, si) => (Math.sqrt(q) * (B.rad + (B.root * ri))) + si;
// the sizes A.3 takes from the files, and XS of A.7
function fileSizes(x, N, ch) {
  let Xm = 0, XS = 0;
  for (let w = 0; w < N; w++) { let ws = 0; for (let t = 0; t < 256; t++) { const o = (w * 256 + t) * D; let s = 0; for (let a = 0; a < D; a++) { const v = x[o + a]; s = s + v * v; } if (s > Xm) Xm = s; ws = ws + s; } if (w >= N / 2) XS = XS + ws; }
  const Xmax = Math.sqrt(Xm), Mn = fro(ch.mu);
  return { XS, Dl: ((C_F32 * Xmax) * (1 + C_DELTA)) + (P40 * (Xmax + Mn)) };
}
// T6.1: the tables' errors against their bounds
function t6Tables(r, T0, Dl, logp, N, k) {
  const Nh = N / 2, sg = SIGMA * (1 + C_DELTA), sL = SIGMAL * (1 + C_DELTA), T = r.T, { nc, mt } = r.M, mh = k + 1;
  let Lm = 0; for (let i = 0; i < Nh * 65536; i++) { const v = Math.abs(logp[i]); if (v > Lm) Lm = v; }
  const c1 = boundParts(r.M.NN, mt, Nh * 255, k, sg), c2 = boundParts(r.ro.GL, mh, Nh * 256, 256, sL); if (!c1 || !c2) return null;
  const tab = () => ({ maxratio: 0, over: 0 }), F = { E: tab(), b: tab(), A: tab(), W: tab(), w0: tab(), c0: tab() };
  const put = (t, err, bd) => { const q = err / bd; if (q > F[t].maxratio) F[t].maxratio = q; if (err > bd) F[t].over++; };
  let all = 0; for (let u = 0; u < nc; u++) for (let v = 0; v < nc; v++) all = all + c1.NNi[u * mt + v];
  const rows = []; let mr = 0;
  for (let i = 0; i < k; i++) { let mj = 0; for (let j = 0; j < 5; j++) { let s = 0; for (let m = 0; m < k; m++) s = s + Math.abs(T0.A[(j * k + i) * k + m]); if (s > mj) mj = s; } const ri = Dl * (1 + mj); rows.push(ri); if (ri > mr) mr = ri; }
  for (let i = 0; i < k; i++) {
    const si = c1.fac * colNorm(r.Th, mt, k, i), at = (p) => bound(c1, c1.NNi[p * mt + p], rows[i], si);
    r.Vs[0].forEach((v, l) => put('E', Math.abs(T.E[v * k + i] - T0.E[v * k + i]), l < nc ? at(l) : bound(c1, all, rows[i], si)));
    for (let j = 0; j < 5; j++) {
      const o = nc + j * (k + 1);
      for (let m = 0; m < k; m++) { const q = (j * k + i) * k + m; put('A', Math.abs(T.A[q] - T0.A[q]), at(o + m)); }
      put('b', Math.abs(T.b[j * k + i] - T0.b[j * k + i]), at(o + k));
    }
    put('c0', Math.abs(T.c0[i] - T0.c0[i]), (sg * Math.sqrt((2 * Math.log((2 * k) / C_DELTA)) / Nh)) + Dl);
  }
  // the read-out centred over the 256 bytes, fitted and planted; its solution's columns centred alike
  const centre = (M, n) => { const O = new Float64Array(256 * n); for (let m = 0; m < n; m++) { let s = 0; for (let v = 0; v < 256; v++) s = s + M[v * n + m]; const a = s / 256; for (let v = 0; v < 256; v++) O[v * n + m] = M[v * n + m] - a; } return O; };
  const Wf = centre(T.W, k), wf = centre(T.w0, 1), Wp = centre(T0.W, k), wp = centre(T0.w0, 1), be = { W: new Float64Array(256 * k), w0: new Float64Array(256) };
  for (let v = 0; v < 256; v++) {
    let s = 0, q = 0; for (let m = 0; m < k; m++) { s = s + Math.abs(Wp[v * k + m]); q = q + Wf[v * k + m] * Wf[v * k + m]; } q = q + wf[v] * wf[v];
    const rv = (P23 * Lm) + (Dl * s), sv = c2.fac * Math.sqrt(q), at = (p) => bound(c2, c2.NNi[p * mh + p], rv, sv);
    for (let m = 0; m < k; m++) { be.W[v * k + m] = at(m); put('W', Math.abs(Wf[v * k + m] - Wp[v * k + m]), be.W[v * k + m]); }
    be.w0[v] = at(k); put('w0', Math.abs(wf[v] - wp[v]), be.w0[v]);
  }
  return { F, be, rmax: mr };
}
// T6.4: Beps of A.8 for free15's fit f and its turn t
function t6Turn(f, t, T0, rmax, np, k) {
  const m = f.M.mt, B = boundParts(f.M.NN, m, np, k, SIGMA * (1 + C_DELTA)); if (!B) return null;
  const nb = f.Vs.reduce((s, V) => s + V.length, 0), Ctr = new Float64Array(nb * m), Bf = new Float64Array(nb * k), Bp = new Float64Array(nb * k); let row = 0;
  f.Vs.forEach((V, ph) => { const ta = tauList(k, (3 - ph) % 3); V.forEach((v, l) => {
    if (l < V.length - 1) Ctr[row * m + f.M.at[ph] + l] = 1; else for (let u = 0; u < V.length - 1; u++) Ctr[row * m + f.M.at[ph] + u] = -1;
    for (let i = 0; i < k; i++) { Bf[row * k + i] = f.E[ph][v * k + i]; Bp[row * k + i] = T0.E[v * k + ta[i]]; }
    row++;
  }); });
  const Jn = JACOBI(MULNT(MUL(Ctr, B.NNi, nb, m, m), Ctr, nb, m, nb), nb), Jb = JACOBI(MULTN(Bf, Bf, nb, k, k), k), Js = JACOBI(MULTN(Bp, Bp, nb, k, k), k); if (Jn.refused || Jb.refused || Js.refused) return null;
  const top = (J) => J.val[eigOrder(J, true)[0]]; let smax = 0; for (let i = 0; i < k; i++) { const s = B.fac * colNorm(f.Th, m, k, i); if (s > smax) smax = s; }
  const dS = Math.sqrt(k * top(Jn)) * (B.rad + B.root * rmax) + Math.sqrt(nb * k) * smax, dX = dS * (Math.sqrt(top(Jb)) + Math.sqrt(top(Js)));
  return (2 * dX) / (t.sv[k - 1] + Js.val[eigOrder(Js, false)[0]]);
}
async function cmdT6(argv) {
  const a = parseArgs(argv, { ...LAB, planted: S1, null: S1 }), pf = (f) => path.join(a.planted, f);
  const P = readStage(STAGE(a.planted, 0)), lp = readLogp(pf('logp.f32')), ctx = readCtx(pf('windows.ctx')), ch = readChart(pf('planted.chart')), hid = readChart(pf('planted.hidden')), sc = readF64(pf('planted.scale'));
  const T0 = parseTables(new Uint8Array(readShared(pf('planted.tables'))), pf('planted.tables')), Z = readStage(STAGE(a.null, 0)), N = P.N, Nh = N / 2, k = ch.k;
  need(Z.N === N && ctx.N === N && lp.N === N && T0.k === k && T0.mode === 0 && sc.length === 1, 'the files of the sets do not fit one another');
  const sh = sc[0], out = new Out('t6', a.label, a.out), refusals = {}, take = (r) => { for (const c in r) refusals[c] = (refusals[c] || 0) + r[c]; }, quiet = { line() {} }, { XS, Dl } = fileSizes(P.x, N, ch);
  // 1. the fit and its bounds
  const r = await fitCore(P.x, N, ctx.b, lp.x, ch, 'beat1', 'copy'); let madds = COST.fit(N, k, r.nV || 0), cause = r.refused, tb = null; if (cause) count(refusals, cause);
  if (!cause && (r.nV !== 32 || r.Vs[0].some((v, i) => v !== ALPHA[i]))) cause = 'bytes';
  if (!cause) { tb = t6Tables(r, T0, Dl, lp.x, N, k); if (!tb) cause = 'conditioning'; }
  // 2. M1 with the null in DS's place
  const sets = []; let S12 = null, Db = null, Lmin = null;
  for (const [name, x] of [['V6D', P.x], ['DS', Z.x]]) { const q = await chartsCore(x, N, ctx.b, 0, [k], false); take(q.refusals); madds += q.madds; sets.push({ name, x, mu: q.st.mu, Sigma: q.st.Sigma, charts: new Map(q.charts.map((c) => [c.name, c])) }); }
  const Sk = `S${k}`, names = [Sk, 'W2', `K${k}`].filter((n) => sets[0].charts.has(n));
  if (names.length) {
    const m = await m1Core(sets, N, ctx.b, 0, [k], names, 0x52534E4348525431n, quiet, { Q: ch.Q, k, H: hid.Q, nh: hid.k }); take(m.refusals); madds += m.madds;
    if (m.res[Sk]) { S12 = m.res[Sk].word; Db = m.res[Sk].D; }
    const np = Nh * 255, su = Math.max(sh * sh, SIGMAP * SIGMAP), xL = 20 * C_LN2, rho = P40;
    for (const c of m.byK[0]) {
      if (c.gs) continue;
      const L = c.sets[0].laws; let nm = null; for (const l of L) if (l.NUM !== null && (nm === null || l.NUM > nm)) nm = l.NUM; if (nm === null) continue;
      const tz = L.find((l) => l.tz !== null).tz, trCu = (sh * sh) * c.hR + (SIGMAP * SIGMAP) * ((k - c.qR) - c.hR);
      const Vmax = 2 * nm + 2 * ((np * trCu + 2 * su * Math.sqrt(k * np * xL)) + 2 * su * xL), Lv = 0.5 * Math.log((Vmax + rho) / rho) + xL, rt = (P23 * Math.sqrt(XS * nm)) / tz;
      const Lr = ((np * trCu - 2 * su * Math.sqrt(k * np * xL)) - 2 * su * Lv - rho) / tz - rt;
      if (process.env.READER_DEBUG) { let dm = Infinity; for (const l of L) if (l.D !== null && l.D < dm) dm = l.D; process.stderr.write(`Lr ${Lr} least D ${dm}\n`); }
      if (Lmin === null || Lr < Lmin) Lmin = Lr;
    }
  }
  // 3. M6 framed at 1 on the fitted and the planted tables
  let bitsBound = null, bitsDiff = null;
  if (r.T) {
    const co = r.co[1], q = await pool.run('process', [r.T, T0].map((T) => ({ T, c: co, ctx: ctx.b, w0: Nh, w1: N, Hp: 1, trackMax: true }))); let steps = 0;
    for (const v of q) { madds += COST.m6(Nh, k); steps += v.refusals; } if (steps) take({ step: steps });
    bitsDiff = Math.abs(q[0].bp - q[1].bp);
    if (tb) {
      const { be } = tb, Lg = Math.max(q[0].Lg, q[1].Lg), tau = [0, 1, 2].map((e) => tauList(k, e)); let S = 0;
      for (let w = 0; w < Nh; w++) { let ws = 0; for (let t = 0; t <= 254; t++) { const f = tau[Math.floor((t % 15) / 5)], o = (w * 256 + t) * k; let mx = 0; for (let v = 0; v < 256; v++) { let s = 0; for (let m = 0; m < k; m++) s = s + be.W[v * k + m] * Math.abs(co[o + f[m]]); s = be.w0[v] + s; if (s > mx) mx = s; } ws = ws + mx; } S = S + ws; }
      bitsBound = (((2 / C_LN2) * S) / (Nh * 255)) + P40 * (1 + Lg);
    }
  }
  // 4. the turn of free15 on the planted chart
  let eps = null, Beps = null, nOne = null;
  if (r.Fg) {
    const f = runLaw('free15', r.Fg, r.Gg, k), t = findTurn(f, k); for (const c of causesOf([f], [t])) count(refusals, c);
    if (!t.refused) {
      nOne = t.n_one; const ta = tauList(k, 2); let s = 0;
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const e = t.R[i * k + j] - (j === ta[i] ? 1 : 0); s = s + e * e; }
      eps = Math.sqrt(s);
      if (tb) { Beps = t6Turn(f, t, T0, tb.rmax, Nh * 255, k); if (Beps === null) cause = 'conditioning'; }
    }
  }
  // 5. M4a, the null's S12 in DS's place
  let m4 = { word: null, n: null };
  if (sets[1].charts.has(Sk)) {
    m4 = await m4aCore([{ name: 'V6D', open: () => P.x, c: ch, Sigma: sets[0].Sigma }, { name: 'DS', open: () => Z.x, c: { ...sets[1].charts.get(Sk), mu: sets[1].mu }, Sigma: sets[1].Sigma }], N, ctx.b, 0x52534E5348554631n, 200, quiet, () => {});
    take(m4.refusals); madds += m4.madds;
  }
  madds += COST.appA(k, r.nV || 0);
  const tn = ['E', 'b', 'A', 'W', 'w0', 'c0'], line = {}; for (const t of tn) line[t] = tb ? { maxratio: R(tb.F[t].maxratio), over: tb.F[t].over } : null;
  const parts = [tb !== null && tn.every((t) => tb.F[t].over === 0), S12 === 'CLOSED' && Db !== null && Lmin !== null && Db < Lmin, bitsBound !== null && bitsDiff <= bitsBound,
    eps !== null && Beps !== null && eps <= Beps && Beps < 0.75 && nOne === k / 3, m4.word === 'BEAT-LAW' && m4.n.includes(1)];
  out.line('t6', { ...line, S12, D_best: R(Db), Lmin: R(Lmin), bits_diff: R(bitsDiff), bits_bound: R(bitsBound), eps: R(eps), Beps: R(Beps), n_one: nOne, m4a: m4.word, m4a_n: m4.n, word: !cause && parts.every((v) => v) ? 'GREEN' : 'RED', cause });
  out.finish(refusals, madds);
}

await mainOf({ windows: cmdWindows, charts: cmdCharts, m1: cmdM1, match: cmdMatch, m2: cmdM2, m3: cmdM3, m4a: cmdM4a, fit: cmdFit, m5: cmdM5, m6: cmdM6, synth: cmdSynth, t6: cmdT6,
  position: cmdPosition, compose: cmdCompose, lags: cmdLags, between: cmdBetween, rms: cmdRms });
