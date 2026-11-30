"""OVERSHOOT-1 predictor (v0): adiabatic eigenmode quadrature for the final trace Tr N(kappa; K, p).
numpy only, single-threaded, no fitted parameter, no ODE integration of the flavour block.

Model (conformance/baryo/t5/lepto.py lines 7-14, 50-75), Delta-eps = 0:
  N_N is decoupled from kappa and p:  x = N_N - N_eq,  dx/dz = -D x + z^2 K1/2   (lepto.py l.57, N_eq' = -z^2 K1/2)
  source g(z) = D x ; flavour block y = (A, B, xt) = (N_pp, N_qq, sqrt2 N_pq) in the (p, perp) basis:
     dy/dz = g e_A - Gamma(z) y,   Gamma = W diag(1, 0, 1/2) + kappa rhat rhat^T,
     rhat = (s2/sqrt2, -s2/sqrt2, c2),  s2 = sin 2th = 2 sqrt(p(1-p)),  c2 = cos 2th = 2p - 1.
  Tr N = (1,1,0).y.   Gamma is real symmetric >= 0 (eigh).
Predictor (adiabatic, all three modes; readout at the end):
  Tr(kappa) = sum_i  (t.v_i(z_e)) * Int g(z) (v_i(z).e_A) exp(-Int_z^{z_e} lambda_i) dz
  with (lambda_i, v_i) the ascending eigenpairs of Gamma(z), sign-continuous in z from z_e (W(z_e) = 1e-7 kappa).
  The 'slow-only' variant keeps i = 0 only.
Limits (exact quadratures, no adiabatic step): Tr0 = Int g e^{-Int W}; Tinf = Int g [p e^{-p Int W} + (1-p) e^{-(1-p) Int W}].
Bessel K_nu by Int_0^inf exp(-z(cosh t - 1)) cosh(nu t) dt (scaled), trapezoid in t.
"""
import os
for _v in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS', 'MKL_NUM_THREADS'):
    os.environ[_v] = '1'
import sys, json, functools
import numpy as np

Z0, Z1, NZ = 1e-2, 60.0, 8000
_T = np.linspace(0.0, 12.0, 481)


def kve(nu, z):
    z = np.atleast_1d(np.asarray(z, float))
    out = np.empty_like(z)
    for s in range(0, len(z), 500):
        zz = z[s:s + 500, None]
        out[s:s + 500] = np.trapezoid(np.exp(-zz * (np.cosh(_T) - 1.0)) * np.cosh(nu * _T)[None], _T, axis=1)
    return out   # exp(z) K_nu(z)


@functools.lru_cache(None)
def source(K):
    """(z, g, W): g = D (N_N - N_eq), W = K z^3 K1/4, on a geometric grid."""
    z = np.geomspace(Z0, Z1, NZ)
    k1, k2 = kve(1, z), kve(2, z)
    W = 0.25 * K * z ** 3 * k1 * np.exp(-z)
    zm = np.sqrt(z[1:] * z[:-1]); h = np.diff(z)
    k1m, k2m = kve(1, zm), kve(2, zm)
    Dm = K * zm * k1m / k2m; Fm = 0.5 * zm ** 2 * k1m * np.exp(-zm)
    x = np.zeros(len(z)); e = np.exp(-Dm * h)
    for i in range(len(z) - 1):                 # exponential integrator of a scalar linear equation
        x[i + 1] = x[i] * e[i] + Fm[i] * (1.0 - e[i]) / Dm[i]
    D = K * z * k1 / k2
    return z, D * x, W


def cum_rev(z, f):
    c = np.concatenate([[0.0], np.cumsum(0.5 * (f[1:] + f[:-1]) * np.diff(z))])
    return c[-1] - c


def limits(K, p):
    z, g, W = source(K); cW = cum_rev(z, W)
    return (np.trapezoid(g * np.exp(-cW), z),
            np.trapezoid(g * (p * np.exp(-p * cW) + (1 - p) * np.exp(-(1 - p) * cW)), z))


def trace(K, p, kappas, slow_only=False):
    z, g, W = source(K)
    s2 = 2 * np.sqrt(p * (1 - p)); c2 = 2 * p - 1
    r = np.array([s2 / np.sqrt(2), -s2 / np.sqrt(2), c2]); R = np.outer(r, r)
    Dw = np.diag([1.0, 0.0, 0.5]); t = np.array([1.0, 1.0, 0.0])
    out = []
    for kap in kappas:
        lam, V = np.linalg.eigh(W[:, None, None] * Dw[None] + kap * R[None])
        je = int(np.where(W >= 1e-7 * kap)[0][-1])
        ov = np.sign(np.einsum('jki,jki->ji', V[1:je + 1], V[:je])); ov[ov == 0] = 1
        cs = np.concatenate([np.cumprod(ov[::-1], axis=0)[::-1], np.ones((1, 3))])
        Vs = V[:je + 1] * cs[:, None, :]
        rd = t @ Vs[je]
        tot = 0.0
        for i in ([0] if slow_only else [0, 1, 2]):
            Lam = cum_rev(z[:je + 1], lam[:je + 1, i])
            tot += np.trapezoid(g[:je + 1] * Vs[:, 0, i] * rd[i] * np.exp(-Lam), z[:je + 1])
        out.append(tot)
    return np.array(out)


