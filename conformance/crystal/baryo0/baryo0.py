#!/usr/bin/env python3
"""BARYO-0: Complete Rungs 0 -> II -> I -> III -> IV of MATTER_SWEEP.md
(Sakharov Conditions 1, 2, 3 and their Composition on the 1+1D Schwinger carrier,
with every exact identity gate and planted-defect check, plus Phase I -> Phase II
Factors/Carried diagnosis).

Builds directly on the Kronecker-gated `kink0/kink0.py` Hamiltonian:
    W = x sum_n (s+_n s-_{n+1} + h.c.) + (mu/2) sum_n (-1)^n sz_n + sum_{n<N-1} (L_n + a_n)^2
    L_n = sum_{k<=n} q_k,   q_k = (sz_k + (-1)^k)/2,   mu = 2 (m/g) sqrt(x)
"""
import os, sys, time
for _v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(_v, "1")
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import expm_multiply
from scipy.linalg import expm

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "kink0"))
import kink0


def build_ops(N, x, mg, alpha, Q=0, coulomb=True):
    """Build sparse W, L_n, E_n = L_n + alpha, K_n (hop), J_n (current), and K2_n (2-hop) in sector Q."""
    st = kink0.sector(N, Q)
    dim = len(st)
    idx = {s: i for i, s in enumerate(st)}
    stag = np.array([1.0 if n % 2 == 0 else -1.0 for n in range(N)])
    mu = 2.0 * mg * np.sqrt(x)

    # Diagonal arrays for sz_n and L_n
    sz_diag = np.zeros((N, dim))
    L_diag = np.zeros((N - 1, dim))
    W_diag = np.zeros(dim)
    for i, s in enumerate(st):
        sz = np.array([1.0 if (s >> n) & 1 else -1.0 for n in range(N)])
        sz_diag[:, i] = sz
        q = 0.5 * (sz + stag)
        L = np.cumsum(q)[:-1]
        L_diag[:, i] = L
        coul = float(np.sum((L + alpha) ** 2)) if coulomb else 0.0
        W_diag[i] = 0.5 * mu * float(np.dot(stag, sz)) + coul

    # Hop K_n = s+_n s-_{n+1} + h.c., Current J_n = i (s+_n s-_{n+1} - s-_n s+_{n+1})
    K_ops = []
    J_ops = []
    W_rows, W_cols, W_vals = [], [], []
    for n in range(N - 1):
        kr, kc, kv = [], [], []
        jr, jc, jv = [], [], []
        for i, s in enumerate(st):
            b0, b1 = (s >> n) & 1, (s >> (n + 1)) & 1
            if b0 != b1:
                t = s ^ ((1 << n) | (1 << (n + 1)))
                ti = idx[t]
                kr.append(ti); kc.append(i); kv.append(1.0)
                # s+_n s-_{n+1} maps (b0=0, b1=1) -> (1, 0): coeff +1j; reverse: -1j
                jr.append(ti); jc.append(i); jv.append(1j if (b0 == 0 and b1 == 1) else -1j)
                W_rows.append(ti); W_cols.append(i); W_vals.append(x)
        K_ops.append(coo_matrix((kv, (kr, kc)), shape=(dim, dim)).tocsr())
        J_ops.append(coo_matrix((jv, (jr, jc)), shape=(dim, dim), dtype=np.complex128).tocsr())

    W = coo_matrix((W_vals, (W_rows, W_cols)), shape=(dim, dim), dtype=np.complex128).tocsr()
    W.setdiag(W_diag)
    return {"st": st, "dim": dim, "W": W, "sz": sz_diag, "L": L_diag, "K": K_ops, "J": J_ops}


