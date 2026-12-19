// SO10-FORCED-1 second instrument. Written from SECOND_SPEC.md alone.
// usage: node second.mjs --order forward|reversed [--plant drop-parity]
// Output: name<TAB>value lines on stdout. Reads no file but itself (logged to opened.log).
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const SELF = fileURLToPath(import.meta.url);
const args = process.argv.slice(2);
let order = 'forward', plant = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--order') order = args[++i];
  else if (args[i] === '--plant') plant = args[++i];
  else throw new Error('bad arg ' + args[i]);
}
if (order !== 'forward' && order !== 'reversed') throw new Error('order');
if (plant !== null && plant !== 'drop-parity') throw new Error('plant');
const DROP = plant === 'drop-parity';

// the only file read: itself
const selfBytes = fs.readFileSync(SELF);
fs.appendFileSync(path.join(path.dirname(SELF), 'opened.log'),
  SELF + '\t# read by second.mjs at run (order=' + order + ', plant=' + (plant || 'none') + ')\n');

const out = [];
const P = (n, v) => out.push(n + '\t' + v);
P('source_sha256', crypto.createHash('sha256').update(selfBytes).digest('hex'));
P('plant', plant || 'none');

// ---------- words ----------
const bit = (w, i) => (w >> i) & 1;
const sg = b => (b ? 1 : -1);
const ISO = [], HY = [], SC = [], ALLOWED_TRUE = [], ALLOWED = [], CH = [];
for (let w = 0; w < 32; w++) {
  const s = [0, 1, 2, 3, 4].map(i => sg(bit(w, i)));
  ISO.push(s[3] - s[4]);
  HY.push(3 * s[3] + 3 * s[4] + 2 * (s[0] + s[1] + s[2]));
  SC.push(bit(w, 0) + bit(w, 1) + bit(w, 2));
  const prod = s[0] * s[1] * s[2] * s[3] * s[4];
  ALLOWED_TRUE.push(prod === 1);
  ALLOWED.push(DROP ? true : prod === 1);
  CH.push(3 * s[3] + s[0] + s[1] + s[2]);
}
const ORD = order === 'forward'
  ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
  : [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

const idxOf = (iso, y) => (iso + 2) * 129 + (y + 64);
const sortNum = a => a.sort((x, y) => x - y);

function plantY(a) {
  const Y = [];
  for (let w = 0; w < 32; w++) {
    let y = 0;
    for (let i = 0; i < 5; i++) y += a[i] * sg(bit(w, i));
    Y.push(y);
  }
  return Y;
}

// words of reading m (bit k goes to state ORD[k]); array indexed by state number
function wordsOf(m) {
  const w = new Array(16);
  for (let k = 0; k < 16; k++) { const s = ORD[k]; w[s] = s | (((m >> k) & 1) << 4); }
  return w;
}
const bitsStr = words => words.map(w => (w >> 4) & 1).join('');

// exact analysis. needKey: 'all' => keys always; 'af' => keys only when anomaly free
function analyze(words, Y, needKey) {
  let y1 = 0, y3 = 0, yd = 0, yc = 0;
  for (const w of words) {
    const y = Y[w];
    y1 += y; y3 += y * y * y;
    if (ISO[w] !== 0) yd += y;
    if (SC[w] === 1 || SC[w] === 2) yc += y;
  }
  const af = y1 === 0 && y3 === 0 && yd === 0 && yc === 0;
  const r = { y1, y3, yd, yc, af, key: null, chiral: null };
  if (needKey === 'all' || (needKey === 'af' && af)) {
    r.key = sortNum(words.map(w => idxOf(ISO[w], Y[w]))).join(',');
    const nk = sortNum(words.map(w => idxOf(-ISO[w], -Y[w]))).join(',');
    r.chiral = r.key !== nk;
  }
  return r;
}

const HYPER = HY;
// generation table
const TABLE = [];
const rep = (iso, y, n) => { for (let i = 0; i < n; i++) TABLE.push([iso, y]); };
rep(2, 2, 3); rep(-2, 2, 3); rep(0, -8, 3); rep(0, 4, 3);
rep(2, -6, 1); rep(-2, -6, 1); rep(0, 12, 1); rep(0, 0, 1);
const TABLE_KEY = sortNum(TABLE.map(([a, b]) => idxOf(a, b))).join(',');
const TABLE_NEG_KEY = sortNum(TABLE.map(([a, b]) => idxOf(-a, -b))).join(',');
P('table_size', TABLE.length);

// ---------- main enumeration ----------
const keyCount = new Map(), keyAfc = new Map();
let nAFC = 0, nAF = 0;
const afcList = [], genList = [], negList = [];
const subCount = new Array(16).fill(0);
for (let m = 0; m < 65536; m++) {
  const words = wordsOf(m);
  const r = analyze(words, HYPER, 'all');
  keyCount.set(r.key, (keyCount.get(r.key) || 0) + 1);
  if (r.af) nAF++;
  if (r.af && r.chiral) { nAFC++; afcList.push(bitsStr(words)); keyAfc.set(r.key, (keyAfc.get(r.key) || 0) + 1); }
  if (r.key === TABLE_KEY) genList.push(bitsStr(words));
  if (r.key === TABLE_NEG_KEY) negList.push(bitsStr(words));
  if (r.chiral) {
    const z = (r.y1 === 0 ? 1 : 0) | (r.y3 === 0 ? 2 : 0) | (r.yd === 0 ? 4 : 0) | (r.yc === 0 ? 8 : 0);
    for (let s = 0; s < 16; s++) if ((z & s) === s) subCount[s]++;
  }
}
afcList.sort(); genList.sort(); negList.sort();
P('afc_count', nAFC);
P('afc_readings', afcList.join(','));
P('af_count', nAF);
let distinct = 0, single = 0, maxc = 0;
for (const c of keyCount.values()) { distinct++; if (c === 1) single++; if (c > maxc) maxc = c; }
P('census_distinct', distinct);
P('census_single_reading', single);
P('census_max_readings', maxc);
P('compare_generation_count', genList.length);
P('compare_generation_readings', genList.join(','));
P('compare_negation_count', negList.length);
P('compare_negation_readings', negList.join(','));
const SN = ['y1', 'y3', 'yd', 'yc'];
for (let s = 0; s < 16; s++) {
  const nm = SN.filter((_, i) => (s >> i) & 1).join('+') || 'none';
  P('chiral_zero_subset[' + nm + ']', subCount[s]);
}

// ---------- code plants ----------
for (const a of [[1, 2, 3, 4, 5], [0, 0, 0, 3, 3]]) {
  const Y = plantY(a);
  let c = 0;
  for (let m = 0; m < 65536; m++) {
    const r = analyze(wordsOf(m), Y, 'af');
    if (r.af && r.chiral) c++;
  }
  P('plant_afc[a=' + a.join(',') + ']', c);
}
{
  const Y = plantY([2, 2, 2, 3, 3]);
  let ok = true;
  for (let w = 0; w < 32; w++) if (Y[w] !== HY[w]) ok = false;
  P('plant_a22233_equals_hyper12_on_all_32', ok);
}

// ---------- reachable plant ----------
{
  const F = [];
  for (let s = 0; s < 16; s++) F.push(ALLOWED[s] ? s : (s | 16)); // first allowed fifth bit, lowest first
  const F1 = F.slice(); F1[1] = 1 | 16;
  const k1 = analyze(F1, HYPER, 'all').key;
  P('reachable_F1_census_readings', keyCount.get(k1) || 0);
  P('reachable_F1_census_afc', keyAfc.get(k1) || 0);
}

// ---------- rule classes ----------
function ruleClass(name, nrules, bitOf) {
  let gen = 0, af = 0, afc = 0; const keys = new Set();
  for (let r = 0; r < nrules; r++) {
    const words = [];
    for (let s = 0; s < 16; s++) {
      const n0 = s & 1, n1 = (s >> 1) & 1, n2 = (s >> 2) & 1, beat = (s >> 3) & 1;
      words.push(s | (((r >> bitOf(beat, (n0 ^ n1 ^ n2), n0 + n1 + n2)) & 1) << 4));
    }
    const a = analyze(words, HYPER, 'all');
    keys.add(a.key);
    if (a.key === TABLE_KEY) gen++;
    if (a.af) af++;
    if (a.af && a.chiral) afc++;
  }
  P(name + '_generation_census_rules', gen);
  P(name + '_anomaly_free_rules', af);
  P(name + '_afc_rules', afc);
  P(name + '_distinct_censuses', keys.size);
}
ruleClass('BE', 16, (beat, par) => 2 * beat + par);
ruleClass('BN', 256, (beat, par, pis) => 4 * beat + pis);

// ---------- prefix maps (fast scan) ----------
const WT = []; { let x = 12345; for (let i = 0; i < 1000; i++) { x = (Math.imul(x, 1103515245) + 12345) >>> 0; WT.push((x >>> 8) & 0xfffff); } }
const IDXW = []; for (let w = 0; w < 32; w++) IDXW.push(idxOf(ISO[w], HY[w]));
const TABLE_H = TABLE.reduce((s, [a, b]) => s + WT[idxOf(a, b)], 0);
const HYN = HY.map(y => y), ISOA = ISO, SCA = SC;
function scanMap(prefix) {
  const W0 = prefix, W1 = prefix.map(p => p | 16);
  let gen = 0, afc = 0, allOrNone = true;
  const words = new Array(16);
  for (let m = 0; m < 65536; m++) {
    let y1 = 0, y3 = 0, yd = 0, yc = 0, h = 0, alw = 0;
    for (let k = 0; k < 16; k++) {
      const s = ORD[k];
      const w = ((m >> k) & 1) ? W1[s] : W0[s];
      words[s] = w;
      const y = HYN[w];
      y1 += y; y3 += y * y * y;
      if (ISOA[w] !== 0) yd += y;
      const c = SCA[w]; if (c === 1 || c === 2) yc += y;
      h += WT[IDXW[w]];
      if (ALLOWED[w]) alw++;
    }
    if (h === TABLE_H) {
      const key = sortNum(words.map(w => IDXW[w])).join(',');
      if (key === TABLE_KEY) gen++;
    }
    if (y1 === 0 && y3 === 0 && yd === 0 && yc === 0) {
      const key = sortNum(words.map(w => IDXW[w])).join(',');
      const nk = sortNum(words.map(w => idxOf(-ISO[w], -HY[w]))).join(',');
      if (key !== nk) { afc++; if (alw !== 0 && alw !== 16) allOrNone = false; }
    }
  }
  return { gen, afc, allOrNone };
}
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const prefix96 = [];
for (const p of PERMS) for (let c = 0; c < 8; c++) for (let f = 0; f < 2; f++) {
  const pre = [];
  for (let s = 0; s < 16; s++) {
    const n = [s & 1, (s >> 1) & 1, (s >> 2) & 1], beat = (s >> 3) & 1;
    pre.push((n[p[0]] ^ (c & 1)) | ((n[p[1]] ^ ((c >> 1) & 1)) << 1) | ((n[p[2]] ^ ((c >> 2) & 1)) << 2) | ((beat ^ f) << 3));
  }
  prefix96.push({ name: 'p=' + p.join('') + ',c=' + c.toString(2).padStart(3, '0').split('').reverse().join('') + ',f=' + f, pre });
}
P('map96_count', prefix96.length);
{
  let totGen = 0, totAfc = 0, nGenMaps = 0, nAfcMaps = 0, nAllOrNone = 0;
  for (const mp of prefix96) {
    if (new Set(mp.pre).size !== 16) throw new Error('not one-to-one');
    const r = scanMap(mp.pre);
    P('map96[' + mp.name + ']', 'generation=' + r.gen + ',afc=' + r.afc + ',afc_all_or_none_allowed=' + r.allOrNone);
    totGen += r.gen; totAfc += r.afc; if (r.gen > 0) nGenMaps++; if (r.afc > 0) nAfcMaps++; if (r.allOrNone) nAllOrNone++;
  }
  P('map96_total_generation_readings', totGen);
  P('map96_total_afc_readings', totAfc);
  P('map96_maps_with_generation', nGenMaps);
  P('map96_maps_with_afc', nAfcMaps);
  P('map96_maps_all_or_none_property_true', nAllOrNone);
}
{
  const SEED = 20261219;
  P('maprand_seed', SEED);
  let a = SEED >>> 0;
  const u32 = () => { // mulberry32
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0);
  };
  const randInt = n => { const lim = Math.floor(4294967296 / n) * n; let r; do { r = u32(); } while (r >= lim); return r % n; };
  let totGen = 0, totAfc = 0, nGenMaps = 0, nAfcMaps = 0, nAllOrNone = 0;
  for (let j = 0; j < 1000; j++) {
    const pre = [...Array(16).keys()];
    for (let i = 15; i > 0; i--) { const k = randInt(i + 1); [pre[i], pre[k]] = [pre[k], pre[i]]; }
    const r = scanMap(pre);
    P('maprand[' + j + ']', 'prefix=' + pre.join('.') + ',generation=' + r.gen + ',afc=' + r.afc + ',afc_all_or_none_allowed=' + r.allOrNone);
    totGen += r.gen; totAfc += r.afc; if (r.gen > 0) nGenMaps++; if (r.afc > 0) nAfcMaps++; if (r.allOrNone) nAllOrNone++;
  }
  P('maprand_total_generation_readings', totGen);
  P('maprand_total_afc_readings', totAfc);
  P('maprand_maps_with_generation', nGenMaps);
  P('maprand_maps_with_afc', nAfcMaps);
  P('maprand_maps_all_or_none_property_true', nAllOrNone);
}

