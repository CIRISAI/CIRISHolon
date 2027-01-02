# The HAND-6 driver, amendment 6: the exterior on a layout of boxes

2027-01-01. Committed alone, before the code it governs is committed. Amends `SPEC_HAND6_DRIVE.md` sections 1, 2 and 5,
as amendments 1 to 5 left them, for HAND-9 amendment 3 (`conformance/unify/HAND9_AMEND3.md`). The kernels are unchanged.

## 1. What has been seen

HAND-9 amendment 3 section 1. The driver of this amendment, its twin and the changed gate programs were written and
tried before this text, on the known forms, on `f = 9` off the staked strength, and on places, steps and weights alone.

## 2. The layout's text

- Lines that begin with `#` and empty lines are comments. The rest is one line `shift s`, `s = 0` or `1`, then 64 lines,
  one a first cell, in the order `16 a + 4 b + c` (`a, b, c` in `0 .. 3` on the axes 0, 1, 2).
- A line is a tree in pre-order. `x`, `y`, `z` halve the box along axis 0, 1, 2, the lower half first; `.` is a box of
  the layout; `-` is a box left out. Text that ends early or runs on is refused.
- A box is `(l_a, i_a)` on each axis: `side_a = (pi/2) / 2^l_a`, `centre_a = org + (i_a + 0.5) side_a`,
  `org = -pi + s ((pi/2) / 3.0)`. The first cells have `l = 0`; halving along `a` sends `(l_a, i_a)` to
  `(l_a + 1, 2 i_a)` and `(l_a + 1, 2 i_a + 1)`.
- The digest named in a line is the first 16 hexadecimal digits of the sha256 of the text without its comments and
  empty lines, each line ended by a newline.

## 3. The step

With `--layout`, in a box: `h = r / 64.0`; `s = smin / 64.0`, `smin` the box's least side; `h = s` if `s < h`; then the
cap of amendment 5 (`2^-10` on the words `0, 3, 5`, `2^-11` on `9, 10, 11`); then `--hscale`. The ball keeps its step with the
same cap.

## 4. The units, the places and the weights

- `--layout path --order n`: the exterior is the layout's boxes in the file's order, one unit a box, and `N` on the
  command line must be their count. `(x, w)` is the `n`-point Gauss-Legendre rule of section 4 on `[-1, 1]`, `1 <= n <= 16`.
- In a box, for `i0`, `i1`, `i2` each from `0`, `i2` fastest: `k_a = c_a + h_a x[i_a]`, `h_a = side_a 0.5`, less `2 pi`
  where `k_a >= pi`, its sign changed under `--mirror`; `r = sqrt((k0 k0 + k1 k1) + k2 k2)`; the weight
  `(vol ((w[i0] w[i1]) w[i2])) (1.0 - psi(r))`, `vol = (h_0 h_1) h_2`.
- The sums, the ball, the lines and the checkpoint are as before. The key and the printed line carry
  ` layout=<digest> order=n`, and ` mirror=1` under `--mirror`. `--rules` is refused with `--layout`.
- `--points` calls no kernel: it prints the exterior's count, the sum of the weights in order and the sha256 of every
  mode's `k0, k1, k2, h, weight` as little-endian doubles.

## 5. The twin

`hand6_drive_ref` takes the same options and reads the layout by its own reader (`holon_unify::hand9_box::read_layout`). Its
line has no `layout=` field. `--points` writes the raw doubles to the standard output, and the count and the sum to the standard
error.

**The reversed carrier, the twin's alone** (`HAND9_AMEND3.md` section 4 item 10). `--mass-rev`, on the words `9, 10, 11` with the
plant bit `0x10` and no other, takes the mass and its vertices on the hop list reversed, with every read before its hop: a factor
is `qmul(R_t, E_t)` and `qmul(R'_t, E_t)` where `SPEC_HAND9_MASS.md` section 2 has `qmul(E_t, R_t)` and `qmul(E_t, R'_t)`. Its line carries
` massrev=1`. The kernel's bit `0x10` leaves the mass on the forward list, and the driver has no such option.

Nothing else changes: without `--layout` every line of the driver and its twin is byte for byte as before.
