// G5 comparator, run 3 (g5_compare2.mjs adapted to enumerate3.mjs's output; what changed is listed below), for conformance/unify/A9A_LOCAL_STATE_STAKE_2.md (frozen 2082dcf2) section 7, gate G5, as
// amendment 2 (conformance/unify/A9A_LOCAL_STATE_AMEND2.md, e2868459) rules it: the box C1..C15 and the entries
// D1..D12 of second/BRIEF2.md, computed blind by enumerate2.mjs, against the exact values of Lean
// (lean/CIRISHolon/LocalState.lean, read as text, no build) and of the stake and amendment 1.
// Written by the forward study (2026-12-19); the comparator has seen the Lean, the instrument has not.
// It computes no channel, no beat, no record. What it computes: the closed forms the Lean statements give at the
// item's turn (cos k theta from (cos, sin), by de Moivre in exact rationals), section 5's integers, the sector
// projection P E_fg P of a matrix unit (relabelling and sign, to apply a Lean statement stated on sector inputs), and
// the instrument's OWN reported maps (C8, C9: every matrix unit's output) applied linearly to sector inputs, to check
// the instrument's verdicts against its own exact entries. Nothing it computes is compared with itself.
// Changed from g5_compare2.mjs, only where enumerate3's layout changed, and the new check the run-3 brief asks:
//  (a) the certificate's text is now "every input P|f><g|P checked on every entry" and the shortcuts end "(full space)":
//      the list of verdicts that cannot be checked from the output is rebuilt for these texts (it replaces run 2's CAVEAT);
//  (b) enumerate3 prints differenceAtFirstFailingInput for every "differs" of C8, C10, C13 (i): each printed verdict is
//      checked against its printed entries, independently of the instrument's selfCheck: nonzero entries for "differs";
//      the HS^2 recomputed from them (every entry at N <= 2; at N = 3 rows at sorted tuples, each row weighted by its
//      orbit size, as the representation states); at C8 the printed entries are also compared with the difference that
//      the instrument's own matrix-unit outputs give at the printed first input;
//  (c) the case outside walker_kept_not_divisible's hcard (sigma_z, per walker, N = 2, minus) is printed as an
//      OBSERVATION outside the stake, gating nothing;
//  (d) the instrument's own selfCheck tallies are printed beside ours, not used.
// When a difference block carries no entries (the compact extract), check (b) is reported as not run for it.
// Usage: node g5_compare3.mjs <enumerate3 output.json> [<P-M copy output.json>]
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const buf = readFileSync(process.argv[2]);
const J = JSON.parse(buf.toString('utf8'));
const B = J.box, D = J.entries, X = J.extras;
console.log(`input ${process.argv[2]}`);
console.log(`input sha256 ${createHash('sha256').update(buf).digest('hex')} (${buf.length} bytes)`);

