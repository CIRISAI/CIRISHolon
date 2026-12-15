# JOIN-RATE-2, amendment 1: the LPM start, and the numerical rule of the three nested integrals

Committed alone, before the gates are run again. It changes no gate, no bar, no plant and no branch.

## What was seen before this amendment

- **The first gate run** (`join_rate2_runs/GATES.txt`, job `211450-ac28e5`): killed at its `14400` s timeout with no
  gate line printed.
  - The cause was NaN. The fermion-exchange and Higgs integrands returned NaN at nodes on the light cone (a logarithm of
    zero) and where a `0 x inf` product falls. On a NaN the adaptive rule never met its tolerance, and it split every
    panel down to the depth cap of `40`.
- **Probes**, off the gate points, to find the cost (host and instrument commits `52924ba9` to `cfb18b01`). Two of them read gate
  quantities at the gates' own points, and they are disclosed here:
  - `probe lpm`: `Gamma_N^(1<->2) / (h^2 T^4) = 5.252469e-4`, the G-LPM quantity, with amendment 1's start. G-LPM's
    window is `[5.02e-4, 5.22e-4]`.
  - `probe phi` at the old nested-adaptive rule, depth cap `8`: `7.716993e-4` per unit `a_B`, the G-PHI quantity, against
    `7.71e-4 +- 0.005e-4`. That rule was not converged.
  - `fe_full(0.2)`, off the gate points, under the rule below, at tanh-sinh levels 2, 3, 4 and 5: `1.033520e-3`,
    `1.032166e-3`, `1.032181e-3` and `1.032173e-3`. Fit (60) at `G = 0.2` is `1.011531e-3`.
- No line of the read has been computed.

## The changes

1. **The LPM start (stake section 1.4).**
   - The frozen text starts at `b_max = 30` and raises it in steps of 30 until `b |sqrt Q| >= 10`.
   - At `b = 30`, for `p` near `-30`, `|Q|` is large and the RK4 step `h 2 b |sqrt Q|` reaches `6`. That is outside the
     stability region, and the solve overflowed to NaN.
   - Amended: scan inward from `b = 300` on the RK4 grid, and start at the first point where `b |sqrt Q| <= 20`, on the
     same decaying branch `z = -sqrt(Q) / b`. The step there is `h 2 b |sqrt Q| <= 0.04`.
   - The inward Riccati flow is attracted to the decaying branch, so the start's relative error, `1 / (2 b |sqrt Q|)`,
     decays along the solve.
2. **The three nested integrals of `fe_full` and of the Higgs exchange (stake section 5).**
   - The `k0` integral stays adaptive Gauss-Kronrod (7, 15), relative `1e-7`, with a budget of `4000` panels per
     interval.
   - The `K` and `p` integrals use tanh-sinh at level `4` (step `1/16`) on the same cut intervals, with nodes kept
     `1e-12` from the ends.
   - Eight threads share the `p` nodes and sum in a fixed order.
   - A node whose value is not finite contributes `0`. Such a node is a point of measure zero on the light cone, or a
     `0 x inf` product.
   - Level 4 against level 5 differs by `7.7e-6` relative at `G = 0.2`.

## Review

One fresh reviewer (Opus, standing approval) reads this amendment before the rerun. Its findings and their answers sit
in `join_rate2_prefreeze/REVIEW_AMEND1.md`.

misfits: M-SOLVED-THEN-PREDICTED, M-PLANT-OBS, M-PLANT-SECTOR, M-IDLE-CALIBRATED-TIMEOUT

- **M-SOLVED-THEN-PREDICTED.** Two gate quantities were seen in probes and are disclosed above. No bar moves.

- **M-PLANT-OBS, M-PLANT-SECTOR.** No plant changes; each stays nonzero in the sector the plant acts on, as frozen.
- **M-IDLE-CALIBRATED-TIMEOUT.** The rerun's timeout is sized from the probes' measured costs at this rule (`90` s per
  `fe_full` at level 4, `6` s per LPM total), not from an idle guess.
witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
