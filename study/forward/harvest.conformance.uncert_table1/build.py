#!/usr/bin/env python3
# Builds the records and quotes.tsv of harvest.conformance.uncert_table1. Reads git only; runs nothing else.
import json, subprocess, sys, os, glob
from decimal import Decimal
TREE = '/Users/macmini/CIRISHolon-wt/gantt-evidence'
X = 'harvest.conformance.uncert_table1'
OUT = os.path.dirname(os.path.abspath(__file__))
STORE = '/Users/macmini/CIRISStudy/fields/nature/holon/store/records'
AUTHOR = 'CIRISHolon manual harvest, Claude Fable 5.2 subagent'
REPO = 'CIRISAI/CIRISHolon'
def git(*a): return subprocess.run(['git', '-C', TREE, *a], capture_output=True, check=True).stdout.decode()
STAKE_C = 'a16a673a1a32f5b5a95ce853772406714f98d554'
INSTR_C = '65d566e546a3999bfbd89937271be78ad92a0312'
RUN_C = 'ae08ebdd7117fb0dcd394a6598b107ce39f08ad3'
MAIN = 'fd430a5648037040700b8c19ed79640cc2976e0a'
F = {'run': (RUN_C, 'conformance/UNCERT_TABLE1_RUN.txt'), 'stake': (STAKE_C, 'conformance/UNCERT_TABLE1_STAKE.md'),
     'pred': (MAIN, 'PREDICTIONS.md'), 'arith': (RUN_C, 'conformance/ARITH1_RESULTS.md'), 'pred_run': (RUN_C, 'PREDICTIONS.md')}
TEXT = {k: git('show', '%s:%s' % cp).split('\n') for k, cp in F.items()}
assert subprocess.run(['git', '-C', TREE, 'merge-base', '--is-ancestor', STAKE_C, RUN_C]).returncode == 0
FOUND = git('log', '-1', '--format=%cI', RUN_C).strip(); STAKE_T = git('log', '-1', '--format=%cI', STAKE_C).strip()
assert FOUND == '2026-12-02T15:37:18-06:00' and STAKE_T == '2026-12-02T15:35:56-06:00'
# the run text has one commit on any branch
assert git('log', '--all', '--format=%H', '--', F['run'][1]).split() == [RUN_C]
assert git('log', '--all', '--format=%H', '--', F['stake'][1]).split() == [STAKE_C]
checks = [l for l in TEXT['run'] if l.startswith('    check')]
assert len(checks) == 33 and sum('FAILS' in l for l in checks) == 1 and sum(l.rstrip().endswith('holds') for l in checks) == 32
assert sum('FAILS' in l for l in TEXT['run']) == 2  # the check line and the branch line that names the mark
RUNSHA = [l.split('\t')[1] for l in open(OUT + '/evidence.tsv') if l.startswith(F['run'][1])][0]
def line_of(key, q):
    hits = [i + 1 for i, l in enumerate(TEXT[key]) if q in l]
    if len(hits) != 1: sys.exit('quote found %d times in %s: %r' % (len(hits), key, q))
    return hits[0]
def dec(x):
    s = format(Decimal(str(x)), 'f')
    if '.' in s: s = s.rstrip('0').rstrip('.')
    return s if s not in ('-0', '') else '0'
def N(name, value, unit, **kw):
    n = {'name': name, 'value': dec(value), 'unit': unit}
    for k, v in kw.items(): n[k] = dec(v)
    return n
recs, quotes = [], []
BASE = ('CIRISHolon, UNCERT-TABLE-1 (campaign 93), run 2026-12-02 by the instrument uncert_table1.rs (65d566e5) under the stake as frozen '
        '(a16a673a); no amendment exists. One common parameter set: H0 = 67.4, Omega_Lambda = 0.685, PDG 2024 inputs at M_Z, tan beta 50, DR-bar, two loops. '
        'An internal-consistency check of recomputed against published figures; no row is compared with a measurement. ')
def S(sid, kind, says, what, name, when, qs, strength=None, numbers=None, native=None, log=True):
    r = {'spec': 'ciris/study/0', 'type': 'statement', 'id': X + '.' + sid, 'author': AUTHOR, 'held': 'reported',
         'kind': kind, 'field': 'nature', 'says': says, 'about': {'what': what, 'name': name}, 'when': BASE + when}
    if strength: r['strength'] = strength
    g = []
    for key, q in qs:
        ln = line_of(key, q); c, p = F[key]
        g.append({'role': 'source', 'ref': {'place': {'repo': REPO, 'commit': c, 'path': p, 'at': 'line %d' % ln}}, 'how': 'the report says: ' + q})
        quotes.append((r['id'], q, p, ln, c))
    if log: g.append({'role': 'run', 'ref': {'file': {'alg': 'sha-256', 'value': RUNSHA}}, 'how': 'the kept run text, conformance/UNCERT_TABLE1_RUN.txt, by its digest'})
    r['grounds'] = g
    if numbers: r['numbers'] = numbers
    r['found'] = FOUND; r['harvested'] = '2026-12-18'
    if native: r['native'] = {'id': native}
    recs.append(r); return r['id']
def R(*qs): return [('run', q) for q in qs]
DIG = 'Each figure is rounded half away from zero to the staked digits. '

# ---- the staked checks
S('t1', 'fact', 'The run recomputes 3/N^2 as 2.84972253e-122 per cell squared, which rounds to the published 2.849723e-122 at 7 digits; the check holds.',
  'record', 'prediction 1, Lambda = 3/N^2, recomputed against its published figure', DIG,
  R('check 1 3 / N^2, cell^-2                       2.84972253e-122 -> 2.84972300e-122 (published 2.84972300e-122, 7 digits): holds'), 'measured',
  [N('3/N^2 recomputed', '2.84972253e-122', 'per cell squared'), N('3/N^2 published', '2.849723e-122', 'per cell squared'), N('digits', 7, 'digits')], 'T1')
S('t2', 'fact', 'All four checks of row 2 hold: the final Hubble rate 55.7834 rounds to the published 55.78, the time to a share of 0.81 is 3.4075 Gyr against 3.41, the time to 0.98 is 17.1316 Gyr against 17.13, and the share today is 0.685, which the run calls an identity.',
  'record', 'prediction 2, the dark-energy share curve, recomputed against its published figures', DIG + 'The share today is an instrument check, an identity.',
  R('check 2 final Hubble rate H0 sqrt(Omega_L)     5.57834259e1 -> 5.57800000e1 (published 5.57800000e1, 4 digits): holds',
    'check 2 time to 0.81, Gyr                      3.40752374e0 -> 3.41000000e0 (published 3.41000000e0, 3 digits): holds',
    'check 2 time to 0.98, Gyr                      1.71315506e1 -> 1.71300000e1 (published 1.71300000e1, 4 digits): holds',
    'check 2 share today (instrument check, an identity) 6.85000000e-1 -> 6.85000000e-1 (published 6.85000000e-1, 3 digits): holds'), 'measured',
  [N('final Hubble rate recomputed', '55.7834259', 'km/s/Mpc'), N('final Hubble rate published', '55.78', 'km/s/Mpc'),
   N('time to a share of 0.81 recomputed', '3.40752374', 'Gyr'), N('time to a share of 0.81 published', '3.41', 'Gyr'),
   N('time to a share of 0.98 recomputed', '17.1315506', 'Gyr'), N('time to a share of 0.98 published', '17.13', 'Gyr'),
   N('share today', '0.685', 'fraction')], 'T2')
S('t3', 'fact', 'All five checks of row 3 hold: the lightest mass 2.24036 meV, m2 8.93975 meV, m3 50.1799 meV, the normal-order sum 61.3600 meV and the inverted-order sum 101.264 meV each round to the published 2.24, 8.94, 50.18, 61.36 and 101.26.',
  'record', 'prediction 3, the neutrino masses and sums, recomputed against their published figures', DIG + 'NuFIT 6.0 splittings; lightest mass from N_meas through m = M_Pl (3/8pi)^(1/4)/sqrt(N).',
  R('check 3 lightest mass, meV                     2.24035693e0 -> 2.24000000e0 (published 2.24000000e0, 3 digits): holds',
    'check 3 m2, meV                                8.93975387e0 -> 8.94000000e0 (published 8.94000000e0, 3 digits): holds',
    'check 3 m3, meV                                5.01798685e1 -> 5.01800000e1 (published 5.01800000e1, 4 digits): holds',
    'check 3 sum NO, meV                            6.13599793e1 -> 6.13600000e1 (published 6.13600000e1, 4 digits): holds',
    'check 3 sum IO, meV                            1.01264115e2 -> 1.01260000e2 (published 1.01260000e2, 5 digits): holds'), 'measured',
  [N('lightest mass recomputed', '2.24035693', 'meV'), N('m2 recomputed', '8.93975387', 'meV'), N('m3 recomputed', '50.1798685', 'meV'),
   N('normal-order sum recomputed', '61.3599793', 'meV'), N('inverted-order sum recomputed', '101.264115', 'meV'),
   N('normal-order sum published', '61.36', 'meV'), N('inverted-order sum published', '101.26', 'meV')], 'T3')
