FIX-FIRST

# TAGGED-RETURN-1 draft 2 (mend 1, aca0c750): independent read of the mend

Reader of the mend, on a different model from the mender. Text read whole (585 lines), PROCESS.md sections 3 to 5, R1, R2, R3 of draft 1. Counts: 2 must-fix (M1, M2), 3 should-fix (S1 to S3). Every other hole of the 43 is fixed where section 15 says; nothing else must change.

## What I ran (no staked point, no kernel run)

- `python3 -B Audit/prereg_audit.py conformance/unify/TAGGED_RETURN1_STAKE.md`: ADMITTED. `python3 -B Audit/prereview_check.py ...`: PASSED. Neither tool reaches M1 or M2.
- Re-derived by a Node script of my own: `keep(q)` = 0.9894043786329, 0.9957224306869, 0.9969884501202, 0.9931928017603; `g_count` 0.0635737, 0.0256654, 0.0180693, 0.0408432; `g(8)` = 0.0562953837331, `X0` = -7.2783e-3, ratio 0.885513; the four cross forms at q = 0, +1/3, +2/3 (0.403711 / 0.326618 / 0.455906 / 0.455906; 0.284226 / 0.191685 / 0.450261 / 0.191685; 0.642454 / 0.596227 / 0.984093 / 0.208362); every edge of C0, CP, AXIS (0.675208, 1.481024, 0.032662, 0.671015, 1.490279, 1.210776); the AXIS cells (1.298144, 1.336691, 1.465980, 1.129288, 0.403711 to 0.455906 ... 0.326618); RATE's two inner edges 0.07914 and 0.18316; the side cell 0.098517 and 0.1126; the two run-over-the-count rows 0.054673 and 0.057280; `sin^2(pi/8)` = 0.1464466; `1 - cos(4 pi / 7)` = 1.2225209; the PAIR_A plant gap 5.684e-5 and the G-TR9 plant gap 6.318e-3 (printed 6.3e-3). The bar derivations of section 6 (343 eps; (eps/R)(1+c); eps/(R(q0)+R(y1)), by the partial derivatives of a/(a+b)) hold. Every number printed to its digits holds.
- Lean names: every witness resolves by last name (`six_pulse_geometry` states the two index lists and lengths only; `contact_phase`, `collective_contact`, `cyclic_reversible`, `step2_three_frames_one_beat` present; `walker_N2` and `kept_three_thirds` sit in LocalState/LocalStateDraft and are context only).
- Reserve versus points blocks: every gate, plant and line plant point lies outside every reserve region (checked block by block: the gate points at theta24 0 and 0.01 have q = -1/3 and so miss TR-charge-angles; the held-pair points have travel 0 and miss every reserve's travel = 1).
- Section 15 maps all 43 holes (R1 13, R2 14, R3 16); each mapped place holds the fix. G-TR6's withdrawal leaves no dangling reference (G-TR7 follows G-TR5 and the text says why there is no G-TR6).

## Must-fix

### M1. Section 5, RATE's CLOSED edge 0.0064 has no derivation and breaks the rule section 5 states.

Words at fault: section 5's first paragraph, "Every edge is the geometric middle of the facing ends ... or a tenth of the lowest nonzero cell"; the RATE regions "CLOSED `g < 0.0064`; COUNT-RATE `0.0064 <= g < 0.07914`"; the pre-review block's `0.0063999` and `0.0064`. Section 6 derives 0.07914 and 0.18316 and never mentions 0.0064; the numbers block has no row for it.

Why: the lowest nonzero cell on RATE is the count's band, whose low end is 0.054673 (the run over the count). A tenth of it is 0.0054673. 0.0064 is neither that nor, exactly, a tenth of 0.063574 (0.0063574). Under the stated rule, a read of 0.0058 is COUNT-RATE; under the printed edge it is CLOSED, a branch with a different kill ("this reader loses nothing"). C0 follows the rule (0.326618 / 10, the band's low end), so the two lines disagree on what "lowest nonzero cell" means.

Fix: set the edge by the rule at 0.0054673 (write 0.005467, with a numbers row "derived: 0.054673 / 10", and move `hi` / `lo` in the pre-review block and the region text), or write the one-line derivation of 0.0064 as a tenth of the count's point value 0.063574 rounded up, and amend section 5's rule sentence to say which cell it takes. Either way the text, section 6 and the block say the same. The plants (0 and 0 on RATE) and the forecast are unaffected.

### M2. Section 12 and G-TR8, "It runs its own G-TR1, G-TR2 and G-TR4, which must be green", contradicts the sheet's own rule (PROCESS section 5, rule 2).

Words at fault: section 12 first paragraph ("It gives no value, no cell, no edge, no line and no expectation") against G-TR8 ("It runs its own G-TR1, G-TR2 and G-TR4, which must be green") and section 12's last paragraph ("it runs its own G-TR1, G-TR2 and G-TR4 first").

Why: those three gates compare against bars (1e-13, 1e-11), against zero, and, for G-TR4, against the value 8.79615370829812e-4. A program that is to be green on them must be handed the bars and the value, so the sheet gives values and an expectation; or it is not handed them and cannot be green. If the author has the replay value, the author can tune to it, and G-TR4's replay row no longer checks the sheet's transcription independently (section 10, M-LEGS-SHARE-A-FOOT leans on exactly that). Rule 2's incident (A5's sheet stating the fix) is this shape. The model sheet (`conformance/unify/a9b_encounter/SECOND_SPEC.md`) gives no value and no bar.

Fix: the second program prints rows only (the round-trip amplitude error, `R` at theta = 0 on q0 and y1, and the replay row, among its named rows); the harness applies G-TR1, G-TR2 and G-TR4's bars and target to those printed rows after the program is delivered and committed. Reword G-TR8, section 12 and the pre-review text so no gate is "run by" the blind author. The order stays as staked.

## Should-fix

S1. Section 4 G-TR9 and the header: "the charge the kernel receives" is checked on the hop-by-hop host only (a held pair is not possible through `walkers.mjs`). Nothing gates that `walkers.mjs`, which makes the staked reads at q = 0, +1/3, +2/3 and along n, forwards the charge to the kernel (G-TR5 is at q = -1/3 only); a drop reads c = 1, BLIND, a branch with a physics meaning, and only G-TR8 would catch it. Fix: G-TR5 repeated at q = 0, +1/3, +2/3 (0 differing bytes) with a plant (q = -1/3 passed to `walkers.mjs`), landing a byte count printed by a run off the staked reads, or say in G-TR9 that it checks the host's pulses and that G-TR8 is the only guard of `walkers.mjs`'s charge path.

S2. Section 6, AXIS KEPT reuses C0's four cross forms for a different quantity (the cross part along n at q = -1/3) with no derivation that the cross part along n at q = -1/3 lies between 0 and X0. A same-sign-opposite cross part of the size of X0 gives 0.585, still under the edge 0.675, so no line changes; say so, or derive the range. Similarly note that the four forms are four members of a family `a + b q + c q^2` and that BLIND kills the count only with those four (section 11 says it; section 5's BLIND kill words match).

S3. Section 5 AXIS: KEPT's premise runs against the record's 0.487630 for the free travel (the stake says so). Say in the KEPT cell label that it is kept as a hypothesis the record already disfavours, so a KEPT read is credited as a surprise and not a replay; as written the line's kills are right and the label is not.

## Verdict

FIX-FIRST. M1 and M2 are two local rewrites; neither changes any value, region, plant or the staked point. After them the draft freezes, with S1 to S3 applied or answered.