// ---------- charge ----------
const readQ6 = s => 6 * ((s >> 3) & 1) + 2 * ((s & 1) + ((s >> 1) & 1) + ((s >> 2) & 1)) - 6;
const classOf = s => ((s >> 3) & 1) * 4 + ((s & 1) + ((s >> 1) & 1) + ((s >> 2) & 1));
function chargeMatches(pre) {
  let every = true; const cs = new Array(8).fill(0), rs = new Array(8).fill(0); let ts = 0, tr = 0;
  for (let s = 0; s < 16; s++) {
    const q = CH[pre[s]], r = readQ6(s);
    if (q !== r) every = false;
    cs[classOf(s)] += q; rs[classOf(s)] += r; ts += q; tr += r;
  }
  let cls = true; for (let i = 0; i < 8; i++) if (cs[i] !== rs[i]) cls = false;
  return { every, cls, all: ts === tr };
}
{
  let e = 0, c = 0, a = 0;
  for (const mp of prefix96) { const r = chargeMatches(mp.pre); if (r.every) e++; if (r.cls) c++; if (r.all) a++; }
  P('charge96_match_every_state', e);
  P('charge96_match_class_sums', c);
  P('charge96_match_total_sum', a);
}

// ---------- affine prefix maps ----------
{
  const par4 = x => { x ^= x >> 2; x ^= x >> 1; return x & 1; };
  const popc = x => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
  const invertible = rows => {
    const r = rows.slice(); let rank = 0;
    for (let col = 0; col < 4; col++) {
      let p = -1; for (let i = rank; i < 4; i++) if ((r[i] >> col) & 1) { p = i; break; }
      if (p < 0) return false;
      [r[rank], r[p]] = [r[p], r[rank]];
      for (let i = 0; i < 4; i++) if (i !== rank && ((r[i] >> col) & 1)) r[i] ^= r[rank];
      rank++;
    }
    return true;
  };
  let nMaps = 0, nPar = 0, nEvery = 0, nEveryPar = 0, nCls = 0, nClsPar = 0;
  const everyList = [];
  const pre = new Array(16);
  for (let r0 = 0; r0 < 16; r0++) for (let r1 = 0; r1 < 16; r1++) for (let r2 = 0; r2 < 16; r2++) for (let r3 = 0; r3 < 16; r3++) {
    const rows = [r0, r1, r2, r3];
    if (!invertible(rows)) continue;
    for (let c = 0; c < 16; c++) {
      nMaps++;
      let d0 = -1, inPar = true;
      for (let s = 0; s < 16; s++) {
        const p = (par4(rows[0] & s) ^ (c & 1)) | ((par4(rows[1] & s) ^ ((c >> 1) & 1)) << 1) |
                  ((par4(rows[2] & s) ^ ((c >> 2) & 1)) << 2) | ((par4(rows[3] & s) ^ ((c >> 3) & 1)) << 3);
        pre[s] = p;
        const d = popc(p) & 1 ^ (popc(s) & 1);
        if (d0 < 0) d0 = d; else if (d !== d0) inPar = false;
      }
      if (inPar) nPar++;
      const r = chargeMatches(pre);
      if (r.every) { nEvery++; if (inPar) nEveryPar++; everyList.push('A_rows(bitmask over n0n1n2beat)=' + rows.map(x => x.toString(2).padStart(4, '0').split('').reverse().join('')).join('/') + ',c=' + [0, 1, 2, 3].map(i => (c >> i) & 1).join('') + ',parity_class=' + inPar); }
      if (r.cls) { nCls++; if (inPar) nClsPar++; }
    }
  }
  P('affine_maps', nMaps);
  P('affine_parity_class', nPar);
  P('affine_match_every_state', nEvery);
  P('affine_match_every_state_in_parity_class', nEveryPar);
  P('affine_match_class_sums', nCls);
  P('affine_match_class_sums_in_parity_class', nClsPar);
  everyList.sort();
  P('affine_match_every_state_list', everyList.length ? everyList.join(' ; ') : '(none)');
}

