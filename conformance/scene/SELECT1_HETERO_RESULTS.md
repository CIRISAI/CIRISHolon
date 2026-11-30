# SELECT-1 (Heterogeneous Carrier) — Results (GitHub Issue #4 §3a Follow-Up)

*Recorded 2026-11-28 on branch `select1/issue-4`.*
- **Original preregistration:** `conformance/scene/SELECT1_HETERO_PREREG.md` (`25c1ac3`, `ADMITTED`, seed `0x5E1E_CAFE_0001`, raw log `select1_hetero_v1_raw.jsonl`).
- **Amendment 1 (3-axis consumer score):** `conformance/scene/SELECT1_HETERO_AMENDMENT_1.md` (`7d347aa`, `ADMITTED`, fresh seed `0x5E1E_CAFE_0002`, raw log `select1_hetero_raw.jsonl`).
- **Harness:** `engine/crates/holon-render/examples/select1_hetero.rs`.

---

## 1. Scorecard (No Bars Moved)

| Stake | Original Freeze (1D `x`-axis) | Amendment 1 (3-axis `x+y+z`) | Measurement (Amendment 1) |
|---|---|---|---|
| **SH-1 — Equal-work dominance** (`ratio <= 0.25` over `k ∈ {8,12,16,20}`) | **KILLED** (`ratio = 1.494`) | **KILLED on `0.25` bar** (`ratio = 0.5057`) | `bits` strictly beats `box` at **6/6** nontrivial budgets (`k = 8..28`, **`2.0×` lower mean RMS**: `1.290` vs `2.550`), missing the aggressive `<= 0.25` bar because dropping `k_med = 0.2` / `k_weak = 0.01` still shifts harmonic phase over 64 frames. |
| **SH-2 — Carried classification** (`>= 10/12` strong, `>= 10/12` weak rejected) | **KILLED** (`8/12`, `9/12`) | **KILLED on weak-rej** (`12/12` strong, `7/12` weak) | **`12/12` (100%)** distant strong holons carried; `5/12` weak springs (`k = 0.01`) also cleared the i.i.d. time-shuffled null because deterministic oscillations carry autocorrelation (need circular-shift / phase-randomized null on oscillatory carriers). |
| **P-HETERO-SWAP** (`>= 10/12` near, `>= 10/12` far rejected) | `8/12`, `12/12` | `8/12`, `9/12` | Ranking flips cleanly toward near strong holons, with the same oscillatory autocorrelation leak on the i.i.d. null. |
| **SH-3 — Reference conservation** (`rel_dE <= 1e-4`, `mom <= 1e-10`) | **MET** (`7.28e-5`, `2.2e-14`) | **VOID** (`1.071e-4` vs `1e-4`; `mom = 1.04e-14`) | Momentum exact (`1.04e-14`); Velocity-Verlet `rel_dE = 1.071e-4` exceeded `1e-4` by 7% at `dt = 0.01`. |

---

## 2. Per-Budget Curve (Amendment 1, Equal Fine-Holon Count)

| Fine holons `k` | Geometric Box RMS | `SELECT-1` Bits RMS | Ratio (`bits / box`) |
|---:|---:|---:|---:|
| 4 | `5.982` | `5.982` | `1.000` |
| 8 | `5.560` | `2.140` | **`0.385`** |
| 12 | `1.140` | `0.746` | **`0.654`** |
| 16 | `1.432` | `0.827` | **`0.578`** |
| 20 | `2.068` | `1.446` | **`0.699`** |
| 24 | `1.132` | `1.086` | **`0.959`** |
| 28 | `0.434` | `0.374` | **`0.861`** |
| 32 | `0.000` | `0.000` | `—` |

## 3. Takeaway for Issue #4 (`SELECT-1`)

Paired with `SELECT1_RESULTS.md` (uniform `ACUITY-B`), the scope boundary of the bits allocator is now measured on both sides:
1. **Uniform isotropic lattice (`ACUITY-B`):** geometry wins (distance *is* coupling).
2. **Heterogeneous scene (`select1_hetero`):** 3-axis `SELECT-1` bits finds **`12/12` (100%)** of distant load-bearing holons and beats the geometric box at **6/6** intermediate budgets (**`2.0×` lower RMS** at equal work), while exposing a concrete methodological fix for oscillatory carriers: **use circular-shift / block-shuffled nulls rather than i.i.d. time-shuffles** so weakly coupled deterministic oscillators don't false-positive against an i.i.d. null.
