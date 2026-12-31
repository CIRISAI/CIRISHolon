import Mathlib.Analysis.Normed.Algebra.Exponential

open NormedSpace

namespace Science.QuantumControl

variable {A : Type*} [Ring A] [Algebra ℝ A] [TopologicalSpace A] [IsTopologicalRing A]

def lieAlgebraOf (G : Submonoid A) : Set A := {X | ∀ t : ℝ, exp (t • X) ∈ G}

end Science.QuantumControl
