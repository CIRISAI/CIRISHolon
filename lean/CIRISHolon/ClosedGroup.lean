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

  Part 5. The hop's leak and the contact.
  * `cr`, `turnAbout`, `turnAbout_two`  One hop's turn of the spin about axis `a` by `φ = w k_a`;
                             about `z` it is `Contact.turnZ`.
  * `hop_axis_dot`           The hop keeps `n · R n = 1 - (1 - n_a²)(1 - cos φ)` along `n`.
  * `lossChance`, `lossChance_eq`  The chance that a width-zero read along `n` after the hop finds
                             the thing gone, `(1 - n · R n) / 2 = (1 - n_a²)(1 - cos φ) / 2`.
  * `contactVec`, `contactVec_is_contactBeat`  `WordCost.contactBeat`'s formula on the read's
                             vectors, the same formula on every inner product space.
  * `turnAbout_smul`, `hop_read_scale`  A hop then a width-zero read (`Read.read n 0`) on `c n`
                             returns `c (1 - 2 L) n`.
  * `hop_read_is_contact`    **(a), proved in this form.** A hop then a width-zero read along `n`,
                             on the thing along `n`, is `contactBeat`'s formula with chance the loss
                             chance `L`, carriage the identity, and the contact along `-n`.
  * `hop_read_is_contact_neg` From `-n` the chance is the same `L`: the read's chance does not
                             depend on what earlier reads found.
  * `colour`, `colour_sq`, `colour_unit`  The colour axis `(1, 1, 1) / sqrt 3`, `n_a² = 1/3`.
  * `colour_loss_is_leak`    On the colour axis the loss chance is `ReadLeak.leak`,
                             `(1 - cos (w k_a)) / 3`.
  * `beat_loss_sum`          **(b), proved.** The fifteen hops' loss chances add to `G k / 3`.
  * `readsAfterHops`, `reads_after_hops`  The mean state over the beat: the thing stays on the
                             colour axis with its length multiplied by `prod_t (1 - 2 leak_t)`.
  * `hop_read_not_pump_form` The form with the hop as carriage and the contact along `n` fails at
                             every chance: on the colour axis, for the half-turn about `z`.
  * `one_function`           **(c), on two named hypotheses.** With `H_mass` and `H_pump`, the mass
                             in `MirrorCarrier.node_carrier`, the pump and the leak are one function,
                             `G k / 3`, and the node's carrier is its sign times the mixing by the
                             pump.

  Which identifications are proved and which are hypotheses.
  * Proved: the leak is a contact. A hop and then a width-zero colour read, on the thing along the
    axis, is `contactBeat`'s formula with chance exactly the hop's leak (`hop_read_is_contact`,
    `colour_loss_is_leak`), and the chances add over the beat to `G k / 3` (`beat_loss_sum`). The
    width-zero read is `Read.read n 0`, the same object as `Contact.beat`'s read at keep `0`.
  * Proved, and different from the brief's form: the contact the read makes is along `-n`, the
    read's other outcome, with the identity as carriage; it removes the thing. The pump of
    `WordCost.pump_is_contact` makes the thing anew along `n` with the beat as carriage. The form
    with the hop as carriage and the contact along `n` fails at every chance
    (`hop_read_not_pump_form`). So the leak is the rate of the contact that takes the thing, and
    the pump is the rate of the contact that puts it back.
  * Hypothesis `H_pump`: the pump's strength `a(k)` is the beat's summed leak. The pump that holds
    a word against this read at that strength is what the hypothesis names; nothing in `WordCost`
    or `ReadLeak` fixes it.
  * Hypothesis `H_mass`: HAND-5's mass at `λ = 1`, `m(k) = G(k) / 3` (its stake's R-ONE). In
    `MirrorCarrier` the mass is the angle `θ = m / 2`, free in the file.
  * Not defined in the record: an average over the read's outcomes. "Summed over the beat" is
    proved as the sum of the per-hop chances, which is the expected count of reads that find the
    thing gone once a probability over the outcomes is set; the chance does not depend on the
    earlier outcomes (`hop_read_is_contact_neg`). The mean state's length is the product
    `prod_t (1 - 2 leak_t)` (`reads_after_hops`), whose first order is `1 - (2/3) G k`.

  Part 6. The meeting, the take, and the put-back (`Meeting.lean`).
  * `taken_goes_to_joint`, `taken_goes_to_joint_partner`  From two things that hold nothing
                             between them, what the thing loses across the line in one meeting,
                             `(tx² + ty²) s² (1 - pz²)`, is exactly what its joint numbers `xz`, `yz`
                             gain; the partner's loss, `(px² + py²) s² (1 - tz²)`, is what `zx`, `zy`
                             gain. The taken part goes to what the two hold between them.
  * `let_go_drops`           Letting the partner go replaces those joint numbers by products of the
                             thing's own across part and the fresh partner's along part: the gain is
                             dropped.
  * `let_go_never_puts_back` With the partner let go, the thing's across part never grows.
  * `thingVec`, `meeting_is_read`  Seen from one side, a meeting with a partner across the line
                             (`pz = 0`) is `Read.read` along `z` with keep `c`.
  * `meeting_after_hop_is_contact`  At the quarter turn (`c = 0`, `s = 1`: width zero), a hop about
                             `x` by `φ` and then the meeting is part 5's taking contact, chance
                             `(1 - cos φ) / 2`.
  * `meeting_is_not_pump`    No meeting is the pump: a meeting keeps the along-line part
                             (`Meeting.meet_along`), and the pump's contact with chance `a ≠ 0` moves
                             it.
  * `meet_meet`              Two meetings are one meeting at the summed angle.
  * `kept_partner_puts_back` With the partner kept, the next quarter-turn meeting puts back whole
                             what the first took: the put-back comes at the take's own strength,
                             and it is the take run on, the step's reversibility, not the pump.
  * `balance_every_pump`, `balance_two_pumps`  For a beat that shortens the thing by `λ`, every pump
                             strength `a` holds a length at rest at which what it puts back equals
                             what the beat takes; at `λ = 1/2` the pumps `1/4` and `1/2` both do.
                             Balance does not fix the strength.

  What part 6 gives about `H_pump`. Not discharged. The meeting is the taking contact (proved);
  the taken part sits in the pair's joint numbers and the pair's whole is kept (proved); letting
  the partner go drops it, and the thing's across part never comes back (proved). With the partner kept, the next meeting
  puts the taken part back whole, at the take's own strength (proved); that put-back keeps the
  along-line part, so it is the take undone, not `WordCost`'s pump. The meeting
  cannot be the put-back contact, because it keeps the along-line part (proved). Balance between
  put-back and take holds at every pump strength (proved), so a conservation or balance
  statement alone gives no strength. Missing: a definition of the put-back contact in the walk
  (which step, with which partner, acting off the read's line), and a theorem giving its strength
  in units of the hop's turn. Also missing for the colour read: `Meeting`'s line is `z`; the
  meeting along the colour axis needs the pair written in a turned frame.
-/
import Mathlib.Analysis.Complex.ExponentialBounds
import CIRISHolon.Contact
import CIRISHolon.ThirdShare
import CIRISHolon.Tower
import CIRISHolon.WordCost
import CIRISHolon.ReadLeak
import CIRISHolon.MirrorCarrier
import CIRISHolon.Meeting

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

/-! ## Part 5. The hop's leak and the contact. -/

/-- The cross product on the read's vectors. -/
def cr (u v : Vec) : Vec :=
  ![u 1 * v 2 - u 2 * v 1, u 2 * v 0 - u 0 * v 2, u 0 * v 1 - u 1 * v 0]

/-- One hop's turn of the spin: the turn about axis `a` by the angle `φ` (Rodrigues' form). A
    sub-step of `w` half-cells on axis `a` at momentum `k` turns the spin by `φ = w k_a`
    (`OrderBlind.rot` at the half-angle `w k_a / 2`). -/
