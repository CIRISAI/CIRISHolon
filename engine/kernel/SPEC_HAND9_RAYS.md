# The electron's driver on a layout of rays (HAND-9 amendment 3)

2027-01-01. Committed alone, before the code it governs is committed. The driver is `hand9_rays.mjs`; its point is the
certified kernel's own `h5e_point` (`kernel_h9e.wasm`, unchanged; `SPEC_HAND5_ELECTRON.md` section 4, the form words of
`SPEC_HAND9_MASS.md`). It takes the integral `SPEC_L2.md` section 3 takes: the point over the first band, out to the fold.
All arithmetic is f64, in the order written. `sincos6` and the Gauss-Legendre rule are `hand6_num.mjs`'s.

## 1. The layout's text

- Lines that begin with `#` and empty lines are comments. The rest is one line `rays`, then 96 lines, one a first cell,
  in the order `16 c + 4 i + j`: `c` the cube's face (axis `c >> 1`, side `+1` where `c & 1`, else `-1`), `i`, `j` in `0 .. 3`.
- A line is a tree in pre-order. `+` quarters a cell, its children in the order `(0,0), (0,1), (1,0), (1,1)`; a letter
  closes it with its count `k` (`a` is 0). Text that ends early or runs on is refused.
- A cell `(l, i, j)` has the side `h = 2^-(l+1)` and the corner `u0 = -1 + h i`, `v0 = -1 + h j`; the first cells have `l = 0`, and a
  child is `(l + 1, 2 i + x, 2 j + y)`. The digest is as in `SPEC_HAND6_DRIVE_AMEND6.md` section 2.

## 2. The fold

`s(k)` is the scalar part of the product of the beat's fifteen hops in `P`'s order, each on the right, a hop on axis `a`
of weight `w` the quaternion `cos(w k_a) + sin(w k_a) e_a`. Along a unit vector `n`, `s(r) = s((0.5 r) n)`: from `r = 1.0` by
`0.01`, at most 60 times, to the first `s <= 0`; then bisection, at most 80 times, until the bracket is under `1e-14`; the
fold `R(n)` is the bracket's middle. No zero is a refusal.

## 3. The units, the places and the weights

`R1 = 0.5`. The units are the inner ball's polar nodes, then the cells in the file's order.

- **The inner ball.** `--polar a`, `--inner i`, `--panels p`. For the polar node `z` of weight `wz` on `[-1, 1]` (`a` nodes),
  `s = sqrt(1 - z z)`, `wa = wz (2 pi / 2a)`; for `j` in `0 .. 2a - 1` at the angle `(2 pi (j + 0.5)) / 2a`; for `t` from `p - 1`
  down to `0` the panel `[R1/2^(t+1), R1/2^t]`, `half = 0.25 R1/2^t`, `mid = 0.75 R1/2^t`; for each node `x` of weight `w` of the
  `i`-point rule: `r = mid + half x`, the place `r n`, the weight `(wa (half w)) (r r)`.
- **A cell.** `--order n`. For `i`, then `j`: `a = u0 + (0.5 h)(x_i + 1)`, `b = v0 + (0.5 h)(x_j + 1)`, `q = (1 + a a) + b b`, the unit
  vector `(±1, a, b) / sqrt(q)` on the axes `(c >> 1)`, the next and the next, `wa = ((0.5 h w_i)(0.5 h w_j)) / (q sqrt(q))`, `R` its
  fold, `len = R - R1`. For `t` in `0 .. k` the panel from the fold inward from `len/2^(k-t+1)` (`0` at `t = 0`) to
  `len/2^(k-t)`, `half` its half width; for each node `x` of weight `w` of the `n`-point rule: `r = R - (lo + half (x + 1))`, the
  place `r n`, the weight `(wa (half w)) (r r)`.

## 4. The sums and the line

- In a unit, `S_j = S_j + w g_j` over its points in order, `g_j` the point's output `j` (`j = 0, 1, 2`), and `S_3` the weights' sum;
  then the units' sums in order. `X_j = -(S_j / (2 pi)^3 + 1 / (24 pi^2))`; `delta_f = ((X_0 + X_1) + X_2) / 3`.
- The line names the form, the strength, the plant bits, the layout's digest and count, the orders and the points, and prints
  `X_j`, `delta_f`, `S` and the inner ball's `S` in every bit. `--checkpoint` keeps each unit's sums; a run resumes from it.
- `--points` calls no kernel: the count, the sum of the weights and the sha256 of every point's place and weight as
  little-endian doubles.

## 5. The twin and its gate

`hand9_rays_ref` (holon-kernel-ref) reads the same text by its own reader, forms its own fold, places and weights, and calls the
referee's point `holon_kernel_ref::h5e::H5e::point`. **G-RT:** on a small layout at `lam = 0.3`, order 2, the driver on 1 and more
threads and the twin equal in every bit pattern and count, no value printed; on each layout of the read the count, the sum of
the weights and the sha256 of every point equal. Plants: `lam` moved by one unit in the last place; one letter of the
layout's text changed. The fold against the instrument's own `Beat2::fold` on a kernel rule's directions within `1e-13`.

**The halved steps, the twin's alone** (`HAND9_AMEND3.md` section 4 item 4). `--hscale s` multiplies the point's two steps, `hz`
and `hp` of `SPEC_HAND5_ELECTRON.md` section 4, by `s` after their clamps, and the line carries ` hscale=s`. At `s = 1` no bit
changes. The kernel forms its steps inside `h5e_point`, so the driver has no such option. The line's places and weights are
the driver's: its `points`, `S3` and `I3` must equal the whole-step line's in every bit.
