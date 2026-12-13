/-
CIRISHolon.ClosedGroup: a whole is left alone.

`Contact.kept_iff` says when one beat leaves one thing alone: exactly when its turn is a whole
number of revolutions. `Contact.pair_kept_iff` says the same for the two things a contact makes.
This file says it for a group of any size, carried through the beat together and read once: the
group is left alone exactly when its members' turns add to a whole turn. Three alike members at a
third of a turn each are kept as a group, and none of the three is kept alone.

The definitions of `Contact.lean` are used unchanged. The group's beat is the members' turns about
`z` taken one after another, then the one read (`groupBeat`); the turns add their angles
(`turnZ_turnZ`), so the group's beat is `Contact.beat` at the summed angle (`groupBeat_eq_beat`).

PROVED.

  Part 1. The whole is kept.
  * `turnZ_turnZ`            Two turns about `z` are one turn by the summed angle.
  * `turnZ_zero_angle`       The turn by zero does nothing.
  * `groupTurn_sum`          A list of turns taken in order is the turn by their sum.
  * `groupBeat_eq_beat`      The group's beat is `Contact.beat` at the sum of its members' turns.
  * `group_kept_iff`         **The keystone.** With the read's axis off `z`, a group of `m`
                             members is left alone by its beat exactly when the cosine of the
                             summed turn is one: the turns add to a whole number of revolutions.
  * `all_kept_iff`           Every member left alone, each on its own beat, exactly when every
                             member's turn is whole: `pair_kept_iff` for a family of any size.
  * `each_whole_sum_whole`   Whole turns add to a whole turn.
  * `group_kept_of_each_kept` A group whose members are each kept is kept.
  * `cos_third`              `cos (2 pi / 3) = -1/2`.
  * `thirds_sum_whole`       Three thirds of a turn add to one turn, `2 pi`.
  * `thirds_group_kept`      Three alike members at a third of a turn each: the group is kept,
                             and each member alone is not.
  * `xAxis_unit`, `xAxis_off` The axis of the counterexample, along `x`: length one, off `z`.
  * `group_kept_not_each`    So the converse of `group_kept_of_each_kept` fails: a kept group
                             need not have kept members. The thirds are the counterexample.
  * `two_thirds_not_kept`    Two thirds do not make the whole: a group of two thirds is not kept.
  * `three_thirds`           A whole split into three equal shares adds back to the whole, in any
                             field of characteristic zero.
  * `thirds_two_readings`    The same arithmetic in two places: the three thirds of the read's
                             turn add to `2 pi`, and the three copies' rates add to `Γ`
                             (`ThirdShare.thirds_make_whole`, through `ThirdShare.copy_holds_third`).

  Which objects are the same and which are not. The objects are different. Here a third is an
  angle: the turn about `z` that a member's mode gives its flavour vector between two reads
  (`Contact.turnZ`), and the whole is a full revolution, `2 pi`. In `ThirdShare` a third is a
  rate: the diagonal entry `Γ / 3` of the read's rate matrix on the three copies
  (`Locks.rate`), and the whole is the trace `Γ`. The shared statement is the arithmetic of one
  whole in three equal shares (`three_thirds`), and `thirds_two_readings` derives both from it.
  No map between the angle of a turn and the entry of the rate matrix is in the existing
  definitions, and none is claimed here.

  Part 2. The cell's line, the algebra of one word counted whole.
  * `log_sixteen`            `log 16 = 4 log 2`.
  * `log_card_sixteen`       The sixteen words of `Tower.sixteen` give `log 16 = 4 log 2`: four
                             free bits.
  * `cell_of_sixteen`        `cellWidth (log 16) = 4 sqrt (log 2)`.
  * `cell_sixteen_window`    `3.3302 < 4 sqrt (log 2) < 3.3303`.
  * `cell_sixteen_third`     A third of it lies in `(1.1100, 1.1101)`.
  * `cell_sixteen_in_band`   It lies inside the record's interval `(3.25, 3.71)`, and its third
                             inside `(1.08333, 1.23667)`.

  These are the algebra of a step that holds one word counted whole: `log 16` nats in a cell of
  width `2 sqrt k` (`StraightLine.cellWidth`, `cell_holds`). Which quantity the wall's cell holds,
  the word's count or the share the staked reads use, is a ruling outside this file.

  Part 3. A kept thing walks the bare walk.
  * `kept_beat_is_turn`      For one thing at the read's axis: when the beat leaves it alone,
                             the beat is the turn alone; the read takes nothing.
  * `kept_frame_is_travel`   On the walk: when the state after a frame's travel lies along the
                             read's axis at every site, the frame of matter, travel then read
                             (`StraightLine.travelThenRead`), is the travel alone.
  * `kept_frame_one_cell`    So for that state the frame is the travel, and the travel moves
                             nothing further than one cell per frame (`Tower.one_cell_per_frame`);
                             the bare walk's waves are never faster than one
                             (`Tower.never_faster_than_one`) and reach one exactly when
                             `Tower.top_speed_exactly_when` says.

  The hypothesis a run reads. `kept_frame_is_travel` and `kept_frame_one_cell` take as an explicit
  hypothesis that the travelled state lies along the read's axis at every site (`hkept`). Nothing
  in the existing definitions says that a given thing satisfies it at a given strength of the
  contact; that is what HAND-5 reads. `Tower.speedSquared` is the group velocity of the bare
  walk's band (`OffsetWalk`); the Lean record states it for the band, and the band of
  `StraightLine.run` is step 7's, so the third clause of `kept_frame_one_cell` is the bare walk's
  speed bound placed beside the frame's identity, not a theorem that composes them.
