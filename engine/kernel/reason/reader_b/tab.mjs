// tab.mjs: the tables part (E.10) of the reader, from SHEET.md. Node 22, built-in modules only.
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

// ================================================================ tab.mjs: E.10
function periodTrig(Rn) {
  const cs = new Float64Array(34 * Rn), sn = new Float64Array(34 * Rn);
  for (let p = 2; p <= 33; p++) for (let t = 0; t < Rn; t++) { const a = (C_TWOPI * t) / p; cs[p * Rn + t] = Math.cos(a); sn[p * Rn + t] = Math.sin(a); }
  return { cs, sn };
}
function taperOf(Rn) { const h = new Float64Array(Rn); for (let t = 0; t < Rn; t++) { const s = Math.sin((C_PI * (t + 0.5)) / Rn); h[t] = s * s; } return h; }
// the power of a centred table at p = 2..33; En is the real table's
function powerOf(w, Rn, Cn, En, tap, trig) {
  let x = w;
  if (tap) { x = new Float64Array(Rn * Cn); for (let t = 0; t < Rn; t++) for (let c = 0; c < Cn; c++) x[t * Cn + c] = w[t * Cn + c] * tap[t]; }
  const out = new Float64Array(34), re = new Float64Array(Cn), im = new Float64Array(Cn);
  for (let p = 2; p <= 33; p++) {
    re.fill(0); im.fill(0);
    for (let t = 0; t < Rn; t++) {
      const a = trig.cs[p * Rn + t], b = trig.sn[p * Rn + t], q = t * Cn;
      for (let c = 0; c < Cn; c++) { re[c] = re[c] + x[q + c] * a; im[c] = im[c] + x[q + c] * b; }
    }
    let s = 0;
    for (let c = 0; c < Cn; c++) s = s + (re[c] * re[c] + im[c] * im[c]);
    out[p] = s / (Rn * En);
  }
  return out;
}
// fundamental trig: cos((2pi (k t)) / R), k = 0 .. R/2 - 1
function fourierTrig(Rn) {
  const H = Rn / 2, cs = new Float64Array(H * Rn), sn = new Float64Array(H * Rn);
  for (let k = 1; k < H; k++) for (let t = 0; t < Rn; t++) { const a = (C_TWOPI * (k * t)) / Rn; cs[k * Rn + t] = Math.cos(a); sn[k * Rn + t] = Math.sin(a); }
  return { cs, sn };
}
HANDLERS.surr = (j) => {
  const { Rn, Cn, seed, r0, r1, Sm, aN, En, taper } = j, H = Rn / 2, KN = H - 1;
  const f = fourierTrig(Rn), trig = periodTrig(Rn), tap = taper ? taperOf(Rn) : null;
  const sd = new Float64Array(H * Cn);
  for (let k = 1; k < H; k++) for (let c = 0; c < Cn; c++) sd[k * Cn + c] = Math.sqrt(Sm[k * Cn + c] / 2);
  const ws = new Float64Array(Rn * Cn), A1 = new Float64Array(Cn), A2 = new Float64Array(Cn), out = [];
  for (let r = r0; r < r1; r++) {
    const gs = new Gauss(BigInt(seed), BigInt(r) * BigInt(KN * Cn));
    ws.fill(0);
    for (let k = 1; k < H; k++) {
      for (let c = 0; c < Cn; c++) { const g1 = gs.next(), g2 = gs.next(), s = sd[k * Cn + c]; A1[c] = 2 * (s * g1); A2[c] = 2 * (s * g2); }
      for (let t = 0; t < Rn; t++) {
        const a = f.cs[k * Rn + t], b = f.sn[k * Rn + t], q = t * Cn;
        for (let c = 0; c < Cn; c++) ws[q + c] = ws[q + c] + (A1[c] * a - A2[c] * b);
      }
    }
    for (let t = 0; t < Rn; t++) { const s = t % 2 ? -1 : 1, q = t * Cn; for (let c = 0; c < Cn; c++) ws[q + c] = (ws[q + c] + aN[c] * s) / Rn; }
    out.push(powerOf(ws, Rn, Cn, En, tap, trig));
  }
  return out;
};
HANDLERS.rperm = (j) => {
  const { Rn, Cn, perms, w, En, taper } = j, trig = periodTrig(Rn), tap = taper ? taperOf(Rn) : null, x = new Float64Array(Rn * Cn);
  return perms.map((a) => { for (let t = 0; t < Rn; t++) for (let c = 0; c < Cn; c++) x[t * Cn + c] = w[a[t] * Cn + c]; return powerOf(x, Rn, Cn, En, tap, trig); });
};
// one-sided Jacobi of the centred table (E.10.1, score series); columns kept as rows of At
function scoreSeries(w, Rn, Cn) {
  const At = transpose(w, Rn, Cn), tol = Math.pow(2, -40);
  for (let sweep = 1; sweep <= 30; sweep++) {
    let rot = false;
    for (let i = 0; i <= Cn - 2; i++) for (let j = i + 1; j <= Cn - 1; j++) {
      const p = i * Rn, q = j * Rn;
      let aa = 0, bb = 0, ab = 0;
      for (let t = 0; t < Rn; t++) { const x = At[p + t], y = At[q + t]; aa = aa + x * x; bb = bb + y * y; ab = ab + x * y; }
      if (aa > 0 && bb > 0 && Math.abs(ab) > tol * Math.sqrt(aa * bb)) {
        const ze = (bb - aa) / (2 * ab), tn = (ze >= 0 ? 1 : -1) / (Math.abs(ze) + Math.sqrt(1 + ze * ze));
        const cs = 1 / Math.sqrt(1 + tn * tn), sn = tn * cs;
        for (let t = 0; t < Rn; t++) { const x = At[p + t], y = At[q + t]; At[p + t] = cs * x - sn * y; At[q + t] = sn * x + cs * y; }
        rot = true;
      }
    }
    if (!rot) return { A: transpose(At, Cn, Rn), sweeps: sweep };
    if (sweep === 30) return { A: null, sweeps: 30 };
  }
}
function chunks(n, size) { const o = []; for (let a = 0; a < n; a += size) o.push([a, Math.min(n, a + size)]); return o; }

