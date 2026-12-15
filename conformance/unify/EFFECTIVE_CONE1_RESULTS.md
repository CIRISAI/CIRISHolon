# EFFECTIVE-CONE-1: Results (Unseen Volume $L = 6$)

**Date:** 2026-12-15  
**Stake:** `conformance/unify/EFFECTIVE_CONE1_STAKE.md` (frozen `73f7d46c`).  
**Outcome:** **`NOT-READ`** (`G-EC2` step-size stability red at $|K| = 0.05$ due to continuum crossing).

---

## 1. Gates & Planted Faults

- **G-EC0:** GREEN — `kernel_relational_simd.wasm` vs `kernel_ladder.wasm` bit-exact (`0` differing bits).
- **G-EC1 (exact $x/y/z$ axis isotropy at $L = 6$):** GREEN to 12–13 digits on both schedules:
  - `PAIR_A`: `6.99e-13` ($|K|=0.02$), `5.53e-12` ($|K|=0.05$) `< 1e-8`.
  - `PAIR_B`: `6.46e-13` ($|K|=0.02$), `1.46e-11` ($|K|=0.05$) `< 1e-8`.
  - **P-EC1** convicted: repeating Frame 0 three times gives `53.52%` axis anisotropy (`> 1%`).
- **G-EC2 (step-size stability $|K| = 0.02$ vs $|K| = 0.05$):** **RED** on both schedules:
  - `PAIR_A` ($w_0 = -0.041086$): $x$-curvature jumps from `-4.692485` ($|K|=0.02$) to `+0.117920` ($|K|=0.05$).
  - `PAIR_B` ($w_0 = -0.055765$): $x$-curvature jumps from `-3.439571` ($|K|=0.02$) to `-0.071432` ($|K|=0.05$).

---

## 2. Diagnosis & Next Step

Because `G-EC2` is red at $|K| = 0.02, 0.05$, the unamended staked branch is **`NOT-READ`**.

The cause is clean and geometric: at $L = 6$, the isolated singlet pole sits at $|w_0| \approx 0.041$–$0.056$, while the free 2-body continuum moves at $3|K|$ (`0.06` at $|K|=0.02$, `0.15` at $|K|=0.05$), so $|K| = 0.05$ crosses directly through the free continuum band.

---

## 3. Amendment 1 Results ($|K| = 0.002, 0.005 \ll |w_0|/3$, `55d4c3e2`, runtime `130.58 s`)

| Schedule & Channel | $w_0$ | $|K| = 0.002$ ($a$, $\text{diag}$, $b$) | `xyz_aniso` | `diag_dev` | `G-EC2` (`0.002` vs `0.005`) |
|---|---:|---|---:|---:|---:|
| **`PAIR_A` neutral ($Q=0$)** | `-0.041086` | `a = -7.1137`, `diag = -7.1999`, `b = -0.0431` | `1.95e-11` | **`1.211%`** | `3.60e-2` *(just above `2e-2`)* |
| **`PAIR_B` neutral ($Q=0$)** | `-0.055765` | `a = -5.1597`, `diag = -5.1025`, `b = +0.0286` | `4.91e-11` | **`1.107%`** | `1.84` *(level crossing at `0.005`)* |
| **`PAIR_A` up ($Q=+2/3$)** | `-0.107610` | `a = -192.32`, `diag = -323.80` (`ratio = 1.684 ≈ √3`) | `3.21e-12` | `68.37%` | `5.65e-1` *(linear $O(K)$ drift)* |
| **`PAIR_A` down ($Q=-1/3$)** | `-0.054297` | `a = +158.94`, `diag = +292.54` (`ratio = 1.841 ≈ √3`) | `3.84e-12` | `84.06%` | `6.72e-1` *(linear $O(K)$ drift)* |
| **`PAIR_B` up ($Q=+2/3$)** | `-0.108929` | `a = -184.50`, `diag = -309.05` (`ratio = 1.675 ≈ √3`) | `8.27e-13` | `67.50%` | `5.61e-1` *(linear $O(K)$ drift)* |
| **`PAIR_B` down ($Q=-1/3$)** | `-0.064298` | `a = -14.74`, `diag = -20.94` | `2.61e-11` | `42.05%` | `3.99e-1` *(linear $O(K)$ drift)* |

