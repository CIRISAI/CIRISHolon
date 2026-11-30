#!/usr/bin/env python3
"""VACUUM-GAP-1 instrument: the vector-meson mass of the lattice Schwinger chain by exact
diagonalisation in the charge-zero sector, extrapolated with the open-box law.

W = x sum_n (s+_n s-_{n+1} + h.c.) + (mu/2) sum_n (-1)^n sz_n + c * sum_{n<N-1} (L_n + alpha)^2
L_n = sum_{k<=n} q_k, q_k = (sz_k + (-1)^k)/2, mu = 2 (m/g) sqrt(x); c = 1 (Coulomb on) or 0 (plant P3).
Same operator as conformance/crystal/kink0/kink0.py (cross-checked at small N by `identity`),
with a vectorised builder so that N = 20, 22 are reachable.  M/g = (E1 - E0) / (2 sqrt(x)).

The campaign's fixed procedure is `meson(x, mu, sizes)`: lowest excitation of the Q=0 sector at each
size, then gap(N) = M + c/N^2 by least squares on the LAST THREE sizes, with a leave-one-out error
estimate (see VACUUM_GAP1_PREREG_DRAFT.md).
"""
import os, sys, itertools, time
for _v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"): os.environ.setdefault(_v, "1")
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import eigsh

def states(N, nup):
    out = np.empty(0, dtype=np.int64)
    masks = []
    for ups in itertools.combinations(range(N), nup):
        m = 0
        for i in ups: m |= 1 << i
        masks.append(m)
    out = np.array(sorted(masks), dtype=np.int64)
    return out