async function cmdPower(argv) {
  const a = parseArgs(argv, { table: { t: 'str', req: true }, rows: { t: 'int', req: true }, cols: { t: 'int', req: true }, nsurr: { t: 'int' }, swin: { t: 'int' },
    nperm: { t: 'int' }, seed: { t: 'seed', req: true }, taper: { t: 'flag' }, scores: { t: 'flag' }, out: { t: 'str', req: true } });
  const Rn = a.rows, Cn = a.cols, surr = a.nsurr !== undefined;
  need(surr !== (a.nperm !== undefined), 'give one of --nsurr and --nperm');
  need(Rn >= 2 && Cn >= 1, '--rows or --cols out of range');
  if (surr) {
    need(a.swin !== undefined, 'missing parameter --swin');
    need(a.nsurr >= 1 && Rn % 2 === 0, '--nsurr needs a count of 1 or more and an even --rows');
    need(a.swin % 2 === 1 && a.swin <= Rn / 2 - 1, '--swin out of range');
  } else { need(a.swin === undefined, '--swin goes with --nsurr'); need(a.nperm >= 1, '--nperm out of range'); }
  const sab = readShared(a.table);
  need(sab.byteLength === Rn * Cn * 4, 'the table file does not fit --rows and --cols');
  const tab = new Float32Array(sab), w = shared(Rn * Cn), mean = new Float64Array(Cn);
  for (let c = 0; c < Cn; c++) { let s = 0; for (let t = 0; t < Rn; t++) s = s + tab[t * Cn + c]; mean[c] = s / Rn; }
  for (let t = 0; t < Rn; t++) for (let c = 0; c < Cn; c++) w[t * Cn + c] = tab[t * Cn + c] - mean[c];
  let En = 0; for (let i = 0; i < w.length; i++) En = En + w[i] * w[i];
  const out = new Out('power', undefined, a.out), taper = !!a.taper;
  const line = { rows: Rn, cols: Cn, En: R(En), taper, scores: !!a.scores, sweeps: null, frob_diff: null, colnorms: null, refused: null, nsurr: a.nsurr ?? null, swin: a.swin ?? null, nperm: a.nperm ?? null,
    p: Array.from({ length: 32 }, (_, i) => i + 2), Tp: null, maxs: null, nge: null };
  let x = w;
  if (a.scores) {
    const s = scoreSeries(w, Rn, Cn);
    if (!s.A) {
      out.line('table', { ...line, sweeps: 30, refused: 'jacobi' });
      out.finish({ jacobi: 1 }, 0, NOKEYS);
      return;
    }
    x = shared(Rn * Cn); x.set(s.A);
    let ss = 0; for (let i = 0; i < x.length; i++) ss = ss + x[i] * x[i];
    const nn = new Float64Array(Cn);
    for (let c = 0; c < Cn; c++) { let q = 0; for (let t = 0; t < Rn; t++) q = q + x[t * Cn + c] * x[t * Cn + c]; nn[c] = q; }
    nn.sort(); nn.reverse();
    Object.assign(line, { sweeps: s.sweeps, frob_diff: R(Math.abs(ss - En)), colnorms: RL(nn) });
  }
  const Tp = powerOf(x, Rn, Cn, En, taper ? taperOf(Rn) : null, periodTrig(Rn));
  let list = [];
  if (surr) {
    const H = Rn / 2, f = fourierTrig(Rn), Pk = new Float64Array(H * Cn), Sm = new Float64Array(H * Cn), aN = new Float64Array(Cn);
    const ak = new Float64Array(Cn), bk = new Float64Array(Cn);
    for (let k = 1; k < H; k++) {
      ak.fill(0); bk.fill(0);
      for (let t = 0; t < Rn; t++) { const p = f.cs[k * Rn + t], q = f.sn[k * Rn + t]; for (let c = 0; c < Cn; c++) { ak[c] = ak[c] + x[t * Cn + c] * p; bk[c] = bk[c] + x[t * Cn + c] * q; } }
      for (let c = 0; c < Cn; c++) Pk[k * Cn + c] = ak[c] * ak[c] + bk[c] * bk[c];
    }
    for (let t = 0; t < Rn; t++) for (let c = 0; c < Cn; c++) aN[c] = aN[c] + x[t * Cn + c] * (t % 2 ? -1 : 1);
    const win = new Float64Array(a.swin);
    for (let c = 0; c < Cn; c++) for (let k = 1; k < H; k++) {
      const k0 = Math.min(Math.max(k - (a.swin - 1) / 2, 1), H - a.swin);
      for (let i = 0; i < a.swin; i++) win[i] = Pk[(k0 + i) * Cn + c];
      Sm[k * Cn + c] = median(win) / C_LN2;
    }
    const res = await pool.run('surr', chunks(a.nsurr, 25).map(([r0, r1]) => ({ Rn, Cn, seed: a.seed, r0, r1, Sm, aN, En, taper })));
    list = res.flat();
  } else {
    const sm = new SplitMix(a.seed), perms = [];
    for (let r = 0; r < a.nperm; r++) perms.push(sm.permute(Int32Array.from({ length: Rn }, (_, i) => i)));
    const res = await pool.run('rperm', chunks(a.nperm, 50).map(([r0, r1]) => ({ Rn, Cn, perms: perms.slice(r0, r1), w: x, En, taper })));
    list = res.flat();
  }
  const T = [], mx = [], ng = [];
  for (let p = 2; p <= 33; p++) {
    let m = list[0][p], n = 0;
    for (const l of list) { if (l[p] > m) m = l[p]; if (l[p] >= Tp[p]) n++; }
    T.push(Tp[p]); mx.push(m); ng.push(n);
  }
  out.line('table', { ...line, Tp: RL(T), maxs: RL(mx), nge: ng });
  out.finish({}, 0, NOKEYS);
}

