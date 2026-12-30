/-
CIRISHolon.CarrierSpectrum: the carrier's spectrum in closed form, and the 4 by 4 node gap from it.

The carrier `W = E diag (U, U†) E` (`MirrorCarrier.carrier`) has an exact closed-form spectrum, so its gap needs no
perturbation theory. With the beat's block `U = s - i (v . σ)` (`NodeGap.block`, `s = q₀`, `v = q⃗`), `U† = s + i (v . σ)`
and `E = mix (m / 2) = cos (m/2) - i sin (m/2) τ_x`:
  `diag (U, U†) = s - i (v . σ) τ_z`;  `E τ_z E = τ_z`;  `E s E = s E² = s (cos m - i sin m τ_x)`;
so `W = (s cos m) 1 - i A` with `A = s sin m τ_x + (v . σ) τ_z`, which is `WilsonRead.dirac v (s sin m)`, and
`A² = (|v|² + s² sin² m) 1` (`WilsonRead.dirac_sq`). Since `s² + |v|² = 1`, the levels of `W` are exactly
`cos Φ ± i sin Φ`, `cos Φ = s cos m`, `sin Φ = sqrt (|v|² + s² sin² m)`.

MirrorCarrier writes the blocks as the record does: `mix θ = fromBlocks (cos θ 1) (-i sin θ 1) (-i sin θ 1) (cos θ 1)`,
`τ_x` exchanging the blocks, and `carrier U V θ = mix θ * fromBlocks U 0 0 V * mix θ`; `τ_z (P) = fromBlocks P 0 0 (-P)`
is `tz` here, and `A` is `WilsonRead.dirac`, `fromBlocks (v . σ) (x 1) (x 1) (-(v . σ))`.

PROVED.

  The closed form.
  * `fromBlocks_sub'`, `pauli_ct`, `block_ct`  `v . σ` is Hermitian, so `U† = s + i (v . σ)`.
  * `tz`, `diag_block`   `diag (U, U†) = s 1 - i τ_z (v . σ)`.
  * `mix_tz_mix`         `E τ_z E = τ_z`.
  * `carrier_closed`     **`carrier (block q) (block q)† θ = (q₀ cos 2θ) 1 - i dirac (q⃗, q₀ sin 2θ)`.**

  The spectrum, exactly.
  * `IsLevel`, `shift_levels`  Every level `z` of `α 1 - i A`, `A² = ρ 1`, has `(z - α)² = -ρ`: `z = α ± i sqrt ρ`.
  * `dirac_ne_scalar`, `exists_mulVec_ne`, `level_plus`, `level_minus`, `levels_iff`  For `ρ > 0` both occur:
                         **the levels are exactly `α + i sqrt ρ` and `α - i sqrt ρ`.**

  The carrier at a mode.
  * `Qb`, `U`, `W`, `cosPhi`, `xB`, `sinPhi`, `W_closed`  `W λ k = (cos Φ) 1 - i dirac (q⃗, q₀ sin m)` with
                         `cos Φ = q₀ cos m`, `sin Φ = sqrt (|q⃗|² + q₀² sin² m)`, `m = λ G / 3`.
  * `W_levels`, `W_levels_iff`, `nsq_imv`, `unit_phase`, `level_norm`  The levels are `cos Φ ± i sin Φ`, exactly, and
                         `cos² Φ + sin² Φ = 1`: they lie on the unit circle.
  * `Phi`, `cos_Phi`, `sin_Phi`, `W_levels_phase`, `two_sin_gap`, `levels_apart_exact`  With `Φ = arccos (q₀ cos m)`
                         the levels are `e^{± i Φ}`, the phase gap is `g = min (Φ, π - Φ)`, and the two levels are
                         exactly `2 sin Φ = 2 sin g` apart.

  The node.
  * `node_sinPhi`, `node_sep`  At a node, `Q (k_n) = s` real: `sin Φ = |sin m|`, so `2 sin g = 2 |sin m|`, which is
                         `NodeGap.sep_qn`; at orbit `i ≠ 0` and `λ = 1` it is `2 sin μ` (`node_sinPhi_orbit`).

  The lower bound near a node.
  * `qq`, `sinPhi_eq_norm`, `qq_sub_le`, `sinPhi_lipschitz`  `sin Φ` is the length of `(q₀ sin m, q⃗)`, which moves
                         by at most `‖Q (k) - Q (k')‖ + |m (k) - m (k')|`: **`|sin Φ (k) - sin Φ (k')| ≤ (2 λ + 3) ‖k - k'‖₁`**
                         (`NodeGap.beat_lipschitz`, `NodeVertex.mass_first`).
  * `sinPhi_near`        **At `λ = 1` near a node of orbit `i ≠ 0`: `sin Φ (k) ≥ sin μ - 5 ‖k - k_n‖₁`.**
  * `upper_im`, `lower_im`  A level in the upper half plane has imaginary part `sin Φ`, one in the lower `-sin Φ`:
                         the filled and empty halves of HAND-5's vacuum are the two levels.
  * `node_gap_closed`    **The 4 by 4 node gap: a level of `W (k)` in the upper half plane and a level of `W (k')` in
                         the lower are at least `2 sin μ - 5 (‖k - k_n‖₁ + ‖k' - k_n‖₁)` apart**; at one mode the
                         two levels are exactly `2 sin Φ (k) ≥ 2 sin μ - 10 ‖k - k_n‖₁` apart (`node_gap_one_mode`).
  * `denom_eq`, `floquet_denominator_ge`  The Floquet denominator `|1 - e^{i (φ - φ')}|` across the halves is the
                         levels' distance and obeys the same bound.

  The chain closed.
  * `d1`, `d1_nonneg`, `d1_shift`, `d1_ball`, `d1_ball_shift`, `respGen_bounded_ball`, `node_no_log_closed`  A response
                         with numerators bounded by `C` over the carrier's Floquet denominators between its filled and
                         empty levels has logarithm coefficient `0` on a ball `‖k‖ ≤ Λ` about the node with
                         `15 (2 Λ + δ) < 2 sin μ` (`GappedNoLog.bounded_no_log`).
  * `rot_zero`, `rot0_add`, `node_rep1`, `mass_rep`, `node_gap_rep1`  The node `(π/3, 0, 0)` of orbit 1 has `Q = -1`,
                         and there the two levels of `W (k)` are at least `2 sin (7/6) - 10 ‖k - k_n‖₁` apart.

