import sys; from vg1 import *
# banked points only: x = 4, 9, 16 at mu = 0 (the gate), all sizes to 22, to see what the box law needs
for x in (4.0, 9.0, 16.0):
    print("x =", x)
    ms = {}
    for N in (10,12,14,16,18,20,22):
        t=time.time(); ms[N], r = box_gap(N, x, 0.0); print(f"  N={N} {ms[N]:.6f} ({time.time()-t:.1f}s resid {r:.1e})", flush=True)
    for sz in ((16,18,20),(18,20,22),(14,16,18),(12,14,16),(16,18,20,22),(20,22)):
        if len(sz)==2: continue
        M,c=fit_box(sz,[ms[n] for n in sz]); print("   sizes",sz,"M=%.5f c=%.3f loo=%.5f"%(M,c,loo_error(sz,[ms[n] for n in sz])))
