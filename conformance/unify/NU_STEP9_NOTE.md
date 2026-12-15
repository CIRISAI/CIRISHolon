# NU-STEP9: step 9 reads every row, the same for a member and its mirror; it does not fix the count

witness: `NuStep9.fast_share`, `NuStep9.third_share`, `NuStep9.mirror_share`, `NuStep9.rows_group_thirds`
(`lean/CIRISHolon/NuStep9.lean`: 7 theorems and 1 definition, zero errors, no `sorry`, no `axiom`; the planted share
`(6 + sqrt 2)/17` refused by `linarith`). Spine: `StraightLine.step9_charge_between_reads`, `share`, `cum_five`, `Phi_eq`,
`Phi_eq_zero_iff`, `orbitShare_five`, `orbitShare_ten`. Campaign 118. A derivation: no stake, no review.

## The answer

**Step 9 reaches every row.** Each turns, `Phi != 0` (`fast_turn`, `third_turn`, `rest_turn`): none is at the origin.

**What it gives each row**, read alone after one frame (the word's place):

| row | momentum | share after one frame | group of three |
|---|---|---|---|
| fast (periods 8, 16, 32) | `(0, +-pi/8, 0)` | `1 / (3 + cos (pi/8)) = 0.25485` (`fast_share`) | `1/3`, `2/3` |
| period 3 or 6 | `(pi/4, +-pi/4, 0)` | `(6 - sqrt 2) / 17 = 0.26975` (`third_share`) | `1/3`, `2/3` |
| at rest | `(pi/2, k, pi/2)` | `(4 + 2 a) / (12 + 4 a + d)`, `a = 1 - cos k`, `d = 1 - cos 2k` | `1/3`, `2/3` |

No lone row holds a third (step 9's own statement); every row's group holds exact thirds (`rows_group_thirds`).

**The member with the read and the member against it read the same.** The turn of each hop is `1 - cos (n k_a)`, even in
`k_a`, so the mirror `k1 -> -k1` leaves the turn after one frame and the whole turn unchanged (`mirror_share`): step 9
gives the third and the fourth the same share, as it gives the lightest and the heavy state.

**What it does not reach.** Step 9 reads where in the beat a pattern is read: the electric charge's thirds. It has no
reading of weak isospin, and it gives the member and its mirror the same value. So it neither removes the fourth nor says
which of the four light rows (`1`, `4`, `12 - 6 sqrt 3`, `12 + 6 sqrt 3`, `NuCount.four_light`) the weak force reads. The count
of light states stays four rows of the rule; the count read by the weak force is not fixed by step 3, step 9 or the corner
words (`NuWords.rows_off_corners`).

Owed (campaign 118): a reading of weak isospin on a returning pattern off the corners.

## Ledger

| premise | kind | where |
|---|---|---|
| the share, the turn, the whole turn | definitions | `StraightLine.share`, `cum`, `Phi`, `gturn` |
| the turn after one frame; the whole turn in cosines | theorems | `StraightLine.cum_five`, `Phi_eq` |
| the group's thirds where `Phi != 0` | theorems | `StraightLine.orbitShare_five`, `orbitShare_ten` |
| the rows' momenta | paper 2's census, as used on the record | `NU_DOSE1_STAKE.md`, `NuWords` |

## Prior art

Charge in thirds as a count over three orderings: Harari, Shupe (1979), credited in `PRIOR_ART.md` row C7. No further source
was read for this note.
