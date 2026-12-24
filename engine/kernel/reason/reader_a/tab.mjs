// tab.mjs -- the tables of part E (SHEET.md E.10), author A. Node 22, built-in modules only.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import process from 'process';

const _dv = new DataView(new ArrayBuffer(8));
function die(msg) { process.stderr.write(String(msg) + '\n'); process.exit(2); }
function fromHex(h) {
  if (typeof h !== 'string' || !/^[0-9a-fA-F]{16}$/.test(h)) die(`not 16 hexadecimal digits: ${h}`);
  _dv.setBigUint64(0, BigInt('0x' + h)); return _dv.getFloat64(0);
}
function toHex(v) { _dv.setFloat64(0, v); return _dv.getBigUint64(0).toString(16).padStart(16, '0'); }
const C_TWOPI = fromHex('401921fb54442d18');
const C_PI = fromHex('400921fb54442d18');
const C_LN2 = fromHex('3fe62e42fefa39ef');
const TWO_M52 = Math.pow(2, -52);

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
function permute(a, sm) {
  for (let i = a.length - 1; i >= 1; i--) { const u = sm.next(); const j = Number((u * BigInt(i + 1)) >> 64n); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function median(arr) {
  const x = Float64Array.from(arr).sort(); const n = x.length;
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
function R(v) {
  if (v === null || v === undefined) return null;
  let d; if (Number.isFinite(v)) d = v; else if (Number.isNaN(v)) d = 'NaN'; else d = v > 0 ? 'Infinity' : '-Infinity';
  return { d, x: toHex(v) };
}
function RL(arr) {
  if (arr === null || arr === undefined) return null;
  const d = [], x = [];
  for (const v of arr) { if (v === null) { d.push(null); x.push(null); continue; } const r = R(v); d.push(r.d); x.push(r.x); }
  return { d, x };
}
function sha256Buf(b) { return crypto.createHash('sha256').update(b).digest('hex'); }
let COMMAND_LINE = '';
// every file is held and written only when the command ends without an error; e13: a command of E.13, whose summary counts keys
class Out {
  constructor(cmd, prefix) { this.cmd = cmd; this.prefix = prefix; this.lines = []; this.files = []; this.inputs = new Map(); this.refusals = {}; this.t0 = Date.now(); this.madds = 0; }
  line(kind, fields) { this.lines.push(JSON.stringify(Object.assign({ cmd: this.cmd, label: null, kind }, fields))); }
  refuse(c) { this.refusals[c] = (this.refusals[c] || 0) + 1; }
  finish(e13) {
    const refusals = {}; for (const k of Object.keys(this.refusals).sort()) refusals[k] = this.refusals[k];
    const inputs = []; for (const [p, h] of this.inputs) inputs.push({ file: path.basename(p), sha256: h });
    this.line('summary', Object.assign({ command: COMMAND_LINE, inputs, refusals, madds: this.madds }, e13 ? { keys: 0, keys_refused: {}, det_neg: 0, inversions: {} } : {}));
    this.line('time', { seconds: R((Date.now() - this.t0) / 1000) });
    this.files.push([this.prefix + '.jsonl', this.lines.join('\n') + '\n']);
    try { for (const [p, b] of this.files) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, b); } } catch (e) { die(`cannot write: ${e.message}`); }
  }
}
// p: a file or prefix; s: another value; b: a flag without a value
const SPEC = {
  power: { table: 'p', rows: 's', cols: 's', nsurr: 's', swin: 's', nperm: 's', seed: 's', taper: 'b', scores: 'b', out: 'p' },
  agree: { windows: 'p', out: 'p' },
  make: { kind: 's', cos: 'b', seed: 's', out: 'p' },
};
function parseArgs(script, cmd, argv, spec) {
  const o = {}, shown = [script, cmd];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) die(`unexpected argument: ${a}`);
    const k = a.slice(2);
    if (!Object.prototype.hasOwnProperty.call(spec, k)) die(`${cmd} takes no flag ${a}`);
    if (o[k] !== undefined) die(`${a} is given twice`);
    shown.push(a);
    if (spec[k] === 'b') { o[k] = true; continue; }
    if (i + 1 >= argv.length || argv[i + 1] === '') die(`missing value for ${a}`);
    o[k] = argv[++i];
    shown.push(spec[k] === 'p' ? path.basename(o[k]) : o[k]);
  }
  COMMAND_LINE = shown.join(' ');
  return o;
}
function req(o, k) { if (o[k] === undefined) die(`missing parameter --${k}`); return o[k]; }
function reqInt(o, k, lo) { const s = req(o, k); if (!/^[0-9]+$/.test(s)) die(`--${k}: not an integer: ${s}`); const v = parseInt(s, 10); if (lo !== undefined && v < lo) die(`--${k} out of range: ${v}`); return v; }
function reqSeed(o, k) { const s = req(o, k); if (!/^[0-9a-fA-F]{16}$/.test(s)) die(`--${k}: a seed is 16 hexadecimal digits`); return BigInt('0x' + s); }
function readFile(p, out) {
  let buf;
  try { buf = fs.readFileSync(p); } catch (e) { die(`cannot read ${p}`); }
  out.inputs.set(p, sha256Buf(buf));
  return buf;
}