// ---------- group part ----------
const NN = 32;
const mat = () => ({ re: new Int32Array(NN * NN), im: new Int32Array(NN * NN) });
function mmul(A, B) {
  const C = mat();
  for (let i = 0; i < NN; i++) for (let k = 0; k < NN; k++) {
    const ar = A.re[i * NN + k], ai = A.im[i * NN + k];
    if (!ar && !ai) continue;
    for (let j = 0; j < NN; j++) {
      const br = B.re[k * NN + j], bi = B.im[k * NN + j];
      if (!br && !bi) continue;
      C.re[i * NN + j] += ar * br - ai * bi;
      C.im[i * NN + j] += ar * bi + ai * br;
    }
  }
  return C;
}
const PA = {
  I: [[[1, 0], [0, 0]], [[0, 0], [1, 0]]],
  X: [[[0, 0], [1, 0]], [[1, 0], [0, 0]]],
  Y: [[[0, 0], [0, -1]], [[0, 1], [0, 0]]],
  Z: [[[1, 0], [0, 0]], [[0, 0], [-1, 0]]],
};
function kron(ops) { // qubit 0 is the most significant index bit
  const M = mat();
  for (let r = 0; r < NN; r++) for (let c = 0; c < NN; c++) {
    let re = 1, im = 0;
    for (let k = 0; k < 5; k++) {
      const e = PA[ops[k]][(r >> (4 - k)) & 1][(c >> (4 - k)) & 1];
      const nre = re * e[0] - im * e[1], nim = re * e[1] + im * e[0];
      re = nre; im = nim;
      if (!re && !im) break;
    }
    M.re[r * NN + c] = re; M.im[r * NN + c] = im;
  }
  return M;
}
const G = [];
for (let k = 0; k < 5; k++) {
  const x = [], y = [];
  for (let q = 0; q < 5; q++) { x.push(q < k ? 'Z' : q === k ? 'X' : 'I'); y.push(q < k ? 'Z' : q === k ? 'Y' : 'I'); }
  G.push(kron(x)); G.push(kron(y));
}
// 2 H_k = i G(2k) G(2k+1)
const H2 = [];
for (let k = 0; k < 5; k++) {
  const M = mmul(G[2 * k], G[2 * k + 1]);
  const R = mat();
  for (let i = 0; i < NN * NN; i++) { R.re[i] = -M.im[i]; R.im[i] = M.re[i]; }
  H2.push(R);
}
// check eigenvalue +1/2 on b_k true, literal convention (|0> = true)
function hCheck(Qtrue) {
  for (let k = 0; k < 5; k++) for (let i = 0; i < NN; i++) {
    for (let j = 0; j < NN; j++) if (j !== i && (H2[k].re[i * NN + j] || H2[k].im[i * NN + j])) return false;
    const q = (i >> (4 - k)) & 1, isTrue = q === Qtrue;
    if (H2[k].im[i * NN + i] !== 0) return false;
    if (H2[k].re[i * NN + i] !== (isTrue ? 1 : -1)) return false;
  }
  return true;
}
const hLiteral = hCheck(0);
const hFlipped = hCheck(1);
const QTRUE = hLiteral ? 0 : 1;
P('check_H_eigenvalue_literal_qubit0_is_true', hLiteral);
P('check_H_eigenvalue_with_qubit1_is_true', hFlipped);
P('check_H_adopted_qubit_value_for_true', QTRUE);
const basisIdx = w => { let i = 0; for (let k = 0; k < 5; k++) i |= (bit(w, k) ? QTRUE : 1 - QTRUE) << (4 - k); return i; };
// Gamma
let Pm = G[0];
for (let a = 1; a < 10; a++) Pm = mmul(Pm, G[a]);
{
  const t = basisIdx(31);
  const pr = Pm.re[t * NN + t], pi_ = Pm.im[t * NN + t];
  // c*P at (t,t) must be +1 with c in {i,-i}
  const c = pi_ === -1 ? [0, 1] : [0, -1];
  var Gam = mat();
  for (let i = 0; i < NN * NN; i++) { Gam.re[i] = c[0] * Pm.re[i] - c[1] * Pm.im[i]; Gam.im[i] = c[0] * Pm.im[i] + c[1] * Pm.re[i]; }
  const sq = mmul(Gam, Gam);
  let sqI = true, diag = true, match = true;
  for (let i = 0; i < NN; i++) for (let j = 0; j < NN; j++) {
    if (sq.re[i * NN + j] !== (i === j ? 1 : 0) || sq.im[i * NN + j] !== 0) sqI = false;
    if (i !== j && (Gam.re[i * NN + j] || Gam.im[i * NN + j])) diag = false;
  }
  for (let w = 0; w < 32; w++) { const i = basisIdx(w); if ((Gam.re[i * NN + i] === 1 && Gam.im[i * NN + i] === 0) !== ALLOWED_TRUE[w]) match = false; }
  P('check_P_diag_at_all_true', pr + ',' + pi_);
  P('check_Gamma_squared_is_identity', sqI);
  P('check_Gamma_diagonal', diag);
  P('check_Gamma_plus1_exactly_on_allowed_words', match);
}
// 45 generators (scaled by 2: G(a)G(b) = [G(a),G(b)]/2; the true generator is that over 2)
const GEN = [];
for (let a = 0; a < 10; a++) for (let b = a + 1; b < 10; b++) GEN.push(mmul(G[a], G[b]));
P('generator_count', GEN.length);
// S: the words used
const S = [];
for (let k = 0; k < 16; k++) { const s = ORD[k]; for (let x = 0; x < 2; x++) { const w = s | (x << 4); if (ALLOWED[w]) S.push(w); } }
const SI = S.map(basisIdx);
const inS = new Set(SI);
P('group_basis_size', S.length);
{
  let viol = 0;
  for (const g of GEN) for (let v = 0; v < NN; v++) { if (!inS.has(v)) continue; for (let u = 0; u < NN; u++) { if (inS.has(u)) continue; if (g.re[u * NN + v] || g.im[u * NN + v]) viol++; } }
  P('control_c2_generator_entries_leaving_the_sixteen', viol);
}
// labels
const b = (w, i) => bit(w, i);
const LAB = {
  K1: w => String(b(w, 0) ^ b(w, 1) ^ b(w, 2)),
  K2: w => '' + b(w, 0) + b(w, 1) + b(w, 2),
  K3: w => String(b(w, 3)),
  K4: w => b(w, 3) + ',' + SC[w],
  K5: w => String(b(w, 1)),
};
LAB['K1+K3'] = w => LAB.K1(w) + '|' + LAB.K3(w);
LAB['K2+K3'] = w => LAB.K2(w) + '|' + LAB.K3(w);
LAB['K1+K5'] = w => LAB.K1(w) + '|' + LAB.K5(w);
LAB['K3+K5'] = w => LAB.K3(w) + '|' + LAB.K5(w);
const LNAMES = ['K1', 'K2', 'K3', 'K4', 'K5', 'K1+K3', 'K2+K3', 'K1+K5', 'K3+K5'];

