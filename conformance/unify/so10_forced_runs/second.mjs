// SO10-FORCED-1 second instrument. Node ES module, standard library only.
// usage: node second.mjs --order forward|reversed [--plant drop-chirality]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const argv = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const orderArg = argv('--order');
const plantArg = argv('--plant');
if (orderArg !== 'forward' && orderArg !== 'reversed') { console.error('need --order forward|reversed'); process.exit(2); }
if (plantArg !== null && plantArg !== 'drop-chirality') { console.error('unknown plant'); process.exit(2); }
const DROP = plantArg === 'drop-chirality';

// the instrument reads only itself; log it
const SELF = fileURLToPath(import.meta.url);
fs.readFileSync(SELF);
fs.appendFileSync(path.join(path.dirname(SELF), 'opened.log'), SELF + ' # read by second.mjs at run\n');

const lines = [];
const out = (name, value) => lines.push(name + '\t' + value);

const ORDER = orderArg === 'reversed' ? [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
const sg = (b) => (b ? 1 : -1);
const stBits = (i) => [i & 1, (i >> 1) & 1, (i >> 2) & 1, (i >> 3) & 1]; // n0,n1,n2,beat
const pis = (i) => (i & 1) + ((i >> 1) & 1) + ((i >> 2) & 1);
const par3 = (i) => ((i & 1) ^ ((i >> 1) & 1) ^ ((i >> 2) & 1));

// ---------- words ----------
function wordInfo(b, a) { // b: five bits 0/1; a: optional weights
  const s = b.map(sg);
  const iso = s[3] - s[4];
  const stepSum = s[0] + s[1] + s[2];
  const Y = a ? a[0] * s[0] + a[1] * s[1] + a[2] * s[2] + a[3] * s[3] + a[4] * s[4] : 3 * s[3] + 3 * s[4] + 2 * stepSum;
  const sc = b[0] + b[1] + b[2];
  const allowed = s[0] * s[1] * s[2] * s[3] * s[4] === 1;
  return { iso, Y, sc, allowed };
}
// info for base words: info[s][x]
function makeBaseInfo(a) {
  const t = [];
  for (let s = 0; s < 16; s++) { const n = stBits(s); t.push([0, 1].map((x) => wordInfo([n[0], n[1], n[2], n[3], x], a))); }
  return t;
}
function makePrefixInfo(prefix, a) { // prefix[s] 4-bit int: bit r = b_r
  const t = [];
  for (let s = 0; s < 16; s++) { const p = prefix[s]; t.push([0, 1].map((x) => wordInfo([p & 1, (p >> 1) & 1, (p >> 2) & 1, (p >> 3) & 1, x], a))); }
  return t;
}
const keyOf = (codes) => codes.slice().sort((x, y) => x - y).join(',');
const code = (iso, Y) => iso * 1000 + Y;
function evalItems(items) { // items: word infos
  let y1 = 0, y3 = 0, yd = 0, yc = 0;
  const c = [], n = [];
  for (const w of items) {
    y1 += w.Y; y3 += w.Y * w.Y * w.Y;
    if (w.iso !== 0) yd += w.Y;
    if (w.sc === 1 || w.sc === 2) yc += w.Y;
    c.push(code(w.iso, w.Y)); n.push(code(-w.iso, -w.Y));
  }
  const key = keyOf(c), neg = keyOf(n);
  const chiral = DROP ? true : key !== neg;
  const sums = [y1 === 0, y3 === 0, yd === 0, yc === 0];
  const af = sums[0] && sums[1] && sums[2] && sums[3];
  return { key, neg, chiral, sums, af, afc: af && chiral };
}
const itemsOf = (info, bits) => { const it = []; for (const s of ORDER) it.push(info[s][bits[s]]); return it; };
const bitsString = (bits) => bits.join('');

// generation table
const GEN = [[2, 2, 3], [-2, 2, 3], [0, -8, 3], [0, 4, 3], [2, -6, 1], [-2, -6, 1], [0, 12, 1], [0, 0, 1]];
const genCodes = [], genNegCodes = [];
for (const [i, y, m] of GEN) for (let k = 0; k < m; k++) { genCodes.push(code(i, y)); genNegCodes.push(code(-i, -y)); }
const GENKEY = keyOf(genCodes), GENNEG = keyOf(genNegCodes);

// ---------- scan of all 2^16 readings of a state->words table (exact) ----------
function readingBits(m) { const bits = new Array(16); for (let j = 0; j < 16; j++) bits[ORDER[j]] = (m >> j) & 1; return bits; }
function baseScan(info, opt = {}) {
  const r = { nAF: 0, nAFC: 0, afc: [], census: opt.census ? new Map() : null, gen: 0, genneg: 0, genList: [], negList: [], sub: new Array(16).fill(0), target: 0, targetAFC: 0 };
  for (let m = 0; m < 65536; m++) {
    const bits = readingBits(m);
    const e = evalItems(itemsOf(info, bits));
    if (e.af) r.nAF++;
    if (e.afc) { r.nAFC++; if (opt.list) r.afc.push(bitsString(bits)); }
    if (r.census) r.census.set(e.key, (r.census.get(e.key) || 0) + 1);
    if (opt.compare) { if (e.key === GENKEY) { r.gen++; r.genList.push(bitsString(bits)); } if (e.key === GENNEG) { r.genneg++; r.negList.push(bitsString(bits)); } }
    if (opt.subsets && e.chiral) {
      for (let q = 0; q < 16; q++) { let ok = true; for (let t = 0; t < 4; t++) if ((q >> t) & 1 && !e.sums[t]) ok = false; if (ok) r.sub[q]++; }
    }
    if (opt.targetKey !== undefined && e.key === opt.targetKey) { r.target++; if (e.afc) r.targetAFC++; }
  }
  return r;
}
function evalBits(info, bits) { return evalItems(itemsOf(info, bits)); }

// ---------- hashed Gray-code scan for prefix maps ----------
function h32(v, seed) { let x = (v + seed) | 0; x = Math.imul(x ^ (x >>> 16), 0x85ebca6b); x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35); x ^= x >>> 16; return x | 0; }
const H1 = (iso, Y) => h32((iso + 8) * 1000 + (Y + 500), 0x9e3779b9);
const H2 = (iso, Y) => h32((iso + 8) * 1000 + (Y + 500), 0x7f4a7c15);
let GH1 = 0, GH2 = 0;
for (const [i, y, m] of GEN) for (let k = 0; k < m; k++) { GH1 = (GH1 + H1(i, y)) | 0; GH2 = (GH2 + H2(i, y)) | 0; }
const ctz = (v) => 31 - Math.clz32(v & -v);

