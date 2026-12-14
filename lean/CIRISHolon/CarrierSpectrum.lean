/-
CIRISHolon.CarrierSpectrum: the carrier's spectrum in closed form, at every mode. An addendum to `NormalGap`.

With the beat's block `U = s - i (v . σ)` (`NodeGap.block`, `s = q₀`, `v = q⃗`) and `E = mix (m / 2)`:
`diag (U, U†) = s - i τ_z (v . σ)`, `E τ_z E = τ_z` and `E s E = s mix m`, so
`W = E diag (U, U†) E = (s cos m) 1 - i A`, `A = s sin m τ_x + (v . σ) τ_z = WilsonRead.dirac v (s sin m)`, and
`A² = (|v|² + s² sin² m) 1` (`WilsonRead.dirac_sq`). The levels of `W λ k` are exactly `cos Φ ± i sin Φ`,
`cos Φ = s cos m`, `sin Φ = sqrt (|v|² + s² sin² m)`, at every `k`, `2 sin Φ` apart; at a node they are
`NormalGap.node_spectrum`'s `s e^{∓ i m}`, with no Lipschitz step. MirrorCarrier writes the blocks as the record does;
`τ_z (P)` is `tz`, `fromBlocks P 0 0 (-P)`, and `A` is `WilsonRead.dirac`.

PROVED.

  * `tz`, `mix_tz_mix`, `pauli_ct`, `block_ct`, `diag_block`  `E τ_z E = τ_z`; `U† = s + i (v . σ)`;
                         `diag (U, U†) = s 1 - i τ_z (v . σ)`.
  * `carrier_closed`     **`carrier (block q) (block q)† θ = (q₀ cos 2θ) 1 - i dirac (q⃗, q₀ sin 2θ)`.**
  * `shift_levels`, `dirac_ne_scalar`, `exists_mulVec_ne`, `level_plus`, `level_minus`, `levels_iff`  The levels of
                         `α 1 - i A` with `A² = ρ 1` are `α ± i sqrt ρ`, and for `ρ > 0` both occur.
  * `cosPhi`, `xB`, `sinPhi`, `sinPhi_nonneg`, `W_closed`, `W_levels`, `W_levels_iff`, `nsq_imv`, `unit_phase`, `levels_apart_exact`
                         **At every mode the levels of `NormalGap.W λ k` are exactly `cos Φ ± i sin Φ`** (both when
                         `sin Φ > 0`), on the unit circle, and `2 sin Φ` apart.
  * `node_levels_closed` At a node, `Q (k_n) = s` real, `{cos Φ ± i sin Φ} = {s e^{-i m}, s e^{i m}}`, the set of
                         `NormalGap.node_spectrum`.
-/
import Mathlib
import CIRISHolon.NormalGap

namespace CIRISHolon.CarrierSpectrum

open Matrix Complex Quaternion

local notation "M4" => Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ

section Blocks

