// haar.mjs -- Haar draws and moments of part E (SHEET.md E.11), author A. Node 22, built-in modules only.
import fs from 'fs';
import path from 'path';
import process from 'process';

const _dv = new DataView(new ArrayBuffer(8));
function die(msg) { process.stderr.write(String(msg) + '\n'); process.exit(2); }
function fromHex(h) { _dv.setBigUint64(0, BigInt('0x' + h)); return _dv.getFloat64(0); }
function toHex(v) { _dv.setFloat64(0, v); return _dv.getBigUint64(0).toString(16).padStart(16, '0'); }
const C_TWOPI = fromHex('401921fb54442d18');
const TWO_M52 = Math.pow(2, -52);
const D = 192;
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
    const u1 = this.sm.U(), u2 = this.sm.U();
    const lg = Math.log(u1);
    const r = Math.sqrt(-2 * lg);
    const a = C_TWOPI * u2;
    this.v2 = r * Math.sin(a); this.has = true;
    return r * Math.cos(a);
  }
}
function R(v) {
  if (v === null || v === undefined) return null;
  let d; if (Number.isFinite(v)) d = v; else if (Number.isNaN(v)) d = 'NaN'; else d = v > 0 ? 'Infinity' : '-Infinity';
  return { d, x: toHex(v) };
}
function RL(arr) { const d = [], x = []; for (const v of arr) { const r = R(v); d.push(r.d); x.push(r.x); } return { d, x }; }
function MUL(A, B) {
  const C = new Float64Array(D * D);
  for (let i = 0; i < D; i++) for (let k = 0; k < D; k++) { const a = A[i * D + k], bk = k * D, ci = i * D; for (let j = 0; j < D; j++) C[ci + j] = C[ci + j] + a * B[bk + j]; }
  return C;
}
const FLAGS = new Set(['seed', 'ndraw', 'pmax', 'out']);
const shown = [path.basename(process.argv[1])];
function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i], k = a.slice(2);
    if (!a.startsWith('--')) die(`unexpected argument: ${a}`);
    if (!FLAGS.has(k)) die(`haar.mjs takes no flag ${a}`);
    if (o[k] !== undefined) die(`${a} is given twice`);
    if (i + 1 >= argv.length || argv[i + 1] === '') die(`missing value for ${a}`);
    o[k] = argv[++i];
    shown.push(a, k === 'out' ? path.basename(o[k]) : o[k]);
  }
  return o;
}
function req(o, k) { if (o[k] === undefined) die(`missing parameter --${k}`); return o[k]; }
function reqInt(o, k, lo) { const s = req(o, k); if (!/^[0-9]+$/.test(s)) die(`--${k}: not an integer: ${s}`); const v = parseInt(s, 10); if (v < lo) die(`--${k} out of range: ${v}`); return v; }

const o = parseArgs(process.argv.slice(2));
if (process.env.READER_THREADS !== undefined && !/^[1-4]$/.test(process.env.READER_THREADS)) die('READER_THREADS is 1 to 4');
const seedS = req(o, 'seed');
if (!/^[0-9a-fA-F]{16}$/.test(seedS)) die('--seed: a seed is 16 hexadecimal digits');
const ndraw = reqInt(o, 'ndraw', 2), pmax = reqInt(o, 'pmax', 1);
const prefix = req(o, 'out');
const t0 = Date.now();
const gs = new GS(BigInt('0x' + seedS));
const xs = []; for (let p = 0; p < pmax; p++) xs.push(new Float64Array(ndraw));
let negdiag = 0;
const v = new Float64Array(D);
for (let n = 0; n < ndraw; n++) {
  const A = new Float64Array(D * D);
  for (let i = 0; i < D * D; i++) A[i] = gs.next();
  const Rd = new Float64Array(D);
  const refl = [];
  for (let k = 0; k < D - 1; k++) {
    let s = +0.0; for (let i = k; i < D; i++) s = s + A[i * D + k] * A[i * D + k];
    const nrm = Math.sqrt(s);
    const al = A[k * D + k] >= 0 ? -nrm : nrm;
    const vk = new Float64Array(D);
    for (let i = k; i < D; i++) vk[i] = A[i * D + k];
    vk[k] = A[k * D + k] - al;
    let vn = +0.0; for (let i = k; i < D; i++) vn = vn + vk[i] * vk[i];
    if (vn == 0) { Rd[k] = A[k * D + k]; refl.push(null); continue; }
    for (let c = k; c < D; c++) {
      let s2 = +0.0; for (let i = k; i < D; i++) s2 = s2 + vk[i] * A[i * D + c];
      const f = (2 * s2) / vn;
      for (let i = k; i < D; i++) A[i * D + c] = A[i * D + c] - f * vk[i];
    }
    Rd[k] = A[k * D + k];
    refl.push({ v: vk, vn });
  }
  Rd[D - 1] = A[(D - 1) * D + D - 1];
  const Qm = new Float64Array(D * D); for (let i = 0; i < D; i++) Qm[i * D + i] = 1;
  for (let k = D - 2; k >= 0; k--) {
    const r = refl[k];
    if (!r) continue;
    for (let c = 0; c < D; c++) {
      let s2 = +0.0; for (let i = k; i < D; i++) s2 = s2 + r.v[i] * Qm[i * D + c];
      const f = (2 * s2) / r.vn;
      for (let i = k; i < D; i++) Qm[i * D + c] = Qm[i * D + c] - f * r.v[i];
    }
  }
  const Hm = new Float64Array(D * D);
  for (let c = 0; c < D; c++) { const sg = Rd[c] < 0 ? -1 : 1; if (Rd[c] < 0) negdiag++; for (let i = 0; i < D; i++) Hm[i * D + c] = Qm[i * D + c] * sg; }
  let Pw = Hm;
  for (let p = 1; p <= pmax; p++) {
    if (p > 1) Pw = MUL(Pw, Hm);
    let tr = +0.0; for (let i = 0; i < D; i++) tr = tr + Pw[i * D + i];
    xs[p - 1][n] = tr;
  }
}
const lines = [];
for (let p = 1; p <= pmax; p++) {
  const x = xs[p - 1];
  let s = +0.0; for (let n = 0; n < ndraw; n++) s = s + x[n];
  const mean = s / ndraw;
  let q = +0.0; for (let n = 0; n < ndraw; n++) q = q + (x[n] - mean) * (x[n] - mean);
  const vr = q / (ndraw - 1);
  const eta = p % 2 === 0 ? 1 : 0;
  const zm = (mean - eta) / Math.sqrt(p / ndraw);
  const zv = (vr - p) / (p * Math.sqrt(2 / (ndraw - 1)));
  lines.push(JSON.stringify({ cmd: 'haar', label: null, kind: 'haar', p, mean: R(mean), var: R(vr), zm: R(zm), zv: R(zv) }));
}
lines.push(JSON.stringify({ cmd: 'haar', label: null, kind: 'haar', ndraw, pmax, negdiag }));
lines.push(JSON.stringify({ cmd: 'haar', label: null, kind: 'summary', command: shown.join(' '), inputs: [], refusals: {}, madds: 0, keys: 0, keys_refused: {}, det_neg: 0, inversions: {} }));
lines.push(JSON.stringify({ cmd: 'haar', label: null, kind: 'time', seconds: R((Date.now() - t0) / 1000) }));
try { fs.mkdirSync(path.dirname(prefix), { recursive: true }); fs.writeFileSync(prefix + '.jsonl', lines.join('\n') + '\n'); } catch (e) { die(`cannot write: ${e.message}`); }
