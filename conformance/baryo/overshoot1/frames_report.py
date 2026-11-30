"""Post-run report on the fixed frames other than n = 1 (finding only, never a pass): ticks used, monotone flag,
kappa ratio and p-independence for 'one tick per unit of Int W'."""
import os, json
from predict_v2 import *
here = os.path.dirname(os.path.abspath(__file__))
v2 = json.load(open(os.path.join(here, 'retrodiction_v2.json')))['curves']
rows = []
for r in v2:
    e = edges_washout(r['K']); pi = peak_info(r['K'], r['p'], e)
    kr = None if r['banked_monotone'] else pi['kappa_peak'] / r['banked_kappa']
    rows.append(dict(K=r['K'], p=r['p'], ticks=len(e) - 1, peak_over_Tr0=pi['peak_over_Tr0'], banked=r['banked_peak_over_Tr0'],
                     err=pi['peak_over_Tr0'] / r['banked_peak_over_Tr0'] - 1, mono=pi['monotone'], banked_mono=r['banked_monotone'], kappa_ratio=kr))
    print('K=%6g p=%.2f ticks %4d peak/Tr0 %.4f banked %.4f err %+.1f%% mono=%s kappa ratio %s' % (
        r['K'], r['p'], rows[-1]['ticks'], pi['peak_over_Tr0'], r['banked_peak_over_Tr0'], 100 * rows[-1]['err'], pi['monotone'],
        'n/a' if kr is None else '%.2f' % kr))
for K in (10., 30., 100., 300., 1000.):
    v = [x['peak_over_Tr0'] for x in rows if x['K'] == K]
    print('p-independence K=%g spread %.1f%%' % (K, 100 * (max(v) - min(v)) / np.mean(v)))
json.dump(rows, open(os.path.join(here, 'frames_washout.json'), 'w'), indent=1)
