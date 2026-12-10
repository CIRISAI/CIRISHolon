# The HAND-1 integral driver (stage B): binding specification

Written and committed alone before any driver, Rust twin or stage-1 harness code exists. Builds directly on stage A
(`engine/kernel/SPEC_HAND1.md`, `src/d0_hand1.wat`, `holon_kernel_ref::hand1`) and reproduces the adaptive tensor
Gauss-Legendre cubature rule of `holon_unify::lorentz::{cubature_box, rule, polarization}` and
`holon_unify::lorentz3::polarization_l` with thread-count-independent bit-for-bit reproducibility.

Every constant, loop order, stack order, summation order and normalisation below is binding: Gate G-D1 compares the
Node/WASM driver and the Rust bit-referee twin bit for bit, and compares 1 thread against 4 threads bit for bit.

## 1. Arithmetic and constants

All floating-point operations are IEEE 754 binary64 (`f64`), round-to-nearest-even, with no fused multiply-add
contraction (`a + b * c` is a multiply followed by an add). Expressions written `a * b * c` or `a + b + c` associate
strictly left to right.

| name | decimal | IEEE 754 `f64` bits |
|---|---|---|
| `PI` | `3.141592653589793` | `0x400921fb54442d18` |
| `TWO_PI` (`2.0 * PI`) | `6.283185307179586` | `0x401921fb54442d18` |
| `TWO_PI_3` (`(TWO_PI * TWO_PI) * TWO_PI`) | `248.05021344239853` | `0x406f019b59389d7b` |
| `STEP` (`PI / 4.0`) | `0.7853981633974483` | `0x3fe921fb54442d18` |
| `GX[0]` | `-0.8611363115940526` | `0xbfeb8e6dbcf63985` |
| `GX[1]` | `-0.3399810435848563` | `0xbfd5c23fd9dd3dfd` |
| `GX[2]` | `+0.3399810435848563` | `0x3fd5c23fd9dd3dfd` |
| `GX[3]` | `+0.8611363115940526` | `0x3feb8e6dbcf63985` |
| `GW[0]` | `0.3478548451374538` | `0x3fd64340f7e7b66a` |
| `GW[1]` | `0.6521451548625461` | `0x3fe4de5f840c24ca` |
| `GW[2]` | `0.6521451548625461` | `0x3fe4de5f840c24ca` |
| `GW[3]` | `0.3478548451374538` | `0x3fd64340f7e7b66a` |

`GX` and `GW` are the exact 4-point Gauss-Legendre nodes and weights of `holon_unify::lorentz`.

## 2. Inputs and point integrand

A driver run takes:

- `list_id` (`i32` in `0..=4`): `0` `beat_list`, `1` `beat_rev_list`, `2` `triple_list`, `3` `control_list`,
  `4` `frame_list`.
- `field` (`i32` in `0..=3`): `0` scalar `Phi`, `1` link `A_0`, `2` link `A_1`, `3` link `A_2`.
- `axis_q` (`i32` in `0..=2`): external momentum axis; the momentum vector is `q_vec = [0.0, 0.0, 0.0]` with
  `q_vec[axis_q] = q`.
- `q` (`f64`): external momentum magnitude along `axis_q`.
- `tol` (`f64`, `> 0.0`): absolute tolerance on the normalised integral `E2`.
- `plants` (`i32`, `(plants & ~0x0f) == 0`): stage A plant bitmask (`0` for unplanted).
- `threads` (`u32`, `>= 1`): number of worker threads (each top box is one task).
- `max_evals` (optional `u64`, `0` or omitted = unlimited): evaluation cap after which the driver stops early and
  reports `CAPPED`.

At each quadrature point `k = [k0, k1, k2]`:

