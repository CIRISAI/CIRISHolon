import json, numpy as np, sys
from lepto import *
from crossover import *
pred = json.load(open('predictions.json'))
out = {'A1': [], 'curves': [], 'phantom': []}
def dump(): json.dump(out, open('arms.json', 'w'), indent=1)
for K in (10., 100., 1000.):
    for p in (0.5, 0.15):
        for deps in (0.0, 0.3):
            th = np.arccos(np.sqrt(p)); h = 1e-4
            t0 = trace_final(K, th, 0.0, deps=deps)[0]
            t1 = trace_final(K, th, h, deps=deps)[0]; t2 = trace_final(K, th, 2*h, deps=deps)[0]
            sl = (4*(t1-t0) - (t2-t0))/(2*h); S1 = first_order_slope(K, th, deps=deps)
            out['A1'].append(dict(K=K, p=p, deps=deps, slope=sl, S1=S1, ratio=sl/S1)); print('A1', out['A1'][-1], flush=True)
dump()
for r in pred['rows']:
    K, p = r['K'], r['p']; th = np.arccos(np.sqrt(p))
    t0, ti, tr, f = fcurve(K, th)
    kh = kappa_at(0.5, K, th, GRID, f, t0=t0, ti=ti); k90 = kappa_at(0.9, K, th, GRID, f, t0=t0, ti=ti)
    c = dict(K=K, p=p, Tr0=t0, Tr_inf=ti, kappa_half=kh, kappa90=k90, f=f.tolist(), **monotone_check(f))
    out['curves'].append(c); print('curve', {k: v for k, v in c.items() if k != 'f'}, flush=True); dump()
for p in (0.15, 0.5):
    for K in (30., 300.):
        th = np.arccos(np.sqrt(p)); t0, ti, tr, f = fcurve(K, th, deps=0.3)
        c = dict(K=K, p=p, deps=0.3, Tr0=t0, Tr_inf=ti, f=f.tolist(), **monotone_check(f))
        out['phantom'].append(c); print('phantom', {k: v for k, v in c.items() if k != 'f'}, flush=True); dump()
open('arms.done', 'w').write('done\n')
