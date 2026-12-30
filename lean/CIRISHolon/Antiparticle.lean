/-
CIRISHolon.Antiparticle: the dilated read unitary on system ⊗ bath, its CPT invariance
condition `n_y = 0`, the bath partial trace, and the antiparticle frame from CPT.

This closes FormalGen finding F4 (`CL04`, `CL58`, `SM329`, `SM374`, `SM559`, `SM646`,
`P0n`, `P0r5`, `P6i`): the step from the generator condition `ReadEdges.conj_pauli_iff`
to the joint unitary `U = cos θ · 1 - i sin θ · ((n · σ) ⊗ σ_x)` in `unitaryGroup`,
the hypothesis `theta U⁻¹ = U` of `Locks.antiparticle_frame` holding iff `n_y = 0`
(for `sin θ ≠ 0`), the fresh bath `|0⟩⟨0|` and partial trace recovering the read channel
`Read.read n (cos 2θ)`, and the antiparticle's frame as the same read taken before the
travel.

PROVED:

  * `gen_hermitian`, `gen_sq`
                            The generator `G = (n · σ) ⊗ σ_x` is Hermitian and squares to `1`
                            for unit `n`.
  * `readUnitary_add`, `readUnitary_unitary`
                            `U(n, θ) = cos θ · 1 - i sin θ · G` is a one-parameter unitary
                            group on system ⊗ bath (`readUnitaryGrp : Matrix.unitaryGroup`).
  * `thetaGrp`              Complex conjugation as a group automorphism of `Matrix.unitaryGroup`.
  * `cpt_readUnitary_iff`   For `sin θ ≠ 0` and unit `n`, `thetaGrp U⁻¹ = U ↔ n 1 = 0`:
                            the CPT hypothesis of `Locks.antiparticle_frame` holds exactly
                            when the axis lies in the real plane (`n_y = 0`).
  * `dilatedRead_eq_kraus`  Tracing out the fresh bath `|0⟩⟨0|` after `U(n, θ)` gives
                            `cos² θ · ρ + sin² θ · (n · σ) ρ (n · σ)`.
  * `dilatedRead_bloch`     On `bloch2 v`, the dilated read equals `bloch2 (read n (cos 2θ) v)`.
  * `antiparticle_frame_dilated`
                            Instantiates `Locks.antiparticle_frame` on `Matrix.unitaryGroup`:
                            for any CPT-invariant unitary travel `F` and `n 1 = 0`,
                            `thetaGrp (U * F)⁻¹ = F * U`.
  * `antiparticle_frame_channel`
                            For a CPT-invariant system travel `F_sys` (`F = F_sys ⊗ 1`) and
                            `n 1 = 0`, matter's frame (`U * F`) traced over the bath is travel
                            then read (`bloch2 (read n (cos 2θ) ...)`), while antimatter's CPT
                            frame (`thetaGrp (U * F)⁻¹`) traced over the bath is the same read
                            taken before the travel.
-/
import CIRISHolon.Locks
import CIRISHolon.ReadEdges
import Mathlib.LinearAlgebra.Matrix.NonsingularInverse
import Mathlib.LinearAlgebra.UnitaryGroup

namespace CIRISHolon.Antiparticle

open Matrix CIRISHolon.Read CIRISHolon.ReadEdges

/-- System ⊗ bath basis: `Fin 2` (system) × `Fin 2` (bath). -/
abbrev SB := Fin 2 × Fin 2

/-! ## 1. Kronecker product and bath operators -/

/-- Kronecker product of two `2 × 2` complex matrices on `SB`. -/
def kron (A B : Matrix (Fin 2) (Fin 2) ℂ) : Matrix SB SB ℂ :=
  Matrix.of fun i j => A i.1 j.1 * B i.2 j.2

theorem kron_one_one : kron 1 1 = (1 : Matrix SB SB ℂ) := by
  ext ⟨i, k⟩ ⟨j, l⟩
  by_cases h1 : i = j <;> by_cases h2 : k = l <;> simp [kron, Matrix.one_apply, h1, h2]

theorem kron_mul (A B C D : Matrix (Fin 2) (Fin 2) ℂ) :
    kron A B * kron C D = kron (A * C) (B * D) := by
  ext ⟨i, k⟩ ⟨j, l⟩
  simp only [kron, Matrix.mul_apply, Matrix.of_apply, Fintype.sum_prod_type, Fin.sum_univ_two]
  ring

