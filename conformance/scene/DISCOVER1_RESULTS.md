# DISCOVER-1 — Results (Hail Mary #1: Blind Kolmogorov Breakdown Discovery)

*Recorded 2026-11-28 on branch `discover1/hail-mary-1`.*
- **Preregistration:** `conformance/scene/DISCOVER1_PREREG.md` (`dc740c6`, `ADMITTED`).
- **Instrument:** `conformance/scene/discover1.py` (`16 × 16` pseudo-spectral 2D incompressible Kolmogorov Navier–Stokes RK4 solver, `k_f = 2`, `A = 1.0`).
- **Raw log:** `conformance/scene/discover1_raw.jsonl`.

---

## 1. Scorecard (Honest Kill)

| Stake | Verdict | Measurement |
|---|---|---|
| **D2 — Circular-shift null plant (`P-OSC`)** | **MET** | **`10/10` (100%)** decoupled cosine oscillators rejected under `3 × max_null` (`20` circular shifts) — confirming circular-shift nulls fix the oscillatory autocorrelation leak seen in `select1_hetero`. |
| **D1 — Blind discovery recall** (`>= 2/3` and `> energy`) | **KILLED** | `SELECT-1` recall: **`0/3`** (predicted `[(3,-3), (4,4), (4,-4)]`) vs. energy-only baseline **`2/3`** (`[(1,0), (1,2), (1,-2)]`) against true supercritical breakdown modes `[(1,0), (0,1), (1,2)]`. |
| **D3 — Two-portion closure-defect reduction** (`<= 0.50`) | **KILLED** | `defect_aug / defect_coarse = 1.0000` (the high-`k` modes picked by `SELECT-1` carry zero macro transfer at `Re_super`). |

---

## 2. Diagnosis (What This Kills and What It Teaches)

1. **Why naive linear `SELECT-1` failed on a sub-critical decaying pilot:** At `ν = 0.08` (laminar stable), both the macro closure defect `e_t` and high-`k` modes `(3,-3), (4,±4)` decay monotonically on fast viscous timescales. Regressing `e_{t+1}` on `|a_m(t)|²` locked onto the shared **viscous-decay envelope** (a common decay clock) rather than the quadratic advection triad `(1, 0) + (0, 2) → (1, 2)` that drives the supercritical instability. Meanwhile, the energy-only baseline hit `2/3` simply because low-`k` modes have the smallest viscous damping `ν k²`.
2. **Impact on Object A″:** This is a **clean, honest negative** against using linear `SELECT-1` on unforced/decaying sub-critical closure defects as a blind PDE instability oracle. To discover nonlinear breakdown modes blindly, a selector must read the **quadratic/triadic coupling structure** (or operate on a *statistically stationary* driven baseline where viscous decay cannot act as a confounding clock).
3. **Methodological win (`D2`):** Circular-shift nulls rejected `10/10` decoupled deterministic oscillators cleanly.


---

## 3. Amendment 1 Re-Attack (Unread `k_f = 3`, `24 × 24` Stationary Pilot — `37bd6a1`)

*Original `k_f = 2` (`16 × 16`) carrier marked **SPENT** (`M-RETRODICTION-AS-PREDICTION`, log preserved at `discover1_v1_raw.jsonl`). Amendment 1 ran on a fresh, unread `k_f = 3`, `24 × 24` grid with a statistically stationary sub-critical pilot (`ν = 0.06`, i.i.d. isotropic white kicks `σ = 0.08`) and same-step instantaneous drain `e_t`.*

| Stake | Verdict | Measurement (Amendment 1) |
|---|---|---|
| **D2 — Plants (`P-OSC` & `P-TRIAD`)** | **MET** | `P-OSC`: **`10/10` (100%)** rejected; `P-TRIAD`: **`10/10` (100%)** accepted — **instrument verified clean.** |
| **D1 — Blind discovery recall (`>= 3/5`, `>= energy`)** | **KILLED** | `SELECT-1` recall: **`1/5`** (`[(1,-5), (5,-4), (5,4), (1,1), (4,-1)]`, with **all top-5 returning `carried = false`**) vs. energy-only **`2/5`** (`[(1,0), (1,-3), (1,3), (2,0), (0,1)]`) against true supercritical breakdown modes `[(0,1), (1,0), (1,1), (1,-1), (2,-1)]`. |
| **D3 — Two-portion closure-defect reduction (`<= 0.50`)** | **KILLED** | `defect_aug / defect_coarse = 1.0000`. |

### Final Verdict on Hail Mary #1 (Two Independent Kills)
With both plants firing `10/10`, Amendment 1 gives a clean, mechanism-identified **KILL** of single-mode `SELECT-1` as a blind sub-critical PDE instability predictor:
- **Exact mechanism (`SceneCert.lean` `marginals_match_joint_differs`):** 2D Navier–Stokes advection into `(0, k_f)` is a **bilinear triad joint** `ω_p · ω_q` (`p + q = (0, k_f)`). Under an uncorrelated isotropic sub-critical bath, no single-mode marginal `|ω_m|²` carries linear signal about the signed triad flux (hence `carried = false` on all top-5 modes).
- **Consequence for Object A″:** Single-mode marginal compression cannot blindly discover nonlinear PDE breakdown modes from a sub-critical bath; any discovery selector for nonlinear PDEs must search over **joint/triad observables** (`ω_p ω_q`), not single-mode marginals.


---

## 4. Amendment 2 Re-Attack (`d = 1 → d = 2` Joint Triad Escalation, `5acdf5d`)

*Fresh seed `0xD15C_A303` / `0xD15C_A304` (`k_f = 3`, `24 × 24`). Tested whether escalating
to `d = 2` momentum-conserving joint pairs `J_{p,q}(t) = |ω_p(t) · ω_q(t)|` (`p + q = (0, 3)`)
on the sub-critical stationary bath predicts the supercritical breakdown modes.*

| Stake | Verdict | Measurement (Amendment 2) |
|---|---|---|
| **D2-A2 — Plants (`P-OSC` & `P-TRIAD`)** | **MET** | `P-OSC`: **`10/10`** rejected; `P-TRIAD`: **`10/10`** accepted. `d = 2` found **`4` carried triads** in the sub-critical bath (top carried: `[(-2,6),(2,-3)]` at `104.8 bits`, `[(-1,5),(1,-2)]` at `34.6 bits`). |
| **D1-A2 — Joint-escalated supercritical recall (`>= 3/5`)** | **KILLED** | `recall_d1 = 0/5`, `recall_d2 = 0/5` (`d2_modes = [(3,-2),(3,1),(2,-6),(2,-3),(1,-5),(1,-2)]` vs. true supercritical inverse-cascade modes `[(1,0),(0,1),(1,-1),(1,1),(2,1)]`). |
| **D3-A2 — Supercritical defect reduction (`<= 0.50`)** | **KILLED** | `defect_aug / defect_coarse = 1.0009`. |

### What All Three Reads (`v1`, `A1`, `A2`) Together Prove
1. **Within a regime, `d = 1 → d = 2` escalation works:** on the stationary sub-critical bath, `d = 2` joint triads cleanly detected `4` active momentum-conserving triads (`104.8` and `34.6` bits above circular-shift null).
2. **Across a bifurcation (`Re_pilot < Re_crit < Re_super`), carried sets DO NOT transfer:** the sub-critical white-noise bath is dominated by high-`k` scattering triads, whereas the supercritical 2D Navier–Stokes attractor is dominated by the `|k| = 1` inverse energy cascade. This is a clean, three-read confirmation that **a carried set is a price in a regime** — it cannot be extrapolated across a phase transition without re-running the gate in the target regime.