// ===================================================================== E.10.1 the power of a table
function powerOf(w, Rr, C, En, taper, h2, cosP, sinP) {
  // w: Float64Array R x C (row-major). returns Tp for p = 2..33
  const src = taper ? (() => { const x = new Float64Array(Rr * C); for (let t = 0; t < Rr; t++) for (let c = 0; c < C; c++) x[t * C + c] = w[t * C + c] * h2[t]; return x; })() : w;
  const Tp = [];
  const den = Rr * En;
  for (let p = 2; p <= 33; p++) {
    const cs = cosP[p], sn = sinP[p];
    let tot = +0.0;
    for (let c = 0; c < C; c++) {
      let re = +0.0, im = +0.0;
      for (let t = 0; t < Rr; t++) { const v = src[t * C + c]; re = re + v * cs[t]; }
      for (let t = 0; t < Rr; t++) { const v = src[t * C + c]; im = im + v * sn[t]; }
      const pw = re * re + im * im;
      tot = tot + pw;
    }
    Tp.push(tot / den);
  }
  return Tp;
}
function oneSidedJacobi(w, Rr, C) {
  const A = Float64Array.from(w);
  const thr = Math.pow(2, -40);
  for (let r = 1; r <= 30; r++) {
    let rotated = false;
    for (let i = 0; i < C - 1; i++) for (let j = i + 1; j < C; j++) {
      let aa = +0.0, bb = +0.0, ab = +0.0;
      for (let t = 0; t < Rr; t++) aa = aa + A[t * C + i] * A[t * C + i];
      for (let t = 0; t < Rr; t++) bb = bb + A[t * C + j] * A[t * C + j];
      for (let t = 0; t < Rr; t++) ab = ab + A[t * C + i] * A[t * C + j];
      if (aa > 0 && bb > 0 && Math.abs(ab) > thr * Math.sqrt(aa * bb)) {
        const ze = (bb - aa) / (2 * ab);
        const tn = (ze >= 0 ? 1 : -1) / (Math.abs(ze) + Math.sqrt(1 + ze * ze));
        const cs = 1 / Math.sqrt(1 + tn * tn);
        const sn = tn * cs;
        for (let t = 0; t < Rr; t++) {
          const x = A[t * C + i], y = A[t * C + j];
          A[t * C + i] = cs * x - sn * y;
          A[t * C + j] = sn * x + cs * y;
        }
        rotated = true;
      }
    }
    if (!rotated) return { A, sweeps: r, refused: null };
    if (r === 30) return { A, sweeps: 30, refused: 'jacobi' };
  }
  return null;
}
function cmdPower(o) {
  const out = new Out('power', req(o, 'out'));
  const Rr = reqInt(o, 'rows', 1), C = reqInt(o, 'cols', 1);
  const buf = readFile(req(o, 'table'), out);
  if (buf.length !== Rr * C * 4) die(`the table file is ${buf.length} bytes, not ${Rr} x ${C} f32`);
  const surr = o.nsurr !== undefined, perm = o.nperm !== undefined;
  if (surr === perm || (o.swin !== undefined) !== surr) die('give --nsurr with --swin, or --nperm');
  const nsurr = surr ? reqInt(o, 'nsurr', 1) : null, Ws = surr ? reqInt(o, 'swin', 1) : null, nperm = perm ? reqInt(o, 'nperm', 1) : null;
  if (surr) {
    if (Rr % 2 !== 0) die('--nsurr needs an even row count');
    if (Ws % 2 !== 1) die('--swin must be odd');
    if (Ws > Rr / 2 - 1) die('--swin is wider than the inner frequencies');
  }
  const seed = reqSeed(o, 'seed');
  const taper = !!o.taper, scores = !!o.scores;
  const tab = new Float64Array(Rr * C);
  for (let i = 0; i < Rr * C; i++) tab[i] = buf.readFloatLE(i * 4);
  const mean = new Float64Array(C);
  for (let c = 0; c < C; c++) { let s = +0.0; for (let t = 0; t < Rr; t++) s = s + tab[t * C + c]; mean[c] = s / Rr; }
  const w = new Float64Array(Rr * C);
  for (let t = 0; t < Rr; t++) for (let c = 0; c < C; c++) w[t * C + c] = tab[t * C + c] - mean[c];
  let En = +0.0;
  for (let t = 0; t < Rr; t++) for (let c = 0; c < C; c++) En = En + w[t * C + c] * w[t * C + c];
  const h2 = new Float64Array(Rr);
  for (let t = 0; t < Rr; t++) { const h = Math.sin((C_PI * (t + 0.5)) / Rr); h2[t] = h * h; }
  const cosP = [], sinP = [];
  for (let p = 0; p <= 33; p++) {
    const cs = new Float64Array(Rr), sn = new Float64Array(Rr);
    if (p >= 2) for (let t = 0; t < Rr; t++) { const ang = (C_TWOPI * t) / p; cs[t] = Math.cos(ang); sn[t] = Math.sin(ang); }
    cosP.push(cs); sinP.push(sn);
  }
  const tline = { rows: Rr, cols: C, En: R(En), taper, scores, sweeps: null, frob_diff: null, colnorms: null, refused: null, nsurr, swin: Ws, nperm,
    p: Array.from({ length: 32 }, (_, i) => i + 2), Tp: null, maxs: null, nge: null };
  let base = w;
  if (scores) {
    const J = oneSidedJacobi(w, Rr, C);
    tline.sweeps = J.sweeps;
    if (J.refused) {
      tline.refused = 'jacobi'; out.refuse('jacobi');
      out.line('table', tline); out.finish(true); return;
    }
    base = J.A;
    let s = +0.0; for (let i = 0; i < Rr * C; i++) s = s + base[i] * base[i];
    tline.frob_diff = R(Math.abs(s - En));
    const norms = [];
    for (let c = 0; c < C; c++) { let q = +0.0; for (let t = 0; t < Rr; t++) q = q + base[t * C + c] * base[t * C + c]; norms.push(q); }
    norms.sort((a, b) => b - a);
    tline.colnorms = RL(norms);
  }
  const Tp = powerOf(base, Rr, C, En, taper, h2, cosP, sinP);
  const maxs = new Array(32).fill(null), nge = new Array(32).fill(0);
  const take = (Tr) => { for (let i = 0; i < 32; i++) { if (maxs[i] === null || Tr[i] > maxs[i]) maxs[i] = Tr[i]; if (Tr[i] >= Tp[i]) nge[i]++; } };
  if (surr) {
    const H = Rr / 2;
    const cosK = new Float64Array(H * Rr), sinK = new Float64Array(H * Rr);
    for (let k = 1; k < H; k++) for (let t = 0; t < Rr; t++) { const ang = (C_TWOPI * (k * t)) / Rr; cosK[k * Rr + t] = Math.cos(ang); sinK[k * Rr + t] = Math.sin(ang); }
    const csT = new Float64Array(Rr); for (let t = 0; t < Rr; t++) csT[t] = t % 2 === 0 ? 1 : -1;
    const Sm = new Float64Array(C * H), aN = new Float64Array(C);
    for (let c = 0; c < C; c++) {
      const Pk = new Float64Array(H);
      for (let k = 1; k < H; k++) {
        let ak = +0.0, bk = +0.0;
        for (let t = 0; t < Rr; t++) ak = ak + base[t * C + c] * cosK[k * Rr + t];
        for (let t = 0; t < Rr; t++) bk = bk + base[t * C + c] * sinK[k * Rr + t];
        Pk[k] = ak * ak + bk * bk;
      }
      let a = +0.0; for (let t = 0; t < Rr; t++) a = a + base[t * C + c] * csT[t];
      aN[c] = a;
      for (let k = 1; k < H; k++) {
        const k0 = Math.min(Math.max(k - (Ws - 1) / 2, 1), H - Ws);
        Sm[c * H + k] = median(Pk.subarray(k0, k0 + Ws)) / C_LN2;
      }
    }
    const gs = new GS(seed);
    const A1 = new Float64Array(C * H), A2 = new Float64Array(C * H);
    const ws = new Float64Array(Rr * C);
    for (let r = 1; r <= nsurr; r++) {
      for (let k = 1; k < H; k++) for (let c = 0; c < C; c++) {
        const g1 = gs.next(), g2 = gs.next();
        const sd = Math.sqrt(Sm[c * H + k] / 2);
        A1[c * H + k] = 2 * (sd * g1); A2[c * H + k] = 2 * (sd * g2);
      }
      for (let c = 0; c < C; c++) for (let t = 0; t < Rr; t++) {
        let s = +0.0;
        for (let k = 1; k < H; k++) s = s + (A1[c * H + k] * cosK[k * Rr + t] - A2[c * H + k] * sinK[k * Rr + t]);
        ws[t * C + c] = (s + aN[c] * csT[t]) / Rr;
      }
      take(powerOf(ws, Rr, C, En, taper, h2, cosP, sinP));
    }
  } else {
    const sm = new SM(seed);
    const wr = new Float64Array(Rr * C);
    for (let r = 1; r <= nperm; r++) {
      const a = permute(Array.from({ length: Rr }, (_, i) => i), sm);
      for (let t = 0; t < Rr; t++) for (let c = 0; c < C; c++) wr[t * C + c] = base[a[t] * C + c];
      take(powerOf(wr, Rr, C, En, taper, h2, cosP, sinP));
    }
  }
  tline.Tp = RL(Tp); tline.maxs = RL(maxs); tline.nge = nge;
  out.line('table', tline);
  out.finish(true);
}

