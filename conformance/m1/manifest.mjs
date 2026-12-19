#!/usr/bin/env node
// M1 (papers I, II, III): the manifest of every computation the papers cite, written by code.
//
// Discovery, by code, from the tree:
//   (a) papers/CLAIMS.tsv rows whose source is papers/I.md, II.md or III.md with status RUN or kind run;
//   (b) every script in a checks/ folder that I.md, II.md or III.md links;
//   (c) every script in the checks/ folder of an archived source that III.md links (its sources link no checks folder);
//   (d) every run record the archived sources linked by I.md, II.md and III.md name (`*_RUN.txt`, `*_RESULTS.md`, ...).
// Each discovered item must meet a line of the hand table LINES below (its command and the digits the paper quotes),
// or an entry of OUT_OF_SCOPE (a record a source names for a statement the paper does not carry). An item that
// meets neither stops the script (exit 1), so nothing is skipped silently.
//
// Usage: node conformance/m1/manifest.mjs [--root DIR] > conformance/m1/MANIFEST.tsv

import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import crypto from 'node:crypto';

const here = path.dirname(url.fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const root = path.resolve(args.includes('--root') ? args[args.indexOf('--root') + 1] : path.join(here, '..', '..'));
const A = 'archive/2026-12-15f/papers';
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, p))).digest('hex');

// ---------- the hand table: one line per computation ----------
// cmd runs in a fresh work directory $W with: $R repo root, $PY python (numpy, sympy, scipy), $MR1 the
// moving_read1 binary, $EX the examples directory of the release build. Python lines run in a copy of their checks/ folder.
// compare: bytes (byte for byte with the record), notime (byte for byte after the elapsed-time fields are removed),
// none (no record: the quoted digits decide). quoted: strings the output must contain, separated by " ;; ".
const L = [];
// Python runs isolated (-I). -I drops the script's folder from sys.path, so the five scripts that import a sibling module
// without adding their folder themselves (c3_held_exact.py imports qs2; the four check_*.py import toywalk) are run
// through runpy with the work folder (a copy) put first on sys.path; every other script runs as `$PY -I script args`.
const SIBLING = new Set(['c3_held_exact.py', 'check_first_heat.py', 'check_ladders.py', 'check_shift.py', 'check_tau.py']);
const pyRun = (script, argv) => SIBLING.has(script)
  ? `$PY -I -c "import sys,runpy; sys.path.insert(0,\\"\\"); sys.argv=[\\"${script}\\"]${argv ? '+\\"' + argv + '\\".split()' : ''}; runpy.run_path(\\"${script}\\", run_name=\\"__main__\\")"`
  : `$PY -I ${script}${argv ? ' ' + argv : ''}`;
const py = (paper, tier, cites, dir, script, argv, computes, record, compare, quoted, est) => L.push({
  id: `${paper}.${script.replace(/\.py$/, '')}`, paper, tier, cites, computes,
  cmd: `cp -R "$R/${A}/${dir}/checks/." . && ${pyRun(script, argv)}`,
  source: `${A}/${dir}/checks/${script}`, reads: `${A}/${dir}/checks/`, record: record ? `${A}/${dir}/checks/${record}` : '-',
  compare, quoted, est,
});
const rs = (id, paper, tier, cites, computes, cmd, source, record, compare, quoted, est, reads = '-') =>
  L.push({ id, paper, tier, cites, computes, cmd, source, reads, record, compare, quoted, est });

// Paper III: the ledger's RUN row III-rate (papers/III.md:48, KEYSTONE1_READ.md), its floor, and the empty box printed beside it.
const MRR = 'conformance/omega/moving_read1_runs';
const MRS = 'engine/crates/holon-closure/src/bin/moving_read1.rs engine/crates/holon-closure/src/moving_read.rs engine/crates/holon-closure/src/held_reads.rs';
rs('III.rate.g0', 'III', 'A', 'III-rate (CLAIMS.tsv; KEYSTONE1_READ.md G0 row): the floor phi the bars of AS1 rest on',
  'MOVING-READ-1 G0: the read with no place reproduces HELD-READS-1 at L = 16, 32; prints FLOOR phi',
  '$MR1 g0 4', MRS, `${MRR}/g0.txt`, 'bytes', 'FLOOR phi = 3.543173e-15 ;; G0 red if 100 phi > 1e-8: false', 1);
