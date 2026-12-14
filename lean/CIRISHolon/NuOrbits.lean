/-
CIRISHolon.NuOrbits: the neutrino rule's rows under the walk's own CPT.

The neutrino rule (`Locks.ruleMass`, `Locks.lean` section 5) gives a pattern moving at `v`
along the line of a read at light's speed the mass `4 / (1 - v)^2`, the lightest one. Paper 2
gives the discrete components along an axis: `+-1` (periods 8, 16, 32), `+-3^(-1/2)` (periods
3 and 6) and `0` (period 4 at rest). That is five rows. The row at `+1` has `g = 1 - v = 0`: the
read never leaves it, and it is the heavy state (`conformance/unify/TABLE_ROWS1_NOTE.md`). The
other four would give four light states, `1`, `4`, `12 + 6 sqrt 3` and `12 - 6 sqrt 3`; the
fourth is NU-GAPS-1's R3.

The walk's CPT antiunitary is complex conjugation with the half-turn about the middle axis
(`TravelCPT.travel_transpose`): it carries momentum `(k₁, k₂, k₃)` to `(k₁, -k₂, k₃)`. This
file reads what that does to the rows.

Everything here is exact. Which row of the world is which neutrino is the business of the
record (`conformance/unify/NU_ORBITS.md`), not of this file.

PROVED.

  * `trace_middle_even`     The block at `(k₁, -k₂, k₃)` has the trace of the block at
                            `(k₁, k₂, k₃)`: the image has the frame's own turn.
  * `fromTrace_even`        Every quantity of the frame read from the block's trace (the
                            turn `ω` among them) is even in the middle momentum.
  * `middle_speed_flips`    So the CPT image moves at `-v` along the middle axis ...
  * `side_speed_kept`, `third_speed_kept`
                            ... and at the same `v` along the other two.
  * `halfTurn_involutive`   The half-turn undoes itself.
  * `middle_plane_kept`     A read's plane across the middle axis is carried to itself.
  * `side_plane_moved`, `side_plane_not_kept`
                            A plane across either other axis, at frame `t ≠ 0`, is carried to
                            the plane at `-t`: another read. So `Locks.antiparticle_frame`'s
                            hypothesis on the read (`theta U⁻¹ = U`, the frames' sequence held as
                            background) can hold for a moving plane only on the middle axis.
  * `cpt_v`, `cpt_cpt`, `cpt_fixed`
                            On that axis the image of a row is the row at `-v`; the map is an
                            involution; its one fixed row is the rest row.
  * `three_orbits`          The five rows fall into exactly three orbits:
                            `{+1, -1}`, `{+3^(-1/2), -3^(-1/2)}`, `{0}`.
  * `heavy_g_zero`          The row at `+1` has `g = 0`: the heavy state.
  * `rule_image_third`      The image of the third neutrino's row has the rule's mass
                            `12 - 6 sqrt 3`: R3 is the third read in antimatter's order.
  * `image_lightest_heavy`  The image of the lightest row is the heavy row.
  * `orbit_sum`, `orbit_product`
                            The third and its image are conjugates in `ℚ(sqrt 3)`: sum `24`,
                            product `36`.
  * `sum_reading_gap`, `product_reading_gap`
                            Read as their sum or their product, the gap ratio would be `115/3`
                            or `259/3`, against the matter-order member's `Locks.gapRatio`.
-/
import Mathlib.Analysis.Calculus.Deriv.Comp
import Mathlib.LinearAlgebra.Matrix.Trace
import Mathlib.Tactic
import CIRISHolon.Locks
import CIRISHolon.TravelCPT

namespace CIRISHolon.NuOrbits

open CIRISHolon Matrix

/-! ## 1. The image block has the frame's own turn -/

/-- **The image has the frame's own turn.** The block at `(k₁, -k₂, k₃)` has the trace of the
    block at `(k₁, k₂, k₃)`. -/
theorem trace_middle_even (k₁ k₂ k₃ : ℝ) :
    (TravelCPT.travel k₁ (-k₂) k₃).trace = (TravelCPT.travel k₁ k₂ k₃).trace := by
  rw [← Matrix.trace_transpose (TravelCPT.travel k₁ (-k₂) k₃), TravelCPT.travel_transpose]

/-- A quantity of the frame read from the travel block's trace. The frame's turn `ω` is one:
    the block has determinant one, and `cos ω` is half the real part of its trace. -/
def FromTrace (Ω : ℝ → ℝ → ℝ → ℝ) : Prop :=
  ∃ f : ℂ → ℝ, ∀ k₁ k₂ k₃ : ℝ, Ω k₁ k₂ k₃ = f (TravelCPT.travel k₁ k₂ k₃).trace

