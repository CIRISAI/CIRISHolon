-- Changed from constantterm/gln at 9924a353 for Lean 4.37.1: see vendor/gln/README.md and CHANGES.patch.
import ForMathlib.Operators.QuantumControl.LieAlgebra.Defs
import Mathlib.Analysis.Normed.Module.FiniteDimension

open Set Filter Topology NormedSpace

namespace Science.QuantumControl

variable {A : Type*} [NormedRing A] [NormedAlgebra ℝ A] [FiniteDimensional ℝ A] {G : Submonoid A}

theorem mem_lieAlgebraOf_of_tendsto (closed : ∀ x ∈ closure (G : Set A), IsUnit x → x ∈ G)
    (inv : ∀ g ∈ G, Ring.inverse g ∈ G) {ι : Type*} {l : Filter ι} [l.NeBot] {s : ι → ℝ} {Z : ι → A}
    {X : A} (pos : ∀ᶠ i in l, 0 < s i) (small : Tendsto s l (𝓝 0)) (mem : ∀ᶠ i in l, exp (Z i) ∈ G)
    (lim : Tendsto (fun i => (s i)⁻¹ • Z i) l (𝓝 X)) : X ∈ lieAlgebraOf G := by
  have := FiniteDimensional.completeSpace ℝ A
  let _ : NormedAlgebra ℚ A := .restrictScalars ℚ ℝ A
  have nonneg (t : ℝ) (ht : 0 ≤ t) : exp (t • X) ∈ G := by
    have h : Tendsto (fun i => (⌊t / s i⌋₊ : ℝ) * s i) l (𝓝 t) := by
      refine tendsto_of_tendsto_of_tendsto_of_le_of_le' (by simpa using small.const_sub t)
        tendsto_const_nhds (pos.mono fun i hi => ?_) (pos.mono fun i hi => ?_)
      · have := (div_lt_iff₀ hi).1 (Nat.lt_floor_add_one (t / s i))
        linarith
      · exact (le_div_iff₀ hi).1 (Nat.floor_le (div_nonneg ht hi.le))
    refine closed _ (mem_closure_of_tendsto ((exp_continuous.tendsto _).comp (h.smul lim)) ?_)
      (isUnit_exp _)
    filter_upwards [pos, mem] with i hi hm
    rw [Function.comp, smul_smul, mul_inv_cancel_right₀ hi.ne', Nat.cast_smul_eq_nsmul, exp_nsmul]
    exact G.pow_mem hm _
  intro t
  rcases le_total 0 t with ht | ht
  · exact nonneg t ht
  · have := inv _ (nonneg (-t) (neg_nonneg.2 ht))
    rwa [neg_smul, Ring.inverse_exp, neg_neg] at this

theorem eventually_eq_zero (closed : ∀ x ∈ closure (G : Set A), IsUnit x → x ∈ G)
    (inv : ∀ g ∈ G, Ring.inverse g ∈ G) {D : Submodule ℝ A}
    (hD : ∀ Y ∈ D, Y ∈ lieAlgebraOf G → Y = 0) : ∀ᶠ Y : D in 𝓝 0, exp (Y : A) ∈ G → Y = 0 := by
  by_contra h
  have : (𝓝 (0 : D) ⊓ 𝓟 {Y | exp (Y : A) ∈ G ∧ Y ≠ 0}).NeBot :=
    frequently_iff_neBot.1 ((not_eventually.1 h).mono fun Y hY => by simpa using hY)
  obtain ⟨U, hU⟩ := exists_ultrafilter_le (𝓝 (0 : D) ⊓ 𝓟 {Y | exp (Y : A) ∈ G ∧ Y ≠ 0})
  have h₁ : ∀ᶠ Y : D in U, exp (Y : A) ∈ G ∧ Y ≠ 0 := le_principal_iff.1 (hU.trans inf_le_right)
  have := FiniteDimensional.proper_real D
  obtain ⟨X, hX, lim⟩ := (isCompact_sphere (0 : D) 1).ultrafilter_le_nhds (U.map fun Y => ‖Y‖⁻¹ • Y)
    (le_principal_iff.2 (h₁.mono fun Y hY => mem_sphere_zero_iff_norm.2 (norm_smul_inv_norm hY.2)))
  have := hD X X.2 (mem_lieAlgebraOf_of_tendsto closed inv (l := (U : Filter D)) (s := fun Y => ‖Y‖) (Z := Subtype.val)
    (h₁.mono fun Y hY => norm_pos_iff.2 hY.2)
    ((continuous_norm.tendsto' 0 0 norm_zero).mono_left (hU.trans inf_le_left))
    (h₁.mono fun Y hY => hY.1) (by exact (continuous_subtypeVal.tendsto X).comp lim))
  simp [show X = 0 from Subtype.ext this] at hX

end Science.QuantumControl