rs('III.rate', 'III', 'A', 'papers/III.md:48 (manuscript order 3) and CLAIMS.tsv III-rate: "1,296 of 1,296 modes at L=12 gives rates (Gamma,0,0)"',
  'MOVING-READ-1 test (a), AS1 on V-C at L = 12, place 0, d = +3: class rates of the read in the copy basis',
  'MR1_PHI=3.543173e-15 $MR1 read-a 4 12', MRS, `${MRR}/read-a_L12.txt`, 'bytes',
  'modes off the cone: 1296 ;; modes with class rates (Gamma, 0, 0): 1296 of 1296 ;; Gamma_1 in [1.194707e-1, 1.194707e-1]', 40);
rs('III.rate.L6', 'III', 'B', 'KEYSTONE1_READ.md "printed beside": AS1 at L = 6 has no mode off the cone',
  'MOVING-READ-1 test (a) at L = 6 (the empty box)', 'MR1_PHI=3.543173e-15 $MR1 read-a 4 6', MRS, `${MRR}/read-a.txt`, 'bytes',
  'modes off the cone: 0 ;; (Gamma, 0, 0): 0 of 0', 1);

// Paper I: the checks folders it links (1/checks speed checks, 2/checks census scripts) and its decisive check.
py('I', 'A', 'papers/I.md Sources ("speed checks"); offset_walk.tex:182', '1', 'check_sup_speed.py', '',
  'sup |v|^2 over k at fixed inner offset d (random starts, hill climbing, seeded)', 'check_sup_speed.out', 'bytes',
  'largest |v|^2 found 2.000000 ;; largest |v|^2 found 1.951051 ;; largest |v|^2 found 1.954704 ;; largest |v|^2 found 1.964957', 5);
py('I', 'A', 'papers/I.md Decisive check and DISC-02 ("At L=15 it is 1, 3, 5, 15"); census scripts', '2', 'census_exact.py', '32 24 30 12 15',
  'exact census of returning modes in Z[zeta_L] at L = 32, 24, 30, 12, 15', 'census_32_24_30_12_15.txt', 'bytes',
  'L=32: phi(L)=16, N searched up to 120; never: 26560; 1: 4, 2: 4, 3: 48, 4: 5768, 6: 48, 8: 48, 16: 96, 32: 192; total 32768 ;; L=15: phi(L)=8, N searched up to 60; never: 3332; 1: 1, 3: 6, 5: 12, 15: 24; total 3375', 60);
py('I', 'A', 'papers/I.md census scripts (three-frame census, returning_modes.tex:283)', '2', 'beat_exact.py', '',
  'exact census of the frame U and the beat P at L = 32 in Z[zeta_64]', 'beat_exact.txt', 'bytes',
  'frame U (control): never: 26560 ;; three-frame product P: never: 31216, 1: 8, 2: 8, 3: 72, 4: 720, 6: 72, 8: 96, 16: 192, 32: 384', 60);
py('I', 'A', 'papers/I.md Decisive check ("speeds sqrt(2/3)"); census scripts', '2', 'float_frame_and_beat.py', '',
  'floating-point census and speeds of U and P at L = 32', 'float_frame_and_beat.txt', 'bytes',
  'period 3: |v| 0.816497..0.816497 ;; period 6: |v| 0.816497..0.816497 ;; slowest returning speed 0.255122', 30);
