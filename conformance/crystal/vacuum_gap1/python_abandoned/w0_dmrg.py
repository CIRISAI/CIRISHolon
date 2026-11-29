"""S3 reader on the MPS: <L_n> from the DMRG ground state, and w0_centre by the odd part at +-delta.
usage: w0_dmrg.py x N chi mu delta outdir   (single-threaded; writes one json)"""
import os, sys, json, time
for v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"): os.environ[v] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, vg1_dmrg as d

def q_profile(mps):
    """<q_k> for every site k of a (not necessarily canonical) MPS, by left/right norm environments."""
    n = len(mps); R = [None]*(n+1); Lf = [None]*(n+1)
    R[n] = np.ones((1, 1)); Lf[0] = np.ones((1, 1))
    for l in range(n-1, -1, -1): R[l] = np.einsum("asr,csb,rb->ac", mps[l], mps[l].conj(), R[l+1], optimize=True)
    for l in range(n): Lf[l+1] = np.einsum("ac,asb,csd->bd", Lf[l], mps[l], mps[l].conj(), optimize=True)
    norm = float(np.einsum("ac,ac->", Lf[n], np.ones((1, 1))).real) if False else float(Lf[n][0, 0].real)
    out = np.zeros(n)
    for k in range(n):
        q = d.site_ops(n, k)   # diag(q_up, q_down)
        out[k] = float(np.einsum("ac,asb,st,ctd,bd->", Lf[k], mps[k], q, mps[k].conj(), R[k+1], optimize=True).real) / norm
    return out

def L_profile(mps): return np.cumsum(q_profile(mps))[:-1]

def w0_centre(x, N, chi, mu, delta=0.02):
    E = {}
    for a in (+delta, -delta):
        e, mps = d.dmrg(N, x, chi, mu=mu, alpha=a); Lp = L_profile(mps) + a
        c = N//2 - 1; E[a] = (0.5*(Lp[c]+Lp[c+1]), e)
    return (E[+delta][0]-E[-delta][0])/(2*delta), E

if __name__ == "__main__":
    x, N, chi, mu, delta, out = float(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
    os.makedirs(out, exist_ok=True); t = time.time()
    w, E = w0_centre(x, N, chi, mu, delta)
    json.dump(dict(x=x, N=N, chi=chi, mu=mu, delta=delta, w0_centre=w, seconds=time.time()-t), open(f"{out}/w0_x{x:g}_N{N}_chi{chi}_mu{mu:+g}.json", "w"))
    print(f"w0_centre x={x} N={N} chi={chi} mu={mu:+g}: {w:.6f} ({time.time()-t:.0f}s)")
