"""OVERSHOOT-1 run 1: readings made AFTER the frozen score, labelled UNSTAKED. Reads run/instrument_fresh.jsonl with score.py's own
loader and peak rule; changes no bar, no stake, no branch. Prints per-point deviations of each walk from the instrument, the S4 pairs
one by one, the K = 22 spread set, and the values at the fresh points with K between 8 and 38."""
import os, sys, json
import numpy as np
import score
from predict import KGRID
here = os.path.dirname(os.path.abspath(__file__))
cur, nw = score.load(os.path.join(here, 'run', 'instrument_fresh.jsonl'))
I = {k: score.reading(v) for k, v in cur.items()}
F = score.F; key = lambda r: (r['K'], r['p'])
print('== per primary point: walk / instrument - 1 in Tr_peak/Tr0 (band +/- %.1f %%)' % (100 * score.BR))
print('   K     p   | instrument | clock    hubble   unit-z   ln-z     g-clock')
for r in F:
    if r['set'] != 'primary': continue
    t = I[key(r)]['peak']
    print('%5g %5.2f | %.4f | ' % (r['K'], r['p'], t) + '  '.join('%+7.1f%%' % (100 * (r[n]['peak_over_Tr0'] / t - 1)) for n in ('clock', 'hubble', 'uniform', 'wrong', 'gclock')))
print('== S4 pairs (alternative differs from the clock by >= 4 %): clock error, alternative error, won (clock nearer by >= 2 points)')
for r in F:
    if r['set'] != 'primary': continue
    t = I[key(r)]['peak']
    for a in ('hubble', 'uniform'):
        if abs(r[a]['peak_over_Tr0'] / r['clock']['peak_over_Tr0'] - 1) < 0.04: continue
        ec = abs(r['clock']['peak_over_Tr0'] / t - 1); ea = abs(r[a]['peak_over_Tr0'] / t - 1)
        print('K=%g p=%.2f %-8s clock %.1f%% alt %.1f%% %s' % (r['K'], r['p'], a, 100 * ec, 100 * ea, 'won' if ec + 0.02 <= ea else 'NOT WON (clock minus alt = %.1f points)' % (100 * (ea - ec))))
print('== instrument overshoot (refined peak / value at kappa = 1e4 - 1) against the 1 %% call threshold, monotone-predicted points')
for r in F:
    if r['set'] == 'primary' and r['clock']['overshoot'] < score.TH:
        i = I[key(r)]; print('K=%g p=%.2f instrument overshoot %.4f (threshold %.2f), kappa_peak %.3f' % (r['K'], r['p'], i['os'], score.TH, i['kappa']))
print('== UNSTAKED: the K = 22 spread set, instrument against walk')
vi = []
for r in F:
    if r['set'] == 'spread':
        i = I[key(r)]; vi.append(i['peak'])
        print('K=22 p=%.2f instrument Tr_peak/Tr0 %.4f kappa_peak %.3f overshoot %.4f | clock walk %.4f kappa %.3f os %.4f | hubble %.4f unit-z %.4f' % (
            r['p'], i['peak'], i['kappa'], i['os'], r['clock']['peak_over_Tr0'], r['clock']['kappa_peak'], r['clock']['overshoot'], r['hubble']['peak_over_Tr0'], r['uniform']['peak_over_Tr0']))
print('   instrument spread (max-min)/mean %.2f %% ; walk clock %.2f %%; range of Tr_peak/Tr0 %.4f to %.4f' % (100 * (max(vi) - min(vi)) / np.mean(vi), 100 * (max([r['clock']['peak_over_Tr0'] for r in F if r['set']=='spread']) - min([r['clock']['peak_over_Tr0'] for r in F if r['set']=='spread'])) / np.mean([r['clock']['peak_over_Tr0'] for r in F if r['set']=='spread']), min(vi), max(vi)))
print('== UNSTAKED: instrument values at the fresh points with 8 <= K <= 38 (the real-world range of K): Tr_peak/Tr0, Tr_peak / Tr(kappa=1e4), kappa_peak')
for r in sorted([r for r in F if r['set'] in ('primary', 'spread') and 8 <= r['K'] <= 38], key=lambda r: (r['K'], r['p'])):
    i = I[key(r)]; print('K=%g p=%.2f Tr_peak/Tr0 %.4f overshoot above kappa=1e4 value %.2f %% kappa_peak %.3f' % (r['K'], r['p'], i['peak'], 100 * i['os'], i['kappa']))
