-- Changed from constantterm/gln at 9924a353 for Lean 4.37.1: see vendor/gln/README.md and CHANGES.patch.
import ForMathlib.Operators.QuantumControl.ClosedGroup

open Set Filter Topology NormedSpace

namespace Science.QuantumControl

open CampbellHausdorff

attribute [local instance 100] LieRing.ofAssociativeRing

variable {A : Type*} [NormedRing A] [NormedAlgebra ℝ A] [FiniteDimensional ℝ A] {G : Submonoid A}
  {F : Set A}

omit [FiniteDimensional ℝ A] in
theorem exp_mem_reachable {X : A} (hX : X ∈ F) {t : ℝ} (ht : 0 ≤ t) : exp (t • X) ∈ reachable F :=
  Submonoid.subset_closure ⟨t, ht, X, hX, rfl⟩

omit [FiniteDimensional ℝ A] in
theorem reachable_le (hF : F ⊆ lieAlgebraOf G) : reachable F ≤ G :=
  Submonoid.closure_le.2 fun _ ⟨t, _, _, hX, e⟩ => e ▸ hF hX t

theorem exists_family (units : ∀ g ∈ reachable F, IsUnit g) :
    ∃ (f : A → A) (D : A →L[ℝ] A), HasStrictFDerivAt f (f 0 • D) 0 ∧ (∀ᶠ p in 𝓝 0, f p ∈ reachable F) ∧
      ∀ Y ∈ LieSubalgebra.lieSpan ℝ A F, ∃ v, Y * f 0 = f 0 * D v := by
  have := FiniteDimensional.completeSpace ℝ A
  obtain ⟨_, ⟨f, D, ⟨hf, mem⟩, rfl⟩, max⟩ := set_has_maximal_iff_noetherian.2 inferInstance
    {W : Submodule ℝ A | ∃ (f : A → A) (D : A →L[ℝ] A), (HasStrictFDerivAt f (f 0 • D) 0 ∧
      ∀ᶠ p in 𝓝 0, f p ∈ reachable F) ∧ D.range = W}
    ⟨_, fun _ => 1, 0, ⟨by simpa using hasStrictFDerivAt_const 1 0, .of_forall fun _ => one_mem _⟩, rfl⟩
  let M : Submodule ℝ A := ⨅ r : reachable F,
    (D.range.map (LinearMap.mulLeft ℝ (r * f 0))).comap (LinearMap.mulRight ℝ (r * f 0))
  have hM Y : Y ∈ M ↔ ∀ r ∈ reachable F, ∃ v, r * f 0 * D v = Y * (r * f 0) := by
    simp [M, mul_assoc]
  have gen X (hX : X ∈ F) : X ∈ M := (hM X).2 fun r hr => by
    have hu := units _ (mul_mem hr mem.self_of_nhds)
    set Z := Ring.inverse (r * f 0) * (X * (r * f 0))
    have hZ : r * f 0 * Z = X * (r * f 0) := Ring.mul_inverse_cancel_left _ _ hu
    by_contra! h
    have out : Z ∉ D.range := fun ⟨v, hv⟩ => h v (hZ ▸ congrArg _ hv)
    obtain ⟨v, h₁, h₂⟩ : ∃ v, D v = 0 ∧ v ≠ 0 := by
      by_contra! inj
      exact out (LinearMap.injective_iff_surjective.1 ((injective_iff_map_eq_zero D).2 inj) Z)
    obtain ⟨ℓ, hℓ⟩ := SeparatingDual.exists_eq_one (R := ℝ) h₂
    have d : HasStrictFDerivAt (fun p => exp ((1 + ℓ p) • X)) (ℓ.smulRight (exp X * X)) 0 := by
      have := (hasStrictDerivAt_exp_smul_const (𝕂 := ℝ) X (1 + ℓ 0)).hasStrictFDerivAt.comp 0
        (ℓ.hasStrictFDerivAt.const_add 1)
      exact this.congr_fderiv (by ext; simp)
    refine max _ ⟨fun p => exp ((1 + ℓ p) • X) * r * f p, D + ℓ.smulRight Z,
      ⟨((d.mul_const' r).mul' hf).congr_fderiv ?_, ?_⟩, rfl⟩ (lt_of_le_of_ne ?_ fun e => out ?_)
    · ext w
      simp [mul_assoc, ← hZ]
    · filter_upwards [mem, continuousAt_const.eventually_lt (f := fun _ => (0 : ℝ))
        (g := fun p => 1 + ℓ p) (by fun_prop) (by simp)] with p h₁ h₂
      exact mul_mem (mul_mem (exp_mem_reachable hX h₂.le) hr) h₁
    · rintro _ ⟨w, rfl⟩
      exact ⟨w - ℓ w • v, by simp [h₁, hℓ]⟩
    · exact e ▸ ⟨v, by simp [h₁, hℓ]⟩
  have lie X (hX : X ∈ F) Y (hY : Y ∈ M) : ⁅X, Y⁆ ∈ M := by
    rw [← neg_mem_iff, ← neg_lie]
    refine deriv_mem (hasDerivAt_conj (-X) Y) fun t ht => (hM _).2 fun r hr => ?_
    obtain ⟨v, hv⟩ := (hM Y).1 hY _ (mul_mem (exp_mem_reachable hX ht) hr)
    refine ⟨v, ?_⟩
    rw [neg_neg, mul_assoc _ _ (r * f 0), mul_assoc _ Y, ← mul_assoc (exp _) r, ← hv, smul_neg]
    simp only [← mul_assoc, exp_neg_mul_exp ℝ, one_mul]
  let N : LieSubalgebra ℝ A :=
    { carrier := {Z | Z ∈ M ∧ ∀ Y ∈ M, ⁅Z, Y⁆ ∈ M}
      zero_mem' := ⟨M.zero_mem, by simp⟩
      add_mem' := fun a b => ⟨M.add_mem a.1 b.1, fun Y hY =>
        by rw [add_lie]; exact M.add_mem (a.2 Y hY) (b.2 Y hY)⟩
      smul_mem' := fun c _ a => ⟨M.smul_mem c a.1, fun Y hY =>
        by rw [smul_lie]; exact M.smul_mem c (a.2 Y hY)⟩
      lie_mem' := fun a b => ⟨a.2 _ b.1, fun Y hY =>
        by rw [lie_lie]; exact M.sub_mem (a.2 _ (b.2 Y hY)) (b.2 _ (a.2 Y hY))⟩ }
  refine ⟨f, D, hf, mem, fun Y hY => ?_⟩
  have : Y ∈ N := LieSubalgebra.lieSpan_le.2 (fun X hX => And.intro (gen X hX) (lie X hX)) hY
  simpa [eq_comm] using (hM Y).1 this.1 1 (one_mem _)

theorem exists_interior (closed : IsClosed (G : Set A)) (units : ∀ g ∈ G, IsUnit g)
    (inv : ∀ g ∈ G, Ring.inverse g ∈ G) (hF : F ⊆ lieAlgebraOf G)
    (rank : lieAlgebraOf G ⊆ LieSubalgebra.lieSpan ℝ A F) :
    ∃ g ∈ reachable F, ∀ᶠ x in 𝓝 g, x ∈ G → x ∈ reachable F := by
  have := FiniteDimensional.completeSpace ℝ A
  have le := reachable_le hF
  obtain ⟨f, D, hf, mem, h⟩ := exists_family (F := F) fun g hg => units g (le hg)
  obtain ⟨𝔤, h𝔤⟩ := exists_lieSubalgebra closed inv
  obtain ⟨C, hC⟩ := 𝔤.toSubmodule.exists_isCompl
  have := FiniteDimensional.completeSpace ℝ C
  have hg := le mem.self_of_nhds
  have hu := units _ hg
  have d := ((hf.comp ((0, 0) : A × C) hasStrictFDerivAt_fst).mul'
    (hasStrictFDerivAt_exp.comp ((0, 0) : A × C)
      (C.subtypeL ∘L .snd ℝ A C).hasStrictFDerivAt)).map_nhds_eq_of_surj
    (LinearMap.range_eq_top.2 fun x => by
      obtain ⟨Y, hY, c, hc, e⟩ := Submodule.mem_sup.1
        (hC.sup_eq_top ▸ Submodule.mem_top : Ring.inverse (f 0) * x ∈ _)
      obtain ⟨v, hv⟩ := h _ (rank (conj_mem_lieAlgebraOf hg (inv _ hg) (Ring.mul_inverse_cancel _ hu)
        (Ring.inverse_mul_cancel _ hu) (h𝔤.le hY)))
      rw [Ring.inverse_mul_cancel_right _ _ hu] at hv
      exact ⟨(v, ⟨c, hc⟩), by
        simp [← hv, ← mul_add, add_comm c, e, Ring.mul_inverse_cancel_left _ _ hu]⟩)
  refine ⟨f 0, mem.self_of_nhds, ?_⟩
  simp only [Pi.mul_apply, Prod.mk_zero_zero, map_zero, exp_zero, mul_one,
    Prod.fst_zero] at d
  rw [← d, eventually_map]
  filter_upwards [(continuous_fst.tendsto' 0 0 rfl).eventually mem,
    (continuous_snd.tendsto' 0 0 rfl).eventually (eventually_eq_zero
      (fun _ h _ => closed.closure_subset h) inv (D := C)
      fun Y hY h => Submodule.disjoint_def.1 hC.disjoint Y (h𝔤.ge h) hY)]
    with z h₁ h₂ h₃
  have := mul_mem (inv _ (le h₁)) h₃
  simp only [Pi.mul_apply, Ring.inverse_mul_cancel_left _ _ (units _ (le h₁))] at this
  simpa [h₂ this] using h₁

theorem reachable_eq_of_rank (compact : IsCompact (G : Set A)) (connected : IsPreconnected (G : Set A))
    (units : ∀ g ∈ G, IsUnit g) (hF : F ⊆ lieAlgebraOf G)
    (rank : lieAlgebraOf G ⊆ LieSubalgebra.lieSpan ℝ A F) : reachable F = G := by
  have := FiniteDimensional.completeSpace ℝ A
  have inv g (hg : g ∈ G) := inverse_mem compact units hg
  have le := reachable_le hF
  obtain ⟨g, hg, near⟩ := exists_interior compact.isClosed units inv hF rank
  have hu := units g (le hg)
  set K := (reachable F).topologicalClosure
  have KG : K ≤ G := (reachable F).topologicalClosure_minimal le compact.isClosed
  have closedK : IsClosed (K : Set A) := (reachable F).isClosed_topologicalClosure
  have gK := inverse_mem (compact.of_isClosed_subset closedK KG) (fun x hx => units x (KG hx))
    ((reachable F).le_topologicalClosure hg)
  have GK : (G : Set A) ⊆ K := by
    have := Subtype.preconnectedSpace connected
    have : IsClopen ((↑) ⁻¹' (K : Set A) : Set (G : Set A)) :=
      ⟨closedK.preimage continuous_subtypeVal, isOpen_iff_mem_nhds.2 fun x hx => by
        have hx' := units _ x.2
        filter_upwards [(Continuous.tendsto' (f := fun y : (G : Set A) =>
          g * (Ring.inverse (x : A) * y)) (by fun_prop) x g
            (by simp [Ring.inverse_mul_cancel _ hx'])).eventually near] with y hy
        have := mul_mem hx (mul_mem gK ((reachable F).le_topologicalClosure
          (hy (mul_mem (le hg) (mul_mem (inv _ x.2) y.2)))))
        rwa [Ring.inverse_mul_cancel_left _ _ hu, Ring.mul_inverse_cancel_left _ _ hx'] at this⟩
    exact fun x hx => (this.eq_univ ⟨⟨1, G.one_mem⟩, K.one_mem⟩).ge (mem_univ ⟨x, hx⟩)
  refine le_antisymm le fun y hy => ?_
  have hx := mul_mem hy (inv g (le hg))
  obtain ⟨u, hu'⟩ := units _ hx
  have t : Tendsto (fun x => Ring.inverse x * y) (𝓝 (y * Ring.inverse g)) (𝓝 g) := by
    convert (hu' ▸ NormedRing.inverse_continuousAt u :).tendsto.mul_const y
    rw [eq_comm, Ring.inverse_mul_eq_iff_eq_mul _ _ _ (units _ hx), Ring.inverse_mul_cancel_right _ _ hu]
  obtain ⟨r, hr, h⟩ := ((mem_closure_iff_frequently.1 (GK hx)).and_eventually
    (t.eventually near)).exists
  simpa [Ring.mul_inverse_cancel_left _ _ (units r (le hr))] using
    mul_mem hr (h (mul_mem (inv r (le hr)) hy))

theorem exists_exp_mul_exp (L : LieSubalgebra ℝ A) {δ : ℝ} (hδ : 0 < δ) : ∃ ε > 0, ∀ x ∈ L, ∀ y ∈ L,
    ‖x‖ < ε → ‖y‖ < ε → ∃ z ∈ L, ‖z‖ < δ ∧ exp x * exp y = exp z := by
  have := FiniteDimensional.completeSpace ℝ A
  have : ∀ᶠ s : ℝ in 𝓝 0, s < Real.log 2 ∧ -Real.log (2 - Real.exp s) < δ :=
    (eventually_lt_nhds (Real.log_pos one_lt_two)).and (ContinuousAt.eventually_lt
      (ContinuousAt.log (by fun_prop) (by norm_num)).neg continuousAt_const (by norm_num [hδ]))
  obtain ⟨ε, hε, h⟩ := Metric.eventually_nhds_iff.1 this
  refine ⟨ε / 2, half_pos hε, fun x hx y hy h₁ h₂ => ?_⟩
  obtain ⟨h₃, h₄⟩ := h (y := ‖x‖ + ‖y‖) (by
    rw [dist_zero_right, Real.norm_of_nonneg (by positivity)]
    linarith)
  exact ⟨_, bch_mem h₃ L L.toSubmodule.isClosed_of_finiteDimensional hx hy,
    (norm_bch_le h₃).trans_lt h₄, exp_mul_exp h₃⟩

theorem lieAlgebraOf_reachable_subset :
    lieAlgebraOf (reachable F) ⊆ LieSubalgebra.lieSpan ℝ A F := by
  have := FiniteDimensional.completeSpace ℝ A
  intro Z hZ
  set L := LieSubalgebra.lieSpan ℝ A F
  obtain ⟨Λ, hΛ, Λ1, left, -⟩ := exists_log (A := A)
  obtain ⟨δ, hδ, left⟩ := Metric.eventually_nhds_iff.1 left
  simp only [dist_zero_right] at left
  obtain ⟨ε₁, hε₁, h₁⟩ := exists_exp_mul_exp L hδ
  obtain ⟨ε₂, hε₂, h₂⟩ := exists_exp_mul_exp L hε₁
  have hε := lt_min hε₁ hε₂
  obtain ⟨q, hq⟩ := TopologicalSpace.exists_dense_seq L.toSubmodule
  let P (g : A) := ∃ (l : List ℕ), ∃ b ∈ L, ‖b‖ < min ε₁ ε₂ ∧
    g = exp b * (l.map fun n => exp (q n : A)).prod
  have step x (hx : x ∈ L) (nx : ‖x‖ < ε₂) g (hg : P g) : P (exp x * g) := by
    obtain ⟨l, b, hb, nb, rfl⟩ := hg
    obtain ⟨c, hc, nc, e⟩ := h₂ x hx b hb nx (nb.trans_le (min_le_right _ _))
    have one := exp_mul_exp_neg ℝ c
    have : ∀ᶠ y : A in 𝓝 c, ‖y‖ < ε₁ ∧ ‖Λ (exp c * exp (-y))‖ < min ε₁ ε₂ :=
      (continuous_norm.continuousAt.eventually_lt continuousAt_const nc).and
        (ContinuousAt.eventually_lt (hΛ.continuousAt.comp_of_eq (continuous_const.mul
          (continuous_exp.comp continuous_neg)).continuousAt one).norm continuousAt_const
            (by simpa [one, Λ1] using hε))
    obtain ⟨n, n₁, n₂⟩ := hq.mem_nhds
      ((continuous_subtypeVal.tendsto (⟨c, hc⟩ : L.toSubmodule)).eventually this)
    obtain ⟨z, hz, nz, e'⟩ := h₁ c hc _ (L.neg_mem (q n).2) nc (by rwa [norm_neg])
    refine ⟨n :: l, z, hz, by rwa [e', left nz] at n₂, ?_⟩
    rw [← mul_assoc, e, ← e', List.map_cons, List.prod_cons, mul_assoc, ← mul_assoc (exp (-_)),
      exp_neg_mul_exp ℝ, one_mul]
  have cover g (hg : g ∈ reachable F) : P g := by
    induction hg using Submonoid.closure_induction_left with
    | one => exact ⟨[], 0, L.zero_mem, by simpa using hε, by simp⟩
    | mul_left x hx y _ hy =>
      obtain ⟨t, -, X, hX, rfl⟩ := hx
      obtain ⟨n, hn⟩ := exists_nat_gt (‖t • X‖ / ε₂)
      have n0 : (0 : ℝ) < n := (by positivity : (0 : ℝ) ≤ _).trans_lt hn
      have small : ‖(n : ℝ)⁻¹ • t • X‖ < ε₂ := by
        rw [norm_smul, norm_inv, Real.norm_natCast, inv_mul_lt_iff₀ n0]
        exact (div_lt_iff₀ hε₂).1 hn
      rw [← smul_inv_smul₀ n0.ne' (t • X), exp_natCast_smul]
      generalize hw : (n : ℝ)⁻¹ • t • X = w at small
      have : w ∈ L := hw ▸ L.smul_mem _ (L.smul_mem _ (LieSubalgebra.subset_lieSpan hX))
      exact Nat.rec (motive := fun k => P (exp w ^ k * y)) (by simpa)
        (fun k ih => by rw [pow_succ', mul_assoc]; exact step w this small _ ih) n
  choose l b hb nb e using fun s : ℝ => cover _ (hZ s)
  have η : 0 < δ / (‖Z‖ + 1) := by positivity
  obtain ⟨s, hs, s', hs', h, ne⟩ : ∃ s ∈ Ioo 0 (δ / (‖Z‖ + 1)), ∃ s' ∈ Ioo 0 (δ / (‖Z‖ + 1)),
      l s = l s' ∧ s ≠ s' := by
    by_contra! inj
    have := ((mapsTo_univ l _).countable_of_injOn inj countable_univ).measure_zero MeasureTheory.volume
    simp [η.not_ge] at this
  obtain ⟨z, hz, nz, e'⟩ := h₁ _ (hb s) _ (L.neg_mem (hb s')) ((nb s).trans_le (min_le_left _ _))
    (by simpa using (nb s').trans_le (min_le_left _ _))
  have : exp ((s - s') • Z) = exp z := by
    have u : IsUnit (exp (s' • Z)) := ⟨⟨_, _, exp_mul_exp_neg ℝ _, exp_neg_mul_exp ℝ _⟩, rfl⟩
    rw [← u.mul_left_inj, exp_smul_mul_exp_smul, sub_add_cancel, ← e', e s, e s', h, mul_assoc,
      ← mul_assoc (exp (-_)), exp_neg_mul_exp ℝ, one_mul]
  have small : ‖(s - s') • Z‖ < δ := by
    have : |s - s'| < δ / (‖Z‖ + 1) := abs_lt.2 ⟨by linarith [hs.1, hs'.2], by linarith [hs.2, hs'.1]⟩
    rw [lt_div_iff₀ (by positivity)] at this
    rw [norm_smul, Real.norm_eq_abs]
    nlinarith [abs_nonneg (s - s')]
  rw [← left nz, ← this, left small] at hz
  simpa [smul_smul, sub_ne_zero.2 ne] using L.smul_mem (s - s')⁻¹ hz

end Science.QuantumControl
