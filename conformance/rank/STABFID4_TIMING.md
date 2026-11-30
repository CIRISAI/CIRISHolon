# STABFID-4 timing, run of record — 2026-11-29

Three consecutive runs of `conformance/rank/stabfid4_n9_cuda.cu` as it stands on main (commit `8466f97`,
file SHA-256 `21b5282f2a7315153d758b15ebbdbb98ca90c1f6bb6f9a781e856d10abd02c53`), compiled with
`nvcc -O3 -arch=sm_89 -std=c++17` (CUDA 12.0), on one NVIDIA GeForce RTX 4090 Laptop GPU (driver 580.142).
Each run went through the box's scheduler as its own job (2 s each, host memory peak 0.03 to 0.04 GB). Logs,
unedited: `conformance/rank/timing/stabfid4_n9_run1.log`, `_run2.log`, `_run3.log`.

| quantity | run 1 | run 2 | run 3 |
|---|---|---|---|
| `n = 8`, `\|K_4^(3)>^{⊗2}`, exact `F = 81/256` (the program's Gate 2) | `0.008 s` | `0.007 s` | `0.007 s` |
| `n = 9`, `\|CCZ>^{⊗3}`, exact `F = 729/4096`, whole run | `1.276 s` | `1.257 s` | `1.198 s` |
| `n = 9`, sector `k = 9` | `0.903 s` | `0.903 s` | `0.837 s` |
| `n = 9`, sector `k = 8` (38 of 1,022 orbit flats) | `0.156 s` | `0.159 s` | `0.154 s` |
| `n = 9`, sector `k = 7` (1,069 of 173,740 orbit flats) | `0.196 s` | `0.211 s` | `0.204 s` |
| `n = 9` states covered | `42,866,709,330,931,200` | same | same |
| planted GPU fault at `n = 6` (Gate 1) | convicted | convicted | convicted |

**`n = 8`: `0.007` to `0.008 s`.** Against the first exact `n = 8` run, `1,202.48 s` (`STABFID3_RESULTS.md`), that is a
factor of `150,310` at `0.008 s`. The two runs are on the same state and return the same exact value. They are not the
same search: the first enumerates every stabilizer state; this one uses the real-stabilizer reduction, the half-split
transform, the quotient by the state's automorphism group (order 1,152; 28 of 510 flats at `k = 7`) and the
Cauchy-Schwarz prune of `k ≤ 6`. The factor is the product of those exact reductions and the kernel.

**`n = 9`: `1.198` to `1.276 s`**, `3.36e16` to `3.58e16` stabilizer states covered per second by the same reductions
(automorphism group of order 1,296). An earlier run gave `1.154 s`; these three are the run of record.
`STABFID45_RESULTS.md` records `2.34 s` for the campaign's witnessed instrument on the same state, which also extracts
and certifies the best stabilizer state.

What this file is: a timing of an instrument whose values are banked and verified elsewhere (`STABFID45_RESULTS.md`,
`STABFID45_RUST_RESULTS.md`). It adds no value and no verdict. The program's header miscounts `|S_9|`; the corrected
count is in the CORRECTION block at the end of the source and is the number the program prints.
