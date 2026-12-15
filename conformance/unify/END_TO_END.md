# END-TO-END: the hypothesis ledger of the chain

Written 2026-12-14 on `lean/end-to-end`, recounted on `lean/end-to-end-2` with the seven files landed that day chained in
(`GaugeCarryPaid`, `NuMember`, `FirstFillRate`, `RipplesEpoch`, `HandEpoch`, `LightFamilies`, `PartnerScale`):
`lean/CIRISHolon/EndToEnd.lean`, 125 theorems, and `lean/CIRISHolon/EndToEndGroup.lean` (`link_gauge_group`, importing `GaugeGroup.lean`, whose check takes about 470 s at peak 4.8 GB), zero errors, no `sorry`, no `axiom`; `end_to_end_forced`, `end_to_end_ruled`
and `end_to_end` depend on `propext`, `Classical.choice` and `Quot.sound` only. Plants, each a copy with the namespace
renamed: `end_to_end_forced` with `9.75 < walkDeficit` turned to `9.76 <`, `end_to_end_ruled` with `fillDeficit 1 = 2/3`
turned to `1/3`, and `end_to_end` with `epochHand < 1.21e-5` turned to `1.21e-5 < epochHand`, `end_to_end_ruled` with the trilinear's `A = -M` turned to `A = M`, `end_to_end` with `weakRead thirdAgainst = false` turned to `true`, `diff_hand_numbers` with the gap's `40.1` turned to `40.3`, `end_to_end` with the difference hand's `197` turned to `199`, `end_to_end_forced` with the wall's `s = 2` turned to `s = 1` and with the partner's `K_b ≠ 0` turned to `K_b = 0`, `end_to_end_ruled` with the record's hand `3/16 d(1)` turned to `1/16 d(1)`, `end_to_end` with the proton operator's `1.017e-13` turned to `1.019e-13` and with the strength window `3.74e-4` turned to `1.9e-4`, and `end_to_end_forced` with the antiparticle axis `n_y = 0` turned to `n_x = 0` each fail the checker, exit 1 (thirteen plants, re-made on 2026-12-15 after the hardening); and `end_to_end_forced` with the partner's placement `e = true` turned to `e = false`, and `link_gauge_group` with `132` turned to `131`, each fail the checker, exit 1. `link_gauge_group` depends on `propext` and `Quot.sound` only.
The earlier plants (`frame_third_of_beat` at `1/4`; `massive_iff_turns` turned) stand as recorded.

witness: end_to_end_forced
witness: end_to_end
witness: keystone
witness: end_to_end_ruled
witness: tilt_write_frame
witness: move_keeps_fill
witness: order_of_events
witness: hand_at_last_move
witness: two_reads
witness: pairs_differ
witness: three_changes
witness: excess_is_delay
witness: link_partner_scale
witness: neutrino_owed
witness: weak_read_not_parity
witness: diff_hand_numbers
witness: hand_at_last_move_diff
witness: link_partner_carrier
witness: wall_symmetry
witness: link_third_family
witness: link_seesaw
witness: link_proton
witness: link_nu_carrier
witness: link_hand
witness: antiparticle_walk
witness: proton_suppression
witness: window_every_share
witness: link_walk_cpt
witness: link_gauge_group

misfits: M-BARE-CHARGE, M-LOOP-BLIND (each by word only: "discharged" is a proof's word and no charged pair is read; "one-loop" names `ForceWholeCarry`'s running and no loop observable is staked; this ledger stakes no gate, no carrier and no read)

## The count

The theorems the chain uses carry **104** named hypotheses. **36** are discharged by the chain, each from an earlier
link or a definition. **20** are carried: **10** by `Ruled` (holonomics at the cell, `act_fills` and `light_whole`, and at
every scale at and above the breaking, `force_whole_every_scale` and `light_whole_every_scale`, ruled 2026-12-13, used for
five hypotheses; its extension to a state's occupation, `fill_is_record`, ruled 2026-12-14; the soft terms held,
`soft_hold`, ruled 2026-12-14, "Dont hold, rule and proceed, split spectrum is owed"; the write rule's holder, `holder_span`,
ruled 2026-12-14), **7** by `Measured`, **3** by `Owed m e` (`weak_light` and `m1_link`, 118; `last_write_whole`, 44 and
117). **42** are premises of theorems the chain states for every value. **1** is decided over data a host wrote (run, not
derived). **1** is a record (row 102). The engine's numbers enter through `EngineRead`, twelve fields, each with its record (section "Run").
**4** stay with theorems the chain does not use, each with its campaign.

Before the seven: 38 hypotheses, 14 discharged, 6 carried, 11 stated for every value, 7 unused. The seven, the read's
three changes and the neutrino rows the difference hand, the partner on the carrier, the wall's symmetry, the three rows, the neutrino carrier and the
hardening of 2026-12-15 add rows 39 to 102 (22 discharged, 13 carried, 29 stated for every value, 1 run, 1 record) and move rows 22 to 24 off the
unused list (22 and 24 discharged, 23 carried by `Ruled`).

The link that discharged the most is still the walk's own turns, `Drive.walk_adds` and `Drive.walk_period32` (links 7
and 9): **5**. The measured epoch (`link_ripples_epoch`, through `RipplesEpoch.epoch_window`) discharges **4**: the
frame `21330 < t` that `hand_at_epoch_number`, `fails_at_join_epoch` and `fails_below_meeting` each assume, and
`epoch_window`'s own coefficient through `RipplesJoin`. The cell from one word discharges **4** (rows 26, 29, 39, 53),
the place's `c = 0` on the real axes **2** (rows 51, 52), the write rule **1** new (row 48: FirstFillRate's deficit).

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

