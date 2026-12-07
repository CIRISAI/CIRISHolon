"""Exact check of the conjecture: every mode whose period is not in {1,2,3,4,6}
lies on an axis line (two of its cosines are +-1).  Even L only (odd L is Theorem 2(a))."""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from census_exact import census
from math import cos, pi
lo, hi = int(sys.argv[1]), int(sys.argv[2])
for L in range(lo, hi + 1, 2):
    t = time.time()
    counts, NM, modes, R = census(L, want_modes=True)
    bad = 0; checked = 0
    for (n1, n2, n3), N in modes.items():
        if N and N not in (1, 2, 3, 4, 6):
            checked += 1
            unit = sum(1 for n in (n1, n2, n3) if (2 * n) % L == 0)   # cos = +-1 iff 2n = 0 mod L
            bad += unit < 2
    print(f"L={L}: modes of other periods {checked}, off the axis lines {bad}  ({time.time()-t:.1f}s)", flush=True)
