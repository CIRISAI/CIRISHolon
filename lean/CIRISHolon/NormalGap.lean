/-
CIRISHolon.NormalGap: the Bauer and Fike bound for normal matrices, and the 4 by 4 node gap of the carrier.

`NodeGap` proved the node's gap on a 2 by 2 block and named what the full carrier `W (k) = E (k) diag (U (k), U (k)†) E (k)`
(`MirrorCarrier.carrier`, a 4 by 4 unitary) needs: a spectral bound for a normal matrix under a perturbation. Mathlib
carries it through its C*-algebra library: matrices over `ℂ` with the operator norm of `EuclideanSpace` are a C*-ring
(`Matrix.instCStarRing`, scoped in `Matrix.L2OpNorm`), and in a C*-algebra the spectral radius of a normal element is
its norm (`IsStarNormal.spectralRadius_eq_nnnorm`). With the spectral mapping of the inverse (`spectrum.map_inv`), the
shift of the spectrum (`spectrum.singleton_sub_eq`) and the open group of units (`Units.add`), the Bauer and Fike
bound is a few lines. This file proves it and pays the 4 by 4 node gap with it.

PROVED.

  Bauer and Fike in a C*-algebra.
  * `normal_shift`, `normal_inv`  `z - a` is normal when `a` is, and so is the inverse of a normal unit.
  * `resolvent_norm_le`  For normal `a`, if every point of the spectrum is at least `r > 0` from `z`, the resolvent
                         `(z - a)⁻¹` has norm at most `1 / r`.
  * `bauer_fike`         **Each point of the spectrum of `a + d`, `a` normal, lies within `‖d‖` of the spectrum of `a`.**

  Matrices.
  * `instMatCStar`       `Matrix ι ι ℂ` with the operator norm is a C*-algebra (scoped in this namespace).
  * `eigen_mem_spectrum`, `norm_le_of_ct_mul`  An eigenvalue is in the spectrum; `Xᴴ X = c 1` with `c ≤ r²` gives
                         `‖X‖ ≤ r`.
  * `IsLevel`, `matrix_bauer_fike`  **Each eigenvalue of `A + D`, `A` normal (`Aᴴ A = A Aᴴ`), lies within the operator
                         norm of `D` of the spectrum of `A`.**

  The mixing.
  * `form`, `form_ct_mul`, `form_scalar`, `mix_form`, `mix_sub_form`, `form_real_imag_ct`  `E = mix θ` is the form
                         `fromBlocks (c 1) (-i t 1) (-i t 1) (c 1)`, and such a form has `Xᴴ X = (c² + t²) 1`.
  * `mix_unitary`, `mix_unitary'`, `norm_mix_le_one`, `norm_mix_sub`  `E` is unitary, and
                         **`‖mix θ - mix θ'‖ ≤ |θ - θ'|`**.

  The beat's block.
  * `block_sub`, `block_ct_mul`, `block_mul_ct`, `block_real`  `NodeGap.block` is additive, `block x` has
                         `xᴴ x = x xᴴ = |x|² 1`, and the block of a real quaternion `s` is `s 1`.
  * `diag`, `diag_sub`, `diag_ct_mul`, `norm_diag_sub`, `norm_diag_le_one`  `diag (U) = diag (U, U†)`: unitary, and
                         **`‖diag (U k) - diag (U k')‖ ≤ ‖Q (k) - Q (k')‖`**.

  The carrier.
  * `Qb`, `U`, `W`, `d1`  The beat's quaternion, its block `U (k)`, the carrier
                         `W λ k = E (k) diag (U (k), U (k)†) E (k)` with `E (k) = mix (m (k) / 2)`, `m = λ G / 3`, and
                         `‖k - k'‖₁`.
  * `mul3_le`, `carrier_sub_norm`  `‖W - W'‖ ≤ 2 |θ - θ'| + ‖diag U - diag U'‖`.
  * `W_lipschitz`        **`‖W λ k - W λ k'‖ ≤ (2 λ + 3) ‖k - k'‖₁`** for `λ ≥ 0`, from `NodeGap.beat_lipschitz` and
                         `NodeVertex.mass_first`.
  * `mix_mem`, `diag_mem`, `W_mem`, `level_norm`  `W` is unitary, so each of its levels has `|z| = 1`.

  The node.
  * `node_s_sq`, `node_W`  At a node, `Q (k_n) = s` real, `s² = 1` and `W λ k_n = s mix (m (k_n))`.
  * `proj_QP`, `split_unit`, `node_spectrum`, `node_normal`  Its spectrum is `{s e^{-i m}, s e^{i m}}`, and it is
                         normal.
  * `node_pair_apart`    The two node levels are `2 |sin m|` apart.

  The 4 by 4 node gap.
  * `node_levels`        **Near a node every level of `W λ k` lies within `(2 λ + 3) ‖k - k_n‖₁` of `s e^{-i m}` or of
                         `s e^{i m}`.**
  * `levels_apart`, `node_gap_4x4`  **At `λ = 1`, near a node of orbit `i ≠ 0`, a level of `W (k)` on the side of
                         `s e^{-i m}` and a level of `W (k')` on the side of `s e^{i m}` are at least
                         `2 sin μ - 5 (‖k - k_n‖₁ + ‖k' - k_n‖₁)` apart**: `C = 5` per mode, `10` at one mode.
  * `node_gap_levels`    The same at one mode on the levels themselves: two levels of `W (k)` across the pair are at
                         least `2 sin μ - 10 ‖k - k_n‖₁` apart.
  * `clusters_disjoint`  When `5 ‖k - k_n‖₁ < sin μ`, no point is on both sides: each level carries one side.
  * `denom_eq`, `floquet_denominator_ge`  For levels `e^{iφ}`, `e^{iφ'}`, `|1 - e^{i (φ - φ')}| = |e^{iφ'} - e^{iφ}|`,
                         so the Floquet denominator across the pair is at least the same bound.

  The chain closed.
  * `d1_shift`, `d1_ball`, `d1_ball_shift`, `respGen_bounded_ball`  On the ball `‖k‖ ≤ Λ` about the node, with the
                         transfer `q e`, `|e_j| ≤ 1`, `q < δ`, the two modes are within `3 Λ` and `3 (Λ + δ)` of the node.
  * `node_no_log_4x4`    **A response with numerators bounded by `C` over the carrier's Floquet denominators across the
                         node's pair has logarithm coefficient `0`** (`GappedNoLog.bounded_no_log`), when
                         `15 (2 Λ + δ) < 2 sin μ`.
  * `rot_zero`, `rot0_add`, `node_rep1`, `mass_rep`, `node_gap_rep1`  The node `(π/3, 0, 0)` of orbit 1 has `Q = -1`:
                         the hypothesis is met, and there the levels of `W (k)` across the pair stay
                         `2 sin (7/6) - 10 ‖k - k_n‖₁` apart.