noncomputable def turnAbout (a : Fin 3) (φ : ℝ) (v : Vec) : Vec :=
  fun i => Real.cos φ * v i + (1 - Real.cos φ) * v a * unit a i + Real.sin φ * cr (unit a) v i

/-- **The hop about `z` is `Contact.turnZ`.** -/
theorem turnAbout_two (φ : ℝ) (v : Vec) : turnAbout 2 φ v = turnZ φ v := by
  funext i
  fin_cases i <;> simp [turnAbout, unit, cr] <;> ring

/-- What the hop keeps along `n`: `n · R n = 1 - (1 - n_a²)(1 - cos φ)`. -/
theorem hop_axis_dot (n : Vec) (hn : dot n n = 1) (a : Fin 3) (φ : ℝ) :
    dot n (turnAbout a φ n) = 1 - (1 - n a ^ 2) * (1 - Real.cos φ) := by
  have e : dot n (turnAbout a φ n) = Real.cos φ * dot n n + (1 - Real.cos φ) * n a ^ 2 := by
    fin_cases a <;> simp [dot, turnAbout, unit, cr] <;> ring
  rw [e, hn]
  ring

/-- The chance that a width-zero read along `n` after the hop finds the thing gone: the weight of
    the read's other outcome, `(1 - n · R n) / 2`. -/
