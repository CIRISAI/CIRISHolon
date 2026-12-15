import CIRISHolon.RelationalEndToEnd
import CIRISHolon.FinalThree

/-! The six PAIR_B residuals and the physical cone gate are separate reductions.
The former applies to two walkers at fixed total momentum, away from free poles.
The latter refers to the half-Hessians of identified physical poles. -/
namespace CIRISHolon.ContactEndToEnd

open RelationalEndToEnd FinalThree Matrix
noncomputable section

abbrev SpinPair := Fin 4 → ℂ
abbrev Ports := Fin (schedule pairB).length → SpinPair

theorem port_count : (schedule pairB).length * Fintype.card (Fin 4) = 24 := by
  rw [six_pulse_geometry.2.2.2, Fintype.card_fin]

/-- The equal-copy Givens layers add, and the six y travels commute with
    them. Their phase vanishes off the origin, with an odd term in its square. -/
def equalCopyY (k : ℝ) : ℝ :=
  6*k + (schedule pairB).length * (Real.pi/24) * (-1/3 + 1/4)

theorem shifted_zero : equalCopyY (Real.pi/288) = 0 ∧
    ∀ k, equalCopyY k ^ 2 - equalCopyY (-k) ^ 2 = -Real.pi * k / 2 := by
  simp only [equalCopyY, six_pulse_geometry.2.2.2, Nat.cast_ofNat]
  constructor
  · ring
  · intro k; ring

variable {E : Type*} [AddCommGroup E] [Module ℂ E]

/-- A stage ends at coincidence. `kick` extracts the *change*, not the
    post-collision amplitude. `put` embeds four amplitudes at r = 0. -/
structure Stage (E : Type*) [AddCommGroup E] [Module ℂ E] where
  travel : E →ₗ[ℂ] E
  kick : E →ₗ[ℂ] SpinPair
  put : SpinPair →ₗ[ℂ] E

def advance (s : Stage E) (x : E) := s.travel x + s.put (s.kick (s.travel x))

/-- Telescoping identity for a complete pulse history, with an arbitrary
    free tail after the final pulse. `U` and `F` are states at stage n. -/
theorem replay {n : ℕ} (s : Fin n → Stage E) (U F J : ℕ → E)
    (start : U 0 = F 0) (empty : J 0 = 0)
    (live : ∀ i : Fin n, U (i.val+1) = advance (s i) (U i.val))
    (free : ∀ i : Fin n, F (i.val+1) = (s i).travel (F i.val))
    (inject : ∀ i : Fin n, J (i.val+1) = (s i).travel (J i.val) +
      (s i).put ((s i).kick ((s i).travel (U i.val)))) (tail : E →ₗ[ℂ] E) :
    tail (U n) = tail (F n) + tail (J n) := by
  have aux : ∀ m ≤ n, U m = F m + J m := by
    intro m
    induction m with
    | zero => simp [start, empty]
    | succ m ih =>
      intro h
      let i : Fin n := ⟨m, h⟩
      change U (i.val+1) = F (i.val+1) + J (i.val+1)
      rw [live i, free i, inject i, advance, ih (Nat.le_of_succ_le h), map_add, add_assoc]
  rw [aux n le_rfl, map_add]

/-- Weinstein–Aronszajn reduction. R is the free resolvent. The two inverse
    laws deliberately exclude free poles. Both directions preserve nonzero
    vectors, even for a rank-deficient contact. -/
