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

Because `G-EC2` is red, the staked branch is **`NOT-READ`** (no diagonal roundness verdict is claimed at $L = 6$).

The cause is clean and geometric: at $L = 6$, the isolated singlet pole sits at $|w_0| \approx 0.041$–$0.056$, while the free 2-body continuum moves at $3|K|$ (`0.06` at $|K|=0.02$, `0.15` at $|K|=0.05$), so the probe step $|K| = 0.05$ crosses directly through the free continuum band. An Amendment 1 setting the probe window strictly inside the gap ($|K| = 0.002, 0.005 \ll |w_0|/3$) is owed before taking the $L = 6$ diagonal-roundness read.
