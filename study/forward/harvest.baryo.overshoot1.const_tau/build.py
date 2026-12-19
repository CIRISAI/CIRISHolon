#!/usr/bin/env python3
# Writes records/, evidence.tsv and quotes.tsv of this manual harvest from the tables below.
# Every quote's line is looked up in the file at the commit named; check_quotes.py then checks each row again.
# usage: python3 build.py [path to a clone of CIRISAI/CIRISHolon that has every branch]
import json, os, subprocess, sys, hashlib
from decimal import Decimal
TREE = sys.argv[1] if len(sys.argv) > 1 else '/Users/macmini/CIRISHolon-wt/gantt-evidence'
HERE = os.path.dirname(os.path.abspath(__file__))
P = 'harvest.baryo.overshoot1.const_tau'
AUTHOR = 'CIRISHolon manual harvest, Claude Fable 5.2 subagent'
REPO = 'CIRISAI/CIRISHolon'
D = 'conformance/baryo/overshoot1/'
STAKE, PRED, WALK = D + 'CONST_TAU_STAKE.md', D + 'CONST_TAU_PRED.md', D + 'CONST_TAU_WALK.md'
C = {  # commit, time
 'stake': ('a087e648acf189303985781bd1052263a1c45b4e', '2026-11-29T19:39:28-06:00'),
 'tests': ('c25906c2396cf021db58254aefc5220603bc7d2a', '2026-11-29T19:42:34-06:00'),
 'code':  ('8b2a8ddc8e6efbb494508af88b5ee463714bc098', '2026-11-29T20:19:30-06:00'),
 'pred':  ('8c0632ac26bd0e714ac811f5d95406ae944ed3cd', '2026-11-29T20:24:51-06:00'),
 'r1':    ('7224fcf103b3beb301507dc2b93317ad4a66c912', '2026-11-29T22:41:12-06:00'),
 'r2':    ('82d23b7075f44f50c45b3356d1266dc0d451c493', '2026-11-29T22:48:17-06:00'),
}
EXAMPLE = 'engine/crates/holon-baryo/examples/const_tau.rs'
C['ex'] = C['r1']   # the example as committed with the report
FILE_OF = {'r1': WALK, 'r2': WALK, 'pred': PRED, 'stake': STAKE, 'ex': EXAMPLE}

def git(*a):
    return subprocess.run(['git', '-C', TREE] + list(a), capture_output=True, check=True).stdout
_cache = {}
def text(key):
    if key not in _cache:
        _cache[key] = git('show', C[key][0] + ':' + FILE_OF[key]).decode().split('\n')
    return _cache[key]
def line_of(key, quote):
    hits = [i + 1 for i, l in enumerate(text(key)) if quote in l]
    if len(hits) != 1:
        raise SystemExit(f'quote found {len(hits)} times at {key}: {quote[:70]}')
    return hits[0]
def dec(x):
    s = format(Decimal(str(x)), 'f')
    if '.' in s: s = s.rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s
def N(name, value, unit, **k):
    d = {'name': name, 'value': dec(value), 'unit': unit}
    for a, b in k.items(): d[a] = dec(b)
    return d

BASE = ("CONST_TAU (campaign 11 in CAMPAIGNS.md): the two-sector walk of holon-baryo's two-flavour toy, washout K = 10 and 46, "
        "flavour mix p = 0.5, K >= 50 kept blind and not run. Stake frozen at a087e648 (2026-11-29T19:39:28-06:00); no amendment to it and no ruling "
        "of the research lead on its rules was found on any branch (FIRST_HEAT2_D0_RULING.md, 2026-12-06, names the report only as a file it searched). The report calls itself arithmetic on the toy with no claim about nature. "
        "No log of any run was kept: the report's tables are the only record of the numbers. ")
records, quotes = [], []
MENDING = False   # set where the mend of 2026-12-18 begins; the records written before it are left byte for byte
HOW = {'pred': 'the prediction file says: ', 'stake': 'the stake says: ', 'ex': 'the example that printed the table has: '}

def S(sid, kind, strength, what, name, says, key, quote, when, numbers=None, label=None, more=()):
    r = {'spec': 'ciris/study/0', 'type': 'statement', 'id': f'{P}.{sid}', 'author': AUTHOR, 'held': 'reported', 'kind': kind,
         'field': 'nature', 'found': C[key][1], 'harvested': '2026-12-18', 'says': says,
         'about': {'what': what, 'name': name}, 'when': BASE + when}
    if strength: r['strength'] = strength
    g = []
    for k, q in [(key, quote)] + list(more):
        ln = line_of(k, q)
        g.append({'role': 'source', 'ref': {'place': {'repo': REPO, 'commit': C[k][0], 'path': FILE_OF[k], 'at': f'line {ln}'}},
                  'how': (HOW.get(k, 'the report says: ') if MENDING else 'the report says: ') + q})
        quotes.append((r['id'], q, FILE_OF[k], ln, C[k][0]))
    r['grounds'] = g
    if numbers:
        out = []
        for x in numbers:  # a range is written as its two ends, both the report's own figures; no midpoint is made up
            if 'low' in x and 'high' in x:
                out.append({'name': x['name'] + ', low end', 'value': x['low'], 'unit': x['unit']})
                out.append({'name': x['name'] + ', high end', 'value': x['high'], 'unit': x['unit']})
            else: out.append(x)
        r['numbers'] = out
    r['native'] = {'id': 'CONST_TAU (campaign 11)', 'label': label or 'report'}
    records.append(r)

GRID = "Cells: kappa = 0.0889, 0.1581, 0.2812, 0.5, 1.0 and 5.0 at K = 10 and at K = 46, twelve in all. "
TAU = ("Ladder edges_tau (frames of constant duration in cosmic time, ticks uniform in z^2, n_M frames per Hubble time at z = 1), z from 0.01 to 60, "
       "rungs n_M = 8, 16, 32, 64, 128 (14400 to 230400 frames); a_tau is Richardson's limit of n_M D on the last three rungs, "
       "D = (Tr_RE - Tr_ER)/Tr_sym. ")

# ---- the stakes' results
S('s1_identity', 'fact', 'measured', 'model', 'the identity c = d ln Tr_sym / d ln kappa on the banked ladder',
  "S1 is reported MET at all 12 cells: the banked order coefficient c equals the log-derivative of the symmetric yield, with worst |c - G(0.02)| of 5.3e-5 against a bound of 5e-4 and worst finite-difference error of 3.4e-5 against a bound of 1e-4.",
  'r1', '| S1 identity `c = d ln Tr_sym / d ln kappa` | MET | 12 cells; worst `|c - G(0.02)|` 5.3e-5 (bound 5e-4); worst finite-difference error 3.4e-5 (bound 1e-4) |',
  GRID + "Banked ladder edges_geo(512, 0); c from defect_coefficient on the ladder 16..512; G a central difference at steps 0.04 and 0.02. "
  "The report prints the two worst values only; the per-cell values are not found yet (searched: the report, every file named const_tau on every branch by git log --all; no log is kept). "
  "The commit that added the code (8b2a8ddc, 2026-11-29T20:19:30-06:00) already says in its message that the new tests pass with S1 and S2 MET.",
  [N('cells', 12, 'cells', out_of=12), N('worst |c - G(0.02)|', '5.3e-5', 'absolute'), N('bound on |c - G(0.02)|', '5e-4', 'absolute'),
   N('worst finite-difference error', '3.4e-5', 'absolute'), N('bound on finite-difference error', '1e-4', 'absolute')], 'S1')

S('s2_uniform', 'fact', 'measured', 'model', 'the order defect D on a ladder uniform in z',
  "S2 is reported MET: on the ladder of constant frame width in z the two read orders give D = 0.0 exactly at every rung n_L = 16 to 256, at all 12 cells.",
  'r1', '| S2 uniform-in-z ladder has no first-order defect | MET | `D = 0.0` exactly at every rung n_L = 16..256, all 12 cells',
  GRID + "Ladder edges_lin(n_L, 0.01, 60), n_L = 16, 32, 64, 128, 256; D = (Tr_RE - Tr_ER)/Tr_sym. The report gives the reason the stake gave beforehand: "
  "on a constant-width ladder the orders differ only in the one truncated last frame, where the washout has frozen out.",
  [N('D at every rung and cell', 0, 'ratio'), N('cells', 12, 'cells', out_of=12), N('rungs', 5, 'rungs', out_of=5)], 'S2')

S('s3a_order_sign', 'fact', 'measured', 'model', 'order and sign of the order defect on the constant-frame ladder',
  "S3a is reported MET: on the constant-frame ladder the defect falls as n_M to the power -q with q = 1.003 to 1.004 at K = 10 and 1.02 at K = 46 for kappa <= 0.5 (1.003 and 1.021 at kappa = 1 in the table), no sign differs from the prediction's, and a_tau has the sign opposite to the banked c at every kappa <= 0.2812 cell at both K.",
  'r1', '| S3a order and sign on `edges_tau` | MET | order q = 1.003 to 1.004 (K = 10), 1.02 (K = 46) for kappa <= 0.5, 1.000 at kappa 5; sign opposite to banked `c` at every kappa <= 0.2812 cell, K = 10 and 46 |',
  GRID + TAU + "S3a applies where |a_pred| >= 0.02, which leaves out kappa = 5 at both K (ten cells). The table's q at those ten cells: 1.004, 1.004, 1.004, 1.003, 1.003 (K = 10) and 1.024, 1.023, 1.023, 1.022, 1.021 (K = 46); "
  "a_tau and the prediction are both negative at all ten. The two cells marked 'same' as the banked c (K = 10 kappa 5; K = 46 kappa 1) are outside the opposite-sign clause, which covers kappa <= 0.2812 only.",
  [N('order q, K = 10, kappa <= 0.5', '1.0035', 'exponent', low='1.003', high='1.004'), N('order q, K = 46, kappa <= 0.5', '1.023', 'exponent', low='1.022', high='1.024'),
   N('order q, K = 10, kappa = 1', '1.003', 'exponent'), N('order q, K = 46, kappa = 1', '1.021', 'exponent'),
   N('cells with kappa <= 0.2812 where a_tau is opposite in sign to banked c', 6, 'cells', out_of=6)], 'S3a',
  more=[('r1', 'The same-sign cells (K = 10 kappa 5; K = 46 kappa 1) are cells where the prediction already has the banked sign; no sign was missed.'),
        ('r1', '   46   1.0000 |  -7.24569e-2  -6.43552e-2  -6.04531e-2  -5.91278e-2  -5.87332e-2 |  -5.83386e-2   5.36e-4  1.021 |  -1.46867e-1  same  -5.85856e-2')])

S('s3b_coefficient', 'fact', 'measured', 'model', 'the constant-frame coefficient a_tau against the committed prediction',
  "S3b is reported MET: the measured coefficient a_tau agrees with the committed prediction -sum rho_k / z_k^2 within 0.1 to 0.5 % at K = 10 (kappa 0.09 to 5) and 0.5 to 1.0 % at K = 46 (kappa 0.09 to 1), against a tolerance of 10 %; at K = 46, kappa = 5 the table gives 8.00811e-4 against 8.00806e-4.",
  'r1', '| S3b coefficient `-Int rho z^-2` | MET | within 0.1 to 0.5 % (K = 10, kappa 0.09 to 5) and 0.5 to 1.0 % (K = 46, kappa 0.09 to 1), tolerance 10 % |',
  GRID + TAU + "The prediction is the n_ref = 1024 column of CONST_TAU_PRED.md, committed at 8c0632ac (2026-11-29T20:24:51-06:00). The rule is 10 % where |a_pred| >= 0.02 and 2e-3 absolute elsewhere (kappa = 5 at both K). "
  "By this harvest's arithmetic on the report's own table (check_numbers.py), the differences are 0.06 to 0.08 % at K = 10 and 0.42 to 0.48 % at K = 46 for kappa <= 1, and 5e-7 and 5e-9 absolute at the two kappa = 5 cells: smaller than the verdict row's figures, and inside the tolerance either way.",
  [N('difference from prediction, K = 10, as the verdict row gives it', '0.3', 'percent', low='0.1', high='0.5'),
   N('difference from prediction, K = 46, as the verdict row gives it', '0.75', 'percent', low='0.5', high='1.0'),
   N('tolerance', 10, 'percent'), N('a_tau at K = 46, kappa = 5', '8.00811e-4', 'ratio'), N('a_pred at K = 46, kappa = 5', '8.00806e-4', 'ratio')], 'S3b',
  more=[('r1', '   46   5.0000 |   7.99352e-4   7.99911e-4   8.00502e-4   8.00722e-4   8.00766e-4 |   8.00811e-4   1.32e-7  1.000 |  -2.86956e-2   opp   8.00806e-4')])

