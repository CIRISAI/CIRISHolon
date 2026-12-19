/-
CIRISHolon.BeatTrace: the beat's half-trace and its signed symmetries (DISC-03; paper II, DISC-03; original
paper 3, Theorem t:beat).

The beat `P = Λ₂₀₁ Λ₁₂₀ Λ₀₁₂` is `HeldPatterns.beatTurn k`, the product of the fifteen sub-steps of
`StraightLine.beat` at momentum `k` per cell. With `c_j = cos k_j`, `s_j = sin k_j`, `γ = Π c_j`,
`τ = Π s_j`, `e₁ = Σ c_j`, `e₂ = Σ_{i<j} c_i c_j`:

PROVED:

  * `beat_half_trace`      `½ tr P = γ³ - γ (1 - γ)(e₁ + e₂) + τ (1 - γ)²` (the real part of the beat's quaternion).
  * `half_trace_act`       a signed permutation `g` of the axes changes the half-trace by nothing when it changes an
                           even number of signs, and by `-2 τ (1 - γ)²` when odd.
  * `symmetry_iff_even`    `g` leaves the half-trace invariant at every momentum exactly when it changes an even
                           number of signs (the witness `(π/2, π/2, π/2)`, where the change is `-2`).
  * `symmetries_24`        of the 48 signed permutations exactly 24 are symmetries.
  * `frame_symmetric_48`   the frame's half-trace `γ` is invariant under all 48.
  * `half_trace_axis`      on an axis, `½ tr P = cos 3 k_0`.

Scope: the paper's statements (a), (b) and the closed form. Its (c) (`P(-k)` is the inverse of the reversed
beat) and the computed search over the 384 maps `k ↦ D k + π t` are not stated here.
-/
import CIRISHolon.HeldPatterns

namespace CIRISHolon.BeatTrace

open CIRISHolon.StraightLine CIRISHolon.HeldPatterns

noncomputable section

/-- `γ = Π cos k_j`. -/
def gam (k : Axis → ℝ) : ℝ := ∏ i, Real.cos (k i)
/-- `τ = Π sin k_j`. -/
def tau (k : Axis → ℝ) : ℝ := ∏ i, Real.sin (k i)
/-- `e₁ = Σ cos k_j`. -/
def e1 (k : Axis → ℝ) : ℝ := ∑ i, Real.cos (k i)
/-- `e₂ = Σ_{i<j} cos k_i cos k_j`, written as `(e₁² - Σ cos² k_j) / 2`. -/
def e2 (k : Axis → ℝ) : ℝ := (e1 k ^ 2 - ∑ i, Real.cos (k i) ^ 2) / 2

/-- The closed form of the beat's half-trace. -/
def halfTrace (k : Axis → ℝ) : ℝ :=
  gam k ^ 3 - gam k * (1 - gam k) * (e1 k + e2 k) + tau k * (1 - gam k) ^ 2

/-- **The beat's half-trace.** -/
theorem beat_half_trace (k : Axis → ℝ) : (beatTurn k).re = halfTrace k := by
  rw [beatTurn_eq_frames, wave_frame_zero_full, wave_frame_one_full, wave_frame_two_full]
  simp only [halfTrace, gam, tau, e1, e2, Fin.prod_univ_three, Fin.sum_univ_three, tmul]
  have h0 := Real.sin_sq_add_cos_sq (k 0)
  have h1 := Real.sin_sq_add_cos_sq (k 1)
  have h2 := Real.sin_sq_add_cos_sq (k 2)
  set c0 := Real.cos (k 0); set c1 := Real.cos (k 1); set c2 := Real.cos (k 2)
  set s0 := Real.sin (k 0); set s1 := Real.sin (k 1); set s2 := Real.sin (k 2)
  linear_combination (-c0 * c1 ^ 2 * c2 * (c1 * c2 + c2 + 1)) * h0
    + (-c0 * c1 * c2 ^ 2 * (c0 * c2 + c0 + 1)) * h1
    + (-c0 ^ 2 * c1 * c2 * (c0 * c1 + c1 + 1)) * h2

/-- A signed permutation of the axes: a permutation and the axes whose sign it changes. -/
abbrev SignedPerm := Equiv.Perm Axis × (Axis → Bool)

/-- Its action on momenta: `(g k)_i = ± k_{π i}`. -/
def act (g : SignedPerm) (k : Axis → ℝ) : Axis → ℝ :=
  fun i => (if g.2 i then -1 else 1) * k (g.1 i)

/-- The number of signs it changes. -/
def flips (g : SignedPerm) : ℕ := (Finset.univ.filter fun i => g.2 i = true).card