function scanPrefix(prefix) {
  const info = makePrefixInfo(prefix, null);
  const T = (f) => { const a = new Int32Array(32); for (let s = 0; s < 16; s++) for (let x = 0; x < 2; x++) a[s * 2 + x] = f(info[s][x]); return a; };
  const aY1 = T((w) => w.Y), aY3 = T((w) => w.Y * w.Y * w.Y), aYd = T((w) => (w.iso !== 0 ? w.Y : 0));
  const aYc = T((w) => (w.sc === 1 || w.sc === 2 ? w.Y : 0));
  const aH1 = T((w) => H1(w.iso, w.Y)), aH2 = T((w) => H2(w.iso, w.Y));
  const aN1 = T((w) => H1(-w.iso, -w.Y)), aN2 = T((w) => H2(-w.iso, -w.Y));
  const aAl = T((w) => (w.allowed ? 1 : 0));
  const cur = new Array(16).fill(0);
  let y1 = 0, y3 = 0, yd = 0, yc = 0, h1 = 0, h2 = 0, n1 = 0, n2 = 0, al = 0;
  for (let s = 0; s < 16; s++) { const t = s * 2; y1 += aY1[t]; y3 += aY3[t]; yd += aYd[t]; yc += aYc[t]; h1 = (h1 + aH1[t]) | 0; h2 = (h2 + aH2[t]) | 0; n1 = (n1 + aN1[t]) | 0; n2 = (n2 + aN2[t]) | 0; al += aAl[t]; }
  let gen = 0, afc = 0, allOrNone = true;
  for (let k = 0; k < 65536; k++) {
    if (h1 === GH1 && h2 === GH2) { if (evalItems(itemsOf(info, cur)).key === GENKEY) gen++; }
    if (y1 === 0 && y3 === 0 && yd === 0 && yc === 0) {
      let chiral = true;
      if (!DROP) {
        if (h1 === n1 && h2 === n2) chiral = evalItems(itemsOf(info, cur)).chiral; else chiral = true;
      }
      if (chiral) { afc++; if (al !== 0 && al !== 16) allOrNone = false; }
    }
    if (k < 65535) {
      const j = ctz(k + 1), s = ORDER[j], o = s * 2 + cur[s], nw = s * 2 + (1 - cur[s]);
      y1 += aY1[nw] - aY1[o]; y3 += aY3[nw] - aY3[o]; yd += aYd[nw] - aYd[o]; yc += aYc[nw] - aYc[o];
      h1 = (h1 + aH1[nw] - aH1[o]) | 0; h2 = (h2 + aH2[nw] - aH2[o]) | 0; n1 = (n1 + aN1[nw] - aN1[o]) | 0; n2 = (n2 + aN2[nw] - aN2[o]) | 0;
      al += aAl[nw] - aAl[o]; cur[s] = 1 - cur[s];
    }
  }
  return { gen, afc, allOrNone };
}

