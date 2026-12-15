# RELATIONAL-RETURN-ALGEBRA-1: Results (Unseen Volume $L = 6$)

**Date:** 2026-12-15  
**Stake:** `conformance/unify/RELATIONAL_RETURN_ALGEBRA1_STAKE.md` (frozen `73f7d46c`, Amendment 1 `4fc0987a`).  
**Runtime:** `326.97 s` (combined with `EFFECTIVE-CONE-1`).

---

## 1. Gates & Planted Faults (All Green, All Plants Convicted)

- **G-RRA0:** GREEN — `kernel_relational_simd.wasm` vs `kernel_ladder.wasm` bit-exact (`6 * pi/24 = 0.785398163397448`); **P-RRA0** convicted (`5` pulses = `0.654498`).
- **G-RRA1 (Amendment 1):** GREEN — $L = 3$ unitarity `1.01e-13`, Hermiticity `7.42e-15`; $L = 6$ normalized unitarity `3.55e-14` (`PAIR_A` & `PAIR_B`), Hermiticity `3.76e-15` to `4.78e-15`; **P-RRA1** convicted (`5.184`).
- **G-RRA2:** GREEN — null control $Q_u = Q_d$ gives $\|[H_u, H_d]\|_F^2 = 0.00$; **P-RRA2** convicted (`6.357e-4`).
- **G-RRA3:** GREEN — zero-encounter control $\theta = 0$ gives $\|[H_u, H_d]\|_F^2 = 0.00$; **P-RRA3** convicted (`6.357e-4`).

---

## 2. Staked Read at Unseen Volume $L = 6$ (`dim = 864`, $K = 0$, $\theta = \pi/24$, $Q_u = +2/3$, $Q_d = -1/3$)

| Schedule | $\varphi$ | `max_class_xfer` | `dim(A')` | `eig(H_u)` | $D_u D_d$ | $\|[H_u, H_d]\|_F^2$ | $\operatorname{Im}\det[H_u, H_d]$ | Branch |
|---|---:|---:|---:|---|---:|---:|---:|---|
| **`PAIR_A` (1,4)** | `0.73` | `9.7422` | `1` | `[-0.40325, -0.40207, +2.60397]` | `1.105e-8` | `1.281e-5` | `+6.594e-15` | **`PASS-MIX-NO-CP`** |
| **`PAIR_A` (1,4)** | `1.17` | `9.7422` | `1` | `[-0.70858, -0.70714, +1.50434]` | `2.039e-9` | `3.272e-6` | `+4.486e-16` | **`PASS-MIX-NO-CP`** |
| **`PAIR_B` (2,3)** | `0.73` | `9.7421` | `1` | `[-0.40241, -0.40204, +2.60418]` | `5.751e-11` | `1.316e-5` | `+5.803e-16` | `FAIL-SUPERSELECTION` *(on $D_u D_d$ bar)* |
| **`PAIR_B` (2,3)** | `1.17` | `9.7421` | `1` | `[-0.70760, -0.70709, +1.50437]` | `1.752e-11` | `4.737e-6` | `+6.393e-17` | `FAIL-SUPERSELECTION` *(on $D_u D_d$ bar)* |

---

## 3. Verdict & Physics Takeaway

- **`PAIR_A` fires `PASS-MIX-NO-CP` at unseen $L = 6$** under Amendment 1: with zero fitted family matrices, local two-walker encounters shatter `OneClass` locking (`max_class_xfer = 9.74`), generate an irreducible full $M_3(\mathbb{C})$ return algebra (`dim(A') = 1`), split all three eigenvalues (`Du*Dd > 1e-9`), and produce nonzero up-down mixing (`||[Hu, Hd]||^2 = 1.28e-5`, escaping `KeptMixing`).
- **What did not survive volume dilution:** the single-site contact CP determinant (`Im det[Hu, Hd]`) fell from `7.1e-12` ($L=3$) to `6.6e-15` ($L=6$, below the `1e-14` bar), and `PAIR_B`'s light-eigenvalue splitting narrowed to `3.7e-4` ($D_u D_d = 5.75\times 10^{-11} < 10^{-10}$). A lone two-walker contact in an empty periodic box dilutes as $1/L^3$; finite-density many-body encounters (or View B gauge links) are owed for volume-independent light-family splitting and CP.
- **Fair table:** Score remains **15 of 18** (no row moved).