The labels: *discharged* (proved here from an earlier link or a definition), *carried* (a field of `Ruled`,
`Measured` or `Owed`), *stated for every value* (a premise the chain quantifies over), *run* (decided over data a host
wrote), *record: a derivation on the record outside Lean* (a statement the chain carries from a conformance record,
named with its regime), *unused* (with a theorem the chain does not cite).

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
| 22 | `ForceWholeCarry`, `no_run_on` | `hm : OneMultiplet` | the sixteen are one multiplet at every scale of the interval | discharged in `link_gauge_carry` through `GaugeCarryPaid.carry_paid` by `one_multiplet_above`: the act breaks at the meeting scale, so on `[M*, cell]` it is one multiplet (`conformance/unify/GAUGE_CARRY_PAID.md`) |
| 23 | `ForceWholeCarry`, `no_run_on` | `hone` at every scale | the whole at every scale of the interval | carried as `Ruled.force_whole_every_scale` (holonomics at every scale, ruled 2026-12-13), in `GaugeCarryPaid.WritesWhole`, the cell's `hfill` form, turned into `hone` by `writes_whole_iff` |
| 24 | `ForceWholeCarry`, `b_zero` | `hrun` | a one-loop running on the interval | discharged by the definition `GaugeCarryPaid.oneLoopCoeff`: `carry_paid` gives it zero from `M*` to the cell, in `link_gauge_carry` and `end_to_end` |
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
| 39 | `GaugeCarryPaid`, `carry_paid` | `hle : M* <= cell` | the meeting scale lies below the cell | discharged in `meeting_window` by `GaugeCarryPaid.meeting_scale` and the cell from one word (`cellA_bounds`, link 5) |
| 40 | `GaugeCarryPaid`, `carry_paid`, as `carry_paid_above` | `hol` at `M* <= mu` | the act written whole at and above the breaking | carried as `Ruled.force_whole_every_scale` (holonomics at every scale at and above the breaking, ruled 2026-12-13) |
| 41 | `ForceWhole`, `light_whole` at every scale above `v` | `hone` | light's act takes one whole | carried as `Ruled.light_whole_every_scale` (holonomics at every scale) in `light_above` |
| 42 | `GaugeCarryPaid`, `meeting_scale`, in `meeting_window` | the values | `v_u = 174.10` GeV, `rho_Lambda^(1/4) = 2.2404` meV, `E_Pl = 1.22089e19` GeV | carried as `Measured.vu_value`, `rhoQ_value`, `planck_value` |
| 43 | `GaugeCarryPaid`, `three_sixteens_off` | `hL : 6.70 < L` | the e-folds from the cell to `M*` | stated at `L = 6.71`; the clause the chain uses, `|25.2511 - 8 pi| < 0.12`, holds for every `L` |
| 44 | `NuMember`, `lightest_needs_unit` | `hlo`, `hhi`, `h` | a component in `[-1, 1]` with the lightest mass | stated for every component in `link_nu_member` |
| 45 | `NuMember`, `rule_line_middle` | `ht : t ≠ 0`, `hU` | the read moves; it is its own CPT image (step 4's hypothesis on the read) | stated for every axis, frame and read in `link_nu_member` and `end_to_end_forced` |
| 46 | `NuMember`, `third_rule_iff` | `hs : s = 1 ∨ s = -1` | the third orbit's two members | stated for every sign |
| 47 | `Locks.ruleMass` on `NuOrbits.Row`, the neutrino rows | the rows are the neutrinos, read by the weak force off the corners; `thirdAgainst` (`12 - 6 sqrt 3`) is not a light weak-read state | which rows the end theorem's three masses are | carried as `Owed.weakRead` and `Owed.weak_light` (118), rebound 2026-12-14 after NU-DOSE-1's premise was withdrawn (NU-DOSE-1's per-frame take at `h = 2/512` is not the rule's mass and is a premise of nothing); `neutrino_owed` |
| 48 | `FirstFillRate`, `walkDeficit` | the deficit profile `1, 2/3, 1/3` (a definition) | the write's deficit on tier one's three frames | discharged in `link_first_fill` by `write_rule` (link 2): the profile is `1 - written k t`, `t = 0, 1, 2`, at every carrier that turns, so at every massive one |
| 49 | `FirstFillRate`, its premise (a) | the occupation is a record | the heaviest state's occupation is the record its write leaves | carried as `Ruled.fill_is_record` (holonomics extended to a state's occupation, ruled 2026-12-14); `fill_ruled` |
| 50 | `FirstFillRate`, `expansion_per_frame` | `ha : 0 < a` | the cell's width | discharged at the cell (`cellA_bounds`) in `expansion_at_cell` |
| 51 | `RipplesEpoch`, `move_kills` | `hc : n . n' = 0` | the move is orthogonal | discharged in `link_ripples_epoch` by `PlaceMove.real_class_axes` (link 9c) at colour's axis and class one's real axis |
| 52 | `RipplesEpoch`, `kept_is_last_c` | `hc : c = 0` | the move's share is zero | discharged likewise: `c = (colour . classOneReal)^2 = 0` |
| 53 | `RipplesEpoch`, `epoch_window` | `ha : a^2 = 16 ln 2 / 9` | the cell's square | discharged by `cell_from_one_word` (`cellA_sq`) |
| 54 | `RipplesEpoch`, `epoch_window` | `hC1`, `hC2 : 133.5 < C < 134.5` | RipplesJoin's coefficient | discharged by `RipplesJoin.join_coeff_window` at `Measured.pivotY` |
| 55 | `RipplesJoin`, `join_coeff_window` | `hy1`, `hy2 : 64.02 ≤ y ≤ 64.05` | the pivot's count of scales | carried as `Measured.pivotY_window` |
| 56 | `RipplesEpoch`, `epoch_window` | `ht`, `hA` | the frame is positive; its write has the measured size | carried as `Measured.epoch_pos`, `epoch_size`, `amplitude_value` (`2.099e-9`) |
| 57 | `RipplesEpoch`, `steady_never_whole` | `hg : 0 < g` | the gap is positive | stated for every gap; HandEpoch's gap is `128.00` to `128.01` |
| 58 | `RipplesEpoch`, `hand_at_epoch_number` | `ht : 21330 < t` | the frame | discharged by `epoch_window` (`link_ripples_epoch`) in `hand_at_last_move` |
| 59 | `RipplesEpoch`, `hand_at_epoch_number` | `hwhole` | the last write is whole | carried as `Owed.last_write_whole`, stated on HAND-6's difference `dLin` at `Owed.strength` with light's share `Owed.share` between `4 pi / 127.95` and `3/16` (44, 117) |
| 60 | `HandEpoch`, `hand_is_light_share` | `hg` | the force's whole | discharged in `link_hand_epoch` by `Whole.isospin_sq` at `g2 = 1/2` |
| 61 | `HandEpoch`, `hand_is_light_share` | `he` | light's whole | carried by `Ruled.light_whole_every_scale` at every scale above the breaking |
| 62 | `HandEpoch`, `hand_steady` | `he : e2 = 3/16 on I` | light's coupling on the span | carried by `Ruled.light_whole_every_scale` through `light_above` (as row 61) |
| 63 | `HandEpoch`, `hand_steady` | `hX` | the price the same on the span | stated at one value: the walk's strength `1` at every scale, HAND-5's price at `lambda = 1`; what holds the strength is owed (44, with HAND-8) |
| 64 | `HandEpoch`, `fails_at_join_epoch` | `ht : 21330 < t` | the frame | discharged by `epoch_window` in `hand_at_last_move` |
| 65 | `HandEpoch`, `fails_below_meeting` | `ht` | the frame | discharged likewise |
| 66 | `HandEpoch`, `fails_below_meeting` | `he : 4 pi / 127.95 <= e2` | light's coupling above its measured floor | stated for every `e2` above the floor; the floor carried as `Measured.alphaInvMZ_value` |
| 67 | `LightFamilies`, `level_scale`, `level_ratio_scale` | `hε : ε ≠ 0` | the turn is not zero | stated for every turn in `link_light_families` |
| 68 | `PartnerScale`, `finite_trilinear`, `sum_rule`, `finite_boundary` | `h : NoRun S c` | every leg's one-loop anomalous dimension zero | carried as `Ruled.soft_hold` (ruled 2026-12-14: "Dont hold, rule and proceed, split spectrum is owed") in `link_partner_scale` and `end_to_end_ruled` |
| 69 | `EndToEnd`, `order_of_events` | `hh : 25 <= h` | H0's count | stated for every `h >= 25`; `end_to_end` takes H0's `h = 25.1067` |
| 70 | `PartnerScale`, `finite_trilinear`, `sum_rule` | `hc : sum c ≠ 0`, `hp : c p ≠ 0` | the legs' gauge parts | discharged by `legC_pos`: `g^2 C_p` with SO(10)'s `C(16) = 45/8`, `C(10) = 9/2` at `g^2 = 1/2` |
| 71 | `StraightLine`, `step5_no_change_no_matter`, second clause | `Rs 0 ψ0 = ψ0`, `Rs (n + 1) = Rd n` | the antimatter reads are matter's one frame late | discharged by the definition `delay` in `excess_is_delay` |
| 72 | `StraightLine`, `step5_no_change_no_matter`, second clause | `htr` | the reads keep the count | stated for every schedule in `excess_is_delay` and `end_to_end_forced` |
| 73 | `StraightLine`, `step5_no_change_no_matter`, first clause | `h0`, `htr` | the read keeps the start and the count | stated for every steady schedule in `steady_no_excess` |
| 74 | `EndToEnd`, `axis_change_changes` | `hn`, `hn'`, `he`, `hc` | unit axes, width under one, `(n . n')^2 < 1` | stated for every such change |
| 75 | `EndToEnd`, `width_change_changes` | `e ≠ e'` | two widths | stated for every pair |
| 76 | `NuWords`, `rows_off_corners` | `hs : s = 1 ∨ s = -1` | the row's sign | stated for every sign in `link_nu_rows` |
| 77 | `NuWeak`, `rows_parity` | `hs` | the row's sign | stated for every sign in `link_nu_rows` |
| 78 | `EndToEnd`, `diff_hand_window` | `hs : 0 < sh` | the coupling share | stated for every share; the chain reads it at `1` and at light's `3/16` |
| 79 | `PartnerTraceWord`, `partner_frame_cos` | `c = cos (K_b / 2)`, `s = sin (K_b / 2)` | the read's mix at the carrier's mass | discharged in `link_partner_carrier` at `K_b = CompoundKeep.Kb lam k` (link 6) |
| 80 | `CompoundKeep` in `link_partner_carrier`, `link_nu_carrier` | `hl0`, `hl1` | the strength in `(0, 1]` | stated for every such strength |
| 81 | `PartnerLoop`, `partner_loop_zero` | `h : exp (i theta) ≠ 1` | the pair's phase off `2 pi Z` | stated for every phase |
| 82 | `PartnerSpeed`, `slope_positive` | `h`, `hc`, `hw` | the phase off `2 pi Z`; `cos theta ≠ 1`; a positive weight | stated for every phase and weight |
| 83 | `PartnerTime`, `pencil_zero` | `hs : s = 1 ∨ s = -1` | the branch | stated for both |
| 84 | `PartnerGauge`, `vacuum_cancels` | `h0`, `hπ` | the beat's phase in `[0, pi]` | stated for every such phase |
| 85 | `PartnerBeat`, `photino_Z_unique` | `hc`, `hs`, `h` | the half-angle's cosine and sine not zero; the photon's weight | stated for every phase |
| 86 | `PartnerBreak`, `boundary_unbroken` | `hA`, `hσ`, `hM` | the boundary `A = -M`, `σ = M^2`; `M = 0` while `Z_4^R` holds | stated for every boundary in `wall_symmetry`; `hA`, `hσ` are `link_partner_scale`'s (ruled) |
| 87 | `ProtonWall`, `z4r_terms` | `q = 1 ∨ q = 3` | the 16's R-charge | stated for both; `z4r_unique` gives `2 q = 2 mod 4` |
| 88 | `ThirdFamily`, `family_coupling` | `hc : 0 ≤ c`, `hw : 3 c^2 = 1` | the copies' whole | discharged in `link_third_family` at the colour axis's component by `colour_third_from_turn` (link 3) |
| 89 | `ThirdFamily`, `one_coupling` | `h : PatiSalamInvariant T` | the wall's Pati-Salam leaves the tensor alone | stated for every such tensor |
| 90 | `NeutrinoSeesaw`, `neutrinos_massive` | `h`, `hy`, `mm`, `hM` | Pati-Salam; the tau's coupling at the family's; the weak scale; `M >= 0` | `hy`'s value `1 / sqrt 3` discharged by `link_third_family`; the tau's coupling at the colour axis's component, and the rest, stated for every value in `link_seesaw` |
| 91 | `StraightLine`, `step3_thirds` and `CompoundKeep`, at the rule's rows | `Phi k ≠ 0` | the row turns | discharged in `link_nu_carrier` by `NuStep9.fast_turn`, `third_turn` |
| 92 | `NuLoop`, `node_sum_by_sector`, `corner_hand_vs_parity` | the 36 nodes' handedness | a list written by `nu_loop/nodes.mjs` | run, not derived: decided over the host's list |
| 93 | `Owed`, `m1_link` | `m1 = rho_Lambda^(1/4)` | the lightest neutrino is the dark-energy scale | carried as `Owed.m1_link` (118; `NU_MEMBER_NOTE.md` lines 71 to 74); it enters the neutrino masses and `M* = v_u^2 / m1` |
| 94 | `RipplesEpoch`, `hand_at_epoch_number` | `heps : 0 < eps` | the hand is positive | discharged by `epochHand_pos`: with no difference the gap would be zero, against the measured epoch |
| 95 | `FirstFillRate`, `expansion_per_frame` | `hh`, `hn`, `hM` | positive count, frame, mass | stated for every value in `expansion_at_cell` |
| 96 | `EndToEnd`, `antiparticle_walk` | `hn`, `hny : n 1 = 0` | a unit read axis in the real plane | stated for every such axis |
| 97 | `Locks`, `antiparticle_frame` | `hF` | the travel's generator CPT-invariant | discharged at every wave number by the walk's own CPT map, `W K(X(-k)) W†` with `W = (i sigma_y) ⊗ sigma_z` (`WalkCPT.cpt_travel`, `link_walk_cpt`); on the plane `k_2 = 0` also by conjugation alone (`antiparticle_walk`) |
| 98 | `Locks`, `antiparticle_frame` | `hU` | the read's generator CPT-invariant | discharged for every read axis and width, colour's included, by the same map (`WalkCPT.cpt_read`); conjugation alone keeps only the axes with `n_y = 0` (`antiparticle_missing`) |
| 99 | `EndToEnd`, `window_every_share` | `h1`, `h2`, `hh` | the share between the floor and `3/16`; the hand under `1.21e-5` | stated for every share and strength |
| 100 | `PartnerYukawa`, `carry_to_beat` | `hom`, `hd` | the frequency and the denominator not zero | stated for every value in `link_partner_carrier` |
| 101 | `PartnerYukawa`, `carry_to_beat`'s `3` | a beat is three frames | the single frame summed over the beat | discharged by link 2 (`beat_three_is_ladder_three`, `ladder_ratio`): `beat.length / (frame 0).length = 3`, and its cube `27` |
| 102 | `PartnerYukawa`, `forced`'s target `27` | LORENTZ2's single-frame equality | the count the single frame's continuum limit requires, the same as Route R's gauge loop | record: LORENTZ2's equality in its gauge and regime (`PARTNER_YUKAWA_FORMS.md`, `PARTNER_SPEED1_DERIVATIONS.md` item 6), a derivation on the record outside Lean, carried |
| 103 | `WalkCPT`, `spin_only_obstruction` | `hs`, `hdet` | a sign matrix of determinant one | stated for every such matrix: no product of the point inversion, the half-turns and conjugation on the spin alone keeps the colour read |
| 104 | `WalkCPT`, `cpt_read` | `hn` | a unit read axis | stated for every unit axis |