noncomputable def lossChance (n : Vec) (a : Fin 3) (φ : ℝ) : ℝ :=
  (1 - n a ^ 2) * (1 - Real.cos φ) / 2

theorem lossChance_eq (n : Vec) (hn : dot n n = 1) (a : Fin 3) (φ : ℝ) :
    lossChance n a φ = (1 - dot n (turnAbout a φ n)) / 2 := by
  rw [hop_axis_dot n hn, lossChance]
  ring

/-- `WordCost.contactBeat`'s formula on the read's vectors: with chance `c` a contact makes the
    thing anew along `t`; otherwise `M` carries it. (`WordCost.contactBeat` is stated on an inner
    product space; `Read.Vec` carries the sup norm, so the formula is restated here, unchanged.) -/
def contactVec (M : Vec → Vec) (t : Vec) (c : ℝ) (f : Vec) : Vec := c • t + (1 - c) • M f

/-- The formula is `WordCost.contactBeat`'s, on every inner product space. -/
theorem contactVec_is_contactBeat {E : Type*} [NormedAddCommGroup E] [InnerProductSpace ℝ E]
    (M : E → E) (t : E) (c : ℝ) (f : E) :
    WordCost.contactBeat M t c f = c • t + (1 - c) • M f := rfl

/-- The hop is linear along `n`. -/
theorem turnAbout_smul (a : Fin 3) (φ c : ℝ) (v : Vec) :
    turnAbout a φ (c • v) = c • turnAbout a φ v := by
  funext i
  fin_cases i <;> fin_cases a <;> simp [turnAbout, unit, cr] <;> ring

/-- **A hop then a width-zero read, on a thing along the read's axis.** The thing at `c n` comes
    back along `n`, its length multiplied by `1 - 2 L`, with `L` the loss chance. -/
theorem hop_read_scale (n : Vec) (hn : dot n n = 1) (a : Fin 3) (φ c : ℝ) :
    Read.read n 0 (turnAbout a φ (c • n)) = (c * (1 - 2 * lossChance n a φ)) • n := by
  rw [turnAbout_smul]
  have hd : dot n (c • turnAbout a φ n) = c * dot n (turnAbout a φ n) := by
    simp only [dot, Pi.smul_apply, smul_eq_mul]
    ring
  funext i
  simp only [Read.read, Pi.smul_apply, smul_eq_mul]
  rw [hd, hop_axis_dot n hn, lossChance]
  ring

/-- **(a) The single hop, as a contact.** A hop and then a width-zero read along `n`, on the
    thing along `n`, is `contactBeat`'s formula with chance the loss chance `L`, the carriage the
    identity, and the contact making the thing anew along `-n`, the read's other outcome. -/
theorem hop_read_is_contact (n : Vec) (hn : dot n n = 1) (a : Fin 3) (φ : ℝ) :
    Read.read n 0 (turnAbout a φ n) = contactVec id (-n) (lossChance n a φ) n := by
  have h := hop_read_scale n hn a φ 1
  rw [one_smul] at h
  rw [h]
  funext i
  simp only [contactVec, Pi.smul_apply, Pi.add_apply, Pi.neg_apply, smul_eq_mul, id]
  ring

