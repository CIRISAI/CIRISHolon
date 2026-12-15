/-
CIRISHolon.GaugeCarryPaid: the unified coupling carried from the cell to the meeting scale, with the
hypotheses of `ForceWholeCarry.no_run_on` discharged.

`ForceWholeCarry.no_run_on` gives `g = 1/2` and `1/alpha_U = 8 pi` at every scale of an interval on two
hypotheses: `hm`, the sixteen one multiplet of the act at every scale of it, and `hone`, the whole at every
scale of it. This file states what each is on the interval from the meeting scale `M*` to the cell, and proves
the carry from them.

THE PREMISES (each a definition, a theorem on the record, or the ruled principle).

  * The act at a scale (definition, `act`). The unified group is broken at one scale `v`: at and above `v`
    the act takes every word of the sixteen with one coupling, `g mu t^2` (the first-order form,
    `ForceWhole.coupling`, one angle for the whole multiplet); below `v` the act is any broken act `s mu`.
    The meeting scale is the scale at which the forces meet, so it is the scale at which the unified group
    breaks: `v = M*` (the record places the meeting at `M* = v_u^2 / m1`, `TABLE_ROWS1_NOTE.md` section 1;
    the group is SO(10), GROUP-1, 4 of 132; the sixteen its home of a generation, SIXTEEN-FORCED-1).
    With it `hm` holds at every scale of `[M*, cell]` (`one_multiplet_above`).
  * Holonomics at every scale (ruled by the research lead 2026-12-13, `conformance/unify/FORCE_WHOLE.md`):
    a record is written whole into its cell at every scale. For the act it is the form ruled at the cell,
    `ForceWholeJoin.chain_first_order`'s `hfill` (`EndToEnd.Ruled.act_fills`): the act's count of words
    times the step's `log 16` fills `log 16` (`WritesWhole`). With `ForceWholeJoin.capacity_fill` it is
    `hone` (`writes_whole_iff`), and at the cell it is the cell's own statement (`cell_form`).
  * The one-loop coefficient between two scales (definition, `oneLoopCoeff`): the form of
    `ForceWholeCarry.b_zero`'s `hrun`, read off as a definition.

PROVED.

  * `one_multiplet_above`  The act is one multiplet at every scale at or above the breaking scale.
  * `writes_whole_iff`     The act written whole is the whole: `sumOver p = 1`.
  * `cell_form`            On one multiplet the count is `8 (g/4)`, the cell's `act_fills` form.
  * `carry_paid`           Holonomics at every scale, the group broken at `M*`, `M* <= cell`: at every
                           scale of `[M*, cell]` `g = 1/2` and `4 pi / g = 8 pi`; at `M*` the same, equal
                           to the cell's; and the one-loop coefficient from `M*` to the cell is zero.
  * `carry_meets_cell`     The coupling at `M*` is the cell's derived `ForceWhole.coupling` on colour's
                           axis, `1/2`, from the cell's own premise (`chain_first_order`).
  * `b_zero_paid`          Every one-loop running between two distinct scales of `[M*, cell]` has `b = 0`
                           (`ForceWholeCarry.b_zero` with `hm` and `hone` discharged).
  * `meeting_scale`        `M* = 174.10^2 / 2.2404e-12` GeV lies in `(1.3528e16, 1.3530e16)`, below the
                           cell `1.22089e19 / 1.110` GeV.
  * `room_holds_zero`      HALF-1's room `|b_U| <= 0.111` holds the frame's `b_U = 0`; the three sixteens'
                           `b = -18` lies `162` times beyond it.
  * `three_sixteens_off`   Carried down by `b = -18` over more than `6.70` e-folds, `8 pi` lands below
                           `6.2` at `M*`, against HALF-1's `25.2511`; `8 pi` itself lies within `0.12` of it.
  * `wall_above_eight_pi`  CARRY-WALL-1's lowest floor `25.3554` lies above `8 pi`: no root at the wall's
                           cutoff.

Credit: a unified coupling that does not run above the unification scale is the finite-unification
condition, Kapetanakis, Mondragon and Zoupanos, hep-ph/9210218; Jones and Raby, Phys. Lett. B 143, 137
(1984); Heinemeyer, Mondragon, Tracas and Zoupanos, arXiv:1904.00410. The value `alpha_GUT = 1/8 pi` at the
unification scale: Pronin and Stepanyantz, arXiv:hep-th/9803256. Convergent findings; the close relatives are in
`conformance/unify/GAUGE_CARRY_PAID.md`, "Prior art and convergent findings".
-/
import CIRISHolon.ForceWholeCarry

namespace CIRISHolon.GaugeCarryPaid

open CIRISHolon CIRISHolon.ForceWholeCarry