Discharged (36): rows 1 to 10, 22, 24, 26, 29, 30, 37, 39, 48, 50 to 54, 58, 60, 64, 65, 70, 71, 79, 88, 91, 94, 97, 98,
101.
Carried (20): rows 11, 12, 14 to 16, 23, 32, 40 to 42, 47, 49, 55, 56, 59, 61, 62, 66, 68, 93. Stated for every value (42):
rows 13, 17 to 21, 31, 34 to 36, 38, 43 to 46, 57, 63, 67, 69, 72 to 78, 80 to 87, 89, 90, 95, 96, 99, 100, 103, 104. Run (1):
row 92. Record (1): row 102.
With theorems the chain does not use (4): rows 25, 27, 28, 33.

## Run: the engine reads the chain carries (`EngineRead`)

| # | field | value | record | regime |
|---|---|---|---|---|
| R1 | `x0` | `0.0213699295377` | HAND-5, `HAND5_AMEND3.md` | the electron's axis mean, first-order carrier, `lambda = 1` |
| R2 to R7 | `dGamma90`, `dF90`, `dGamma95`, `dF95`, `dGamma1`, `dF1` | `6.614754691e-3`, `0.021923451550`, `2.282753457e-2`, `0.021659187058`, `3.414723001e-2`, `0.0213699295377` | HAND-6, `HAND6_RESULTS.md` lines 1 to 10, 82 to 85 | light's and the electron's prices, first-order carrier |
| R8 | `nu` | `0.5129` | PLACE-MOVE-1, `PLACE_MOVE1_RESULTS.md` | BREAK-RANK-ONE-3's carrier, `h = 2/512` |
| R9 | `hH0` | `25.1067` | H0, `FIRST_HEAT3_STAKE.md` | `h = 1.66 sqrt(g*)`, `g* = 228.75` |
| R10 | `ctTurn` | `1.88e-4` | `LIGHT_FAMILIES_NOTE.md` | box of 21, strength `1/2` |
| R11 | `partnerScale` | `796.62` GeV | HALF-1, `PARTNER_SCALE_NOTE.md` line 93 | `8 pi` at `M*`, `alpha_em` measured, one common partner scale |
| R12 | `wallScale` | `7.83e15` GeV | TRIPLET-C1, `TRIPLET_C1_RESULTS.md` line 9 | the median survivor, two-loop solve |

