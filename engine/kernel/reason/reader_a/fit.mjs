// fit.mjs -- the reasoning tier's reader (SHEET.md), author A. Node 22, built-in modules only.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import process from 'process';

// ===================================================================== arithmetic, bits
const _dv = new DataView(new ArrayBuffer(8));
function fromHex(h) {
  if (typeof h !== 'string' || !/^[0-9a-fA-F]{16}$/.test(h)) die(`not 16 hexadecimal digits: ${h}`);
  _dv.setBigUint64(0, BigInt('0x' + h));
  return _dv.getFloat64(0);
}
function toHex(v) { _dv.setFloat64(0, v); return _dv.getBigUint64(0).toString(16).padStart(16, '0'); }
const C_JOFF = fromHex('3d70000000000000');
const C_BIG = fromHex('5f30000000000000');
const C_RIDGE = fromHex('3f50000000000000');
const C_M64 = fromHex('c050000000000000');
const C_UNSCALE = fromHex('3f847ae147ae147b');
const C_EXIT = fromHex('3eb0000000000000');
const C_KAPPA = fromHex('42b0000000000000');
const C_EPS = fromHex('3cb0000000000000');
const C_U = fromHex('3ca0000000000000');
const C_MAD = fromHex('3ff7b8bac710cb29');
const C_TWOPI = fromHex('401921fb54442d18');
const C_PI = fromHex('400921fb54442d18');
const C_LN2 = fromHex('3fe62e42fefa39ef');
const C_09 = fromHex('3feccccccccccccd');
const C_01 = fromHex('3fb999999999999a');
const C_H = fromHex('3fe0000000000000');
const C_Q = fromHex('3fd0000000000000');
const TWO_M52 = Math.pow(2, -52);
const D = 192;

function die(msg) { process.stderr.write(String(msg) + '\n'); process.exit(2); }

function HYP(a, b) {
  let x = Math.abs(a), y = Math.abs(b);
  if (x < y) { const t = x; x = y; y = t; }
  if (x == 0) return +0.0;
  const r = y / x;
  return x * Math.sqrt(1 + r * r);
}
function SIGNED(r, g) { return g >= 0 ? Math.abs(r) : -Math.abs(r); }
function median(arr) {
  const x = Float64Array.from(arr).sort();
  const n = x.length;
  if (n === 0) return NaN;
  if (n % 2 === 1) return x[(n - 1) / 2];
  return (x[n / 2 - 1] + x[n / 2]) / 2;
}
function sampleSpread(arr) {
  const n = arr.length;
  let s = +0.0; for (let i = 0; i < n; i++) s = s + arr[i];
  const m = s / n;
  let q = +0.0; for (let i = 0; i < n; i++) { const e = arr[i] - m; q = q + e * e; }
  return Math.sqrt(q / (n - 1));
}
function meanOf(arr) { let s = +0.0; for (let i = 0; i < arr.length; i++) s = s + arr[i]; return s / arr.length; }
function corr(x, y) {
  const mx = meanOf(x), my = meanOf(y);
  let sxy = +0.0, sxx = +0.0, syy = +0.0;
  for (let t = 0; t < x.length; t++) { const a = x[t] - mx, b = y[t] - my; sxy = sxy + a * b; }
  for (let t = 0; t < x.length; t++) { const a = x[t] - mx; sxx = sxx + a * a; }
  for (let t = 0; t < y.length; t++) { const b = y[t] - my; syy = syy + b * b; }
  return sxy / Math.sqrt(sxx * syy);
}

// ===================================================================== generators (E.2)
const M64 = (1n << 64n) - 1n;
class SM {
  constructor(seed) { this.s = BigInt.asUintN(64, seed); }
  next() {
    this.s = (this.s + 0x9E3779B97F4A7C15n) & M64;
    let z = this.s;
    z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M64;
    z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M64;
    return z ^ (z >> 31n);
  }
  U() { return (Number(this.next() >> 12n) + 0.5) * TWO_M52; }
}
class GS {
  constructor(seed) { this.sm = new SM(seed); this.has = false; this.v2 = 0; }
  next() {
    if (this.has) { this.has = false; return this.v2; }
    const u1 = this.sm.U();
    const u2 = this.sm.U();
    const lg = Math.log(u1);
    const r = Math.sqrt(-2 * lg);
    const a = C_TWOPI * u2;
    this.v2 = r * Math.sin(a);
    this.has = true;
    return r * Math.cos(a);
  }
}
function permute(a, sm) {
  for (let i = a.length - 1; i >= 1; i--) {
    const u = sm.next();
    const j = Number((u * BigInt(i + 1)) >> 64n);
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

// ===================================================================== matrices (1.3)
function MUL(A, B, r, inner, c) { // r x inner times inner x c
  const C = new Float64Array(r * c);
  for (let i = 0; i < r; i++) {
    const ci = i * c, ai = i * inner;
    for (let k = 0; k < inner; k++) {
      const a = A[ai + k], bk = k * c;
      for (let j = 0; j < c; j++) C[ci + j] = C[ci + j] + a * B[bk + j];
    }
  }
  return C;
}
function MULTN(A, B, inner, r, c) { // A: inner x r, B: inner x c -> r x c, A^T B
  const C = new Float64Array(r * c);
  for (let k = 0; k < inner; k++) {
    const ak = k * r, bk = k * c;
    for (let i = 0; i < r; i++) {
      const a = A[ak + i], ci = i * c;
      for (let j = 0; j < c; j++) C[ci + j] = C[ci + j] + a * B[bk + j];
    }
  }
  return C;
}
function MULNT(A, B, r, inner, c) { // A: r x inner, B: c x inner -> r x c, A B^T
  const C = new Float64Array(r * c);
  for (let i = 0; i < r; i++) {
    const ai = i * inner;
    for (let j = 0; j < c; j++) {
      const bj = j * inner;
      let s = +0.0;
      for (let k = 0; k < inner; k++) s = s + A[ai + k] * B[bj + k];
      C[i * c + j] = s;
    }
  }
  return C;
}
function frob(A) { let s = +0.0; for (let i = 0; i < A.length; i++) s = s + A[i] * A[i]; return Math.sqrt(s); }
function flatDot(A, B) { let s = +0.0; for (let i = 0; i < A.length; i++) s = s + A[i] * B[i]; return s; }
function trace(A, n) { let s = +0.0; for (let i = 0; i < n; i++) s = s + A[i * n + i]; return s; }
// PROJ(Q, C): Q k x D, C D x D
function PROJU(Q, C, k) { return MUL(Q, C, k, D, D); }
function PROJ(Q, C, k) {
  const U = PROJU(Q, C, k);
  const P = new Float64Array(k * k);
  for (let i = 0; i < k; i++) for (let l = 0; l < k; l++) {
    let s = +0.0; const ui = i * D, ql = l * D;
    for (let b = 0; b < D; b++) s = s + U[ui + b] * Q[ql + b];
    P[i * k + l] = s;
  }
  return P;
}
function TPROJ(Q, C, k) {
  const U = PROJU(Q, C, k);
  let s = +0.0;
  for (let i = 0; i < k; i++) for (let b = 0; b < D; b++) s = s + U[i * D + b] * Q[i * D + b];
  return s;
}
function PV(Q, v, k, len) {
  const out = new Float64Array(k);
  for (let i = 0; i < k; i++) { let s = +0.0; for (let a = 0; a < len; a++) s = s + Q[i * len + a] * v[a]; out[i] = s; }
  return out;
}

// ===================================================================== CHOL, SOLVE (1.4)
function CHOL(H, m) {
  const L = new Float64Array(m * m);
  for (let j = 0; j < m; j++) {
    let s = H[j * m + j];
    for (let l = 0; l < j; l++) s = s - L[j * m + l] * L[j * m + l];
    if (!(s > 0)) return { refused: 'cholesky', row: j };
    s = Math.sqrt(s);
    L[j * m + j] = s;
    for (let i = j + 1; i < m; i++) {
      let u = H[i * m + j];
      for (let l = 0; l < j; l++) u = u - L[i * m + l] * L[j * m + l];
      L[i * m + j] = u / s;
    }
  }
  return { L };
}
function SOLVE(L, B, m, c) {
  const X = new Float64Array(m * c);
  const y = new Float64Array(m);
  for (let col = 0; col < c; col++) {
    for (let i = 0; i < m; i++) {
      let v = B[i * c + col];
      for (let l = 0; l < i; l++) v = v - L[i * m + l] * y[l];
      y[i] = v / L[i * m + i];
    }
    for (let i = m - 1; i >= 0; i--) {
      let v = y[i];
      for (let l = i + 1; l < m; l++) v = v - L[l * m + i] * X[l * c + col];
      X[i * c + col] = v / L[i * m + i];
    }
  }
  return X;
}

// ===================================================================== JACOBI (1.5)
function JACOBI(A, n) {
  const a = Float64Array.from(A);
  const V = new Float64Array(n * n);
  for (let i = 0; i < n; i++) V[i * n + i] = 1;
  const F0 = frob(A);
  for (let sweep = 0; sweep < 20; sweep++) {
    for (let p = 0; p < n - 1; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = a[p * n + q];
        if (apq == 0) continue;
        const th = (a[q * n + q] - a[p * n + p]) / (2 * apq);
        let t;
        if (Math.abs(th) > C_BIG) t = 1 / (2 * th);
        else { const th2 = th * th; t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(1 + th2)); }
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue;
          const x = a[r * n + p], y = a[r * n + q];
          const nx = c * x - s * y;
          const ny = s * x + c * y;
          a[r * n + p] = nx; a[r * n + q] = ny; a[p * n + r] = nx; a[q * n + r] = ny;
        }
        const app = a[p * n + p], aqq = a[q * n + q];
        a[p * n + p] = app - t * apq;
        a[q * n + q] = aqq + t * apq;
        a[p * n + q] = +0.0; a[q * n + p] = +0.0;
        for (let r = 0; r < n; r++) {
          const x = V[r * n + p], y = V[r * n + q];
          V[r * n + p] = c * x - s * y;
          V[r * n + q] = s * x + c * y;
        }
      }
    }
  }
  let os = +0.0;
  for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) if (q !== p) os = os + a[p * n + q] * a[p * n + q];
  const off = Math.sqrt(os);
  const val = new Float64Array(n);
  for (let i = 0; i < n; i++) val[i] = a[i * n + i];
  if (off > C_JOFF * F0) return { refused: 'jacobi', off, F0, val, V, n };
  return { val, V, off, F0, n };
}
function eigOrder(val, descending) {
  const idx = Array.from(val, (_, i) => i);
  idx.sort((i, j) => {
    const a = val[i], b = val[j];
    if (a === b) return i - j;
    return descending ? (a > b ? -1 : 1) : (a < b ? -1 : 1);
  });
  return idx;
}
function eigVec(J, i) { // signed column i
  const n = J.n, V = J.V;
  const v = new Float64Array(n);
  for (let a = 0; a < n; a++) v[a] = V[a * n + i];
  let as = 0, best = Math.abs(v[0]);
  for (let a = 1; a < n; a++) { const m = Math.abs(v[a]); if (m > best) { best = m; as = a; } }
  if (v[as] < 0) for (let a = 0; a < n; a++) v[a] = -v[a];
  return v;
}

// ===================================================================== MGS (1.6)
function MGS(G, k, len) {
  const Q = new Float64Array(k * len);
  const v = new Float64Array(len);
  for (let i = 0; i < k; i++) {
    for (let a = 0; a < len; a++) v[a] = G[i * len + a];
    for (let pass = 0; pass < 2; pass++) {
      for (let l = 0; l < i; l++) {
        let d = +0.0;
        for (let a = 0; a < len; a++) d = d + Q[l * len + a] * v[a];
        for (let a = 0; a < len; a++) v[a] = v[a] - d * Q[l * len + a];
      }
    }
    let s = +0.0; for (let a = 0; a < len; a++) s = s + v[a] * v[a];
    const nr = Math.sqrt(s);
    if (nr == 0) return null;
    for (let a = 0; a < len; a++) Q[i * len + a] = v[a] / nr;
  }
  return Q;
}

// ===================================================================== the turn (1.7)
function tauTable(k) { // returns [tau^0, tau^1, tau^2] index maps; k = 3g
  const g = k / 3;
  const t0 = new Int32Array(k), t1 = new Int32Array(k), t2 = new Int32Array(k);
  for (let p = 0; p < k; p++) { t0[p] = p; t1[p] = p >= g ? p - g : p + 2 * g; }
  for (let p = 0; p < k; p++) t2[p] = t1[t1[p]];
  return [t0, t1, t2];
}
function turnVec(y, tau) { const o = new Float64Array(y.length); for (let p = 0; p < y.length; p++) o[p] = y[tau[p]]; return o; }

// ===================================================================== output (section 9, E.12)
function R(v) {
  if (v === null || v === undefined) return null;
  let d;
  if (Number.isFinite(v)) d = v; else if (Number.isNaN(v)) d = 'NaN'; else d = v > 0 ? 'Infinity' : '-Infinity';
  return { d, x: toHex(v) };
}
function RL(arr) {
  if (arr === null || arr === undefined) return null;
  const d = [], x = [];
  for (const v of arr) {
    if (v === null || v === undefined) { d.push(null); x.push(null); continue; }
    const r = R(v); d.push(r.d); x.push(r.x);
  }
  return { d, x };
}
function sha256Buf(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
const C_98 = fromHex('3ff2000000000000');
const M20 = Math.pow(2, -20), M24 = Math.pow(2, -24), M23 = Math.pow(2, -23), M40 = Math.pow(2, -40);

// every file is held here and written only when the command ends without an error (section 2)
const PENDING = [];
function queueFile(p, buf) { PENDING.push([p, buf]); return sha256Buf(buf); }
function bufOf(ta) { return Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength); }
class Out {
  constructor(cmd, label, prefix) {
    this.cmd = cmd; this.label = label === undefined ? null : label; this.prefix = prefix;
    this.lines = []; this.inputs = new Map(); this.refusals = {}; this.t0 = Date.now(); this.madds = 0;
  }
  line(kind, fields) {
    const o = { cmd: this.cmd, label: this.label, kind };
    for (const [k, v] of Object.entries(fields)) o[k] = v;
    this.lines.push(JSON.stringify(o));
  }
  refuse(cause) { this.refusals[cause] = (this.refusals[cause] || 0) + 1; }
  absorb(o) { for (const [k, v] of Object.entries(o.refusals)) this.refusals[k] = (this.refusals[k] || 0) + v; }
  finish(extra) {
    const refusals = {};
    for (const k of Object.keys(this.refusals).sort()) refusals[k] = this.refusals[k];
    const inputs = [];
    for (const [p, h] of this.inputs) inputs.push({ file: path.basename(p), sha256: h });
    const o = { cmd: this.cmd, label: this.label, kind: 'summary', command: COMMAND_LINE, inputs, refusals, madds: Math.round(this.madds) };
    if (extra) for (const [k, v] of Object.entries(extra)) o[k] = v;
    this.lines.push(JSON.stringify(o));
    this.lines.push(JSON.stringify({ cmd: this.cmd, label: this.label, kind: 'time', seconds: R((Date.now() - this.t0) / 1000) }));
    PENDING.push([this.prefix + '.jsonl', Buffer.from(this.lines.join('\n') + '\n', 'utf8')]);
    try {
      for (const [p, buf] of PENDING) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, buf); }
    } catch (e) { die(`cannot write: ${e.message}`); }
  }
}

// ===================================================================== arguments (section 10, E.13)
// p: a file, directory or prefix; pl: a comma list of files; s: another value; b: a flag without a value
const SPEC = {
  windows: { text: 'p', sha256: 's', start: 's', stride: 's', count: 's', label: 's', out: 'p' },
  charts: { set: 'p', setname: 's', ctx: 'p', stage: 's', ks: 's', label: 's', out: 'p' },
  m1: { v6d: 'p', ds: 'p', ctx: 'p', stage: 's', 'charts-v6d': 'p', 'charts-ds': 'p', seed: 's', ks: 's', label: 's', out: 'p' },
  match: { set: 'p', stage: 's', chart: 'p', name: 's', seed: 's', label: 's', out: 'p' },
  m2: { remove: 'p', chart: 'p', matched: 'p', spread: 'p', stage: 's', name: 's', label: 's', out: 'p' },
  m3: { m1: 'pl', m2: 'pl', label: 's', out: 'p' },
  m4a: { v6d: 'p', ds: 'p', ctx: 'p', stage: 's', 'chart-v6d': 'p', 'chart-ds': 'p', 'spread-v6d': 'p', 'spread-ds': 'p', 'shuffle-seed': 's', nshuf: 's', label: 's', out: 'p' },
  fit: { set: 'p', ctx: 'p', stage: 's', chart: 'p', law: 's', P: 's', n: 's', turn: 's', label: 's', out: 'p' },
  m5: { chart: 'p', name: 's', stage: 's', w1: 'p', label: 's', out: 'p' },
  m6: { set: 'p', ctx: 'p', stage: 's', chart: 'p', tables: 'p', label: 's', out: 'p' },
  synth: { kind: 's', seed: 's', useed: 's', N: 's', k: 's', out: 'p' },
  t6: { planted: 'p', null: 'p', label: 's', out: 'p' },
  position: { x: 'p', label: 's', tlo: 's', out: 'p', carrier: 'p', vseed: 's', amps: 's', shape: 'b', Zu: 's', Zd: 's', vshifts: 's', cmp: 's', F: 's', gshift: 's', Kg: 's', dwin: 's', twins: 's', 'perm-seed': 's', nperm: 's', keys: 'p' },
  compose: { x: 'p', label: 's', tlo: 's', len: 's', reverse: 'b', carrier: 'p', vseed: 's', amps: 's', shape: 'b', out: 'p' },
  lags: { x: 'p', label: 's', tlo: 's', tstep: 's', tend: 's', kmax: 's', twins: 'b', keys: 'p', out: 'p' },
  between: { files: 'pl', label: 's', tlo: 's', tstep: 's', tend: 's', pmax: 's', twins: 'b', keys: 'p', out: 'p' },
  rms: { x: 'p', out: 'p' },
};
let COMMAND_LINE = '';
function parseArgs(script, cmd, argv, spec) {
  const o = {}, shown = [script, cmd];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) die(`unexpected argument: ${a}`);
    const key = a.slice(2);
    if (!Object.prototype.hasOwnProperty.call(spec, key)) die(`${cmd} takes no flag ${a}`);
    if (o[key] !== undefined) die(`${a} is given twice`);
    shown.push(a);
    if (spec[key] === 'b') { o[key] = true; continue; }
    if (i + 1 >= argv.length || argv[i + 1] === '') die(`missing value for ${a}`);
    const v = argv[++i];
    o[key] = v;
    shown.push(spec[key] === 'p' ? path.basename(v) : spec[key] === 'pl' ? v.split(',').map((x) => path.basename(x)).join(',') : v);
  }
  COMMAND_LINE = shown.join(' ');
  return o;
}
function checkThreads() { // the count is checked; the reader runs on one thread, which section 0 allows
  const v = process.env.READER_THREADS;
  if (v !== undefined && !/^[1-4]$/.test(v)) die(`READER_THREADS is 1 to 4: ${v}`);
}
function reqStr(o, k) { if (o[k] === undefined || o[k] === true) die(`missing parameter --${k}`); return o[k]; }
function parseIntStrict(s, name) { if (!/^-?[0-9]+$/.test(s)) die(`--${name}: not an integer: ${s}`); return parseInt(s, 10); }
function reqInt(o, k, lo, hi) {
  const v = parseIntStrict(reqStr(o, k), k);
  if ((lo !== undefined && v < lo) || (hi !== undefined && v > hi)) die(`--${k} out of range: ${v}`);
  return v;
}
function optInt(o, k, def, lo, hi) { if (o[k] === undefined) return def; return reqInt(o, k, lo, hi); }
function reqReal(o, k) { return fromHex(reqStr(o, k)); }
function parseSeed(s, name) { if (!/^[0-9a-fA-F]{16}$/.test(s)) die(`--${name}: a seed is 16 hexadecimal digits: ${s}`); return BigInt('0x' + s); }
function reqSeed(o, k) { return parseSeed(reqStr(o, k), k); }
function intList(s, name) { return s.split(',').map((x) => parseIntStrict(x, name)); }
function ksList(o, def) {
  if (o.ks === undefined) return def;
  const ks = intList(o.ks, 'ks');
  for (const k of ks) if (k < 1 || k > D) die(`--ks: k out of range: ${k}`);
  return ks;
}

// ===================================================================== files (section 2)
function readBytes(p) {
  let st;
  try { st = fs.statSync(p); } catch (e) { die(`cannot read ${p}`); }
  const ab = new ArrayBuffer(st.size);
  const u8 = new Uint8Array(ab);
  const fd = fs.openSync(p, 'r');
  let off = 0;
  while (off < st.size) { const n = fs.readSync(fd, u8, off, Math.min(1 << 28, st.size - off), off); if (n <= 0) break; off += n; }
  fs.closeSync(fd);
  return ab;
}
function readStage(p, out, mult) {
  const ab = readBytes(p);
  if (ab.byteLength === 0 || ab.byteLength % 196608 !== 0) die(`${p}: size ${ab.byteLength} is not a whole count of windows of 256 x 192 f32`);
  const N = ab.byteLength / 196608;
  if (N % (mult || 32) !== 0) die(`${p}: N = ${N} is not a multiple of ${mult || 32}`);
  if (out) out.inputs.set(p, sha256Buf(new Uint8Array(ab)));
  return { S: new Float32Array(ab), N };
}
function readLogp(p, out) {
  const ab = readBytes(p);
  if (ab.byteLength === 0 || ab.byteLength % 262144 !== 0) die(`${p}: size ${ab.byteLength} is not a whole count of windows of 256 x 256 f32`);
  if (out) out.inputs.set(p, sha256Buf(new Uint8Array(ab)));
  return { L: new Float32Array(ab), N: ab.byteLength / 262144 };
}
function readCtx(p, out) {
  const ab = readBytes(p);
  if (ab.byteLength === 0 || ab.byteLength % 258 !== 0) die(`${p}: size ${ab.byteLength} is not a whole count of 258-byte records`);
  if (out) out.inputs.set(p, sha256Buf(new Uint8Array(ab)));
  return { C: new Uint8Array(ab), N: ab.byteLength / 258 };
}
// byte(w, t) for t = -1 .. 256
function byteAt(ctx, w, t) { return ctx.C[w * 258 + 1 + t]; }
function readF64Rows(p, out, what) {
  const ab = readBytes(p);
  if (ab.byteLength === 0 || ab.byteLength % 1536 !== 0) die(`${p}: size ${ab.byteLength} is not a whole count of rows of 192 f64 (${what})`);
  if (out) out.inputs.set(p, sha256Buf(new Uint8Array(ab)));
  return new Float64Array(ab);
}
function readChart(p, out) {
  const A = readF64Rows(p, out, 'chart');
  const k = A.length / D - 1;
  if (k < 1) die(`${p}: a chart file needs at least 2 rows`);
  return { Q: A.slice(0, k * D), mu: A.slice(k * D, (k + 1) * D), k };
}
function chartBuf(Q, k, mu) {
  const A = new Float64Array((k + 1) * D);
  A.set(Q.subarray(0, k * D), 0); A.set(mu, k * D);
  return bufOf(A);
}
function writeChart(p, Q, k, mu) { return queueFile(p, chartBuf(Q, k, mu)); }
function readSpread(p, out) {
  const A = readF64Rows(p, out, 'spread');
  if (A.length !== (D + 1) * D) die(`${p}: a spread file is ${D + 1} rows of ${D} f64`);
  return { Sigma: A.slice(0, D * D), mu: A.slice(D * D) };
}
function readPosMean(p, out) {
  const A = readF64Rows(p, out, 'position mean');
  if (A.length !== 256 * D) die(`${p}: a position-mean file is 256 rows of ${D} f64`);
  return A;
}
function stagePath(dir, s) { return path.join(dir, `stage_${String(s).padStart(2, '0')}.f32`); }
function loadSet(dir, s, out) {
  const p = stagePath(dir, s);
  if (!fs.existsSync(p)) die(`missing stage file ${p}`);
  return readStage(p, out, 32);
}

