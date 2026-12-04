# KBENCH-1, staked run 1 (2026-12-04): NOT READ, the machine was not quiet

Stake `KBENCH1_STAKE.md` with amendments 1 and 2. Kernel `kernel.wasm` of commit 49c85c45 (tiers A1 and D1 joined, 900
pages). Three windows, 660 frames each (60 warm-up), both orders, two repeats, 9 loads for M2. Log and result:
`kbench/runs/run1_2026-12-04.log`, `.json.gz`. Before the run the driver's wait limit was raised (a first attempt gave
up after 100 s with no frame measured); no measured quantity depends on it.

## Gates

| window | KG1 same scene | KG2 same picture | KG3 quiet machine (bar: runs agree to 10 %) |
|---|---|---|---|
| 1280x800@1 | green | green, 0.0056 % of pixels | **RED**: Rust 19.3 %, kernel 11.4 % |
| 2560x1600@2 | green | green, 0.0003 % | **RED**: Rust 6.5 %, kernel 12.9 % |
| 390x844@3 | green | green, 0.0019 % | **RED**: Rust 27.6 %, kernel 11.0 % |

KG3 is red on every window, so by the stake **no branch is taken**. Other sessions held the load near 20 throughout.

## What the run shows all the same

The scene is the same scene and the same picture on both engines at all 660 frames of all three windows. The numbers
below are not a staked read; they say where the kernel's time goes.

| | 1280x800@1 | 2560x1600@2 | 390x844@3 |
|---|---|---|---|
| mean frame, Rust / kernel (ms) | 0.572 / 0.580 | 0.420 / 0.470 | 0.437 / 0.379 |
| kernel / Rust, mean | 1.01 | 1.12 | 0.87 |
| typical frame (median), kernel / Rust | 1.28 | 1.19 | 1.21 |
| walk-step frame, kernel / Rust | 0.86 | 0.99 | 0.72 |
| the walk's share of the mean (Rust) | 74 % | 75 % | 76 % |
| build and acuity, kernel / Rust | 1.52 | 1.59 | 1.40 |
| download, gzip (bytes) | 633,421 Rust / kernel under a tenth of it | | |
| wasm memory growth over the run | 19.0 MB Rust / 0 kernel | | |

The kernel is level with the Rust scene on the mean and slower on a typical frame. Three quarters of the mean is the
walk's step (262,144 sites), where the kernel is between level and 1.4 times faster. Its build-and-acuity path is 1.4 to
1.6 times slower than the Rust scene's: it makes a four-level decision and an error certificate for all 355 marks each
frame, where the Rust scene makes a two-way one.

## What follows

The bar is "the kernel's mean at most half the Rust scene's". This kernel is not near it. The page gets no finer meshes.
The next work is on the kernel's speed, bit for bit against the referee: the walk's step first, then build and acuity.
The staked run is repeated on the faster kernel.