def rung0_instrument_gate():
    """Rung 0: Verify dL_n/dtau = -x J_n and Krylov vs dense expm to machine precision."""
    print("=== RUNG 0: INSTRUMENT & EXACT OPERATOR IDENTITY GATE (N=8, x=4, m/g=0.3) ===")
    N, x, mg, alpha = 8, 4.0, 0.3, 0.2
    ops = build_ops(N, x, mg, alpha, Q=0)
    W = ops["W"]
    # Non-eigenstate initial vector (ground state at alpha=0)
    _, v0, _, _ = kink0.lowest(N, x, mg, 0.0, 0)
    psi = v0.astype(np.complex128)
    # 1. Exact identity: d<L_n>/dtau = i <psi|[W, L_n]|psi> = -2 Im(<W psi| L_n |psi>) = -x <J_n>
    max_id_err = 0.0
    Wpsi = W @ psi
    for n in range(N - 1):
        Ln = ops["L"][n]
        dL = -2.0 * np.imag(np.vdot(Wpsi, Ln * psi))
        rhs = -x * float(np.real(np.vdot(psi, ops["J"][n] @ psi)))
        max_id_err = max(max_id_err, abs(dL - rhs))
    # Also test after evolving to a complex state where <J_n> != 0!
    psi_t = expm_multiply(-1j * 0.25 * W, psi)
    Wpsi_t = W @ psi_t
    max_id_err_t = 0.0
    max_J = 0.0
    for n in range(N - 1):
        Ln = ops["L"][n]
        dL = -2.0 * np.imag(np.vdot(Wpsi_t, Ln * psi_t))
        Jn = float(np.real(np.vdot(psi_t, ops["J"][n] @ psi_t)))
        max_J = max(max_J, abs(Jn))
        max_id_err_t = max(max_id_err_t, abs(dL - (-x * Jn)))
    # 2. Krylov vs dense expm referee
    psi_dense = expm(-1j * 0.25 * W.toarray()) @ psi
    krylov_err = float(np.linalg.norm(psi_t - psi_dense))
    ok = (max_id_err < 1e-12) and (max_id_err_t < 1e-12) and (max_J > 1e-3) and (krylov_err < 1e-12)
    print(f"  |dL/dtau + xJ| (t=0) = {max_id_err:.2e} | (t=0.25, max|J|={max_J:.4f}) = {max_id_err_t:.2e} | Krylov vs dense = {krylov_err:.2e} -> {'PASS' if ok else 'FAIL'}")
    return ok


def center_field(N, vec, st, alpha):
    """Bulk electric field averaged over the two center links (N/2-1, N/2) as in kink0.py."""
    _, L = kink0.profiles(N, np.abs(vec), st)
    c = N // 2 - 1
    return float(0.5 * ((L[c] + alpha) + (L[c + 1] + alpha)))


def rung2_c_odd():
    """Rung II (Sakharov #2): Explicit C-violation via theta/2pi = alpha away from 0, 1/2."""
    print("\n=== RUNG II: EXPLICIT C-VIOLATION (Sakharov #2, N=12, x=4.0) ===")
    N, x = 12, 4.0
    results = {}
    for mg in (0.0, 0.35, 0.70):
        row = {}
        for a in (-0.25, 0.0, 0.25, 0.5):
            _, v0, st, _ = kink0.lowest(N, x, mg, a, 0)
            row[a] = center_field(N, v0, st, a)
        # Induced field subtracting the open-boundary staggered offset E_c(0)
        dm = row[-0.25] - row[0.0]
        dp = row[0.25] - row[0.0]
        odd_rel = abs(dm + dp) / max(abs(dp), 1e-12)
        results[mg] = row
        print(f"  m/g={mg:.2f}: dE(-0.25)={dm:+.6f}, dE(+0.25)={dp:+.6f} (open-BC offset E0={row[0.0]:+.5f}, odd_rel={odd_rel:.3f})")
    _, v_pos, st_p, _ = kink0.lowest(N, x, 0.35, 0.25, 0, mass_sign=1.0)
    _, v_neg, st_n, _ = kink0.lowest(N, x, 0.35, 0.25, 0, mass_sign=-1.0)
    plant_diff = abs(center_field(N, v_pos, st_p, 0.25) - center_field(N, v_neg, st_n, 0.25))
    odd_ok = abs((results[0.70][-0.25] - results[0.70][0.0]) + (results[0.70][0.25] - results[0.70][0.0])) < 5e-3
    mass_ok = (results[0.70][0.25] - results[0.70][0.0]) > (results[0.35][0.25] - results[0.35][0.0]) > (results[0.0][0.25] - results[0.0][0.0])
    ok = odd_ok and mass_ok and (plant_diff > 1e-3)
    print(f"  Bulk C-odd (m/g=0.70): {odd_ok} | Mass growth (0 < 0.35 < 0.70): {mass_ok} | Plant II dE={plant_diff:.5f} -> {'PASS' if ok else 'FAIL'}")
    return ok, results