S('t4', 'fact', 'Both checks of row 4 hold: the partner scale at which M_U = 1.85e16 GeV is 522.05 GeV against the published 522, and at 1.25e16 GeV it is 1723.88 GeV against 1724.',
  'record', 'prediction 4, the partner-scale window, recomputed against its published edges', DIG + 'RUNNING1 inputs, PDG 2024.',
  R('check 4 partner scale at M_U = 1.85e16         5.22053415e2 -> 5.22000000e2 (published 5.22000000e2, 3 digits): holds',
    'check 4 partner scale at M_U = 1.25e16         1.72388132e3 -> 1.72400000e3 (published 1.72400000e3, 4 digits): holds'), 'measured',
  [N('partner scale at M_U = 1.85e16 GeV recomputed', '522.053415', 'GeV'), N('partner scale at M_U = 1.85e16 GeV published', 522, 'GeV'),
   N('partner scale at M_U = 1.25e16 GeV recomputed', '1723.88132', 'GeV'), N('partner scale at M_U = 1.25e16 GeV published', 1724, 'GeV')], 'T4')
S('t5', 'fact', 'All three checks of row 5 hold: 1/alpha_U is 26.0254 at 3 TeV against the published 26.025 and 25.1789 at 1 TeV against 25.18, and the mismatch at 3 TeV is 0.4869 % against 0.49 %.',
  'record', 'prediction 5, the unified coupling, recomputed against its published figures', DIG,
  R('check 5 1/alpha_U at 3 TeV                     2.60254021e1 -> 2.60250000e1 (published 2.60250000e1, 5 digits): holds',
    'check 5 1/alpha_U at 1 TeV                     2.51789185e1 -> 2.51800000e1 (published 2.51800000e1, 4 digits): holds',
    'check 5 mismatch |D|/(1/alpha_U) at 3 TeV, percent 4.86854673e-1 -> 4.90000000e-1 (published 4.90000000e-1, 2 digits): holds'), 'measured',
  [N('1/alpha_U at 3 TeV recomputed', '26.0254021', 'dimensionless'), N('1/alpha_U at 3 TeV published', '26.025', 'dimensionless'),
   N('1/alpha_U at 1 TeV recomputed', '25.1789185', 'dimensionless'), N('1/alpha_U at 1 TeV published', '25.18', 'dimensionless'),
   N('mismatch |D|/(1/alpha_U) at 3 TeV recomputed', '0.486854673', 'percent'), N('mismatch published', '0.49', 'percent')], 'T5')
S('t7', 'fact', 'Both checks of row 7 hold: the proton lifetime by the bare formula is 2.3052e35 yr at 3 TeV against the published 2.31e35, and 9.0541e35 yr at 1 TeV against 9.05e35.',
  'record', 'prediction 7, the proton lifetime, recomputed against its published figures', DIG + 'Bare formula, k = 1.',
  R('check 7 proton lifetime at 3 TeV, yr           2.30519963e35 -> 2.31000000e35 (published 2.31000000e35, 3 digits): holds',
    'check 7 proton lifetime at 1 TeV, yr           9.05414190e35 -> 9.05000000e35 (published 9.05000000e35, 3 digits): holds'), 'measured',
  [N('proton lifetime at 3 TeV recomputed', '2.30519963e35', 'yr'), N('proton lifetime at 3 TeV published', '2.31e35', 'yr'),
   N('proton lifetime at 1 TeV recomputed', '9.05414190e35', 'yr'), N('proton lifetime at 1 TeV published', '9.05e35', 'yr')], 'T7')
S('t8', 'fact', 'All three checks of the epoch temperature hold: T is 1.2502e16 GeV at n = 5.56e4 and 1.8461e16 GeV at n = 2.55e4 (g* = 106.75), and T* is 1.8767e16 GeV at n = 1.68561e4 (g* = 228.75), against the published 1.25e16, 1.85e16 and 1.88e16.',
  'record', 'predictions 8 and 11, the epoch of matter, recomputed against its published figures', DIG + 'T = M_Pl / sqrt(1.66 sqrt(g*) n); n is carried from the walk records, the walk is not rerun. The third check is printed under the label "check 11".',
  R('check 8 T at n = 5.56e4, g* = 106.75           1.25023924e16 -> 1.25000000e16 (published 1.25000000e16, 3 digits): holds',
    'check 8 T at n = 2.55e4, g* = 106.75           1.84612214e16 -> 1.85000000e16 (published 1.85000000e16, 3 digits): holds',
    'check 11 T* at n = 1.68561e4, g* = 228.75      1.87673808e16 -> 1.88000000e16 (published 1.88000000e16, 3 digits): holds'), 'measured',
  [N('T at n = 5.56e4, g* = 106.75 recomputed', '1.25023924e16', 'GeV'), N('T at n = 2.55e4, g* = 106.75 recomputed', '1.84612214e16', 'GeV'),
   N('T* at n = 1.68561e4, g* = 228.75 recomputed', '1.87673808e16', 'GeV')], 'T8')
S('t11', 'fact', 'All five checks of row 11 hold: N_pred 1.97881e61 cells against the published 1.979e61, r = 1.92861 against 1.929, the margin to the edge 0.03569 against 0.036, the model width of ln r 0.514515 against 0.5145 and the measurement width 0.0113669 against 0.01137.',
  'record', 'prediction 11, the final horizon, recomputed against its published and paper figures', DIG + 'n* = 1.68561e4 carried from FRAME_JOIN1_RUN.txt, the walk is not rerun; v = 174 GeV, g* = 228.75. The two widths are checked against the stake\'s own paper results; the model width rests on a 15 % bracket on y_tau and d that the run labels a placeholder.',
  R('check 11 N_pred, cells                         1.97881007e61 -> 1.97900000e61 (published 1.97900000e61, 4 digits): holds',
    'check 11 r = N_pred / N_meas                   1.92861159e0 -> 1.92900000e0 (published 1.92900000e0, 4 digits): holds',
    'check 11 margin to the edge (2 - r)/2          3.56942049e-2 -> 3.60000000e-2 (published 3.60000000e-2, 2 digits): holds',
    'check 11 model width of ln r                   5.14515207e-1 -> 5.14500000e-1 (published 5.14500000e-1, 4 digits): holds',
    'check 11 measurement width of ln r             1.13668656e-2 -> 1.13700000e-2 (published 1.13700000e-2, 4 digits): holds'), 'measured',
  [N('N_pred recomputed', '1.97881007e61', 'cells'), N('r = N_pred / N_meas recomputed', '1.92861159', 'ratio'), N('r published', '1.929', 'ratio'),
   N('margin (2 - r)/2 recomputed', '0.0356942049', 'fraction'), N('model width of ln r recomputed', '0.514515207', 'natural log'),
   N('measurement width of ln r recomputed', '0.0113668656', 'natural log')], 'T11')
S('t12', 'fact', 'The closed form gives c_max = 0.350838 at washout 50 and 0.352311 at 55, which round to the published 0.3508 and 0.3523. At washout 60 it gives 0.353646, which rounds to 0.3536 against the published 0.3537: the run marks this check FAILS. The run says all three are within 0.0005 of the measured 0.35040, 0.35195 and 0.35335.',
  'record', 'prediction 12, the order coefficient at washout 50, 55 and 60, recomputed against its published figures', DIG + 'Closed form order_limit.rs c_max at p = 0.5, 4 digits. The row then prints its value as 0.3508, 0.3523, 0.3536.',
  R('check 12 c_max(50)                             3.50838373e-1 -> 3.50800000e-1 (published 3.50800000e-1, 4 digits): holds',
    'check 12 c_max(55)                             3.52311296e-1 -> 3.52300000e-1 (published 3.52300000e-1, 4 digits): holds',
    'check 12 c_max(60)                             3.53645591e-1 -> 3.53600000e-1 (published 3.53700000e-1, 4 digits): FAILS',
    'check 12 formula within 0.0005 of the measured 0.35040, 0.35195, 0.35335: holds'), 'measured',
  [N('c_max at washout 50 recomputed', '0.350838373', 'coefficient'), N('c_max at washout 55 recomputed', '0.352311296', 'coefficient'),
   N('c_max at washout 60 recomputed', '0.353645591', 'coefficient'), N('c_max at washout 60 rounded', '0.3536', 'coefficient'),
   N('c_max at washout 60 published', '0.3537', 'coefficient'), N('bar to the measured values', '0.0005', 'coefficient')], 'T12')