WHAT IS LEFT. Light's response on `W`, `HAND5_STAKE.md` section 2, written in Lean as the zone sum of its vertices
over these Floquet denominators; with it, `node_no_log_closed` gives each gapped node `L = 0`.
-/
import Mathlib
import CIRISHolon.NodeVertex

namespace CIRISHolon.CarrierSpectrum

open Matrix Complex Quaternion

local notation "M4" => Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ

/-! ## The closed form. -/

section Blocks

variable {n : Type*} [Fintype n] [DecidableEq n]

omit [Fintype n] [DecidableEq n] in
theorem fromBlocks_sub' {α : Type*} [Sub α] (A A' B B' C C' D D' : Matrix n n α) :
    fromBlocks A B C D - fromBlocks A' B' C' D' = fromBlocks (A - A') (B - B') (C - C') (D - D') := by
  ext (i | i) (j | j) <;> rfl

/-- `τ_z (P) = fromBlocks P 0 0 (-P)`. -/
def tz (P : Matrix n n ℂ) : Matrix (n ⊕ n) (n ⊕ n) ℂ := fromBlocks P 0 0 (-P)

/-- **`E τ_z E = τ_z`.** -/
theorem mix_tz_mix (θ : ℝ) (P : Matrix n n ℂ) :
    (MirrorCarrier.mix θ : Matrix (n ⊕ n) (n ⊕ n) ℂ) * tz P * MirrorCarrier.mix θ = tz P := by
  have hc : (Real.cos θ : ℂ) * Real.cos θ - (-I * Real.sin θ) * (-I * Real.sin θ) = 1 := by
    have h := Real.cos_sq_add_sin_sq θ
    have h' : ((Real.cos θ : ℂ)) ^ 2 + ((Real.sin θ : ℂ)) ^ 2 = 1 := by exact_mod_cast h
    linear_combination h' + (-(Real.sin θ : ℂ) ^ 2) * I_sq
  simp only [MirrorCarrier.mix, tz, fromBlocks_multiply, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
    Matrix.mul_one, Matrix.zero_mul, Matrix.mul_zero, add_zero, zero_add, Matrix.mul_neg, Matrix.neg_mul,
    smul_neg, smul_smul]
  rw [fromBlocks_inj]
  have h4 : (-I * Real.sin θ) * (-I * Real.sin θ) - (Real.cos θ : ℂ) * Real.cos θ = -1 := by
    linear_combination -hc
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [← sub_eq_add_neg, ← sub_smul, hc, one_smul]
  · rw [← sub_eq_add_neg, ← sub_smul]; convert zero_smul ℂ P using 2; ring
  · rw [← sub_eq_add_neg, ← sub_smul]; convert zero_smul ℂ P using 2; ring
  · rw [← sub_eq_add_neg, ← sub_smul, h4, neg_one_smul]

end Blocks

/-- `v . σ` is Hermitian. -/
theorem pauli_ct (v : Fin 3 → ℝ) : (WilsonRead.pauli v)ᴴ = WilsonRead.pauli v := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [WilsonRead.pauli]
  ring

/-- `U† = s + i (v . σ)`. -/
theorem block_ct (q : ℍ[ℝ]) :
    (NodeGap.block q)ᴴ = (q.re : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) + I • WilsonRead.pauli (NodeGap.imv q) := by
  rw [NodeGap.block, conjTranspose_sub, conjTranspose_smul, conjTranspose_smul, conjTranspose_one, pauli_ct,
    Complex.star_def, Complex.conj_ofReal, Complex.conj_I, neg_smul, sub_neg_eq_add]