def peak(lk, y):
    """grid maximum plus parabolic refinement in ln kappa; returns (kappa, value, interior?)"""
    i = int(np.argmax(y))
    if i == 0 or i == len(y) - 1:
        return float(np.exp(lk[i])), float(y[i]), False
    a, b, c = y[i - 1], y[i], y[i + 1]; d = a - 2 * b + c
    off = 0.5 * (a - c) / d if d != 0 else 0.0
    h = lk[1] - lk[0]
    return float(np.exp(lk[i] + off * h)), float(b - 0.25 * (a - c) * off), True


KGRID = np.geomspace(1e-2, 1e4, 121)     # 20 points per decade


def curve_summary(K, p, slow_only=False):
    T0, Tf = limits(K, p)
    tr = trace(K, p, KGRID, slow_only)
    lk = np.log(KGRID); R = tr / Tf
    kp, rp, inter = peak(lk, R)
    return dict(K=K, p=p, Tr0=T0, Tinf=Tf, kappa_peak=kp, peak_ratio=rp, interior=inter,
                monotone=bool(np.all(np.diff(R) >= -1e-9)), R=R.tolist())


if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    t5 = os.path.join(here, '..', 't5')
    arms = json.load(open(os.path.join(t5, 'arms.json')))['curves']
    post = json.load(open(os.path.join(t5, 'posthoc_overshoot.json')))
    G = np.geomspace(1e-4, 1e4, 61); lkb = np.log(G)
    rows = []
    for c, pb in zip(arms, post):
        K, p = c['K'], c['p']
        f = np.array(c['f']); Tb = c['Tr0'] + f * (c['Tr_inf'] - c['Tr0']); Rb = Tb / c['Tr_inf']
        kb, rb, ib = peak(lkb, Rb)
        full = curve_summary(K, p); slow = curve_summary(K, p, True)
        row = dict(K=K, p=p, banked_peak_ratio_grid=pb['Tr_peak_over_Tr_inf'], banked_kappa_grid=pb['kappa_peak'],
                   banked_peak_ratio_refined=rb, banked_kappa_refined=kb, banked_monotone=bool(c['monotone']),
                   pred=dict(peak_ratio=full['peak_ratio'], kappa_peak=full['kappa_peak'], monotone=full['monotone'], interior=full['interior']),
                   pred_slow_only=dict(peak_ratio=slow['peak_ratio'], kappa_peak=slow['kappa_peak'], monotone=slow['monotone']),
                   limits=dict(Tr0_pred=full['Tr0'], Tr0_banked=c['Tr0'], Tinf_pred=full['Tinf'], Tinf_banked=c['Tr_inf']))
        row['resid_ratio_minus_1'] = (full['peak_ratio'] - 1) / (rb - 1) - 1 if rb > 1 + 1e-9 else None
        rows.append(row)
        print('K=%6g p=%.2f | banked ratio %.4f (refined %.4f) kp %.3f | pred ratio %.4f kp %.3f mono=%s | slow-only %.4f | resid(ratio-1) %s'
              % (K, p, pb['Tr_peak_over_Tr_inf'], rb, kb, full['peak_ratio'], full['kappa_peak'], full['monotone'],
                 slow['peak_ratio'], 'n/a' if row['resid_ratio_minus_1'] is None else '%+.1f%%' % (100 * row['resid_ratio_minus_1'])), flush=True)
    json.dump(rows, open(os.path.join(here, 'retrodiction.json'), 'w'), indent=1)

    # Diagnostic: predicted peak ratio against p at K = 1000 (banked is flat, 1.47-1.50, over p = 0.15 ... 0.5).
    # A p-continuous predictor cannot jump at p = 1/2; this one does (the doublet read-out is degenerate there).
    ps = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.4999, 0.5]
    ks = np.geomspace(0.1, 3.0, 49); scan = []
    for p in ps:
        T0, Tf = limits(1000.0, p); R = trace(1000.0, p, ks) / Tf
        kp, rp, _ = peak(np.log(ks), R); scan.append(dict(p=p, peak_ratio=rp, kappa_peak=kp))
        print('pscan K=1000 p=%.4f pred peak ratio %.4f kappa_peak %.3f' % (p, rp, kp), flush=True)
    json.dump(scan, open(os.path.join(here, 'pscan_K1000.json'), 'w'), indent=1)
