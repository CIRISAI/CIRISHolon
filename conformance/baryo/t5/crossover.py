import numpy as np
from scipy.optimize import brentq
from lepto import *
GRID = np.geomspace(1e-4, 1e4, 61)
def fcurve(K, th, deps=0.0, plant=None, grid=GRID):
    t0 = trace_final(K, th, 0.0, deps=deps, plant=plant)[0]
    ti = trace_final(K, th, 1e7, deps=deps, plant=plant)[0] if plant != 'W-scaled' else trace_final(K, th, 1e9, deps=deps, plant=plant)[0]
    tr = np.array([trace_final(K, th, k, deps=deps, plant=plant)[0] for k in grid])
    return t0, ti, tr, (tr - t0) / (ti - t0)
def kappa_at(level, K, th, grid, f, deps=0.0, plant=None, t0=None, ti=None):
    i = np.where(f >= level)[0][0]
    g = lambda lk: (trace_final(K, th, np.exp(lk), deps=deps, plant=plant)[0] - t0)/(ti - t0) - level
    return float(np.exp(brentq(g, np.log(grid[i-1]), np.log(grid[i]), xtol=1e-6)))
def monotone_check(f, tol=1e-6):
    d = np.diff(f)
    return dict(min_step=float(d.min()), fmin=float(f.min()), fmax=float(f.max()),
                monotone=bool(d.min() >= -tol), in_range=bool(f.min() >= -0.01 and f.max() <= 1.01))
