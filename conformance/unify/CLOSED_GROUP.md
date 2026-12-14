# CLOSED-GROUP: a whole is left alone

witness: `ClosedGroup.group_kept_iff` (`lean/CIRISHolon/ClosedGroup.lean`: 52 theorems, and
`lean/CIRISHolon/ClosedGroupTurned.lean`: 31 theorems, and `lean/CIRISHolon/ClosedGroupBeat.lean`: 23 theorems, and
`lean/CIRISHolon/ClosedGroupHand.lean`: 14 theorems, and `lean/CIRISHolon/ClosedGroupLead.lean`: 28 theorems; zero
errors, no `sorry`; twenty-three planted false statements refused). Spine: `Contact.kept_iff` and `Contact.pair_kept_iff` (one
beat on one thing and on the two a contact makes), `ThirdShare.thirds_make_whole` and `ThirdShare.copy_holds_third`
(the three copies' rates), `StraightLine.cellWidth` and `cell_holds` (step 11's cell), `Tower.sixteen`,
`Tower.one_cell_per_frame`, `Tower.never_faster_than_one`, `Tower.top_speed_exactly_when` (floors 1 and 4),
`StraightLine.travelThenRead` and `siteRead_fixes` (the frame of matter and the read at every site),
`WordCost.contactBeat` and `pump_is_contact` (the pump as a contact), `ReadLeak.colour_leak` and `beat_leak` (the hop's
leak to a width-zero colour read), `ReadLaw.G`, `MirrorCarrier.node_carrier` (HAND-5's carrier at a node),
`Meeting.meet_whole`, `meet_along`, `meet_across_thing`, `meet_back`, `let_go_loses` (the read as a meeting of two). Step 3 and step 9
of the straight line: thirds are read as a closed group, never as the lone member. Campaigns 44, 38 and 139. No stake:
nothing here is a read. It is a theorem about the beat of `Contact.lean`, its arithmetic, and the algebra of the cell.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PARITY-PROTECT, M-BARE-CHARGE, M-COND-PROBE, M-HOMOG. The sector the plant acts on is
the Lean statement itself: each planted statement is false, and the checker refuses each (two thirds make the whole;
the cell of sixteen as `4 sqrt (log 3)`; a kept group faster than one; the hop and read in the pump's form; the beat's leak as `G / 2`; the pair's whole grows; the taken part goes to the partner's along-line part; a
meeting is the pump; two kept quarter turns bring the thing back along colour; four let-go quarter turns bring it
back; the meeting keeps only `c` along `n`; the lone thing's take is at most `G / 6`; the kept group's leading rate is a
third; the kept group holds a third at `kappa = pi/3`; the branch weights add to two; the lone thing loses more than
the kept group; the kept beat is the drive at three; across its line the kept beat keeps the length; on the line the
thing holds a third; a branch's setting is three; across its line the leading rate is the lone thing's `2/3`; the
bare beat's leading return is `1 - 12 |k|^2`; the cross term's coefficient is `6`). M-PARITY-PROTECT: "parity" names the one
parity rule on the five-bit word, quoted from the survey, and nothing here is protected by a parity. M-BARE-CHARGE:
"singlet" names the colour singlet in the prior art, and no charge is read. M-COND-PROBE: "inside" names a number
lying in an interval, and nothing is conditioned on a probe. M-HOMOG: "local" names a meeting acting on a thing and its partner
at one place; every statement here is in the mode, and no result is read off a place in space.

## The finding

**A group carried through the beat together and read once is left alone exactly when its members' turns add to a
whole turn. Three alike members at a third of a turn each are kept as a group, and none of the three is kept alone.**

**A hop followed by a width-zero read along colour's axis is a contact, with chance exactly that hop's leak,
`(1 - cos (w k_a)) / 3`; over the beat's fifteen hops the chances add to `G(k) / 3`. The contact the read makes takes
the thing away; the pump's contact puts it back.**

**A meeting takes exactly what goes into the pair's joint numbers, and is the taking contact. No meeting is the pump,
and balance between put-back and take holds at every pump strength: `H_pump` stays a hypothesis.**

**A meeting along a hop's own line, seen along colour's axis, takes exactly the hop's leak, whatever the partner holds.
With the partner kept, the thing's colour part is `1 - (2/3)(1 - cos Theta)` of the summed meeting angle alone: it
comes back whole at a whole turn and mirrors the take step for step. That put-back is no map of the thing alone, so it
is not a contact of `contactBeat`'s form at any strength. With every partner let go, the lone thing's take over the
beat is at most the beat's summed leak, `G(k) / 3`.**

**With three kept partners, one for each line, the thing's colour part after one beat is the mean of the bare beat's
colour return over the eight sign flips of the mode. Along each axis it is exactly `1 - (2/3)(1 - cos 6 kappa)`:
`1 - 3 G` at leading order, against the lone thing's `1 - (2/3) G` at most, and back to `1` at `kappa = pi/3` where
`G = 7/2`. No pure number `x` gives `1 - x G` at every mode.**

**In each branch the kept beat is `ForcedThree`'s kick proportional to the mode at the whole-hop setting `m_a = +1` or
`-1`, never three: the `6 kappa` is the walk's own six half-cells an axis a beat. With every kept partner on its line
the group's beat is the bare beat in one branch and leaks nothing at any mode; with a partner across its line the beat
along that axis is a read, and the length is lost across colour's axis.**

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

9. **One hop's turn.** The hop about axis `a` by `phi = w k_a` (`turnAbout`; about `z` it is `Contact.turnZ`,
   `turnAbout_two`) keeps `n . R n = 1 - (1 - n_a^2)(1 - cos phi)` along `n` (`hop_axis_dot`). A width-zero read along
   `n` then finds the thing gone with chance `L = (1 - n . R n) / 2` (`lossChance`, `lossChance_eq`). The width-zero
   read is `Read.read n 0`, the read of `Contact.beat` at keep `0`.