theorem kron_conjTranspose (A B : Matrix (Fin 2) (Fin 2) ℂ) :
    (kron A B)ᴴ = kron Aᴴ Bᴴ := by
  ext ⟨i, k⟩ ⟨j, l⟩
  simp [kron, Matrix.conjTranspose_apply, mul_comm]

theorem kron_map_star (A B : Matrix (Fin 2) (Fin 2) ℂ) :
    (kron A B).map star = kron (A.map star) (B.map star) := by
  ext ⟨i, k⟩ ⟨j, l⟩
  simp [kron]

/-- Bath Pauli `σ_x`. -/
def sigmaX : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => if i ≠ j then 1 else 0

theorem sigmaX_hermitian : sigmaXᴴ = sigmaX := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [sigmaX]

theorem sigmaX_map_star : sigmaX.map star = sigmaX := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [sigmaX]

theorem sigmaX_sq : sigmaX * sigmaX = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [sigmaX, Matrix.mul_apply, Fin.sum_univ_two]

/-- Fresh bath state `|0⟩⟨0|`. -/
def bathZero : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => if i = 0 ∧ j = 0 then 1 else 0

theorem bathZero_hermitian : bathZeroᴴ = bathZero := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [bathZero]

theorem bathZero_cpt : bathZero.map star = bathZero := by
  ext i j
  fin_cases i <;> fin_cases j <;> simp [bathZero]

/-! ## 2. Properties of `pauli n` and the joint generator `G = (n · σ) ⊗ σ_x` -/

theorem pauli_hermitian (n : Vec) : (pauli n)ᴴ = pauli n := by
  ext i j
  fin_cases i <;> fin_cases j <;> (simp [pauli, Matrix.conjTranspose_apply]; try ring)

theorem pauli_sq (n : Vec) (hn : dot n n = 1) : pauli n * pauli n = 1 := by
  simp only [dot] at hn
  ext i j
  fin_cases i <;> fin_cases j <;>
    (apply Complex.ext <;>
      simp [pauli, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
      linarith)

/-- The system-bath read generator `G(n) = (n · σ) ⊗ σ_x`. -/
noncomputable def gen (n : Vec) : Matrix SB SB ℂ :=
  kron (pauli n) sigmaX

theorem gen_hermitian (n : Vec) : (gen n)ᴴ = gen n := by
  rw [gen, kron_conjTranspose, pauli_hermitian, sigmaX_hermitian]

theorem gen_sq (n : Vec) (hn : dot n n = 1) : gen n * gen n = 1 := by
  rw [gen, kron_mul, pauli_sq n hn, sigmaX_sq, kron_one_one]

theorem gen_map_star_iff (n : Vec) : (gen n).map star = gen n ↔ n 1 = 0 := by
  rw [gen, kron_map_star, sigmaX_map_star, ← conj_pauli_iff n]
  constructor
  · intro h
    ext i j
    have hij := congrFun (congrFun h (i, 0)) (j, 1)
    simpa [kron, sigmaX] using hij
  · intro h
    rw [h]

/-! ## 3. The dilated read unitary `U(n, θ) = cos θ · 1 - i sin θ · G(n)` -/

/-- The joint system-bath unitary `U(n, θ) = exp(-i θ G(n)) = cos θ · 1 - i sin θ · G(n)`. -/
noncomputable def readUnitary (n : Vec) (θ : ℝ) : Matrix SB SB ℂ :=
  (Real.cos θ : ℂ) • (1 : Matrix SB SB ℂ) - ((Real.sin θ : ℂ) * Complex.I) • gen n

theorem readUnitary_zero (n : Vec) : readUnitary n 0 = 1 := by
  simp [readUnitary]

theorem readUnitary_add (n : Vec) (hn : dot n n = 1) (θ₁ θ₂ : ℝ) :
    readUnitary n (θ₁ + θ₂) = readUnitary n θ₁ * readUnitary n θ₂ := by
  unfold readUnitary
  rw [Real.cos_add, Real.sin_add]
  have hG2 : gen n * gen n = 1 := gen_sq n hn
  have h1 : ((Real.cos θ₁ : ℂ) • (1 : Matrix SB SB ℂ) - ((Real.sin θ₁ : ℂ) * Complex.I) • gen n) *
      ((Real.cos θ₂ : ℂ) • (1 : Matrix SB SB ℂ) - ((Real.sin θ₂ : ℂ) * Complex.I) • gen n) =
      ((Real.cos θ₁ : ℂ) * (Real.cos θ₂ : ℂ) - (Real.sin θ₁ : ℂ) * (Real.sin θ₂ : ℂ)) •
        (1 : Matrix SB SB ℂ) -
      (((Real.sin θ₁ : ℂ) * (Real.cos θ₂ : ℂ) + (Real.cos θ₁ : ℂ) * (Real.sin θ₂ : ℂ)) *
        Complex.I) • gen n := by
    simp only [sub_mul, mul_sub, smul_mul_assoc, mul_smul_comm, one_mul, mul_one, hG2, smul_smul]
    ext i j
    simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    ring_nf
    simp only [Complex.I_sq]
    ring
  rw [h1]
  push_cast
  rfl

theorem readUnitary_conjTranspose (n : Vec) (θ : ℝ) :
    (readUnitary n θ)ᴴ = readUnitary n (-θ) := by
  unfold readUnitary
  rw [Real.cos_neg, Real.sin_neg, conjTranspose_sub, conjTranspose_smul, conjTranspose_smul,
    conjTranspose_one, gen_hermitian]
  ext i j
  simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul, star_mul',
    Complex.star_def, Complex.conj_ofReal, Complex.conj_I, Complex.ofReal_neg]
  ring

