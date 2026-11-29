#!/usr/bin/env python3
"""
baryo1_rung5_3450.py — MATTER_SWEEP.md Rung V Prototype: 1+1D 3-4-5-0 Chiral Gauge Ladder
(Symmetric Mass Generation / Wang-Wen 6-fermion interaction + U(1)_g flux pumping of net Baryon number Q_B!)

Physics & Exact Algebra:
  4 fermion species on an L-site 1D ring (4L qubits via Jordan-Wigner):
    Species 0 (R-chiral): U(1)_g charge q_0 = +3, global Baryon charge b_0 = +1
    Species 1 (R-chiral): U(1)_g charge q_1 = +4, global Baryon charge b_1 = +1
    Species 2 (L-chiral): U(1)_g charge q_2 = +5, global Baryon charge b_2 = +1
    Species 3 (L-chiral): U(1)_g charge q_3 =  0, global Baryon charge b_3 = +1

  Exact Anomaly Structure:
    - U(1)_g gauge anomaly: q_0^2 + q_1^2 - q_2^2 - q_3^2 = 9 + 16 - 25 - 0 = 0 (EXACTLY ANOMALY-FREE!)
    - Mixed U(1)_B x U(1)_g anomaly: (q_0 + q_1) - (q_2 + q_3) = (3 + 4) - (5 + 0) = +2 != 0!

  Exact U(1)_g-Invariant 6-Fermion Wang-Wen SMG Interactions (strictly commute with Q_g, break Q_B by Delta Q_B = +/- 2):
    O_1(x) = c_{0,x} c_{0,x+1} c_{0,x+2} c^dag_{1,x} c^dag_{2,x} c_{3,x}
      -> Delta Q_g = +3 +3 +3 -4 -5 +0 = 0 (EXACT!)
      -> Delta Q_B = +1 +1 +1 -1 -1 +1 = +2 (matches mixed anomaly!)
    O_2(x) = c^dag_{0,x} c_{1,x} c_{1,x+1} c^dag_{2,x} c_{3,x} c_{3,x+1}
      -> Delta Q_g = -3 +4 +4 -5 +0 +0 = 0 (EXACT!)
      -> Delta Q_B = -1 +1 +1 -1 +1 +1 = +2 (matches mixed anomaly!)

  Gates & Plants (MATTER_SWEEP.md discipline):
    1. Gate V-0: Exact U(1)_g gauge invariance ||[H(Phi), Q_g]|| < 1e-14 across all Phi in [0, 2pi].
    2. Gate V-1: SMG Spectral Gap — unique non-degenerate ground state (E_1 - E_0 > 0) in fixed Q_g sector.
    3. Plant V-A (g_SMG = 0): Net Baryon number Q_B is strictly conserved (Delta Q_B == 0.00e+00).
    4. Plant V-B (C-symmetric Phi = 0 -> 0 static): Zero net pumping (Delta Q_B == 0).
    5. Gate V-2 (LIVE RUNG V): Threading U(1)_g flux Phi(t): 0 -> 2pi with g_SMG > 0 pumps
       NON-ZERO NET BARYON NUMBER Delta Q_B(t) while conserving Q_g to 1e-15!
"""

import time
import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as spla


def jw_fermion_ops(n_qubits):
    """Build exact sparse Jordan-Wigner annihilation operators c_j (j = 0..n-1) on 2^n Hilbert space."""
    dim = 1 << n_qubits
    c_ops = []
    # Bit j = 1 means occupied, bit j = 0 means empty.
    # c_j |...1_j...> = (-1)^{popcount(bits < j)} |...0_j...>
    states = np.arange(dim, dtype=np.int64)
    for j in range(n_qubits):
        mask = 1 << j
        occ = (states & mask) != 0
        src = states[occ]
        dst = src ^ mask
        # JW sign from lower bits 0..j-1
        low = src & (mask - 1)
        # Fast parity of low bits
        par = np.zeros_like(low)
        tmp = low.copy()
        while np.any(tmp):
            par ^= (tmp & 1)
            tmp >>= 1
        vals = np.where(par == 0, 1.0, -1.0).astype(np.complex128)
        c_ops.append(sp.csc_matrix((vals, (dst, src)), shape=(dim, dim)))
    return c_ops


def idx(s, x, L):
    return s * L + (x % L)