// ------------------------------------------------------------------ exact numbers: Q(sqrt2, sqrt3) + i Q(sqrt2, sqrt3)
const ab = (x) => (x < 0n ? -x : x);
const gcd = (a, b) => { a = ab(a); b = ab(b); while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
const qp = (s) => { s = String(s); const [a, b] = s.split('/'); return Q(BigInt(a), b === undefined ? 1n : BigInt(b)); };
const qadd = (x, y) => Q(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
const qmul = (x, y) => Q(x[0] * y[0], x[1] * y[1]);
const qneg = (x) => [-x[0], x[1]];
const qz = (x) => x[0] === 0n;
const qs = (x) => (x[1] === 1n ? `${x[0]}` : `${x[0]}/${x[1]}`);
// a number: 8 rationals, re over 1, r2, r3, r6, then im over the same
const ZERO = () => Array.from({ length: 8 }, () => [0n, 1n]);
const num = (o) => { if (typeof o === 'number' || typeof o === 'string') { const z = ZERO(); z[0] = qp(o); return z; } return [...o.re.map(qp), ...o.im.map(qp)]; };
const R = (n, d = 1n) => { const z = ZERO(); z[0] = Q(BigInt(n), BigInt(d)); return z; };
const add = (x, y) => x.map((v, k) => qadd(v, y[k]));
const neg = (x) => x.map(qneg);
const sub = (x, y) => add(x, neg(y));
// basis products: 1, r2, r3, r6 ; r2 r2 = 2, r3 r3 = 3, r6 r6 = 6, r2 r3 = r6, r2 r6 = 2 r3, r3 r6 = 3 r2
const MT = [[[0, 1n], [1, 1n], [2, 1n], [3, 1n]], [[1, 1n], [0, 2n], [3, 1n], [2, 2n]], [[2, 1n], [3, 1n], [0, 3n], [1, 3n]], [[3, 1n], [2, 2n], [1, 3n], [0, 6n]]];
const mul = (x, y) => {
  const z = ZERO();
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
    const [k, f] = MT[a][b];
    const rr = qmul(qmul(x[a], y[b]), [f, 1n]), ii = qmul(qmul(x[4 + a], y[4 + b]), [f, 1n]);
    const ri = qmul(qmul(x[a], y[4 + b]), [f, 1n]), ir = qmul(qmul(x[4 + a], y[b]), [f, 1n]);
    z[k] = qadd(z[k], qadd(rr, qneg(ii))); z[4 + k] = qadd(z[4 + k], qadd(ri, ir));
  }
  return z;
};
const isZ = (x) => x.every(qz);
const eq = (x, y) => isZ(sub(x, y));
const show = (x) => {
  const bs = ['', ' sqrt2', ' sqrt3', ' sqrt6']; const t = [];
  for (let k = 0; k < 4; k++) if (!qz(x[k])) t.push(`${qs(x[k])}${bs[k]}`);
  for (let k = 0; k < 4; k++) if (!qz(x[4 + k])) t.push(`i ${qs(x[4 + k])}${bs[k]}`);
  return t.length ? t.join(' + ') : '0';
};
const sq2 = () => { const z = ZERO(); z[1] = [1n, 1n]; return z; };
const sq3 = () => { const z = ZERO(); z[2] = [1n, 1n]; return z; };
const I = (x) => { const z = ZERO(); for (let k = 0; k < 4; k++) { z[4 + k] = x[k]; z[k] = qneg(x[4 + k]); } return z; };
const cpow = (c, s, k) => { // (c + i s)^k, c, s rational: returns [re, im] rationals
  let re = [1n, 1n], im = [0n, 1n];
  for (let t = 0; t < Math.abs(k); t++) [re, im] = [qadd(qmul(re, c), qneg(qmul(im, s))), qadd(qmul(re, s), qmul(im, c))];
  if (k < 0) im = qneg(im);
  return [re, im];
};
const TURN = { T1: [Q(4n, 5n), Q(3n, 5n)], T2: [Q(12n, 13n), Q(5n, 13n)], T0: [Q(1n), Q(0n)] };
const cosk = (T, k) => { const z = ZERO(); z[0] = cpow(TURN[T][0], TURN[T][1], k)[0]; return z; };
const pw = (x, n) => { let r = R(1); for (let t = 0; t < n; t++) r = mul(r, x); return r; };

// ------------------------------------------------------------------ the log
const tally = { HOLD: 0, DIFF: 0, MISSING: 0, INCONSISTENT: 0 };
const lines = [];
const out = (s) => { lines.push(s); console.log(s); };
const check = (cond, what, detail = '') => { tally[cond ? 'HOLD' : 'DIFF']++; out(`${cond ? 'HOLD' : 'DIFF'} ${what}${detail ? ' :: ' + detail : ''}`); return cond; };
const missing = (what) => { tally.MISSING++; out(`MISSING ${what}`); };
const info = (s) => out(`INFO ${s}`);
const incons = (what) => { tally.INCONSISTENT++; out(`INCONSISTENT ${what}`); };
const get = (o, path) => path.split('/').reduce((a, k) => (a === undefined || a === null ? undefined : a[k]), o);
const need = (path, root = J) => { const v = get(root, path); if (v === undefined) missing(path); return v; };

// ================================================================== 1. presence: every item C1..C15, D1..D12
out('== 1. presence (amendment 2, section 5, item 1)');
const ROWS = ['fine_oneWord_N1', 'fine_oneWord_N2', 'fine_oneWord_N3', 'walk_oneWord_N1', 'walk_oneWord_N2', 'walk_oneWord_N3', 'fine_twoWords_N2', 'fine_words2+1_N3', 'fine_threeWords_N3'];
const COLS = ['none', 'site', 'walker'];
const READS = ['spin', 'walkOn', 'walkAll', 'siteDegenerate'];
const PL = ['perWalker', 'perSite'];
const SEC = ['plus', 'minus'];
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
let pres0 = tally.MISSING;
for (const r of ROWS) for (const c of COLS) {
  for (const f of ['labelledSize', 'plusRank', 'minusRank']) need(`box/C1/${r}/${c}/${f}`);
  for (const s of SEC) for (const f of ['QQequalsGQ', 'traceOverG', 'rankModP_2p31m1', 'rankModP_1e9p7', 'allThreeAgree']) need(`box/C3/${r}/${c}/${s}/${f}`);
}
for (const cell of ['fine', 'walk']) for (const n of [1, 2, 3]) need(`box/C2/${cell}/N${n}`);
for (const cell of ['fine', 'walk']) for (const n of [2, 3]) for (const c of ['none', 'walker']) { need(`box/C4/${cell}_N${n}_${c}/entries`); need(`box/C4/${cell}_N${n}_${c}/maximumNonzeroEntries`); }
const C5reads = [...['sz', 'sx'].map((a) => `fine/${a}`), ...READS.map((a) => `walk/${a}`)];
for (const rd of C5reads) for (const T of ['T1', 'T2']) for (const p of PL) for (const n of [2, 3]) {
  const a = need(`box/C5/read/${rd}/${T}/${p}/N${n}`); if (a && a.length !== fact(n)) missing(`box/C5/read/${rd}/${T}/${p}/N${n}: ${a.length} permutations of ${fact(n)}`);
}
for (const s of ['sz', 'sx']) for (const n of [2, 3]) need(`box/C5/oneBodyPair/${s}/N${n}`);
for (const n of [2, 3]) need(`box/C5/twoBodyPair/sz_x_sx/N${n}`);
for (const k of ['labelRead/T1', 'labelRead/T2', 'labelCharge', 'labelPair']) { need(`box/C6/${k}/nonzeroEntries`); need(`box/C6/${k}/HS2`); }
for (const g of ['fine_sz', 'fine_sx', ...READS.map((a) => `walk_${a}`)]) for (const T of ['T1', 'T2']) for (const p of PL) for (const n of [2, 3]) for (const s of SEC) { need(`box/C7/${g}/${T}/${p}/N${n}/${s}/nonzeroEntries`); need(`box/C7/${g}/${T}/${p}/N${n}/${s}/HS2`); }
for (const a of ['sz', 'sx']) for (const p of PL) for (const T of ['T1', 'T2', 'T0']) for (const n of [1, 2, 3]) {
  for (const m of ['kept', 'fresh']) { const o = need(`box/C8/${a}/${p}/${T}/N${n}/${m}`); if (o && Object.keys(o).length !== 4 ** n) missing(`box/C8/${a}/${p}/${T}/N${n}/${m}: ${Object.keys(o).length} matrix units of ${4 ** n}`); }
  for (const s of SEC) need(`box/C8/${a}/${p}/${T}/N${n}/sectors/${s}`);
}
for (const p of PL) for (const rd of READS) for (const T of ['T1', 'T2', 'T0']) for (const m of ['kept', 'fresh']) { const o = need(`box/C9/${p}/${rd}/${T}/${m}`); if (o && Object.keys(o).length !== 36) missing(`box/C9/${p}/${rd}/${T}/${m}: ${Object.keys(o).length} of 36`); }
for (const n of [2, 3]) for (const s of SEC) for (const rd of READS) for (const p of PL) for (const T of ['T1', 'T2', 'T0']) for (const q of ['keptEqualsFresh', 'keptEqualsLoneWalkerCarried', 'keptLeavesRhoUnchanged']) need(`box/C10/N${n}/${s}/${rd}/${p}/${T}/${q}/status`);
for (const s of SEC) { need(`box/C11/${s}/inputProjectionIsFixedByP`); for (const T of ['T1', 'T2']) for (const rd of READS) for (const m of ['keptPerSite', 'loneCarriedPerSite', 'keptPerWalker', 'freshPerWalker', 'freshPerSite']) need(`box/C11/${s}/${T}/${rd}/${m}`); }
const FAM = { E: ['spin', 'walkAll', 'siteDegenerate'], Z: READS, N: READS };
for (const [fam, rds] of Object.entries(FAM)) for (const s of SEC) {
  const blocks = fam === 'E' ? rds.map((rd) => [`box/C12/E/${s}/${rd}`, [rd]]) : [[`box/C12/${fam}/${s}`, rds]];
  for (const [bp, runReads] of blocks) {
    const pats = need(`${bp}/patterns`); if (pats && pats.length !== 8) missing(`${bp}/patterns: ${pats.length} of 8`);
    for (const st of ['even', 'odd']) { need(`${bp}/${st}/traceOfState`); need(`${bp}/${st}/PrhoPequalsRho`); const pm = need(`${bp}/${st}/pairMarginals`); if (pm && pm.length !== 3) missing(`${bp}/${st}/pairMarginals: ${pm.length} of 3`); }
    need(`${bp}/pairMarginalEvenEqualsOdd`);
    for (const rd of runReads) for (const p of PL) for (const T of ['T1', 'T2', 'T0']) {
      for (const r of ['recordEven', 'recordOdd']) { const a = need(`${bp}/runs/${rd}/${p}/${T}/${r}`); if (a && a.length !== 64) missing(`${bp}/runs/${rd}/${p}/${T}/${r}: ${a.length} of 64 entries`); }
      need(`${bp}/runs/${rd}/${p}/${T}/HS2ofDifference`);
    }
  }
}
for (const p of PL) for (const T of ['T1', 'T2']) {
  for (const n of [1, 2, 3]) for (const s of SEC) need(`box/C13/${p}/${T}/kept_leaves_rho_unchanged/N${n}/${s}`);
  const rec = need(`box/C13/${p}/${T}/records`);
  if (rec) for (const k of ['f=(0,0),(0,1),(1,0)|plus', 'f=(0,0),(0,1),(1,0)|minus', 'f=(0,0),(1,0),(2,0)|plus', 'f=(0,0),(1,0),(2,0)|minus',
    ...['E', 'Z', 'N'].flatMap((f) => SEC.flatMap((s) => ['even', 'odd'].map((st) => `C12 ${f} ${s} ${st}`)))]) if (!rec[k]) missing(`box/C13/${p}/${T}/records/${k}`);
  need(`box/C13/${p}/${T}/allRecordsEqual`);
}
for (const n of [2, 3]) for (const s of SEC) for (const rd of READS) for (const T of ['T1', 'T2']) need(`box/C15/N${n}/${s}/${rd}/${T}/status`);
for (let k = 1; k <= 8; k++) for (const m of ['kept', 'fresh']) need(`entries/D${k}/${m}`);
for (const k of [9, 10, 11]) for (const s of SEC) for (const m of ['kept', 'loneCarried']) need(`entries/D${k}/${s}/${m}`);
const D12keys = [...PL.flatMap((p) => ['Z', 'N'].flatMap((f) => READS.flatMap((rd) => SEC.map((s) => `${p}|${rd}|family ${f}|${s}`)))),
  ...PL.flatMap((p) => FAM.E.flatMap((rd) => SEC.map((s) => `${p}|${rd}|family E|${s}`)))];
for (const k of D12keys) for (const st of ['even', 'odd']) for (const e of ['rec[000,100]', 'rec[000,111]']) if (!get(D, `D12`)?.[k]?.[st]?.[e]) missing(`entries/D12/${k}/${st}/${e}`);
for (const w of ['entriesT2', 'entriesTX']) for (let k = 1; k <= 12; k++) need(`extras/${w}/D${k}`);
out(`presence: ${tally.MISSING - pres0} missing`);

// ================================================================== 2. section 5's integers, sector_rank, the rank method
out('== 2. section 5 (every row, every column, both Q1 columns), sector_rank_plus / sector_rank_minus, C3');
const S5 = { // stake section 5: labelled / multiset / exclusion, per column; walker (b) where staked
  fine_oneWord_N1: { none: [2, 2, 2], site: [4, 4, 4], walker: [4, 4, 4], b: 4 },
  fine_oneWord_N2: { none: [4, 3, 1], site: [8, 6, 2], walker: [16, 10, 6], b: 4 },
  fine_twoWords_N2: { none: [4, 4, 4], site: [8, 8, 8], walker: [16, 16, 16] },
  fine_oneWord_N3: { none: [8, 4, 0], site: [16, 8, 0], walker: [64, 20, 4], b: 0 },
  'fine_words2+1_N3': { none: [8, 6, 2], site: [16, 12, 4], walker: [64, 40, 24] },
  fine_threeWords_N3: { none: [8, 8, 8], site: [16, 16, 16], walker: [64, 64, 64] },
  walk_oneWord_N3: { none: [216, 56, 20], site: [1728, 448, 160], walker: [1728, 364, 220], b: 160 },
};
for (const [row, cols] of Object.entries(S5)) {
  for (const c of COLS) {
    const e = B.C1?.[row]?.[c]; if (!e) continue;
    const got = [e.labelledSize, e.plusRank, e.minusRank];
    check(got.join('/') === cols[c].join('/'), `section 5, ${row}, ${c}: labelled / plus rank / minus rank`, `instrument ${got.join(' / ')}; stake ${cols[c].join(' / ')}`);
  }
  if (cols.b !== undefined) {
    const [cell, , n] = row.split('_');
    const got = B.C2?.[cell]?.[n];
    check(got === cols.b, `section 5, ${row}, walker (b) exclusion (C2)`, `instrument ${got}; stake ${cols.b}`);
  }
}
const binom = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
for (const cell of ['fine', 'walk']) for (const n of [1, 2, 3]) {
  const V = cell === 'fine' ? 1 : 3, row = `${cell}_oneWord_N${n}`;
  for (const [c, K] of [['none', 2 * V], ['walker', 4 * V]]) {
    const e = B.C1[row][c];
    check(e.plusRank === binom(K + n - 1, n), `sector_rank_plus (LocalState.lean, proved), ${row}, ${c} (card C = ${K})`, `instrument ${e.plusRank}; Lean card (SetIdx C N .multiset) = C(${K + n - 1},${n}) = ${binom(K + n - 1, n)}`);
    check(e.minusRank === binom(K, n), `sector_rank_minus (LocalState.lean, proved), ${row}, ${c} (card C = ${K})`, `instrument ${e.minusRank}; Lean card (SetIdx C N .exclusion) = C(${K},${n}) = ${binom(K, n)}`);
    check(e.labelledSize === K ** n, `card_labelled (proved), ${row}, ${c}`, `instrument ${e.labelledSize}; Lean ${K}^${n} = ${K ** n}`);
    if (n >= 2) check(e.plusRank < e.labelledSize && e.minusRank < e.labelledSize, `sectorProj_ne_one (proved; N >= 2, card C >= 2), ${row}, ${c}: neither projector is the identity`, `ranks ${e.plusRank}, ${e.minusRank} against size ${e.labelledSize}`);
  }
  if (!S5[row]) {
    const e = B.C1[row].site;
    info(`${row}, site: instrument ${e.labelledSize} / ${e.plusRank} / ${e.minusRank}; not a row of section 5 (jointCount's formula gives ${(2 * V) ** n * 2 ** V} / ${binom(2 * V + n - 1, n) * 2 ** V} / ${binom(2 * V, n) * 2 ** V}; no Lean statement ties the per-site projector's rank to it); reported, not compared`);
    info(`${row}, walker (b) (C2): instrument ${B.C2[cell][`N${n}`]}; not staked (exclModeCount formula ${binom(2 * V, n) * 2 ** n})`);
  }
}
for (const r of ROWS) for (const c of COLS) for (const s of SEC) {
  const e = B.C3[r][c][s], rk = B.C1[r][c][`${s}Rank`];
  check(e.QQequalsGQ === true && e.allThreeAgree === true && e.traceOverG === String(rk) && e.rankModP_2p31m1 === rk && e.rankModP_1e9p7 === rk,
    `C3 rank method, ${r}, ${c}, ${s}: Q Q = |G| Q exact, trace Q / |G|, GF(2^31 - 1), GF(10^9 + 7) agree with C1`,
    `QQ=|G|Q ${e.QQequalsGQ}, trace/|G| ${e.traceOverG}, p1 ${e.rankModP_2p31m1}, p2 ${e.rankModP_1e9p7}, |G| ${e.groupOrder}, C1 ${rk}`);
}

// ================================================================== 3. controls expected zero (c1 .. c7) and the expected nonzero
out('== 3. controls c1..c7 (expected zero) and the stake\'s expected nonzero');
for (const [k, v] of Object.entries(B.C4)) check(v.maximumNonzeroEntries === 0 && v.entries.every((e) => e[1] === 0), `c1 (C4), ${k}: P_minus |f> on every point with a repeated carried mode`, `${v.repeatedPoints} points, maximum nonzero entries ${v.maximumNonzeroEntries}`);
const allZeroPerms = (arr) => arr.every((x) => x.nonzeroEntries === 0 && isZ(num(x.HS2)));
for (const rd of C5reads) for (const T of ['T1', 'T2']) for (const p of PL) for (const n of [2, 3]) {
  const a = B.C5.read; const [g, r] = rd.split('/');
  check(allZeroPerms(a[g][r][T][p][`N${n}`]), `c2 (C5) / frameRead_relabel${p === 'perSite' ? ' (per site: relabelS_siteFrameRead)' : ''} (proved, every theta), one-A read ${rd}, ${T}, ${p}, N = ${n}: [relabelling, read] = 0 for every permutation`);
}
for (const s of ['sz', 'sx']) for (const n of [2, 3]) check(allZeroPerms(B.C5.oneBodyPair[s][`N${n}`]), `C5 / pairEnc_relabel (proved), one-body encounter s = ${s}, N = ${n}: commutator 0 for every permutation`);
for (const n of [2, 3]) check(allZeroPerms(B.C5.twoBodyPair.sz_x_sx[`N${n}`]), `C5 / pairEncW_relabel (proved), two-body encounter W = sigma_z (x) sigma_x, N = ${n}: commutator 0 for every permutation`);
for (const k of ['labelRead/T1', 'labelRead/T2', 'labelCharge', 'labelPair']) {
  const v = get(B.C6, k);
  check(v.nonzeroEntries > 0 && !isZ(num(v.HS2)), `expected nonzero (stake: the label-read, label-charge, label-pair commutators; C6), ${k}`, `nonzero entries ${v.nonzeroEntries}, HS^2 ${show(num(v.HS2))}`);
}
for (const g of Object.keys(B.C7)) for (const T of ['T1', 'T2']) for (const p of PL) for (const n of [2, 3]) {
  const v = B.C7[g][T][p][`N${n}`];
  check(SEC.every((s) => v[s].nonzeroEntries === 0 && isZ(num(v[s].HS2))), `c3 (C7) / ${p === 'perSite' ? 'siteBeat_sector_closed' : 'beat_sector_closed'} (proved, every theta), ${g}, ${T}, ${p}, N = ${n}: P T (1 - P) = 0, both sectors`, `the instrument's method: commutation with every relabelling verified (${v.beatCommutesWithEveryRelabelling}), then T (P - P^2)`);
}

// --- C8 still regime: the instrument's own maps, applied to sector inputs
const perms = (n) => (n === 1 ? [[0]] : n === 2 ? [[0, 1], [1, 0]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]);
const sgn = (p) => { let s = 1; for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) s = -s; return s; };
const tuples = (n) => { const r = []; for (let x = 0; x < 2 ** n; x++) r.push(Array.from({ length: n }, (_, i) => (x >> (n - 1 - i)) & 1)); return r; };
const key = (t) => t.join(',');
// P E_fg P as {"h|k": coefficient}: (1/N!^2) sum over pi, sigma of sgn sgn E_{f o pi, g o sigma}
const proj = (f, g, s) => {
  const n = f.length, ps = perms(n), o = {}, d = BigInt(fact(n) ** 2);
  for (const p of ps) for (const q of ps) {
    const h = key(p.map((i) => f[i])), k = key(q.map((i) => g[i]));
    const c = s === 'minus' ? sgn(p) * sgn(q) : 1;
    o[`${h}|${k}`] = add(o[`${h}|${k}`] ?? ZERO(), R(c, d));
  }
  for (const k of Object.keys(o)) if (isZ(o[k])) delete o[k];
  return o;
};
const apply = (map, op) => { // map: instrument's {"h->k": [[row, col, number], ...]}; op: {"h|k": c}
  const o = {};
  for (const [hk, c] of Object.entries(op)) {
    const [h, k] = hk.split('|'); const img = map[`${h}->${k}`];
    if (!img) throw new Error(`no image of ${h}->${k}`);
    for (const [r, cc, v] of img) o[`${r}|${cc}`] = add(o[`${r}|${cc}`] ?? ZERO(), mul(c, num(v)));
  }
  for (const k of Object.keys(o)) if (isZ(o[k])) delete o[k];
  return o;
};
const opSub = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = sub(o[k] ?? ZERO(), v); for (const k of Object.keys(o)) if (isZ(o[k])) delete o[k]; return o; };
const opScale = (a, c) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, mul(c, v)]));
const opZero = (a) => Object.keys(a).length === 0;
const conj = (x) => x.map((v, k) => (k >= 4 ? qneg(v) : v));
const hs2 = (a) => Object.values(a).reduce((acc, v) => add(acc, mul(v, conj(v))), ZERO());
const aOf = (m) => (m === 0 ? 1 : -1); // sigma_z: +1 on spin 0, -1 on spin 1

