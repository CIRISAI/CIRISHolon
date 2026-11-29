# STABFID-3 Results — Exact Zero-Float `n = 8` Stabilizer Fidelity on RTX 4090

*Frozen preregistration: `STABFID3_PREREG.md` (`1fc874b`) + `STABFID3_AMENDMENT_1.md`
(`ADMITTED`, correcting the preregistration's arithmetic typo `41,861,703,316,480` →
`41,780,418,451,200` before `n = 8` ran). Hardware: single NVIDIA GeForce RTX 4090 Laptop
GPU (`sm_89`, 76 SMs, CUDA 12.0, zero floating-point arithmetic).*

## 1. Stake Verdict Summary

| Stake | Test | Frozen Bar | Measured | Verdict |
|---|---|---|---|---|
| **S1-A1** | Exact `n = 8` stabilizer count (`enum == formula == expected`) | `41,780,418,451,200` (`0` discrepancy) | `enum = formula = 41,780,418,451,200` (`132,612×` `|S_6|`) | **MET** |
| **S2a** | `n = 7` exact regression `\|CCZ⟩ ⊗ \|K_4^(3)⟩` | `81/256` | `81/256` in `1.069 s` | **MET** |
| **S2b** | `P-GPU-FAULT` at `n = 6` `\|CCZ⟩ ⊗ \|CCZ⟩` | `!= 81/256` | `225/512` (convicted) | **MET** |
| **S3** | Exact `n = 8` exhaustion on `\|K_4^(3)⟩ ⊗ \|K_4^(3)⟩` (`41.78T` states) | `F >= 81/256` and wall `<= 1200 s` | Exact **`F_stab = 81/256`** (`max_sq = 20736 = 144²` at `k = 8`); wall = **`1,202.48 s`** (`3.475 × 10¹⁰` states/s) | **BRANCH (b) EXACT CERTIFICATION (`81/256`); wall `2.48 s` over `1200 s` cap** |

## 2. Per-Dimension Breakdown (`|K_4^(3)⟩ ⊗ |K_4^(3)⟩`, `n = 8`)

| Dimension `k` | Flats | Tasks `(flat, Q, c)` | Stabilizer States | `max_sq` | Best `F_stab` | Wall (s) |
|---|---|---|---|---|---|---|
| 0 | 256 | 256 | 256 | 1 | `1/256` | `0.000` |
| 1 | 32,640 | 65,280 | 130,560 | 4 | `1/128` | `0.000` |
| 2 | 690,880 | 5,527,040 | 22,108,160 | 16 | `1/64` | `0.002` |
| 3 | 3,108,960 | 198,973,440 | 1,591,787,520 | 64 | `1/32` | `0.013` |
| 4 | 3,212,592 | 3,289,694,208 | 52,635,107,328 | 256 | `1/16` | `0.186` |
| 5 | 777,240 | 25,468,600,320 | 814,995,210,240 | 1,024 | `1/8` | `3.554` |
| 6 | 43,180 | 90,555,023,360 | 5,795,521,495,040 | 4,096 | `1/4` | `36.892` |
| 7 | 510 | 136,902,082,560 | 17,523,466,567,680 | 9,216 | `9/32` | `356.653` |
| 8 | 1 | 68,719,476,736 | 17,592,186,044,416 | 20,736 | **`81/256`** | `804.684` |
| **Total** | — | — | **`41,780,418,451,200`** | **20,736** | **`81/256`** | **`1,202.48`** |

## 3. Warp-Shuffle + Hoisted `q_mask` Optimization (`stabfid3_fast_cuda.cu`)
Eliminating `k = 7, 8` local-memory register spill via warp-cooperative `__shfl_xor_sync`
FWHT (4 elements/lane at `k = 7`, 8 elements/lane at `k = 8`, 100% in registers) and
hoisting quadratic phase `q_mask` outside the `c_mask` loop cut total `n = 8` wall time
from `1,202.48 s` down to **`257.89 s` (`4 min 18 s`)** — **`4.66×` overall speedup**
(**`7.05×` on `k = 8`**: `804.68 s → 114.20 s`, **`3.37×` on `k = 7`**: `356.65 s → 105.82 s`),
sustaining **`1.620 × 10¹¹` stabilizer states/s** (`162 billion` states/s) on one laptop
RTX 4090 with bit-identical `F_stab = 81/256` (`n = 7` `0.562 s` = `1.90×` speedup,
`P-GPU-FAULT` convicted `225/512`), comfortably inside the frozen `1,200 s` cap.

- **Scaling to `n = 9`:** `|S_9| = 1,026 × |S_8| = 42,866,709,330,931,200` (`42.87` quadrillion
  states). At `1.62 × 10¹¹` states/s, brute-force `n = 9` drops from `~14.3 days` to
  **`~3.06 days`** on one laptop RTX 4090 (or **minutes** with automorphism-group quotienting
  for symmetric magic states).
