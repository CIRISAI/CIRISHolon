# ACD-1 Results — Separating A″, C, and D on 2D Gray–Scott Reaction–Diffusion

*Frozen preregistration: `ACD1_PREREG.md` (`b381751`, `ADMITTED`). Hardware: NVIDIA GeForce
RTX 4090 Laptop GPU (CuPy `13.6.0`, `float64`, `128 x 128` grid). Total GPU wall: `62.77 s`.*

## 1. Stake Verdict Summary

| Stake | Test | Frozen Bar | Measured | Verdict |
|---|---|---|---|---|
| **S1** | Tool calibration plants (`test_factors_tool.py`) | `4/4` pass | `4/4` (`P-CONSERVED`, `P-DISJOINT`, `P-AUTONOMOUS` `293×` blind margin, `P-BILINEAR` `d1=[] -> d2=['a*b']`) | **MET** |
| **S2** | Exp 1 (`A″` vs `C` on conserved `u_mass`, `R1` vs `R0`) | `R1 >= 1` carried & `>= 10%` red; `R0 = 0` carried | `R1`: `6/6` carried, max red **`89.35%`** (`var_v`: `ΔDL = 969.23` vs `46.36`); `R0`: `1` carried (`var_v`) because `R0` formed `25.7%` active pattern area | **FAILED (R0 control defect)** |
| **S3** | Exp 2 (`A″` vs `D` multi-consumer sweep, `u_1..u_6` in `R1`) | Mean pairwise Jaccard `>= 0.50` & `maj >= 1` | Mean Jaccard = **`0.5118`**, `6/6` intersection = `['grad_u2', 'grad_v2', 'lap_v2']`, `>= 5/6` majority = `5` features | **MET (`A″` fires)** |
| **S4** | Exp 3 (Zero-consumer blind `s*` in `R1`) | Blind top-1 `s*` in `majority_core` (`>= 4/6`) | Blind `s* = active_area` (`r2_self = 0.5596`, `asym = 0.0155`, `score = 0.0086`) carried by **`5/6`** unseen consumers | **MET (`A″` wins)** |

## 2. Detailed Measurements

### 2.1 Experiment 1 — Conserved-Balance Consumer `u_mass`
- **R1 (`F = 0.026, k = 0.051`, driven spatiotemporal chaos, `30.15 s`):**
  Baseline conserved balance `w` alone gives held-out `R² = 0.9449`. Adjoining non-conserved
  structural summaries raises `R²` to **`0.9973`** (`89.35%` defect reduction on `var_v` alone):
  - `var_v`: `ΔDL = 969.23` bits (`thr = 46.36`), defect reduction **`+89.35%`**
  - `active_area`: `ΔDL = 688.43` bits (`thr = 79.91`), defect reduction **`+79.62%`**
  - `grad_u2`: `ΔDL = 343.95` bits (`thr = 45.29`), defect reduction **`+54.83%`**
  - `grad_v2`: `ΔDL = 275.42` bits (`thr = 52.33`), defect reduction **`+47.08%`**
  - `lap_v2`: `ΔDL = 168.58` bits (`thr = 46.19`), defect reduction **`+32.26%`**
  - `skew_v`: `ΔDL = 61.72` bits (`thr = 47.59`), defect reduction **`+13.29%`**
- **R0 (`F = 0.025, k = 0.055`, intended control, `32.62 s`):**
  Failed as a homogeneous control: `(0.025, 0.055)` lies inside the Gray–Scott pattern-forming
  band (`mean(v) = 0.1567`, `mean(var_v) = 0.00868`, `mean(active_area) = 0.2571`), so `var_v`
  was legitimately carried (`d1 = ['var_v']`). Recorded honestly as a control-regime defect on
  `S2`; a clean homogeneous control (`F = 0.010, k = 0.065`, where `v -> 0`) requires an
  explicit Amendment 1 if re-tested.

### 2.2 Experiment 2 — Multi-Consumer Sweep (`u_1..u_6` in `R1`)
| Consumer | `R²` baseline → all | `d = 1` carried | `d = 2` products (vertical recursion) |
|---|---|---|---|
| `u_mass` | `0.945 → 0.997` | `grad_u2, grad_v2, var_v, active_area, lap_v2` | `[]` |
| `u_fuel` | `0.761 → 0.988` | `grad_u2, grad_v2, var_v, skew_v, active_area, lap_v2` | `[]` |
| `u_rxn` | `0.544 → 0.976` | `grad_u2, grad_v2, var_v, active_area, lap_v2` | `[]` |
| `u_ent` | `0.404 → 0.896` | `grad_u2, grad_v2, var_v, active_area, lap_v2` | `5` bilinear pairs (`grad_u2*var_v`, `grad_v2*active_area`, …) |
| `u_spec` | `0.026 → 0.837` | `grad_u2, grad_v2, lap_v2` | `7` bilinear pairs (`grad_u2*grad_v2`, `var_v*lap_v2`, …) |
| `u_peak` | `0.048 → 0.609` | `grad_u2, grad_v2, var_v, skew_v, active_area, lap_v2` | `6` bilinear pairs (`grad_u2*lap_v2`, `var_v*lap_v2`, …) |

