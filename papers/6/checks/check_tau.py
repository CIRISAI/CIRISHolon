"""(a) The fixed-duration ladder: n_M D at K=10, p=0.5, kappa=0.1581 (CONST_TAU_WALK: nD(128) = -9.84479e-2, a_tau = -9.83296e-2).
(b) Linearity in the injected abundance: A(N_i) = A_0 + N_i A_1 (second difference at rounding).
(c) Zero start: the decays summed with washout off vanish (Int g dz = 0), so only the variation of the per-frame kernel counts."""
import sys, os, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toywalk import *
t0 = time.time()
s = source(10.0); kap = 0.05 * 1000 ** (2 / 12); p = 0.5
f = {}
for nm in (32, 64, 128):
    e = edges_tau(nm, Z0, Z1)
    om, sv, h = tick_data(s, e)
    re = walk_ticks(om, sv, h, p, kap, 'RE'); er = walk_ticks(om, sv, h, p, kap, 'ER')
    nxt = np.append(h[1:], 0.0); sy = walk_ticks(om, sv, 0.5 * (h + nxt), p, kap, 'Sym')
    f[nm] = nm * (re - er) / sy
    print(f"n_M={nm}: n_M D = {f[nm]:.6e}")
print(f"Richardson a_tau = {2*f[128]-f[64]:.6e} (record -9.83296e-2)   [{time.time()-t0:.0f}s]")
# (b), (c) at K = 2.864, z0 = 1.339, kappa = 0.1046, n_M = 64
K = 2.864; kap = 0.10460
nets = []
for Ni in (0.0, 1.0, 2.0):
    sl = source(K, z0=1.339, Ni=Ni); zs = sl['z'][sl['i_s']]
    e = edges_tau(64, zs, Z1); om, sv, h = tick_data(sl, e)
    nets.append(walk_ticks(om, sv, h, p, kap, 'ER') - walk_ticks(om, sv, h, p, kap, 'RE'))
    if Ni == 0.0:
        z = sl['z'][sl['i_s']:]; g = sl['g'][sl['i_s']:]
        print(f"zero start: Int g dz = {np.sum(0.5*(g[1:]+g[:-1])*np.diff(z)):.3e}; Int |g| dz = {np.sum(0.5*(abs(g[1:])+abs(g[:-1]))*np.diff(z)):.3e}")
print(f"nets N_i=0,1,2: {nets}; second difference / |net(1)-net(0)| = {abs(nets[2]-2*nets[1]+nets[0])/abs(nets[1]-nets[0]):.1e}")
print(f"time {time.time()-t0:.0f}s")
