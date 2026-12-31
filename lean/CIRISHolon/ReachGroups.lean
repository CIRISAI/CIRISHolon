/-
CIRISHolon.ReachGroups: what the rank theorem asks of the special unitary group.

The rank theorem (`Science.QuantumControl.reachable_eq_of_rank`, from `constantterm/gln`) takes a compact, connected
submonoid of units whose Lie algebra is spanned by brackets. This file supplies the four facts for
`Matrix.specialUnitaryGroup n ℂ`, for every finite nonempty `n`.

PROVED.

  1. `lieAlgebraOf_SU`      `lieAlgebraOf` of the special unitary group is `su n`, the skew-Hermitian matrices of trace
                            zero. (Compactness is Mathlib's `Matrix.isCompact_specialUnitaryGroup`; that members are units
                            is `ReachClosure.isUnit_of_mem_SU`.)
  2. `joined_one_unitary`   Every unitary matrix is joined to `1` by a path of unitary matrices.
     `isPathConnected_SU`   The special unitary group is path connected, and so preconnected (`isPreconnected_SU`).
  3. `reachable_eq_SU`      A set `F` in `su n` whose brackets and real sums give all of `su n` reaches the whole group:
                            every member is a finite product of `exp (t X)` with `X` in `F` and `t ≥ 0`.
     `eq_SU_of_lieSpan`     A submonoid of the group that holds every turn along such an `F` is the group.