// ===================================================================== POLAR (E.5)
function INV(X) {
  const A = Float64Array.from(X);
  const piv = new Int32Array(D);
  let exch = 0, neg = 0;
  for (let c = 0; c < D; c++) {
    let p = c;
    for (let r = c + 1; r < D; r++) if (Math.abs(A[r * D + c]) > Math.abs(A[p * D + c])) p = r;
    piv[c] = p;
    if (p !== c) {
      for (let j = 0; j < D; j++) { const t = A[c * D + j]; A[c * D + j] = A[p * D + j]; A[p * D + j] = t; }
      exch++;
    }
    const pv = A[c * D + c];
    if (pv == 0) return { refused: 'pivot' };
    if (pv < 0) neg++;
    const pinv = 1 / pv;
    A[c * D + c] = 1;
    for (let j = 0; j < D; j++) A[c * D + j] = A[c * D + j] * pinv;
    for (let r = 0; r < D; r++) {
      if (r === c) continue;
      const f = A[r * D + c];
      A[r * D + c] = +0.0;
      const rb = r * D, cb = c * D;
      for (let j = 0; j < D; j++) A[rb + j] = A[rb + j] - f * A[cb + j];
    }
  }
  for (let c = D - 1; c >= 0; c--) {
    const p = piv[c];
    if (p !== c) for (let r = 0; r < D; r++) { const t = A[r * D + c]; A[r * D + c] = A[r * D + p]; A[r * D + p] = t; }
  }
  const sign = ((exch + neg) % 2 === 0) ? 1 : -1;
  return { Xi: A, sign };
}
function powerEst(X) {
  const v = new Float64Array(D).fill(1 / Math.sqrt(192));
  const w = new Float64Array(D), z = new Float64Array(D);
  let al = 0;
  for (let it = 0; it < 30; it++) {
    for (let i = 0; i < D; i++) { let s = +0.0; for (let k = 0; k < D; k++) s = s + X[i * D + k] * v[k]; w[i] = s; }
    for (let k = 0; k < D; k++) { let s = +0.0; for (let i = 0; i < D; i++) s = s + X[i * D + k] * w[i]; z[k] = s; }
    let s = +0.0; for (let k = 0; k < D; k++) s = s + z[k] * z[k];
    const n = Math.sqrt(s);
    al = Math.sqrt(n);
    for (let k = 0; k < D; k++) v[k] = z[k] / n;
  }
  return al;
}
// Cholesky of E.5.3 in place on a copy; returns {ok, L}
function cholE(Hin) {
  const H = Float64Array.from(Hin);
  for (let j = 0; j < D; j++) {
    let s = H[j * D + j];
    for (let k = 0; k < j; k++) s = s - H[j * D + k] * H[j * D + k];
    if (!(s > 0)) return { ok: false, L: H };
    s = Math.sqrt(s);
    H[j * D + j] = s;
    for (let i = j + 1; i < D; i++) {
      let t = H[i * D + j];
      for (let k = 0; k < j; k++) t = t - H[i * D + k] * H[j * D + k];
      H[i * D + j] = t / s;
    }
  }
  return { ok: true, L: H };
}
const gD = (192 * C_U) / (1 - 192 * C_U);
const gD1 = (193 * C_U) / (1 - 193 * C_U);
function POLAR(M) {
  const res = { refused: null, inversions: 0 };
  let X = Float64Array.from(M);
  let unscaled = false, m0 = 0, alpha = 0, beta = 0;
  let R = null;
  for (let k = 1; k <= 9; k++) {
    const inv = INV(X); res.inversions++;
    if (inv.refused) { res.refused = 'pivot'; return res; }
    const Xi = inv.Xi;
    if (k === 1) {
      res.normM = frob(X); res.normMinv = frob(Xi); res.det = inv.sign;
      alpha = powerEst(X);
      const be = powerEst(Xi);
      beta = 1 / be;
      res.kappa_est = alpha / beta;
      if (res.kappa_est > C_KAPPA) { res.refused = 'kappa'; return res; }
    }
    let rule;
    if (k === 1) rule = 1 / Math.sqrt(alpha * beta);
    else if (k === 2) rule = Math.sqrt((2 * Math.sqrt(alpha * beta)) / (alpha + beta));
    else rule = 1 / Math.sqrt((m0 + 1 / m0) / 2);
    m0 = rule;
    const mu = unscaled ? 1 : rule;
    const Y = new Float64Array(D * D);
    for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) Y[i * D + j] = 0.5 * ((mu * X[i * D + j]) + (Xi[j * D + i] / mu));
    let ch = +0.0, nn = +0.0;
    for (let i = 0; i < D * D; i++) { const e = Y[i] - X[i]; ch = ch + e * e; }
    for (let i = 0; i < D * D; i++) nn = nn + Y[i] * Y[i];
    X = Y;
    if (Math.sqrt(ch) <= C_UNSCALE * Math.sqrt(nn)) unscaled = true;
    if (Math.sqrt(ch) <= C_EXIT * Math.sqrt(nn)) {
      const inv2 = INV(X); res.inversions++;
      if (inv2.refused) { res.refused = 'pivot'; return res; }
      R = new Float64Array(D * D);
      for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) R[i * D + j] = 0.5 * (X[i * D + j] + inv2.Xi[j * D + i]);
      break;
    }
  }
  if (R === null) { res.refused = 'newton'; return res; }
  // E.5.3
  const T1 = new Float64Array(D * D);
  for (let i = 0; i < D; i++) for (let j = i; j < D; j++) {
    let s = +0.0; for (let k = 0; k < D; k++) s = s + R[k * D + i] * R[k * D + j];
    T1[i * D + j] = s; T1[j * D + i] = s;
  }
  let os = +0.0;
  for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) { const e = T1[i * D + j] - (i === j ? 1 : 0); os = os + e * e; }
  res.orth = Math.sqrt(os);
  const T2 = MULTN(R, M, D, D, D);
  let ss = +0.0;
  for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) { const e = 0.5 * (T2[i * D + j] - T2[j * D + i]); ss = ss + e * e; }
  const sk = Math.sqrt(ss);
  res.skew_ratio = sk / res.normM;
  const H = new Float64Array(D * D);
  for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) H[i * D + j] = 0.5 * (T2[i * D + j] + T2[j * D + i]);
  const ch = cholE(H);
  res.chol = ch.ok;
  const t1 = gD * Math.sqrt(192); const t2 = t1 * res.normM; const t3 = sk + t2; const t4 = res.normMinv * t3;
  res.e_R = res.orth + t4;
  // E.5.4
  res.kabsch_lambda = null; res.kabsch_factor = null; res.kabsch_res = null; res.s_v = null;
  if (res.det === 1) { res.K = R; res.e_K = res.e_R; return res; }
  if (!ch.ok) { res.refused = 'cholesky'; return res; }
  const L = ch.L;
  const v = new Float64Array(D).fill(1 / Math.sqrt(192));
  const y = new Float64Array(D), z = new Float64Array(D);
  let nlast = 0;
  for (let it = 0; it < 100; it++) {
    for (let i = 0; i < D; i++) { let s = +0.0; for (let k = 0; k < i; k++) s = s + L[i * D + k] * y[k]; y[i] = (v[i] - s) / L[i * D + i]; }
    for (let i = D - 1; i >= 0; i--) { let s = +0.0; for (let k = i + 1; k < D; k++) s = s + L[k * D + i] * z[k]; z[i] = (y[i] - s) / L[i * D + i]; }
    let s = +0.0; for (let i = 0; i < D; i++) s = s + z[i] * z[i];
    const n = Math.sqrt(s); nlast = n;
    for (let i = 0; i < D; i++) v[i] = z[i] / n;
  }
  res.kabsch_lambda = 1 / nlast;
  const u = new Float64Array(D);
  for (let i = 0; i < D; i++) { let s = +0.0; for (let k = 0; k < D; k++) s = s + R[i * D + k] * v[k]; u[i] = s; }
  const K = new Float64Array(D * D);
  for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) K[i * D + j] = R[i * D + j] - 2 * (u[i] * v[j]);
  // gap certificate
  const Hs = H;
  let nv = +0.0; for (let i = 0; i < D; i++) nv = nv + v[i] * v[i];
  const w = new Float64Array(D);
  for (let i = 0; i < D; i++) { let s = +0.0; for (let k = 0; k < D; k++) s = s + Hs[i * D + k] * v[k]; w[i] = s; }
  let lam = +0.0; for (let i = 0; i < D; i++) lam = lam + v[i] * w[i];
  let rs = +0.0; for (let i = 0; i < D; i++) { const r = w[i] - lam * v[i]; rs = rs + r * r; }
  const nr = Math.sqrt(rs);
  let ws2 = +0.0; for (let i = 0; i < D; i++) ws2 = ws2 + w[i] * w[i];
  const nw = Math.sqrt(ws2);
  const nH = frob(Hs);
  let factor = null, nLB = 0, sig = 0;
  for (const cf of [2, 1.25, 1 + Math.pow(2, -5)]) {
    sig = cf * lam;
    const cv = new Float64Array(D);
    for (let i = 0; i < D; i++) cv[i] = (lam + 2 * sig) * v[i];
    const B = new Float64Array(D * D);
    for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) B[i * D + j] = ((Hs[i * D + j] - v[i] * w[j]) - w[i] * v[j]) + cv[i] * v[j];
    for (let i = 0; i < D; i++) B[i * D + i] = B[i * D + i] - sig;
    const cb = cholE(B);
    if (cb.ok) {
      factor = cf;
      let s = +0.0;
      for (let i = 0; i < D; i++) for (let k = 0; k <= i; k++) s = s + cb.L[i * D + k] * cb.L[i * D + k];
      nLB = s;
      break;
    }
  }
  if (factor === null) { res.refused = 'kabsch'; return res; }
  res.kabsch_factor = factor; res.kabsch_res = nr;
  const dc = (2 * gD1) * nLB;
  const dB = ((2 * gD) * (((nH + 2 * nw) + lam) + 3 * sig)) + ((3 * Math.abs(nv - 1)) * ((nw + lam) + 2 * sig));
  const slo = (sig - dc) - dB;
  const dH = (res.e_R + gD * (Math.sqrt(192) + res.e_R)) * res.normM;
  const den = (slo - dH) - lam;
  if (!(den > 0)) { res.refused = 'kabsch'; return res; }
  const s_v = ((nr + (2 * gD) * nH) + dH) / den;
  res.s_v = s_v;
  res.e_K = ((res.e_R * (1 + 2 * Math.abs(nv - 1))) + (2 * Math.sqrt(2)) * s_v) + (3 * gD) * ((Math.sqrt(192) + res.e_R) + 2);
  res.K = K;
  return res;
}

// ===================================================================== eigenphases (E.6)
function tridiagValues(S, n) {
  const a = Float64Array.from(S);
  const d = new Float64Array(n), e = new Float64Array(n);
  for (let i = n - 1; i >= 1; i--) {
    const l = i - 1;
    let h = 0, scale = 0;
    if (l > 0) {
      scale = +0.0;
      for (let k = 0; k <= l; k++) scale = scale + Math.abs(a[i * n + k]);
      if (scale == 0) e[i] = a[i * n + l];
      else {
        for (let k = 0; k <= l; k++) { a[i * n + k] = a[i * n + k] / scale; h = h + a[i * n + k] * a[i * n + k]; }
        let f = a[i * n + l];
        let g = f >= 0 ? -Math.sqrt(h) : Math.sqrt(h);
        e[i] = scale * g;
        h = h - f * g;
        a[i * n + l] = f - g;
        f = 0;
        for (let j = 0; j <= l; j++) {
          g = 0;
          for (let k = 0; k <= j; k++) g = g + a[j * n + k] * a[i * n + k];
          for (let k = j + 1; k <= l; k++) g = g + a[k * n + j] * a[i * n + k];
          e[j] = g / h;
          f = f + e[j] * a[i * n + j];
        }
        const hh = f / (h + h);
        for (let j = 0; j <= l; j++) {
          f = a[i * n + j];
          g = e[j] - hh * f;
          e[j] = g;
          for (let k = 0; k <= j; k++) a[j * n + k] = a[j * n + k] - ((f * e[k]) + (g * a[i * n + k]));
        }
      }
    } else e[i] = a[i * n + l];
  }
  e[0] = 0;
  for (let i = 0; i < n; i++) d[i] = a[i * n + i];
  return { d, e };
}
function qlValues(d, e, n) {
  for (let i = 1; i < n; i++) e[i - 1] = e[i];
  e[n - 1] = 0;
  for (let l = 0; l < n; l++) {
    let passes = 0;
    for (;;) {
      let m = l;
      while (m < n - 1) {
        const dd = Math.abs(d[m]) + Math.abs(d[m + 1]);
        if (Math.abs(e[m]) <= C_EPS * dd) break;
        m = m + 1;
      }
      if (m === l) break;
      if (passes === 60) throw new Error('QL: sixty passes without convergence');
      passes++;
      let g = (d[l + 1] - d[l]) / (2 * e[l]);
      let r = HYP(g, 1);
      g = (d[m] - d[l]) + (e[l] / (g + SIGNED(r, g)));
      let s = 1, c = 1, p = 0;
      let restart = false;
      for (let i = m - 1; i >= l; i--) {
        const f = s * e[i];
        const b = c * e[i];
        r = HYP(f, g);
        e[i + 1] = r;
        if (r == 0) { d[i + 1] = d[i + 1] - p; e[m] = 0; restart = true; break; }
        s = f / r; c = g / r;
        g = d[i + 1] - p;
        r = ((d[i] - g) * s) + ((2 * c) * b);
        p = s * r;
        d[i + 1] = g + p;
        g = (c * r) - b;
      }
      if (restart) continue;
      d[l] = d[l] - p; e[l] = g; e[m] = 0;
    }
  }
  return d;
}
function eigenphases(K) {
  const S = new Float64Array(D * D);
  for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) S[i * D + j] = 0.5 * (K[i * D + j] + K[j * D + i]);
  const { d, e } = tridiagValues(S, D);
  qlValues(d, e, D);
  const th = new Float64Array(D);
  for (let i = 0; i < D; i++) { let x = d[i]; if (x > 1) x = 1; if (x < -1) x = -1; th[i] = Math.acos(x); }
  th.sort();
  return th;
}
function keySha(K) { return sha256Buf(Buffer.from(K.buffer, K.byteOffset, K.byteLength)); }
const KEY_FIELDS = ['det', 'kabsch_lambda', 'kabsch_factor', 'kabsch_res', 's_v', 'kappa_est', 'normM', 'normMinv', 'inversions', 'orth', 'skew_ratio', 'chol', 'e_R', 'e_K', 'key_sha256', 'theta'];
function keyFields(P, theta) {
  if (P.refused) { const o = { refused: P.refused }; for (const f of KEY_FIELDS) o[f] = null; return o; }
  return {
    refused: null, det: P.det, kabsch_lambda: R(P.kabsch_lambda), kabsch_factor: R(P.kabsch_factor),
    kabsch_res: R(P.kabsch_res), s_v: R(P.s_v), kappa_est: R(P.kappa_est), normM: R(P.normM), normMinv: R(P.normMinv),
    inversions: P.inversions, orth: R(P.orth), skew_ratio: R(P.skew_ratio), chol: P.chol, e_R: R(P.e_R), e_K: R(P.e_K),
    key_sha256: keySha(P.K), theta: RL(theta),
  };
}

// ===================================================================== stage statistics (3.1)
function stageStats(S, N) {
  const Nh = N / 2, nx = Nh * 256;
  const tot = new Float64Array(D), ws = new Float64Array(D);
  for (let w = 0; w < Nh; w++) {
    ws.fill(0);
    for (let t = 0; t < 256; t++) { const b = (w * 256 + t) * D; for (let a = 0; a < D; a++) ws[a] = ws[a] + S[b + a]; }
    for (let a = 0; a < D; a++) tot[a] = tot[a] + ws[a];
  }
  const mu = new Float64Array(D);
  for (let a = 0; a < D; a++) mu[a] = tot[a] / nx;
  const mt = new Float64Array(256 * D);
  const acc = new Float64Array(D);
  for (let t = 0; t < 256; t++) {
    acc.fill(0);
    for (let w = 0; w < Nh; w++) { const b = (w * 256 + t) * D; for (let a = 0; a < D; a++) acc[a] = acc[a] + S[b + a]; }
    for (let a = 0; a < D; a++) mt[t * D + a] = acc[a] / Nh;
  }
  const Ss = new Float64Array(D * D), W = new Float64Array(D * D), e = new Float64Array(D);
  for (let w = 0; w < Nh; w++) {
    W.fill(0);
    for (let t = 0; t < 256; t++) {
      const b = (w * 256 + t) * D;
      for (let a = 0; a < D; a++) e[a] = S[b + a] - mu[a];
      for (let a = 0; a < D; a++) { const ea = e[a], r = a * D; for (let c = a; c < D; c++) W[r + c] = W[r + c] + ea * e[c]; }
    }
    for (let a = 0; a < D; a++) { const r = a * D; for (let c = a; c < D; c++) Ss[r + c] = Ss[r + c] + W[r + c]; }
  }
  const Sigma = new Float64Array(D * D);
  for (let a = 0; a < D; a++) for (let c = a; c < D; c++) { const v = Ss[a * D + c] / nx; Sigma[a * D + c] = v; Sigma[c * D + a] = v; }
  let trS = +0.0; for (let a = 0; a < D; a++) trS = trS + Sigma[a * D + a];
  return { mu, mt, Sigma, trS };
}
function keyTurnM(S, N, mt) {
  const Nh = N / 2;
  const M = new Float64Array(D * D), P = new Float64Array(D * D);
  const xc = new Float64Array(D), yc = new Float64Array(D);
  for (let t = 0; t < 255; t++) {
    P.fill(0);
    for (let w = 0; w < Nh; w++) {
      const bx = (w * 256 + t) * D, by = bx + D;
      for (let c = 0; c < D; c++) { xc[c] = S[bx + c] - mt[t * D + c]; yc[c] = S[by + c] - mt[(t + 1) * D + c]; }
      for (let r = 0; r < D; r++) { const y = yc[r], rb = r * D; for (let c = 0; c < D; c++) P[rb + c] = P[rb + c] + y * xc[c]; }
    }
    for (let i = 0; i < D * D; i++) M[i] = M[i] + P[i];
  }
  return M;
}
function isLetter(b) { return (b >= 65 && b <= 90) || (b >= 97 && b <= 122); }
function placeMatrix(S, N, ctx, mu) {
  const Nh = N / 2;
  const sc = new Float64Array(4 * D), nc = [0, 0, 0, 0];
  const wsc = new Float64Array(4 * D);
  for (let w = 0; w < Nh; w++) {
    wsc.fill(0);
    for (let t = 0; t < 256; t++) {
      const b0 = byteAt(ctx, w, t);
      let cl;
      if (!isLetter(b0)) cl = 0;
      else if (!isLetter(byteAt(ctx, w, t - 1))) cl = 1;
      else if (!isLetter(byteAt(ctx, w, t + 1))) cl = 3;
      else cl = 2;
      nc[cl]++;
      const b = (w * 256 + t) * D;
      for (let a = 0; a < D; a++) wsc[cl * D + a] = wsc[cl * D + a] + S[b + a];
    }
    for (let i = 0; i < 4 * D; i++) sc[i] = sc[i] + wsc[i];
  }
  const B = new Float64Array(D * D);
  const m = new Float64Array(4 * D);
  for (let c = 0; c < 4; c++) if (nc[c] > 0) for (let a = 0; a < D; a++) m[c * D + a] = sc[c * D + a] / nc[c];
  for (let a = 0; a < D; a++) for (let b = a; b < D; b++) {
    let s = +0.0;
    for (let c = 0; c < 4; c++) {
      if (!(nc[c] > 0)) continue;
      const da = m[c * D + a] - mu[a], db = m[c * D + b] - mu[b];
      const p = da * db;
      const term = nc[c] * p;
      s = s + term;
    }
    B[a * D + b] = s; B[b * D + a] = s;
  }
  return { B, nc };
}
function chartRows(vecs) { const k = vecs.length; const Q = new Float64Array(k * D); for (let i = 0; i < k; i++) Q.set(vecs[i], i * D); return Q; }
const Jc = (n) => 20 * (n * (n - 1) / 2) * (8 * n + 16) + n * n;

// ===================================================================== charts (section 3, command `charts`)
// X = { S, N, ctx }; writes its lines and its refusals to out; returns the charts, the spread and the madds
function chartsCore(X, s, setName, ks, ksGiven, out) {
  const { S, N, ctx } = X;
  const st = stageStats(S, N);
  const Nh = N / 2, Xh = Nh * 256, Ph = Nh * 255;
  let madds = Xh * (3 * D + D * (D + 1) / 2);
  const J = JACOBI(st.Sigma, D); madds += Jc(D);
  const charts = [];
  if (J.refused) {
    out.refuse('jacobi');
    out.line('stage', { stage: s, set: setName, trS: R(st.trS), lam: null, off: R(J.off), F0: R(J.F0), refused: 'jacobi' });
  } else {
    const ord = eigOrder(J.val, true);
    out.line('stage', { stage: s, set: setName, trS: R(st.trS), lam: RL(ord.map((i) => J.val[i])), off: R(J.off), F0: R(J.F0), refused: null });
    const u = ord.map((i) => eigVec(J, i));
    for (const k of ks) charts.push({ name: 'S' + k, alias: k === 2 ? 'W1' : null, Q: chartRows(u.slice(0, k)), k });
    charts.push({ name: 'W2', alias: null, Q: chartRows([u[2], u[3]]), k: 2 });
  }
  // the key's turn (3.3)
  const P = POLAR(keyTurnM(S, N, st.mt));
  madds += Ph * (4 * D + D * D) + 255 * D * D + 97738294 + D * D;
  if (P.refused) {
    out.refuse(P.refused);
    out.line('key', Object.assign({ stage: s, set: setName }, keyFields(P, null), { angles: null }));
  } else {
    let theta;
    try { theta = eigenphases(P.K); } catch (e) { die(`key of the turn, stage ${s}, set ${setName}: ${e.message}`); }
    const K = P.K;
    const Ssym = new Float64Array(D * D);
    for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) Ssym[i * D + j] = 0.5 * (K[i * D + j] + K[j * D + i]);
    const JK = JACOBI(Ssym, D); madds += Jc(D);
    let ang = null;
    if (JK.refused) out.refuse('jacobi');
    else {
      const ord = eigOrder(JK.val, false);
      ang = [];
      for (let i = 0; i < 32; i++) { let x = JK.val[ord[i]]; if (x > 1) x = 1; if (x < -1) x = -1; ang.push(Math.acos(x)); }
      const kv = ord.map((i) => eigVec(JK, i));
      for (const k of ks) charts.push({ name: 'K' + k, alias: null, Q: chartRows(kv.slice(0, k)), k });
    }
    out.line('key', Object.assign({ stage: s, set: setName }, keyFields(P, theta), { angles: RL(ang) }));
  }
  // place directions (3.4)
  if (s >= 10 && s <= 12) {
    const pm = placeMatrix(S, N, ctx, st.mu);
    madds += Xh * D + 4 * D * (D + 1);
    const JB = JACOBI(pm.B, D); madds += Jc(D);
    if (JB.refused) {
      out.refuse('jacobi');
      out.line('place', { stage: s, set: setName, nc: pm.nc, eig: null, refused: 'jacobi' });
    } else {
      const ord = eigOrder(JB.val, true);
      out.line('place', { stage: s, set: setName, nc: pm.nc, eig: RL(ord.slice(0, 8).map((i) => JB.val[i])), refused: null });
      if (!ksGiven) charts.push({ name: 'P3', alias: null, Q: chartRows(ord.slice(0, 3).map((i) => eigVec(JB, i))), k: 3 });
    }
  }
  for (const c of charts) {
    c.mu = st.mu;
    const share = TPROJ(c.Q, st.Sigma, c.k) / st.trS;
    out.line('chart', { stage: s, set: setName, name: c.name, alias: c.alias, k: c.k, share: R(share), sha256: sha256Buf(chartBuf(c.Q, c.k, st.mu)) });
  }
  return { charts, st, madds };
}
function cmdCharts(o) {
  const out = new Out('charts', reqStr(o, 'label'), reqStr(o, 'out'));
  const setName = reqStr(o, 'setname');
  const s = reqInt(o, 'stage', 0, 12);
  const ks = ksList(o, [2, 4, 8, 16, 32]);
  const { S, N } = loadSet(reqStr(o, 'set'), s, out);
  const ctx = readCtx(reqStr(o, 'ctx'), out);
  if (ctx.N !== N) die(`the context file has ${ctx.N} windows, the stage file ${N}`);
  const r = chartsCore({ S, N, ctx }, s, setName, ks, o.ks !== undefined, out);
  for (const c of r.charts) writeChart(`${out.prefix}_${c.name}.chart`, c.Q, c.k, c.mu);
  queueFile(out.prefix + '_posmean.f64', bufOf(r.st.mt));
  const sp = new Float64Array((D + 1) * D); sp.set(r.st.Sigma, 0); sp.set(r.st.mu, D * D);
  queueFile(out.prefix + '_spread.f64', bufOf(sp));
  out.madds = r.madds;
  out.finish();
}

