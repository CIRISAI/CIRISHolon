# CLOSED-GROUP: a whole is left alone

witness: `ClosedGroup.group_kept_iff` (`lean/CIRISHolon/ClosedGroup.lean`: 26 theorems, zero errors, no `sorry`;
three planted false statements refused, one error each). Spine: `Contact.kept_iff` and `Contact.pair_kept_iff` (one
beat on one thing and on the two a contact makes), `ThirdShare.thirds_make_whole` and `ThirdShare.copy_holds_third`
(the three copies' rates), `StraightLine.cellWidth` and `cell_holds` (step 11's cell), `Tower.sixteen`,
`Tower.one_cell_per_frame`, `Tower.never_faster_than_one`, `Tower.top_speed_exactly_when` (floors 1 and 4),
`StraightLine.travelThenRead` and `siteRead_fixes` (the frame of matter and the read at every site). Step 3 and step 9
of the straight line: thirds are read as a closed group, never as the lone member. Campaigns 44 and 38. No stake:
nothing here is a read. It is a theorem about the beat of `Contact.lean`, its arithmetic, and the algebra of the cell.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PARITY-PROTECT, M-BARE-CHARGE, M-COND-PROBE. The sector the plant acts on is
the Lean statement itself: each planted statement is false, and the checker refuses each (two thirds make the whole;
the cell of sixteen as `4 sqrt (log 3)`; a kept group faster than one). M-PARITY-PROTECT: "parity" names the one
parity rule on the five-bit word, quoted from the survey, and nothing here is protected by a parity. M-BARE-CHARGE:
"singlet" names the colour singlet in the prior art, and no charge is read. M-COND-PROBE: "inside" names a number
lying in an interval, and nothing is conditioned on a probe.

## The finding

**A group carried through the beat together and read once is left alone exactly when its members' turns add to a
whole turn. Three alike members at a third of a turn each are kept as a group, and none of the three is kept alone.**

## Proved

Smallest piece first.

1. **Two turns are one turn.** Two turns about the same axis are one turn by the summed angle (`turnZ_turnZ`). So a
   group's members, turned one after another, are turned once by the sum (`groupTurn_sum`), and the group's beat, the
   turns and then the one read, is `Contact.beat` at the summed angle (`groupBeat_eq_beat`).
2. **A whole is left alone.** With the read's axis off `z`, as the record's is, a group of any size is left alone by
   its beat exactly when the cosine of its summed turn is one: the turns add to a whole number of revolutions
   (`group_kept_iff`, the keystone). For each member on its own beat, every member is kept exactly when every turn is
   whole (`all_kept_iff`): `pair_kept_iff` for a family of any size.
3. **Kept members make a kept group.** Whole turns add to a whole turn (`each_whole_sum_whole`), so a group whose
   members are each kept is kept (`group_kept_of_each_kept`).
4. **Three thirds make the whole.** `cos (2 pi / 3) = -1/2` (`cos_third`) and three thirds add to `2 pi`
   (`thirds_sum_whole`). The group of three alike members at a third of a turn is kept, and each alone is not
   (`thirds_group_kept`). So the converse of point 3 fails: a kept group need not have kept members, and the thirds
   are the counterexample (`group_kept_not_each`, on the axis along `x`, `xAxis_unit`, `xAxis_off`). Two thirds do not
   make the whole (`two_thirds_not_kept`).
5. **One arithmetic, two objects.** A whole split into three equal shares adds back to the whole (`three_thirds`).
   `thirds_two_readings` derives two statements from it: the three thirds of the read's turn add to `2 pi`, and the
   three copies' rates `Gamma / 3` add to `Gamma` (`ThirdShare.thirds_make_whole`, through `copy_holds_third`). The
   objects are different. Here a third is an angle, the turn a member's mode gives its flavour vector between reads;
   in THIRD-SHARE a third is a rate, the diagonal entry of the read's rate matrix on the three copies. The existing
   definitions hold no map between the two, and none is claimed.
6. **Four free bits.** The sixteen words (`Tower.sixteen`) give `log 16 = 4 log 2` (`log_card_sixteen`,
   `log_sixteen`).
