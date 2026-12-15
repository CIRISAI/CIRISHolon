# NU-PASS-DEF: the record defines the rule's mass by one pass; one pass gives both members a mass and picks neither

witness: `NuPass.rule_is_dwell_sq`, `NuPass.dwell_ratio`, `NuPass.both_members_massive` (`lean/CIRISHolon/NuPass.lean`: 6
theorems, zero errors, no `sorry`, no `axiom`; the planted ratio `3 + sqrt 3` refused by `linarith`). Campaign 118. A
derivation from the record's own definition: no stake, no review.

## The answer

**Per pass.** The record derives the rule's form from one pass of the moving read: "A read plane of fixed thickness moving
at speed 1 passes a pattern moving at `v` along its line in a time proportional to `1 / (1 - v)`. The dose a pattern takes in
one pass is its time in the plane, so the dose, and with it the coupling to the heavy state, goes as `1 / g`. The seesaw
squares it" (`TABLE_ROWS1_NOTE.md`, section 2). MOVING-READ-1 fired B-NOT-G on a periodic box, and the record puts the law
`1 / g` on one pass (`NU_ORBITS.md`, "What this note states and what is owed"). So `ruleMass v = (2 dwell v)^2`,
`dwell v = 1 / (1 - v)` (`rule_is_dwell_sq`).

**One pass gives both members of the third orbit a mass and does not pick one.** The member with the read dwells
`(3 + sqrt 3)/2`, the member against it `(3 - sqrt 3)/2`, ratio `2 + sqrt 3 = 3.732` (`dwell_ratio`, `with_dwells_longer`);
their masses are `12 + 6 sqrt 3` and `12 - 6 sqrt 3`, both positive (`both_members_massive`). Which of them is the third light
state is left open by the record in its own words: "The three are chosen, not selected by the rule" (`NU_GAPS1_STAKE.md`);
"Owed: why the fast pattern is the one moving against the read and the `3^(-1/2)` pattern the one moving with it (the signs
are chosen in the stake, not derived)" (`TABLE_ROWS1_NOTE.md`, section 2). The statement "the member the read takes more from
carries the orbit's mass" was NU-DOSE-1's and NU-PASS-1's reading, fixed before their runs; it is not on the record.

**The per-frame read is a different quantity.** NU-DOSE-1's `G` is the take per frame of a plane wave on a periodic block,
the quantity MOVING-READ-1's B-NOT-G separates from the dose law. Its sign at the derived width (`lambda = 1`, against the
read, `Delta_3 = +1.178e-5`) and at the record's setting (with the read, `-8.44e-11`) are reads of that take, not of the
rule's mass.

## Ledger

| premise | kind | where |
|---|---|---|
| the dose is the dwell of one pass; the seesaw squares it | the record's derivation | `TABLE_ROWS1_NOTE.md` section 2 |
| `1 / g` belongs to one pass | run (MOVING-READ-1, B-NOT-G) | `MOVING_READ1_RESULTS.md`; `NU_ORBITS.md` |
| `ruleMass`, `rule_third`, `rule_image_third` | theorems | `Locks.lean`, `NuOrbits.lean` |
| the three states chosen | the record's own statement | `NU_GAPS1_STAKE.md`; `TABLE_ROWS1_NOTE.md` |

Owed (campaign 118): what selects one member of the third orbit as the light state.

## Prior art

The seesaw: Minkowski; Gell-Mann, Ramond and Slansky; Yanagida; Mohapatra and Senjanovic (as in `NU_ORBITS.md`). A dose as
the time a moving detector spends on a moving object is the record's own arithmetic; no outside source was read for it.
