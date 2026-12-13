# The HAND-5 point on the graphics card: the contract

2026-12-13. Committed alone, before the device code it governs is committed (the files below were drafted in the
worktree in the same session and not built or run when this was written). Stake `conformance/unify/HAND5_STAKE.md`
(frozen), section 3, "Kernel tier"; kernel `kernel_h5.wasm` at `3cb5be4c...` (`SPEC_HAND5.md` with amendments 1
and 2). HAND-1's device point (branch `hand1/kernel-lane`, `KERNEL_B_LOG.md` step B5) is the pattern.

## What has been seen

The kernel's gate and plants on the CPU (`hand5_runs/GATE_HAND5_amend2.txt`), gates G-DW and G-DWa of the CPU
driver, the spike's cost-only counts. No device run of HAND-5 exists. No value of a four-band line at `lam = 1`.

## 1. The device point

- **The code is the kernel's.** `gpu/translate_h5.mjs` is HAND-1's `gpu/translate.mjs` with HAND-5's roots
  (`h5_init`, `h5_eval_args`, `h5_eval_box64`) in place of the L2 tier's, no L2 constants tables, and one more block
  form accepted (a multi-value block that names its type by index and repeats its results inline). Every instruction's
  translation is `translate.mjs`'s: each WebAssembly `f64` operation one IEEE operation, round to nearest even, on a
  fresh temporary, in the kernel's order. It writes `build_h5/h5dev.cuh`; nothing in it is edited by hand.
- **The map.** `gpu/h5rt.cuh` is `l2rt.cuh`'s primitives with HAND-5's memory: the kernel reads and writes only
  page 499 (from `0x1F30000`) and page 500 (from `0x1F40000`). An instance holds the window of each page the kernel
  touches, set by the host survey (`h5host`, the same translated code built for the host, run on every pinned item);
  an address outside the windows is a trap and the instance's error flag.
- **The instance.** `gpu/hand5_native.cuh` starts an instance as a fresh WebAssembly instance (both pages zero, then
  `h5_init`) and reads `H5_OUT` and `H5_STATUS`; it writes no `f64` operation. `gpu/hand5_gpu.cu` runs one instance a
  thread over items `t, t + T, ...` (an instance's pages persist from item to item, as the CPU driver's do), or one
  instance over every item in order (`--seq`).
- **Flags.** HAND-1's: `nvcc -O3 -arch=sm_89 -fmad=false -prec-div=true -prec-sqrt=true -ftz=false -Xcompiler
  -fno-fast-math,-ffp-contract=off`.

## 2. The gate, `gpu/gate_hand5_gpu.mjs`

- **Regime** (`gate_hand1_gpu.mjs`'s): no CUDA math API name in the device sources; every PTX function is the kernel's
  own translation or the runner's entry; 0 `fma`, 0 `min`/`max` on `f64`, every `f64` add, sub, mul, div and sqrt
  `.rn`; the contract's flags; 0 bytes of spill in every function `ptxas` reports; the translated file's wasm digest
  equal to `kernel_h5.wasm`'s.
- **The pins on the device, bit for bit** (`pins_hand5.json`): 16,384 points (on 2,048 instances, and again one fresh
  instance a point), 72 special points, 64 box rules, and the 14 refusals in order on one instance with the
  refusal count after each.
- **The plants on the device**: the 72 base points under each plant bit: P-W2, P-W3, P-W5, P-W8 and P-W10 each equal
  to the planted referee and different from the unplanted one (P-W10 from REV) on at least one point; REV (`0x10`)
  equal to the referee with REV.
- **Rate**: points a second, measured on 262,144 uniform points at `lam = 1`, `q = 0.035` on axis 0, for the scalar
  and for the link `A_1`; reported, it bars nothing.

A red line: the device point is not used by any driver.

Nothing in the stake, its amendment, `SPEC_HAND5*.md` or `SPEC_HAND5_DRIVE*.md` changes.