/-- From the other outcome the chance is the same: the thing at `-n` is made anew along `n` with
    the same chance `L`. The chance a hop's read finds the thing gone does not depend on what the
    earlier reads found. -/
theorem hop_read_is_contact_neg (n : Vec) (hn : dot n n = 1) (a : Fin 3) (φ : ℝ) :
    Read.read n 0 (turnAbout a φ (-n)) = contactVec id n (lossChance n a φ) (-n) := by
  have h := hop_read_scale n hn a φ (-1)
  rw [neg_one_smul] at h
  rw [h]
  funext i
  simp only [contactVec, Pi.smul_apply, Pi.add_apply, Pi.neg_apply, smul_eq_mul, id]
  ring

/-- The colour axis `(1, 1, 1) / sqrt 3`. -/
noncomputable def colour : Vec := fun _ => 1 / Real.sqrt 3

theorem colour_sq (a : Fin 3) : colour a ^ 2 = 1 / 3 := by
  simp only [colour, div_pow, one_pow, Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 3)]

theorem colour_unit : dot colour colour = 1 := by
  have h := colour_sq
  simp only [dot, ← sq, h]
  norm_num

/-- **On the colour axis the loss chance is `ReadLeak.leak`.** For the hop `t` (axis `t.1`,
    `t.2` half-cells) at momentum `k`, the chance is `(1 - cos (t.2 k_{t.1})) / 3`. -/
theorem colour_loss_is_leak (k : Fin 3 → ℝ) (t : Fin 3 × ℕ) :
    lossChance colour t.1 ((t.2 : ℝ) * k t.1) = ReadLeak.leak k t := by
  rw [ReadLeak.colour_leak, lossChance, colour_sq]
  unfold ReadLaw.hopTurn
  ring

/-- **(b) The sum over the beat.** The fifteen hops' loss chances on the colour axis add to
    `G k / 3` (`ReadLeak.beat_leak`). -/
theorem beat_loss_sum (k : Fin 3 → ℝ) :
    (OrderBlind.subs.map (fun t => lossChance colour t.1 ((t.2 : ℝ) * k t.1))).sum
      = ReadLaw.G k / 3 := by
  have : OrderBlind.subs.map (fun t => lossChance colour t.1 ((t.2 : ℝ) * k t.1))
      = OrderBlind.subs.map (ReadLeak.leak k) := by
    apply List.map_congr_left
    intro t _
    exact colour_loss_is_leak k t
  rw [this, ReadLeak.beat_leak]

/-- The hops of a list in time order, each followed by a width-zero read along the colour axis. -/
noncomputable def readsAfterHops (k : Fin 3 → ℝ) : List (Fin 3 × ℕ) → Vec → Vec
  | [], v => v
  | t :: l, v => readsAfterHops k l (Read.read colour 0 (turnAbout t.1 ((t.2 : ℝ) * k t.1) v))

/-- **The mean state over the beat.** Started along the colour axis, the beat of fifteen hops,
    each read, leaves the thing along the axis with its length multiplied by
    `prod_t (1 - 2 leak_t)`. -/
theorem reads_after_hops (k : Fin 3 → ℝ) (l : List (Fin 3 × ℕ)) (c : ℝ) :
    readsAfterHops k l (c • colour)
      = (c * (l.map (fun t => 1 - 2 * ReadLeak.leak k t)).prod) • colour := by
  induction l generalizing c with
  | nil => simp [readsAfterHops]
  | cons t l ih =>
    simp only [readsAfterHops, List.map_cons, List.prod_cons]
    rw [hop_read_scale colour colour_unit, colour_loss_is_leak, ih]
    congr 1
    ring

/-- **A turning hop is not the pump.** On the colour axis, the hop about `z` by a half-turn
    followed by the read is not `contactBeat`'s formula with the hop as the carriage and the
    contact along `n`, at any chance `c`: the formula keeps the part of the turned vector off the
    axis, and the read keeps none. -/