py('I', 'A', 'papers/I.md DISC-02 (axis classification); census scripts', '2', 'offaxis_check.py', '2 48',
  'exact check: every mode of period not in {1,2,3,4,6} lies on an axis line, even L <= 48', 'offaxis_check.txt', 'notime',
  'L=32: modes of other periods 336, off the axis lines 0 ;; L=48: modes of other periods 480, off the axis lines 0', 120);
py('I', 'A', 'papers/I.md manuscript order 4 (speeds, rest); census scripts', '2', 'speeds_exact.py', '8 16 32',
  'exact speed and rest statements at L = 8, 16, 32', 'speeds_exact.txt', 'bytes',
  '37 distinct exact speeds ;; 12L-16 = 368', 120);
py('I', 'A', 'papers/I.md DISC-02 ("Every divisor of L occurs. The only extra periods are 3 and 6 when 8 | L"); census scripts', '2', 'sweep_periods.py', '48',
  'exact sweep L = 1..48: the set of periods against the theorem', 'sweep_periods.txt', 'notime',
  'L=15 periods=[1, 3, 5, 15] theorem=ok ;; L=32 periods=[1, 2, 3, 4, 6, 8, 16, 32] theorem=ok ;; mismatches: 0', 900);
py('I', 'A', 'papers/I.md Argument ($\\cos\\omega=\\cos k_1\\cos k_2\\cos k_3$); census scripts', '2', 'closed_form.py', '',
  'symbolic closed form of U = ABCBA', null, 'none',
  'U - claim (reviewer form): Matrix([[0, 0], [0, 0]]) ;; u0 = cos(k1)*cos(k2)*cos(k3)', 10);

// Paper II: the checks folders it links (3/checks thirds, 5/checks word census, 7/checks copies).
py('II', 'A', 'papers/II.md Checks (thirds); beat_thirds.tex:244 (i)', '3', 'c1_beat.py', '', 'beat half-trace symbolically, its symmetries', null, 'none',
  'cyclic invariant: True ;; transposition 01 invariant: True ;; even flip invariant: True ;; single flip invariant: False', 5);
py('II', 'A', 'papers/II.md Checks (thirds); beat_thirds.tex:170, :244 (iv)', '3', 'c2_held_float.py', '', 'held modes of the diagonal read on the 32-lattice, floating point', null, 'none',
  'per place counts: [0, 12, 20, 20, 12, 0, 12, 20, 20, 12, 0, 12, 20, 20, 12] ;; distinct held modes: 108 ;; 2.19e-03 ;; all on the 2pi/8 grid: True', 5);
py('II', 'A', 'papers/II.md DISC-04 ("A single copy need not have these shares"); beat_thirds.tex:244 (iv)', '3', 'c3_held_exact.py', '', 'held set, turn fractions and orbits in Q(sqrt 2) on (pi/4)Z^3 (needs c2 first, reads held32.npy)', null, 'none',
  'exact held modes on pi/4 grid: 108 ;; same set as float survey on 32-lattice: True ;; orbits: 36 sizes Counter({3: 36}) closed: True ;; single modes with F(5)=1/3: 0 ;; orbits with exact thirds at 5,10: 36', 5);
py('II', 'A', 'papers/II.md DISC-03 ("the numerical search for additional nodes is a separate test"); beat_thirds.tex:244 (iii)', '3', 'c4_nodes.py', '', 'multistart search for the beat nodes (16^3 starts), the listed 36', null, 'none',
  'distinct nodes 36 ;; search set equals listed set: True ;; signs: +1 at 14  -1 at 22 ;; exact s at off-axis node theta*(1,1,-1): -1', 200);
py('II', 'A', 'papers/II.md DISC-04 (thirds and +z,+z,-2z); beat_thirds.tex:244 (ii), (vi)', '3', 'c5_identities.py', '', 'conjugation identities, orbit thirds and the weighted-axis law, symbolically', null, 'none',
  'orbit sums at 5,10 minus Phi,2Phi: 0 0 ;; axis 0 double-step frame 1 law -2z,+z,+z exact: True ;; axis 1 double-step frame 2 law -2z,+z,+z exact: True ;; axis 2 double-step frame 0 law -2z,+z,+z exact: True', 10);
