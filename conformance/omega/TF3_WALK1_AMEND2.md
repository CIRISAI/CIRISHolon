# TF3-WALK-1 amendment 2: G-DL2's window bar, G-ODE's tolerance, and the loop's excess per decay

Committed alone on `omega/tf3-walk1` after gate run 1 and before any rerun. The frozen stake (`TF3_WALK1_STAKE.md`, `89e0fa49`),
amendment 1 (`1245c529`) and `SPEC_S1X_AMEND8_A5.md` stand in every line this file does not replace. It moves no branch edge and no
forecast. No read has been taken.

misfits: M-BAR-FROM-THE-READ, M-SOLVED-THEN-PREDICTED, M-CONTROL-CANNOT-FAIL, M-PLANT-SECTOR, M-PLANT-OBS, M-LOOP-BLIND.
- **M-BAR-FROM-THE-READ.** No branch edge moves.
  - Item 1 replaces a bar set from the printing with one derived from the two kernels' rounding.
  - Item 2 adds the equation's own Richardson residual, which the frozen rule left out.
  - Item 3 puts the loop's excess in the normalisation the record's loop uses.
- **M-SOLVED-THEN-PREDICTED.** No value of the read is computed: no `A_on`, `R3` or root.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-SECTOR, M-PLANT-OBS.** Every plant stands, each nonzero in the sector the plant acts on, and each
  still changes what its gate compares.
- **M-LOOP-BLIND.** "Loop" is the stake's join iteration; no holonomy is read.

witness: `step5_no_change_no_matter` (the stake's)

## What was seen

Gate run 1 (`tf3_walk1_runs/GATES_run1.txt`, committed as seen at `d3dc9edf`) ended `TF3 GATES RED`. Three gates were red. Every other
gate was green and every plant convicted.

1. **G-DL2's window clause.** Four of the seven windows differ from DL2-WASH-1's in the eighth printed figure:
   - S-O2 L-zB: `-1.6470472e-4` against `-1.6470473e-4`;
   - S-O2 L-1: `-1.6462197e-4` against `-1.6462196e-4`;
   - S-O3 L-1: `-4.0055896e-5` against `-4.0055897e-5`;
   - S-O3 L-3: `-3.9785029e-5` against `-3.9785032e-5`.

   The largest difference is `3e-12`. Every `A` agrees within `8e-8` relative, against tolerances of `6e-5` to `1e-3`.
2. **G-ODE.** At `phi = 0`, `k = -8`: `|diff| = 1.1332e-10` against `1.0194e-10`. The lines `phi = pi/4` and `pi/2` were green.
3. **G-LOOP.** `|a (d / eta) A / n' - 1| = 2.5201e-5` against `1e-5`, with `A = +1.2540163e-3` in units of `N_eq(0)`.
   - The record's root (`first_heat3_run/a_cell/G_CELL.txt`) was solved on lane W's tables built by `wframes ladder`. These carry
     `decays = decays_with(source(K), edges)`, the heaviest state's decays on the frames: `0.99998275` on each rung, computed since.
   - The record's `A_phys` is per those decays (`two_sector::TauLadder::a_phys`).
   - `2.5201e-5 - 1.7252e-5 = 7.949e-6`, the record's own residual.

## 1. G-DL2's window bar, from the rounding of two walks on the same tables

Two kernels walking the same tables differ in a rung's net by at most `16 u M_y` per frame: two sectors, eight roundings each, and
the record's absolute states, `|y| <= 1`. The window is `(2 f(128) - f(64)) / 2` with `f = n_M net`. **The window clause is green when**
`|window - DL2's| <= (1/2)(2 x 128 x 16 m_128 + 64 x 16 m_64) u`, where `m_n` is the frame count of rung `n`. The `A` clause stands.

## 2. G-ODE's tolerance carries the equation's own Richardson residual

DL2-WASH-1's tail carried the leading-order `D` and had no dependence on the rung. This tail is each rung's own generator. Its term
`C Y / (2 n_M z)` acts on the `O(1/n_M)` part of `Y`, so it carries `O(1/n_M^2)` terms that Richardson does not remove, as the walk
does. **The tolerance is `e(walk) + e(equation) + e_T`**, where `e(equation) = |o_top - o_mid|` is the same quantity as the walk's
`|w_top - w_mid|`. The window of `k`, the order part's `10` tolerances, and P-ODE-SIGN stand.

## 3. The loop's excess is per the heaviest state's decays on the frames

The loop's `A` (stake section 2, "The loop") and G-LOOP's `A` are `2 f'(128) - f'(64)` with `f' = f / decays_1`. Here `decays_1` is each
rung's `decays_with(source(K), edges_tau(n))`, the record's `TauLadder` normalisation of `A_phys`. The builder prints it. `R3 = A_on /
A_off` keeps its staked form: both terms carry the same divisor. The excess set against the measured one, `a d A / n'`, uses this `A`.
