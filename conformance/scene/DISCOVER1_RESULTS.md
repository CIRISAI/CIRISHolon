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