- The Node driver calls the stage A WebAssembly kernel's point export `h1_eval_args(list_id, field, plants, q_vec[0],
  q_vec[1], q_vec[2], k0, k1, k2)` (or writes `H1_IN` and calls `h1_eval`) on a thread-local WebAssembly instance
  initialised by `h1_init()`, and reads `(re, im)` from `H1_OUT` (`+0`, `+8`). If `h1_eval_args` returns `0`
  (refusal) or either component is non-finite, the driver aborts with a non-zero exit status.
- The Rust twin calls `holon_kernel_ref::hand1::Hand1::eval(list_id, field, plants, q_vec, k)` (identical bit for bit
  to `pol_integrand` on valid inputs) and aborts if it returns `0` or non-finite.

## 3. Top-box partition of `[-pi, pi)^3`

The Brillouin zone `[-pi, pi)^3` is cut into `8 x 8 x 8 = 512` equal top boxes indexed by `(ix, iy, iz)` with
`ix, iy, iz in 0..8`. The linear index (with `x` outermost, `y` middle, `z` innermost) is:

```
idx = (ix * 8 + iy) * 8 + iz        (0 <= idx < 512)
```

For each axis index `m` in `{ix, iy, iz}` (`0 <= m < 8`):

```
lo_m = f64(m - 4) * STEP
hi_m = f64(m - 3) * STEP
c0_m = (lo_m + hi_m) / 2.0
h0_m = (hi_m - lo_m) / 2.0
```

In IEEE 754 `f64`, `(c0_m, h0_m)` equals the exact depth-3 octree centre and half-width (`h0_m = PI / 8.0`) produced
by three bisections of `[-PI, PI]` in `lorentz::cubature3`, and preserves exact mirror symmetry `c0_{7-m} = -c0_m`.

Each top box is assigned the absolute tolerance:

```
box_tol = (tol * TWO_PI_3) / 512.0
```

## 4. Adaptive rule inside one top box (and summation order)

Each top box `idx` is integrated independently on a worker thread by the exact adaptive rule of
`lorentz::cubature_box`, starting at zone depth `d = 3` (the depth of the `8 x 8 x 8` cut) with depth cap `MAX_DEPTH = 22`.

### 4.1 4-point tensor Gauss-Legendre rule `rule(c, h) -> (r0, r1)`

Starting from `r0 = +0.0`, `r1 = +0.0`:

```
for i = 0, 1, 2, 3:
  for j = 0, 1, 2, 3:
    for k = 0, 1, 2, 3:
      w = ((((GW[i] * GW[j]) * GW[k]) * h[0]) * h[1]) * h[2]
      (v0, v1) = eval_point(c[0] + (h[0] * GX[i]),
                            c[1] + (h[1] * GX[j]),
                            c[2] + (h[2] * GX[k]))
      r0 = r0 + (w * v0)
      r1 = r1 + (w * v1)
```

Each call to `rule` evaluates the integrand at exactly `64` points.

### 4.2 Adaptive stack loop and deterministic summation order

For a single top box with `(c0, h0)` and `box_tol`:

1. `vol0 = (h0[0] * h0[1]) * h0[2]`.
2. Initialise `acc0 = +0.0`, `acc1 = +0.0`, `boxes = 1`, `evals = 64`, `capped = 0`.
3. Evaluate root: `(v0, v1) = rule(c0, h0)`.
4. Initialise a LIFO stack `stack = [(c0, h0, v0, v1, 3)]`.
5. While `stack` is non-empty:
   - Pop `(c, h, val0, val1, d)` from the top (last pushed) of `stack`.
   - `hc = [h[0] / 2.0, h[1] / 2.0, h[2] / 2.0]`.
   - Initialise `sum0 = +0.0`, `sum1 = +0.0` and an empty 8-entry list `kids`.
   - For `sx` in `[-1.0, +1.0]`:
       For `sy` in `[-1.0, +1.0]`:
         For `sz` in `[-1.0, +1.0]`:
           - `cc = [c[0] + (sx * hc[0]), c[1] + (sy * hc[1]), c[2] + (sz * hc[2])]`.
           - `(vr, vi) = rule(cc, hc)`.
           - `sum0 = sum0 + vr`; `sum1 = sum1 + vi`.
           - Append `(cc, hc, vr, vi, d + 1)` to `kids`.
   - `boxes += 8`; `evals += 512`.
   - `e0 = abs(sum0 - val0)`; `e1 = abs(sum1 - val1)`; `err = (e0 >= e1) ? e0 : e1`.
   - `share = ((h[0] * h[1]) * h[2]) / vol0`.
   - `limit = box_tol * share`.
   - Acceptance test (matching `lorentz::cubature_box`, with `d >= 3` already at the floor `d + 1 >= 3` and zone depth
     cap `MAX_DEPTH = 22`, minimum child half-width `PI / 2^22`):
     - If `(err <= limit && d + 1 >= 3) || d + 1 >= 22`:
       - If `err > limit`: `capped += 1`.
       - `acc0 = acc0 + sum0`.
       - `acc1 = acc1 + sum1`.
     - Else:
       - Push `kids[0], kids[1], ..., kids[7]` onto `stack` in that order (so `kids[7]`, the `(+1, +1, +1)` octant, is
         on top and popped next).
6. Return `(acc0, acc1, evals, boxes, capped)` for this top box.

**Summation order inside a box.** Because `stack` is a LIFO stack seeded with the single top box and extended in the
fixed `(sx, sy, sz)` order `(-1,-1,-1)` through `(+1,+1,+1)`, the accepted child sums `(sum0, sum1)` are added into
`(acc0, acc1)` in one fixed depth-first traversal order (`(+1,+1,+1)` branch first, `(-1,-1,-1)` branch last). That
order depends only on the top box index `idx` and the integrand, never on thread count or worker scheduling.

## 5. Combination across the 512 top boxes and normalisation

Once all 512 top boxes have completed, the host combines their results in strict ascending index order
`idx = 0, 1, ..., 511` (`ix` outermost, `iy` middle, `iz` innermost):

```
tot0 = +0.0
tot1 = +0.0
for idx = 0 .. 511:
  tot0 = tot0 + box_acc0[idx]
  tot1 = tot1 + box_acc1[idx]

