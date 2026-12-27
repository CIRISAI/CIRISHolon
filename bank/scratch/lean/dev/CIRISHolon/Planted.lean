import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Ring

namespace CIRISHolon.Planted

/-- A planted gap: the spring's two sides, left unproved. -/
theorem gap (k x s : ℝ) :
    (k * (x + s) ^ 2 / 2 + k * (x - s) ^ 2 / 2) / 2 = k * x ^ 2 / 2 + k * s ^ 2 / 2 := by
  sorry

/-- A planted axiom. -/
axiom extra : ∀ x : ℝ, x * 2 = x + x

/-- A theorem that leans on the planted axiom. -/
theorem leans (x : ℝ) : x * 2 + 0 = x + x := by
  rw [extra x, add_zero]

end CIRISHolon.Planted
