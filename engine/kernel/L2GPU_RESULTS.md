# SPEC_L2 amendment 1: the kernel on the GPU, results

Stake: `SPEC_L2_AMEND1.md`, with `SPEC_L2.md`, `SPEC_L2_RULINGS.md` and `SPEC_L2_AMEND_R7.md`. Run 2026-12-07 on the
RTX 4090 Laptop GPU (76 SMs, 16 GB, 64 MB L2), nvcc 12.0, sm_89, kernel.wasm `1a79f322...`, final GPU build
`b07e254d...`. **Outcome as read under AMEND1 section 8: (c-GPU), the GPU kernel not certified: every bit gate of the
GPU is green and every GPU plant is caught, but L2G5-GPU is missed on P and on d9.** The campaigns do not move.

The GPU computes the WASM kernel's bits everywhere it was asked: 13,835 script calls, 24 of 24 totals on all six rows
the WASM kernel made, every launch shape, shard count and world mix of L2G8. It does so at 185,000 points a second
on P and 83,000 on d9 at level 2, end to end: 0.25 and 0.45 of the bars.

## What was built

The device runs the kernel's own operations, by machine. `gpu/translate.mjs` reads `kernel.wasm` (`wasm-tools print`),
takes the 64 functions reachable from the L2 roots and writes each WebAssembly instruction as one C statement on a
fresh temporary (`gpu/build/l2dev.cuh`, regenerated on every build, not committed). Every f64 `add`, `sub`, `mul`,
`div` is the C operator under `-fmad=false -prec-div=true` (the PTX carries `.rn` on each of its 536); `sqrt` is
inline `sqrt.rn.f64`, `nearest`/`floor`/`ceil` inline `cvt.rni`/`cvt.rmi`/`cvt.rpi`, bit casts `mov.b64`; no CUDA math
function is named. WebAssembly's traps (`unreachable` in `l1_sincos`, an out-of-range truncation, an integer division
by zero, an address outside the map) set the instance's error flag and end the instance; the host reads every flag
after every launch, and a run with any flag set is void.

The instance's memory (`gpu/l2rt.cuh`) maps the WASM kernel's addresses onto the instance's own WORK and OUT/PART
(local memory, 60 KB), the world-and-rule image (the bytes the WASM kernel's own `l2_world` and `l2_level` wrote in
`[H2, H2 + 0x8000)`, read-only), and the GL table (`__constant__`, copied by bits from `c1_table_l2.wat`). The image
also carries the WASM kernel's first 256 bytes: `$b2_xs` evaluates `keyeq(donor, v, ax)` with `donor = 0` when no
donor slot exists (both operands of an `i32.and` are evaluated; the value is not used), so the kernel reads addresses
0 to 23. The first build trapped there on every instance; the map now serves those bytes as the WASM kernel holds
them. S4's `EXP4` is copied to `__constant__` by bits as the contract says, though the device never calls `exp` (the
inner radii are in the image).

`gpu/l2gpu.cu` places instances and moves bits: `kfold` one thread a direction (`$b2_consts`, `$b2_dir`, `$b2_fold`),
`kpoint` one thread a point (the point's `l`, weight and tag in `$b2_dirsum`'s operation order, then `$b2_point`, then
`w v_k`), `ksum` one thread a direction adding its points' channels in the referee's radial order. The host combines
directions in rising `d` by Neumaier's rule, in the binary and again in `gpu/l2gpu_run.mjs` from the returned partials
(the two agree in every bit on every run). `gpu/l2gpu_run.mjs` is the production run: the GPU-free check before the
device opens (SPEC_L2 section 12), then the run, then L2G7's audit.

## Gates