Intermediate links state these at their recorded values with the record in the docstring; the end theorems take
`(e : EngineRead)` and state their clauses on its fields.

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

`end_to_end_forced` takes no argument. Beside the twelve steps, the thirds, the whole, the ladder, the carrier, matter,
the counts and the drive, it now holds: a move of the place leaves every occupation held copy by copy as it was
(`move_keeps_fill`), and leaves a record on the read's own axis share `0`; the first frame's fill deficit `1, 2/3, 1/3` is
the write rule's at every corner that turns, weight `9.75` to `9.76`; a steady place keeps no whole write; the neutrino
rule's read runs across the middle axis for every read that is its own CPT image, and its third mass is reached at one
sign exactly; the copies' read and the neutrino read overlap by `1/3`, and the rule at that overlap's root is the third
mass; no function the rows' CPT keeps gives the rule's masses; an axis's change and a width's change are each a change of
the read, a width's change keeps every record along the axis; and for every schedule the excess is the antimatter run's
response to a one-frame delay of its reads.

`end_to_end_ruled (r : Ruled)` adds what the ruled principles give: `1/alpha_U = 8 pi` at the cell, light's `3/16` and
the dark ratio `16/3`, the tilt's ladder flat with the bit whole at frame `9` for every tilt tier; and now, from
holonomics at every scale, `8 pi` with no running from any breaking scale up to any scale above it, light's `3/16` and
the hand `(3/16) X_0` at every scale above the breaking; and, from its extension to a state's occupation, the fill's
deficit `1, 2/3, 1/3` with weight `FirstFillRate.walkDeficit`.

