"""Posability plants for A2/A3/A4 (run before freeze; real-model intermediate trajectories NOT run)."""
import json, numpy as np
from crossover import *
rows = []
th = np.pi/4
for K in (10., 100.):
    t0, ti, tr, f = fcurve(K, th, plant='W-scaled')
    kh = kappa_at(0.5, K, th, GRID, f, plant='W-scaled', t0=t0, ti=ti)
    rows.append(dict(plant='W-scaled', K=K, kappa_half=kh)); print(rows[-1], flush=True)
sl = np.log(rows[1]['kappa_half']/rows[0]['kappa_half'])/np.log(10)
print('W-scaled plant slope', sl)
kr = []
for K in (10., 100.):
    t0, ti, tr, f = fcurve(K, th, plant='K-scaled')
    kr.append(kappa_at(0.5, K, th, GRID, f, plant='K-scaled', t0=t0, ti=ti)); print('K-scaled', K, kr[-1], flush=True)
slK = np.log(kr[1]/kr[0])/np.log(10); print('K-scaled plant slope', slK)
# monotone checker on synthetic curves
good = 1 - np.exp(-GRID/0.1); bump = good + 0.05*np.exp(-np.log(GRID/1.0)**2)
m1, m2 = monotone_check(good), monotone_check(np.minimum(bump, 1.2))
print('checker on monotone', m1); print('checker on bump', m2)
json.dump(dict(rows=rows, wscaled_slope=sl, kscaled_kappa_half=kr, kscaled_slope=slK, checker_good=m1, checker_bump=m2), open('gauge2.json','w'), indent=1)