10. **(a) The leak is a contact.** A hop and then the width-zero read, on the thing along `n`, is `WordCost.contactBeat`'s
    formula (`contactVec`, the same formula, `contactVec_is_contactBeat`) with chance `L`, the identity as carriage,
    and the contact along `-n`, the read's other outcome (`hop_read_is_contact`). From `-n` the chance is the same
    (`hop_read_is_contact_neg`): it does not depend on what earlier reads found. On colour's axis `n_a^2 = 1/3`, and
    `L` is `ReadLeak.leak`, `(1 - cos (w k_a)) / 3` (`colour_loss_is_leak`).
11. **(b) The beat's sum.** The fifteen hops' chances add to `G(k) / 3` (`beat_loss_sum`, through
    `ReadLeak.beat_leak`). The mean state over the beat stays on colour's axis with its length multiplied by
    `prod_t (1 - 2 leak_t)` (`reads_after_hops`), first order `1 - (2/3) G(k)`.
12. **The take and the put-back.** The form with the hop as carriage and the contact along `n`, the pump's form, fails
    at every chance (`hop_read_not_pump_form`: colour's axis, the half-turn about `z`). The read's contact takes the
    thing; `WordCost.pump_is_contact`'s contact makes it anew along `n`. They are two contacts of one formula.
13. **(c) One function, on two named hypotheses.** With `H_mass` (HAND-5's mass at `lambda = 1`, `m(k) = G(k) / 3`)
    and `H_pump` (the pump's strength is the beat's summed leak), the mass, the pump and the leak are one function of
    `k`, `G(k) / 3`, and the node's carrier is its sign times the mixing by the pump (`one_function`, with
    `MirrorCarrier.node_carrier`).

14. **Where the taken part goes.** From two things that hold nothing between them, the thing loses
    `(tx^2 + ty^2) s^2 (1 - pz^2)` across the line in one meeting, and its joint numbers `xz`, `yz` gain exactly that
    (`taken_goes_to_joint`); the partner's loss `(px^2 + py^2) s^2 (1 - tz^2)` goes to `zx`, `zy`
    (`taken_goes_to_joint_partner`). The pair's whole is kept (`Meeting.meet_whole`). Letting the partner go replaces
    those joint numbers by products of the thing's own across part and the fresh partner's along part, so the gain is
    dropped (`let_go_drops`), and the thing's across part never grows again (`let_go_never_puts_back`).
15. **The meeting is the taking contact.** Seen from one side, a meeting with a partner across the line is `Read.read`
    along `z` with keep `c` (`meeting_is_read`). At the quarter turn, `c = 0`, it is the width-zero read, and a hop
    about `x` by `phi` followed by the meeting is part 5's taking contact with chance `(1 - cos phi) / 2`
    (`meeting_after_hop_is_contact`).
16. **The partner kept puts back at the take's strength.** Two meetings are one at the summed angle (`meet_meet`). With
    the partner kept, the second quarter-turn meeting puts back whole what the first took (`kept_partner_puts_back`).
    That put-back keeps the along-line part: it is the take undone.
17. **No meeting is the pump.** A meeting keeps the along-line part; the pump's contact along the line with chance
    `a != 0` moves it (`meeting_is_not_pump`).
18. **Balance does not fix the pump.** For a beat that shortens the thing by `lambda`, every pump strength `a` holds a
    length at rest, `a / (1 - (1 - a) lambda)`, at which what the pump puts back equals what the beat takes
    (`balance_every_pump`); at `lambda = 1/2` the pumps `1/4` and `1/2` both do, at different lengths
    (`balance_two_pumps`).

Part 7, the meeting along the hops' own lines (`ClosedGroupTurned.lean`).

19. **The pair in a turned frame.** Turning the pair's frame so that its `z` is the axis `e_a` is a cyclic relabelling
    of the fifteen numbers (`rot1`, `frameTo`, `frameBack`, `frame_back_to`, `frame_to_back`). The meeting along `e_a`
    is the frame turned, `Meeting.meet`, the frame turned back (`meetAlong`; along `z` it is `Meeting.meet`,
    `meetAlong_two`), and in the turned frame it is `Meeting.meet` itself (`frame_meetAlong`). It keeps the pair's
    whole (`whole_frameTo`, `whole_frameBack`, `meetAlong_whole`) and the thing's part along `e_a` (`meetAlong_along`),
    and what the thing loses across `e_a` goes to the pair's joint numbers exactly as for `z` (`productV`, `fr`,
    `frameTo_product`, `meetAlong_taken_goes_to_joint`). From two things holding nothing between them, the thing's
    vector after the meeting along a line `m` is `(t . m) m + c (t - (t . m) m) + s w (m x t)`, `w` the partner's part
    along `m` (`thingMeet`, `thingVec_meetAlong`).