`end_to_end (r : Ruled) (m : Measured) (e : EngineRead) (o : Owed m e)` adds: a kept state walking one cell a frame (the electron's is
44's); the neutrino masses `m1`, `4 m1`, `(12 + 6 sqrt 3) m1` and the gap ratio `33.36` to `33.362`; the ripples' tilt
`0.9679` to `0.9681`; `M*` in `(1.3528e16, 1.3530e16)` GeV below the cell, `8 pi` on `[M*, cell]` and the one-loop
coefficient zero; light's `3/16` and `16/3` at `M*`; the last move at `21330 < t < 21480` frames and its whole frame
`3 t` below `M*`; with `Owed`, the hand at the last move under `1.21e-5` and more than `333` times under the steady
hand, and the light weak-read rows' masses `m1`, `4 m1`, `(12 + 6 sqrt 3) m1` with that weak read no function of the frame's
cosine; `4 m1 = 8.9616` meV and the sum `61.36` to `61.38` meV.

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
- Rows with no theorem in Lean: none. The gauge group is `GaugeGroup.gauge_group_four_of_132`, linked in
  `EndToEndGroup.link_gauge_group` (not imported by `EndToEnd.lean`, for its check's length).

## What the consolidation adds

The research lead's question: with the math tied end to end, what else is forced or derivable. Smallest piece first.

1. **A move of the place does not touch the first frame's fill (ii).** The heaviest state is the class vector the read
   sits on, and each class vector weighs every copy by a third (`ThirdShare.class_weight_third`). An occupation held copy
   by copy, a record in each copy's own cells, gives every class vector the copies' mean (`class_occupation_mean`), so
   the class the read is on holds the same occupation at every place: a move changes nothing in it
   (`move_keeps_fill`). The walk's frame is the same on the three copies (`ForcedThree.three_copies`), so the fill
   `1 - written k t` stands on the heaviest state whatever the place does; its weight `9.754` and the excess's `0.99838`
   are unchanged by the moves at frames `128, 256, ...`. What a move does reach is a record along one class vector, the
   read's own axis, the ripples' record: share `0` (`RipplesEpoch.move_kills`, `PlaceMove.real_class_axes`). No conflict.
   *Derived.*
2. **The fill's deficit is the write rule (ii, vii).** FirstFillRate wrote the deficit `1, 2/3, 1/3` by hand; it is
   `1 - written k t` for `t = 0, 1, 2` at every carrier that turns (`link_first_fill`, from `write_rule`), so at every
   massive carrier (`massive_iff_turns`). *Forced* at every corner that turns (`end_to_end_forced`).
3. **The order of events (i).** Under H0 at the cell from one word, with `h >= 25`, every frame past `21330` is below the
   meeting scale (`order_of_events`): the measured size's frame, the last move, `21330 < t < 21480`, and its whole frame
   `3 t`, both lie after the unified group breaks. The meeting scale's frame is `14610` (`M_Pl^2 / (2 h a M*^2)` at
   `h = 25.1067`, `a = 1.110`, HAND_EPOCH_NOTE). The size standing after the last move is that move's write and nothing older
   (`link_ripples_epoch`, `c = 0` discharged): no write made before the breaking survives in the sky, the first frame's
   included. *Derived*, with the measured size.
4. **The counts at the meeting scale (vi).** With `8 pi` carried, the chain states at `M*`: the force's coupling squared
   `1/2`, light's `3/16`, their ratio the weak angle `3/8`, one over light's the dark ratio `16/3` (`counts_at_meeting`);
   the copies' third is a count at every scale. These are HALF-1's boundary values: `1/alpha_U = 8 pi` and
   `sin^2 theta_W = 3/8` at `M* = v_u^2 / m1`, `8 pi` within `0.12` of its DR-bar `25.2511`. HALF-1's two-loop run from
   them (`alpha_s = 0.1179`, `sin^2 theta_W = 0.2317`) is an engine read on chain statements plus the measured `v_u`,
   `m1`; the run itself is not in Lean. THIRD-JOIN-1's `1 / sqrt 3` is `OwedPay.join_factor_whole_over_copy` under
   campaign 130's statement, ruled 2026-12-14; the chain gives it no new support.
5. **The hand between the meeting scale and the epoch (iii).** The hand is `(3/16) X_0 = 4.0069e-3` at every scale
   above the breaking (`link_hand_epoch`), the place moving every `128` frames. At the last move the ripples allow under
   `1.21e-5` (`hand_at_last_move`, from `Owed`): the hand falls by more than `333` between frame `14610` and frame
   `21330`, and with light's coupling down to the measured `1/127.95` the price itself must fall below `X_0 / 172`.
   The two asks are related by a theorem, as a refutation: the turn the measured charm-over-top asks of the six-spin
   form, `1.88e-4` (box of 21, strength `1/2`), is `21` to `22` times under the derived hand and more than `15` times
   over what the ripples allow at any frame past `21330`; no frame past `21330` meets both (`hand_two_rows`). At that turn
   the place moves every `2728` frames, under the `34640` frames from the last move to the join's frame `56120`: a hand
   that reads charm-over-top at the join moves the place again after the last move. The one statement the files do not
   give, and that this ties: whether the light families' turn is the hand that moves the place, and at which frame the
   families' masses are read. At the derived hand the light levels' numerator `36 pi^2 ((3/16) X_0)^2` is `5.70e-3`, so
   the light-over-heavy ratio is `5.70e-3 c_k / Gamma_h^2`, `1.2` to `1.5` at the box of 21's `Gamma_h = 0.098`: past the
   second-order form's reach, as LIGHT_FAMILIES_NOTE reads at `X_0`.
6. **The pairs are different objects (iv), refuted as one map.** NuOrbits' five rows hold the heavy state and four light
   ones; the six-spin form holds one heavy and five light. The rule's mass is not CPT-even (`12 + 6 sqrt 3` against
   `12 - 6 sqrt 3` on one orbit), so no function the rows' CPT keeps gives it, while the ladder's level is even under its
   reflection. The ladder's reflection `J -> 5 - J` fixes no copy and MirrorFamilies' mirror fixes two, so no relabelling
   of the six makes them one map (`pairs_differ`). They share the shape only: a sign flip on five points.
7. **The two reads (v).** The neutrino read runs across the middle axis, the one axis the CPT half-turn keeps; the copies'
   read lies on colour's axis, the one unit axis the order-three turn keeps. Neither symmetry keeps the other's axis, and
   the two overlap by `(n . n')^2 = 1/3`, the keystone's third: a change between them has `c = 1/3`, neither of the
   place's `0` or `1`. The overlap `1/sqrt 3` is the rule's third row: `ruleMass (colour . middle) = 12 + 6 sqrt 3`
   (`two_reads`). *Forced*; what the identity means for the neutrinos is 118's.
