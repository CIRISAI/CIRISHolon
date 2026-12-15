#!/usr/bin/env python3
"""Paper 1, Section on the offset walk: a search for sup |v|^2 at fixed offset d.

The clock of the family is cos w = cos k1 cos k2 cos k3 - sin k1 sin k3 sin(2 d k2), and v = grad_k w.
Proposition p:cone gives the lower bound 1 + max_m |sin(2 pi d m)|. This script maximises |v|^2 over k by
random starts and hill climbing (a computation, not a proof) and prints the largest value found beside
that bound. Standard library only; seeded; run: python3 check_sup_speed.py
"""
import math, random

def v2(k1, k2, k3, d):
    c1, s1, c2, s2, c3, s3 = math.cos(k1), math.sin(k1), math.cos(k2), math.sin(k2), math.cos(k3), math.sin(k3)
    S, C = math.sin(2 * d * k2), math.cos(2 * d * k2)
    f = c1 * c2 * c3 - s1 * s3 * S
    g1 = -s1 * c2 * c3 - c1 * s3 * S
    g2 = -c1 * s2 * c3 - s1 * s3 * 2 * d * C
    g3 = -c1 * c2 * s3 - s1 * c3 * S
    den = 1 - f * f
    return (g1 * g1 + g2 * g2 + g3 * g3) / den if den > 1e-12 else 0.0

def climb(k, d, steps):
    best, step = v2(*k, d), 0.3
    for _ in range(steps):
        c = [x + random.gauss(0, step) for x in k]
        val = v2(*c, d)
        if val > best:
            best, k = val, c
        else:
            step = max(step * 0.999, 1e-7)
    return best, k

if __name__ == "__main__":
    random.seed(11)
    for d in (0.05, 0.2, 0.25, 0.3, 0.4):
        bound = 1 + max(abs(math.sin(2 * math.pi * d * m)) for m in range(1, 41))
        top = (0.0, None)
        for _ in range(400):
            k = [random.uniform(-math.pi, math.pi), random.uniform(-6 * math.pi, 6 * math.pi),
                 random.uniform(-math.pi, math.pi)]
            b, kk = climb(k, d, 1500)
            if b > top[0]:
                top = (b, kk)
        b, kk = climb(top[1], d, 20000)
        print(f"d = {d}: bound of the proposition {bound:.6f}; largest |v|^2 found {b:.6f} "
              f"at k = ({kk[0]:.4f}, {kk[1]:.4f}, {kk[2]:.4f}); above the bound: {b > bound + 1e-6}")
