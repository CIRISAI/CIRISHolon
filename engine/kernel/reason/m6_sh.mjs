#!/usr/bin/env node
// m6_sh.mjs: S(H) of the M6 read (briefs/REASON.md line 485) from a file of bits a window. Node 22, built-in modules
// only. One JSON line a result on standard output; a real is {"d":<decimal>,"x":"<16 hex digits of its f64 bits>"}.
//
//   node m6_sh.mjs --bits <file> [--label <s>] [--draws <count, 2000>] [--seed <int, 20261225>]
//
// The bits file is host_rsn.mjs's --bits-out: line 1 "# w npos alone h<T-1> h15 h5 h1 M P sum_..." and one line a
// read window. The columns read are the window means a character: B(H) for alone, h<T-1>, h15, h5, h1 (the process
// alone and framed every H bytes), M (the arm's own) and P (the pair table), all on the same windows w = 1 .. n.
//
// For each reading H:
//   the means B = mean_w B_w, M = mean_w M_w, P = mean_w P_w, and S(H) = (P - B) / (P - M);
//   the paired standard error of each difference X - Y over windows: sd_w(X_w - Y_w) / sqrt(n), sd with n - 1;
//   the paired standard error of S by the delta method (first order in the window means): with a_w = P_w - B_w,
//   c_w = P_w - M_w and S = mean(a) / mean(c),
//       d_w = a_w - S c_w,   se_delta(S) = sd_w(d_w) / (sqrt(n) * mean(c)),
//   which keeps the pairing of B, M and P on each window (cov(a, c) enters through d);
//   a second estimate, the bootstrap over windows: 'draws' resamples of n windows with replacement, the same
//   windows for every reading and for P, M and B alike; window index = SplitMix64 output mod n (the seed the
//   generator's state); S* = (mean* P - mean* B) / (mean* P - mean* M); se_boot(S) = sd(S*) with draws - 1.
// No rounding: every real is printed whole.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const _dv = new DataView(new ArrayBuffer(8));
const toHex = (v) => { _dv.setFloat64(0, v); return _dv.getBigUint64(0).toString(16).padStart(16, '0'); };
const R = (v) => ({ d: Number.isFinite(v) ? v : String(v), x: toHex(v) });
const U64 = (x) => BigInt.asUintN(64, x);
function die(m) { process.stderr.write(m + '\n'); process.exit(2); }

const FORMULA = 'S(H) = (P - B(H)) / (P - M) on window means; se of a difference X - Y: sd_w(X_w - Y_w) / sqrt(n), sd with n - 1; ' +
  'se_delta(S): a_w = P_w - B_w, c_w = P_w - M_w, d_w = a_w - S c_w, se = sd_w(d_w) / (sqrt(n) mean(c)); ' +
  'se_boot(S): sd (draws - 1) of S over resamples of the n windows with replacement, the same windows for P, M and every B, index = SplitMix64 mod n';

function args(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i += 2) {
    const f = argv[i];
    if (!['--bits', '--label', '--draws', '--seed'].includes(f)) die(`unknown flag ${f}`);
    if (f in o) die(`${f} given twice`);
    if (i + 1 >= argv.length) die(`${f} needs a value`);
    o[f] = argv[i + 1];
  }
  if (!o['--bits']) die('--bits is missing');
  return o;
}

export function readBits(txt) {
  const L = txt.split('\n').filter((l) => l.length > 0);
  if (!L[0] || !L[0].startsWith('# ')) die('the bits file has no header line');
  const head = L[0].slice(2).split(' ');
  const big = head.filter((h) => /^h\d+$/.test(h) && !['h15', 'h5', 'h1'].includes(h));
  if (big.length !== 1) die(`the header names ${big.length} framings besides h15, h5, h1: want 1`);
  const readings = ['alone', big[0], 'h15', 'h5', 'h1'];
  const need = [...readings, 'M', 'P', 'w'];
  const idx = {};
  for (const n of need) { idx[n] = head.indexOf(n); if (idx[n] < 0) die(`the header has no column ${n}`); }
  const rows = L.slice(1).map((l, i) => {
    const f = l.split(' ');
    if (f.length !== head.length) die(`line ${i + 2} has ${f.length} fields, the header ${head.length}`);
    return f.map(Number);
  });
  if (rows.length < 2) die('fewer than 2 windows');
  const col = (n) => Float64Array.from(rows, (r) => r[idx[n]]);
  return { readings, n: rows.length, w: col('w'), P: col('P'), M: col('M'), B: Object.fromEntries(readings.map((h) => [h, col(h)])) };
}

