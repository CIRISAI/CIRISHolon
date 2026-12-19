# JOIN-RATE-2, amendment 1: the LPM start, the numerical rule of the nested integrals, and their self-reports

Committed before the gates are run again: the draft `21006d27` and this revision after one review
(`join_rate2_prefreeze/REVIEW_AMEND1.md`). It changes no gate, no bar, no plant and no branch.

## What was seen before this amendment (`join_rate2_runs/PROBES.txt`)

- **The first gate run** (job `211450-ac28e5`, `join_rate2_runs/GATES.txt`) was killed at its `14400` s timeout with no
  gate line printed.
  - The fermion-exchange and Higgs integrands returned NaN: at nodes on the light cone (a logarithm of zero) and at
    `0 x inf` products. On a NaN the adaptive rule never met its tolerance, so it split every panel to the depth cap
    `40`.
- **Probes to find the cost.** Two of them read gate quantities at the gates' own points, and **both read red**:
  - G-LPM's quantity, at amendment 1's start (code `6afa3342`): `5.252469e-4`, `0.6 %` above the window's top,
    `[5.02e-4, 5.22e-4]`.
  - G-PHI's per-unit-`a_B` quantity, at the old nested-adaptive rule, unconverged (depth cap `8`): `7.716993e-4`,
    outside `[7.705e-4, 7.715e-4]`.
  - No other gate quantity was computed: not G-PHI's per-`h_t^2` quantity, nor any gate quantity under the rule below.
- **Off the gate points:** `fe_full(0.2)` under the rule below is `1.032181e-3`. Fit (60) gives `1.011489e-3` there, so
  the integral is `2.05 %` above the fit. G-FE's tolerance is `0.5 %`.
- **The motive for the rule change.** The record gives cost and NaN as the motive (`6afa3342`, `c6d65773`, `cfb18b01`).
  The change came after G-PHI's red probe. The tanh-sinh level `4`, the budget `4000` and the inner tolerance `1e-7`
  are fixed here, and no gate reading will change them.
- No line of the read has been computed.

## The changes

1. **The LPM start (stake section 1.4, in code since `6afa3342`).**
   - The frozen words are: "Start at `b_max = 30`, raised in steps of 30 until `b |sqrt Q| >= 10`".
   - At `b = 30`, for `p` near `-30`, the RK4 step `h 2 b |sqrt Q|` reached `6`, and the solve overflowed.
   - Amended: scan inward from `b = 300` on the RK4 grid, and start at the first point where `b |sqrt Q| <= 20`, on
     the decaying branch `z = -sqrt(Q) / b`. The step there is at most `0.04`.
   - The start's relative error, about `1 / (2 b |sqrt Q|)`, falls along the inward solve by
     `exp(-2 int b Re sqrt(Q) dt)`. Where `M_eff^2 < 0` and `Im Q` is small, `Re sqrt Q` is small and part of that
     error stays.
   - The ceiling is `b = 300`, where the kernel's table ends. A start there with `300 |sqrt Q| < 10` lies below the
     frozen floor.
   - Both are reported, deciding nothing: the count of starts at the ceiling, on every LPM total; and G-LPM's quantity
     with the start at `b |sqrt Q| <= 40` (step `0.08`), printed beside G-LPM as the start's error.
2. **The nested integrals of `fe_full` and of the Higgs exchange (stake section 5).**
   - The frozen words are: "adaptive Gauss-Kronrod in `k0` with the breakpoints and Gauss-Legendre in `K` and `p`".
   - Amended:
     - `k0`: adaptive Gauss-Kronrod (7, 15), relative `1e-7`, with the breakpoints and a budget of `4000` panels per
       interval.
     - `K` and `p`: tanh-sinh at level `4` (step `1/16`) on the same cut intervals, nodes kept `1e-12` from the ends.
       A dropped node carries weight under `2e-12` of its interval.
     - Eight threads share the `p` nodes and sum in a fixed order.
     - A non-finite value contributes `0`.
   - The budget hits and the zeroed values are counted and printed on G-FE, G-PHI and the read.
   - Checks off the gate points, at `G = 0.2`:
     - tanh-sinh level 4 against level 5: `7.7e-6` relative;
     - the inner rule against relative `1e-8` with budget `16000`: `2.3e-9` relative;
     - `82764` budget hits and `740074` zeroed values out of `7.9e7` panels.
3. **The host.** A plant runs its own gate only. P-CM is read on the gate run's own G-CM values. Each gate's line prints
   when the gate ends.

## The rerun's timeout

Measured at this rule: `90` s per `fe_full` at `G = 0.2`, `6` s per LPM total, `7` s per Higgs integral.
- **Gates:** 4 `fe_full`, 2 Higgs integrals and 2 LPM totals, then G-CM's 30 rates. Each rate is 2 `fe_full`, 2 Higgs
  integrals and 1 LPM total, about `200` s. That makes `30 x 200 + 400 = 6400` s.
- **Plants:** 12 `fe_full` plus small gates, about `1200` s.
- **Timeouts:** gates `25600` s and plants `4800` s, four times the measured sums, since `G = 0.05` and the join's `G`
  cost more per integral than `G = 0.2`.

misfits: M-SOLVED-THEN-PREDICTED, M-PLANT-OBS, M-PLANT-SECTOR, M-IDLE-CALIBRATED-TIMEOUT

- **M-SOLVED-THEN-PREDICTED.** Two gate quantities were seen red in probes and are disclosed above. No bar moves, and
  the rule's settings are fixed here.
- **M-PLANT-OBS, M-PLANT-SECTOR.** No plant changes. Each stays nonzero in the sector the plant acts on, as frozen.
- **M-IDLE-CALIBRATED-TIMEOUT.** The timeouts are four times the measured costs.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