// ===================================================================== synthetic sets (section 8)
const ALPHA = (() => { const a = [32]; for (let b = 97; b <= 127; b++) a.push(b); return a; })();
function DRAW(lg, sm) {
  let mx = lg[ALPHA[0]];
  for (let i = 1; i < ALPHA.length; i++) if (lg[ALPHA[i]] > mx) mx = lg[ALPHA[i]];
  const ev = new Float64Array(ALPHA.length);
  for (let i = 0; i < ALPHA.length; i++) ev[i] = Math.exp(lg[ALPHA[i]] - mx);
  let Ssum = +0.0; for (let i = 0; i < ALPHA.length; i++) Ssum = Ssum + ev[i];
  const u = sm.U();
  const tg = u * Ssum;
  let acc = 0;
  for (let i = 0; i < ALPHA.length; i++) { acc = acc + ev[i]; if (tg < acc) return ALPHA[i]; }
  return ALPHA[ALPHA.length - 1];
}
function tablesBuf(T) {
  const { mode, k, P, n, g, V, c0, b, E, A, W, w0 } = T;
  const nV = V.length;
  const nf = k + P * k + 256 * k + P * k * k + 256 * k + 256;
  const buf = Buffer.alloc(32 + nf * 8 + nV * 4);
  const hdr = [mode, k, P, n, g, nV, 0, 0];
  for (let i = 0; i < 8; i++) buf.writeInt32LE(hdr[i], i * 4);
  let off = 32;
  const put = (arr, cnt) => { for (let i = 0; i < cnt; i++) { buf.writeDoubleLE(arr[i], off); off += 8; } };
  put(c0, k); put(b, P * k); put(E, 256 * k); put(A, P * k * k); put(W, 256 * k); put(w0, 256);
  for (let i = 0; i < nV; i++) { buf.writeInt32LE(V[i], off); off += 4; }
  return buf;
}
function readTables(p, out) {
  const ab = readBytes(p);
  if (out) out.inputs.set(p, sha256Buf(new Uint8Array(ab)));
  const buf = Buffer.from(ab);
  if (buf.length < 32) die(`${p}: a tables file starts with eight i32`);
  const h = []; for (let i = 0; i < 8; i++) h.push(buf.readInt32LE(i * 4));
  const [mode, k, P, n, g, nV] = h;
  if (!(mode === 0 || mode === 1) || k < 1 || k > D || P < 1 || n < 1 || nV < 0 || h[6] !== 0 || h[7] !== 0) die(`${p}: bad tables header`);
  if (mode === 0 && (k !== 3 * g || P !== 5)) die(`${p}: mode 0 needs k = 3 g and P = 5`);
  const nf = k + P * k + 256 * k + P * k * k + 256 * k + 256;
  if (buf.length !== 32 + nf * 8 + nV * 4) die(`${p}: size ${buf.length} does not fit its header`);
  let off = 32;
  const get = (cnt) => { const a = new Float64Array(cnt); for (let i = 0; i < cnt; i++) { a[i] = buf.readDoubleLE(off); off += 8; } return a; };
  const c0 = get(k), b = get(P * k), E = get(256 * k), A = get(P * k * k), W = get(256 * k), w0 = get(256);
  const V = []; for (let i = 0; i < nV; i++) { V.push(buf.readInt32LE(off)); off += 4; }
  return { mode, k, P, n, g, V, c0, b, E, A, W, w0 };
}
const SIGMA = fromHex('3fa0000000000000'), SIGMAL = fromHex('3fa0000000000000'), SIGMAP = fromHex('3fb0000000000000');
const NHID = 24;
function cmdSynth(o) {
  const kind = reqStr(o, 'kind');
  if (kind !== 'planted' && kind !== 'null') die('--kind is planted or null');
  const seed = reqSeed(o, 'seed'), useed = reqSeed(o, 'useed');
  const N = reqInt(o, 'N', 32);
  if (N % 32 !== 0) die('--N must be a multiple of 32');
  const k = optInt(o, 'k', 12, 3, 30);
  if (k % 3 !== 0) die('--k must be a multiple of 3');
  const dir = reqStr(o, 'out').replace(/\/+$/, '');
  const out = new Out('synth', null, dir);
  const gs = new GS(seed), bs = new SM(useed);
  const states = new Float32Array(N * 256 * D);
  const logp = new Float32Array(N * 256 * 256);
  const win = new Uint8Array(N * 256), ctx = new Uint8Array(N * 258);
  const files = {};
  const put = (nm, buf) => { files[nm] = queueFile(path.join(dir, nm), buf); };
  let sh = null;
  if (kind === 'planted') {
    const g = k / 3, kn = k + NHID;
    const taus = tauTable(k);
    const G0 = new Float64Array(kn * D); for (let i = 0; i < kn * D; i++) G0[i] = gs.next();
    const QH = MGS(G0, kn, D); if (!QH) die('MGS refused the planted rows');
    const Q = QH.slice(0, k * D), H = QH.slice(k * D);
    const mu = new Float64Array(D); for (let a = 0; a < D; a++) mu[a] = C_Q * gs.next();
    const A = new Float64Array(5 * k * k), b = new Float64Array(5 * k);
    for (let j = 0; j < 5; j++) {
      const O = new Float64Array(k * k); for (let i = 0; i < k * k; i++) O[i] = gs.next();
      const Oq = MGS(O, k, k); if (!Oq) die('MGS refused');
      for (let i = 0; i < k * k; i++) A[j * k * k + i] = C_09 * Oq[i];
      for (let i = 0; i < k; i++) b[j * k + i] = C_01 * gs.next();
    }
    const E = new Float64Array(256 * k);
    for (const v of ALPHA) for (let i = 0; i < k; i++) E[v * k + i] = C_H * gs.next();
    for (let i = 0; i < k; i++) {
      let s = +0.0; for (const v of ALPHA) s = s + E[v * k + i];
      const me = s / 32;
      for (const v of ALPHA) E[v * k + i] = E[v * k + i] - me;
    }
    const W = new Float64Array(256 * k), w0 = new Float64Array(256).fill(C_M64);
    for (const v of ALPHA) { for (let i = 0; i < k; i++) W[v * k + i] = C_H * gs.next(); w0[v] = C_H * gs.next(); }
    const c0 = new Float64Array(k); for (let i = 0; i < k; i++) c0[i] = C_H * gs.next();
    // pass 1: the process
    const qs = new Float64Array(N * 256 * k);
    const q = new Float64Array(k), x2 = new Float64Array(k), lg = new Float64Array(256);
    const logits = (qv, qo) => { for (let v = 0; v < 256; v++) { let acc = w0[v]; for (let m = 0; m < k; m++) acc = acc + W[v * k + m] * qv[qo + m]; lg[v] = acc; } };
    for (let w = 0; w < N; w++) {
      for (let i = 0; i < k; i++) q[i] = c0[i] + SIGMA * gs.next();
      ctx[w * 258] = 32;
      ctx[w * 258 + 1] = DRAW(w0, bs);
      for (let t = 0; t < 256; t++) {
        qs.set(q, (w * 256 + t) * k);
        logits(q, 0);
        const v = DRAW(lg, bs);
        ctx[w * 258 + 2 + t] = v;
        if (t === 255) break;
        const j = t % 5;
        for (let i = 0; i < k; i++) {
          let acc = b[j * k + i];
          acc = acc + E[v * k + i];
          for (let m = 0; m < k; m++) acc = acc + A[j * k * k + i * k + m] * q[m];
          x2[i] = acc;
        }
        for (let i = 0; i < k; i++) x2[i] = x2[i] + SIGMA * gs.next();
        q.set(j === 4 ? turnVec(x2, taus[1]) : x2);
      }
      for (let t = 0; t < 256; t++) win[w * 256 + t] = ctx[w * 258 + 1 + t];
    }
    // the hidden scale
    const cs = new Float64Array(N * 256 * k);
    for (let w = 0; w < N; w++) for (let t = 0; t < 256; t++) {
      const tau = taus[(3 - Math.floor((t % 15) / 5)) % 3], o0 = (w * 256 + t) * k;
      for (let p = 0; p < k; p++) cs[o0 + p] = qs[o0 + tau[p]];
    }
    const Nh = N / 2, nc = Nh * 256;
    const ms = new Float64Array(k), mw = new Float64Array(k), mc = new Float64Array(k);
    for (let w = 0; w < Nh; w++) {
      mw.fill(0);
      for (let t = 0; t < 256; t++) for (let i = 0; i < k; i++) mw[i] = mw[i] + cs[(w * 256 + t) * k + i];
      for (let i = 0; i < k; i++) ms[i] = ms[i] + mw[i];
    }
    for (let i = 0; i < k; i++) mc[i] = ms[i] / nc;
    const Cs = new Float64Array(k * k), Cw = new Float64Array(k * k), Cc = new Float64Array(k * k), d = new Float64Array(k);
    for (let w = 0; w < Nh; w++) {
      Cw.fill(0);
      for (let t = 0; t < 256; t++) {
        for (let i = 0; i < k; i++) d[i] = cs[(w * 256 + t) * k + i] - mc[i];
        for (let i = 0; i < k; i++) for (let i2 = i; i2 < k; i2++) Cw[i * k + i2] = Cw[i * k + i2] + d[i] * d[i2];
      }
      for (let i = 0; i < k * k; i++) Cs[i] = Cs[i] + Cw[i];
    }
    for (let i = 0; i < k; i++) for (let i2 = i; i2 < k; i2++) { const v = Cs[i * k + i2] / nc; Cc[i * k + i2] = v; Cc[i2 * k + i] = v; }
    const JC = JACOBI(Cc, k);
    if (JC.refused) {
      out.refuse('jacobi');
      out.line('synth', { set_kind: kind, N, k, sh: null, sha256: null });
      out.finish();
      return;
    }
    const lmin = JC.val[eigOrder(JC.val, false)[0]];
    sh = Math.sqrt(0.5 * lmin);
    // pass 2: the states and the log-probabilities
    const eta = new Float64Array(D), h = new Float64Array(NHID);
    for (let w = 0; w < N; w++) for (let t = 0; t < 256; t++) {
      const o0 = (w * 256 + t) * k, base = (w * 256 + t) * D;
      for (let l = 0; l < NHID; l++) h[l] = sh * gs.next();
      for (let a = 0; a < D; a++) eta[a] = SIGMAP * gs.next();
      const pe = PV(QH, eta, kn, D);
      for (let a = 0; a < D; a++) {
        let s1 = +0.0; for (let i = 0; i < kn; i++) s1 = s1 + QH[i * D + a] * pe[i];
        const ep = eta[a] - s1;
        let s2 = +0.0; for (let i = 0; i < k; i++) s2 = s2 + Q[i * D + a] * cs[o0 + i];
        let s3 = +0.0; for (let l = 0; l < NHID; l++) s3 = s3 + H[l * D + a] * h[l];
        states[base + a] = Math.fround(((mu[a] + s2) + s3) + ep);
      }
      logits(qs, o0);
      let mx = lg[0]; for (let v = 1; v < 256; v++) if (lg[v] > mx) mx = lg[v];
      let se = +0.0; for (let v = 0; v < 256; v++) se = se + Math.exp(lg[v] - mx);
      const lse = mx + Math.log(se);
      const lb = (w * 256 + t) * 256;
      for (let v = 0; v < 256; v++) logp[lb + v] = Math.fround((lg[v] - lse) + SIGMAL * gs.next());
    }
    put('stage_00.f32', bufOf(states)); put('logp.f32', bufOf(logp)); put('windows.win', bufOf(win)); put('windows.ctx', bufOf(ctx));
    put('planted.chart', chartBuf(Q, k, mu)); put('planted.hidden', chartBuf(H, NHID, mu)); put('planted.scale', bufOf(Float64Array.of(sh)));
    put('planted.tables', tablesBuf({ mode: 0, k, P: 5, n: 1, g, V: ALPHA, c0, b, E, A, W, w0 }));
  } else {
    const sd = new Float64Array(D); for (let a = 0; a < D; a++) sd[a] = 1 / (1 + a / 16);
    const isA = new Uint8Array(256); for (const v of ALPHA) isA[v] = 1;
    for (let w = 0; w < N; w++) {
      ctx[w * 258] = 32;
      for (let i = 1; i <= 257; i++) ctx[w * 258 + i] = ALPHA[Number((bs.next() * 32n) >> 64n)];
      for (let t = 0; t < 256; t++) win[w * 256 + t] = ctx[w * 258 + 1 + t];
      for (let t = 0; t < 256; t++) {
        const base = (w * 256 + t) * D;
        for (let a = 0; a < D; a++) states[base + a] = Math.fround(sd[a] * gs.next());
        const lb = (w * 256 + t) * 256;
        for (let v = 0; v < 256; v++) { const gl = gs.next(); logp[lb + v] = isA[v] ? Math.fround(SIGMAL * gl) : C_M64; }
      }
    }
    put('stage_00.f32', bufOf(states)); put('logp.f32', bufOf(logp)); put('windows.win', bufOf(win)); put('windows.ctx', bufOf(ctx));
  }
  out.line('synth', { set_kind: kind, N, k: kind === 'planted' ? k : null, sh: R(sh), sha256: files });
  out.finish();
}

// ===================================================================== windows (section 2)
function cmdWindows(o) {
  const out = new Out('windows', reqStr(o, 'label'), reqStr(o, 'out'));
  const textPath = reqStr(o, 'text');
  const want = reqStr(o, 'sha256').toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(want)) die('--sha256 is 64 hexadecimal digits');
  const start = reqInt(o, 'start', 1), stride = reqInt(o, 'stride', 1), N = reqInt(o, 'count', 1);
  const text = new Uint8Array(readBytes(textPath));
  const have = sha256Buf(text);
  if (have !== want) die(`the text's sha256 is ${have}, not ${want}`);
  out.inputs.set(textPath, have);
  if (start + stride * (N - 1) + 257 > text.length) die('the text is too short for the windows asked');
  const win = Buffer.alloc(N * 256), ctx = Buffer.alloc(N * 258);
  for (let w = 0; w < N; w++) {
    const s = start + stride * w;
    for (let t = 0; t < 256; t++) win[w * 256 + t] = text[s + t];
    for (let i = 0; i < 258; i++) ctx[w * 258 + i] = text[s - 1 + i];
  }
  const ws = queueFile(out.prefix + '.win', win), cs = queueFile(out.prefix + '.ctx', ctx);
  out.line('windows', { N, text_sha256: have, win_sha256: ws, ctx_sha256: cs });
  out.finish();
}

// ===================================================================== pair moments in 29 classes (4.1)
function newClsMom() {
  return { Cxx: new Float64Array(D * D), Cyy: new Float64Array(D * D), Cyx: new Float64Array(D * D), sx: new Float64Array(D), sy: new Float64Array(D), n: 0,
    Bx1: new Float64Array(256 * D), By1: new Float64Array(256 * D), cnt1: new Float64Array(256) };
}
function addCls(T, M) {
  for (const f of ['Cxx', 'Cyy', 'Cyx', 'sx', 'sy', 'Bx1', 'By1', 'cnt1']) { const a = T[f], b = M[f]; for (let i = 0; i < a.length; i++) a[i] = a[i] + b[i]; }
  T.n = T.n + M.n;
}
// the half [w0, w1): { L: part L with places 1..16 and n2, Mr: the 15 residue moments }
function pairMoments(S, ctx, w0, w1, mu) {
  const cE = [], cL = [];
  for (let t = 0; t < 14; t++) cE.push(newClsMom());
  for (let j = 0; j < 15; j++) cL.push(newClsMom());
  const e = new Float64Array(256 * D);
  const W = { xx: new Float64Array(D * D), yy: new Float64Array(D * D), yx: new Float64Array(D * D), sx: new Float64Array(D), sy: new Float64Array(D), bx: new Float64Array(256 * D), by: new Float64Array(256 * D) };
  const tch = new Uint8Array(256);
  const pBx = [null], pBy = [null], cnt = [null], wBx = [null], wBy = [null], touched = [null], n2 = [];
  for (let a = 1; a <= 16; a++) {
    pBx.push(new Float64Array(256 * D)); pBy.push(new Float64Array(256 * D)); cnt.push(new Float64Array(256));
    wBx.push(new Float64Array(256 * D)); wBy.push(new Float64Array(256 * D)); touched.push(new Uint8Array(256));
  }
  for (let a = 0; a <= 16; a++) { n2.push([]); for (let a2 = 0; a2 <= 16; a2++) n2[a].push(a2 > a && a >= 1 ? new Int32Array(65536) : null); }
  const pb = new Int32Array(17);
  for (let w = w0; w < w1; w++) {
    const b = w * 256 * D;
    for (let t = 0; t < 256; t++) for (let a = 0; a < D; a++) e[t * D + a] = S[b + t * D + a] - mu[a];
    for (let cl = 0; cl < 29; cl++) {
      const M = cl < 14 ? cE[cl] : cL[cl - 14];
      const tStart = cl < 14 ? cl : (cl - 14 === 14 ? 14 : 15 + cl - 14), tEnd = cl < 14 ? cl : 254;
      W.xx.fill(0); W.yy.fill(0); W.yx.fill(0); W.sx.fill(0); W.sy.fill(0);
      for (let t = tStart; t <= tEnd; t += 15) {
        const ex = t * D, ey = ex + D;
        for (let a = 0; a < D; a++) {
          const xa = e[ex + a], ya = e[ey + a], r = a * D;
          for (let c = a; c < D; c++) { W.xx[r + c] = W.xx[r + c] + xa * e[ex + c]; W.yy[r + c] = W.yy[r + c] + ya * e[ey + c]; }
          for (let c = 0; c < D; c++) W.yx[r + c] = W.yx[r + c] + ya * e[ex + c];
        }
        const u = byteAt(ctx, w, t + 1), o = u * D;
        tch[u] = 1; M.cnt1[u]++; M.n++;
        for (let q = 0; q < D; q++) {
          W.sx[q] = W.sx[q] + e[ex + q]; W.sy[q] = W.sy[q] + e[ey + q];
          W.bx[o + q] = W.bx[o + q] + e[ex + q]; W.by[o + q] = W.by[o + q] + e[ey + q];
        }
      }
      for (let i = 0; i < D * D; i++) { M.Cxx[i] = M.Cxx[i] + W.xx[i]; M.Cyy[i] = M.Cyy[i] + W.yy[i]; M.Cyx[i] = M.Cyx[i] + W.yx[i]; }
      for (let a = 0; a < D; a++) { M.sx[a] = M.sx[a] + W.sx[a]; M.sy[a] = M.sy[a] + W.sy[a]; }
      for (let u = 0; u < 256; u++) if (tch[u]) {
        const o = u * D; tch[u] = 0;
        for (let q = 0; q < D; q++) { M.Bx1[o + q] = M.Bx1[o + q] + W.bx[o + q]; M.By1[o + q] = M.By1[o + q] + W.by[o + q]; W.bx[o + q] = 0; W.by[o + q] = 0; }
      }
    }
    // places 2..16 and the pair counts of places on part L, two-level over the part's pairs
    for (let t = 14; t <= 254; t++) {
      const ex = t * D, ey = ex + D;
      for (let a = 1; a <= 16; a++) {
        const u = byteAt(ctx, w, t + 2 - a); pb[a] = u;
        if (a === 1) continue;
        touched[a][u] = 1; cnt[a][u]++;
        const Bx = wBx[a], By = wBy[a], o = u * D;
        for (let q = 0; q < D; q++) { Bx[o + q] = Bx[o + q] + e[ex + q]; By[o + q] = By[o + q] + e[ey + q]; }
      }
      for (let a = 1; a <= 16; a++) for (let a2 = a + 1; a2 <= 16; a2++) n2[a][a2][pb[a] * 256 + pb[a2]]++;
    }
    for (let a = 2; a <= 16; a++) for (let u = 0; u < 256; u++) if (touched[a][u]) {
      const o = u * D, Bx = pBx[a], By = pBy[a], wx = wBx[a], wy = wBy[a];
      touched[a][u] = 0;
      for (let q = 0; q < D; q++) { Bx[o + q] = Bx[o + q] + wx[o + q]; By[o + q] = By[o + q] + wy[o + q]; wx[o + q] = 0; wy[o + q] = 0; }
    }
  }
  for (const M of [...cE, ...cL]) for (let a = 0; a < D; a++) for (let c = a + 1; c < D; c++) { M.Cxx[c * D + a] = M.Cxx[a * D + c]; M.Cyy[c * D + a] = M.Cyy[a * D + c]; }
  const PL = newClsMom();
  for (let j = 0; j < 15; j++) addCls(PL, cL[j]);
  pBx[1] = PL.Bx1; pBy[1] = PL.By1; cnt[1] = PL.cnt1;
  const L = { Cxx: PL.Cxx, Cyy: PL.Cyy, Cyx: PL.Cyx, sx: PL.sx, sy: PL.sy, n: PL.n, Bx: pBx, By: pBy, cnt, n2 };
  const Mr = [];
  for (let j = 0; j < 15; j++) { if (j < 14) { addCls(cE[j], cL[j]); Mr.push(cE[j]); } else Mr.push(cL[14]); }
  return { L, Mr };
}

// ===================================================================== the least-squares route (7.1)
function route(F, Rd, h) {
  const Va = [null];
  for (let a = 1; a <= h; a++) {
    const v = []; for (let u = 0; u < 256; u++) if (F.cnt[a][u] > 0) v.push(u);
    if (v.length < 2) return { refused: 'bytes', mb: null };
    Va.push(v);
  }
  const idx = []; // [a, u]
  for (let a = 1; a <= h; a++) { const v = Va[a]; for (let i = 0; i < v.length - 1; i++) idx.push([a, v[i]]); }
  const mb = idx.length + 1, ic = mb - 1;
  const build = (M, ridge) => {
    const Nb = new Float64Array(mb * mb);
    for (let r = 0; r < idx.length; r++) {
      const [a, u] = idx[r]; const la = Va[a][Va[a].length - 1];
      for (let c = 0; c < idx.length; c++) {
        const [a2, u2] = idx[c]; const la2 = Va[a2][Va[a2].length - 1];
        let v;
        if (a === a2) v = (u === u2 ? M.cnt[a][u] : 0) + M.cnt[a][la];
        else {
          let A1 = a, U1 = u, L1 = la, A2 = a2, U2 = u2, L2 = la2;
          if (A1 > A2) { A1 = a2; U1 = u2; L1 = la2; A2 = a; U2 = u; L2 = la; }
          const n2 = M.n2[A1][A2];
          v = ((n2[U1 * 256 + U2] - n2[U1 * 256 + L2]) - n2[L1 * 256 + U2]) + n2[L1 * 256 + L2];
        }
        Nb[r * mb + c] = v;
      }
      const ci = M.cnt[a][u] - M.cnt[a][la];
      Nb[r * mb + ic] = ci; Nb[ic * mb + r] = ci;
    }
    Nb[ic * mb + ic] = M.n;
    if (ridge) for (let l = 0; l < idx.length; l++) Nb[l * mb + l] = Nb[l * mb + l] + C_RIDGE;
    const Bx = new Float64Array(mb * D), By = new Float64Array(mb * D);
    for (let r = 0; r < idx.length; r++) {
      const [a, u] = idx[r]; const la = Va[a][Va[a].length - 1];
      for (let q = 0; q < D; q++) {
        Bx[r * D + q] = M.Bx[a][u * D + q] - M.Bx[a][la * D + q];
        By[r * D + q] = M.By[a][u * D + q] - M.By[a][la * D + q];
      }
    }
    for (let q = 0; q < D; q++) { Bx[ic * D + q] = M.sx[q]; By[ic * D + q] = M.sy[q]; }
    return { Nb, Bx, By };
  };
  const f = build(F, true), r = build(Rd, false);
  const ch = CHOL(f.Nb, mb);
  if (ch.refused) return { refused: 'cholesky', mb };
  const Px = SOLVE(ch.L, f.Bx, mb, D), Py = SOLVE(ch.L, f.By, mb, D);
  const PxBx = MULTN(Px, f.Bx, mb, D, D), ByPx = MULTN(f.By, Px, mb, D, D);
  const XX = new Float64Array(D * D), YX = new Float64Array(D * D);
  for (let i = 0; i < D * D; i++) { XX[i] = F.Cxx[i] - PxBx[i]; YX[i] = F.Cyx[i] - ByPx[i]; }
  const Wx = MUL(r.Nb, Px, mb, mb, D), Wy = MUL(r.Nb, Py, mb, mb, D);
  const U1 = MULTN(Px, r.Bx, mb, D, D), U2 = MULTN(Px, Wx, mb, D, D);
  const V1 = MULTN(Py, r.Bx, mb, D, D), V2 = MULTN(r.By, Px, mb, D, D), V3 = MULTN(Py, Wx, mb, D, D);
  const Y1 = MULTN(Py, r.By, mb, D, D), Y2 = MULTN(Py, Wy, mb, D, D);
  const XXr = new Float64Array(D * D), YXr = new Float64Array(D * D), YYr = new Float64Array(D * D);
  for (let p = 0; p < D; p++) for (let q = 0; q < D; q++) {
    const i = p * D + q, j = q * D + p;
    XXr[i] = ((Rd.Cxx[i] - U1[i]) - U1[j]) + U2[i];
    YXr[i] = ((Rd.Cyx[i] - V1[i]) - V2[i]) + V3[i];
    YYr[i] = ((Rd.Cyy[i] - Y1[i]) - Y1[j]) + Y2[i];
  }
  return { refused: null, mb, XX, YX, XXr, YXr, YYr, Cyyr: Rd.Cyy };
}
function chartDefect(rt, Q, k) {
  if (rt.refused) return { refused: rt.refused, Dboth: null, Dbytes: null };
  const Gf = PROJ(Q, rt.XX, k), Hf = PROJ(Q, rt.YX, k);
  const ch = CHOL(Gf, k);
  if (ch.refused) return { refused: 'cholesky', Dboth: null, Dbytes: null };
  const HfT = new Float64Array(k * k);
  for (let i = 0; i < k; i++) for (let m = 0; m < k; m++) HfT[m * k + i] = Hf[i * k + m];
  const Ta = SOLVE(ch.L, HfT, k, k);
  const A = new Float64Array(k * k);
  for (let i = 0; i < k; i++) for (let m = 0; m < k; m++) A[i * k + m] = Ta[m * k + i];
  const Gr = PROJ(Q, rt.XXr, k), Hr = PROJ(Q, rt.YXr, k);
  const yy = TPROJ(Q, rt.YYr, k), Zt = TPROJ(Q, rt.Cyyr, k);
  let s1 = +0.0;
  for (let i = 0; i < k; i++) for (let m = 0; m < k; m++) s1 = s1 + A[i * k + m] * Hr[i * k + m];
  let s2 = +0.0;
  const tv = new Float64Array(k);
  for (let i = 0; i < k; i++) {
    for (let m = 0; m < k; m++) { let s = +0.0; for (let m2 = 0; m2 < k; m2++) s = s + Gr[m * k + m2] * A[i * k + m2]; tv[m] = s; }
    for (let m = 0; m < k; m++) s2 = s2 + A[i * k + m] * tv[m];
  }
  const num = (yy - 2 * s1) + s2;
  return { refused: null, Dboth: num / Zt, Dbytes: yy / Zt };
}

// ===================================================================== M1 and M1a (7.2, 7.3)
const K_LIST = [2, 3, 4, 8, 16, 32];
function randomChartSeed(seed, s, kap, nk) {
  const sm = new SM(seed);
  const idx = s * nk + kap + 1;
  let z = 0n;
  for (let i = 0; i < idx; i++) z = sm.next();
  return z;
}
function randomCharts(seed, s, kap, nk, k) {
  const gs = new GS(randomChartSeed(seed, s, kap, nk));
  const res = [];
  for (let r = 0; r < 200; r++) {
    const G = new Float64Array(k * D);
    for (let i = 0; i < k * D; i++) G[i] = gs.next();
    res.push(MGS(G, k, D));
  }
  return res;
}
// ===================================================================== chart coordinates (4.2)
function chartCoords(S, N, Q, mu, k) {
  const C = new Float64Array(N * 256 * k);
  const d = new Float64Array(D);
  for (let w = 0; w < N; w++) for (let t = 0; t < 256; t++) {
    const b = (w * 256 + t) * D;
    for (let a = 0; a < D; a++) d[a] = S[b + a] - mu[a];
    const cb = (w * 256 + t) * k;
    for (let i = 0; i < k; i++) { let s = +0.0; const qi = i * D; for (let a = 0; a < D; a++) s = s + Q[qi + a] * d[a]; C[cb + i] = s; }
  }
  return C;
}

