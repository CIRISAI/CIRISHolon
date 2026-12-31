module

public import Mathlib.Analysis.Normed.Ring.Basic
public import Mathlib.Tactic.Ring

@[expose] public section

namespace Science.RobbaRing

variable {E : Type*} [NormedRing E]

theorem norm_pow_mul_le {y : E} {η : ℝ} (hy : ‖y‖ ≤ η) (n : ℕ) (a : E) :
    ‖y ^ n * a‖ ≤ ‖a‖ * η ^ n := by
  induction n with
  | zero => simp
  | succ n ih =>
    rw [pow_succ', mul_assoc]
    exact (norm_mul_le_of_le hy ih).trans_eq (by ring)

end Science.RobbaRing