theorem cos_act (g : SignedPerm) (k : Axis → ℝ) (i : Axis) :
    Real.cos (act g k i) = Real.cos (k (g.1 i)) := by
  unfold act; split_ifs <;> simp

theorem sin_act (g : SignedPerm) (k : Axis → ℝ) (i : Axis) :
    Real.sin (act g k i) = (if g.2 i then -1 else 1) * Real.sin (k (g.1 i)) := by
  unfold act; split_ifs <;> simp

theorem gam_act (g : SignedPerm) (k : Axis → ℝ) : gam (act g k) = gam k := by
  unfold gam; simp only [cos_act]
  exact Equiv.prod_comp g.1 (fun i => Real.cos (k i))

theorem e1_act (g : SignedPerm) (k : Axis → ℝ) : e1 (act g k) = e1 k := by
  unfold e1; simp only [cos_act]
  exact Equiv.sum_comp g.1 (fun i => Real.cos (k i))

theorem e2_act (g : SignedPerm) (k : Axis → ℝ) : e2 (act g k) = e2 k := by
  unfold e2; rw [e1_act]; simp only [cos_act]
  rw [Equiv.sum_comp g.1 (fun i => Real.cos (k i) ^ 2)]

theorem sign_prod (b : Axis → Bool) :
    (∏ i, (if b i then (-1 : ℝ) else 1)) = (-1) ^ (Finset.univ.filter fun i => b i = true).card := by
  rw [Finset.prod_ite, Finset.prod_const_one, mul_one, Finset.prod_const]

theorem tau_act (g : SignedPerm) (k : Axis → ℝ) : tau (act g k) = (-1) ^ flips g * tau k := by
  unfold tau flips; simp only [sin_act]
  rw [Finset.prod_mul_distrib, sign_prod, Equiv.prod_comp g.1 (fun i => Real.sin (k i))]

/-- **What a signed permutation does to the half-trace.** -/
theorem half_trace_act (g : SignedPerm) (k : Axis → ℝ) :
    halfTrace (act g k) =
      if Even (flips g) then halfTrace k else halfTrace k - 2 * tau k * (1 - gam k) ^ 2 := by
  unfold halfTrace
  rw [gam_act, e1_act, e2_act, tau_act]
  split_ifs with h
  · rw [h.neg_one_pow]; ring
  · rw [(Nat.not_even_iff_odd.mp h).neg_one_pow]; ring

/-- The witness `(π/2, π/2, π/2)`: `τ (1 - γ)² = 1`. -/
theorem witness : tau (fun _ => Real.pi / 2) * (1 - gam (fun _ => Real.pi / 2)) ^ 2 = 1 := by
  simp [tau, gam]

/-- **Exactly the even sign changes are symmetries.** -/
theorem symmetry_iff_even (g : SignedPerm) :
    (∀ k, halfTrace (act g k) = halfTrace k) ↔ Even (flips g) := by
  constructor
  · intro h
    by_contra hodd
    have := h (fun _ => Real.pi / 2)
    rw [half_trace_act, if_neg hodd] at this
    have w := witness
    linarith
  · intro he k
    rw [half_trace_act, if_pos he]

open Classical in
/-- **24 of the 48 signed permutations are symmetries of the beat's half-trace.** -/
theorem symmetries_24 :
    Fintype.card SignedPerm = 48 ∧
    (Finset.univ.filter fun g : SignedPerm => ∀ k, halfTrace (act g k) = halfTrace k).card = 24 := by
  refine ⟨by decide, ?_⟩
  have e : (Finset.univ.filter fun g : SignedPerm => ∀ k, halfTrace (act g k) = halfTrace k)
      = Finset.univ.filter fun g : SignedPerm => Even (flips g) := by
    ext g; simp only [Finset.mem_filter, Finset.mem_univ, true_and, symmetry_iff_even]
  rw [e]
  decide

/-- The frame's half-trace `γ` keeps all 48. -/
theorem frame_symmetric_48 (g : SignedPerm) (k : Axis → ℝ) :
    (wave (fun a => act g k a / 2) (frame 0)).re = (wave (fun a => k a / 2) (frame 0)).re := by
  rw [wave_frame_zero_full, wave_frame_zero_full]
  have := gam_act g k
  simp only [gam, Fin.prod_univ_three] at this
  simpa [mul_assoc] using this

/-- **On an axis the half-trace is `cos 3 k₀`.** -/
theorem half_trace_axis (x : ℝ) : halfTrace ![x, 0, 0] = Real.cos (3 * x) := by
  simp [halfTrace, gam, tau, e1, e2, Fin.prod_univ_three, Fin.sum_univ_three, Real.cos_three_mul]
  ring

end

end CIRISHolon.BeatTrace