8. **The partners' soft terms (ruled 2026-12-14).** With `Ruled.soft_hold` the trilinear holds exactly at `A = -M`, a
   leg's scalar mass exactly on `sigma = M^2`, the gaugino mass with `b = 0`; the sum rule fixes the sum only, so the
   split spectrum is owed (`link_partner_scale`). The one-loop numbers on the record are no hit (`alpha_s` `4.08 %` high,
   the Higgs at `116.78` GeV, the coloured partners under the collider cut). SPLIT-SPECTRUM-1 is read
   (`SPLIT1_SPECTRUM_RESULTS.md`): ROOT-IN (`M = 690.50` GeV), W-MET (`sin^2 theta_W = 0.23194`, `+0.31 %`), S-MISS
   (`alpha_s = 0.12178`, `+3.29 %`), H-BELOW (`110.51` GeV), C-FAIL (gluino, first and second family squarks, lightest
   stop), each as forecast; no number of it is in the chain. *Derived* from the ruling.
9. **The read's three changes (viii).** As Lean objects: the width's change is a read schedule that is not `Steady`;
   the axis's change is `Read.read n e` to `Read.read n' e` with `(n . n')^2 < 1`; the place's move is the axis's change
   between class vectors, `c = 0`. Proved (`three_changes`): the place's move is an axis's change; every axis's change is
   a change of the read; a width's change is a change of the read that leaves every record along its axis as it was
   (`width_keeps_axis`), so it writes no ripples' record and is not an axis's change. For every schedule the excess is the
   antimatter run's response to delaying its reads by one frame (`excess_is_delay`, Step 5's second clause), and a steady
   schedule makes none (`steady_no_excess`). At a steady schedule the up and the down word, read at one place with the
   width from frames apart, take one read (`steady_words_one_read`), so one form and no mixing
   (`word_blind_mixing_diagonal`). What relates them: the excess and the mixing both vanish at a steady read, and both
   are a read against itself shifted in frames. What does not: the ripples need an axis's change, the mixing (at one
   place) a width's change, and neither change is the other.
   **Does the measured excess fix the width's change at the join? No, and the missing statements are three:**
   (M1) Step 5's rate form, which Lean does not state: for a schedule whose change over a frame is one operator times a
   scalar, `Rd (n + 1) - Rd n = delta_n D`, the excess at first order is `kappa sum delta_n` with `kappa` given by the walk;
   Lean has the exact identity (`excess_is_delay`) and the zero at a steady read, not the first-order size.
   (M2) That the change that makes the record's excess, the heavy states' widths moving with the bath through
   `z = M / T` (RIPPLES_EPOCH_NOTE), is the change the up and down words see at the join. No theorem or run identifies
   them.
   (M3) The operator form `D` of the width's change at the join. With M1 and M2 the measured excess fixes one scalar
   `delta`; the mixing's three angles and phase follow from it only when the walk fixes `D`.
10. **The neutrino link (118), rebound.** It stands on `Locks.ruleMass`, `Locks.gapRatio`, `Measured.rhoQ` and the owed link `Owed.m1_link`
    (`neutrino_gaps`, `link_nu_member`, `link_nu_rows`), and on `Owed.weak_light` for which rows are the three masses.
    It hangs off no other link and no other link uses it: the neutrino files (`NuOrbits`, `NuOrbitMember`, `NuMember`,
    `NuPass`, `NuOrder`, `NuCount`, `NuWords`, `NuWeak`) import only `Locks`, `TravelCPT`, `Forced`, `StraightLine` and each
    other, and only `EndToEnd` imports them; in `EndToEnd` the neutrino objects (`nuMass`, `ruleMass`, `gapRatio`,
    `weakRead`, `rowCos`) are cited by the neutrino theorems, by `two_reads` and `pairs_differ` (which state relations and
    are cited by no neutrino theorem), and by the end theorems. The rule gives four light rows, `1`, `4`,
    `12 - 6 sqrt 3`, `12 + 6 sqrt 3` (`NuCount.four_light`); no row sits at a corner, so no row carries a word on the record
    (`NuWords.rows_off_corners`); step 4's order does not pick an orbit's member (`NuOrder.order_blind`). For the end
    theorem's three masses `Owed` carries `weakRead` with `weak_light`: the rows are the neutrinos, read by the weak force
    off the corners, and `thirdAgainst` is not a light weak-read state (`neutrino_owed`).
    **On the record's own weak bit extended off the corners, no reading gives the table's three.** Weak isospin extends
    through the parity alone (`NuWeak.isospin_from_parity`), read from the frame's cosine; the third orbit's two members
    share the cosine `1/2` (`rows_same_cosine`), so every reading of the parity reads `thirdAgainst` as it reads
    `thirdWith` (`parity_reads_both`, `weak_read_not_parity`). Under NuWeak's three readings that agree at the corners the
    weak force reads four light rows or three, `thirdAgainst` among them, never `1`, `4`, `22.392`. The weak read
    `Owed.weak_light` asks is no function of the frame's cosine (`neutrino_owed`). NU-DOSE-1's per-frame take at
    `h = 2/512` is a different quantity from the rule's mass and is a premise of nothing in the chain.