20. **One meeting along a hop's axis, seen along colour's axis.** For a thing along a unit `n`, its part along `n` after
    the meeting along `e_a` is `1 - (1 - n_a^2)(1 - c)`, whatever the partner holds (`along_n_meet`). That is the hop's
    own: at `c = cos theta` the meeting takes from the thing along `n` exactly what the hop about `e_a` by `theta` does
    (`meeting_take_is_hop_take`), and on colour's axis it is `1 - 2 leak` (`colour_meet_is_leak`).
21. **A hop is a meeting with a partner on its line.** With the partner on the meeting's line the meeting is the hop, a
    turn of the thing (`meeting_on_line_is_hop`), and the pair stays two things holding nothing between them
    (`meet_on_line_stays_product`): nothing is taken and nothing is held between them.
22. **The partner kept.** Meetings along one line with the partner kept are one meeting at the summed angle
    (`meetAlong_meet`, `kept_angles_add`), so the thing's part along `n` is `1 - (1 - n_a^2)(1 - cos Theta)` of the
    summed angle `Theta` alone (`kept_along_n`). It comes back whole when `Theta` is a whole turn
    (`kept_returns_whole`), the closed group of part 1 for the meetings' angles, and the put-back mirrors the take, the
    value at `2 pi - Theta` being the value at `Theta` (`kept_mirror`). Four quarter turns are the half turn, the
    three-quarter turn and the whole turn (`quarter_turns`). Along colour's axis the thing holds `1`, `1/3`, `-1/3`,
    `1/3`, `1`: at the half turn its across part is back at full length (point 16) and turned half a revolution about
    the line; at the whole turn it is back as it was.
