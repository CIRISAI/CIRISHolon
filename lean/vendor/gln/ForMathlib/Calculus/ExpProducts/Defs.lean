import Mathlib.Analysis.Normed.Algebra.Exponential

open NormedSpace

namespace Science.QuantumControl

variable {A : Type*} [Ring A] [Algebra ℝ A] [TopologicalSpace A] [IsTopologicalRing A]

def reachable (F : Set A) : Submonoid A :=
  Submonoid.closure {g | ∃ t : ℝ, 0 ≤ t ∧ ∃ X ∈ F, g = exp (t • X)}

end Science.QuantumControl