WHAT IS LEFT. Light's response on `W`, `HAND5_STAKE.md` section 2, written in Lean as the zone sum of its vertices
over these Floquet denominators; with it, `node_no_log_4x4` gives each gapped node `L = 0`.
-/
import Mathlib
import CIRISHolon.NodeVertex

namespace CIRISHolon.NormalGap

open Matrix Complex Quaternion
open scoped NNReal ENNReal

/-! ## Bauer and Fike in a C*-algebra. -/

section CStar

variable {A : Type*} [CStarAlgebra A]

/-- `z - a` is normal when `a` is. -/
theorem normal_shift (a : A) [IsStarNormal a] (z : ℂ) : IsStarNormal (algebraMap ℂ A z - a) := by
  constructor
  rw [star_sub, ← algebraMap_star_comm]
  exact Commute.sub_left (Algebra.commute_algebraMap_left _ _)
    (Commute.sub_right (Algebra.commute_algebraMap_right _ _) (IsStarNormal.star_comm_self (x := a)))

/-- The inverse of a normal unit is normal. -/
theorem normal_inv (u : Aˣ) [IsStarNormal (u : A)] : IsStarNormal (↑u⁻¹ : A) := by
  constructor
  rw [← Units.coe_star_inv]
  have h : Commute (↑(star u) : A) ↑u := by rw [Units.coe_star]; exact IsStarNormal.star_comm_self
  exact h.units_inv_left.units_inv_right