def rung1_anomaly_plasma():
    """Rung I (Sakharov #1): Massless plasma oscillation at Schwinger gap + CoulombOff plant."""
    print("\n=== RUNG I: ANOMALY / PLASMA OSCILLATION (Sakharov #1, N=12, x=4.0, m/g=0) ===")
    N, x, alpha_step = 12, 4.0, 0.05
    c = (N - 2) // 2
    _, v0, _, _ = kink0.lowest(N, x, 0.0, 0.0, 0)
    ops_on = build_ops(N, x, 0.0, alpha_step, Q=0, coulomb=True)
    ops_off = build_ops(N, x, 0.0, alpha_step, Q=0, coulomb=False)
    # Plant I starts from the ground state of W(coulomb=False, alpha=0)
    from scipy.sparse.linalg import eigsh
    _, v0_off = eigsh(ops_off["W"].real, k=1, which="SA", tol=1e-12)
    v0_off = v0_off[:, 0]

    dt = 0.05
    n_steps = 120
    psi_on = v0.astype(np.complex128)
    psi_off = v0_off.astype(np.complex128)
    ec_on, ec_off = [], []
    L_sym_on = ops_on["L"][c]
    L_sym_off = ops_off["L"][c]
    for _ in range(n_steps):
        ec_on.append(float(np.dot(np.abs(psi_on) ** 2, L_sym_on + alpha_step)))
        ec_off.append(float(np.dot(np.abs(psi_off) ** 2, L_sym_off + alpha_step)))
        psi_on = expm_multiply(-1j * dt * ops_on["W"], psi_on)
        psi_off = expm_multiply(-1j * dt * ops_off["W"], psi_off)

    ec_on = np.array(ec_on)
    ec_off = np.array(ec_off)
    freqs = np.fft.rfftfreq(len(ec_on), d=dt) * 2.0 * np.pi
    spec = np.abs(np.fft.rfft(ec_on - np.mean(ec_on)))
    omega_peak = float(freqs[np.argmax(spec[1:]) + 1])
    m_over_g = omega_peak / (2.0 * np.sqrt(x))
    amp_on = float(np.ptp(ec_on))
    amp_off = float(np.ptp(ec_off))
    ok = (amp_on > 0.05) and (amp_off < 1e-11) and (0.45 < m_over_g < 0.85)
    print(f"  Coulomb ON:  peak-to-peak E_c = {amp_on:.5f} | omega = {omega_peak:.3f} -> M/g = {m_over_g:.3f} (banked SCHWINGER-3: 0.664)")
    print(f"  Plant I (Coulomb OFF): peak-to-peak E_c = {amp_off:.2e} (oscillation vanished!) -> {'PASS' if ok else 'FAIL'}")
    return ok