async function cmdAgree(argv) {
  const a = parseArgs(argv, { windows: { t: 'str', req: true }, out: { t: 'str', req: true } });
  const b = new Uint8Array(readShared(a.windows));
  need(b.length > 0 && b.length % (256 * 16) === 0, 'the window file is not a whole multiple of 16 windows');
  const N = b.length / 256, Ng = N / 16, Ab = new Float64Array(35), Abg = [];
  for (let k = 0; k <= 34; k++) Abg.push(new Float64Array(16));
  for (let k = 1; k <= 33; k++) {
    let s = 0;
    for (let j = 0; j < N; j++) {
      let n = 0; const o = 256 * j;
      for (let t = 0; t <= 255 - k; t++) if (b[o + t] === b[o + t + k]) n++;
      const A = n / (256 - k), g = Math.floor(j / Ng);
      s = s + A; Abg[k][g] = Abg[k][g] + A;
    }
    Ab[k] = s / N;
    for (let g = 0; g < 16; g++) Abg[k][g] = Abg[k][g] / Ng;
  }
  const out = new Out('agree', undefined, a.out);
  const f = { k: [], kprime: [], L: [], SE: [], zt: [] };
  for (let k = 2; k <= 32; k++) {
    const kp = Ab[k - 1] >= Ab[k + 1] ? k - 1 : k + 1, Lg = new Float64Array(16);
    for (let g = 0; g < 16; g++) Lg[g] = Abg[k][g] - Abg[kp][g];
    const L = Ab[k] - Ab[kp], SE = sampleSd(Lg) / Math.sqrt(16);
    f.k.push(k); f.kprime.push(kp); f.L.push(L); f.SE.push(SE); f.zt.push(L / SE);
  }
  out.line('agree', { N, Ab: RL(Ab.subarray(1, 34)), Ab_g: Array.from({ length: 16 }, (_, g) => RL(Abg.slice(1, 34).map((l) => l[g]))), k: f.k, kprime: f.kprime, L: RL(f.L), SE: RL(f.SE), zt: RL(f.zt) });
  out.finish({}, 0, NOKEYS);
}