// ===================================================================== moments of a chart: window, group, class (4.3, 4.5)
const ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const ORDIDX = new Map(ORD.map((o, i) => [o.join(''), i]));
function newMom(k) {
  return { G: new Float64Array(k * k), gv: new Float64Array(k), Hm: new Float64Array(k * k), hv: new Float64Array(k), Z2: new Float64Array(k * k), tz: 0, n: 0,
    Bx: new Float64Array(256 * k), Bz: new Float64Array(256 * k), cnt: new Float64Array(256) };
}
// WM[w * 15 + j] = { G, gv, Hm, hv, Z2, tz, n, bytes, cnt, bx, bz }, the byte sums sparse
function windowMoments(C, ctx, N, k) {
  const WM = [];
  for (let w = 0; w < N; w++) for (let j = 0; j < 15; j++) {
    const M = { G: new Float64Array(k * k), gv: new Float64Array(k), Hm: new Float64Array(k * k), hv: new Float64Array(k), Z2: new Float64Array(k * k), tz: 0, n: 0, bytes: [], cnt: [], bx: [], bz: [] };
    for (let t = j; t <= 254; t += 15) {
      const yb = (w * 256 + t) * k, zb = yb + k;
      for (let m = 0; m < k; m++) { const ym = C[yb + m]; for (let m2 = m; m2 < k; m2++) M.G[m * k + m2] = M.G[m * k + m2] + ym * C[yb + m2]; }
      for (let i = 0; i < k; i++) {
        const zi = C[zb + i];
        for (let m = 0; m < k; m++) M.Hm[i * k + m] = M.Hm[i * k + m] + zi * C[yb + m];
        for (let i2 = i; i2 < k; i2++) M.Z2[i * k + i2] = M.Z2[i * k + i2] + zi * C[zb + i2];
      }
      let q = +0.0; for (let i = 0; i < k; i++) q = q + C[zb + i] * C[zb + i];
      M.tz = M.tz + q; M.n++;
      const v = byteAt(ctx, w, t + 1);
      let s = M.bytes.indexOf(v);
      if (s < 0) { s = M.bytes.length; M.bytes.push(v); M.cnt.push(0); M.bx.push(new Float64Array(k)); M.bz.push(new Float64Array(k)); }
      M.cnt[s]++;
      const bx = M.bx[s], bz = M.bz[s];
      for (let m = 0; m < k; m++) { M.gv[m] = M.gv[m] + C[yb + m]; M.hv[m] = M.hv[m] + C[zb + m]; bx[m] = bx[m] + C[yb + m]; bz[m] = bz[m] + C[zb + m]; }
    }
    for (let m = 0; m < k; m++) for (let m2 = m + 1; m2 < k; m2++) { M.G[m2 * k + m] = M.G[m * k + m2]; M.Z2[m2 * k + m] = M.Z2[m * k + m2]; }
    WM.push(M);
  }
  return WM;
}
// the group sums Mg[o][j] over the windows [w0, w1); sig[w] is the index in ORD of the window's order, null for the real order
function groupSums(WM, w0, w1, k, sig) {
  const Mg = [null, null, null, null, null, null];
  for (let w = w0; w < w1; w++) {
    const o = sig ? sig[w] : 0;
    if (!Mg[o]) { Mg[o] = []; for (let j = 0; j < 15; j++) Mg[o].push(newMom(k)); }
    for (let j = 0; j < 15; j++) {
      const T = Mg[o][j], M = WM[w * 15 + j];
      for (let i = 0; i < k * k; i++) { T.G[i] = T.G[i] + M.G[i]; T.Hm[i] = T.Hm[i] + M.Hm[i]; T.Z2[i] = T.Z2[i] + M.Z2[i]; }
      for (let i = 0; i < k; i++) { T.gv[i] = T.gv[i] + M.gv[i]; T.hv[i] = T.hv[i] + M.hv[i]; }
      T.tz = T.tz + M.tz; T.n = T.n + M.n;
      for (let s = 0; s < M.bytes.length; s++) {
        const b = M.bytes[s] * k, bx = M.bx[s], bz = M.bz[s];
        T.cnt[M.bytes[s]] += M.cnt[s];
        for (let i = 0; i < k; i++) { T.Bx[b + i] = T.Bx[b + i] + bx[i]; T.Bz[b + i] = T.Bz[b + i] + bz[i]; }
      }
    }
  }
  return Mg;
}
function projTr(Q, C, k) { // PROJ and TPROJ from the one U
  const U = PROJU(Q, C, k), P = new Float64Array(k * k);
  let tr = +0.0;
  for (let i = 0; i < k; i++) {
    for (let l = 0; l < k; l++) { let s = +0.0; for (let b = 0; b < D; b++) s = s + U[i * D + b] * Q[l * D + b]; P[i * k + l] = s; }
    for (let b = 0; b < D; b++) tr = tr + U[i * D + b] * Q[i * D + b];
  }
  return { P, tr };
}
// the residue moments of a chart (4.5) in the place of the group sums, the one order [0, 1, 2]
function chartResidues(Q, k, Mr) {
  const row = [];
  for (let j = 0; j < 15; j++) {
    const M = Mr[j], z = projTr(Q, M.Cyy, k);
    const T = { G: PROJ(Q, M.Cxx, k), Hm: PROJ(Q, M.Cyx, k), Z2: z.P, tz: z.tr, gv: PV(Q, M.sx, k, D), hv: PV(Q, M.sy, k, D), n: M.n,
      Bx: new Float64Array(256 * k), Bz: new Float64Array(256 * k), cnt: M.cnt1 };
    for (let v = 0; v < 256; v++) if (M.cnt1[v] > 0) {
      T.Bx.set(PV(Q, M.Bx1.subarray(v * D, (v + 1) * D), k, D), v * k);
      T.Bz.set(PV(Q, M.By1.subarray(v * D, (v + 1) * D), k, D), v * k);
    }
    row.push(T);
  }
  return [row, null, null, null, null, null];
}

// ===================================================================== turning (1.7, 1.9)
function transpose(M, k) { const T = new Float64Array(k * k); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) T[j * k + i] = M[i * k + j]; return T; }
// a turn is { copy: taus } (R = T^-1, turning by R^-e = T^e is a copy) or { inv: [null, (R)^T, (R^2)^T] }
function copyTurn(k) { return { copy: tauTable(k) }; }
function matTurn(Rm, k) { return { inv: [null, transpose(Rm, k), transpose(MUL(Rm, Rm, k, k, k), k)] }; }
function addTurned(T, M, k, turn, e) {
  T.tz = T.tz + M.tz; T.n = T.n + M.n;
  for (let v = 0; v < 256; v++) T.cnt[v] = T.cnt[v] + M.cnt[v];
  if (e === 0) {
    for (const f of ['G', 'Hm', 'Z2', 'gv', 'hv']) { const a = T[f], b = M[f]; for (let i = 0; i < a.length; i++) a[i] = a[i] + b[i]; }
    for (let v = 0; v < 256; v++) if (M.cnt[v] > 0) for (let i = v * k; i < (v + 1) * k; i++) { T.Bx[i] = T.Bx[i] + M.Bx[i]; T.Bz[i] = T.Bz[i] + M.Bz[i]; }
    return;
  }
  if (turn.copy) {
    const tau = turn.copy[e];
    for (const f of ['G', 'Hm', 'Z2']) { const a = T[f], b = M[f]; for (let p = 0; p < k; p++) for (let q = 0; q < k; q++) a[p * k + q] = a[p * k + q] + b[tau[p] * k + tau[q]]; }
    for (let p = 0; p < k; p++) { T.gv[p] = T.gv[p] + M.gv[tau[p]]; T.hv[p] = T.hv[p] + M.hv[tau[p]]; }
    for (let v = 0; v < 256; v++) if (M.cnt[v] > 0) for (let p = 0; p < k; p++) { T.Bx[v * k + p] = T.Bx[v * k + p] + M.Bx[v * k + tau[p]]; T.Bz[v * k + p] = T.Bz[v * k + p] + M.Bz[v * k + tau[p]]; }
    return;
  }
  const Q = turn.inv[e];
  for (const f of ['G', 'Hm', 'Z2']) { const a = T[f], x = MULNT(MUL(Q, M[f], k, k, k), Q, k, k, k); for (let i = 0; i < k * k; i++) a[i] = a[i] + x[i]; }
  const vec = (dst, src, o) => { for (let p = 0; p < k; p++) { let s = +0.0; for (let a = 0; a < k; a++) s = s + Q[p * k + a] * src[o + a]; dst[o + p] = dst[o + p] + s; } };
  vec(T.gv, M.gv, 0); vec(T.hv, M.hv, 0);
  for (let v = 0; v < 256; v++) if (M.cnt[v] > 0) { vec(T.Bx, M.Bx, v * k); vec(T.Bz, M.Bz, v * k); }
}

// ===================================================================== the laws (4.3, 5.3) and the one least squares (5.1, 5.2)
const fl5 = (j) => Math.floor(j / 5);
const LAWS = {
  free1: { P: 1, F: 1, ph: () => 0, cls: () => 0, e: () => 0 },
  free5: { P: 5, F: 1, ph: () => 0, cls: (o, j) => j % 5, e: () => 0 },
  free15: { P: 15, F: 3, ph: (r) => fl5(r), cls: (o, j) => 5 * ORD[o][fl5(j)] + (j % 5), e: () => 0 },
  free3: { P: 3, F: 3, ph: (r) => r, cls: (o, j) => ORD[o][j % 3], e: () => 0 },
  beat1: { P: 5, F: 1, ph: () => 0, cls: (o, j) => j % 5, e: (o, j) => ORD[o][fl5(j)] },
  beat5: { P: 1, F: 1, ph: () => 0, cls: () => 0, e: (o, j) => ORD[o][j % 3] },
};
const M1_LAWS = ['free1', 'free3', 'free15', 'beat5', 'beat1'];
function classMoments(Mg, k, law, turn) {
  const res = []; for (let r = 0; r < law.P; r++) res.push(newMom(k));
  for (let j = 0; j < 15; j++) for (let o = 0; o < 6; o++) if (Mg[o]) addTurned(res[law.cls(o, j)], Mg[o][j], k, turn, law.e(o, j));
  return res;
}
function byteLists(cms, law) {
  const Vs = [];
  for (let ph = 0; ph < law.F; ph++) {
    const V = [];
    for (let v = 0; v < 256; v++) { let c = 0; for (let r = 0; r < law.P; r++) if (law.ph(r) === ph) c = c + cms[r].cnt[v]; if (c > 0) V.push(v); }
    Vs.push(V);
  }
  return Vs;
}
function buildLSB(cms, k, law, Vs) {
  const P = law.P, off = [];
  let nc = 0; for (const V of Vs) { off.push(nc); nc += V.length - 1; }
  const mt = nc + P * (k + 1);
  const NN = new Float64Array(mt * mt), RR = new Float64Array(mt * k);
  for (let ph = 0; ph < law.F; ph++) {
    const V = Vs[ph], nu = V.length - 1, last = V[nu], o0 = off[ph];
    const cntS = new Float64Array(256), BzS = new Float64Array(256 * k);
    for (let r = 0; r < P; r++) if (law.ph(r) === ph) {
      const cm = cms[r];
      for (let v = 0; v < 256; v++) cntS[v] = cntS[v] + cm.cnt[v];
      for (let i = 0; i < 256 * k; i++) BzS[i] = BzS[i] + cm.Bz[i];
    }
    for (let a = 0; a < nu; a++) {
      const u = V[a], ra = o0 + a;
      for (let b = 0; b < nu; b++) NN[ra * mt + o0 + b] = (a === b ? cntS[u] : 0) + cntS[last];
      for (let i = 0; i < k; i++) RR[ra * k + i] = BzS[u * k + i] - BzS[last * k + i];
      for (let r = 0; r < P; r++) if (law.ph(r) === ph) {
        const cm = cms[r], base = nc + r * (k + 1);
        for (let m = 0; m < k; m++) { const v = cm.Bx[u * k + m] - cm.Bx[last * k + m]; NN[ra * mt + base + m] = v; NN[(base + m) * mt + ra] = v; }
        const v = cm.cnt[u] - cm.cnt[last]; NN[ra * mt + base + k] = v; NN[(base + k) * mt + ra] = v;
      }
    }
  }
  for (let r = 0; r < P; r++) {
    const cm = cms[r], base = nc + r * (k + 1);
    for (let m = 0; m < k; m++) {
      for (let m2 = 0; m2 < k; m2++) NN[(base + m) * mt + base + m2] = cm.G[m * k + m2];
      NN[(base + m) * mt + base + k] = cm.gv[m]; NN[(base + k) * mt + base + m] = cm.gv[m];
      for (let i = 0; i < k; i++) RR[(base + m) * k + i] = cm.Hm[i * k + m];
    }
    NN[(base + k) * mt + base + k] = cm.n;
    for (let i = 0; i < k; i++) RR[(base + k) * k + i] = cm.hv[i];
  }
  let tz = +0.0; for (const cm of cms) tz = tz + cm.tz;
  return { NN, RR, mt, tz, nc, off };
}
function NUM(Th, NN, RR, tz, mt, k) {
  const Y = MUL(NN, Th, mt, mt, k);
  let tc = +0.0, tq = +0.0;
  for (let i = 0; i < k; i++) for (let p = 0; p < mt; p++) tc = tc + Th[p * k + i] * RR[p * k + i];
  for (let i = 0; i < k; i++) for (let p = 0; p < mt; p++) tq = tq + Th[p * k + i] * Y[p * k + i];
  return (tz - 2 * tc) + tq;
}
function solveLSB(L, k) {
  const ch = CHOL(L.NN, L.mt);
  if (ch.refused) return { refused: 'cholesky', row: ch.row };
  return { refused: null, Th: SOLVE(ch.L, L.RR, L.mt, k), L: ch.L };
}
// fits a law on the fit's group sums and scores it on the read's
function fitLaw(MF, MR, k, name, turn) {
  const law = LAWS[name];
  const cf = classMoments(MF, k, law, turn);
  const Vs = byteLists(cf, law);
  let nV = 0; for (const V of Vs) if (V.length > nV) nV = V.length;
  for (const V of Vs) if (V.length < 2) return { refused: 'bytes', nV, D: null };
  const LF = buildLSB(cf, k, law, Vs);
  const s = solveLSB(LF, k);
  if (s.refused) return { refused: 'cholesky', nV, D: null };
  const LR = buildLSB(classMoments(MR, k, law, turn), k, law, Vs);
  const num = NUM(s.Th, LR.NN, LR.RR, LR.tz, LR.mt, k);
  const E = [], A = [], b = [];
  for (let ph = 0; ph < law.F; ph++) {
    const V = Vs[ph], nu = V.length - 1, T = new Float64Array(256 * k);
    for (let i = 0; i < k; i++) {
      let q = +0.0;
      for (let a = 0; a < nu; a++) { const th = s.Th[(LF.off[ph] + a) * k + i]; T[V[a] * k + i] = th; q = q + th; }
      T[V[nu] * k + i] = -q;
    }
    E.push(T);
  }
  for (let r = 0; r < law.P; r++) {
    const base = LF.nc + r * (k + 1), Ar = new Float64Array(k * k), br = new Float64Array(k);
    for (let i = 0; i < k; i++) { for (let m = 0; m < k; m++) Ar[i * k + m] = s.Th[(base + m) * k + i]; br[i] = s.Th[(base + k) * k + i]; }
    A.push(Ar); b.push(br);
  }
  return { refused: null, nV, Vs, Th: s.Th, LF, num, tz: LR.tz, D: num / LR.tz, E, A, b };
}

// ===================================================================== POLARK (1.8), the turn (5.4)
function POLARK(X, k) {
  const J = JACOBI(MULTN(X, X, k, k, k), k);
  if (J.refused) return { refused: 'jacobi' };
  let lmax = J.val[0], lmin = J.val[0];
  for (let i = 1; i < k; i++) { if (J.val[i] > lmax) lmax = J.val[i]; if (J.val[i] < lmin) lmin = J.val[i]; }
  if (!(lmin > C_JOFF * lmax)) return { refused: 'turn-rank' };
  const Wq = new Float64Array(k * k);
  for (let a = 0; a < k; a++) for (let c = 0; c < k; c++) {
    let s = +0.0;
    for (let i = 0; i < k; i++) s = s + (J.V[a * k + i] * J.V[c * k + i]) / Math.sqrt(J.val[i]);
    Wq[a * k + c] = s;
  }
  const sv = Array.from(J.val, (l) => Math.sqrt(l)).sort((a, b) => b - a);
  return { refused: null, R: MUL(X, Wq, k, k, k), sv };
}
const NOTURN = (cause) => ({ refused: cause, R: null, cube: null, n_one: null, n_third: null, n_half: null, rA: null, sv: null });
// f is a fit of free15 or free3; step is 5 or 1, the classes a frame holds
function findTurn(f, k, step, out) {
  if (f.refused) return NOTURN(f.refused); // counted with the fit
  const Xr = new Float64Array(k * k);
  for (let a = 0; a < k; a++) for (let c = 0; c < k; c++) {
    let s = +0.0;
    for (let ph = 0; ph < 3; ph++) { const E1 = f.E[(ph + 1) % 3], E0 = f.E[ph]; for (let v = 0; v < 256; v++) s = s + E1[v * k + a] * E0[v * k + c]; }
    Xr[a * k + c] = s;
  }
  const pk = POLARK(Xr, k);
  if (pk.refused) { out.refuse(pk.refused); return NOTURN(pk.refused); }
  const R0 = pk.R;
  const R3 = MUL(MUL(R0, R0, k, k, k), R0, k, k, k);
  let cs = +0.0; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) { const e = R3[i * k + j] - (i === j ? 1 : 0); cs = cs + e * e; }
  const Rs = new Float64Array(k * k); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) Rs[i * k + j] = 0.5 * (R0[i * k + j] + R0[j * k + i]);
  const J = JACOBI(Rs, k);
  let n1 = null, n3 = null, nh = null;
  if (J.refused) out.refuse('jacobi');
  else { n1 = 0; n3 = 0; nh = 0; for (const v of J.val) { if (v > 0.25) n1++; else if (v < -0.75) nh++; else n3++; } }
  const P = f.A.length;
  let nu = +0.0, de = +0.0;
  for (let r = 0; r < P; r++) {
    const X1 = MUL(f.A[(r + step) % P], R0, k, k, k), X2 = MUL(R0, f.A[r], k, k, k);
    let s = +0.0; for (let i = 0; i < k * k; i++) { const e = X1[i] - X2[i]; s = s + e * e; }
    nu = nu + s;
  }
  for (let r = 0; r < P; r++) { let s = +0.0; for (let i = 0; i < k * k; i++) s = s + f.A[r][i] * f.A[r][i]; de = de + s; }
  return { refused: null, R: R0, cube: Math.sqrt(cs), n_one: n1, n_third: n3, n_half: nh, rA: nu / de, sv: pk.sv, J };
}
function turnFields(T) { return { cube: R(T.cube), n_one: T.n_one, n_third: T.n_third, n_half: T.n_half, rA: R(T.rA), sv: RL(T.sv), refused: T.refused }; }

// ===================================================================== the kernel-form chart (5.5)
function kernelForm(Q, k, T) {
  const g = k / 3, J = T.J;
  if (J.refused) return { refused: 'jacobi' };
  if (T.n_one !== g) return { refused: 'turn-form' };
  const dot = (a, b) => { let s = +0.0; for (let i = 0; i < k; i++) s = s + a[i] * b[i]; return s; };
  const sub = (v, d, p) => { for (let i = 0; i < k; i++) v[i] = v[i] - d * p[i]; };
  const e = eigOrder(J.val, true).map((i) => eigVec(J, i));
  const planes = [];
  const passes = (v) => { for (let pass = 0; pass < 2; pass++) for (const [p, q] of planes) { sub(v, dot(p, v), p); sub(v, dot(q, v), q); } };
  for (let r = g; r < k && planes.length < g; r++) {
    const v = Float64Array.from(e[r]);
    passes(v);
    const nr = Math.sqrt(dot(v, v));
    if (nr <= 0.5) continue;
    const p = v.map((x) => x / nr);
    const w = PV(T.R, p, k, k), wp = new Float64Array(k);
    for (let r2 = g; r2 < k; r2++) { const d = dot(e[r2], w); for (let i = 0; i < k; i++) wp[i] = wp[i] + d * e[r2][i]; }
    sub(wp, dot(p, wp), p);
    passes(wp);
    const nq = Math.sqrt(dot(wp, wp));
    if (nq <= 0.5) return { refused: 'turn-form' };
    planes.push([p, wp.map((x) => x / nq)]);
  }
  if (planes.length < g) return { refused: 'turn-form' };
  const C3 = Math.sqrt(3), C2 = Math.sqrt(2);
  const Qk = new Float64Array(k * D);
  for (let f = 0; f < 3; f++) for (let i = 0; i < g; i++) {
    const F = e[i], [p, q] = planes[i], u = new Float64Array(k);
    for (let c = 0; c < k; c++) {
      if (f === 0) u[c] = (F[c] + C2 * p[c]) / C3;
      else if (f === 1) u[c] = (F[c] + C2 * (-0.5 * p[c] - (C3 / 2) * q[c])) / C3;
      else u[c] = (F[c] + C2 * (-0.5 * p[c] + (C3 / 2) * q[c])) / C3;
    }
    for (let a = 0; a < D; a++) { let s = +0.0; for (let c = 0; c < k; c++) s = s + u[c] * Q[c * D + a]; Qk[(f * g + i) * D + a] = s; }
  }
  return { refused: null, Q: Qk };
}

// ===================================================================== the noise bar (6.2)
// MR is the read's unturned moments; hv and Z2 are summed over j ascending, then the orders ascending
function noiseBar(f, MR, k, Nh, out) {
  if (f.refused) return null;
  const np = Nh * 255, nx = Nh * 256;
  const hv = new Float64Array(k), Z2 = new Float64Array(k * k), Cz = new Float64Array(k * k);
  for (let j = 0; j < 15; j++) for (let o = 0; o < 6; o++) if (MR[o]) { const M = MR[o][j]; for (let i = 0; i < k; i++) hv[i] = hv[i] + M.hv[i]; for (let i = 0; i < k * k; i++) Z2[i] = Z2[i] + M.Z2[i]; }
  for (let i = 0; i < k; i++) for (let i2 = 0; i2 < k; i2++) Cz[i * k + i2] = (Z2[i * k + i2] - (hv[i] * hv[i2]) / np) / np;
  const J = JACOBI(Cz, k);
  if (J.refused) { out.refuse('jacobi'); return null; }
  let lmax = J.val[0]; for (let i = 1; i < k; i++) if (J.val[i] > lmax) lmax = J.val[i];
  const sh = C_98 * lmax;
  if (np < 5000) { out.refuse('pairs'); return null; }
  const xL = 20 * C_LN2, a = Math.sqrt(f.num) + Math.sqrt(f.tz), Qd = a * a, rho = M40;
  const Lq = (0.5 * Math.log((Qd + rho) / rho)) + xL;
  const Mb = Math.sqrt(((2 * sh) * (Qd + rho)) * Lq);
  const E0 = ((np * sh) * ((k + (2 * Math.sqrt(k * xL))) + (2 * xL))) / nx;
  return (((2 * Mb) + E0) + (M20 * Qd)) / f.tz;
}

// ===================================================================== the cost formulas (section 11)
const Fc = (k) => D * D * k + D * k * k, Tc = (k) => D * D * k + D * k, Lc = (m, k) => m * m * m / 6 + 2 * m * m * k;
const MAc = (k) => 5 * (4 * Fc(k) + 2 * Tc(k) + 4.5 * k * k * k);
const LAWc = (k, nV) => 30 * (3 * Fc(k) + 2 * D * k + 2 * nV * D * k) + Lc(nV + k, k) + Lc(3 * (nV - 1) + 3 * (k + 1), k) + Lc(3 * (nV - 1) + 15 * (k + 1), k)
  + Lc(nV - 1 + 5 * (k + 1), k) + Lc(nV + k, k) + 2 * (30 * (4 * k * k * k + 2 * nV * k * k) + 3 * nV * k * k + Jc(k) + 2 * k * k * k);
const MSc = (kp, nV) => kp * (kp + 1) + kp * kp + 2 * kp + 2 + 2 * nV * kp;
const TUc = (kp, nV) => 90 * (MSc(kp, nV) + 4 * kp * kp * kp + 2 * nV * kp * kp);
const FRc = (kp, nV) => 3 * nV * kp * kp + Jc(kp) + 2 * kp * kp * kp;
function m1Madds(N, nV, klist, named) {
  const Nh = N / 2, Xh = Nh * 256, Ph = Nh * 255;
  let s = 2 * 2 * (Xh * D + Ph * (73920 + 2 * D) + 2 * Nh * 241 * 32 * D + 28 * Nh * D + 2 * Nh * (73920 + 2 * D) + 44 * (73920 + 2 * D + 2 * nV * D));
  let r6 = 0;
  for (const h of [1, 2, 4, 8, 16]) { const mb = (nV - 1) * h + 1; r6 += mb * mb * mb / 6 + 4 * D * mb * mb + 9 * D * D * mb + 4 * mb * D; }
  s += 2 * r6;
  let a = 0, b = 0, c = 0;
  for (const k of klist) { a += MAc(k) + LAWc(k, nV); c += 2 * k * k * D + 4 * k * D; }
  for (const k of named) b += MAc(k) + LAWc(k, nV) + Jc(k);
  s += 2 * (200 * a + b);
  return s + 200 * c;
}
function m4aMadds(N, kp, nV, nshuf) {
  const MS = MSc(kp, nV), TU = TUc(kp, nV), FR = FRc(kp, nV);
  const REAL = N * 256 * D * kp + N * 255 * MS + Tc(kp) + Jc(kp) + 90 * MS + Lc(nV + kp, kp) + 2 * TU + Lc(nV - 1 + 5 * (kp + 1), kp) + Lc(nV + kp, kp) + 2 * Jc(kp);
  const SHUF = 90 * MS + Lc(3 * (nV - 1) + 15 * (kp + 1), kp) + FR + TU + Lc(nV - 1 + 5 * (kp + 1), kp) + 90 * MS + Lc(3 * (nV - 1) + 3 * (kp + 1), kp) + FR + TU + Lc(nV + kp, kp);
  return 2 * (REAL + (nshuf + 1) * SHUF);
}
function fitMadds(N, k, nV) {
  return N * 256 * D * k + N * 255 * MSc(k, nV) + Lc(3 * (nV - 1) + 15 * (k + 1), k) + Lc(nV - 1 + 5 * (k + 1), k) + TUc(k, nV) + Jc(k)
    + (N / 2 * 256) * (k + 1) * (256 + (k + 2) / 2) + (k + 1) * (k + 1) * (k + 1) / 6 + 2 * (k + 1) * (k + 1) * 256;
}
function m6Madds(N, k) { const Nh = N / 2; return Nh * 256 * D * k + Nh * 255 * 5 * (5 * k * k + 256 * k + 512 + k * D); }

