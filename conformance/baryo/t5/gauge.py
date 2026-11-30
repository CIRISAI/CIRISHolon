"""Gauges (known-answer limits + planted defects). Run before the freeze."""
import json, sys, numpy as np
from lepto import *
out = {'params': {'Z0': Z0, 'Z1': Z1, 'rtol': 1e-10}}
rows = []
def rec(name, val, band, ok):
    rows.append({'gauge': name, 'value': val, 'band': band, 'pass': bool(ok)}); print(name, val, band, 'PASS' if ok else 'FAIL', flush=True)

# G1 kappa=0 equals the unflavoured single-equation BE (trace), several K, th, phantom
for K in (10., 100.):
    for th in (np.pi/4, np.arccos(np.sqrt(0.15))):
        for deps in (0.0, 0.3):
            t0, _ = trace_final(K, th, 0.0, deps=deps); u = unflavoured(K)
            rec(f'G1 unflav K={K} p={np.cos(th)**2:.2f} deps={deps}', abs(t0/u-1), '<=1e-7', abs(t0/u-1) <= 1e-7)
# G2 kappa large equals the fully flavoured BE
for K in (10., 100.):
    for th in (np.pi/4, np.arccos(np.sqrt(0.15))):
        for deps in (0.0, 0.3):
            ti, _ = trace_final(K, th, 1e6, deps=deps); fl = flavoured(K, th, deps=deps)
            rec(f'G2 flav K={K} p={np.cos(th)**2:.2f} deps={deps}', abs(ti/fl-1), '<=1e-3', abs(ti/fl-1) <= 1e-3)
# G3 reading does not write: with W=0 (K->0 washout off) trace is kappa-independent.
import lepto
def notwash(K, th, kappa):
    old = lepto.Wz; lepto.Wz = lambda z, K: 0.0 * z
    try: return trace_final(K, th, kappa, deps=0.3, method='LSODA')[0]
    finally: lepto.Wz = old
base = notwash(10., 0.6, 0.0)
for kap in (0.1, 10., 1e3):
    v = notwash(10., 0.6, kap); rec(f'G3 no-washout kappa={kap}', abs(v/base-1), '<=1e-8', abs(v/base-1) <= 1e-8)
# G4 analytic anchor: unflavoured efficiency vs BDR eq.(12)-(13) approx, strong washout (loose)
for K in (10., 30., 100.):
    zB = 2 + 4*K**0.13*np.exp(-2.5/K); kap_an = 2/(K*zB)*(1-np.exp(-K*zB/2)); u = unflavoured(K)
    rec(f'G4 kappa_f(K={K}) num/BDR-approx', u/kap_an, '[0.6,1.6]', 0.6 <= u/kap_an <= 1.6)
# G5 resolution: rtol 1e-10 vs 1e-12 at an intermediate kappa (instrument noise floor)
for K in (10., 300.):
    a = trace_final(K, np.pi/4, 3.0)[0]; b = trace_final(K, np.pi/4, 3.0, rtol=1e-12, atol=1e-17)[0]
    rec(f'G5 tolerance K={K}', abs(a/b-1), '<=1e-6', abs(a/b-1) <= 1e-6)
# G6 slope instrument on a planted truth: the 'double' plant must give slope ratio 2 (fires the A1 band)
for plant, want in ((None, 1.0), ('double', 2.0)):
    K, th = 30., np.arccos(np.sqrt(0.3))
    t0 = trace_final(K, th, 0.0)[0]; h = 1e-4
    t1 = trace_final(K, th, h, plant=plant)[0]; t2 = trace_final(K, th, 2*h, plant=plant)[0]
    slope = (4*(t1-t0) - (t2-t0))/(2*h)  # Richardson O(h^2)
    S1 = first_order_slope(K, th)
    rec(f'G6 slope plant={plant}', slope/S1, f'~{want}', abs(slope/S1-want) <= 0.01*want)
# G7 planted wrong washout operator P N P: its kappa=0 limit must MISS the BE? (no: PNP has same pp)
thp=np.arccos(np.sqrt(0.3)); t = trace_final(30., thp, 3.0, deps=0.3, plant='PNP')[0]; t_ok = trace_final(30., thp, 3.0, deps=0.3)[0]
rec('G7 PNP plant shifts intermediate trace', abs(t/t_ok-1), '>=1e-2', abs(t/t_ok-1) >= 1e-2)
out['rows'] = rows; out['all_pass'] = all(r['pass'] for r in rows)
json.dump(out, open('gauge.json', 'w'), indent=1)
print('ALL PASS' if out['all_pass'] else 'SOME FAIL')