23. **The kept put-back is no map of the thing alone.** With the partner across the line, the thing's vector after one
    and after three quarter turns is the same, and after two and after four it differs (`kept_partner_not_a_map`). So
    no map of the thing's vector carries the sequence, and the put-back is not `contactBeat`'s formula at any carriage,
    target or chance (`kept_partner_not_contact`).
24. **The lone thing.** With a fresh partner across each meeting's line, each meeting along `e_a` is the read along
    `e_a` with keep `c` (`thingMeet_across`); over a list, component `i` is multiplied by the keeps of the meetings off
    `i` (`letGoReads`, `letGo_component`). With the beat's fifteen meetings at the hops' own cosines, each in `[0, 1]`
    (`beatKeeps`), the chance a colour read after the beat finds the thing gone is at most `G(k) / 3`
    (`letGo_beat_take_le`, from `prod_ge_one_sub_sum` and `two_axes_off`). Four quarter turns along `z`: kept, the thing
    comes back whole, `1`; let go, it holds `1/3` (`kept_vs_let_go`).
25. **`one_function` stands** with `H_mass` and `H_pump` both hypotheses (`one_function_stands`).

Part 8, the thing with three kept partners (`ClosedGroupBeat.lean`).

26. **The state.** A meeting along `e_a` with partner `a` commutes with that partner's part along its own line, so the
    partners enter what the thing holds through their along-line parts only. The thing's state is its vector in each of
    the eight branches of the three partners' along-line signs, weighted by `prod_a (1 + epsilon_a w_a) / 2`
    (`Branch`, `br`, `sg`, `weight`, `GState`, `thingG`; `sum_weight`, `sum_weight_sg`). In the fifteen-number
    language these are the thing's three components times each product of the partners' along-line parts:
    `3 x 8 = 24` joint numbers, closed under the three meetings by construction; that the branch form is the reduced
    state of the four things for meetings along different lines is the block-diagonal form of each meeting in its
    partner's line, a fact of the four things' Hilbert space, which the record does not define.
27. **The meetings.** The meeting along `e_a` turns each branch's vector about `e_a` by `epsilon_a theta` (`meetG`).
    From two things holding nothing between them it gives the thing `meetAlong`'s vector whatever the other two
    partners hold (`meetG_agrees`), with the partner kept two meetings along one line are the summed angle
    (`meetG_kept_agrees`), and each branch keeps its length (`meetG_length`, `turnAbout_length`, `turnAbout_add`,
    `turnAbout_zero_angle'`, `turnAbout_neg_cos`).
28. **The beat, exactly.** In branch `epsilon` the kept beat is the bare beat at the mode with each component's sign
    flipped (`bareBeat`, `beatG`, `flipK`, `beatG_branch`), so the kept group's colour part after one beat is the
    weighted mean of the bare beat's colour return over the eight flips (`dot_sum_smul`,
    `colour_part_is_branch_mean`). This holds at every mode.
29. **Along an axis.** The bare beat at `k = kappa e_a` is the turn about `e_a` by `6 kappa` (`bareBeat_axis`; each axis
    takes hops of `1, 1, 2, 1, 1` half-cells), so the kept group's colour part is `1 - (2/3)(1 - cos 6 kappa)`, exactly
    and whatever the partners hold (`kept_axis`), with `G(kappa e_a) = 4 (1 - cos kappa) + (1 - cos 2 kappa)`
    (`G_axis`).
30. **It closes; no `x` serves every mode.** At `kappa = pi/3` the colour part is `1` and `G = 7/2`
    (`kept_axis_closes`), so no pure number `x` gives `1 - x G` at every mode (`kept_not_one_minus_xG`).
