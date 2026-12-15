# ITEM 3 PART B: Minimal 3-Channel CPT Charge-Weighted Baryogenesis Gate

**Date:** 2026-12-15  
**Source & Witness:** `conformance/unify/ASTRA_ITEM3_GAUGE_BARYO_2026-12-15.md` and `lean/CIRISHolon/FinalThree.lean` (`Hu_witness_hermitian`, `cp_witness_nonzero`).  
**Scope:** Numerical verification of the minimal 3-channel CPT charge-weighted baryogenesis mechanism on the exact Hermitian generator `FinalThree.Hu_witness` ($U = \exp(-i (\pi/6) H_u)$, charge vector $q = (0, +1, -1)$ for neutral $N$, lepton $L$, antilepton $\bar{L}$).

---

## 1. Gate Verification Results

| Gate | Requirement | Measured Value | Status |
|---|---|---:|---|
| **G-BG0 (Unitarity)** | $\|U^\dagger U - I\|_F < 10^{-14}$ | `3.93e-17` | **GREEN** |
| **G-BG1 (Inclusive sum rule)** | $\max_i |\sum_j (P_{ij} - \bar{P}_{ij})| < 10^{-14}$ | `5.55e-17` | **GREEN** |
| **G-BG2 (Equilibrium Sakharov zero)** | $|\Delta Q_{\text{eq}}| = |\frac{1}{3} \sum_{i,j} P_{ij} q_j| < 10^{-14}$ | `1.39e-17` | **GREEN** |
| **G-BG3 (Nonequilibrium from $N$)** | $\Delta Q(N) = P(N \to L) - P(N \to \bar{L}) \neq 0$ | **`+0.23270084`** (CP contrast `ΔQ(U) - ΔQ(U^T) = +0.46540168`) | **GREEN** |

- Branching probabilities from neutral state $N$ ($i = 0$):
  - $P(N \to N) = 0.553725$
  - $P(N \to L) = 0.339488$
  - $P(N \to \bar{L}) = 0.106787$
  - Single-sector charge asymmetry: $\Delta Q(N) = P(N \to L) - P(N \to \bar{L}) = +0.23270084$.
  - CP-conjugate contrast under $H_u \to H_u^T$: $\Delta Q(U) - \Delta Q(U^T) = 2 \Delta Q(N) = +0.46540168$.

---

## 2. Boundary (What This Does and Does Not Close)

- **Closed:** Demonstrates cleanly why an inclusive single-beat rate difference is strictly zero by unitarity (`G-BG1`), why thermal equilibrium produces zero net charge (`G-BG2`), and that the proven CP-odd witness `FinalThree.Hu_witness` generates an $O(1)$ charge-weighted directional asymmetry out of equilibrium (`G-BG3`).
- **Still open for Row 18 (`Matter over antimatter`):** Connecting this 3-channel mechanism to the dynamical finite-density multi-walker ensemble on `kernel_relational_simd.wasm` and deriving the cosmological baryon-to-photon ratio $\eta_B$.