S('t13', 'fact', 'The recomputed SU(3) meson centre is 3.72364 against the published 3.7238, a relative difference of 4.24e-5 inside the bar of 5e-4; the check holds. The row prints its value as 3.7236.',
  'record', 'prediction 13, the SU(3) meson centre, recomputed against its published figure', 'This check is on a relative bar, not on printed digits: the stake leaves the digits to ARITH1_STAKE.md. At four decimals the recomputed 3.7236 differs from the published 3.7238.',
  R('check 13 SU(3) meson centre                    3.72364226e0 against 3.72380000e0, relative 4.24e-5 (bar 5e-4): holds',
    'value: 3.7236 in units of the coupling (the last digit is read in ARITH1)'), 'measured',
  [N('SU(3) meson centre recomputed', '3.72364226', 'units of the coupling'), N('SU(3) meson centre published', '3.7238', 'units of the coupling'),
   N('relative difference', '0.0000424', 'relative'), N('bar', '0.0005', 'relative')], 'T13')
S('t14', 'fact', 'All three checks of row 14 hold: the cell length l = 2 sqrt(k) is 3.2463 (low), 3.5278 (central) and 3.7122 (high) Planck lengths against the published 3.25, 3.53 and 3.71.',
  'record', 'prediction 14, the cell width, recomputed against its published figures', DIG + 'k1 = 0.434303 nat per boundary cell; the species rule of cell.rs.',
  R('check 14 l low                                 3.24627423e0 -> 3.25000000e0 (published 3.25000000e0, 3 digits): holds',
    'check 14 l central                             3.52783511e0 -> 3.53000000e0 (published 3.53000000e0, 3 digits): holds',
    'check 14 l high                                3.71224148e0 -> 3.71000000e0 (published 3.71000000e0, 3 digits): holds'), 'measured',
  [N('l low recomputed', '3.24627423', 'Planck lengths'), N('l central recomputed', '3.52783511', 'Planck lengths'), N('l high recomputed', '3.71224148', 'Planck lengths')], 'T14')
S('tl', 'fact', 'The run prints "holds" for the up/down symmetry of all five propagated quantities: the two partner-scale edges and the proton lifetime at 3 TeV in their logarithms, and 1/alpha_U and M_U at 3 TeV linearly.',
  'instrument', 'the symmetry of the response to plus and minus one sigma of the three PDG inputs', 'The run prints one verdict for each quantity, five in all. It does not print the fifteen single responses to +sigma and -sigma; the instrument\'s propagate() sets one flag over the three inputs (uncert_table1.rs at 65d566e5, lines 157 to 172). Bar: |up + down| <= 0.1 (|up| + |down|), or both below 1e-6 of the central value.',
  R('PDG correlations to be opened; up/down symmetric in ln: holds holds',
    'M_U at 3 TeV +-1.011e14 GeV; up/down linear: holds holds',
    'alpha_s 4.09e-3); up/down symmetric in ln: holds'), 'measured',
  [N('quantities with a printed verdict', 5, 'quantities'), N('verdicts that read holds', 5, 'quantities', out_of=5)], 'TL')
# ---- plants
S('plant_ml', 'fact', 'Plant P-ml is caught: a lightest mass of 20 meV gives a normal-order sum of 95.764 meV against 61.36.', 'instrument', 'plant P-ml, a wrong lightest neutrino mass', '',
  R('plant P-ml: lightest mass 20 meV gives a normal-ordering sum 95.764 meV against 61.36: caught'), 'measured',
  [N('planted lightest mass', 20, 'meV'), N('normal-order sum under the plant', '95.764', 'meV')], 'P-ml')
S('plant_v', 'fact', 'Plant P-v is caught: v = 246 GeV gives r = 0.4827, outside the band 1/2 to 2.', 'instrument', 'plant P-v, a wrong v in the joining relation', '',
  R('plant P-v: v = 246 GeV gives r = 0.4827: outside [1/2, 2]: caught'), 'measured',
  [N('planted v', 246, 'GeV'), N('r under the plant', '0.4827', 'ratio')], 'P-v')
S('plant_k', 'fact', 'Plant P-k is caught: l = 2 k gives 5.269 against 3.25.', 'instrument', 'plant P-k, a wrong cell-length formula', '',
  R('plant P-k: l = 2 k gives 5.269 against 3.25: caught'), 'measured', [N('l under the plant', '5.269', 'Planck lengths')], 'P-k')
S('plant_set', 'fact', 'Plant P-set is caught: the earlier parameter set (1/alpha_em 127.930, alpha_s 0.1180) gives 1/alpha_U = 26.0210 against 26.025.', 'instrument', 'plant P-set, the earlier parameter set',
  'The run notes that this alpha_s is also the PDG 2026 value, so the plant differs from the staked set only by its 1/alpha_em.',
  R('P-set: the 2018 inputs (units.rs ALPHA_EM_INV_MZ 127.930, ALPHA_S_MZ 0.1180) give 1/alpha_U = 26.0210 against 26.025: caught'), 'measured',
  [N('1/alpha_U under the plant', '26.0210', 'dimensionless'), N('planted 1/alpha_em', '127.930', 'dimensionless'), N('planted alpha_s', '0.1180', 'dimensionless')], 'P-set')
# ---- the branch
S('branch_b3', 'conclusion', 'The run ends on branch B3: a recomputed figure does not reproduce its published digits, or a response is not linear. It points to the lines marked FAILS.',
  'record', 'the published figures of PREDICTIONS.md against one common parameter set', 'The branch line does not itself name the row. Counted by code in the run text: 33 check lines, 32 ending "holds" and one ending "FAILS", check 12 c_max(60); every symmetry verdict reads holds and all four plants read caught.',
  R('B3: a recomputed figure does not reproduce its published digits, or a response is not linear; see the lines marked FAILS'), 'measured',
  [N('check lines', 33, 'lines'), N('check lines marked FAILS', 1, 'lines', out_of=33), N('check lines that hold', 32, 'lines', out_of=33)], 'B3')
# ---- the table: propagated widths
W = 'Linear propagation, central differences at one sigma, inputs taken as independent. '
S('row1_width', 'fact', 'With the Planck 2018 uncertainties, H0 +-0.80 % and Omega_Lambda +-1.07 % taken as independent, Lambda carries 1.93 %. The run says the two are positively correlated, about 0.9, and that the correlation is not applied.',
  'model', 'prediction 1, the measurement uncertainty of Lambda = 3/N^2', W + 'The model column reads none: w = -1 is the frame\'s statement.',
  R('Lambda goes as H0^2 Omega_Lambda, 1.93 %'), 'measured', [N('H0 relative uncertainty', '0.80', 'percent'), N('Omega_Lambda relative uncertainty', '1.07', 'percent'), N('Lambda relative uncertainty', '1.93', 'percent')])
S('row3_width', 'fact', 'The lightest mass carries 0.48 % from N_meas. With NuFIT 6.0 the normal-order sum carries +-0.226 meV and the inverted-order sum +-0.404 meV. The NuFIT 6.1 centres shift the sums to 61.37 and 101.24 meV.',
  'model', 'prediction 3, the measurement uncertainty of the neutrino masses and sums', W + 'Parts of the normal sum: N_meas 0.014, dm21 0.106, dm31 0.199 meV. The model column is the ordering, 61.36 against 101.26 meV.',
  R('normal sum +-0.226 meV (N_meas 0.014, dm21 0.106, dm31 0.199), inverted sum +-0.404 meV'), 'measured',
  [N('lightest mass relative uncertainty', '0.48', 'percent'), N('normal-order sum uncertainty', '0.226', 'meV'), N('inverted-order sum uncertainty', '0.404', 'meV'),
   N('normal-order sum at NuFIT 6.1 centres', '61.37', 'meV'), N('inverted-order sum at NuFIT 6.1 centres', '101.24', 'meV')])
S('row4_width', 'fact', 'From the three PDG 2024 inputs the lower edge of the partner window carries a factor 1.02991 and the upper edge a factor 1.03016; in each the largest part is sin^2 theta_W.',
  'model', 'prediction 4, the measurement uncertainty of the partner-scale edges', W + 'Widths in the logarithm, printed as factors. The PDG correlations are not applied.',
  R('lower edge a factor 1.02991 (ln-width parts alpha_em 7.06e-3, sin^2 2.83e-2, alpha_s 3.95e-3); upper edge a factor 1.03016'), 'measured',
  [N('lower edge width', '1.02991', 'factor'), N('upper edge width', '1.03016', 'factor'), N('lower edge ln-width part from sin^2 theta_W', '0.0283', 'natural log'), N('upper edge ln-width part from sin^2 theta_W', '0.0286', 'natural log')])
S('row4_model', 'fact', 'Moving tan beta from 45 to 55 moves the lower edge of the partner window from 540.7 to 490.5 GeV and the upper edge from 1795.5 to 1594.1 GeV.',
  'model', 'prediction 4, the model spread of the partner-scale edges over tan beta', 'The spread a record already gives; not a propagated measurement uncertainty.',
  R('model uncertainty: tan beta 45 to 55 moves the lower edge 540.7 to 490.5 GeV and the upper edge 1795.5 to 1594.1 GeV'), 'measured',
  [N('lower edge at tan beta 45', '540.7', 'GeV'), N('lower edge at tan beta 55', '490.5', 'GeV'), N('upper edge at tan beta 45', '1795.5', 'GeV'), N('upper edge at tan beta 55', '1594.1', 'GeV')])