py('II', 'A', 'papers/II.md DISC-03 ("Exactly 6x4=24 signed permutations survive"); beat_thirds.tex:244 (v)', '3', 'c6_symm.py', '', 'which of the 384 maps k -> Dk + pi t keep the beat half-trace, at 40 random momenta', null, 'none',
  'invariant maps: 24', 5);
L.push({ id: 'II.qs2', paper: 'II', tier: 'A', cites: 'papers/II.md Checks (thirds)', computes: 'module (the field Q(sqrt 2)), imported by c3_held_exact.py; prints nothing',
  cmd: '-', source: `${A}/3/checks/qs2.py`, reads: '-', record: '-', compare: 'n/a', quoted: '-', est: 0 });
py('II', 'A', 'papers/II.md DISC-05 (words, charge 16/3); sixteen.tex:209', '5', 'verify.py', '', 'exact checks of the sixteen words, sums and tables', null, 'none',
  'sum T3^2 = 2  sum Q^2 = 16/3 ;; ALL PASS (with revision)', 5);
py('II', 'A', 'papers/II.md Checks (copies); three_copies_one_read.tex:231', '7', 'check_keystone.py', '', "the note's arithmetic: democratic matrix, subgroup counts, rank-one numbers", null, 'none',
  'subgroups by order {1: 1, 3: 13, 9: 13, 27: 1} ;; rho-invariant orders [1, 3, 9, 27] ;; order 9 missing diagonal 9 of which invariant 0 ;; m_D rank one 104.574 ;; AS1(iii) margin 0.0832 ;; 1/(1-3f) 1.3333 ;; 1/(1-3f) 1.1428 ;; bar eps 0.11357', 5);

// Paper III's source 6 (read_order.tex, linked from III.md Sources) carries a checks folder III.md does not link: tier B.
py('III', 'B', 'III.md Sources: read_order.tex:222 (check_algebra.py)', '6', 'check_algebra.py', '', 'Proposition p:adj symbolically, u* expansions, L = 256/25, T_max', null, 'none',
  'adj(R L) - L R = Matrix([[0, 0, 0], [0, 0, 0], [0, 0, 0]]) ;; 3/8 at L = [256/25] ;; T_max = 4.781e+15 GeV', 10);
py('III', 'B', 'III.md Sources: read_order.tex:222 (check_shift.py: c = 0.315481)', '6', 'check_shift.py', '', 'Corollary c:geo on geometric frames; Richardson c', null, 'none',
  'Richardson c = 0.315481', 10);
py('III', 'B', 'III.md Sources: read_order.tex:222 (check_tau.py: -9.83296e-2, linearity 2.8e-11)', '6', 'check_tau.py', '', 'the fixed-duration coefficient and its linearity in N_i', null, 'none',
  'Richardson a_tau = -9.832965e-02 ;; second difference / |net(1)-net(0)| = 2.8e-11', 10);
py('III', 'B', 'III.md Sources: read_order.tex:222 (check_first_heat.py: the late-start rows, ratio -2.359)', '6', 'check_first_heat.py', '', 'the two late-start rows and the zero-start ratio', null, 'none',
  'ratio -2.359', 15);
py('III', 'B', 'III.md Sources: read_order.tex:222 (check_ladders.py: -2.359, -0.238, +0.721)', '6', 'check_ladders.py', '', 'the zero-start table', null, 'none',
  'fixed-duration -2.359   geometric -0.238 ;; geometric +0.721', 15);
L.push({ id: 'III.toywalk', paper: 'III', tier: 'B', cites: 'read_order.tex:222', computes: 'module (the two-sector walk), imported by the four check_*.py above; prints nothing',
  cmd: '-', source: `${A}/6/checks/toywalk.py`, reads: '-', record: '-', compare: 'n/a', quoted: '-', est: 0 });