/-- **The resolvent of a normal element is at most the inverse distance to the spectrum.** -/
theorem resolvent_norm_le (a : A) [IsStarNormal a] (z : ℂ) (u : Aˣ) (hu : (u : A) = algebraMap ℂ A z - a)
    (r : ℝ) (hr : 0 < r) (h : ∀ l ∈ spectrum ℂ a, r ≤ ‖l - z‖) : ‖(↑u⁻¹ : A)‖ ≤ r⁻¹ := by
  haveI : IsStarNormal (u : A) := hu ▸ normal_shift a z
  haveI := normal_inv u
  have hsr := IsStarNormal.spectralRadius_eq_nnnorm (↑u⁻¹ : A)
  have hle : spectralRadius ℂ (↑u⁻¹ : A) ≤ ((r⁻¹).toNNReal : ℝ≥0∞) := by
    rw [spectralRadius_eq_of_unital]
    apply iSup₂_le
    intro μ hμ
    rw [← spectrum.map_inv, Set.mem_inv, hu, ← spectrum.singleton_sub_eq] at hμ
    obtain ⟨x, hx, l, hl, hzl⟩ := hμ
    rw [Set.mem_singleton_iff] at hx
    subst hx
    have hd : r ≤ ‖x - l‖ := by rw [norm_sub_rev]; exact h l hl
    have hzl' : x - l = μ⁻¹ := hzl
    have hμn : ‖μ‖ = ‖x - l‖⁻¹ := by rw [hzl', norm_inv, inv_inv]
    rw [enorm_eq_nnnorm, ENNReal.coe_le_coe, ← NNReal.coe_le_coe, coe_nnnorm,
      Real.coe_toNNReal _ (inv_nonneg.mpr hr.le), hμn]
    exact inv_anti₀ hr hd
  rw [hsr, ENNReal.coe_le_coe, ← NNReal.coe_le_coe, coe_nnnorm,
    Real.coe_toNNReal _ (inv_nonneg.mpr hr.le)] at hle
  exact hle

/-- **Bauer and Fike: each point of the spectrum of `a + d`, `a` normal, lies within `‖d‖` of the spectrum of `a`.** -/
theorem bauer_fike [Nontrivial A] (a d : A) [IsStarNormal a] (z : ℂ) (hz : z ∈ spectrum ℂ (a + d)) :
    ∃ l ∈ spectrum ℂ a, ‖l - z‖ ≤ ‖d‖ := by
  by_contra hcon
  push_neg at hcon
  obtain ⟨l0, hl0, hmin⟩ := (spectrum.isCompact ℂ a).exists_isMinOn (spectrum.nonempty a)
    (f := fun l => ‖l - z‖) (by fun_prop)
  have hr : ‖d‖ < ‖l0 - z‖ := hcon l0 hl0
  have hr0 : 0 < ‖l0 - z‖ := lt_of_le_of_lt (norm_nonneg _) hr
  have hall : ∀ l ∈ spectrum ℂ a, ‖l0 - z‖ ≤ ‖l - z‖ := fun l hl => hmin hl
  have hzn : z ∉ spectrum ℂ a := fun h => by
    have := hall z h; rw [sub_self, norm_zero] at this; linarith
  rw [spectrum.notMem_iff] at hzn
  obtain ⟨u, hu⟩ := hzn
  have hres := resolvent_norm_le a z u hu _ hr0 hall
  have hp : 0 < ‖(↑u⁻¹ : A)‖ := Units.norm_pos _
  have hlt : ‖-d‖ < ‖(↑u⁻¹ : A)‖⁻¹ := by
    rw [norm_neg]
    calc ‖d‖ < ‖l0 - z‖ := hr
      _ = (‖l0 - z‖⁻¹)⁻¹ := (inv_inv _).symm
      _ ≤ ‖(↑u⁻¹ : A)‖⁻¹ := inv_anti₀ hp hres
  have hunit : IsUnit ((u : A) + -d) := (Units.add u (-d) hlt).isUnit
  rw [hu] at hunit
  apply spectrum.mem_iff.mp hz
  convert hunit using 1
  abel

end CStar

/-! ## Matrices. -/

open scoped Matrix.Norms.L2Operator

section Mat

variable {ι : Type*} [Fintype ι] [DecidableEq ι]

/-- Matrices over `ℂ` with the operator norm are a C*-algebra. -/
noncomputable scoped instance instMatCStar : CStarAlgebra (Matrix ι ι ℂ) where

/-- An eigenvalue is in the spectrum. -/
theorem eigen_mem_spectrum (B : Matrix ι ι ℂ) (z : ℂ) (x : ι → ℂ) (hx : x ≠ 0) (h : B.mulVec x = z • x) :
    z ∈ spectrum ℂ B := by
  rw [spectrum.mem_iff, Matrix.isUnit_iff_isUnit_det, isUnit_iff_ne_zero, not_not]
  apply Matrix.exists_mulVec_eq_zero_iff.mp
  refine ⟨x, hx, ?_⟩
  rw [Algebra.algebraMap_eq_smul_one, Matrix.sub_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec, h, sub_self]

/-- `Xᴴ X = c 1` with `c ≤ r²` bounds the operator norm by `r`. -/
theorem norm_le_of_ct_mul [Nonempty ι] (X : Matrix ι ι ℂ) (c r : ℝ) (hc : 0 ≤ c) (hr : 0 ≤ r)
    (h : Xᴴ * X = (c : ℂ) • (1 : Matrix ι ι ℂ)) (hcr : c ≤ r ^ 2) : ‖X‖ ≤ r := by
  have h1 : ‖X‖ * ‖X‖ = c := by
    rw [← CStarRing.norm_star_mul_self, Matrix.star_eq_conjTranspose, h, norm_smul, CStarRing.norm_one,
      mul_one, Complex.norm_real, Real.norm_eq_abs, _root_.abs_of_nonneg hc]
  by_contra hcon
  push_neg at hcon
  nlinarith [norm_nonneg X]

/-- `z` is a level (an eigenvalue) of the matrix `B`. -/
def IsLevel (B : Matrix ι ι ℂ) (z : ℂ) : Prop := ∃ x : ι → ℂ, x ≠ 0 ∧ B.mulVec x = z • x

/-- **Bauer and Fike for matrices: each eigenvalue of `A + D`, `A` normal, lies within `‖D‖` of the spectrum of `A`.** -/
theorem matrix_bauer_fike [Nonempty ι] (A D : Matrix ι ι ℂ) (hA : Aᴴ * A = A * Aᴴ) (z : ℂ)
    (hz : IsLevel (A + D) z) : ∃ l ∈ spectrum ℂ A, ‖l - z‖ ≤ ‖D‖ := by
  haveI : IsStarNormal A := ⟨by rw [Commute, SemiconjBy, Matrix.star_eq_conjTranspose, hA]⟩
  obtain ⟨x, hx, h⟩ := hz
  exact bauer_fike A D z (eigen_mem_spectrum _ z x hx h)

end Mat

/-! ## The mixing. -/

section Mixing

variable {n : Type*} [Fintype n] [DecidableEq n]

omit [Fintype n] [DecidableEq n] in
theorem fromBlocks_sub' {α : Type*} [Sub α] (A A' B B' C C' D D' : Matrix n n α) :
    fromBlocks A B C D - fromBlocks A' B' C' D' = fromBlocks (A - A') (B - B') (C - C') (D - D') := by
  ext (i | i) (j | j) <;> rfl

/-- The form `fromBlocks (α 1) (β 1) (β 1) (α 1)`. -/
noncomputable def form (α β : ℂ) : Matrix (n ⊕ n) (n ⊕ n) ℂ := fromBlocks (α • 1) (β • 1) (β • 1) (α • 1)

theorem form_ct_mul (α β : ℂ) :
    (form α β : Matrix (n ⊕ n) (n ⊕ n) ℂ)ᴴ * form α β
      = form (star α * α + star β * β) (star α * β + star β * α) := by
  simp only [form, fromBlocks_conjTranspose, conjTranspose_smul, conjTranspose_one, fromBlocks_multiply,
    smul_mul_smul_comm, Matrix.one_mul, ← add_smul]
  ring_nf

omit [Fintype n] in
theorem form_scalar (c : ℂ) : (form c 0 : Matrix (n ⊕ n) (n ⊕ n) ℂ) = c • 1 := by
  rw [form, zero_smul, ← fromBlocks_one, fromBlocks_smul, smul_zero]

omit [Fintype n] in
theorem mix_form (θ : ℝ) :
    (MirrorCarrier.mix θ : Matrix (n ⊕ n) (n ⊕ n) ℂ) = form (Real.cos θ : ℂ) (-I * Real.sin θ) := rfl

omit [Fintype n] in
theorem mix_sub_form (θ θ' : ℝ) :
    (MirrorCarrier.mix θ : Matrix (n ⊕ n) (n ⊕ n) ℂ) - MirrorCarrier.mix θ'
      = form ((Real.cos θ - Real.cos θ' : ℝ) : ℂ) (-I * ((Real.sin θ - Real.sin θ' : ℝ) : ℂ)) := by
  rw [mix_form, mix_form, form, form, form, fromBlocks_sub', ← sub_smul, ← sub_smul]
  push_cast; ring_nf

theorem form_real_imag_ct (c t : ℝ) :
    (form (c : ℂ) (-I * t) : Matrix (n ⊕ n) (n ⊕ n) ℂ)ᴴ * form (c : ℂ) (-I * t)
      = (((c ^ 2 + t ^ 2 : ℝ)) : ℂ) • 1 := by
  have h1 : star (c : ℂ) * c + star (-I * t) * (-I * t) = ((c ^ 2 + t ^ 2 : ℝ) : ℂ) := by
    simp only [star_mul', Complex.star_def, Complex.conj_ofReal, Complex.conj_I, map_neg]
    push_cast
    ring_nf
    rw [Complex.I_sq]
    ring
  have h2 : star (c : ℂ) * (-I * t) + star (-I * t) * c = 0 := by
    simp only [star_mul', Complex.star_def, Complex.conj_ofReal, Complex.conj_I, map_neg]
    ring
  rw [form_ct_mul, h1, h2, form_scalar]

/-- `E` is unitary. -/
theorem mix_unitary (θ : ℝ) :
    (MirrorCarrier.mix θ : Matrix (n ⊕ n) (n ⊕ n) ℂ)ᴴ * MirrorCarrier.mix θ = 1 := by
  rw [mix_form, form_real_imag_ct, Real.cos_sq_add_sin_sq, Complex.ofReal_one, one_smul]

theorem mix_unitary' (θ : ℝ) :
    (MirrorCarrier.mix θ : Matrix (n ⊕ n) (n ⊕ n) ℂ) * (MirrorCarrier.mix θ)ᴴ = 1 :=
  mul_eq_one_comm.mp (mix_unitary θ)

theorem norm_mix_le_one [Nonempty n] (θ : ℝ) : ‖(MirrorCarrier.mix θ : Matrix (n ⊕ n) (n ⊕ n) ℂ)‖ ≤ 1 :=
  norm_le_of_ct_mul _ 1 1 zero_le_one zero_le_one (by rw [mix_unitary, Complex.ofReal_one, one_smul])
    (by norm_num)

/-- **The mixing moves by at most the change of its angle.** -/
theorem norm_mix_sub [Nonempty n] (θ θ' : ℝ) :
    ‖(MirrorCarrier.mix θ : Matrix (n ⊕ n) (n ⊕ n) ℂ) - MirrorCarrier.mix θ'‖ ≤ |θ - θ'| := by
  have hc : (Real.cos θ - Real.cos θ') ^ 2 + (Real.sin θ - Real.sin θ') ^ 2 = 2 - 2 * Real.cos (θ - θ') := by
    rw [Real.cos_sub]; nlinarith [Real.sin_sq_add_cos_sq θ, Real.sin_sq_add_cos_sq θ']
  have hb := Real.one_sub_sq_div_two_le_cos (x := θ - θ')
  apply norm_le_of_ct_mul _ ((Real.cos θ - Real.cos θ') ^ 2 + (Real.sin θ - Real.sin θ') ^ 2) |θ - θ'|
    (by positivity) (abs_nonneg _)
  · rw [mix_sub_form, form_real_imag_ct]
  · rw [hc, _root_.sq_abs]; nlinarith

end Mixing

/-! ## The beat's block. -/

theorem block_sub (q q' : ℍ[ℝ]) : NodeGap.block q - NodeGap.block q' = NodeGap.block (q - q') := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [NodeGap.block, NodeGap.imv, WilsonRead.pauli] <;> ring

theorem block_ct_mul (x : ℍ[ℝ]) :
    (NodeGap.block x)ᴴ * NodeGap.block x = ((normSq x : ℝ) : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [NodeGap.block, NodeGap.imv, WilsonRead.pauli, Matrix.mul_apply, Fin.sum_univ_two, normSq_def'] <;>
    apply Complex.ext <;> simp [pow_two] <;> ring

theorem block_mul_ct (x : ℍ[ℝ]) :
    NodeGap.block x * (NodeGap.block x)ᴴ = ((normSq x : ℝ) : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [NodeGap.block, NodeGap.imv, WilsonRead.pauli, Matrix.mul_apply, Fin.sum_univ_two, normSq_def'] <;>
    apply Complex.ext <;> simp [pow_two] <;> ring

/-- The block of a real quaternion `s` is `s 1`. -/
theorem block_real (s : ℝ) : NodeGap.block (s : ℍ[ℝ]) = (s : ℂ) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [NodeGap.block, NodeGap.imv, WilsonRead.pauli]

/-- `diag (U) = diag (U, U†)`. -/
noncomputable def diag (X : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ :=
  fromBlocks X 0 0 Xᴴ

theorem diag_sub (X Y : Matrix (Fin 2) (Fin 2) ℂ) : diag X - diag Y = diag (X - Y) := by
  rw [diag, diag, diag, fromBlocks_sub', conjTranspose_sub, sub_zero]

theorem diag_ct_mul (X : Matrix (Fin 2) (Fin 2) ℂ) (c : ℂ) (h1 : Xᴴ * X = c • 1) (h2 : X * Xᴴ = c • 1) :
    (diag X)ᴴ * diag X = c • 1 := by
  rw [diag, fromBlocks_conjTranspose, conjTranspose_conjTranspose, conjTranspose_zero, fromBlocks_multiply]
  simp only [Matrix.zero_mul, Matrix.mul_zero, add_zero, zero_add, h1, h2]
  rw [← fromBlocks_one, fromBlocks_smul, smul_zero]

/-! ## The carrier. -/

/-- The beat's quaternion `Q (k)`. -/
noncomputable def Qb (k : Fin 3 → ℝ) : ℍ[ℝ] := ClosedGroupLead.qB k OrderBlind.subs

/-- The beat `U (k)`, the block of its quaternion (`NodeGap.beat_sep_near`). -/
noncomputable def U (k : Fin 3 → ℝ) : Matrix (Fin 2) (Fin 2) ℂ := NodeGap.block (Qb k)

/-- **The carrier** `W λ k = E (k) diag (U (k), U (k)†) E (k)`, `E (k) = mix (m (k) / 2)`, `m = λ G / 3`. -/
noncomputable def W (lam : ℝ) (k : Fin 3 → ℝ) : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ :=
  MirrorCarrier.carrier (U k) (U k)ᴴ (NodeVertex.mass lam k / 2)

/-- `‖k - k'‖₁`. -/
noncomputable def d1 (k k' : Fin 3 → ℝ) : ℝ := |k 0 - k' 0| + |k 1 - k' 1| + |k 2 - k' 2|

theorem d1_nonneg (k k' : Fin 3 → ℝ) : 0 ≤ d1 k k' := by unfold d1; positivity

theorem norm_diag_sub (k k' : Fin 3 → ℝ) : ‖diag (U k) - diag (U k')‖ ≤ ‖Qb k - Qb k'‖ := by
  rw [diag_sub, U, U, block_sub]
  apply norm_le_of_ct_mul _ (normSq (Qb k - Qb k')) ‖Qb k - Qb k'‖ (normSq_nonneg) (norm_nonneg _)
    (diag_ct_mul _ _ (block_ct_mul _) (block_mul_ct _))
  rw [normSq_eq_norm_mul_self, sq]

theorem U_ct_mul (k : Fin 3 → ℝ) : (U k)ᴴ * U k = 1 := by
  rw [U, block_ct_mul, Qb, ClosedGroupLead.qB_normSq, Complex.ofReal_one, one_smul]

theorem U_mul_ct (k : Fin 3 → ℝ) : U k * (U k)ᴴ = 1 := by
  rw [U, block_mul_ct, Qb, ClosedGroupLead.qB_normSq, Complex.ofReal_one, one_smul]

theorem diag_unitary (k : Fin 3 → ℝ) : (diag (U k))ᴴ * diag (U k) = 1 := by
  rw [diag_ct_mul _ 1 (by rw [U_ct_mul, one_smul]) (by rw [U_mul_ct, one_smul]), one_smul]

theorem norm_diag_le_one (k : Fin 3 → ℝ) : ‖diag (U k)‖ ≤ 1 :=
  norm_le_of_ct_mul _ 1 1 zero_le_one zero_le_one (by rw [diag_unitary, Complex.ofReal_one, one_smul])
    (by norm_num)

theorem mul3_le (a b c : ℝ) (ha : 0 ≤ a) (hb0 : 0 ≤ b) (hb : b ≤ 1) (hc : c ≤ 1) : a * b * c ≤ a := by
  have h1 := mul_le_mul_of_nonneg_left hb ha
  have h2 := mul_le_mul_of_nonneg_left hc (mul_nonneg ha hb0)
  nlinarith

/-- **The carrier moves by at most twice the change of `E`'s angle plus the change of `diag U`.** -/
theorem carrier_sub_norm (X Y : Matrix (Fin 2) (Fin 2) ℂ) (θ θ' : ℝ) (hX : ‖diag X‖ ≤ 1) (hY : ‖diag Y‖ ≤ 1) :
    ‖MirrorCarrier.carrier X Xᴴ θ - MirrorCarrier.carrier Y Yᴴ θ'‖ ≤ 2 * |θ - θ'| + ‖diag X - diag Y‖ := by
  set E := (MirrorCarrier.mix θ : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ)
  set E' := (MirrorCarrier.mix θ' : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ)
  have e : MirrorCarrier.carrier X Xᴴ θ - MirrorCarrier.carrier Y Yᴴ θ'
      = (E - E') * diag X * E + E' * (diag X - diag Y) * E + E' * diag Y * (E - E') := by
    simp only [MirrorCarrier.carrier, diag, E, E']; noncomm_ring
  have hE : ‖E‖ ≤ 1 := norm_mix_le_one θ
  have hE' : ‖E'‖ ≤ 1 := norm_mix_le_one θ'
  have hd : ‖E - E'‖ ≤ |θ - θ'| := norm_mix_sub θ θ'
  have m3 : ∀ a b c : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ, ‖a * b * c‖ ≤ ‖a‖ * ‖b‖ * ‖c‖ := fun a b c =>
    (norm_mul_le _ _).trans (mul_le_mul_of_nonneg_right (norm_mul_le _ _) (norm_nonneg _))
  have t1 : ‖(E - E') * diag X * E‖ ≤ ‖E - E'‖ :=
    (m3 _ _ _).trans (mul3_le _ _ _ (norm_nonneg _) (norm_nonneg _) hX hE)
  have t2 : ‖E' * (diag X - diag Y) * E‖ ≤ ‖diag X - diag Y‖ := by
    have := (m3 E' (diag X - diag Y) E)
    have h := mul3_le ‖diag X - diag Y‖ ‖E'‖ ‖E‖ (norm_nonneg _) (norm_nonneg _) hE' hE
    nlinarith [norm_nonneg E', norm_nonneg (diag X - diag Y)]
  have t3 : ‖E' * diag Y * (E - E')‖ ≤ ‖E - E'‖ := by
    have := (m3 E' (diag Y) (E - E'))
    have h := mul3_le ‖E - E'‖ ‖E'‖ ‖diag Y‖ (norm_nonneg _) (norm_nonneg _) hE' hY
    nlinarith [norm_nonneg E', norm_nonneg (diag Y), norm_nonneg (E - E')]
  rw [e]
  calc _ ≤ ‖(E - E') * diag X * E‖ + ‖E' * (diag X - diag Y) * E‖ + ‖E' * diag Y * (E - E')‖ :=
        norm_add₃_le
    _ ≤ _ := by linarith

/-- **The carrier is `(2 λ + 3)`-Lipschitz in `‖k‖₁`.** -/
theorem W_lipschitz (lam : ℝ) (hl : 0 ≤ lam) (k k' : Fin 3 → ℝ) :
    ‖W lam k - W lam k'‖ ≤ (2 * lam + 3) * d1 k k' := by
  have h1 : ‖W lam k - W lam k'‖ ≤ 2 * |NodeVertex.mass lam k / 2 - NodeVertex.mass lam k' / 2|
      + ‖diag (U k) - diag (U k')‖ :=
    carrier_sub_norm (U k) (U k') _ _ (norm_diag_le_one k) (norm_diag_le_one k')
  have h2 := norm_diag_sub k k'
  have h3 := NodeGap.beat_lipschitz k k'
  have h4 := NodeVertex.mass_first lam hl k' (k - k')
  have hk : k' + (k - k') = k := by abel
  rw [hk] at h4
  have h5 : 2 * |NodeVertex.mass lam k / 2 - NodeVertex.mass lam k' / 2|
      = |NodeVertex.mass lam k - NodeVertex.mass lam k'| := by
    rw [show NodeVertex.mass lam k / 2 - NodeVertex.mass lam k' / 2
        = (NodeVertex.mass lam k - NodeVertex.mass lam k') / 2 by ring, abs_div, _root_.abs_two]
    ring
  simp only [Pi.sub_apply] at h4
  unfold d1
  unfold Qb at h2
  nlinarith

theorem mix_mem (θ : ℝ) :
    (MirrorCarrier.mix θ : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ)
      ∈ unitary (Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) :=
  Unitary.mem_iff.mpr ⟨by rw [Matrix.star_eq_conjTranspose, mix_unitary],
    by rw [Matrix.star_eq_conjTranspose, mix_unitary']⟩

theorem diag_mem (k : Fin 3 → ℝ) : diag (U k) ∈ unitary (Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) :=
  Unitary.mem_iff.mpr ⟨by rw [Matrix.star_eq_conjTranspose, diag_unitary],
    by rw [Matrix.star_eq_conjTranspose]; exact mul_eq_one_comm.mp (diag_unitary k)⟩

/-- `W` is unitary. -/
theorem W_mem (lam : ℝ) (k : Fin 3 → ℝ) : W lam k ∈ unitary (Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) :=
  Submonoid.mul_mem _ (Submonoid.mul_mem _ (mix_mem _) (diag_mem k)) (mix_mem _)

/-- **Each level of `W` lies on the unit circle.** -/
theorem level_norm (lam : ℝ) (k : Fin 3 → ℝ) (z : ℂ) (hz : IsLevel (W lam k) z) : ‖z‖ = 1 := by
  obtain ⟨x, hx, h⟩ := hz
  exact mem_sphere_zero_iff_norm.mp (spectrum.subset_circle_of_unitary (𝕜 := ℂ) (W_mem lam k)
    (eigen_mem_spectrum _ z x hx h))

/-! ## The node. -/

/-- At a node the beat's quaternion is a real `s` with `s² = 1`. -/
theorem node_s_sq (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ])) : s ^ 2 = 1 := by
  have h := ClosedGroupLead.qB_normSq kn OrderBlind.subs
  rw [← Qb, hnode, Quaternion.normSq_coe] at h
  exact h

/-- **At a node the carrier is the node's sign times `mix m`.** -/
theorem node_W (lam : ℝ) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ])) :
    W lam kn = (s : ℂ) • MirrorCarrier.mix (NodeVertex.mass lam kn) := by
  have hU : U kn = (s : ℂ) • 1 := by rw [U, hnode, block_real]
  have hUh : (U kn)ᴴ = (s : ℂ) • 1 := by
    rw [hU, conjTranspose_smul, conjTranspose_one, Complex.star_def, Complex.conj_ofReal]
  rw [W, hUh, hU, MirrorCarrier.node_carrier,
    show 2 * (NodeVertex.mass lam kn / 2) = NodeVertex.mass lam kn by ring]

theorem proj_QP : (MirrorCarrier.Q : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) * MirrorCarrier.P = 0 := by
  simp only [MirrorCarrier.P, MirrorCarrier.Q, fromBlocks_multiply, smul_mul_smul_comm, Matrix.one_mul, ← add_smul]
  norm_num

/-- `α P + β Q` is a unit when `α, β ≠ 0`. -/
theorem split_unit (α β : ℂ) (hα : α ≠ 0) (hβ : β ≠ 0) :
    IsUnit (α • MirrorCarrier.P + β • MirrorCarrier.Q : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) := by
  refine ⟨⟨α • MirrorCarrier.P + β • MirrorCarrier.Q, α⁻¹ • MirrorCarrier.P + β⁻¹ • MirrorCarrier.Q, ?_, ?_⟩, rfl⟩
  · simp only [add_mul, mul_add, smul_mul_smul_comm, MirrorCarrier.proj_P, MirrorCarrier.proj_Q,
      MirrorCarrier.proj_PQ, proj_QP, smul_zero, add_zero, zero_add, mul_inv_cancel₀ hα, mul_inv_cancel₀ hβ,
      one_smul, MirrorCarrier.proj_sum]
  · simp only [add_mul, mul_add, smul_mul_smul_comm, MirrorCarrier.proj_P, MirrorCarrier.proj_Q,
      MirrorCarrier.proj_PQ, proj_QP, smul_zero, add_zero, zero_add, inv_mul_cancel₀ hα, inv_mul_cancel₀ hβ,
      one_smul, MirrorCarrier.proj_sum]

/-- **The node's spectrum is `{s e^{-i m}, s e^{i m}}`.** -/
theorem node_spectrum (s M : ℝ) (l : ℂ)
    (hl : l ∈ spectrum ℂ ((s : ℂ) • MirrorCarrier.mix M : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ)) :
    l = s * exp (-(M * I)) ∨ l = s * exp (M * I) := by
  by_contra hcon
  push_neg at hcon
  apply spectrum.mem_iff.mp hl
  have e : algebraMap ℂ (Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) l - (s : ℂ) • MirrorCarrier.mix M
      = (l - s * exp (-(M * I))) • MirrorCarrier.P + (l - s * exp (M * I)) • MirrorCarrier.Q := by
    rw [Algebra.algebraMap_eq_smul_one, MirrorCarrier.mix_split, ← MirrorCarrier.proj_sum]
    simp only [smul_add, smul_smul, sub_smul]
    abel
  rw [e]
  exact split_unit _ _ (sub_ne_zero.mpr hcon.1) (sub_ne_zero.mpr hcon.2)

/-- The node's carrier is normal. -/
theorem node_normal (s M : ℝ) :
    IsStarNormal ((s : ℂ) • MirrorCarrier.mix M : Matrix (Fin 2 ⊕ Fin 2) (Fin 2 ⊕ Fin 2) ℂ) := by
  constructor
  rw [Commute, SemiconjBy, StarModule.star_smul, Matrix.star_eq_conjTranspose, smul_mul_smul_comm, smul_mul_smul_comm,
    mix_unitary, mix_unitary', mul_comm]

/-- The two node levels are `2 |sin m|` apart. -/
theorem node_pair_apart (s M : ℝ) (hs : s ^ 2 = 1) :
    ‖(s : ℂ) * exp (-(M * I)) - s * exp (M * I)‖ = 2 * |Real.sin M| := by
  have habs : |s| = 1 := by
    have h0 := abs_nonneg s
    have h2 : |s| ^ 2 = 1 := by rw [_root_.sq_abs, hs]
    nlinarith
  rw [← mul_sub, norm_mul, Complex.norm_real, Real.norm_eq_abs, habs, one_mul,
    GappedNoLog.floquet_denominator]

/-! ## The 4 by 4 node gap. -/

/-- **Near a node every level of `W λ k` lies within `(2 λ + 3) ‖k - k_n‖₁` of one of the node's two levels.** -/
theorem node_levels (lam : ℝ) (hl : 0 ≤ lam) (kn k : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (z : ℂ) (hz : IsLevel (W lam k) z) :
    ‖z - s * exp (-(NodeVertex.mass lam kn * I))‖ ≤ (2 * lam + 3) * d1 k kn ∨
      ‖z - s * exp (NodeVertex.mass lam kn * I)‖ ≤ (2 * lam + 3) * d1 k kn := by
  have e : W lam k = W lam kn + (W lam k - W lam kn) := by abel
  rw [e] at hz
  haveI : IsStarNormal (W lam kn) := by rw [node_W lam kn s hnode]; exact node_normal s _
  obtain ⟨x, hx, hxz⟩ := hz
  obtain ⟨l, hl', hlz⟩ := bauer_fike (W lam kn) (W lam k - W lam kn) z (eigen_mem_spectrum _ z x hx hxz)
  have hb := W_lipschitz lam hl k kn
  rw [node_W lam kn s hnode] at hl'
  rcases node_spectrum s _ l hl' with h | h
  · left; rw [← h, norm_sub_rev]; linarith
  · right; rw [← h, norm_sub_rev]; linarith

/-- Two points on the two sides of the node's pair are apart by the pair's gap less the two radii. -/
theorem levels_apart (s M : ℝ) (hs : s ^ 2 = 1) (z z' : ℂ) (r r' : ℝ)
    (hz : ‖z - s * exp (-(M * I))‖ ≤ r) (hz' : ‖z' - s * exp (M * I)‖ ≤ r') :
    2 * |Real.sin M| - r - r' ≤ ‖z - z'‖ := by
  have h := node_pair_apart s M hs
  have e : (s : ℂ) * exp (-(M * I)) - s * exp (M * I)
      = -(z - s * exp (-(M * I))) + (z - z') + (z' - s * exp (M * I)) := by ring
  have t : ‖-(z - s * exp (-(M * I))) + (z - z') + (z' - s * exp (M * I))‖
      ≤ ‖-(z - s * exp (-(M * I)))‖ + ‖z - z'‖ + ‖z' - s * exp (M * I)‖ := norm_add₃_le
  rw [← e, h, norm_neg] at t
  linarith

/-- **The 4 by 4 node gap.** At `λ = 1`, near a node of orbit `i ≠ 0`, a level of `W (k)` on the side of
`s e^{-i m}` and a level of `W (k')` on the side of `s e^{i m}` are at least `2 sin μ - 5 (‖k - k_n‖₁ + ‖k' - k_n‖₁)`
apart. -/
theorem node_gap_4x4 (i : Fin 10) (hi : i ≠ 0) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (hm : NodeVertex.mass 1 kn = NoLogAtOne.orbitM i) (k k' : Fin 3 → ℝ) (z z' : ℂ)
    (hz : ‖z - s * exp (-(NodeVertex.mass 1 kn * I))‖ ≤ 5 * d1 k kn)
    (hz' : ‖z' - s * exp (NodeVertex.mass 1 kn * I)‖ ≤ 5 * d1 k' kn) :
    2 * Real.sin (NoLogAtOne.μ i) - 5 * (d1 k kn + d1 k' kn) ≤ ‖z - z'‖ := by
  have h := levels_apart s _ (node_s_sq kn s hnode) z z' _ _ hz hz'
  rw [hm, NodeGap.sin_halfGap i hi] at h
  linarith

/-- **The 4 by 4 node gap at one mode, on the levels.** Two levels of `W (k)` across the node's pair, `z` off the
disc of `s e^{i m}` and `z'` off the disc of `s e^{-i m}`, are at least `2 sin μ - 10 ‖k - k_n‖₁` apart. -/
theorem node_gap_levels (i : Fin 10) (hi : i ≠ 0) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (hm : NodeVertex.mass 1 kn = NoLogAtOne.orbitM i) (k : Fin 3 → ℝ) (z z' : ℂ)
    (hz : IsLevel (W 1 k) z) (hz' : IsLevel (W 1 k) z')
    (hzb : 5 * d1 k kn < ‖z - s * exp (NodeVertex.mass 1 kn * I)‖)
    (hza : 5 * d1 k kn < ‖z' - s * exp (-(NodeVertex.mass 1 kn * I))‖) :
    2 * Real.sin (NoLogAtOne.μ i) - 10 * d1 k kn ≤ ‖z - z'‖ := by
  have h1 := node_levels 1 zero_le_one kn k s hnode z hz
  have h2 := node_levels 1 zero_le_one kn k s hnode z' hz'
  rw [show (2 : ℝ) * 1 + 3 = 5 by norm_num] at h1 h2
  have ha : ‖z - s * exp (-(NodeVertex.mass 1 kn * I))‖ ≤ 5 * d1 k kn := by
    rcases h1 with h | h
    · exact h
    · linarith
  have hb : ‖z' - s * exp (NodeVertex.mass 1 kn * I)‖ ≤ 5 * d1 k kn := by
    rcases h2 with h | h
    · linarith
    · exact h
  have := node_gap_4x4 i hi kn s hnode hm k k z z' ha hb
  linarith

/-- The two sides are disjoint when `5 ‖k - k_n‖₁ < sin μ`: each level of `W (k)` carries one side. -/
theorem clusters_disjoint (i : Fin 10) (hi : i ≠ 0) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (hm : NodeVertex.mass 1 kn = NoLogAtOne.orbitM i) (k : Fin 3 → ℝ) (hk : 5 * d1 k kn < Real.sin (NoLogAtOne.μ i))
    (z : ℂ) (hz : ‖z - s * exp (-(NodeVertex.mass 1 kn * I))‖ ≤ 5 * d1 k kn) :
    5 * d1 k kn < ‖z - s * exp (NodeVertex.mass 1 kn * I)‖ := by
  by_contra hcon
  push_neg at hcon
  have h := node_gap_4x4 i hi kn s hnode hm k k z z hz hcon
  rw [sub_self, norm_zero] at h
  linarith

/-- For a level `z'` on the unit circle, `|1 - z z'*| = |z' - z|`: the Floquet denominator `1 - e^{i (φ - φ')}`. -/
theorem denom_eq (z z' : ℂ) (h : ‖z'‖ = 1) : ‖1 - z * star z'‖ = ‖z' - z‖ := by
  have hn : z' * star z' = 1 := by
    rw [Complex.star_def, Complex.mul_conj, Complex.normSq_eq_norm_sq, h]; simp
  have e : z' - z = z' * (1 - z * star z') := by linear_combination z * hn
  rw [e, norm_mul, h, one_mul]

/-- **The carrier's Floquet denominator across the node's pair is at least `2 sin μ - 5 (‖k - k_n‖₁ + ‖k' - k_n‖₁)`.** -/
theorem floquet_denominator_ge (i : Fin 10) (hi : i ≠ 0) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (hm : NodeVertex.mass 1 kn = NoLogAtOne.orbitM i) (k k' : Fin 3 → ℝ) (z z' : ℂ)
    (hz' : IsLevel (W 1 k') z')
    (hza : ‖z - s * exp (-(NodeVertex.mass 1 kn * I))‖ ≤ 5 * d1 k kn)
    (hzb : ‖z' - s * exp (NodeVertex.mass 1 kn * I)‖ ≤ 5 * d1 k' kn) :
    2 * Real.sin (NoLogAtOne.μ i) - 5 * (d1 k kn + d1 k' kn) ≤ ‖1 - z * star z'‖ := by
  rw [denom_eq z z' (level_norm 1 k' z' hz'), norm_sub_rev]
  exact node_gap_4x4 i hi kn s hnode hm k k' z z' hza hzb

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
  apply MeasureTheory.norm_setIntegral_le_of_norm_le_const MeasureTheory.measure_closedBall_lt_top
  intro k hk
  have hd := hD k hk
  have hdpos : 0 < D k q := lt_of_lt_of_le hg hd
  rw [Real.norm_eq_abs, abs_div, abs_of_pos hdpos]
  calc |N k q| / D k q ≤ C / D k q := div_le_div_of_nonneg_right (hN k) hdpos.le
    _ ≤ C / g := div_le_div_of_nonneg_left hC hg hd

/-- **The chain closed at a gapped node of the full carrier.** A response whose numerators are bounded by `C` and
whose denominators are the carrier's Floquet denominators `|1 - e^{i (φ (k) - φ' (k + q e))}|` across the node's pair
has logarithm coefficient `0`, on a ball `‖k‖ ≤ Λ` about the node with `15 (2 Λ + δ) < 2 sin μ`. -/
theorem node_no_log_4x4 (i : Fin 10) (hi : i ≠ 0) (kn : Fin 3 → ℝ) (s : ℝ) (hnode : Qb kn = (s : ℍ[ℝ]))
    (hm : NodeVertex.mass 1 kn = NoLogAtOne.orbitM i) (Λ C δ : ℝ) (hδ : 0 < δ) (e : Fin 3 → ℝ)
    (he : ∀ j, |e j| ≤ 1) (hsmall : 15 * (2 * Λ + δ) < 2 * Real.sin (NoLogAtOne.μ i))
    (z z' : (Fin 3 → ℝ) → ℝ → ℂ)
    (hza : ∀ k ∈ Metric.closedBall (0 : Fin 3 → ℝ) Λ, ∀ q, 0 < q → q < δ →
      ‖z k q - s * exp (-(NodeVertex.mass 1 kn * I))‖ ≤ 5 * d1 (kn + k) kn)
    (hzb : ∀ k ∈ Metric.closedBall (0 : Fin 3 → ℝ) Λ, ∀ q, 0 < q → q < δ →
      IsLevel (W 1 (kn + (k + q • e))) (z' k q) ∧
        ‖z' k q - s * exp (NodeVertex.mass 1 kn * I)‖ ≤ 5 * d1 (kn + (k + q • e)) kn)
    (N : (Fin 3 → ℝ) → ℝ → ℝ) (hN : ∀ k q, 0 < q → q < δ → |N k q| ≤ C) :
    GappedNoLog.HasLogCoeff (NodeVertex.respGen Λ N (fun k q => ‖1 - z k q * star (z' k q)‖)) 0 := by
  set g := 2 * Real.sin (NoLogAtOne.μ i) - 15 * (2 * Λ + δ)
  have hg : 0 < g := by simp only [g]; linarith
  apply GappedNoLog.bounded_no_log _ _ δ hδ
  intro q h0 h1
  apply respGen_bounded_ball Λ C g hg N _ q (fun k => hN k q h0 h1)
  intro k hk
  obtain ⟨hlev, hb⟩ := hzb k hk q h0 h1
  have hden := floquet_denominator_ge i hi kn s hnode hm (kn + k) (kn + (k + q • e)) (z k q) (z' k q) hlev
    (hza k hk q h0 h1) hb
  have hd1 := d1_ball kn k Λ hk
  have hd2 := d1_ball_shift kn k e Λ q δ hk he h0 h1
  simp only [g]
  linarith

/-! ## A node met: `(π/3, 0, 0)`, orbit 1. -/

theorem rot_zero (a : Fin 3) : OrderBlind.rot a 0 = 1 := by
  fin_cases a <;> ext <;> simp [OrderBlind.rot]

theorem rot0_add (x y : ℝ) : OrderBlind.rot 0 x * OrderBlind.rot 0 y = OrderBlind.rot 0 (x + y) := by
  ext <;> simp [OrderBlind.rot, Real.cos_add, Real.sin_add] <;> ring

/-- **The node `(π/3, 0, 0)` of orbit 1: the beat's quaternion is `-1`.** -/
theorem node_rep1 : Qb (NoLogAtOne.rep 1) = ((-1 : ℝ) : ℍ[ℝ]) := by
  have h : Qb (NoLogAtOne.rep 1) = OrderBlind.rot 0 Real.pi := by
    simp [Qb, ClosedGroupLead.qB, OrderBlind.subs, NoLogAtOne.rep, rot_zero, rot0_add, mul_assoc]
    ring_nf
  rw [h]
  ext <;> simp [OrderBlind.rot]

theorem mass_rep (i : Fin 10) : NodeVertex.mass 1 (NoLogAtOne.rep i) = NoLogAtOne.orbitM i := by
  rw [NodeVertex.mass, NoLogAtOne.orbitM_eq, one_mul]

/-- **At the node `(π/3, 0, 0)` the levels of `W (k)` across the pair stay `2 sin (7/6) - 10 ‖k - k_n‖₁` apart.** -/
theorem node_gap_rep1 (k : Fin 3 → ℝ) (z z' : ℂ)
    (hz : ‖z - (-1 : ℝ) * exp (-(NodeVertex.mass 1 (NoLogAtOne.rep 1) * I))‖ ≤ 5 * d1 k (NoLogAtOne.rep 1))
    (hz' : ‖z' - (-1 : ℝ) * exp (NodeVertex.mass 1 (NoLogAtOne.rep 1) * I)‖ ≤ 5 * d1 k (NoLogAtOne.rep 1)) :
    2 * Real.sin (7 / 6) - 10 * d1 k (NoLogAtOne.rep 1) ≤ ‖z - z'‖ := by
  have h := node_gap_4x4 1 (by decide) (NoLogAtOne.rep 1) (-1) node_rep1 (mass_rep 1) k k z z' hz hz'
  have hμ : NoLogAtOne.μ 1 = 7 / 6 := rfl
  rw [hμ] at h
  linarith

end CIRISHolon.NormalGap