const mean = (a) => { let s = +0.0; for (let i = 0; i < a.length; i++) s = s + a[i]; return s / a.length; };
function sd(a) { const m = mean(a); let s = +0.0; for (let i = 0; i < a.length; i++) { const e = a[i] - m; s = s + e * e; } return Math.sqrt(s / (a.length - 1)); }
const diff = (x, y) => Float64Array.from(x, (v, i) => v - y[i]);
const sePaired = (x, y) => sd(diff(x, y)) / Math.sqrt(x.length);

export function sOfH(D, draws = 2000, seed = 20261225n) {
  const { n, P, M, B, readings } = D;
  const Pm = mean(P), Mm = mean(M), c = diff(P, M), cm = mean(c);
  const out = [];
  for (const h of readings) {
    const a = diff(P, B[h]), Bm = mean(B[h]);
    const S = (Pm - Bm) / (Pm - Mm);
    const d = Float64Array.from(a, (v, i) => v - S * c[i]);
    out.push({ reading: h, H: h === 'alone' ? 'alone' : Number(h.slice(1)), B: Bm, P: Pm, M: Mm, S,
      se_delta: sd(d) / (Math.sqrt(n) * cm), se_P_B: sePaired(P, B[h]), se_P_M: sePaired(P, M), se_B_M: sePaired(B[h], M) });
  }
  // the bootstrap: one stream, the same windows for every reading
  let st = U64(BigInt(seed));
  const next = () => { st = U64(st + 0x9e3779b97f4a7c15n); let z = st; z = U64((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n); z = U64((z ^ (z >> 27n)) * 0x94d049bb133111ebn); return z ^ (z >> 31n); };
  const nb = BigInt(n), Sstar = readings.map(() => new Float64Array(draws));
  for (let r = 0; r < draws; r++) {
    let sp = +0.0, sm = +0.0;
    const sb = new Float64Array(readings.length);
    for (let i = 0; i < n; i++) {
      const j = Number(next() % nb);
      sp = sp + P[j]; sm = sm + M[j];
      for (let q = 0; q < readings.length; q++) sb[q] = sb[q] + B[readings[q]][j];
    }
    for (let q = 0; q < readings.length; q++) Sstar[q][r] = (sp / n - sb[q] / n) / (sp / n - sm / n);
  }
  out.forEach((o, q) => { o.se_boot = sd(Sstar[q]); });
  return out;
}

const isMain = process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href;
if (isMain) {
  const o = args(process.argv.slice(2));
  const draws = o['--draws'] === undefined ? 2000 : Number(o['--draws']);
  if (!Number.isInteger(draws) || draws < 2) die('--draws is an integer of at least 2');
  if (o['--seed'] !== undefined && !/^\d+$/.test(o['--seed'])) die('--seed is a non-negative integer');
  const seed = BigInt(o['--seed'] ?? '20261225');
  let buf; try { buf = readFileSync(o['--bits']); } catch (e) { die(`cannot read ${o['--bits']}`); }
  const D = readBits(buf.toString('utf8'));
  const label = o['--label'] ?? null;
  const emit = (x) => process.stdout.write(JSON.stringify(x) + '\n');
  emit({ cmd: 'm6_sh', kind: 'header', label, formula: FORMULA, n: D.n, first_window: D.w[0], last_window: D.w[D.n - 1],
    draws, seed: String(seed), bits_sha256: createHash('sha256').update(buf).digest('hex') });
  for (const r of sOfH(D, draws, seed))
    emit({ cmd: 'm6_sh', kind: 'S', label, reading: r.reading, H: r.H, B: R(r.B), P: R(r.P), M: R(r.M), S: R(r.S),
      se_delta: R(r.se_delta), se_boot: R(r.se_boot), se_P_B: R(r.se_P_B), se_P_M: R(r.se_P_M), se_B_M: R(r.se_B_M) });
}