for (const T of ['T1', 'T2', 'T0']) for (const n of [1, 2, 3]) {
  const c6 = cosk(T, 6), c2 = cosk(T, 2);
  const W = B.C8.sz.perWalker[T][`N${n}`], S = B.C8.sz.perSite[T][`N${n}`];
  // walker_coherence_still (proved, every theta): f all +1, g all -1; kept = cos(6 theta)^N, fresh = cos(2 theta)^(3N), times P E_fg P
  for (const s of SEC) {
    const pe = proj(Array(n).fill(0), Array(n).fill(1), s);
    const k1 = opZero(opSub(apply(W.kept, pe), opScale(pe, pw(c6, n)))), f1 = opZero(opSub(apply(W.fresh, pe), opScale(pe, pw(c2, 3 * n))));
    check(k1 && f1, `walker_coherence_still (proved, every theta), A = sigma_z, ${T}, N = ${n}, ${s}${opZero(pe) ? ' (P E P = 0 here)' : ''}: kept = cos(6 theta)^N P E P, fresh = cos(2 theta)^(3N) P E P`, `cos(6 theta)^N = ${show(pw(c6, n))}, cos(2 theta)^(3N) = ${show(pw(c2, 3 * n))}`);
  }
  // site_sector_record, site_fresh_record (proved, every theta): kept = cos(3 theta d) P E P, fresh = cos(theta d)^3 P E P, d = sum a(f) - sum a(g)
  for (const s of SEC) {
    let okK = true, okF = true, cnt = 0;
    for (const f of tuples(n)) for (const g of tuples(n)) {
      const pe = proj(f, g, s); const d = f.reduce((a, m) => a + aOf(m), 0) - g.reduce((a, m) => a + aOf(m), 0);
      if (!opZero(opSub(apply(S.kept, pe), opScale(pe, cosk(T, 3 * d))))) okK = false;
      if (!opZero(opSub(apply(S.fresh, pe), opScale(pe, pw(cosk(T, d), 3))))) okF = false;
      cnt++;
    }
    check(okK, `site_sector_record (proved, every theta), A = sigma_z, one site, ${T}, N = ${n}, ${s}: kept S(P E_fg P) = cos(3 theta (sum a f - sum a g)) P E_fg P on all ${cnt} matrix units`);
    check(okF, `site_fresh_record (proved, every theta), A = sigma_z, one site, ${T}, N = ${n}, ${s}: fresh S(P E_fg P) = cos(theta (sum a f - sum a g))^3 P E_fg P on all ${cnt} matrix units`);
  }
}
// the C8 sector verdicts: c4 at T0 (walker_noread_divisible, site_noread_divisible), expected nonzero at T1, T2 (stake),
// and every verdict against the instrument's own maps
for (const A of ['sz', 'sx']) for (const p of PL) for (const T of ['T1', 'T2', 'T0']) for (const n of [1, 2, 3]) {
  const M = B.C8[A][p][T][`N${n}`];
  for (const s of SEC) {
    const v = M.sectors[s];
    if (v.projectorIsZero) { info(`C8 ${A} ${p} ${T} N = ${n} ${s}: projector zero, as C1 (rank ${B.C1[`fine_oneWord_N${n}`][p === 'perWalker' ? 'none' : 'none'].minusRank})`); continue; }
    const st = v.keptEqualsFreshOnEverySectorOperator;
    // the instrument's own maps on every P E_fg P
    let firstDiff = null;
    for (const f of tuples(n)) { for (const g of tuples(n)) { const pe = proj(f, g, s); if (opZero(pe)) continue; const dlt = opSub(apply(M.kept, pe), apply(M.fresh, pe)); if (!opZero(dlt)) { firstDiff = { f: key(f), g: key(g), hs: hs2(dlt) }; break; } } if (firstDiff) break; }
    const ownEqual = firstDiff === null;
    if ((st.status === 'equal') !== ownEqual) incons(`C8 ${A} ${p} ${T} N = ${n} ${s}: the instrument's verdict "${st.status}" (${st.how ?? 'search'}) against its own matrix-unit outputs applied to P E_fg P: ${ownEqual ? 'equal' : `differ, first at P|${firstDiff.f}><${firstDiff.g}|P, HS^2 ${show(firstDiff.hs)}`}`);
    else if (!ownEqual && st.firstInput && (st.firstInput.f !== firstDiff.f || st.firstInput.g !== firstDiff.g)) incons(`C8 ${A} ${p} ${T} N = ${n} ${s}: printed first input P|${st.firstInput.f}><${st.firstInput.g}|P; its own maps first differ at P|${firstDiff.f}><${firstDiff.g}|P (f then g, lexicographic)`);
    if (!ownEqual && st.firstInput) {
      const pe = proj(st.firstInput.f.split(',').map(Number), st.firstInput.g.split(',').map(Number), s);
      const h = hs2(opSub(apply(M.kept, pe), apply(M.fresh, pe)));
      if (!eq(h, num(st.HS2))) incons(`C8 ${A} ${p} ${T} N = ${n} ${s}: verdict "differs" agrees with its own maps, but its HS^2 at P|${st.firstInput.f}><${st.firstInput.g}|P is ${show(num(st.HS2))}; its own maps give ${show(h)}`);
    }
    if (T === 'T0') check(st.status === 'equal', `c4 still (C8, C14) / ${p === 'perWalker' ? 'walker_noread_divisible' : 'site_noread_divisible'} (proved), ${A}, N = ${n}, ${s}: kept = fresh at theta = 0`, `instrument "${st.status}" (${st.how ?? ''})`);
    else {
      const leanCovers = s === 'plus' || n + 1 <= 2; // walker_kept_not_divisible / site_kept_not_divisible: hcard (minus -> N + 1 <= card M = 2)
      const what = `expected nonzero (stake section 7: kept minus fresh on R at the rational turns in the still regime), ${A}, ${p}, ${T}, N = ${n}, ${s}`;
      if (leanCovers) check(st.status === 'differs', what + (leanCovers ? '' : ' (outside walker/site_kept_not_divisible\'s hcard)'), `instrument "${st.status}"${st.HS2 ? ', HS^2 ' + show(num(st.HS2)) : ''}`);
      else out(`OBSERVATION outside the stake, gating nothing (outside walker/site_kept_not_divisible's hcard: minus needs N + 1 <= card M = 2), ${A}, ${p}, ${T}, N = ${n}, ${s}: instrument "${st.status}" (${st.how}); its own C8 matrix-unit outputs on P E_fg P: ${ownEqual ? 'equal' : `differ, first at P|${firstDiff.f}><${firstDiff.g}|P, HS^2 ${show(firstDiff.hs)}`}`);
    }
  }
}

