"""Bands (from the washout-clock walk's residuals on the banked K = 10 and 30 curves) and the paper values of every
stake's table, computed from fresh_predictions.json. No integration; arithmetic on the walks' outputs."""
import os, json, numpy as np
here = os.path.dirname(os.path.abspath(__file__))
F = json.load(open(os.path.join(here, 'fresh_predictions.json')))
cal, fresh = F['calibration'], F['fresh']
ret = {(r['K'], r['p']): r for r in json.load(open(os.path.join(here, 'retrodiction.json')))}
out = {}
# ratio band: twice the worst |residual| in Tr_peak/Tr0 on the six banked curves with K <= 30
worst = max(abs(c['err']) for c in cal); out['worst_ratio_residual'] = worst; out['band_ratio'] = 2 * worst
# kappa band (review fix F2): twice the worst |ln(kappa_walk/kappa_banked)| over banked curves with K<=30 and banked overshoot >= 1 % (the call threshold)
lk = []
for c in cal:
    bo = ret[(c['K'], c['p'])]['banked_peak_ratio_refined'] - 1
    if bo >= 0.01: lk.append(abs(np.log(c['kappa'] / c['banked_kappa'])))
out['worst_ln_kappa'] = max(lk); out['band_kappa_factor'] = float(np.exp(2 * max(lk)))
# phase band: twice the worst |half-tick shift effect| on the banked curves
out['worst_shift'] = max(abs(c['shift_effect']) for c in cal); out['band_shift'] = 2 * out['worst_shift']
# spread residual, the walk's own spread against the banked spread (frames_washout / banked) at K = 10, 30
fw = json.load(open(os.path.join(here, 'frames_washout.json')))
sp = {}
for K in (10.0, 30.0):
    w = [x['peak_over_Tr0'] for x in fw if x['K'] == K]; b = [x['banked'] for x in fw if x['K'] == K]
    sp[K] = (100 * (max(w) - min(w)) / np.mean(w), 100 * (max(b) - min(b)) / np.mean(b))
out['spread_cal'] = {str(k): v for k, v in sp.items()}
out['worst_spread_diff_pts'] = max(abs(a - b) for a, b in sp.values()); out['band_spread_pts'] = 2 * out['worst_spread_diff_pts']
# call threshold check on calibration
th = 0.01
out['calls_cal'] = [dict(K=c['K'], p=c['p']) for c in cal]
prim = [r for r in fresh if r['set'] == 'primary']
O = [r for r in prim if r['clock']['overshoot'] >= 0.01]   # predicted-overshoot points (S1, S2 are staked here)
spread = [r for r in fresh if r['set'] == 'spread']
B = out['band_ratio']
def rel(a, b): return a / b - 1
tabs = {}
for name in ('hubble', 'uniform', 'wrong', 'gclock'):
    tabs['O_clock_misses_if_truth_is_' + name] = sum(abs(rel(r['clock']['peak_over_Tr0'], r[name]['peak_over_Tr0'])) > B for r in O)
    tabs['O_' + name + '_misses_if_truth_is_clock'] = sum(abs(rel(r[name]['peak_over_Tr0'], r['clock']['peak_over_Tr0'])) > B for r in O)
    # if this walk were the truth: how many primary points does the clock walk miss by more than the band?
    tabs['clock_misses_if_truth_is_' + name] = sum(abs(rel(r['clock']['peak_over_Tr0'], r[name]['peak_over_Tr0'])) > B for r in prim)
    # and how many does THIS walk miss if the truth is the clock walk
    tabs[name + '_misses_if_truth_is_clock'] = sum(abs(rel(r[name]['peak_over_Tr0'], r['clock']['peak_over_Tr0'])) > B for r in prim)
out['tabs'] = tabs
out['O_points'] = [(r['K'], r['p']) for r in O]
out['pred_monotone_calls'] = [(r['K'], r['p'], r['clock']['overshoot'] < th) for r in prim]
out['kappa_pts'] = [(r['K'], r['p'], r['clock']['kappa_peak']) for r in prim if r['clock']['overshoot'] >= th]
out['wrong_clock_plant_pts'] = [(r['K'], r['p'], rel(r['wrong']['peak_over_Tr0'], r['clock']['peak_over_Tr0'])) for r in prim]
out['hubble_vs_clock'] = [(r['K'], r['p'], rel(r['hubble']['peak_over_Tr0'], r['clock']['peak_over_Tr0'])) for r in prim]
out['uniform_vs_clock'] = [(r['K'], r['p'], rel(r['uniform']['peak_over_Tr0'], r['clock']['peak_over_Tr0'])) for r in prim]
out['diff_pairs_hubble'] = sum(abs(x[2]) >= 0.04 for x in out['hubble_vs_clock'])
out['diff_pairs_uniform'] = sum(abs(x[2]) >= 0.04 for x in out['uniform_vs_clock'])
for name in ('clock', 'hubble', 'uniform', 'wrong', 'gclock'):
    v = [r[name]['peak_over_Tr0'] if name != 'clock' else r['clock']['peak_over_Tr0'] for r in spread]
    out['spread_' + name] = 100 * (max(v) - min(v)) / np.mean(v)
