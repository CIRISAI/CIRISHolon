# END-TO-END: the hypothesis ledger of the chain

Written 2026-12-14 on `lean/end-to-end` with `lean/CIRISHolon/EndToEnd.lean`, recounted against the file on main
(63 theorems, links 9b and 9c included),
zero errors, no `sorry`, no `axiom`; `end_to_end_forced` and `end_to_end` depend on `propext`, `Classical.choice` and
`Quot.sound` only. A copy with `frame_third_of_beat` set to `1/4` fails the checker, exit 1, and so does a copy with `massive_iff_turns` turned to `K_b = 0 ↔ Phi k ≠ 0`.

witness: end_to_end_forced
witness: end_to_end
witness: keystone
witness: end_to_end_ruled
witness: tilt_write_frame

misfits: M-BARE-CHARGE, M-LOOP-BLIND (each by word only: "discharged" is a proof's word and no charged pair is read; "one-loop" names `ForceWholeCarry`'s running and no loop observable is staked; this ledger stakes no gate, no carrier and no read)

## The count

The theorems the chain uses carry **38** named hypotheses. **14** are discharged by the chain, each from an earlier
link. **6** are carried: **3** by `Ruled` (`act_fills` and `light_whole`, holonomics, ruled 2026-12-13;
`holder_span`, H0's holder of four cells, the write rule, ruled 2026-12-14), **3** by `Measured` (`ln K1`); `Owed`
carries none (its two debts have no Lean object yet, named in its docstring). **11**
are premises of theorems the chain states for every value, so they ask nothing. **7** stay with theorems the chain
does not use, each with its campaign.

The link that discharged the most is the walk's own turns, `Drive.walk_adds` and `Drive.walk_period32` (links 7 and
9): **5** of the 14. The keystone (link 3, `keystone`) discharged **2**, `RipplesGroup`'s `hn` and `hoff`, through its
fixed unit axis; the turning corners (link 2) **2**, the cell from one
word **2**, the carrier's mass (link 6) **1**, and the form of light's act **1**. The carrier's mass discharges the
widest one: step 3's `Phi k ≠ 0` holds for every carrier with mass, at every strength in `(0, 1]`
(`massive_iff_turns`), because the beat's whole turn is the read law's sum (`Phi_eq_G`).

## The keystone

The third is one over the order of the axis turn of step 2. `keystone` is the named theorem the later links cite;
it states the third with the denominator written as `Fintype.card (Fin 3)`:

