# End to end, short

The chain is assembled in two Lean 4 entry points — `EndToEndShort.short_chain` (the seven classical links) and `RelationalEndToEnd.rca_end_to_end` + `FinalThree` (the relational closure architecture replacing the external one-body reader) — with every proved theorem (`Layer A`), banked numerical gate (`Layer B`), and owed dynamical bridge (`Layer C`, `C1–C12` in `ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md`) separated explicitly.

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
The read's reader as the steelman banks it is one reader kept across the beat and turned at every hop, a third of the
quarter turn a frame; with the read inside the frame light is the only massless thing, and with one read a frame the seven
other corners stay massless. Proved: the stacking (`ReadStack.kept_stack`, `kept_three_thirds`) and the leak's algebra, the
quarter turn's own read dropping out and the leak zero exactly when the turned hops lie along the read's axis, with one read a
frame the form `(4 + 2 sqrt 3)(1 - n n^t)` (`KeptLeak.leak_drops_P`, `leak_zero_iff`, `end_form`). Read on a host: the zero
sets, the origin alone on a `48^3` grid at strengths `0.3`, `0.6`, `1` with the read at every hop, and the eight corners
`{0, pi}^3` with one read a frame (`KEPT_HAND_NOTE.md`, the finding).
On that reader the walk takes the third pattern that moves with the read (HOP-READ-1).

**4. A frame has eight still points, the cell's corners, where it turns nothing; they carry the colour bits of the sixteen
words of one generation, whose squared charge is sixteen thirds of the proton's; the beat has thirty-six.**
`NuWeakRead.corner_frame`, `Forced.reading_forced_sm`, `Whole.charge_sq`, `ConeCount.count_36`. **proved**
The thirty-six are counted over the ten orbits of `NODES.md`, whose algebra is outside Lean.

**5. An interacting particle on the beat slows by `0.0205143` per unit of coupling, alike on the three directions to seven
figures.**
**read**
The walk gives it with nothing taken in: one integral over light's first band, the coefficient of `ln 3` at `3.5555357` to `2e-8` on the certified kernel (PRICE-FORM-3, 128).
Recorded beside it, the corners' weight on another set of cones: light's running on the kept carrier with one read a frame has the
seven corners' exact weight `-80/9 + 8 - 8/3 = -32/9` (`KeptLeak.kept_sums`, `kept_W_one`), with the partners' `3/2` the
coefficient `(16/3)/(24 pi^2) = 2/(9 pi^2)`, and that coefficient times `ln 3`, less `1/(24 pi^2)`, is `(16 ln 3 - 3)/(72 pi^2) = 0.0205144`
(`EndToEndShort.coefficient`, `price_form`, arithmetic); the price's own coefficient reads `1.98e-5` under `32/9` (PRICE-FORM-3). The electron's `ln 3` comes from the six axis points where its
photon is soft; the corners never enter its loop; the `16/3` is the partners' `3/2` on the corners' weight, not the
sixteen's charge (`KEPT_HAND_NOTE.md`, section 7).

**6. The neutrino rule gives the three masses as one, four and `12 + 6 sqrt 3` times the lightest, and at a frame's third
of the bit the walk takes the third pattern that moves with the read, on one frame repeated with a new reader each frame and
on three stacked frames with one kept reader.**
`Locks.rule_lightest`, `rule_second`, `rule_third`, `Locks.gapRatio_bounds` (gap ratio `33.361`); `NuThirdRead.takes_with`,
`third_read_table`. **read**
Read: NU-DOSE-1 amendment 8, one frame repeated with a new reader each frame, WITH at both measures of a third,
`Delta_3 = -1.5537e-6` and `-5.5790e-6` against bars near `1e-13`; KEPT-READ-1, three stacked frames with one reader kept
across the beat, the member moving with the read taken more, `1.594597e-4` a beat against a bar of `7.9e-13`, read twice; the
staked branch was named by the label and its forecast was not met; the kept reader turns the side and the stacked frames alone
keep it (`KEPT_READ1_RESULTS.md`).
HOP-READ-1, the reader turned at every hop, `pi/60` a hop, kept across the beat: the walk takes more from the member that moves
with the read, `1.124974e-3` a beat against a bar of `2.9e-12`, read twice, the forecast met, the same side with the plane
held, with shares by hop size and once a frame (`HOP_READ1_RESULTS.md`).
Recorded as arithmetic, a coincidence of the angles: `tan (pi/4 - theta)` at `theta = pi/12, pi/4, pi/2` is `1/sqrt 3`, `0`,
`-1`, the rows' three speeds (`EndToEndShort.rule_at_turns`, `ReadTurnRule.rule_turn`). The record's own relation turns the
reader by `(pi/12)/(1 - v)` a pass, `0.197 pi`, `pi/12` and `pi/24` on the three rows (`ReadTurnRule.pass_turn`,
`pass_not_identity`, `READ_TURN_RULE.md`); the identity holds only because the rows' speeds are tangents of multiples of
`pi/12`. Nothing is owed for it.

