# End to end, short

The ledger is `END_TO_END.md`. This page is the chain in seven links, one sentence each, with the theorems and one word:
**proved** (a theorem in Lean), **read** (a run on the kernel), **owed** (a run or a derivation the record does not hold). The Lean file is
`lean/CIRISHolon/EndToEndShort.lean`: one theorem, `short_chain`, that states the links from the files that prove them; its two
hypotheses are named, NU-DOSE-1's rows (`NuThirdRead.Rows`) and the ruled principles (`EndToEnd.Ruled`); zero errors, on
`propext`, `Classical.choice` and `Quot.sound`; a copy with the gap ratio's `33.36` turned to `33.37` fails the checker.

**1. A pattern moves at most one cell each frame, and that is the top speed.**
`StraightLine.step1_one_cell_per_frame`. **proved**

**2. A frame carries a pattern across one cell, corner to corner, in five hops; three frames with the directions turned
make a beat of fifteen hops and three cells along the corner line, so the three directions are alike and the step of three
cells gives three copies of every word.**
`CubeWalk.frame_in_cell`, `CubeWalk.beat_three_cells`, `StraightLine.step2_three_frames_one_beat`,
`ForcedThree.three_copies`, `ForcedThree.step_three_is_the_walk_on_a_class`. **proved**

**3. A read turns a little reader; a quarter turn writes one bit, three reads of a twelfth of a half turn on one kept reader
make that quarter turn, so a beat writes one whole bit, each frame a third; charge comes in those thirds, and reading
before travelling instead of after gives antimatter.**
`ReadWidth.quarter_turn`, `ReadStack.kept_stack`, `ReadStack.kept_three_thirds`, `StraightLine.step3_thirds`,
`RipplesWrite.thirds_make_beat`, `Locks.antiparticle_frame`, `WalkCPT.antiparticle_frame_walk`. **proved**
The turn `pi/12` is a frame's third in the turn measure on a kept reader; the record also carries the weight measure, `1/3`,
and the read alone does not fix which (`NuShareStrength`; NU-DOSE-1 amendment 7).

**4. A frame has eight still points, the cell's corners, where it turns nothing; they carry the colour bits of the sixteen
words of one generation, whose squared charge is sixteen thirds of the proton's; the beat has thirty-six.**
`NuWeakRead.corner_frame`, `Forced.reading_forced_sm`, `Whole.charge_sq`, `ConeCount.count_36`. **proved**
The thirty-six are counted over the ten orbits of `NODES.md`, whose algebra is outside Lean.

**5. Light's loop over the seven moving corners runs with one coefficient, and the electron's price is that coefficient
times `ln 3`, less `1/(24 pi^2)`.**
**owed**
Proved: the arithmetic. With K10's three corner shares at `-80/9`, `8`, `-8/3` (sum `-32/9`, words), times `3/2` with the
partners, the coefficient is `(16/3)/(24 pi^2) = 2/(9 pi^2)`, and `(2/(9 pi^2)) ln 3 - 1/(24 pi^2) = (16 ln 3 - 3)/(72 pi^2) =
0.0205144` (`EndToEndShort.coefficient`, `price_form`). Read: K10's shares are computed, `-8.8890`, `8.0001`, `-2.6667`, sum
`-3.5556` (`KEPT_HAND_NOTE.md`; `ConeCount.W`), equal to those fractions to the table's four decimals; the electron's price is
computed at `0.0205139`. Owed: that the two logarithms are one object (the one-speed lane, 44) and the closed form at `1e-6`
(PRICE-FORM-2, 128).

**6. The neutrino rule `4/(1 - v)^2`, with `v` the tangent of the quarter turn less the reader's turn, gives `12 + 6 sqrt 3`,
`4` and `1` after one frame, one beat and two beats, gap ratio `33.361`, and the walk takes the third pattern with the read
at a frame's third.**
**owed**
Proved: `tan (pi/4 - pi/12) = 1/sqrt 3`, `tan (pi/4 - pi/4) = 0`, `tan (pi/4 - pi/2) = -1`, and the rule there
(`EndToEndShort.rule_at_turns`; `Locks.rule_third`, `rule_second`, `rule_lightest`, `Locks.gapRatio_bounds`). Read: NU-DOSE-1
amendment 8, WITH at both measures of a third, `Delta_3 = -1.5537e-6` and `-5.5790e-6` against bars near `1e-13`
(`NuThirdRead.takes_with`, `third_read_table`). Owed: that a pattern's speed along the read is the tangent of the turn left
over (the weak-read lane, 118).

**7. From there the ledger's chain carries on: the unified coupling `8 pi` as the share of one act, the horizon, dark energy
as a count of frames, and the first frame's fill.**
`EndToEnd.end_to_end_ruled`, `EndToEnd.end_to_end` (on `Ruled`, `Measured` and `Owed`, as the ledger counts them). **proved**

## Owed

- Which way light's price runs and where it stops: on the kept carrier it falls without bound as the probe's momentum
  falls, at every strength, `-(3/2)(3.5556 / 24 pi^2) ln(1/q)` with the partners (`kept_hand/FORMS.md` K10.4); 44.
- The mixing from a reader that itself walks: on a kept reader the read is the same operator every beat and the mixing stays
  the identity (`KeptMixing.kept_no_difference`); 135.
- The rule on the beat: the carried rows give gap ratios `2.26` to `8.70` (`kept_read1/BEAT_ROWS.md`); KEPT-READ-1, 118.
- The act's chance at one loop: at the derived matching constant `-8/pi` (`1/alpha_U = 22.586`) the run finds no partner
  scale, the residual `-6.34` to `-9.22` (SPLIT-SPECTRUM-2, line E-D); 136.
- One tan beta for the join and the top, and the excess's sign and size on the three-flavour walk; 136, 121.