// Tier C: the engine runs the archived sources name as the computed basis of a statement I, II or III carries.
const HC = 'engine/crates/holon-closure/examples';
const O = 'conformance/omega';
rs('I.OFFSET1', 'I', 'C', 'offset_walk.tex:224 (DISC-01: the trace identity and the conjugations in exact arithmetic)', 'OFFSET-1: every staked identity of the offset family in exact arithmetic on all 32768 modes',
  'OFFSET1_THREADS=4 $EX/offset1', `${HC}/offset1.rs engine/crates/holon-closure/src/frames_exact.rs`, `${O}/OFFSET1_RUN.txt`, 'bytes', 'modes 32768', 10);
rs('I.MASS_PERIOD1', 'I', 'C', 'returning_modes.tex:277, :281 (the census at L = 32 and the census of P)', 'MASS-PERIOD-1: periods of the frame and of the beat P at L = 32',
  '$EX/mass_period1', `${HC}/mass_period1.rs`, `${O}/MASS_PERIOD1_RUN.txt`, 'bytes',
  'none: 26560, 1: 4, 2: 4, 3: 48, 4: 5768, 6: 48, 8: 48, 16: 96, 32: 192', 5);
rs('I.PERIOD_SPEEDS1', 'I', 'C', 'returning_modes.tex:223, :277 (speeds; the slowest returning mode of P 0.255122)', 'PERIOD-SPEEDS-1: speeds by period of the frame and of P at L = 32',
  '$EX/period_speeds1', `${HC}/period_speeds1.rs`, `${O}/PERIOD_SPEEDS1_RUN.txt`, 'bytes',
  '| 0.816497..0.816497 ;; | 0.255122..1.000000 ;; P2 the frame\'s modes at rest: 368, of which not period 4: 0  (holds)', 5);
rs('II.BEAT_CYCLE1', 'II', 'C', 'beat_thirds.tex:283 (node searches; DISC-03 "numerical search for additional nodes")', 'BEAT-CYCLE-1: nodes of the beat P by two multistart searches, plants, beat S',
  '$EX/beat_cycle1', `${HC}/beat_cycle1.rs`, `${O}/BEAT_CYCLE1_RUN.txt`, 'bytes',
  'beat P: F(3,1,2) F(2,3,1) F(1,2,3): 36 nodes (13759 of 13832 starts converged); second search: 36 nodes (26867 of 27000 converged), the same set: true', 10);
rs('II.HELD_READS1B', 'II', 'C', 'beat_thirds.tex:283 (the held census, HELD_READS1B_RESULTS.md)', 'HELD-READS-1B: place sets, beat periods and shares of the 108 held modes',
  '$EX/held_reads1b', `${HC}/held_reads1b.rs`, `${O}/HELD_READS1B_RUN.txt`, 'bytes',
  'distinct 108', 5);
rs('II.HELD_CHARGE1.gates16', 'II', 'C', 'beat_thirds.tex:283 (the fractions, HELD_CHARGE1_RESULTS.md)', 'HELD-CHARGE-1 gates at lattice 16',
  'HELD_THREADS=6 $EX/held_charge1 gates --lattice 16', `${HC}/held_charge1.rs`, `${O}/held_charge1/gates_16.txt`, 'notime', 'distinct 108', 60);
rs('II.HELD_CHARGE1.gates32', 'II', 'C', 'beat_thirds.tex:283 (the fractions)', 'HELD-CHARGE-1 gates at lattice 32 (the record keeps gates_32.txt and its rerun gates_32b.txt, equal apart from timings)',
  'HELD_THREADS=6 $EX/held_charge1 gates', `${HC}/held_charge1.rs`, `${O}/held_charge1/gates_32b.txt`, 'notime', 'distinct 108', 60);
