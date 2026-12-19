// G5 comparator for conformance/unify/A9A_LOCAL_STATE_STAKE_2.md (frozen at 2082dcf2), section 7, gate G5.
// Reads the JSON that enumerate.mjs (the second instrument, written blind from section 8) prints, and compares it with
// (1) every integer of the stake's section 5 that the instrument computes, (2) the owed statements' truth on the
// instances it computes, (3) the controls it computes. It then lists every item of G5's box (section 7) that the
// instrument does not compute. G5 is GREEN only if every comparison holds AND nothing of the box is missing.
// Written by the forward study (second pass, 2026-12-19); the comparator has seen the Lean, the instrument has not.
// Usage: node g5_compare.mjs <enumerate output.json>
import { readFileSync } from 'node:fs';
const j = JSON.parse(readFileSync(process.argv[2], 'utf8'));
let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) fails++; console.log(`${cond ? 'OK  ' : 'FAIL'} ${msg}`); };
const binom = (n, k) => { if (k < 0 || k > n) return 0; let r = 1n; for (let i = 1; i <= k; i++) r = r * BigInt(n - k + i) / BigInt(i); return Number(r); };

// (1) section 5 integers the instrument computes: the walk's cell, N = 3, one word.
const r3 = j.ranks.find((e) => e.occupants === 3 && e.wordBlocks.length === 1);
ok(r3.labelledModesOnly.dimension === 216 && r3.labelledModesOnly.plus.rank === 56 && r3.labelledModesOnly.minus.rank === 20,
  `section 5, N=3 one word walk's cell, none: ${r3.labelledModesOnly.dimension}/${r3.labelledModesOnly.plus.rank}/${r3.labelledModesOnly.minus.rank} against 216/56/20`);
ok(r3.labelledWithReaderBit.dimension === 1728 && r3.labelledWithReaderBit.plus.rank === 364 && r3.labelledWithReaderBit.minus.rank === 220,
  `section 5, N=3 one word walk's cell, walker (a): ${r3.labelledWithReaderBit.dimension}/${r3.labelledWithReaderBit.plus.rank}/${r3.labelledWithReaderBit.minus.rank} against 1728/364/220`);
ok(r3.readingB.dimension === 160, `section 5, N=3 one word walk's cell, walker (b): ${r3.readingB.dimension} against 160`);

// (2) sector_rank_plus / sector_rank_minus on the box (one word: Sym and exclusion counts), and each projector's own checks.
for (const e of j.ranks) {
  for (const [key, K] of [['labelledWithReaderBit', 12], ['labelledModesOnly', 6]]) {
    const p = e[key].plus, m = e[key].minus, N = e.occupants;
    ok(p.idempotent && m.idempotent && p.integralRank && m.integralRank && p.rank === p.rankModP1000003 && p.rank === p.rankModP67108859 &&
      m.rank === m.rankModP1000003 && m.rank === m.rankModP67108859,
      `projectors N=${N} words [${e.wordBlocks}] ${key}: idempotent, integral rank, two primes agree (plus ${p.rank}, minus ${m.rank})`);
    if (e.wordBlocks.length === 1) {
      ok(p.rank === binom(K + N - 1, N), `sector_rank_plus on the box, N=${N}, ${K} carried modes: ${p.rank} against card Sym = ${binom(K + N - 1, N)}`);
      ok(m.rank === binom(K, N), `sector_rank_minus on the box, N=${N}, ${K} carried modes: ${m.rank} against card exclusion = ${binom(K, N)}`);
    }
  }
}