/-- `U(n, θ)` is unitary for every unit axis `n` and angle `θ`. -/
theorem readUnitary_unitary (n : Vec) (hn : dot n n = 1) (θ : ℝ) :
    readUnitary n θ * (readUnitary n θ)ᴴ = 1 ∧ (readUnitary n θ)ᴴ * readUnitary n θ = 1 := by
  rw [readUnitary_conjTranspose]
  constructor
  · rw [← readUnitary_add n hn θ (-θ), add_neg_cancel, readUnitary_zero]
  · rw [← readUnitary_add n hn (-θ) θ, neg_add_cancel, readUnitary_zero]

/-- `readUnitary n θ` as an element of `Matrix.unitaryGroup SB ℂ`. -/
noncomputable def readUnitaryGrp (n : Vec) (hn : dot n n = 1) (θ : ℝ) : Matrix.unitaryGroup SB ℂ :=
  ⟨readUnitary n θ, by
    rw [Matrix.mem_unitaryGroup_iff]
    exact (readUnitary_unitary n hn θ).1⟩

/-! ## 4. CPT (`Θ = K`) on `unitaryGroup` and the exact condition `n_y = 0` -/

/-- Entrywise complex conjugation on matrices: conjugation by the antiunitary `Θ = K`. -/
def thetaOp {ι : Type*} (X : Matrix ι ι ℂ) : Matrix ι ι ℂ := X.map star

theorem thetaOp_mul {ι : Type*} [Fintype ι] (A B : Matrix ι ι ℂ) :
    thetaOp (A * B) = thetaOp A * thetaOp B := by
  ext i j
  simp [thetaOp, Matrix.mul_apply, map_sum]

theorem thetaOp_one {ι : Type*} [DecidableEq ι] :
    thetaOp (1 : Matrix ι ι ℂ) = 1 := by
  ext i j
  by_cases h : i = j <;> simp [thetaOp, Matrix.one_apply, h]

theorem thetaOp_conjTranspose {ι : Type*} (X : Matrix ι ι ℂ) :
    thetaOp Xᴴ = (thetaOp X)ᴴ := by
  ext i j
  simp [thetaOp, Matrix.conjTranspose_apply]

theorem thetaOp_conjTranspose_eq_transpose {ι : Type*} (X : Matrix ι ι ℂ) :
    thetaOp Xᴴ = Xᵀ := by
  ext i j
  simp [thetaOp, Matrix.conjTranspose_apply]

/-- Complex conjugation as a group homomorphism `Matrix.unitaryGroup ι ℂ →* Matrix.unitaryGroup ι ℂ`. -/
def thetaGrp {ι : Type*} [Fintype ι] [DecidableEq ι] :
    Matrix.unitaryGroup ι ℂ →* Matrix.unitaryGroup ι ℂ where
  toFun U := ⟨thetaOp U.1, by
    rw [Matrix.mem_unitaryGroup_iff, Matrix.star_eq_conjTranspose, ← thetaOp_conjTranspose,
      ← thetaOp_mul, ← Matrix.star_eq_conjTranspose,
      Matrix.mem_unitaryGroup_iff.mp U.2, thetaOp_one]⟩
  map_one' := Subtype.ext thetaOp_one
  map_mul' A B := Subtype.ext (thetaOp_mul A.1 B.1)