S('s3_cell_k10_kappa0p1581', 'fact', 'measured', 'model', 'a_tau at K = 10, kappa = 0.1581',
  "At K = 10, kappa = 0.1581 the Richardson value from the rungs up to n_M = 128 is a_tau = -9.83296e-2 with error 1.82e-4 and order 1.004, against the prediction -9.84055e-2; the banked ladder's c there is +3.15481e-1.",
  'r1', '   10   0.1581 |  -1.04685e-1  -1.00391e-1  -9.89845e-2  -9.85662e-2  -9.84479e-2 |  -9.83296e-2   1.82e-4  1.004 |   3.15481e-1   opp  -9.84055e-2',
  TAU + "One cell of the S3 table. err is |R(128) - R(64)|.",
  [N('a_tau', '-9.83296e-2', 'ratio'), N('Richardson error', '1.82e-4', 'ratio'), N('order q', '1.004', 'exponent'), N('banked c', '3.15481e-1', 'ratio'),
   N('a_pred', '-9.84055e-2', 'ratio'), N('n_M D at n_M = 128', '-9.84479e-2', 'ratio')], 'S3 table')

S('s3_largest_rung', 'fact', 'measured', 'instrument', 'the constant-frame ladder of rungs',
  "The largest rung that fit was n_M = 128 (230400 frames, 18 s), and across the doubling n_M D converges with a Richardson error under 1.1 % of a_tau.",
  'r1', 'Largest n_M that fit: 128 (230400 frames, 18 s). The doubling shows `n_M D` converging with Richardson error under 1.1 % of a_tau.',
  TAU + "The stake asked for the ladder 8 to 128 and for the largest rung that fits the scheduler limit to be reported; all five rungs ran.",
  [N('largest n_M', 128, 'frames per Hubble time at z = 1'), N('frames at the largest rung', 230400, 'frames'), N('time of the largest rung', 18, 's'),
   N('Richardson error, upper limit', '1.1', 'percent of a_tau')], 'S3 table')

S('s3_k46_extrapolation', 'conclusion', 'measured', 'instrument', 'what the K = 46 coefficient differences can show',
  "The report reads the coefficient differences at K = 46 and kappa up to 0.5 as of the size of the extrapolation error: q = 1.02 and Richardson errors of 1.0 to 1.1 % are visible there.",
  'r1', 'At K = 46 and kappa up to 0.5, q = 1.02 and Richardson errors of 1.0 to 1.1 % are visible, so the 0.5 to 1 % coefficient differences there are of the size of the extrapolation error.',
  TAU + "K = 46, kappa = 0.0889 to 0.5. The report's reading of its own table; no further rung was run here.",
  [N('order q at K = 46', '1.02', 'exponent'), N('Richardson error at K = 46', '1.05', 'percent', low='1.0', high='1.1')], 'S3 table')

S('s3_mechanism', 'conclusion', 'measured', 'model', 'the order defect on frames of fixed duration',
  "The report concludes that the mechanism stands: on fixed frames the net is first order in 1/n_M, with the sign reversed relative to the banked ladder at the same assignment, and weighted by minus the integral of rho(z) z^-2.",
  'r1', 'S3 MET means the mechanism stands: on fixed frames the net is first order in 1/n_M with the sign reversed relative to the banked ladder at the same assignment, and weighted `-Int rho(z) z^-2 dz`.',
  GRID + TAU + "Drawn from S3a and S3b in the two-flavour toy; the stake fixed beforehand that S3a MET would be read this way. The radiation-era law n(z) = n_M z^2 is assumed, not verified.", None, 'S3')

# ---- plants
PL = "A plant of the stake: all five must hold or the run is not read. "
S('p1_same_order_zero', 'fact', 'measured', 'instrument', 'plant P1: the same order in both sectors',
  "Plant P1 is reported as passing: the same read order in both sectors gives zero net on the geo, lin and tau ladders, with |net|/|total| <= 1e-12.",
  'r1', '| P1 same order gives zero net | pass | geo, lin, tau; `|net|/|total| <= 1e-12` |',
  PL + "The report restates the bound and prints no measured value; none is found yet (searched: the report and every const_tau file on every branch; no log kept). tests/const_tau.rs (c25906c2) asserts the bound.",
  [N('bound on |net|/|total|', '1e-12', 'ratio')], 'P1')
S('p2_swap_flips', 'fact', 'measured', 'instrument', 'plant P2: swapping the assignment',
  "Plant P2 is reported as passing: the nets for the two assignments sum to exactly 0 on all three ladders, and also at the maximum over kappa.",
  'r1', '| P2 swap flips exactly | pass | sum exactly 0, all three ladders; also at the maximum (below) |',
  PL + "Assignments (ER, RE) and (RE, ER) on geo, lin and tau.", [N('net(ER, RE) + net(RE, ER)', 0, 'net per decay')], 'P2',
  more=[('r1', 'swap check: net(ER,RE) + net(RE,ER) = 0 exactly at the maximum')])
S('p3_banked_reproduce', 'fact', 'measured', 'instrument', "plant P3: the banked ladder's tests",
  "Plant P3 is reported as passing: holon-baryo's 15 unit tests, the 8 tests of frame_coeff and the 7 of two_sector all pass unchanged.",
  'r1', '| P3 banked numbers reproduce | pass | `--lib` 15, `--test frame_coeff` 8, `--test two_sector` 7, all pass unchanged |',
  PL + "Run after edges_tau, edges_lin, walk_profile and rho_frames were added to walk.rs.",
  [N('unit tests passing', 15, 'tests', out_of=15), N('frame_coeff tests passing', 8, 'tests', out_of=8), N('two_sector tests passing', 7, 'tests', out_of=7)], 'P3')
S('p4_read_off_zero', 'fact', 'measured', 'instrument', 'plant P4: read off and washout off',
  "Plant P4 is reported as passing: with the read off, and with the washout off, the defect on the lin and tau ladders is zero to 1e-13.",
  'r1', '| P4 read-off, washout-off zero defect on lin and tau | pass | <= 1e-13 |',
  PL + "The report restates the bound and prints no measured value; none is found yet (same search as P1).", [N('bound on the relative defect', '1e-13', 'ratio')], 'P4')
S('p5_ladder_shape', 'fact', 'measured', 'instrument', 'plant P5: the shape of edges_tau and edges_lin',
  "Plant P5, the shape of the two new ladders, is reported as passing; the report gives no number for it.",
  'r1', '| P5 ladder shape | pass | |',
  PL + "The rule has five parts (first edge, last edge, strictly increasing, interior spacing constant to 1e-12, frame count within 1 of the formula). The report's numbers cell is empty. "
  "Elsewhere it gives frames per rung of 14400 to 230400 at n_M = 8 to 128, which is 1800 n_M as the stake's formula has it. The test in tests/const_tau.rs (c25906c2) checks the spacing to 1e-9, not 1e-12.",
  None, 'P5', more=[('r1', '## S3 table (`const_tau tau`; frames per rung 14400, 28800, 57600, 115200, 230400 at n_M = 8..128)')])

# ---- the prediction and the order of work
S('pred_values', 'fact', 'measured', 'model', 'the predicted constant-frame coefficient a_pred',
  "The prediction file gives a_pred = -sum rho_k / z_k^2 at the 12 cells from the symmetric walk on the banked ladder alone, from -8.249272e-2 to -1.008318e-1 at K = 10 for kappa <= 0.5 and -1.701993e-1 to -2.660384e-1 at K = 46; the staked value is the n_ref = 1024 column, and the column c_sum equals the banked c of S1 to 1e-5.",
  'pred', 'run. The staked value is the n_ref = 1024 column (it differs from 512 by at most 5e-7 of its size at kappa <= 0.5; the column `c_sum` equals the banked `c` of S1 to 1e-5).',
  GRID + "rho_k from rho_frames on edges_geo(512, 0) and on 1024; z_k the end edge of frame k. The file says the constant-frame ladder edges_tau is not used by this run. Committed at 8c0632ac, after the code (8b2a8ddc) and before the report (7224fcf1).",
  [N('a_pred, K = 10, kappa = 0.0889', '-8.249272e-2', 'ratio'), N('a_pred, K = 10, kappa = 0.1581', '-9.840547e-2', 'ratio'), N('a_pred, K = 10, kappa = 0.2812', '-1.008318e-1', 'ratio'),
   N('a_pred, K = 10, kappa = 0.5', '-8.544972e-2', 'ratio'), N('a_pred, K = 10, kappa = 1', '-5.009397e-2', 'ratio'), N('a_pred, K = 10, kappa = 5', '-2.159169e-3', 'ratio'),
   N('a_pred, K = 46, kappa = 0.0889', '-2.457548e-1', 'ratio'), N('a_pred, K = 46, kappa = 0.1581', '-2.660384e-1', 'ratio'), N('a_pred, K = 46, kappa = 0.2812', '-2.422264e-1', 'ratio'),
   N('a_pred, K = 46, kappa = 0.5', '-1.701993e-1', 'ratio'), N('a_pred, K = 46, kappa = 1', '-5.858332e-2', 'ratio'), N('a_pred, K = 46, kappa = 5', '8.008190e-4', 'ratio'),
   N('largest relative difference between n_ref 512 and 1024, kappa <= 0.5', '5e-7', 'ratio'), N('agreement of c_sum with banked c', '1e-5', 'absolute')], 'prediction',
  more=[('pred', '   10   0.1581   -9.840548e-2   -9.840547e-2    3.154863e-1    3.154862e-1')])
S('pred_before_walk', 'fact', 'measured', 'record', 'the order of the prediction and the constant-frame walk',
  "The report says the prediction was committed, at 8c0632a, before the constant-frame walk ran, and that every run went through grace-sched.",
  'r1', 'prediction `CONST_TAU_PRED.md` (8c0632a, committed before the constant-frame walk ran). Every run went through `grace-sched`.',
  "Git shows the order of the commits, not of the runs: stake a087e648 19:39:28, tests c25906c2 19:42:34, code and example 8b2a8ddc 20:19:30, prediction 8c0632ac 20:24:51, report 7224fcf1 22:41:12 (all 2026-11-29, -06:00), each an ancestor of the next. "
  "The example's tau mode was already in the code commit, 5 minutes before the prediction commit; when the walk first ran is not on record (no scheduler log is kept).", None, 'header')
S('toy_no_claim', 'fact', 'measured', 'record', 'the scope the report gives itself',
  "The report says it is blinded to K = 10 and 46 at p = 0.5 only, is arithmetic on the two-flavour toy with no claim about nature, and edited no banked record or root document.",
  'r1', 'Blinded: K = 10 and 46, p = 0.5 only. Arithmetic on the two-flavour toy; no claim about nature. No banked record or root doc was edited.',
  "The report's own header.", None, 'header')

# ---- the normalisation finding
NORM = "Not a stake: the report calls it an answer from the code. The banked record is TWO_SECTOR_WALK.md (first on record at c559b344, 2026-11-29T18:37:56-06:00) and src/two_sector.rs. "
S('norm_code_reading', 'fact', 'measured', 'instrument', "how two_sector.rs sources the two sectors and divides the net",
  "Reading src/two_sector.rs, the report finds that each sector is driven by the full source g, while net_per_decay divides the difference of the two sectors by the total decays Sum g with the washout off.",
  'r1', "In `src/two_sector.rs`, `sector_walk` adds `t.sv[k]` to each sector (lines 115 to 118): each sector is driven by the FULL source `g` (modelling choice 1, lines 35 to 36). `net_per_decay` (line 168) divides `Tr n_L - Tr n_Lbar` by `t.decays`",
  NORM + "An audit of the code by its line numbers at the time of the report (7224fcf1).", None, 'normalisation finding')
S('norm_split_run', 'fact', 'measured', 'instrument', 'the net with the source split g/2 to each sector',
  "With the source split g/2 to each sector and the same denominator, the net is 0.500000 of the full-source net at all six rows run (K = 10 and 46, kappa = 0.1581 and 1, on geo64 and tau16).",
  'r1', '   10   0.1581  geo64  -2.83446237e-4  -1.41723119e-4   0.500000',
  NORM + "Run const_tau split: K = 10 at kappa 0.1581; K = 46 at kappa 0.1581 and 1.0; ladders geo at n = 64 and tau at n_M = 16.",
  [N('ratio of half-source net to full-source net', '0.5', 'ratio'), N('rows', 6, 'rows', out_of=6),
   N('net, full source, K = 10, kappa 0.1581, geo64', '-2.83446237e-4', 'net per decay'), N('net, half source, K = 10, kappa 0.1581, geo64', '-1.41723119e-4', 'net per decay')],
  'normalisation finding', more=[('r1', '   46   1.0000  tau16   5.41897062e-5   2.70948531e-5   0.500000')])
S('norm_banked_twice', 'conclusion', 'measured', 'record', "the banked two-sector A_max",
  "The report concludes that the banked A_max of TWO_SECTOR_WALK table 3, with the n_obs and T* derived from it, is twice the per-decay value, and that the physical net per decay is c/(2n) times the efficiency.",
  'r1', 'Result: the banked A_max (TWO_SECTOR_WALK table 3, and the n_obs and T* derived from it) is TWICE the per-decay value as it stands; the physical net per decay is `c/(2n)` times the efficiency.',
  NORM + "It rests on the premise that one heavy-neutrino decay feeds the lepton or the antilepton sector with weight 1/2 each at epsilon = 0. The report leaves the banked record unchanged and uses A_phys = A_banked/2 in everything after.",
  [N('banked A over per-decay A', 2, 'ratio')], 'normalisation finding',
  more=[('r1', 'One heavy-neutrino decay feeds the lepton OR the antilepton sector, with weight 1/2 each at epsilon = 0, so the physical sector source is `g/2` and the denominator stays `Sum g`.')])