function rankOf(rows, nc) {
  const gcd = (x, y) => { x = x < 0n ? -x : x; y = y < 0n ? -y : y; while (y) { [x, y] = [y, x % y]; } return x; };
  const R = rows.map(r => r.map(BigInt));
  let rank = 0;
  for (let col = 0; col < nc && rank < R.length; col++) {
    let p = -1; for (let i = rank; i < R.length; i++) if (R[i][col] !== 0n) { p = i; break; }
    if (p < 0) continue;
    [R[rank], R[p]] = [R[p], R[rank]];
    const pv = R[rank][col];
    for (let i = rank + 1; i < R.length; i++) {
      const f = R[i][col]; if (f === 0n) continue;
      let row = R[i].map((x, j) => x * pv - f * R[rank][j]);
      let g = 0n; for (const x of row) g = gcd(g, x);
      if (g > 1n) row = row.map(x => x / g);
      R[i] = row;
    }
    rank++;
  }
  return rank;
}
function constraintRows(labelFn) {
  const rows = [];
  for (let a = 0; a < S.length; a++) for (let c = 0; c < S.length; c++) {
    if (labelFn && labelFn(S[a]) === labelFn(S[c])) continue;
    const re = GEN.map(g => g.re[SI[a] * NN + SI[c]]), im = GEN.map(g => g.im[SI[a] * NN + SI[c]]);
    if (re.some(x => x)) rows.push(re);
    if (im.some(x => x)) rows.push(im);
  }
  return rows;
}
const rankAll = rankOf(constraintRows(null), 45);
P('group_span_real_dimension', rankAll);
for (const L of LNAMES) {
  const rc = rankOf(constraintRows(LAB[L]), 45);
  P('subspace_dim[' + L + ']', rankAll - rc);
}