/-- Every quantity read from the trace is even in the middle momentum. -/
theorem fromTrace_even {Ω : ℝ → ℝ → ℝ → ℝ} (h : FromTrace Ω) (k₁ k₂ k₃ : ℝ) :
    Ω k₁ (-k₂) k₃ = Ω k₁ k₂ k₃ := by
  obtain ⟨f, hf⟩ := h
  rw [hf, hf, trace_middle_even]

/-- **The image moves the other way along the middle axis.** If the turn's slope in the middle
    momentum is `w` at `k₂`, it is `-w` at `-k₂`. -/
theorem middle_speed_flips {Ω : ℝ → ℝ → ℝ → ℝ} (h : FromTrace Ω) (k₁ k₂ k₃ w : ℝ)
    (hd : HasDerivAt (fun t => Ω k₁ t k₃) w k₂) :
    HasDerivAt (fun t => Ω k₁ t k₃) (-w) (-k₂) := by
  have hneg : HasDerivAt (fun t : ℝ => -t) (-1) (-k₂) := by
    simpa using (hasDerivAt_id (-k₂)).neg
  have hd' : HasDerivAt (fun t => Ω k₁ t k₃) w (-(-k₂)) := by simpa using hd
  have hc := hd'.comp (-k₂) hneg
  have e : ((fun t => Ω k₁ t k₃) ∘ fun t : ℝ => -t) = fun t => Ω k₁ t k₃ := by
    funext t
    show Ω k₁ (-t) k₃ = Ω k₁ t k₃
    exact fromTrace_even h k₁ t k₃
  rw [e] at hc
  simpa using hc

/-- Along the first axis the image keeps its speed. -/
theorem side_speed_kept {Ω : ℝ → ℝ → ℝ → ℝ} (h : FromTrace Ω) (k₁ k₂ k₃ w : ℝ)
    (hd : HasDerivAt (fun t => Ω t k₂ k₃) w k₁) :
    HasDerivAt (fun t => Ω t (-k₂) k₃) w k₁ := by
  have e : (fun t => Ω t (-k₂) k₃) = fun t => Ω t k₂ k₃ := by
    funext t
    exact fromTrace_even h t k₂ k₃
  rw [e]
  exact hd

/-- Along the third axis the image keeps its speed. -/
theorem third_speed_kept {Ω : ℝ → ℝ → ℝ → ℝ} (h : FromTrace Ω) (k₁ k₂ k₃ w : ℝ)
    (hd : HasDerivAt (fun t => Ω k₁ k₂ t) w k₃) :
    HasDerivAt (fun t => Ω k₁ (-k₂) t) w k₃ := by
  have e : (fun t => Ω k₁ (-k₂) t) = fun t => Ω k₁ k₂ t := by
    funext t
    exact fromTrace_even h k₁ k₂ t
  rw [e]
  exact hd

/-! ## 2. The read's plane under the half-turn -/

/-- The half-turn of space about the middle axis (axis index `1`). -/
def halfTurn (x : Fin 3 → ℝ) : Fin 3 → ℝ := ![-x 0, x 1, -x 2]

/-- The sites of a read's plane across axis `a` at frame `t`. -/
def plane (a : Fin 3) (t : ℝ) : Set (Fin 3 → ℝ) := {x | x a = t}

theorem halfTurn_involutive : Function.Involutive halfTurn := by
  intro x
  funext i
  fin_cases i <;> simp [halfTurn]

/-- **A plane across the middle axis is carried to itself.** -/
theorem middle_plane_kept (t : ℝ) : halfTurn ⁻¹' plane 1 t = plane 1 t := by
  ext x
  simp [halfTurn, plane]

/-- A plane across either other axis, at frame `t`, is carried to the plane at `-t`. -/
theorem side_plane_moved (a : Fin 3) (ha : a ≠ 1) (t : ℝ) :
    halfTurn ⁻¹' plane a t = plane a (-t) := by
  ext x
  fin_cases a
  · simp only [halfTurn, plane, Set.mem_preimage, Set.mem_setOf_eq]
    simp
    constructor <;> intro h <;> linarith
  · exact absurd rfl ha
  · simp only [halfTurn, plane, Set.mem_preimage, Set.mem_setOf_eq]
    simp
    constructor <;> intro h <;> linarith

/-- **So a moving plane across another axis is not carried to itself.** At any frame `t ≠ 0`
    its image is another plane. -/
