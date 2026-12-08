"""Recompute FIRST-HEAT-1's FH2 cells from the stake's stated inputs with the Python port of the walk:
A = 2 f(128) - f(64), f(n_M) = n_M (Tr_ER - Tr_RE) (absolute net, decays = 1), A_phys = A/2, on edges_tau(n_M, z_s, Z1).
Record (FIRST_HEAT1_RESULTS.md): a=1: A_late -1.899e-5, A_th +1.153e-3, R_A -0.0165, R_0 +0.1805;
                                  a=3.53: A_late -1.445e-3, A_th +2.784e-3, R_A -0.519, R_0 +0.6534.
Also the unread yield ratio R_0 = Tr0(late)/Tr0(thermal) by trapezoid of g exp(-(wc_end - wc)) from i_s."""
import sys, os, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toywalk import *
t0 = time.time()
K, p = 2.864, 0.5
def A_phys(s, kap, zs):
    f = {}
    for nm in (64, 128):
        e = edges_tau(nm, zs, Z1)
        om, sv, h = tick_data(s, e)
        er = walk_ticks(om, sv, h, p, kap, 'ER'); re = walk_ticks(om, sv, h, p, kap, 'RE')
        f[nm] = nm * (er - re)
    return 0.5 * (2 * f[128] - f[64]), abs(f[128] - f[64]) / abs(2 * f[128] - f[64])
def tr0(s):
    i = s['i_s']; z = s['z'][i:]; g = s['g'][i:]; wc = s['wc'][i:]
    fz = g * np.exp(-(wc[-1] - wc))
    return np.sum(0.5 * (fz[1:] + fz[:-1]) * np.diff(z))
sth = source(K)
for (a, kap, z0) in ((1.0, 0.03582, 3.910), (3.53, 0.10460, 1.339)):
    sl = source(K, z0=z0, Ni=0.0)
    zs = sl['z'][sl['i_s']]
    Al, el = A_phys(sl, kap, zs)
    Ath, eth = A_phys(sth, kap, Z0)
    R0 = tr0(sl) / tr0(sth)
    print(f"a={a}: z_s={zs:.5f} A_late={Al:.4e} (rich err {el:.1e}) A_th={Ath:.4e} (err {eth:.1e}) R_A={Al/Ath:.4f} R_0={R0:.4f}  [{time.time()-t0:.0f}s]")
# zero start at the record's own first grid point, z0 = 0.01, against thermal
sl = source(K, z0=Z0, Ni=0.0)
for kap in (0.03582,):
    Al, _ = A_phys(sl, kap, Z0); Ath, _ = A_phys(sth, kap, Z0)
    print(f"z0=0.01, K={K}, kappa={kap}: A_zero={Al:.4e} A_th={Ath:.4e} ratio {Al/Ath:.3f}  [{time.time()-t0:.0f}s]")
