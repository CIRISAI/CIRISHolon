/-
CIRISHolon.EndToEnd: the derivations tied into one chain.

THE MODEL. The walk of `StraightLine`: space is cells (counted in half-cells), time is frames,
a frame is five sub-steps on the axes `a b c b a`, and a beat is three frames with the axes
turned one place. A read is `Read.read n e v = e v + (1 - e) (n . v) n`, done at one site.

THE KEYSTONE (`keystone`). The third is one over the order of the axis turn. Step 2 turns the three
axes one place a frame and comes back after three. That one turn of order three gives the third in
four places, each proved here from the file that states it, and the later links cite `keystone`:

  * in time: a frame is a third of a beat (`frame_third_of_beat`), and the three colours, the
    orbit of a wave under the turn, read together after one frame hold a third of the beat
    (`orbitShare_five`); so one frame writes a third and the beat writes the whole
    (`write_rule`, `beat_writes_whole`);
  * in space: the unit vector the turn leaves fixed has every square a third
    (`turn_fixed_unit_third`), and it is the colour axis, up to sign (`turn_fixed_unit_is_colour`);
    so `ReadLeak.leak`'s `1 - 1/3` is one minus the colour axis's square (`leak_is_colour_third`);
  * on the copies: the read on three copies is three times the read about that same axis
    (`copies_read_on_colour_axis`); one copy holds a third of the rate
    (`ThirdShare.copy_holds_third`), and its weight in each class vector is the colour axis's
    square (`copy_weight_is_colour_square`);
  * on the ladder: a frame spans three cells (`ForcedThree.frame_spans_three_cells`), so one scale
    is three of the one below, and the beat's three frames are that same three
    (`beat_three_is_ladder_three`);
  * on the carrier: the beat's whole turn (`Phi_sigma`) and the carrier's mass
    (`CompoundKeep.Kb_turn`) are the same on the turned axes.

The third in time and the third in space are different objects: one is a share of a turn summed
over an orbit, the other a squared component of a fixed vector. What is one is their source, the
order-three turn, and `keystone` states them with the denominator written as that order,
`Fintype.card (Fin 3)`.

THE CHAIN, in order.

  1. ground       `link_ground`: the twelve steps (`straight_line`), the read moves nothing, the
                  sixteen, rank one (`Tower.tower`).
  2. the beat     `frame_third_of_beat`, `write_rule`, `one_frame_writes_a_third`,
                  `beat_writes_whole`, `write_rule_at_corners`.
  3. space        `turn_fixed_unit_third`, `turn_fixed_unit_is_colour`, `colour_third_from_turn`,
                  `leak_is_colour_third`, `kept_is_colour_third`, `copies_read_on_colour_axis`,
                  `copy_weight_is_colour_square`, `keystone`.
  4. the whole    one predicate, `ForceWhole.MakesWhole`: `whole_colours`, `whole_written`,
                  `whole_colour_axis`, `whole_class_vector`, `whole_sixteen_light`.
  5. the ladder   `ladder_ratio`, `tierBeat_eq`, `beat_three_is_ladder_three`, `whole_below`,
                  `whole_first_at`, `own_frames_three`, `ladder_flat` (the beat's ladder: three own
                  frames at every tier); `tilt_write_frame` (the tilt's ladder: with the holder's span,
                  the bit whole at frame 9 at every scale it spans, the same for every tilt tier);
                  `colour_off_z`, `ladder_whole_on_colour`, `tierBeat_is_beatEnd`,
                  `write_thirds_are_step_three`, `frame_nine_and_shift`.
  6. the carrier  `link_carrier`: one cell a frame, never faster than light, and a state the read
                  keeps walks the bare walk. `Phi_eq_G`, `massive_iff_turns`: the carrier's mass
                  (`CompoundKeep.Kb`) is not zero exactly where the beat turns, so every massive
                  carrier writes in thirds (`massive_writes_thirds`), light is the origin
                  (`light_massless`), every other corner is massive (`corners_massive`), and the
                  hop's keep is the colour axis's (`hop_factor_is_keep`); `link_carrier_mass`.
  7. matter       `charge_is_written`, `link_matter`.
  8. couplings    `colour_coupling_third`, `force_coupling`, `light_coupling`, `dark_is_light_inverse`,
                  `link_whole_counts`.
  9. the drive    `link_drive`.
  9b. the write   `link_write_where`: the record kept whole after a change of the read's axis is the
                  record written at that change; records written before it fade
                  (`WriteWhere.record_at_the_change`).
  9c. the place   `link_place_move`: a move of the read's place by one class is a change with
                  `c = 0`; the class vectors are orthogonal, and the size has no term from the
                  older record (`PlaceMove.place_move_is_c_zero`); the read on the copies, `Locks.rate`,
                  commutes with their turn (`OwedPay.rate_commutes`), so its axis is a class vector and every
                  change of the axis has `c = 0` or `c = 1`: no drift (`OwedPay.ripples_angle`).
 10. the end      `end_to_end_forced` (no argument), `end_to_end_ruled (r : Ruled)` (the ruled
                  principles only), and `end_to_end (r) (o) (m)` (with the debts and the measured
                  number).

THE FAIR TABLE, one line a row (`STEELMAN.md`).

  row                       | carried here by                                | open: field (campaign)
  --------------------------|------------------------------------------------|-----------------------------
  one top speed             | `link_ground` (Step1), `link_carrier`,         | the electron's term (44, not
                            | `link_carrier_mass`, `light_massless`          | yet bound); 0.0205 (44, 133)
  three directions alike    | `link_ground` (Step2), `keystone`               | none
  gauge group               | none in Lean: GROUP-1's search, 4 of 132       | none
  one generation's          | `link_matter` (`Forced.reading_forced_sm`,     | none
    hypercharges            | the sixteen)                                   |
  charge in thirds          | `write_rule`, `write_rule_at_corners`,         | none
                            | `whole_colours`, `charge_is_written`           |
  antiparticles             | `link_matter` (Step4, `Locks.antiparticle_frame`) | none
  three families            | `link_matter` (`ForcedThree` classes and       | light masses (131)
                            | copies, `Locks.rate_rank_one`)                 |
  gauge couplings           | `force_coupling`, `light_coupling`,            | `Ruled` (holonomics);
                            | `link_whole_counts` (3/8, 2/3)                 | carry to the meeting scale (136)
  top and bottom masses     | none in Lean: from the tau on the record       | none
  other masses, mixing,     | none in Lean                                   | 88, 131, 135
    Higgs                   |                                                |
  strong CP                 | `link_matter` (`StrongCP.two_sectors`)         | the mixing's phase (135)
  neutrino masses exist     | none in Lean: the seesaw on the record         | none
  neutrino mass values      | `neutrino_gaps` (`Measured.m1`)                | the pattern choice (118, not
                            |                                                | yet bound); `Measured.m1`
  matter over antimatter    | `link_ground` (Step5)                          | size: first frame (117), 136
  dark energy               | `link_ground` (Step11), `cell_from_one_word`   | none
  dark matter               | `dark_is_light_inverse`, `link_whole_counts`   | next order (139, 44)
                            | (`Locks.sixteen_balanced`, `WordCost`)         |
  proton stability          | none in Lean: the wall on the record           | none
  early universe            | `ladder_whole_on_colour`, `ripples_tilt`,      | `Measured.lnK1`; the frame
                            | `frame_nine_and_shift`, `link_write_where`     | at which the read's place
                            | (`WriteWhere.record_at_the_change`),           | moves (117, 131)
                            | `link_place_move`                              |
                            | (`PlaceMove.place_move_is_c_zero`,             |
                            | `OwedPay.ripples_angle`)                       |

DISCHARGED HERE (a hypothesis of an existing file proved from an earlier link):

  * `RipplesGroup.group_gives_whole`'s `hn : dot n n = 1` and `hoff : ¬ (n 0 = 0 ∧ n 1 = 0)`, at the
    colour axis, by `keystone` (its fixed unit axis) and `colour_off_z` (from `keystone`), link 3
    into link 5. These two are the keystone's discharges.
  * `StraightLine.step3_thirds`'s `Phi k ≠ 0`, at every corner but the origin, by
    `Forced.corner_turns` (link 2).
  * `Forced.squared_charge_group_read`'s `Phi k ≠ 0` likewise (`whole_sixteen_light_at_corners`).
  * `StraightLine.step3_thirds`'s `Phi k ≠ 0` for every carrier with mass, by `massive_iff_turns`
    (link 6 into link 2).
  * `RipplesSize.bit_shift_at_cell`'s and `RipplesWrite.shift_at_nine`'s `ha : a^2 = 16 ln 2 / 9`,
    by `cell_from_one_word` (`frame_nine_and_shift`).
  * `ForceWholeJoin.chain_first_order`'s `hfill` and `ForceWhole.light_whole`'s `hone`: carried by
    `Ruled`, holonomics, ruled 2026-12-13.
  * `RipplesWrite.held_iff`'s `hdiam`: carried by `Ruled.holder_span`, the write rule, ruled
    2026-12-14.

