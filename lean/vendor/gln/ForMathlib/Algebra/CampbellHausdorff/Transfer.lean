-- Changed from constantterm/gln at 9924a353 for Lean 4.37.1: see vendor/gln/README.md and CHANGES.patch.
module

public import Mathlib.LinearAlgebra.FreeAlgebra
public import Mathlib.Analysis.Matrix.Normed
public import Mathlib.Analysis.Normed.Module.FiniteDimension
public import ForMathlib.Algebra.CampbellHausdorff.Core

@[expose] public section

open scoped Nat
open NormedSpace

namespace Science.CampbellHausdorff

private def letterMatrix (w : List Bool) (b : Bool) :
    Matrix (Fin (w.length + 1)) (Fin (w.length + 1)) ℝ :=
  Matrix.of fun i j => if (j : ℕ) = i + 1 ∧ w[(i : ℕ)]? = some b then 1 else 0

private theorem prod_letterMatrix_apply (w v : List Bool) (i j : Fin (w.length + 1)) :
    (v.map (letterMatrix w)).prod i j =
      if (j : ℕ) = i + v.length ∧ v <+: w.drop i then 1 else 0 := by
  induction v generalizing i with
  | nil =>
    simp only [List.map_nil, List.prod_nil, Matrix.one_apply, List.length_nil, add_zero,
      List.nil_prefix, and_true, Fin.ext_iff, eq_comm]
  | cons b v ih =>
    rw [List.map_cons, List.prod_cons, Matrix.mul_apply]
    by_cases hi : (i : ℕ) < w.length
    · rw [Finset.sum_eq_single (⟨i + 1, by omega⟩ : Fin (w.length + 1))]
      · rw [ih, List.drop_eq_getElem_cons hi]
        simp only [List.cons_prefix_cons, letterMatrix, Matrix.of_apply, true_and,
          List.getElem?_eq_getElem hi, Option.some.injEq, List.length_cons]
        have : (i : ℕ) + 1 + v.length = i + (v.length + 1) := by omega
        rw [this]
        by_cases h1 : w[(i : ℕ)] = b
        · simp [h1]
        · have h2 : ¬ b = w[(i : ℕ)] := fun h => h1 h.symm
          simp [h1, h2]
      · intro k _ hk
        have : ¬ (k : ℕ) = i + 1 := fun h => hk (Fin.ext h)
        simp [letterMatrix, this]
      · simp
    · have h0 : w.drop i = [] := List.drop_eq_nil_of_le (by omega)
      rw [h0]
      refine (Finset.sum_eq_zero fun k _ => ?_).trans (by simp)
      have : ¬ (k : ℕ) = i + 1 := by have := k.2; omega
      simp [letterMatrix, this]

private theorem basisFreeMonoid_apply (v : FreeMonoid Bool) :
    FreeAlgebra.basisFreeMonoid ℚ Bool v = (v.toList.map (FreeAlgebra.ι ℚ)).prod := by
  rw [← FreeMonoid.lift_apply]
  simp [FreeAlgebra.basisFreeMonoid, FreeAlgebra.equivMonoidAlgebraFreeMonoid]

theorem freeAlgebra_ext {P Q : FreeAlgebra ℚ Bool}
    (h : ∀ (n : ℕ) (g : FreeAlgebra ℚ Bool →ₐ[ℚ] Matrix (Fin n) (Fin n) ℝ), g P = g Q) : P = Q := by
  classical
  refine (FreeAlgebra.basisFreeMonoid ℚ Bool).ext_elem fun w => ?_
  let g := FreeAlgebra.lift ℚ (letterMatrix w.toList)
  have key : (Matrix.entryLinearMap ℚ ℝ 0 (Fin.last _)) ∘ₗ g.toLinearMap =
      (Algebra.linearMap ℚ ℝ) ∘ₗ (FreeAlgebra.basisFreeMonoid ℚ Bool).coord w := by
    refine (FreeAlgebra.basisFreeMonoid ℚ Bool).ext fun v => ?_
    have h1 : g (FreeAlgebra.basisFreeMonoid ℚ Bool v) =
        (v.toList.map (letterMatrix w.toList)).prod := by
      rw [basisFreeMonoid_apply, map_list_prod, List.map_map]
      congr 2
      funext b
      simp [g]
    simp only [LinearMap.comp_apply, AlgHom.toLinearMap_apply, h1, Matrix.entryLinearMap_apply,
      prod_letterMatrix_apply, Module.Basis.coord_apply, Module.Basis.repr_self,
      Finsupp.single_apply, Algebra.linearMap_apply]
    by_cases hv : v = w
    · simp [hv]
    · simp only [Ne.symm hv, ite_false, map_zero, ite_eq_right_iff, one_ne_zero]
      rintro ⟨h2, h3⟩
      refine hv (FreeMonoid.toListEquiv.injective ?_)
      simp only [Fin.val_last, Fin.val_zero, zero_add, List.drop_zero] at h2 h3
      exact h3.eq_of_length h2.symm
  have hP := LinearMap.congr_fun key P
  have hQ := LinearMap.congr_fun key Q
  simp only [LinearMap.comp_apply, AlgHom.toLinearMap_apply, Module.Basis.coord_apply,
    Algebra.linearMap_apply] at hP hQ
  rw [h _ g, hQ] at hP
  exact (algebraMap ℚ ℝ).injective hP.symm

attribute [local instance] Matrix.linftyOpNormedRing Matrix.linftyOpNormedAlgebra in
private theorem logTerm_eq_dynkinTerm_matrix {n : ℕ} (x y : Matrix (Fin n) (Fin n) ℝ) (m : ℕ) :
    logTerm ℚ x y m = dynkinTerm ℚ x y m := by
  have : CompleteSpace (Matrix (Fin n) (Fin n) ℝ) := FiniteDimensional.completeSpace ℝ _
  rw [← logTerm_eq_rat (𝕜 := ℝ), ← dynkinTerm_eq_rat ℝ]
  exact logTerm_eq_dynkinTerm_banach x y m

private theorem logTerm_eq_dynkinTerm_rat {B : Type*} [Ring B] [Algebra ℚ B] (x y : B) (m : ℕ) :
    logTerm ℚ x y m = dynkinTerm ℚ x y m := by
  have h : logTerm ℚ (FreeAlgebra.ι ℚ true) (FreeAlgebra.ι ℚ false) m =
      dynkinTerm ℚ (FreeAlgebra.ι ℚ true) (FreeAlgebra.ι ℚ false) m :=
    freeAlgebra_ext fun n g => by
      rw [algHom_logTerm, algHom_dynkinTerm, logTerm_eq_dynkinTerm_matrix]
  have := congrArg (FreeAlgebra.lift ℚ fun b : Bool => if b then x else y) h
  simpa [algHom_logTerm, algHom_dynkinTerm] using this

theorem logTerm_eq_dynkinTerm {𝕜 B : Type*} [Field 𝕜] [CharZero 𝕜] [Ring B] [Algebra 𝕜 B]
    (x y : B) (m : ℕ) : logTerm 𝕜 x y m = dynkinTerm 𝕜 x y m := by
  let _ : Algebra ℚ B := Algebra.compHom B (algebraMap ℚ 𝕜)
  rw [logTerm_eq_rat, dynkinTerm_eq_rat, logTerm_eq_dynkinTerm_rat]

end Science.CampbellHausdorff
