"""Exact checks of the speed and rest statements at L = 32 (and the dyadic family
L = 8, 16), in Z[zeta_L].  X_j = (2 c_j)^2 = 4 x_j.  With p = x1x2x3,
|v|^2 = (e2 - 3p)/(1 - p), v_a^2 = (1 - x_a) x_b x_c / (1 - p).
Times 64:  64(e2 - 3p) = 4(X1X2+X1X3+X2X3) - 3 X1X2X3,  64(1-p) = 64 - X1X2X3,
           64 (1-x_a) x_b x_c = (4 - X_a) X_b X_c."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from census_exact import census
from fractions import Fraction as F

for L in [int(a) for a in sys.argv[1:]] or [32]:
    counts, NM, modes, R = census(L, want_modes=True)
    tc = [R.two_cos(n) for n in range(L)]
    X = [R.mul(t, t) for t in tc]
    C = R.const
    def add(*a): return tuple(sum(t) for t in zip(*a))
    def sc(k, a): return tuple(k * t for t in a)
    def sub(a, b): return tuple(x - y for x, y in zip(a, b))
    viol = {}
    rest = 0; rest_not4 = 0
    p4_speeds = set(); p4_offaxis = 0
    for (n1, n2, n3), N in modes.items():
        X1, X2, X3 = X[n1], X[n2], X[n3]
        P = R.mul(R.mul(X1, X2), X3)
        den = sub(C(64), P)                         # 64(1-p)
        if den == C(0):                             # corners: periods 1, 2
            assert N in (1, 2); continue
        num = sub(sc(4, add(R.mul(X1, X2), R.mul(X1, X3), R.mul(X2, X3))), sc(3, P))
        comps = [R.mul(sub(C(4), Xa), R.mul(Xb, Xc)) for Xa, Xb, Xc in ((X1, X2, X3), (X2, X1, X3), (X3, X1, X2))]
        if all(c == C(0) for c in comps):
            rest += 1; rest_not4 += (N != 4)
        def eq(a, r):  # a / den == r (r Fraction)
            return sc(r.denominator, a) == sc(r.numerator, den)
        if N in (8, 16, 32):
            ok = eq(num, F(1)) and sorted(eq(c, F(1)) for c in comps) == [False, False, True] \
                 and sum(c == C(0) for c in comps) == 2
        elif N in (3, 6):
            ok = eq(num, F(2, 3)) and sum(c == C(0) for c in comps) == 1 and sum(eq(c, F(1, 3)) for c in comps) == 2
        elif N == 4:
            nz = [c for c in comps if c != C(0)]
            ok = len(nz) <= 1 and P == C(0)
            p4_offaxis += (len(nz) > 1)
            p4_speeds.add(nz[0] if nz else C(0))   # den = 64 here, so v^2 = comp/64
        else:
            ok = True
        if not ok:
            viol[N] = viol.get(N, 0) + 1
    # speeds at period 4 as numbers
    import cmath, math
    z = cmath.exp(2j * math.pi / L)
    vals = sorted(set(round(math.sqrt(abs(sum(a * z**i for i, a in enumerate(s)).real) / 64), 12) for s in p4_speeds))
    print(f"L={L}: violations by period {viol or 'none'}; at rest (v = 0, sin w != 0): {rest}, of which not period 4: {rest_not4}")
    print(f"   period 4: velocity along one axis at every mode (off-axis count {p4_offaxis}); "
          f"{len(p4_speeds)} distinct exact speeds, min {vals[0]}, max {vals[-1]}, includes 1: {1.0 in vals}")
    print(f"   12L-16 = {12*L-16}")