**7. From there the ledger's chain carries on: the unified coupling `8 pi` as the share of one act, the horizon, dark energy
as a count of frames, and the first frame's fill.**
`EndToEnd.end_to_end_ruled`, `EndToEnd.end_to_end` (on `Ruled`, `Measured` and `Owed`, as the ledger counts them). **proved**

## Owed

- One top speed: on the read once a frame light's speed rises toward long scale, `W(1) = -32/9`, and one speed is not a
  fixed point (`KeptLeak.kept_W_one`, `kept_fixed`, `kept_repels`); owed is the sign of the two prices' difference at full
  strength on the banked carrier (HAND-9, 44).
- The mixing: the identity at every order on a kept reader and on a reader that walks (`KeptMixing.kept_no_difference`,
  `ReaderWalks.difference_commutes_turn`, `NextOrderMixing.joint_one_step`); the read's strength changing from beat to beat,
  `9.2e-5` a beat, separates the two words at first order in the families' turn (`NextOrderMixing.ratio_change`) and gives
  entries of `5e-9` at the turn charm over top asks (`MIXING_ASK_NOTE.md`); owed is a change of the read from one beat to the
  next of order one that breaks the copies' turn (135).
- The neutrino rule's rows on the beat, where the carried speeds give gap ratios `2.26` to `8.70` (`kept_read1/BEAT_ROWS.md`); 118.
- The act's chance at one loop: at the derived matching constant `-8/pi` (`1/alpha_U = 22.586`) the run finds no partner
  scale, the residual `-6.34` to `-9.22` (SPLIT-SPECTRUM-2, line E-D); 136.
- One tan beta for the join and the top, and the excess's sign and size on the three-flavour walk; 136, 121.

## Relational closure assembly (`RelationalEndToEnd.lean`)

Proved in Lean (`RelationalEndToEnd.rca_end_to_end`, zero `sorry`, standard axioms `[propext, Classical.choice, Quot.sound]`; full steelman in `conformance/unify/STEELMAN_RCA_END_TO_END_2026-12-15.md`):

- **Interior encounter strata:** `PAIR_A` (hops 1, 4 — edge middles) and `PAIR_B` (hops 2, 3 — face middles) spend the exact quarter-turn budget (`6 x pi/24 = pi/4`), share the cyclic far-corner reflection algebra and identical soft-colour form (`pair_strata`, `kept_six_twelfths`, `cyc_half_colour`, `complementary_soft_form`), and lift `(pi, pi, pi)` 141x from `3.60e-5` to `5.08e-3` with zero extra zeros on `48^3` (`ASTRA_SCREEN1_RESULTS_2026-12-15.md`).
- **One-body obstructions:** any frame-boundary schedule stays in class 0 (`frame_boundary_schedule_one_class`), stationary mixing requires distinct word reductions (`stationary_mixing_requires_distinct_reductions`), and any heavy-doublet or rank-one form has zero commutator determinant (`heavyDoublet_comm_det`, `rank_one_no_CP`).
- **Relational closure & covariant links:** `P T Q != 0` witnesses non-closure of a retained one-body projection (`relational_closure_witness`); the reversible cyclic correlation hull is the smallest `T`-invariant closed view (`cyclic_invariant`, `cyclic_minimal`, `cyclic_reversible`); projected transport between neighbouring closed subspaces transforms covariantly with covariant polar factor (`link_transform`, `polar_link_covariant`); the Cayley response of any unitary beat is Hermitian (`cayley_hermitian`).
- **First decisive gate owed:** `RELATIONAL_RETURN_ALGEBRA_01` (`rank O = 3`, `dim A' = 1`, `D_u D_d != 0`, `||[H_u, H_d]||_F^2 > 0`, `Im det[H_u, H_d] != 0`) and `kept_prices.mjs` on `PAIR_A` / `PAIR_B`.