31. **Leading order: `x = 3`.** Along an axis with `|kappa| <= 1/6`, `|(1 - part) - 3 G| <= 49 kappa^4`
    (`kept_axis_leading`, from `one_sub_cos_near`), and `G >= 4 kappa^2 - (25/24) kappa^4` (`G_axis_lower`). The lone
    thing's colour part is at least `1 - (2/3) G` (`letGo_beat_take_le`). With `0 < |kappa| <= 1/6` the kept group's
    loss exceeds the lone thing's (`kept_loses_more`).
32. **`one_function` is left** with `H_mass` and `H_pump` both hypotheses (`one_function_left`).

Part 9, the kept beat against the turn `ForcedThree` names (`ClosedGroupHand.lean`).

33. **The setting.** In branch `epsilon` the kept beat's mode is the whole-hop setting `m_a = epsilon_a` times the mode
    (`branch_setting`, `branch_setting_cast`, `flipK_is_setting`). In `Drive`'s terms, for every walk whose turns add
    their angles, the frame at that mode is the frame driven at the setting `(epsilon_0, epsilon_1, epsilon_2)`
    (`branch_frame_is_driven`), and it is `ForcedThree.kick_proportional_is_turn`'s frame after the kick
    `(m - 1) k`, `0` or `-2 k_a` on each line (`branch_kick`).
34. **The six is the walk's.** Each axis takes six half-cells a beat (`subs_axis_sum`): the `6` of `bareBeat_axis` is
    the walk's own travel, two half-cells an axis a frame, the same six that `ForcedThree.frame_spans_three_cells`
    counts over the three axes of one frame.
35. **Not the drive at three.** If the kept group's colour part along an axis equals the bare beat's at mode `m kappa`
    for every `kappa`, then `m = 1` or `m = -1` (`kept_is_not_drive`).
36. **On the line, no leak.** With every partner on its line one branch carries all the weight (`weight_on_line`,
    `thingG_on_line`), and after a beat, at every mode, the thing is the bare beat at mode `(epsilon_a k_a)` with its
    length kept (`bareBeat_length`, `kept_on_line_no_leak`).
37. **Along an axis, one meeting at `6 kappa`.** For every partner state the kept beat along `e_a` is one meeting along
    `e_a` at the angle `6 kappa` with partner `a` (`kept_axis_is_one_meeting`): with partner `a` on its line it is the
    hop by `6 kappa` (`kept_axis_on_line`); across its line it is the read along `e_a` with keep `cos 6 kappa`, length
    squared `1 - (2/3) sin^2 6 kappa` (`kept_axis_across_length`). The colour part is the same in both
    (`ClosedGroupBeat.kept_axis`); the length is not, and the loss lies across colour's axis.
38. **`H_line` replaces `H_pump` for a closed group.** `H_line`: each kept partner lies on its line. Under it the
    group's beat leaks nothing at any mode (`one_function_on_line`).

Part 10, the leading coefficient off the axes (`ClosedGroupLead.lean`).

39. **The bare beat as one unit quaternion.** The hop by `theta` about `e_a` is conjugation by
    `cos (theta/2) + sin (theta/2) e_a` (`pure`, `conj_rot_half`, `conj_rot`); the bare beat is conjugation by the
    product `Q` of its fifteen (`qB`, `bareBeat_quat`), `|Q| = 1` (`qB_normSq`), and its colour return is
    `1 - 2 |Q_vec|^2 + (2/3)(Q_1 + Q_2 + Q_3)^2` (`colour_of_quat`).
40. **Second order with a bound on the rest.** A product of `1 + u_t` is `1 + sum u_t` plus a rest no longer than
    `prod (1 + |u_t|) - 1 - sum |u_t|` (`PL`, `qB_eq_PL`, `norm_PL_sub_one`, `norm_PL_second`), which is at most
    `(sum |u_t|)^2` when the sum is at most one (`sum_le_sum'`, `prod_le_exp`, `rest_le_sq`). Each `|u_t|` is at most
    its half angle, and the beat's half angles add to `3 s`, `s = |k_1| + |k_2| + |k_3|` (`norm_rot_sub_one`,
    `sum_half_angles`, `sum_norm_le`). So each component of `Q_vec` is `3 k_a` within `11 s^2` for `s <= 1/3`
    (`abs_im_le_norm`, `sin_near`, `sum_u_im`, `Q_im_near`), and the bare beat's colour return is
    `1 - 18 |k|^2 + 6 (k_1 + k_2 + k_3)^2` within `750 s^3` (`quad_core`, `abs_add3`, `quad_bound`, `bare_leading`).