theorem pole_iff_ports (U F : E →ₗ[ℂ] E) (z : ℂ)
    (B : E →ₗ[ℂ] Ports) (J : Ports →ₗ[ℂ] E) (R : E →ₗ[ℂ] E)
    (split : ∀ x, U x = F x + J (B x))
    (left : ∀ x, R (z • x - F x) = x)
    (right : ∀ y, z • R y - F (R y) = y) :
    (∃ x, x ≠ 0 ∧ U x = z • x) ↔
    (∃ b : Ports, b ≠ 0 ∧ B (R (J b)) = b) := by
  constructor
  · rintro ⟨x, hx, h⟩
    have back : R (J (B x)) = x := by
      have e : z • x - F x = J (B x) := by rw [← h, split, add_sub_cancel_left]
      rw [← e, left]
    refine ⟨B x, ?_, by rw [back]⟩
    intro zero
    apply hx
    rw [← back, zero, map_zero, map_zero]
  · rintro ⟨b, hb, h⟩
    refine ⟨R (J b), ?_, ?_⟩
    · intro zero
      exact hb (by rw [← h, zero, map_zero])
    · rw [split, h]
      exact (sub_eq_iff_eq_add'.mp (right (J b))).symm

/-- Woodbury solve used by resolvent.mjs. A solution of the small forced
    system reconstructs a solution of the original equation. -/
theorem forced_solve (U F : E →ₗ[ℂ] E) (z : ℂ)
    (B : E →ₗ[ℂ] Ports) (J : Ports →ₗ[ℂ] E) (R : E →ₗ[ℂ] E)
    (split : ∀ x, U x = F x + J (B x))
    (right : ∀ y, z • R y - F (R y) = y)
    (source : E) (b : Ports) (small : b - B (R (J b)) = B (R source)) :
    z • (R source + R (J b)) - U (R source + R (J b)) = source := by
  have recorded : B (R source + R (J b)) = b := by
    rw [map_add, ← small, sub_add_cancel]
  rw [split, recorded, ← map_add, ← sub_sub, right, add_sub_cancel_right]

/-- Reduce all tensor entries to one scalar test per species. Here t and x
    are the temporal and spatial kinetic coefficients, not measured speeds. -/
theorem cone_iff_cross {S : Type*} (D : S → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : S → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k) :
    EffectiveCone D (Real.sqrt (ZB / ZE)) ↔ ∀ s, x s * ZE = ZB * t s := by
  have pos := div_pos hb he
  constructor
  · intro cone s
    have e := cone.common s 0 0
    rw [if_pos rfl, Real.sq_sqrt pos.le, axis] at e
    exact (div_eq_div_iff (ht s).ne' he.ne').mp e
  · intro cross
    refine ⟨Real.sqrt_pos.2 pos, ?_⟩
    intro s i j
    obtain ⟨⟨a, b⟩, c, d, e, f, g⟩ := cyclic_symm_entries (D s) (symm s) (cyc s)
    have off := (cyclic_reflection_forces_isotropy _ _ (refl s)).1
    have diag := (axis s).trans ((div_eq_div_iff (ht s).ne' he.ne').mpr (cross s))
    rw [Real.sq_sqrt pos.le]
    fin_cases i <;> fin_cases j <;> simp [a, b, ← c, ← d, e, f, g, off, diag]

/-- A matter response alone cannot select a speed if independent positive
    electric and magnetic terms are allowed in the gauge action. For every
    positive target squared speed, both total coefficients can be positive
    with that ratio, keeping the matter contributions fixed. -/
theorem independent_stiffness (E₀ B₀ v : ℝ) (hv : 0 < v) :
    ∃ e b : ℝ, 0 < e ∧ 0 < b ∧ 0 < E₀ + e ∧ 0 < B₀ + b ∧
      (B₀ + b) / (E₀ + e) = v := by
  let t := max (max E₀ (B₀ / v)) 0 + 1
  have ht : 0 < t := by unfold t; linarith [le_max_right (max E₀ (B₀ / v)) 0]
  have h : max E₀ (B₀ / v) < t := by
    unfold t; linarith [le_max_left (max E₀ (B₀ / v)) 0]
  have hb := (div_lt_iff₀ hv).mp ((le_max_right _ _).trans_lt h)
  refine ⟨t - E₀, t*v - B₀, sub_pos.mpr ((le_max_left _ _).trans_lt h), sub_pos.mpr hb, ?_⟩
  rw [show E₀ + (t - E₀) = t by ring, show B₀ + (t*v - B₀) = t*v by ring]
  exact ⟨ht, mul_pos ht hv, (div_eq_iff ht.ne').mpr (mul_comm _ _)⟩

/-- Specialize the existing master theorem without accepting `EffectiveCone`
    as a premise. The kinetic identity and physical return data remain visible. -/
theorem contact_end_to_end [FiniteDimensional ℂ E]
    (P Q T : E →ₗ[ℂ] E) (seed : Set E) (hPQ : P.comp Q = 0)
    (hreturn : P.comp (T.comp Q) ≠ 0) (hinj : Function.Injective T)
    (obs : RelationalEndToEnd.M3)
    (transfer : Fin 3 → Fin 3 → RelationalEndToEnd.M3)
    (generators : Set RelationalEndToEnd.M3) (Hu Hd : RelationalEndToEnd.M3)
    (returns : RELATIONAL_RETURN_ALGEBRA_01 obs transfer generators Hu Hd)
    {S : Type*} (D : S → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : S → ℝ) (ZE ZB : ℝ) (he : 0 < ZE) (hb : 0 < ZB)
    (ht : ∀ s, 0 < t s) (axis : ∀ s, D s 0 0 = x s / t s)
    (symm : ∀ s, (D s)ᵀ = D s)
    (cyc : ∀ s i j, D s (i+1) (j+1) = D s i j)
    (refl : ∀ s (k : Fin 3 → ℝ), cyclicQuad (D s 0 0) (D s 0 1) ![-k 0, k 1, k 2] =
      cyclicQuad (D s 0 0) (D s 0 1) k)
    (cross : ∀ s, x s * ZE = ZB * t s) :
    MicroscopicFoundation ∧ (schedule pairB).length * Fintype.card (Fin 4) = 24 ∧
    (∃ a b, P a = P b ∧ P (T a) ≠ P (T b)) ∧
    (∀ y ∈ cyclic T seed, ∃ a ∈ cyclic T seed, T a = y) ∧
    (bracket Hu Hd).det.im ≠ 0 ∧ EffectiveCone D (Real.sqrt (ZB / ZE)) := by
  have cone := (cone_iff_cross D t x ZE ZB he hb ht axis symm cyc refl).mpr cross
  obtain ⟨base, _, _, _, witness, _, _, reverse, _, cp, pos, common⟩ :=
    rca_end_to_end P Q T seed hPQ hreturn hinj obs transfer generators Hu Hd D _ returns cone
  exact ⟨base, port_count, witness, reverse, cp, pos, common⟩

end
end CIRISHolon.ContactEndToEnd

#print axioms CIRISHolon.ContactEndToEnd.replay
#print axioms CIRISHolon.ContactEndToEnd.pole_iff_ports
#print axioms CIRISHolon.ContactEndToEnd.forced_solve
#print axioms CIRISHolon.ContactEndToEnd.cone_iff_cross
#print axioms CIRISHolon.ContactEndToEnd.independent_stiffness
#print axioms CIRISHolon.ContactEndToEnd.shifted_zero
#print axioms CIRISHolon.ContactEndToEnd.contact_end_to_end
