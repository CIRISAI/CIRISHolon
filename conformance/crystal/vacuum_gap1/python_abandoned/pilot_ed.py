# PILOT (declared; outside the reserve): exact diagonalisation at x = 0.5, box law on sizes, timing, leave-one-out
import sys; from vg1 import *
for mu in (0.0, -0.25):
    print(f"x=0.5 mu={mu}")
    r = meson(0.5, mu, (14,16,18,20,22), fit_last=3)
    print(f"  fit on last three (18,20,22): M = {r['M']:.5f}  c = {r['c']:.3f}  leave-one-out error {r['loo']:.5f}  total time {r['time']:.0f}s")
    for sz in ((14,16,18),(16,18,20)):
        M,c=fit_box(sz,r['ms'][r['sizes'].index(sz[0]):r['sizes'].index(sz[0])+3]); print(f"  fit on {sz}: M={M:.5f}")