S('row5_width', 'fact', 'From the three PDG 2024 inputs 1/alpha_U at 3 TeV carries +-0.0080 (alpha_em 0.0017, sin^2 theta_W 0.0069, alpha_s 0.0038) and M_U at 3 TeV carries +-1.011e14 GeV.',
  'model', 'prediction 5, the measurement uncertainty of the unified coupling and scale', W + 'The PDG correlations are not applied. With the PDG 2026 uncertainty of sin^2 theta_W (+-0.00006) its part is 1.0280e-2 in place of 6.8534e-3.',
  R('1/alpha_U at 3 TeV +-0.0080 (alpha_em 0.0017, sin^2 0.0069, alpha_s 0.0038)',
    '1/alpha_U at 3 TeV: sin^2 part 1.0280e-2 (PDG 2024 6.8534e-3), alpha_s part 3.8056e-3 unchanged'), 'measured',
  [N('1/alpha_U at 3 TeV uncertainty', '0.0080', 'dimensionless'), N('M_U at 3 TeV uncertainty', '1.011e14', 'GeV'),
   N('sin^2 theta_W part, PDG 2024', '0.0068534', 'dimensionless'), N('sin^2 theta_W part, PDG 2026', '0.010280', 'dimensionless'), N('alpha_s part', '0.0038056', 'dimensionless')])
S('row5_model', 'fact', 'At 3 TeV, tan beta 45 to 55 moves 1/alpha_U from 25.984 to 26.105; the partner scale from 1 TeV to 3 TeV moves it from 25.179 to 26.025.',
  'model', 'prediction 5, the model spread of the unified coupling', 'The spread a record already gives. The threshold, two-loop and high-scale threshold choices are not in it.',
  R('model uncertainty: tan beta 45 to 55 at 3 TeV: 1/alpha_U 25.984 to 26.105; partner scale 1 TeV to 3 TeV: 25.179 to 26.025'), 'measured',
  [N('1/alpha_U at tan beta 45', '25.984', 'dimensionless'), N('1/alpha_U at tan beta 55', '26.105', 'dimensionless'), N('1/alpha_U at 1 TeV', '25.179', 'dimensionless')])
S('row7_width', 'fact', 'From the three PDG 2024 inputs the proton lifetime at 3 TeV carries a factor 1.03898. The model spread is larger: 2.429e35 to 2.074e35 yr over tan beta 45 to 55, and 9.054e35 to 2.305e35 yr from 1 TeV to 3 TeV.',
  'model', 'prediction 7, the uncertainty of the proton lifetime', W + 'Width in the logarithm, printed as a factor. Bare formula k = 1; the prefactor and the hadronic matrix element are not in either column.',
  R('at 3 TeV a factor 1.03898 (ln-width parts alpha_em 9.45e-3, sin^2 3.68e-2, alpha_s 4.09e-3)',
    'model uncertainty: tan beta 45 to 55 at 3 TeV: 2.429e35 to 2.074e35 yr; 1 TeV to 3 TeV: 9.054e35 to 2.305e35 yr'), 'measured',
  [N('lifetime width from measured inputs', '1.03898', 'factor'), N('lifetime at tan beta 45', '2.429e35', 'yr'), N('lifetime at tan beta 55', '2.074e35', 'yr'),
   N('lifetime at 1 TeV', '9.054e35', 'yr'), N('lifetime at 3 TeV', '2.305e35', 'yr')])
S('row8_width', 'fact', 'The uncertainty of eta_B, 6.12 +- 0.04, gives 0.33 % on T at each end of the first run. In the staked run n* goes as eta^(-1.739), so T* carries 0.57 % from eta_B.',
  'model', 'prediction 8, the measurement uncertainty of the epoch of matter', W + 'The model column is the difference between the first run (Standard Model g*, 1.25e16 to 1.85e16 GeV) and the staked run (supersymmetric g*, 1.88e16 GeV).',
  R('eta_B 6.12 +- 0.04 (t5/RESULTS.md) gives a relative 0.33 % on T at each end (n proportional to 1/eta)',
    'T* in the staked run: n* goes as eta^(-1.739), so T* goes as eta^(0.870): 0.57 % from eta_B'), 'measured',
  [N('relative uncertainty of T, first run', '0.33', 'percent'), N('relative uncertainty of T*, staked run', '0.57', 'percent'), N('exponent of eta in n*', '-1.739', 'exponent')])
S('row11_meas', 'fact', 'For the horizon ratio r the measured inputs give: from eta_B (0.65 %) a width of ln r of 0.0114, a factor 1.011; from N_meas 0.96 % with H0 and Omega_Lambda independent, or 1.30 % with Planck\'s correlation of about 0.9, which the run prints and does not apply.',
  'model', 'prediction 11, the measurement uncertainty of the horizon ratio r', W,
  R('eta_B (0.65 %): width of ln r 0.0114, a factor 1.011; N_meas (Planck 2018, SOURCES1.md; r goes as H0 Omega_Lambda^(1/2)) 0.96 % independent, 1.30 % with Planck\'s correlation of about 0.9 (printed, not applied)'), 'measured',
  [N('width of ln r from eta_B', '0.0114', 'natural log'), N('factor from eta_B', '1.011', 'factor'), N('r uncertainty from N_meas, independent', '0.96', 'percent'), N('r uncertainty from N_meas, correlated', '1.30', 'percent')])
S('row11_v', 'fact', 'The run says v = 174 GeV is rounded, and that 246.2197/sqrt 2 = 174.10 GeV shifts r by -0.24 %.',
  'model', 'prediction 11, the shift of r from the rounded v', 'The stake, frozen before the run, gives this shift as -0.23 % (stake line 29); the run prints -0.24 %. No staked rule covers the figure.',
  R('v = 174 is rounded, 246.2197/sqrt 2 = 174.10 GeV shifts r by -0.24 %'), 'measured', [N('shift of r', '-0.24', 'percent'), N('v unrounded', '174.10', 'GeV')])
S('row11_model', 'fact', 'The model width of ln r is 0.5145, a factor 1.673 at one sigma (total 0.5146). The run labels it a placeholder: it comes from 15 % on y_tau and 15 % on d, a bracket and not a measurement.',
  'model', 'prediction 11, the model uncertainty of the horizon ratio r', 'Through the local scaling |A| ~ kappa^0.85. The run says the bracket is sampled in JOIN_UNCERT1.',
  R('model uncertainty: PLACEHOLDER (bracket, not a measurement) y_tau 15 % and d 15 %, through |A| ~ kappa^0.85: width of ln r 0.5145, a factor 1.673 at one sigma (total 0.5146); sampled in JOIN_UNCERT1'), 'measured',
  [N('model width of ln r', '0.5145', 'natural log'), N('factor at one sigma', '1.673', 'factor'), N('total width of ln r', '0.5146', 'natural log'), N('bracket on y_tau', 15, 'percent'), N('bracket on d', 15, 'percent')])
S('row6_carried', 'fact', 'Row 6 is not recomputed: the map from y_tau to tan beta is carried. The run says the measured inputs of y_tau are known to 0.005 % (tau mass), 0.16 % (top) and 0.14 % (m_b), so the 15 % on y_tau is entirely model uncertainty.',
  'model', 'prediction 6, tan beta 45 to 55, and the source of the 15 % on y_tau', 'y_tau at 1e16 GeV by one-loop running from M_Z; the running is given as 10 to 20 %.',
  R('so the 15 % on y_tau is entirely model uncertainty; the map to tan beta is carried, not recomputed here'), 'measured',
  [N('tau mass relative uncertainty', '0.005', 'percent'), N('top mass relative uncertainty', '0.16', 'percent'), N('m_b relative uncertainty', '0.14', 'percent'), N('bracket on y_tau', 15, 'percent')])
S('row14_width', 'fact', 'The cell length carries 2.0e-5 relative from the precision of k1 (4e-5 relative), and a half-range of 0.233 Planck lengths from the species rule\'s low and high counts.',
  'model', 'prediction 14, the uncertainty of the cell width', W,
  R('k1 precision 4e-5 relative (CELL1_RESULTS.md): 2.0e-5 relative on l', 'model uncertainty: the species rule\'s low and high counts: half-range 0.233 Planck lengths'), 'measured',
  [N('relative uncertainty of l from k1', '0.00002', 'relative'), N('k1 precision', '0.00004', 'relative'), N('half-range from the species rule', '0.233', 'Planck lengths')])
# ---- what it leaves owed
O = 'The run prints "to be opened" where no record gives the uncertainty; the stake says the run does not open any of them. '
S('owed_pdg_correlations', 'question', 'What are the widths of rows 4, 5 and 7 once the PDG correlations between the inputs are applied? The run propagates the inputs as independent and marks the correlations to be opened.',
  'model', 'the PDG correlations between 1/alpha_em, sin^2 theta_W and alpha_s', O, R('inputs independent, PDG correlations to be opened'), 'open')