theorem side_plane_not_kept (a : Fin 3) (ha : a ≠ 1) (t : ℝ) (ht : t ≠ 0) :
    halfTurn ⁻¹' plane a t ≠ plane a t := by
  intro h
  rw [side_plane_moved a ha t] at h
  have hx : (fun _ : Fin 3 => t) ∈ plane a t := by simp [plane]
  rw [← h] at hx
  simp [plane] at hx
  exact ht (by linarith)

/-! ## 3. The rows and their orbits -/

/-- The rule's five rows: the discrete components along the read's line. -/
inductive Row
  | fastWith
  | thirdWith
  | rest
  | thirdAgainst
  | fastAgainst
  deriving DecidableEq, Fintype

namespace Row

/-- The row's component along the read's line, in units of light's speed. -/
noncomputable def v : Row → ℝ
  | fastWith => 1
  | thirdWith => 1 / Real.sqrt 3
  | rest => 0
  | thirdAgainst => -(1 / Real.sqrt 3)
  | fastAgainst => -1

/-- The CPT image of a row, for a read across the middle axis. -/
def cpt : Row → Row
  | fastWith => fastAgainst
  | thirdWith => thirdAgainst
  | rest => rest
  | thirdAgainst => thirdWith
  | fastAgainst => fastWith

end Row

/-- The image of a row is the row at `-v`. -/
theorem cpt_v (r : Row) : r.cpt.v = -r.v := by
  cases r <;> simp [Row.v, Row.cpt]

theorem cpt_cpt (r : Row) : r.cpt.cpt = r := by
  cases r <;> rfl

/-- The one row the image fixes is the rest row. -/
theorem cpt_fixed (r : Row) : r.cpt = r ↔ r = Row.rest := by
  cases r <;> decide

/-- The orbits of the image on the five rows. -/
def orbits : Finset (Finset Row) :=
  Finset.univ.image (fun r : Row => ({r, r.cpt} : Finset Row))

/-- **Three orbits.** -/
theorem three_orbits : orbits.card = 3 := by decide

theorem orbits_eq :
    orbits = {{Row.fastWith, Row.fastAgainst}, {Row.thirdWith, Row.thirdAgainst}, {Row.rest}} := by
  decide

/-! ## 4. The masses on the orbits -/

/-- The heavy row: the read never leaves it. -/
theorem heavy_g_zero : 1 - Row.fastWith.v = 0 := by simp [Row.v]

theorem lightest_v : Row.fastAgainst.v = -1 := rfl
theorem second_v : Row.rest.v = 0 := rfl
theorem third_v : Row.thirdWith.v = 1 / Real.sqrt 3 := rfl

/-- **R3 is the third read in antimatter's order.** The image of the third neutrino's row has
    the rule's mass `12 - 6 sqrt 3`. -/
theorem rule_image_third :
    Locks.ruleMass (Row.cpt Row.thirdWith).v = 12 - 6 * Real.sqrt 3 := by
  have h3 : (0 : ℝ) < Real.sqrt 3 := Real.sqrt_pos.mpr (by norm_num)
  have hs : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  have hd : (1 - -(1 / Real.sqrt 3)) = (Real.sqrt 3 + 1) / Real.sqrt 3 := by
    field_simp
  show 4 / (1 - -(1 / Real.sqrt 3)) ^ 2 = 12 - 6 * Real.sqrt 3
  rw [hd, div_pow, hs, div_div_eq_mul_div, div_eq_iff (by positivity)]
  linear_combination (6 * Real.sqrt 3) * hs

/-- The image of the lightest row is the heavy row. -/
theorem image_lightest_heavy : Row.cpt Row.fastAgainst = Row.fastWith ∧
    1 - (Row.cpt Row.fastAgainst).v = 0 := ⟨rfl, heavy_g_zero⟩

/-- The third and its image are conjugates in `ℚ(sqrt 3)`: their sum. -/
theorem orbit_sum : (12 + 6 * Real.sqrt 3) + (12 - 6 * Real.sqrt 3) = 24 := by ring

/-- Their product. -/
theorem orbit_product : (12 + 6 * Real.sqrt 3) * (12 - 6 * Real.sqrt 3) = 36 := by
  have hs : Real.sqrt 3 ^ 2 = 3 := Real.sq_sqrt (by norm_num)
  linear_combination (-36) * hs

/-- Read as the orbit's sum, the third mass `24` would give the gap ratio `115/3`. -/
theorem sum_reading_gap : ((24 : ℚ) ^ 2 - 1) / (4 ^ 2 - 1) = 115 / 3 := by norm_num

/-- Read as the orbit's product, `36` would give `259/3`. -/
theorem product_reading_gap : ((36 : ℚ) ^ 2 - 1) / (4 ^ 2 - 1) = 259 / 3 := by norm_num

end CIRISHolon.NuOrbits