// ---------- main computations ----------
const baseInfo = makeBaseInfo(null);

// 1-5
{
  const r = baseScan(baseInfo, { list: true, census: true, compare: true, subsets: true });
  out('afc_count', r.nAFC);
  out('afc_readings', r.afc.slice().sort().join(','));
  out('af_count', r.nAF);
  let one = 0, mx = 0;
  for (const v of r.census.values()) { if (v === 1) one++; if (v > mx) mx = v; }
  out('census_distinct', r.census.size);
  out('census_carried_by_exactly_one_reading', one);
  out('census_max_readings_one_census', mx);
  out('compare_generation_count', r.gen);
  out('compare_generation_readings', r.genList.slice().sort().join(','));
  out('compare_negation_readings', r.negList.slice().sort().join(','));
  const nm = ['y1', 'y3', 'yd', 'yc'];
  for (let q = 0; q < 16; q++) {
    const names = nm.filter((_, t) => (q >> t) & 1);
    out('chiral_zero_subset[' + (names.length ? names.join('+') : 'none') + ']', r.sub[q]);
  }
}

// 6 code plants
for (const a of [[1, 2, 3, 4, 5], [0, 0, 0, 3, 3]]) {
  const r = baseScan(makeBaseInfo(a));
  out('plant_afc[a=' + a.join(',') + ']', r.nAFC);
}
{
  const a = [2, 2, 2, 3, 3]; let ok = true;
  for (let m = 0; m < 32; m++) { const b = [0, 1, 2, 3, 4].map((k) => (m >> k) & 1); if (wordInfo(b, a).Y !== wordInfo(b, null).Y) ok = false; }
  out('plant_a22233_equals_hyper12_on_all_32', ok);
}

