# REVIEW_3 of LORENTZ3D_STAKE_DRAFT_v4.md

**NOT CLEAN** (one stale and self-contradicting sentence in GY-C; everything else closed).

Read v4 whole against v3 by diff and grep. REVIEW_2 items: N1 (GY-B) closed: only `|g| <= 1` gates, ratios reported (checked: `rho^{-1/2}` growth from 0.4 at 1e-3 gives 4 at 1e-5). N2 closed (gate 1 names PP0, PP0b, PP10; gate 2 PP0, PP10; PP0b's gate-1-only is consistent with section 3). N3 closed (Q5 wording). N4 closed (staked plants defined; RG3 and SY2's route R clause relation stated). D1 GY-C derived (arithmetic checked: bar `0.4 mu(1+ln 1/mu) + 1.2e-3` = 7.0e-3, 4.4e-3, 2.9e-3; margins 74/150/299 and 179/359/720; `2.9e-3/(8 pi^3)` = 1.2e-5), but see B-1. D2 SY4 derived as an interval, closed. D3 SY2b reported, closed; no `3e-5` left.

Branches Q1, Q3, Q4, Q5, Q2: every run in exactly one (not read or gate red or staked plant lost: Q1; arm P or total runs: Q3; settles not alike: Q4; settles and alike with SY3 failed: Q5; with SY3 met: Q2). The total's alikeness is not read, only the partner's; the gauge loop's is the 3C record, so this is consistent.

## Open

**B-1 (FIX). GY-C line 165 still carries the old bar and the old monotone clause next to the new ones.** It says "must be at most `1e-2` raw in magnitude at every `(R, mu)`, and the magnitude at `mu = 5e-4` must be smaller than at `mu = 2e-3` at each `R`", then "The bar is `0.4 mu(1+ln(1/mu)) + 1.2e-3`", and then "(A requirement that the difference fall with `mu` ... is not made.)". A second implementer cannot tell whether the bar is 1e-2 or 7e-3 (the sign of the gate is the same, the pass set is not: 5.5e-3 at `mu = 5e-4` would pass 1e-2 and fail 2.9e-3), nor whether monotonicity is required. Corrected: replace "must be at most `1e-2` raw in magnitude at every `(R, mu)`, and the magnitude at `mu = 5e-4` must be smaller than at `mu = 2e-3` at each `R`. The bar is" by "must be at most, in magnitude at every `(R, mu)`,".

## Notes (no change needed to freeze)

N-a. SY4's upper end `c <= 1.22` ignores the ladder's own deviation from its limit at `k = 9` (gauge size `0.16 x 3.9e-4 x 8.85 = 5.5e-4`): with it the largest bar that still sees `C_Y = 0` is `c <= 1.06`, and `c = 1.0` leaves 0.0034 against `0.0042 - 5.5e-4 = 0.0037`. It sees it only if the partner's coefficient is gauge-sized or smaller; the sentence "SY4 at `k = 9` is, with GY-C, the stake that sees a wrong constant" is conditional on that. SY4 changes no outcome, so reported as is.
N-b. GY-B names 64 rays but not their directions; two implementers sample different rays, and the bound `|g| <= 1` is not sensitive to it (finite limits 0.15 to 0.4 in every direction I tried). Say "64 Fibonacci directions into the half space of `F`" if exactness is wanted.
N-c. GY-C's 0.4 and 1.2e-3 are fitted to the same nine residuals they bound (they were produced with 48 nodes, so the 1.2e-3 is partly counted twice); it is conservative, and the nine observed lie under the bar (closest 5.5 against 7.0).