// ===================================================================== M1 and M1a (7.2, 7.3)
const HS = [1, 2, 4, 8, 16];
// the five laws of a chart from its residue moments of both halves
function fiveLaws(MF, MR, k, out) {
  const L = {};
  const cnt = (f) => { if (f.refused) out.refuse(f.refused); return f; };
  for (const nm of ['free1', 'free3', 'free15']) L[nm] = cnt(fitLaw(MF, MR, k, nm, null));
  const T5 = findTurn(L.free3, k, 1, out), T1 = findTurn(L.free15, k, 5, out);
  L.beat5 = T5.refused ? { refused: T5.refused, D: null, nV: 0 } : cnt(fitLaw(MF, MR, k, 'beat5', matTurn(T5.R, k)));
  L.beat1 = T1.refused ? { refused: T1.refused, D: null, nV: 0 } : cnt(fitLaw(MF, MR, k, 'beat1', matTurn(T1.R, k)));
  return { L, T5, T1 };
}
// sets: [{ name, S, N, mu, charts: Map name -> {Q, k} or null }] for V6D and DS; names: V6D's charts in order
function m1Core(sets, ctx, s, seed, klist, names, out, keep) {
  const N = sets[0].N, Nh = N / 2;
  let nV = 0;
  const res = {};
  for (const X of sets) {
    const F = pairMoments(X.S, ctx, 0, Nh, X.mu), Rd = pairMoments(X.S, ctx, Nh, N, X.mu);
    const routes = {};
    for (const h of HS) {
      const rt = route(F.L, Rd.L, h);
      if (rt.refused) out.refuse(rt.refused);
      routes[h] = rt;
      out.line('route', { stage: s, set: X.name, h, mb: rt.mb, refused: rt.refused });
    }
    res[X.name] = { F: F.Mr, Rd: Rd.Mr, routes, rnd: {} };
  }
  const defect = (rt, Q, k) => { const d = chartDefect(rt, Q, k); if (d.refused && !rt.refused) out.refuse(d.refused); return d; };
  for (const X of sets) for (let kap = 0; kap < klist.length; kap++) {
    const k = klist[kap], rs = res[X.name];
    const D5 = M1_LAWS.map(() => []), dif = [], floors = [];
    const Rs = randomCharts(seed, s, kap, klist.length, k);
    for (let r = 0; r < 200; r++) {
      const Q = Rs[r];
      if (!Q) { out.refuse('gs'); D5.forEach((l) => l.push(null)); dif.push(null); continue; }
      const { L } = fiveLaws(chartResidues(Q, k, rs.F), chartResidues(Q, k, rs.Rd), k, out);
      let numMax = null;
      M1_LAWS.forEach((nm, i) => { const f = L[nm]; D5[i].push(f.D); if (f.nV > nV) nV = f.nV; if (!f.refused && (numMax === null || f.num > numMax)) numMax = f.num; });
      if (keep) floors.push({ Q, numMax, tz: L.free1.refused ? null : L.free1.tz, D: M1_LAWS.map((nm) => L[nm].D) });
      const d16 = defect(rs.routes[16], Q, k);
      dif.push(d16.refused ? null : d16.Dbytes - d16.Dboth);
    }
    const minR = D5.map((l) => { let m = null; for (const v of l) if (v !== null && (m === null || v < m)) m = v; return m; });
    const dv = dif.filter((v) => v !== null);
    rs.rnd[k] = { D5, minR, dif, sdif: dv.length >= 2 ? sampleSpread(dv) : null, mdif: dv.length >= 1 ? meanOf(dv) : null, floors };
    M1_LAWS.forEach((nm, i) => out.line('random', { stage: s, set: X.name, k, law: nm, D: RL(D5[i]), minR: R(minR[i]), nulls: D5[i].filter((v) => v === null).length }));
  }
  for (const X of sets) for (const k of klist) { const r = res[X.name].rnd[k]; out.line('difs', { stage: s, set: X.name, k, dif: RL(r.dif), sdif: R(r.sdif), mdif: R(r.mdif) }); }
  const m1 = {};
  for (const nm of names) {
    const per = {};
    for (const X of sets) {
      const c = X.charts.get(nm);
      if (!c) {
        per[X.name] = null;
        for (const n of [5, 1]) out.line('turn', Object.assign({ stage: s, set: X.name, name: nm, n }, turnFields(NOTURN('absent'))));
        continue;
      }
      const MR = chartResidues(c.Q, c.k, res[X.name].Rd);
      const p = fiveLaws(chartResidues(c.Q, c.k, res[X.name].F), MR, c.k, out);
      p.MR = MR; per[X.name] = p;
      for (const l of M1_LAWS) if (p.L[l].nV > nV) nV = p.L[l].nV;
      out.line('turn', Object.assign({ stage: s, set: X.name, name: nm, n: 5 }, turnFields(p.T5)));
      out.line('turn', Object.assign({ stage: s, set: X.name, name: nm, n: 1 }, turnFields(p.T1)));
    }
    const k = sets[0].charts.get(nm).k, a = per.V6D, b = per.DS;
    const DV = M1_LAWS.map((l) => a.L[l].D), DD = b ? M1_LAWS.map((l) => b.L[l].D) : null;
    let bi = -1; for (let i = 0; i < 5; i++) if (DV[i] !== null && (bi < 0 || DV[i] < DV[bi])) bi = i;
    const law = bi < 0 ? null : M1_LAWS[bi];
    const mr = (sn) => (bi >= 0 && res[sn].rnd[k] ? res[sn].rnd[k].minR[bi] : null);
    const mV = mr('V6D'), mD = mr('DS');
    const xV = law ? noiseBar(a.L[law], a.MR, k, Nh, out) : null, xD = law && b ? noiseBar(b.L[law], b.MR, k, Nh, out) : null;
    let cause = null;
    if (!b) cause = 'absent';
    else if (!law) cause = a.L.free1.refused;
    else if (DD[bi] === null) cause = b.L[law].refused;
    else if (mV === null || mD === null) cause = 'no-random';
    let word = 'UNRESOLVED';
    if (cause === null) {
      const both = (d, m, x) => d < m && x !== null && d < 1 - x;
      word = both(DV[bi], mV, xV) && !both(DD[bi], mD, xD) ? 'CLOSED' : 'OPEN';
    }
    m1[nm] = { word, law, D_best: bi < 0 ? null : DV[bi], minR: mV, xi: xV };
    out.line('m1', { stage: s, name: nm, k, law, D_V6D: RL(DV), D_DS: RL(DD), minR_V6D: R(mV), minR_DS: R(mD), xi_V6D: R(xV), xi_DS: R(xD), word, cause });
  }
  for (const nm of names) for (const X of sets) {
    const c = X.charts.get(nm), k = sets[0].charts.get(nm).k, rs = res[X.name];
    const ds = HS.map((h) => (c ? defect(rs.routes[h], c.Q, c.k) : { refused: 'absent', Dboth: null, Dbytes: null }));
    const d16 = ds[4].refused ? null : ds[4].Dbytes - ds[4].Dboth;
    const sd = rs.rnd[k] ? rs.rnd[k].sdif : null;
    out.line('m1a', { stage: s, name: nm, k, set: X.name, Drate: R(ds[0].Dboth), Dbytes: RL(ds.map((d) => d.Dbytes)), Dboth: RL(ds.map((d) => d.Dboth)),
      dif16: R(d16), sdif: R(sd), word: d16 === null || sd === null ? null : (d16 > sd ? 'CHART' : 'READ') });
  }
  out.madds += m1Madds(N, nV, klist, names.map((nm) => sets[0].charts.get(nm).k));
  return { m1, res };
}
function cmdM1(o) {
  const out = new Out('m1', reqStr(o, 'label'), reqStr(o, 'out'));
  const s = reqInt(o, 'stage', 0, 12), seed = reqSeed(o, 'seed');
  const ksGiven = o.ks !== undefined, klist = ksList(o, K_LIST);
  const sets = [['V6D', 'v6d'], ['DS', 'ds']].map(([name, f]) => { const x = loadSet(reqStr(o, f), s, out); return { name, S: x.S, N: x.N, charts: new Map() }; });
  const ctx = readCtx(reqStr(o, 'ctx'), out);
  for (const X of sets) if (X.N !== ctx.N) die(`${X.name}: ${X.N} windows, the context file ${ctx.N}`);
  const pre = [reqStr(o, 'charts-v6d'), reqStr(o, 'charts-ds')];
  const sk = ksGiven ? klist : [2, 4, 8, 16, 32];
  const names = [...sk.map((k) => 'S' + k), 'W2', ...sk.map((k) => 'K' + k), ...(!ksGiven && s >= 10 ? ['P3'] : [])].filter((n) => fs.existsSync(`${pre[0]}_${n}.chart`));
  if (names.length === 0) die(`no chart file ${pre[0]}_<name>.chart`);
  sets.forEach((X, i) => {
    for (const n of names) { const p = `${pre[i]}_${n}.chart`; X.charts.set(n, fs.existsSync(p) ? readChart(p, out) : null); }
    X.mu = readSpread(`${pre[i]}_spread.f64`, out).mu;
  });
  for (const n of names) { const b = sets[1].charts.get(n); if (b && b.k !== sets[0].charts.get(n).k) die(`chart ${n}: the two sets disagree on k`); }
  m1Core(sets, ctx, s, seed, klist, names, out, false);
  out.finish();
}

// ===================================================================== read-out (4.4, 5.5)
function readOut(C, logp, N, k, mode, n, taus) {
  const Nh = N / 2, k1 = k + 1;
  const GL = new Float64Array(k1 * k1), RL = new Float64Array(k1 * 256);
  const gw = new Float64Array(k1 * k1), rw = new Float64Array(k1 * 256);
  const ch = new Float64Array(k1);
  for (let w = 0; w < Nh; w++) {
    gw.fill(0); rw.fill(0);
    for (let t = 0; t < 256; t++) {
      const ft = mode === 0 ? Math.floor(((n * t) % 15) / 5) : 0;
      const cb = (w * 256 + t) * k;
      if (ft === 0 || !taus) for (let i = 0; i < k; i++) ch[i] = C[cb + i];
      else { const tau = taus[ft]; for (let i = 0; i < k; i++) ch[i] = C[cb + tau[i]]; }
      ch[k] = 1;
      for (let p = 0; p < k1; p++) { const cp = ch[p]; for (let p2 = p; p2 < k1; p2++) gw[p * k1 + p2] = gw[p * k1 + p2] + cp * ch[p2]; }
      const lb = (w * 256 + t) * 256;
      for (let p = 0; p < k1; p++) { const cp = ch[p], o = p * 256; for (let v = 0; v < 256; v++) rw[o + v] = rw[o + v] + logp[lb + v] * cp; }
    }
    for (let p = 0; p < k1; p++) for (let p2 = p; p2 < k1; p2++) GL[p * k1 + p2] = GL[p * k1 + p2] + gw[p * k1 + p2];
    for (let i = 0; i < k1 * 256; i++) RL[i] = RL[i] + rw[i];
  }
  for (let p = 0; p < k1; p++) for (let p2 = p + 1; p2 < k1; p2++) GL[p2 * k1 + p] = GL[p * k1 + p2];
  const c0 = new Float64Array(k);
  for (let i = 0; i < k; i++) { let s = +0.0; for (let w = 0; w < Nh; w++) s = s + C[(w * 256) * k + i]; c0[i] = s / Nh; }
  const chl = CHOL(GL, k1);
  if (chl.refused) return { refused: 'cholesky', c0, GL, RL };
  const Bt = SOLVE(chl.L, RL, k1, 256);
  const W = new Float64Array(256 * k), w0 = new Float64Array(256);
  for (let v = 0; v < 256; v++) { for (let m = 0; m < k; m++) W[v * k + m] = Bt[m * 256 + v]; w0[v] = Bt[k * 256 + v]; }
  return { refused: null, W, w0, c0, GL, RL, Bt, L: chl.L };
}

// ===================================================================== the `fit` command (5.5 to 5.7)
// X = { S, N, ctx, L } of the set; ch the chart; law free|beat; turn copy|fitted|null
function fitCore(X, ch, law, P, n, turn, out) {
  const { S, N, ctx, L } = X, Nh = N / 2, k = ch.k;
  const name = law === 'free' ? 'free' + P : 'beat' + n;
  const res = { law, turn, mode: law === 'free' ? 1 : 0, P, n, k, nV: null, refused: null, D: null, tables_sha256: null, chart_sha256: null };
  const F = { res, k, nVmax: 0, chart: null };
  const refuse = (c, counted) => { res.refused = c; if (!counted) out.refuse(c); return F; };
  if (law === 'beat' && (k % 3 !== 0 || k > 30)) return refuse('shape');
  const moments = (Q) => { const C = chartCoords(S, N, Q, ch.mu, k), WM = windowMoments(C, ctx, N, k); return { C, MF: groupSums(WM, 0, Nh, k, null), MR: groupSums(WM, Nh, N, k, null) }; };
  F.Q = ch.Q;
  let M = moments(ch.Q);
  if (turn === 'fitted') {
    const ff = fitLaw(M.MF, M.MR, k, n === 1 ? 'free15' : 'free3', null);
    F.nVmax = ff.nV;
    if (ff.refused) return refuse(ff.refused);
    const T = findTurn(ff, k, n === 1 ? 5 : 1, out);
    if (T.refused) return refuse(T.refused, true);
    const kf = kernelForm(ch.Q, k, T);
    if (kf.refused) return refuse(kf.refused, kf.refused === 'jacobi');
    F.Q = kf.Q; F.chart = kf.Q;
    M = moments(kf.Q);
  }
  F.M = M;
  const f = fitLaw(M.MF, M.MR, k, name, law === 'beat' ? copyTurn(k) : null);
  F.nVmax = Math.max(F.nVmax, f.nV); res.nV = f.nV;
  if (f.refused) return refuse(f.refused);
  F.f = f; res.D = f.D;
  const ro = readOut(M.C, L, N, k, res.mode, n, law === 'beat' ? tauTable(k) : null);
  if (ro.refused) return refuse(ro.refused);
  F.ro = ro;
  const A = new Float64Array(P * k * k), b = new Float64Array(P * k);
  if (name === 'beat5') { A.set(f.A[0], 0); b.set(f.b[0], 0); for (let r = 1; r < 5; r++) for (let i = 0; i < k; i++) A[r * k * k + i * k + i] = 1; }
  else for (let r = 0; r < P; r++) { A.set(f.A[r], r * k * k); b.set(f.b[r], r * k); }
  F.T = { mode: res.mode, k, P, n, g: law === 'beat' ? k / 3 : 0, V: f.Vs[0], c0: ro.c0, b, E: f.E[0], A, W: ro.W, w0: ro.w0 };
  return F;
}
function loadFull(dir, s, ctxPath, out) {
  const { S, N } = loadSet(dir, s, out);
  const lp = readLogp(path.join(dir, 'logp.f32'), out);
  if (lp.N !== N) die('logp.f32 and the stage file disagree on N');
  const ctx = readCtx(ctxPath, out);
  if (ctx.N !== N) die('the context file and the stage file disagree on N');
  return { S, N, L: lp.L, ctx };
}
function cmdFit(o) {
  const out = new Out('fit', reqStr(o, 'label'), reqStr(o, 'out'));
  const law = reqStr(o, 'law'), P = reqInt(o, 'P'), n = reqInt(o, 'n');
  if (law === 'free') { if (![1, 5].includes(P) || n !== 1) die('--law free takes --P 1 or 5 and --n 1'); if (o.turn !== undefined) die('--law free takes no --turn'); }
  else if (law === 'beat') { if (P !== 5 || ![1, 5].includes(n)) die('--law beat takes --P 5 and --n 1 or 5'); if (!['copy', 'fitted'].includes(reqStr(o, 'turn'))) die('--turn is copy or fitted'); }
  else die('--law is free or beat');
  const s = reqInt(o, 'stage', 0, 12);
  const X = loadFull(reqStr(o, 'set'), s, reqStr(o, 'ctx'), out);
  const ch = readChart(reqStr(o, 'chart'), out);
  const F = fitCore(X, ch, law, P, n, law === 'free' ? null : o.turn, out);
  if (F.T) {
    F.res.tables_sha256 = queueFile(out.prefix + '.tables', tablesBuf(F.T));
    if (F.chart) F.res.chart_sha256 = writeChart(out.prefix + '.chart', F.chart, F.k, ch.mu);
  }
  const r = F.res;
  out.line('fit', { law: r.law, turn: r.turn, mode: r.mode, P: r.P, n: r.n, k: r.k, nV: r.nV, refused: r.refused, D: R(r.D), tables_sha256: r.tables_sha256, chart_sha256: r.chart_sha256 });
  out.madds = fitMadds(X.N, F.k, F.nVmax);
  out.finish();
}

// ===================================================================== M6: the process (7.8)
function bitsOf(lg, b) {
  let mx = lg[0];
  for (let v = 1; v < 256; v++) if (lg[v] > mx) mx = lg[v];
  let se = +0.0;
  for (let v = 0; v < 256; v++) se = se + Math.exp(lg[v] - mx);
  return (Math.log(se) - (lg[b] - mx)) / C_LN2;
}
// runs the kernel's process on the read windows; Hp null for alone. onPair(w, t, c, lg) optional
function runProcess(T, C, ctx, N, Hp, onPair) {
  const { mode, k, P, n, g } = T;
  const taus = mode === 0 ? tauTable(k) : null;
  const Nh = N / 2;
  const c = new Float64Array(k), x = new Float64Array(k), cOld = new Float64Array(k), lg = new Float64Array(256);
  let total = +0.0, refusals = 0;
  for (let w = Nh; w < N; w++) {
    c.set(T.c0); let s = 0;
    let ws = +0.0;
    for (let t = 0; t <= 254; t++) {
      if (Hp !== null && t % Hp === 0) {
        const f = mode === 0 ? Math.floor(s / 5) : 0;
        const cb = (w * 256 + t) * k;
        if (f === 0) for (let i = 0; i < k; i++) c[i] = C[cb + i];
        else { const tau = taus[f]; for (let i = 0; i < k; i++) c[i] = C[cb + tau[i]]; }
      }
      for (let v = 0; v < 256; v++) { let acc = T.w0[v]; const o = v * k; for (let m = 0; m < k; m++) acc = acc + T.W[o + m] * c[m]; lg[v] = acc; }
      const b = byteAt(ctx, w, t + 1);
      if (onPair) onPair(w, t, c, lg);
      ws = ws + bitsOf(lg, b);
      // step b
      cOld.set(c); const sOld = s;
      let refused = false;
      for (let sub = 0; sub < n; sub++) {
        const j = mode === 0 ? s % 5 : s % P;
        let bad = false;
        for (let i = 0; i < k; i++) {
          let acc = T.b[j * k + i];
          if (sub === 0) acc = acc + T.E[b * k + i];
          const ao = j * k * k + i * k;
          for (let m = 0; m < k; m++) acc = acc + T.A[ao + m] * c[m];
          x[i] = acc;
          if (!Number.isFinite(acc)) bad = true;
        }
        if (bad) { refused = true; break; }
        if (mode === 0 && j === 4) { for (let i = 0; i < g; i++) { c[g + i] = x[i]; c[2 * g + i] = x[g + i]; c[i] = x[2 * g + i]; } }
        else c.set(x);
        s = (s + 1) % (mode === 0 ? 15 : P);
      }
      if (refused) { c.set(cOld); s = sOld; refusals++; }
    }
    total = total + ws;
  }
  return { bp: total / (Nh * 255), refusals };
}
function modelBits(L, ctx, N) {
  const Nh = N / 2;
  let total = +0.0;
  for (let w = Nh; w < N; w++) {
    let ws = +0.0;
    for (let t = 0; t <= 254; t++) { const term = -L[(w * 256 + t) * 256 + byteAt(ctx, w, t + 1)]; ws = ws + term; }
    total = total + ws;
  }
  return (total / (Nh * 255)) / C_LN2;
}
function pairTableBits(ctx, N) {
  const Nh = N / 2;
  const np = new Float64Array(65536), nu = new Float64Array(256);
  for (let w = 0; w < Nh; w++) for (let t = 0; t <= 254; t++) { const u = byteAt(ctx, w, t), v = byteAt(ctx, w, t + 1); np[u * 256 + v]++; nu[u]++; }
  let total = +0.0;
  for (let w = Nh; w < N; w++) {
    let ws = +0.0;
    for (let t = 0; t <= 254; t++) {
      const u = byteAt(ctx, w, t), v = byteAt(ctx, w, t + 1);
      const p1 = nu[u] + 128, p2 = np[u * 256 + v] + 0.5;
      ws = ws + (Math.log(p1) - Math.log(p2)) / C_LN2;
    }
    total = total + ws;
  }
  return total / (Nh * 255);
}
function cmdM6(o) {
  const out = new Out('m6', reqStr(o, 'label'), reqStr(o, 'out'));
  const s = reqInt(o, 'stage', 0, 12);
  const { S, N, L, ctx } = loadFull(reqStr(o, 'set'), s, reqStr(o, 'ctx'), out);
  const ch = readChart(reqStr(o, 'chart'), out);
  const T = readTables(reqStr(o, 'tables'), out);
  if (T.k !== ch.k) die('the tables and the chart disagree on k');
  const C = chartCoords(S, N, ch.Q, ch.mu, ch.k);
  const bm = modelBits(L, ctx, N);
  let bpAlone = null;
  for (const Hp of [null, 255, 15, 5, 1]) {
    const r = runProcess(T, C, ctx, N, Hp);
    if (Hp === null) bpAlone = r.bp;
    if (r.refusals) out.refusals.step = (out.refusals.step || 0) + r.refusals;
    out.line('m6', { framing: Hp === null ? 'alone' : Hp, bp: R(r.bp), bm: R(bm), diff: R(r.bp - bm), refusals: r.refusals });
  }
  const bt = pairTableBits(ctx, N);
  out.line('pair', { bt: R(bt), word: bpAlone < bt ? 'UNDER-PAIR' : 'OVER-PAIR' });
  out.madds = m6Madds(N, ch.k);
  out.finish();
}

