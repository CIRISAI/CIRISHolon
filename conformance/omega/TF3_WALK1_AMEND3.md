# TF3-WALK-1 amendment 3: G-ODE's tolerance carries the rounding of the walk and of the equation

Committed alone on `omega/tf3-walk1` after gate run 2 and before any rerun. The frozen stake, amendments 1 (`1245c529`) and 2
(`3f831f0a`) stand in every line this file does not replace. It moves no branch edge and no forecast. No read has been taken.

misfits: M-BAR-FROM-THE-READ, M-SOLVED-THEN-PREDICTED, M-CONTROL-CANNOT-FAIL, M-PLANT-SECTOR, M-PLANT-OBS.
- **M-BAR-FROM-THE-READ.** No branch edge moves. The tolerance gains the rounding bound that G-TAIL0 and G-DL2's window already
  carry; the window of `k`, the factor `10` and the reading rule stand.
- **M-SOLVED-THEN-PREDICTED.** No value of the read is computed.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-SECTOR, M-PLANT-OBS.** P-ODE-SIGN stands, nonzero in the sector the plant acts on (the order
  term), and it flips the order part that the gate reads.

witness: `step5_no_change_no_matter` (the stake's)

## What was seen

Gate run 2 (`tf3_walk1_runs/GATES_run2.txt`, committed as seen at `65092f3d`) ended `TF3 GATES RED` on G-ODE alone. At `phi = 0`,
`k = -8`: walk `5.362074e-8`, equation `5.350742e-8`, `|diff| = 1.1332e-10` against `1.0466e-10`. Every other gate was green and every
plant convicted. A diagnosis by the instrument's own pieces (not a gate, no read value):

- **The increments per rung** (`n_M = 32, 64, 128`): walk `5.351651655e-8`, `5.351765964e-8`, `5.356919885e-8`; equation `5.351664090e-8`,
  `5.351066612e-8`, `5.350904075e-8`. The equation converges as `1/n_M^2`. The walk departs from it as the rung grows: by `1.2e-13`,
  `7.0e-12` and `6.0e-11`.
- **With the lighter states' sources off** (variant `NL`), the same reading gives `|diff| = 1.7e-11`.
- **Refining the continuation's grid** (`2000`, `8000`, `32000` points) moves the walk by at most `2e-12`. Refining the tail's table
  (`dz = 1/16`, `1/64`) moves the equation by `1e-15`.

**The cause is the walk's rounding.** At `k = -8` the washouts are scaled by `2^-8`, so the sources leave a common excess of order
`1e-2` in both sectors. `f = n_M Tr(n_l - n_b)` is a difference of order `4e-10`. The two sectors take different operation orders, so
their roundings do not cancel: about `16 u |y|` a frame. That is `16 x 691200 x 1.1e-16 x 1.3e-2 x 128 = 2e-9` in `f` at the top rung,
the size of the departure. The frozen tolerance carries the Richardson residuals and `e_T`, not this rounding.

## The tolerance

**G-ODE's tolerance is `e(walk) + e(equation) + e_T + r(walk) + r(equation)`:**
- `r(walk) = Sum_q c_q 16 m_q u n_q M_q`, with Richardson's weights `c = (0, 1, 2)` on the rungs `32, 64, 128`; `m_q` the rung's frames on
  `[60, 120]`; `M_q` the largest element of the walk's states at `60` and `120` (G-DL2's window bound, the same derivation).
- `r(equation) = Sum_q c_q 48 N_q u n_q M_q`, with `N_q` the RK4 steps (G-TAIL0's bound).

The reading rule stands: the smallest `k` of the window whose order part exceeds `10` times this tolerance, red if none.