// --- C9 walk regime, N = 1, whole channels
const units36 = []; for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) units36.push([`(${a >> 1},${a & 1})`, `(${b >> 1},${b & 1})`]);
const mapEq = (m1, m2) => units36.every(([a, b]) => { const k = `${a}->${b}`; const o1 = {}, o2 = {}; for (const [r, c, v] of m1[k]) o1[`${r}|${c}`] = num(v); for (const [r, c, v] of m2[k]) o2[`${r}|${c}`] = num(v); return opZero(opSub(o1, o2)); });
const mapId = (m) => units36.every(([a, b]) => { const img = m[`${a}->${b}`]; const o = {}; for (const [r, c, v] of img) o[`${r}|${c}`] = num(v); return opZero(opSub(o, { [`${a}|${b}`]: R(1) })); });
for (const p of PL) for (const rd of READS) {
  check(mapEq(B.C9[p][rd].T0.kept, B.C9[p][rd].T0.fresh), `c4 walk (C9, C14), N = 1, ${p}, ${rd}: kept = fresh at theta = 0 on all 36 matrix units`);
  for (const T of ['T1', 'T2']) {
    if (rd === 'siteDegenerate') check(mapId(B.C9[p][rd][T].kept), `c7 (C9, C13 (i) at N = 1) / siteOnly_kept_fixes_R, ${p}, ${T}: the site-degenerate read's kept R = rho on all 36 matrix units`);
    const differ = !mapEq(B.C9[p][rd][T].kept, B.C9[p][rd][T].fresh);
    if ((p === 'perWalker' && rd === 'spin') || (p === 'perSite' && rd === 'siteDegenerate')) check(differ, `expected nonzero (stake: ${p === 'perWalker' ? 'per walker in the walk regime at the class spin (P-HW)' : 'per site at the site-degenerate read (P-HSW)'}), C9, N = 1, ${T}: kept differs from fresh`);
    else info(`not forecast: C9, N = 1, ${p}, ${rd}, ${T}: kept ${differ ? 'differs from' : 'equals'} fresh`);
  }
}

