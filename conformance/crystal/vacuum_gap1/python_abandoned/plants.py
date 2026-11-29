#!/usr/bin/env python3
"""VACUUM-GAP-1 plants P1, P2, P3 at x = 49 (outside the reserve), from plant_runs/*.json (chi = 32).
Sizes: the plant sizes (98, 120, 140) are k = 14, 17, 20 in N = k sqrt(x); (120, 140, 196) is reported where N = 196 exists.
Paper values from the continuum formula M/g = 1/sqrt(pi) + e^gamma m + 0.1907 m^2 at m = m_h + mu/(2 sqrt x), m_h = 1/(8 sqrt x)."""
import os, sys, json, glob
import numpy as np
from math import sqrt, pi, exp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vg1 import fit_box, loo_error, free_gap_exact
here = os.path.dirname(os.path.abspath(__file__)); X = 49.0
eg = exp(0.5772156649015329); f = lambda m: 1 / sqrt(pi) + eg * m + 0.1907 * m * m
mh = 1 / (8 * sqrt(X)); MU = {"m": -0.25, "z": 0.0, "p": 0.25}
paper = {k: f(mh + v / (2 * sqrt(X))) for k, v in MU.items()}
print(f"paper values at x=49 (formula): mu=-1/4 {paper['m']:.6f}  mu=0 {paper['z']:.6f}  mu=+1/4 {paper['p']:.6f}")
print(f"  P2 expected M(0) - M(-1/4) = {paper['z']-paper['m']:.6f}; P1 expected M(+1/4) - M(-1/4) = {paper['p']-paper['m']:.6f} (about twice e^gamma m_h = {2*eg*mh:.6f})")
def get(mu, N, c=1):
    fn = glob.glob(f"{here}/plant_runs/x49_N{N}_chi32_mu{mu:+g}_c{c}.json"); return json.load(open(fn[0]))["m"] if fn else None
def series(mu, sizes, c=1):
    v = [get(mu, N, c) for N in sizes]; return None if any(t is None for t in v) else v
out = {}
for sizes in ((98, 120, 140), (120, 140, 196)):
    print(f"\nsizes {sizes}:")
    M = {}
    for k, mu in MU.items():
        v = series(mu, sizes)
        if v is None: print(f"  mu={mu:+.2f}: not all sizes computed"); continue
        m, c = fit_box(sizes, v); M[k] = m
        print(f"  mu={mu:+.2f}: gaps {['%.5f' % t for t in v]}  M_inf = {m:.5f}  c = {c:.1f}  leave-one-out {loo_error(sizes, v):.5f}  (formula {paper[k]:.5f}, {100*(m/paper[k]-1):+.2f} %)")
    if len(M) == 3:
        d2 = M["z"] - M["m"]; d1 = M["p"] - M["m"]; t2, t1 = 0.004, 0.008
        e2 = paper["z"] - paper["m"]; e1 = paper["p"] - paper["m"]
        print(f"  P2: M(0) - M(-1/4) = {d2:.5f} against {e2:.5f}, |diff| = {abs(d2-e2):.5f}, tolerance {t2}: {'FIRES' if abs(d2-e2) <= t2 else 'SILENT'};"
              f"  M(-1/4) = {M['m']:.5f} within 1.5 % of 1/sqrt(pi) = {1/sqrt(pi):.5f}: {'yes' if abs(M['m']*sqrt(pi)-1) <= 0.015 else 'NO'}")
        print(f"  P1: M(+1/4) - M(-1/4) = {d1:.5f} against {e1:.5f} (twice the first-order amount), |diff| = {abs(d1-e1):.5f}, tolerance {t1}; and M(+1/4) = {M['p']:.5f} >= M(0) + 0.02 = {M['z']+0.02:.5f}: "
              f"{'FIRES' if abs(d1-e1) <= t1 and M['p'] >= M['z'] + 0.02 else 'SILENT'}")
        out[sizes] = M
print("\nP3: the Coulomb-off chain, x = 49, mu = 4 (M/g = mu/sqrt(x) = 4/7 in the continuum, exactly):")
for sizes in ((98, 120, 140), (120, 140, 196)):
    v = series(4.0, sizes, c=0)
    ex = [free_gap_exact(N, X, 4.0) / (2 * sqrt(X)) for N in sizes]
    if v is None: print(f"  sizes {sizes}: not all computed"); continue
    m, c = fit_box(sizes, v); me, _ = fit_box(sizes, ex)
    print(f"  sizes {sizes}: DMRG gaps {['%.6f' % t for t in v]} vs exact finite-N {['%.6f' % t for t in ex]} (max diff {max(abs(a-b) for a,b in zip(v,ex)):.1e})")
    print(f"     DMRG extrapolation {m:.5f} (loo {loo_error(sizes, v):.5f}), exact-gap extrapolation {me:.5f}, closed form {4/7:.5f}: error {abs(m-4/7):.1e} = {100*abs(m/(4/7)-1):.3f} %, tolerance 0.3 %: {'FIRES' if abs(m/(4/7)-1) <= 0.003 else 'SILENT'}")