// roots
const ROOTS = [];
for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) for (const si of [1, -1]) for (const sj of [1, -1])
  ROOTS.push({ i, j, si, sj, opp: si !== sj });
P('root_count', ROOTS.length);
const SETS = {
  SM: r => r.opp && ((r.i < 3 && r.j < 3) || (r.i === 3 && r.j === 4)),
  SU5: r => r.opp,
  PS: r => (r.j < 3) || (r.i >= 3),
};
function applyRoot(r, w) {
  const okI = r.si === 1 ? !bit(w, r.i) : !!bit(w, r.i);
  const okJ = r.sj === 1 ? !bit(w, r.j) : !!bit(w, r.j);
  if (!(okI && okJ)) return -1;
  return w ^ (1 << r.i) ^ (1 << r.j);
}
const Sset = new Set(S);
let outOfS = 0;
function keeps(r, lf) {
  for (const w of S) {
    const w2 = applyRoot(r, w);
    if (w2 < 0) continue;
    if (!Sset.has(w2)) { outOfS++; continue; }
    if (lf(w) !== lf(w2)) return false;
  }
  return true;
}
for (const sn of Object.keys(SETS)) {
  const rs = ROOTS.filter(SETS[sn]);
  P('roots_in_set[' + sn + ']', rs.length);
  for (const L of LNAMES) P('roots_keep[' + sn + '][' + L + ']', rs.every(r => keeps(r, LAB[L])));
}
P('roots_moving_out_of_the_words', outOfS);
{
  const f = rs => rs.filter(r => keeps(r, LAB.K1) && !keeps(r, LAB.K2)).length;
  P('roots_keep_K1_not_K2[all]', f(ROOTS));
  for (const sn of Object.keys(SETS)) P('roots_keep_K1_not_K2[' + sn + ']', f(ROOTS.filter(SETS[sn])));
}

