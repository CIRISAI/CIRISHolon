// haar.mjs: the Haar draws (E.11) of the reader, from SHEET.md. Node 22, built-in modules only.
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

// ================================================================ haar.mjs: E.11
function haarDraw(G) {
  const A = G, Q = eye(), Rd = new Float64Array(D), refl = [], s = new Float64Array(D), f = new Float64Array(D);
  const apply = (M, v, vn, k, c0) => {
    s.fill(0);
    for (let i = k; i < D; i++) { const x = v[i], o = i * D; for (let c = c0; c < D; c++) s[c] = s[c] + x * M[o + c]; }
    for (let c = c0; c < D; c++) f[c] = (2 * s[c]) / vn;
    for (let i = k; i < D; i++) { const x = v[i], o = i * D; for (let c = c0; c < D; c++) M[o + c] = M[o + c] - f[c] * x; }
  };
  for (let k = 0; k <= D - 2; k++) {
    let n2 = 0; for (let i = k; i < D; i++) n2 = n2 + A[i * D + k] * A[i * D + k];
    const nrm = Math.sqrt(n2), al = A[k * D + k] >= 0 ? -nrm : nrm, v = new Float64Array(D);
    for (let i = k; i < D; i++) v[i] = A[i * D + k];
    v[k] = A[k * D + k] - al;
    let vn = 0; for (let i = k; i < D; i++) vn = vn + v[i] * v[i];
    if (vn === 0) { Rd[k] = A[k * D + k]; refl.push(null); continue; }
    apply(A, v, vn, k, k);
    Rd[k] = A[k * D + k]; refl.push({ v, vn });
  }
  Rd[D - 1] = A[(D - 1) * D + D - 1];
  for (let k = D - 2; k >= 0; k--) if (refl[k]) apply(Q, refl[k].v, refl[k].vn, k, 0);
  let neg = 0;
  for (let c = 0; c < D; c++) { const sg = Rd[c] < 0 ? -1 : 1; if (sg < 0) neg++; for (let i = 0; i < D; i++) Q[i * D + c] = Q[i * D + c] * sg; }
  return { H: Q, neg };
}
HANDLERS.draws = ({ seed, n0, n1, pmax }) => {
  const x = [], neg = [];
  for (let n = n0; n < n1; n++) {
    const { H, neg: g } = haarDraw(new Gauss(seed, BigInt(n) * BigInt(DD / 2)).fill(DD)), tr = new Float64Array(pmax + 1);
    let P = H; tr[1] = trace(P);
    for (let p = 2; p <= pmax; p++) { P = MUL(P, H); tr[p] = trace(P); }
    x.push(tr); neg.push(g);
  }
  return { x, neg };
};
async function cmdHaar(argv) {
  const a = parseArgs(argv, { seed: { t: 'seed', req: true }, ndraw: { t: 'int', req: true }, pmax: { t: 'int', req: true }, out: { t: 'str', req: true } });
  need(a.ndraw >= 2, '--ndraw out of range'); need(a.pmax >= 1, '--pmax out of range');
  const jobs = []; for (let n = 0; n < a.ndraw; n += 4) jobs.push({ seed: a.seed, n0: n, n1: Math.min(a.ndraw, n + 4), pmax: a.pmax });
  const res = await pool.run('draws', jobs), x = res.flatMap((r) => r.x), neg = res.flatMap((r) => r.neg).reduce((s, v) => s + v, 0);
  const out = new Out('haar', undefined, a.out), nd = a.ndraw;
  for (let p = 1; p <= a.pmax; p++) {
    let s = 0; for (let n = 0; n < nd; n++) s = s + x[n][p];
    const mean = s / nd; let v = 0;
    for (let n = 0; n < nd; n++) v = v + (x[n][p] - mean) * (x[n][p] - mean);
    const vr = v / (nd - 1), eta = p % 2 ? 0 : 1;
    out.line('haar', { p, mean: R(mean), var: R(vr), zm: R((mean - eta) / Math.sqrt(p / nd)), zv: R((vr - p) / (p * Math.sqrt(2 / (nd - 1)))) });
  }
  out.line('haar', { ndraw: nd, pmax: a.pmax, negdiag: neg });
  out.finish({}, 0, NOKEYS);
}
// haar.mjs has one command and takes no command word
if (isMainThread) process.argv.splice(2, 0, 'haar');
await mainOf({ haar: cmdHaar });
