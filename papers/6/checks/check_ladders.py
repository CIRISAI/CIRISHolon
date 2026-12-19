"""Zero start (no heavy states at z0 = 0.01) over thermal start, on the two ladders, at the reviewer's cells.
Fixed-duration: Richardson on n_M = 64, 128.  Geometric: n D-type coefficient n (Tr_ER - Tr_RE), Richardson on n = 128, 256.
Port of the record's walk on its 8000-point grid (the reviewer used a high-accuracy quadrature instead)."""
import sys, os, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toywalk import *
t0 = time.time()
def coef(s, kap, p, edges_fn, rungs):
    f = {}
    for n in rungs:
        e = edges_fn(n); om, sv, h = tick_data(s, e)
        f[n] = n * (walk_ticks(om, sv, h, p, kap, 'ER') - walk_ticks(om, sv, h, p, kap, 'RE'))
    return 2 * f[rungs[1]] - f[rungs[0]]
cells = [(2.864, 0.03582, 0.5), (55.24, 0.03582, 0.5), (55.24, 0.5, 0.3), (10.0, 0.5, 0.3), (150.0, 0.03582, 0.5)]
for K, kap, p in cells:
    th = source(K); ze = source(K, z0=Z0, Ni=0.0)
    tau = lambda n: edges_tau(n, Z0, Z1)
    geo = lambda n: edges_geo(n)
    rt = coef(ze, kap, p, tau, (64, 128)) / coef(th, kap, p, tau, (64, 128))
    rg = coef(ze, kap, p, geo, (128, 256)) / coef(th, kap, p, geo, (128, 256))
    print(f"K={K:7.3f} kappa={kap:.5f} p={p}: fixed-duration {rt:+.3f}   geometric {rg:+.3f}   [{time.time()-t0:.0f}s]")