// 7 reachable plant
{
  const F = [];
  for (let s = 0; s < 16; s++) { const n = stBits(s); F.push(sg(n[0]) * sg(n[1]) * sg(n[2]) * sg(n[3]) === 1 ? 1 : 0); }
  const F1 = F.slice(); F1[1] = 1;
  const key = evalBits(baseInfo, F1).key;
  const r = baseScan(baseInfo, { targetKey: key });
  out('reachable_F_all_allowed', baseInfo.every((t, s) => t[F[s]].allowed));
  out('reachable_F1_census_readings', r.target);
  out('reachable_F1_census_afc', r.targetAFC);
}

// rule classes
function ruleClass(name, nr, bitIndex) {
  let gen = 0, af = 0, afc = 0; const keys = new Set();
  for (let r = 0; r < nr; r++) {
    const bits = new Array(16);
    for (const s of ORDER) { const n = stBits(s); bits[s] = (r >> bitIndex(s, n)) & 1; }
    const e = evalBits(baseInfo, bits);
    if (e.key === GENKEY) gen++;
    if (e.af) af++;
    if (e.afc) afc++;
    keys.add(e.key);
  }
  const X = name.replace('class', '');
  out(X + '_generation_census_rules', gen);
  out(X + '_anomaly_free_rules', af);
  out(X + '_afc_rules', afc);
  out('class' + X + '_distinct_censuses', keys.size);
}
ruleClass('classBE', 16, (s, n) => 2 * n[3] + par3(s));
ruleClass('classBN', 256, (s, n) => 4 * n[3] + pis(s));

// prefix maps
function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const charge6 = (p) => 3 * sg((p >> 3) & 1) + sg(p & 1) + sg((p >> 1) & 1) + sg((p >> 2) & 1);
const readQ6 = (s) => 6 * ((s >> 3) & 1) + 2 * pis(s) - 6;
function classSumsMatch(prefix) {
  const cs = new Array(8).fill(0), rs = new Array(8).fill(0);
  for (const s of ORDER) { const k = ((s >> 3) & 1) * 4 + pis(s); cs[k] += charge6(prefix[s]); rs[k] += readQ6(s); }
  return cs.every((v, k) => v === rs[k]);
}
{
  // sanity: Gray scan on the identity map must equal exact base counts
  const idp = []; for (let s = 0; s < 16; s++) idp.push(s);
  const g = scanPrefix(idp), ex = baseScan(baseInfo, { compare: true });
  out('check_gray_scan_identity_matches_exact', g.gen === ex.gen && g.afc === ex.nAFC);
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  let idx = 0, mEvery = 0, mClass = 0, mTotal = 0; const agg96 = [];
  const sumAll = (() => { let t = 0; for (let s = 0; s < 16; s++) t += readQ6(s); return t; })();
  for (const p of perms) for (let c = 0; c < 8; c++) for (let f = 0; f < 2; f++) {
    const prefix = new Array(16);
    for (const s of ORDER) { const n = stBits(s); let v = 0; for (let r = 0; r < 3; r++) v |= (n[p[r]] ^ ((c >> r) & 1)) << r; v |= (n[3] ^ f) << 3; prefix[s] = v; }
    const r = scanPrefix(prefix);
    const cs = (c & 1) + '' + ((c >> 1) & 1) + ((c >> 2) & 1);
    out('map96[p=' + p.join('') + ',c=' + cs + ',f=' + f + ']', 'generation=' + r.gen + ',afc=' + r.afc + ',afc_all_or_none_allowed=' + r.allOrNone);
    agg96.push(r);
    if (prefix.every((pp, s) => charge6(pp) === readQ6(s))) mEvery++;
    if (classSumsMatch(prefix)) mClass++;
    if (prefix.reduce((t, pp) => t + charge6(pp), 0) === sumAll) mTotal++;
    idx++;
  }
  const aggOut = (M, rs) => {
    out(M + '_maps_with_generation', rs.filter((r) => r.gen !== 0).length);
    out(M + '_total_generation_readings', rs.reduce((t, r) => t + r.gen, 0));
    out(M + '_total_afc_readings', rs.reduce((t, r) => t + r.afc, 0));
    out(M + '_maps_all_or_none_property_true', rs.filter((r) => r.allOrNone).length);
  };
  aggOut('map96', agg96);
  out('map96_count', idx);
  out('charge96_match_every_state', mEvery);
  out('charge96_match_class_sums', mClass);
  out('charge96_match_total_sum', mTotal);

  const SEED = 20261219;
  out('prefix_random_seed', SEED);
  const rnd = mulberry32(SEED);
  const aggR = [];
  for (let i = 0; i < 1000; i++) {
    const perm = []; for (let s = 0; s < 16; s++) perm.push(s);
    for (let k = 15; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [perm[k], perm[j]] = [perm[j], perm[k]]; }
    const r = scanPrefix(perm);
    out('maprand[' + i + ']', 'generation=' + r.gen + ',afc=' + r.afc + ',afc_all_or_none_allowed=' + r.allOrNone);
    aggR.push(r);
  }
  aggOut('maprand', aggR);
}