// the synthetic tables of E.0
function oneOverF(gs) {
  const n = 2048, x = new Float64Array(n);
  for (let o = 1; o <= 10; o++) {
    const ro = 1 - Math.pow(2, -o), co = Math.sqrt(1 - ro * ro);
    let s = gs.next(); x[0] = x[0] + s;
    for (let t = 1; t < n; t++) { s = ro * s + co * gs.next(); x[t] = x[t] + s; }
  }
  return x.subarray(1792, 2048);
}
async function cmdMake(argv) {
  const a = parseArgs(argv, { kind: { t: 'str', req: true }, cos: { t: 'flag' }, seed: { t: 'seed', req: true }, out: { t: 'str', req: true } });
  need(['indep', 'shared3', 'shared8'].includes(a.kind), '--kind is indep, shared3 or shared8');
  const Rn = 256, Cn = 192, gs = new Gauss(a.seed), tab = new Float64Array(Rn * Cn);
  if (a.kind === 'indep') for (let c = 0; c < Cn; c++) { const x = oneOverF(gs); for (let t = 0; t < Rn; t++) tab[t * Cn + c] = x[t]; }
  else {
    const S = a.kind === 'shared3' ? 3 : 8, cur = []; for (let s = 0; s < S; s++) cur.push(oneOverF(gs));
    const Lo = gs.fill(Cn * S);
    for (let t = 0; t < Rn; t++) for (let c = 0; c < Cn; c++) { let q = 0; for (let s = 0; s < S; s++) q = q + Lo[c * S + s] * cur[s][t]; tab[t * Cn + c] = q + 0.125 * gs.next(); }
  }
  let rms = null;
  if (a.cos) {
    let s = 0; for (let i = 0; i < tab.length; i++) s = s + tab[i] * tab[i];
    rms = Math.sqrt(s / (256 * 192));
    const uc = gs.fill(Cn); let q = 0; for (let c = 0; c < Cn; c++) q = q + uc[c] * uc[c];
    const un = Math.sqrt(q / 192);
    for (let t = 0; t < Rn; t++) { const w = rms * Math.cos((2 * C_PI * t) / 15); for (let c = 0; c < Cn; c++) tab[t * Cn + c] = tab[t * Cn + c] + w * (uc[c] / un); }
  }
  const bytes = u8(Float32Array.from(tab)); writeOut(a.out, bytes);
  const out = new Out('make', undefined, a.out);
  out.line('table', { table_kind: a.kind, cos: !!a.cos, seed: a.seed.toString(16).padStart(16, '0'), rms: R(rms), sha256: sha256(bytes) });
  out.finish({}, 192 * (10 * 2048 * 3 + 256));
}
await mainOf({ power: cmdPower, agree: cmdAgree, make: cmdMake });