// (3) controls and owed statements on the three-occupant instances it computes (walk's cell, N = 3, cos 3/5).
const classes = ['spin', 'walkOn', 'walkAll'];
for (const k of [...classes, 'siteDegenerate']) {
  const sts = j.threeOccupants[k].states;
  for (const [nm, s] of Object.entries(sts)) {
    if (!s.analysis) continue;
    const a = s.analysis;
    ok(a.traceOfState === '1' && a.perWalker.outputTrace === '1' && a.perSite.outputTrace === '1',
      `${k} ${nm}: state and outputs of trace 1`);
    ok(a.perWalker.hsDistance2_actualBeat_vs_loneWalkerProduct === '0',
      `control c6 / walker_walk_is_lone, ${k} ${nm}: per-walker beat minus lone carried, HS^2 = ${a.perWalker.hsDistance2_actualBeat_vs_loneWalkerProduct}`);
  }
}
const info = (cond, msg) => console.log(`INFO ${cond ? 'witness among the instrument\'s states' : 'no witness among the instrument\'s states (an existence statement is not refuted by this)'}: ${msg}`);
for (const k of classes) {
  for (const sector of ['plus', 'minus']) {
    const sts = Object.entries(j.threeOccupants[k].states).filter(([nm, s]) => nm.endsWith(sector) && s.analysis);
    info(sts.some(([, s]) => s.analysis.perSite.hsDistance2_actualBeat_vs_loneWalkerProduct !== '0'),
      `site_walk_not_lone instance on the box (N=3, ${k}, ${sector}, rational turn): some state with shared minus private readers nonzero`);
    info(sts.some(([, s]) => s.analysis.perWalker.hsDistance2_freshChannel_vs_R !== '0'),
      `walker_kept_not_divisible_walk instance on the box (N=3, ${k}, ${sector}, rational turn): some state with kept minus fresh nonzero`);
    info(sts.some(([, s]) => s.analysis.perSite.hsDistance2_freshChannel_vs_R !== '0'),
      `site_kept_not_divisible_walk instance on the box (N=3, ${k}, ${sector}, rational turn): some state with kept minus fresh nonzero`);
  }
}
// joint_siteOnly_blind (control c7, records part): the site-degenerate read gives one reader record for every trace-one state.
for (const pl of ['perWalker', 'perSite']) {
  const hs = Object.values(j.threeOccupants.siteDegenerate.states).filter((s) => s.analysis).map((s) => s.analysis[pl].readerRecordFullHash);
  ok(hs.every((h) => h === hs[0]), `control c7 / joint_siteOnly_blind, ${pl}: one reader record over ${hs.length} trace-one states`);
}
for (const [nm, sw] of Object.entries(j.singleWalker)) for (const k of [...classes, 'siteDegenerate']) for (const pl of ['perWalker', 'perSite']) {
  ok(sw[k][pl].readIsUnitary && sw[k][pl].beat.tracePreserving && sw[k][pl].frame.tracePreserving, `single walker ${nm} ${k} ${pl}: read unitary, beat and frame trace preserving`);
}

// (4) what G5's box (section 7) asks that this instrument does not compute.
const missing = [
  'section 5, every fine-cell row (one site; N = 1, 2, 3; one, two and three words): not computed (the instrument builds the walk\'s cell only)',
  'section 5, the "site" column (modes with site readers, e.g. 1728/448/160): not computed',
  'section 5, N = 1 and N = 2 rows: not computed for the fine cell; the walk\'s cell N = 1, 2 one-word rows are not in section 5',
  'still regime (no travel, one fine site): per-walker and per-site kept against fresh, A = sigma_z and A = sigma_x: not computed',
  'second rational turn (12/13, 5/13): not computed (turns used: (3/5, 4/5) and pi/2)',
  'control c1 (antisymmetrizer on two occupants in one carried mode) as an explicit check: not reported',
  'control c2 (commutator of the one-A read with each swap) and the label-read, label-charge, label-pair commutators: not computed',
  'control c3 (P T (1 - P) for both sector projectors): not computed',
  'control c4 (kept minus fresh on R at theta = 0, both regimes): not computed (no theta = 0 run)',
  'control c5 (reader records of the two parity witnesses at theta = 0): not computed',
  'control c7, first part (the site-degenerate read leaves R equal to rho): not computed (R is compared with the lone product, not with rho)',
  'walk regime at N = 1 and N = 2, per class and placement (kept against fresh; the sharing at N = 2): not computed (N = 3 only)',
  'JOINT: equality of pairMargR between the even and the odd parity witness (the pair marginals of the states themselves): not computed; the instrument compares a marginal after the beat with the beat of the marginal',
  'the entries named by amendment 1\'s plants (P-HW-ON .. P-JTW-ALL-M) on their witnesses: not computed (the instrument reports HS distances, record diagonals and hashes)',
];
for (const m of missing) console.log(`MISSING ${m}`);
console.log(`checks ${checks}, failed ${fails}, box items missing ${missing.length}`);
console.log(`G5: ${fails === 0 && missing.length === 0 ? 'GREEN' : 'NOT GREEN'}${fails ? ' (comparisons failed)' : ''}${missing.length ? ' (instrument does not cover the box of section 7)' : ''}`);
