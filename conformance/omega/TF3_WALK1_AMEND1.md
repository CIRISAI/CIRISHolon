# TF3-WALK-1 amendment 1: G-THERM's bound, G-LOOP's bar, and the kernel's check of `Q`

Committed alone on `omega/tf3-walk1` before the instrument and before any gate. The frozen stake (`TF3_WALK1_STAKE.md`, `89e0fa49`)
and `SPEC_S1X_AMEND8_A5.md` (`cf66e5af`) stand in every line this file does not replace. It moves no branch edge and no forecast.

misfits: M-BAR-FROM-THE-READ, M-SOLVED-THEN-PREDICTED, M-CONTROL-CANNOT-FAIL, M-PLANT-SECTOR, M-PLANT-OBS, M-LOOP-BLIND.
- **M-BAR-FROM-THE-READ.** No branch edge moves. Item 1 completes a gate's derived bound (a resolution and a rounding floor it left
  out); item 2 puts G-LOOP on the record's own bar; item 3 corrects an instrument check against the physics the stake states.
- **M-SOLVED-THEN-PREDICTED.** No value of the read is computed: no `A_on`, `R3` or root. The smoke runs below built tables, compared
  kernel and referee on one table, and printed the thermal factors.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-SECTOR, M-PLANT-OBS.** Every plant stands as staked, each nonzero in the sector the plant acts on, and each
  still changes what its gate compares.
- **M-LOOP-BLIND.** "Loop" is the stake's join iteration; no holonomy is read.

witness: `step5_no_change_no_matter` (the stake's)

## What was seen

Smoke runs of the instrument before commit, all at the cell's width (`c_N = 0.10059`):
- One table, rung 32, `phi = pi/4`: the kernel equals the referee in kernel mode in every bit, and the platform referee equals the
  general path in every bit. The tables took 8.3 s.
- **G-PAIR:** `3.7e-17` against `8u`; P-PAIR off by `9.7e-2`.
- **G-AMP:** relative `7.9e-13` against `1e-10`; P-AMP gives `G_t(0) = 1`.
- **G-THERM (ii):** ratio `0.486`; P-RIS ratio `2.001`.
- **G-THERM (i)**, bar `2|t_7| + halving`:
  - At `z_j = 60`: `|F - series| = 1.72e-11` against `2|t_7| + halving = 2.80e-11`. The largest ratio `|t_(k+1)/t_k|` over
    `k = 7..20` is `0.778`, above `1/2`.
  - At `z_j = 200`: `|diff| = 5.3e-15` against `1.56e-15`. The halving difference, `1.55e-15`, is at the double's rounding.
- **The subtracted s-channel factor is negative near the pole:** `F_s(z_j = 3) = -1.0038e-2`, with `F_t = 0.18540`. `F_s(1)` and
  `F_s(10)` are positive.

## 1. G-THERM (i)'s bound

**The ratio condition reads the `k >= 7` with `|t_k| >= u |F|`.** A term below the double's resolution of `F` changes nothing that can
be printed. At `z_j = 60` the terms past `k = 10` are below `1e-17`, and the `0.778` comes from `k` near `20`.

**The bound adds the quadrature's rounding floor `4 N_q u |F|`**, where `N_q` is the count of the integral's nodes, printed. These are
the four roundings a point of G-QUAD.

The bar is `|F - Sum_(k<=6) t_k| <= 2 |t_7| + halving + 4 N_q u |F|`, with the ratios over the resolved `k` at most `1/2`.

## 2. G-LOOP's bar: FIRST-HEAT-3 G-CELL (iii)'s, at the record's `n'`

The frozen bar asks the direct walk's root to lie within `1e-5` of the record's `n' = 20356.383029616172`. That root was read from an
interpolated `A`, and its direct residual is `|n_direct / n' - 1| = 7.9e-6` (`FIRST_HEAT3_CELL_RESULTS.md`, G-CELL (iii)). The
slope of the loop's right side is `(1/2) dln A / dln kappa = 0.43` (`A ~ kappa^0.85`, `FRAME_JOIN1_STAKE.md`). So the direct root lies
`7.9e-6 / (1 - 0.43) = 1.4e-5` from the record's, and the frozen bar cannot hold on a correct instrument. This is arithmetic on the
record; nothing was measured.

**G-LOOP reads G-CELL (iii)'s own quantity.** With every term but `w_1` off, at `n' = 20356.383029616172`: `|a (d / eta) A / n' - 1|
<= 1e-5`. P-LOOP (`a = 1`) stands; its residual is `0.10`. The loop's bisection root is printed beside it.

## 3. The kernel's check of `Q` (`SPEC_S1X_AMEND8_A5.md` section 1)

`Q_j = q_s,j` is the RIS-subtracted s-channel rate. BDP's subtraction leaves it negative near the pole (seen: `F_s(3) < 0`), while the
net's washout `w_j + q_s,j + q_t,j` stays non-negative. **`tf_frames` refuses an entry with `Q` not finite, `|Q| > 1e300`, or `W + Q <
0`.** It no longer refuses `Q < 0`. `E` is unchanged: `e g = exp(-(W + Q))` over a frame is at most `1`. The minimum of `W_j + Q_j` is
printed beside (stake section 4).
