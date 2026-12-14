# The HAND-6 driver, amendment 3: the mass form of HAND-8

2026-12-14. Committed alone, before the code it governs is committed. Amends `SPEC_HAND6_DRIVE.md` sections 3 and 5 for
HAND-8 (`HAND8_STAKE.md`, frozen at 1f8173c6; the kernel contract `SPEC_HAND8_MASS.md`, c0e6ba84 on `unify/lambda-star`).

## What has been seen

The driver of amendments 1 and 2: HAND-6's read at `λ = 1` and the ladder (`HAND6_RESULTS.md`); the light kernel's fork
`kernel_h8.wasm` (176f4960) with G-M0 (i) green and f = 0 equal to HAND-5's pins and HAND-6's G-ZT line
(`hand8_runs/G_M0_LIGHT_WASM.txt`). No line of the driver at a form other than 0 has been run.

## The amendment

- `--form f`, `f ∈ {0, 3, 5}`, default `0`. With `f != 0` the CPU path runs on `kernel_h8.wasm` (unless `--wasm` names
  another) and each worker calls `h5_form(f)` once after `h5_init`; the device path runs the server
  `gpu/build_h8/hand8_points` (named by `--rules`), whose start reads `u32 plants, f64 lam, u32 form`; the twin
  (`hand6_drive_ref`) takes `--form f` and calls `holon_kernel_ref::hand5::eval5f`.
- The device server `hand8_points` is `hand6_points` with the point `h8r2_eval` of `gpu/hand8_reg2.cuh`
  (`hand5_reg2.cuh` with the contract's forms written by hand, line for line with `h8/e0_hand5f.wat`); at `f = 0` every
  line of the point is `hand5_reg2.cuh`'s.
- The run's key and the printed line gain `form=f` when `f != 0`; a line at `f = 0` prints as before.
- Gate G-ZT is run at each form (`λ = 0.3`, `N = 32`, the ball's orders halved): the driver on 1 and 2 threads, the twin
  and the device server equal in every bit and count; P-ZT as before.

Nothing else changes.
