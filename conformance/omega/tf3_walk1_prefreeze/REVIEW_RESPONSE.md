# TF3-WALK-1: the response to the review, item by item

Every finding is accepted and applied in the one pass that froze the stake.

- **B1, the amplitudes.** Accepted. The doublet contraction weighs the direct, crossed and interference terms `1 : 1 : 1`, and the
  identical `phi-bar phi-bar` carries `1/2`. Now `S = (x^2/2)(B - (pi/c_N) delta) + (1/D)(x - (1 + x) ln(1 + x)) + x - ln(1 + x)` and
  `T = x^2/(1 + x) + x ln(1 + x)/(x + 2)`, with `2 S`, `2 T` equal to BDP Eqs. (190), (193) for `N_1` alone and `T / x` equal to
  Plümacher's Eq. (30). Each tends to `3 x^2 / 2`, BDP's `|M_+|^2 = |M_t|^2` (Eq. 202), and `G = (S + T)/(3 x^2)`. The series is `g1 =
  -1/6`, `g2 = 55/36 - kappa_N/3`, `g3 = 25/18 - 10 kappa_N/9`, the reviewer's values. Checked off the staked point at `c_N = 0.05`:
  `(G - 1 + x/6 - g2 x^2 - g3 x^3)/x^4` tends to `1.438` (`x = 0.01, 0.02, 0.04` give `1.445, 1.452, 1.467`). The normalisation of `T`
  differs from the review's proposal (`(4/3)[...]`). Taken with the review's `S`, that proposal gives `S : T = 1 : 2` at low energy,
  against BDP Eq. (202). G-AMP's integrands now carry the weights. The new P-AMP drops the `1/2`, giving `G_t(0) = 1` against `1/2`.
- **B2, the t-channel washes the sum.** Accepted. `q = q_s + q_t`. The table `W_j = w_j + q_t,j` washes `sigma` and the source.
  `Q_j = q_s,j` washes `delta` alone. `E`'s per-element form is unchanged, read with these tables, and the two-copy travel is the same unit
  with `W_j = w_j + q_j`, `Q_j = 0`.
- **B3, G-THERM's bar.** Accepted. The builder computes `g_k` to `k = 21` by series arithmetic. G-THERM compares `F` with the series to
  `k = 6` within `2 |t_7|` plus the quadrature's halving difference. The bound holds where the printed ratios `|t_(k+1)/t_k|` stay at
  most `1/2` for `k = 7..20`. The point `z_j = 200` is added. The tail's `e_rest` uses the same bound.
- **M1, the regime edge.** Accepted. BDP Eq. (216) is quoted as written: `c_N < delta`, `delta` smaller than one, with their numerical
  check at `0.1`. The loop's points with `c_N >= 1` carry no root. The spread between the constant and the running width is printed
  at every point as the regime's measure.
- **M2, the tail gates.** Accepted.
  - G-TAIL0's bound uses `M_Y = n_M max |Y(Z1)|`.
  - P-TAIL-NM now drops `n_M` from `1/(2 n_M z)` in the `h_T/2` run.
  - G-ODE's window is restated: every rate times `2^k`, and `I = max_j Int (W_j + Q_j)`.
  - The step `h_T` halves until every rate times `h_T` is at most `0.35`, and G-TAIL runs at every point read.
  - M-HUGE-TIMES-TINY now states rate times step.
- **M3, P-SRC.** Accepted. The plant moves to `w_j`, where G-SRC compares bits. The source check `Sum SV_j` against `N_j(Z0) - N_j(60)`
  is printed beside.
- **M4, P-SYM.** Accepted: `SV_1 (1 + 2^-20)`.
- **M5, G-PAIR.** Added: one `E` against `sigma' = sigma e + SV`, `delta' = delta e g` within `8 u` times the sum of the magnitudes of
  the terms. The plant is `(1 - g)` as `(1 - g^2)`.
- **M6, zero, sign and NaN.**
  - W-NOT-READ takes a non-finite `tol`.
  - W-ZERO (`|R3| <= tol`) stands before W-REDUCED and W-ERASED.
  - A loop point's sign is resolved when its `e(A_on) + e_T + e_rest < 1`.
- **M7, the scan.** Accepted.
  - The scan has two points an octave (`2^(k/2)`, `k = 0..67`), with a golden-section search of twelve walks around each local
    minimum of `f / n'`.
  - The maximum of `a (d / eta) A_on / n'` is printed.
  - A sign change across a `c_N >= 1` point is printed and not bisected.
- **S items.**
  - G-DL2 now compares the windows too, to half a unit of the eighth printed figure (two kernels on the same tables), and the full
    `A` within the sum of both walks' and both tails' measured errors.
  - The plants' failing numbers are restated (P-DL2 against S-O3's strings, P-AMP).
  - `c` is renamed `c_N` (the width) beside `c_k` (the read's coefficient).
  - The grid is stated: `x_j` is stepped between the record's `z` points in `z_j`, and the tail's tables carry the midpoints.
  - W-SPLIT and L-SPLIT are named.
  - The kernel tier is named: WebAssembly on the processor, by the lead's brief.
- **N items.** The constant-`h` read as a second control is not added: G-SYM reads the first clause exactly with the read off.
  `min_z (W_j + Q_j)` is printed beside.