// affine prefix maps
{
  const rank4 = (rows) => { const r = rows.slice(); let rk = 0; for (let c = 0; c < 4; c++) { let p = -1; for (let i = rk; i < 4; i++) if ((r[i] >> c) & 1) { p = i; break; } if (p < 0) continue; [r[rk], r[p]] = [r[p], r[rk]]; for (let i = 0; i < 4; i++) if (i !== rk && ((r[i] >> c) & 1)) r[i] ^= r[rk]; rk++; } return rk; };
  const par4 = (v) => { v ^= v >> 2; v ^= v >> 1; return v & 1; };
  const popc = (v) => { let c = 0; while (v) { c += v & 1; v >>= 1; } return c; };
  let total = 0, inPar = 0, mEvery = 0, mEveryPar = 0, mClass = 0, mClassPar = 0;
  const matches = [];
  for (let am = 0; am < 65536; am++) {
    const rows = [am & 15, (am >> 4) & 15, (am >> 8) & 15, (am >> 12) & 15];
    if (rank4(rows) !== 4) continue;
    for (let c = 0; c < 16; c++) {
      total++;
      const prefix = new Array(16);
      for (const s of ORDER) { let v = 0; for (let r = 0; r < 4; r++) v |= (par4(rows[r] & s) ^ ((c >> r) & 1)) << r; prefix[s] = v; }
      let d0 = par4(prefix[0]) ^ par4(0), par = true;
      for (const s of ORDER) if ((par4(prefix[s]) ^ par4(s)) !== d0) par = false;
      if (par) inPar++;
      const every = prefix.every((pp, s) => charge6(pp) === readQ6(s));
      const cls = classSumsMatch(prefix);
      if (every) { mEvery++; if (par) mEveryPar++; matches.push({ am, c, rows, par }); }
      if (cls) { mClass++; if (par) mClassPar++; }
    }
  }
  out('affine_maps', total);
  out('affine_parity_class', inPar);
  out('affine_match_every_state', mEvery);
  out('affine_match_every_state_in_parity_class', mEveryPar);
  out('affine_match_class_sums', mClass);
  out('affine_match_class_sums_in_parity_class', mClassPar);
  matches.sort((x, y) => x.am - y.am || x.c - y.c);
  const bs = (v) => [0, 1, 2, 3].map((j) => (v >> j) & 1).join('');
  out('affine_match_every_state_list', matches.map((m) => 'A=' + m.rows.map(bs).join('/') + ',c=' + bs(m.c) + ',parity_class=' + m.par).sort().join(';'));
}

