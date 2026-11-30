# P3 on paper: the Coulomb-off chain at x=49, mu=4 (m/g = mu/(2 sqrt x) = 2/7). Bulk gap 2*mu in W, so M/g = mu/sqrt(x) = 4/7 exactly.
import sys; from vg1 import *
x, mu = 49.0, 4.0; sizes = (140, 196, 252)
g = [free_gap_exact(N, x, mu) / (2*np.sqrt(x)) for N in sizes]
print("closed-form N->infinity:", mu/np.sqrt(x))
for N, v in zip(sizes, g): print(f"  N={N}: exact finite-N gap/(2 sqrt x) = {v:.8f}")
M, c = fit_box(sizes, g); print(f"box-law extrapolation of the EXACT finite-N gaps: M = {M:.8f}  c = {c:.5f}  loo = {loo_error(sizes, g):.1e}  |M - 4/7| = {abs(M-mu/np.sqrt(x)):.1e}")
# small-N cross-check of the closed form against the interacting-code path with the Coulomb switch off
for N in (10, 12):
    a = box_gap(N, 3.0, 1.3, coulomb=0.0)[0]; b = free_gap_exact(N, 3.0, 1.3)/(2*np.sqrt(3.0)); print(f"N={N} x=3 mu=1.3: ED coulomb-off {a:.10f} vs single-particle {b:.10f} diff {abs(a-b):.1e}")