11. **Which hand the record defines.** The record defines the hand as the contact "that gives the electron and light one
    speed" (`STEELMAN.md`, "The owed edges", the hand: "Owed is the contact whose kick is proportional to the mode, with
    the size `0.0205` for each unit of coupling, alike on the three directions, that gives the electron and light one
    speed"; `CLAUDE.md`, "The maximal", the same words). With `c_e - c_gamma = (delta_gamma - delta_f) e^2` that is the
    **difference** of the two prices, `d`, not the electron's whole deficit. PLACE-MOVE-1 took `X_0`, the electron's whole
    deficit, and its stake says the record does not derive the turn's size as `X_0` (`PLACE_MOVE1_STAKE.md` lines 52 to
    53); `X_0` is `d` only with light at no deficit (LORENTZ-1's `kappa_gamma = 0`), which HAND-6 replaced by reading
    `delta_gamma(1) = 0.034147230`. PLACE-MOVE-1's law `n eps = 0.5129` is a law of the turn's size and stands; its `eps`
    is `d` times the record's coupling share.
    **On HAND-6's ladder** (the first-order carrier; `d` linear between `0.90` and `0.95`; `end_to_end_hand/hand_diff.mjs`,
    `hand_diff.txt`; `diff_hand_numbers`): `lambda* = 0.946455`. Charm-over-top's `1.88e-4` is met at `5.705e-4` from
    `lambda*`, or `3.043e-3` with light's share `3/16`. The ripples' `1.198e-5` is met within `3.635e-5` of `lambda*`, or
    `1.939e-4` with the share. At the walk's strength the hand is `d(1) = 0.0127773`: the place moves every `40.1` frames,
    or `214.1` with the share (against `24` for `X_0`, `128` for `(3/16) X_0`).
    **The three theorems, restated.** `link_hand_epoch` changes: its `(3/16) X_0` is not the record's hand; the steady
    hand on the first-order carrier at the walk's strength is `(3/16) d(1) = 2.3957e-3`, gap `214.1`. `hand_at_last_move`
    survives in its `Owed` part (the hand at the last move under `1.21e-5`) and changes in its comparison: more than `197`
    times under `(3/16) d(1)` (`hand_at_last_move_diff`), and the ripples' ask is now a window on the strength, within
    `1.96e-4` of `lambda*`, with no fall of the price asked. `hand_two_rows` survives in the parts that do not use `X_0`:
    no one hand is both `1.88e-4` and under `1.21e-5`, and a hand of `1.88e-4` at the join (frame `56120`) moves the place
    every `2728` frames after the last move. Its first clause changes: `(3/16) d(1)` is `12` to `13` times charm-over-top's
    turn, not `21` to `22`. One strength cannot serve both asks; one path can only if the strength sits within `1.96e-4` of
    `lambda*` for `2 t` after the last move and then leaves it by `3.04e-3` at the join, and that path moves the place again.
    **What fixes the strength.** Nothing on the record yet: `ReadWidth.one_bit_iff` fixes a whole write's width
    (`cos 2 theta = 0`), not the strength; `CompoundKeep` states every strength in `(0, 1]`; HAND-6 owes "what in the walk
    gives that strength". For the strength to sit at `lambda*` from the last move on, the walk has to give a read whose
    strength is the one-price strength, and then the hand is zero and the place does not move again: the ripples' ask is
    met, and the light families need a turn other than this hand.
    **What HAND-8 decides for the three rows at once.** HAND-8 reads `d` on the compounded carrier. If it finds one price
    at `lambda*_c` in `(0, 1]`: one top speed holds at `lambda*_c`; the ripples' ask becomes a window on the strength about
    `lambda*_c` set by `d_c`'s slope; the light families ask a strength off it by charm-over-top's turn, and the frame
    argument says they cannot both be read from one hand after the last move. If it finds one price at the walk's own
    strength `1`: one top speed holds with no hand, the place does not move at `1`, so the last move is where the strength
    reaches `1`, and the light families need a turn that is not the hand. If it finds no price in `(0, 1]`: campaign 44
    stays owed on the compounded carrier, the hand at the walk's strength is `d_c(1)`, and the ripples' ask is met only at
    a frame where the hand's coupling share falls by `d_c(1) / 1.21e-5`.
13. **The wall's symmetry (`wall_symmetry`).** The proton and the partners answer to one symmetry. `Z_4^R` is the one
    R symmetry the record's conditions allow (`ProtonWall.z4r_unique`); with the 16 at charge `1` or `3` and the 10 at
    `0` it forbids the proton operator `16^4`, the Higgsino mass `10 10` and the dimension-four breakers `16 10`,
    `16 16 16` (which holds `u^c d^c d^c`) and `16 10 10` (`z4r_terms`). The partners' soft terms, the gaugino mass and
    the trilinear, carry R-charge `2`, and on the ruled boundary they all vanish while `Z_4^R` holds
    (`PartnerBreak.boundary_unbroken`). A breaking of R-charge `s` lifts them exactly when `s ≠ 0`. **The constraint,
    proved:** of the breakings that lift the soft terms, exactly those of charge `2` keep every dimension-four breaker
    forbidden; a charge-`2` breaking opens `16^4` and `10 10` at one power of itself, so the dimension-five proton
    operator and the triplet's `H H` block (the premise of `triplet_propagator_zero`) come at the breaking's size; a
    breaking of odd charge opens every dimension-four breaker. So the owed breaking of `Z_4^R` that splits the partners
    carries R-charge `2` (it leaves matter parity, `Z_2`, unbroken), and the proton's dimension-five rate is then set by
    its size. The statement the record does not give: the size of that breaking (`wall_twist` reads `1.017e-13` of a turn
    at the wall for the partner scale `alpha_em` fixes). The convergent finding is Lee, Raby, Ratz, Ross, Schieren,
    Schmidt-Hoberg and Vaudrevange (2011), arXiv:1009.0905, credited in `ProtonWall.lean`: `Z_4^R` broken by the
    superpotential's value to matter parity, the dimension-five operator then suppressed by that breaking.
14. **The partner on the carrier (`link_partner_carrier`).** A partner is the spin trace of its word's frame. With the
    read's mix at link 6's carrier mass `K_b`, its frame is `2 cos omega cos K_b`, the word's beat, at every strength in
    `(0, 1]` and every mode: it is massive exactly where the word is, and light's partner is massless. Its one-loop pole
    shift at the origin is zero; the pair's slope there is `w / (1 - cos theta) > 0`, one sign, so the partners add to
    the slope and the speed is a read (PARTNER-SPEED-1); with its time links a uniform potential moves its phases to
    `V +- omega` and leaves its vacuum, so it is a charge. The beat photino's weight is `cos (x / 2)`.
15. **The three rows as links.** `link_third_family`: one coupling under Pati-Salam; the family's `1 / sqrt 3` is the
    colour axis's component, `family_coupling`'s whole discharged by the keystone's third; its square over the force's
    `1/2` at `M*` is the whole's `2/3`. `link_seesaw`: the charge-free word is the sixteen's one (link 7); with the tau's
    coupling at the colour component, the neutrinos are massive. `link_proton`: `proton_tree_level`. `link_nu_carrier`:
    every row of the neutrino rule turns, so is a massive carrier writing in thirds (links 2 and 6); the looping's sign
    does not give the table (derived); the nodes' handedness by sector is run.
16. **The hand's name.** No theorem names `(3/16) X_0` as the hand. It is `x0LightShare`, light's share of the electron's
    whole deficit, in `link_x0_share`, `hand_two_rows` and `hand_at_last_move`; the record's hand, `(3/16) d`, is
    `link_hand`, and `end_to_end_ruled` states it at every scale above the breaking.