theorem hop_read_not_pump_form (c : ℝ) :
    Read.read colour 0 (turnAbout 2 Real.pi colour)
      ≠ contactVec (turnAbout 2 Real.pi) colour c colour := by
  intro h
  have h2 := congrFun h 2
  have hl := hop_read_is_contact colour colour_unit 2 Real.pi
  rw [hl] at h2
  have hL : lossChance colour 2 Real.pi = 2 / 3 := by
    rw [lossChance, colour_sq, Real.cos_pi]
    norm_num
  have ht : turnAbout 2 Real.pi colour 2 = colour 2 := by
    simp [turnAbout, unit, cr]
    ring
  simp only [contactVec, Pi.add_apply, Pi.smul_apply, Pi.neg_apply, smul_eq_mul, id, hL, ht] at h2
  have hpos : 0 < colour 2 := by
    simp only [colour]
    positivity
  nlinarith

/-- **(c) One function of `k`, on two named hypotheses.** HAND-5's mass at `λ = 1`
    (`H_mass : m k = G k / 3`, the stake's R-ONE) and the pump's strength read as the beat's summed
    loss chance (`H_pump`) make the mass, the pump and the leak one function: `G k / 3`. With the
    mass in the node's carrier (`MirrorCarrier.node_carrier`, `θ = m / 2`), the carrier at the node
    is the node's sign times the mixing by the pump. -/
theorem one_function {ι : Type*} [Fintype ι] [DecidableEq ι] (m a : (Fin 3 → ℝ) → ℝ)
    (H_mass : ∀ k, m k = ReadLaw.G k / 3)
    (H_pump : ∀ k,
      a k = (OrderBlind.subs.map (fun t => lossChance colour t.1 ((t.2 : ℝ) * k t.1))).sum)
    (s : ℂ) (k : Fin 3 → ℝ) :
    m k = a k ∧ a k = (OrderBlind.subs.map (ReadLeak.leak k)).sum ∧
      a k = ReadLaw.G k / 3 ∧
      MirrorCarrier.carrier ((s • 1 : Matrix ι ι ℂ)) (s • 1) (m k / 2)
        = s • MirrorCarrier.mix (a k) := by
  have ha : a k = ReadLaw.G k / 3 := by rw [H_pump, beat_loss_sum]
  refine ⟨by rw [H_mass, ha], by rw [ha, ReadLeak.beat_leak], ha, ?_⟩
  rw [MirrorCarrier.node_carrier, H_mass, ha,
    show 2 * (ReadLaw.G k / 3 / 2) = ReadLaw.G k / 3 by ring]

/-! ## Part 6. The meeting, the take, and the put-back. -/

/-- **Where the thing's taken part goes.** From two things that hold nothing between them, what the
    thing loses across the line in one meeting is exactly what the two joint numbers of its across
    part with the partner's along part (`xz`, `yz`) gain, and it is `(tx² + ty²) s² (1 - pz²)`. -/
theorem taken_goes_to_joint (c s tx ty tz px py pz : ℝ) (h : c ^ 2 + s ^ 2 = 1) :
    (tx ^ 2 + ty ^ 2) - Meeting.acrossThing (Meeting.meet c s (Meeting.product tx ty tz px py pz))
      = ((Meeting.meet c s (Meeting.product tx ty tz px py pz)).xz ^ 2
          + (Meeting.meet c s (Meeting.product tx ty tz px py pz)).yz ^ 2)
        - ((tx * pz) ^ 2 + (ty * pz) ^ 2) ∧
    (tx ^ 2 + ty ^ 2) - Meeting.acrossThing (Meeting.meet c s (Meeting.product tx ty tz px py pz))
      = (tx ^ 2 + ty ^ 2) * s ^ 2 * (1 - pz ^ 2) := by
  simp only [Meeting.acrossThing, Meeting.meet, Meeting.product]
  constructor
  · linear_combination (-(tx ^ 2 + ty ^ 2) * (1 + pz ^ 2)) * h
  · linear_combination (-(tx ^ 2 + ty ^ 2)) * h

/-- **And the partner's.** What the partner loses across the line goes to the joint numbers
    `zx`, `zy`, and it is `(px² + py²) s² (1 - tz²)`. -/
theorem taken_goes_to_joint_partner (c s tx ty tz px py pz : ℝ) (h : c ^ 2 + s ^ 2 = 1) :
    (px ^ 2 + py ^ 2) - Meeting.acrossPartner (Meeting.meet c s (Meeting.product tx ty tz px py pz))
      = ((Meeting.meet c s (Meeting.product tx ty tz px py pz)).zx ^ 2
          + (Meeting.meet c s (Meeting.product tx ty tz px py pz)).zy ^ 2)
        - ((tz * px) ^ 2 + (tz * py) ^ 2) ∧
    (px ^ 2 + py ^ 2) - Meeting.acrossPartner (Meeting.meet c s (Meeting.product tx ty tz px py pz))
      = (px ^ 2 + py ^ 2) * s ^ 2 * (1 - tz ^ 2) := by
  simp only [Meeting.acrossPartner, Meeting.meet, Meeting.product]
  constructor
  · linear_combination (-(px ^ 2 + py ^ 2) * (1 + tz ^ 2)) * h
  · linear_combination (-(px ^ 2 + py ^ 2)) * h

/-- **Letting the partner go drops what was taken.** After the partner is let go for a fresh one
    `f`, the thing's joint numbers with the new partner are products of its own across part and
    `fz`: the gain of the meeting is not among them. -/
theorem let_go_drops (q : Meeting.Pair) (fx fy fz : ℝ) :
    (Meeting.letGo q fx fy fz).xz ^ 2 + (Meeting.letGo q fx fy fz).yz ^ 2
      = Meeting.acrossThing q * fz ^ 2 := by
  simp only [Meeting.letGo, Meeting.product, Meeting.acrossThing]
  ring

/-- **Meeting after meeting with fresh partners, nothing comes back.** With the partner let go,
    the thing's across part after the meeting is no longer than before. -/
theorem let_go_never_puts_back (c s tx ty tz px py pz fx fy fz : ℝ) (h : c ^ 2 + s ^ 2 = 1)
    (hw : pz ^ 2 ≤ 1) :
    Meeting.acrossThing (Meeting.letGo (Meeting.meet c s (Meeting.product tx ty tz px py pz)) fx fy fz)
      ≤ tx ^ 2 + ty ^ 2 := by
  rw [Meeting.let_go_loses]
  have hf := Meeting.meet_fades c s pz h hw
  have h0 : 0 ≤ tx ^ 2 + ty ^ 2 := by positivity
  nlinarith

/-- The thing's own vector in a pair. -/
def thingVec (q : Meeting.Pair) : Vec := ![q.tx, q.ty, q.tz]

/-- **Seen from one side, a meeting with a partner across the line is the read.** From two things
    that hold nothing between them, with the partner holding nothing along the line (`pz = 0`),
    the thing's vector after the meeting is `Read.read` along `z` with keep `c`. -/
theorem meeting_is_read (c s : ℝ) (v : Vec) (px py : ℝ) :
    thingVec (Meeting.meet c s (Meeting.product (v 0) (v 1) (v 2) px py 0))
      = Read.read (unit 2) c v := by
  funext i
  fin_cases i <;> simp [thingVec, Meeting.meet, Meeting.product, Read.read, dot, unit]
  ring

/-- **At a quarter turn, after a hop, the meeting is part 5's taking contact.** With `c = 0`,
    `s = 1` (the read that writes one bit, width zero) and the partner across the line, a hop about
    `x` by `φ` and then the meeting, on the thing along the line, is `contactBeat`'s formula with
    the identity carrying, the contact along `-z`, and chance the loss chance `(1 - cos φ) / 2`. -/
theorem meeting_after_hop_is_contact (φ px py : ℝ) :
    thingVec (Meeting.meet 0 1 (Meeting.product (turnAbout 0 φ (unit 2) 0)
        (turnAbout 0 φ (unit 2) 1) (turnAbout 0 φ (unit 2) 2) px py 0))
      = contactVec id (-(unit 2)) (lossChance (unit 2) 0 φ) (unit 2) ∧
    lossChance (unit 2) 0 φ = (1 - Real.cos φ) / 2 := by
  refine ⟨?_, ?_⟩
  · rw [meeting_is_read]
    exact hop_read_is_contact (unit 2) (unit_dot_unit 2) 0 φ
  · simp [lossChance, unit]

/-- **No meeting is the pump.** A meeting keeps the thing's along-line part (`Meeting.meet_along`),
    and the pump's contact along the line with chance `a ≠ 0` moves it: at the thing that holds
    nothing, the meeting leaves `0` along the line and the pump puts `a` there. -/
theorem meeting_is_not_pump (a : ℝ) (ha : a ≠ 0) (c s px py pz : ℝ) :
    thingVec (Meeting.meet c s (Meeting.product 0 0 0 px py pz)) ≠ contactVec id (unit 2) a 0 := by
  intro h
  have h2 := congrFun h 2
  simp [thingVec, Meeting.meet, Meeting.product, contactVec, unit] at h2
  exact ha h2.symm

/-- **Balance holds at every pump.** For a thing along `n` whose beat shortens it by `λ`, and the
    pump of `WordCost.contactBeat` at any strength `a` with `1 - (1 - a) λ ≠ 0`, the held length
    `ℓ = a / (1 - (1 - a) λ)` is at rest, and what the pump puts back, `a (1 - λ ℓ)`, equals what
    the beat takes, `(1 - λ) ℓ`. Balance alone does not fix the pump's strength. -/
theorem balance_every_pump (a l : ℝ) (hd : 1 - (1 - a) * l ≠ 0) :
    WordCost.contactBeat (fun x : ℝ => l * x) 1 a (a / (1 - (1 - a) * l)) = a / (1 - (1 - a) * l) ∧
    a * (1 - l * (a / (1 - (1 - a) * l))) = (1 - l) * (a / (1 - (1 - a) * l)) := by
  unfold WordCost.contactBeat
  simp only [smul_eq_mul, mul_one]
  constructor
  · field_simp
    ring
  · linear_combination -(div_mul_cancel₀ a hd)

/-- **Two pumps, both balanced.** At the beat's factor `λ = 1/2`, the pumps `a = 1/4` and
    `a = 1/2` each hold a length at rest with put-back equal to take, and the two lengths differ. -/
theorem balance_two_pumps :
    (WordCost.contactBeat (fun x : ℝ => (1 / 2) * x) 1 (1 / 4) (2 / 5) = 2 / 5 ∧
      (1 / 4 : ℝ) * (1 - (1 / 2) * (2 / 5)) = (1 - 1 / 2) * (2 / 5)) ∧
    (WordCost.contactBeat (fun x : ℝ => (1 / 2) * x) 1 (1 / 2) (2 / 3) = 2 / 3 ∧
      (1 / 2 : ℝ) * (1 - (1 / 2) * (2 / 3)) = (1 - 1 / 2) * (2 / 3)) ∧
    (2 / 5 : ℝ) ≠ 2 / 3 := by
  unfold WordCost.contactBeat
  norm_num

/-- **Two meetings are one meeting at the summed angle.** -/
theorem meet_meet (c s c' s' : ℝ) (q : Meeting.Pair) :
    Meeting.meet c' s' (Meeting.meet c s q) = Meeting.meet (c' * c - s' * s) (s' * c + c' * s) q := by
  ext <;> simp only [Meeting.meet] <;> ring

/-- **With the partner kept, the next meeting puts back what the first took.** Two meetings at the
    quarter turn (width zero) are the half turn, which leaves every across part as it was. From two
    things that hold nothing between them, the first takes the thing's across part down to
    `(tx² + ty²) pz²`, and the second puts it back whole. -/
theorem kept_partner_puts_back (tx ty tz px py pz : ℝ) :
    Meeting.acrossThing (Meeting.meet 0 1 (Meeting.product tx ty tz px py pz))
      = (tx ^ 2 + ty ^ 2) * pz ^ 2 ∧
    Meeting.acrossThing (Meeting.meet 0 1 (Meeting.meet 0 1 (Meeting.product tx ty tz px py pz)))
      = tx ^ 2 + ty ^ 2 := by
  constructor
  · rw [Meeting.meet_across_thing]
    ring
  · rw [meet_meet]
    simp only [Meeting.acrossThing, Meeting.meet, Meeting.product]
    ring

end CIRISHolon.ClosedGroup