OPEN, carried as fields: `Measured.lnK1`, `Measured.m1`. Not yet bound, named in `Owed`'s docstring: the electron's
term (44: no Lean object for the price `X_F` or the electron's state on the carrier) and the neutrino pattern choice
(118: no Lean neutrino state).
The ruled principles the chain uses are `Ruled` (holonomics, 2026-12-13; the write rule's holder,
2026-12-14); they are neither owed nor measured.
-/
import Mathlib.Tactic
import CIRISHolon.Tower
import CIRISHolon.ForcedThree
import CIRISHolon.ReadLeak
import CIRISHolon.ThirdShare
import CIRISHolon.Whole
import CIRISHolon.ClosedGroup
import CIRISHolon.RipplesTilt
import CIRISHolon.RipplesGroup
import CIRISHolon.ForceWhole
import CIRISHolon.ForceWholeJoin
import CIRISHolon.StrongCP
import CIRISHolon.WordCost
import CIRISHolon.DriveProgram
import CIRISHolon.CompoundKeep
import CIRISHolon.RipplesWrite
import CIRISHolon.WriteWhere
import CIRISHolon.PlaceMove
import CIRISHolon.OwedPay

namespace CIRISHolon.EndToEnd

open CIRISHolon CIRISHolon.StraightLine
open scoped ComplexOrder

noncomputable section

/-! ## The three structures

`Ruled` is the principle the research lead ruled (holonomics, 2026-12-13), as the chain uses it.
`Owed` binds each owed statement the chain uses to Lean's objects; the two it names have no object yet and are
listed in its docstring. `Measured` is one field for each measured number a statement uses, with its source. -/

/-- The principles the research lead has ruled, as the chain uses them, each with its date and file.
    * Holonomics, ruled 2026-12-13 (`conformance/unify/FORCE_WHOLE.md`): a record is written whole into its
      cell, at every scale. Used twice, on the sixteen (`act_fills`, `light_whole`). Its reading on the tilt's
      ladder (ruled 2026-12-14, `RipplesTilt.lean`) is the definition `RipplesTilt.wholeOnLadder` and needs no field.
    * The write rule, ruled derived 2026-12-14 (`RipplesWrite.lean`, `conformance/omega/RIPPLES_WRITE_NOTE.md`):
      its one statement that is not proved from step 3 and the ladder is H0, the first frame's holder spans four
      cells (`holder_span`, `RipplesWrite.held_iff`'s `hdiam`). -/
structure Ruled where
  /-- The angle of the force's act on colour's axis, per unit of charge. -/
  actAngle : ℝ
  /-- The force's act writes the step whole: eight words of charge `1/2`, each taken with the
      first-order chance, fill the step's `log 16` (`ForceWholeJoin.capacity_fill`'s `hfill`). -/
  act_fills : (8 * (ForceWhole.coupling ClosedGroup.colour 0 actAngle / 4)) * Real.log 16
    = Real.log 16
  /-- Light's coupling squared on the sixteen. -/
  lightCoupling : ℚ
  /-- Light's act on the complete sixteen takes one whole (`ForceWhole.light_whole`'s `hone`). -/
  light_whole : Whole.sumOver (fun q _ => lightCoupling * (q * q)) = 1
  /-- The cells across the first frame's holder. -/
  holderAcross : ℕ
  /-- The write rule, 2026-12-14: H0, the first frame's holder is the horizon of radius two cells. -/
  holder_span : holderAcross = 2 * 2

