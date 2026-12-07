"""Floating-point cross-checks (independent of the exact code and of the Rust run).
Builds U = A B C B A and the three-frame product P = F(3,1,2) F(2,3,1) F(1,2,3)
as 2x2 complex matrices at k = 2 pi n / 32; F(a,b,c) = e^{-i k_a s_a/2} e^{-i k_b s_b/2}
e^{-i k_c s_c} e^{-i k_b s_b/2} e^{-i k_a s_a/2}.  Period: least N <= 128 with
|e^{i N w} - 1| < tol, two tolerances.  Speeds: central differences, step 1e-6
(for P divided by three)."""
import os
os.environ["OMP_NUM_THREADS"] = "1"; os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np
L = 32
s = [np.array([[0, 1], [1, 0]], complex), np.array([[0, -1j], [1j, 0]]), np.array([[1, 0], [0, -1]], complex)]
I2 = np.eye(2)
def ex(a, th):  # exp(-i th sigma_a), th array -> (...,2,2)
    th = np.asarray(th)[..., None, None]
    return np.cos(th) * I2 - 1j * np.sin(th) * s[a]
def F(k, o):
    a, b, c = o
    A, B, C = ex(a, k[a] / 2), ex(b, k[b] / 2), ex(c, k[c])
    return A @ B @ C @ B @ A
def U(k): return F(k, (0, 1, 2))
def P(k): return F(k, (2, 0, 1)) @ F(k, (1, 2, 0)) @ F(k, (0, 1, 2))
n = np.arange(L)
K = np.array(np.meshgrid(n, n, n, indexing='ij')).reshape(3, -1) * 2 * np.pi / L
def omega(M):
    h = 0.5 * np.trace(M, axis1=-2, axis2=-1)
    V = np.array([(0.5j * np.trace(M @ s[a], axis1=-2, axis2=-1)).real for a in range(3)])
    return np.arctan2(np.sqrt((V**2).sum(0)), h.real), h   # atan2: accurate near 0 and pi
def period(w, tol):
    out = np.zeros(w.shape, int)
    for N in range(128, 0, -1):
        hit = np.abs(np.exp(1j * N * w) - 1) < tol
        out[hit] = N
    return out
def speeds(func, div):
    v = []
    for a in range(3):
        kp, km = K.copy(), K.copy(); kp[a] += 1e-6; km[a] -= 1e-6
        v.append((omega(func(kp))[0] - omega(func(km))[0]) / 2e-6 / div)
    return np.array(v)
for name, func, div in (("frame U", U, 1), ("three-frame product P", P, 3)):
    w, h = omega(func(K))
    print(f"== {name}: max |Im tr/2| = {np.abs(h.imag).max():.1e}")
    if name == "frame U":
        c = np.cos(K)
        print(f"   max |tr U/2 - c1c2c3| = {np.abs(h.real - c.prod(0)).max():.1e}")
    p1, p2 = period(w, 1e-10), period(w, 1e-13)
    print(f"   two tolerances agree: {np.array_equal(p1, p2)}")
    vals, cnt = np.unique(p1, return_counts=True)
    print("   counts:", ", ".join(f"{('never' if v == 0 else v)}: {c}" for v, c in zip(vals, cnt)))
    v = speeds(func, div); sp = np.sqrt((v**2).sum(0))
    cone = np.sin(w) < 1e-3
    for N in vals:
        m = (p1 == N) & ~cone
        if m.any():
            print(f"   period {N if N else 'never'}: |v| {sp[m].min():.6f}..{sp[m].max():.6f}, max|v_a| {np.abs(v[:, m]).max():.6f}, at rest {(sp[m] < 1e-9).sum()}")
    ret = (p1 > 0) & ~cone
    print(f"   slowest returning speed {sp[ret].min():.6f}; modes at rest overall {((sp < 1e-9) & ~cone).sum()}")
    if name == "frame U":
        c, sn = np.cos(K), np.sin(K)
        closed = np.array([sn[a] * c[(a+1) % 3] * c[(a+2) % 3] for a in range(3)]) / np.where(cone, 1, np.sin(w))
        print(f"   central difference vs closed form, sin w > 1e-3: {np.abs(closed - v)[:, ~cone].max():.1e}")
