# HAND-5 light lines on the graphics card: the log

Branch `hand1/h5-light-gpu`, worktree `.claude/wt-h5gpu`. Stake `conformance/unify/HAND5_STAKE.md` (frozen) with
`HAND5_AMEND1.md`; kernel `kernel_h5.wasm` `3cb5be4c...`. Tasks as the lead's brief of 2026-12-13: (1) the cost law at
amendment 1's tolerances; (2) the device point; (3) the batched driver and its twin gate; (4) the light-side gates and
plants; (5) the staked light read at `lam = 1`; (6) report. A successor continues from this file.

## Brought from `hand1/kernel-lane`

`engine/kernel/gpu/`: `translate.mjs`, `l2rt.cuh`, `gate_hand1_gpu.mjs`, `hand1_gpu.cu`, `hand1_native.cuh`,
`build_hand1.sh`, `cuda_math_api.txt`, `NATIVE.md` (copied from the branch, unchanged; the HAND-5 files fork them).

## Files of this line

- `engine/kernel/cost_hand5_amend1.sh`: task 1's cost-only lines through the scheduler.
- `engine/kernel/SPEC_HAND5_GPU.md`: the device point's contract (committed alone).
- `engine/kernel/gpu/translate_h5.mjs`: `translate.mjs` with HAND-5's roots; `h5rt.cuh`: the map (pages 499, 500);
  `hand5_native.cuh`: item format and instance start; `hand5_gpu.cu`: the point runner; `h5host.cpp` and
  `h5host_check.mjs`: the same translation on the host (memory survey, cross-check); `h5items.mjs`: item files and
  the pins as items; `gate_hand5_gpu.mjs`: the device gate; `build_hand5.sh`: the build (`RULES=1` also builds the
  batched driver's server); `gpu_job.sh`: one device job under the lock, at 75 C, held awake.
- `engine/kernel/SPEC_HAND5_DRIVE_AMEND3.md`: the batched driver (committed alone before its code);
  `hand5_gdrive.mjs` (host), `gpu/hand5_rules.cu`, `gpu/hand5_rules.cuh` (device); `gate_hand5_gdrive.sh`: gate G-DWg.

## Steps

### 1. The cost law at amendment 1's tolerances (CPU, cost-only) -- `df6e483a`

`conformance/unify/hand5_runs/COST_AMEND1.txt`. At one r = tol / q^2 both ends of the window cost the same: scalar at
T(q) 1.509e9 and 1.510e9 rule points, at T2(q) 0.370e9 and 0.369e9. Exterior exponent 0.64 over the last decade.
Caps: scalar T 6.04e9, T2 1.48e9; link T 7.28e9, T2 1.78e9. I0 at 2.5e-11 not measured: a device cost-only I0 line
is owed before the read (sets its cap).

### 2. The device point -- contract `4f4c69d1`, code and gate in the next commit

- `translate_h5.mjs` on `kernel_h5.wasm` (3cb5be4c...): 71 functions, every instruction translate.mjs's. One block form
  added (a multi-value `if (type N) (result f64 f64)`).
- The host build (`h5host`, g++ -O2 -ffp-contract=off) on every pin and plant: 0 differ; it found the one access
  outside pages 499 and 500: `$h1_fill_sc` loads addresses 0 .. 23 (an `i32.and` that reads both operands with
  base 0; l2rt.cuh's low window answers the same case); h5rt.cuh reads +0 below 0x100 and traps on a store there.
  The survey: page 499 touched below 0x5790, page 500 below 0x2f90; windows 0x5800 and 0x3000 (34,816 bytes an
  instance, the kernel's stack frame; 0 spills).
- `gate_hand5_gpu.mjs` on the card (`conformance/unify/hand5_runs/GATE_HAND5_GPU.txt`): regime i to v PASS (0 API
  names, 0 fma, 1,610 f64 ops all .rn, 0 spill bytes, digest equal); 16,384 points on 2,048 instances and on 16,384
  fresh ones, 72 special, 14 refusals in order with the count, 64 box rules: 0 differ; P-W2, P-W3, P-W5, P-W8, P-W10
  caught on the device (54, 54, 72, 18, 72 of 72 moved), REV equal. GATE HAND5-GPU PASS.
- Rate (262,144 uniform points, lam = 1, q = 0.035): scalar 1.93 / 2.02 / 2.09 million points a second on 16,384 /
  32,768 / 65,536 instances; link A_1 0.87 / 0.99 / 1.04 million.
- `gpu_job.sh`: waits for 75 C outside the lock, takes the lock, looks again. The first version waited inside the lock
  (40 minutes holding it at 77-78 C); replaced before any device work ran.

(filled in as each step is committed)