- a frame is that part of a beat (`frame_third_of_beat`, from step 2's five of fifteen);
- the three colours, the orbit of a wave under the turn, read after one frame hold that part of the beat
  (`orbitShare_five`), so one frame writes a third and the beat writes the whole (`write_rule`,
  `beat_writes_whole`);
- the unit vector the turn leaves fixed has that square on every axis (`turn_fixed_unit_third`), and that vector is
  the colour axis or its negative and no other (`turn_fixed_unit_is_colour`);
- one copy holds that part of the read's rate (`ThirdShare.copy_holds_third`);
- the beat's three frames are the frame's three cells, the ladder's ratio (`beat_three_is_ladder_three`);
- the beat's whole turn (`Phi_sigma`) and the carrier's mass (`CompoundKeep.Kb_turn`) are the same on the turned
  axes: `Kb_turn` is the step-2 turn acting on the carrier's mass.

Literally one statement, proved here: `ClosedGroup.colour` and `Locks.evenAxis` are the same vector
(`colour_is_even_axis`, by `rfl`); `ReadLeak.leak`'s `1 - 1/3` is one minus its square (`leak_is_colour_third`); the
all-ones read on three copies is three times the read about it (`copies_read_on_colour_axis`); each class vector's
weight on a copy is its square (`copy_weight_is_colour_square`); the colour coupling's `1/6` is `(1 - 1/3)/4` on it
(`colour_coupling_third`). These five are the axis the turn fixes.

Two objects, one source: the third in time is a share of a turn summed over an orbit of the turn; the third in space
is a squared component of the turn's fixed vector. `keystone` derives both from the turn; no map carries one object
to the other.

The ladder's three is the frame's: the frame spans three cells (`ForcedThree.frame_spans_three_cells`), so a tier is
three of the one below, and the beat's three frames equal that ratio (`beat_three_is_ladder_three`). A tier-`j` beat
is `3^(j+1)` frames (`tierBeat_eq`); the bit is whole at every scale `0..m` at frame `3^(m+1)` and at no earlier frame
(`whole_below`, `whole_first_at`); every tier takes three of its own frames (`own_frames_three`), and the write rule
is the same at every tier (`ladder_flat`).

Two ladders, two names. The beat's ladder is the one just stated: a tier-`j` beat is `3^(j+1)` frames, and what is the
same at every tier is its three own frames. The tilt's ladder is `RipplesTilt`'s: a tier-`j` outcome is written at the
`j` nested scales of its block. `tilt_write_frame` proves the second from the first and the holder's span
(`hd : d = 2 * 2`, carried as `Ruled.holder_span`): a bit written into the first frame's holder is whole at every
scale the holder spans at frame `tierBeat 1 = 9` and at no earlier frame, and that frame is the same for every tilt
tier (`RipplesWrite.write_frame_flat`). So every tilt tier gets the same shift, `1 / (1152 pi)`, and the tilt's
ladder is flat (`end_to_end_ruled`).

## The ledger

| # | file, theorem | hypothesis | what it says | status |
|---|---|---|---|---|
| 1 | `DriveProgram`, `driven_frame_scaled_mode` | `h : AddsAngles turn` | the turns add their angles | discharged in `link_drive` by `Drive.walk_adds` (the walk's own turns) |
| 2 | `ForcedThree`, `tripled_is_driven` | `h : AddsAngles turn` | the same | discharged in `link_drive` by `Drive.walk_adds` |
| 3 | `ForcedThree`, `kick_proportional_is_turn` | `h : AddsAngles turn` | the same | discharged in `link_drive` by `Drive.walk_adds` |
| 4 | `ForcedThree`, `three_copies` | `h : AddsAngles turn` | the same | discharged in `link_matter` by `Drive.walk_adds` |
| 5 | `ForcedThree`, `three_copies` | `p : Period32 turn z` | the turn by 32 is central and squares to one | discharged in `link_matter` by `Drive.walk_period32` |
| 6 | `RipplesGroup`, `group_gives_whole` | `hn : dot n n = 1` | the read's axis has length one | discharged in `ladder_whole_on_colour` by `keystone` (the turn's fixed unit axis, link 3) |
| 7 | `RipplesGroup`, `group_gives_whole` | `hoff : ¬ (n 0 = 0 ∧ n 1 = 0)` | the read's axis is off `z` | discharged in `ladder_whole_on_colour` by `colour_off_z`, from `keystone` (link 3) |
| 8 | `StraightLine`, `step3_thirds` | `Phi k ≠ 0` | the wave turns | discharged in `write_rule_at_corners` at the seven corners that turn by `Forced.corner_turns` (link 2) |
| 9 | `Forced`, `squared_charge_group_read` | `hk : Phi k ≠ 0` | the same | discharged in `whole_sixteen_light_at_corners` by `Forced.corner_turns` (link 2) |
| 10 | `ForceWhole`, `light_whole` | `hform` | light's chance on a word is `e^2 q^2` | discharged in `light_coupling` by its definition (`rfl`) |
| 11 | `ForceWholeJoin`, `chain_first_order` | `hfill` | the force's act writes the step whole | carried as `Ruled.act_fills` (holonomics, ruled 2026-12-13) |
| 12 | `ForceWhole`, `light_whole` | `hone` | light's act on the sixteen takes one whole | carried as `Ruled.light_whole` (holonomics) |
| 13 | `ClosedGroup`, `kept_frame_one_cell` | `hkept` | after a frame's travel the state lies along the read's axis | stated for every state in `link_carrier` and `kept_one_cell`; the electron's state is campaign 44's (HAND-5), not yet bound: Lean has no object for the price `X_F` or the electron's state on the carrier |
| 14 | `RipplesTilt`, `ns_window` | `h1`, `h2 : 62.40 ≤ x ≤ 62.42` | the count of scales to the pivot | carried as `Measured.lnK1_window` |
| 15 | `RipplesTilt`, `running_window` | `h1`, `h2` | the same | carried as `Measured.lnK1_window` |
| 16 | `RipplesGroup`, `group_gives_whole` | `hx : 0 < x` | the count is positive | carried by `Measured.lnK1_window` in `ripples_tilt` |
| 17 | `Locks`, `rate_rank_one` | `hΓ : Γ ≠ 0` | the read's rate is not zero | stated for every `Γ ≠ 0` in `link_matter` |
| 18 | `Locks`, `antiparticle_frame` | `hF`, `hU` | each step's generator is CPT-invariant | stated for every group and CPT map in `link_matter` |
| 19 | `StrongCP`, `arg det (M_u M_d) = 0` (line 129) | `hu`, `hd` | the two mass forms are Hermitian and non-negative | stated for every pair of such forms in `link_matter` |
| 20 | `Forced`, `reading_forced_sm` | `hl`, `h` | a reading of sixteen bits gives the generation | stated for every reading in `link_matter` |
| 21 | `Whole`, `shares` | `hg`, `he`, `hy` | the force, light and the family each hold one whole | stated for every coupling in `link_whole_counts` |
| 22 | `ForceWholeCarry`, `no_run_on` | `hm : OneMultiplet` | the sixteen are one multiplet at every scale of the interval | discharged in `GaugeCarryPaid.carry_paid` by `one_multiplet_above`: the act breaks at the meeting scale `M* = 1.3529e16` GeV, so on `[M*, cell]` it is one multiplet (`conformance/unify/GAUGE_CARRY_PAID.md`); not used by the chain |
| 23 | `ForceWholeCarry`, `no_run_on` | `hone` at every scale | the whole at every scale of the interval | holonomics at every scale (ruled 2026-12-13), carried as `GaugeCarryPaid.WritesWhole`, the cell's `hfill` form, and turned into `hone` by `writes_whole_iff` |
| 24 | `ForceWholeCarry`, `b_zero` | `hrun` | a one-loop running on the interval | a definition, `GaugeCarryPaid.oneLoopCoeff`; `carry_paid` gives it zero from `M*` to the cell, and `b_zero_paid` gives `b = 0` for every running of that form; not used by the chain |
| 25 | `RipplesTilt`, `window_ns` | `hy`, `hv` | W-SHARP's centroid and spread | the centroid is the referee's (`ripples_channel.rs`); not used by the chain |
| 26 | `RipplesSize`, `bit_shift_at_cell` | `ha : a^2 = 16 ln 2 / 9` | the cell's square | discharged in `frame_nine_and_shift` by `cell_from_one_word` (from `ClosedGroup.cell_of_sixteen`): one bit shifts the scale by `9 / (128 pi)` |
| 27 | `RipplesSize`, `size_window` | `hy1`, `hy2` | the pivot's count of scales | the size is campaign 117's; not used by the chain |
| 28 | `WordCost`, `sixteen_over_three` | `hS`, `hP` | at first order every share is zero | the next order is campaign 139's (with 44); not used by the chain |

| 29 | `RipplesWrite`, `shift_at_nine` | `ha : a^2 = 16 ln 2 / 9` | the cell's square | discharged in `frame_nine_and_shift` by `cell_from_one_word` |
| 30 | `StraightLine`, `step3_thirds` | `Phi k ≠ 0` | the wave turns | discharged for every carrier with mass in `massive_writes_thirds` by `massive_iff_turns` (link 6) |
| 31 | `CompoundKeep`, `Kb_zero_iff` and its siblings | `hl0 : 0 < λ`, `hl1 : λ ≤ 1` | the strength lies in `(0, 1]` | stated for every such strength in `link_carrier_mass` |
| 32 | `RipplesWrite`, `held_iff` | `hdiam : d = 2 * 2` | the first frame's holder is four cells across (H0) | carried as `Ruled.holder_span` (the write rule, ruled 2026-12-14) in `end_to_end_ruled` through `tilt_write_frame` |
| 33 | `RipplesWrite`, `size_at_nine_window` | `hy1`, `hy2` | the pivot's count of scales | the size is campaign 117's; not used by the chain |
| 34 | `WriteWhere`, `still_read_writes_nothing` | `hn`, `h0` | the read's axis is unit; the state lies along it at every site | stated for every unit axis and every such state in `link_write_where` (link 9b) |
| 35 | `WriteWhere`, `record_at_the_change` | `hn`, `hn'`, `he0`, `he1`, `hc` | unit axes; width in `[0, 1)`; `(n . n')^2 < 1` | stated for every such change in `link_write_where` (link 9b) |
| 36 | `PlaceMove`, `place_move_is_c_zero` | `hS`, `hy1`, `hy2`, `hm` | the holder's capacity is positive; `64.02 ≤ y ≤ 64.05`; at least one read | stated for every such holder, window and count in `link_place_move` (link 9c); inside `PlaceMove`, `RipplesJoin.join_size`'s `hM`, `hu`, `hq` are met by their definitions |
| 37 | `OwedPay`, `ripples_angle` | `hR : Commutes R` | the read commutes with the copies' turn | discharged in `link_place_move` (link 9c) at the record's read `Locks.rate Γ l` by `OwedPay.rate_commutes` |
| 38 | `OwedPay`, `ripples_angle` | `hv`, `hv0`, `hrank` | the axis spans the read's range and is not zero | stated for every such axis in `link_place_move` (link 9c) |

Discharged (14): rows 1 to 10, 26, 29, 30, 37. Carried (6): rows 11, 12, 14 to 16, 32. Stated for every value (11):
rows 13, 17 to 21, 31, 34 to 36, 38. With theorems the chain does not use (7): rows 22 to 25, 27, 28, 33.

Recounted 2026-12-14 against `EndToEnd.lean` on main (63 theorems): links 9b and 9c add rows 34 to 36, each stated for
every value; the count goes from 33 to 36 hypotheses and from 6 to 9 stated for every value; 13 discharged, 7 carried
and 7 unused are unchanged, and the walk's own turns still discharge the most, 5.

Rebound 2026-12-14 (EndToEnd `c66bb10c`): `Owed.electron_kept` was met by the zero state and by every uniform state along
the axis, and `Owed.nu_rule` by its own free fields, so neither carried its debt. `Owed` now carries no field and names
the two debts with their missing objects (44: the price `X_F` and the electron's state on the carrier; 118: a neutrino
state for a row of the rule). Row 13 moves from carried to stated for every state: carried 7 to 6, stated for every
value 9 to 10. The neutrino masses are the rule times `Measured.m1`, the lightest from the dark energy, `2.2404` meV.

Recounted 2026-12-14 with OwedPay chained into link 9c: rows 37 and 38 (`OwedPay.ripples_angle`); `hR` is discharged
by `OwedPay.rate_commutes` at the record's read, the rest stated for every axis: 36 to 38 hypotheses, 13 to 14
discharged, 10 to 11 stated for every value; 6 carried and 7 unused unchanged; the walk's own turns still discharge
the most, 5.

## The three end theorems

`end_to_end_forced` takes no argument. `end_to_end_ruled (r : Ruled)` adds what the ruled principles give:
`1/alpha_U = 8 pi` at the cell, light's `3/16` and the dark ratio `16/3 = 1 / e^2` (holonomics), and the tilt's ladder
flat with the bit whole at frame `9` for every tilt tier (the write rule's holder). `end_to_end (r : Ruled) (_o : Owed)
(m : Measured)` adds to that: a kept state walking one cell a frame (for every state; the electron's is 44's); the
neutrino masses `m1`, `4 m1`, `(12 + 6 sqrt 3) m1` and their gaps' ratio `((12 + 6 sqrt 3)^2 - 1) / 15`, between `33.36`
and `33.362` (from `Measured.m1`; which neutrino takes which pattern is 118's); the ripples' tilt `0.9679 < 1 - 2 / ln K1 < 0.9681` (from `Measured.lnK1`). That difference is
the formal statement of what the chain owes and what it measures.

## On the lead's list

- Link 5 as asked, "the frame independent of the tier", does not hold as written: the frame at which tier `j` is
  whole is `3^(j+1)`. What holds at every tier is the count of its own frames, three (`own_frames_three`), and the
  write rule on them (`ladder_flat`).
- `RipplesTilt.wholeOnLadder` is a definition and carries no hypothesis. What `RipplesTilt` and `RipplesGroup` leave
  open is the axis (rows 6, 7, discharged) and the windows (rows 14 to 16, 25).
- Link 6 is closed with `CompoundKeep.lean`: the carrier's mass is not zero exactly where the beat turns
  (`massive_iff_turns`), so light, the origin, is the only massless thing at every strength in `(0, 1]`
  (`light_massless`, `corners_massive`), and every massive thing writes in thirds (`massive_writes_thirds`). With
  `link_carrier` (step 1, step 8, never faster than light, the kept state on the bare walk) that ties the carrier to
  the third: what has mass is what the beat turns, and what the beat turns writes a third a frame.
- Link 5 meets `RipplesWrite.lean`: `tierBeat` is its `beatEnd` (`tierBeat_is_beatEnd`), the write rule's three thirds
  are step 3's increments (`write_thirds_are_step_three`), and the bit is whole at frame `9` with the shift
  `1 / (1152 pi)` from the cell (`frame_nine_and_shift`).
- Rows with no theorem in Lean: the gauge group (GROUP-1's search, 4 of 132), top and bottom from the tau, that
  neutrinos have mass (the seesaw), and the proton's stability (the wall).