re = tot0 / TWO_PI_3
im = tot1 / TWO_PI_3

total_evals  = sum_{idx=0..511} box_evals[idx]
total_boxes  = sum_{idx=0..511} box_boxes[idx]
total_capped = sum_{idx=0..511} box_capped[idx]
```

For every completed (uncapped) run, `total_evals == 64 * total_boxes`. Because each top box's `(acc0, acc1, evals,
boxes, capped)` is deterministic and the 512 box values are summed in fixed index order `0..511`, `(re, im)` and the
three counts are bit-for-bit identical for any number of threads.

## 6. Evaluation cap (`max_evals`)

When `max_evals > 0` is supplied, workers maintain a shared atomic counter of evaluations performed. Before each
top-box root evaluation (`+64`) and each 8-child expansion (`+512`), a worker checks whether the shared counter has
reached or exceeded `max_evals`. If so, it stops immediately, sets a shared `CAPPED` flag, and returns without
completing remaining boxes. When the `CAPPED` flag is set, the driver reports status `CAPPED` along with the
evaluations, boxes and depth-capped boxes accumulated before stopping, and makes no claim on `(re, im)`. When
`max_evals` is omitted or `0`, or is not reached, the run finishes all 512 top boxes and reports status `OK`.

## 7. Output and Gate G-D1

Every completed run reports:

- the real and imaginary totals `(re, im)` as 16-hex-digit IEEE 754 `f64` bit patterns (`0x...`) and decimals (except
  when invoked in cost-only mode, which hides `re`/`im` so no value of `E2` is printed),
- `evals` (total point evaluations),
- `boxes` (total 4-point rule boxes evaluated),
- `capped` (total boxes accepted at depth cap 22 with `err > box_tol * share`),
- status (`OK` or `CAPPED`) and wall time in seconds.

**Gate G-D1.** On `triple_list` (`list_id = 2`), for the scalar field (`field = 0`) and for the link `A_1`
(`field = 2`), with `q = 0.4` along axis `0`, `tol = 4.8e-4`, `plants = 0`:

1. `hand1_drive.mjs` (1 thread) equals `hand1_drive.mjs` (4 threads) bit for bit on `re_bits`, `im_bits`, `evals`,
   `boxes`, and `capped`.
2. `hand1_drive.mjs` equals the Rust twin `hand1_drive_ref` (both 1 thread and 4 threads) bit for bit on `re_bits`,
   `im_bits`, `evals`, `boxes`, and `capped`.