S('owed_thresholds', 'question', 'How much do the threshold, two-loop and high-scale threshold choices move 1/alpha_U? The run marks them to be opened.',
  'model', 'the model uncertainty of the unified coupling from threshold choices', O, R('threshold, two-loop and high-scale threshold choices: to be opened'), 'open')
S('owed_proton_prefactor', 'question', 'What do the prefactor k and the hadronic matrix element add to the uncertainty of the proton lifetime? The run uses the bare formula k = 1 and marks both to be opened.',
  'model', 'the prefactor and hadronic matrix element of the proton lifetime', O, R('the prefactor k (order one) and the hadronic matrix element: to be opened'), 'open')
S('owed_walk_precision', 'question', 'What is the walk\'s own numerical precision on the frames per Hubble time? The run marks it to be opened.',
  'instrument', 'the numerical precision of the walk behind the epoch of matter', O, R('the walk\'s own numerical precision: to be opened'), 'open')
S('owed_join_constants', 'question', 'What uncertainty do the reader\'s coefficient c, the exponent and K carry into the horizon ratio? The run marks them to be opened.',
  'model', 'the unopened inputs of the joining relation', O, R('c, the exponent, K: to be opened'), 'open')
S('owed_share_times', 'question', 'What uncertainty do the times to a dark-energy share of 0.81 and 0.98 carry, and what is the model uncertainty of the curve? The run marks both to be opened.',
  'model', 'prediction 2, the uncertainty of the share curve', O,
  R('the times to 0.81 and 0.98 follow N: to be opened', 'model uncertainty: none stated in a record (the curve is the flat matter-plus-constant expansion); to be opened'), 'open')
S('owed_measurements', 'question', 'The measured column is not filled for five rows: the run marks the DESI DR3 and Euclid w, the survey H0 and Omega_Lambda, the heavy Higgs and B_s decays, the quantum-processor test and the DUNE and Hyper-Kamiokande phase as to be opened.',
  'record', 'the measured column of rows 1, 2, 6, 9 and 10', O + 'The stake says the run compares no row with a measurement.',
  R('measured: DESI DR3 and Euclid w: to be opened', 'measured: supersample and galaxy-survey H0 and Omega_Lambda: to be opened',
    'measured: heavy Higgs to tau pairs, B_s to two muons: to be opened', 'measured: quantum processors: to be opened',
    'measured: DUNE and Hyper-Kamiokande measure the phase: to be opened'), 'open')
S('owed_item11_factor', 'question', 'The stake says the record must correct PREDICTIONS.md item 11 from "factor 1.6 at one sigma" to 1.7. At origin/main on 2026-12-18 item 11 still reads 1.6: who corrects it, and when?',
  'record', 'PREDICTIONS.md item 11, the one-sigma factor of the input uncertainty', 'The stake gives exp(0.5145) = 1.673; the run prints a factor 1.673. PREDICTIONS.md read at fd430a56 (origin/main, 2026-12-18). The commit that landed the run (ae08ebdd) changed items 12 and 13 of PREDICTIONS.md and not item 11. Searched: git log --all for the run and stake, ARITH1_RESULTS.md "Figures corrected in the record" (four figures, this one not among them), PREDICTIONS.md at origin/main.',
  [('stake', '`PREDICTIONS.md` item 11 says "factor `1.6` at one sigma"; `exp(0.5145) = 1.673`, so the figure is `1.7`.'),
   ('pred', 'the band narrower than the propagated input uncertainty (factor `1.6` at one sigma).')], 'open',
  [N('factor in PREDICTIONS.md', '1.6', 'factor'), N('factor the stake says is right', '1.7', 'factor'), N('exp(0.5145)', '1.673', 'factor')], log=False)

# ---- mends after the second reader (2026-12-18); see challenge.tsv
fails_lines = [i + 1 for i, l in enumerate(TEXT['run']) if 'FAILS' in l]
assert fails_lines == [108, 146] and TEXT['run'][109].startswith('row 12:') and 'FAILS' not in TEXT['run'][109] + TEXT['run'][110]
S('b3_row_mark', 'fact', 'In the run text the mark FAILS stands on one check line, check 12 c_max(60), printed in the block of row 12. The line that prints row 12 and the row\'s value line carry no mark.',
  'record', 'where the run text marks the failing row', 'Counted by code: the word FAILS is on two lines of the run text, the check line (108) and the branch line (146), which points to "the lines marked FAILS". The table is printed in full, row 12 with the recomputed 0.3536.',
  R('check 12 c_max(60)                             3.53645591e-1 -> 3.53600000e-1 (published 3.53700000e-1, 4 digits): FAILS',
    'row 12: The order coefficient at stronger washout', 'value: 0.3508, 0.3523, 0.3536 at washout 50, 55, 60'), 'measured',
  [N('lines of the run text that carry FAILS', 2, 'lines'), N('row lines that carry a mark', 0, 'lines')])
S('b3_figure_checked', 'fact', 'The results file committed with the run lists the order coefficient at washout 60 as corrected in the record from 0.3537 to 0.3536 (0.353646), prediction 12, "rounded twice". In the same commit PREDICTIONS.md item 12 reads 0.3536.',
  'record', 'the check of the failing published figure, prediction 12 at washout 60', 'This is outside the run text: the run text prints no check of the published figure against its record. The results file (ARITH1_RESULTS.md, shared with ARITH-1 and JOIN-UNCERT-1) says each corrected figure "was a last-digit rounding in a published figure, found by recomputing from the stated inputs"; it does not name the record the figure was checked against. Not found yet: a line saying the figure was checked against ORDER_LIMIT1_RESULTS.md, the record PREDICTIONS.md item 12 cites; that file still prints 0.3537 at origin/main (fd430a56, lines 21 and 29). Searched: the run text, ARITH1_RESULTS.md and the diff of ae08ebdd.',
  [('arith', '| order coefficient at washout 60, `0.3537` | `0.3536` (`0.353646`) | prediction 12; rounded twice |'),
   ('pred_run', '`0.3508`, `0.3523` and `0.3536` at washout 50, 55 and 60. It passes `3/8` at washout 261')], 'measured',
  [N('published figure before', '0.3537', 'coefficient'), N('figure after', '0.3536', 'coefficient'), N('recomputed', '0.353646', 'coefficient')], log=False)
S('row2_width', 'fact', 'The final Hubble rate H0 sqrt(Omega_Lambda) carries 0.96 % from the Planck 2018 uncertainties: H0 0.80 % and Omega_Lambda 1.07 % through the square root, taken as independent. The run says the correlation is not applied.',
  'model', 'prediction 2, the measurement uncertainty of the final Hubble rate', W + 'The times to a share of 0.81 and 0.98 are not propagated (to be opened).',
  R('final H = H0 sqrt(Omega_Lambda): 0.96 % (Planck 2018, SOURCES1.md; H0 0.80 %, Omega_Lambda 1.07 % through the square root, independent; correlation not applied)'), 'measured',
  [N('final Hubble rate relative uncertainty', '0.96', 'percent'), N('H0 relative uncertainty', '0.80', 'percent'), N('Omega_Lambda relative uncertainty', '1.07', 'percent')])
CARRIED = 'A figure the run carries from another record into its table; it is not computed in this run, and the stake says the run compares no row with a measurement. '
S('row3_measured', 'fact', 'The measured column of row 3 carries the bound: the neutrino mass sum is below 64.2 meV (95 %, LambdaCDM, DESI DR2 BAO + CMB), and 163 meV in w0waCDM.',
  'record', 'prediction 3, the measured column: the cosmological bound on the neutrino mass sum', CARRIED + 'Source named by the run: arXiv:2503.14738 and FRAME_JOIN1_STAKE.md J2.',
  R('measured: sum < 64.2 meV (95 %, LambdaCDM, DESI DR2 BAO + CMB, arXiv:2503.14738; FRAME_JOIN1_STAKE.md J2); 163 meV in w0waCDM'), 'measured',
  [N('bound on the sum, LambdaCDM', '64.2', 'meV'), N('bound on the sum, w0waCDM', 163, 'meV'), N('confidence', 95, 'percent')])
S('row12_model', 'fact', 'The model column of row 12 gives the closed form\'s error as about 0.0005 at washout 46, and says p = 0.3 gives about 0.001 lower. The measurement column reads none: no measured input enters the closed form.',
  'model', 'prediction 12, the model and measurement columns of the order coefficient', CARRIED + 'Source named by the run: ORDER_LIMIT1_RESULTS.md.',
  R('model uncertainty: formula error about 0.0005 at washout 46; p = 0.3 gives about 0.001 lower (ORDER_LIMIT1_RESULTS.md)',
    'measurement uncertainty (propagated, linear): none: no measured input enters the closed form'), 'measured',
  [N('formula error at washout 46', '0.0005', 'coefficient'), N('lowering at p = 0.3', '0.001', 'coefficient')])