variable {n : Type*} [Fintype n] [DecidableEq n]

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
  rw [block_ct, NodeGap.block, tz, ← fromBlocks_one, fromBlocks_smul, fromBlocks_smul, NormalGap.fromBlocks_sub']
  simp only [smul_zero, sub_zero, smul_neg, sub_neg_eq_add]

/-- **The carrier in closed form:** `E diag (U, U†) E = (q₀ cos 2θ) 1 - i dirac (q⃗, q₀ sin 2θ)`. -/
theorem carrier_closed (q : ℍ[ℝ]) (θ : ℝ) :
    MirrorCarrier.carrier (NodeGap.block q) (NodeGap.block q)ᴴ θ
      = ((q.re * Real.cos (2 * θ) : ℝ) : ℂ) • 1
        - I • WilsonRead.dirac (NodeGap.imv q) (q.re * Real.sin (2 * θ)) := by
  rw [MirrorCarrier.carrier, diag_block, Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_smul, Matrix.smul_mul,
    Matrix.mul_one, MirrorCarrier.mix_add, Matrix.mul_smul, Matrix.smul_mul, mix_tz_mix, ← two_mul]
  rw [MirrorCarrier.mix, WilsonRead.dirac, tz, ← fromBlocks_one, fromBlocks_smul, fromBlocks_smul,
    fromBlocks_smul, fromBlocks_smul, NormalGap.fromBlocks_sub', NormalGap.fromBlocks_sub', fromBlocks_inj]
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [smul_smul]; push_cast; ring_nf
  · simp only [smul_zero, sub_zero, zero_sub, smul_smul, ← neg_smul]; congr 1; push_cast; ring
  · simp only [smul_zero, sub_zero, zero_sub, smul_smul, ← neg_smul]; congr 1; push_cast; ring
  · rw [smul_smul]; push_cast; ring_nf

/-! ## The spectrum, exactly. -/

/-- **Every level of `α 1 - i A` with `A² = ρ 1` is `α ± i sqrt ρ`.** -/
theorem shift_levels (α x : ℝ) (v : Fin 3 → ℝ) (z : ℂ)
    (hz : NormalGap.IsLevel ((α : ℂ) • (1 : M4) - I • WilsonRead.dirac v x) z) :
    z = α + I * Real.sqrt (WilsonRead.nsq v + x ^ 2) ∨ z = α - I * Real.sqrt (WilsonRead.nsq v + x ^ 2) := by
  obtain ⟨y, hy, h⟩ := hz
  have hρ : 0 ≤ WilsonRead.nsq v + x ^ 2 := by have := GappedNoLog.nsq_nonneg v; positivity
  set A := WilsonRead.dirac v x
  have hB : (-(I • A)).mulVec y = (z - α) • y := by
    rw [Matrix.sub_mulVec, Matrix.smul_mulVec_assoc, Matrix.one_mulVec] at h
    rw [Matrix.neg_mulVec, Matrix.smul_mulVec_assoc, sub_smul, ← h]
    simp only [Matrix.smul_mulVec_assoc]
    abel
  have h2 : ((-(I • A)) * (-(I • A))).mulVec y = ((z - α) ^ 2) • y := by
    rw [← Matrix.mulVec_mulVec, hB, Matrix.mulVec_smul, hB, smul_smul, sq]
  have hsq : (-(I • A)) * (-(I • A)) = (-((WilsonRead.nsq v + x ^ 2 : ℝ) : ℂ)) • (1 : M4) := by
    rw [neg_mul_neg, smul_mul_smul_comm, WilsonRead.dirac_sq, smul_smul, I_mul_I, neg_one_mul]
  rw [hsq, Matrix.smul_mulVec_assoc, Matrix.one_mulVec] at h2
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
    NormalGap.IsLevel ((α : ℂ) • (1 : M4) - I • WilsonRead.dirac v x)
      (α + I * Real.sqrt (WilsonRead.nsq v + x ^ 2)) := by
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
    simp only [Matrix.sub_mulVec, Matrix.smul_mulVec_assoc, Matrix.one_mulVec]
    module
  simp only [Matrix.sub_mulVec, Matrix.smul_mulVec_assoc, Matrix.one_mulVec] at hAw ⊢
  rw [hAw]
  module

/-- For `ρ > 0`, `α - i sqrt ρ` is a level. -/
theorem level_minus (α x : ℝ) (v : Fin 3 → ℝ) (hρ : 0 < WilsonRead.nsq v + x ^ 2) :
    NormalGap.IsLevel ((α : ℂ) • (1 : M4) - I • WilsonRead.dirac v x)
      (α - I * Real.sqrt (WilsonRead.nsq v + x ^ 2)) := by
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
    simp only [Matrix.add_mulVec, Matrix.smul_mulVec_assoc, Matrix.one_mulVec]
    module
  simp only [Matrix.sub_mulVec, Matrix.add_mulVec, Matrix.smul_mulVec_assoc, Matrix.one_mulVec] at hAw ⊢
  rw [hAw]
  module

/-- **For `ρ > 0` the levels of `α 1 - i A` are exactly `α + i sqrt ρ` and `α - i sqrt ρ`.** -/
theorem levels_iff (α x : ℝ) (v : Fin 3 → ℝ) (hρ : 0 < WilsonRead.nsq v + x ^ 2) (z : ℂ) :
    NormalGap.IsLevel ((α : ℂ) • (1 : M4) - I • WilsonRead.dirac v x) z ↔
      z = α + I * Real.sqrt (WilsonRead.nsq v + x ^ 2) ∨ z = α - I * Real.sqrt (WilsonRead.nsq v + x ^ 2) := by
  constructor
  · exact shift_levels α x v z
  · rintro (h | h) <;> rw [h]
    · exact level_plus α x v hρ
    · exact level_minus α x v hρ

/-! ## The carrier at every mode. -/

/-- `cos Φ = q₀ cos m`. -/
noncomputable def cosPhi (lam : ℝ) (k : Fin 3 → ℝ) : ℝ := (NormalGap.Qb k).re * Real.cos (NodeVertex.mass lam k)

/-- `q₀ sin m`. -/
noncomputable def xB (lam : ℝ) (k : Fin 3 → ℝ) : ℝ := (NormalGap.Qb k).re * Real.sin (NodeVertex.mass lam k)

/-- `sin Φ = sqrt (|q⃗|² + q₀² sin² m)`. -/
noncomputable def sinPhi (lam : ℝ) (k : Fin 3 → ℝ) : ℝ :=
  Real.sqrt (WilsonRead.nsq (NodeGap.imv (NormalGap.Qb k)) + xB lam k ^ 2)

theorem sinPhi_nonneg (lam : ℝ) (k : Fin 3 → ℝ) : 0 ≤ sinPhi lam k := Real.sqrt_nonneg _

/-- **`W λ k = (cos Φ) 1 - i dirac (q⃗, q₀ sin m)`.** -/
theorem W_closed (lam : ℝ) (k : Fin 3 → ℝ) :
    NormalGap.W lam k = (cosPhi lam k : ℂ) • 1 - I • WilsonRead.dirac (NodeGap.imv (NormalGap.Qb k)) (xB lam k) := by
  rw [NormalGap.W, NormalGap.U, carrier_closed,
    show 2 * (NodeVertex.mass lam k / 2) = NodeVertex.mass lam k by ring]
  rfl

/-- **At every mode the levels of `W` are `cos Φ ± i sin Φ`.** -/
theorem W_levels (lam : ℝ) (k : Fin 3 → ℝ) (z : ℂ) (hz : NormalGap.IsLevel (NormalGap.W lam k) z) :
    z = cosPhi lam k + I * sinPhi lam k ∨ z = cosPhi lam k - I * sinPhi lam k := by
  rw [W_closed] at hz
  exact shift_levels _ _ _ z hz

/-- **When `sin Φ > 0` both occur: the spectrum is exactly `{cos Φ ± i sin Φ}`.** -/
theorem W_levels_iff (lam : ℝ) (k : Fin 3 → ℝ) (hr : 0 < sinPhi lam k) (z : ℂ) :
    NormalGap.IsLevel (NormalGap.W lam k) z ↔
      z = cosPhi lam k + I * sinPhi lam k ∨ z = cosPhi lam k - I * sinPhi lam k := by
  rw [W_closed]
  exact levels_iff _ _ _ (Real.sqrt_pos.mp hr) z

theorem nsq_imv (q : ℍ[ℝ]) : WilsonRead.nsq (NodeGap.imv q) = q.imI ^ 2 + q.imJ ^ 2 + q.imK ^ 2 := by
  simp [WilsonRead.nsq, NodeGap.imv]

/-- `cos² Φ + sin² Φ = 1`, from `|Q| = 1`: the levels lie on the unit circle. -/
theorem unit_phase (lam : ℝ) (k : Fin 3 → ℝ) : cosPhi lam k ^ 2 + sinPhi lam k ^ 2 = 1 := by
  have hQ := ClosedGroupLead.qB_normSq k OrderBlind.subs
  rw [normSq_def'] at hQ
  have h0 : 0 ≤ WilsonRead.nsq (NodeGap.imv (NormalGap.Qb k)) + xB lam k ^ 2 := by
    have := GappedNoLog.nsq_nonneg (NodeGap.imv (NormalGap.Qb k)); positivity
  rw [sinPhi, Real.sq_sqrt h0, cosPhi, xB, nsq_imv, NormalGap.Qb]
  have hcs := Real.cos_sq_add_sin_sq (NodeVertex.mass lam k)
  nlinarith [hcs]

/-- **The two levels are exactly `2 sin Φ` apart, at every mode.** -/
theorem levels_apart_exact (lam : ℝ) (k : Fin 3 → ℝ) :
    ‖((cosPhi lam k : ℂ) + I * sinPhi lam k) - ((cosPhi lam k : ℂ) - I * sinPhi lam k)‖ = 2 * sinPhi lam k := by
  rw [show ((cosPhi lam k : ℂ) + I * sinPhi lam k) - ((cosPhi lam k : ℂ) - I * sinPhi lam k)
      = ((2 * sinPhi lam k : ℝ) : ℂ) * I by push_cast; ring]
  rw [norm_mul, Complex.norm_I, mul_one, Complex.norm_real, Real.norm_eq_abs,
    _root_.abs_of_nonneg (by have := sinPhi_nonneg lam k; linarith)]

/-- **At a node the closed form's two levels are `NormalGap.node_spectrum`'s `s e^{∓ i m}`.** -/
theorem node_levels_closed (lam : ℝ) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : NormalGap.Qb kn = (s : ℍ[ℝ])) :
    ({(cosPhi lam kn : ℂ) + I * sinPhi lam kn, (cosPhi lam kn : ℂ) - I * sinPhi lam kn} : Set ℂ)
      = {(s : ℂ) * exp (-(NodeVertex.mass lam kn * I)), (s : ℂ) * exp (NodeVertex.mass lam kn * I)} := by
  set m := NodeVertex.mass lam kn
  have hc : cosPhi lam kn = s * Real.cos m := by rw [cosPhi, hnode, Quaternion.coe_re]
  have hsin : sinPhi lam kn = |s * Real.sin m| := by
    have hv : WilsonRead.nsq (NodeGap.imv (NormalGap.Qb kn)) = 0 := by rw [nsq_imv, hnode]; simp
    rw [sinPhi, hv, zero_add, xB, hnode, Quaternion.coe_re, Real.sqrt_sq_eq_abs]
  have e1 : (s : ℂ) * exp (-(m * I)) = ((s * Real.cos m : ℝ) : ℂ) - I * ((s * Real.sin m : ℝ) : ℂ) := by
    rw [show -((m : ℂ) * I) = ((-m : ℝ) : ℂ) * I by push_cast; ring, Complex.exp_mul_I, ← Complex.ofReal_cos,
      ← Complex.ofReal_sin, Real.cos_neg, Real.sin_neg]
    push_cast; ring
  have e2 : (s : ℂ) * exp (m * I) = ((s * Real.cos m : ℝ) : ℂ) + I * ((s * Real.sin m : ℝ) : ℂ) := by
    rw [Complex.exp_mul_I, ← Complex.ofReal_cos, ← Complex.ofReal_sin]
    push_cast; ring
  rw [hc, hsin, e1, e2]
  rcases abs_cases (s * Real.sin m) with ⟨h, _⟩ | ⟨h, _⟩
  · rw [h, Set.pair_comm]
  · rw [h]
    have a1 : ((s * Real.cos m : ℝ) : ℂ) + I * ((-(s * Real.sin m) : ℝ) : ℂ)
        = ((s * Real.cos m : ℝ) : ℂ) - I * ((s * Real.sin m : ℝ) : ℂ) := by push_cast; ring
    have a2 : ((s * Real.cos m : ℝ) : ℂ) - I * ((-(s * Real.sin m) : ℝ) : ℂ)
        = ((s * Real.cos m : ℝ) : ℂ) + I * ((s * Real.sin m : ℝ) : ℂ) := by push_cast; ring
    rw [a1, a2]

end CIRISHolon.CarrierSpectrum