17. **The hardening of 2026-12-15** (the review `harden_2026_12_14/REVIEW.md`, the response beside it). `Measured.m1`
    split into the measured `rhoQ = rho_Lambda^(1/4)` and the owed `Owed.m1_link` (118), which the meeting scale and the
    neutrino masses now take. `Owed`'s hand stated on HAND-6's `dLin`: the field is met by any strength within `3.74e-4` of
    `lambda*` (`1.96e-4` at light's `3/16`, `window_every_share`), and names no process that holds the strength there.
    `EngineRead` carries the twelve engine numbers. Holonomics at every scale is stated at and above the breaking, with the
    carry restated (`carry_paid_above`). Antiparticles: `antiparticle_frame`'s two hypotheses are discharged for the walk's
    travel on the plane `k_2 = 0` and every read axis with `n_y = 0` (`antiparticle_walk`); the statement missing off the
    plane is the lattice operator with conjugation and the half-turn about the middle axis as a group homomorphism, and the
    copies' read on colour's axis is not kept by conjugation alone (`antiparticle_missing`). The proton: a charge-2 breaking
    at the partner scale over the wall's scale gives the dimension-five operator `1.017e-13` of its unsuppressed value and
    the rate `1.035e-26` (`proton_suppression`); TRIPLET-1's four-dimensional `6.6e26` yr over that factor is past
    `6e52` yr, a product across two regimes; the read owed is the dimension-five rate at the breaking (87, 88, 136).
18. **The gauge group and the partner's coupling, linked.** `EndToEndGroup.link_gauge_group`: of the 132 candidates
    (every irreducible representation of dimension 2 to 32 of the thirty compact simple Lie algebras of rank at most 8),
    52 are complex and exactly four are consistent, SO(10)'s 16 and 16bar and E6's 27 and 27bar, each holding a
    generation; SO(10)'s 16 is one of them, and link 7's allowed words are sixteen (`GaugeGroup.lean`, kernel decision,
    `propext` and `Quot.sound` only). Every fair-table row now has a theorem in Lean. `link_partner_carrier` gains the
    partner's coupling on the beat (`PartnerYukawa`): a beat is three frames (link 2), the single frame's loop carried to
    the beat takes `27 = 3^3`, and of the four placements exactly one, the step in each frame with the selectron counted in
    frames, gives it; that `27` is what the single frame requires is LORENTZ2's equality, carried from the record (row 102).
19. **The walk's own CPT (`link_walk_cpt`, `WalkCPT.lean`).** On the spin alone no candidate works: the cell's point
    inversion leaves the spin alone, and a product of the half-turns about the three axes with or without conjugation that
    keeps every frame turns the frame's axes into themselves in order, a sign matrix of determinant one; the colour read
    asks one of determinant minus one (`spin_only_obstruction`). The step is written with a bath (step 4), and the map on
    the whole step works: `Theta X (k) = W K(X(-k)) W†`, `W = (i sigma_y) ⊗ sigma_z`, time reversal on the spin, the wave
    number reversed, and the bath's phase flip. It is a group homomorphism; it keeps every frame at every wave number
    (`cpt_travel`) and the read on every axis at every width (`cpt_read`); so `antiparticle_frame` holds for the walk at
    every wave number with the read on colour's axis (`antiparticle_frame_walk`), the row's `hF` and `hU` discharged
    (rows 97, 98, 103, 104). The same map with the unitary inversion in place of time reversal (`W = 1 ⊗ sigma_z`, `X(-k)`) keeps both
    as well, by hand; the antiunitary one is the one proved.
20. **Recount (vii).** Rows 22 to 24 (`ForceWholeCarry`) move from unused to used: 22 and 24 discharged, 23 carried by
    `Ruled`. `Owed` gains two fields bound to Lean objects (`NuOrbits.Row`, the measured epoch); the electron's term
    stays without an object. PartnerScale moves from conditional to ruled (row 68).

## Prior art and convergent findings

PRIOR_ART.md pass: C28b (Harari, Haut and Weyers; Fritzsch; Koide: the democratic matrix and its one massive family)
covers the copies' read and its trimaximal heavy vector; C42 (Crooks) touches the maximally mixed state's invariance.
No row covers items 1, 3, 5, 6 or 7 as stated. Web searches, generic terms:

- **Item 1.** That an occupation held as a mixture diagonal in one basis gives each vector of a basis of equal weights its
  mean, and that a density proportional to one is unchanged by any change of basis, is textbook quantum mechanics. In
  density-matrix leptogenesis the trace of the flavour density matrix is the basis-independent total asymmetry
  (search excerpt only: arXiv:1410.6434, "Kadanoff-Baym approach to flavour mixing"; arXiv:0807.1408, "A new era of
  leptogenesis"). A close relative: their trace is the same object as the copies' mean here. Excerpt only, not opened.
- **Item 7.** The angle between a cube's body diagonal and an axis, `cos^2 = 1/3`, is the magic angle, `54.74` degrees
  (search excerpt only: "Magic angle", Wikipedia; arXiv:0908.1548, on the dipole-dipole formula's `3 cos^2 - 1 = 0`). A
  convergent finding for the overlap; that the overlap is the rule's third row is not in those sources.
- **Items 1 and 7, the class vectors.** The three class vectors are the columns of the trimaximal matrix, the C3
  character table over `sqrt 3` (search excerpt only: arXiv:hep-ph/0302025, Harrison and Scott, on permutation symmetry and
  the S3 group characters; the democratic matrix's heavy eigenvector is the trimaximal one). Convergent, credited.
- **Item 9.** That no asymmetry is made in thermal equilibrium, by CPT, is Sakharov's third condition (search excerpt
  only: D. B. Kaplan, lecture 09 notes, University of Washington; arXiv:hep-ph/0511213; "Baryon asymmetry", Wikipedia).
  `steady_no_excess` is that statement on the walk with "steady read" for "equilibrium": a convergent finding, credited.
  That equal up and down mass forms give no quark mixing is the textbook statement that the mixing matrix is the
  misalignment of the two mass bases (convergent, credited; no search made).
- **Items 3 and 5.** No search was made for the frame-ordering arithmetic or the hand's fall; they are arithmetic on the
  record's own laws (H0, PLACE-MOVE-1, RIPPLES-EPOCH), with HAND_EPOCH_NOTE's prior-art section standing for the hand.