S('row13_model', 'fact', 'The model column of row 13 carries the staked bar of 7 % about the centre, 3.462 to 3.982, and says the relativistic correction is the SU(2) ratio. The measurement column reads none.',
  'model', 'prediction 13, the model and measurement columns of the SU(3) meson centre', CARRIED + 'Source named by the run: LINKS1_STAKE.md S5.',
  R('model uncertainty: the stake\'s bar is 7 % about the centre, 3.462 to 3.982 (LINKS1_STAKE.md S5); the relativistic correction is the SU(2) ratio',
    'measurement uncertainty (propagated, linear): none: no measured input with an uncertainty enters'), 'measured',
  [N('bar about the centre', 7, 'percent'), N('bar, lower end', '3.462', 'units of the coupling'), N('bar, upper end', '3.982', 'units of the coupling')])
S('row13_measured', 'fact', 'The measured column of row 13 carries the lattice SU(3) meson at 3.782 on the coarsest lattice, and string pulls of 0.749997 for SU(2) and 1.333328 for SU(3).',
  'record', 'prediction 13, the measured column: the lattice meson and the string pulls', CARRIED + 'Source named by the run: LINKS1_RESULTS.md. "Measured" here is the engine\'s lattice, not nature.',
  R('measured: lattice SU(3) meson 3.782 on the coarsest lattice (LINKS1_RESULTS.md); string pulls 0.749997 (SU(2)), 1.333328 (SU(3))'), 'measured',
  [N('lattice SU(3) meson, coarsest lattice', '3.782', 'units of the coupling'), N('string pull, SU(2)', '0.749997', 'unit force'), N('string pull, SU(3)', '1.333328', 'unit force')])
# row 7, split: the withdrawn row7_width added a comparison of the two columns that the run does not make
S('row7_meas_width', 'fact', 'From the three PDG 2024 inputs the proton lifetime at 3 TeV carries a factor 1.03898; the parts of the width in the logarithm are alpha_em 9.45e-3, sin^2 theta_W 3.68e-2 and alpha_s 4.09e-3.',
  'model', 'prediction 7, the measurement uncertainty of the proton lifetime', W + 'Width in the logarithm, printed as a factor. Bare formula k = 1. The PDG correlations are not applied.',
  R('at 3 TeV a factor 1.03898 (ln-width parts alpha_em 9.45e-3, sin^2 3.68e-2, alpha_s 4.09e-3)'), 'measured',
  [N('lifetime width from measured inputs', '1.03898', 'factor'), N('ln-width part from alpha_em', '0.00945', 'natural log'), N('ln-width part from sin^2 theta_W', '0.0368', 'natural log'), N('ln-width part from alpha_s', '0.00409', 'natural log')])
S('row7_model', 'fact', 'The model column of row 7 gives the proton lifetime at 3 TeV as 2.429e35 to 2.074e35 yr over tan beta 45 to 55, and 9.054e35 to 2.305e35 yr from a partner scale of 1 TeV to 3 TeV.',
  'model', 'prediction 7, the model spread of the proton lifetime', 'The spread a record already gives; not a propagated measurement uncertainty. Bare formula k = 1; the prefactor and the hadronic matrix element are not in it. The run prints this column beside the measurement column and does not compare the two.',
  R('model uncertainty: tan beta 45 to 55 at 3 TeV: 2.429e35 to 2.074e35 yr; 1 TeV to 3 TeV: 9.054e35 to 2.305e35 yr'), 'measured',
  [N('lifetime at tan beta 45', '2.429e35', 'yr'), N('lifetime at tan beta 55', '2.074e35', 'yr'), N('lifetime at 1 TeV', '9.054e35', 'yr'), N('lifetime at 3 TeV', '2.305e35', 'yr')])
S('owed_row6_model', 'question', 'What is the model uncertainty of row 6, tan beta 45 to 55? The run\'s model column for the row reads to be opened; it notes only that the read that makes the matter excess is the tau coupling and that the range is the row.',
  'model', 'prediction 6, the model uncertainty of tan beta', O + 'Row 6 is carried, not recomputed.',
  R('model uncertainty: to be opened (the read that makes the matter excess is the tau coupling; the range is the row)'), 'open')
S('owed_join_gstar', 'question', 'The stake lists g* with the reader\'s coefficient c, the exponent 0.85 and K among the inputs of row 11 whose uncertainty is in no record. The run\'s row 11 marks c, the exponent and K to be opened and does not list g*. What uncertainty does g* carry into the horizon ratio?',
  'model', 'g* among the unopened inputs of the joining relation', O + 'In the run text g* appears for row 11 only as a value (g* = 228.75, line 101). Not found yet: any line of the run text that opens g* or says why it left the list. Searched: the run text lines 99 to 104 and the campaign 93 section of ARITH1_RESULTS.md.',
  [('stake', 'Row `11`: the reader\'s coefficient `c`, the exponent `0.85`, `K`, `g*`'), ('run', 'c, the exponent, K: to be opened')], 'open')
assert 'cells' in TEXT['run'][99] and git('log', '--all', '--format=%h', '-S1.783e61', '--', 'PREDICTIONS.md').split()[-1] == '211c65b2'
S('owed_horizon_unit', 'question', 'The run labels the horizon N_pred = 1.979e61 as cells. PREDICTIONS.md at origin/main now gives the horizon as 1.783e61 cells and puts 1.979e61 beside it as Planck lengths. Which published figure does check T11 now answer to, and has it been recomputed in the record\'s new unit?',
  'record', 'the unit of the final horizon in the run and in PREDICTIONS.md', 'The run and its check T11 are of 2026-12-02. PREDICTIONS.md was relabelled afterwards (first at 211c65b2, 2026-12-13, "the frame\'s counts in cells and frames at the cell\'s own length, the Planck-unit figure beside"); read here at fd430a56 (origin/main, 2026-12-18). The ratio r = 1.929 is the same in both units. Not found yet: a rerun of the table; the run text has one commit on any branch (git log --all).',
  [('run', 'value: N_pred = 1.979e61 cells, r = 1.9286 of N_meas = 1.026028e61'),
   ('pred', 'the final horizon at `1.783e61` cells (`1.979e61` Planck lengths), `1.929` times the measured `9.243e60` (`1.026e61`)')], 'open',
  [N('N_pred as the run labels it', '1.979e61', 'cells'), N('horizon in PREDICTIONS.md at origin/main', '1.783e61', 'cells'), N('the same in Planck lengths', '1.979e61', 'Planck lengths')])

# ---- comparisons
STAKE_LINES = TEXT['stake']
def stake_at(tag):
    hits = [i + 1 for i, l in enumerate(STAKE_LINES) if l.startswith('- **' + tag + ' ') or l.startswith('- **' + tag + '.')]
    assert len(hits) == 1, tag; return hits[0]
SEALED_BY = [
 {'place': {'repo': REPO, 'commit': STAKE_C, 'path': F['stake'][1], 'at': 'the freeze commit, %s; the stake has this one commit on any branch (git log --all), and it is an ancestor of the result\'s commit' % STAKE_T}},
 {'place': {'repo': REPO, 'commit': RUN_C, 'path': F['run'][1], 'at': 'the result\'s first and only commit on any branch (git log --all), %s, 82 seconds after the freeze commit; the instrument was committed between them (65d566e5, 2026-12-02T15:36:06-06:00). The order is the commits\' order: git cannot show when the run itself was made' % FOUND}}]
def C(sid, clause_tag, clause, expected, match=None, verdict=None, why=None):
    r = {'spec': 'ciris/study/0', 'type': 'comparison', 'id': '%s.%s.vs.%s' % (X, sid, clause_tag), 'author': AUTHOR,
         'statement': {'record': X + '.' + sid},
         'stake': {'place': {'repo': REPO, 'commit': STAKE_C, 'path': F['stake'][1], 'at': clause}},
         'clause': clause, 'expected': expected, 'chance': {'missing': 'the stake gives none'},
         'sealed': 'before', 'sealed_by': SEALED_BY, 'runs': {'missing': 'the plan gives no number of runs'}, 'state': 'scored'}
    if match: r['match'] = match
    if verdict: r['verdict'] = verdict
    if why: r['why'] = why
    recs.append(r)
