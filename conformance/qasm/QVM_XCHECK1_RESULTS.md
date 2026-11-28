# QVM-XCHECK-1 — Results (GitHub Issue #7)

*Recorded 2026-11-28 on branch `qvm-xcheck-7`.*
- **Original preregistration:** `conformance/qasm/QVM_XCHECK1_PREREG.md` (commit `305c4a6`, seed `0x5843_484B_0001`, raw log `conformance/qasm/qvm_xcheck1_v1_raw.jsonl`).
- **Amendment 1 (carrier repairs):** `conformance/qasm/QVM_XCHECK1_AMENDMENT_1.md` (commit `0d654fe`, fresh seed `0x5843_484B_0002`, raw log `conformance/qasm/qvm_xcheck1_raw.jsonl`).
- **Harness:** `engine/crates/holon/src/bin/qvm_xcheck1.rs` (wall time `0.49 s` in release mode).
- **Existing views untouched:** neither `holon::views::sum_run` nor `holon::views::mps_run` nor their certificate formulas were modified.

---

## 1. Scorecard (ACUITY-2 rules)

| Stake | Original freeze (`0x5843_484B_0001`) | Amendment 1 (`0x5843_484B_0002`) | Summary (Amendment 1) |
|---|---|---|---|
| **X1 — Overlap threshold** (`>= 50/60` closed, `>= 20/60` with `eps_M > 1e-6`) | **VOID** (`60/60` closed, `10/60` truncated) | **MET** | `60/60` closed (`<= 15 s`), **`41/60`** nontrivial truncation (`eps_M > 1e-6`) |
| **X2 — Vacuity gate** (`n <= 20`, `>= 95%` = `>= 19/20` each) | **KILLED** (`P-SUM 16/20`, `P-MPS 18/20`) | **MET** | **`P-SUM 20/20` (100%)**, **`P-MPS 20/20` (100%)** |
| **X3 — Certificate inequality** (`n > 20`, `0` violations at `tau = 1e-12`) | **VOID** (gated on X1/X2; `0/60` violations) | **MET** | **`0/60` violations** (`100%` pass); `1` raw `f64` rounding margin (`-3.48e-15`, 300× below `tau`) |
| **X4 — Common-mode probe** (`n <= 20`, recorded either way) | **MET** (`xcheck 0/20`, `referee 1/20`) | **MET** | **`xcheck 0/20` (0%)**, **`referee 3/20` (15%)** — confirms 100% cross-check blind spot to shared `affine::Gate` front-end faults |

---

## 2. Why the Original Freeze Failed (Honest Read of Seed `0x5843_484B_0001`)

All four misses in the first read were `M-PLANT-SECTOR` / `M-EMPTY-SECTOR` carrier defects, diagnosed before Amendment 1 was frozen:

1. **X1 (`10/60` truncated vs `>= 20`):** Single-CX 1D brickwork of depth `3..5` caps bond dimension at `4` (ACUITY-2 Note 4), so `chi = 4` and `chi = 8` never truncated (`0/40`), leaving only `10/20` at `chi = 2`.
2. **X2 P-SUM (`16/20`):** Two instances had marginal probability `0.0`, and two had branch `0` orthogonal to the measured marginal (`diff <= 1.33e-15`).
3. **X2 P-MPS (`18/20`):** One instance had marginal probability `0.0`; one (`id=0`) truncated heavily (`eps_M = 0.736`) exclusively on spectator bonds *outside* the observable's light cone (`diff = 1.22e-15`).
4. **X4 P-SHARED (`1/20` referee):** `Gate::T -> Gate::Tdg` is an approximate complex-conjugation symmetry on real-dominated circuits, preserving computational-basis probabilities `|psi(y)|^2`.

---

## 3. Amendment 1 Detailed Read (Fresh Seed `0x5843_484B_0002`)

### 3.1 Main Sweep (`n = 21..30`, no dense referee)

| `n` | Closed | Trunc (`eps_M > 1e-6`) | Max `|a_S - a_M|` | Max `eps_S` | Max `eps_M` | Min `margin_raw` | Sum wall (s) | MPS wall (s) |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 21 | 10/10 | 6 | `4.375e-01` | `0.000e+00` | `2.269e+00` | `-3.478e-15` | 0.037 | 0.001 |
| 22 | 10/10 | 7 | `4.375e-01` | `0.000e+00` | `2.665e+00` | `+4.957e-16` | 0.021 | 0.001 |
| 24 | 10/10 | 7 | `8.057e-01` | `0.000e+00` | `2.680e+00` | `+3.003e-15` | 0.032 | 0.001 |
| 26 | 10/10 | 6 | `4.456e-01` | `0.000e+00` | `2.663e+00` | `+2.728e-15` | 0.032 | 0.001 |
| 28 | 10/10 | 8 | `4.922e-01` | `0.000e+00` | `3.072e+00` | `+2.156e-15` | 0.037 | 0.001 |
| 30 | 10/10 | 7 | `2.866e-01` | `0.000e+00` | `3.054e+00` | `+3.762e-15` | 0.027 | 0.001 |

**By bond cap `chi`:**

| `chi` | Instances | Truncated | Max `|a_S - a_M|` | Max `|a_S - a_M| / (eps_S + eps_M)` |
|---:|---:|---:|---:|---:|
| 2 | 30 | 28 | `8.057e-01` | `0.3321` |
| 3 | 15 | 12 | `8.709e-02` | `0.0398` |
| 4 | 15 | 1 | `9.153e-03` | `0.0124` |

- **Single raw `margin_raw < 0` row:** `id = 7` (`n = 21`, `chi = 4`), `|a_S - a_M| = 7.661e-15`, `eps_S = 0.0`, `eps_M = 4.182e-15`, `margin_raw = -3.478e-15` — purely `f64` rounding in MPS QR/SVD, well within the staked floor `tau = 1e-12` (`margin = +9.965e-13`).
- **Defects filed:** **0** (no certificate-inequality violations).

### 3.2 Vacuity Gate (`X2`, `n <= 20`) & Common-Mode Probe (`X4`, `n <= 20`)

- **P-SUM (even-branch `coeff * 2`, `eps_M = 0`):** `20/20` (**100%**) detected; `|a_S - a_M|` ranged from `0.09375` to `1.500`.
- **P-MPS (under-charged SVD weight `scale = 0.0`, in-cone truncation at `chi = 2`):** `20/20` (**100%**) detected; `|a_S - a_M|` ranged from `0.01257` to `0.750`.
- **P-SHARED (`Gate::T -> Gate::S` in shared `affine::Gate` stream):**
  - Cross-check detection: **`0/20` (0%)** (`max |a_S - a_M| = 4.00e-15`).
  - Dense referee detection (against uncorrupted circuit): **`3/20` (15%)** (on the remaining 17/20, the `T` gates occurred in layers whose subsequent gates did not convert the phase shift into a computational-basis amplitude change; on the 3/20 where the fault *did* change the observable, the referee caught 3/3 while the cross-check caught 0/3).
  - **Takeaway:** Cross-view checking reliably catches single-view kernel or certificate bugs above `n > 20`, but provides zero protection against shared front-end / `affine::Gate` defects.