S('norm_affected_figures', 'conclusion', 'measured', 'record', 'the banked figures that double',
  "Halved to the per-decay value, the banked ranges become A_max 0.002 to 0.0125 (banked 0.004 to 0.025), n_obs 2.9e4 to 2.0e5 (banked 5.8e4 to 4.0e5) and T* 6.6e15 to 1.73e16 GeV (banked 4.7e15 to 1.22e16 GeV); the T* range is scaled, not rerun.",
  'r2', '| T* | 4.7e15 to 1.22e16 GeV | 6.6e15 to 1.73e16 GeV (scaled, not rerun) |',
  NORM + "Ranges over the 9 (K, p) rows of the banked table 3. A and n scale as 2 to 1 and T by the square root of 2. Added to the report at 82d23b70, seven minutes after its first commit.",
  [N('A_max per decay', '0.00725', 'net per decay times n', low='0.002', high='0.0125'), N('A_max as banked', '0.0145', 'net per decay times n', low='0.004', high='0.025'),
   N('n_obs per decay', '114500', 'frames', low='2.9e4', high='2.0e5'), N('n_obs as banked', '229000', 'frames', low='5.8e4', high='4.0e5'),
   N('T* per decay', '1.195e16', 'GeV', low='6.6e15', high='1.73e16'), N('T* as banked', '8.45e15', 'GeV', low='4.7e15', high='1.22e16')],
  'normalisation finding', more=[('r2', '| A_max, range over the 9 (K, p) rows | 0.004 to 0.025 | 0.002 to 0.0125 |'), ('r2', '| n_obs | 5.8e4 to 4.0e5 | 2.9e4 to 2.0e5 |')])
S('norm_rerun_banked_ladder', 'fact', 'measured', 'model', 'the banked ladder re-run at K = 46 and K = 10, p = 0.5',
  "Re-run on the banked ladder at p = 0.5, K = 46 gives A 3.68e-3, n 5.80e4, T 1.22e16 as banked and A 1.84e-3, n 2.90e4, T 1.73e16 per decay; K = 10 gives A 1.98e-2, n 3.11e5, T 5.28e15 as banked and A 9.89e-3, n 1.56e5, T 7.47e15 per decay.",
  'r2', '| re-run here, K = 46, p = 0.5, banked ladder | A 3.68e-3, n 5.80e4, T 1.22e16 | A 1.84e-3, n 2.90e4, T 1.73e16 |',
  NORM + "Maxima over kappa on edges_geo; T in GeV from T = M_Pl/sqrt(17.1511 n).",
  [N('A as banked, K = 46', '3.68e-3', 'net per decay times n'), N('n as banked, K = 46', '5.80e4', 'frames'), N('T as banked, K = 46', '1.22e16', 'GeV'),
   N('A per decay, K = 46', '1.84e-3', 'net per decay times n'), N('n per decay, K = 46', '2.90e4', 'frames'), N('T per decay, K = 46', '1.73e16', 'GeV'),
   N('A as banked, K = 10', '1.98e-2', 'net per decay times n'), N('n as banked, K = 10', '3.11e5', 'frames'), N('T as banked, K = 10', '5.28e15', 'GeV'),
   N('A per decay, K = 10', '9.89e-3', 'net per decay times n'), N('n per decay, K = 10', '1.56e5', 'frames'), N('T per decay, K = 10', '7.47e15', 'GeV')],
  'normalisation finding', more=[('r2', '| re-run here, K = 10, p = 0.5, banked ladder | A 1.98e-2, n 3.11e5, T 5.28e15 | A 9.89e-3, n 1.56e5, T 7.47e15 |')])
S('norm_banked_not_edited', 'fact', 'measured', 'record', 'the banked two-sector records after the finding',
  "The report says the banked records (TWO_SECTOR_WALK.md, its table 3, tests/two_sector.rs, src/two_sector.rs) are not edited, nothing is registered and no root document is touched.",
  'r2', 'The banked records (`TWO_SECTOR_WALK.md`, its table 3, `tests/two_sector.rs`, `src/two_sector.rs`) are NOT edited, nothing is registered, no root doc touched.',
  NORM + "As of the report's second commit, 82d23b70. Whether they were corrected later was not searched in this harvest.", None, 'normalisation finding')
S('norm_not_affected', 'conclusion', 'measured', 'record', 'the figures the factor of two leaves alone',
  "The report says the coefficient c, D and b are not affected, being ratios to a sector's own yield or to the symmetric yield; the figures that carry the efficiency (the net per decay, A, n_obs and T*) are the ones that double.",
  'r2', 'The two-sector FIGURES that carry the efficiency, the net per decay, A, n_obs and T*, are the ones that double.',
  NORM + "It adds that FRAME_COEFF.md table 5 uses c alone with no efficiency and is a different unit conversion.", None, 'normalisation finding',
  more=[('r2', 'Not affected: the coefficient `c`, `D`, `b` (ratios of a sector')])

# ---- epoch
EP = ("n = 0.0096 |A_phys| / 6.1e-10 with A_phys the per-decay value (half the banked normalisation), 0.0096 the banked dilution factor and 6.1e-10 the observed excess; "
      "T = M = M_Pl/sqrt(17.1511 n), M_Pl = 1.2209e19 GeV, one frame = one Planck time; lepton = ER, antilepton = RE; p = 0.5. ")
S('epoch_max_tau', 'fact', 'measured', 'model', 'the epoch at the maximum over kappa on the fixed-duration walk',
  "At the maximum over kappa on the fixed-duration walk, K = 10 gives A_phys = +3.53e-3 at kappa 0.358, n = 5.56e4 and T = 1.25e16 GeV; K = 46 gives +1.62e-3 at kappa 0.242, n = 2.55e4 and T = 1.85e16 GeV.",
  'r1', '| 10 | tau, n_M | 0.358 | +3.53e-3 | 5.56e4 | 1.25e16 |',
  EP + "Run const_tau epoch: maximum over 61 kappa from 0.05 to 50. n here is n_M, frames per Hubble time at z = 1.",
  [N('kappa at the maximum, K = 10', '0.358', 'rate'), N('A_phys, K = 10', '3.53e-3', 'net per decay times n'), N('n_M, K = 10', '5.56e4', 'frames per Hubble time'), N('T = M, K = 10', '1.25e16', 'GeV'),
   N('kappa at the maximum, K = 46', '0.242', 'rate'), N('A_phys, K = 46', '1.62e-3', 'net per decay times n'), N('n_M, K = 46', '2.55e4', 'frames per Hubble time'), N('T = M, K = 46', '1.85e16', 'GeV')],
  'epoch (a)', more=[('r1', '| 46 | tau, n_M | 0.242 | +1.62e-3 | 2.55e4 | 1.85e16 |')])
S('epoch_max_banked', 'fact', 'measured', 'model', 'the epoch at the maximum over kappa on the banked ladder, per decay',
  "At the maximum over kappa on the banked ladder, per decay, K = 10 gives A_phys = -9.89e-3 at kappa 0.252, n = 1.56e5 and T = 7.5e15 GeV; K = 46 gives -1.84e-3 at kappa 0.151, n = 2.90e4 and T = 1.73e16 GeV.",
  'r1', '| 10 | banked, n | 0.252 | -9.89e-3 | 1.56e5 | 7.5e15 |',
  EP + "Run const_tau epoch on edges_geo, where n is the same at every T.",
  [N('kappa at the maximum, K = 10', '0.252', 'rate'), N('A_phys, K = 10', '-9.89e-3', 'net per decay times n'), N('n, K = 10', '1.56e5', 'frames per Hubble time'), N('T, K = 10', '7.5e15', 'GeV'),
   N('kappa at the maximum, K = 46', '0.151', 'rate'), N('A_phys, K = 46', '-1.84e-3', 'net per decay times n'), N('n, K = 46', '2.90e4', 'frames per Hubble time'), N('T, K = 46', '1.73e16', 'GeV')],
  'epoch (a)', more=[('r1', '| 46 | banked, n | 0.151 | -1.84e-3 | 2.90e4 | 1.73e16 |')])
S('epoch_max_ratio', 'fact', 'measured', 'model', 'A_max on the fixed-duration walk against the banked ladder',
  "On the fixed-duration walk A_max is 0.36 of the banked-ladder maximum at K = 10 and 0.88 of it at K = 46.",
  'r1', 'On the fixed-duration walk A_max is 0.36 (K = 10) and 0.88 (K = 46) of the banked-ladder maximum.',
  EP + "Magnitudes; the two ladders' maxima fall at different kappa and have opposite signs.",
  [N('A_max ratio, K = 10', '0.36', 'ratio'), N('A_max ratio, K = 46', '0.88', 'ratio')], 'epoch (a)')
S('epoch_max_is_upper_bound', 'conclusion', 'measured', 'model', 'what the maximum over kappa gives',
  "The report reads n at the maximum over kappa as an upper bound, because the maximum is taken over a free reader rate.",
  'r1', '(a) Maximum over kappa, an UPPER BOUND on n (the maximum is taken over a free reader rate;',
  EP + "The reader's rate kappa is not derived in this model.", None, 'epoch (a)')
S('epoch_kappa_0p11', 'fact', 'measured', 'model', "the epoch at the reader rate 0.11",
  "At kappa = 0.11 the fixed-duration walk gives n_M = 3.6e4 (K = 10) and 2.0e4 (K = 46) with T = M = 1.55e16 and 2.07e16 GeV, against n = 1.2e5 and 2.8e4 with T = 8.5e15 and 1.77e16 GeV on the banked ladder.",
  'r1', 'At the physical estimates: kappa = 0.11 gives n_M = 3.6e4 (K = 10) and 2.0e4 (K = 46), T = M = 1.55e16 and 2.07e16 GeV on the fixed-duration walk, against n = 1.2e5 and 2.8e4, T = 8.5e15 and 1.77e16 on the banked ladder.',
  EP + "Run const_tau table: tau by Richardson on n_M = 32, 64, 128; banked ladder on n = 128, 256, 512. The report says 0.11 is a gauge-type rate a review estimated for the reader at 1e16 GeV, and that none of the rates is its own.",
  [N('n_M, K = 10', '3.6e4', 'frames per Hubble time'), N('n_M, K = 46', '2.0e4', 'frames per Hubble time'), N('T = M, K = 10', '1.55e16', 'GeV'), N('T = M, K = 46', '2.07e16', 'GeV'),
   N('n on the banked ladder, K = 10', '1.2e5', 'frames per Hubble time'), N('n on the banked ladder, K = 46', '2.8e4', 'frames per Hubble time'),
   N('T on the banked ladder, K = 10', '8.5e15', 'GeV'), N('T on the banked ladder, K = 46', '1.77e16', 'GeV')], 'epoch (b)',
  more=[('r1', '   10   1.10e-1 |    2.29683e-3     3.6147e4    1.5506e16 |   -7.71720e-3     1.2145e5    8.4593e15')])
S('epoch_kappa_0p03_to_0p1', 'fact', 'measured', 'model', 'the epoch at reader rates 0.03 to 0.1',
  "At kappa = 0.03 to 0.1 the fixed-duration walk gives n_M of 7.9e3 to 3.4e4 and T = M of 1.6e16 to 3.3e16 GeV.",
  'r1', 'kappa = 0.03 to 0.1: n_M 7.9e3 to 3.4e4, T = M 1.6e16 to 3.3e16 GeV.',
  EP + "Run const_tau table, K = 10 and 46 together. The report says 0.03 to 0.1 is an estimate from a note for a supersymmetric reader at large tan beta, not its own.",
  [N('n_M', '20950', 'frames per Hubble time', low='7.9e3', high='3.4e4'), N('T = M', '2.45e16', 'GeV', low='1.6e16', high='3.3e16')], 'epoch (b)')
S('epoch_kappa_4e5', 'fact', 'measured', 'model', 'the epoch at the reader rate 4e-5',
  "At kappa = 4e-5 the net is 1e-6 and the implied n is 12 to 71, T 3.5e17 to 8.5e17 GeV.",
  'r1', 'At kappa = 4e-5 the net is 1e-6 and the implied n is 12 to 71, T 3.5e17 to 8.5e17 GeV.',
  EP + "Run const_tau table, both ladders and both K. The report says 4e-5 is a tau-Yukawa rate a review estimated, and its caveat (i) says rows implying n below about 30 are the coefficient inverted, not a walk at that frame count.",
  [N('net', '1e-6', 'net per decay times n'), N('implied n', '41.5', 'frames per Hubble time', low='12', high='71'), N('T', '6e17', 'GeV', low='3.5e17', high='8.5e17')], 'epoch (b)')