HEAD = 'Each recomputed value, rounded half away from zero to the stated digits, equals the published figure. '
def cl(tag, name): return 'Staked, %s (%s), line %d' % (tag, name, stake_at(tag))
C('t1', 't1_lambda', cl('T1', 'row 1'), HEAD + '3 / N^2 = 2.849723e-122 per cell squared (7 digits).', 'met', 'holds')
C('t2', 't2_share_curve', cl('T2', 'row 2'), HEAD + 'H0 sqrt(Omega_Lambda) = 55.78 (4); the time to a share of 0.81 is 3.41 Gyr (3); to 0.98 is 17.13 Gyr (4); the share today 0.685 (3), an identity and an instrument check.', 'met', 'holds, four times')
C('t3', 't3_neutrino_masses', cl('T3', 'row 3'), HEAD + 'm_light = 2.24 meV (3); m2 = 8.94 (3); m3 = 50.18 (4); normal sum 61.36 (4); inverted sum 101.26 (5), PDG convention.', 'met', 'holds, five times')
C('t4', 't4_partner_scale', cl('T4', 'row 4'), HEAD + 'The partner scale at which M_U = 1.85e16 GeV is 522 GeV (3 digits) and at 1.25e16 GeV is 1724 GeV (4), by bisection in ln m_S, tan beta 50.', 'met', 'holds, twice')
C('t5', 't5_unified_coupling', cl('T5', 'row 5'), HEAD + '1/alpha_U = 26.025 at 3 TeV (5 digits) and 25.18 at 1 TeV (4); the mismatch |D| / (1/alpha_U) at 3 TeV is 0.49 % (2).', 'met', 'holds, three times')
C('t7', 't7_proton_lifetime', cl('T7', 'row 7'), HEAD + 'The proton lifetime, bare formula k = 1: 2.31e35 yr at 3 TeV and 9.05e35 yr at 1 TeV (3 digits each).', 'met', 'holds, twice')
C('t8', 't8_epoch_temperature', cl('T8', 'rows 8 and 11'), HEAD + 'T at n = 5.56e4, g* = 106.75: 1.25e16 GeV; at n = 2.55e4: 1.85e16; at n = 1.68561e4, g* = 228.75: 1.88e16 (3 digits each).', 'met', 'holds, three times')
C('t11', 't11_horizon', cl('T11', 'row 11'), HEAD + 'N_pred = 1.979e61 (4); r = 1.929 (4); the margin (2 - r) / 2 = 0.036 (2); the model width of ln r 0.5145 (4) and the measurement width 0.01137 (4).', 'met', 'holds, five times')
C('t12', 't12_order_coefficient', cl('T12', 'row 12'), HEAD + 'c_max at washout 50, 55, 60, p = 0.5: 0.3508, 0.3523, 0.3537 (4 digits), each, rounded to four digits, within 0.0005 (the record\'s own formula error) of the measured 0.35040, 0.35195, 0.35335.', 'missed', 'FAILS at washout 60; holds at 50 and 55 and on the 0.0005 bar',
  'The rule staked three figures and a bar. Two figures and the bar hold; the third, 0.3537, is not what the closed form gives (0.353646, which rounds to 0.3536). A rule about the record, so no effect is given.')
C('t13', 't13_meson_centre', cl('T13', 'row 13'), 'The SU(3) meson centre 3.7238 to a relative 5e-4. The digits are staked in ARITH1_STAKE.md, where the last digit of the chain is the question.', 'met', 'holds',
  'The rule is the relative bar, and the result is inside it (4.24e-5). The recomputed value rounds to 3.7236, not the published 3.7238; the stake put the digits under ARITH-1, which is another experiment.')
C('t14', 't14_cell_width', cl('T14', 'row 14'), HEAD + 'l = 2 sqrt(k) from species_total(0.434303): 3.25, 3.53, 3.71 (3 digits).', 'met', 'holds, three times')
C('tl', 'tl_symmetric_propagation', cl('TL', 'propagation is symmetric'), 'For each propagated quantity (the two partner-scale edges, 1/alpha_U, M_U at 3 TeV, the proton lifetime at 3 TeV) and each of the three PDG inputs, the responses to +sigma and to -sigma (in the logarithm for the edges and the lifetime) have sums of magnitudes within 10 % of each other, |up + down| <= 0.1 (|up| + |down|), or both are below 1e-6 of the central value.', 'met', 'holds, five times',
  'The run prints one verdict for each of the five quantities and all read holds. The rule is for each quantity and each input, fifteen tests; the fifteen responses are not printed, and the reading that each verdict covers its three inputs rests on the instrument\'s code, not on the run text.')
C('plant_ml', 'p_ml', cl('P-ml', 'plant'), 'All plants must be caught. A lightest mass of 20 meV in row 3 gives a normal sum that does not round to 61.36.', 'met', 'caught')
C('plant_v', 'p_v', cl('P-v', 'plant'), 'All plants must be caught. v = 246 GeV in the joining relation gives r = 1.929 / 3.9952 = 0.4827, outside [1/2, 2].', 'met', 'caught')
C('plant_k', 'p_k', cl('P-k', 'plant'), 'All plants must be caught. l = 2 k in row 14 does not round to 3.25.', 'met', 'caught')
C('plant_set', 'p_set', cl('P-set', 'plant'), 'All plants must be caught. The earlier parameter set (1/alpha_em 127.930, alpha_s 0.1180) gives a 1/alpha_U at 3 TeV that does not round to 26.025.', 'met', 'caught')
C('branch_b3', 'branches', 'Branches (the first that applies), lines %d to %d' % (stake_at('B1'), stake_at('B3')),
  'B1: a plant is not caught, instrument fault, the table is not read. B2: T1 to T14 and TL all hold, the table\'s central values are internally consistent with the published figures. B3: any of T1 to T14 or TL fails, the lines marked FAILS name the row, the table is printed with that row marked and the published figure is checked against its record.',
  None, 'B3: a recomputed figure does not reproduce its published digits, or a response is not linear; see the lines marked FAILS',
  'The branch rule names three outcomes and does not say which is expected, so it is scored with no match. The stake\'s predictions are its rules T1 to T14 and TL, each compared on its own. B3 also lays two duties on the report, the row marked and the published figure checked against its record; each has its own comparison (b3_row_mark, b3_figure_checked).')
B3L = stake_at('B3')
C('b3_row_mark', 'b3_row_marked', 'Branches, B3, line %d, first duty: the lines marked FAILS name the row; the table is printed with that row marked' % B3L,
  'B3. Any of T1 to T14 or TL fails: the lines marked FAILS name the row; the table is printed with that row marked.',
  'unclear', 'FAILS on the check line for c_max(60) in the block of row 12; the row line and its value line carry no mark',
  'The one line marked FAILS names its row ("check 12") and stands in the block of row 12, and the table is printed. The line that prints row 12 has no mark of its own. The stake does not say whether a marked check line in the row\'s block is "that row marked"; read as the row line itself, the duty is missed. A rule about the record, so no effect is given.')
C('b3_figure_checked', 'b3_figure_checked', 'Branches, B3, line %d, second duty: the published figure is checked against its record' % B3L,
  'B3. Any of T1 to T14 or TL fails: the published figure is checked against its record.',
  'unclear', 'not in the run text; the results file of the same commit lists 0.3537 corrected to 0.3536 (0.353646), "prediction 12; rounded twice"',
  'The run text prints no check of the published figure against its record. The correction is in ARITH1_RESULTS.md and in PREDICTIONS.md item 12, both in the commit that landed the run, so the published figure was looked at and changed. No line says it was checked against its record, and the record PREDICTIONS.md cites for item 12, ORDER_LIMIT1_RESULTS.md, still prints 0.3537 at origin/main (fd430a56). A rule about the record, so no effect is given.')

# ---- uses
def U(sid, task, role, why):
    recs.append({'spec': 'ciris/study/0', 'type': 'use', 'id': '%s.%s.use.%s' % (X, sid, task.lower()), 'author': AUTHOR,
                 'statement': {'record': X + '.' + sid}, 'task': task, 'method': {'missing': 'no signed method yet'}, 'role': role, 'why': why})
