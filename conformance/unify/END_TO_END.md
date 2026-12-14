# END-TO-END: the hypothesis ledger of the chain

Written 2026-12-14 on `lean/end-to-end` with `lean/CIRISHolon/EndToEnd.lean` (commit `f88182ad`): 51 theorems,
zero errors, no `sorry`, no `axiom`; `end_to_end_forced` and `end_to_end` depend on `propext`, `Classical.choice` and
`Quot.sound` only. A copy with `frame_third_of_beat` set to `1/4` fails the checker, exit 1.

witness: end_to_end_forced
witness: end_to_end
witness: the_third

misfits: M-BARE-CHARGE, M-LOOP-BLIND (each by word only: "discharged" is a proof's word and no charged pair is read; "one-loop" names `ForceWholeCarry`'s running and no loop observable is staked; this ledger stakes no gate, no carrier and no read)

## The count

The theorems the chain uses carry **28** named hypotheses. **10** are discharged by the chain, each from an earlier
link. **6** are carried by the three structures: **2** by `Ruled` (holonomics, ruled 2026-12-13), **1** by `Owed`
(campaign 44), **3** by `Measured` (`ln K1`). **5** are premises of theorems the chain states for every value, so
they ask nothing. **7** stay with theorems the chain does not use, each with its campaign.

The link that discharged the most is the walk's own turns, `Drive.walk_adds` and `Drive.walk_period32` (links 7 and
9): **5** of the 10. The colour axis (link 3) discharged **2**, the turning corners (link 2) **2**, and the form of
light's act **1**.

## The keystone

The third is one over the order of the axis turn of step 2. `the_third` states it in four places with the
denominator written as `Fintype.card (Fin 3)`:

- a frame is that part of a beat (`frame_third_of_beat`, from step 2's five of fifteen);
- the three colours, the orbit of a wave under the turn, read after one frame hold that part of the beat
  (`orbitShare_five`), so one frame writes a third and the beat writes the whole (`write_rule`,
  `beat_writes_whole`);
- the unit vector the turn leaves fixed has that square on every axis (`turn_fixed_unit_third`), and that vector is
  the colour axis or its negative and no other (`turn_fixed_unit_is_colour`);
- one copy holds that part of the read's rate (`ThirdShare.copy_holds_third`).

Literally one statement, proved here: `ClosedGroup.colour` and `Locks.evenAxis` are the same vector
(`colour_is_even_axis`, by `rfl`); `ReadLeak.leak`'s `1 - 1/3` is one minus its square (`leak_is_colour_third`); the
all-ones read on three copies is three times the read about it (`copies_read_on_colour_axis`); each class vector's
weight on a copy is its square (`copy_weight_is_colour_square`); the colour coupling's `1/6` is `(1 - 1/3)/4` on it
(`colour_coupling_third`). These five are the axis the turn fixes.

Two objects, one source: the third in time is a share of a turn summed over an orbit of the turn; the third in space
is a squared component of the turn's fixed vector. `the_third` derives both from the turn; no map carries one object
to the other.

The ladder's three is the frame's: the frame spans three cells (`ForcedThree.frame_spans_three_cells`), so a tier is
three of the one below, and the beat's three frames equal that ratio (`beat_three_is_ladder_three`). A tier-`j` beat
is `3^(j+1)` frames (`tierBeat_eq`); the bit is whole at every scale `0..m` at frame `3^(m+1)` and at no earlier frame
(`whole_below`, `whole_first_at`); every tier takes three of its own frames (`own_frames_three`), and the write rule
is the same at every tier (`ladder_flat`). The first frame's holder, radius two cells, holds the cell and the step,
so the bit is whole at frame `9` (`bit_whole_at_nine`).

## The ledger

| # | file, theorem | hypothesis | what it says | status |
|---|---|---|---|---|
| 1 | `DriveProgram`, `driven_frame_scaled_mode` | `h : AddsAngles turn` | the turns add their angles | discharged in `link_drive` by `Drive.walk_adds` (the walk's own turns) |
| 2 | `ForcedThree`, `tripled_is_driven` | `h : AddsAngles turn` | the same | discharged in `link_drive` by `Drive.walk_adds` |
| 3 | `ForcedThree`, `kick_proportional_is_turn` | `h : AddsAngles turn` | the same | discharged in `link_drive` by `Drive.walk_adds` |
| 4 | `ForcedThree`, `three_copies` | `h : AddsAngles turn` | the same | discharged in `link_matter` by `Drive.walk_adds` |
| 5 | `ForcedThree`, `three_copies` | `p : Period32 turn z` | the turn by 32 is central and squares to one | discharged in `link_matter` by `Drive.walk_period32` |
| 6 | `RipplesGroup`, `group_gives_whole` | `hn : dot n n = 1` | the read's axis has length one | discharged in `ladder_whole_on_colour` by `ClosedGroup.colour_unit` (link 3) |
| 7 | `RipplesGroup`, `group_gives_whole` | `hoff : ¬ (n 0 = 0 ∧ n 1 = 0)` | the read's axis is off `z` | discharged in `ladder_whole_on_colour` by `colour_off_z`, from `colour_third_from_turn` (link 3) |
| 8 | `StraightLine`, `step3_thirds` | `Phi k ≠ 0` | the wave turns | discharged in `write_rule_at_corners` at the seven corners that turn by `Forced.corner_turns` (link 2) |
| 9 | `Forced`, `squared_charge_group_read` | `hk : Phi k ≠ 0` | the same | discharged in `whole_sixteen_light_at_corners` by `Forced.corner_turns` (link 2) |
| 10 | `ForceWhole`, `light_whole` | `hform` | light's chance on a word is `e^2 q^2` | discharged in `light_coupling` by its definition (`rfl`) |
| 11 | `ForceWholeJoin`, `chain_first_order` | `hfill` | the force's act writes the step whole | carried as `Ruled.act_fills` (holonomics, ruled 2026-12-13) |
| 12 | `ForceWhole`, `light_whole` | `hone` | light's act on the sixteen takes one whole | carried as `Ruled.light_whole` (holonomics) |
| 13 | `ClosedGroup`, `kept_frame_one_cell` | `hkept` | after a frame's travel the state lies along the read's axis | carried as `Owed.electron_kept` (campaign 44, HAND-5); every other state: the implication is proved in `link_carrier` |
| 14 | `RipplesTilt`, `ns_window` | `h1`, `h2 : 62.40 ≤ x ≤ 62.42` | the count of scales to the pivot | carried as `Measured.lnK1_window` |
| 15 | `RipplesTilt`, `running_window` | `h1`, `h2` | the same | carried as `Measured.lnK1_window` |
| 16 | `RipplesGroup`, `group_gives_whole` | `hx : 0 < x` | the count is positive | carried by `Measured.lnK1_window` in `ripples_tilt` |
| 17 | `Locks`, `rate_rank_one` | `hΓ : Γ ≠ 0` | the read's rate is not zero | stated for every `Γ ≠ 0` in `link_matter` |
| 18 | `Locks`, `antiparticle_frame` | `hF`, `hU` | each step's generator is CPT-invariant | stated for every group and CPT map in `link_matter` |
| 19 | `StrongCP`, `arg det (M_u M_d) = 0` (line 129) | `hu`, `hd` | the two mass forms are Hermitian and non-negative | stated for every pair of such forms in `link_matter` |
| 20 | `Forced`, `reading_forced_sm` | `hl`, `h` | a reading of sixteen bits gives the generation | stated for every reading in `link_matter` |
| 21 | `Whole`, `shares` | `hg`, `he`, `hy` | the force, light and the family each hold one whole | stated for every coupling in `link_whole_counts` |
| 22 | `ForceWholeCarry`, `no_run_on` | `hm : OneMultiplet` | the sixteen are one multiplet at every scale of the interval | open, campaign 136; not used by the chain |
| 23 | `ForceWholeCarry`, `no_run_on` | `hone` at every scale | the whole at every scale of the interval | holonomics at every scale; with row 22, campaign 136 |
| 24 | `ForceWholeCarry`, `b_zero` | `hrun` | a one-loop running on the interval | open, campaign 136; not used by the chain |
| 25 | `RipplesTilt`, `window_ns` | `hy`, `hv` | W-SHARP's centroid and spread | the centroid is the referee's (`ripples_channel.rs`); not used by the chain |
| 26 | `RipplesSize`, `holder_at_cell` (branch `omega/ripples-size`) | `ha : a^2 = 16 ln 2 / 9` | the cell's square | its content is proved in `cell_from_one_word` (from `ClosedGroup.cell_of_sixteen`); applied when the file lands |
| 27 | `RipplesSize`, `size_window` | `hy1`, `hy2` | the pivot's count of scales | the size is campaign 117's; not used by the chain |
| 28 | `WordCost`, `sixteen_over_three` | `hS`, `hP` | at first order every share is zero | the next order is campaign 139's (with 44); not used by the chain |

Rows 1 to 10: discharged (10). Rows 11 to 16: carried (6). Rows 17 to 21: stated for every value (5). Rows 22 to
28: with theorems the chain does not use (7).

## What `end_to_end` takes beyond `end_to_end_forced`

`end_to_end (r : Ruled) (o : Owed) (m : Measured)` adds to the forced chain: `1/alpha_U = 8 pi` at the cell, light's
`3/16` and the dark ratio `16/3 = 1 / e^2` (from `Ruled`); the electron walking one cell a frame (from
`Owed.electron_kept`, 44); the neutrino gaps' ratio `((12 + 6 sqrt 3)^2 - 1) / 15`, between `33.36` and `33.362` (from
`Owed.nu_rule`, 118); the ripples' tilt `0.9679 < 1 - 2 / ln K1 < 0.9681` (from `Measured.lnK1`). That difference is
the formal statement of what the chain owes and what it measures.

## On the lead's list

- Link 5 as asked, "the frame independent of the tier", does not hold as written: the frame at which tier `j` is
  whole is `3^(j+1)`. What holds at every tier is the count of its own frames, three (`own_frames_three`), and the
  write rule on them (`ladder_flat`).
- `RipplesTilt.wholeOnLadder` is a definition and carries no hypothesis. What `RipplesTilt` and `RipplesGroup` leave
  open is the axis (rows 6, 7, discharged) and the windows (rows 14 to 16, 25).
- Link 6 waits on `CompoundKeep.lean`; `link_carrier` holds step 1, step 8, never faster than light, and the kept
  state on the bare walk.
- Rows with no theorem in Lean: the gauge group (GROUP-1's search, 4 of 132), top and bottom from the tau, that
  neutrinos have mass (the seesaw), and the proton's stability (the wall).