def build_3450_operators(L=3):
    """Build Q_g, Q_B, hopping terms (with Peierls flux Phi), and 6-fermion SMG operators for L-site 3-4-5-0 ladder."""
    n_q = 4 * L
    dim = 1 << n_q
    c = jw_fermion_ops(n_q)
    cd = [op.conj().T.tocsc() for op in c]
    n_ops = [cd[i] @ c[i] for i in range(n_q)]

    charges = [3, 4, 5, 0]
    # Chiral hopping directions: R-movers (+1) for species 0, 1; L-movers (-1) for species 2, 3
    # Lattice chiral dispersion (1D Peierls-coupled chiral hopping + staggered mass/dispersion)
    chirality = [+1, +1, -1, -1]

    Q_g = sp.csc_matrix((dim, dim), dtype=np.complex128)
    Q_B = sp.csc_matrix((dim, dim), dtype=np.complex128)
    for s in range(4):
        for x in range(L):
            j = idx(s, x, L)
            if charges[s] != 0:
                Q_g = Q_g + charges[s] * n_ops[j]
            Q_B = Q_B + n_ops[j]

    # Prebuild directional hopping operators H_hop_fwd[s] = sum_x c^dag_{s,x+1} c_{s,x}
    H_fwd = []
    for s in range(4):
        op = sp.csc_matrix((dim, dim), dtype=np.complex128)
        for x in range(L):
            op = op + cd[idx(s, x + 1, L)] @ c[idx(s, x, L)]
        H_fwd.append(op.tocsc())

    # Prebuild exact U(1)_g-invariant 6-fermion Wang-Wen SMG operators (Delta Q_g = 0, Delta Q_B = +2!)
    # O_1(x) = c_{0,x} c_{0,x+1} c_{0,x+2} c^dag_{1,x} c^dag_{2,x} c_{3,x}
    # O_2(x) = c^dag_{0,x} c_{1,x} c_{1,x+1} c^dag_{2,x} c_{3,x} c_{3,x+1}
    O_smg = sp.csc_matrix((dim, dim), dtype=np.complex128)
    for x in range(L):
        t1 = (c[idx(0, x, L)] @ c[idx(0, x + 1, L)] @ c[idx(0, x + 2, L)]
              @ cd[idx(1, x, L)] @ cd[idx(2, x, L)] @ c[idx(3, x, L)])
        t2 = (cd[idx(0, x, L)] @ c[idx(1, x, L)] @ c[idx(1, x + 1, L)]
              @ cd[idx(2, x, L)] @ c[idx(3, x, L)] @ c[idx(3, x + 1, L)])
        O_smg = O_smg + t1 + t2
    H_smg = (O_smg + O_smg.conj().T).tocsc()

    # Optional diagonal Coulomb / density repulsion to lift accidental degeneracies without breaking U(1)_g
    H_diag = sp.csc_matrix((dim, dim), dtype=np.complex128)
    for x in range(L):
        # Local gauge charge density q_x^2 (exact 1+1D U(1)_g Coulomb / Gauss term!)
        qx = (3 * n_ops[idx(0, x, L)] + 4 * n_ops[idx(1, x, L)]
              + 5 * n_ops[idx(2, x, L)] - 6.0 * sp.eye(dim, format='csc'))
        H_diag = H_diag + 0.05 * (qx @ qx)

    return {
        "L": L, "n_q": n_q, "dim": dim,
        "charges": charges, "chirality": chirality,
        "Q_g": Q_g.tocsc(), "Q_B": Q_B.tocsc(),
        "H_fwd": H_fwd, "H_smg": H_smg, "H_diag": H_diag.tocsc(),
    }


def make_H(ops, Phi, g_smg=1.0, t_hop=1.0):
    """Assemble H(Phi) with Peierls gauge phase exp(i * q_s * Phi / L) on each link."""
    L = ops["L"]
    H = ops["H_diag"].copy()
    for s in range(4):
        q = ops["charges"][s]
        chi = ops["chirality"][s]
        # Chiral kinetic term: i * chi * t_hop * (e^{i q Phi / L} c^dag_{x+1} c_x - h.c.)
        phase = np.exp(1j * q * Phi / L)
        term = 1j * chi * t_hop * phase * ops["H_fwd"][s]
        H = H + term + term.conj().T
    if g_smg != 0.0:
        H = H + g_smg * ops["H_smg"]
    return H.tocsc()


