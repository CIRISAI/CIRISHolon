# TURN-SPREAD-1, amendment 1: what "the root search converged" means

2026-12-14. Committed alone, before any gate of the stake is run and before any staked cell is computed.

## The fault

The frozen stake (section 3, "The form's script"; section 6, NOT-READ) prints at every mode "whether the root search
converged inside its 3,000 steps", and NOT-READ fires on a root search not converged. The search is
`sixspin_box.mjs`'s Durand-Kerner iteration, whose own stopping rule is `mv < 1e-40`, `mv` the largest squared step
in coordinates scaled by `1e-3` about the base copy's level. That rule is under the rounding of a double: a step cannot
fall below a few units in the last place of the root it moves.

**Seen, on the record's carrier and no staked cell:** `sixspin_axes.mjs lev` on RANK-RATIO-1's cell C1 (box 21, one
axis, turn `1/512`, strength `1/2`) gives rows equal to the bit to RANK-RATIO-1's `C1.rows` at 108 of 108 modes, and
the `1e-40` rule is met at 0 of 108: every search runs its 3,000 steps. The largest step over the last 10 steps is
`2.07e-15` to `9.09e-15` (median `5.17e-15`) in the scaled coordinates, where the roots lie at magnitudes up to about
`30`. The search stands at its fixed point to rounding; the frozen wording would fire NOT-READ on every mode by the
stopping rule alone.

## The amendment

A root search has converged when the largest step over its last 10 steps is at or under
`216 x 2^-52 x max(1, max_i |r_i|)` in the scaled coordinates: `216 = 6^3`, the count of floating operations of one
pivoted elimination of the 6 by 6 determinant that each step evaluates, times the unit of rounding, times the largest
root's magnitude. At a root magnitude of `30` the bar is `1.44e-12`. A mode's form levels are converged when every one
of the seven searches at that mode (the first and the six refinements) has converged. Nothing else changes: the
3,000 steps, the seeds, the scale and the rates are `sixspin_box.mjs`'s.

## The plant of this bar

P-CONV: the bar divided by `2^20` (under the steps seen). The convergence count must fall at RANK-RATIO-1's C1 to
fewer than 108 of 108; it fails when 108 of 108 still converge.