rs('II.HELD_CHARGE1.exact16', 'II', 'C', 'beat_thirds.tex:283 (the fractions)', 'HELD-CHARGE-1 exact part at lattice 16',
  'HELD_THREADS=6 $EX/held_charge1 exact --lattice 16', `${HC}/held_charge1.rs`, `${O}/held_charge1/exact_16.txt`, 'notime', 'distinct 108', 60);
rs('II.HELD_CHARGE1.exact32', 'II', 'C', 'beat_thirds.tex:283 (the fractions)', 'HELD-CHARGE-1 exact part at lattice 32',
  'HELD_THREADS=6 $EX/held_charge1 exact', `${HC}/held_charge1.rs`, `${O}/held_charge1/exact_32.txt`, 'notime', 'distinct 108', 60);
rs('II.HELD_CHARGE1.measure32', 'II', 'C', 'beat_thirds.tex:283 (the fractions: 175 modes, 2,450 reads, worst 6.1e-6)', 'HELD-CHARGE-1 measured part at lattice 32',
  'HELD_THREADS=6 $EX/held_charge1 measure', `${HC}/held_charge1.rs`, `${O}/held_charge1/measure_32.txt`, 'notime', 'distinct 108', 600);
rs('II.HELD_CHARGE1.plants32', 'II', 'C', 'beat_thirds.tex:283 (the fractions; 21 plants convicted)', 'HELD-CHARGE-1 plants at lattice 32 (against plants_32b.txt, the later of the two plant runs)',
  'HELD_THREADS=6 $EX/held_charge1 plants', `${HC}/held_charge1.rs`, `${O}/held_charge1/plants_32b.txt`, 'notime', 'CONVICTED', 300);
rs('II.HELD_READS1', 'II', 'C', 'beat_thirds.tex:283 (the held census, HELD_READS1_RESULTS.md: "held_reads1 32 --threads 4, 1204.8 s")', 'HELD-READS-1: the held census on the spinor lattice 32',
  '$EX/held_reads1 32 --threads 4', `${HC}/held_reads1.rs`, `${O}/HELD_READS1_RUN.txt`, 'notime', 'distinct', 1300);
rs('III.THREE_FAMILIES1.gates', 'III', 'C', 'three_copies_one_read.tex (records three_families1/GATES.txt); KEYSTONE1_READ.md rows GC1 to F4', 'THREE-FAMILIES-1 gates (writes GATES.txt, B_VALUES.txt, GATES.marker)',
  '$EX/three_families1 gates --out . > stdout.txt && cat GATES.txt', 'engine/crates/holon-unify/examples/three_families1.rs', 'conformance/unify/three_families1/GATES.txt', 'bytes',
  'source fnv64 7aecdb1dc092d2f0 ;; |O_h| = 48 (8 of order 3); |D_6h| = 24 (2 of order 3)', 900);
rs('III.THREE_FAMILIES1.read', 'III', 'C', 'three_copies_one_read.tex (records three_families1/READ.txt); KEYSTONE1_READ.md', 'THREE-FAMILIES-1 read (needs the gates marker in the same folder)',
  '$EX/three_families1 gates --out . > /dev/null && $EX/three_families1 read --out . > stdout.txt && cat READ.txt', 'engine/crates/holon-unify/examples/three_families1.rs', 'conformance/unify/three_families1/READ.txt', 'bytes',
  'T, 27 identical cosets', 1000);

// c3 reads the float survey c2 writes (held32.npy): run c2 first in the same folder, its output discarded.
{ const c3 = L.find((x) => x.id === 'II.c3_held_exact'); c3.cmd = c3.cmd.replace('. && $PY -I -c', '. && $PY -I c2_held_float.py > /dev/null && $PY -I -c'); }