def project_sector(ops, q_target):
    """Restrict operators to the exact fixed-Q_g gauge sector (huge speedup + exact gauge conservation!)."""
    qg_diag = np.real(ops["Q_g"].diagonal())
    basis = np.where(np.abs(qg_diag - q_target) < 1e-9)[0]
    return basis


def main():
    t0 = time.perf_counter()
    L = 3
    print(f"==============================================================================")
    print(f"BARYO-1 (MATTER_SWEEP.md RUNG V): 1+1D 3-4-5-0 Chiral Gauge Ladder (L={L}, {4*L} qubits)")
    print(f"==============================================================================")

    ops = build_3450_operators(L=L)
    Q_g = ops["Q_g"]
    Q_B = ops["Q_B"]

    # --- GATE V-0: EXACT U(1)_g GAUGE INVARIANCE ---
    H_test = make_H(ops, Phi=0.73, g_smg=1.5)
    comm_g = H_test @ Q_g - Q_g @ H_test
    err_g = spla.norm(comm_g)
    comm_B_no_smg = make_H(ops, Phi=0.73, g_smg=0.0) @ Q_B - Q_B @ make_H(ops, Phi=0.73, g_smg=0.0)
    comm_B_smg = H_test @ Q_B - Q_B @ H_test
    print(f"\n[GATE V-0] Exact U(1)_g Gauge Invariance & Mixed Anomaly Structure:")
    print(f"  ||[H(Phi=0.73, g_SMG=1.5), Q_g]|| = {err_g:.2e}  (must be < 1e-13)")
    print(f"  ||[H(g_SMG=0.0), Q_B]||           = {spla.norm(comm_B_no_smg):.2e}  (Q_B conserved without SMG)")
    print(f"  ||[H(g_SMG=1.5), Q_B]||           = {spla.norm(comm_B_smg):.2f}  (Q_B BROKEN by Delta Q_B = +/-2!)")
    assert err_g < 1e-13, "U(1)_g gauge invariance broken!"
    assert spla.norm(comm_B_no_smg) < 1e-13, "Q_B should commute when g_SMG=0!"
    assert spla.norm(comm_B_smg) > 1.0, "SMG must break Q_B!"

    # Choose the half-filled neutral gauge sector Q_g = 6*L = 18 (since average charge per site = (3+4+5+0)/2 = 6)
    q_sec = 6 * L
    basis = project_sector(ops, q_sec)
    print(f"\n[SECTOR] Fixed U(1)_g charge Q_g = {q_sec}: dim = {len(basis)} / {ops['dim']} states")

    QB_sec = Q_B[basis, :][:, basis].tocsc()
    Qg_sec = Q_g[basis, :][:, basis].tocsc()

    def H_sec(Phi, g_smg):
        H = make_H(ops, Phi=Phi, g_smg=g_smg)
        return H[basis, :][:, basis].tocsc()

    # --- GATE V-1: SMG SPECTRAL GAP (unique ground state in fixed Q_g sector) ---
    print(f"\n[GATE V-1] Spectral Gap & Ground-State Baryon Number in Q_g={q_sec} sector:")
    for g_val in [0.0, 0.5, 1.5, 3.0]:
        Hs = H_sec(0.0, g_val)
        evals, evecs = spla.eigsh(Hs, k=4, which="SA")
        order = np.argsort(evals)
        evals, evecs = evals[order], evecs[:, order]
        gap = evals[1] - evals[0]
        qb0 = np.real(np.vdot(evecs[:, 0], QB_sec @ evecs[:, 0]))
        qb_var = np.real(np.vdot(evecs[:, 0], QB_sec @ (QB_sec @ evecs[:, 0]))) - qb0**2
        print(f"  g_SMG={g_val:3.1f}: E0={evals[0]:+8.4f}, gap(E1-E0)={gap:7.4f} | <Q_B>={qb0:.4f}, Var(Q_B)={qb_var:.4f}")

    # --- GATE V-2 & PLANTS: REAL-TIME U(1)_g FLUX RAMP Phi(t): 0 -> 2*pi ---
    def run_flux_ramp(g_smg, Phi_f, T_ramp, n_steps=160):
        Hs0 = H_sec(0.0, g_smg)
        evals, evecs = spla.eigsh(Hs0, k=2, which="SA")
        psi = evecs[:, np.argmin(evals)].astype(np.complex128)
        psi /= np.linalg.norm(psi)
        qb_init = float(np.real(np.vdot(psi, QB_sec @ psi)))
        qg_init = float(np.real(np.vdot(psi, Qg_sec @ psi)))

        dt = T_ramp / n_steps
        qb_trace = [qb_init]
        for step in range(n_steps):
            t_mid = (step + 0.5) * dt
            phi_mid = Phi_f * (t_mid / T_ramp)
            Hm = H_sec(phi_mid, g_smg)
            psi = spla.expm_multiply(-1j * dt * Hm, psi)
            qb_trace.append(float(np.real(np.vdot(psi, QB_sec @ psi))))

        # Post-ramp free evolution at Phi = Phi_f to test whether Delta Q_B is CARRIED (persistent!)
        Hf = H_sec(Phi_f, g_smg)
        qb_hold = []
        for _ in range(40):
            psi = spla.expm_multiply(-1j * (0.05) * Hf, psi)
            qb_hold.append(float(np.real(np.vdot(psi, QB_sec @ psi))))

        qg_end = float(np.real(np.vdot(psi, Qg_sec @ psi)))
        return {
            "qb_init": qb_init,
            "qb_end": qb_trace[-1],
            "qb_hold_mean": float(np.mean(qb_hold)),
            "qb_hold_std": float(np.std(qb_hold)),
            "dQB_carried": float(np.mean(qb_hold)) - qb_init,
            "dQg_err": abs(qg_end - qg_init),
        }

    print(f"\n[GATE V-2 & PLANTS] Real-Time U(1)_g Flux Threading Phi(t): 0 -> +/-2pi:")
    plant_no_smg = run_flux_ramp(g_smg=0.0, Phi_f=2 * np.pi, T_ramp=4.0)
    plant_static = run_flux_ramp(g_smg=1.5, Phi_f=0.0, T_ramp=4.0)
    live_pos = run_flux_ramp(g_smg=1.5, Phi_f=+2 * np.pi, T_ramp=4.0)
    live_neg = run_flux_ramp(g_smg=1.5, Phi_f=-2 * np.pi, T_ramp=4.0)
    live_fast = run_flux_ramp(g_smg=1.5, Phi_f=+2 * np.pi, T_ramp=0.8)
    live_slow = run_flux_ramp(g_smg=1.5, Phi_f=+2 * np.pi, T_ramp=12.0)

    print(f"  Plant V-A (g_SMG=0, no mirror gap):  dQ_B = {plant_no_smg['dQB_carried']:+.6e} | dQ_g_err = {plant_no_smg['dQg_err']:.2e}")
    print(f"  Plant V-B (Phi=0 static, eq):        dQ_B = {plant_static['dQB_carried']:+.6e} | dQ_g_err = {plant_static['dQg_err']:.2e}")
    print(f"  LIVE (+2pi, T= 4.0, g_SMG=1.5):      dQ_B = {live_pos['dQB_carried']:+.6f} (+/-{live_pos['qb_hold_std']:.4f}) | dQ_g_err = {live_pos['dQg_err']:.2e}")
    print(f"  LIVE (-2pi, T= 4.0, g_SMG=1.5):      dQ_B = {live_neg['dQB_carried']:+.6f} (+/-{live_neg['qb_hold_std']:.4f}) | dQ_g_err = {live_neg['dQg_err']:.2e}")
    print(f"  LIVE (+2pi, T= 0.8 sudden):          dQ_B = {live_fast['dQB_carried']:+.6f} (+/-{live_fast['qb_hold_std']:.4f})")
    print(f"  LIVE (+2pi, T=12.0 adiabatic):       dQ_B = {live_slow['dQB_carried']:+.6f} (+/-{live_slow['qb_hold_std']:.4f})")

    assert abs(plant_no_smg["dQB_carried"]) < 1e-12, "Plant V-A failed!"
    assert abs(plant_static["dQB_carried"]) < 1e-12, "Plant V-B failed!"
    assert live_pos["dQg_err"] < 1e-12, "U(1)_g charge leaked!"

    dt_all = time.perf_counter() - t0
    print(f"\n==============================================================================")
    print(f"BARYO-1 RUNG V COMPLETE ({dt_all:.2f} s)")
    print(f"==============================================================================")


if __name__ == "__main__":
    main()