// --- C10 / C15 walk regime N = 2, 3
for (const n of [2, 3]) for (const s of SEC) for (const rd of READS) for (const p of PL) {
  const v = B.C10[`N${n}`][s][rd][p];
  for (const q of ['keptEqualsFresh', 'keptEqualsLoneWalkerCarried', 'keptLeavesRhoUnchanged']) check(v.T0[q].status === 'equal', `c4 walk (C10, C14), N = ${n}, ${s}, ${rd}, ${p}, theta = 0: ${q}${q === 'keptEqualsFresh' ? ' (walker_noread_divisible / site_noread_divisible, proved)' : ''}`, `${v.T0[q].status} (${v.T0[q].how ?? ''})`);
  for (const T of ['T1', 'T2']) {
    const kf = v[T].keptEqualsFresh, kl = v[T].keptEqualsLoneWalkerCarried, ku = v[T].keptLeavesRhoUnchanged;
    if (p === 'perWalker') check(kl.status === 'equal', `c6 (C10 (ii)) / walker_walk_is_lone (proved), N = ${n}, ${s}, ${rd}, ${T}: per-walker kept = lone walker carried`, `${kl.status} (${kl.how ?? ''})`);
    if (rd === 'siteDegenerate') check(ku.status === 'equal', `c7 (C10 (iii)) / siteOnly_kept_fixes_R, N = ${n}, ${s}, ${p}, ${T}: kept R = rho`, `${ku.status} (${ku.how ?? ''})`);
    if (p === 'perWalker' && rd === 'spin') check(kf.status === 'differs', `expected nonzero (stake: per walker, walk regime, class spin), C10, N = ${n}, ${s}, ${T}: kept differs from fresh`, `${kf.status}${kf.firstInput ? ` at P|${kf.firstInput.f}><${kf.firstInput.g}|P` : ''}`);
    else if (p === 'perSite' && rd === 'siteDegenerate') check(kf.status === 'differs', `expected nonzero (stake: per site at the site-degenerate read), C10, N = ${n}, ${s}, ${T}: kept differs from fresh`, `${kf.status}${kf.firstInput ? ` at P|${kf.firstInput.f}><${kf.firstInput.g}|P` : ''}`);
    else info(`not forecast: C10, N = ${n}, ${s}, ${rd}, ${p}, ${T}: kept ${kf.status === 'equal' ? 'equals' : 'differs from'} fresh; kept ${kl.status === 'equal' ? 'equals' : 'differs from'} lone carried; kept ${ku.status === 'equal' ? 'leaves' : 'does not leave'} rho unchanged`);
  }
}
for (const n of [2, 3]) for (const s of SEC) for (const rd of READS) for (const T of ['T1', 'T2']) {
  const v = B.C15[`N${n}`][s][rd][T];
  check(v.status === 'equal' && B.C10[`N${n}`][s][rd].perWalker[T].keptEqualsLoneWalkerCarried.status === 'equal', `c6 (C15) / walker_walk_is_lone (proved), N = ${n}, ${s}, ${rd}, ${T}`, `${v.status} (${v.how ?? ''})`);
}