S('caveat_small_n_rows', 'conclusion', 'measured', 'instrument', 'the table rows that imply a frame count below about 30',
  "Where the table implies n or n_M below about 30 the walk was not run at that n: those rows are the first-order coefficient inverted, and a Richardson coefficient from n_M >= 32 does not give the net at n of 10 or 20.",
  'r1', 'Those rows are the coefficient inverted, not a walk at the implied frame count.',
  EP + "The rows at kappa = 2.5e-5 and 4e-5, and the K = 46 banked row at kappa 0.5.", [N('frame count below which rows are not walks', 30, 'frames per Hubble time')], 'caveat (i)',
  more=[('r1', 'a Richardson coefficient from n_M >= 32 does not give the net at n of 10 or 20')])
S('caveat_frame_count_varies', 'fact', 'measured', 'model', 'where on the fixed-duration walk T = M is read',
  "T = M is read at z = 1 on the fixed-duration walk; the frame count at the washout freeze-out, z about 8, is 60 times larger, and at z = 0.1 it is 100 times smaller.",
  'r1', '(ii) T = M is read at z = 1 on the fixed-duration walk; the frame count at the washout freeze-out (z about 8) is 60 times larger, and at z = 0.1 it is 100 times smaller.',
  EP + "Follows from n(z) = n_M z^2 on edges_tau.", [N('frame count at z about 8 over that at z = 1', 60, 'ratio'), N('frame count at z = 1 over that at z = 0.1', 100, 'ratio')], 'caveat (ii)')
S('caveat_banked_inputs', 'fact', 'measured', 'record', 'the inputs the epoch takes from the banked record',
  "The efficiency, the dilution 0.0096 and the toy's size used for the epoch are the banked ones, and K >= 50 was not computed.",
  'r1', "(iii) The efficiency, the dilution 0.0096 and the toy's size are the banked ones; K >= 50 was not computed.",
  EP + "None of the three was rederived in this run.", [N('dilution factor', '0.0096', 'ratio')], 'caveat (iii)')

# ---- sign
S('sign_reverses', 'fact', 'measured', 'model', 'the sign of the net on the two ladders',
  "With lepton = ER and antilepton = RE the net is negative on the banked ladder and positive on the fixed-duration walk wherever kappa is below the zero of c (about 0.5 to 1 here), so the sign reverses at the reader rates 0.03 to 0.5.",
  'r1', 'With lepton = ER and antilepton = RE, the net is negative on the banked ladder and POSITIVE on the fixed-duration walk wherever kappa is below the zero of `c` (about 0.5 to 1 here), so the sign reverses at the reader rates in the table (0.03 to 0.5).',
  EP + "K = 10 and 46. Above the zero of c the banked sign also flips, and on the fixed-duration walk the zero moves.",
  [N('zero of c in kappa', '0.75', 'rate', low='0.5', high='1'), N('reader rates where the sign reverses', '0.265', 'rate', low='0.03', high='0.5')], 'sign')
S('sign_is_relabelling', 'conclusion', 'measured', 'model', 'what the sign reversal means',
  "The report concludes that the reversal is a relabelling of the assignment, not a derivation: swapping which sector takes ER flips the sign exactly, and nothing in the model says which sector takes which order.",
  'r1', 'The reversal is a relabelling of the assignment, not a derivation: swapping which sector takes ER flips the sign exactly (P2, sum 0), and nothing in the model says which sector takes which order.',
  EP + "It rests on plant P2. The stake asked the report to say whether a reversal is a relabelling.", None, 'sign')
S('sign_which_assignment_gives_matter', 'conclusion', 'measured', 'model', 'which assignment gives an excess of matter',
  "The ER-for-matter assignment that gives an excess of antimatter on the banked ladder gives an excess of matter on the fixed-duration walk, for the same two-sector rule.",
  'r1', 'the ER-for-matter assignment that gives an excess of antimatter on the banked ladder gives an excess of matter on the fixed-duration walk, for the same two-sector rule.',
  EP + "At kappa below the zero of c.", None, 'sign')

# ---- what it leaves owed
OW = "From the report's section 'What I could not verify'. "
S('owed_frame_law', 'question', 'open', 'world', 'the frame count of a one-Planck-time frame against z',
  "Owed: whether the one-Planck-time frame really has n(z) = n_M z^2; that law holds in the radiation era only, and the walk's whole z range, 0.01 to 60, is run with it.",
  'r1', 'Whether the one-Planck-time frame really has `n(z) = n_M z^2` (radiation era only; the walk', OW + "The stake took t ~ z^2 for the radiation era as given.",
  None, 'not verified')
S('owed_k_50_and_above', 'question', 'open', 'model', 'the walk at K >= 50',
  "Owed: the walk at K >= 50, which was kept blind and not run.", 'r1', 'K >= 50 (blind, not run);', OW + "The stake's blinding: nothing at K >= 50 is computed.",
  [N('smallest K not run', 50, 'washout')], 'not verified')
S('owed_rung_256', 'question', 'open', 'instrument', 'rungs above n_M = 128',
  "Owed: n_M above 128. 128 was the largest rung that fit under ten minutes at 3 GB, and doubling to 256 would give 460800 frames.",
  'r1', 'n_M above 128 (the largest rung that fit under ten minutes at 3 GB; doubling to 256 would give 460800 frames);', OW + TAU,
  [N('largest n_M run', 128, 'frames per Hubble time at z = 1'), N('frames at n_M = 256', 460800, 'frames'), N('time limit', 10, 'minutes'), N('memory limit', 3, 'GB')], 'not verified')
S('owed_flavoured_calculation', 'question', 'open', 'world', 'the coefficient in a fuller flavoured calculation',
  "Owed: a fuller flavoured calculation, in which the coefficient shrinks; the toy shows a factor of about 2.7 against a published calculation.",
  'r1', 'a fuller flavoured calculation, in which the coefficient shrinks (the toy shows a factor of about 2.7 against a published calculation).', OW + "The report does not name the published calculation here.",
  [N('toy over published calculation', '2.7', 'ratio')], 'not verified')

# ---- the excess at stated masses (second commit)
EX = ("Added at 82d23b70. Excess eta = 0.0096 A_phys / n as a fraction of 6.1e-10, A_phys per decay, n = M_Pl^2/(17.1511 M^2) for a frame of one Planck time (g* = 106.75); "
      "the fixed-duration walk uses n = n_M at z = 1, the banked ladder uses n at every T; sign of the net with lepton = ER; K = 10 and 46, p = 0.5. Run const_tau excess. ")
S('excess_frames_at_masses', 'fact', 'measured', 'model', 'frames per Hubble time at T = M for four heavy-neutrino masses',
  "For a frame of one Planck time, the frames per Hubble time at T = M are 8.691e10 at M = 1e13 GeV, 8.691e6 at 1e15, 1.466e5 at 7.7e15 and 7.735e4 at 1.06e16.",
  'r2', '**8.691e10 (M = 1e13 GeV), 8.691e6 (1e15), 1.466e5 (7.7e15), 7.735e4 (1.06e16)**', EX + "A unit conversion, n_M = M_Pl^2/(17.1511 M^2).",
  [N('n_M at M = 1e13 GeV', '8.691e10', 'frames per Hubble time'), N('n_M at M = 1e15 GeV', '8.691e6', 'frames per Hubble time'),
   N('n_M at M = 7.7e15 GeV', '1.466e5', 'frames per Hubble time'), N('n_M at M = 1.06e16 GeV', '7.735e4', 'frames per Hubble time')], 'excess')
S('excess_low_masses', 'fact', 'measured', 'model', 'the excess at M = 1e13 and 1e15 GeV',
  "At M = 1e13 and 1e15 GeV the excess is 1e-7 and 1e-3 of the observed or less on either ladder at every rate, so low masses do not reach it.",
  'r2', 'Reading: at M = 1e13 and 1e15 GeV the excess is 1e-7 and 1e-3 of the observed or less on either ladder, at every rate, so low masses do not reach it.', EX +
  "By the table the largest magnitudes are 1.79e-6 at 1e13 GeV and 1.79e-2 at 1e15 GeV (banked ladder, K = 10, at its maximum); the report's '1e-7 and 1e-3 ... or less' is its own rounding and stands as written.",
  [N('excess over observed at M = 1e13 GeV, as the report rounds it', '1e-7', 'ratio'), N('excess over observed at M = 1e15 GeV, as the report rounds it', '1e-3', 'ratio')], 'excess',
  more=[('r2', '   10 max 0.252     geo   -9.88980e-3 |  -1.7909e-6  -1.7909e-2   -1.0618e0   -2.0122e0')])
S('excess_high_masses_banked', 'fact', 'measured', 'model', 'the excess at M = 7.7e15 and 1.06e16 GeV on the banked ladder',
  "At M = 7.7e15 and 1.06e16 GeV the banked ladder reaches 0.2 to 2.0 of the observed 6.1e-10: K = 10 reaches or passes 1 at kappa >= 0.2 and M = 7.7e15, and K = 46 reaches 0.35 at most.",
  'r2', 'At 7.7e15 and 1.06e16 GeV the banked ladder reaches 0.2 to 2.0 of 6.1e-10 (K = 10 reaches or passes 1 at kappa >= 0.2 and M = 7.7e15, K = 46 reaches 0.35 at most)', EX + "Magnitudes; the sign on the banked ladder is negative with lepton = ER.",
  [N('excess over observed, banked ladder', '1.1', 'ratio', low='0.2', high='2.0'), N('largest excess over observed at K = 46', '0.35', 'ratio')], 'excess')
S('excess_high_masses_tau', 'fact', 'measured', 'model', 'the excess at M = 7.7e15 and 1.06e16 GeV on the fixed-duration walk',
  "At M = 7.7e15 and 1.06e16 GeV the fixed-duration walk reaches 0.05 to 0.72 of the observed excess at K = 10 and 0.05 to 0.33 at K = 46, never 1.",
  'r2', 'and the fixed-duration walk reaches 0.05 to 0.72 (K = 10) and 0.05 to 0.33 (K = 46), never 1.', EX + "The largest value, 0.719, is at K = 10, M = 1.06e16 GeV at the maximum over kappa (0.358); the report calls the maxima upper bounds over a free reader rate.",
  [N('excess over observed, K = 10', '0.385', 'ratio', low='0.05', high='0.72'), N('excess over observed, K = 46', '0.19', 'ratio', low='0.05', high='0.33'),
   N('largest excess over observed in the table', '7.1899e-1', 'ratio')], 'excess',
  more=[('r2', '   10 max 0.358     tau    3.53378e-3 |   6.3990e-7   6.3990e-3   3.7940e-1   7.1899e-1')])

# ---- mended 2026-12-18 after a second reader's objections (challenge.tsv says which were borne out by the report).
# A statement that said more than the report keeps its file above, unchanged; the one that replaces it is here, with a 'corrects' link below.
MENDING = True
MEND = "Written 2026-12-18 after a second reader's objection was taken back to the report. "
S('s3b_coefficient_table_pred', 'fact', 'measured', 'model', "the constant-frame coefficient a_tau against the report's pred column",
  "S3b is reported MET: the verdict row puts a_tau within 0.1 to 0.5 % of the predicted coefficient at K = 10 (kappa 0.09 to 5) and 0.5 to 1.0 % at K = 46 (kappa 0.09 to 1), against a tolerance of 10 %. The table it rests on sets a_tau beside a column 'pred = committed prediction', which at K = 46, kappa = 5 reads 8.00806e-4 beside a_tau = 8.00811e-4.",
  'r1', '| S3b coefficient `-Int rho z^-2` | MET | within 0.1 to 0.5 % (K = 10, kappa 0.09 to 5) and 0.5 to 1.0 % (K = 46, kappa 0.09 to 1), tolerance 10 % |',
  MEND + GRID + TAU + "The rule is 10 % where |a_pred| >= 0.02 and 2e-3 absolute elsewhere (kappa = 5 at both K). "
  "The report's pred column is not the staked column. CONST_TAU_PRED.md (8c0632ac) says 'The staked value is the n_ref = 1024 column'; the values the report prints are that file's a_pred(512) column to six figures at all 12 cells, and agree with the 1024 column at only 5 of them (check_numbers.py). "
  "At K = 46, kappa = 5 the file gives a_pred(512) = 8.008058e-4 and a_pred(1024) = 8.008190e-4. The example that printed the table computes pred with pred_at(..., 512.0). The report calls the column 'committed prediction' and does not say which column it is. "
  "By this harvest's arithmetic on the report's a_tau: against the printed (512) column the differences are 0.06 to 0.08 % at K = 10 and 0.42 to 0.48 % at K = 46 for kappa <= 1; against the staked 1024 column 0.056 to 0.080 % and 0.418 to 0.479 %, and 1.9e-8 and 8.0e-9 absolute at the two kappa = 5 cells. Both are smaller than the verdict row's figures and inside the tolerance.",
  [N('difference from prediction, K = 10, as the verdict row gives it', '0.3', 'percent', low='0.1', high='0.5'),
   N('difference from prediction, K = 46, as the verdict row gives it', '0.75', 'percent', low='0.5', high='1.0'),
   N('tolerance', 10, 'percent'), N('a_tau at K = 46, kappa = 5', '8.00811e-4', 'ratio'),
   N("pred as the report's table prints it at K = 46, kappa = 5 (the a_pred(512) figure)", '8.00806e-4', 'ratio'),
   N('a_pred(1024) at K = 46, kappa = 5, the staked column of CONST_TAU_PRED.md', '8.008190e-4', 'ratio'),
   N('cells where the printed pred agrees with the 512 column', 12, 'cells', out_of=12), N('cells where the printed pred agrees with the 1024 column', 5, 'cells', out_of=12)], 'S3b',
  more=[('r1', '   46   5.0000 |   7.99352e-4   7.99911e-4   8.00502e-4   8.00722e-4   8.00766e-4 |   8.00811e-4   1.32e-7  1.000 |  -2.86956e-2   opp   8.00806e-4'),
        ('r1', 'q = order, banked = `defect_coefficient` on `edges_geo`, pred = committed prediction.'),
        ('pred', '   46   5.0000    8.008058e-4    8.008190e-4   -2.867761e-2   -2.868098e-2'),
        ('pred', 'The staked value is the n_ref = 1024 column'),
        ('ex', 'let (pr, _) = pred_at(&s, 0.5, kap, 512.0);')])

