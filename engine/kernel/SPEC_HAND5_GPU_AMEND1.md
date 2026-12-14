# The HAND-5 point on the graphics card, amendment 1: a hand-written register layout as a second certified point

2026-12-13. Committed alone, before any of its code. Amends `SPEC_HAND5_GPU.md` by adding a second device point and
nothing else; the translated point and its certificate stand. The lead's ruling of 2026-12-13: card time is the scarce
thing; the read uses whichever certified point is faster, and lines already taken stay valid, since both points give
the CPU driver's bits.

## What has been seen

The translated point's certificate (`hand5_runs/GATE_HAND5_GPU.txt`, `GATE_HAND5_GPU_i400.txt`): every pin bit for
bit, every plant caught; inline 400 at 2.39 to 2.55 million scalar and 1.31 to 1.37 million link points a second.
G-DWg cases (i) to (iv) on it. No value of a line at `lam = 1`.

## 1. The layout

`engine/kernel/gpu/hand5_reg.cuh`: `h5_eval_impl` of `e0_hand5.wat` (`SPEC_HAND5.md` section 3 with amendments 1
and 2) and the HAND-1 routines it calls (`src/d0_hand1.wat`), written by hand in CUDA:

- **The same operations in the same order.** Every `f64` operation of the kernel's path for the point, each one IEEE
  operation in round to nearest (`l2rt.cuh`'s primitives), in the kernel's order; no operation added, dropped or
  reassociated. A value the kernel stores and loads again is kept in registers or in a per-thread array; that moves
  no bit. Transcendentals: the translated `$l1_sincos` (`k_l1_sincos`) and nothing else.
- **Where the kernel's own reuses drop work** (`SPEC_HAND5_AMEND2`: field 0's skip, the diagonal traces), the layout
  drops the same work and no other.
- **Refusals and plants** are the kernel's: the same refusal codes and count, and the plant bits `0x01` to `0x20`
  with the kernel's effects.
- **The instance** keeps no state between points that the kernel does not keep (the kernel's caches are bit-neutral,
  so the layout may keep them or not).
- **The box rule** `h5_eval_box64` is the kernel's loop over the layout's point.

## 2. Its certificate, `gpu/gate_hand5_gpu.mjs --layout reg`

- **On the host first.** The layout built for the host (`H5_HOST`) against `pins_hand5.json`: every point, special
  point, refusal (with the count) and box rule bit for bit, and the plant set. A red host check: no device run.
- **On the device:** the regime audit of `SPEC_HAND5_GPU.md` section 2 (no CUDA math API name, every PTX function the
  layout's or the translation's, 0 `fma`, 0 `min`/`max` on `f64`, every `f64` add, sub, mul, div, sqrt `.rn`, the
  contract's flags, 0 spill bytes), then the same pins bit for bit, the same plants caught.
- **Rate:** measured as the translated point's (262,144 uniform points at `lam = 1`, `q = 0.035`, scalar and link
  `A_1`). Target: at least three times the translated point's rate (inline 400) for each field. Below the target the
  layout is still certified if its gate is green, and the read takes the faster point.
- **In the driver:** G-DWg's cases (i) to (iv) with the digest (`SPEC_HAND5_DRIVE_AMEND5`) on the batched driver
  built on the layout, against the CPU driver, before it takes a line.

Nothing in `SPEC_HAND5*.md` or `SPEC_HAND5_DRIVE*.md` changes.