theorem thetaGrp_inv_val {ι : Type*} [Fintype ι] [DecidableEq ι]
    (U : Matrix.unitaryGroup ι ℂ) :
    (thetaGrp U⁻¹).1 = thetaOp U.1ᴴ := rfl

/-- **What CPT asks of a unitary.** `Θ U⁻¹ Θ⁻¹ = U` with `Θ = K` holds exactly when the
    matrix of `U` is symmetric, `Uᵀ = U`. This is the hypothesis `hF` on the travel in
    `antiparticle_frame_dilated` and `antiparticle_frame_channel`. -/
theorem cpt_iff_symmetric {ι : Type*} [Fintype ι] [DecidableEq ι]
    (U : Matrix.unitaryGroup ι ℂ) : thetaGrp U⁻¹ = U ↔ U.1ᵀ = U.1 := by
  rw [Subtype.ext_iff, thetaGrp_inv_val, thetaOp_conjTranspose_eq_transpose]

/-- **Exact CPT invariance condition for `U(n, θ)`**: `Θ U⁻¹ Θ⁻¹ = U` holds if and only if
    `sin θ = 0` or `n_y = 0`. -/
theorem cpt_readUnitary_iff_aux (n : Vec) (θ : ℝ) :
    thetaOp (readUnitary n θ)ᴴ = readUnitary n θ ↔ Real.sin θ = 0 ∨ n 1 = 0 := by
  rw [readUnitary_conjTranspose]
  unfold readUnitary thetaOp
  have hLHS : ((Real.cos (-θ) : ℂ) • (1 : Matrix SB SB ℂ) -
      ((Real.sin (-θ) : ℂ) * Complex.I) • gen n).map star =
      (Real.cos θ : ℂ) • (1 : Matrix SB SB ℂ) -
      ((Real.sin θ : ℂ) * Complex.I) • (gen n).map star := by
    ext i j
    simp only [Real.cos_neg, Real.sin_neg, Matrix.map_apply, Matrix.sub_apply, Matrix.smul_apply,
      smul_eq_mul, star_sub, star_mul', Complex.ofReal_neg, Complex.star_def, Complex.conj_ofReal,
      Complex.conj_I]
    by_cases hij : i = j
    · subst hij
      simp only [Matrix.one_apply_eq, mul_one, neg_mul, sub_neg_eq_add, map_add, _root_.map_mul,
        Complex.conj_ofReal, Complex.conj_I]
      ring
    · simp only [Matrix.one_apply_ne hij, mul_zero, zero_sub, neg_mul, neg_neg, _root_.map_mul,
        Complex.conj_ofReal, Complex.conj_I]
      ring
  rw [hLHS]
  constructor
  · intro h
    by_cases hs : Real.sin θ = 0
    · exact Or.inl hs
    · right
      have hsi : (Real.sin θ : ℂ) * Complex.I ≠ 0 :=
        mul_ne_zero (by exact_mod_cast hs) Complex.I_ne_zero
      rw [← gen_map_star_iff n]
      ext i j
      have hij := congrFun (congrFun h i) j
      simp only [Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul] at hij
      have hsub : ((Real.sin θ : ℂ) * Complex.I) * ((gen n).map star i j - gen n i j) = 0 := by
        linear_combination -hij
      exact sub_eq_zero.mp ((mul_eq_zero.mp hsub).resolve_left hsi)
  · rintro (hs | hny)
    · simp [hs]
    · rw [(gen_map_star_iff n).mpr hny]

/-- **The CPT hypothesis of `Locks.antiparticle_frame` holds for `U(n, θ)` iff `n_y = 0`**
    (whenever `sin θ ≠ 0`, i.e. the read is nontrivial). -/
theorem cpt_readUnitary_iff (n : Vec) (hn : dot n n = 1) (θ : ℝ) (hθ : Real.sin θ ≠ 0) :
    thetaGrp (readUnitaryGrp n hn θ)⁻¹ = readUnitaryGrp n hn θ ↔ n 1 = 0 := by
  rw [Subtype.ext_iff, thetaGrp_inv_val]
  change thetaOp (readUnitary n θ)ᴴ = readUnitary n θ ↔ n 1 = 0
  rw [cpt_readUnitary_iff_aux]
  exact ⟨fun h => h.resolve_left hθ, Or.inr⟩

theorem readUnitaryGrp_cpt (n : Vec) (hn : dot n n = 1) (θ : ℝ) (hny : n 1 = 0) :
    thetaGrp (readUnitaryGrp n hn θ)⁻¹ = readUnitaryGrp n hn θ := by
  rw [Subtype.ext_iff, thetaGrp_inv_val]
  exact (cpt_readUnitary_iff_aux n θ).mpr (Or.inr hny)