// ===================================================================== E.10.2 byte agreement at lags
function cmdAgree(o) {
  const out = new Out('agree', req(o, 'out'));
  const buf = readFile(req(o, 'windows'), out);
  if (buf.length === 0 || buf.length % 256 !== 0) die('a window file is whole windows of 256 bytes');
  const N = buf.length / 256;
  if (N % 16 !== 0) die(`N = ${N} is not a multiple of 16`);
  const Aj = [];
  for (let k = 1; k <= 33; k++) {
    const a = new Float64Array(N);
    for (let j = 0; j < N; j++) { let c = 0; for (let t = 0; t <= 255 - k; t++) if (buf[j * 256 + t] === buf[j * 256 + t + k]) c++; a[j] = c / (256 - k); }
    Aj.push(a);
  }
  const Ab = [], Abg = [];
  for (let k = 1; k <= 33; k++) {
    const a = Aj[k - 1];
    let s = +0.0; for (let j = 0; j < N; j++) s = s + a[j];
    Ab.push(s / N);
    const g = [];
    for (let gi = 0; gi < 16; gi++) { let sg = +0.0; for (let j = gi * N / 16; j < (gi + 1) * N / 16; j++) sg = sg + a[j]; g.push(sg / (N / 16)); }
    Abg.push(g);
  }
  const kp = [], Lk = [], SE = [], zt = [];
  for (let k = 2; k <= 32; k++) {
    const k2 = Ab[k - 2] >= Ab[k] ? k - 1 : k + 1;
    const L = Ab[k - 1] - Ab[k2 - 1];
    const Lg = []; for (let g = 0; g < 16; g++) Lg.push(Abg[k - 1][g] - Abg[k2 - 1][g]);
    const se = sampleSpread(Lg) / Math.sqrt(16);
    kp.push(k2); Lk.push(L); SE.push(se); zt.push(L / se);
  }
  out.line('agree', { N, Ab: RL(Ab), Ab_g: Abg.map((g) => RL(g)), k: Array.from({ length: 31 }, (_, i) => i + 2), kprime: kp, L: RL(Lk), SE: RL(SE), zt: RL(zt) });
  out.finish(true);
}