// ===================================================================== M4a: the turned law (7.6)
function axesChart(Q0, k0, Sigma) {
  let Q = Q0, k = k0;
  if (k === 2) {
    const J = JACOBI(Sigma, D);
    if (J.refused) return { refused: 'jacobi', k };
    let third = null;
    for (const ia of eigOrder(J.val, true)) {
      const v = eigVec(J, ia);
      for (let pass = 0; pass < 2; pass++) for (let l = 0; l < 2; l++) {
        let d = +0.0; for (let a = 0; a < D; a++) d = d + Q[l * D + a] * v[a];
        for (let a = 0; a < D; a++) v[a] = v[a] - d * Q[l * D + a];
      }
      let s = +0.0; for (let a = 0; a < D; a++) s = s + v[a] * v[a];
      const nr = Math.sqrt(s);
      if (nr > 0.5) { third = v.map((x) => x / nr); break; }
    }
    if (!third) return { refused: 'gs', k };
    const Qn = new Float64Array(3 * D); Qn.set(Q.subarray(0, 2 * D), 0); Qn.set(third, 2 * D);
    Q = Qn; k = 3;
  }
  const J = JACOBI(PROJ(Q, Sigma, k), k);
  if (J.refused) return { refused: 'jacobi', k };
  const ord = eigOrder(J.val, true);
  const kp = 3 * Math.floor(k / 3);
  if (kp < 3 || kp > 30) return { refused: 'shape', k };
  const Qa = new Float64Array(kp * D);
  for (let r = 0; r < kp; r++) {
    const er = eigVec(J, ord[r]);
    for (let a = 0; a < D; a++) { let s = +0.0; for (let i = 0; i < k; i++) s = s + er[i] * Q[i * D + a]; Qa[r * D + a] = s; }
  }
  return { refused: null, k, kp, axes: ord.map((i) => J.val[i]), Q: Qa };
}
// sets: [{ name, S, N, chart: {Q, k, mu}, Sigma }]; returns the word, its list and the axes charts
function m4aCore(sets, ctx, shufSeed, nshuf, out) {
  const N = sets[0].N, Nh = N / 2, laws = {}, axes = {};
  let nV = 0, kpMax = 0;
  for (const X of sets) {
    const sn = X.name;
    const ax = axesChart(X.chart.Q, X.chart.k, X.Sigma);
    laws[sn] = {};
    if (ax.refused) {
      out.refuse(ax.refused);
      out.line('axes', { set: sn, k: ax.k, kp: null, axes: null, sha256: null });
      for (const n of [1, 5]) {
        laws[sn][n] = false;
        out.line('m4a', { set: sn, n, D_beat: null, D_block: null, D_free1: null, D_ref: null, xi: null, D_shufmin: null, nok: 0, signal: false, under: false, level: false, order: false, law: false });
      }
      continue;
    }
    const k = ax.kp;
    axes[sn] = { Q: ax.Q, k, mu: X.chart.mu };
    if (k > kpMax) kpMax = k;
    out.line('axes', { set: sn, k: ax.k, kp: k, axes: RL(ax.axes), sha256: sha256Buf(chartBuf(ax.Q, k, X.chart.mu)) });
    const WM = windowMoments(chartCoords(X.S, N, ax.Q, X.chart.mu, k), ctx, N, k);
    const cnt = (f) => { if (f.refused) out.refuse(f.refused); if (f.nV > nV) nV = f.nV; return f; };
    const turned = (MF, MR, name, T) => (T.refused ? { refused: T.refused, D: null, nV: 0 } : cnt(fitLaw(MF, MR, k, name, matTurn(T.R, k))));
    const turnLine = (n, sh, T) => out.line('turn', Object.assign({ set: sn, n, shuffle: sh }, turnFields(T)));
    const lawLine = (law, n, sh, f) => out.line('law', { set: sn, law, n, shuffle: sh, D: R(f.D), refused: f.refused });
    const MF = groupSums(WM, 0, Nh, k, null), MR = groupSums(WM, Nh, N, k, null);
    const free1 = cnt(fitLaw(MF, MR, k, 'free1', null)), free3 = cnt(fitLaw(MF, MR, k, 'free3', null)), free15 = cnt(fitLaw(MF, MR, k, 'free15', null));
    const T = { 1: findTurn(free15, k, 5, out), 5: findTurn(free3, k, 1, out) };
    const beat = { 1: turned(MF, MR, 'beat1', T[1]), 5: turned(MF, MR, 'beat5', T[5]) };
    const block = { 1: cnt(fitLaw(MF, MR, k, 'beat1', copyTurn(k))), 5: cnt(fitLaw(MF, MR, k, 'beat5', copyTurn(k))) };
    turnLine(1, 0, T[1]); turnLine(5, 0, T[5]);
    lawLine('free1', null, 0, free1); lawLine('free3', null, 0, free3); lawLine('free15', null, 0, free15);
    lawLine('beat', 1, 0, beat[1]); lawLine('beat', 5, 0, beat[5]); lawLine('block', 1, 0, block[1]); lawLine('block', 5, 0, block[5]);
    const sm = new SM(shufSeed), shD = { 1: [], 5: [] };
    for (let r = 1; r <= nshuf; r++) {
      const sig = new Uint8Array(N);
      for (let w = 0; w < N; w++) sig[w] = ORDIDX.get(permute([0, 1, 2], sm).join(''));
      const SF = groupSums(WM, 0, Nh, k, sig), SR = groupSums(WM, Nh, N, k, sig);
      for (const n of [1, 5]) {
        const Tr = findTurn(cnt(fitLaw(SF, SR, k, n === 1 ? 'free15' : 'free3', null)), k, n === 1 ? 5 : 1, out);
        const f = turned(SF, SR, 'beat' + n, Tr);
        turnLine(n, r, Tr); lawLine('beat', n, r, f);
        shD[n].push(f.D);
      }
    }
    for (const n of [1, 5]) {
      const Db = beat[n].D, ref = (n === 1 ? free15 : free3).D, D1 = free1.D;
      const xi = noiseBar(beat[n], MR, k, Nh, out);
      let mn = null, nok = 0;
      for (const v of shD[n]) if (v !== null) { nok++; if (mn === null || v < mn) mn = v; }
      const signal = Db !== null && xi !== null && Db < 1 - xi;
      const under = Db !== null && xi !== null && D1 !== null && D1 - Db > xi;
      const level = Db !== null && xi !== null && ref !== null && Db - ref <= xi;
      const order = Db !== null && nok === nshuf && Db < mn;
      const law = signal && under && level && order;
      laws[sn][n] = law;
      out.line('m4a', { set: sn, n, D_beat: R(Db), D_block: R(block[n].D), D_free1: R(D1), D_ref: R(ref), xi: R(xi), D_shufmin: R(mn), nok, signal, under, level, order, law });
    }
  }
  const ns = [1, 5].filter((n) => laws.V6D[n] && !laws.DS[n]);
  const word = ns.length ? 'BEAT-LAW' : 'NOT-THE-LAW';
  out.line('word', { word, n: ns });
  if (kpMax) out.madds += m4aMadds(N, kpMax, nV, nshuf);
  return { word, ns, axes };
}
function cmdM4a(o) {
  const out = new Out('m4a', reqStr(o, 'label'), reqStr(o, 'out'));
  const s = reqInt(o, 'stage', 0, 12), seed = reqSeed(o, 'shuffle-seed'), nshuf = optInt(o, 'nshuf', 200, 1);
  const sets = [['V6D', 'v6d'], ['DS', 'ds']].map(([name, f]) => { const x = loadSet(reqStr(o, f), s, out); return { name, S: x.S, N: x.N }; });
  const ctx = readCtx(reqStr(o, 'ctx'), out);
  for (const X of sets) if (X.N !== ctx.N) die(`${X.name}: the stage file and the context file disagree on N`);
  sets[0].chart = readChart(reqStr(o, 'chart-v6d'), out); sets[1].chart = readChart(reqStr(o, 'chart-ds'), out);
  sets[0].Sigma = readSpread(reqStr(o, 'spread-v6d'), out).Sigma; sets[1].Sigma = readSpread(reqStr(o, 'spread-ds'), out).Sigma;
  const r = m4aCore(sets, ctx, seed, nshuf, out);
  for (const sn of ['V6D', 'DS']) if (r.axes[sn]) writeChart(`${out.prefix}_${sn}_axes.chart`, r.axes[sn].Q, r.axes[sn].k, r.axes[sn].mu);
  out.finish();
}

// ===================================================================== match (3.7)
function chartName(p) { let b = path.basename(p); if (b.endsWith('.chart')) b = b.slice(0, -6); const i = b.lastIndexOf('_'); return i >= 0 ? b.slice(i + 1) : b; }
function cmdMatch(o) {
  const out = new Out('match', reqStr(o, 'label'), reqStr(o, 'out'));
  const s = reqInt(o, 'stage', 0, 12);
  const seed = reqSeed(o, 'seed');
  const { S, N } = loadSet(reqStr(o, 'set'), s, out);
  const chp = reqStr(o, 'chart');
  const ch = readChart(chp, out);
  const k = ch.k;
  const name = o.name !== undefined ? o.name : chartName(chp);
  const st = stageStats(S, N);
  const J = JACOBI(st.Sigma, D);
  const share = TPROJ(ch.Q, st.Sigma, k) / st.trS;
  if (J.refused) { out.refuse('jacobi'); out.line('match', { stage: s, name, k, st: R(share), al: null, she: null, share: null }); out.finish(); return; }
  const ord = eigOrder(J.val, true);
  const lam = ord.map((i) => J.val[i]);
  const u = ord.map((i) => eigVec(J, i));
  if (!(lam[0] > 0)) { out.refuse('spread'); out.line('match', { stage: s, name, k, st: R(share), al: null, she: null, share: null }); out.finish(); return; }
  const l = new Float64Array(D);
  for (let a = 0; a < D; a++) { const lf = Math.max(lam[a], lam[0] * (C_U * C_U)); l[a] = 0.5 * Math.log(lf / lam[0]); }
  let Lsum = +0.0; for (let a = 0; a < D; a++) Lsum = Lsum + lam[a];
  const gs = new GS(seed);
  const als = [], shes = [], shares = [];
  for (let r = 0; r < 200; r++) {
    const G = new Float64Array(k * D);
    for (let i = 0; i < k * D; i++) G[i] = gs.next();
    const sheOf = (al) => {
      const Ge = new Float64Array(k * D);
      for (let i = 0; i < k; i++) for (let a = 0; a < D; a++) { const ex = Math.exp(al * l[a]); Ge[i * D + a] = G[i * D + a] * ex; }
      const Qe = MGS(Ge, k, D);
      if (!Qe) return { Qe: null, she: NaN };
      let s2 = +0.0;
      for (let i = 0; i < k; i++) for (let a = 0; a < D; a++) s2 = s2 + lam[a] * (Qe[i * D + a] * Qe[i * D + a]);
      return { Qe, she: s2 / Lsum };
    };
    let al;
    let lo = 0, hi = 64;
    if (sheOf(lo).she >= share) al = lo;
    else if (sheOf(hi).she <= share) al = hi;
    else {
      for (let it = 0; it < 40; it++) { const mid = 0.5 * (lo + hi); if (sheOf(mid).she < share) lo = mid; else hi = mid; }
      al = hi;
    }
    const fin = sheOf(al);
    if (!fin.Qe) { out.refuse('gs'); als.push(al); shes.push(null); shares.push(null); continue; }
    const Rr = new Float64Array(k * D);
    for (let i = 0; i < k; i++) for (let b = 0; b < D; b++) { let s3 = +0.0; for (let a = 0; a < D; a++) s3 = s3 + fin.Qe[i * D + a] * u[a][b]; Rr[i * D + b] = s3; }
    writeChart(`${out.prefix}_${r}.chart`, Rr, k, st.mu);
    als.push(al); shes.push(fin.she); shares.push(TPROJ(Rr, st.Sigma, k) / st.trS);
  }
  out.line('match', { stage: s, name, k, st: R(share), al: RL(als), she: RL(shes), share: RL(shares) });
  out.madds = 200 * (42 * (2 * k * k * D + 3 * k * D) + 2 * k * D * D + k * D);
  out.finish();
}

// ===================================================================== M2 (7.4)
function readJsonl(p, out) {
  const buf = new Uint8Array(readBytes(p));
  out.inputs.set(p, sha256Buf(buf));
  const res = [];
  for (const l of Buffer.from(buf).toString('utf8').split('\n')) if (l.trim().length) { try { res.push(JSON.parse(l)); } catch (e) { die(`${p}: a line is not JSON`); } }
  return res;
}
function realOf(r) { return r === null || r === undefined ? null : fromHex(r.x); }
function stem(p) { const b = path.basename(p); return b.endsWith('.chart') ? b.slice(0, -6) : b; }
function cmdM2(o) {
  const out = new Out('m2', reqStr(o, 'label'), reqStr(o, 'out'));
  const rp = reqStr(o, 'remove'), lines = readJsonl(rp, out).filter((l) => l.cmd === 'remove');
  const base = lines.find((l) => l.kind === 'base');
  if (!base || !base.bits) die(`${rp}: no base line`);
  const byName = new Map();
  for (const l of lines) if (l.kind === 'chart') { if (byName.has(l.name)) die(`${rp}: two lines for ${l.name}`); byName.set(l.name, l); }
  const take = (p) => {
    const ch = readChart(p, out), l = byName.get(stem(p));
    if (!l) die(`${rp}: no line for ${stem(p)}`);
    if (l.sha256 !== out.inputs.get(p)) die(`${rp}: the sha256 of ${stem(p)} is not the file's`);
    if (l.k !== ch.k) die(`${rp}: the k of ${stem(p)} is not the file's`);
    return { ch, bits: realOf(l.bits), rise: realOf(l.rise) };
  };
  const chp = reqStr(o, 'chart'), c = take(chp), mp = reqStr(o, 'matched'), ms = [];
  for (let r = 0; r < 200; r++) ms.push(take(`${mp}_${r}.chart`));
  const sp = readSpread(reqStr(o, 'spread'), out);
  let trS = +0.0; for (let a = 0; a < D; a++) trS = trS + sp.Sigma[a * D + a];
  const share = (ch) => TPROJ(ch.Q, sp.Sigma, ch.k) / trS;
  const rises = ms.map((m) => m.rise);
  let rmax = rises[0]; for (const v of rises) if (v > rmax) rmax = v;
  out.line('m2', { stage: o.stage !== undefined ? reqInt(o, 'stage', 0, 12) : null, name: o.name !== undefined ? o.name : chartName(chp), k: c.ch.k, share: R(share(c.ch)),
    bits_base: R(realOf(base.bits)), bits: R(c.bits), rise: R(c.rise), rises: RL(rises), shares: RL(ms.map((m) => share(m.ch))), rmax: R(rmax), word: c.rise > rmax ? 'CARRIED' : 'NOT-CARRIED' });
  out.finish();
}

// ===================================================================== M3 (7.5)
function cmdM3(o) {
  const out = new Out('m3', reqStr(o, 'label'), reqStr(o, 'out'));
  const closed = [], m2s = new Map();
  for (const p of reqStr(o, 'm1').split(',')) for (const d of readJsonl(p, out)) if (d.kind === 'm1' && d.word === 'CLOSED') closed.push(`${d.stage}/${d.name}`);
  for (const p of reqStr(o, 'm2').split(',')) for (const d of readJsonl(p, out)) if (d.kind === 'm2') m2s.set(`${d.stage}/${d.name}`, d);
  closed.sort();
  const Cstar = closed.filter((c) => m2s.has(c) && m2s.get(c).word === 'CARRIED');
  const none = { blo: null, bhi: null, ratio: null, empty: null };
  if (closed.some((c) => !m2s.has(c))) out.line('m3', { Cstar, ...none, word: 'UNRESOLVED', cause: 'no-m2' });
  else if (Cstar.length === 0) out.line('m3', { Cstar, ...none, word: 'NONE', cause: null });
  else {
    let bhi = null, blo = null;
    for (const c of Cstar) { const r = realOf(m2s.get(c).rise); if (bhi === null || r < bhi) bhi = r; }
    for (const c of closed) { const r = realOf(Cstar.includes(c) ? m2s.get(c).rmax : m2s.get(c).rise); if (blo === null || r > blo) blo = r; }
    const empty = bhi <= blo;
    const ratio = empty ? null : blo > 0 ? bhi / blo : Infinity;
    out.line('m3', { Cstar, blo: R(blo), bhi: R(bhi), ratio: R(ratio), empty, word: !empty && ratio >= 3 ? 'TIER' : 'LEVEL-RELATIVE', cause: null });
  }
  out.finish();
}

// ===================================================================== M5 (7.7)
function cmdM5(o) {
  const out = new Out('m5', reqStr(o, 'label'), reqStr(o, 'out'));
  const ch = readChart(reqStr(o, 'chart'), out);
  const W1 = readChart(reqStr(o, 'w1'), out);
  if (W1.k < 2) die('--w1 needs a chart of 2 rows');
  const name = reqStr(o, 'name');
  const s = reqInt(o, 'stage', 0, 12);
  let acc = +0.0;
  for (let i = 0; i < ch.k; i++) for (let r = 0; r < 2; r++) {
    let pr = +0.0; for (let a = 0; a < D; a++) pr = pr + ch.Q[i * D + a] * W1.Q[r * D + a];
    acc = acc + pr * pr;
  }
  const ov = acc / 2;
  out.line('m5', { stage: s, name, ov: R(ov), word: (name === 'S2' && s >= 1 && s <= 9) ? 'RING' : 'OTHER' });
  out.finish();
}

// ===================================================================== T6 (8.4, appendix A)
function gammaN(j) { return (j * C_U) / (1 - (j * C_U)); }
// A.5 for a least-squares fit with normal matrix NN (m x m) and solution Th (m x nout)
function boundSetup(NN, m, Th, nout, sig, np, rvec) {
  const J = JACOBI(NN, m);
  if (J.refused) return { red: 'jacobi' };
  let lambda = J.val[0]; for (let i = 1; i < m; i++) if (J.val[i] < lambda) lambda = J.val[i];
  if (!(lambda > 0)) return { red: 'conditioning' };
  const NL = Float64Array.from(NN);
  for (let i = 0; i < m; i++) NL[i * m + i] = NL[i * m + i] + lambda;
  const c2 = CHOL(NL, m), c1 = CHOL(NN, m);
  if (c1.refused || c2.refused) return { red: 'cholesky' };
  let sl = +0.0; for (let j = 0; j < m; j++) sl = sl + Math.log(c2.L[j * m + j]);
  const ld = 2 * sl;
  const sigp = sig * (1 + M20);
  const inner = ((ld / 2) - ((m / 2) * Math.log(lambda))) + Math.log(nout / M20);
  const rad = Math.sqrt((4 * (sigp * sigp)) * inner);
  const I = new Float64Array(m * m); for (let i = 0; i < m; i++) I[i * m + i] = 1;
  const NNi = SOLVE(c1.L, I, m, m);
  const ka = (frob(NN) * frob(NNi)) * (1 + M20);
  const ep = gammaN((np + 400) + (3 * m)) * Math.sqrt(m);
  if (!(ep * ka < 1)) return { red: 'conditioning' };
  const s = new Float64Array(nout);
  for (let i = 0; i < nout; i++) {
    let q = +0.0; for (let p = 0; p < m; p++) q = q + Th[p * nout + i] * Th[p * nout + i];
    s[i] = (((2 * ep) * ka) / (1 - (ep * ka))) * Math.sqrt(q);
  }
  // a, c: lists of [index, coefficient], the index ascending
  const form = (a, c) => { let q = +0.0; for (const [p, ap] of a) for (const [p2, cp] of c) q = q + (ap * NNi[p * m + p2]) * cp; return q; };
  const bound = (a, i) => (Math.sqrt(form(a, a)) * (rad + (Math.sqrt(np) * rvec[i]))) + s[i];
  return { red: null, rad, s, form, bound };
}
function maxOf(a) { let m = a[0]; for (const v of a) if (v > m) m = v; return m; }
function minOf(a) { let m = a[0]; for (const v of a) if (v < m) m = v; return m; }
function centreOverBytes(W, w0, k) {
  const Wc = new Float64Array(256 * k), wc = new Float64Array(256);
  for (let m = 0; m < k; m++) { let s = +0.0; for (let v = 0; v < 256; v++) s = s + W[v * k + m]; const b = s / 256; for (let v = 0; v < 256; v++) Wc[v * k + m] = W[v * k + m] - b; }
  let s = +0.0; for (let v = 0; v < 256; v++) s = s + w0[v]; const b = s / 256; for (let v = 0; v < 256; v++) wc[v] = w0[v] - b;
  return { Wc, wc };
}
function cmdT6(o) {
  const out = new Out('t6', reqStr(o, 'label'), reqStr(o, 'out'));
  const pdir = reqStr(o, 'planted'), ndir = reqStr(o, 'null');
  const X = loadFull(pdir, 0, path.join(pdir, 'windows.ctx'), out);
  const { S, N, L, ctx } = X, Nh = N / 2;
  const PC = readChart(path.join(pdir, 'planted.chart'), out);
  const HC = readChart(path.join(pdir, 'planted.hidden'), out);
  const sb = readBytes(path.join(pdir, 'planted.scale'));
  if (sb.byteLength !== 8) die('planted.scale is one f64');
  out.inputs.set(path.join(pdir, 'planted.scale'), sha256Buf(new Uint8Array(sb)));
  const sh = new Float64Array(sb)[0];
  const PT = readTables(path.join(pdir, 'planted.tables'), out);
  const Y = loadSet(ndir, 0, out);
  const nctx = readCtx(path.join(ndir, 'windows.ctx'), out);
  if (Y.N !== N || nctx.N !== N) die('the planted set and the null set disagree on N');
  const k = PT.k, g = k / 3, taus = tauTable(k);
  if (PC.k !== k || PT.mode !== 0) die('planted.chart and planted.tables disagree');
  const sub = () => new Out('t6', null, '');
  const parts = { tables: null, closed: null, bits: null, turn: null, beat: null }; // the cause of each part's failure, null when it holds
  const done = (x) => { out.absorb(x); out.madds += x.madds; };

  // the fit of T6.1
  const o1 = sub();
  const F = fitCore(X, PC, 'beat', 5, 1, 'copy', o1);
  o1.madds = fitMadds(N, k, F.nVmax); done(o1);
  const tabs = {}; for (const nm of ['E', 'b', 'A', 'W', 'w0', 'c0']) tabs[nm] = { maxratio: null, over: null };
  const note = (nm, err, bnd) => {
    const t = tabs[nm];
    if (t.over === null) { t.maxratio = 0; t.over = 0; }
    const r = err / bnd;
    if (!(r <= t.maxratio)) t.maxratio = r;
    if (err > bnd || Number.isNaN(r)) t.over++;
  };
  // A.3: Xmax, Mn, Dl
  let Xmax = 0;
  for (let p = 0; p < N * 256; p++) { let s = +0.0; for (let a = 0; a < D; a++) s = s + S[p * D + a] * S[p * D + a]; const q = Math.sqrt(s); if (q > Xmax) Xmax = q; }
  const Mn = Math.sqrt(flatDot(PC.mu, PC.mu));
  const Dl = ((M24 * Xmax) * (1 + M20)) + (M40 * (Xmax + Mn));
  const rvec = new Float64Array(k);
  for (let i = 0; i < k; i++) {
    let best = 0;
    for (let j = 0; j < 5; j++) { let s = +0.0; for (let m = 0; m < k; m++) s = s + Math.abs(PT.A[j * k * k + i * k + m]); if (s > best) best = s; }
    rvec[i] = Dl * (1 + best);
  }
  const np = Nh * 255;
  let bitsDiff = null, bitsBound = null;
  if (F.res.refused) { parts.tables = F.res.refused; parts.bits = F.res.refused; }
  else {
    const V = F.T.V, LF = F.f.LF, nc = LF.nc;
    if (!(V.length === ALPHA.length && V.every((v, i) => v === ALPHA[i]))) parts.tables = 'bytes';
    else {
      const B1 = boundSetup(LF.NN, LF.mt, F.f.Th, k, SIGMA, np, rvec);
      if (B1.red) { parts.tables = B1.red; out.refuse(B1.red); }
      else {
        for (let a = 0; a <= nc; a++) {
          const dir = a === nc ? Array.from({ length: nc }, (_, u) => [u, -1]) : [[a, 1]];
          for (let i = 0; i < k; i++) note('E', Math.abs(F.T.E[V[a] * k + i] - PT.E[V[a] * k + i]), B1.bound(dir, i));
        }
        for (let j = 0; j < 5; j++) for (let i = 0; i < k; i++) {
          const base = nc + j * (k + 1);
          note('b', Math.abs(F.T.b[j * k + i] - PT.b[j * k + i]), B1.bound([[base + k, 1]], i));
          for (let m = 0; m < k; m++) note('A', Math.abs(F.T.A[j * k * k + i * k + m] - PT.A[j * k * k + i * k + m]), B1.bound([[base + m, 1]], i));
        }
      }
    }
    // A.4: the read-out centred over the bytes
    const fc = centreOverBytes(F.T.W, F.T.w0, k), pc = centreOverBytes(PT.W, PT.w0, k), k1 = k + 1;
    let Lm = 0; for (let i = 0; i < Nh * 65536; i++) { const a = Math.abs(L[i]); if (a > Lm) Lm = a; }
    const rv = new Float64Array(256);
    for (let v = 0; v < 256; v++) { let s = +0.0; for (let m = 0; m < k; m++) s = s + Math.abs(pc.Wc[v * k + m]); rv[v] = (M23 * Lm) + (Dl * s); }
    const Thc = new Float64Array(k1 * 256);
    for (let v = 0; v < 256; v++) { for (let m = 0; m < k; m++) Thc[m * 256 + v] = fc.Wc[v * k + m]; Thc[k * 256 + v] = fc.wc[v]; }
    const B2 = boundSetup(F.ro.GL, k1, Thc, 256, SIGMAL, Nh * 256, rv);
    const beW = new Float64Array(256 * k), be0 = new Float64Array(256);
    if (B2.red) { parts.tables = parts.tables || B2.red; parts.bits = B2.red; out.refuse(B2.red); }
    else for (let v = 0; v < 256; v++) {
      for (let m = 0; m < k; m++) { beW[v * k + m] = B2.bound([[m, 1]], v); note('W', Math.abs(fc.Wc[v * k + m] - pc.Wc[v * k + m]), beW[v * k + m]); }
      be0[v] = B2.bound([[k, 1]], v); note('w0', Math.abs(fc.wc[v] - pc.wc[v]), be0[v]);
    }
    const bc0 = ((SIGMA * (1 + M20)) * Math.sqrt((2 * Math.log((2 * k) / M20)) / Nh)) + Dl;
    for (let i = 0; i < k; i++) note('c0', Math.abs(F.T.c0[i] - PT.c0[i]), bc0);
    // T6.3: the bits, framed at 1
    let Lg = 0, Sm = +0.0, Sw = +0.0;
    const big = (lg) => { for (let v = 0; v < 256; v++) { const a = Math.abs(lg[v]); if (a > Lg) Lg = a; } };
    const r1 = runProcess(F.T, F.M.C, ctx, N, 1, (w, t, c, lg) => {
      big(lg);
      if (B2.red) return;
      let mx = 0;
      for (let v = 0; v < 256; v++) { let s = +0.0; for (let m = 0; m < k; m++) s = s + beW[v * k + m] * Math.abs(c[m]); const x = be0[v] + s; if (x > mx) mx = x; }
      Sw = Sw + mx;
      if (t === 254) { Sm = Sm + Sw; Sw = +0.0; }
    });
    const r2 = runProcess(PT, F.M.C, ctx, N, 1, (w, t, c, lg) => big(lg));
    if (r1.refusals + r2.refusals) out.refusals.step = (out.refusals.step || 0) + r1.refusals + r2.refusals;
    out.madds += m6Madds(N, k);
    bitsDiff = Math.abs(r1.bp - r2.bp);
    if (!B2.red) { bitsBound = ((2 / C_LN2) * Sm) / (Nh * 255) + M40 * (1 + Lg); if (!(bitsDiff <= bitsBound)) parts.bits = 'bits'; }
  }
  if (parts.tables === null && !Object.values(tabs).every((t) => t.over === 0)) parts.tables = 'tables';

  // T6.2: M1 with the null set in DS's place
  const o2 = sub();
  const cv = chartsCore(X, 0, 'V6D', [12], true, o2), cd = chartsCore({ S: Y.S, N, ctx: nctx }, 0, 'DS', [12], true, o2);
  o2.madds += cv.madds + cd.madds;
  const mapOf = (c) => new Map(c.charts.map((x) => [x.name, x]));
  const s12v = mapOf(cv).get('S12'), s12d = mapOf(cd).get('S12');
  let S12 = 'UNRESOLVED', Dbest = null, Lmin = null;
  if (!s12v || !s12d) parts.closed = 'jacobi';
  else {
    const M = m1Core([{ name: 'V6D', S, N, mu: cv.st.mu, charts: mapOf(cv) }, { name: 'DS', S: Y.S, N, mu: cd.st.mu, charts: mapOf(cd) }], ctx, 0, 0x52534E4348525431n, [12],
      cv.charts.map((c) => c.name), o2, true);
    S12 = M.m1.S12.word; Dbest = M.m1.S12.D_best;
    // A.7: the floor of each random chart
    let XS = +0.0;
    for (let w = Nh; w < N; w++) { let ws = +0.0; for (let t = 0; t < 256; t++) { let s = +0.0; const b = (w * 256 + t) * D; for (let a = 0; a < D; a++) s = s + S[b + a] * S[b + a]; ws = ws + s; } XS = XS + ws; }
    const xL = 20 * C_LN2, rho = M40, kr = 12, sp2 = SIGMAP * SIGMAP, sh2 = sh * sh, su = Math.max(sh2, sp2);
    const sq = (Rr, H, kh) => { const Z = MULNT(Rr, H, kr, D, kh); let s = +0.0; for (let i = 0; i < Z.length; i++) s = s + Z[i] * Z[i]; return s; };
    let below = 0;
    for (const f of M.res.V6D.rnd[12].floors) {
      if (f.numMax === null || f.tz === null) continue;
      const tz = f.tz, hR = sq(f.Q, HC.Q, HC.k), qR = sq(f.Q, PC.Q, k);
      const trCu = sh2 * hR + sp2 * (kr - qR - hR);
      const Vmax = 2 * f.numMax + 2 * (np * trCu + 2 * su * Math.sqrt(kr * np * xL) + 2 * su * xL);
      const Lv = 0.5 * Math.log((Vmax + rho) / rho) + xL;
      const rt = (M23 * Math.sqrt(XS * f.numMax)) / tz;
      const Lr = ((np * trCu - 2 * su * Math.sqrt(kr * np * xL)) - 2 * su * Lv - rho) / tz - rt;
      if (Lmin === null || Lr < Lmin) Lmin = Lr;
      if (f.D.some((d) => d !== null && d < Lr)) below++;
    }
    if (S12 !== 'CLOSED') parts.closed = 'closed'; else if (!(Lmin !== null && Dbest < Lmin)) parts.closed = 'floor';
  }
  done(o2);

  // T6.4: the turn from free15 on planted.chart (A.8)
  let eps = null, Beps = null, nOne = null;
  if (F.res.refused === 'shape') parts.turn = 'shape';
  else {
    const f15 = fitLaw(F.M.MF, F.M.MR, k, 'free15', null);
    if (f15.refused) out.refuse(f15.refused);
    const T = findTurn(f15, k, 5, out);
    nOne = T.n_one;
    if (T.refused) parts.turn = T.refused;
    else {
      let s = +0.0;
      for (let p = 0; p < k; p++) for (let q = 0; q < k; q++) { const e = T.R[p * k + q] - (taus[2][p] === q ? 1 : 0); s = s + e * e; }
      eps = Math.sqrt(s);
      const LF = f15.LF, mt = LF.mt;
      const B3 = boundSetup(LF.NN, mt, f15.Th, k, SIGMA, np, rvec);
      if (B3.red) { parts.turn = B3.red; out.refuse(B3.red); }
      else {
        const rows = [], Bs = [], As = [];
        for (let ph = 0; ph < 3; ph++) {
          const V = f15.Vs[ph], nu = V.length - 1;
          for (let a = 0; a <= nu; a++) {
            rows.push(a === nu ? Array.from({ length: nu }, (_, u) => [LF.off[ph] + u, -1]) : [[LF.off[ph] + a, 1]]);
            for (let i = 0; i < k; i++) { Bs.push(f15.E[ph][V[a] * k + i]); As.push(PT.E[V[a] * k + taus[(3 - ph) % 3][i]]); }
          }
        }
        const nr = rows.length, G = new Float64Array(nr * nr);
        for (let a = 0; a < nr; a++) for (let b = 0; b < nr; b++) G[a * nr + b] = B3.form(rows[a], rows[b]);
        const Jg = JACOBI(G, nr), Jb = JACOBI(MULTN(Bs, Bs, nr, k, k), k), Js = JACOBI(MULTN(As, As, nr, k, k), k);
        if (Jg.refused || Jb.refused || Js.refused) { parts.turn = 'jacobi'; out.refuse('jacobi'); }
        else {
          const nuE = maxOf(Jg.val);
          const dS = Math.sqrt(k * nuE) * (B3.rad + Math.sqrt(np) * maxOf(rvec)) + Math.sqrt(nr * k) * maxOf(B3.s);
          const dX = dS * (Math.sqrt(maxOf(Jb.val)) + Math.sqrt(maxOf(Js.val)));
          Beps = (2 * dX) / (T.sv[k - 1] + minOf(Js.val));
          if (!(eps <= Beps && Beps < 0.75)) parts.turn = 'turn';
        }
      }
    }
  }
  // T6.5: the beat named by M4a
  const o3 = sub();
  let m4a = null, m4aN = null;
  if (!s12d || cv.st === null) parts.beat = 'jacobi';
  else {
    const r = m4aCore([{ name: 'V6D', S, N, chart: PC, Sigma: cv.st.Sigma }, { name: 'DS', S: Y.S, N, chart: s12d, Sigma: cd.st.Sigma }], ctx, 0x52534E5348554631n, 200, o3);
    m4a = r.word; m4aN = r.ns;
    if (!(m4a === 'BEAT-LAW' && m4aN.includes(1))) parts.beat = 'beat';
  }
  done(o3);
  out.madds += Jc(288) + 288 * 288 * 288 + 288 * 288 * 288 / 3 + Jc(96) + Jc(13);
  const cause = Object.values(parts).find((c) => c !== null) || null;
  const fields = {};
  for (const nm of ['E', 'b', 'A', 'W', 'w0', 'c0']) fields[nm] = { maxratio: R(tabs[nm].maxratio), over: tabs[nm].over };
  Object.assign(fields, { S12, D_best: R(Dbest), Lmin: R(Lmin), bits_diff: R(bitsDiff), bits_bound: R(bitsBound), eps: R(eps), Beps: R(Beps), n_one: nOne, m4a, m4a_n: m4aN, word: cause === null ? 'GREEN' : 'RED', cause });
  out.line('t6', fields);
  out.finish();
}