/-- **`diag (U, U†) = s 1 - i τ_z (v . σ)`.** -/
theorem diag_block (q : ℍ[ℝ]) :
    (fromBlocks (NodeGap.block q) 0 0 (NodeGap.block q)ᴴ : M4)
      = (q.re : ℂ) • 1 - I • tz (WilsonRead.pauli (NodeGap.imv q)) := by
  rw [block_ct, NodeGap.block, tz, ← fromBlocks_one, fromBlocks_smul, fromBlocks_smul, fromBlocks_sub']
  simp only [smul_zero, sub_zero, smul_neg, sub_neg_eq_add]

/-- **The carrier in closed form:** `E diag (U, U†) E = (q₀ cos 2θ) 1 - i dirac (q⃗, q₀ sin 2θ)`. -/
theorem carrier_closed (q : ℍ[ℝ]) (θ : ℝ) :
    MirrorCarrier.carrier (NodeGap.block q) (NodeGap.block q)ᴴ θ
      = ((q.re * Real.cos (2 * θ) : ℝ) : ℂ) • 1
        - I • WilsonRead.dirac (NodeGap.imv q) (q.re * Real.sin (2 * θ)) := by
  rw [MirrorCarrier.carrier, diag_block, Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_smul, Matrix.smul_mul,
    Matrix.mul_one, MirrorCarrier.mix_add, Matrix.mul_smul, Matrix.smul_mul, mix_tz_mix, ← two_mul]
  rw [MirrorCarrier.mix, WilsonRead.dirac, tz, ← fromBlocks_one, fromBlocks_smul, fromBlocks_smul,
    fromBlocks_smul, fromBlocks_smul, fromBlocks_sub', fromBlocks_sub', fromBlocks_inj]
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [smul_smul]; push_cast; ring_nf
  · simp only [smul_zero, sub_zero, zero_sub, smul_smul, ← neg_smul]; congr 1; push_cast; ring
  · simp only [smul_zero, sub_zero, zero_sub, smul_smul, ← neg_smul]; congr 1; push_cast; ring
  · rw [smul_smul]; push_cast; ring_nf

/-! ## The spectrum, exactly. -/

/-- `z` is a level (an eigenvalue) of `B`. -/
def IsLevel (B : M4) (z : ℂ) : Prop := ∃ x : Fin 2 ⊕ Fin 2 → ℂ, x ≠ 0 ∧ B.mulVec x = z • x

/-- **Every level of `α 1 - i A` with `A² = ρ 1` is `α ± i sqrt ρ`.** -/
theorem shift_levels (α x : ℝ) (v : Fin 3 → ℝ) (z : ℂ)
    (hz : IsLevel ((α : ℂ) • (1 : M4) - I • WilsonRead.dirac v x) z) :
    z = α + I * Real.sqrt (WilsonRead.nsq v + x ^ 2) ∨ z = α - I * Real.sqrt (WilsonRead.nsq v + x ^ 2) := by
  obtain ⟨y, hy, h⟩ := hz
  have hρ : 0 ≤ WilsonRead.nsq v + x ^ 2 := by have := GappedNoLog.nsq_nonneg v; positivity
  set A := WilsonRead.dirac v x
  have hB : (-(I • A)).mulVec y = (z - α) • y := by
    rw [Matrix.sub_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec] at h
    rw [Matrix.neg_mulVec, Matrix.smul_mulVec, sub_smul, ← h]
    simp only [Matrix.smul_mulVec]
    abel
  have h2 : ((-(I • A)) * (-(I • A))).mulVec y = ((z - α) ^ 2) • y := by
    rw [← Matrix.mulVec_mulVec, hB, Matrix.mulVec_smul, hB, smul_smul, sq]
  have hsq : (-(I • A)) * (-(I • A)) = (-((WilsonRead.nsq v + x ^ 2 : ℝ) : ℂ)) • (1 : M4) := by
    rw [neg_mul_neg, smul_mul_smul_comm, WilsonRead.dirac_sq, smul_smul, I_mul_I, neg_one_mul]
  rw [hsq, Matrix.smul_mulVec, Matrix.one_mulVec] at h2
  obtain ⟨i, hi⟩ : ∃ i, y i ≠ 0 := by
    by_contra hc; push_neg at hc; exact hy (funext hc)
  have e := congrFun h2 i
  simp only [Pi.smul_apply, smul_eq_mul] at e
  have e2 : (z - α) ^ 2 = -((WilsonRead.nsq v + x ^ 2 : ℝ) : ℂ) := (mul_right_cancel₀ hi e).symm
  have hr : ((Real.sqrt (WilsonRead.nsq v + x ^ 2) : ℝ) : ℂ) ^ 2 = ((WilsonRead.nsq v + x ^ 2 : ℝ) : ℂ) := by
    rw [← ofReal_pow, Real.sq_sqrt hρ]
  have key : (z - α - I * Real.sqrt (WilsonRead.nsq v + x ^ 2)) * (z - α + I * Real.sqrt (WilsonRead.nsq v + x ^ 2))
      = 0 := by
    have : (z - α - I * Real.sqrt (WilsonRead.nsq v + x ^ 2)) * (z - α + I * Real.sqrt (WilsonRead.nsq v + x ^ 2))
        = (z - α) ^ 2 - I ^ 2 * ((Real.sqrt (WilsonRead.nsq v + x ^ 2) : ℝ) : ℂ) ^ 2 := by ring
    rw [this, e2, I_sq, hr]; ring
  rcases mul_eq_zero.mp key with h | h
  · left; linear_combination h
  · right; linear_combination h

/-- `A = dirac v x` is not a nonzero multiple of the identity: its diagonal holds `v₃` and `-v₃`. -/
theorem dirac_ne_scalar (v : Fin 3 → ℝ) (x c : ℝ) (hc : c ≠ 0) : WilsonRead.dirac v x ≠ (c : ℂ) • 1 := by
  intro h
  have h1 := congrFun (congrFun h (Sum.inl 0)) (Sum.inl 0)
  have h2 := congrFun (congrFun h (Sum.inr 0)) (Sum.inr 0)
  simp [WilsonRead.dirac, WilsonRead.pauli] at h1 h2
  have h2' : -(v 2) = c := by exact_mod_cast h2
  apply hc
  linarith

theorem exists_mulVec_ne (M : M4) (hM : M ≠ 0) : ∃ y, M.mulVec y ≠ 0 := by
  by_contra hc
  push_neg at hc
  apply hM
  have h0 : Matrix.toLin' M = 0 := LinearMap.ext fun y => by
    rw [Matrix.toLin'_apply, hc y, LinearMap.zero_apply]
  exact Matrix.toLin'.injective (by rw [h0, map_zero])

/-- For `ρ > 0`, `α + i sqrt ρ` is a level. -/
theorem level_plus (α x : ℝ) (v : Fin 3 → ℝ) (hρ : 0 < WilsonRead.nsq v + x ^ 2) :
    IsLevel ((α : ℂ) • (1 : M4) - I • WilsonRead.dirac v x) (α + I * Real.sqrt (WilsonRead.nsq v + x ^ 2)) := by
  set r := Real.sqrt (WilsonRead.nsq v + x ^ 2)
  have hr2 : ((WilsonRead.nsq v + x ^ 2 : ℝ) : ℂ) = (r : ℂ) ^ 2 := by
    rw [← ofReal_pow, Real.sq_sqrt hρ.le]
  set A := WilsonRead.dirac v x
  have hA2 : A * A = ((r : ℂ) ^ 2) • 1 := by rw [WilsonRead.dirac_sq, hr2]
  have hr0 : r ≠ 0 := (Real.sqrt_pos.mpr hρ).ne'
  obtain ⟨y, hy⟩ := exists_mulVec_ne ((r : ℂ) • 1 - A) (sub_ne_zero.mpr (dirac_ne_scalar v x r hr0).symm)
  refine ⟨((r : ℂ) • 1 - A).mulVec y, hy, ?_⟩
  have hAw : A.mulVec (((r : ℂ) • 1 - A).mulVec y) = (-(r : ℂ)) • (((r : ℂ) • 1 - A).mulVec y) := by
    rw [Matrix.mulVec_mulVec, Matrix.mul_sub, Matrix.mul_smul, Matrix.mul_one, hA2]
    simp only [Matrix.sub_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec]
    module
  simp only [Matrix.sub_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec] at hAw ⊢
  rw [hAw]
  module

/-- For `ρ > 0`, `α - i sqrt ρ` is a level. -/
theorem level_minus (α x : ℝ) (v : Fin 3 → ℝ) (hρ : 0 < WilsonRead.nsq v + x ^ 2) :
    IsLevel ((α : ℂ) • (1 : M4) - I • WilsonRead.dirac v x) (α - I * Real.sqrt (WilsonRead.nsq v + x ^ 2)) := by
  set r := Real.sqrt (WilsonRead.nsq v + x ^ 2)
  have hr2 : ((WilsonRead.nsq v + x ^ 2 : ℝ) : ℂ) = (r : ℂ) ^ 2 := by
    rw [← ofReal_pow, Real.sq_sqrt hρ.le]
  set A := WilsonRead.dirac v x
  have hA2 : A * A = ((r : ℂ) ^ 2) • 1 := by rw [WilsonRead.dirac_sq, hr2]
  have hr0 : -r ≠ 0 := neg_ne_zero.mpr (Real.sqrt_pos.mpr hρ).ne'
  have hne : (r : ℂ) • (1 : M4) + A ≠ 0 := by
    intro h
    have hA : A = ((-r : ℝ) : ℂ) • 1 := by
      rw [ofReal_neg, neg_smul, ← sub_eq_zero, sub_neg_eq_add, add_comm]; exact h
    exact dirac_ne_scalar v x (-r) hr0 hA
  obtain ⟨y, hy⟩ := exists_mulVec_ne ((r : ℂ) • 1 + A) hne
  refine ⟨((r : ℂ) • 1 + A).mulVec y, hy, ?_⟩
  have hAw : A.mulVec (((r : ℂ) • 1 + A).mulVec y) = (r : ℂ) • (((r : ℂ) • 1 + A).mulVec y) := by
    rw [Matrix.mulVec_mulVec, Matrix.mul_add, Matrix.mul_smul, Matrix.mul_one, hA2]
    simp only [Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec]
    module
  simp only [Matrix.sub_mulVec, Matrix.add_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec] at hAw ⊢
  rw [hAw]
  module

/-- **For `ρ > 0` the levels of `α 1 - i A` are exactly `α + i sqrt ρ` and `α - i sqrt ρ`.** -/
theorem levels_iff (α x : ℝ) (v : Fin 3 → ℝ) (hρ : 0 < WilsonRead.nsq v + x ^ 2) (z : ℂ) :
    IsLevel ((α : ℂ) • (1 : M4) - I • WilsonRead.dirac v x) z ↔
      z = α + I * Real.sqrt (WilsonRead.nsq v + x ^ 2) ∨ z = α - I * Real.sqrt (WilsonRead.nsq v + x ^ 2) := by
  constructor
  · exact shift_levels α x v z
  · rintro (h | h) <;> rw [h]
    · exact level_plus α x v hρ
    · exact level_minus α x v hρ

/-! ## The carrier at a mode. -/

/-- The beat's quaternion `Q (k)`. -/
noncomputable def Qb (k : Fin 3 → ℝ) : ℍ[ℝ] := ClosedGroupLead.qB k OrderBlind.subs

/-- The beat `U (k)`, the block of its quaternion (`NodeGap.beat_sep_near`). -/
noncomputable def U (k : Fin 3 → ℝ) : Matrix (Fin 2) (Fin 2) ℂ := NodeGap.block (Qb k)

/-- **The carrier** `W λ k = E (k) diag (U (k), U (k)†) E (k)`, `E (k) = mix (m (k) / 2)`, `m = λ G / 3`. -/
noncomputable def W (lam : ℝ) (k : Fin 3 → ℝ) : M4 :=
  MirrorCarrier.carrier (U k) (U k)ᴴ (NodeVertex.mass lam k / 2)

/-- `cos Φ = q₀ cos m`. -/
noncomputable def cosPhi (lam : ℝ) (k : Fin 3 → ℝ) : ℝ := (Qb k).re * Real.cos (NodeVertex.mass lam k)

/-- `q₀ sin m`, the read's mixing of the beat's real part. -/
noncomputable def xB (lam : ℝ) (k : Fin 3 → ℝ) : ℝ := (Qb k).re * Real.sin (NodeVertex.mass lam k)

/-- `sin Φ = sqrt (|q⃗|² + q₀² sin² m)`. -/
noncomputable def sinPhi (lam : ℝ) (k : Fin 3 → ℝ) : ℝ :=
  Real.sqrt (WilsonRead.nsq (NodeGap.imv (Qb k)) + xB lam k ^ 2)

/-- **`W λ k = (cos Φ) 1 - i dirac (q⃗, q₀ sin m)`.** -/
theorem W_closed (lam : ℝ) (k : Fin 3 → ℝ) :
    W lam k = (cosPhi lam k : ℂ) • 1 - I • WilsonRead.dirac (NodeGap.imv (Qb k)) (xB lam k) := by
  rw [W, U, carrier_closed, show 2 * (NodeVertex.mass lam k / 2) = NodeVertex.mass lam k by ring]
  rfl

theorem sinPhi_nonneg (lam : ℝ) (k : Fin 3 → ℝ) : 0 ≤ sinPhi lam k := Real.sqrt_nonneg _

/-- **The levels of `W` are `cos Φ ± i sin Φ`.** -/
theorem W_levels (lam : ℝ) (k : Fin 3 → ℝ) (z : ℂ) (hz : IsLevel (W lam k) z) :
    z = cosPhi lam k + I * sinPhi lam k ∨ z = cosPhi lam k - I * sinPhi lam k := by
  rw [W_closed] at hz
  exact shift_levels _ _ _ z hz

/-- **When `sin Φ > 0` both occur: the levels of `W` are exactly `cos Φ ± i sin Φ`.** -/
theorem W_levels_iff (lam : ℝ) (k : Fin 3 → ℝ) (hr : 0 < sinPhi lam k) (z : ℂ) :
    IsLevel (W lam k) z ↔ z = cosPhi lam k + I * sinPhi lam k ∨ z = cosPhi lam k - I * sinPhi lam k := by
  rw [W_closed]
  rw [sinPhi] at hr ⊢
  generalize cosPhi lam k = c
  generalize NodeGap.imv (Qb k) = v at hr ⊢
  generalize xB lam k = x at hr ⊢
  exact levels_iff _ _ _ (Real.sqrt_pos.mp hr) z

theorem nsq_imv (q : ℍ[ℝ]) : WilsonRead.nsq (NodeGap.imv q) = q.imI ^ 2 + q.imJ ^ 2 + q.imK ^ 2 := by
  simp [WilsonRead.nsq, NodeGap.imv]

/-- **`cos² Φ + sin² Φ = 1`**, from `|Q| = 1`. -/
theorem unit_phase (lam : ℝ) (k : Fin 3 → ℝ) : cosPhi lam k ^ 2 + sinPhi lam k ^ 2 = 1 := by
  have hQ := ClosedGroupLead.qB_normSq k OrderBlind.subs
  rw [normSq_def'] at hQ
  have h0 : 0 ≤ WilsonRead.nsq (NodeGap.imv (Qb k)) + xB lam k ^ 2 := by
    have := GappedNoLog.nsq_nonneg (NodeGap.imv (Qb k)); positivity
  rw [sinPhi, Real.sq_sqrt h0, cosPhi, xB, nsq_imv, Qb]
  have hcs := Real.cos_sq_add_sin_sq (NodeVertex.mass lam k)
  nlinarith [hcs]

/-- Each level of `W` lies on the unit circle. -/
theorem level_norm (lam : ℝ) (k : Fin 3 → ℝ) (z : ℂ) (hz : IsLevel (W lam k) z) : ‖z‖ = 1 := by
  have hu := unit_phase lam k
  have hsq : ‖z‖ ^ 2 = 1 := by
    rw [Complex.sq_norm]
    rcases W_levels lam k z hz with h | h <;> rw [h] <;> clear h hz <;>
      generalize cosPhi lam k = c at hu ⊢ <;> generalize sinPhi lam k = r at hu ⊢ <;> simp [Complex.normSq_apply] <;> nlinarith [hu]
  have := norm_nonneg z
  nlinarith

/-- `Φ = arccos (q₀ cos m)`, in `[0, π]`. -/
noncomputable def Phi (lam : ℝ) (k : Fin 3 → ℝ) : ℝ := Real.arccos (cosPhi lam k)

theorem cosPhi_bounds (lam : ℝ) (k : Fin 3 → ℝ) : -1 ≤ cosPhi lam k ∧ cosPhi lam k ≤ 1 := by
  have hu := unit_phase lam k
  constructor <;> nlinarith [sq_nonneg (sinPhi lam k), sq_nonneg (cosPhi lam k + 1), sq_nonneg (cosPhi lam k - 1)]

theorem cos_Phi (lam : ℝ) (k : Fin 3 → ℝ) : Real.cos (Phi lam k) = cosPhi lam k :=
  Real.cos_arccos (cosPhi_bounds lam k).1 (cosPhi_bounds lam k).2

theorem sin_Phi (lam : ℝ) (k : Fin 3 → ℝ) : Real.sin (Phi lam k) = sinPhi lam k := by
  rw [Phi, Real.sin_arccos, show 1 - cosPhi lam k ^ 2 = sinPhi lam k ^ 2 by linarith [unit_phase lam k],
    Real.sqrt_sq (sinPhi_nonneg lam k)]

/-- **The levels of `W` are `cos Φ ± i sin Φ`, `Φ = arccos (q₀ cos m)`.** -/
theorem W_levels_phase (lam : ℝ) (k : Fin 3 → ℝ) (z : ℂ) (hz : IsLevel (W lam k) z) :
    z = Real.cos (Phi lam k) + I * Real.sin (Phi lam k) ∨ z = Real.cos (Phi lam k) - I * Real.sin (Phi lam k) := by
  rw [cos_Phi, sin_Phi]
  exact W_levels lam k z hz

/-- **The gap.** With the phase gap `g = min (Φ, π - Φ)`, `2 sin g = 2 sin Φ`. -/
theorem two_sin_gap (lam : ℝ) (k : Fin 3 → ℝ) :
    2 * Real.sin (min (Phi lam k) (Real.pi - Phi lam k)) = 2 * sinPhi lam k := by
  rcases min_cases (Phi lam k) (Real.pi - Phi lam k) with ⟨h, _⟩ | ⟨h, _⟩
  · rw [h, sin_Phi]
  · rw [h, Real.sin_pi_sub, sin_Phi]

/-- **The two levels are exactly `2 sin Φ` apart.** -/
theorem levels_apart_exact (lam : ℝ) (k : Fin 3 → ℝ) :
    ‖((cosPhi lam k : ℂ) + I * sinPhi lam k) - ((cosPhi lam k : ℂ) - I * sinPhi lam k)‖ = 2 * sinPhi lam k := by
  rw [show ((cosPhi lam k : ℂ) + I * sinPhi lam k) - ((cosPhi lam k : ℂ) - I * sinPhi lam k)
      = ((2 * sinPhi lam k : ℝ) : ℂ) * I by push_cast; ring]
  rw [norm_mul, Complex.norm_I, mul_one, Complex.norm_real, Real.norm_eq_abs,
    _root_.abs_of_nonneg (by have := sinPhi_nonneg lam k; linarith)]

/-! ## The node. -/

/-- **At a node, `sin Φ = |sin m|`.** -/
theorem node_sinPhi (lam : ℝ) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ])) :
    sinPhi lam kn = |Real.sin (NodeVertex.mass lam kn)| := by
  have hs : s ^ 2 = 1 := by
    have h := ClosedGroupLead.qB_normSq kn OrderBlind.subs
    rw [← Qb, hnode, Quaternion.normSq_coe] at h
    exact h
  have hv : WilsonRead.nsq (NodeGap.imv (Qb kn)) = 0 := by rw [nsq_imv, hnode]; simp
  rw [sinPhi, hv, zero_add, xB, hnode, Quaternion.re_coe, Real.sqrt_sq_eq_abs, abs_mul]
  have habs : |s| = 1 := by
    have h0 := abs_nonneg s
    have h2 : |s| ^ 2 = 1 := by rw [_root_.sq_abs, hs]
    nlinarith
  rw [habs, one_mul]

