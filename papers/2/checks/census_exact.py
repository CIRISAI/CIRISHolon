"""Exact census of returning modes of U(k) = A B C B A, cos(omega) = c1 c2 c3,
at the momenta k_j = 2 pi n_j / L, n_j = 0..L-1.

Arithmetic: integer polynomials modulo the cyclotomic polynomial Phi_L, i.e. exact
arithmetic in Z[zeta_L]. With zeta = zeta_L, 2 cos(2 pi n / L) = zeta^n + zeta^-n.
Y = (2c1)(2c2)(2c3) = 8 s, so y = 2s = Y/4.

Period N (least N >= 1 with U^N = 1) is the least N with 2cos(N omega) = 2, and
2cos(N omega) = C_N(y), C_0 = 2, C_1 = y, C_{n+1} = y C_n - C_{n-1}.
With C_n = D_n / 4^n: D_0 = 2, D_1 = Y, D_{n+1} = Y D_n - 16 D_{n-1};
C_N = 2 iff D_N = 2 * 4^N.  (For sin omega = 0, U = +-1 and the same test holds.)

Bound on N: s lies in Q(zeta_L), of degree phi(L); 2cos(2 pi a/N) (gcd(a,N)=1) has
degree phi(N)/2 for N >= 3 (Lehmer).  So a period N >= 3 needs phi(N)/2 <= phi(L),
and phi(N) >= sqrt(N/2) bounds the search.  (s is real, so phi(N)/2 <= phi(L)/2 in
fact; the weaker bound is used so the check leans on less.)

Usage: python3 -P census_exact.py L [L ...]
"""
import sys
from math import gcd
from functools import lru_cache
import sympy


def phi(n):
    return sympy.totient(n)


def cyclo(L):
    x = sympy.symbols('x')
    c = sympy.Poly(sympy.cyclotomic_poly(L, x), x).all_coeffs()[::-1]  # low to high
    return [int(t) for t in c]


class Ring:
    def __init__(self, L):
        self.L = L
        self.P = cyclo(L)
        self.d = len(self.P) - 1

    def red(self, a):
        a = list(a)
        d, P = self.d, self.P
        for i in range(len(a) - 1, d - 1, -1):
            t = a[i]
            if t:
                # x^i = x^(i-d) * x^d, x^d = -(P[0] + ... + P[d-1] x^(d-1))
                for j in range(d):
                    a[i - d + j] -= t * P[j]
                a[i] = 0
        a = a[:d] + [0] * max(0, d - len(a))
        return tuple(a[:d])

    def mul(self, a, b):
        out = [0] * (len(a) + len(b) - 1)
        for i, ai in enumerate(a):
            if ai:
                for j, bj in enumerate(b):
                    if bj:
                        out[i + j] += ai * bj
        return self.red(out)

    def const(self, c):
        return self.red([c])

    def two_cos(self, n):
        n %= self.L
        a = [0] * (self.L + 1)
        a[n] += 1
        a[(-n) % self.L] += 1
        return self.red(a)


def nmax_for(L):
    f = phi(L)
    best = 6
    for N in range(1, 8 * f * f + 8):  # phi(N) >= sqrt(N/2), so phi(N) <= 2f forces N <= 8 f^2
        if phi(N) <= 2 * f:
            best = max(best, N)
    return best


def census(L, want_modes=False):
    R = Ring(L)
    NM = nmax_for(L)
    tc = [R.two_cos(n) for n in range(L)]

    @lru_cache(maxsize=None)
    def period_of(key):
        n1, n2, n3 = key
        Y = R.mul(R.mul(tc[n1], tc[n2]), tc[n3])
        Dm, D = R.const(2), Y
        for N in range(1, NM + 1):
            if D == R.const(2 * 4 ** N):
                return N
            Dm, D = D, tuple(a - 16 * b for a, b in zip(R.mul(Y, D), Dm))
        return 0

    counts = {}
    modes = {}
    for n1 in range(L):
        for n2 in range(L):
            for n3 in range(L):
                key = tuple(sorted((min(n1, L - n1) % L, min(n2, L - n2) % L, min(n3, L - n3) % L)))
                N = period_of(key)
                counts[N] = counts.get(N, 0) + 1
                if want_modes:
                    modes[(n1, n2, n3)] = N
    return counts, NM, (modes if want_modes else None), R


if __name__ == '__main__':
    for arg in sys.argv[1:]:
        L = int(arg)
        counts, NM, _, _ = census(L)
        items = sorted((k, v) for k, v in counts.items() if k)
        print(f"L={L}: phi(L)={phi(L)}, N searched up to {NM}; never: {counts.get(0, 0)}; "
              + ", ".join(f"{k}: {v}" for k, v in items)
              + f"; total {sum(counts.values())}")
