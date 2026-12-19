"""Theorem (one frame apart) and its corollaries on the record's walk:
 (1) exactly geometric ladder: Tr_RE(kappa) == Tr_ER(q kappa) to rounding;
 (2) exactly constant widths: Tr_RE == Tr_ER to rounding;
 (3) the record's edges_geo ladder: c = lim n D reproduces FRAME_COEFF table 1 (K=10, p=0.5, kappa=0.1581: 0.315481)
     and the identity c = d ln Tr_sym / d ln kappa (CONST_TAU_WALK S1).
"""
import sys, os, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toywalk import *
t0 = time.time()
K, p = 10.0, 0.5
kap = 0.05 * 1000 ** (2 / 12)
s = source(K)
# (1) exactly geometric ladder
for N in (2000, 4000):
    e = geomspace(Z0, Z1, N + 1)
    q = e[2] / e[1]
    om, sv, h = tick_data(s, e)
    re = walk_ticks(om, sv, h, p, kap, 'RE')
    er_q = walk_ticks(om, sv, h, p, kap * q, 'ER')
    er = walk_ticks(om, sv, h, p, kap, 'ER')
    print(f"geometric N={N}: Tr_RE(k)={re:.15e} Tr_ER(qk)={er_q:.15e} rel diff {abs(re-er_q)/abs(re):.2e};  Tr_RE-Tr_ER rel {abs(re-er)/abs(re):.2e}")
    # check widths geometric
    print("   max |h_{k+1}/h_k - q|/q =", np.max(np.abs(h[1:]/h[:-1]-q))/q)
# (2) exactly constant widths
e = np.linspace(Z0, Z1, 20001)
om, sv, h = tick_data(s, e)
re = walk_ticks(om, sv, h, p, kap, 'RE'); er = walk_ticks(om, sv, h, p, kap, 'ER')
print(f"constant widths: Tr_RE={re:.15e} Tr_ER={er:.15e} rel diff {abs(re-er)/abs(re):.2e}")
# (3) record ladder
f = {}
for n in (128, 256, 512):
    e = edges_geo(n)
    re = walk(s, p, kap, e, 'RE'); er = walk(s, p, kap, e, 'ER'); sy = walk(s, p, kap, e, 'Sym')
    f[n] = n * (re - er) / sy
    # exact-shift prediction on the same ladder: Tr_RE(k) vs Tr_ER(e^{1/n} k)
    erq = walk(s, p, kap * np.exp(1 / n), e, 'ER')
    print(f"edges_geo n={n}: nD={f[n]:.8f}; |Tr_RE(k)-Tr_ER(e^(1/n)k)|/Tr_RE = {abs(re-erq)/re:.2e} (ends not geometric)")
R = 2 * f[512] - f[256]
print(f"Richardson c = {R:.6f}  (FRAME_COEFF table 1: 0.315481)")
e = edges_geo(512)
G = {}
for ss in (0.04, 0.02):
    G[ss] = (np.log(walk(s, p, kap * np.exp(ss), e, 'Sym')) - np.log(walk(s, p, kap * np.exp(-ss), e, 'Sym'))) / (2 * ss)
print(f"G(0.04)={G[0.04]:.6f} G(0.02)={G[0.02]:.6f}  |c - G(0.02)| = {abs(R-G[0.02]):.1e} (record bound 5e-4, worst 5.3e-5)")
print(f"time {time.time()-t0:.1f}s")