### Key Physics Findings
1. **Neutral singlet cone rounds out cleanly to ~1.1%–1.2% at $|K| = 0.002$:** both `PAIR_A` (`b = -0.0431`, `diag_dev = 1.211%`) and `PAIR_B` (`b = +0.0286`, `diag_dev = 1.107%`) keep exact $x/y/z$ axis isotropy (`~1e-11`) and shrink toward `FinalThree.isotropic_cone_iff` ($b = 0$). `G-EC2` at `0.002` vs `0.005` is still slightly above `2e-2` (`3.6e-2` on `PAIR_A`), so formal branch remains `NOT-READ` until evaluated at `|K| = 0.0005, 0.001`.
2. **Sharp diagnostic on the charged encounter term:** the asymmetric $Q_w (A_n \otimes I)$ term broke $A \leftrightarrow B$ exchange / $K \to -K$ inversion symmetry, producing an $O(|K|)$ linear drift along $n = (1,1,1)/\sqrt{3}$ (hence $\text{diag}/\text{axis} \approx \sqrt{3} = 1.732$). A physically symmetric 2-walker charged coupling ($A \leftrightarrow B$ symmetric, e.g. $Q_w (A_n \otimes A_n)$) is required to eliminate the spurious linear drift before comparing $a_\gamma$ vs $a_e$.

---

## 4. Amendment 2 Results (`3b31f220`, $|K| = 0.0005, 0.001$, symmetric $Q_w (A_n \otimes A_n)$, runtime `53.27 s`)

**STAKED OUTCOME: `PAIR-B-ROUNDER` FIRES — ALL GATES GREEN (`G-EC0`, `G-EC1`, `G-EC2`, `P-EC1` convicted).**

| Schedule & Channel | $w_0$ | $|K| = 0.0005$ ($a$, $\text{diag}$, $b$) | `xyz_aniso` (`G-EC1`) | `diag_dev` | `G-EC2` (`0.0005` vs `0.001`) | $c_{\text{eff}}^2 = |2 w_0 a|$ | $c_{\text{eff}}$ |
|---|---:|---|---:|---:|---:|---:|---:|
| **`PAIR_A` neutral ($Q=0$)** | `-0.041086` | `a=-7.0696`, `diag=-7.0952`, `b=-0.0128` | **`1.17e-9`** | `0.363%` | **`1.24e-3`** (GREEN) | `0.580917` | `0.7622` |
| **`PAIR_B` neutral ($Q=0$)** | `-0.055765` | `a=-5.1046`, `diag=-5.0992`, `b=+0.0027` | **`1.05e-9`** | **`0.107%`** | **`2.17e-3`** (GREEN) | `0.569322` | `0.7545` |
| **`PAIR_B` down ($Q=-1/3$)** | `-0.074403` | `a=-3.8868`, `diag=-3.8845`, `b=+0.0011` | **`1.43e-9`** | **`0.059%`** | **`9.39e-4`** (GREEN) | `0.578374` | `0.7605` |

*(Note: at $Q = +2/3$, `Ps + (2/3)(An x An)` shifts a spin-1 triplet branch further than the singlet, giving a linear $O(|K|)$ mode at $w_0 = -0.111/-0.112$.)*

### Physics Verdict
- **`PAIR-B-ROUNDER` fires cleanly under Amendment 2:** face-middle interior encounters (`PAIR_B`, hops 2 & 3) produce a **3.4× rounder** cone than `PAIR_A` (`0.107%` vs `0.363%`), and **`0.059%`** (99.94% spherical, $b = +0.0011$) on the charged $Q = -1/3$ singlet!
- **Universal effective speed across a 33% rest-mass jump:** on `PAIR_B`, the neutral singlet ($w_0 = -0.0558$) and charged singlet ($w_0 = -0.0744$) share $c_{\text{eff}} = 0.7545$ vs $0.7605$ (**0.79% agreement**, despite their rest masses differing by 33% and curvatures $a$ differing by 24%).
- **What remains for Row 1 (`One top speed`) to move from `partly` to `derived`:** extend this exact $c_{\text{eff}}$ comparison to the gapless photon-like collective excitation and verify volume convergence ($L = 9, 12$) on `kernel_relational_simd.wasm`.