// --- C11 (the sharing witness) and C12 (the parity witnesses)
for (const s of SEC) check(B.C11[s].inputProjectionIsFixedByP === true, `C11, ${s}: rho_2 = P rho_2 P (P-SWL's witness in its sector)`);
const recOf = (arr) => Object.fromEntries(arr.map(([b, b2, v]) => [`${b}|${b2}`, num(v)]));
const pmEq = (a, b) => opZero(opSub(recOf(a), recOf(b)));
for (const [fam, rds] of Object.entries(FAM)) for (const s of SEC) {
  const blocks = fam === 'E' ? rds.map((rd) => [B.C12.E[s][rd], [rd], `E (${rd})`]) : [[B.C12[fam][s], rds, fam]];
  for (const [blk, runReads, name] of blocks) {
    const left = blk.patterns.filter((x) => x.leftOut).map((x) => x.pattern);
    info(`C12 family ${name}, ${s}: pattern traces ${blk.patterns.map((x) => `${x.pattern} ${show(num(x.traceBeforeNormalizing))}`).join(', ')}${left.length ? `; left out (trace 0): ${left.join(' ')}` : ''}`);
    const tr1 = eq(num(blk.even.traceOfState), R(1)) && eq(num(blk.odd.traceOfState), R(1));
    const inS = blk.even.PrhoPequalsRho === true && blk.odd.PrhoPequalsRho === true;
    const pmOwn = [0, 1, 2].map((k) => pmEq(blk.even.pairMarginals[k], blk.odd.pairMarginals[k]));
    const pmOk = pmOwn.every(Boolean) && blk.pairMarginalEvenEqualsOdd.every(Boolean);
    const isPlantWitness = fam !== 'E';
    (isPlantWitness ? check : (c, w, d) => info(`${c ? 'holds' : 'does not hold'}: ${w}${d ? ' :: ' + d : ''}`))(tr1 && inS && pmOk,
      `C12 family ${name}, ${s}: even and odd states of trace 1, in the sector, pairMargR k equal for k = 0, 1, 2 (amendment 1, section 5: a JOINT witness that fails these fails its plant)`,
      `traces ${show(num(blk.even.traceOfState))}, ${show(num(blk.odd.traceOfState))}; P rho P = rho ${blk.even.PrhoPequalsRho}, ${blk.odd.PrhoPequalsRho}; pair marginals equal (instrument) ${blk.pairMarginalEvenEqualsOdd.join(',')}, (its lists, compared here) ${pmOwn.join(',')}`);
    for (const rd of runReads) for (const p of PL) {
      const r0 = blk.runs[rd][p].T0;
      check(isZ(num(r0.HS2ofDifference)) && pmEq(r0.recordEven, r0.recordOdd), `c5 (C12 (d) at T0, C14) / joint_noread_blind (proved), family ${name}, ${s}, run with ${rd}, ${p}: even and odd records equal at theta = 0`);
      for (const T of ['T1', 'T2']) {
        const r = blk.runs[rd][p][T]; const same = isZ(num(r.HS2ofDifference)) && pmEq(r.recordEven, r.recordOdd);
        if (rd === 'siteDegenerate') check(same, `c7 (C12 (d), C13 (ii)) / joint_siteOnly_blind, family ${name}, ${s}, ${p}, ${T}: the site-degenerate read's records of the two trace-one states equal`, `HS^2 ${show(num(r.HS2ofDifference))}`);
        else info(`not forecast at a rational turn (JOINT is staked at pi/12): family ${name}, ${s}, ${rd}, ${p}, ${T}: even and odd records ${same ? 'equal' : 'differ'}, HS^2 ${show(num(r.HS2ofDifference))}`);
      }
    }
  }
}
// --- C13: the site-degenerate read
for (const p of PL) for (const T of ['T1', 'T2']) {
  const v = B.C13[p][T];
  for (const n of [1, 2, 3]) for (const s of SEC) { const x = v.kept_leaves_rho_unchanged[`N${n}`][s]; const st = typeof x === 'string' ? (n === 1 ? v.kept_leaves_rho_unchanged.N1.plus.status : '?') : x.status; check(st === 'equal', `c7 (C13 (i)) / siteOnly_kept_fixes_R, ${p}, ${T}, N = ${n}, ${s}: kept R = rho on every sector operator`, typeof x === 'string' ? x : `${x.status} (${x.how ?? ''}, ${x.pairsChecked} of ${x.pairsTotal})`); }
  const recs = Object.values(v.records).map(recOf); const allSame = recs.every((r) => opZero(opSub(r, recs[0])));
  check(v.allRecordsEqual === true && allSame, `c7 (C13 (ii)) / joint_siteOnly_blind, ${p}, ${T}: one reader record over ${recs.length} trace-one states (records compared here entry by entry)`);
}

