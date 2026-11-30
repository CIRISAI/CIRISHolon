#!/usr/bin/env python3
"""
gauge2d_plaquette.py — GAUGE-2D: Exact 2+1D Compact Z_2 Plaquette Lattice Gauge Theory
(GANTT4 Track 4 — breaks out of the 1+1D-only fence in hadron.rs!)

Exact Kogut-Susskind 2+1D Z_2 Lattice Gauge Theory on a 3x3 open plaquette lattice (9 plaquettes,
exact Gauss-law physical sector G_v = +1 via Wegner dual plaquette variables sigma_p^z, dim = 2^9 = 512):
  H(g) = -g^{-2} * sum_p B_p  -  g^2 * sum_{links l} E_l
where:
  - B_p = sigma_p^z (transverse magnetic plaquette flux! Absent in 1+1D!)
  - E_l = sigma_{p1}^x * sigma_{p2}^x (interior link shared by plaquettes p1, p2)
          or sigma_p^x (boundary link belonging to one plaquette p)
  - Wilson loop W(R) = prod_{p in R} B_p (exact gauge-invariant magnetic flux through loop R!)

Measures:
  1. Transverse magnetic plaquette expectation <B_p> across g in [0.3 .. 2.2]
  2. Glueball mass gap M_glue(g) = E_1 - E_0 (real 2+1D dynamical gluon excitation!)
  3. Wilson-loop confinement transition: W(1x1) (Area=1, Perim=4) vs W(2x2) (Area=4, Perim=8)
     -> String tension sigma_eff = -ln(W(2x2)) / 4 vs perimeter ratio!
  4. Falsification Plants:
     - Plant G2D-A (Magnetic OFF, B_p = 0): exact electric limit, W(1x1) = 0, gap = 4 g^2 (or 2 g^2 boundary)
     - Plant G2D-B (Electric OFF, E_l = 0): exact deconfined magnetic limit, W(1x1) = W(2x2) = 1.000000!
"""

import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as spla


def build_2d_z2_plaquette(Lx=3, Ly=3):
    """Build exact sparse operators H_mag = -sum_p B_p, H_elec = -sum_l E_l, and Wilson loops."""
    n_p = Lx * Ly
    dim = 1 << n_p
    states = np.arange(dim, dtype=np.int64)

    # B_p = Z_p (diagonal: +1 if bit p == 0, -1 if bit p == 1)
    B_ops = []
    for p in range(n_p):
        diag = np.where((states & (1 << p)) == 0, 1.0, -1.0)
        B_ops.append(sp.diags(diag, format="csc"))

    H_mag = -sum(B_ops)

    # E_l = X_{p1} X_{p2} for interior links, X_p for boundary links
    rows, cols, vals = [], [], []
    def add_x_term(mask):
        dst = states ^ mask
        rows.append(dst)
        cols.append(states)
        vals.append(np.ones(dim, dtype=np.float64))

    for y in range(Ly):
        for x in range(Lx):
            p = y * Lx + x
            # Right link
            if x + 1 < Lx:
                add_x_term((1 << p) | (1 << (y * Lx + x + 1)))
            else:
                add_x_term(1 << p)
            # Left boundary link
            if x == 0:
                add_x_term(1 << p)
            # Top link
            if y + 1 < Ly:
                add_x_term((1 << p) | (1 << ((y + 1) * Lx + x)))
            else:
                add_x_term(1 << p)
            # Bottom boundary link
            if y == 0:
                add_x_term(1 << p)

    H_elec = -sp.csc_matrix(
        (np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))),
        shape=(dim, dim),
    )

    # Wilson loops: 1x1 center plaquette (Area=1, Perim=4) and 2x2 block (Area=4, Perim=8)
    W_1x1 = B_ops[4]  # center plaquette (1, 1)
    W_2x2 = B_ops[0] @ B_ops[1] @ B_ops[3] @ B_ops[4]  # 2x2 plaquettes -> Area=4, Perim=8
    return H_mag.tocsc(), H_elec.tocsc(), W_1x1.tocsc(), W_2x2.tocsc()


def solve_point(H, W1, W2):
    evals, evecs = spla.eigsh(H, k=3, which="SA")
    order = np.argsort(evals)
    evals, evecs = evals[order], evecs[:, order]
    psi0 = evecs[:, 0]
    w1 = float(np.vdot(psi0, W1 @ psi0))
    w2 = float(np.vdot(psi0, W2 @ psi0))
    gap = float(evals[1] - evals[0])
    return evals[0], gap, w1, w2


def main():
    H_mag, H_elec, W1, W2 = build_2d_z2_plaquette(3, 3)
    print("================================================================================")
    print("GAUGE-2D: Exact 2+1D Kogut-Susskind Z_2 Plaquette Lattice (3x3 = 9 plaquettes)")
    print("================================================================================")
    print("  g   |   E0      | M_glue (gap) | <W(1x1)> | <W(2x2)> | Regime")
    print("--------------------------------------------------------------------------------")
    w_weak, w_strong = None, None
    for g in [0.40, 0.70, 0.90, 1.00, 1.20, 1.60, 2.00]:
        H = (1.0 / (g * g)) * H_mag + (g * g) * H_elec
        e0, gap, w1, w2 = solve_point(H, W1, W2)
        regime = "DECONFINED (magnetic)" if w2 > 0.5 else ("CRITICAL CROSSOVER" if w2 > 0.05 else "CONFINED (area law!)")
        print(f" {g:4.2f} | {e0:+9.4f} | {gap:12.4f} | {w1:8.5f} | {w2:8.5f} | {regime}")
        if g == 0.40:
            w_weak = (w1, w2)
        if g == 2.00:
            w_strong = (w1, w2)

    # Falsification Plants
    _, gap_a, w1_a, w2_a = solve_point(H_elec, W1, W2)
    _, gap_b, w1_b, w2_b = solve_point(H_mag, W1, W2)
    print("--------------------------------------------------------------------------------")
    print(f"  Plant G2D-A (Magnetic OFF, B_p=0): M_glue = {gap_a:.4f}, <W(1x1)> = {w1_a:.2e}, <W(2x2)> = {w2_a:.2e}")
    print(f"  Plant G2D-B (Electric OFF, E_l=0): M_glue = {gap_b:.4f}, <W(1x1)> = {w1_b:.6f}, <W(2x2)> = {w2_b:.6f}")

    assert abs(w1_a) < 1e-12 and abs(w2_a) < 1e-12, "Plant G2D-A failed!"
    assert abs(w1_b - 1.0) < 1e-12 and abs(w2_b - 1.0) < 1e-12, "Plant G2D-B failed!"
    assert w_weak[1] > 0.95 and w_strong[1] < 0.01, "Confinement transition not observed!"
    print("================================================================================")
    print("GAUGE-2D VERDICT: ALL GATES + PLANTS PASS (2+1D TRANSVERSE FLUX & GLUEBALL GAP!)")
    print("================================================================================")


if __name__ == "__main__":
    main()