// ===================================================================== E.0: part E's synthetic tables
function cmdMake(o) {
  const kind = req(o, 'kind'), T = 2048;
  if (!['indep', 'shared3', 'shared8'].includes(kind)) die('--kind is indep, shared3 or shared8');
  const gs = new GS(reqSeed(o, 'seed')), file = req(o, 'out'), out = new Out('make', file);
  const series = () => {
    const x = new Float64Array(T);
    for (let oc = 1; oc <= 10; oc++) { // the octaves summed in ascending order, one accumulator a position
      const ro = 1 - Math.pow(2, -oc), co = Math.sqrt(1 - ro * ro);
      let s = gs.next();
      x[0] = x[0] + s;
      for (let t = 1; t < T; t++) { s = ro * s + co * gs.next(); x[t] = x[t] + s; }
    }
    return x.slice(T - 256);
  };
  const tab = new Float64Array(256 * 192);
  if (kind === 'indep') for (let c = 0; c < 192; c++) { const x = series(); for (let t = 0; t < 256; t++) tab[t * 192 + c] = x[t]; }
  else {
    const Sn = kind === 'shared3' ? 3 : 8, cur = [];
    for (let s = 0; s < Sn; s++) cur.push(series());
    const Lo = new Float64Array(192 * Sn); for (let i = 0; i < 192 * Sn; i++) Lo[i] = gs.next();
    for (let t = 0; t < 256; t++) for (let c = 0; c < 192; c++) { let a = +0.0; for (let s = 0; s < Sn; s++) a = a + Lo[c * Sn + s] * cur[s][t]; tab[t * 192 + c] = a + 0.125 * gs.next(); }
  }
  let rms = null;
  if (o.cos) {
    let q = +0.0; for (let i = 0; i < 256 * 192; i++) q = q + tab[i] * tab[i];
    rms = Math.sqrt(q / (256 * 192));
    const uc = new Float64Array(192); for (let c = 0; c < 192; c++) uc[c] = gs.next();
    let u2 = +0.0; for (let c = 0; c < 192; c++) u2 = u2 + uc[c] * uc[c];
    const un = Math.sqrt(u2 / 192);
    for (let t = 0; t < 256; t++) for (let c = 0; c < 192; c++) tab[t * 192 + c] = tab[t * 192 + c] + (rms * Math.cos((2 * C_PI * t) / 15)) * (uc[c] / un);
  }
  const f = new Float32Array(256 * 192); for (let i = 0; i < f.length; i++) f[i] = Math.fround(tab[i]);
  const buf = Buffer.from(f.buffer);
  out.files.push([file, buf]);
  out.madds = 192 * (10 * 2048 * 3 + 256);
  out.line('table', { table_kind: kind, cos: !!o.cos, seed: o.seed, rms: R(rms), sha256: sha256Buf(buf) });
  out.finish(false);
}

const COMMANDS = { power: cmdPower, agree: cmdAgree, make: cmdMake };
const cmd = process.argv[2];
if (!cmd || !Object.prototype.hasOwnProperty.call(COMMANDS, cmd)) die('usage: node tab.mjs power|agree|make ...');
if (process.env.READER_THREADS !== undefined && !/^[1-4]$/.test(process.env.READER_THREADS)) die('READER_THREADS is 1 to 4');
COMMANDS[cmd](parseArgs(path.basename(process.argv[1]), cmd, process.argv.slice(3), SPEC[cmd]));
