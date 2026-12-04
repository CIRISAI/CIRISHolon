# KBENCH-1, staked run 2 (2026-12-04): scene 1 CLEARS

Stake `KBENCH1_STAKE.md` with amendments 1 and 2. Kernel of commit fb9b25a2 (tiers A1 and D1, the faster step and
acuity, no output bit changed against the kernel of run 1). Three windows, 660 frames each, both orders, two repeats.
Log and result: `kbench/runs/run2_2026-12-04.log`, `.json.gz`.

All three gates green on all three windows: same scene (660 frames), same picture (at most 0.0056 % of pixels), quiet
machine (repeat spread at most 8.8 %).

| | 1280x800@1 | 2560x1600@2 | 390x844@3 |
|---|---|---|---|
| mean frame, Rust / kernel (ms) | 0.575 / 0.148 | 0.318 / 0.081 | 0.383 / 0.101 |
| **kernel / Rust, mean (bar: at most 0.5)** | **0.257** | **0.254** | **0.264** |
| typical frame (median), kernel / Rust | 0.61 | 0.64 | 0.62 |
| walk-step frame, kernel / Rust | 0.109 | 0.121 | 0.119 |
| build and acuity, kernel / Rust | 0.68 | 0.62 | 0.66 |
| mean frame with upload, kernel / Rust | 0.357 | 0.355 | 0.362 |
| first frame, kernel / Rust | 0.86 | 0.94 | 0.87 |

Bars B1 to B5 hold on every window. **Branch: Clears.** The kernel's mean frame is a quarter of the Rust scene's.
By the rule set for this benchmark, scene 1 may now take finer meshes on the kernel, and the next tier (scene 2) is
built and benchmarked the same way.
