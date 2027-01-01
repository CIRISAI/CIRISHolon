# PRICE-FORM-2 amendment 4: plant P5's second clause is struck

Written 2027-01-01 (UTC) and committed alone, before either split cell is computed. It amends one row of the plant table of
`PRICE_FORM2_STAKE.md` (frozen `c71748fd`; amendments 1, 2 and 3).

**Ruled by the research lead, 2027-01-01 (UTC):** the second clause of plant P5 is struck.

**What changes: one clause.** P5 adds a hidden slow mode to the calibrator C1. Its row asks for two things:

1. "M-ORDER red (ratio near `0.354`)". This stands as written.
2. "and with M-ORDER switched off, `|L_C - exact| > E`: the gate is what protects". This is struck.

**Why.** The second clause says that only the gate stands between the planted fault and a wrong read. On the device's
calibration cells, with the gate switched off, the estimator misses the exact value by `1.541e-6` and its own error bar is
`E^cal = 4.512e-6`. The bar holds the planted fault by itself, so the clause's sentence is false on this calibrator. The
plant is there to turn M-ORDER red. It does, on all three rows (`0.201` and `0.259`, `0.216` and `0.274`, `0.228` and
`0.284`, against `0.125 +- 0.0125`).

**What follows.** G-PLANTS is read on the first clause of P5 and on every other plant as the stake words it. No cell, rung,
arm, estimator, bar, model gate, branch or prediction changes.

**What was seen when this was written.** Every cell on disk, with W10_18, C12 and C15 of the owed ones
(`I = -6.1357657988` at C15). M-ORDER is red on rows A and B of the band's own cells, as amendment 3 says, and a red model
gate is NOT-PINNED. PRICE-FORM-3 has read NOT-32/9 under its own stake (`conformance/unify/PRICE_FORM3_RESULTS.md` on the
branch `claude/price-form3`), and the integral stands at 28 figures outside both stakes. This amendment is written after
that look, and a read under it says so.

**The cells of this batch.** SPLIT15_18 and SPLIT18_15, `205,488,576` points, which the stake reports and no branch reads.
Still owed after them: C18 and C21 on P, and the controls d6, d7 and d9. The queue halted before C18 on the research
lead's word of 2026-12-31.

witness: none (amendment 2's reason stands)

misfits: M-PLANT-OBS (contacted: what the plant acts on is the calibrator's depth rows, nonzero there, and the gate it
names turns red on each of the three)