| gate | result |
|---|---|
| L2G4-GPU (i) | PASS: four source files against 692 CUDA Math API names (`gpu/cuda_math_api.txt`, extracted by `gpu/mathapi.mjs` from the toolkit's headers): none named; `cvt.rni`, `cvt.rmi`, `sqrt.rn` inline |
| L2G4-GPU (ii) | PASS: 119 `.func` and 596 calls in the PTX, every one a translated kernel routine |
| L2G4-GPU (iii) | PASS: no `fma`, no `min.f64`/`max.f64`; 536 f64 `add`/`sub`/`mul`/`div`/`sqrt`, each with `.rn` |
| L2G4-GPU (iv) | PASS: `-O3 -arch=sm_89 -fmad=false -prec-div=true -prec-sqrt=true -ftz=false -Xcompiler -fno-fast-math,-ffp-contract=off`, read from `build.log` |
| L2G4-GPU (v) | PASS: 328 device words (GL 64, EXP4 264) read back, equal to the fragments' bits |
| L2G6 bits, the scripts | PASS: every call of `pinsl2.json`, bit-equal to the referee's pin and to the WASM kernel's own value: trig 8,205, sigma 1,408, point 1,562, fold 836, dir 912 (production path, 24 partials and the count), vol_dir 912; `l2_vol_dir` equals the GPU's `tot_3` at 912 of 912; no error flag |
| L2G6 bits, the integrals | PASS: P at levels 2, 3, 4 and d6, d7, d9 at level 2: 24 of 24 totals bit-equal to `L2G3_kernel_<row>.json` on each |
| L2G3, the GPU's nine rows | PASS under R7 (`gatel2_record.mjs gpu`): worst `|dX|` 4.76e-11 (bar 1e-10), worst `|dPV|` 4.83e-11 (1e-8), volume within 1.7e-9, core within its R7 bar on every row (worst 4.91e-9 against 5.5e-9, d9 L3), quadrupoles below 2.2e-15 |
| L2G7 audit, every production run | PASS on all nine rows: coverage complete, every direction's volume bit-equal to `l2_vol_dir` (60,000 to 221,184 a row), the 1009-stride sample (59 to 219 directions) bit-equal to `l2_dir`, no error flag |
| L2G8 mesh | PASS: P level 1, P level 2, d9 level 2: the 24 totals the same bits under block sizes 32, 64, 128, 256; one direction a block, 128 points a block in chunks of 997 directions, the whole level in one launch; one, two and eight worlds in one launch (the others at the dir script's 38 directions only: 912 partials, all bit-equal to the WASM kernel's `l2_dir`, none summed); 1, 3 and 7 shards. 13 of 13 configurations on each |
| L2G9 saturation | PASS: filled on P at 131,072 resident points (174,365 points/s; the next doublings add 2.1 % and 1.4 %) and on d9 at 65,536 (74,131; then 4.8 %, 2.3 %), on 6,000 and 3,000 directions of level 2. Counters there (Nsight Compute is refused to this user, ERR_NVGPUCTRPERM; `nvidia-smi dmon` as the contract allows): occupancy 25 % (152 registers, 384 of 1,536 threads an SM, 29,184 resident), SM busy 87 % / 100 %, **memory controller busy 79 % (P) and 87 % (d9)**, SM clock about 1.07 GHz at 67 to 68 W, fp64 pipe about 20 % (derived, `F x rate / U`). A full level-2 run holds 7.6 GB of device memory (nvidia-smi, `L2GPU_memory_P_L2.log`), inside the 12 GB budget; most of it is the local-memory reservation for the 60 KB instances |
| L2G5-GPU | **MISSED** on P and d9 (below) |

### L2G5-GPU, as read

One scheduler job (`gpu/gate5_speed.sh`), GPU otherwise idle (every nvidia-smi sample of both runs shows only
`l2gpu`). The instrument timed in the same job as L2G5 times it: `gatel2_ref time`, single thread, `taskset -c 5`, on
L2G2(b)'s 4096 points, at least ten seconds. The GPU over the full level-2 point set end to end (fold search, every
point, the partials, the host's combination), with L2G7's audit green.

| world | GPU points/s | instrument, single thread | bar 100x single | bar 10x sixteen threads | fraction of the binding bar |
|---|---|---|---|---|---|
| P | 184,848 (11,400,000 in 61.67 s) | 135,776 ns a point (median of 18 passes) | 736,507 | 588,000 | 0.251 |
| d9 | 82,850 (11,400,000 in 137.60 s) | 538,901 ns a point (median of 5) | 185,563 | 120,000 | 0.446 |

The instrument measured faster than the amendment's `172 us` (P) and `172 x 4.9 us` (d9), so the single-thread bars
the amendment says to use "if it differs" are higher than its quoted `5.88e5` and `1.2e5`; against those quoted bars
the GPU stands at 0.314 (P) and 0.690 (d9). Missed either way.

Other production rates (same build, with audit): P 189,556 (L3) and 189,196 (L4); d6 161,732 (L2) and 158,149 (L3);
d7 129,168 and 128,557; d9 83,607 (L3).

## Plants

Every GPU plant on a copy (`gpu/plants_gpu.sh`, `l2_runs/L2GPU_plants.txt`), each turning its named gate red:

| plant | named gate | read |
|---|---|---|
| GP1 CUDA's `sincos` at `$b2_step`'s call | L2G4-GPU (i), (ii); L2G6 | caught: (i) names `sincos`; (ii) finds `__internal_trig_reduction_slowpathd` and the call site; (iii) also red (17 `fma` from libdevice); L2G6 sigma 850 of 1,408, point 1,029 of 1,562, dir 0 of 912 |
| GP2 `-fmad=true` | L2G4-GPU (iii), (iv); L2G6 | caught: 66 `fma`, 373 f64 ops without `.rn`; the flag read back; L2G6 trig 8,176 of 8,205, sigma, point, dir 0 |
| GP3 the direction partial in thread order (warp shuffle tree over the launch's blocks) | L2G8; L2G6 | caught: L2G8 on P level 1; L2G6 dir script; P level 2's totals not equal to the WASM kernel's |
| GP4 directions combined by `atomicAdd` | L2G8 | caught on P level 1 |
| GP5 a GL constant retyped from its decimal, last digit dropped | L2G4-GPU (v) | caught |
| GP6 `st5` with `fp1`, `fm1` exchanged (planted fragment, GPU only) | L2G6 | caught: point 0 of 1,562, dir 0 of 912. The first attempt did not build (the translator looked for the tables beside the planted `.wasm`); fixed and rerun |
| GP7 one instance's `l1_sincos` argument forced to 100 | the error flag | caught: one flag, the run void |
| LP14 the second same-axis pair of each run left out of the contact (GPU only) | L2G6 | caught: sigma 0 of 1,408, point 0, dir 0 |
| LP15 `d* = 19,595` zeroed at level 2, seed 5 (`s = 5`, `d*` outside the sample) | L2G7 (ii) | caught: one direction's volume differs, at 19,595; void |
| LP15 `d*` not returned | L2G7 (i) | caught: one direction absent, 59,999 directions, 11,399,810 points; void |

## Outcome

Read in AMEND1 section 8's order. **(d)** turns on the WASM kernel's own gates and plants (L2G1, L2G2, L2G3 under R7,
L2G4, LP1 to LP13, LP16, LP18); they belong to the WASM tier's results, not to this file. Its records on the branch read
green (`l2_runs/L2G1_first_assembly.txt`, `L2G2_ad.txt`, `L2G2_b.txt`, `L2G2_c.txt`, `L2G3_kernel_read.txt` under R7,
`plants_kernel.txt`, `plants_referee.txt`); if the tier's own read finds (d), (d) stands instead. **(c-GPU)**: L2G4-GPU,
L2G6, L2G8, L2G9 green and GP1 to GP7, LP14, LP15 caught, but **L2G5-GPU missed** on P (0.251 of its bar) and on d9
(0.446). So the outcome is (c-GPU): the GPU kernel is not certified, the campaigns do not move, and the WASM kernel
stays the bit reference. L2G5 (WASM) is not read here; it is reported, unchanged, with the WASM tier.

What the GPU kernel is, as read: a bit-exact second implementation of the WASM kernel at 0.18 to 0.19 million points a
second on P (0.083 on d9), with its L2G7 audit green on nine production rows.

## Lessons: what bounded throughput

- **Not the double-precision pipe.** Derived from the measured `F` and `U` (AMEND1 section 10), the pipe is about
  **22 % busy** at the production rates: P `184,848 x 351,249 / 3.0e11 = 0.216`, d9 `82,850 x 824,221 / 3.0e11 = 0.228`.
  `U` was measured at a 2,355 MHz SM clock; dmon read about 1,070 MHz at 67 to 68 W during the L2G9 runs, at which the
  pipe's peak is about 1.4e11 and these rates are about 45 % of it. Either way the pipe is not full, and the memory
  controller (79 % and 87 % busy) is the resource nearest saturation.
- **Memory.** Counted on the WASM kernel (one counter after every load and store, L2G2(b)'s points), a point of P reads and
  writes **1.63 MB** of its working memory (115,006 f64 loads, 63,643 f64 stores, and the i32/i64 traffic of the step
  cache), a point of d9 **3.51 MB**. At the production rates the instances move **301 GB/s on P and 290 GB/s on d9**: the same
  bandwidth at a 2.3-fold different operation count, which is what a memory-bound kernel looks like. Each instance's hot
  set (the prefix, suffix, vertex and W chains and the step-cache slots, about 20 KB on P and 35 KB on d9) times the
  resident instances is far above the 64 MB L2, so the local-memory traffic reaches DRAM.
- **Occupancy does not help.** The point kernel uses 152 registers: 384 threads an SM (25 % of 1,536), 29,184 resident on
  the card. Capping registers to raise residency made it slower (P level 1: 197k points/s at 152 registers, 186k at 128,
  176k at 96, 149k at 64): more resident instances, more cache thrash. Lowering residency (L2G9) plateaus at the same
  rate from about 16k resident points.
- **Calls are not the bound.** Forcing every routine of at most 60 instructions inline changed nothing (200k against 202k
  on P level 2); inlining up to 190 (including `l1_mmul`) was 30 % slower (code size); inlining everything did not finish
  compiling in ten minutes and was stopped. The L1/shared carveout moved the rate by less than the run-to-run noise.
- **The bars and the card.** Even a kernel bound only by the pipe would stop at `U / F` = 8.5e5 points a second on P. The
  instrument measured 136 us a point single-threaded in the same job (the amendment quoted 172), which put P's binding
  bar at 7.37e5, **87 % of the pipe's peak** at 2,355 MHz (and above the pipe's ceiling at the 1,070 MHz the card held
  under this load); d9's at 1.86e5, 51 %. On this card the P bar is out of reach for any layout; d9's is reachable only by
  a layout that keeps a point's hot set on chip, and only if the card holds its clock.
- **What would move it.** A point whose hot set lives in registers and shared memory (chains held as register blocks;
  step matrices recomputed instead of cached in memory: the same operations on the same operands, so the same bits); or
  a warp per point, which AMEND1 section 3 does not allow (its finest unit is one Sigma a thread) and would need an
  amendment; or a card with full-rate FP64 and HBM, which lifts both bounds.
- **The bits came cheaply.** The mechanical translation matched the WASM kernel on the first run at every point once
  the map served the kernel's harmless read of addresses 0 to 23 (the error flag caught it on every instance of the
  first run, as section 2 intends). Writing f64 arithmetic as C operators under `-fmad=false`, not as inline PTX, is
  what lets plant GP2 bite: inline `add.rn` cannot be fused whatever the flag says.

## Disclosures

- **Where the lane lives.** SPEC_L2 section 7 put the lane in `engine/crates/holon-gpu` with a Rust host (`cudarc`).
  AMEND1 replaced the lane by the kernel itself on the GPU and states no host; this build's host is the CUDA C++ driver
  in `gpu/l2gpu.cu` and the Node scripts in `engine/kernel/gpu/`, beside the kernel whose bits it carries. No Python.
- **The instrument's single-thread time** is L2G5's own method (4096 points, pinned core, at least ten seconds). The
  amendment's alternative, the instrument single-threaded over the full level-2 set, was not timed (about 26 minutes on
  P and 1.7 hours on d9 at the measured rates); the sixteen-thread bars are route R's logged rates as the amendment
  states them.
