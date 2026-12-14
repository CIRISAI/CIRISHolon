/-
CIRISHolon.NodeGap: near a node the carrier's levels stay apart by the half-gap less a Lipschitz term.

The record's carrier is `W(k) = E(k) diag(U(k), U(k)†) E(k)` (`MirrorCarrier.carrier`); at a node it is the node's sign
times `mix m` (`MirrorCarrier.node_carrier`), and the half-gap is `dist (m, π ℤ)` (`NoLogAtOne.μ`). Mathlib holds no
perturbation bound for the eigenvalues of a normal matrix (no Bauer and Fike, no Weyl for normal matrices, a spectral
theorem for Hermitian matrices only). So this file proves the bound in the smallest setting that carries it: a 2 by 2
block `q₀ - i q⃗ . σ` of a unit quaternion, whose eigenvalues are explicit.

PROVED.

  The 2 by 2 block of a unit quaternion.
  * `imv`, `block`, `block_sub_re`, `block_shift_sq`  The block `q₀ 1 - i (q⃗ . σ)` (`WilsonRead.pauli`); `block - q₀ 1` squares
                         to `-|q⃗|² 1` (`WilsonRead.pauli_sq`).
  * `eigen_shift_sq`, `eigen_roots`  Every eigenvalue `λ` of the block has `(λ - q₀)² = -|q⃗|²`, so it is `q₀ + i |q⃗|`
                         or `q₀ - i |q⃗|`.
  * `sep`, `sep_roots`   The separation of the two roots is `2 |q⃗|`; it is zero exactly when the levels meet.
  * `vecn`, `vecn_sq`, `vecn_nonneg`, `norm_im_le`, `sep_lipschitz`  `|q⃗|` is the norm of the imaginary part, and it moves by at
                         most `‖q - q'‖`: **`sep q ≥ sep q' - 2 ‖q - q'‖`.**

  The bare beat's block.
  * `norm_unit`, `norm_rot_sub`, `qB_lipschitz`, `beat_lipschitz`  The beat's quaternion (`ClosedGroupLead.qB`) is
                         `3`-Lipschitz in `‖k‖₁`: `‖Q (k) - Q (k')‖ ≤ 3 (|k₁ - k₁'| + |k₂ - k₂'| + |k₃ - k₃'|)`.
  * `beat_sep_near`      **Near a mode `k_n`, the bare beat's block keeps its levels apart by
                         `sep (Q k_n) - 6 ‖k - k_n‖₁`.**

  The node's block.
  * `qn`, `mix_block`    At a node the carrier's block on one spin, `mix m` restricted to the pair
                         `(thing, mirror)`, is the block of `cos m + sin m i`.
  * `sep_qn`, `sin_halfGap`, `halfGap_le`  Its separation is `2 |sin m|`, and `|sin m| = sin μ` with `μ ≤ π/2` the
                         half-gap at each orbit off the origin (`NoLogAtOne`).
  * `node_sep_lower`     **A block within `ε` of the node's block keeps its levels apart by `(4/π) μ - 2 ε`**, and by
                         `2 sin μ - 2 ε` exactly.