S('norm_banked_twice_argued', 'conclusion', 'open', 'record', "the banked two-sector A_max",
  "The report concludes, as an answer from the code and not a stake, that the banked A_max of TWO_SECTOR_WALK table 3, with the n_obs and T* derived from it, is twice the per-decay value, and that the physical net per decay is c/(2n) times the efficiency.",
  'r1', 'Result: the banked A_max (TWO_SECTOR_WALK table 3, and the n_obs and T* derived from it) is TWICE the per-decay value as it stands; the physical net per decay is `c/(2n)` times the efficiency.',
  MEND + NORM + "The factor of two is not measured. It comes from a reading of two_sector.rs together with a premise the report argues and does not test: one heavy-neutrino decay feeds the lepton or the antilepton sector, with weight 1/2 each at epsilon = 0. "
  "The split run's ratio of 0.500000 shows that halving the source halves the net (the walk is linear in its source); it does not test the premise. The banked record chose the full source on purpose (its modelling choice 1). "
  "No ruling of the research lead on the premise is found yet (searched on origin/main at fd430a56: every file naming CONST_TAU; CAMPAIGNS.md campaign 11; DISCOVERY_FOR_SCIENTISTS.md line 44, which repeats the 0.500000; the later commits of TWO_SECTOR_WALK.md, of which 30bd6665 prints the per-decay value beside the banked one). "
  "The report leaves the banked record unchanged and uses A_phys = A_banked/2 in everything after.",
  [N('banked A over per-decay A, on the premise', 2, 'ratio')], 'normalisation finding',
  more=[('r1', 'One heavy-neutrino decay feeds the lepton OR the antilepton sector, with weight 1/2 each at epsilon = 0, so the physical sector source is `g/2` and the denominator stays `Sum g`.'),
        ('r1', '## Per-decay normalisation (answer from the code; not a stake)')])

# the S3 table, the cells the first pass left out (one statement a cell; the numbers are read from the row by code)
for _l in text('r1')[26:38]:
    _a, _b, _m, _c = _l.split('|')
    _K, _kap = _a.split()
    if (_K, _kap) == ('10', '0.1581'): continue
    _nd = _b.split(); _atau, _err, _q = _m.split(); _bank, _sgn, _pr = _c.split()
    _ks = _kap.rstrip('0').rstrip('.')
    S(f"s3_cell_k{_K}_kappa{_kap.rstrip('0').rstrip('.').replace('.', 'p')}", 'fact', 'measured', 'model', f'a_tau at K = {_K}, kappa = {_ks}',
      f"At K = {_K}, kappa = {_ks} the Richardson value from the rungs up to n_M = 128 is a_tau = {_atau} with error {_err} and order {_q}; the table's pred column reads {_pr}, and the banked ladder's c there is {_bank} ({'the same sign as' if _sgn == 'same' else 'opposite in sign to'} a_tau).",
      'r1', _l, MEND + TAU + "One cell of the S3 table. err is |R(128) - R(64)|. The pred column is the a_pred(512) column of CONST_TAU_PRED.md, not the staked n_ref = 1024 column (check_numbers.py)."
      + (" The stake says the banked c at K = 46 and kappa other than 1 is measured here for the first time on this ladder." if _K == '46' and _kap != '1.0000' else ''),
      [N('a_tau', _atau, 'ratio'), N('Richardson error', _err, 'ratio'), N('order q', _q, 'exponent'), N('banked c', _bank, 'ratio'),
       N("pred as the table prints it (a_pred(512))", _pr, 'ratio'), N('n_M D at n_M = 128', _nd[4], 'ratio')], 'S3 table')

S('s3_k46_banked_c', 'fact', 'measured', 'model', 'the banked order coefficient c at K = 46',
  "On the banked ladder at K = 46 the report's table gives c = 3.47108e-1, 3.23001e-1, 2.05154e-1 and 1.82361e-2 at kappa = 0.0889, 0.1581, 0.2812 and 0.5: all positive, the last near zero.",
  'r1', '   46   0.5000 |  -2.13252e-1  -1.87954e-1  -1.75940e-1  -1.71872e-1  -1.70661e-1 |  -1.69451e-1   1.65e-3  1.022 |   1.82361e-2   opp  -1.70200e-1',
  MEND + "banked = defect_coefficient on edges_geo, ladder 16 to 512, p = 0.5. The stake says these four are 'measured here for the first time on this ladder', and that a K = 46 cell whose recomputed banked c is not positive is reported and left out of S3a's opposite-sign clause; "
  "that clause covers kappa <= 0.2812, and c is positive at all three such cells, so none is left out. At kappa = 1 and 5 the table gives -1.46867e-1 and -2.86956e-2; the stake quoted -0.14687 at kappa = 1 from FRAME_COEFF table 4.",
  [N('banked c, K = 46, kappa = 0.0889', '3.47108e-1', 'ratio'), N('banked c, K = 46, kappa = 0.1581', '3.23001e-1', 'ratio'),
   N('banked c, K = 46, kappa = 0.2812', '2.05154e-1', 'ratio'), N('banked c, K = 46, kappa = 0.5', '1.82361e-2', 'ratio')], 'S3 table',
  more=[('r1', '   46   0.0889 |  -3.14077e-1  -2.73730e-1  -2.54788e-1  -2.48388e-1  -2.46482e-1 |  -2.44577e-1   2.59e-3  1.024 |   3.47108e-1   opp  -2.45754e-1'),
        ('r1', '   46   0.1581 |  -3.38392e-1  -2.95763e-1  -2.75647e-1  -2.68839e-1  -2.66813e-1 |  -2.64786e-1   2.75e-3  1.023 |   3.23001e-1   opp  -2.66038e-1'),
        ('r1', '   46   0.2812 |  -3.06189e-1  -2.68557e-1  -2.50740e-1  -2.44708e-1  -2.42912e-1 |  -2.41117e-1   2.44e-3  1.023 |   2.05154e-1   opp  -2.42226e-1'),
        ('stake', 'table 0), -0.03539; at K = 46, kappa = 1: -0.14687 (FRAME_COEFF table 4); K = 46 at the other kappa are measured here for the first time on')])

S('pred_columns_gap', 'fact', 'measured', 'record', "the two columns of the prediction file",
  "The prediction file's table gives a_pred(512) = -1.702001e-1 and a_pred(1024) = -1.701993e-1 at K = 46, kappa = 0.5, and -8.544983e-2 and -8.544972e-2 at K = 10, kappa = 0.5.",
  'pred', '   46   0.5000   -1.702001e-1   -1.701993e-1    1.824871e-2    1.824587e-2',
  MEND + "The same file says, above its table, that the 1024 column 'differs from 512 by at most 5e-7 of its size at kappa <= 0.5'. By this harvest's arithmetic on the table (check_numbers.py) the relative gap at the eight cells with kappa <= 0.5 runs from 1.0e-7 to 4.7e-6: "
  "4.7e-6 at K = 46, kappa = 0.5 and 1.3e-6 at K = 10, kappa = 0.5, and above 5e-7 at six of the eight. The file's sentence and its table disagree by up to a factor of nine; the file does not explain it. "
  "At kappa = 1 and 5 the gap is 5.0e-6 to 2.2e-4. All of it is far inside S3b's bars.",
  [N('a_pred(512), K = 46, kappa = 0.5', '-1.702001e-1', 'ratio'), N('a_pred(1024), K = 46, kappa = 0.5', '-1.701993e-1', 'ratio'),
   N('a_pred(512), K = 10, kappa = 0.5', '-8.544983e-2', 'ratio'), N('a_pred(1024), K = 10, kappa = 0.5', '-8.544972e-2', 'ratio'),
   N('gap the file states for kappa <= 0.5, upper limit', '5e-7', 'ratio')], 'prediction',
  more=[('pred', '   10   0.5000   -8.544983e-2   -8.544972e-2    1.924487e-1    1.924483e-1'),
        ('pred', 'run. The staked value is the n_ref = 1024 column (it differs from 512 by at most 5e-7 of its size at kappa <= 0.5;')])

S('order_tests_before_code', 'fact', 'measured', 'record', 'the order of the tests and the code',
  "The report names its tests, tests/const_tau.rs, at commit c25906c and its code at 8b2a8dd and the report's own commit.",
  'r1', 'Stake `CONST_TAU_STAKE.md` (a087e64), tests `tests/const_tau.rs` (c25906c), code `edges_tau`, `edges_lin`, `walk_profile`, `rho_frames`, example `examples/const_tau.rs` (8b2a8dd and the commit with this file)',
  MEND + "The stake's order of work, step 2, is 'Tests (`tests/const_tau.rs`) committed failing'. Git history bears the order out: c25906c2 (2026-11-29T19:42:34-06:00) adds only the test file, is a descendant of the stake a087e648 and an ancestor of the code commit 8b2a8ddc (20:19:30). "
  "Its message says the tests are 'written before edges_tau, edges_lin, walk_profile, rho_frames exist (they do not compile yet)', and walk.rs at c25906c2 names none of the four, which the test file calls. "
  "That the tests failed is read from the code, not from a run: no log is kept, and this harvest built nothing. The test file was changed once more, at 2e497157 (2026-11-30T15:52:55-06:00), after the report.", None, 'header',
  more=[('stake', '1. This stake. 2. Tests (`tests/const_tau.rs`) committed failing. 3. `edges_tau`, `edges_lin`, `walk_profile`, example.')])

S('epoch_normalisation_after_stake', 'fact', 'measured', 'record', "the normalisation of the epoch against the stake's",
  "The report computes the epoch as n_M = 0.0096 |A_phys| / 6.1e-10 with A_phys the banked-normalisation A halved, a normalisation it adopts in the same report.",
  'r1', '`n_M = 0.0096 |A_phys| / 6.1e-10`, `n_M` = frames per Hubble time at z = 1, i.e. at `T = M`, the heavy neutrino',
  MEND + "This departs from the stake's stated normalisation. The stake's section 'Consequence to be computed (and how)' asks for n_M = 0.0096 |A_tau| / 6.1e-10 with A_tau the limit of n_M times the net per decay from the two-sector walk, 'maximised over a 61-point kappa grid (0.05 to 50) at each (K, p) as the banked TABLE 3 did', "
  "reported next to the banked 5.8e4 to 4.0e5 and 4.7e15 to 1.22e16 GeV, which are in the full-source normalisation. The halving was adopted after the stake, in the report's normalisation finding, and the stake was not amended (git log --all shows one commit for it). The report says it halves but not that this departs from the stake. "
  "In the stake's normalisation the fixed-duration maxima would be n = 1.11e5 and T = 8.8e15 GeV at K = 10 and n = 5.1e4 and T = 1.31e16 GeV at K = 46 (this harvest's arithmetic, check_numbers.py: n doubles, T falls by the square root of 2); the report prints 5.56e4, 1.25e16, 2.55e4 and 1.85e16.",
  None, 'epoch',
  more=[('r1', 'banked-normalisation A halved here'),
        ('r1', 'The banked record is unchanged; everything below uses the halved (physical) normalisation, `A_phys = A_banked/2`.'),
        ('stake', 'TABLE 3 did (magnitude, sign printed), `n_M = 0.0096 |A_tau| / 6.1e-10`.')])