- **Exact `6/6` intersection core:** `['grad_u2', 'grad_v2', 'lap_v2']` (interface energy & curvature).
- **`>= 5/6` majority core:** `['active_area', 'grad_u2', 'grad_v2', 'lap_v2', 'var_v']`.
- **Mean pairwise Jaccard:** **`0.5118`** (`>= 0.50` bar MET; `D` kill `< 0.25` rejected).

### 2.3 Experiment 3 — Zero-Consumer Blind Ranker (`R1`)
| Rank | Candidate | `self_closure_r2` | `time_asym` | `rent_closure_score` | Carried by unseen consumers |
|---|---|---|---|---|---|
| **1 (blind `s*`)** | **`active_area`** | `0.5596` | `0.0155` | **`0.0086`** | **`5/6`** (`u_mass, u_fuel, u_rxn, u_ent, u_peak`) |
| 2 | `skew_v` | `0.6751` | `0.0104` | `0.0070` | `2/6` |
| 3 | `lap_v2` | `0.9560` | `0.0018` | `0.0018` | `6/6` |
| 4 | `var_v` | `0.9428` | `0.0016` | `0.0015` | `5/6` |
| 5 | `grad_v2` | `0.9679` | `0.0010` | `0.0010` | `6/6` |
| 6 | `grad_u2` | `0.9670` | `0.0010` | `0.0010` | `6/6` |

## 3. Interpretation
- **Against `C`:** In driven Gray–Scott chaos (`R1`), non-conserved pattern structure (`var_v`,
  `active_area`, `grad_u2`, `grad_v2`, `lap_v2`) cuts the closure defect of the pure
  conservation-balance consumer `u_mass` by **`89.35%`** (`969` bits above circular-shift null).
  (Caveat: `S2` formally failed because `R0` also formed patterns; an Amendment 1 homogeneous
  control is needed to formally clear `S2`.)
- **Against `D`:** Six distinct macro consumers (mass balance, fuel flux, reaction rate,
  entropy, high-k spectrum, peak amplitude) converge on a **shared `6/6` non-conserved core**
  (`grad_u2, grad_v2, lap_v2`) with mean Jaccard **`0.5118`**, and the **zero-consumer blind
  ranker** (`self_closure_r2 * time_asym`) selected `active_area` #1 — which turned out to be
  carried by **`5/6`** unseen consumers.
- **Note on why `u_mass` depends on `var_v` in Gray–Scott:** Exact spatial integration of
  `du/dt + dv/dt = F(1 - u) - (F + k)v` is linear in `(⟨u⟩, ⟨v⟩)` instantaneously, so at lag
  `Δt = 20` steps (`STRIDE = 20`), the nonlinear `u v^2` coupling over the 20-step finite-lag
  window makes `M(t+20) - M(t)` depend on the unresolved spatial variance `Var(v)` and
  interface structure — an exact dynamical instance of `nonfactoring_iff_not_closed` at finite
  coarse cadence `τ = 20`.

---

## 4. Amendment 1 Results (Fresh Seed `0x4143_4431_0002`, True Homogeneous `R0'`)

*Frozen amendment: `ACD1_AMENDMENT_1.md` (`29e3010`, `ADMITTED`). Total GPU wall: `61.89 s`.*

| Stake | Test | Frozen Bar | Measured | Verdict |
|---|---|---|---|---|
| **S2-A1** | Exp 1 (`A″` vs `C` on conserved `u_mass`, `R1'` vs `R0'`) | `R0'` `mean(active_area) < 0.001` & `0` carried; `R1'` `>= 1` carried & `>= 10%` red | `R0'`: `mean(active_area) = 0.000000`, `0/6` carried (`[]`). `R1'`: `5/6` carried, max red **`86.91%`** (`R²: 0.9179 → 0.9964`) | **MET (`A″` fires)** |
| **S3-A1** | Exp 2 (`A″` vs `D` multi-consumer sweep, `u_1..u_6` in `R1'`) | Mean Jaccard `>= 0.50` & `maj >= 1` | Mean Jaccard = **`0.5552`**; exact **`6/6` intersection** = `['grad_u2', 'grad_v2', 'lap_v2', 'var_v']`; `>= 5/6` core = `5` features | **MET (`A″` fires)** |
| **S4-A1** | Exp 3 (Zero-consumer blind `s*` in `R1'`) | Blind top-1 `s*` in `majority_core` (`>= 4/6`) | Blind `s* = active_area` (`r2_self = 0.5924`, `asym = 0.0297`, `score = 0.0176`, `10×` over #2) carried by **`5/6`** unseen consumers (#2 `var_v` & #3 `lap_v2` both `6/6`) | **MET (`A″` wins)** |

**Amendment 1 verdict: `3/3` stakes MET (`4/4` including `S1` tool plants) on a fresh, never-read seed.**