out['shift_pts_over_band'] = sum(abs(r['shift_effect']) > out['band_shift'] for r in prim)
# exact flavoured limit for monotone points, as the comparator that the walk adds nothing to
import sys; sys.path.insert(0, here)
from predict import limits
out['flavoured_limit_over_Tr0'] = [(r['K'], r['p'], limits(r['K'], r['p'])[1] / limits(r['K'], r['p'])[0], r['clock']['peak_over_Tr0']) for r in prim]
json.dump(out, open(os.path.join(here, 'tables.json'), 'w'), indent=1)
for k, v in out.items(): print(k, v)

# ---- S4: pairs where an alternative differs from the clock walk by >= 4 %; 'not won' = the clock is not nearer the truth by >= 2 points
from fresh_predictions import pk, edges_geo
def val(r, name): return r[name]['peak_over_Tr0']
def notwin(truth, role='clock', alts=('hubble', 'uniform')):
    n = 0; pairs = 0
    for r in prim:
        for a in alts:
            if abs(val(r, a) / val(r, role) - 1) < 0.04: continue
            pairs += 1
            t = truth(r)
            if not (abs(val(r, role) / t - 1) + 0.02 <= abs(val(r, a) / t - 1)): n += 1
    return n, pairs
out['S4'] = {nm: notwin(lambda r, nm=nm: val(r, nm)) for nm in ('clock', 'hubble', 'uniform', 'wrong', 'gclock')}
# plant: the Hubble walk in the clock's role, the clock walk as the truth; alternatives = clock walk and uniform walk
def notwin_swapped():
    n = 0; pairs = 0
    for r in prim:
        for a in ('clock', 'uniform'):
            if abs(val(r, a) / val(r, 'hubble') - 1) < 0.04: continue
            pairs += 1; t = val(r, 'clock')
            if not (abs(val(r, 'hubble') / t - 1) + 0.02 <= abs(val(r, a) / t - 1)): n += 1
    return n, pairs
out['S4_plant_swapped'] = notwin_swapped()
# ---- S5: wrong clock misses (band) over the eight primary points, under each hypothesis for the truth
out['S5'] = {nm: sum(abs(val(r, 'wrong') / val(r, nm) - 1) > B for r in prim) for nm in ('clock', 'wrong', 'gclock', 'hubble', 'uniform')}
# ---- S7 phase: points with half-tick shift effect above the band: clock, and the Hubble tick for contrast
hs = []
for r in prim:
    a = pk(r['K'], r['p'], edges_geo(1))['peak_over_Tr0']; b = pk(r['K'], r['p'], edges_geo(1, 0.5))['peak_over_Tr0']; hs.append(b / a - 1)
out['hubble_shift_each'] = hs; out['S7_hubble_count'] = sum(abs(x) > out['band_shift'] for x in hs)
# ---- S6: spread difference under each hypothesis
out['S6_d6'] = {nm: abs(out['spread_' + nm] - out['spread_clock']) for nm in ('clock', 'hubble', 'uniform', 'wrong', 'gclock')}
json.dump(out, open(os.path.join(here, 'tables.json'), 'w'), indent=1)
for k in ('S4', 'S4_plant_swapped', 'S5', 'hubble_shift_each', 'S7_hubble_count', 'S6_d6'): print(k, out[k])
# ---- S5, second plant (review fix F4): misses of the g-clock plant against each hypothesis for the truth, and its per-point offsets
out['S5_gclock'] = {nm: sum(abs(val(r, 'gclock') / val(r, nm) - 1) > B for r in prim) for nm in ('clock', 'wrong', 'gclock', 'hubble', 'uniform')}
out['gclock_vs_clock'] = [(r['K'], r['p'], val(r, 'gclock') / val(r, 'clock') - 1) for r in prim]
out['S3_hubble_wrong_calls'] = sum(r['hubble']['monotone'] != r['clock']['monotone'] for r in prim)
json.dump(out, open(os.path.join(here, 'tables.json'), 'w'), indent=1)
for k in ('S5_gclock', 'gclock_vs_clock', 'S3_hubble_wrong_calls'): print(k, out[k])