S('epoch_banked_full_source_two_rows', 'fact', 'measured', 'record', "the banked record's full-source numbers set beside the epoch table",
  "Beside its table of maxima the report gives the banked record's own full-source numbers as n 5.8e4 to 3.1e5 and T* 5.3e15 to 1.22e16 GeV.",
  'r1', "(For comparison, the banked record's own full-source numbers were n 5.8e4 to 3.1e5 and T* 5.3e15 to 1.22e16 GeV; halving A halves n and raises T by sqrt 2.)",
  MEND + "The sentence does not say which rows it covers. Its ends are the two p = 0.5 rows the report re-ran on the banked ladder (K = 46: n 5.80e4, T 1.22e16; K = 10: n 3.11e5, T 5.28e15), the two K of the table it sits under. "
  "For the banked table 3's nine (K, p) rows the report's second commit (82d23b70) gives a different range, n_obs 5.8e4 to 4.0e5 and T* 4.7e15 to 1.22e16 GeV, and the report's own epoch paragraph says 'the banked 4.7e15 to 1.22e16 GeV'. Read as the nine-row range the sentence would contradict those lines; read as the two p = 0.5 rows it agrees with them. The report does not say which is meant.",
  [N('banked full-source n, low end', '5.8e4', 'frames'), N('banked full-source n, high end', '3.1e5', 'frames'),
   N('banked full-source T*, low end', '5.3e15', 'GeV'), N('banked full-source T*, high end', '1.22e16', 'GeV')], 'epoch (a)',
  more=[('r2', '| re-run here, K = 46, p = 0.5, banked ladder | A 3.68e-3, n 5.80e4, T 1.22e16 | A 1.84e-3, n 2.90e4, T 1.73e16 |'),
        ('r2', '| re-run here, K = 10, p = 0.5, banked ladder | A 1.98e-2, n 3.11e5, T 5.28e15 | A 9.89e-3, n 1.56e5, T 7.47e15 |'),
        ('r2', '| n_obs | 5.8e4 to 4.0e5 | 2.9e4 to 2.0e5 |'), ('r2', '| T* | 4.7e15 to 1.22e16 GeV | 6.6e15 to 1.73e16 GeV (scaled, not rerun) |')])

S('caveat_small_n_row_list', 'fact', 'measured', 'record', 'the rows caveat (i) names',
  "Caveat (i) names the rows where the table implies n or n_M below about 30 as those at kappa = 2.5e-5 and 4e-5 and the K = 46 banked row at kappa 0.5.",
  'r1', 'where the table implies n or n_M below about 30 (kappa = 2.5e-5 and 4e-5, and the K = 46 banked row at kappa 0.5) the walk was not run at that n',
  MEND + EP + "The list does not match table (b) of the same report. For the K = 46 banked row at kappa 0.5 the table gives n = 2.0411e3, which is not below 30; that row is the one where the banked A is nearest zero (-1.29695e-4). "
  "At kappa = 2.5e-5 and 4e-5 the table gives n_M = 7.5 to 19.1 on the fixed-duration walk and n = 12.6 and 20.2 on the banked ladder at K = 46, but n = 44.7 and 71.5 on the banked ladder at K = 10, above 30 (check_numbers.py). The report does not explain why the K = 46, kappa 0.5 row is listed.",
  [N('banked n at K = 46, kappa = 0.5, by table (b)', '2.0411e3', 'frames per Hubble time'), N('frame count the caveat names', 30, 'frames per Hubble time'),
   N('banked n at K = 10, kappa = 2.5e-5, by table (b)', '4.4670e1', 'frames per Hubble time'), N('banked n at K = 10, kappa = 4e-5, by table (b)', '7.1468e1', 'frames per Hubble time')], 'caveat (i)',
  more=[('r1', '   46   5.00e-1 |    1.20508e-3     1.8965e4    2.1407e16 |   -1.29695e-4     2.0411e3    6.5253e16'),
        ('r1', '   10   2.50e-5 |    7.60040e-7     1.1961e1    8.5240e17 |   -2.83842e-6     4.4670e1    4.4109e17'),
        ('r1', '   10   4.00e-5 |    1.21600e-6     1.9137e1    6.7390e17 |   -4.54117e-6     7.1468e1    3.4872e17')])

S('excess_table_banked_high_masses', 'fact', 'measured', 'model', 'the excess table at M = 7.7e15 and 1.06e16 GeV, banked ladder',
  "On the banked ladder the excess table gives, as fractions of the observed 6.1e-10 at M = 7.7e15 and 1.06e16 GeV for rates from 0.03 up to the maximum, magnitudes of 0.320 to 2.012 at K = 10 and 0.085 to 0.375 at K = 46; K = 10 passes 1 from kappa = 0.2 at 7.7e15 GeV (1.0379) and from kappa = 0.06 at 1.06e16 GeV (1.0617).",
  'r2', '   10   6.0e-2     geo   -5.21818e-3 |  -9.4491e-7  -9.4491e-3  -5.6024e-1   -1.0617e0',
  MEND + EX + "Read from the table's rows by code (check_numbers.py), the row at kappa = 2.5e-5 left out (there the magnitudes are 8.6e-5 to 5.8e-4). The report's sentence under the table reads it differently: 'the banked ladder reaches 0.2 to 2.0 of 6.1e-10 (K = 10 reaches or passes 1 at kappa >= 0.2 and M = 7.7e15, K = 46 reaches 0.35 at most)'. "
  "The table's low end is 0.085 (K = 46, kappa = 0.03, M = 7.7e15), not 0.2; K = 10 also passes 1 at M = 1.06e16 from kappa = 0.06; and K = 46's largest value is 0.375, at its maximum over kappa. All signs are negative with lepton = ER.",
  [N('excess over observed, K = 10, low end', '3.1966e-1', 'ratio'), N('excess over observed, K = 10, high end', '2.0122', 'ratio'),
   N('excess over observed, K = 46, low end', '8.5424e-2', 'ratio'), N('excess over observed, K = 46, high end', '3.7468e-1', 'ratio'),
   N('K = 10, kappa = 0.06, M = 1.06e16 GeV', '1.0617', 'ratio'), N('K = 10, kappa = 0.2, M = 7.7e15 GeV', '1.0379', 'ratio')], 'excess',
  more=[('r2', '   10   3.0e-2     geo   -2.97738e-3 |  -5.3915e-7  -5.3915e-3  -3.1966e-1  -6.0579e-1'),
        ('r2', '   10   2.0e-1     geo   -9.66726e-3 |  -1.7506e-6  -1.7506e-2   -1.0379e0   -1.9669e0'),
        ('r2', '   10 max 0.252     geo   -9.88980e-3 |  -1.7909e-6  -1.7909e-2   -1.0618e0   -2.0122e0'),
        ('r2', '   46   3.0e-2     geo   -7.95653e-4 | -1.4408e-7  -1.4408e-3  -8.5424e-2  -1.6189e-1'),
        ('r2', '   46 max 0.151     geo   -1.84154e-3 | -3.3347e-7  -3.3347e-3  -1.9771e-1  -3.7468e-1')])

S('excess_table_tau_high_masses', 'fact', 'measured', 'model', 'the excess table at M = 7.7e15 and 1.06e16 GeV, fixed-duration walk',
  "On the fixed-duration walk the excess table gives, as fractions of the observed 6.1e-10 at M = 7.7e15 and 1.06e16 GeV for rates from 0.03 up to the maximum, 0.088 to 0.719 at K = 10 and 0.054 to 0.330 at K = 46; no entry reaches 1.",
  'r2', '   10   3.0e-2     tau    8.20689e-4 |   1.4861e-7   1.4861e-3   8.8112e-2   1.6698e-1',
  MEND + EX + "Read from the table's rows by code (check_numbers.py), the row at kappa = 2.5e-5 left out (there the values are 5.1e-5 to 1.5e-4). The report's sentence under the table says 'the fixed-duration walk reaches 0.05 to 0.72 (K = 10) and 0.05 to 0.33 (K = 46), never 1'. "
  "The table's low end at K = 10 is 0.088, not 0.05; 0.05 (0.0538) is K = 46's. The high ends and 'never 1' agree with the table. All signs are positive with lepton = ER.",
  [N('excess over observed, K = 10, low end', '8.8112e-2', 'ratio'), N('excess over observed, K = 10, high end', '7.1899e-1', 'ratio'),
   N('excess over observed, K = 46, low end', '5.3825e-2', 'ratio'), N('excess over observed, K = 46, high end', '3.3020e-1', 'ratio')], 'excess',
  more=[('r2', '   10 max 0.358     tau    3.53378e-3 |   6.3990e-7   6.3990e-3   3.7940e-1   7.1899e-1'),
        ('r2', '   46   3.0e-2     tau    5.01335e-4 |   9.0782e-8   9.0782e-4   5.3825e-2   1.0200e-1'),
        ('r2', '   46 max 0.242     tau    1.62288e-3 |   2.9387e-7   2.9387e-3   1.7424e-1   3.3020e-1')])

# ---- comparisons
STK = {'place': {'repo': REPO, 'commit': C['stake'][0], 'path': STAKE}}
def sealed_by(extra=''):
    return [
     {'place': {'repo': REPO, 'commit': C['stake'][0], 'path': STAKE,
                'at': 'the stake, first on record 2026-11-29T19:39:28-06:00; git log --all shows this one commit for the file on every branch'}},
     {'place': {'repo': REPO, 'commit': C['r1'][0], 'path': WALK,
                'at': "the report's first commit, 2026-11-29T22:41:12-06:00, the same commit on every branch that holds it; git merge-base --is-ancestor says the stake's commit is its ancestor" + extra}}]
def Cmp(cid, stmt, clause, expected, match, verdict, why=None, effect=None, sb=None):
    r = {'spec': 'ciris/study/0', 'type': 'comparison', 'id': f'{P}.{stmt}.vs.{cid}', 'author': AUTHOR, 'statement': {'record': f'{P}.{stmt}'},
         'stake': STK, 'clause': clause, 'expected': expected, 'chance': {'missing': 'the stake gives none'}, 'sealed': 'before',
         'sealed_by': sb or sealed_by(), 'runs': {'planned': 1, 'finished': 1}, 'state': 'scored', 'match': match}
    if effect: r['effect'] = effect
    r['verdict'] = verdict
    if why: r['why'] = why
    records.append(r)
EARLY = ". The code commit 8b2a8ddc (20:19:30), whose message first says S1 and S2 are MET, is also a descendant of the stake"
PREDSB = sealed_by('. The prediction (8c0632ac, 20:24:51) is an ancestor of the report too; git gives the order of commits, not of runs, and the tau mode of the example was already in 8b2a8ddc (20:19:30)') + [
    {'place': {'repo': REPO, 'commit': C['pred'][0], 'path': PRED, 'at': 'the staked coefficient, committed 2026-11-29T20:24:51-06:00, 2 h 16 min before the report'}}]
Cmp('s1', 's1_identity', 'S1 (identity, on the existing ladder)',
    "MET: at every one of the 12 cells E <= 1e-4 and |c - G(0.02)| <= 5e-4, with G the central difference of ln Tr_sym in ln kappa on edges_geo(512, 0) and c from defect_coefficient. MISS: any cell outside.",
    'met', 'MET', "The report prints the two worst values over the cells (5.3e-5 and 3.4e-5), which is the rule's whole result; the per-cell values are not printed and no log is kept.", 'found', sealed_by(EARLY))
Cmp('s2', 's2_uniform', 'S2 (uniform-in-z ladder), the staked bound',
    "MET at every one of the 12 cells: (i) |n_L D| <= 1e-3 at n_L = 256; and (ii) the least-squares slope of ln|D| on ln n_L over the last three rungs is at most -1.8, or |D| <= 1e-12 at all five rungs. MISS: any cell outside either part.",
    'met', 'MET', "Met through the round-off branch of part (ii): D is reported as exactly 0.0 at every rung, so no slope is defined.", 'none', sealed_by(EARLY))
# s2_plain_prediction: withdrawn after the second reader's objection (see challenge.tsv): the stake leaves that expectation unstaked and the report rules on S2 only.
Cmp('s3a', 's3a_order_sign', 'S3a (order and sign), at each cell where |a_pred| >= 0.02',
    "MET: measured order q within 0.05 of 1 at the cells with kappa <= 0.5 (within 0.15 at kappa = 1 and 5), and sign(a_tau) = sign(a_pred) at every such cell, and at the kappa <= 0.2812 cells a_tau has the sign opposite to the banked c for the same assignment (K = 46 included). MISS in order: q outside the band at a converged cell. MISS in sign: a_tau and a_pred differ in sign, or a_tau equals the banked c in sign at a kappa <= 0.2812 cell.",
    'met', 'MET', "The table's q at the ten cells is 1.003 to 1.024 and every a_tau there has the prediction's sign; the verdict row itself omits the kappa = 1 orders, which the table gives (1.003 and 1.021).", 'found', PREDSB)
Cmp('s3b', 's3b_coefficient_table_pred', 'S3b (coefficient)',
    "MET if |a_tau - a_pred| <= 0.10 |a_pred| at every cell with |a_pred| >= 0.02, and <= 2e-3 absolute at the others, with a_pred the number committed in CONST_TAU_PRED.md before the first constant-frame walk (that file names its n_ref = 1024 column as the staked value). MISS otherwise.",
    'met', 'MET', "Re-judged 2026-12-18 after a second reader's objection. The report's table scores a_tau against a 'pred' column that is the a_pred(512) column of CONST_TAU_PRED.md, not the n_ref = 1024 column that file names as staked: the printed value agrees with the 512 figure at all 12 cells and with the 1024 figure at 5 (check_numbers.py), and the example that printed the table calls pred_at(..., 512.0). The report does not mention the swap. "
    "Against the staked 1024 column, by this harvest's arithmetic on the report's a_tau and the committed file: 0.056 to 0.080 % at K = 10 and 0.418 to 0.479 % at K = 46 for kappa <= 1, against a bar of 10 %; 1.9e-8 and 8.0e-9 absolute at the two kappa = 5 cells, against a bar of 2e-3. So the rule is met on the staked numbers, though the report did not score against them. "
    "The verdict row's percentages (0.1 to 0.5 % and 0.5 to 1.0 %) are larger than the table gives on either column. Sealed 'before' is by the order of commits; that the walk ran after the prediction was committed rests on the report's word, since no run log is kept and the example's tau mode was already in 8b2a8ddc.", 'found', PREDSB)