WHAT THE 4 BY 4 STATEMENT NEEDS FROM MATHLIB. The carrier near a node is a 4 by 4 unitary that is not block diagonal
in general (`E (k)` mixes the blocks, `U (k)` turns the spin). Its levels' bound needs: a spectral decomposition of
a normal (here unitary) matrix, which Mathlib has for Hermitian matrices only (`Matrix.IsHermitian.spectral_theorem`);
and the Bauer and Fike bound, that each eigenvalue of `A + Δ` with `A` normal lies within the operator norm of `Δ` of
an eigenvalue of `A`. With both, the 4 by 4 bound follows from this file's Lipschitz bounds on `U` and on `E`.
Paid by NORMAL-GAP (`NormalGap.lean`, `node_gap_4x4`, #424).
-/
import Mathlib
import CIRISHolon.ClosedGroupLead
import CIRISHolon.NoLogAtOne

namespace CIRISHolon.NodeGap

open Quaternion Matrix

/-! ## The 2 by 2 block of a unit quaternion. -/

/-- The imaginary part as a vector. -/
def imv (q : ℍ[ℝ]) : Fin 3 → ℝ := ![q.imI, q.imJ, q.imK]

/-- The block `q₀ 1 - i (q⃗ . σ)`. -/
noncomputable def block (q : ℍ[ℝ]) : Matrix (Fin 2) (Fin 2) ℂ :=
  ((q.re : ℂ)) • (1 : Matrix (Fin 2) (Fin 2) ℂ) - Complex.I • WilsonRead.pauli (imv q)

theorem block_sub_re (q : ℍ[ℝ]) :
    block q - ((q.re : ℂ)) • (1 : Matrix (Fin 2) (Fin 2) ℂ) = -(Complex.I • WilsonRead.pauli (imv q)) := by
  unfold block; abel

/-- `block - q₀` squares to `-|q⃗|²`. -/
theorem block_shift_sq (q : ℍ[ℝ]) :
    (block q - ((q.re : ℂ)) • (1 : Matrix (Fin 2) (Fin 2) ℂ))
        * (block q - ((q.re : ℂ)) • (1 : Matrix (Fin 2) (Fin 2) ℂ))
      = (-(WilsonRead.nsq (imv q) : ℂ)) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  rw [block_sub_re, neg_mul_neg, smul_mul_smul_comm, WilsonRead.pauli_sq, smul_smul, Complex.I_mul_I]
  simp

/-- **Every eigenvalue satisfies `(λ - q₀)² = -|q⃗|²`.** -/
theorem eigen_shift_sq (q : ℍ[ℝ]) (l : ℂ) (x : Fin 2 → ℂ) (hx : x ≠ 0)
    (h : (block q).mulVec x = l • x) : (l - q.re) ^ 2 = -(WilsonRead.nsq (imv q) : ℂ) := by
  set B := block q - ((q.re : ℂ)) • (1 : Matrix (Fin 2) (Fin 2) ℂ)
  have hB : B.mulVec x = (l - q.re) • x := by
    simp only [B, Matrix.sub_mulVec, Matrix.smul_mulVec_assoc, Matrix.one_mulVec, h, sub_smul]
  have h2 : (B * B).mulVec x = ((l - q.re) ^ 2) • x := by
    rw [← Matrix.mulVec_mulVec, hB, Matrix.mulVec_smul, hB, smul_smul, sq]
  rw [block_shift_sq, Matrix.smul_mulVec_assoc, Matrix.one_mulVec] at h2
  obtain ⟨i, hi⟩ : ∃ i, x i ≠ 0 := by
    by_contra hc; push_neg at hc; exact hx (funext hc)
  have := congrFun h2 i
  simp only [Pi.smul_apply, smul_eq_mul] at this
  exact (mul_right_cancel₀ hi this).symm

/-- The length of the imaginary part. -/
noncomputable def vecn (q : ℍ[ℝ]) : ℝ := ‖q.im‖

theorem vecn_sq (q : ℍ[ℝ]) : vecn q ^ 2 = WilsonRead.nsq (imv q) := by
  have h := normSq_eq_norm_mul_self q.im
  rw [normSq_def'] at h
  simp only [vecn, sq, ← h, WilsonRead.nsq, imv]
  simp [Quaternion.im_re]

theorem vecn_nonneg (q : ℍ[ℝ]) : 0 ≤ vecn q := norm_nonneg _

/-- **The eigenvalues are `q₀ ± i |q⃗|`.** -/
theorem eigen_roots (q : ℍ[ℝ]) (l : ℂ) (x : Fin 2 → ℂ) (hx : x ≠ 0)
    (h : (block q).mulVec x = l • x) :
    l = q.re + Complex.I * vecn q ∨ l = q.re - Complex.I * vecn q := by
  have h1 := eigen_shift_sq q l x hx h
  have hv : ((vecn q : ℂ)) ^ 2 = (WilsonRead.nsq (imv q) : ℂ) := by
    rw [← vecn_sq]; push_cast; ring
  have key : (l - q.re - Complex.I * vecn q) * (l - q.re + Complex.I * vecn q) = 0 := by
    have e : (l - q.re - Complex.I * vecn q) * (l - q.re + Complex.I * vecn q)
        = (l - q.re) ^ 2 - Complex.I ^ 2 * (vecn q : ℂ) ^ 2 := by ring
    rw [e, h1, Complex.I_sq, hv]; ring
  rcases mul_eq_zero.mp key with h2 | h2
  · left; linear_combination h2
  · right; linear_combination h2

/-- The separation of the two levels. -/
noncomputable def sep (q : ℍ[ℝ]) : ℝ := 2 * vecn q

theorem sep_roots (q : ℍ[ℝ]) :
    ‖((q.re : ℂ) + Complex.I * vecn q) - ((q.re : ℂ) - Complex.I * vecn q)‖ = sep q := by
  rw [show ((q.re : ℂ) + Complex.I * vecn q) - ((q.re : ℂ) - Complex.I * vecn q)
      = ((2 * vecn q : ℝ) : ℂ) * Complex.I by push_cast; ring]
  rw [norm_mul, Complex.norm_I, mul_one, Complex.norm_real, Real.norm_eq_abs,
    abs_of_nonneg (by have := vecn_nonneg q; linarith), sep]

theorem norm_im_le (x : ℍ[ℝ]) : ‖x.im‖ ≤ ‖x‖ := by
  have h1 := normSq_eq_norm_mul_self x
  have h2 := normSq_eq_norm_mul_self x.im
  rw [normSq_def'] at h1 h2
  simp only [Quaternion.im_re, Quaternion.im_imI, Quaternion.im_imJ, Quaternion.im_imK] at h2
  have a := norm_nonneg x
  have b := norm_nonneg x.im
  nlinarith [sq_nonneg x.re]

/-- **The separation moves by at most twice the change of the quaternion.** -/
theorem sep_lipschitz (q q' : ℍ[ℝ]) : sep q' - 2 * ‖q - q'‖ ≤ sep q := by
  have h1 : ‖q'.im‖ - ‖q.im‖ ≤ ‖q'.im - q.im‖ := norm_sub_norm_le _ _
  have h2 : q'.im - q.im = (q' - q).im := by ext <;> simp
  have h3 := norm_im_le (q' - q)
  rw [h2] at h1
  rw [norm_sub_rev] at h3
  simp only [sep, vecn]
  linarith

/-! ## The bare beat's block. -/

theorem norm_unit (q : ℍ[ℝ]) (h : normSq q = 1) : ‖q‖ = 1 := by
  have h1 := normSq_eq_norm_mul_self q
  rw [h] at h1
  have := norm_nonneg q
  nlinarith

theorem norm_rot_sub (a : Fin 3) (h h' : ℝ) :
    ‖OrderBlind.rot a h - OrderBlind.rot a h'‖ ≤ |h - h'| := by
  have hn : normSq (OrderBlind.rot a h - OrderBlind.rot a h')
      = (Real.cos h - Real.cos h') ^ 2 + (Real.sin h - Real.sin h') ^ 2 := by
    fin_cases a <;> simp [OrderBlind.rot, normSq_def']
  have hc : (Real.cos h - Real.cos h') ^ 2 + (Real.sin h - Real.sin h') ^ 2 = 2 - 2 * Real.cos (h - h') := by
    rw [Real.cos_sub]; nlinarith [Real.sin_sq_add_cos_sq h, Real.sin_sq_add_cos_sq h']
  have hb := Real.one_sub_sq_div_two_le_cos (x := h - h')
  have hle : ‖OrderBlind.rot a h - OrderBlind.rot a h'‖ * ‖OrderBlind.rot a h - OrderBlind.rot a h'‖
      ≤ |h - h'| * |h - h'| := by
    rw [← normSq_eq_norm_mul_self, hn, hc, ← sq, sq_abs]; nlinarith
  have := norm_nonneg (OrderBlind.rot a h - OrderBlind.rot a h')
  have := abs_nonneg (h - h')
  nlinarith

/-- The beat's quaternions at two modes differ by at most the sum of the hops' changes. -/
theorem qB_lipschitz (k k' : Fin 3 → ℝ) (l : List (Fin 3 × ℕ)) :
    ‖ClosedGroupLead.qB k l - ClosedGroupLead.qB k' l‖
      ≤ (l.map (fun t => |(t.2 : ℝ) * k t.1 / 2 - (t.2 : ℝ) * k' t.1 / 2|)).sum := by
  induction l with
  | nil => simp [ClosedGroupLead.qB]
  | cons t l ih =>
    simp only [ClosedGroupLead.qB, List.map_cons, List.sum_cons]
    set A := ClosedGroupLead.qB k l
    set A' := ClosedGroupLead.qB k' l
    set r := OrderBlind.rot t.1 ((t.2 : ℝ) * k t.1 / 2)
    set r' := OrderBlind.rot t.1 ((t.2 : ℝ) * k' t.1 / 2)
    have e : A * r - A' * r' = (A - A') * r + A' * (r - r') := by noncomm_ring
    have hr : ‖r‖ = 1 := norm_unit _ (OrderBlind.rot_normSq _ _)
    have hA' : ‖A'‖ = 1 := norm_unit _ (ClosedGroupLead.qB_normSq _ _)
    have hd := norm_rot_sub t.1 ((t.2 : ℝ) * k t.1 / 2) ((t.2 : ℝ) * k' t.1 / 2)
    rw [e]
    calc ‖(A - A') * r + A' * (r - r')‖ ≤ ‖(A - A') * r‖ + ‖A' * (r - r')‖ := norm_add_le _ _
      _ = ‖A - A'‖ + ‖r - r'‖ := by rw [norm_mul, norm_mul, hr, hA', mul_one, one_mul]
      _ ≤ _ := by linarith

/-- **The beat's quaternion is `3`-Lipschitz in `‖k‖₁`.** -/
theorem beat_lipschitz (k k' : Fin 3 → ℝ) :
    ‖ClosedGroupLead.qB k OrderBlind.subs - ClosedGroupLead.qB k' OrderBlind.subs‖
      ≤ 3 * (|k 0 - k' 0| + |k 1 - k' 1| + |k 2 - k' 2|) := by
  have h := qB_lipschitz k k' OrderBlind.subs
  have e : (OrderBlind.subs.map (fun t => |(t.2 : ℝ) * k t.1 / 2 - (t.2 : ℝ) * k' t.1 / 2|)).sum
      = (OrderBlind.subs.map (fun t => |(t.2 : ℝ) * (k - k') t.1 / 2|)).sum := by
    congr 1
    apply List.map_congr_left
    intro t _
    congr 1
    simp only [Pi.sub_apply]
    ring
  rw [e, ClosedGroupLead.sum_half_angles] at h
  simpa using h

/-- **Near a mode, the bare beat's block keeps its levels apart.** -/
theorem beat_sep_near (k kn : Fin 3 → ℝ) :
    sep (ClosedGroupLead.qB kn OrderBlind.subs) - 6 * (|k 0 - kn 0| + |k 1 - kn 1| + |k 2 - kn 2|)
      ≤ sep (ClosedGroupLead.qB k OrderBlind.subs) := by
  have h1 := sep_lipschitz (ClosedGroupLead.qB k OrderBlind.subs) (ClosedGroupLead.qB kn OrderBlind.subs)
  have h2 := beat_lipschitz k kn
  linarith

/-! ## The node's block. -/

/-- The quaternion of the node's block. -/
noncomputable def qn (m : ℝ) : ℍ[ℝ] := ⟨Real.cos m, Real.sin m, 0, 0⟩

/-- **At a node the carrier's block on one spin is the block of `qn m`.** -/
theorem mix_block (m : ℝ) (i : Fin 2) :
    (MirrorCarrier.mix m : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) (Sum.inl i) (Sum.inl i) = block (qn m) 0 0 ∧
    (MirrorCarrier.mix m : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) (Sum.inl i) (Sum.inr i) = block (qn m) 0 1 ∧
    (MirrorCarrier.mix m : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) (Sum.inr i) (Sum.inl i) = block (qn m) 1 0 ∧
    (MirrorCarrier.mix m : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) (Sum.inr i) (Sum.inr i) = block (qn m) 1 1 := by
  simp [MirrorCarrier.mix, block, qn, imv, WilsonRead.pauli]

theorem sep_qn (m : ℝ) : sep (qn m) = 2 * |Real.sin m| := by
  have e : WilsonRead.nsq (imv (qn m)) = Real.sin m ^ 2 := by simp [WilsonRead.nsq, imv, qn]
  have h := (vecn_sq (qn m)).trans e
  have hn := vecn_nonneg (qn m)
  have : vecn (qn m) = |Real.sin m| := by
    rw [← Real.sqrt_sq hn, h, Real.sqrt_sq_eq_abs]
  rw [sep, this]

theorem halfGap_le (i : Fin 10) (hi : i ≠ 0) : NoLogAtOne.μ i ≤ Real.pi / 2 := by
  obtain ⟨_, _, ha, hb⟩ := NoLogAtOne.between_at_one i hi
  linarith

/-- `|sin m| = sin μ` at each orbit off the origin. -/
theorem sin_halfGap (i : Fin 10) (hi : i ≠ 0) :
    |Real.sin (NoLogAtOne.orbitM i)| = Real.sin (NoLogAtOne.μ i) := by
  obtain ⟨j, hj⟩ := NoLogAtOne.halfGap_attained i hi
  have hpos := NoLogAtOne.halfGap_pos i hi
  have hle := halfGap_le i hi
  have hs : 0 ≤ Real.sin (NoLogAtOne.μ i) :=
    Real.sin_nonneg_of_nonneg_of_le_pi hpos.le (by linarith [Real.pi_pos])
  have e1 : |Real.sin (NoLogAtOne.orbitM i)| = |Real.sin (NoLogAtOne.orbitM i - j * Real.pi)| := by
    have hz : |((-1 : ℝ) ^ j)| = 1 := by
      rcases Int.even_or_odd j with he | ho
      · rw [he.neg_one_zpow, abs_one]
      · rw [ho.neg_one_zpow, abs_neg, abs_one]
    rw [Real.sin_sub_int_mul_pi, abs_mul, hz, one_mul]
  rw [e1]
  rcases abs_cases (NoLogAtOne.orbitM i - j * Real.pi) with ⟨h, _⟩ | ⟨h, _⟩
  · have hx : NoLogAtOne.μ i = NoLogAtOne.orbitM i - j * Real.pi := hj.trans h
    rw [← hx]; exact abs_of_nonneg hs
  · have hx : NoLogAtOne.μ i = -(NoLogAtOne.orbitM i - j * Real.pi) := hj.trans h
    rw [show NoLogAtOne.orbitM i - j * Real.pi = -NoLogAtOne.μ i by linarith, Real.sin_neg, abs_neg,
      abs_of_nonneg hs]

/-- **A block within `ε` of the node's block keeps its levels apart by `2 sin μ - 2 ε ≥ (4/π) μ - 2 ε`.** -/
theorem node_sep_lower (i : Fin 10) (hi : i ≠ 0) (q : ℍ[ℝ]) (ε : ℝ)
    (h : ‖q - qn (NoLogAtOne.orbitM i)‖ ≤ ε) :
    2 * Real.sin (NoLogAtOne.μ i) - 2 * ε ≤ sep q ∧
      4 / Real.pi * NoLogAtOne.μ i - 2 * ε ≤ sep q := by
  have h1 := sep_lipschitz q (qn (NoLogAtOne.orbitM i))
  rw [sep_qn, sin_halfGap i hi] at h1
  have hj := Real.mul_le_sin (NoLogAtOne.halfGap_pos i hi).le (halfGap_le i hi)
  constructor
  · linarith
  · have e : 4 / Real.pi * NoLogAtOne.μ i = 2 * (2 / Real.pi * NoLogAtOne.μ i) := by ring
    linarith

end CIRISHolon.NodeGap
