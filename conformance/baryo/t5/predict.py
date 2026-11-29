"""Advance predictions from the two LIMITS (unflavoured BE, fully flavoured BE) and the kappa=0
trajectory only -- no intermediate-kappa trajectory is integrated here.
Zeno-leak reading: in the washout-dominated regime the tau reader writes the protected perp
population at the golden-rule rate 2 kappa |<p|I_tau|perp>|^2 = 2 kappa C^2 S^2 (W-independent),
so f(kappa) = (Tr - Tr0)/(Tr_inf - Tr0) ~ 1 - exp(-kappa/kappa0), kappa0 = (Tr_inf - Tr0)/S1.
"""
import json, numpy as np
from lepto import *
Ks = [10., 30., 100., 300., 1000.]; ps = [0.5, 0.3, 0.15]
pred = {'model': 'kappa_half = ln2*kappa0, kappa90 = ln10*kappa0, kappa0=(Tr_inf-Tr0)/S1', 'rows': []}
for p in ps:
    th = np.arccos(np.sqrt(p))
    for K in Ks:
        t0 = unflavoured(K); ti = flavoured(K, th); S1 = first_order_slope(K, th)
        k0 = (ti - t0) / S1
        zBa = 2 + 4 * (p*K)**0.13 * np.exp(-2.5/(p*K))
        bdr_up = 2 * Wz(zBa, K)     # BDR eq.(22): fully flavoured needs kappa >~ 2 W_ID(z_B(p K))
        r = dict(p=p, K=K, Tr0=t0, Tr_inf=ti, S1=S1, kappa0=k0, kappa_half_pred=np.log(2)*k0,
                 kappa90_pred=np.log(10)*k0, bdr_fully_flavoured_edge=bdr_up)
        pred['rows'].append(r); print(r, flush=True)
for p in ps:
    rs = [r for r in pred['rows'] if r['p'] == p]
    sl = np.polyfit(np.log([r['K'] for r in rs]), np.log([r['kappa_half_pred'] for r in rs]), 1)[0]
    slb = np.polyfit(np.log([r['K'] for r in rs]), np.log([r['bdr_fully_flavoured_edge'] for r in rs]), 1)[0]
    pred[f'slope_pred_p{p}'] = sl; pred[f'slope_bdr_edge_p{p}'] = slb
    print('p', p, 'pred slope dln kappa_half/dlnK', sl, 'BDR edge slope', slb)
json.dump(pred, open('predictions.json', 'w'), indent=1)