// Added after comparing with PAPERS_REEVALUATION.md section 7 (2026-12-19): the exact referee of I's decisive check, and
// the run behind II's "one of 65,536" (SIXTEEN_FORCED1_RESULTS.md, named by beat_thirds.tex and sixteen.tex).
rs('I.PERIODS32_CENSUS', 'I', 'D', 'papers/I.md Decisive check ("On the 32-grid, 6,208 of 32,768 modes return"); listed by PAPERS_REEVALUATION.md section 7, named by no linked source', 'PERIODS-32 census: the exact referee of the 32-grid census behind Periods.periods_32',
  '$EX/periods32_census', `${HC}/periods32_census.rs`, `${O}/PERIODS32_CENSUS_RUN.txt`, 'body', '     0  26560 ;; modes: 32768 ;; G-COUNT: counts against paper 2, Corollary c:32: green', 1);
rs('II.SIXTEEN_FORCED1', 'II', 'C', 'papers/II.md DISC-05 ("one of 65,536"); SIXTEEN_FORCED1_RESULTS.md, named by beat_thirds.tex and sixteen.tex', 'SIXTEEN-FORCED-1: of 65,536 assignments of the second weak bit, the one that gives a generation',
  '$EX/sixteen_forced', 'engine/crates/holon-unify/examples/sixteen_forced.rs', `${O}/sixteen_forced1/run.txt`, 'bytes', 'of all 2^16 = 65,536 functions w2 of the state, passing P2 (one generation\'s (T3, Y)): 1', 1);

// ---------- records a source names that no I, II or III statement carries ----------
const OUT_OF_SCOPE_NOTE = 'named by the archived source for a statement outside papers I to III (it belongs with IV to VI or with the source alone)';