def build(N, x, mu, alpha=0.0, Q=0, coulomb=1.0):
    st = states(N, N // 2 + Q)
    D = len(st)
    bits = ((st[:, None] >> np.arange(N)[None, :]) & 1).astype(np.float64)   # D x N
    sz = 2 * bits - 1.0
    stag = np.where(np.arange(N) % 2 == 0, 1.0, -1.0)
    q = 0.5 * (sz + stag[None, :])
    L = np.cumsum(q, axis=1)[:, :-1]
    diag = 0.5 * mu * (sz @ stag) + coulomb * np.sum((L + alpha) ** 2, axis=1)
    rows, cols = [], []
    for n in range(N - 1):
        b0 = (st >> n) & 1; b1 = (st >> (n + 1)) & 1
        sel = np.nonzero(b0 != b1)[0]
        t = st[sel] ^ ((1 << n) | (1 << (n + 1)))
        rows.append(np.searchsorted(st, t)); cols.append(sel)
    rows = np.concatenate(rows); cols = np.concatenate(cols)
    H = coo_matrix((np.full(len(rows), float(x)), (rows, cols)), shape=(D, D)).tocsr()
    H = H + coo_matrix((diag, (np.arange(D), np.arange(D))), shape=(D, D)).tocsr()
    return H, st

def lowest(N, x, mu, alpha=0.0, Q=0, k=3, coulomb=1.0):
    H, st = build(N, x, mu, alpha, Q, coulomb)
    if H.shape[0] <= 400:
        w, v = np.linalg.eigh(H.toarray()); w, v = w[:k], v[:, :k]
    else:
        start = np.ones(H.shape[0]) / np.sqrt(H.shape[0])
        w, v = eigsh(H, k=k, which="SA", tol=1e-12, maxiter=50000, v0=start)
        o = np.argsort(w); w, v = w[o], v[:, o]
    res = max(float(np.linalg.norm(H @ v[:, i] - w[i] * v[:, i])) for i in range(2))
    return w, v, st, res

def box_gap(N, x, mu, coulomb=1.0, alpha=0.0):
    w, v, st, res = lowest(N, x, mu, alpha, 0, 3, coulomb)
    return (w[1] - w[0]) / (2.0 * np.sqrt(x)), res

def fit_box(Ns, ms):
    """gap(N) = M + c/N^2 by least squares; returns M, c."""
    Ns = np.asarray(Ns, float); A = np.vstack([np.ones(len(Ns)), 1.0 / Ns ** 2]).T
    c, *_ = np.linalg.lstsq(A, np.asarray(ms, float), rcond=None)
    return float(c[0]), float(c[1])

def loo_error(Ns, ms):
    """Leave-one-out over the sizes used: refit without each size; the error is the largest
    |M_without_i - M_all|.  Needs at least three sizes."""
    M, _ = fit_box(Ns, ms); worst = 0.0
    for i in range(len(Ns)):
        keep = [j for j in range(len(Ns)) if j != i]
        Mi, _ = fit_box([Ns[j] for j in keep], [ms[j] for j in keep])
        worst = max(worst, abs(Mi - M))
    return worst

def meson(x, mu, sizes, coulomb=1.0, fit_last=3, verbose=True):
    ms, ts, res = [], [], 0.0
    for N in sizes:
        t0 = time.time(); m, r = box_gap(N, x, mu, coulomb); ms.append(m); ts.append(time.time() - t0); res = max(res, r)
        if verbose: print(f"  N={N:2d} x={x} mu={mu:+.4f} coulomb={coulomb}: gap/2sqrt(x) = {m:.6f}  ({ts[-1]:.1f}s, resid {r:.1e})", flush=True)
    Ns, mm = list(sizes)[-fit_last:], ms[-fit_last:]
    M, c = fit_box(Ns, mm); e = loo_error(Ns, mm)
    return dict(M=M, c=c, loo=e, ms=ms, sizes=list(sizes), time=sum(ts), resid=res)

def free_gap_exact(N, x, mu):
    """Coulomb off: the Q=0 lowest excitation of the free chain, from the single-particle matrix.
    h = x (hop) + mu * diag((-1)^n)  [(mu/2) sz = mu n_n - mu/2]; half filling; gap = e_{N/2} - e_{N/2-1}."""
    h = np.diag(np.full(N - 1, float(x)), 1) + np.diag(np.full(N - 1, float(x)), -1) + np.diag(mu * np.where(np.arange(N) % 2 == 0, 1.0, -1.0))
    e = np.linalg.eigvalsh(h)
    return e[N // 2] - e[N // 2 - 1]

def identity(N=8, x=0.7, alphas=(0.0, 0.3, -0.4)):
    """W(mu=-1/4) equals x K + sum (S_n + alpha + 1/4)^2 up to a constant in each charge sector (S_n = half the
    partial sum of sz), and W(mu=0) = that + (1/8) sum (-1)^n sz.  Checked as dense matrices."""
    out = []
    for Q in (-1, 0, 1):
        for al in alphas:
            st = states(N, N // 2 + Q)
            bits = ((st[:, None] >> np.arange(N)[None, :]) & 1).astype(float); sz = 2 * bits - 1
            S = 0.5 * np.cumsum(sz, axis=1)[:, :-1]
            stag = np.where(np.arange(N) % 2 == 0, 1.0, -1.0)
            ref_diag = np.sum((S + al + 0.25) ** 2, axis=1)
            for mu, extra in ((-0.25, 0.0), (0.0, 0.125)):
                H, _ = build(N, x, mu, al, Q)
                Hr, _ = build(N, x, 0.0, al, Q, coulomb=0.0)       # x K only
                R = Hr.toarray() + np.diag(ref_diag) + np.diag(extra * (sz @ stag))
                D = (H.toarray() - R)
                c = D[0, 0]
                out.append((Q, al, mu, float(np.max(np.abs(D - c * np.eye(len(st)))))))
    return out

if __name__ == "__main__":
    if sys.argv[1] == "identity":
        for N, x in ((8, 0.7), (10, 49.0)):
            r = identity(N, x)
            print(f"identity N={N} x={x}: worst residual over Q in -1,0,1, alpha in 0,0.3,-0.4, mu in (-1/4 vs no-offset form; 0 vs form + (1/8) stag sz): {max(t[3] for t in r):.2e}")
        # the sign: the wrong sign (+1/4) must NOT reduce to the no-offset form
        N, x = 8, 0.7; H, st = build(N, x, +0.25, 0.0, 0); Hr, _ = build(N, x, 0.0, 0.0, 0, coulomb=0.0)
        bits = ((st[:, None] >> np.arange(N)[None, :]) & 1).astype(float); sz = 2 * bits - 1
        S = 0.5 * np.cumsum(sz, axis=1)[:, :-1]; ref = np.sum((S + 0.25) ** 2, axis=1)
        D = np.asarray((H - Hr).diagonal()).ravel() - ref; print(f"wrong sign mu=+1/4: diagonal minus the no-offset form has spread {D.max()-D.min():.3f} (must be far from 0)")
        # cross-check against the repo's builder
        sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "kink0"))
        import kink0
        for Q in (-1, 0, 1):
            H1, _ = build(8, 0.8, 1.7, 0.4, Q); H2, _ = kink0.build(8, 0.8, 1.7 / (2 * np.sqrt(0.8)), 0.4, Q)
            e1 = np.linalg.eigvalsh(H1.toarray()); e2 = np.linalg.eigvalsh(H2.toarray())
            print(f"cross-check against kink0.build (spectra; the state orders differ), N=8 x=0.8 mu=1.7 alpha=0.4 Q={Q}: max |dE| = {np.abs(e1 - e2).max():.1e}")
