"""Two-flavour density-matrix leptogenesis (N1-dominated, thermal initial N1 abundance).

Equations (Blanchet-Di Bari-Jones-Marzola arXiv:1112.4528 eq. 65 + the tau-Yukawa damping of
Blanchet-Di Bari-Raffelt hep-ph/0611337 / BDJM eq. 52-55; the Re(Lambda_tau) oscillation
commutator is EXCLUDED by design -- pure-dephasing reader only):

  dN_N/dz  = -D (N_N - N_eq)
  dN/dz    = E D (N_N - N_eq) - (W/2) {P, N} - kappa [I_tau, [I_tau, N]]

z = M1/T, N_eq = z^2 K2(z)/2, D = K z K1/K2, W = K z^3 K1(z)/4 (inverse decays only),
P = |p><p| with p = (cos th, sin th) in the (tau, tau-perp) basis, p_tau = cos^2 th,
E = R diag-block [[eps1, deps],[deps, 0]] R^T  (tree-level-basis CP matrix; deps = phantom term).
kappa = Im(Lambda_tau)/(H z), constant in z (Im Lambda_tau ~ 8e-3 f_tau^2 T); [I,[I,N]] = offdiag(N).
State y = (N_N, a=N_tautau, b=N_perpperp, c=N_tau,perp), real symmetric N.
"""
import numpy as np
from scipy.integrate import solve_ivp
from scipy.special import kve

Z0, Z1 = 1e-2, 60.0


def K1(z):
    return kve(1, z) * np.exp(-z)


def K2(z):
    return kve(2, z) * np.exp(-z)


def Neq(z):
    return 0.5 * z * z * K2(z)


def Dz(z, K):
    return K * z * kve(1, z) / kve(2, z)


def Wz(z, K):
    return 0.25 * K * z ** 3 * K1(z)


def Emat(th, eps1=1.0, deps=0.0):
    C, S = np.cos(th), np.sin(th)
    R = np.array([[C, -S], [S, C]])          # columns: p, perp in tau basis
    Ep = np.array([[eps1, deps], [deps, 0.0]])
    return R @ Ep @ R.T, R


def rhs_factory(K, th, kappa, eps1=1.0, deps=0.0, plant=None):
    E, R = Emat(th, eps1, deps)
    C, S = np.cos(th), np.sin(th)
    P = np.array([[C * C, C * S], [C * S, S * S]])

    def f(z, y):
        NN, a, b, c = y
        dN = Dz(z, K) * (NN - Neq(z))
        N = np.array([[a, c], [c, b]])
        W = Wz(z, K)
        kap = kappa
        if plant == 'W-scaled':        # posability plant: leak rate made to scale with washout
            kap = kappa * W / K
        elif plant == 'K-scaled':      # posability plant: reader rate divided by K/10
            kap = kappa * 10.0 / K
        elif plant == 'double':        # planted 2x reader channel
            kap = 2 * kappa
        src = E * dN                  # E D (N_N - N_eq)
        wo = 0.5 * W * (P @ N + N @ P)
        if plant == 'PNP':             # planted defect: projective washout P N P (wrong operator)
            wo = W * (P @ N @ P)
        deph = np.array([[0.0, c], [c, 0.0]]) * kap
        dNm = src - wo - deph
        return [-dN, dNm[0, 0], dNm[1, 1], dNm[0, 1]]

    return f


def solve(K, th, kappa, eps1=1.0, deps=0.0, plant=None, rtol=1e-10, atol=1e-15, dense=False,
          method='Radau'):
    f = rhs_factory(K, th, kappa, eps1, deps, plant)
    y0 = [Neq(Z0), 0.0, 0.0, 0.0]
    sol = solve_ivp(f, (Z0, Z1), y0, method=method, rtol=rtol, atol=atol, dense_output=dense)
    if not sol.success:
        raise RuntimeError(sol.message)
    return sol


def trace_final(K, th, kappa, **kw):
    s = solve(K, th, kappa, **kw)
    y = s.y[:, -1]
    return y[1] + y[2], y


def unflavoured(K, eps1=1.0, rtol=1e-10, atol=1e-15):
    def f(z, y):
        NN, NL = y
        dN = Dz(z, K) * (NN - Neq(z))
        return [-dN, eps1 * dN - Wz(z, K) * NL]
    s = solve_ivp(f, (Z0, Z1), [Neq(Z0), 0.0], method='Radau', rtol=rtol, atol=atol)
    return s.y[1, -1]


def flavoured(K, th, eps1=1.0, deps=0.0, rtol=1e-10, atol=1e-15):
    E, _ = Emat(th, eps1, deps)
    p = np.cos(th) ** 2

    def f(z, y):
        NN, a, b = y
        dN = Dz(z, K) * (NN - Neq(z))
        W = Wz(z, K)
        return [-dN, E[0, 0] * dN - p * W * a, E[1, 1] * dN - (1 - p) * W * b]
    s = solve_ivp(f, (Z0, Z1), [Neq(Z0), 0.0, 0.0], method='Radau', rtol=rtol, atol=atol)
    return s.y[1, -1] + s.y[2, -1]


def first_order_slope(K, th, eps1=1.0, deps=0.0, n=40001):
    """Reader-rule (golden-rule) prediction of dTrN_f/dkappa at kappa=0, from the kappa=0
    trajectory alone. Source into the protected perp-perp population per unit kappa:
    s(z) = -(R^T [I,[I,N0]] R)_perp,perp ; the matching pp loss survives with exp(-int_z W)."""
    sol = solve(K, th, 0.0, eps1=eps1, deps=deps, dense=True)
    z = np.geomspace(Z0, Z1, n)
    Y = sol.sol(z)
    _, R = Emat(th)
    c = Y[3]
    # [I,[I,N]] = [[0,c],[c,0]] in tau basis; rotate to (p,perp)
    perp = R[:, 1]
    s = -(2 * perp[0] * perp[1] * c)          # perp^T [[0,c],[c,0]] perp = 2 x0 x1 c
    W = Wz(z, K)
    cumW = np.concatenate([[0.0], np.cumsum(0.5 * (W[1:] + W[:-1]) * np.diff(z))])
    tail = cumW[-1] - cumW
    integrand = s * (1.0 - np.exp(-tail))
    return float(np.trapezoid(integrand, z))