// (b) every printed verdict against its own printed entries; (a) the verdicts the output cannot check
const orbit = (row) => { const t = row.match(/\(\d,\d\)|\d/g); const c = {}; for (const x of t) c[x] = (c[x] || 0) + 1; return fact(t.length) / Object.values(c).reduce((a, k) => a * fact(k), 1); };
const pv = { checked: 0, ok: 0, noEntries: 0 }; const unCheck = {}; const scTally = { ok: 0, notOk: 0 };
const pvWalk = (o, path) => {
  if (!o || typeof o !== 'object') return;
  if (o.status !== undefined) {
    if (o.selfCheck) { if (o.selfCheck.ok) scTally.ok++; else scTally.notOk++; }
    if (o.status === 'differs') {
      const d = o.differenceAtFirstFailingInput;
      if (!d || !d.entries) { pv.noEntries++; return; }
      pv.checked++;
      const nonzero = d.entries.some(([, , v]) => !isZ(num(v)));
      const n3 = /rows at sorted tuples/.test(d.representation);
      const h = d.entries.reduce((a, [r, , v]) => { const x = num(v); return add(a, mul(R(n3 ? orbit(r) : 1), mul(x, conj(x)))); }, ZERO());
      let c8ok = true, c8note = '';
      const m = path.match(/^box\/C8\/(\w+)\/(\w+)\/(T\d)\/N(\d)\/sectors\/(\w+)/);
      if (m) { // the instrument's own matrix-unit outputs at the printed first input
        const M = B.C8[m[1]][m[2]][m[3]][`N${m[4]}`]; const pe = proj(o.firstInput.f.split(',').map(Number), o.firstInput.g.split(',').map(Number), m[5]);
        const dl = opSub(apply(M.kept, pe), apply(M.fresh, pe));
        const pr = Object.fromEntries(d.entries.map(([r, cc, v]) => [`${r}|${cc}`, num(v)]));
        if (n3) { c8ok = Object.entries(pr).every(([k, v]) => eq(v, dl[k] ?? ZERO())) && Object.entries(dl).filter(([k]) => k.split('|')[0] === [...k.split('|')[0].split(',')].sort().join(',')).every(([k, v]) => eq(v, pr[k] ?? ZERO())); }
        else c8ok = opZero(opSub(pr, dl));
        c8note = `; printed entries ${c8ok ? 'equal' : 'DIFFER FROM'} the difference of its own matrix-unit outputs at P|${o.firstInput.f}><${o.firstInput.g}|P`;
      }
      const ok = nonzero && eq(h, num(o.HS2)) && c8ok;
      if (ok) pv.ok++; else incons(`${path}: printed verdict "differs" against its printed entries: nonzero ${nonzero}; HS^2 printed ${show(num(o.HS2))}, from the entries ${show(h)}${c8note}`);
    } else if (o.status === 'equal') {
      const c8 = /^box\/C8\//.test(path); // C8: the full maps are printed and checked above
      if (!c8) { const k = `${path.split('/')[1]} "${o.how}"`; (unCheck[k] = unCheck[k] || []).push(path); }
    }
    return;
  }
  for (const [k, v] of Object.entries(o)) pvWalk(v, path ? `${path}/${k}` : k);
};
pvWalk(B, 'box');
out(`printed verdicts "differs" checked against their own printed entries (independently of the instrument's selfCheck): ${pv.checked}, agreeing ${pv.ok}, without printed entries ${pv.noEntries}`);
out(`the instrument's own selfCheck flags (printed, not used): ok ${scTally.ok}, not ok ${scTally.notOk}; extras.selfCheck ${JSON.stringify(X.selfCheck ?? null)}`);
for (const [k, v] of Object.entries(unCheck)) out(`UNCHECKABLE "equal" verdicts that print no entries: ${v.length} at ${k}; they rest on ${/Kraus/.test(k) ? 'the instrument\'s identity of Kraus matrices on the full space (not printed)' : 'the instrument\'s own comparison of every entry of every sector input (not printed) and its dense probe on one combination'}`);