/-- The owed statements the chain uses, each bound to the objects Lean holds. Two debts the chain names have no Lean
    object to bind to yet, and so carry no field here, since a field over free objects is inhabited with no physics:
    * Campaign 44 (HAND-5), the electron's term: the contact whose kick is proportional to the mode, of size
      `X_F = 0.0205139` per unit of coupling, that gives the electron and light one speed. Not yet bound: Lean has no
      definition of the price `X_F` (the beat's one-loop slowing) nor of the electron's state on the carrier
      (`CompoundKeep.Kb` at the electron's mode and the hand's strength). A state-level field (`ClosedGroup`'s `hkept`
      for one state) is met by the zero state and by every uniform state along the axis, under every spin rule, so it
      does not carry the debt; the kept-state implication is stated for every state in `link_carrier`.
    * Campaign 118, which neutrino pattern takes which mass: the rule's `v = -1, 0, 1/sqrt 3`. Not yet bound: Lean has
      no neutrino state to identify with a row of the rule (`NuOrbits` holds the rows, not the neutrinos). The masses
      the record states are the rule times the lightest, measured through the dark energy (`Measured.m1`), and are
      stated in `neutrino_gaps`. -/
structure Owed : Type

/-- The measured numbers the chain uses. -/
structure Measured where
  /-- `ln K1`, the count of scales from the first frame's cell to the pivot of the ripples
      (`conformance/omega/FIRST_RIPPLES_NOTE.md`: `62.411`, from the pivot `0.05` per Mpc). -/
  lnK1 : ℝ
  lnK1_window : 62.40 ≤ lnK1 ∧ lnK1 ≤ 62.42
  /-- The lightest neutrino, the dark-energy scale `rho_Lambda^(1/4) = 2.2404` meV
      (`conformance/unify/TABLE_ROWS1_NOTE.md` line 9; `NU_GAPS1_STAKE.md`, R2), from the measured dark energy. -/
  m1 : ℝ
  m1_pos : 0 < m1

/-! ## 1. Ground: the walk and the read -/

/-- **Link 1.** The twelve steps, the read's reach zero, the sixteen, and rank one. -/
theorem link_ground :
    (Step1 ∧ Step2 ∧ Step3 ∧ Step4 ∧ Step5 ∧ Step6 ∧ Step7 ∧ Step8 ∧ Step9 ∧ Step10 ∧
      Step11 ∧ Step12 ∧ Step12Least) ∧
    (∀ (n : Read.Vec) (e : ℝ), Reach (siteRead n e) (fun _ => 0)) ∧
    Fintype.card {w : Word // Allowed w} = 16 ∧
    Locks.J * Locks.J = (3 : ℚ) • Locks.J :=
  ⟨straight_line, Tower.read_moves_nothing, Tower.tower.2.2.2.2.1,
    Tower.tower.2.2.2.2.2.2.2.1⟩

/-! ## 2. The third in the beat, and the write rule -/

/-- **A frame is a third of a beat** (step 2: five sub-steps of fifteen). -/
theorem frame_third_of_beat : ((frame 0).length : ℚ) / (beat.length : ℚ) = 1 / 3 := by
  rw [step2_three_frames_one_beat.2.1 0, step2_three_frames_one_beat.1]
  norm_num

/-- What a closed group of three colours has written after `t` frames: its read together at
    place `5 t`. -/
def written (k : Axis → ℝ) (t : ℕ) : ℝ := orbitShare k (5 * t)

/-- **The write rule** (step 3). After `0, 1, 2, 3` frames the group has written `0, 1/3, 2/3, 1`
    of the beat. -/
theorem write_rule (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    written k 0 = 0 ∧ written k 1 = 1 / 3 ∧ written k 2 = 2 / 3 ∧ written k 3 = 1 := by
  obtain ⟨h0, h5, h10, h15, _⟩ := step3_thirds k hk
  exact ⟨h0, h5, h10, h15⟩

/-- **One frame writes a third.** Each of the beat's three frames adds `1/3`. -/
theorem one_frame_writes_a_third (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    ∀ t : ℕ, t < 3 → written k (t + 1) - written k t = 1 / 3 := by
  obtain ⟨h0, h1, h2, h3⟩ := write_rule k hk
  intro t ht
  interval_cases t <;> norm_num [h0, h1, h2, h3]

/-- **The write rule at the corners.** At every corner of the zone but the origin the write rule
    holds: `Phi k ≠ 0` there is `Forced.corner_turns`. -/
theorem write_rule_at_corners (n : Axis → Bool) (hn : n ≠ fun _ => false) :
    written (Forced.corner n) 0 = 0 ∧ written (Forced.corner n) 1 = 1 / 3 ∧
      written (Forced.corner n) 2 = 2 / 3 ∧ written (Forced.corner n) 3 = 1 :=
  write_rule _ (Forced.corner_turns n (Forced.pis_ne_zero_of_ne n hn))

/-! ## 3. The third in space: the axis the turn leaves fixed -/

/-- A vector the axis turn leaves fixed is the same on every axis. -/
theorem turn_fixed_const (v : Read.Vec) (hfix : ∀ a, v (a + 1) = v a) (a : Fin 3) :
    v a = v 0 := by
  have h1 : v 1 = v 0 := hfix 0
  have h2 : v 2 = v 0 := by
    have := hfix 1
    rw [show (1 : Fin 3) + 1 = 2 from rfl] at this
    rw [this, h1]
  fin_cases a
  · rfl
  · exact h1
  · exact h2

/-- **The fixed unit vector has a third on each axis.** A unit vector the axis turn of step 2
    leaves fixed has every squared component `1/3`. -/
theorem turn_fixed_unit_third (v : Read.Vec) (hfix : ∀ a, v (a + 1) = v a)
    (hu : Read.dot v v = 1) (a : Fin 3) : v a ^ 2 = 1 / 3 := by
  have h1 := turn_fixed_const v hfix 1
  have h2 := turn_fixed_const v hfix 2
  simp only [Read.dot, h1, h2] at hu
  rw [turn_fixed_const v hfix a]
  nlinarith

/-- The colour axis is left fixed by the axis turn. -/
theorem colour_turn_fixed (a : Fin 3) : ClosedGroup.colour (a + 1) = ClosedGroup.colour a := rfl

/-- The colour axis of `ClosedGroup` and the even axis of `Locks` are the same vector. -/
theorem colour_is_even_axis : ClosedGroup.colour = Locks.evenAxis := rfl

/-- **The colour axis is forced by the turn.** The unit vectors the axis turn leaves fixed are the
    colour axis and its negative, and no others. -/
theorem turn_fixed_unit_is_colour (v : Read.Vec) (hfix : ∀ a, v (a + 1) = v a)
    (hu : Read.dot v v = 1) : v = ClosedGroup.colour ∨ v = -ClosedGroup.colour := by
  have hsq : v 0 ^ 2 = ClosedGroup.colour 0 ^ 2 := by
    rw [turn_fixed_unit_third v hfix hu 0, ClosedGroup.colour_sq]
  rcases sq_eq_sq_iff_eq_or_eq_neg.mp hsq with h | h
  · left
    funext a
    rw [turn_fixed_const v hfix a, h]
    rfl
  · right
    funext a
    rw [turn_fixed_const v hfix a, h]
    rfl

/-- The colour turn has order three. -/
theorem sigma_order_three (k : Axis → ℝ) : sigma (sigma (sigma k)) = k := by
  funext a
  fin_cases a <;> rfl

/-- The colour turn leaves the colour axis fixed. -/
theorem colour_sigma_fixed : sigma ClosedGroup.colour = ClosedGroup.colour := by
  funext a
  fin_cases a <;> rfl

/-- The ladder's ratio: the cells a frame spans (`ForcedThree.frame_spans_three_cells`, in
    half-cells, so halved). -/
def ladderRatio : ℕ := ((frame 0).map SubStep.size).sum / 2

theorem ladder_ratio : ladderRatio = 3 := by
  unfold ladderRatio
  rw [ForcedThree.frame_spans_three_cells 0]

/-- A tier-`j` frame, counted in frames: the ratio to the power `j`. -/
def tierFrame (j : ℕ) : ℕ := ladderRatio ^ j

/-- A tier-`j` beat: the beat's frames (step 2) of tier-`j` frames. -/
def tierBeat (j : ℕ) : ℕ := (beat.length / (frame 0).length) * tierFrame j

/-- **The beat's three is the ladder's three.** -/
theorem beat_three_is_ladder_three : beat.length / (frame 0).length = ladderRatio := by
  rw [ladder_ratio, step2_three_frames_one_beat.1, step2_three_frames_one_beat.2.1 0]

/-- **The keystone: the order-three turn of the axes** (step 2). The turn comes back after three, and the third
    is one over that order, `Fintype.card (Fin 3)`:
    * the turn has order three on every wave;
    * a unit vector the turn leaves fixed has every square a third, and it is the colour axis or its negative;
    * the colour axis is fixed by the turn and has length one;
    * in time: a frame is a third of a beat, and the colours, the turn's orbit of a wave, read after one frame
      hold a third of it;
    * on the copies: one copy holds a third of the read's rate;
    * on the ladder: the beat's three frames are the frame's three cells, the ladder's ratio;
    * the beat's whole turn and the carrier's mass (`CompoundKeep.Kb_turn`) are the same on the turned axes.
    The third in time and the third in space are two objects, a share of a turn summed over the turn's orbit and a
    squared component of the turn's fixed vector, with this one root. -/
theorem keystone :
    (∀ k : Axis → ℝ, sigma (sigma (sigma k)) = k) ∧
    (∀ v : Read.Vec, (∀ a, v (a + 1) = v a) → Read.dot v v = 1 →
      (∀ a, v a ^ 2 = 1 / Fintype.card (Fin 3)) ∧ (v = ClosedGroup.colour ∨ v = -ClosedGroup.colour)) ∧
    ((∀ a, ClosedGroup.colour (a + 1) = ClosedGroup.colour a) ∧
      Read.dot ClosedGroup.colour ClosedGroup.colour = 1) ∧
    ((frame 0).length : ℚ) / (beat.length : ℚ) = 1 / Fintype.card (Fin 3) ∧
    (∀ k : Axis → ℝ, Phi k ≠ 0 → orbitShare k 5 = 1 / Fintype.card (Fin 3)) ∧
    (∀ (Γ : ℂ) (l : ℕ) (a : Fin 3), Locks.rate Γ l a a = Γ / Fintype.card (Fin 3)) ∧
    (beat.length / (frame 0).length = ladderRatio ∧ ladderRatio = Fintype.card (Fin 3)) ∧
    (∀ k : Axis → ℝ, Phi (sigma k) = Phi k) ∧
    (∀ (lam : ℝ) (k : Fin 3 → ℝ),
      CompoundKeep.Kb lam (CompoundKeep.turnK k) = CompoundKeep.Kb lam k) := by
  simp only [Fintype.card_fin]
  refine ⟨sigma_order_three,
    fun v hfix hu => ⟨turn_fixed_unit_third v hfix hu, turn_fixed_unit_is_colour v hfix hu⟩,
    ⟨colour_turn_fixed, ClosedGroup.colour_unit⟩, ?_, fun k hk => orbitShare_five k hk, fun Γ l a => ?_,
    ⟨beat_three_is_ladder_three, ladder_ratio⟩, Phi_sigma, CompoundKeep.Kb_turn⟩
  · rw [frame_third_of_beat]; norm_num
  · rw [ThirdShare.copy_holds_third]; norm_num

/-- The colour axis's third, from the keystone. -/
theorem colour_third_from_turn (a : Fin 3) : ClosedGroup.colour a ^ 2 = 1 / 3 := by
  have h := (keystone.2.1 _ keystone.2.2.1.1 keystone.2.2.1.2).1 a
  simpa using h

/-- **The leak's third is the colour axis's.** `ReadLeak.leak`'s `1 - 1/3` is one minus the
    squared component of the axis the turn leaves fixed. -/
theorem leak_is_colour_third (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) :
    ReadLeak.leak k t
      = (1 - ClosedGroup.colour t.1 ^ 2) * Real.sin ((t.2 : ℝ) * k t.1 / 2) ^ 2 := by
  rw [colour_third_from_turn]
  rfl

/-- **What a hop keeps on the colour axis** (`ReadLeak.hop_keep` at `s` the colour axis's
    component): one less the leak. -/
theorem kept_is_colour_third (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) :
    Real.cos ((t.2 : ℝ) * k t.1 / 2) ^ 2
        + ClosedGroup.colour t.1 ^ 2 * Real.sin ((t.2 : ℝ) * k t.1 / 2) ^ 2
      = 1 - ReadLeak.leak k t := by
  rw [ReadLeak.hop_keep, leak_is_colour_third]

/-- **The copies' read is the read about the colour axis.** The all-ones matrix on three copies
    is three times the width-zero read about the same axis (`Locks.J_is_read`). -/
theorem copies_read_on_colour_axis (v : Fin 3 → ℚ) (i : Fin 3) :
    ((Locks.J.mulVec v i : ℚ) : ℝ) = 3 * Read.read ClosedGroup.colour 0 (fun j => (v j : ℝ)) i := by
  rw [colour_is_even_axis]
  exact Locks.J_is_read v i

/-- **A copy's weight is the colour axis's square.** In every class vector each copy has weight
    `1/3` (`ThirdShare.class_weight_third`), the square of the colour axis's component. -/
theorem copy_weight_is_colour_square (l : ℕ) (a : Fin 3) :
    Complex.normSq (Locks.omega ^ (l * a.val) / ((Real.sqrt 3 : ℝ) : ℂ))
      = ClosedGroup.colour a ^ 2 := by
  rw [ThirdShare.class_weight_third, colour_third_from_turn]

/-! ## 4. The whole: one predicate, `ForceWhole.MakesWhole` -/

/-- **The colours make a whole** (step 3). -/
theorem whole_colours (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    ForceWhole.MakesWhole ![share k 5, share (sigma k) 5, share (sigma (sigma k)) 5] := by
  unfold ForceWhole.MakesWhole
  rw [Fin.sum_univ_three]
  exact colours_make_a_whole k hk

/-- **The beat's three frames make a whole** (the write rule). -/
theorem whole_written (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    ForceWhole.MakesWhole (fun t : Fin 3 => written k (t.val + 1) - written k t.val) := by
  obtain ⟨h0, h1, h2, h3⟩ := write_rule k hk
  unfold ForceWhole.MakesWhole
  rw [Fin.sum_univ_three]
  simp only [Fin.val_zero, Fin.val_one, Fin.val_two]
  norm_num [h0, h1, h2, h3]

/-- **The beat writes the whole.** -/
theorem beat_writes_whole (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    (∀ t : ℕ, t < 3 → written k (t + 1) - written k t = 1 / 3) ∧
      ForceWhole.MakesWhole (fun t : Fin 3 => written k (t.val + 1) - written k t.val) :=
  ⟨one_frame_writes_a_third k hk, whole_written k hk⟩

/-- **The colour axis's squares make a whole.** -/
theorem whole_colour_axis : ForceWhole.MakesWhole (fun a : Fin 3 => ClosedGroup.colour a ^ 2) := by
  unfold ForceWhole.MakesWhole
  rw [Fin.sum_univ_three, colour_third_from_turn, colour_third_from_turn, colour_third_from_turn]
  norm_num

/-- **Each class vector's weights make a whole** (`ThirdShare.class_weight_third`). -/
theorem whole_class_vector (l : ℕ) :
    ForceWhole.MakesWhole
      (fun a : Fin 3 => Complex.normSq (Locks.omega ^ (l * a.val) / ((Real.sqrt 3 : ℝ) : ℂ))) := by
  unfold ForceWhole.MakesWhole
  rw [Fin.sum_univ_three, ThirdShare.class_weight_third, ThirdShare.class_weight_third,
    ThirdShare.class_weight_third]
  norm_num

/-- **The sixteen make a whole of light, with the charge read off the beat.** A word's charge is
    its baryon bit plus what its read place has written less one (`charge_is_read_place`); at
    light's coupling `3/16` the sixteen's squared charges make one whole. -/
theorem whole_sixteen_light (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    ForceWhole.MakesWhole (fun w : {w : Word // Allowed w} =>
      (3 / 16 : ℝ) * ((w.1.2.2.2.1.toNat : ℝ) + written k (stepCount w.1) - 1) ^ 2) := by
  unfold ForceWhole.MakesWhole written
  have h := Forced.squared_charge_group_read k hk
  rw [← Finset.sum_subtype (Finset.univ.filter (fun w : Word => Allowed w))
    (fun w => by simp) (fun w : Word =>
      (3 / 16 : ℝ) * ((w.2.2.2.1.toNat : ℝ) + orbitShare k (5 * stepCount w) - 1) ^ 2)]
  have e : ∀ w : Word,
      (3 / 16 : ℝ) * ((w.2.2.2.1.toNat : ℝ) + orbitShare k (5 * stepCount w) - 1) ^ 2
        = (1 / 192) * (6 * ((w.2.2.2.1.toNat : ℝ) + orbitShare k (5 * stepCount w) - 1)) ^ 2 :=
    fun w => by ring
  simp_rw [e]
  rw [← Finset.mul_sum, h]
  norm_num

/-- The same at every corner of the zone but the origin. -/
theorem whole_sixteen_light_at_corners (n : Axis → Bool) (hn : n ≠ fun _ => false) :
    ForceWhole.MakesWhole (fun w : {w : Word // Allowed w} =>
      (3 / 16 : ℝ) * ((w.1.2.2.2.1.toNat : ℝ) + written (Forced.corner n) (stepCount w.1) - 1) ^ 2) :=
  whole_sixteen_light _ (Forced.corner_turns n (Forced.pis_ne_zero_of_ne n hn))

/-! ## 5. The ladder -/

/-- **A tier-`j` beat is `3^(j+1)` frames.** -/
theorem tierBeat_eq (j : ℕ) : tierBeat j = 3 ^ (j + 1) := by
  unfold tierBeat tierFrame
  rw [beat_three_is_ladder_three, ladder_ratio]
  ring

/-- The bit is whole at tier `j` at frame `n` when tier `j` has run a whole number of beats. -/
def WholeAt (j n : ℕ) : Prop := tierBeat j ∣ n

/-- **Whole at every scale `0..m` at frame `3^(m+1)`**: the tiers run on the same frames at once,
    and a tier-`m` beat holds whole beats of every tier below. -/
theorem whole_below (m : ℕ) : ∀ j ≤ m, WholeAt j (3 ^ (m + 1)) := by
  intro j hj
  unfold WholeAt
  rw [tierBeat_eq]
  exact pow_dvd_pow 3 (by omega)

/-- **And not before.** No frame between `1` and `3^(m+1) - 1` has tier `m` whole. -/
theorem whole_first_at (m n : ℕ) (hn : 0 < n) (h : WholeAt m n) : 3 ^ (m + 1) ≤ n := by
  unfold WholeAt at h
  rw [tierBeat_eq] at h
  exact Nat.le_of_dvd hn h

/-- **Three of its own frames at every tier.** -/
theorem own_frames_three (j : ℕ) : tierBeat j / tierFrame j = 3 := by
  unfold tierBeat
  rw [beat_three_is_ladder_three, ladder_ratio]
  have : 0 < tierFrame j := by unfold tierFrame; rw [ladder_ratio]; positivity
  exact Nat.mul_div_cancel 3 this

/-- What tier `j` has written after `n` frames: the write rule at its own frames. -/
def tierWritten (j : ℕ) (k : Axis → ℝ) (n : ℕ) : ℝ := written k (n / tierFrame j)

/-- **The ladder is flat.** At every tier the write rule is the same: a third at one of its own
    frames, the whole at its beat. -/
theorem ladder_flat (k : Axis → ℝ) (hk : Phi k ≠ 0) (j : ℕ) :
    tierWritten j k (tierFrame j) = 1 / 3 ∧ tierWritten j k (tierBeat j) = 1 := by
  have hpos : 0 < tierFrame j := by unfold tierFrame; rw [ladder_ratio]; positivity
  obtain ⟨_, h1, _, h3⟩ := write_rule k hk
  refine ⟨?_, ?_⟩
  · unfold tierWritten; rw [Nat.div_self hpos]; exact h1
  · unfold tierWritten; rw [own_frames_three]; exact h3

/-- **Two ladders, one rule.** The beat's ladder (`tierBeat`) is the one above: a tier-`j` beat is `3^(j+1)` frames,
    and three of its own frames at every tier. The tilt's ladder is `RipplesTilt`'s: a tier-`j` outcome is written at
    the `j` nested scales of its block. A bit written whole into a holder `d` cells across is whole at every scale
    the holder spans at the frame `tierBeat 1 = 9` and at no earlier frame, given the holder's span `hd : d = 2 * 2`
    (H0, the write rule's, `RipplesWrite.held_iff`); that frame does not depend on the tilt tier
    (`RipplesWrite.write_frame_flat`). So every tilt tier gets the same shift and the tilt's ladder is flat. -/
theorem tilt_write_frame (d : ℕ) (hd : d = 2 * 2) :
    (∀ s, 3 ^ s ≤ d → WholeAt s (tierBeat 1)) ∧
    (∀ n, 0 < n → (∀ s, 3 ^ s ≤ d → WholeAt s n) → tierBeat 1 ≤ n) ∧
    tierBeat 1 = 9 ∧
    (∀ j k : ℕ, RipplesWrite.writeFrame j = RipplesWrite.writeFrame k ∧
      RipplesWrite.writeFrame j = tierBeat 1) := by
  refine ⟨fun s hs => ?_, fun n hn h => ?_, by rw [tierBeat_eq]; norm_num, fun j k => ⟨(RipplesWrite.write_frame_flat j k).1, ?_⟩⟩
  · rw [tierBeat_eq]
    exact whole_below 1 s ((RipplesWrite.held_iff d hd s).mp hs)
  · rw [tierBeat_eq]
    exact whole_first_at 1 n hn (h 1 ((RipplesWrite.held_iff d hd 1).mpr le_rfl))
  · rw [(RipplesWrite.write_frame_flat j k).2, tierBeat_eq]; norm_num

/-- The colour axis is off `z`. -/
theorem colour_off_z : ¬ (ClosedGroup.colour 0 = 0 ∧ ClosedGroup.colour 1 = 0) := by
  intro h
  have := colour_third_from_turn 0
  rw [h.1] at this
  norm_num at this

/-- **The whole on the ladder, on the colour axis.** `RipplesGroup.group_gives_whole` with its
    hypotheses `hn` and `hoff` discharged by the colour axis: the closed group read on colour's
    axis keeps its record at every beat, the block's variance is the whole on the ladder's, and
    the tilt is `-2 / x`. -/
theorem ladder_whole_on_colour (e : ℝ) (j : ℕ) (u q c x : ℝ) (hx : 0 < x) :
    (∀ k : ℕ, Read.dot ClosedGroup.colour
        ((ClosedGroup.groupBeat ClosedGroup.colour e ClosedGroup.third)^[k] ClosedGroup.colour) = 1) ∧
    (∑ _i ∈ Finset.range j, ∑ _k ∈ Finset.range j, (u ^ 2 * q)
      = (RipplesTilt.wholeOnLadder j u) ^ 2 * q) ∧
    HasDerivAt (fun l : ℝ => Real.log c + 2 * Real.log (-l)) (-2 / x) (-x) :=
  RipplesGroup.group_gives_whole ClosedGroup.colour keystone.2.2.1.2 colour_off_z e j u q c x hx

/-- **The ripples' tilt at the measured count of scales.** -/
theorem ripples_tilt (m : Measured) :
    (0.9679 < 1 - 2 / m.lnK1 ∧ 1 - 2 / m.lnK1 < 0.9681) ∧
    (-5.14e-4 < -2 / m.lnK1 ^ 2 ∧ -2 / m.lnK1 ^ 2 < -5.13e-4) ∧
    HasDerivAt (fun l : ℝ => Real.log 1 + 2 * Real.log (-l)) (-2 / m.lnK1) (-m.lnK1) :=
  ⟨RipplesTilt.ns_window m.lnK1 m.lnK1_window.1 m.lnK1_window.2,
    RipplesTilt.running_window m.lnK1 m.lnK1_window.1 m.lnK1_window.2,
    (ladder_whole_on_colour 0 0 0 0 1 m.lnK1 (by linarith [m.lnK1_window.1])).2.2⟩

/-- **The cell from one word** (`ClosedGroup.cell_of_sixteen`): the step that holds the sixteen's
    `log 16` is `4 sqrt (log 2)` wide, a third of it the cell. -/
theorem cell_from_one_word :
    StraightLine.cellWidth (Real.log 16) = 4 * Real.sqrt (Real.log 2) ∧
    (StraightLine.cellWidth (Real.log 16) / 3) ^ 2 = 16 * Real.log 2 / 9 := by
  refine ⟨ClosedGroup.cell_of_sixteen, ?_⟩
  rw [ClosedGroup.cell_of_sixteen, div_pow, mul_pow,
    Real.sq_sqrt (Real.log_nonneg (by norm_num : (1 : ℝ) ≤ 2))]
  ring

/-- **The ladder's beat is `RipplesWrite`'s.** `tierBeat`, built from step 2's three frames and ForcedThree's three
    cells, is `RipplesWrite.beatEnd`. -/
theorem tierBeat_is_beatEnd (j : ℕ) : tierBeat j = RipplesWrite.beatEnd j := by
  rw [tierBeat_eq, RipplesWrite.tier_beat]

/-- **The write rule's thirds are step 3's.** The three frames' increments, each `1/3` by step 3
    (`one_frame_writes_a_third`), are the three thirds of `RipplesWrite.thirds_make_beat`. -/
theorem write_thirds_are_step_three (k : Axis → ℝ) (hk : Phi k ≠ 0) :
    (written k 1 - written k 0) + (written k 2 - written k 1) + (written k 3 - written k 2)
      = (1 : ℝ) / 3 + 1 / 3 + 1 / 3 ∧ (1 : ℝ) / 3 + 1 / 3 + 1 / 3 = 1 := by
  have h := one_frame_writes_a_third k hk
  refine ⟨?_, RipplesWrite.thirds_make_beat⟩
  have a := h 0 (by norm_num)
  have b := h 1 (by norm_num)
  have c := h 2 (by norm_num)
  norm_num at a b c
  linarith

/-- **Frame nine, and the shift at the cell.** Tier `1`'s beat ends at frame `9` (`RipplesWrite.frame_nine`); the
    cell's square from one word (`cell_from_one_word`) discharges `ha` of `RipplesSize.bit_shift_at_cell` and `RipplesWrite.shift_at_nine`:
    one bit shifts the scale by `9 / (128 pi)` at the first frame and by `1 / (1152 pi)` at frame `9`. -/
theorem frame_nine_and_shift :
    RipplesWrite.beatEnd 1 = 9 ∧
    Real.log 2 / (2 * (Real.pi * (2 * (StraightLine.cellWidth (Real.log 16) / 3)) ^ 2))
      = 9 / (128 * Real.pi) ∧
    Real.log 2 / (2 * (Real.pi * (2 * (StraightLine.cellWidth (Real.log 16) / 3) * 9) ^ 2))
      = 1 / (1152 * Real.pi) := by
  refine ⟨RipplesWrite.frame_nine,
    RipplesSize.bit_shift_at_cell _ cell_from_one_word.2, ?_⟩
  obtain ⟨h1, h2⟩ := RipplesWrite.shift_at_nine _ cell_from_one_word.2
  rw [h1, h2]

/-! ## 6. The carrier -/

/-- **Link 6.** One cell a frame (step 1); the bare walk is never faster than light, and reaches
    light's speed only straight along an axis (`Tower`); a state the read keeps walks the bare
    walk. The carrier's mass is `link_carrier_mass`. -/
theorem link_carrier :
    Step1 ∧ Step8 ∧
    (∀ k₁ k₂ k₃ : ℝ, (Real.cos k₁ * Real.cos k₂ * Real.cos k₃) ^ 2 ≠ 1 →
      Tower.speedSquared k₁ k₂ k₃ ≤ 1) ∧
    (∀ (S : Spin Read.Vec) (r : Fin 3) (e : ℝ) (ψ : Site → Read.Vec),
      (∀ x i, run S (frame r) ψ x i
        = Read.dot ClosedGroup.colour (run S (frame r) ψ x) * ClosedGroup.colour i) →
      travelThenRead S r (siteRead ClosedGroup.colour e) ψ = run S (frame r) ψ ∧
        Reach (run S (frame r)) (fun _ => 2)) :=
  ⟨step1_one_cell_per_frame, step8_speeds, Tower.never_faster_than_one,
    fun S r e ψ h => ⟨(ClosedGroup.kept_frame_one_cell S r _ e ψ h).1,
      (ClosedGroup.kept_frame_one_cell S r _ e ψ h).2.1⟩⟩

/-- **The beat's whole turn is the read law's sum**: the same fifteen hops. -/
theorem Phi_eq_G (k : Axis → ℝ) : Phi k = ReadLaw.G k := by
  rw [← ReadLaw.law_is_subs]
  simp only [Phi, cum, beat_take_fifteen, OrderBlind.subs, ReadLaw.hopTurn, gturn, List.map_cons,
    List.map_nil, List.sum_cons, List.sum_nil]

/-- **The carrier has mass exactly where the thirds hold.** At every strength in `(0, 1]` the compounded leak
    (`CompoundKeep.Kb`) is not zero exactly where the beat turns, `Phi k ≠ 0`, the hypothesis of step 3. -/
theorem massive_iff_turns (lam : ℝ) (hl0 : 0 < lam) (hl1 : lam ≤ 1) (k : Axis → ℝ) :
    CompoundKeep.Kb lam k ≠ 0 ↔ Phi k ≠ 0 := by
  rw [Ne, Ne, CompoundKeep.Kb_zero_iff lam hl0 hl1 k, Phi_eq_G, ReadLaw.law_zero_iff]

/-- **Every massive carrier writes in thirds.** Step 3's `Phi k ≠ 0` is discharged by the carrier's mass. -/
theorem massive_writes_thirds (lam : ℝ) (hl0 : 0 < lam) (hl1 : lam ≤ 1) (k : Axis → ℝ)
    (hm : CompoundKeep.Kb lam k ≠ 0) :
    written k 0 = 0 ∧ written k 1 = 1 / 3 ∧ written k 2 = 2 / 3 ∧ written k 3 = 1 :=
  write_rule k ((massive_iff_turns lam hl0 hl1 k).mp hm)

/-- **Light is the origin.** The corner that does not turn carries no mass, at every strength. -/
theorem light_massless (lam : ℝ) (hl0 : 0 < lam) (hl1 : lam ≤ 1) :
    CompoundKeep.Kb lam (Forced.corner fun _ => false) = 0 := by
  rw [CompoundKeep.Kb_zero_iff lam hl0 hl1]
  intro a
  simp [Forced.corner]

/-- **Every other corner is massive.** -/
theorem corners_massive (lam : ℝ) (hl0 : 0 < lam) (hl1 : lam ≤ 1) (n : Axis → Bool)
    (hn : n ≠ fun _ => false) : CompoundKeep.Kb lam (Forced.corner n) ≠ 0 :=
  (massive_iff_turns lam hl0 hl1 _).mpr (Forced.corner_turns n (Forced.pis_ne_zero_of_ne n hn))

/-- **A hop's keep at full strength is the colour axis's keep** (`ReadLeak.hop_keep`, link 3). -/
theorem hop_factor_is_keep (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) :
    CompoundKeep.hopFactor 1 k t
      = Real.cos ((t.2 : ℝ) * k t.1 / 2) ^ 2
        + ClosedGroup.colour t.1 ^ 2 * Real.sin ((t.2 : ℝ) * k t.1 / 2) ^ 2 := by
  rw [kept_is_colour_third]
  unfold CompoundKeep.hopFactor
  ring

/-- **The carrier's mass, from the read.** At every strength in `(0, 1]`: `0 ≤ K_b < 1`; `K_b = 0` exactly at the
    origin; `K_b ≠ 0` exactly where the beat turns; `K_b` the same on the turned axes, as `Phi` is on the turned
    colours; and `K_b` under its first order `λ G / 3`. -/
theorem link_carrier_mass :
    ∀ lam : ℝ, 0 < lam → lam ≤ 1 → ∀ k : Axis → ℝ,
      (0 ≤ CompoundKeep.Kb lam k ∧ CompoundKeep.Kb lam k < 1) ∧
      (CompoundKeep.Kb lam k = 0 ↔ ∀ a, Real.cos (k a) = 1) ∧
      (CompoundKeep.Kb lam k ≠ 0 ↔ Phi k ≠ 0) ∧
      CompoundKeep.Kb lam (CompoundKeep.turnK k) = CompoundKeep.Kb lam k ∧ Phi (sigma k) = Phi k ∧
      CompoundKeep.Kb lam k ≤ lam * ReadLaw.G k / 3 :=
  fun lam hl0 hl1 k =>
    ⟨⟨CompoundKeep.Kb_nonneg lam hl0.le hl1 k, CompoundKeep.Kb_lt_one lam hl0.le hl1 k⟩,
      CompoundKeep.Kb_zero_iff lam hl0 hl1 k, massive_iff_turns lam hl0 hl1 k,
      CompoundKeep.Kb_turn lam k, Phi_sigma k, CompoundKeep.Kb_le_first_order lam hl0.le hl1 k⟩

/-- **A state the read keeps walks the bare walk, one cell a frame**, for every spin rule and every state
    (`ClosedGroup.kept_frame_one_cell`). The electron's state on the carrier is campaign 44's (`Owed`, not yet bound). -/
theorem kept_one_cell (S : Spin Read.Vec) (ψ : Site → Read.Vec)
    (hk : ∀ r : Fin 3, ∀ x i, run S (frame r) ψ x i
      = Read.dot ClosedGroup.colour (run S (frame r) ψ x) * ClosedGroup.colour i) (r : Fin 3) (e : ℝ) :
    travelThenRead S r (siteRead ClosedGroup.colour e) ψ = run S (frame r) ψ ∧
      Reach (run S (frame r)) (fun _ => 2) :=
  (link_carrier.2.2.2) S r e ψ (hk r)

/-! ## 7. Matter -/

/-- **A word's charge is what its read place has written.** Six times the charge is six times the
    baryon bit plus the group's written share at the word's step count, less one. -/
theorem charge_is_written (k : Axis → ℝ) (hk : Phi k ≠ 0) (w : Word) :
    (charge6 w : ℝ) = 6 * ((w.2.2.2.1.toNat : ℝ) + written k (stepCount w) - 1) :=
  charge_is_read_place k hk w

/-- **Link 7.** Antimatter (step 4 and CPT), the excess (step 5), the sixteen and their reading
    (step 6, `Forced`), three copies on three classes (`ForcedThree` on the walk's own turns), one
    read of rank one, and strong CP. -/
theorem link_matter :
    Step4 ∧ Step5 ∧ Step6 ∧
    (∀ {G : Type} [Group G] (θ : G →* G) (F U : G),
      θ F⁻¹ = F → θ U⁻¹ = U → θ (U * F)⁻¹ = F * U) ∧
    Fintype.card {w : Word // Allowed w} = 16 ∧
    (∀ bs : List Bool, bs.length = 16 →
      (Forced.qnList bs : Multiset (ℤ × ℤ)) = Forced.smGen → bs = Forced.forcedL Forced.table) ∧
    (∀ (q₁ q₂ q₃ : ℤ) (j : Fin 3),
      Drive.frame Drive.walkTurn (q₁ + (j : ℤ) * 32) (q₂ + (j : ℤ) * 32) (q₃ + (j : ℤ) * 32)
        = Drive.frame Drive.walkTurn q₁ q₂ q₃) ∧
    (∀ (z r : ℤ) (p : Drive.Site),
      Drive.shiftFn (3 * z) (ForcedThree.classPlace r p)
        = ForcedThree.classPlace r (Drive.shiftFn z p)) ∧
    (∀ r : ℤ, Function.Injective (ForcedThree.classPlace r)) ∧
    (∀ (Γ : ℂ), Γ ≠ 0 → ∀ l : ℕ, (Locks.rate Γ l).rank = 1) ∧
    (∀ {k : Type} [Fintype k] [DecidableEq k] (Mu Md : Matrix k k ℂ),
      Mu.PosSemidef → Md.PosSemidef → Complex.arg (Mu * Md).det = 0) :=
  ⟨step4_frame_read_backward, step5_no_change_no_matter, step6_sixteen,
    fun θ F U hF hU => Locks.antiparticle_frame θ F U hF hU, Tower.sixteen,
    fun bs hl h => Forced.reading_forced_sm bs hl h,
    fun q₁ q₂ q₃ j => ForcedThree.three_copies Drive.walk_adds Drive.walk_period32 q₁ q₂ q₃ j,
    ForcedThree.step_three_is_the_walk_on_a_class, ForcedThree.classPlace_injective,
    fun Γ hΓ l => Locks.rate_rank_one Γ hΓ l,
    fun Mu Md hu hd => StrongCP.two_sectors Mu Md hu hd⟩

/-- The neutrino mass of the rule's pattern `v`: the lightest times `Locks.ruleMass v`. -/
def nuMass (m : Measured) (v : ℝ) : ℝ := m.m1 * Locks.ruleMass v

/-- **The neutrino masses and gaps under the rule.** At `v = -1, 0, 1/sqrt 3` the masses are `m1`, `4 m1` and
    `(12 + 6 sqrt 3) m1`, and the ratio of the squared-mass gaps is `((12 + 6 sqrt 3)^2 - 1) / 15`, between `33.36` and
    `33.362`. Which neutrino takes which pattern is campaign 118's (`Owed`, not yet bound). -/
theorem neutrino_gaps (m : Measured) :
    nuMass m (-1) = m.m1 ∧ nuMass m 0 = 4 * m.m1 ∧ nuMass m (1 / Real.sqrt 3) = (12 + 6 * Real.sqrt 3) * m.m1 ∧
    (nuMass m (1 / Real.sqrt 3) ^ 2 - nuMass m (-1) ^ 2) / (nuMass m 0 ^ 2 - nuMass m (-1) ^ 2) = Locks.gapRatio ∧
      33.36 < Locks.gapRatio ∧ Locks.gapRatio < 33.362 := by
  have hc2 : m.m1 ^ 2 ≠ 0 := by have := m.m1_pos; positivity
  refine ⟨?_, ?_, ?_, ?_, Locks.gapRatio_bounds⟩
  · rw [nuMass, Locks.rule_lightest]; ring
  · rw [nuMass, Locks.rule_second]; ring
  · rw [nuMass, Locks.rule_third]; ring
  · rw [nuMass, nuMass, nuMass, Locks.rule_lightest, Locks.rule_second, Locks.rule_third, Locks.gapRatio,
      mul_pow, mul_pow, mul_pow, ← mul_sub, ← mul_sub, mul_div_mul_left _ _ hc2]
    norm_num

/-! ## 8. The couplings and the dark ratio, from the whole -/

/-- **The colour coupling carries the third.** On colour's axis the first-order coupling is
    `(1 - 1/3) θ^2 / 4 = θ^2 / 6`: the `1 - 1/3` is the colour axis's square (link 3). -/
theorem colour_coupling_third (a : Fin 3) (θ : ℝ) :
    ForceWhole.coupling ClosedGroup.colour a θ = (1 - ClosedGroup.colour a ^ 2) * θ ^ 2 / 4 ∧
      ForceWhole.coupling ClosedGroup.colour a θ = θ ^ 2 / 6 :=
  ⟨rfl, ForceWhole.colour_coupling a θ⟩

/-- **The unified coupling at the cell, from holonomics.** `g^2 = 1/2`, `1/alpha_U = 8 pi`, and the
    act's angle squared is `3`. -/
theorem force_coupling (r : Ruled) :
    ForceWhole.coupling ClosedGroup.colour 0 r.actAngle = 1 / 2 ∧
      4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 r.actAngle = 8 * Real.pi ∧
      r.actAngle ^ 2 = 3 := by
  have h := ForceWholeJoin.chain_first_order 0 1 r.actAngle (by rw [one_mul]; exact r.act_fills)
  rw [one_mul] at h
  exact h

/-- **Light's coupling, from holonomics.** `e^2 = 3/16 = (1/2)(3/8)`. -/
theorem light_coupling (r : Ruled) : r.lightCoupling = 3 / 16 ∧ r.lightCoupling = 1 / 2 * (3 / 8) :=
  ForceWhole.light_whole r.lightCoupling _ (fun _ _ => rfl) r.light_whole

/-- **The dark ratio is one over light's coupling.** `1 / e^2 = 16/3`, the sixteen's squared
    charge over the proton's, and the dark matter per baryon (`Locks.dark_to_baryon`). -/
theorem dark_is_light_inverse (r : Ruled) :
    1 / r.lightCoupling = 16 / 3 ∧ 1 / r.lightCoupling = Whole.sumOver (fun q _ => q * q) := by
  rw [(light_coupling r).1, Whole.charge_sq]
  norm_num

/-- **The counts of the whole.** The weak angle `3/8`, the family's share over the force's `2/3`,
    the sixteen balanced, `16/3` of the baryons, and the baryons' share `3/19`. -/
theorem link_whole_counts :
    Whole.sumOver (fun _ t => t * t) / Whole.sumOver (fun q _ => q * q) = 3 / 8 ∧
    (∀ g2 e2 y2 : ℚ, g2 * Whole.sumOver (fun _ t => t * t) = 1 →
      e2 * Whole.sumOver (fun q _ => q * q) = 1 → 3 * y2 = 1 →
      y2 / g2 = 2 / 3 ∧ 1 / e2 = 16 / 3) ∧
    (Locks.total (fun q _ _ => q) = 0 ∧ Locks.total (fun _ x _ => x) = 0 ∧
      Locks.total (fun q _ _ => q * q) = Locks.total (fun _ _ _ => 1) / 3) ∧
    (1 : ℚ) / (1 + 16 / 3) = 3 / 19 :=
  ⟨Whole.weak_angle, Whole.shares, Locks.sixteen_balanced, Locks.baryon_share⟩

/-! ## 9. The drive -/

/-- **Link 9.** On the walk's own turns: the drive picks the frame, the setting three is the
    lattice three times finer, and a contact turns the walk exactly when its kick is proportional
    to the mode. -/
theorem link_drive :
    (∀ m₁ m₂ m₃ k₁ k₂ k₃ : ℤ, Drive.driven Drive.walkTurn m₁ m₂ m₃ k₁ k₂ k₃
      = Drive.frame Drive.walkTurn (m₁ * k₁) (m₂ * k₂) (m₃ * k₃)) ∧
    (∀ k₁ k₂ k₃ : ℤ, Drive.frame Drive.walkTurn (3 * k₁) (3 * k₂) (3 * k₃)
      = Drive.driven Drive.walkTurn 3 3 3 k₁ k₂ k₃) ∧
    (∀ m₁ m₂ m₃ k₁ k₂ k₃ : ℤ,
      Drive.frame Drive.walkTurn (k₁ + (m₁ - 1) * k₁) (k₂ + (m₂ - 1) * k₂) (k₃ + (m₃ - 1) * k₃)
        = Drive.driven Drive.walkTurn m₁ m₂ m₃ k₁ k₂ k₃) ∧
    Step10 :=
  ⟨Drive.driven_frame_scaled_mode Drive.walk_adds, ForcedThree.tripled_is_driven Drive.walk_adds,
    ForcedThree.kick_proportional_is_turn Drive.walk_adds, step10_speed_limit_is_a_setting⟩

/-! ## 9b. Where a record is written -/

/-- **Link 9b.** A read that does not change writes nothing (step 5); after a change of the read's axis
    from `n` to `n'` with `(n . n')^2 < 1` and width `0 ≤ e < 1`, the record kept whole is the one written
    along `n'` at the change, a record written along `n` keeps `c + e^m (1 - c)` and its part across `n'`
    fades, and the change acts at every site (`WriteWhere.record_at_the_change`). -/
theorem link_write_where :
    (∀ (S : Spin Read.Vec) (n : Read.Vec), Read.dot n n = 1 → ∀ (e : ℝ) (ψ0 : Site → Read.Vec),
      (∀ x, WriteWhere.Along n (ψ0 x)) → siteRead n e ψ0 = ψ0 ∧
        ∀ k, alongAxis n (matterRun (walkFrame S) (fun _ => siteRead n e) ψ0 k)
          = alongAxis n (antiRun (walkFrame S) (fun _ => siteRead n e) ψ0 k)) ∧
    (∀ (n n' : Read.Vec), Read.dot n n = 1 → Read.dot n' n' = 1 → ∀ e : ℝ, 0 ≤ e → e < 1 →
      Read.dot n n' ^ 2 < 1 →
      (∀ (m : ℕ) (b : ℝ), (Read.read n' e)^[m] (b • n') = b • n') ∧
      (∀ m : ℕ, 1 ≤ m → Read.dot n ((Read.read n' e)^[m] n) < 1) ∧
      Filter.Tendsto (fun m : ℕ => Read.dot n ((Read.read n' e)^[m] n) - Read.dot n n' ^ 2)
        Filter.atTop (nhds 0)) :=
  ⟨fun S n hn e ψ0 h0 => ⟨(WriteWhere.still_read_writes_nothing S n hn e ψ0 h0).1,
      (WriteWhere.still_read_writes_nothing S n hn e ψ0 h0).2.2⟩,
    fun n n' hn hn' e he0 he1 hc =>
      ⟨(WriteWhere.record_at_the_change n n' hn hn' e he0 he1 hc).1,
        (WriteWhere.record_at_the_change n n' hn hn' e he0 he1 hc).2.1,
        (WriteWhere.record_at_the_change n n' hn hn' e he0 he1 hc).2.2.2.1⟩⟩

/-! ## 9c. A move of the read's place -/

/-- **Link 9c.** A move of the read's place by one class is a change with `c = 0`: the class vectors `l` and `l + 1`
    are orthogonal, the moved read takes nothing from the old class vector, on the real read the older record keeps
    nothing from the first read on at width zero, and the size is RipplesJoin's `(1 - 0)` times its coefficient over
    `S`, with no term from the older record (`PlaceMove.place_move_is_c_zero`). -/
theorem link_place_move (Γ : ℂ) (l : ℕ) (y S : ℝ) (hS : 0 < S) (hy1 : 64.02 ≤ y) (hy2 : y ≤ 64.05)
    (m : ℕ) (hm : 1 ≤ m) :
    ∑ a : Fin 3, (starRingEnd ℂ) (Locks.omega ^ (l * a.val)) * Locks.omega ^ ((l + 1) * a.val) = 0 ∧
    (Locks.rate Γ (l + 1)).mulVec (fun a => Locks.omega ^ (l * a.val)) = 0 ∧
    Read.dot ClosedGroup.colour ((Read.read PlaceMove.classOneReal 0)^[m] ClosedGroup.colour) = 0 ∧
    -- the ripples' angle: the read commutes with the copies' turn, its axis is a class vector, and a change of the
    -- axis has `c = 0` or `c = 1`
    OwedPay.Commutes (Locks.rate Γ l) ∧
    (∀ u v : Fin 3 → ℂ, v = (Locks.rate Γ l).mulVec u → v ≠ 0 →
      (∀ x, ∃ s : ℂ, (Locks.rate Γ l).mulVec x = s • v) → ∃ l' < 3, v = v 0 • OwedPay.classVec l') ∧
    (∀ l₁ l₂ : ℕ, ∑ a : Fin 3, (starRingEnd ℂ) (OwedPay.classVec l₁ a) * OwedPay.classVec l₂ a = 0 ∨
      ∑ a : Fin 3, (starRingEnd ℂ) (OwedPay.classVec l₁ a) * OwedPay.classVec l₂ a = 3) :=
  let h := PlaceMove.place_move_is_c_zero Γ l y S hS hy1 hy2 m hm
  ⟨h.1, h.2.1, h.2.2.1, OwedPay.rate_commutes Γ l,
    fun u v hv hv0 hrank => (OwedPay.ripples_angle _ (OwedPay.rate_commutes Γ l) u v hv hv0 hrank).1,
    OwedPay.overlap_zero_or_three⟩

/-! ## 10. The end -/

/-- **Everything forced, with no argument.** -/
theorem end_to_end_forced :
    -- 1. ground
    (Step1 ∧ Step2 ∧ Step3 ∧ Step4 ∧ Step5 ∧ Step6 ∧ Step7 ∧ Step8 ∧ Step9 ∧ Step10 ∧
      Step11 ∧ Step12 ∧ Step12Least) ∧
    -- 2. the beat writes a third a frame, at every corner that turns
    (∀ n : Axis → Bool, n ≠ (fun _ => false) →
      written (Forced.corner n) 1 = 1 / 3 ∧ written (Forced.corner n) 3 = 1) ∧
    -- 3. the third is one over the turn's order, in time, space and the copies
    (∀ v : Read.Vec, (∀ a, v (a + 1) = v a) → Read.dot v v = 1 →
      v = ClosedGroup.colour ∨ v = -ClosedGroup.colour) ∧
    (∀ (k : Fin 3 → ℝ) (t : Fin 3 × ℕ), ReadLeak.leak k t
      = (1 - ClosedGroup.colour t.1 ^ 2) * Real.sin ((t.2 : ℝ) * k t.1 / 2) ^ 2) ∧
    -- 4. the whole: the colour axis, every class vector, the sixteen in light at every corner
    ForceWhole.MakesWhole (fun a : Fin 3 => ClosedGroup.colour a ^ 2) ∧
    (∀ n : Axis → Bool, n ≠ (fun _ => false) →
      ForceWhole.MakesWhole (fun w : {w : Word // Allowed w} =>
        (3 / 16 : ℝ) * ((w.1.2.2.2.1.toNat : ℝ) + written (Forced.corner n) (stepCount w.1) - 1) ^ 2)) ∧
    -- 5. the ladder: whole at scales 0..m at frame 3^(m+1), the cell and the step at frame 9
    (∀ m j : ℕ, j ≤ m → WholeAt j (3 ^ (m + 1))) ∧
    (∀ j : ℕ, tierBeat j / tierFrame j = 3) ∧
    (∀ m n : ℕ, 0 < n → WholeAt m n → 3 ^ (m + 1) ≤ n) ∧
    (∀ (e : ℝ) (k : ℕ), Read.dot ClosedGroup.colour
        ((ClosedGroup.groupBeat ClosedGroup.colour e ClosedGroup.third)^[k] ClosedGroup.colour) = 1) ∧
    -- 6. the carrier: never faster than light; light alone massless; mass where the thirds hold
    (∀ k₁ k₂ k₃ : ℝ, (Real.cos k₁ * Real.cos k₂ * Real.cos k₃) ^ 2 ≠ 1 →
      Tower.speedSquared k₁ k₂ k₃ ≤ 1) ∧
    (∀ lam : ℝ, 0 < lam → lam ≤ 1 → ∀ k : Axis → ℝ,
      (CompoundKeep.Kb lam k = 0 ↔ ∀ a, Real.cos (k a) = 1) ∧
      (CompoundKeep.Kb lam k ≠ 0 ↔ Phi k ≠ 0)) ∧
    -- 7. matter: the sixteen, three copies, rank one
    Fintype.card {w : Word // Allowed w} = 16 ∧
    (∀ (Γ : ℂ), Γ ≠ 0 → ∀ l : ℕ, (Locks.rate Γ l).rank = 1) ∧
    -- 8. the counts of the whole
    Whole.sumOver (fun _ t => t * t) / Whole.sumOver (fun q _ => q * q) = 3 / 8 ∧
    -- 9. the drive
    (∀ m₁ m₂ m₃ k₁ k₂ k₃ : ℤ, Drive.driven Drive.walkTurn m₁ m₂ m₃ k₁ k₂ k₃
      = Drive.frame Drive.walkTurn (m₁ * k₁) (m₂ * k₂) (m₃ * k₃)) :=
  ⟨straight_line,
    fun n hn => ⟨(write_rule_at_corners n hn).2.1, (write_rule_at_corners n hn).2.2.2⟩,
    turn_fixed_unit_is_colour, leak_is_colour_third,
    whole_colour_axis, whole_sixteen_light_at_corners,
    fun m j hj => whole_below m j hj, own_frames_three, whole_first_at,
    fun e k => (ladder_whole_on_colour e 0 0 0 0 1 one_pos).1 k,
    Tower.never_faster_than_one,
    fun lam hl0 hl1 k => ⟨(link_carrier_mass lam hl0 hl1 k).2.1, (link_carrier_mass lam hl0 hl1 k).2.2.1⟩,
    Tower.sixteen, (link_matter.2.2.2.2.2.2.2.2.2.1),
    Whole.weak_angle,
    link_drive.1⟩

/-- **End to end with the ruled principles.** What is forced, and with holonomics and the write rule: the unified
    coupling `8 pi` at the cell, light's `3/16` and the dark ratio `16/3`; and on the tilt's ladder the bit whole at
    frame `9` at every scale the first frame's holder spans and not before, the same frame for every tilt tier, so
    every tier's variance is `j^2` times one shift's: the ladder flat. -/
theorem end_to_end_ruled (r : Ruled) :
    (Step1 ∧ Step2 ∧ Step3 ∧ Step4 ∧ Step5 ∧ Step6 ∧ Step7 ∧ Step8 ∧ Step9 ∧ Step10 ∧
      Step11 ∧ Step12 ∧ Step12Least) ∧
    (4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 r.actAngle = 8 * Real.pi ∧
      r.lightCoupling = 3 / 16 ∧ 1 / r.lightCoupling = 16 / 3) ∧
    ((∀ s, 3 ^ s ≤ r.holderAcross → WholeAt s 9) ∧
      (∀ n, 0 < n → (∀ s, 3 ^ s ≤ r.holderAcross → WholeAt s n) → 9 ≤ n) ∧
      (∀ j k : ℕ, RipplesWrite.writeFrame j = RipplesWrite.writeFrame k ∧ RipplesWrite.writeFrame j = 9)) ∧
    (∀ (j : ℕ) (q : ℝ), (RipplesTilt.wholeOnLadder j (1 / (1152 * Real.pi))) ^ 2 * q
      = (j : ℝ) ^ 2 * ((1 / (1152 * Real.pi)) ^ 2 * q)) := by
  obtain ⟨hw, hl, h9, hf⟩ := tilt_write_frame r.holderAcross r.holder_span
  rw [h9] at hw hl hf
  exact ⟨end_to_end_forced.1,
    ⟨(force_coupling r).2.1, (light_coupling r).1, (dark_is_light_inverse r).1⟩,
    ⟨hw, hl, hf⟩,
    fun j q => (RipplesWrite.flat_keeps_tilt j q 1 1 one_pos).1⟩

/-- **End to end.** The ruled chain, and with the measured numbers: a kept state walking one cell a frame, the
    neutrino masses and their gaps' ratio `33.361` from the lightest, and the ripples' tilt `0.968`. `Owed` carries no
    field: its two debts (44, 118) have no Lean object to bind to yet, and its docstring names the missing objects. -/
theorem end_to_end (r : Ruled) (_o : Owed) (m : Measured) :
    (Step1 ∧ Step2 ∧ Step3 ∧ Step4 ∧ Step5 ∧ Step6 ∧ Step7 ∧ Step8 ∧ Step9 ∧ Step10 ∧
      Step11 ∧ Step12 ∧ Step12Least) ∧
    (4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 r.actAngle = 8 * Real.pi ∧
      r.lightCoupling = 3 / 16 ∧ 1 / r.lightCoupling = 16 / 3) ∧
    (∀ j k : ℕ, RipplesWrite.writeFrame j = RipplesWrite.writeFrame k ∧ RipplesWrite.writeFrame j = 9) ∧
    -- one top speed: a state the read keeps walks the bare walk (the electron's state is 44's)
    (∀ (S : Spin Read.Vec) (ψ : Site → Read.Vec),
      (∀ r : Fin 3, ∀ x i, run S (frame r) ψ x i
        = Read.dot ClosedGroup.colour (run S (frame r) ψ x) * ClosedGroup.colour i) →
      ∀ (rr : Fin 3) (e : ℝ), travelThenRead S rr (siteRead ClosedGroup.colour e) ψ = run S (frame rr) ψ) ∧
    -- the neutrino masses and gaps from the lightest (Measured; the pattern choice is 118's)
    (nuMass m (-1) = m.m1 ∧ nuMass m 0 = 4 * m.m1 ∧ nuMass m (1 / Real.sqrt 3) = (12 + 6 * Real.sqrt 3) * m.m1 ∧
      (nuMass m (1 / Real.sqrt 3) ^ 2 - nuMass m (-1) ^ 2) / (nuMass m 0 ^ 2 - nuMass m (-1) ^ 2) = Locks.gapRatio ∧
      33.36 < Locks.gapRatio ∧ Locks.gapRatio < 33.362) ∧
    -- the ripples' tilt (Measured)
    (0.9679 < 1 - 2 / m.lnK1 ∧ 1 - 2 / m.lnK1 < 0.9681) :=
  ⟨(end_to_end_ruled r).1, (end_to_end_ruled r).2.1, (end_to_end_ruled r).2.2.1.2.2,
    fun S ψ hk rr e => (kept_one_cell S ψ hk rr e).1,
    neutrino_gaps m,
    (ripples_tilt m).1⟩

end

end CIRISHolon.EndToEnd
