module

public import Mathlib.Analysis.Normed.Operator.Mul
public import Mathlib.Analysis.RCLike.Basic
public import Mathlib.RingTheory.PowerSeries.Basic
public import ForMathlib.Algebra.CampbellHausdorff.Defs

@[expose] public section

open scoped Nat

namespace Science.CampbellHausdorff

section Associative

variable (𝕜 : Type*) {B : Type*} [Field 𝕜] [Ring B] [Algebra 𝕜 B]

noncomputable def expProdSubOne (x y : B) : PowerSeries B :=
  PowerSeries.mk fun m => if m = 0 then 0 else
    ∑ ij ∈ Finset.HasAntidiagonal.antidiagonal m,
      ((ij.1 ! : 𝕜)⁻¹ * (ij.2 ! : 𝕜)⁻¹) • (x ^ ij.1 * y ^ ij.2)

noncomputable def compCoeff (c : ℕ → 𝕜) (u : PowerSeries B) (m : ℕ) : B :=
  ∑ n ∈ Finset.range (m + 1), c n • PowerSeries.coeff m (u ^ n)

noncomputable def logTerm (x y : B) (m : ℕ) : B :=
  compCoeff 𝕜 (fun n => (-1) ^ (n + 1) / n) (expProdSubOne 𝕜 x y) m

end Associative

def blockSum (𝕜 : Type*) {L : Type*} [Field 𝕜] [LieRing L] [LieAlgebra 𝕜 L] (x y : L) (n m : ℕ) :
    L :=
  ∑ p ∈ blocks n m, ((∏ i, (p i).1 ! * (p i).2 ! : ℕ) : 𝕜)⁻¹ • rightBracket (word x y p)

noncomputable def adL (𝕜 : Type*) {A : Type*} [RCLike 𝕜] [NormedRing A] [NormedAlgebra 𝕜 A]
    (x : A) : A →L[𝕜] A :=
  ContinuousLinearMap.mul 𝕜 A x - (ContinuousLinearMap.mul 𝕜 A).flip x

end Science.CampbellHausdorff
