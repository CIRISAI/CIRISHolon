-- Changed from constantterm/gln at 9924a353 for Lean 4.37.1: see vendor/gln/README.md and CHANGES.patch.
import ForMathlib.Operators.QuantumControl.Defs
import ForMathlib.Operators.QuantumControl.VonNeumann
import ForMathlib.Algebra.CampbellHausdorff.Bounds
import ForMathlib.Algebra.CampbellHausdorff.DExp
import Mathlib.Analysis.Calculus.InverseFunctionTheorem.FDeriv
import Mathlib.Topology.Algebra.Semigroup

open Set Filter Topology NormedSpace

namespace Science.QuantumControl

open CampbellHausdorff

attribute [local instance 100] LieRing.ofAssociativeRing

variable {A : Type*} [NormedRing A] [NormedAlgebra ℝ A] [FiniteDimensional ℝ A] {G : Submonoid A}

theorem exp_natCast_smul (n : ℕ) (X : A) : exp ((n : ℝ) • X) = exp X ^ n := by
  have := FiniteDimensional.completeSpace ℝ A
  induction n with
  | zero => simp
  | succ n ih => rw [Nat.cast_succ, ← exp_smul_mul_exp_smul, ih, one_smul, pow_succ]

theorem hasStrictFDerivAt_exp : HasStrictFDerivAt (exp : A → A)
    (ContinuousLinearEquiv.refl ℝ A : A →L[ℝ] A) 0 :=
  have := FiniteDimensional.completeSpace ℝ A
  hasStrictFDerivAt_exp_zero

theorem continuous_exp : Continuous (exp : A → A) :=
  have := FiniteDimensional.completeSpace ℝ A
  continuous_iff_continuousAt.2 fun x => (exp_analytic (𝕂 := ℝ) x).continuousAt

theorem exists_log : ∃ Λ : A → A, HasStrictFDerivAt Λ (.id ℝ A) 1 ∧ Λ 1 = 0 ∧
    (∀ᶠ x in 𝓝 0, Λ (exp x) = x) ∧ ∀ᶠ y in 𝓝 1, exp (Λ y) = y := by
  have := FiniteDimensional.completeSpace ℝ A
  have h := hasStrictFDerivAt_exp (A := A)
  exact ⟨_, by simpa using h.to_localInverse, by simpa using h.eventually_left_inverse.self_of_nhds,
    h.eventually_left_inverse, by simpa using h.eventually_right_inverse⟩

omit [NormedAlgebra ℝ A] [FiniteDimensional ℝ A] in
theorem inverse_mem (compact : IsCompact (G : Set A)) (units : ∀ g ∈ G, IsUnit g) {x : A}
    (hx : x ∈ G) : Ring.inverse x ∈ G := by
  obtain ⟨_, ⟨a, ha, rfl⟩, h⟩ := exists_idempotent_in_compact_subsemigroup
    (fun r => continuous_mul_const r) ((x * ·) '' G) ⟨_, 1, G.one_mem, rfl⟩
    (compact.image (continuous_const_mul x)) (by
      rintro _ ⟨a, ha, rfl⟩ _ ⟨b, hb, rfl⟩
      exact ⟨a * (x * b), G.mul_mem ha (G.mul_mem hx hb), (mul_assoc ..).symm⟩)
  have : x * a = 1 := (units _ (G.mul_mem hx ha)).mul_left_cancel (h.trans (mul_one _).symm)
  rwa [← mul_one (Ring.inverse x), ← this, Ring.inverse_mul_cancel_left _ _ (units x hx)]

theorem deriv_mem {S : Submodule ℝ A} {c : ℝ → A} {c' : A} (hc : HasDerivAt c c' 0)
    (h : ∀ t ≥ 0, c t ∈ S) : c' ∈ S :=
  S.isClosed_of_finiteDimensional.mem_of_tendsto hc.tendsto_slope_zero_right
    (mem_of_superset self_mem_nhdsWithin fun t ht =>
      S.smul_mem _ (S.sub_mem (h _ (by simpa using ht.le)) (h 0 le_rfl)))

theorem conj_mem_lieAlgebraOf {g h X : A} (hg : g ∈ G) (hh : h ∈ G) (h₁ : g * h = 1) (h₂ : h * g = 1)
    (hX : X ∈ lieAlgebraOf G) : g * X * h ∈ lieAlgebraOf G := fun t => by
  have := FiniteDimensional.completeSpace ℝ A
  let _ : NormedAlgebra ℚ A := .restrictScalars ℚ ℝ A
  rw [← smul_mul_assoc, ← mul_smul_comm, show exp (g * t • X * h) = g * exp (t • X) * h from
    exp_units_conj ⟨g, h, h₁, h₂⟩ _]
  exact G.mul_mem (G.mul_mem hg (hX t)) hh

theorem hasDerivAt_conj (X Y : A) :
    HasDerivAt (fun t : ℝ => exp (t • X) * Y * exp (t • -X)) ⁅X, Y⁆ 0 := by
  have := FiniteDimensional.completeSpace ℝ A
  simpa [Ring.lie_def, sub_eq_add_neg] using
    ((hasDerivAt_exp_smul_const (𝕂 := ℝ) X 0).mul_const Y).fun_mul (hasDerivAt_exp_smul_const (-X) 0)

theorem exists_lieSubalgebra (closed : IsClosed (G : Set A)) (inv : ∀ g ∈ G, Ring.inverse g ∈ G) :
    ∃ 𝔤 : LieSubalgebra ℝ A, (𝔤 : Set A) = lieAlgebraOf G := by
  have := FiniteDimensional.completeSpace ℝ A
  obtain ⟨Λ, hΛ, Λ1, -, right⟩ := exists_log (A := A)
  let S : Submodule ℝ A :=
    { carrier := lieAlgebraOf G
      zero_mem' := fun t => by simp
      smul_mem' := fun c X hX t => smul_smul t c X ▸ hX _
      add_mem' := fun {X Y} hX hY => by
        have d : HasDerivAt (fun t : ℝ => exp (t • X) * exp (t • Y)) (X + Y) 0 := by
          simpa using (hasDerivAt_exp_smul_const (𝕂 := ℝ) X 0).fun_mul (hasDerivAt_exp_smul_const Y 0)
        refine mem_lieAlgebraOf_of_tendsto (fun _ h _ => closed.closure_subset h) inv (l := 𝓝[>] 0) (s := id)
          (Z := fun t => Λ (exp (t • X) * exp (t • Y))) self_mem_nhdsWithin nhdsWithin_le_nhds
          (((d.continuousAt.tendsto.mono_right (by simp)).eventually right).filter_mono
            nhdsWithin_le_nhds |>.mono fun t ht => ht.symm ▸ G.mul_mem (hX t) (hY t)) ?_
        simpa [Λ1] using (hΛ.hasFDerivAt.comp_hasDerivAt_of_eq 0 d (by simp)).tendsto_slope_zero_right }
  refine ⟨{ S with lie_mem' := fun {X Y} hX hY => ?_ }, rfl⟩
  exact deriv_mem (S := S) (hasDerivAt_conj X Y) fun t _ => conj_mem_lieAlgebraOf (hX t)
    (by rw [smul_neg, ← neg_smul]; exact hX _) (by rw [smul_neg, exp_mul_exp_neg ℝ])
    (by rw [smul_neg, exp_neg_mul_exp ℝ]) hY

end Science.QuantumControl
