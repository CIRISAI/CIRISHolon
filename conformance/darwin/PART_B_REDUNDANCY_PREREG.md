# PART-B (`REDUNDANCY-WATER-1`) — Pre-Registration Freeze (COMMIT 1 ONLY — NOT YET RUN)

*Date frozen: 2026-11-29. Uses the exact `holon_closure::redundancy` reader implemented and plant-verified in PR #46 (`cargo test -p holon-closure`: shared `R = 4`, private `R = 1`, null `R = 0`, constant-guard `R = 0`). Left UNMERGED and UNRUN for human review before execution.*

---

## 1. Carrier & Disjoint Fragment Partition (Fixed *A Priori*)

- **Carrier:** In-repo monoatomic tetrahedral water simulator `holon_render::mw_water::MwSim` (`N = 512` molecules, periodic cubic box of edge $L$, fixed seed `seed = 20261129`), integrated at constant volume (NVT thermostat) for:
  - **Arm 1 (Equilibrium Liquid):** $T = 300\text{ K}$, `500` burn-in steps, `2,000` recorded steps (`dt` fixed to `MwSim` default).
  - **Arm 2 (Freezing / Ordering):** $T = 205\text{ K}$, `200` burn-in steps, `2,000` recorded steps.
  *(Note: The `slow1/T293_seed0` external MD walks are outside git and not present on this host; `MwSim` is in-repo, deterministic, and identical to the `FREEZE-1` carrier.)*
- **Disjoint Consumer Fragments ($M = 8$):** Partition the periodic cubic box $[0, L)^3$ into **$2 \times 2 \times 2 = 8$ disjoint spatial octants** $O_0, \dots, O_7$.
- **Per-Octant Observable Vector $F_j(t)$ (6 columns per octant $j$):**
  1. Local particle number density $\rho_j(t) = N_j(t) / (L/2)^3$
  2. Local mean momentum components $(p_{x,j}(t), p_{y,j}(t), p_{z,j}(t))$
  3. Local mean tetrahedral order $q_{\text{tet}, j}(t)$
  4. Local mean H-bond / 4-neighbor count $n_{\text{hb}, j}(t)$

---

## 2. Exact `holon_closure::redundancy` Parameters (Frozen)

- **`Question`:** `lag = 1`, `horizon = Horizon::Future`, `folds = Folds::TimeBlocks { k: 4 }`, `ridge = Ridge::HBOND` (`lambda_rel = 1e-3`, `MeanOfFolds`).
- **Margin:** `margin = 0.20` (null-anchored threshold $\tau = \max(0.20, \max_j \max(0, r_{j,\text{null}}) + 0.20)$).
- **Non-self exclusion:** When testing a target sector $S(t)$ defined on octant $0$, `redundancy` is evaluated ONLY over the **7 disjoint non-self octants** $F_1, \dots, F_7$ (so self-inclusion cannot trivially score $R \ge 1$). For box-wide Fourier modes $\mathbf{k}_{\min}$, all 8 disjoint octants are tested (each octant sees only $1/8$ of the box).
- **Companion `Unique` gate:** Evaluated via `holon_closure::removable::increment` on the exact same `Question` and `Unit`s.

---

## 3. Non-Constant Target Sectors & Frozen Stakes (All 4 Predictions Frozen)

Because exact box-total momentum is constant ($\mathrm{Var}(P_{\text{tot}}) = 0$, guarded to `R = 0` in `holon-closure`), hydrodynamic conservation is tested on the **dynamically fluctuating lowest non-zero wavevector mode** $\mathbf{k}_{\min} = (2\pi/L, 0, 0)$ (and local face-flux exchange):

| # | Arm | Candidate Sector $S(t)$ | Non-Self Fragments | Frozen `Redundancy` Stake ($R_\delta$) | Reason |
|---|---|---|---|---|---|
| **S1** | `300 K` Liquid | Lowest-$k$ hydrodynamic density mode $\mathrm{Re}\,\rho_{\mathbf{k}_{\min}}(t)$ | `8` octants | **$R_\delta \ge 2$** | Long-wavelength conserved-density acoustic mode spans all octants |
| **S2** | `300 K` Liquid | Lowest-$k$ hydrodynamic momentum mode $\mathrm{Re}\,j_{x,\mathbf{k}_{\min}}(t)$ | `8` octants | **$R_\delta \ge 2$** | Long-wavelength conserved-momentum mode spans all octants |
| **S3** | `300 K` Liquid | Octant-0 local H-bond count $n_{\text{hb}, 0}(t)$ | `7` other octants | **$R_\delta < 2$** | Short-range uncarried sector in equilibrium liquid |
| **S4** | `205 K` Freezing | Octant-0 local tetrahedral order $q_{\text{tet}, 0}(t)$ | `7` other octants | **$R_\delta \ge 2$** | Long-range crystalline ordering propagates across octants |
| **P1** | `300 K` Liquid | Half-rolled time-shifted plant `S1.roll(T/2)` | `8` octants | **$R_\delta = 0$** | Null plant must read zero |

---

## 4. Explicit Kills (What Stops Step 3)

1. **If `S1` OR `S2` reads $R_\delta < 2$** (hydrodynamic conserved modes fail to read as redundant across disjoint spatial octants): **Part B FAILS** — carriage is NOT redundancy on this carrier, and the 3-column runtime certificate (Step 3) does **NOT** proceed.
2. **If `S3` reads $R_\delta \ge 2$** (short-range liquid H-bond count reads as redundant across disjoint non-self octants): **Part B FAILS** — the redundancy reader fails to reject the known uncarried liquid sector.
3. **If `P1` reads $R_\delta \ge 1$:** **INVALID** — null floor failed.
4. **Honest caveats retained:**
   - Passing `S1`–`S4` on `MwSim` is a **calibration/kill check** on known water regimes (since the liquid vs. freezing classification is already known); it authorizes building the 3-column runtime certificate (`unique`, `redundancy`, `remainder`) **only together with a shared-seam gate** (since two fragments sharing a common-mode fault agree on that fault) and subject to `LESSONS.md` Rule 18 (price $\ne$ realised cost).