// ---------- discovery ----------
const problems = [];
const discovered = [];
// (a) ledger RUN rows
for (const line of rd('papers/CLAIMS.tsv').split('\n')) {
  if (line.startsWith('#') || !line.trim()) continue;
  const c = line.split('\t');
  if (!/^papers\/(I|II|III)\.md/.test(c[1] || '')) continue;
  if (c[6] === 'RUN' || c[4] === 'run') {
    discovered.push({ kind: 'ledger RUN row', item: `${c[0]} (${c[1]}; ${c[5]})` });
    if (!L.some((x) => x.cites.includes(c[0]))) problems.push(`ledger row ${c[0]} has no manifest line`);
  }
}
// (b), (c) checks folders and their scripts
const linked = new Set();
const sources = new Set();
for (const p of ['I', 'II', 'III']) {
  const t = rd(`papers/${p}.md`);
  for (const m of t.matchAll(/\]\(\.\.\/(archive\/2026-12-15f\/papers\/\d+)\/([^)#]*)/g)) {
    if (m[2].startsWith('checks')) linked.add(`${m[1]}/checks`);
    else if (m[2].endsWith('.tex')) sources.add(`${m[1]}/${m[2]}`);
  }
}
for (const s of sources) {
  const d = path.dirname(s) + '/checks';
  if (fs.existsSync(path.join(root, d))) linked.add(d);
}
for (const d of [...linked].sort()) {
  for (const f of fs.readdirSync(path.join(root, d)).sort()) {
    if (!f.endsWith('.py')) continue;
    const p = `${d}/${f}`;
    discovered.push({ kind: 'checks script', item: p });
    if (!L.some((x) => x.source === p)) problems.push(`checks script ${p} has no manifest line`);
  }
}
// (d) records the sources name
const recRe = /[A-Z0-9_]+_(?:RUN|RESULTS|READ|NOTE|RULINGS|STAKE|AMEND[0-9]*)\.(?:txt|md)|[a-z0-9_]+_runs\/[A-Za-z0-9_.-]+|three_families1\/[A-Z_.a-z]+/g;
const named = new Map(); // record -> sources
for (const s of [...sources].sort()) for (const m of rd(s).matchAll(recRe)) {
  if (!named.has(m[0])) named.set(m[0], new Set());
  named.get(m[0]).add(s.replace(/^archive\/2026-12-15f\/papers\//, ''));
}
const covered = (rec) => L.some((x) => x.record.includes(rec) || x.record.includes(rec.replace(/_(RESULTS|RUN|STAKE|AMEND\d*|RULINGS|READ)\.(md|txt)$/, '')) || x.cites.includes(rec));
const outOfScope = [];
const paperwork = [];
// the stake, amendments and rulings of a run the manifest replays are documents of that run, not computations
const RUN_OF = { KEYSTONE1: 'III.rate', MOVING_READ1: 'III.rate', THREE_FAMILIES1: 'III.THREE_FAMILIES1.gates' };
// statements a paper carries on a Lean proof, whose run the paper does not cite
const LEAN_CARRIED = {};
for (const [rec, srcs] of [...named].sort()) {
  discovered.push({ kind: 'record named by a source', item: rec });
  if (covered(rec)) continue;
  const base = rec.replace(/_(RESULTS|RUN|STAKE|AMEND\d*|RULINGS|READ)\.(md|txt)$/, '');
  const stem = rec.replace(/\.(md|txt)$/, '');
  if (RUN_OF[base] && /_(STAKE|AMEND\d*|RULINGS)\.md$/.test(rec)) paperwork.push({ rec, run: RUN_OF[base] });
  else outOfScope.push({ rec, srcs: [...srcs].join(', '), note: LEAN_CARRIED[stem] || '' });
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

// ---------- output ----------
const head = ['id', 'paper', 'tier', 'cites', 'computes', 'command', 'source_files', 'source_sha256', 'reads', 'record', 'record_sha256', 'compare', 'quoted', 'est_seconds'];
const out = [
  '# M1 manifest (papers I, II, III): written by conformance/m1/manifest.mjs; replayed by conformance/m1/replay.sh.',
  '# Python lines: Python 3.12 with numpy 2.5.5, scipy 1.18.1, sympy 1.14.0, mpmath 1.3.0 (the archived scripts pin no versions; a difference that is a library deprecation is recorded as such); Rust lines: rustc 1.95.0 release.',
  `# tier A: cited by the paper or its ledger row, or in a checks folder the paper links; B: the checks of a source the paper links; C: an engine run a linked source names as the basis of a statement the paper carries; D: a run behind a number the paper quotes that no linked source names (added from PAPERS_REEVALUATION.md section 7).`,
  `# discovered by code: ${discovered.filter((d) => d.kind === 'ledger RUN row').length} ledger RUN rows, ${discovered.filter((d) => d.kind === 'checks script').length} checks scripts in ${linked.size} folders, ${named.size} records named by ${sources.size} linked sources (${outOfScope.length} out of scope and ${paperwork.length} documents of a replayed run, listed at the end).`,
  head.join('\t'),
];
const srcSha = (s) => s.split(' ').map((p) => `${path.basename(p)}=${sha(p).slice(0, 16)}`).join(' ');
const order = [...L].sort((a, b) => a.est - b.est || a.id.localeCompare(b.id));
for (const x of order) {
  out.push([x.id, x.paper, x.tier, x.cites, x.computes, x.cmd, x.source, srcSha(x.source), x.reads, x.record,
    x.record === '-' ? '-' : sha(x.record).slice(0, 16), x.compare, x.quoted, String(x.est)].join('\t'));
}
out.push('# records named by a linked source and carried by no statement of I, II or III (not run here; ' + OUT_OF_SCOPE_NOTE + '):');
for (const o of outOfScope) out.push(`# out-of-scope\t${o.rec}\tnamed by ${o.srcs}${o.note ? '\t' + o.note : ''}`);
out.push('# documents of a run the manifest replays (stake, amendments, rulings; not computations):');
for (const p of paperwork) out.push(`# paperwork\t${p.rec}\tof ${p.run}`);
process.stdout.write(out.join('\n') + '\n');