PW = "The stake's rule is 'all must hold or the run is not read'. "
Cmp('p1', 'p1_same_order_zero', 'Plant P1',
    "Same order in both sectors gives zero net on every ladder (geo, lin, tau): worst |net|/|total| <= 1e-12 for ER-ER, RE-RE, Sym-Sym at every rung.",
    'met', 'pass', PW + "The report gives the verdict and restates the bound; it prints no measured worst value and no log is kept.")
Cmp('p2', 'p2_swap_flips', 'Plant P2',
    "Swapping the assignment flips the sign exactly: the net for (ER, RE) plus the net for (RE, ER) is exactly 0, on every ladder and rung.",
    'met', 'pass', PW + "The report says 'sum exactly 0, all three ladders'; it does not say 'every rung' in so many words.")
Cmp('p3', 'p3_banked_reproduce', 'Plant P3',
    "The banked ladder's numbers still reproduce: cargo test --release -p holon-baryo --test frame_coeff --test two_sector unchanged and passing, and holon-baryo's unit tests (the frozen Python table) unchanged and passing.",
    'met', 'pass', PW + "Counts given: 15, 8 and 7, all passing unchanged. Not rerun in this harvest (no cargo builds).")
Cmp('p4', 'p4_read_off_zero', 'Plant P4',
    "Read off, and washout off, give zero defect (<= 1e-13 relative) on the tau and lin ladders, as on the banked one.",
    'met', 'pass', PW + "The report gives the verdict and the bound, no measured value.")
Cmp('p5', 'p5_ladder_shape', 'Plant P5',
    "edges_tau/edges_lin shape: first edge Z0, last Z1, strictly increasing, interior spacing in z^2 (resp. z) constant to 1e-12, frame count within 1 of the formula.",
    'unclear', 'pass', PW + "The report's word is 'pass' with an empty numbers cell, so none of the rule's five parts is reported. The kept test (tests/const_tau.rs at c25906c2) asserts the spacing to 1e-9 where the rule says 1e-12; whether the 1e-12 bar was checked is not found yet (searched: the report, the test, the example, every branch).")

# ---- uses
def Use(stmt, task, role, why):
    records.append({'spec': 'ciris/study/0', 'type': 'use', 'id': f'{P}.{stmt}.use.{task.lower()}', 'author': AUTHOR, 'statement': {'record': f'{P}.{stmt}'},
                    'task': task, 'method': {'missing': 'no signed method yet'}, 'role': role, 'why': why})
Use('s3_mechanism', 'D11', 'background', "D11 establishes the surviving sign and magnitude; in the two-flavour toy the net is first order in 1/n_M and its sign depends on which ladder of frames is used.")
Use('sign_is_relabelling', 'D11', 'limit', "The toy does not fix the sign: nothing in it says which sector takes which read order, so D11 cannot take a sign from this record.")
Use('sign_reverses', 'D11', 'limit', "The sign of the net at a given assignment is opposite on fixed-duration frames and on the banked ladder; D11 has to say which frames it uses.")
Use('norm_banked_twice_argued', 'D12', 'limit', "The report finds the banked A_max, n_obs and T* twice the per-decay value, from a reading of the code and a premise it argues and does not test; D12 has to settle the normalisation before it takes an eta figure from the two-sector walk.")
Use('epoch_normalisation_after_stake', 'D12', 'limit', "The epoch figures of this report are in a normalisation adopted after its stake, half the one the stake named; D12 has to say which normalisation an eta figure is in.")
Use('norm_banked_not_edited', 'F10b', 'limit', "The banked record rows (TWO_SECTOR_WALK table 3) were left uncorrected when the factor of two was found; a ledger row for those numbers has to carry the correction.")
Use('excess_high_masses_tau', 'D12', 'limit', "On fixed-duration frames the toy's excess stays below the observed one (0.72 of it at most) at the masses listed, at every reader rate; D12 calculates eta_B.")
Use('epoch_max_tau', 'D12', 'background', "Gives the frame count and scale (1.25e16 and 1.85e16 GeV) at which the toy's largest net would match the observed excess; an upper bound over a free reader rate.")
Use('caveat_banked_inputs', 'D10', 'limit', "The dilution factor 0.0096 and the efficiency are carried from the banked record, not derived; D10 propagates dilution, entropy and freeze-out.")
Use('caveat_frame_count_varies', 'D9', 'background', "The frame count at the washout freeze-out (z about 8) is 60 times that at z = 1 where T = M is read; D9 includes the washout.")
Use('owed_frame_law', 'E7', 'limit', "The walk assumes n(z) = n_M z^2, the radiation-era law, over its whole range and says it could not verify it; E7 determines H(t) and T(t).")
Use('owed_flavoured_calculation', 'D8', 'limit', "The record is a two-flavour toy and expects the coefficient to shrink in a fuller flavoured calculation; D8 evolves three-flavour densities.")

# ---- links
def Link(stmt, rel, to, tag, because):
    records.append({'spec': 'ciris/study/0', 'type': 'link', 'id': f'{P}.{stmt}.{rel}.{tag}', 'author': AUTHOR, 'from': {'record': f'{P}.{stmt}'},
                    'relation': rel, 'to': {'record': to}, 'because': because})
Link('s3_cell_k10_kappa0p1581', 'supports', 'conformance.baryo.overshoot1.frames_256.s1', 'frames_256_s1',
     "CONST_TAU_WALK's table at K = 10, kappa = 0.1581: 'a_tau' '-9.83296e-2' against 'pred' '-9.84055e-2' on the rungs up to 128, a difference of 7.59e-5. FRAMES_256_RESULTS.md, lines 9 to 11, at the next rung: 'the fixed-duration walk gives the first-order coefficient `-0.09842` at `K = 10`, `kappa = 0.1581`, against the prediction `-0.09841`' and 'at 128 frames it was `7.6e-5` away'. The later report states the same 128-rung distance and finds the next rung closer.")
Link('s3a_order_sign', 'supports', 'conformance.baryo.overshoot1.frames_256.s2_3', 'frames_256_s2_3',
     "CONST_TAU_WALK: 'order q = 1.003 to 1.004 (K = 10), 1.02 (K = 46) for kappa <= 0.5'. FRAMES_256_RESULTS.md, F3: 'The order is closer to one than at the rung below, at every cell (`1.0011` from `1.0039` at `K = 10`; `1.0070` from `1.0235` at `K = 46`)'. The later report gives the same orders for the 128 rung and a closer one at 256.")
Link('owed_rung_256', 'related', 'conformance.baryo.overshoot1.frames_256.s1', 'frames_256_s1',
     "CONST_TAU_WALK leaves owed 'n_M above 128 (the largest rung that fit under ten minutes at 3 GB; doubling to 256 would give 460800 frames)'. FRAMES_256_RESULTS.md reports that rung: '460,800 frames at the top rung; 18 seconds on one core' and 'At 256 frames per unit the fixed-duration walk gives the first-order coefficient `-0.09842`'.")
Link('s2_uniform', 'supports', 'steelman.l414.no_change.no_matter', 'steelman_l414_no_change',
     "STEELMAN.md, lines 414 and 415: 'The excess of one sector over the other is first order in how fast' 'the read changes, and exactly zero when it does not, in the three-direction walk as in the'. CONST_TAU_WALK: '`D = 0.0` exactly at every rung n_L = 16..256, all 12 cells'. This is the two-flavour toy on a ladder of constant frame width in z, one case of the read not changing; the steelman's statement is about the three-direction walk and is proved in Lean.")
Link('s3_mechanism', 'supports', 'steelman.l414.excess.first_order', 'steelman_l414_first_order',
     "STEELMAN.md, lines 414 and 415: 'The excess of one sector over the other is first order in how fast' 'the read changes, and exactly zero when it does not, in the three-direction walk as in the'. CONST_TAU_WALK: 'on fixed frames the net is first order in 1/n_M with the sign reversed relative to the banked ladder at the same assignment'. The support is the two-flavour toy's, at K = 10 and 46 and p = 0.5.")
Link('sign_is_relabelling', 'qualifies', 'steelman.l418.excess.reads_alone', 'steelman_l418_reads_alone',
     "STEELMAN.md, lines 418 and 419: 'The early universe's reads changed from frame to' 'frame; that, and nothing else, left more matter than antimatter.' CONST_TAU_WALK: 'The reversal is a relabelling of the assignment, not a derivation' and 'nothing in the model says which sector takes which order'. In the toy the changing reads give a net whose sign is set by a labelling choice and by the ladder of frames, so 'more matter' is not derived there.")
Link('toy_no_claim', 'repeats', 'conformance.baryo.overshoot1.s0_3', 'overshoot1_s0_3',
     "CONST_TAU_WALK: 'Arithmetic on the two-flavour toy; no claim about nature.' OVERSHOOT1_RESULTS.md, line 4: 'Nothing here bears on the size of the real matter/antimatter asymmetry or on leptogenesis in nature'. The same limit on the same toy.")

Link('s2_uniform', 'supports', 'conformance.omega.first_heat2.s1_4', 'first_heat2_s1_4',
     "CONST_TAU_WALK: 'S2 uniform-in-z ladder has no first-order defect | MET | `D = 0.0` exactly at every rung n_L = 16..256, all 12 cells'. FIRST_HEAT2_RESULTS.md, line 11, arm D1 on edges_lin: '**FLAT** at all eight cells: zero at first order, as the record's S2 says, on any start'. The later report names this S2 and finds the same absence at K = 2.864 with thermal and empty starts; its FLAT is a bound (inside the tau ladder's Richardson error), not an exact zero.")
Link('s2_uniform', 'supports', 'conformance.omega.frame_derive1.s1_2', 'frame_derive1_s1_2',
     "CONST_TAU_WALK: '`D = 0.0` exactly at every rung n_L = 16..256, all 12 cells'. FRAME_DERIVE1_RESULTS.md, line 17: '| A4 | read widths all equal: net exactly 0 | `0.0` |'. Both find an exact zero between the two read orders when the read width does not change from frame to frame; the earlier at K = 10 and 46 on a ladder uniform in z, the later with every width set to the mean of a ladder of 64.")
Link('s3_mechanism', 'supports', 'conformance.omega.frame_derive1.s1_6', 'frame_derive1_s1_6',
     "CONST_TAU_WALK: 'S3 MET means the mechanism stands: on fixed frames the net is first order in 1/n_M with the sign reversed relative to the banked ladder at the same assignment'. FRAME_DERIVE1_RESULTS.md, line 27: 'and the excess is the first-order effect of the read width changing from one frame to the next. It'. The store's record says the later report argues this and does not test the first-order claim itself; this report measured the order (q = 1.003 to 1.024) on fixed-duration frames in the toy.")

# every passage a link quotes from a report, checked by code at build time and again by check_quotes.py
FD = 'fd430a5648037040700b8c19ed79640cc2976e0a'   # origin/main on 2026-12-18, the commit the store's records cite
def lq(tag_id, commit, path, quote):
    lines = git('show', commit + ':' + path).decode().split('\n')
    hits = [i + 1 for i, l in enumerate(lines) if quote in l]
    if len(hits) != 1: raise SystemExit(f'link quote found {len(hits)} times in {path}: {quote[:70]}')
    quotes.append((f'{P}.{tag_id}', quote, path, hits[0], commit))
