"""Arithmetic checks for the note (seconds, single-threaded). Not a campaign instrument."""
import itertools, cmath
import numpy as np
# 1. Democratic matrix: (G/3) w^{l(a-b)} is rank one with spectrum (G,0,0); eigenvector = class l.
w = cmath.exp(2j*cmath.pi/3)
for l in range(3):
    M = np.array([[w**(l*(a-b))/3 for b in range(3)] for a in range(3)])
    ev = np.sort(np.linalg.eigvalsh(M))
    print("l=%d eigenvalues" % l, np.round(ev, 12), "rank", np.linalg.matrix_rank(M))
# 2. K-OBS: subgroups of Z_3^3, rho-invariant ones.
pts = list(itertools.product(range(3), repeat=3))
def span(gens):
    S = {(0,0,0)}
    for _ in range(3):
        S |= {tuple((s[i]+k*g[i]) % 3 for i in range(3)) for s in S for g in gens for k in range(3)}
    return frozenset(S)
subs = {span(list(g)) for r in range(4) for g in itertools.combinations(pts, r)}
rho = lambda n: (n[2], n[0], n[1])
by = {}
for H in subs: by.setdefault(len(H), []).append(H)
print("subgroups by order", {k: len(v) for k, v in sorted(by.items())})
inv = [H for H in subs if all(rho(n) in H for n in H)]
print("rho-invariant orders", sorted(len(H) for H in inv))
diag = (1,1,1)
o9 = by[9]
miss = [H for H in o9 if diag not in H]
print("order 9 missing diagonal", len(miss), "of which invariant", sum(all(rho(n) in H for n in H) for H in miss))
# 3. Masses and washout
yU, v = 0.601, 174.0
mD_K = yU*v; mD_E = 205.050206; K_E = 2.86470
print("m_D rank one", mD_K, " coupling E", mD_E/v)
print("K at rank one (K ~ m_D^2 at fixed M)", K_E*(mD_K/mD_E)**2, "with 104.6:", K_E*(104.6/mD_E)**2)
M1 = 1.8767e16
print("m~ at rank one, meV", mD_K**2/M1*1e12)
# 4. margins and factors
print("AS1(iii) margin", 1-3.248e-13/3.543e-13)
for L in (6, 12): f = 1/(2*L); print("L", L, "f", f, "1/(1-3f)", 1/(1-3*f))
print("bar eps", 0.0129**0.5, "top", 174.79/172.57-1)
# 5. Referee pass: phases for integer and half-integer plane offsets; K with the engine's m1/m*.
import cmath as cm
ok=True
for twos in range(0, 12):           # sigma = twos/2
    sig = twos/2; l = twos % 3      # l = 2 sigma mod 3
    for a in range(3):
        for b in range(3):
            lhs = cm.exp(1j*(b-a)*(2*cm.pi/3)*sig)
            rhs = w**(l*(a-b)) * ((-1)**(a-b) if twos % 2 else 1)
            ok &= abs(lhs-rhs) < 1e-12
print("copy-basis phase rule (integer and half-integer sigma):", ok)
print("K with 2.86423:", 2.86423*(104.574/205.050206)**2, " gamma_1*h:", 0.1194707*2/512, " envelope L=12:", 0.125*(1-0.125), 0.125)
print("like-for-like factor:", 2.2404/0.58247)