THE PATH. A unitary `U` has finitely many eigenvalues, so some `z` on the unit circle, not `-1`, has `-1` no eigenvalue
of `z U`. Two unitary matrices nearer than 2 in the operator norm are joined (Mathlib's `Unitary.joined`). That joins
`1` to `z U` and `z U` to `U`. The map that multiplies one column by `(det U)⁻¹` carries the unitary group onto the
special unitary group.

LIMITS. Statements about matrix groups. They count no steps.

CREDIT. The rank theorem is from `constantterm/gln`, whose author is anonymous. The rest rests on Mathlib.
-/
import CIRISHolon.ReachBrackets
import Mathlib.Analysis.CStarAlgebra.Unitary.Connected
import Mathlib.Analysis.Matrix.Spectrum
import Mathlib.Analysis.SpecialFunctions.Complex.Circle

namespace CIRISHolon.Reach

open Matrix Complex Science.QuantumControl

noncomputable section

attribute [local instance 100] LieRing.ofAssociativeRing

variable {n : Type*} [Fintype n] [DecidableEq n]

/-! ## The Lie algebra of the group -/

/-- `exp (t X)` and the exponential of the adjoint are adjoint to one another. -/
theorem star_exp_smul (X : Matrix n n ℂ) (t : ℝ) :
    star (NormedSpace.exp (t • X)) = NormedSpace.exp (t • star X) := by
  rw [star_eq_conjTranspose, ← Matrix.exp_conjTranspose, ← star_eq_conjTranspose, star_smul, star_trivial]

/-- Two one-parameter groups that undo one another have opposite directions. -/
theorem add_eq_zero_of_exp {A : Type*} [NormedRing A] [NormedAlgebra ℝ A] [CompleteSpace A] {X Y : A}
    (h : ∀ t : ℝ, NormedSpace.exp (t • Y) * NormedSpace.exp (t • X) = 1) : Y + X = 0 := by
  have h1 : HasDerivAt (fun t : ℝ => NormedSpace.exp (t • Y) * NormedSpace.exp (t • X)) (Y + X) 0 := by
    simpa using (hasDerivAt_exp_smul_const (𝕂 := ℝ) Y 0).fun_mul (hasDerivAt_exp_smul_const X 0)
  rw [show (fun t : ℝ => NormedSpace.exp (t • Y) * NormedSpace.exp (t • X)) = fun _ => 1 from funext h] at h1
  exact h1.unique (hasDerivAt_const 0 _)

theorem skew_of_unitary {X : Matrix n n ℂ} (h : ∀ t : ℝ, NormedSpace.exp (t • X) ∈ unitaryGroup n ℂ) :
    star X = -X := by
  have h1 : ∀ t : ℝ, NormedSpace.exp (t • star X) * NormedSpace.exp (t • X) = 1 := fun t => by
    rw [← star_exp_smul]; exact mem_unitaryGroup_iff'.1 (h t)
  open scoped Matrix.Norms.Operator in
  exact eq_neg_of_add_eq_zero_left (add_eq_zero_of_exp h1)

/-- The determinant of the exponential of a skew-Hermitian matrix is the exponential of the trace. -/
theorem det_exp_skew {X : Matrix n n ℂ} (hX : star X = -X) (t : ℝ) :
    (NormedSpace.exp (t • X)).det = exp (t * X.trace) := by
  have hH : (-I • X).IsHermitian := by
    rw [IsHermitian, ← star_eq_conjTranspose, star_smul, hX, star_def, map_neg, conj_I, neg_neg, smul_neg, neg_smul]
  set U : Matrix n n ℂ := (hH.eigenvectorUnitary : Matrix n n ℂ) with hU
  set D : Matrix n n ℂ := diagonal (RCLike.ofReal ∘ hH.eigenvalues) with hD
  have hUU : U * star U = 1 := mem_unitaryGroup_iff.1 hH.eigenvectorUnitary.2
  have hUU' : star U * U = 1 := mem_unitaryGroup_iff'.1 hH.eigenvectorUnitary.2
  have hUinv : U⁻¹ = star U := inv_eq_right_inv hUU
  have hUu : IsUnit U := IsUnit.of_mul_eq_one _ hUU
  have hspec : -I • X = U * D * U⁻¹ := by
    rw [hUinv]
    have := hH.spectral_theorem
    rwa [Unitary.conjStarAlgAut_apply] at this
  have hX' : t • X = U * (((t : ℂ) * I) • D) * U⁻¹ := by
    rw [mul_smul_comm, smul_mul_assoc, ← hspec, smul_smul,
      show (t : ℂ) * I * -I = t by linear_combination (-(t : ℂ)) * I_sq, Complex.coe_smul]
  have htr : X.trace = I * ∑ i, (hH.eigenvalues i : ℂ) := by
    have h := hH.trace_eq_sum_eigenvalues
    rw [trace_smul, smul_eq_mul] at h
    calc X.trace = I * (-I * X.trace) := by linear_combination X.trace * I_sq
      _ = _ := by rw [h]; rfl
  rw [hX', Matrix.exp_conj _ _ hUu, det_conj hUu, hD, ← diagonal_smul, Matrix.exp_diagonal, det_diagonal, htr,
    Finset.mul_sum, Finset.mul_sum, Complex.exp_sum]
  refine Finset.prod_congr rfl fun i _ => ?_
  rw [Pi.coe_exp, ← Complex.exp_eq_exp_ℂ, Pi.smul_apply, smul_eq_mul, mul_assoc]; rfl

/-- **The Lie algebra of the special unitary group is `su n`.** -/
theorem lieAlgebraOf_SU : lieAlgebraOf (specialUnitaryGroup n ℂ) = (su n : Set (Matrix n n ℂ)) := by
  ext X
  constructor
  · intro h
    have hs : star X = -X := skew_of_unitary fun t => (mem_specialUnitaryGroup_iff.1 (h t)).1
    refine ⟨hs, ?_⟩
    have h1 : HasDerivAt (fun t : ℝ => exp ((t : ℂ) * X.trace)) X.trace 0 := by
      simpa using ((Complex.ofRealCLM.hasDerivAt (x := (0 : ℝ))).mul_const X.trace).cexp
    have h2 : (fun t : ℝ => exp ((t : ℂ) * X.trace)) = fun _ => 1 := by
      funext t
      rw [← det_exp_skew hs]; exact (mem_specialUnitaryGroup_iff.1 (h t)).2
    rw [h2] at h1
    exact h1.unique (hasDerivAt_const 0 _)
  · rintro ⟨hs, ht⟩ t
    rw [mem_specialUnitaryGroup_iff, mem_unitaryGroup_iff', star_exp_smul, hs, det_exp_skew hs, ht, mul_zero,
      Complex.exp_zero, smul_neg]
    refine ⟨?_, rfl⟩
    rw [Matrix.exp_neg]
    exact nonsing_inv_mul _ ((isUnit_iff_isUnit_det _).1 (Matrix.isUnit_exp _))

/-! ## The group is connected -/

/-- Some point of the unit circle, not `1`, is no eigenvalue of a given matrix. -/
theorem exists_circle_notMem (U : Matrix n n ℂ) : ∃ μ : Circle, (μ : ℂ) ≠ 1 ∧ (μ : ℂ) ∉ spectrum ℂ U := by
  have hinf : (Set.range fun μ : Circle => (μ : ℂ)).Infinite := by
    have h1 : (Set.Ioo (0 : ℝ) 1).Infinite := Set.Ioo_infinite zero_lt_one
    refine (h1.image (f := fun t => (Circle.exp t : ℂ)) ?_).mono ?_
    · intro s hs t ht hst
      have h2 : Circle.exp s = Circle.exp t := Circle.ext hst
      have h3 := Real.two_le_pi
      rw [← Circle.arg_exp (by linarith [hs.1]) (by linarith [hs.2] : s ≤ Real.pi),
        ← Circle.arg_exp (by linarith [ht.1]) (by linarith [ht.2] : t ≤ Real.pi), h2]
    · rintro _ ⟨t, -, rfl⟩; exact ⟨Circle.exp t, rfl⟩
  obtain ⟨_, ⟨μ, rfl⟩, hμ⟩ := (hinf.sdiff ((Matrix.finite_spectrum U).union (Set.finite_singleton (1 : ℂ)))).nonempty
  exact ⟨μ, fun h => hμ (Or.inr h), fun h => hμ (Or.inl h)⟩

/-- **Every unitary matrix is joined to `1` by a path of unitary matrices.** -/
theorem joined_one_unitary [Nonempty n] (U : unitary (Matrix n n ℂ)) : Joined 1 U := by
  open scoped Matrix.Norms.L2Operator in
  obtain ⟨μ, hμ1, hμ⟩ := exists_circle_notMem (U : Matrix n n ℂ)
  have hμ0 : (μ : ℂ) ≠ 0 := Circle.coe_ne_zero μ
  have hμn : ‖(μ : ℂ)‖ = 1 := Circle.norm_coe μ
  set z : ℂ := -(μ : ℂ)⁻¹ with hz
  have hz0 : z ≠ 0 := neg_ne_zero.2 (inv_ne_zero hμ0)
  have hzn : ‖z‖ = 1 := by rw [hz, norm_neg, norm_inv, hμn, inv_one]
  have hzz : star z * z = 1 := by
    rw [star_def, mul_comm, Complex.mul_conj, normSq_eq_norm_sq, hzn]; norm_num
  have hV : z • (U : Matrix n n ℂ) ∈ unitary (Matrix n n ℂ) := by
    have h1 := Unitary.mem_iff.1 U.2
    rw [Unitary.mem_iff, star_smul, smul_mul_smul_comm, smul_mul_smul_comm, h1.1, h1.2, mul_comm z, hzz, one_smul]
    exact ⟨rfl, rfl⟩
  -- `-1` is no eigenvalue of `z U`
  have hspec : (-1 : ℂ) ∉ spectrum ℂ (z • (U : Matrix n n ℂ)) := by
    intro h
    apply hμ
    have h2 := (spectrum.smul_mem_smul_iff (a := (U : Matrix n n ℂ)) (s := (μ : ℂ)) (r := Units.mk0 z hz0)).1
    apply h2
    rw [Units.smul_def, Units.smul_def, Units.val_mk0, smul_eq_mul,
      show z * (μ : ℂ) = -1 by rw [hz, neg_mul, inv_mul_cancel₀ hμ0]]
    exact h
  have j1 : Joined (1 : unitary (Matrix n n ℂ)) ⟨z • (U : Matrix n n ℂ), hV⟩ :=
    Unitary.joined 1 _ ((Unitary.norm_sub_one_lt_two_iff hV).2 hspec)
  -- `z` is nearer than 2 to `1`
  have hz1 : ‖1 - z‖ < 2 := by
    have hne : z ≠ -1 := by
      intro h
      rw [hz, neg_inj] at h
      exact hμ1 (by rw [← inv_inv (μ : ℂ), h, inv_one])
    have h3 : z.re ^ 2 + z.im ^ 2 = 1 := by
      have := normSq_eq_norm_sq z; rw [hzn, normSq_apply] at this; linarith
    have h4 : ‖1 - z‖ ^ 2 = 2 - 2 * z.re := by
      rw [← normSq_eq_norm_sq, normSq_apply]
      simp only [sub_re, one_re, sub_im, one_im]
      linear_combination h3
    have h5 : -1 < z.re := by
      by_contra h6
      have h7 : z.re = -1 := by nlinarith [sq_nonneg z.im]
      have h8 : z.im = 0 := by rw [h7] at h3; exact pow_eq_zero_iff two_ne_zero |>.1 (by linarith)
      exact hne (Complex.ext (by simpa using h7) (by simpa using h8))
    nlinarith [norm_nonneg (1 - z)]
  have j2 : Joined (⟨z • (U : Matrix n n ℂ), hV⟩ : unitary (Matrix n n ℂ)) U := by
    apply Unitary.joined
    have h6 : (U : Matrix n n ℂ) - z • (U : Matrix n n ℂ) = (1 - z) • (U : Matrix n n ℂ) := by
      rw [sub_smul, one_smul]
    change ‖(U : Matrix n n ℂ) - z • (U : Matrix n n ℂ)‖ < 2
    rw [h6, norm_smul, CStarRing.norm_coe_unitary, mul_one]
    exact hz1
  exact j1.trans j2

theorem isPathConnected_unitary [Nonempty n] : IsPathConnected (unitary (Matrix n n ℂ) : Set (Matrix n n ℂ)) := by
  have : PathConnectedSpace (unitary (Matrix n n ℂ)) :=
    ⟨⟨1⟩, fun U V => (joined_one_unitary U).symm.trans (joined_one_unitary V)⟩
  have h := isPathConnected_univ (X := unitary (Matrix n n ℂ)) |>.image continuous_subtypeVal
  rwa [Set.image_univ, Subtype.range_coe] at h

/-- Multiply one column by `(det U)⁻¹`. -/
def normDet (i : n) (U : Matrix n n ℂ) : Matrix n n ℂ := U * diagonal (Function.update 1 i U.det⁻¹)

/-- **The special unitary group is path connected.** -/
theorem isPathConnected_SU [Nonempty n] :
    IsPathConnected (specialUnitaryGroup n ℂ : Set (Matrix n n ℂ)) := by
  obtain ⟨i⟩ := ‹Nonempty n›
  have : Nonempty n := ⟨i⟩
  have hdet : ∀ U ∈ unitary (Matrix n n ℂ), star U.det * U.det = 1 := fun U hU => by
    have h := congrArg det (Unitary.star_mul_self_of_mem hU)
    rwa [det_mul, star_eq_conjTranspose, det_conjTranspose, det_one] at h
  have hdet0 : ∀ U ∈ unitary (Matrix n n ℂ), U.det ≠ 0 := fun U hU h0 => by
    have h := hdet U hU; rw [h0, mul_zero] at h; exact zero_ne_one h
  have hprod : ∀ d : ℂ, (diagonal (Function.update (1 : n → ℂ) i d)).det = d := fun d => by
    rw [det_diagonal, Finset.prod_update_of_mem (Finset.mem_univ i)]
    simp
  have himage : normDet i '' (unitary (Matrix n n ℂ) : Set (Matrix n n ℂ)) = specialUnitaryGroup n ℂ := by
    ext V
    constructor
    · rintro ⟨U, hU, rfl⟩
      have hd : diagonal (Function.update (1 : n → ℂ) i U.det⁻¹) ∈ unitary (Matrix n n ℂ) := by
        have h1 : star U.det⁻¹ * U.det⁻¹ = 1 := by
          rw [star_inv₀, ← mul_inv, hdet U hU, inv_one]
        have h2 : star (diagonal (Function.update (1 : n → ℂ) i U.det⁻¹)) *
            diagonal (Function.update (1 : n → ℂ) i U.det⁻¹) = 1 := by
          rw [star_eq_conjTranspose, diagonal_conjTranspose, diagonal_mul_diagonal, ← diagonal_one]
          congr 1
          funext j
          rw [Pi.star_apply]
          by_cases hj : j = i
          · rw [hj, Function.update_self, h1]
          · rw [Function.update_of_ne hj, Pi.one_apply, star_one, one_mul]
        exact mem_unitaryGroup_iff'.2 h2
      refine mem_specialUnitaryGroup_iff.2 ⟨mul_mem hU hd, ?_⟩
      rw [normDet, det_mul, hprod, mul_inv_cancel₀ (hdet0 U hU)]
    · intro hV
      obtain ⟨hV1, hV2⟩ := mem_specialUnitaryGroup_iff.1 hV
      refine ⟨V, hV1, ?_⟩
      rw [normDet, hV2, inv_one, show Function.update (1 : n → ℂ) i 1 = 1 from Function.update_eq_self i (1 : n → ℂ)]
      exact (congrArg (V * ·) diagonal_one).trans (mul_one V)
  rw [← himage]
  refine isPathConnected_unitary.image' ?_
  have h1 : ContinuousOn (fun U : Matrix n n ℂ => U.det⁻¹) (unitary (Matrix n n ℂ) : Set (Matrix n n ℂ)) :=
    (continuous_id.matrix_det.continuousOn).inv₀ hdet0
  have h2 : ContinuousOn (fun U : Matrix n n ℂ => diagonal (Function.update (1 : n → ℂ) i U.det⁻¹))
      (unitary (Matrix n n ℂ) : Set (Matrix n n ℂ)) :=
    ((continuous_id.matrix_diagonal).comp (continuous_const.update i continuous_id)).comp_continuousOn h1
  exact continuousOn_id.mul h2

theorem isPreconnected_SU [Nonempty n] : IsPreconnected (specialUnitaryGroup n ℂ : Set (Matrix n n ℂ)) :=
  isPathConnected_SU.isConnected.isPreconnected

/-! ## The rank theorem, on the special unitary group -/

/-- **A set in `su n` whose brackets and real sums give all of `su n` reaches the whole group.** -/
theorem reachable_eq_SU [Nonempty n] {F : Set (Matrix n n ℂ)} (hF : LieSubalgebra.lieSpan ℝ (Matrix n n ℂ) F = su n) :
    reachable F = specialUnitaryGroup n ℂ := by
  have h1 : F ⊆ lieAlgebraOf (specialUnitaryGroup n ℂ) := by
    rw [lieAlgebraOf_SU, ← hF]; exact LieSubalgebra.subset_lieSpan
  have h2 : lieAlgebraOf (specialUnitaryGroup n ℂ) ⊆ LieSubalgebra.lieSpan ℝ (Matrix n n ℂ) F := by
    rw [lieAlgebraOf_SU, hF]
  open scoped Matrix.Norms.Operator in
  exact reachable_eq_of_rank isCompact_specialUnitaryGroup isPreconnected_SU (fun g hg => isUnit_of_mem_SU hg) h1 h2

/-- **A submonoid of the group that holds every turn along such a set is the group.** -/
theorem eq_SU_of_lieSpan [Nonempty n] {S : Submonoid (Matrix n n ℂ)} (hle : S ≤ specialUnitaryGroup n ℂ)
    {F : Set (Matrix n n ℂ)} (hFS : F ⊆ lieAlgebraOf S) (hF : LieSubalgebra.lieSpan ℝ (Matrix n n ℂ) F = su n) :
    S = specialUnitaryGroup n ℂ :=
  le_antisymm hle (by
    rw [← reachable_eq_SU hF]
    open scoped Matrix.Norms.Operator in
    exact reachable_le hFS)

end

end CIRISHolon.Reach