W1 = C['r1'][0]
F256, STEEL = D + 'FRAMES_256_RESULTS.md', 'STEELMAN.md'
for tag_id, commit, path, quote in [
  ('s3_cell_k10_kappa0p1581.supports.frames_256_s1', W1, WALK, '   10   0.1581 |  -1.04685e-1  -1.00391e-1  -9.89845e-2  -9.85662e-2  -9.84479e-2 |  -9.83296e-2   1.82e-4  1.004 |   3.15481e-1   opp  -9.84055e-2'),
  ('s3_cell_k10_kappa0p1581.supports.frames_256_s1', FD, F256, 'the fixed-duration walk gives the first-order coefficient `-0.09842` at'),
  ('s3_cell_k10_kappa0p1581.supports.frames_256_s1', FD, F256, 'at 128 frames it was `7.6e-5` away'),
  ('s3a_order_sign.supports.frames_256_s2_3', W1, WALK, 'order q = 1.003 to 1.004 (K = 10), 1.02 (K = 46) for kappa <= 0.5'),
  ('s3a_order_sign.supports.frames_256_s2_3', FD, F256, 'The order is closer to one than at the rung below, at every cell (`1.0011` from `1.0039`'),
  ('owed_rung_256.related.frames_256_s1', W1, WALK, 'n_M above 128 (the largest rung that fit under ten minutes at 3 GB; doubling to 256 would give 460800 frames)'),
  ('owed_rung_256.related.frames_256_s1', FD, F256, '460,800 frames at the top rung; 18 seconds on one core'),
  ('s2_uniform.supports.steelman_l414_no_change', W1, WALK, '`D = 0.0` exactly at every rung n_L = 16..256, all 12 cells'),
  ('s2_uniform.supports.steelman_l414_no_change', FD, STEEL, 'the read changes, and exactly zero when it does not, in the three-direction walk as in the'),
  ('s3_mechanism.supports.steelman_l414_first_order', W1, WALK, 'on fixed frames the net is first order in 1/n_M with the sign reversed relative to the banked ladder at the same assignment'),
  ('s3_mechanism.supports.steelman_l414_first_order', FD, STEEL, 'The excess of one sector over the other is first order in how fast'),
  ('sign_is_relabelling.qualifies.steelman_l418_reads_alone', W1, WALK, 'The reversal is a relabelling of the assignment, not a derivation'),
  ('sign_is_relabelling.qualifies.steelman_l418_reads_alone', FD, STEEL, 'frame; that, and nothing else, left more matter than antimatter.'),
  ('toy_no_claim.repeats.overshoot1_s0_3', W1, WALK, 'Arithmetic on the two-flavour toy; no claim about nature.'),
  ('toy_no_claim.repeats.overshoot1_s0_3', FD, 'conformance/baryo/OVERSHOOT1_RESULTS.md', 'Nothing here bears on the size of the real matter/antimatter asymmetry or on leptogenesis in nature'),
  ('s2_uniform.supports.first_heat2_s1_4', W1, WALK, 'S2 uniform-in-z ladder has no first-order defect | MET | `D = 0.0` exactly at every rung n_L = 16..256, all 12 cells'),
  ('s2_uniform.supports.first_heat2_s1_4', FD, 'conformance/omega/FIRST_HEAT2_RESULTS.md', "**FLAT** at all eight cells: zero at first order, as the record's S2 says, on any start"),
  ('s2_uniform.supports.frame_derive1_s1_2', W1, WALK, '`D = 0.0` exactly at every rung n_L = 16..256, all 12 cells'),
  ('s2_uniform.supports.frame_derive1_s1_2', FD, 'conformance/omega/FRAME_DERIVE1_RESULTS.md', '| A4 | read widths all equal: net exactly 0 | `0.0` |'),
  ('s3_mechanism.supports.frame_derive1_s1_6', W1, WALK, 'S3 MET means the mechanism stands: on fixed frames the net is first order in 1/n_M with the sign reversed relative to the banked ladder at the same assignment'),
  ('s3_mechanism.supports.frame_derive1_s1_6', FD, 'conformance/omega/FRAME_DERIVE1_RESULTS.md', 'and the excess is the first-order effect of the read width changing from one frame to the next. It'),
]:
    lq(tag_id, commit, path, quote)
link_ids = {r['id'] for r in records if r['type'] == 'link'}
assert link_ids == {q[0] for q in quotes if q[0] in link_ids}, 'a link without a checked quote'

# ---- links inside this experiment, written with the mend of 2026-12-18: a statement that replaces a withdrawn one, or that sets the report's table beside the report's sentence
def Inner(stmt, rel, to, because, qs):
    rid = f'{P}.{stmt}.{rel}.{to}'
    records.append({'spec': 'ciris/study/0', 'type': 'link', 'id': rid, 'author': AUTHOR, 'from': {'record': f'{P}.{stmt}'},
                    'relation': rel, 'to': {'record': f'{P}.{to}'}, 'because': because})
    for k, q in qs:
        quotes.append((rid, q, FILE_OF[k], line_of(k, q), C[k][0]))
Inner('s3b_coefficient_table_pred', 'corrects', 's3b_coefficient',
      "The withdrawn statement said 'The prediction is the n_ref = 1024 column' and then gave 8.00806e-4 as the prediction at K = 46, kappa = 5. The report's table row reads '8.00811e-4   1.32e-7  1.000 |  -2.86956e-2   opp   8.00806e-4', and CONST_TAU_PRED.md's row reads '8.008058e-4    8.008190e-4': 8.00806e-4 is the a_pred(512) figure, and the staked 1024 figure is 8.008190e-4. The new statement gives the report's column as the report prints it and says which column of the prediction file it is.",
      [('r1', '8.00811e-4   1.32e-7  1.000 |  -2.86956e-2   opp   8.00806e-4'), ('pred', '8.008058e-4    8.008190e-4')])
Inner('norm_banked_twice_argued', 'corrects', 'norm_banked_twice',
      "The withdrawn statement carried the strength 'measured'. The report's heading, as first committed, is 'Per-decay normalisation (answer from the code; not a stake)', and the factor rests on its premise 'One heavy-neutrino decay feeds the lepton OR the antilepton sector, with weight 1/2 each at epsilon = 0', which no run tests. The new statement has the same words of the report and the strength 'open'.",
      [('r1', '(answer from the code; not a stake)'), ('r1', 'One heavy-neutrino decay feeds the lepton OR the antilepton sector, with weight 1/2 each at epsilon = 0')])
Inner('excess_table_banked_high_masses', 'qualifies', 'excess_high_masses_banked',
      "The report's sentence: 'the banked ladder reaches 0.2 to 2.0 of 6.1e-10 (K = 10 reaches or passes 1 at kappa >= 0.2 and M = 7.7e15, K = 46 reaches 0.35 at most)'. Its table: '46   3.0e-2     geo   -7.95653e-4 | -1.4408e-7  -1.4408e-3  -8.5424e-2  -1.6189e-1' and '10   6.0e-2     geo   -5.21818e-3 |  -9.4491e-7  -9.4491e-3  -5.6024e-1   -1.0617e0'. The low end in the table is 0.085, and K = 10 also passes 1 at M = 1.06e16 from kappa = 0.06. The first statement keeps the report's sentence; this one gives the table.",
      [('r2', 'the banked ladder reaches 0.2 to 2.0 of 6.1e-10 (K = 10 reaches or passes 1 at kappa >= 0.2 and M = 7.7e15, K = 46 reaches 0.35 at most)'),
       ('r2', '46   3.0e-2     geo   -7.95653e-4 | -1.4408e-7  -1.4408e-3  -8.5424e-2  -1.6189e-1'), ('r2', '10   6.0e-2     geo   -5.21818e-3 |  -9.4491e-7  -9.4491e-3  -5.6024e-1   -1.0617e0')])
Inner('excess_table_tau_high_masses', 'qualifies', 'excess_high_masses_tau',
      "The report's sentence: 'the fixed-duration walk reaches 0.05 to 0.72 (K = 10) and 0.05 to 0.33 (K = 46), never 1'. Its table at K = 10: '10   3.0e-2     tau    8.20689e-4 |   1.4861e-7   1.4861e-3   8.8112e-2   1.6698e-1'. The K = 10 low end in the table is 0.088; 0.05 is K = 46's. The first statement keeps the report's sentence; this one gives the table.",
      [('r2', 'the fixed-duration walk reaches 0.05 to 0.72 (K = 10) and 0.05 to 0.33 (K = 46), never 1'), ('r2', '10   3.0e-2     tau    8.20689e-4 |   1.4861e-7   1.4861e-3   8.8112e-2   1.6698e-1')])
Inner('caveat_small_n_row_list', 'qualifies', 'caveat_small_n_rows',
      "The caveat lists 'the K = 46 banked row at kappa 0.5' among the rows where 'the table implies n or n_M below about 30'. Table (b) gives that row as '46   5.00e-1 |    1.20508e-3     1.8965e4    2.1407e16 |   -1.29695e-4     2.0411e3    6.5253e16': n = 2.04e3. The first statement keeps the caveat; this one sets the list beside the table.",
      [('r1', 'where the table implies n or n_M below about 30 (kappa = 2.5e-5 and 4e-5, and the K = 46 banked row at kappa 0.5)'), ('r1', '46   5.00e-1 |    1.20508e-3     1.8965e4    2.1407e16 |   -1.29695e-4     2.0411e3    6.5253e16')])
Inner('pred_columns_gap', 'qualifies', 'pred_values',
      "The prediction file says the 1024 column 'differs from 512 by at most 5e-7 of its size at kappa <= 0.5'. Its table row '46   0.5000   -1.702001e-1   -1.701993e-1' differs by 4.7e-6 of its size. The first statement carries the file's 5e-7; this one gives the table's two columns.",
      [('pred', 'differs from 512 by at most 5e-7 of its size at kappa <= 0.5'), ('pred', '46   0.5000   -1.702001e-1   -1.701993e-1')])
INNER_IDS = {r['id'] for r in records if r['type'] == 'link'} - link_ids

# ---- write
for other in ['/Users/macmini/CIRISStudy/fields/nature/holon/store/records', os.path.join(HERE, '..', 'steelman.claims', 'records')]:
    pass
def exists(rid):
    return any(os.path.exists(os.path.join(d, rid + '.json')) for d in
               ['/Users/macmini/CIRISStudy/fields/nature/holon/store/records', os.path.join(HERE, '..', 'steelman.claims', 'records')])
ids = set()
os.makedirs(os.path.join(HERE, 'records'), exist_ok=True)
for f in os.listdir(os.path.join(HERE, 'records')): os.remove(os.path.join(HERE, 'records', f))
for r in records:
    assert r['id'] not in ids and len(r['id']) <= 128, r['id']
    ids.add(r['id'])
    if r['type'] == 'link' and r['id'] not in INNER_IDS: assert exists(r['to']['record']), r['to']
    json.dump(r, open(os.path.join(HERE, 'records', r['id'] + '.json'), 'w'), indent=1, ensure_ascii=False)
with open(os.path.join(HERE, 'quotes.tsv'), 'w') as f:
    f.write('record\tquote\tfile\tline\tcommit\n')
    for q in quotes:
        assert '\t' not in q[1]
        f.write('\t'.join(str(x) for x in q) + '\n')

# evidence.tsv: every version of every file of the experiment, with the commit that first held those bytes on any branch
EV = [('stake', STAKE), ('prediction (stake, S3b)', PRED), ('result', WALK),
      ('kept file: tests', 'engine/crates/holon-baryo/tests/const_tau.rs'), ('kept file: example', 'engine/crates/holon-baryo/examples/const_tau.rs')]
CITED = [('kept file: code at the code commit', 'engine/crates/holon-baryo/src/walk.rs', C['code'][0]),
         ('cited by the result: audited code', 'engine/crates/holon-baryo/src/two_sector.rs', C['r1'][0]),
         ('cited by the stake and result: banked record', D + 'TWO_SECTOR_WALK.md', C['r1'][0]),
         ('cited by the stake: banked record', D + 'FRAME_COEFF.md', C['stake'][0]),
         ("ruling of another experiment (FIRST-HEAT-2, D0) that names the report as a file it searched; no ruling on this experiment's rules",
          'conformance/omega/FIRST_HEAT2_D0_RULING.md', 'origin/main'),
         ('later record that names the result: campaign 10 (12 of 12 cells and zero at delta = 0) and campaign 11', 'CAMPAIGNS.md', 'origin/main')]
rows = []
for kind, path in EV:
    seen = {}
    for line in git('log', '--all', '--format=%H %cI', '--', path).decode().split('\n'):
        if not line: continue
        h, t = line.split()
        try: b = git('show', h + ':' + path)
        except subprocess.CalledProcessError: continue
        d = hashlib.sha256(b).hexdigest()
        if d not in seen or t < seen[d][1]: seen[d] = (h, t)
    for d, (h, t) in sorted(seen.items(), key=lambda kv: kv[1][1]):
        rows.append((kind, path, d, h, t))
for kind, path, at in CITED:
    b = git('show', at + ':' + path); d = hashlib.sha256(b).hexdigest()
    first = None
    for line in git('log', '--all', '--format=%H %cI', '--', path).decode().split('\n'):
        if not line: continue
        h, t = line.split()
        try:
            if hashlib.sha256(git('show', h + ':' + path)).hexdigest() == d and (first is None or t < first[1]): first = (h, t)
        except subprocess.CalledProcessError: pass
    rows.append((kind, path, d, first[0], first[1]))
with open(os.path.join(HERE, 'evidence.tsv'), 'w') as f:
    f.write('kind\tpath\tsha256\tfirst_commit\tcommit_time\n')
    for r in rows: f.write('\t'.join(r) + '\n')
    f.write('amendment\tnot found: no amendment to CONST_TAU_STAKE.md on any branch (git log --all gives one commit for the file)\t-\t-\t-\n')
    f.write('ruling\tnot found: no ruling of the research lead on this experiment or its rules (searched every file on origin/main for CONST_TAU, and every path ever committed on any branch for const_tau; the one ruling that names the report is the row above, which belongs to FIRST-HEAT-2)\t-\t-\t-\n')
    f.write('log\tnot found yet: no log of any const_tau run is kept (searched every path ever committed on any branch for const_tau; the report names scheduler job 201930-671170 for the prediction run only)\t-\t-\t-\n')
    f.write("source of the stake\tnot found yet: ORDER.md, the mathematical review the stake cites (searched every path ever committed on any branch for ORDER.md; only conformance/omega/ONE_READ1_RULING_ORDER.md, an unrelated ruling)\t-\t-\t-\n")
from collections import Counter
print(Counter(r['type'] for r in records), len(quotes), 'quotes', len(rows), 'evidence rows')