-/
import Mathlib.Data.Complex.ExponentialBounds
import CIRISHolon.Contact
import CIRISHolon.ThirdShare
import CIRISHolon.Tower

namespace CIRISHolon.ClosedGroup

open CIRISHolon CIRISHolon.Read CIRISHolon.Contact

/-! ## Part 1. The whole is kept. -/

/-- **Two turns about `z` are one turn by the summed angle.** -/
theorem turnZ_turnZ (a b : ℝ) (v : Vec) : turnZ a (turnZ b v) = turnZ (a + b) v := by
  funext i
  fin_cases i
  · simp only [turnZ_zero', turnZ_one, Fin.zero_eta, Real.cos_add, Real.sin_add]
    ring
  · simp only [turnZ_zero', turnZ_one, Fin.mk_one, Real.cos_add, Real.sin_add]
    ring
  · show turnZ a (turnZ b v) 2 = turnZ (a + b) v 2
    simp only [turnZ_two]

/-- The turn by zero does nothing. -/
theorem turnZ_zero_angle (v : Vec) : turnZ 0 v = v :=
  (turnZ_fixes_iff 0 v).mpr (Or.inl Real.cos_zero)

/-- A group's travel: its members' turns, taken one after another. -/
noncomputable def groupTurn (φs : List ℝ) (v : Vec) : Vec := φs.foldr turnZ v

/-- **A list of turns taken in order is the turn by their sum.** -/
theorem groupTurn_sum (φs : List ℝ) (v : Vec) : groupTurn φs v = turnZ φs.sum v := by
  induction φs with
  | nil => exact (turnZ_zero_angle v).symm
  | cons a l ih =>
    simp only [groupTurn, List.foldr_cons, List.sum_cons] at ih ⊢
    rw [ih, turnZ_turnZ]

/-- One beat of a group of `m` members whose modes turn them by `φ 0, ..., φ (m - 1)`: the
    members' turns in order, then the one read about `n` with keep `e`. -/
noncomputable def groupBeat (n : Vec) (e : ℝ) {m : ℕ} (φ : Fin m → ℝ) (v : Vec) : Vec :=
  Read.read n e (groupTurn (List.ofFn φ) v)

/-- **The group's beat is the beat at the summed turn.** -/
theorem groupBeat_eq_beat (n : Vec) (e : ℝ) {m : ℕ} (φ : Fin m → ℝ) (v : Vec) :
    groupBeat n e φ v = beat n e (∑ i, φ i) v := by
  simp only [groupBeat, beat, groupTurn_sum, List.sum_ofFn]

/-- **The keystone: a whole is left alone.** With the read's axis off `z`, a group of `m`
    members is left alone by its beat exactly when its members' turns add to a whole number of
    revolutions. -/
theorem group_kept_iff (n : Vec) (hn : dot n n = 1) (hoff : ¬ (n 0 = 0 ∧ n 1 = 0)) (e : ℝ)
    {m : ℕ} (φ : Fin m → ℝ) :
    groupBeat n e φ n = n ↔ Real.cos (∑ i, φ i) = 1 := by
  rw [groupBeat_eq_beat]
  exact kept_iff n hn hoff e _

/-- **Every member kept on its own beat, exactly when every turn is whole.** `pair_kept_iff`
    for a family of any size. -/
theorem all_kept_iff (n : Vec) (hn : dot n n = 1) (hoff : ¬ (n 0 = 0 ∧ n 1 = 0)) (e : ℝ)
    {m : ℕ} (φ : Fin m → ℝ) :
    (∀ i, beat n e (φ i) n = n) ↔ ∀ i, Real.cos (φ i) = 1 :=
  forall_congr' fun i => kept_iff n hn hoff e (φ i)

/-- **Whole turns add to a whole turn.** -/
theorem each_whole_sum_whole {m : ℕ} (φ : Fin m → ℝ) (h : ∀ i, Real.cos (φ i) = 1) :
    Real.cos (∑ i, φ i) = 1 := by
  choose k hk using fun i => (Real.cos_eq_one_iff (φ i)).mp (h i)
  rw [Real.cos_eq_one_iff]
  refine ⟨∑ i, k i, ?_⟩
  push_cast
  rw [Finset.sum_mul]
  exact Finset.sum_congr rfl fun i _ => hk i

/-- **A group whose members are each kept is kept.** -/
theorem group_kept_of_each_kept (n : Vec) (hn : dot n n = 1) (hoff : ¬ (n 0 = 0 ∧ n 1 = 0))
    (e : ℝ) {m : ℕ} (φ : Fin m → ℝ) (h : ∀ i, beat n e (φ i) n = n) :
    groupBeat n e φ n = n :=
  (group_kept_iff n hn hoff e φ).mpr
    (each_whole_sum_whole φ ((all_kept_iff n hn hoff e φ).mp h))

/-- `cos (2 pi / 3) = -1/2`. -/
theorem cos_third : Real.cos (2 * Real.pi / 3) = -1 / 2 := by
  have h : 2 * Real.pi / 3 = Real.pi - Real.pi / 3 := by ring
  rw [h, Real.cos_pi_sub, Real.cos_pi_div_three]
  norm_num

/-- Three alike members, each turned a third of a revolution. -/
noncomputable def third : Fin 3 → ℝ := fun _ => 2 * Real.pi / 3

/-- **Three thirds of a turn add to one turn.** -/
theorem thirds_sum_whole : ∑ i, third i = 2 * Real.pi := by
  simp only [third, Fin.sum_univ_three]
  ring

/-- **Three thirds make the whole.** The group of three alike members at a third of a turn each
    is left alone by its beat, and each member alone is not. -/
theorem thirds_group_kept (n : Vec) (hn : dot n n = 1) (hoff : ¬ (n 0 = 0 ∧ n 1 = 0)) (e : ℝ) :
    groupBeat n e third n = n ∧ ∀ i, beat n e (third i) n ≠ n := by
  refine ⟨(group_kept_iff n hn hoff e third).mpr ?_, fun i hi => ?_⟩
  · rw [thirds_sum_whole, Real.cos_two_pi]
  · have h := (kept_iff n hn hoff e (third i)).mp hi
    simp only [third, cos_third] at h
    norm_num at h

/-- The read's axis used for the counterexample: along `x`, off `z`. -/
def xAxis : Vec := ![1, 0, 0]

theorem xAxis_unit : dot xAxis xAxis = 1 := by
  simp [dot, xAxis]

theorem xAxis_off : ¬ (xAxis 0 = 0 ∧ xAxis 1 = 0) := by
  simp [xAxis]

/-- **A kept group need not have kept members.** The converse of `group_kept_of_each_kept`
    fails; the three thirds are the counterexample, at every keep. -/
theorem group_kept_not_each :
    ¬ ∀ (n : Vec) (e : ℝ) (φ : Fin 3 → ℝ), groupBeat n e φ n = n → ∀ i, beat n e (φ i) n = n := by
  intro h
  have hk := thirds_group_kept xAxis xAxis_unit xAxis_off 0
  exact hk.2 0 (h xAxis 0 third hk.1 0)

/-- **Two thirds do not make the whole.** A group of two members at a third of a turn each is
    not left alone by its beat. -/
theorem two_thirds_not_kept (n : Vec) (hn : dot n n = 1) (hoff : ¬ (n 0 = 0 ∧ n 1 = 0))
    (e : ℝ) : groupBeat n e (fun _ : Fin 2 => 2 * Real.pi / 3) n ≠ n := by
  intro hk
  have h := (group_kept_iff n hn hoff e _).mp hk
  simp only [Fin.sum_univ_two] at h
  have e2 : 2 * Real.pi / 3 + 2 * Real.pi / 3 = Real.pi / 3 + Real.pi := by ring
  rw [e2, Real.cos_add_pi, Real.cos_pi_div_three] at h
  norm_num at h

/-- **A whole in three equal shares adds back to the whole.** -/
theorem three_thirds {K : Type} [Field K] [CharZero K] (W : K) : ∑ _i : Fin 3, W / 3 = W := by
  rw [Fin.sum_univ_three]
  field_simp
  ring

/-- **The same arithmetic, two readings.** The three thirds of the read's turn add to one
    revolution, and the three copies' rates add to the whole rate. -/
theorem thirds_two_readings (Γ : ℂ) (l : ℕ) :
    ∑ i, third i = 2 * Real.pi ∧ (Locks.rate Γ l).trace = Γ := by
  refine ⟨?_, ?_⟩
  · have h := three_thirds (2 * Real.pi)
    simpa [third, mul_div_assoc] using h
  · rw [Matrix.trace]
    simp only [Matrix.diag_apply, ThirdShare.copy_holds_third]
    exact three_thirds Γ

/-! ## Part 2. The cell's line: the algebra of one word counted whole. -/

/-- `log 16 = 4 log 2`. -/
theorem log_sixteen : Real.log 16 = 4 * Real.log 2 := by
  have h : (16 : ℝ) = 2 ^ 4 := by norm_num
  rw [h, Real.log_pow]
  norm_num

/-- **Four free bits.** The sixteen words of `Tower.sixteen` give `log 16 = 4 log 2`. -/
theorem log_card_sixteen :
    Real.log (Fintype.card {w : StraightLine.Word // StraightLine.Allowed w}) = 4 * Real.log 2 := by
  rw [Tower.sixteen]
  push_cast
  exact log_sixteen

/-- **The cell that holds one word counted whole.** `cellWidth (log 16) = 4 sqrt (log 2)`. -/
theorem cell_of_sixteen : StraightLine.cellWidth (Real.log 16) = 4 * Real.sqrt (Real.log 2) := by
  unfold StraightLine.cellWidth
  rw [log_sixteen, Real.sqrt_mul (by norm_num : (0 : ℝ) ≤ 4)]
  have h4 : Real.sqrt 4 = 2 := by
    rw [show (4 : ℝ) = 2 ^ 2 by norm_num, Real.sqrt_sq (by norm_num : (0 : ℝ) ≤ 2)]
  rw [h4]
  ring

/-- `3.3302 < 4 sqrt (log 2) < 3.3303`. -/
theorem cell_sixteen_window :
    3.3302 < 4 * Real.sqrt (Real.log 2) ∧ 4 * Real.sqrt (Real.log 2) < 3.3303 := by
  have h0 : 0 ≤ Real.log 2 := le_of_lt (Real.log_pos (by norm_num))
  have hs := Real.sq_sqrt h0
  have hn := Real.sqrt_nonneg (Real.log 2)
  have lo := Real.log_two_gt_d9
  have hi := Real.log_two_lt_d9
  constructor
  · nlinarith [sq_nonneg (Real.sqrt (Real.log 2) - 0.83255)]
  · nlinarith [sq_nonneg (Real.sqrt (Real.log 2) - 0.832575)]

/-- A third of the cell that holds one word lies in `(1.1100, 1.1101)`. -/
theorem cell_sixteen_third :
    1.1100 < StraightLine.cellWidth (Real.log 16) / 3 ∧
      StraightLine.cellWidth (Real.log 16) / 3 < 1.1101 := by
  rw [cell_of_sixteen]
  obtain ⟨lo, hi⟩ := cell_sixteen_window
  constructor <;> linarith

/-- **Inside the record's interval.** The cell that holds one word lies in `(3.25, 3.71)`, and
    its third in `(1.08333, 1.23667)`. -/
theorem cell_sixteen_in_band :
    (3.25 < StraightLine.cellWidth (Real.log 16) ∧ StraightLine.cellWidth (Real.log 16) < 3.71) ∧
    (1.08333 < StraightLine.cellWidth (Real.log 16) / 3 ∧
      StraightLine.cellWidth (Real.log 16) / 3 < 1.23667) := by
  rw [cell_of_sixteen]
  obtain ⟨lo, hi⟩ := cell_sixteen_window
  refine ⟨⟨?_, ?_⟩, ?_, ?_⟩ <;> linarith

/-! ## Part 3. A kept thing walks the bare walk. -/

/-- **For one thing at the read's axis, a kept beat is the turn alone.** -/
theorem kept_beat_is_turn (n : Vec) (hn : dot n n = 1) (e φ : ℝ) (h : beat n e φ n = n) :
    beat n e φ n = turnZ φ n := by
  rw [h, (beat_keeps_axis_iff n hn e φ).mp h]

open CIRISHolon.StraightLine in
/-- **On the walk, a kept frame is the travel alone.** When the state after a frame's travel
    lies along the read's axis at every site (`hkept`, the hypothesis a run reads), the frame of
    matter, travel then read, is the travel. -/
theorem kept_frame_is_travel (S : Spin Read.Vec) (r : Fin 3) (n : Vec) (e : ℝ)
    (ψ : Site → Vec)
    (hkept : ∀ x i, run S (frame r) ψ x i = Read.dot n (run S (frame r) ψ x) * n i) :
    travelThenRead S r (siteRead n e) ψ = run S (frame r) ψ :=
  siteRead_fixes n e _ hkept

open CIRISHolon.StraightLine Real in
/-- **A kept thing walks the bare walk: one cell per frame.** For a state kept by the read
    (`hkept`), the frame is the travel alone; the travel carries nothing further than one cell
    per frame (`Tower.one_cell_per_frame`, counted in half-cells as `2`); and the bare walk's
    waves are never faster than one and reach one exactly where `Tower.top_speed_exactly_when`
    says. -/
theorem kept_frame_one_cell (S : Spin Read.Vec) (r : Fin 3) (n : Vec) (e : ℝ)
    (ψ : Site → Vec)
    (hkept : ∀ x i, run S (frame r) ψ x i = Read.dot n (run S (frame r) ψ x) * n i) :
    travelThenRead S r (siteRead n e) ψ = run S (frame r) ψ ∧
    Reach (run S (frame r)) (fun _ => 2) ∧
    (∀ k₁ k₂ k₃ : ℝ, (cos k₁ * cos k₂ * cos k₃) ^ 2 ≠ 1 →
      Tower.speedSquared k₁ k₂ k₃ ≤ 1 ∧
      (Tower.speedSquared k₁ k₂ k₃ = 1 ↔
        (cos k₁ ^ 2 = 1 ∧ cos k₂ ^ 2 = 1) ∨ (cos k₁ ^ 2 = 1 ∧ cos k₃ ^ 2 = 1) ∨
          (cos k₂ ^ 2 = 1 ∧ cos k₃ ^ 2 = 1))) :=
  ⟨kept_frame_is_travel S r n e ψ hkept,
    (Tower.one_cell_per_frame Read.Vec S).1 r,
    fun k₁ k₂ k₃ h => ⟨Tower.never_faster_than_one k₁ k₂ k₃ h,
      Tower.top_speed_exactly_when k₁ k₂ k₃ h⟩⟩

end CIRISHolon.ClosedGroup
