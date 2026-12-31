-- Changed from constantterm/gln at 9924a353 for Lean 4.37.1: see vendor/gln/README.md and CHANGES.patch.
import ForMathlib.Analysis.GaussHermite.Polynomial.Defs
import ForMathlib.Calculus.ExpProducts.Defs
import ForMathlib.Operators.QuantumControl.LieAlgebra.Defs
import Mathlib.Analysis.Distribution.SchwartzSpace.Deriv
import Mathlib.Analysis.Normed.Algebra.Exponential
import Mathlib.LinearAlgebra.LinearPMap
import ForMathlib.Operators.QuantumControl.HermiteFunction.Defs

open MeasureTheory NormedSpace
open scoped SchwartzMap Real Nat

namespace Science.QuantumControl

noncomputable def oscillatorSchwartz (ħ m ω : ℝ) : 𝓢(ℝ, ℂ) →L[ℂ] 𝓢(ℝ, ℂ) :=
  (-(ħ ^ 2 / (2 * m)) : ℂ) • (SchwartzMap.derivCLM ℂ ℂ ∘L SchwartzMap.derivCLM ℂ ℂ) +
    (m * ω ^ 2 / 2 : ℂ) • SchwartzMap.smulLeftCLM ℂ fun x : ℝ => (x : ℂ) ^ 2

noncomputable def oscillator (ħ m ω : ℝ) : Lp ℂ 2 (volume : Measure ℝ) →ₗ.[ℂ] Lp ℂ 2 (volume : Measure ℝ) where
  domain := (SchwartzMap.toLpCLM ℂ ℂ 2 volume).range
  toFun := (SchwartzMap.toLpCLM ℂ ℂ 2 volume ∘L oscillatorSchwartz ħ m ω).toLinearMap ∘ₗ
    (LinearEquiv.ofInjective (SchwartzMap.toLpCLM ℂ ℂ 2 volume).toLinearMap
      (SchwartzMap.injective_toLp (p := 2) two_ne_zero volume)).symm.toLinearMap

end Science.QuantumControl
