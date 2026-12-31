module

public import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
public import ForMathlib.Analysis.GaussHermite.Polynomial.Defs

@[expose] public section

open scoped Real Nat

namespace Science.QuantumControl

noncomputable def hermiteFunction (ℓ : ℝ) (n : ℕ) (x : ℝ) : ℝ :=
  (GaussHermite.He n).eval (√2 * (x / ℓ)) * Real.exp (-(x / ℓ) ^ 2 / 2) / √(n ! * √π * ℓ)

end Science.QuantumControl