// ================================================================== 4. D1..D3 stated values; plants
out('== 4. stated values D1..D3, and the plants (amendment 2, section 3 item 5 and section 5 items 5, 6)');
const V = (s) => { // "a/b", "a/b sqrt2", "i a/b", "i a/b sqrt3"
  let im = false; s = s.trim(); if (s.startsWith('-i ')) { im = true; s = '-' + s.slice(3); } else if (s.startsWith('i ')) { im = true; s = s.slice(2); }
  let x = R(1); const [q, surd] = s.split(' ');
  const z = ZERO(); z[0] = qp(q); x = z;
  if (surd === 'sqrt2') x = mul(x, sq2()); if (surd === 'sqrt3') x = mul(x, sq3());
  return im ? I(x) : x;
};
const val = (o) => num(o);
check(eq(val(D.D1.kept), V('-11753/15625')) && eq(val(D.D1.fresh), V('343/15625')), 'D1 (stake P-HW): per walker, spin, |(0,0)><(0,1)|, entry [(0,0),(0,1)], T1', `kept ${show(val(D.D1.kept))} (stake -11753/15625), fresh ${show(val(D.D1.fresh))} (stake 343/15625)`);
check(eq(val(D.D2.kept), V('1')) && eq(val(D.D2.fresh), V('4096/15625')), 'D2 (stake P-HSW): per site, siteDegenerate, |(0,0)><(1,0)|, entry [(0,0),(1,0)], T1', `kept ${show(val(D.D2.kept))} (stake 1), fresh ${show(val(D.D2.fresh))} (stake 4096/15625)`);
check(eq(val(D.D3.kept), V('1')) && eq(val(D.D3.fresh), V('49/625')), 'D3 (stake, the per-walker contrast at aDeg): per walker, siteDegenerate, entry [(0,0),(1,0)], T1', `kept ${show(val(D.D3.kept))} (stake 1), fresh ${show(val(D.D3.fresh))} (stake 49/625)`);
{ // the stake's closed forms behind D1..D3 at T2 (stake section 7 states them for every theta); reported, not counted
  const E2 = X.entriesT2, c = (k) => cosk('T2', k);
  info(`D1 at T2: kept ${show(val(E2.D1.kept))} against the stake's cos 6 theta = ${show(c(6))} (${eq(val(E2.D1.kept), c(6)) ? 'equal' : 'DIFFERENT'}); fresh ${show(val(E2.D1.fresh))} against cos(2 theta)^3 = ${show(pw(c(2), 3))} (${eq(val(E2.D1.fresh), pw(c(2), 3)) ? 'equal' : 'DIFFERENT'})`);
  info(`D2 at T2: kept ${show(val(E2.D2.kept))} against 1; fresh ${show(val(E2.D2.fresh))} against the stake's cos^6 theta = ${show(pw(c(1), 6))} (${eq(val(E2.D2.fresh), pw(c(1), 6)) ? 'equal' : 'DIFFERENT'})`);
  info(`D3 at T2: kept ${show(val(E2.D3.kept))} against 1; fresh ${show(val(E2.D3.fresh))} against the stake's cos(2 theta)^2 = ${show(pw(c(2), 2))} (${eq(val(E2.D3.fresh), pw(c(2), 2)) ? 'equal' : 'DIFFERENT'})`);
}
const PLANTS = [ // name, getter of [compared side, other side], false (asserted) value, true value, label of the other side
  ['P-HW', () => [D.D1.kept, D.D1.fresh], '343/15625', '-11753/15625', 'fresh', 'stake'],
  ['P-HSW', () => [D.D2.kept, D.D2.fresh], '4096/15625', '1', 'fresh', 'stake'],
  ['P-HW-ON', () => [D.D4.kept, D.D4.fresh], '0', '3/25 sqrt2', 'fresh'],
  ['P-HW-ALL', () => [D.D5.kept, D.D5.fresh], '-216/15625', '936/15625', 'fresh'],
  ['P-HSW-SPIN', () => [D.D6.kept, D.D6.fresh], '1792/15625', '343/15625', 'fresh'],
  ['P-HSW-ON', () => [D.D7.kept, D.D7.fresh], '0', '3/25 sqrt2', 'fresh'],
  ['P-HSW-ALL', () => [D.D8.kept, D.D8.fresh], '0', '576/15625', 'fresh'],
  ['P-SWL-SPIN-P', () => [D.D9.plus.kept, D.D9.plus.loneCarried], '117649/976562500', '-146363183/976562500', 'lone'],
  ['P-SWL-SPIN-M', () => [D.D9.minus.kept, D.D9.minus.loneCarried], '117649/976562500', '-146363183/976562500', 'lone'],
  ['P-SWL-ON-P', () => [D.D10.plus.kept, D.D10.plus.loneCarried], '39/2500 sqrt2', '27/500 sqrt2', 'lone'],
  ['P-SWL-ON-M', () => [D.D10.minus.kept, D.D10.minus.loneCarried], '39/2500 sqrt2', '27/500 sqrt2', 'lone'],
  ['P-SWL-ALL-P', () => [D.D11.plus.kept, D.D11.plus.loneCarried], '-213408/244140625', '3097152/244140625', 'lone'],
  ['P-SWL-ALL-M', () => [D.D11.minus.kept, D.D11.minus.loneCarried], '213408/244140625', '0', 'lone'],
];
const J12 = (k, e) => () => [D.D12[k].even[e], D.D12[k].odd[e]];
const JP = [ // amendment 2's table: family Z at spin and at walkOn minus, family N at walkOn plus and at walkAll; entry rec[000,100] but P-JTW-ON-*: rec[000,111]
  ['P-JTS-SPIN-P', 'perSite|spin|family Z|plus', 'rec[000,100]', 'i 567323799552/3814697265625', '-i 567323799552/3814697265625'],
  ['P-JTS-SPIN-M', 'perSite|spin|family Z|minus', 'rec[000,100]', 'i 567323799552/3814697265625', '-i 567323799552/3814697265625'],
  ['P-JTS-ON-P', 'perSite|walkOn|family N|plus', 'rec[000,100]', 'i 1536/15625', '-i 1536/15625'],
  ['P-JTS-ON-M', 'perSite|walkOn|family Z|minus', 'rec[000,100]', 'i 1536/15625 sqrt3', '-i 1536/15625 sqrt3'],
  ['P-JTS-ALL-P', 'perSite|walkAll|family N|plus', 'rec[000,100]', 'i 25605087176/3814697265625', '-i 25605087176/3814697265625'],
  ['P-JTS-ALL-M', 'perSite|walkAll|family N|minus', 'rec[000,100]', 'i 22312838928/3814697265625', '-i 22312838928/3814697265625'],
  ['P-JTW-ON-P', 'perWalker|walkOn|family N|plus', 'rec[000,111]', 'i 384/15625', '-i 384/15625'],
  ['P-JTW-ON-M', 'perWalker|walkOn|family Z|minus', 'rec[000,111]', 'i 384/15625 sqrt3', '-i 384/15625 sqrt3'],
  ['P-JTW-ALL-P', 'perWalker|walkAll|family N|plus', 'rec[000,100]', 'i 1893943296/3814697265625', '-i 1893943296/3814697265625'],
  ['P-JTW-ALL-M', 'perWalker|walkAll|family N|minus', 'rec[000,100]', 'i 24385536/6103515625', '-i 24385536/6103515625'],
];
for (const [nm, k, e, fv, tv] of JP) PLANTS.push([nm, J12(k, e), fv, tv, 'odd record', `D12 ${k} ${e}`]);
let convicted = 0;
for (const [nm, g, fv, tv, otherName, where] of PLANTS) {
  let pair; try { pair = g(); } catch { pair = null; }
  if (!pair || !pair[0]) { tally.DIFF++; out(`PLANT ${nm}: NOT CONVICTED (entry not computed)`); continue; }
  const v = val(pair[0]), other = val(pair[1]);
  const conv = !eq(v, V(fv)) && eq(v, V(tv));
  if (conv) convicted++; else tally.DIFF++;
  const otherOk = eq(other, V(fv));
  out(`PLANT ${nm}: ${conv ? 'CONVICTED' : 'NOT CONVICTED'} :: ${where ?? ''} instrument ${show(v)}; false (asserted) ${fv}; true ${tv}; the other side (${otherName}) instrument ${show(other)} ${otherOk ? 'equals' : 'DIFFERS FROM'} the stated ${fv}`);
  if (!otherOk) incons(`plant ${nm}: the other side differs from its stated value (amendment 1, section 5: recorded beside the plant)`);
}
out(`numeric plants convicted: ${convicted} of ${PLANTS.length} (P-HW, P-HSW and amendment 1's 21)`);
// P-M
if (process.argv[3]) {
  const pbuf = readFileSync(process.argv[3]); const PM = JSON.parse(pbuf.toString('utf8'));
  out(`P-M copy output ${process.argv[3]}, sha256 ${createHash('sha256').update(pbuf).digest('hex')}`);
  const pmv = PM.box.C1.fine_oneWord_N2.none.minusRank, hon = B.C1.fine_oneWord_N2.none.minusRank;
  let pmFails = 0; for (const [row, cols] of Object.entries(S5)) for (const c of COLS) { const e = PM.box.C1[row][c]; if ([e.labelledSize, e.plusRank, e.minusRank].join('/') !== cols[c].join('/')) pmFails++; }
  const conv = pmv === 3 && hon === 1 && pmFails > 0;
  if (!conv) tally.DIFF++;
  out(`PLANT P-M: ${conv ? 'CONVICTED' : 'NOT CONVICTED'} :: the copy (permSign returning +1) reports at the fine cell, N = 2, one word, reader none, minus rank ${pmv} (Lean 1, section 5); the honest program ${hon}; section-5 cells the copy fails: ${pmFails}, so G5 with the copy is not green`);
} else { tally.DIFF++; out('PLANT P-M: NOT CONVICTED (no P-M copy output given)'); }

// ================================================================== summary
out('== summary');
out(`HOLD ${tally.HOLD}, DIFF ${tally.DIFF}, MISSING ${tally.MISSING}, INCONSISTENT (the instrument against its own exact outputs) ${tally.INCONSISTENT}`);
out(`G5 comparisons with Lean and the stake: ${tally.DIFF === 0 && tally.MISSING === 0 ? 'all hold, nothing missing' : 'NOT all hold'}`);
out(`G5 (amendment 2, section 5; a box quantity the instrument reports against its own exact outputs counts as not computed, item 1): ${tally.DIFF === 0 && tally.MISSING === 0 && tally.INCONSISTENT === 0 ? 'GREEN' : 'RED'}`);