/-- At a node the gap `2 sin g` is `NodeGap.sep_qn`'s `2 |sin m|`. -/
theorem node_sep (lam : ℝ) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ])) :
    2 * sinPhi lam kn = NodeGap.sep (NodeGap.qn (NodeVertex.mass lam kn)) := by
  rw [NodeGap.sep_qn, node_sinPhi lam kn s hnode]

/-- At `λ = 1` and a node of orbit `i ≠ 0`, `sin Φ = sin μ`. -/
theorem node_sinPhi_orbit (i : Fin 10) (hi : i ≠ 0) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (hm : NodeVertex.mass 1 kn = NoLogAtOne.orbitM i) : sinPhi 1 kn = Real.sin (NoLogAtOne.μ i) := by
  rw [node_sinPhi 1 kn s hnode, hm, NodeGap.sin_halfGap i hi]

/-! ## The lower bound near a node. -/

/-- `‖k - k'‖₁`. -/
noncomputable def d1 (k k' : Fin 3 → ℝ) : ℝ := |k 0 - k' 0| + |k 1 - k' 1| + |k 2 - k' 2|

theorem d1_nonneg (k k' : Fin 3 → ℝ) : 0 ≤ d1 k k' := by unfold d1; positivity

/-- The quaternion `(q₀ sin m, q⃗)`, of length `sin Φ`. -/
noncomputable def qq (lam : ℝ) (k : Fin 3 → ℝ) : ℍ[ℝ] := ⟨xB lam k, (Qb k).imI, (Qb k).imJ, (Qb k).imK⟩

theorem sinPhi_eq_norm (lam : ℝ) (k : Fin 3 → ℝ) : sinPhi lam k = ‖qq lam k‖ := by
  rw [← Real.sqrt_mul_self (norm_nonneg (qq lam k)), ← normSq_eq_norm_mul_self, normSq_def', sinPhi, nsq_imv]
  refine congrArg Real.sqrt ?_
  simp only [qq]
  ring

theorem norm_le_of_normSq_le (a b : ℍ[ℝ]) (h : normSq a ≤ normSq b) : ‖a‖ ≤ ‖b‖ := by
  rw [normSq_eq_norm_mul_self, normSq_eq_norm_mul_self] at h
  exact (mul_self_le_mul_self_iff (norm_nonneg a) (norm_nonneg b)).mpr h

/-- `(q₀ sin m, q⃗)` moves by at most the change of `Q` plus the change of `m`. -/
theorem qq_sub_le (lam : ℝ) (k k' : Fin 3 → ℝ) :
    ‖qq lam k - qq lam k'‖ ≤ ‖Qb k - Qb k'‖ + |NodeVertex.mass lam k - NodeVertex.mass lam k'| := by
  set m := NodeVertex.mass lam k
  set m' := NodeVertex.mass lam k'
  set X : ℍ[ℝ] := ⟨Real.sin m * ((Qb k).re - (Qb k').re), (Qb k).imI - (Qb k').imI, (Qb k).imJ - (Qb k').imJ,
    (Qb k).imK - (Qb k').imK⟩
  set Y : ℍ[ℝ] := ⟨(Qb k').re * (Real.sin m - Real.sin m'), 0, 0, 0⟩
  have e : qq lam k - qq lam k' = X + Y := by
    ext <;> simp [qq, xB, X, Y, m, m']
    ring
  have hX : ‖X‖ ≤ ‖Qb k - Qb k'‖ := by
    apply norm_le_of_normSq_le
    rw [normSq_def', normSq_def']
    simp only [X, Quaternion.re_sub, Quaternion.imI_sub, Quaternion.imJ_sub, Quaternion.imK_sub]
    have h1 := Real.sin_sq_le_one m
    generalize Qb k = p
    generalize Qb k' = p'
    nlinarith [sq_nonneg (p.re - p'.re), mul_nonneg (sq_nonneg (p.re - p'.re))
      (by linarith : 0 ≤ 1 - Real.sin m ^ 2)]
  have hY : ‖Y‖ ≤ |m - m'| := by
    have hQ := ClosedGroupLead.qB_normSq k' OrderBlind.subs
    rw [normSq_def'] at hQ
    have hs : (Qb k').re ^ 2 ≤ 1 := by
      rw [Qb]
      generalize ClosedGroupLead.qB k' OrderBlind.subs = p at hQ ⊢
      nlinarith [sq_nonneg p.imI, sq_nonneg p.imJ, sq_nonneg p.imK]
    have hd := NodeVertex.abs_sin_sub_sin m m'
    have hYn : ‖Y‖ * ‖Y‖ = ((Qb k').re * (Real.sin m - Real.sin m')) ^ 2 := by
      rw [← normSq_eq_norm_mul_self, normSq_def']; simp [Y]
    have hd2 : (Real.sin m - Real.sin m') ^ 2 ≤ (m - m') ^ 2 := _root_.sq_le_sq.mpr hd
    have h3 : ‖Y‖ * ‖Y‖ ≤ |m - m'| * |m - m'| := by
      have h5 : (Qb k').re ^ 2 * (Real.sin m - Real.sin m') ^ 2 ≤ 1 * (Real.sin m - Real.sin m') ^ 2 :=
        mul_le_mul_of_nonneg_right hs (sq_nonneg _)
      rw [hYn, abs_mul_abs_self, mul_pow]
      exact h5.trans (by rw [one_mul, ← pow_two]; exact hd2)
    exact (mul_self_le_mul_self_iff (norm_nonneg _) (abs_nonneg _)).mpr h3
  rw [e]
  calc ‖X + Y‖ ≤ ‖X‖ + ‖Y‖ := norm_add_le _ _
    _ ≤ _ := add_le_add hX hY

/-- **`sin Φ` is `(2 λ + 3)`-Lipschitz in `‖k‖₁`.** -/
theorem sinPhi_lipschitz (lam : ℝ) (hl : 0 ≤ lam) (k k' : Fin 3 → ℝ) :
    sinPhi lam k' - (2 * lam + 3) * d1 k k' ≤ sinPhi lam k := by
  have h1 : ‖qq lam k'‖ - ‖qq lam k‖ ≤ ‖qq lam k' - qq lam k‖ := norm_sub_norm_le _ _
  rw [norm_sub_rev] at h1
  have h2 := qq_sub_le lam k k'
  have h3 := NodeGap.beat_lipschitz k k'
  have h4 := NodeVertex.mass_first lam hl k' (k - k')
  have hk : k' + (k - k') = k := by abel
  rw [hk] at h4
  simp only [Pi.sub_apply] at h4
  rw [sinPhi_eq_norm, sinPhi_eq_norm]
  unfold d1
  unfold Qb at h2
  nlinarith

/-- **Near a node of orbit `i ≠ 0`, at `λ = 1`: `sin Φ (k) ≥ sin μ - 5 ‖k - k_n‖₁`.** -/
theorem sinPhi_near (i : Fin 10) (hi : i ≠ 0) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (hm : NodeVertex.mass 1 kn = NoLogAtOne.orbitM i) (k : Fin 3 → ℝ) :
    Real.sin (NoLogAtOne.μ i) - 5 * d1 k kn ≤ sinPhi 1 k := by
  have h := sinPhi_lipschitz 1 zero_le_one k kn
  rw [node_sinPhi_orbit i hi kn s hnode hm] at h
  linarith

/-- A level in the upper half plane has imaginary part `sin Φ`. -/
theorem upper_im (lam : ℝ) (k : Fin 3 → ℝ) (z : ℂ) (hz : IsLevel (W lam k) z) (hu : 0 ≤ z.im) :
    z.im = sinPhi lam k := by
  have h0 := sinPhi_nonneg lam k
  rcases W_levels lam k z hz with h | h
  · subst h; simp
  · subst h; simp at hu ⊢; linarith

/-- A level in the lower half plane has imaginary part `-sin Φ`. -/
theorem lower_im (lam : ℝ) (k : Fin 3 → ℝ) (z : ℂ) (hz : IsLevel (W lam k) z) (hl : z.im ≤ 0) :
    z.im = -sinPhi lam k := by
  have h0 := sinPhi_nonneg lam k
  rcases W_levels lam k z hz with h | h
  · subst h; simp at hl ⊢; linarith
  · subst h; simp

/-- **The 4 by 4 node gap.** At `λ = 1`, near a node of orbit `i ≠ 0`, a level of `W (k)` in the upper half plane
and a level of `W (k')` in the lower are at least `2 sin μ - 5 (‖k - k_n‖₁ + ‖k' - k_n‖₁)` apart. -/
theorem node_gap_closed (i : Fin 10) (hi : i ≠ 0) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (hm : NodeVertex.mass 1 kn = NoLogAtOne.orbitM i) (k k' : Fin 3 → ℝ) (z z' : ℂ)
    (hz : IsLevel (W 1 k) z) (hu : 0 ≤ z.im) (hz' : IsLevel (W 1 k') z') (hl : z'.im ≤ 0) :
    2 * Real.sin (NoLogAtOne.μ i) - 5 * (d1 k kn + d1 k' kn) ≤ ‖z - z'‖ := by
  have h1 := upper_im 1 k z hz hu
  have h2 := lower_im 1 k' z' hz' hl
  have h3 := sinPhi_near i hi kn s hnode hm k
  have h4 := sinPhi_near i hi kn s hnode hm k'
  have h5 : |(z - z').im| ≤ ‖z - z'‖ := Complex.abs_im_le_norm _
  rw [Complex.sub_im, h1, h2] at h5
  have h6 : sinPhi 1 k - -sinPhi 1 k' ≤ |sinPhi 1 k - -sinPhi 1 k'| := le_abs_self _
  linarith

/-- **At one mode the two levels are exactly `2 sin Φ (k) ≥ 2 sin μ - 10 ‖k - k_n‖₁` apart.** -/
theorem node_gap_one_mode (i : Fin 10) (hi : i ≠ 0) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (hm : NodeVertex.mass 1 kn = NoLogAtOne.orbitM i) (k : Fin 3 → ℝ) :
    2 * Real.sin (NoLogAtOne.μ i) - 10 * d1 k kn
      ≤ ‖((cosPhi 1 k : ℂ) + I * sinPhi 1 k) - ((cosPhi 1 k : ℂ) - I * sinPhi 1 k)‖ := by
  rw [levels_apart_exact]
  have := sinPhi_near i hi kn s hnode hm k
  linarith

/-- For `|z'| = 1`, `|1 - z z'*| = |z' - z|`: the Floquet denominator `1 - e^{i (φ - φ')}`. -/
theorem denom_eq (z z' : ℂ) (h : ‖z'‖ = 1) : ‖1 - z * star z'‖ = ‖z' - z‖ := by
  have hn : z' * star z' = 1 := by
    rw [Complex.star_def, Complex.mul_conj, Complex.normSq_eq_norm_sq, h]; simp
  have e : z' - z = z' * (1 - z * star z') := by linear_combination z * hn
  rw [e, norm_mul, h, one_mul]

/-- **The carrier's Floquet denominator between a filled and an empty level obeys the same bound.** -/
theorem floquet_denominator_ge (i : Fin 10) (hi : i ≠ 0) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (hm : NodeVertex.mass 1 kn = NoLogAtOne.orbitM i) (k k' : Fin 3 → ℝ) (z z' : ℂ)
    (hz : IsLevel (W 1 k) z) (hu : 0 ≤ z.im) (hz' : IsLevel (W 1 k') z') (hl : z'.im ≤ 0) :
    2 * Real.sin (NoLogAtOne.μ i) - 5 * (d1 k kn + d1 k' kn) ≤ ‖1 - z * star z'‖ := by
  rw [denom_eq z z' (level_norm 1 k' z' hz'), norm_sub_rev]
  exact node_gap_closed i hi kn s hnode hm k k' z z' hz hu hz' hl

/-! ## The chain closed. -/

theorem d1_shift (kn v : Fin 3 → ℝ) : d1 (kn + v) kn = |v 0| + |v 1| + |v 2| := by
  simp [d1]

theorem d1_ball (kn k : Fin 3 → ℝ) (Λ : ℝ) (hk : k ∈ Metric.closedBall (0 : Fin 3 → ℝ) Λ) :
    d1 (kn + k) kn ≤ 3 * Λ := by
  rw [d1_shift]
  rw [mem_closedBall_zero_iff] at hk
  have h : ∀ j, |k j| ≤ Λ := fun j => (norm_le_pi_norm k j).trans hk
  linarith [h 0, h 1, h 2]

theorem d1_ball_shift (kn k e : Fin 3 → ℝ) (Λ q δ : ℝ) (hk : k ∈ Metric.closedBall (0 : Fin 3 → ℝ) Λ)
    (he : ∀ j, |e j| ≤ 1) (hq : 0 < q) (hqδ : q < δ) : d1 (kn + (k + q • e)) kn ≤ 3 * (Λ + δ) := by
  rw [d1_shift]
  rw [mem_closedBall_zero_iff] at hk
  have h : ∀ j, |(k + q • e) j| ≤ Λ + δ := fun j => by
    have hkj : |k j| ≤ Λ := (norm_le_pi_norm k j).trans hk
    have hej : |q * e j| ≤ δ := by
      rw [abs_mul, abs_of_pos hq]; nlinarith [he j, abs_nonneg (e j)]
    calc |(k + q • e) j| = |k j + q * e j| := by simp
      _ ≤ |k j| + |q * e j| := abs_add_le _ _
      _ ≤ Λ + δ := by linarith
  linarith [h 0, h 1, h 2]

/-- A numerator bounded by `C` over a denominator at least `g > 0` on the ball is bounded at `q`. -/
theorem respGen_bounded_ball (Λ C g : ℝ) (hg : 0 < g) (N D : (Fin 3 → ℝ) → ℝ → ℝ) (q : ℝ)
    (hN : ∀ k, |N k q| ≤ C) (hD : ∀ k ∈ Metric.closedBall (0 : Fin 3 → ℝ) Λ, g ≤ D k q) :
    |NodeVertex.respGen Λ N D q|
      ≤ C / g * (MeasureTheory.volume (Metric.closedBall (0 : Fin 3 → ℝ) Λ)).toReal := by
  have hC : 0 ≤ C := le_trans (abs_nonneg _) (hN 0)
  rw [← Real.norm_eq_abs]
  refine MeasureTheory.norm_setIntegral_le_of_norm_le_const MeasureTheory.measure_closedBall_lt_top ?_
  intro k hk
  have hd := hD k hk
  have hdpos : 0 < D k q := lt_of_lt_of_le hg hd
  rw [Real.norm_eq_abs, abs_div, abs_of_pos hdpos]
  calc |N k q| / D k q ≤ C / D k q := div_le_div_of_nonneg_right (hN k) hdpos.le
    _ ≤ C / g := div_le_div_of_nonneg_left hC hg hd

/-- **The chain closed at a gapped node of the full carrier.** A response whose numerators are bounded by `C` and
whose denominators are the carrier's Floquet denominators between a filled level at `k_n + k` (upper half plane)
and an empty level at `k_n + k + q e` (lower half plane) has logarithm coefficient `0`, on a ball `‖k‖ ≤ Λ` about
the node with `15 (2 Λ + δ) < 2 sin μ`. -/
theorem node_no_log_closed (i : Fin 10) (hi : i ≠ 0) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (hm : NodeVertex.mass 1 kn = NoLogAtOne.orbitM i) (Λ C δ : ℝ) (hδ : 0 < δ) (e : Fin 3 → ℝ)
    (he : ∀ j, |e j| ≤ 1) (hsmall : 15 * (2 * Λ + δ) < 2 * Real.sin (NoLogAtOne.μ i))
    (z z' : (Fin 3 → ℝ) → ℝ → ℂ)
    (hz : ∀ k ∈ Metric.closedBall (0 : Fin 3 → ℝ) Λ, ∀ q, 0 < q → q < δ →
      IsLevel (W 1 (kn + k)) (z k q) ∧ 0 ≤ (z k q).im)
    (hz' : ∀ k ∈ Metric.closedBall (0 : Fin 3 → ℝ) Λ, ∀ q, 0 < q → q < δ →
      IsLevel (W 1 (kn + (k + q • e))) (z' k q) ∧ (z' k q).im ≤ 0)
    (N : (Fin 3 → ℝ) → ℝ → ℝ) (hN : ∀ k q, 0 < q → q < δ → |N k q| ≤ C) :
    GappedNoLog.HasLogCoeff (NodeVertex.respGen Λ N (fun k q => ‖1 - z k q * star (z' k q)‖)) 0 := by
  set g := 2 * Real.sin (NoLogAtOne.μ i) - 15 * (2 * Λ + δ)
  have hg : 0 < g := by simp only [g]; linarith
  apply GappedNoLog.bounded_no_log _ _ δ hδ
  intro q h0 h1
  apply respGen_bounded_ball Λ C g hg N _ q (fun k => hN k q h0 h1)
  intro k hk
  obtain ⟨hl1, hu⟩ := hz k hk q h0 h1
  obtain ⟨hl2, hd⟩ := hz' k hk q h0 h1
  have hden := floquet_denominator_ge i hi kn s hnode hm (kn + k) (kn + (k + q • e)) (z k q) (z' k q)
    hl1 hu hl2 hd
  have hd1 := d1_ball kn k Λ hk
  have hd2 := d1_ball_shift kn k e Λ q δ hk he h0 h1
  simp only [g]
  linarith

/-! ## A node met: `(π/3, 0, 0)`, orbit 1. -/

theorem rot_zero (a : Fin 3) : OrderBlind.rot a 0 = 1 := by
  fin_cases a <;> ext <;> simp [OrderBlind.rot]

theorem rot0_add (x y : ℝ) : OrderBlind.rot 0 x * OrderBlind.rot 0 y = OrderBlind.rot 0 (x + y) := by
  ext <;> simp [OrderBlind.rot, Real.cos_add, Real.sin_add]
  all_goals ring

/-- **The node `(π/3, 0, 0)` of orbit 1: the beat's quaternion is `-1`.** -/
theorem node_rep1 : Qb (NoLogAtOne.rep 1) = ((-1 : ℝ) : ℍ[ℝ]) := by
  have h : Qb (NoLogAtOne.rep 1) = OrderBlind.rot 0 Real.pi := by
    simp [Qb, ClosedGroupLead.qB, OrderBlind.subs, NoLogAtOne.rep, rot_zero, rot0_add, mul_assoc]
    ring_nf
  rw [h]
  ext <;> simp [OrderBlind.rot]

theorem mass_rep (i : Fin 10) : NodeVertex.mass 1 (NoLogAtOne.rep i) = NoLogAtOne.orbitM i := by
  rw [NodeVertex.mass, NoLogAtOne.orbitM_eq, one_mul]

/-- **At the node `(π/3, 0, 0)` the two levels of `W (k)` are at least `2 sin (7/6) - 10 ‖k - k_n‖₁` apart.** -/
theorem node_gap_rep1 (k : Fin 3 → ℝ) :
    2 * Real.sin (7 / 6) - 10 * d1 k (NoLogAtOne.rep 1)
      ≤ ‖((cosPhi 1 k : ℂ) + I * sinPhi 1 k) - ((cosPhi 1 k : ℂ) - I * sinPhi 1 k)‖ := by
  have h := node_gap_one_mode 1 (by decide) (NoLogAtOne.rep 1) (-1) node_rep1 (mass_rep 1) k
  have hμ : NoLogAtOne.μ 1 = 7 / 6 := rfl
  rw [hμ] at h
  exact h

end CIRISHolon.CarrierSpectrum