// ===================================================================== part E: fits (E.4)
// a pair source: X, Y state arrays (Float32Array); x at position tx, y at ty; y window jm(j)
function directFit(X, Y, wins, tx, ty, jm, want) {
  const n = wins.length;
  const sx = new Float64Array(D), sy = new Float64Array(D);
  for (const j of wins) { const b = (j * 256 + tx) * D; for (let c = 0; c < D; c++) sx[c] = sx[c] + X[b + c]; }
  for (const j of wins) { const b = (j * 256 + ty) * D; for (let c = 0; c < D; c++) sy[c] = sy[c] + Y[b + c]; }
  const a = new Float64Array(D), bb = new Float64Array(D);
  for (let c = 0; c < D; c++) { a[c] = sx[c] / n; bb[c] = sy[c] / n; }
  return directFitMeans(X, Y, wins, tx, ty, jm, want, a, bb, sx, sy);
}
function directFitMeans(X, Y, wins, tx, ty, jm, want, a, bb, sx, sy) {
  const P = new Float64Array(D * D), Qm = want.Q ? new Float64Array(D * D) : null, V = want.V ? new Float64Array(D) : null;
  const xc = new Float64Array(D), yc = new Float64Array(D);
  for (const j of wins) {
    const bx = (j * 256 + tx) * D, by = ((jm ? jm(j) : j) * 256 + ty) * D;
    for (let c = 0; c < D; c++) { xc[c] = X[bx + c] - a[c]; yc[c] = Y[by + c] - bb[c]; }
    for (let r = 0; r < D; r++) { const y = yc[r], rb = r * D; for (let c = 0; c < D; c++) P[rb + c] = P[rb + c] + y * xc[c]; }
    if (Qm) for (let r = 0; r < D; r++) { const x = xc[r], rb = r * D; for (let c = 0; c < D; c++) Qm[rb + c] = Qm[rb + c] + x * xc[c]; }
    if (V) for (let r = 0; r < D; r++) V[r] = V[r] + yc[r] * yc[r];
  }
  return { P, Q: Qm, V, a, b: bb, sx, sy, n: wins.length };
}
function range(a, b) { const r = []; for (let i = a; i < b; i++) r.push(i); return r; }
// the full fit at one position from the 16 group fits (E.4.2)
function fullFromGroups(G, N) {
  const ng = N / 16;
  const sx = new Float64Array(D), sy = new Float64Array(D);
  for (let g = 0; g < 16; g++) for (let c = 0; c < D; c++) { sx[c] = sx[c] + G[g].sx[c]; sy[c] = sy[c] + G[g].sy[c]; }
  const a = new Float64Array(D), b = new Float64Array(D);
  for (let c = 0; c < D; c++) { a[c] = sx[c] / N; b[c] = sy[c] / N; }
  const P = new Float64Array(D * D), Qm = G[0].Q ? new Float64Array(D * D) : null, V = G[0].V ? new Float64Array(D) : null;
  for (let g = 0; g < 16; g++) {
    const Gg = G[g];
    for (let r = 0; r < D; r++) {
      const d = Gg.b[r] - b[r];
      for (let c = 0; c < D; c++) { const e = Gg.a[c] - a[c]; const p = d * e; const p2 = ng * p; const term = Gg.P[r * D + c] + p2; P[r * D + c] = P[r * D + c] + term; }
    }
    if (Qm) for (let r = 0; r < D; r++) {
      const d = Gg.a[r] - a[r];
      for (let c = 0; c < D; c++) { const e = Gg.a[c] - a[c]; const p = d * e; const p2 = ng * p; const term = Gg.Q[r * D + c] + p2; Qm[r * D + c] = Qm[r * D + c] + term; }
    }
    if (V) for (let r = 0; r < D; r++) { const d = Gg.b[r] - b[r]; const p = d * d; const p2 = ng * p; const term = Gg.V[r] + p2; V[r] = V[r] + term; }
  }
  return { P, Q: Qm, V, a, b, sx, sy, n: N };
}
function addInto(A, B) { for (let i = 0; i < A.length; i++) A[i] = A[i] + B[i]; }

// ===================================================================== part E: schedules and carriers (E.3, E.4.4)
function readSchedule(p, out) {
  const ab = readBytes(p);
  out.inputs.set(p, sha256Buf(new Uint8Array(ab)));
  const buf = Buffer.from(ab);
  const steps = [];
  let off = 0;
  while (off < buf.length) {
    if (off + 8 > buf.length) die(`${p}: a step is cut short`);
    const kind = buf.readUInt32LE(off), zero = buf.readUInt32LE(off + 4);
    off += 8;
    if (zero !== 0) die(`${p}: a step's second u32 is not 0`);
    const G = new Float64Array(D * D);
    if (kind === 0) {
      if (off + 64 * 9 * 8 > buf.length) die(`${p}: a step is cut short`);
      for (let b = 0; b < 64; b++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { G[(3 * b + r) * D + 3 * b + c] = buf.readDoubleLE(off); off += 8; }
    } else if (kind === 1) {
      if (off + D * D * 8 > buf.length) die(`${p}: a step is cut short`);
      for (let i = 0; i < D * D; i++) { G[i] = buf.readDoubleLE(off); off += 8; }
    } else die(`${p}: step kind ${kind} is not 0 or 1`);
    steps.push(G);
  }
  return steps;
}
function stateRms(X, N) {
  const mu = new Float64Array(256 * D);
  for (let t = 1; t <= 255; t++) for (let c = 0; c < D; c++) { let s = +0.0; for (let j = 0; j < N; j++) s = s + X[(j * 256 + t) * D + c]; mu[t * D + c] = s / N; }
  let SS = +0.0;
  const SSc = new Float64Array(D);
  for (let t = 1; t <= 255; t++) for (let j = 0; j < N; j++) for (let c = 0; c < D; c++) { const e = X[(j * 256 + t) * D + c] - mu[t * D + c]; SS = SS + e * e; }
  for (let c = 0; c < D; c++) { let s = +0.0; for (let t = 1; t <= 255; t++) for (let j = 0; j < N; j++) { const e = X[(j * 256 + t) * D + c] - mu[t * D + c]; s = s + e * e; } SSc[c] = s; }
  const r = Math.sqrt(SS / (255 * N * 192));
  const sg = new Float64Array(D);
  for (let c = 0; c < D; c++) sg[c] = Math.sqrt(SSc[c] / (255 * N));
  return { r, sg };
}
function carrierSetup(X, N, o, out, tmax) {
  const steps = readSchedule(reqStr(o, 'carrier'), out);
  if (steps.length < tmax) die(`the schedule file has ${steps.length} steps, the read needs ${tmax}`);
  const vseed = reqSeed(o, 'vseed');
  const amps = reqStr(o, 'amps').split(',').map((h) => fromHex(h));
  const shape = !!o.shape;
  const { r, sg } = stateRms(X, N);
  const gs = new GS(vseed);
  const v0 = new Float64Array(N * D);
  for (let i = 0; i < N * D; i++) v0[i] = gs.next();
  const B = [];
  let Bt = new Float64Array(D * D); for (let i = 0; i < D; i++) Bt[i * D + i] = 1;
  B.push(Bt);
  for (let s = 0; s < tmax; s++) { Bt = MUL(steps[s], Bt, D, D, D); B.push(Bt); }
  let Bs = B;
  if (shape) {
    const ord = eigOrder(sg, true);
    const E = new Float64Array(D * D);
    for (let b = 0; b < 64; b++) {
      const g0 = sg[ord[3 * b]], g1 = sg[ord[3 * b + 1]], g2 = sg[ord[3 * b + 2]];
      const sb = Math.sqrt(((g0 * g0 + g1 * g1) + g2 * g2) / 3);
      for (let i = 0; i < 3; i++) E[ord[3 * b + i] * D + 3 * b + i] = sb;
    }
    Bs = B.map((m) => MUL(E, m, D, D, D));
  }
  return { name: path.basename(reqStr(o, 'carrier')), amps, shape, r, v0, B: Bs };
}
// carrier sums for a quarter: w_j, S0, and Y_s on demand
function carrierQuarter(X, car, wins) {
  const nq = wins.length;
  const vbar = new Float64Array(D);
  for (let c = 0; c < D; c++) { let s = +0.0; for (const j of wins) s = s + car.v0[j * D + c]; vbar[c] = s / nq; }
  const W = new Float64Array(nq * D);
  wins.forEach((j, idx) => { for (let c = 0; c < D; c++) W[idx * D + c] = car.v0[j * D + c] - vbar[c]; });
  const S0 = new Float64Array(D * D);
  for (let idx = 0; idx < nq; idx++) for (let c = 0; c < D; c++) { const wc = W[idx * D + c]; for (let d = 0; d < D; d++) S0[c * D + d] = S0[c * D + d] + wc * W[idx * D + d]; }
  const Ycache = new Map();
  const Y = (s) => {
    if (Ycache.has(s)) return Ycache.get(s);
    const mean = new Float64Array(D);
    for (let c = 0; c < D; c++) { let t = +0.0; for (const j of wins) t = t + X[(j * 256 + s) * D + c]; mean[c] = t / nq; }
    const Ys = new Float64Array(D * D), xc = new Float64Array(D);
    wins.forEach((j, idx) => {
      for (let i = 0; i < D; i++) xc[i] = X[(j * 256 + s) * D + i] - mean[i];
      for (let i = 0; i < D; i++) { const xi = xc[i]; for (let c = 0; c < D; c++) Ys[i * D + c] = Ys[i * D + c] + xi * W[idx * D + c]; }
    });
    Ycache.set(s, Ys);
    return Ys;
  };
  return { S0, Y };
}
function carrierM(M, car, cq, t, l, amp) {
  const Bt = car.B[t], Btl = car.B[t + l];
  const P1 = MULNT(cq.Y(t + l), Bt, D, D, D);
  const P2 = MULNT(Btl, cq.Y(t), D, D, D);
  const T3 = MUL(Btl, cq.S0, D, D, D);
  const P3 = MULNT(T3, Bt, D, D, D);
  const c1 = car.shape ? amp : amp * car.r;
  const c2 = c1 * c1;
  const Mp = new Float64Array(D * D);
  for (let i = 0; i < D * D; i++) { const s = P1[i] + P2[i]; const u = c1 * s; const w = c2 * P3[i]; Mp[i] = (M[i] + u) + w; }
  return Mp;
}

// ===================================================================== part E: a key and its quantities (E.5, E.6)
const keyStats = { count: 0, refused: {}, detneg: 0, inv: {} };
function makeKey(M, name) {
  const P = POLAR(M);
  keyStats.count++;
  if (P.inversions) keyStats.inv[P.inversions] = (keyStats.inv[P.inversions] || 0) + 1;
  if (P.refused) { keyStats.refused[P.refused] = (keyStats.refused[P.refused] || 0) + 1; return { P, K: null, theta: null }; }
  if (P.det === -1) keyStats.detneg++;
  let theta;
  try { theta = eigenphases(P.K); } catch (e) { die(`key ${name}: ${e.message}`); }
  return { P, K: P.K, theta };
}
function mDist(A, B) { return 1 - flatDot(A, B) / 192; }
function dDist(ta, tb) { let s = +0.0; for (let i = 0; i < D; i++) { const e = ta[i] - tb[i]; s = s + e * e; } return s / 192; }
function pooledQuantities(key, Sigma, Vb, pmax) {
  const K = key.K;
  const ta = trace(Sigma, D);
  let tb = +0.0; for (let i = 0; i < D; i++) tb = tb + Vb[i];
  const scale = Math.sqrt(tb) / Math.sqrt(ta);
  const tr = [], wt = [], def = [], defw = [], z = [], sc = [];
  let Pw = K;
  for (let p = 1; p <= pmax; p++) {
    if (p > 1) Pw = MUL(Pw, K, D, D, D);
    const trp = trace(Pw, D);
    let ws = +0.0;
    for (let i = 0; i < D; i++) for (let k = 0; k < D; k++) ws = ws + Pw[i * D + k] * Sigma[k * D + i];
    const wtp = ws / ta;
    const eta = p % 2 === 0 ? 1 : 0;
    tr.push(trp); wt.push(wtp); def.push(192 - trp); defw.push(192 * (1 - wtp)); z.push((trp - eta) / Math.sqrt(p));
    let s = +0.0; for (let i = 0; i < D; i++) s = s + Math.cos(p * key.theta[i]); sc.push(s);
  }
  return { scale, ta, tr, wt, def, defw, z, sc };
}
function eKeyLine(out, kind, ids, key, extra) {
  const o = Object.assign({}, ids, keyFields(key.P, key.theta));
  if (kind !== 'position' && kind !== 'twin' && !extra) for (const f of ['scale', 'ta', 'tr', 'wt', 'def', 'defw', 'z', 'sc']) o[f] = null;
  else if (extra) {
    o.scale = R(extra.scale); o.ta = R(extra.ta); o.tr = RL(extra.tr); o.wt = RL(extra.wt); o.def = RL(extra.def);
    o.defw = RL(extra.defw); o.z = RL(extra.z); o.sc = RL(extra.sc);
  }
  out.line(kind, o);
}
function writeKeyFile(o, out, kind, a, b, car, amp, K) {
  if (!o.keys || !K) return;
  let nm = `${out.label}_${kind}_${a}_${b}`;
  if (car) nm += `_${car}_${toHex(amp)}`;
  queueFile(path.join(o.keys, nm + '.f64'), bufOf(K));
}
function eFinish(out) {
  const refused = {};
  for (const k of Object.keys(keyStats.refused).sort()) refused[k] = keyStats.refused[k];
  const inv = {};
  for (const k of Object.keys(keyStats.inv).sort((a, b) => ('inv' + a < 'inv' + b ? -1 : 1))) inv['inv' + k] = keyStats.inv[k];
  out.finish({ keys: keyStats.count, keys_refused: refused, det_neg: keyStats.detneg, inversions: inv });
}

// ===================================================================== part E: position statistics (E.7)
function DT(y, Wd) {
  const n = y.length;
  if (!Wd) return { dt: Float64Array.from(y), mi: null };
  if (n < Wd) return null;
  const dt = new Float64Array(n), mi = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const s0 = Math.min(Math.max(i - (Wd - 1) / 2, 0), n - Wd);
    mi[i] = median(y.slice(s0, s0 + Wd));
    dt[i] = y[i] - mi[i];
  }
  return { dt, mi };
}
function anyNull(a) { for (const v of a) if (v === null) return true; return false; }
function positionStats(keyAt, tlo, prm) {
  // keyAt(t, q) -> key object or null (refused)
  const res = {};
  const mC = new Map();
  const mm = (t1, q1, t2, q2) => {
    const A = keyAt(t1, q1), B = keyAt(t2, q2);
    if (!A || !A.K || !B || !B.K) return null;
    const key = `${t1},${q1},${t2},${q2}`;
    if (mC.has(key)) return mC.get(key);
    const v = mDist(A.K, B.K); mC.set(key, v); return v;
  };
  const dd = (t1, q1, t2, q2) => {
    const A = keyAt(t1, q1), B = keyAt(t2, q2);
    if (!A || !A.K || !B || !B.K) return null;
    return dDist(A.theta, B.theta);
  };
  const delta = {}, eps = {};
  for (let t = tlo; t <= 254; t++) {
    const dl = [], el = [];
    for (let p = 0; p <= 33 && t + p <= 254; p++) {
      let accd = null, acce = null, okd = true, oke = true;
      const termsd = [], termse = [];
      for (let q = 0; q < 4; q++) {
        const a = mm(t, q, t + p, (q + 2) % 4), b = mm(t, q, t, (q + 1) % 4), c = mm(t + p, q, t + p, (q + 1) % 4);
        if (a === null || b === null || c === null) okd = false; else termsd.push(a - (b + c) / 2);
        const a2 = dd(t, q, t + p, (q + 2) % 4), b2 = dd(t, q, t, (q + 1) % 4), c2 = dd(t + p, q, t + p, (q + 1) % 4);
        if (a2 === null || b2 === null || c2 === null) oke = false; else termse.push(a2 - (b2 + c2) / 2);
      }
      if (okd) accd = (((termsd[0] + termsd[1]) + termsd[2]) + termsd[3]) / 4;
      if (oke) acce = (((termse[0] + termse[1]) + termse[2]) + termse[3]) / 4;
      dl.push(accd); el.push(acce);
    }
    delta[t] = dl; eps[t] = el;
  }
  const ts = range(tlo, 255);
  res.t = ts;
  res.delta = ts.map((t) => delta[t]);
  res.eps = ts.map((t) => eps[t]);
  const nu = ts.map((t) => delta[t][0]), nue = ts.map((t) => eps[t][0]);
  const unit = (arr) => (anyNull(arr) ? null : (C_MAD * median(arr.map((v) => Math.abs(v)))) / Math.sqrt(2));
  const s_m = unit(nu), s_d = unit(nue);
  res.s_m = s_m; res.s_d = s_d;
  const dget = (t, p) => (delta[t] && p < delta[t].length ? delta[t][p] : undefined);
  if (prm.Zu !== undefined) {
    const np = [], nun = [], ndip = [], nrep = [], Sp = [];
    for (let p = 1; p <= 32; p++) {
      let cu = 0, cd = 0, cr = 0, bad = false;
      for (let t = tlo; t <= 254 - p; t++) {
        const dp = dget(t, p);
        if (dp === null || s_m === null) { bad = true; continue; }
        const unequal = dp > prm.Zu * s_m;
        let dip = false;
        if (t <= 253 - p) {
          const d0 = dget(t, p - 1), d1 = dget(t, p + 1);
          if (d0 === null || d1 === null) bad = true;
          else dip = ((d0 - dp) > prm.Zd * s_m) && ((d1 - dp) > prm.Zd * s_m);
        }
        if (unequal) cu++;
        if (dip) cd++;
        if (!unequal || dip) cr++;
      }
      const n = 255 - p - tlo;
      np.push(n);
      if (bad || n <= 0) { nun.push(bad ? null : cu); ndip.push(bad ? null : cd); nrep.push(bad ? null : cr); Sp.push(null); }
      else { nun.push(cu); ndip.push(cd); nrep.push(cr); Sp.push(cr / n); }
    }
    res.shares = { n_p: np, n_unequal: nun, n_dip: ndip, n_repeat: nrep, S: Sp };
  }
  const egt = (t, p) => (eps[t] && p < eps[t].length ? eps[t][p] : null);
  if (prm.vshifts) {
    const c = prm.cmp, F = prm.F;
    const b = [];
    for (let t = tlo; t <= 254 - 2 * c; t++) { const x = egt(t, 2 * c), y = egt(t, c); b.push(x === null || y === null ? null : x - y); }
    const sp = { E: null, Er: null, medB: null, sb: null, cb: null, kurt: null, V: [], vmax: [], L: [], medA: [], Lse: [] };
    const bD = anyNull(b) || b.length === 0 ? null : DT(b, prm.dwin);
    if (bD) {
      const bb = bD.dt;
      let E = 0; for (const v of bb) if (Math.abs(v) > E) E = Math.abs(v);
      let Er = 0; for (const v of b) if (Math.abs(v) > Er) Er = Math.abs(v);
      sp.E = E; sp.Er = Er;
      sp.medB = bD.mi ? median(bD.mi) : null;
      const mb = median(b);
      sp.sb = C_MAD * median(b.map((v) => Math.abs(v - mb)));
      const nb = b.length;
      let s0 = +0.0; for (const v of b) s0 = s0 + v; const bm = s0 / nb;
      let vb = +0.0; for (const v of b) vb = vb + (v - bm) * (v - bm);
      let cs = +0.0;
      for (let l = 1; l <= 30; l++) {
        let s = +0.0;
        for (let i = 0; i + l < nb; i++) s = s + (b[i] - bm) * (b[i + l] - bm);
        cs = cs + Math.max(s / vb, 0);
      }
      sp.cb = 1 + 2 * cs;
      let m1 = +0.0; for (const v of bb) m1 = m1 + v; m1 = m1 / nb;
      let m2 = +0.0, m4 = +0.0;
      for (const v of bb) { const e = v - m1; m2 = m2 + e * e; m4 = m4 + ((e * e) * e) * e; }
      m2 = m2 / nb; m4 = m4 / nb;
      sp.kurt = m4 / (m2 * m2) - 3;
    }
    for (const s of prm.vshifts) {
      const a = [];
      for (let t = tlo; t <= 254 - c; t++) { const x = egt(t, s), y = egt(t, c); a.push(x === null || y === null ? null : x - y); }
      const aD = anyNull(a) || a.length === 0 ? null : DT(a, prm.dwin);
      if (!aD) { for (const f of ['V', 'vmax', 'L', 'medA', 'Lse']) sp[f].push(null); continue; }
      let cnt = 0, vmax = -Infinity;
      for (const v of aD.dt) { if (sp.E !== null && v > F * sp.E) cnt++; if (v > vmax) vmax = v; }
      sp.V.push(sp.E === null ? null : cnt); sp.vmax.push(vmax); sp.L.push(median(a)); sp.medA.push(aD.mi ? median(aD.mi) : null);
      sp.Lse.push(sp.sb === null ? null : (Math.sqrt(C_PI / 2) * sp.sb) * Math.sqrt(sp.cb / a.length));
    }
    res.spectra = sp;
  }
  if (prm.gshift) {
    const c = prm.cmp, F = prm.F, Kg = prm.Kg;
    const Gd = (t, k) => {
      let s = +0.0;
      for (let q = 0; q < 4; q++) for (let q2 = 0; q2 < 4; q2++) { if (q2 === q) continue; const v = mm(t, q, t + k, q2); if (v === null) return null; s = s + v; }
      return s / 12;
    };
    const gd = new Map();
    const G = (t, k) => { const key = t * 64 + k; if (!gd.has(key)) gd.set(key, t + k <= 254 ? Gd(t, k) : null); return gd.get(key); };
    let H = 0, bad = false, pairs = 0;
    const omcK = [];
    for (let k = 1; k <= Kg; k++) {
      const s = [];
      for (let t = tlo; t <= 254 - c - k; t++) { const x = G(t + c, k), y = G(t, k); if (x === null || y === null) bad = true; s.push(x === null || y === null ? 0 : x - y); }
      const dtd = s.length ? DT(s, prm.dwin) : { dt: [] };
      if (!dtd) { bad = true; omcK.push([]); continue; }
      omcK.push(dtd.dt);
      for (const v of dtd.dt) { if (Math.abs(v) > H) H = Math.abs(v); pairs++; }
    }
    const sh = { H: bad ? null : H, Vg: [], gmax: [], pairs };
    for (const s of prm.gshift) {
      let cnt = 0, gmax = 0, b2 = bad;
      for (let k = 1; k <= Kg; k++) {
        const arr = [];
        for (let t = tlo; t <= 254 - c - k; t++) { const x = t + s + k <= 254 ? G(t + s, k) : null, y = G(t, k); if (x === null || y === null) b2 = true; arr.push(x === null || y === null ? 0 : x - y); }
        const dtd = arr.length ? DT(arr, prm.dwin) : { dt: [] };
        if (!dtd) { b2 = true; continue; }
        for (const v of dtd.dt) { if (Math.abs(v) > F * H) cnt++; if (Math.abs(v) > gmax) gmax = Math.abs(v); }
      }
      sh.Vg.push(b2 ? null : cnt); sh.gmax.push(b2 ? null : gmax);
    }
    res.shape = sh;
  }
  return res;
}
function statsFields(st) {
  const o = { t: st.t, delta: st.delta.map((l) => RL(l)), eps: st.eps.map((l) => RL(l)), s_m: R(st.s_m), s_d: R(st.s_d) };
  if (st.shares) { o.n_p = st.shares.n_p; o.n_unequal = st.shares.n_unequal; o.n_dip = st.shares.n_dip; o.n_repeat = st.shares.n_repeat; o.S = RL(st.shares.S); }
  if (st.spectra) {
    const s = st.spectra;
    o.E = R(s.E); o.V = s.V; o.vmax = RL(s.vmax); o.Er = R(s.Er); o.L = RL(s.L); o.med_removed_a = RL(s.medA); o.med_removed_b = R(s.medB); o.sb = R(s.sb); o.cb = R(s.cb); o.Lse = RL(s.Lse); o.kurt = R(s.kurt);
  }
  if (st.shape) { o.H = R(st.shape.H); o.Vg = st.shape.Vg; o.gmax = RL(st.shape.gmax); o.pairs = st.shape.pairs; }
  return o;
}
function quarterWins(N, q) { return range(q * N / 4, (q + 1) * N / 4); }
function cmdPosition(o) {
  const out = new Out('position', reqStr(o, 'label'), reqStr(o, 'out'));
  const xp = reqStr(o, 'x');
  const { S: X, N } = readStage(xp, out, 16);
  const tlo = reqInt(o, 'tlo', 0, 254);
  const prm = {};
  if (o.Zu !== undefined) { prm.Zu = reqReal(o, 'Zu'); prm.Zd = reqReal(o, 'Zd'); }
  if (o.vshifts !== undefined || o.gshift !== undefined) { prm.cmp = reqInt(o, 'cmp', 1, 16); prm.F = reqReal(o, 'F'); }
  if (o.vshifts !== undefined) prm.vshifts = intList(o.vshifts, 'vshifts');
  if (o.gshift !== undefined) { prm.gshift = intList(o.gshift, 'gshift'); prm.Kg = reqInt(o, 'Kg', 1, 33); }
  if (o.dwin !== undefined) { prm.dwin = reqInt(o, 'dwin', 1); if (prm.dwin % 2 === 0) die('--dwin must be odd'); }
  const twins = o.twins !== undefined ? intList(o.twins, 'twins') : null;
  if (twins && o.carrier !== undefined) die('--twins with --carrier is an error');
  if (twins) for (const t of twins) if (t < tlo || t > 254) die(`--twins: position ${t} is outside ${tlo}..254`);
  const car = o.carrier !== undefined ? carrierSetup(X, N, o, out, 256) : null;
  const amps = car ? car.amps : [null];
  const qs = [0, 1, 2, 3].map((q) => quarterWins(N, q));
  const cqs = car ? qs.map((w) => carrierQuarter(X, car, w)) : null;
  for (const amp of amps) {
    const keys = {};
    for (let t = tlo; t <= 254; t++) for (let q = 0; q < 4; q++) {
      const f = directFit(X, X, qs[q], t, t + 1, null, {});
      const M = car ? carrierM(f.P, car, cqs[q], t, 1, amp) : f.P;
      const key = makeKey(M, `position t=${t} q=${q}`);
      keys[t * 4 + q] = key;
      const ids = { t, q };
      if (car) { ids.carrier = car.name; ids.amp = R(amp); }
      if (key.P.refused) out.refuse(key.P.refused);
      eKeyLine(out, 'position', ids, key, null);
      writeKeyFile(o, out, 'position', t, q, car ? car.name : null, amp, key.K);
    }
    const keyAt = (t, q) => { const k = keys[t * 4 + q]; return k && k.K ? k : null; };
    const st = positionStats(keyAt, tlo, prm);
    const ids0 = car ? { carrier: car.name, amp: R(amp) } : {};
    const fields = Object.assign({}, ids0, statsFields(st));
    if (twins) {
      const tw = {};
      for (const t of twins) {
        for (let q = 0; q < 4; q++) {
          const Nq = N / 4;
          const jm = (j) => q * Nq + ((j - q * Nq + Nq / 2) % Nq);
          const f = directFit(X, X, qs[q], t, t + 1, jm, {});
          const M = car ? carrierM(f.P, car, cqs[q], t, 1, amp) : f.P;
          const key = makeKey(M, `twin t=${t} q=${q}`);
          tw[t * 4 + q] = key;
          const ids = { t, q };
          if (car) { ids.carrier = car.name; ids.amp = R(amp); }
          eKeyLine(out, 'twin', ids, key, null);
          writeKeyFile(o, out, 'twin', t, q, car ? car.name : null, amp, key.K);
        }
      }
      const mtl = [], mrl = [];
      let bad = false;
      for (const t of twins) for (let q = 0; q < 4; q++) for (let q2 = q + 1; q2 < 4; q2++) {
        const a = tw[t * 4 + q], b = tw[t * 4 + q2], c = keys[t * 4 + q], d = keys[t * 4 + q2];
        if (!a.K || !b.K || !c.K || !d.K) { bad = true; continue; }
        mtl.push(mDist(a.K, b.K)); mrl.push(mDist(c.K, d.K));
      }
      const mt = bad ? null : median(mtl), mr = bad ? null : median(mrl);
      fields.twin_mt = R(mt); fields.twin_mr = R(mr); fields.twin_ratio = R(bad ? null : mt / mr);
    }
    out.line('stats', fields);
    if (o['perm-seed'] !== undefined) {
      const sm = new SM(reqSeed(o, 'perm-seed'));
      const nperm = o.nperm !== undefined ? reqInt(o, 'nperm', 1) : null;
      const count = nperm === null ? 1 : nperm;
      for (let r = 1; r <= count; r++) {
        const a = permute(range(tlo, 255), sm);
        const pk = (t, q) => keyAt(a[t - tlo], q);
        const ps = positionStats(pk, tlo, prm);
        const pf = Object.assign({}, ids0, statsFields(ps));
        pf.perm = nperm === null ? true : r;
        out.line('stats', pf);
      }
    }
  }
  eFinish(out);
}

