# MASSES1B_STAKE: how much of the 16 % `m_b` excess is loop order

Written and committed alone, before any code or number of this follow-up. MASSES1 found `m_b(m_b) = 4.867` GeV from `y_b = y_tau` at `M_U` (top-down, two-loop Yukawa betas, 3-loop QCD mass running), `+16.4 %` over `4.183`; RUNNING1's bottom-up run at the same point (`m_S` 1 TeV, `tan beta` 50) gave `y_b / y_tau = 1.04` with one-loop Yukawa betas. Question: how much of the difference is the loop order of the Yukawa equations.

## The 2x2

Cells: direction (top-down: `y_t = y_b = y_tau` at `M_U` fixed by `m_tau`, read `m_b`; bottom-up: measured `m_t`-side `y_t(M_Z) = 0.97`, `m_b(M_Z)` from `m_b(m_b) = 4.183`, `m_tau`, run to the `alpha_1 = alpha_2` crossing, read `y_b / y_tau`) times loop order of the Yukawa equations (`one`: MSSM Yukawa betas at one loop, Standard Model stage `y_t` at one loop and the QCD mass running at one loop; `two`: the MASSES1 equations). Gauge equations (two loops, Yukawa terms in them) are the same in every cell. The excess `E` is `m_b(pred)/4.183 - 1` top-down and `y_b/y_tau - 1` at `M_U` bottom-up (the two are the same statement: the unified `y_b` would be `y_tau`). Added row, labelled: RUNNING1 as built (its bottom-up Yukawas are one-loop and hold `y_b`, `y_tau` fixed from `M_Z` to `m_S`), to reconcile with its `1.04`.

## Statements

- **L1 (the fraction).** `F = (E_one - E_two) / E_two` in the top-down column, with `E_two = 0.164`. Band `|F| in [0.25, 1.5]`: the two-loop Yukawa terms are `-(22 + 5 + 5 + ...) y^4 / 16 pi^2` at `y ~ 0.6`, against a one-loop `y_b` coefficient that nearly cancels between `7 y^2` and `16/3 g_3^2` there; so they are of the size of the whole one-loop running and may exceed it. HIT: `|F|` inside the band. Sign is reported and not staked.
- **L2 (direction).** At the same loop order, `E` top-down and bottom-up agree within `0.03` (the two directions solve the same equations; what separates them is the `y_t(M_Z)` input and the crossing definition).
- **L3 (reconciliation).** RUNNING1 as built reproduces its `y_b / y_tau = 1.04 +- 0.01` at this point. The remainder `E_RUNNING1 - E_(bottom-up, one)` is the cost of holding `y_b`, `y_tau` fixed from `M_Z` to `m_S` (the Standard Model stage's QCD running of `y_b`, `-2 alpha_s/pi` per e-fold, about `-15 %` over `ln(1000/91)`); stated as the second named cause, band `[0.05, 0.20]` in `E`.

## Plant

Amendment hook only: if the one-loop cells do not reproduce the two-loop code's own one-loop limit (the `one` switch must give exactly `yuk_beta_parts().0 / 16 pi^2` and `gamma_0` only), a test fails and the run is not read.