41. **The branch mean.** For partners with `|w_a| <= 1` the kept group's colour part after one beat is
    `1 - 12 |k|^2 + 12 (w_0 w_1 k_0 k_1 + w_0 w_2 k_0 k_2 + w_1 w_2 k_1 k_2)` within `750 s^3`, at every direction of
    `k` with `s <= 1/3` (`weight_nonneg`, `mean_lead`, `kept_leading`). For partners across their lines it is
    `1 - 12 |k|^2` within `750 s^3` (`kept_leading_across`); with `G = 4 |k|^2` within `(25/24) s^4` (`G_near`) it is
    `1 - 3 G` within `752 s^3` (`kept_leading_across_G`): the leading rate `x = 3` at every direction, the hand value
    of part 9 proved. With every partner on its line (`w = epsilon`) the formula is the bare beat's,
    `1 - 18 |k|^2 + 6 (sum_a epsilon_a k_a)^2`.

### The three identifications

| identification | state |
|---|---|
| the leak of `ReadLeak` is a contact in `contactBeat`'s formula, chance the hop's leak, summed `G(k) / 3` | proved (`hop_read_is_contact`, `colour_loss_is_leak`, `beat_loss_sum`); the contact is along `-n`, the identity carrying |
| the pump of `WordCost` has the leak's strength | hypothesis `H_pump`; not given by the meeting along the read's line (points 14 to 18), along the hops' lines (points 19 to 24), or by the beat with three kept partners (points 26 to 31): the kept group's colour part is a turn by the beat's summed angle, `x = 3` at leading order along each axis, and closes at a whole turn |
| HAND-5's mass at `lambda = 1` is the leak | hypothesis `H_mass` (the stake's R-ONE); in `MirrorCarrier` the mass is the free angle `theta = m / 2` |

The record defines no average over the read's outcomes. The sum over the beat is proved as the sum of the per-hop
chances, which is the expected count of reads that find the thing gone once a probability over the outcomes is set.

The three files come in byte-identical from branch `hand1/drive-amend2` (`ReadLaw.lean`, `ReadLeak.lean`,
`MirrorCarrier.lean`), so that `ClosedGroup.lean` can import them; they join `main` with that branch.

### What would settle `H_pump`

Part 9: for a closed group the question is `H_line` (point 38), what holds each kept partner on its line; it goes to
the research lead as the cascade's gap. Part 10 proves the leading coefficient off the axes (point 41): `x = 3` at
every direction for partners across their lines.

Part 8 defines the beat with three kept partners and computes it (points 26 to 31). The kept group's colour loss is
not a contact's: at leading order it is `3 G`, four and a half times the lone thing's `(2/3) G`, and it returns whole
at `6 kappa = 2 pi`. What is left: the leading coefficient off the axes, the branch mean of the bare beat's
second-order return, at every direction of `k` (a theorem; the exact identity `colour_part_is_branch_mean` holds at
every mode).

The meeting along the hops' lines is now defined (point 19) and its put-back is of another form (points 22, 23). What
is left, a definition and a theorem:
- **A definition:** the beat with every partner kept across the three lines: the thing with its three kept partners at
  once, a state of four things, and the meetings of the beat in the walk's order. Meetings along different lines do not
  add their angles, so the beat is not one meeting.
- **A theorem:** what that beat leaves along colour's axis, set against the summed leak `G(k) / 3`. The pump of
  `WordCost.pump_is_contact` is a map of the thing alone; the theorem would say whether a kept group's beat has such a
  form at all.