// ---------- group part ----------
const N = 32;
const mk = () => ({ re: new Int32Array(N * N), im: new Int32Array(N * N) });
const mul = (A, B) => { const C = mk(); for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) { const ar = A.re[i * N + k], ai = A.im[i * N + k]; if (!ar && !ai) continue; for (let j = 0; j < N; j++) { const br = B.re[k * N + j], bi = B.im[k * N + j]; C.re[i * N + j] += ar * br - ai * bi; C.im[i * N + j] += ar * bi + ai * br; } } return C; };
const sub = (A, B) => { const C = mk(); for (let i = 0; i < N * N; i++) { C.re[i] = A.re[i] - B.re[i]; C.im[i] = A.im[i] - B.im[i]; } return C; };
const isZero = (A) => A.re.every((v) => v === 0) && A.im.every((v) => v === 0);
const qbit = (idx, k) => (idx >> (4 - k)) & 1;
function Gop(a) {
  const k = a >> 1, isY = a & 1, M = mk();
  for (let inn = 0; inn < N; inn++) {
    let re = 1, im = 0;
    for (let j = 0; j < k; j++) if (qbit(inn, j)) re = -re;
    const q = qbit(inn, k), o = inn ^ (1 << (4 - k));
    if (isY) { const pi = q ? -1 : 1; const nr = -im * pi, ni = re * pi; re = nr; im = ni; }
    M.re[o * N + inn] = re; M.im[o * N + inn] = im;
  }
  return M;
}
const G = []; for (let a = 0; a < 10; a++) G.push(Gop(a));
function gcdB(a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; }
function rankRows(rows) {
  const M = rows.map((r) => r.map(BigInt)); let rank = 0; const nc = M.length ? M[0].length : 0;
  for (let c = 0; c < nc && rank < M.length; c++) {
    let p = -1; for (let i = rank; i < M.length; i++) if (M[i][c] !== 0n) { p = i; break; }
    if (p < 0) continue; [M[rank], M[p]] = [M[p], M[rank]];
    for (let i = rank + 1; i < M.length; i++) {
      if (M[i][c] === 0n) continue; const a = M[rank][c], b = M[i][c];
      let row = M[i].map((v, k) => v * a - M[rank][k] * b); let g = 0n; for (const v of row) g = gcdB(g, v); if (g > 1n) row = row.map((v) => v / g); M[i] = row;
    }
    rank++;
  }
  return rank;
}
// literal check of H_k = (i/2) G(2k) G(2k+1): 2H has diagonal entries; +1/2 on b_k true?
const H2m = []; // 2H_k = i G G
for (let k = 0; k < 5; k++) { const P = mul(G[2 * k], G[2 * k + 1]); const R = mk(); for (let i = 0; i < N * N; i++) { R.re[i] = -P.im[i]; R.im[i] = P.re[i]; } H2m.push(R); }
function hCheck(flip) { // flip=false: |0> = true ; flip=true: |1> = true
  for (let k = 0; k < 5; k++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const re = H2m[k].re[i * N + j], im = H2m[k].im[i * N + j];
    if (i !== j) { if (re || im) return false; continue; }
    const isTrue = flip ? qbit(i, k) === 1 : qbit(i, k) === 0;
    if (im !== 0 || re !== (isTrue ? 1 : -1)) return false;
  }
  return true;
}
const lit = hCheck(false), flipOK = hCheck(true);
out('check_H_eigenvalue_plus_half_iff_true_with_|0>=true_literal_reading', lit);
out('check_H_eigenvalue_plus_half_iff_true_with_|1>=true', flipOK);

const LABELS = {
  K1: (b) => String(b[0] ^ b[1] ^ b[2]),
  K2: (b) => b[0] + '' + b[1] + b[2],
  K3: (b) => String(b[3]),
  K4: (b) => b[3] + ':' + (b[0] + b[1] + b[2]),
  K5: (b) => String(b[1]),
};
const LABNAMES = ['K1', 'K2', 'K3', 'K4', 'K5', 'K1+K3', 'K2+K3', 'K1+K5', 'K3+K5'];
const labFn = (name) => { const parts = name.split('+'); return (b) => parts.map((p) => LABELS[p](b)).join('|'); };