// controls
{
  let nz = 0;
  for (const L of LNAMES) {
    const vals = new Set(); for (let w = 0; w < 32; w++) vals.add(LAB[L](w));
    for (const v of vals) {
      const Pr = mat();
      for (let w = 0; w < 32; w++) if (LAB[L](w) === v) { const i = basisIdx(w); Pr.re[i * NN + i] = 1; }
      for (let k = 0; k < 5; k++) {
        const A = mmul(H2[k], Pr), B = mmul(Pr, H2[k]);
        for (let i = 0; i < NN * NN; i++) if (A.re[i] !== B.re[i] || A.im[i] !== B.im[i]) nz++;
      }
    }
  }
  P('control_c1_nonzero_commutator_entries_H_vs_label_projectors', nz);
}
{
  const n = S.length;
  const roots = ROOTS.filter(r => SETS.SM(r) && r.i < 3 && r.j < 3);
  const vals = new Set(S.map(LAB.K2));
  let nzPairs = 0;
  for (const r of roots) {
    const R = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let c = 0; c < n; c++) { const w2 = applyRoot(r, S[c]); if (w2 >= 0) { const a = S.indexOf(w2); if (a >= 0) R[a][c] = 1; } }
    for (const v of vals) {
      const pr = S.map(w => (LAB.K2(w) === v ? 1 : 0));
      let nz = 0;
      for (let a = 0; a < n; a++) for (let c = 0; c < n; c++) if (R[a][c] * pr[c] - pr[a] * R[a][c] !== 0) nz++;
      if (nz) nzPairs++;
    }
  }
  P('control_c3_SM_roots_in_012', roots.length);
  P('control_c3_root_projector_pairs_not_commuting', nzPairs);
}

console.log(out.join('\n'));