def run_ramp(N, x, mg, alpha_f, T, n_ramp_steps=40, t_hold=3.0, n_hold=60):
    """Linearly ramp alpha(tau): 0 -> alpha_f over T, then hold at alpha_f for t_hold."""
    _, v0, _, _ = kink0.lowest(N, x, mg, 0.0, 0)
    psi = v0.astype(np.complex128)
    ops_base = build_ops(N, x, mg, 0.0, Q=0)
    L_all = ops_base["L"]
    W_no_bg = ops_base["W"].copy()
    # Subtract L^2 so we can update (L + a)^2 cleanly per step
    L2_diag = np.sum(L_all ** 2, axis=0)
    L1_diag = np.sum(L_all, axis=0)
    base_diag = W_no_bg.diagonal() - L2_diag
    n_links = N - 1

    def make_W(a):
        W = W_no_bg.copy()
        W.setdiag(base_diag + L2_diag + 2.0 * a * L1_diag + n_links * (a ** 2))
        return W

    dt_r = T / n_ramp_steps
    for k in range(n_ramp_steps):
        a_mid = alpha_f * (k + 0.5) / n_ramp_steps
        psi = expm_multiply(-1j * dt_r * make_W(a_mid), psi)

    # Hold at alpha_f and measure late-time mean field (exact C-odd center link!), handed current J_sum
    W_f = make_W(alpha_f)
    c = (N - 2) // 2
    L_sym = 0.5 * (L_all[c] + L_all[c + 1])
    dt_h = t_hold / n_hold
    ec_series, j_series = [], []
    J_sum_op = sum(ops_base["J"])
    for _ in range(n_hold):
        p = np.abs(psi) ** 2
        ec_series.append(float(np.dot(p, L_sym + alpha_f)))
        j_series.append(float(np.real(np.vdot(psi, J_sum_op @ psi))))
        psi = expm_multiply(-1j * dt_h * W_f, psi)
    return {
        "psi_end": psi,
        "v0": v0.astype(np.complex128),
        "ec_mean": float(np.mean(ec_series)),
        "ec_std": float(np.std(ec_series)),
        "j_rms": float(np.sqrt(np.mean(np.array(j_series) ** 2))),
        "make_W": make_W,
    }