function rootsOf(set) {
  const R = []; // each: [[i,si],[j,sj]] si=+1 means +e_i
  if (set === 'SM') { for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) if (i !== j) R.push([[i, 1], [j, -1]]); R.push([[3, 1], [4, -1]]); R.push([[4, 1], [3, -1]]); }
  else if (set === 'SU5') { for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) if (i !== j) R.push([[i, 1], [j, -1]]); }
  else {
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
      const same = (i <= 2 && j <= 2) || (i >= 3 && j >= 3);
      if (set === 'PS' && !same) continue;
      for (const si of [1, -1]) for (const sj of [1, -1]) R.push([[i, si], [j, sj]]);
    }
  }
  return R;
}
function applyRoot(root, b) { // returns new bits or null
  const nb = b.slice();
  for (const [i, s] of root) { if (s > 0 ? b[i] !== 0 : b[i] !== 1) return null; nb[i] = 1 - b[i]; }
  return nb;
}

function computeGroup(flip) {
  const L = [];
  const bitsOfIdx = (idx) => [0, 1, 2, 3, 4].map((k) => (flip ? qbit(idx, k) : 1 - qbit(idx, k)));
  const idxOfBits = (b) => { let idx = 0; for (let k = 0; k < 5; k++) { const q = flip ? b[k] : 1 - b[k]; idx |= q << (4 - k); } return idx; };
  const res = []; const o = (n, v) => res.push(n + '\t' + v);
  // chirality
  let P = G[0]; for (let a = 1; a < 10; a++) P = mul(P, G[a]);
  const P2 = mul(P, P);
  let scal = null, scalarOK = true;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const re = P2.re[i * N + j], im = P2.im[i * N + j];
    if (i === j) { if (scal === null) scal = [re, im]; else if (scal[0] !== re || scal[1] !== im) scalarOK = false; } else if (re || im) scalarOK = false;
  }
  o('check_product_G0..G9_squared_is_scalar', scalarOK + ' (' + scal.join('+') + 'i)');
  const Gm = mk();
  if (scal[0] === 1) { Gm.re.set(P.re); Gm.im.set(P.im); } else if (scal[0] === -1) { for (let i = 0; i < N * N; i++) { Gm.re[i] = -P.im[i]; Gm.im[i] = P.re[i]; } } else throw new Error('bad scalar');
  const allTrue = idxOfBits([1, 1, 1, 1, 1]);
  const eps = Gm.re[allTrue * N + allTrue] > 0 ? 1 : -1;
  for (let i = 0; i < N * N; i++) { Gm.re[i] *= eps; Gm.im[i] *= eps; }
  let diagOK = true, rule = true;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    if (i !== j) { if (Gm.re[i * N + j] || Gm.im[i * N + j]) diagOK = false; } else {
      const b = bitsOfIdx(i), want = sg(b[0]) * sg(b[1]) * sg(b[2]) * sg(b[3]) * sg(b[4]);
      if (Gm.im[i * N + i] !== 0 || Gm.re[i * N + i] !== want) rule = false;
    }
  }
  o('check_chirality_diagonal', diagOK);
  o('check_chirality_plus1_exactly_on_allowed_words', rule);
  for (let i = 0; i < N; i++) if (Gm.re[i * N + i] === 1) L.push(i);
  o('chirality_plus1_eigenspace_dim', L.length);
  const words = L.map(bitsOfIdx);
  const inL = new Set(L);
  // generators x4
  const gens = []; let leave = false;
  for (let a = 0; a < 10; a++) for (let b = a + 1; b < 10; b++) {
    const C = sub(mul(G[a], G[b]), mul(G[b], G[a]));
    for (const v of L) for (let u = 0; u < N; u++) if (!inL.has(u) && (C.re[u * N + v] || C.im[u * N + v])) leave = true;
    gens.push(C);
  }
  o('check_c2_no_generator_leaves_the_sixteen', !leave);
  o('generators', gens.length);
  const fullRows = gens.map((C) => { const r = []; for (const u of L) for (const v of L) { r.push(C.re[u * N + v], C.im[u * N + v]); } return r; });
  const spanDim = rankRows(fullRows);
  o('group_span_dim_of_45_generators', spanDim);
  for (const name of LABNAMES) {
    const f = labFn(name); const labs = words.map(f);
    const rows = gens.map((C) => { const r = []; for (let a = 0; a < 16; a++) for (let b = 0; b < 16; b++) if (labs[a] !== labs[b]) r.push(C.re[L[a] * N + L[b]], C.im[L[a] * N + L[b]]); return r; });
    o('group_dim_' + name, spanDim - rankRows(rows));
  }
  // roots
  const allWords = words;
  for (const set of ['SM', 'SU5', 'PS']) {
    const R = rootsOf(set);
    o('roots_' + set + '_count', R.length);
    for (const name of LABNAMES) {
      const f = labFn(name); let all = true;
      for (const rt of R) for (const w of allWords) { const nw = applyRoot(rt, w); if (nw && f(nw) !== f(w)) all = false; }
      o('roots_' + set + '_keep_' + name + '_on_every_moved_allowed_word', all);
    }
  }
  for (const set of ['SM', 'SU5', 'PS', 'ALL']) {
    const R = rootsOf(set), k1 = labFn('K1'), k2 = labFn('K2'); let n = 0;
    for (const rt of R) { let keep1 = true, keep2 = true; for (const w of allWords) { const nw = applyRoot(rt, w); if (nw) { if (k1(nw) !== k1(w)) keep1 = false; if (k2(nw) !== k2(w)) keep2 = false; } } if (keep1 && !keep2) n++; }
    o('roots_' + set + '_keep_K1_not_K2', n + ' of ' + R.length);
  }
  // controls
  const proj = (f, t) => { const M = mk(); for (const i of L) if (f(bitsOfIdx(i)) === t) M.re[i * N + i] = 1; return M; };
  let c1 = true;
  for (const name of LABNAMES) {
    const f = labFn(name); const ts = new Set(words.map(f));
    for (const t of ts) { const Pj = proj(f, t); for (let k = 0; k < 5; k++) if (!isZero(sub(mul(H2m[k], Pj), mul(Pj, H2m[k])))) c1 = false; }
  }
  o('control_c1_each_H_k_commutes_with_every_label_projector', c1);
  o('control_c2_no_generator_leaves_the_sixteen', !leave);
  {
    const f = labFn('K2'); let non = 0; const R = rootsOf('SM').filter((rt) => rt[0][0] <= 2 && rt[1][0] <= 2);
    const rootMat = (rt) => { const M = mk(); for (const w of words) { const nw = applyRoot(rt, w); if (nw) M.re[idxOfBits(nw) * N + idxOfBits(w)] = 1; } return M; };
    for (const rt of R) { const Rm = rootMat(rt); let nc = false; for (const t of new Set(words.map(f))) { const Pj = proj(f, t); if (!isZero(sub(mul(Rm, Pj), mul(Pj, Rm)))) nc = true; } if (nc) non++; }
    o('control_c3_SM_012_roots_not_commuting_with_K2_projectors', non + ' of ' + R.length);
    o('control_c3_nonzero', non > 0);
  }
  return res;
}
{
  const flip = !lit; // use the reading under which the H check passes
  const res = computeGroup(flip);
  const alt = computeGroup(!flip);
  const strip = (a) => a.filter((l) => !l.startsWith('check_')).join('\n');
  for (const l of res) lines.push(l);
  out('group_mapping_used', flip ? '|1>=true' : '|0>=true');
  out('group_outputs_identical_under_the_other_mapping', strip(res) === strip(alt));
}

out('wide_W1', 'not run');
out('wide_W2', 'not run');
process.stdout.write(lines.join('\n') + '\n');