// ===================================================================== part E: compose (E.8)
function cmdCompose(o) {
  const out = new Out('compose', reqStr(o, 'label'), reqStr(o, 'out'));
  const { S: X, N } = readStage(reqStr(o, 'x'), out, 16);
  const tlo = reqInt(o, 'tlo', 0, 254);
  const L = reqInt(o, 'len', 1, 255);
  const reverse = !!o.reverse;
  if (tlo > 255 - L) die('--tlo and --len leave no position');
  const car = o.carrier !== undefined ? carrierSetup(X, N, o, out, 256) : null;
  if (car && car.amps.length !== 1) die('compose takes one amplitude');
  const amp = car ? car.amps[0] : null;
  const qs = [0, 1, 2, 3].map((q) => quarterWins(N, q));
  const cqs = car ? qs.map((w) => carrierQuarter(X, car, w)) : null;
  const keys = {};
  const keyOf = (t, q) => {
    const id = t * 4 + q;
    if (!keys[id]) {
      const f = directFit(X, X, qs[q], t, t + 1, null, {});
      const M = car ? carrierM(f.P, car, cqs[q], t, 1, amp) : f.P;
      keys[id] = makeKey(M, `position t=${t} q=${q}`);
      if (keys[id].P.refused) out.refuse(keys[id].P.refused);
    }
    return keys[id];
  };
  const em = [[], [], []], bmm = [[], [], []];
  let anyBad = false;
  for (let t = tlo; t <= 255 - L; t++) {
    const Cq = [], Mq = [], epq = [], nM2q = [];
    let bad = false;
    for (let q = 0; q < 4; q++) {
      const order = [];
      if (!reverse) for (let s = 0; s < L; s++) order.push(t + s); else for (let s = L - 1; s >= 0; s--) order.push(t + s);
      let C = null, ep = null;
      for (const tt of order) {
        const k = keyOf(tt, q);
        if (!k.K) { bad = true; break; }
        if (C === null) { C = Float64Array.from(k.K); ep = k.P.e_K; }
        else {
          C = MUL(k.K, C, D, D, D);
          const ek = k.P.e_K;
          ep = (((1 + ek) * ep) + ek) + ((gD * (Math.sqrt(192) + ek)) * (Math.sqrt(192) + ep));
        }
      }
      const f = directFit(X, X, qs[q], t, t + L, null, {});
      const M = car ? carrierM(f.P, car, cqs[q], t, L, amp) : f.P;
      let n2 = +0.0; for (let i = 0; i < D; i++) { let s = +0.0; for (let j = 0; j < D; j++) s = s + M[i * D + j] * M[i * D + j]; n2 = n2 + s; }
      Cq.push(C); Mq.push(M); epq.push(ep); nM2q.push(n2);
    }
    const fields = { t };
    if (bad) {
      anyBad = true;
      fields.refused = 'key';
      for (let m = 0; m < 3; m++) { em[m].push(null); bmm[m].push(null); }
      out.line('stats', fields);
      continue;
    }
    const X_ = (qa, qb) => MULTN(Cq[qa], Mq[qb], D, D, D);
    const asym = (Z) => { const A = new Float64Array(D * D); for (let i = 0; i < D; i++) for (let j = 0; j < D; j++) A[i * D + j] = (Z[i * D + j] - Z[j * D + i]) * 0.5; return A; };
    const matchings = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
    const Xc = new Map();
    const getX = (a, b) => { const k = a * 4 + b; if (!Xc.has(k)) Xc.set(k, X_(a, b)); return Xc.get(k); };
    const alphas = [], betas = [], es = [];
    for (const [[a, b], [c, e]] of matchings) {
      const ors = [[getX(a, b), getX(c, e)], [getX(a, b), getX(e, c)], [getX(b, a), getX(c, e)], [getX(b, a), getX(e, c)]];
      const Aa = ors.map(([f, s]) => flatDot(asym(f), asym(s)));
      const Bb = ors.map(([f, s]) => flatDot(f, s));
      const al = (((Aa[0] + Aa[1]) + Aa[2]) + Aa[3]) / 4;
      const be = (((Bb[0] + Bb[1]) + Bb[2]) + Bb[3]) / 4;
      alphas.push(al); betas.push(be); es.push(al / be);
    }
    for (let m = 0; m < 3; m++) { em[m].push(es[m]); bmm[m].push(betas[m]); }
    const et = ((es[0] + es[1]) + es[2]) / 3;
    const bt = ((betas[0] + betas[1]) + betas[2]) / 3;
    let epsC = epq[0]; for (const v of epq) if (v > epsC) epsC = v;
    let nM2 = nM2q[0]; for (const v of nM2q) if (v > nM2) nM2 = v;
    const eta = epsC + gD * (Math.sqrt(192) + epsC);
    const gS = (36872 * C_U) / (1 - 36872 * C_U);
    const dl = ((((1 + eta) * (1 + eta)) * (1 + gS)) - 1) * nM2;
    let bmin = betas[0]; for (const v of betas) if (v < bmin) bmin = v;
    let emax = Math.abs(es[0]); for (const v of es) if (Math.abs(v) > emax) emax = Math.abs(v);
    const tauE = bmin > dl ? ((dl * (1 + emax)) / (bmin - dl)) + ((4 * C_U) * emax) : Infinity;
    fields.e_m = RL(es); fields.beta_m = RL(betas); fields.e_t = R(et); fields.beta_t = R(bt);
    fields.epsC_t = R(epsC); fields.nM2_t = R(nM2); fields.dl_t = R(dl); fields.bmin_t = R(bmin); fields.tauE_t = R(tauE);
    const dev = [], mpol = [];
    for (let q = 0; q < 4; q++) {
      dev.push(1 - trace(Cq[q], D) / 192);
      const kp = makeKey(Mq[q], `lag-${L} t=${t} q=${q}`);
      if (kp.P.refused) out.refuse(kp.P.refused);
      mpol.push(kp.K ? mDist(Cq[q], kp.K) : null);
    }
    fields.one_minus_tr = RL(dev); fields.m_polar = RL(mpol);
    out.line('stats', fields);
  }
  const unitOf = (ser) => {
    if (anyBad) return { d: null, rho: null, u: null };
    const diffs = [];
    for (const [m, m2] of [[0, 1], [0, 2], [1, 2]]) for (let i = 0; i < ser[0].length; i++) diffs.push(Math.abs(ser[m][i] - ser[m2][i]));
    const dE = (C_MAD * median(diffs)) / Math.sqrt(6);
    let rho = ((corr(ser[0], ser[1]) + corr(ser[0], ser[2])) + corr(ser[1], ser[2])) / 3;
    if (rho < 0) rho = 0;
    if (rho > 0.5) rho = 0.5;
    const n1 = 2 * rho, n2 = 1 + n1, n3 = 1 - rho;
    return { d: dE, rho, u: dE * Math.sqrt(n2 / n3) };
  };
  const ue = unitOf(em), ub = unitOf(bmm);
  out.line('stats', { units: true, dE: R(ue.d), rho: R(ue.rho), uE: R(ue.u), dB: R(ub.d), rhoB: R(ub.rho), uB: R(ub.u) });
  eFinish(out);
}

// ===================================================================== part E: pooled keys (E.9)
function positionSet(tlo, tstep, tend, maxT) { const T = []; for (let t = tlo; t <= tend && t <= maxT; t += tstep) T.push(t); return T; }
// 16 group fits and the full fit pooled over T; src(t) -> {X, Y, tx, ty}
function pooledFits(N, T, src, twin) {
  const groups = range(0, 16).map((g) => range(g * N / 16, (g + 1) * N / 16));
  const res = [];
  const gM = [], gS = [], gV = [];
  for (let g = 0; g < 16; g++) { gM.push(new Float64Array(D * D)); gS.push(new Float64Array(D * D)); gV.push(new Float64Array(D)); }
  const fM = new Float64Array(D * D), fS = new Float64Array(D * D), fV = new Float64Array(D);
  const Ng = N / 16;
  for (const t of T) {
    const s = src(t);
    const G = [];
    for (let g = 0; g < 16; g++) {
      const jm = twin ? (j) => g * Ng + ((j - g * Ng + Ng / 2) % Ng) : null;
      if (!twin) G.push(directFit(s.X, s.Y, groups[g], s.tx, s.ty, null, { Q: true, V: true }));
      else {
        const base = directFit(s.X, s.Y, groups[g], s.tx, s.ty, null, { Q: true, V: false });
        const tw = directFitMeans(s.X, s.Y, groups[g], s.tx, s.ty, jm, { Q: false, V: true }, base.a, base.b, base.sx, base.sy);
        G.push({ P: tw.P, Q: base.Q, V: tw.V, a: base.a, b: base.b, sx: base.sx, sy: base.sy, n: base.n });
      }
    }
    let F;
    if (!twin) F = fullFromGroups(G, N);
    else {
      const sx = new Float64Array(D), sy = new Float64Array(D);
      for (let g = 0; g < 16; g++) for (let c = 0; c < D; c++) { sx[c] = sx[c] + G[g].sx[c]; sy[c] = sy[c] + G[g].sy[c]; }
      const a = new Float64Array(D), b = new Float64Array(D);
      for (let c = 0; c < D; c++) { a[c] = sx[c] / N; b[c] = sy[c] / N; }
      const own = fullFromGroups(G.map((x) => ({ P: x.Q, Q: x.Q, V: null, a: x.a, b: x.a, sx: x.sx, sy: x.sx, n: x.n })), N);
      const tw = directFitMeans(s.X, s.Y, range(0, N), s.tx, s.ty, (j) => (j + N / 2) % N, { Q: false, V: true }, a, b, sx, sy);
      F = { P: tw.P, Q: own.Q, V: tw.V };
    }
    for (let g = 0; g < 16; g++) { addInto(gM[g], G[g].P); addInto(gS[g], G[g].Q); addInto(gV[g], G[g].V); }
    addInto(fM, F.P); addInto(fS, F.Q); addInto(fV, F.V);
  }
  res.push({ fit: 'full', M: fM, Sigma: fS, Vb: fV });
  for (let g = 0; g < 16; g++) res.push({ fit: g, M: gM[g], Sigma: gS[g], Vb: gV[g] });
  return res;
}
function cmdLags(o) {
  const out = new Out('lags', reqStr(o, 'label'), reqStr(o, 'out'));
  const { S: X, N } = readStage(reqStr(o, 'x'), out, 16);
  const tlo = reqInt(o, 'tlo', 0, 254), tstep = reqInt(o, 'tstep', 1), tend = reqInt(o, 'tend', 0, 255), kmax = reqInt(o, 'kmax', 1, 255);
  const twins = !!o.twins;
  const r = {};
  for (let k = 1; k <= kmax; k++) {
    const T = positionSet(tlo, tstep, tend, 255 - k);
    if (T.length === 0) die(`lag ${k}: no position`);
    for (const tw of twins ? [false, true] : [false]) {
      const fits = pooledFits(N, T, (t) => ({ X, Y: X, tx: t, ty: t + k }), tw);
      for (const f of fits) {
        const key = makeKey(f.M, `lag k=${k} fit=${f.fit}`);
        if (key.P.refused) out.refuse(key.P.refused);
        const q = key.K ? pooledQuantities(key, f.Sigma, f.Vb, k === 1 ? 33 : 1) : null;
        eKeyLine(out, tw ? 'pooled-twin' : 'lag', { fit: f.fit, k }, key, q);
        writeKeyFile(o, out, tw ? 'pooled-twin' : 'lag', k, f.fit, null, null, key.K);
        if (!tw) r[`${f.fit}:${k}`] = q ? { r: q.tr[0] / 192, def1: q.def[0], defw1: q.defw[0] } : null;
      }
    }
  }
  const fitsNames = ['full', ...range(0, 16)];
  for (const f of fitsNames) {
    const hl = [], rl = [], d1 = [], dw = [];
    for (let k = 1; k <= kmax; k++) { const v = r[`${f}:${k}`]; rl.push(v ? v.r : null); d1.push(v ? v.def1 : null); dw.push(v ? v.defw1 : null); }
    for (let k = 2; k <= kmax - 1; k++) {
      const a = r[`${f}:${k}`], b = r[`${f}:${k - 1}`], c = r[`${f}:${k + 1}`];
      hl.push(a && b && c ? a.r - Math.max(b.r, c.r) : null);
    }
    out.line('stats', { fit: f, r: RL(rl), def: RL(d1), defw: RL(dw), h: RL(hl) });
  }
  eFinish(out);
}
function cmdBetween(o) {
  const out = new Out('between', reqStr(o, 'label'), reqStr(o, 'out'));
  const files = reqStr(o, 'files').split(',');
  if (files.length < 2) die('--files needs at least two state files');
  const Xs = []; let N = null;
  for (const f of files) { const st = readStage(f, out, 16); if (N !== null && st.N !== N) die('the state files disagree on N'); N = st.N; Xs.push(st.S); }
  const tlo = reqInt(o, 'tlo', 0, 255), tstep = reqInt(o, 'tstep', 1), tend = reqInt(o, 'tend', 0, 255), pmax = reqInt(o, 'pmax', 1);
  const twins = !!o.twins;
  const T = positionSet(tlo, tstep, tend, 255);
  const W = files.length;
  const keys = {};
  for (let w = 1; w <= W - 1; w++) {
    for (const tw of twins ? [false, true] : [false]) {
      const fits = pooledFits(N, T, (t) => ({ X: Xs[w - 1], Y: Xs[w], tx: t, ty: t }), tw);
      for (const f of fits) {
        const key = makeKey(f.M, `between w=${w} fit=${f.fit}`);
        if (key.P.refused) out.refuse(key.P.refused);
        const q = key.K ? pooledQuantities(key, f.Sigma, f.Vb, 33) : null;
        eKeyLine(out, tw ? 'pooled-twin' : 'between', { fit: f.fit, w }, key, q);
        writeKeyFile(o, out, tw ? 'pooled-twin' : 'between', w, f.fit, null, null, key.K);
        if (!tw) keys[`${w}:${f.fit}`] = key.K;
      }
    }
  }
  const lg = (A, B) => {
    const out8 = [];
    for (let g = 0; g < 8; g++) {
      const Ag = keys[`${A}:${g}`], Ag8 = keys[`${A}:${g + 8}`], Bg = keys[`${B}:${g}`], Bg8 = keys[`${B}:${g + 8}`];
      if (!Ag || !Ag8 || !Bg || !Bg8) { out8.push(null); continue; }
      const aAB = (flatDot(Ag, Bg8) + flatDot(Ag8, Bg)) / 384;
      const aAA = flatDot(Ag, Ag8) / 192, aBB = flatDot(Bg, Bg8) / 192;
      const pr = aAA * aBB;
      out8.push(1 - aAB / Math.sqrt(pr));
    }
    return out8;
  };
  const Tst = (v) => (anyNull(v) ? null : meanOf(v) / (sampleSpread(v) / Math.sqrt(8)));
  for (let w = 1; w <= W - 1; w++) {
    const a8 = [];
    for (let g = 0; g < 8; g++) { const A = keys[`${w}:${g}`], B = keys[`${w}:${g + 8}`]; a8.push(A && B ? flatDot(A, B) / 192 : null); }
    out.line('stats', { w, aAA: RL(a8), aAA_mean: R(anyNull(a8) ? null : meanOf(a8)), aAA_sd: R(anyNull(a8) ? null : sampleSpread(a8)) });
  }
  for (let w = 1; w <= W - 1; w++) for (let p = 1; p <= pmax + 1 && w + p <= W - 1; p++) {
    const l = lg(w, w + p);
    const dip = (p2) => {
      if (p > pmax || p2 < 1 || w + p2 > W - 1) return null;
      const a = lg(w, w + p2);
      return Tst(a.map((v, i) => (v === null || l[i] === null ? null : v - l[i])));
    };
    out.line('stats', { w, p, l: RL(l), Tst: R(Tst(l)), Tdip_lo: R(dip(p - 1)), Tdip_hi: R(dip(p + 1)) });
  }
  eFinish(out);
}
function cmdRms(o) {
  const out = new Out('rms', null, reqStr(o, 'out'));
  const { S: X, N } = readStage(reqStr(o, 'x'), out, 16);
  const { r, sg } = stateRms(X, N);
  out.line('rms', { r: R(r), sg: RL(sg) });
  eFinish(out);
}

// ===================================================================== dispatch
const COMMANDS = {
  windows: cmdWindows, charts: cmdCharts, m1: cmdM1, match: cmdMatch, m2: cmdM2, m3: cmdM3, m4a: cmdM4a, fit: cmdFit, m5: cmdM5, m6: cmdM6, synth: cmdSynth, t6: cmdT6,
  position: cmdPosition, compose: cmdCompose, lags: cmdLags, between: cmdBetween, rms: cmdRms,
};
function main() {
  const cmd = process.argv[2];
  if (!cmd || !Object.prototype.hasOwnProperty.call(COMMANDS, cmd)) die(`usage: node fit.mjs <${Object.keys(COMMANDS).join('|')}> ...`);
  checkThreads();
  COMMANDS[cmd](parseArgs(path.basename(process.argv[1]), cmd, process.argv.slice(3), SPEC[cmd]));
}
main();