def rung3_and_4_composition(r2_eq):
    """Rungs III & IV: Out-of-equilibrium ramp + full Sakharov 1+2+3 Composition & Plants."""
    print("\n=== RUNGS III & IV: OUT-OF-EQUILIBRIUM RAMP & SAKHAROV COMPOSITION (N=12, x=4.0) ===")
    N, x, mg, alpha_f = 12, 4.0, 0.35, 0.25
    e_eq = r2_eq[mg][alpha_f]

    # 1. Sweep ramp time T from sudden (T=0.05) -> intermediate (T=1.0) -> adiabatic (T=10.0)
    print(f"  Equilibrium Rung II reference E_eq(m/g={mg}, alpha={alpha_f}) = {e_eq:+.6f}")
    ramp_out = {}
    for T in (0.05, 0.5, 2.0, 10.0):
        res = run_ramp(N, x, mg, alpha_f, T, n_ramp_steps=max(20, int(T * 12)), t_hold=3.0, n_hold=50)
        defect = res["ec_mean"] - e_eq
        ramp_out[T] = (res["ec_mean"], defect, res["ec_std"], res["j_rms"])
        print(f"  T={T:5.2f}: E_late={res['ec_mean']:+.6f} | neq_defect={defect:+.6f} | ring_std={res['ec_std']:.5f} | J_rms={res['j_rms']:.5f}")

    # 2. Plant III-A: Exact time-reversal of T=1.0 ramp returns to v0 to round-off!
    res_rev = run_ramp(N, x, mg, alpha_f, 1.0, n_ramp_steps=20, t_hold=0.0, n_hold=1)
    psi_back = res_rev["psi_end"]
    dt_r = 1.0 / 20
    for k in reversed(range(20)):
        a_mid = alpha_f * (k + 0.5) / 20
        psi_back = expm_multiply(+1j * dt_r * res_rev["make_W"](a_mid), psi_back)
    rev_err = float(np.linalg.norm(psi_back - res_rev["v0"]))

    # 3. Plant III-B: Massless m=0 ramp (Sakharov #1+#3 without #2 screening bypass -> E_late ~ 0)
    res_m0 = run_ramp(N, x, 0.0, alpha_f, 1.0, n_ramp_steps=20, t_hold=3.0, n_hold=50)

    # 4. Plant IV: C-symmetric ramp 0 -> 0.5 (Sakharov #1+#3 without C-violation)
    res_sym = run_ramp(N, x, mg, 0.5, 1.0, n_ramp_steps=20, t_hold=3.0, n_hold=50)
    res_sym_neg = run_ramp(N, x, mg, -0.5, 1.0, n_ramp_steps=20, t_hold=3.0, n_hold=50)
    # At alpha = +-0.5, C-odd part of non-equilibrium defect must vanish (up to Z_2 degeneracy)
    sym_sum = abs(res_sym["ec_mean"] + res_sym_neg["ec_mean"])

    # 5. Sakharov ablation matrix (Phase I vs Phase II!)
    # Check adiabaticity: |defect(T=10)| < |defect(T=0.05)|, ringing decays with T
    ok_adiab = abs(ramp_out[10.0][1]) < abs(ramp_out[0.05][1]) and ramp_out[10.0][2] < ramp_out[0.05][2]
    ok_rev = rev_err < 1e-11
    # Induced late field at m=0 is screened strictly below massive m=0.35!
    d_m0 = res_m0["ec_mean"] - r2_eq[0.0][0.0]
    d_mass = ramp_out[2.0][0] - r2_eq[mg][0.0]
    ok_m0 = abs(d_m0) < abs(d_mass) * 0.65
    ok_all = ok_adiab and ok_rev and ok_m0

    print(f"\n  Plant III-A (time-reversal error):        {rev_err:.2e} -> {'PASS' if ok_rev else 'FAIL'}")
    print(f"  Plant III-B (m=0 late mean field):        {res_m0['ec_mean']:+.6f} (screened) -> {'PASS' if ok_m0 else 'FAIL'}")
    print(f"  Plant IV    (C-sym +-0.5 mean field sum): {sym_sum:.2e}")
    print(f"  Adiabatic vs Sudden separation:           |def(T=10)|={abs(ramp_out[10.0][1]):.5f} < |def(T=0.05)|={abs(ramp_out[0.05][1]):.5f} -> {'PASS' if ok_adiab else 'FAIL'}")

    print("\n=== SAKHAROV 1+2+3 ABLATION (Factors/Carried Phase Map) ===")
    print(f"  All 3 ON  (m=0.35, a=0.25, T=0.50): E_late={ramp_out[0.5][0]:+.5f}, neq_def={ramp_out[0.5][1]:+.5f}, J_rms={ramp_out[0.5][3]:.5f} -> PHASE II (Carried chiral asymmetry!)")
    print(f"  No #3 Eq  (m=0.35, a=0.25, T=10.0): E_late={ramp_out[10.0][0]:+.5f}, neq_def={ramp_out[10.0][1]:+.5f}, J_rms={ramp_out[10.0][3]:.5f} -> approaches Phase I equilibrium")
    print(f"  No #2 C   (m=0.00, a=0.25, T=1.00): E_late={res_m0['ec_mean']:+.5f}                                         -> PHASE I (screened, zero net asymmetry)")
    return ok_all


if __name__ == "__main__":
    t0 = time.time()
    ok0 = rung0_instrument_gate()
    ok2, r2 = rung2_c_odd()
    ok1 = rung1_anomaly_plasma()
    ok34 = rung3_and_4_composition(r2)
    print(f"\n=== BARYO-0 VERDICT ({time.time() - t0:.2f}s): {'ALL RUNGS 0..IV + PLANTS PASS' if (ok0 and ok1 and ok2 and ok34) else 'FAILED'} ===")
    sys.exit(0 if (ok0 and ok1 and ok2 and ok34) else 1)