/-! ## 5. Partial trace over the bath and exact recovery of the read channel -/

/-- Partial trace over the bath qubit (`Fin 2` second factor). -/
def partialTraceBath (ρSB : Matrix SB SB ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j => ρSB (i, 0) (j, 0) + ρSB (i, 1) (j, 1)

theorem partialTraceBath_kron (A B : Matrix (Fin 2) (Fin 2) ℂ) :
    partialTraceBath (kron A B) = (B 0 0 + B 1 1) • A := by
  ext i j
  simp [partialTraceBath, kron]
  ring

theorem partialTraceBath_add (X Y : Matrix SB SB ℂ) :
    partialTraceBath (X + Y) = partialTraceBath X + partialTraceBath Y := by
  ext i j
  simp [partialTraceBath]
  ring

theorem partialTraceBath_sub (X Y : Matrix SB SB ℂ) :
    partialTraceBath (X - Y) = partialTraceBath X - partialTraceBath Y := by
  ext i j
  simp [partialTraceBath]
  ring

theorem partialTraceBath_smul (c : ℂ) (X : Matrix SB SB ℂ) :
    partialTraceBath (c • X) = c • partialTraceBath X := by
  ext i j
  simp [partialTraceBath]
  ring

theorem partialTraceBath_map_star (X : Matrix SB SB ℂ) :
    partialTraceBath (thetaOp X) = thetaOp (partialTraceBath X) := by
  ext i j
  simp [partialTraceBath, thetaOp]

/-- The dilated read channel: couple `ρ` to a fresh bath `|0⟩⟨0|`, evolve by `U(n, θ)`, and
    trace out the bath. -/
noncomputable def dilatedRead (n : Vec) (θ : ℝ) (ρ : Matrix (Fin 2) (Fin 2) ℂ) :
    Matrix (Fin 2) (Fin 2) ℂ :=
  partialTraceBath (readUnitary n θ * kron ρ bathZero * (readUnitary n θ)ᴴ)

/-- **Tracing out the bath gives the Kraus form of the read**:
    `Tr_B(U(n, θ) (ρ ⊗ |0⟩⟨0|) U(n, θ)†) = cos² θ · ρ + sin² θ · (n · σ) ρ (n · σ)`. -/
theorem dilatedRead_eq_kraus (n : Vec) (θ : ℝ) (ρ : Matrix (Fin 2) (Fin 2) ℂ) :
    dilatedRead n θ ρ =
      ((Real.cos θ ^ 2 : ℝ) : ℂ) • ρ +
      ((Real.sin θ ^ 2 : ℝ) : ℂ) • (pauli n * ρ * pauli n) := by
  unfold dilatedRead readUnitary
  rw [conjTranspose_sub, conjTranspose_smul, conjTranspose_smul, conjTranspose_one, gen_hermitian]
  have h1 : (kron ρ bathZero) *
      ((star (Real.cos θ : ℂ)) • (1 : Matrix SB SB ℂ) -
        (star ((Real.sin θ : ℂ) * Complex.I)) • gen n) =
      (Real.cos θ : ℂ) • kron ρ bathZero +
      ((Real.sin θ : ℂ) * Complex.I) • (kron ρ bathZero * gen n) := by
    simp only [mul_sub, mul_add, mul_smul_comm, mul_one, star_mul', Complex.star_def,
      Complex.conj_ofReal, Complex.conj_I, mul_neg, neg_smul, sub_neg_eq_add]
  have hexp :
      ((Real.cos θ : ℂ) • (1 : Matrix SB SB ℂ) - ((Real.sin θ : ℂ) * Complex.I) • gen n) *
        kron ρ bathZero *
        ((star (Real.cos θ : ℂ)) • (1 : Matrix SB SB ℂ) -
          (star ((Real.sin θ : ℂ) * Complex.I)) • gen n) =
      ((Real.cos θ : ℂ) ^ 2) • kron ρ bathZero +
      ((Real.cos θ : ℂ) * (Real.sin θ : ℂ) * Complex.I) •
        (kron ρ bathZero * gen n - gen n * kron ρ bathZero) +
      ((Real.sin θ : ℂ) ^ 2) • (gen n * kron ρ bathZero * gen n) := by
    rw [Matrix.mul_assoc, h1]
    simp only [sub_mul, mul_add, smul_mul_assoc, mul_smul_comm, one_mul, smul_smul, Matrix.mul_assoc]
    ext i j
    simp only [Matrix.add_apply, Matrix.sub_apply, Matrix.smul_apply, smul_eq_mul]
    ring_nf
    simp only [Complex.I_sq]
    ring
  rw [hexp, partialTraceBath_add, partialTraceBath_add, partialTraceBath_smul,
    partialTraceBath_smul, partialTraceBath_smul, partialTraceBath_sub]
  have hB0 : bathZero 0 0 + bathZero 1 1 = 1 := by simp [bathZero]
  have hBX : (bathZero * sigmaX) 0 0 + (bathZero * sigmaX) 1 1 = 0 := by
    simp [bathZero, sigmaX, Matrix.mul_apply, Fin.sum_univ_two]
  have hXB : (sigmaX * bathZero) 0 0 + (sigmaX * bathZero) 1 1 = 0 := by
    simp [bathZero, sigmaX, Matrix.mul_apply, Fin.sum_univ_two]
  have hXBX : (sigmaX * bathZero * sigmaX) 0 0 + (sigmaX * bathZero * sigmaX) 1 1 = 1 := by
    simp [bathZero, sigmaX, Matrix.mul_apply, Fin.sum_univ_two]
  have t1 : partialTraceBath (kron ρ bathZero) = ρ := by
    rw [partialTraceBath_kron, hB0, one_smul]
  have t2 : partialTraceBath (kron ρ bathZero * gen n) = 0 := by
    rw [gen, kron_mul, partialTraceBath_kron, hBX, zero_smul]
  have t3 : partialTraceBath (gen n * kron ρ bathZero) = 0 := by
    rw [gen, kron_mul, partialTraceBath_kron, hXB, zero_smul]
  have t4 : partialTraceBath (gen n * kron ρ bathZero * gen n) = pauli n * ρ * pauli n := by
    rw [gen, kron_mul, kron_mul, partialTraceBath_kron, hXBX, one_smul]
  rw [t1, t2, t3, t4, sub_self, smul_zero, add_zero]
  push_cast
  rfl

/-- **On Bloch states, the dilated read reproduces `Read.read n (cos 2θ)` exactly.** -/
theorem dilatedRead_bloch (n v : Vec) (hn : dot n n = 1) (θ : ℝ) :
    dilatedRead n θ (bloch2 v) = bloch2 (read n (Real.cos (2 * θ)) v) := by
  rw [dilatedRead_eq_kraus, kraus_bloch n v hn θ]

/-! ## 6. The antiparticle's frame from CPT (instantiating `Locks.antiparticle_frame`) -/

/-- **The antiparticle's frame in `unitaryGroup` (from `Locks.antiparticle_frame`)**:
    for any CPT-invariant unitary travel `F` and dilated read `U(n, θ)` with `n_y = 0`,
    `Θ (U * F)⁻¹ Θ⁻¹ = F * U`. -/
theorem antiparticle_frame_dilated (n : Vec) (hn : dot n n = 1) (θ : ℝ) (hny : n 1 = 0)
    (F : Matrix.unitaryGroup SB ℂ) (hF : thetaGrp F⁻¹ = F) :
    thetaGrp (readUnitaryGrp n hn θ * F)⁻¹ = F * readUnitaryGrp n hn θ :=
  Locks.antiparticle_frame thetaGrp F (readUnitaryGrp n hn θ) hF (readUnitaryGrp_cpt n hn θ hny)

/-- Lift a system unitary `F_sys` to system ⊗ bath as `F_sys ⊗ 1`. -/
def liftSysUnitary (Fsys : Matrix.unitaryGroup (Fin 2) ℂ) : Matrix.unitaryGroup SB ℂ :=
  ⟨kron Fsys.1 1, by
    rw [Matrix.mem_unitaryGroup_iff, Matrix.star_eq_conjTranspose, kron_conjTranspose,
      conjTranspose_one, kron_mul, mul_one, ← Matrix.star_eq_conjTranspose,
      Matrix.mem_unitaryGroup_iff.mp Fsys.2, kron_one_one]⟩

theorem liftSysUnitary_cpt (Fsys : Matrix.unitaryGroup (Fin 2) ℂ)
    (hF : thetaGrp Fsys⁻¹ = Fsys) :
    thetaGrp (liftSysUnitary Fsys)⁻¹ = liftSysUnitary Fsys := by
  apply Subtype.ext
  rw [thetaGrp_inv_val]
  have hFs : thetaOp Fsys.1ᴴ = Fsys.1 := congrArg Subtype.val hF
  change thetaOp (kron Fsys.1 1)ᴴ = kron Fsys.1 1
  rw [kron_conjTranspose, conjTranspose_one, thetaOp, kron_map_star,
    show (1 : Matrix (Fin 2) (Fin 2) ℂ).map star = 1 from thetaOp_one]
  exact congrArg (fun M => kron M 1) hFs

theorem partialTraceBath_conj_lift (Fsys : Matrix.unitaryGroup (Fin 2) ℂ) (X : Matrix SB SB ℂ) :
    partialTraceBath (kron Fsys.1 1 * X * (kron Fsys.1 1)ᴴ) =
      Fsys.1 * partialTraceBath X * Fsys.1ᴴ := by
  ext i j
  simp only [partialTraceBath, kron, Matrix.mul_apply, Matrix.of_apply, Matrix.conjTranspose_apply,
    Matrix.one_apply, Fintype.sum_prod_type, Fin.sum_univ_two]
  simp only [↓reduceIte, mul_one, mul_zero, zero_mul, add_zero, zero_add,
    show (0 : Fin 2) ≠ 1 by decide, show (1 : Fin 2) ≠ 0 by decide, star_zero, star_one]
  ring

/-- **Matter vs. antimatter frame channels from CPT (F4 closed)**:
    Let `F = F_sys ⊗ 1` be a CPT-invariant unitary travel and `U = U(n, θ)` be the dilated read
    with `n_y = 0`. Tracing out the fresh bath `|0⟩⟨0|`:
    1. Matter's frame `U * F` acts on `ρ` as travel then read:
       `dilatedRead n θ (F_sys * ρ * F_sysᴴ)`.
    2. Antimatter's CPT frame `Θ (U * F)⁻¹ Θ⁻¹` equals `F * U` (by `antiparticle_frame_dilated`)
       and acts on `ρ` as the **same** read taken **before** the travel:
       `F_sys * (dilatedRead n θ ρ) * F_sysᴴ`.
    3. On a Bloch state `bloch2 v`, the read step is `bloch2 (read n (cos 2θ) v)`. -/
theorem antiparticle_frame_channel (n : Vec) (hn : dot n n = 1) (θ : ℝ) (hny : n 1 = 0)
    (Fsys : Matrix.unitaryGroup (Fin 2) ℂ) (hF : thetaGrp Fsys⁻¹ = Fsys)
    (ρ : Matrix (Fin 2) (Fin 2) ℂ) :
    let U := readUnitaryGrp n hn θ
    let F := liftSysUnitary Fsys
    let W_matter := U * F
    let W_anti := thetaGrp W_matter⁻¹
    W_anti = F * U ∧
    partialTraceBath (W_matter.1 * kron ρ bathZero * W_matter.1ᴴ) =
      dilatedRead n θ (Fsys.1 * ρ * Fsys.1ᴴ) ∧
    partialTraceBath (W_anti.1 * kron ρ bathZero * W_anti.1ᴴ) =
      Fsys.1 * dilatedRead n θ ρ * Fsys.1ᴴ := by
  intro U F W_matter W_anti
  have hanti : W_anti = F * U :=
    antiparticle_frame_dilated n hn θ hny F (liftSysUnitary_cpt Fsys hF)
  refine ⟨hanti, ?_, ?_⟩
  · -- Matter: Tr_B(U F (ρ ⊗ |0⟩⟨0|) F† U†) = Tr_B(U ((Fsys ρ Fsys†) ⊗ |0⟩⟨0|) U†)
    have hmat : W_matter.1 * kron ρ bathZero * W_matter.1ᴴ =
        readUnitary n θ * kron (Fsys.1 * ρ * Fsys.1ᴴ) bathZero * (readUnitary n θ)ᴴ := by
      change (readUnitary n θ * kron Fsys.1 1) * kron ρ bathZero *
          (readUnitary n θ * kron Fsys.1 1)ᴴ = _
      rw [Matrix.conjTranspose_mul, kron_conjTranspose, conjTranspose_one]
      simp only [Matrix.mul_assoc]
      refine congrArg (fun M => readUnitary n θ * M) ?_
      rw [← Matrix.mul_assoc (kron Fsys.1 1), kron_mul, one_mul,
        ← Matrix.mul_assoc (kron (Fsys.1 * ρ) bathZero), kron_mul, mul_one, Matrix.mul_assoc]
    rw [hmat]
    rfl
  · -- Antimatter: Tr_B(F U (ρ ⊗ |0⟩⟨0|) U† F†) = Fsys * Tr_B(U (ρ ⊗ |0⟩⟨0|) U†) * Fsys†
    rw [hanti]
    have hrew : (F * U).1 * kron ρ bathZero * (F * U).1ᴴ =
        kron Fsys.1 1 * (readUnitary n θ * kron ρ bathZero * (readUnitary n θ)ᴴ) *
          (kron Fsys.1 1)ᴴ := by
      change (kron Fsys.1 1 * readUnitary n θ) * kron ρ bathZero *
          (kron Fsys.1 1 * readUnitary n θ)ᴴ = _
      rw [Matrix.conjTranspose_mul]
      simp only [Matrix.mul_assoc]
    rw [hrew, partialTraceBath_conj_lift]
    rfl

/-! ## The written two-sector read off the real plane is not completely positive -/

/-- The Pauli matrices as `pauli` of the three unit axes. -/
noncomputable def sx : Matrix (Fin 2) (Fin 2) ℂ := pauli ![1, 0, 0]
noncomputable def sy : Matrix (Fin 2) (Fin 2) ℂ := pauli ![0, 1, 0]
noncomputable def sz : Matrix (Fin 2) (Fin 2) ℂ := pauli ![0, 0, 1]

/-- The Pauli-diagonal map with Bloch action `diag(e, 1, 1)`:
    `ρ ↦ p₀ ρ + p_x σ_x ρ σ_x + p_y σ_y ρ σ_y + p_z σ_z ρ σ_z` with
    `(p₀, p_x, p_y, p_z) = ((3 + e)/4, (e - 1)/4, (1 - e)/4, (1 - e)/4)`. -/
noncomputable def diagMap (e : ℝ) (ρ : Matrix (Fin 2) (Fin 2) ℂ) : Matrix (Fin 2) (Fin 2) ℂ :=
  (((3 + e) / 4 : ℝ) : ℂ) • ρ + (((e - 1) / 4 : ℝ) : ℂ) • (sx * ρ * sx)
    + (((1 - e) / 4 : ℝ) : ℂ) • (sy * ρ * sy) + (((1 - e) / 4 : ℝ) : ℂ) • (sz * ρ * sz)

/-- **Its Bloch action is `diag(e, 1, 1)`**: on `bloch2 v = 1 + v · σ` it damps the first
    component by `e` and keeps the other two. -/
theorem diagMap_bloch (e : ℝ) (v : Vec) :
    diagMap e (bloch2 v) = bloch2 ![e * v 0, v 1, v 2] := by
  have hI3 : Complex.I ^ 3 = -Complex.I := by rw [pow_succ, Complex.I_sq]; ring
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [diagMap, bloch2, pauli, sx, sy, sz, Matrix.mul_apply, Fin.sum_univ_two] <;>
    ring_nf <;> simp [Complex.ext_iff, hI3] <;> (try ring_nf) <;> (try simp)

/-- The Choi matrix `C_{(i,k),(j,l)} = Φ(E_ij)_{kl}`. -/
noncomputable def choi (Φ : Matrix (Fin 2) (Fin 2) ℂ → Matrix (Fin 2) (Fin 2) ℂ) :
    Matrix SB SB ℂ :=
  Matrix.of fun p q => Φ (Matrix.single p.1 q.1 1) p.2 q.2

/-- The test vector `|01⟩ + |10⟩`. -/
def bellX : SB → ℂ := fun p => if p.1 = p.2 then 0 else 1

/-- **`diag(e, 1, 1)` is not completely positive for `e < 1`** (paper 0): its Choi matrix
    gives `x† C x = e - 1 < 0` on `x = |01⟩ + |10⟩`. -/
theorem choi_not_psd (e : ℝ) (he : e < 1) :
    star bellX ⬝ᵥ (choi (diagMap e)).mulVec bellX = ((e - 1 : ℝ) : ℂ) ∧
    (star bellX ⬝ᵥ (choi (diagMap e)).mulVec bellX).re < 0 := by
  have h : star bellX ⬝ᵥ (choi (diagMap e)).mulVec bellX = ((e - 1 : ℝ) : ℂ) := by
    simp [dotProduct, Matrix.mulVec, Fintype.sum_prod_type, Fin.sum_univ_two, choi,
      bellX, diagMap, pauli, sx, sy, sz, Matrix.mul_apply, Matrix.single]
    simp [Complex.ext_iff]
    ring_nf
  refine ⟨h, ?_⟩
  rw [h, Complex.ofReal_re]
  linarith

end CIRISHolon.Antiparticle