The earlier items, kept for the record of how the question narrowed:
- **A definition:** the put-back contact in the walk: which step, with which partner, acting off the read's line, since
  a meeting along the line keeps the along-line part. For the colour read, the meeting written along colour's axis:
  `Meeting`'s line is `z`, and the pair in a turned frame is not defined.
- **A theorem:** that contact's strength in units of the hop's turn, equal or not to the leak `G(k) / 3`.
- The kernel's tier LADDER (`engine/kernel/SPEC_LADDER.md`, section 4, frozen 2026-12-13, unbuilt) runs `Meeting`'s step
  with the partner kept or let go; on letting go it applies `pump` as a field the host sends. A run of it reads the
  put-back at a pump the host chose, so it cannot give the strength.

## A ruling the research lead owns

**Ruled, 2026-12-13.** The research lead's word on the cell: it holds the word counted whole. The cell is
`4 sqrt (log 2) / 3 = 1.110` Planck lengths, and the fair table's row for dark energy reads derived on it
(`STEELMAN.md`; the score 15 of 18). What follows is the question as it stood before the ruling, kept as the record of
what was weighed.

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

The survey of the contact's rate (`conformance/kernel_spike/SURVEY_CONTACT_RATE.md` on branch `kernel/final-spike`,
"Which pairs agree" and the last section), in its numbers, at a contact rate of a third of the hop's turn:

| place | at a third | where it falls |
|---|---|---|
| a closed set's mass (WORD-COST-4) | `5.281`, pull `-1.27` against the measured ratio | inside two sigma |
| the wall's cell under the share's reading (arm C) | `0.734` to `0.740` at `h / delta = 2/3`, `0.601` at `h = delta` | under one, and under campaign 38's interval |
| the wall's cell with one word counted whole | `4 sqrt (log 2) / 3 = 1.110` (point 7) | inside `1.08333` to `1.23667` |

Part 7 rules nothing. It leaves the research lead one choice of reading, with both statements proved: a closed
group's put-back is the take run on to a whole turn (points 22, 23), and a lone thing's take is bounded by the leak
(point 24). Which of the two the pump of `WordCost` stands for is not a theorem of the record.

What part 7 gives each campaign, one sentence each:
- **Campaign 44, the hand's contact and its size:** a meeting along a hop's line takes the hop's own leak whatever the
  partner holds (point 20), and with the partner on its line it is the hop (point 21), so the contact the hand needs is
  a meeting whose angle is the hop's; its size `h*` is not given here.
- **Campaign 139's next order (`5.281`, pull `-1.27`, at a rate of a third):** the lone thing's take over the beat is
  at most `G(k) / 3` (point 24); the next order's coefficient for the kept group needs the beat defined under "What
  would settle `H_pump`".
- **HAND-5's read:** `H_mass` stays HAND-5's; nothing in part 7 touches the mass.

What part 8 gives, one sentence each, ruling nothing:
- **The contact rate the survey asks for:** along each axis the kept group's colour part is `1 - 3 G` at leading
  order, so its rate over the hop's turn is `3` against the lone thing's `2/3`; neither is the survey's `1/3` or
  `1/sqrt 3`, which are rates of a take chance, `(1 - part) / 2`: the kept group's is `3/2`, the lone thing's at most
  `1/3`.
- **Campaign 44:** a closed group's beat is a turn by its summed angle in each branch; the hand's contact, as a meeting
  with kept partners, gives a loss of `3 G` at leading order and its full return at a whole turn.
- **Campaign 139:** the record reads `5.281` at a contact rate of a third; the lone thing's take is the one bounded by
  `G / 3`, and the kept group's is not of that form.

What part 9 gives, one sentence each, ruling nothing:
- **The hand:** the contact that turns the walk here is a meeting with a partner held on the hop's line, which is the
  hop itself (`meeting_on_line_is_hop`), local to the thing and its partner, and in each branch it gives the drive at
  `m = +1` or `-1` only; the drive at a setting other than `±1`, which `ForcedThree` names as the hand, is not given by
  a kept group.
