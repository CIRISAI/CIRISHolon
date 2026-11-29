# STABFID-2 — Exhaustive Exact Stabilizer Fidelity at `n = 6` (`315,057,600`) and `n = 7` (`81,284,860,800`) on RTX 4090: RESULTS

*Recorded 2026-11-28 on branch `stabfid1/hail-mary-3` (PR #19).*
- **Preregistration:** `conformance/rank/STABFID2_PREREG.md` (`04316aa`, `ADMITTED`).
- **Instrument:** `conformance/rank/stabfid2_cuda.cu` (`nvcc -O3 -arch=sm_89 -std=c++17`, `NVIDIA GeForce RTX 4090 Laptop GPU`, `sm_89`, CUDA 12.0, zero floating-point arithmetic — exact `int16`/`int32`/`uint64` Gaussian-FWHT).
- **Raw log:** `conformance/rank/stabfid2_raw.jsonl`.

---

## 1. Scorecard (All Stakes MET)

| Stake | Verdict | Measurement |
|---|---|---|
| **SF2-1 — Exact cardinalities** | **MET** | `EXACT`: `|STAB_6| = 315,057,600`, `|STAB_7| = 81,284,860,800`. |
| **SF2-2 — GPU vs. CPU bit-identity (`M-DEVICE-CLASS`)** | **MET** | `n = 5` (`K_5^(3)`): GPU `1/2` == CPU `1/2`; `n = 6` (`\|CCZ⟩ ⊗ \|CCZ⟩`): GPU `81/256` (`0.0031 s`) == CPU `81/256` (`1.4651 s`, **`473×` GPU speedup**). Planted **`P-GPU-FAULT`** returned `73/128` vs `1/2` and was immediately convicted. |
| **SF2-3 — Exhaustive `n = 6` & `n = 7` audit** | **MET** | `0/5` lower-bound violations (`F_stab >= 2^{-τ(H)}`); **exact multiplicativity certified** on both `\|CCZ⟩ ⊗ \|CCZ⟩` (`n = 6`, `81/256` over all `315,057,600` states) and `\|CCZ⟩ ⊗ \|K_4^(3)⟩` (`n = 7`, `81/256` over all `81,284,860,800` states in **`0.957 s`**). |

---

## 2. Exact Table (`100%` of `STAB_n`, RTX 4090 Laptop GPU)

| Target | `n` | `|STAB_n|` | Edges | `τ(H)` | Exact `F_stab` | `2^{-τ(H)}` | Ratio `F_stab / 2^{-τ}` | RTX 4090 Wall |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| `n6_CCZ_x2` (`\|CCZ⟩⊗\|CCZ⟩`) | 6 | `315,057,600` | 2 | 2 | **`81/256`** | `1/4` | `1.266×` (exact `(9/16)²`) | **`0.0031 s`** |
| `n6_octa` | 6 | `315,057,600` | 8 | 2 | **`9/16`** | `1/4` | `2.250×` | **`0.0031 s`** |
| `n6_2star` | 6 | `315,057,600` | 6 | 2 | **`9/32`** | `1/4` | `1.125×` | **`0.0032 s`** |
| `n6_K6_3` | 6 | `315,057,600` | 20 | 4 | **`1/2`** | `1/16` | **`8.000×`** | **`0.0030 s`** |
| `n7_CCZ_x_K4` (`\|CCZ⟩⊗\|K_4^(3)⟩`) | 7 | `81,284,860,800` | 5 | 3 | **`81/256`** | `1/8` | `2.531×` (exact `(9/16)²`) | **`0.9568 s`** |

---

## 3. Throughput & `n = 8` (`CAMPAIGNS.md` #3 Open Frontier)
- **Measured exact throughput:** `~1.0 × 10¹¹` stabilizer states/sec at `n = 6` and **`8.5 × 10¹⁰` exact stabilizer states/sec** at `n = 7` on a single RTX 4090 Laptop GPU.
- **`n = 8` projection (`|STAB_8| = 41,780,418,451,200`):** `514×` larger than `n = 7` → **`~8 minutes` per 8-qubit Clifford magic state** on this single RTX 4090 GPU, collapsing what `CAMPAIGNS.md` #3 priced as a cluster-scale job onto one laptop GPU.
