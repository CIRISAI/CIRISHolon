"""Exact census of the three-frame product P = F(3,1,2) F(2,3,1) F(1,2,3) at k = 2 pi n/32,
in Z[zeta_64] (zeta = e^{i pi/32}), as unit quaternions (e_a <-> -i sigma_a), each factor
scaled by 2 so all coefficients are integers.  Also the frame U itself as a control.
P's half-trace s_P is compared exactly with 1/2, -1/2 and cos(pi j/16), j = 0..31: by the
period theorem (P's entries lie in Q(zeta_32)) these are the only values a returning mode
can have.  int64 throughout, with a bound check."""
import os
os.environ["OMP_NUM_THREADS"] = "1"; os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np
from math import gcd
D = 32  # Z[x]/(x^32 + 1)
L = 32
def mono(e):
    e %= 2 * D; v = np.zeros(D, np.int64)
    if e < D: v[e] = 1
    else: v[e - D] = -1
    return v
def two_cos_pi(j):  # 2 cos(pi j / 32) = zeta^j + zeta^-j
    return mono(j) + mono(-j)
def pmul(a, b):  # batched negacyclic product, a, b: (M, D)
    full = np.zeros((a.shape[0], 2 * D), np.int64)
    for i in range(D):
        ai = a[:, i:i + 1]
        if ai.any():
            full[:, i:i + D] += ai * b
    return full[:, :D] - full[:, D:]
def qmul(p, q):  # Hamilton product of batched quaternions (4, M, D)
    a0, a1, a2, a3 = p; b0, b1, b2, b3 = q
    m = pmul
    return np.array([m(a0, b0) - m(a1, b1) - m(a2, b2) - m(a3, b3),
                     m(a0, b1) + m(a1, b0) + m(a2, b3) - m(a3, b2),
                     m(a0, b2) - m(a1, b3) + m(a2, b0) + m(a3, b1),
                     m(a0, b3) + m(a1, b2) - m(a2, b1) + m(a3, b0)])
n = np.arange(L)
NN = np.array(np.meshgrid(n, n, n, indexing='ij')).reshape(3, -1)
M = NN.shape[1]
def rot(axis, j):  # 2 * (cos t + sin t e_axis), t = pi j / 32 (j per mode)
    q = np.zeros((4, M, D), np.int64)
    q[0] = np.array([two_cos_pi(x) for x in j])
    q[axis + 1] = np.array([two_cos_pi(16 - x) for x in j])  # sin t = cos(pi/2 - t)
    return q
def frame(o):
    a, b, c = o
    A, B, C = rot(a, NN[a]), rot(b, NN[b]), rot(c, 2 * NN[c])   # half angle k/2 = pi n/32; k = pi 2n/32
    return qmul(A, qmul(B, qmul(C, qmul(B, A))))   # scale 2^5
def census(Q, scale):
    s = Q[0]   # scale * half-trace
    assert np.abs(Q).max() < 2**60
    period = np.zeros(M, int)
    half = scale // 2
    for val, N in ((half, 6), (-half, 3)):
        hit = (s == mono(0) * val).all(1); period[hit] = N
    for j in range(32):  # cos(pi j/16) = cos(2 pi j/32): omega = 2 pi j'/32, j' = min(j, 32-j)
        target = two_cos_pi(2 * j) * (scale // 2)
        hit = (s == target).all(1)
        jj = min(j, 32 - j)
        period[hit] = 32 // gcd(jj, 32) if jj else 1
    vals, cnt = np.unique(period, return_counts=True)
    return ", ".join(f"{'never' if v == 0 else v}: {c}" for v, c in zip(vals, cnt))
U = frame((0, 1, 2))
print("frame U (control):", census(U, 2**5))
Pq = qmul(frame((2, 0, 1)), qmul(frame((1, 2, 0)), U))
print("three-frame product P:", census(Pq, 2**15))