- **What stays owed:** the size, `0.0205` per unit of coupling, is HAND-5's read and campaign 44's.
- **`H_pump`:** for a closed group it is replaced by `H_line`, each kept partner on its line; under `H_line` nothing
  leaks and no pump is asked for.

## A run

HAND-5 (campaign 44; stake `conformance/unify/HAND5_STAKE.md` on branch `hand1/drive-amend2`) reads a thing kept at
the forced strength of the contact: the hypothesis `hkept` of point 8, at that strength. Its read is in progress. The theorems here take `hkept` as a hypothesis; HAND-5's
carrier is what constructs a thing that meets it.

Tier LADDER's MEET (frozen, unbuilt) is the instrument for points 14 to 16 on the kernel: the meeting's step with the
partner kept (`kept = 1`) or let go (`kept = 0`), bit for bit with `Meeting.lean`'s step. Its reads take the pump as
the host's field; they test the take and the kept partner's return, not the pump's strength. Its line is `z`; the
meetings along `x` and `y` of point 19 are the same step in a relabelled frame, so the tier's step serves all three
lines by relabelling the fifteen numbers.

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, and checked with `lake env lean`. None is
committed.

| plant | statement | errors |
|---|---|---|
| 1 | two thirds make the whole: the group of two members at `2 pi / 3` is kept | 1 (`unsolved goals`: `4 pi / 3 = 2 pi` refused) |
| 2 | `cellWidth (log 16) = 4 sqrt (log 3)` | 1 (`unsolved goals`) |
| 3 | for a kept state, every wave of the bare walk is faster than one | 1 (`linarith failed`) |
| 4 | a hop then the read is the pump's form: the hop carrying, the contact along `n`, chance the leak | 1 (`unsolved goals`) |
| 5 | the beat's leaks add to `G(k) / 2` | 1 (`unsolved goals`) |
| 6 | the pair's whole grows by one in a meeting | 1 (`ring failed`) |
| 7 | the thing's taken part goes to the partner's along-line part | 1 (`ring failed`) |
| 8 | a meeting is the pump at chance one half | 1 (`unsolved goals`) |
| 9 | with the partner kept, two quarter turns bring the thing back along colour's axis | 1 (`unsolved goals`) |
| 10 | with each partner let go, four quarter turns bring the thing back whole | 1 (`unsolved goals`) |
| 11 | a meeting along `e_a` keeps only `c` of the thing along `n` | 1 (`unsolved goals`) |
| 12 | the lone thing's take over the beat is at most `G(k) / 6` | 1 (`linarith failed`) |
| 13 | along an axis the kept group's leading rate is a third: `abs((1 - part) - G / 3) <= 49 kappa^4` | 2 (`linarith failed`, `unsolved goals`) |
| 14 | at `kappa = pi/3` the kept group holds a third along colour's axis | 1 (`unsolved goals`) |
| 15 | the branch weights add to two | 1 (`unsolved goals`) |
| 16 | at `kappa = 1/6` the lone thing loses more than the kept group | 1 (`linarith failed`) |
| 17 | along an axis the kept beat is the drive at three | 1 (`unsolved goals`) |
| 18 | with partner `a` across its line the kept beat keeps the length | 1 (`unsolved goals`) |
| 19 | on the line the thing holds a third of its length after a beat | 1 (`unsolved goals`) |
| 20 | a branch's whole-hop setting is three | 1 (`unsolved goals`) |
| 21 | partners across their lines: the leading term is the lone thing's `1 - (2/3) G` | 3 (`linarith failed` twice, `unsolved goals`) |
| 22 | the bare beat's leading colour return is `1 - 12 abs(k)^2` | 3 (`linarith failed` twice, `unsolved goals`) |
| 23 | the cross term's coefficient in the branch mean is `6` | 1 (`unsolved goals`) |

## Prior art

That a group's phase is the sum of its members' phases, and that a closed set of three phases at a third each sums to
a whole, is the arithmetic of the three-phase line and of the cube roots of unity; the colour singlet as the balanced
set is the Standard Model's. `PRIOR_ART.md` is searched for the group form before any page calls it new.
