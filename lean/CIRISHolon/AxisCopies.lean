/-
CIRISHolon.AxisCopies: on each axis the beat is the walk with step three, and the electron's six nodes
at `±(2π/3) e_a` are the origin's copies.

The electron's price on the beat takes its `ln 3` from six points, `±(2π/3) e_a`, where a soft photon meets the
walk at `+1` (`conformance/unify/LORENTZ3C_ROUTE_R.md`, `lorentz3c_runs/geometry/RESIDUE1.md`). This module says
what those six points are.

PROVED (on `OrderBlind.beat`, the referee's fifteen sub-steps):

  * `rot_zero`, `rot_add`  A turn by nothing is nothing; two turns about one axis add.
  * `walk_axis`, `subs_axisWeight`
                           A walk with no momentum off axis `a` is one turn about `a` by its half-cells along
                           `a`; the beat takes six half-cells along each axis.
  * `axis_beat`            **On axis `a`, the beat at `κ e_a` is the turn about `a` by `3 κ`.** The other two
                           axes' sub-steps turn by nothing, and axis `a`'s six half-cells add: three cells a
                           beat along each axis, the forced three (`ForcedThree.frame_spans_three_cells`).
  * `axis_copies`          So on each axis the beat repeats every `2π/3`: the beat at `(κ + 2π/3) e_a` is the
                           beat at `κ e_a`, exactly (as a unit quaternion, not up to sign).
  * `axis_node_iff`        On axis `a` the beat is `+1` exactly when `κ` is a whole multiple of `2π/3`: the
                           origin and its copies. In the zone these are `0` and `±(2π/3) e_a`.
  * `axis_half_iff`        It is `-1` exactly at an odd multiple of `π/3`: `±(π/3) e_a` and `π e_a`.
  * `six_are_copies`       The six points `±(2π/3) e_a` carry the origin's beat, `1`.

So the electron's line reaches its `ln 3` at the origin's copies along each axis: the internal electron sits at
`-(2π/3) e_a`, where the beat is the origin's, and the photon at `(2π/3) e_a`, a whole period of the axis walk.
-/
import CIRISHolon.OrderBlind

namespace CIRISHolon.AxisCopies

open Real Quaternion CIRISHolon.OrderBlind

/-- The momentum `κ` along axis `a`. -/
def axisK (a : Fin 3) (κ : ℝ) : Fin 3 → ℝ := fun b => if b = a then κ else 0

theorem rot_zero (a : Fin 3) : rot a 0 = 1 := by
  ext <;> fin_cases a <;> simp [rot]

theorem rot_add (a : Fin 3) (x y : ℝ) : rot a x * rot a y = rot a (x + y) := by
  ext <;> fin_cases a <;> simp [rot, cos_add, sin_add] <;> ring

theorem rot_add_assoc (a : Fin 3) (x y : ℝ) (z : ℍ[ℝ]) :
    rot a x * (rot a y * z) = rot a (x + y) * z := by
  rw [← mul_assoc, rot_add]

/-- The half-cells a list of sub-steps takes along axis `a`. -/
def axisWeight (l : List (Fin 3 × ℕ)) (a : Fin 3) : ℕ := ((l.filter (fun t => t.1 = a)).map (·.2)).sum

/-- A walk whose half-angles vanish off axis `a` is one turn about `a`. -/
theorem walk_axis (a : Fin 3) (h : Fin 3 → ℝ) (hz : ∀ b, b ≠ a → h b = 0) :
    ∀ (l : List (Fin 3 × ℕ)) (acc : ℍ[ℝ]), walkH l h acc = rot a (axisWeight l a * h a) * acc := by
  intro l
  induction l with
  | nil => intro acc; simp [walkH, axisWeight, rot_zero]
  | cons t l ih =>
    intro acc
    simp only [walkH, List.foldl_cons] at ih ⊢
    rw [ih]
    by_cases ht : t.1 = a
    · have e : axisWeight (t :: l) a = axisWeight l a + t.2 := by
        simp [axisWeight, List.filter_cons, ht, add_comm]
      rw [← mul_assoc, ht, rot_add, e]
      congr 2; push_cast; ring
    · have e : axisWeight (t :: l) a = axisWeight l a := by
        simp [axisWeight, List.filter_cons, ht]
      rw [hz t.1 ht, mul_zero, rot_zero, one_mul, e]

/-- Each axis takes six half-cells a beat. -/
theorem subs_axisWeight (a : Fin 3) : axisWeight subs a = 6 := by
  fin_cases a <;> decide

/-- **On each axis the beat is one turn by three times the momentum.** -/
theorem axis_beat (a : Fin 3) (κ : ℝ) : beat (axisK a κ) = rot a (3 * κ) := by
  unfold beat
  rw [walk_axis a (fun b => axisK a κ b / 2) (fun b hb => by simp [axisK, hb]), subs_axisWeight, mul_one]
  congr 1
  simp [axisK]; ring

/-- **The axis copies.** -/
theorem axis_copies (a : Fin 3) (κ : ℝ) :
    beat (axisK a (κ + 2 * π / 3)) = beat (axisK a κ) := by
  rw [axis_beat, axis_beat]
  have : 3 * (κ + 2 * π / 3) = 3 * κ + 2 * π := by ring
  rw [this]
  ext <;> fin_cases a <;> simp [rot, cos_add_two_pi, sin_add_two_pi]

theorem rot_eq_one_iff (a : Fin 3) (θ : ℝ) : rot a θ = 1 ↔ cos θ = 1 := by
  constructor
  · intro h
    have := congrArg QuaternionAlgebra.re h
    simpa [rot] using this
  · intro h
    have hs : sin θ = 0 := by
      have := sin_sq_add_cos_sq θ
      rw [h] at this
      nlinarith [sq_nonneg (sin θ)]
    ext <;> fin_cases a <;> simp [rot, h, hs]

theorem rot_eq_neg_one_iff (a : Fin 3) (θ : ℝ) : rot a θ = -1 ↔ cos θ = -1 := by
  constructor
  · intro h
    have := congrArg QuaternionAlgebra.re h
    simpa [rot] using this
  · intro h
    have hs : sin θ = 0 := by
      have := sin_sq_add_cos_sq θ
      rw [h] at this
      nlinarith [sq_nonneg (sin θ)]
    ext <;> fin_cases a <;> simp [rot, h, hs]

/-- **The axis nodes at `+1` are the origin and its copies.** -/
theorem axis_node_iff (a : Fin 3) (κ : ℝ) :
    beat (axisK a κ) = 1 ↔ ∃ n : ℤ, κ = n * (2 * π / 3) := by
  rw [axis_beat, rot_eq_one_iff, cos_eq_one_iff]
  constructor
  · rintro ⟨n, hn⟩; exact ⟨n, by linarith⟩
  · rintro ⟨n, hn⟩; exact ⟨n, by rw [hn]; ring⟩

/-- **The axis nodes at `-1` are the odd multiples of `π/3`.** -/
theorem axis_half_iff (a : Fin 3) (κ : ℝ) :
    beat (axisK a κ) = -1 ↔ ∃ n : ℤ, κ = (2 * n + 1) * (π / 3) := by
  rw [axis_beat, rot_eq_neg_one_iff]
  have hc : cos (3 * κ) = -cos (3 * κ - π) := by rw [cos_sub_pi]; ring
  rw [hc, neg_eq_iff_eq_neg, neg_neg, cos_eq_one_iff]
  constructor
  · rintro ⟨n, hn⟩; exact ⟨n, by linarith⟩
  · rintro ⟨n, hn⟩; exact ⟨n, by rw [hn]; ring⟩

/-- **The six points carry the origin's beat.** -/
theorem six_are_copies (a : Fin 3) :
    beat (axisK a (2 * π / 3)) = 1 ∧ beat (axisK a (-(2 * π / 3))) = 1 ∧ beat (axisK a 0) = 1 := by
  refine ⟨(axis_node_iff a _).mpr ⟨1, by ring⟩, (axis_node_iff a _).mpr ⟨-1, by push_cast; ring⟩,
    (axis_node_iff a _).mpr ⟨0, by simp⟩⟩

end CIRISHolon.AxisCopies