/-- **The act at a scale.** The unified group broken at `v`: at and above `v` one coupling `g mu` on every
    word of the sixteen at first order; below `v` the broken act `s mu`. -/
noncomputable def act (v : ℝ) (g : ℝ → ℚ) (s : ℝ → ℚ → ℚ → ℚ) (μ : ℝ) : ℚ → ℚ → ℚ :=
  if v ≤ μ then fun _ t => g μ * (t * t) else s μ

/-- **`hm` discharged.** At and above the breaking scale the act is one multiplet. -/
theorem one_multiplet_above (v : ℝ) (g : ℝ → ℚ) (s : ℝ → ℚ → ℚ → ℚ) (μ : ℝ) (h : v ≤ μ) :
    OneMultiplet (act v g s μ) (g μ) := by
  intro q t
  simp [act, h]

/-- **Holonomics at a scale,** in the form ruled at the cell (`chain_first_order`'s `hfill`): the act's
    count of words times the step's `log 16` fills `log 16`. -/
def WritesWhole (p : ℚ → ℚ → ℚ) : Prop :=
  ((Whole.sumOver p : ℚ) : ℝ) * Real.log 16 = Real.log 16

/-- **`hone` discharged.** The act written whole is the whole on the sixteen. -/
theorem writes_whole_iff (p : ℚ → ℚ → ℚ) : WritesWhole p ↔ Whole.sumOver p = 1 := by
  constructor
  · intro h
    have h1 := ForceWholeJoin.capacity_fill _ h
    exact_mod_cast h1
  · intro h
    simp [WritesWhole, h]

/-- **The cell's form.** On one multiplet the count of words is `8 (g / 4)`: the eight words of charge
    `1/2`, each taken with `g / 4`, as in `Ruled.act_fills`. -/
theorem cell_form (g : ℚ) : Whole.sumOver (fun _ t => g * (t * t)) = 8 * (g / 4) := by
  rw [ForceWhole.sumOver_form g (fun _ t => t * t), Whole.isospin_sq]
  ring

/-- **The one-loop coefficient between two scales,** read off the form `1/alpha (mu) = 1/alpha (mu0)
    - b / (2 pi) log (mu / mu0)` with `1/alpha = 4 pi / g`. -/
noncomputable def oneLoopCoeff (g : ℝ → ℚ) (μ₀ μ : ℝ) : ℝ :=
  -(2 * Real.pi) * (4 * Real.pi / ((g μ : ℚ) : ℝ) - 4 * Real.pi / ((g μ₀ : ℚ) : ℝ)) / Real.log (μ / μ₀)

/-- **The carry, paid.** Holonomics at every scale and the unified group broken at `M*`, with `M*` at or
    below the cell: at every scale of `[M*, cell]` the coupling is `1/2` and `1/alpha = 8 pi`; at `M*` the
    same, equal to the cell's; the one-loop coefficient from `M*` to the cell is zero. -/
theorem carry_paid (Mstar cell : ℝ) (hle : Mstar ≤ cell) (g : ℝ → ℚ) (s : ℝ → ℚ → ℚ → ℚ)
    (hol : ∀ μ, WritesWhole (act Mstar g s μ)) :
    (∀ μ ∈ Set.Icc Mstar cell, g μ = 1 / 2 ∧ 4 * Real.pi / ((g μ : ℚ) : ℝ) = 8 * Real.pi) ∧
    g Mstar = 1 / 2 ∧ 4 * Real.pi / ((g Mstar : ℚ) : ℝ) = 8 * Real.pi ∧ g Mstar = g cell ∧
    oneLoopCoeff g Mstar cell = 0 := by
  have hm : ∀ μ ∈ Set.Icc Mstar cell, OneMultiplet (act Mstar g s μ) (g μ) :=
    fun μ hμ => one_multiplet_above Mstar g s μ hμ.1
  have hone : ∀ μ ∈ Set.Icc Mstar cell, Whole.sumOver (act Mstar g s μ) = 1 :=
    fun μ _ => (writes_whole_iff _).mp (hol μ)
  have hall := no_run_on (Set.Icc Mstar cell) (act Mstar g s) g hm hone
  have h0 := hall Mstar ⟨le_refl _, hle⟩
  have h1 := hall cell ⟨hle, le_refl _⟩
  refine ⟨hall, h0.1, h0.2, by rw [h0.1, h1.1], ?_⟩
  unfold oneLoopCoeff
  rw [h0.2, h1.2]
  simp

/-- **The meeting scale's coupling is the cell's.** With the cell's premise (the act writes the step whole
    at the cell, `chain_first_order`'s `hfill`, carried in the chain as `Ruled.act_fills`), the coupling the
    carry gives at `M*` is the cell's derived coupling on colour's axis. -/
theorem carry_meets_cell (Mstar cell : ℝ) (hle : Mstar ≤ cell) (g : ℝ → ℚ) (s : ℝ → ℚ → ℚ → ℚ)
    (hol : ∀ μ, WritesWhole (act Mstar g s μ)) (w A : ℝ)
    (hfill : (8 * (ForceWhole.coupling ClosedGroup.colour 0 (w * A) / 4)) * Real.log 16
      = Real.log 16) :
    ((g Mstar : ℚ) : ℝ) = ForceWhole.coupling ClosedGroup.colour 0 (w * A) ∧
      4 * Real.pi / ForceWhole.coupling ClosedGroup.colour 0 (w * A) = 8 * Real.pi := by
  have hc := ForceWholeJoin.chain_first_order 0 w A hfill
  have hp := (carry_paid Mstar cell hle g s hol).2.1
  refine ⟨?_, hc.2.1⟩
  rw [hc.1, hp]
  norm_num

/-- **`b_U = 0`, with `hm` and `hone` discharged.** Every one-loop running between two distinct positive
    scales of `[M*, cell]` has coefficient zero. -/
theorem b_zero_paid (Mstar cell : ℝ) (g : ℝ → ℚ) (s : ℝ → ℚ → ℚ → ℚ)
    (hol : ∀ μ, WritesWhole (act Mstar g s μ)) (b μ₀ μ : ℝ)
    (h₀ : μ₀ ∈ Set.Icc Mstar cell) (h : μ ∈ Set.Icc Mstar cell) (hpos₀ : 0 < μ₀) (hpos : 0 < μ)
    (hne : μ ≠ μ₀)
    (hrun : 4 * Real.pi / ((g μ : ℚ) : ℝ)
      = 4 * Real.pi / ((g μ₀ : ℚ) : ℝ) - b / (2 * Real.pi) * Real.log (μ / μ₀)) :
    b = 0 :=
  b_zero (Set.Icc Mstar cell) (act Mstar g s) g
    (fun ν hν => one_multiplet_above Mstar g s ν hν.1)
    (fun ν _ => (writes_whole_iff _).mp (hol ν)) b μ₀ μ h₀ h hpos₀ hpos hne hrun

/-- **The meeting scale and the cell.** `M* = v_u^2 / m1 = 174.10^2 / 2.2404e-12` GeV
    (`TABLE_ROWS1_NOTE.md`, from the horizon and the Higgs value) lies in `(1.3528e16, 1.3530e16)`, below
    the cell `E_Planck / 1.110 = 1.22089e19 / 1.110` GeV. -/
theorem meeting_scale :
    (1.3528e16 : ℝ) < 174.10 ^ 2 / 2.2404e-12 ∧ (174.10 : ℝ) ^ 2 / 2.2404e-12 < 1.3530e16 ∧
      (1.3530e16 : ℝ) < 1.22089e19 / 1.110 := by
  refine ⟨by norm_num, by norm_num, by norm_num⟩

/-- **HALF-1's room holds the frame's `b_U = 0`.** `|0| <= 0.111`; the three sixteens' `|-18|` exceeds
    `162` times the room. -/
theorem room_holds_zero : |(0 : ℝ)| ≤ 0.111 ∧ 162 * (0.111 : ℝ) < |(-18 : ℝ)| := by
  refine ⟨by norm_num, by norm_num [abs_of_neg]⟩

/-- **The three sixteens alone miss the meeting.** Carried down from `8 pi` by `b = -18` over more than
    `6.70` e-folds (`L = 6.7007`, the cell to `M*`), `1/alpha` at `M*` is below `6.2`, against HALF-1's
    DR-bar `25.2511`; `8 pi` itself lies within `0.12` of `25.2511`. -/
theorem three_sixteens_off (L : ℝ) (hL : 6.70 < L) :
    8 * Real.pi - 18 / (2 * Real.pi) * L < 6.2 ∧
      |(25.2511 : ℝ) - 8 * Real.pi| < 0.12 := by
  have hr := minimal_runs L hL
  have hp := Real.pi_lt_d2
  have hq := Real.pi_gt_d2
  refine ⟨by linarith, ?_⟩
  rw [abs_lt]
  constructor <;> nlinarith [Real.pi_gt_d6, Real.pi_lt_d6]

/-- **No root at the wall's cutoff.** CARRY-WALL-1's lowest floor, `F = 25.3554` (survivor 0), lies above
    `8 pi`, by more than `0.2`. -/
theorem wall_above_eight_pi : 8 * Real.pi + 0.2 < 25.3554 := by
  have hp := Real.pi_lt_d6
  linarith

end CIRISHolon.GaugeCarryPaid