7. **The cell that holds one word counted whole.** `cellWidth (log 16) = 4 sqrt (log 2)` (`cell_of_sixteen`), with
   `3.3302 < 4 sqrt (log 2) < 3.3303` (`cell_sixteen_window`), a third of it in `(1.1100, 1.1101)`
   (`cell_sixteen_third`), and it inside `(3.25, 3.71)` with its third inside `(1.08333, 1.23667)`
   (`cell_sixteen_in_band`). This is the algebra of a step that holds `log 16` nats in a cell of width `2 sqrt k`.
8. **A kept thing walks the bare walk.** For one thing at the read's axis, a kept beat is the turn alone
   (`kept_beat_is_turn`). On the walk, when the state after a frame's travel lies along the read's axis at every site,
   the frame of matter, travel then read, is the travel alone (`kept_frame_is_travel`, from `siteRead_fixes`). For
   that state the travel carries nothing further than one cell per frame (`Tower.one_cell_per_frame`), and the bare
   walk's waves are never faster than one and reach one exactly where `top_speed_exactly_when` says
   (`kept_frame_one_cell`). The condition that the state is kept is an explicit hypothesis of both theorems
   (`hkept`). The speed bound is the bare walk's band (`OffsetWalk`, step 7's band), placed beside the frame's
   identity in one statement; the file does not compose the two.

## A ruling the research lead owns

Which quantity the wall's cell holds: the word's count, `log 16`, or the share the staked reads use. The record gives
two numbers for the cell's interval.

| number | where it comes from |
|---|---|
| step `3.25` to `3.71` Planck lengths, central `3.53` | `conformance/unify/CELL1_RESULTS.md`, CELL-1 under its staked species rule (`k_total = 2.63` to `3.45`); `STEELMAN.md`, floor 14 |
| cell `1.08` to `1.24` Planck lengths | the same step over three, the step being three cells (`ForcedThree.frame_spans_three_cells`); `STEELMAN.md`, the owed edges (campaign 38) |

`4 sqrt (log 2) = 3.3302` falls inside the first, and its third, `1.1101`, inside the second.

The survey of the cell (`conformance/kernel_spike/SURVEY_CELL.md` on branch `kernel/final-spike`, section 5), in its
words:

- For the count: "Under `held` (not the share), a fully worn mode holds log 2 (`ReadEntropy.held_none`). Sixteen
  words = five bits with one parity = four free bits, so ln 16 = 4 ln 2." And: "`WordCost.two_frames_return`: the
  sixteen are the walk's own and need no pump. On this reading the infinite no-pump history is free of parameters."
- Against: "every staked read uses the share, and a worn link shares nothing (`shared_none`). Held entropy at full
  wear grows with volume, so a per-cell count needs the wall to be one layer. And two orbitals a site give only ln 4,
  a cell of 0.785."
- The route it names: "prove that a wall cell holds one word's four bits worn to nothing. That gives ln 16 with no
  pump and needs a ruling that k is held entropy, not the share."

## A run

HAND-5 (campaign 44; stake `conformance/unify/HAND5_STAKE.md` on branch `hand1/drive-amend2`) reads a thing kept at
the forced strength of the contact: the hypothesis `hkept` of point 8, at that strength. Its read is in progress.

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, and checked with `lake env lean`. None is
committed.

| plant | statement | errors |
|---|---|---|
| 1 | two thirds make the whole: the group of two members at `2 pi / 3` is kept | 1 (`unsolved goals`: `4 pi / 3 = 2 pi` refused) |
| 2 | `cellWidth (log 16) = 4 sqrt (log 3)` | 1 (`unsolved goals`) |
| 3 | for a kept state, every wave of the bare walk is faster than one | 1 (`linarith failed`) |

## Prior art

That a group's phase is the sum of its members' phases, and that a closed set of three phases at a third each sums to
a whole, is the arithmetic of the three-phase line and of the cube roots of unity; the colour singlet as the balanced
set is the Standard Model's. `PRIOR_ART.md` is searched for the group form before any page calls it new.