- **One speed job was stopped by me** (its d9 half) to yield the box to another owner's critical job; L2G5-GPU was then
  read whole on the final build. Each L2G3 row ran as one scheduler job (one slice: the whole row), after the GPU-free
  check of SPEC_L2 section 12.
- **Exploratory builds** (all functions inline; inline up to 60 and 190 instructions; register caps 64, 96, 128; L1
  carveout 0, 50, 100) gave the same bits where run and were not kept; the production build is the default
  (`gpu/build.sh`, every translated routine a separate device function).
- `gpu/build/` (the translation, the PTX, the binary, the run files) is regenerated and not committed.

Files: `gpu/translate.mjs`, `gpu/l2rt.cuh`, `gpu/l2gpu.cu`, `gpu/build.sh`, `gpu/l2gpu_lib.mjs`, `gpu/l2gpu_run.mjs`,
`gpu/rows_gpu.sh`, the gates `gpu/gate4_regime.mjs`, `gpu/gate6_bits.mjs`, `gpu/gate6_rows.mjs`, `gpu/gate8_mesh.mjs`,
`gpu/gate9_sat.mjs`, `gpu/gate5_speed.sh` with `gpu/gate5_read.mjs`, the plants `gpu/plants_gpu.sh`, `gpu/wat_plant.mjs`,
`gpu/plants/`, and `gpu/mathapi.mjs` with `gpu/cuda_math_api.txt`. Records in `l2_runs/`: `L2GPU_G4_G6_scripts.txt`,
`L2GPU_G6_integrals.txt`, `L2G3_gpu_<row>.json` and `L2G3_gpu_record.txt`, `L2G5GPU_*`, `L2GPU_G8_mesh.*`,
`L2GPU_G9_*`, `L2GPU_plants.txt`, `L2GPU_memory_P_L2.log`.
