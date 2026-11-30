"""The S3 reader w0 (outside the reserve it is a pilot and a plant; inside it is staked, and is NOT run here).
w0_centre = d<E_c>/d alpha at alpha -> 0, E_c = two-link mean of <L_n + alpha> at n = N/2-1, N/2, by the odd part of
the difference at +-delta (delta = 0.02); w0_mean = the same for the mean over all N-1 links, which by the exact
identity E0''(alpha) = 2 (N-1) w0_mean must equal the second difference of the ground energy."""
import sys; from vg1 import *
def ground(N, x, mu, alpha):
    H, st = build(N, x, mu, alpha, 0)
    if H.shape[0] <= 400: w, v = np.linalg.eigh(H.toarray()); w0, v0 = w[0], v[:, 0]
    else:
        w, v = eigsh(H, k=1, which="SA", tol=1e-12, maxiter=50000, v0=np.ones(H.shape[0])/np.sqrt(H.shape[0])); w0, v0 = w[0], v[:, 0]
    bits = ((st[:, None] >> np.arange(N)[None, :]) & 1).astype(float); sz = 2*bits-1
    stag = np.where(np.arange(N) % 2 == 0, 1.0, -1.0)
    L = np.cumsum(0.5*(sz+stag), axis=1)[:, :-1]
    Lbar = (v0**2) @ L
    return w0, Lbar + alpha
def w0(N, x, mu, delta=0.02):
    ep, Ep = ground(N, x, mu, +delta); em, Em = ground(N, x, mu, -delta); e0, E0 = ground(N, x, mu, 0.0)
    c = N//2 - 1
    cen = lambda E: 0.5*(E[c]+E[c+1])
    return (cen(Ep)-cen(Em))/(2*delta), (Ep.mean()-Em.mean())/(2*delta), (ep+em-2*e0)/delta**2/(2*(N-1)) + 0.0
if __name__ == "__main__":
    # identity: the mean-field slope equals E0''/(2(N-1)); the energy from build() contains the constant (N-1)alpha^2 already
    for (N, x, mu) in ((10, 0.7, 0.0), (12, 49.0, -0.25)):
        a, b, c = w0(N, x, mu); print(f"identity N={N} x={x} mu={mu}: w0_mean (field) {b:.8f} vs E0''/(2(N-1)) {c:.8f}: diff {abs(b-c):.1e}")
    for x in (1.0, 0.5):
        for N in (14, 16, 18):
            r = {mu: w0(N, x, mu)[0] for mu in (0.0, -0.25, 40.0)}
            print(f"x={x} N={N}: w0_centre at mu=0 {r[0.0]:.4f}, at mu=-1/4 {r[-0.25]:.4f} (ratio {r[-0.25]/r[0.0]:.3f}), at mu=+40 (heavy, no screening) {r[40.0]:.4f} (ratio {r[40.0]/r[0.0]:.2f})", flush=True)