U('t12', 'F12', 'test', 'F12 reconciles the scorecard and campaigns with the evidence. This is a case where a published figure, 0.3537, did not follow from its own closed form when recomputed.')
U('branch_b3', 'F12', 'background', 'The one run that recomputes every numerical prediction from one parameter set ended on B3: of its 33 check lines 32 hold and one, check 12 c_max(60), FAILS. F12 can start from its table.')
U('owed_item11_factor', 'F12', 'limit', 'A correction the stake said the record must make is still not in PREDICTIONS.md; reconciling the record with the evidence has to pick it up.')
U('branch_b3', 'F7', 'background', 'F7 checks one spectrum across the horizon, masses, couplings and baryogenesis. This run is the existing check that the published figures follow from one common parameter set, and it ended on branch B3: one published figure, c_max(60) = 0.3537, did not follow (the closed form gives 0.3536). It stakes no agreement with nature.')
U('row11_model', 'F7', 'limit', 'The horizon figure F7 would check carries a model width of a factor 1.673 that the run calls a placeholder bracket, far wider than the 3.6 % margin to the band\'s edge.')
U('t5', 'B26', 'background', 'B26 recovers all three couplings jointly; the published 1/alpha_U = 26.025 at 3 TeV and the 0.49 % mismatch reproduce from the PDG 2024 inputs.')
U('row5_width', 'B26', 'background', 'The size of the measured inputs\' part of 1/alpha_U, +-0.0080, mostly from sin^2 theta_W, is the floor any joint recovery of the couplings works against.')
U('owed_thresholds', 'B25', 'limit', 'B25 calculates thresholds and running; the table says the threshold, two-loop and high-scale threshold choices are not yet in any uncertainty of 1/alpha_U.')
U('owed_pdg_correlations', 'B26', 'limit', 'The widths of the coupling rows take the three inputs as independent; a joint recovery has to open their correlations.')
U('t4', 'B24', 'background', 'B24 determines the scale of the split partner spectrum; the published window 522 to 1724 GeV reproduces at tan beta 50 by bisection.')
U('row4_model', 'B24', 'limit', 'B24 determines the scale of the split partner spectrum. The run\'s model column says tan beta 45 to 55 moves the lower edge of the window from 540.7 to 490.5 GeV and the upper edge from 1795.5 to 1594.1 GeV, so the edges B24 would fix depend on tan beta.')
U('t7', 'F6', 'background', 'F6 derives the proton-decay rate; the published bare-formula lifetimes 2.31e35 and 9.05e35 yr reproduce.')
U('owed_proton_prefactor', 'F6', 'limit', 'The lifetime in the record is the bare formula with k = 1; the prefactor and the hadronic matrix element carry no uncertainty yet.')
U('row6_carried', 'C15', 'limit', 'C15 establishes one tan beta for the join and the third family. The table carries tan beta 45 to 55 without recomputing it and says the 15 % on y_tau is entirely model uncertainty.')
U('t3', 'C25', 'background', 'C25 tests the absolute scale; the lightest mass 2.24 meV and the sums 61.36 and 101.26 meV reproduce from N_meas and NuFIT 6.0.')
U('row3_width', 'C25', 'background', 'The measured inputs put +-0.226 meV on the normal-order sum, the width a test of the absolute scale has to be read against.')
U('t3', 'C21', 'background', 'C21 establishes m1^4 = 3/(8 pi N^2) independently; here the relation is used as given and the lightest mass reproduces its published 2.24 meV, with 0.48 % from N_meas.')
U('owed_join_constants', 'C14', 'limit', 'C14 derives the reader rate at the join; the table marks the reader\'s coefficient c, the exponent and K as carrying no uncertainty in any record.')
U('owed_measurements', 'E16', 'limit', 'E16 determines the dark-energy scaling and w(z); row 1 states w = -1 by construction and leaves the DESI DR3 and Euclid w unopened.')
U('owed_horizon_unit', 'F12', 'limit', 'The table\'s horizon check was made when PREDICTIONS.md printed 1.979e61 as cells; the record now prints 1.783e61 cells with 1.979e61 as Planck lengths, and reconciling the record with the evidence has to say which figure the check answers to.')
U('owed_row6_model', 'C15', 'limit', 'C15 establishes one tan beta for the join and the third family; the table gives the range 45 to 55 no model uncertainty, the column reads to be opened.')
U('b3_figure_checked', 'F12', 'lesson', 'The failing published figure was corrected in PREDICTIONS.md in the same commit, but the record it cites, ORDER_LIMIT1_RESULTS.md, still prints 0.3537 at origin/main: a correction made in one place and not in its source.')

# ---- links to other experiments' statements
def other(i):
    r = json.load(open('%s/%s.json' % (STORE, i)))
    return [g['how'].replace('the report says: ', '').replace('\n', ' ') for g in r['grounds'] if g['role'] == 'source'][0]
def mine(sid, n=0):
    r = [x for x in recs if x['id'] == X + '.' + sid][0]
    return [g['how'].replace('the report says: ', '') for g in r['grounds'] if g['role'] == 'source'][n]
import re
def L(sid, rel, to, why, n=0, oq=None):
    if oq:
        path, ln, q = oq; assert q in git('show', MAIN + ':' + path).split('\n')[ln - 1]
    tag = to.split('.', 1)[1].replace('.', '_')
    recs.append({'spec': 'ciris/study/0', 'type': 'link', 'id': '%s.%s.%s.%s' % (X, sid, rel, tag), 'author': AUTHOR,
                 'from': {'record': X + '.' + sid}, 'relation': rel, 'to': {'record': to},
                 'because': "This run says: '%s'. The other report says: '%s'. %s" % (re.sub(' {2,}', ' ', mine(sid, n)), oq[2] if oq else other(to), why)})
L('t12', 'corrects', 'conformance.unify.order_limit1.s1_6', 'Both reports were read. The same closed form at washout 60 and p = 0.5: recomputed here it is 0.353646, which rounds to 0.3536, not 0.3537. ORDER_LIMIT1_RESULTS.md still prints 0.3537 at origin/main (fd430a56, lines 21 and 29).', 2)
L('t12', 'supports', 'conformance.arith1.s3', 'The FAILS line here is the recomputation behind the correction of prediction 12 from 0.3537 to 0.3536 that ARITH1_RESULTS.md records.', 2)
L('branch_b3', 'qualifies', 'conformance.arith1.s2', 'The Study statement drawn from that sentence took the failing figure to be prediction 4, the partner window. The run text names it: the only check marked FAILS is check 12, c_max(60); both checks of row 4 hold.')
L('t4', 'repeats', 'conformance.unify.running1.s1_3', 'The same two edges by the same bisection, recomputed here to 522.05 and 1723.88 GeV.')
L('t5', 'repeats', 'conformance.unify.running1.s1', 'The same coupling at the same staked point (RUNNING1_RESULTS.md line 7, read at fd430a56); recomputed here it is 26.0254.',
  oq=('conformance/unify/RUNNING1_RESULTS.md', 7, 'the electroweak pair meets at `M_U = 1.0437e16` GeV, with common `1/alpha_U = 26.025`'))
L('t7', 'repeats', 'conformance.unify.running1.s1_2', 'The same bare-formula lifetime at 3 TeV, recomputed here as 2.3052e35 yr.')
L('t7', 'repeats', 'conformance.unify.triplet1.s5', 'The same two lifetimes to four digits, 2.305e35 and 9.054e35 yr, from a third run.')
L('t11', 'repeats', 'conformance.omega.frame_join1.s1', 'The same N_pred and r from the carried n*, recomputed here as 1.97881e61 and 1.92861.', 1)
L('t11', 'repeats', 'conformance.omega.join_inputs1.s1_3', 'The same r to six digits.', 1)
L('t11', 'repeats', 'conformance.arith1.s2_2', 'The results file gives the same r from this run\'s table.', 1)
L('row11_model', 'corrects', 'conformance.omega.frame_join1.s4', 'Both reports were read. The width behind "factor 1.6" is 0.5145 in ln r, and exp(0.5145) = 1.673; the stake of this run says the figure is 1.7.')
L('t3', 'repeats', 'conformance.omega.frame_checks1.s6', 'The same two sums, recomputed here as 61.3600 and 101.264 meV.', 3)
L('t14', 'repeats', 'conformance.unify.cell1.s1_4', 'The same three cell lengths, recomputed here as 3.2463, 3.5278 and 3.7122.', 1)
L('t13', 'qualifies', 'conformance.unify.links1.s4_2', 'The Casimir-scaling centre LINKS1 compares against was published as 3.7238; recomputed here it is 3.72364, inside the relative bar of 5e-4 but 3.7236 at four decimals.')
L('b3_figure_checked', 'repeats', 'conformance.arith1.s3', 'The same row of the same results file: the order coefficient at washout 60 corrected from 0.3537 to 0.3536.')
# the withdrawn row7_width: kept as it was, corrected by the two statements that replace it
for new, part in (('row7_meas_width', 'the measurement width alone'), ('row7_model', 'the model spread alone')):
    recs.append({'spec': 'ciris/study/0', 'type': 'link', 'id': '%s.%s.corrects.row7_width' % (X, new), 'author': AUTHOR,
                 'from': {'record': X + '.' + new}, 'relation': 'corrects', 'to': {'record': X + '.row7_width'},
                 'because': "The earlier record said 'The model spread is larger', a comparison of the measurement column with the model column. The run text prints the two columns on separate lines and compares them nowhere: '%s' and '%s'. This record gives %s, in the run's words. The earlier record is withdrawn." % (mine('row7_width', 0), mine('row7_width', 1), part)})

# ---- write
for f in glob.glob(OUT + '/records/*.json'): os.remove(f)
ids = set()
for r in recs:
    assert r['id'] not in ids and len(r['id']) <= 128, r['id']; ids.add(r['id'])
    json.dump(r, open('%s/records/%s.json' % (OUT, r['id']), 'w'), indent=1, ensure_ascii=False); 
with open(OUT + '/quotes.tsv', 'w') as f:
    f.write('record\tquote\tfile\tline\tcommit\n')
    for q in quotes: assert '\t' not in q[1]; f.write('%s\t%s\t%s\t%d\t%s\n' % q)
from collections import Counter
print(Counter(r['type'] for r in recs), len(quotes), 'quotes')
