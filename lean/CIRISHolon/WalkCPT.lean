/-
CIRISHolon.WalkCPT: the walk's CPT map, for every wave number and every read axis.

The walk's frame, momentum by momentum, is the travel `F(k) = A(k₁) B(k₂) C(2k₃) B(k₂) A(k₁)` (`TravelCPT`) on the spin,
lifted to spin ⊗ bath; the read is the dilated unitary `U(n, θ) = cos θ · 1 - i sin θ · (n · σ) ⊗ σ_x` on spin ⊗ bath
(`Antiparticle`), the same at every site. An operator diagonal in the wave number is a function from wave numbers to
unitaries; these form a group under the pointwise product.

THE CANDIDATES ON THE SPIN ALONE. The cell's point inversion reverses the wave number and leaves the spin (an axial
vector) alone; the half-turns about the three axes turn the spin; conjugation `K` is antiunitary. A product of these that
keeps every frame `F(k)` turns the three axes into themselves up to sign, in the frame's order `x, y, z, y, x`: on the
spin it is a sign matrix `O = diag(s₀, s₁, s₂)` with `s₀ s₁ s₂ = 1`, with or without `K` (which reflects `σ_y`, `D = diag(1,
-1, 1)`). Under it the read's generator `(n · σ) ⊗ σ_x` goes to `(O n · σ) ⊗ σ_x` (unitary) or `(O D n · σ) ⊗ σ_x`
(antiunitary), and the read's `hU` asks the first to be `-n` and the second `n`.

PROVED.

  * `spin_only_obstruction`  For colour's axis no sign matrix with `s₀ s₁ s₂ = 1` gives `O n = -n` or `O D n = n`: no product
                             of the inversion, the three half-turns and conjugation acting on the spin alone keeps the
                             colour read (each needs a sign matrix of determinant `-1`).
  * `travel_unit`            The travel is unitary at every wave number.
  * `travel_cpt_block`       `(i σ_y) F(-k)ᵀ (i σ_y)† = F(k)` at every wave number.
  * `cpt`                    The walk's CPT map `Θ X (k) = W · K(X(-k)) · W†`, `W = (i σ_y) ⊗ σ_z`: time reversal on the spin,
                             the wave number reversed, and the bath's phase flip, a group homomorphism.
  * `cpt_travel`             `Θ F⁻¹ = F` at every wave number: `Locks.antiparticle_frame`'s `hF`.
  * `cpt_read`               `Θ U⁻¹ = U` for every read axis `n` and every width: `hU`, colour's axis included.
  * `antiparticle_frame_walk` Hence antimatter's frame is the same read taken before the travel, at every wave number,
                             for the read on colour's axis.
-/
import CIRISHolon.TravelCPT
import CIRISHolon.Antiparticle
import CIRISHolon.ClosedGroup

namespace CIRISHolon.WalkCPT

open Matrix Complex CIRISHolon.Antiparticle

/-! ## 1. On the spin alone: the obstruction -/

/-- **No product of the inversion, the half-turns and conjugation, on the spin alone, keeps the colour read.** For every
    sign matrix `diag(s₀, s₁, s₂)` with `s₀ s₁ s₂ = 1` (the turns that keep the frame's axes in order), neither
    `O n = -n` (the unitary case) nor `O D n = n` (with conjugation, `D = diag(1, -1, 1)`) holds at colour's axis. -/
theorem spin_only_obstruction (s : Fin 3 → ℝ) (_hs : ∀ i, s i = 1 ∨ s i = -1) (hdet : s 0 * s 1 * s 2 = 1) :
    ¬ (∀ i, s i * ClosedGroup.colour i = -ClosedGroup.colour i) ∧
    ¬ (s 0 * ClosedGroup.colour 0 = ClosedGroup.colour 0 ∧ s 1 * (-ClosedGroup.colour 1) = ClosedGroup.colour 1 ∧
        s 2 * ClosedGroup.colour 2 = ClosedGroup.colour 2) := by
  have hc : ∀ i, (0 : ℝ) < ClosedGroup.colour i := fun i => by simp [ClosedGroup.colour]
  constructor
  · intro h
    have h0 : s 0 = -1 := by have := h 0; have := hc 0; nlinarith
    have h1 : s 1 = -1 := by have := h 1; have := hc 1; nlinarith
    have h2 : s 2 = -1 := by have := h 2; have := hc 2; nlinarith
    rw [h0, h1, h2] at hdet; norm_num at hdet
  · rintro ⟨e0, e1, e2⟩
    have h0 : s 0 = 1 := by have := hc 0; nlinarith
    have h1 : s 1 = -1 := by have := hc 1; nlinarith
    have h2 : s 2 = 1 := by have := hc 2; nlinarith
    rw [h0, h1, h2] at hdet; norm_num at hdet

/-! ## 2. The travel -/

theorem A_unit (k : ℝ) : TravelCPT.A k ∈ Matrix.unitaryGroup (Fin 2) ℂ := by
  rw [Matrix.mem_unitaryGroup_iff]
  have h := Real.sin_sq_add_cos_sq k
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [TravelCPT.A, Matrix.mul_apply, Fin.sum_univ_two, Matrix.star_apply, Complex.ext_iff,
      Complex.cos_ofReal_re, Complex.sin_ofReal_re] <;> nlinarith [h]

theorem B_unit (k : ℝ) : TravelCPT.B k ∈ Matrix.unitaryGroup (Fin 2) ℂ := by
  rw [Matrix.mem_unitaryGroup_iff]
  have h := Real.sin_sq_add_cos_sq k
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [TravelCPT.B, Matrix.mul_apply, Fin.sum_univ_two, Matrix.star_apply, Complex.ext_iff,
      Complex.cos_ofReal_re, Complex.sin_ofReal_re] <;> nlinarith [h]

theorem C_unit (k : ℝ) : TravelCPT.C k ∈ Matrix.unitaryGroup (Fin 2) ℂ := by
  rw [Matrix.mem_unitaryGroup_iff]
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [TravelCPT.C, Matrix.mul_apply, Fin.sum_univ_two, Matrix.star_apply, ← Complex.exp_conj, ← Complex.exp_add]

/-- **The travel is unitary** at every wave number. -/
theorem travel_unit (k₁ k₂ k₃ : ℝ) : TravelCPT.travel k₁ k₂ k₃ ∈ Matrix.unitaryGroup (Fin 2) ℂ := by
  unfold TravelCPT.travel
  exact Submonoid.mul_mem _ (Submonoid.mul_mem _ (Submonoid.mul_mem _ (Submonoid.mul_mem _ (A_unit _)
    (B_unit _)) (C_unit _)) (B_unit _)) (A_unit _)

/-- `i σ_y` as a real matrix. -/
def Ym : Matrix (Fin 2) (Fin 2) ℂ := !![0, 1; -1, 0]

/-- The bath's `σ_z`. -/
def Zm : Matrix (Fin 2) (Fin 2) ℂ := !![1, 0; 0, -1]

theorem Ym_unit : Ym * Ymᴴ = 1 := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [Ym, Matrix.mul_apply, Fin.sum_univ_two]

theorem Ym_unit' : Ymᴴ * Ym = 1 := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [Ym, Matrix.mul_apply, Fin.sum_univ_two]

theorem Zm_unit : Zm * Zmᴴ = 1 := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [Zm, Matrix.mul_apply, Fin.sum_univ_two]

theorem Y_conj_mul (M N : Matrix (Fin 2) (Fin 2) ℂ) : Ym * (M * N) * Ymᴴ = (Ym * M * Ymᴴ) * (Ym * N * Ymᴴ) := by
  calc Ym * (M * N) * Ymᴴ = Ym * M * 1 * N * Ymᴴ := by simp [Matrix.mul_assoc]
    _ = Ym * M * (Ymᴴ * Ym) * N * Ymᴴ := by rw [Ym_unit']
    _ = (Ym * M * Ymᴴ) * (Ym * N * Ymᴴ) := by simp [Matrix.mul_assoc]

theorem YA (k : ℝ) : Ym * (TravelCPT.A (-k))ᵀ * Ymᴴ = TravelCPT.A k := by
  ext i j; simp only [Matrix.mul_apply, Fin.sum_univ_two, Matrix.transpose_apply, Matrix.conjTranspose_apply]; fin_cases i <;> fin_cases j <;> simp [Ym, TravelCPT.A, Real.cos_neg, Real.sin_neg]

theorem YB (k : ℝ) : Ym * (TravelCPT.B (-k))ᵀ * Ymᴴ = TravelCPT.B k := by
  ext i j; simp only [Matrix.mul_apply, Fin.sum_univ_two, Matrix.transpose_apply, Matrix.conjTranspose_apply]; fin_cases i <;> fin_cases j <;> simp [Ym, TravelCPT.B, Real.cos_neg, Real.sin_neg]

theorem YC (k : ℝ) : Ym * (TravelCPT.C (-k))ᵀ * Ymᴴ = TravelCPT.C k := by
  ext i j; simp only [Matrix.mul_apply, Fin.sum_univ_two, Matrix.transpose_apply, Matrix.conjTranspose_apply]; fin_cases i <;> fin_cases j <;> simp [Ym, TravelCPT.C]

/-- **Time reversal on the spin keeps the frame at the reversed wave number.** -/
theorem travel_cpt_block (k₁ k₂ k₃ : ℝ) :
    Ym * (TravelCPT.travel (-k₁) (-k₂) (-k₃))ᵀ * Ymᴴ = TravelCPT.travel k₁ k₂ k₃ := by
  unfold TravelCPT.travel
  simp only [Matrix.transpose_mul]
  rw [Y_conj_mul, Y_conj_mul, Y_conj_mul, Y_conj_mul, YA, YB, show 2 * -k₃ = -(2 * k₃) by ring, YC]
  simp only [Matrix.mul_assoc]

/-! ## 3. The walk's CPT map -/

/-- Wave numbers. -/
abbrev K3 := Fin 3 → ℝ

/-- Operators diagonal in the wave number. -/
abbrev Op := K3 → Matrix.unitaryGroup SB ℂ

/-- `W = (i σ_y) ⊗ σ_z`. -/
def Wm : Matrix SB SB ℂ := kron Ym Zm

theorem Wm_mem : Wm ∈ Matrix.unitaryGroup SB ℂ := by
  rw [Matrix.mem_unitaryGroup_iff, Matrix.star_eq_conjTranspose, Wm, kron_conjTranspose, kron_mul, Ym_unit, Zm_unit,
    kron_one_one]

def Wu : Matrix.unitaryGroup SB ℂ := ⟨Wm, Wm_mem⟩

/-- **The walk's CPT map**: time reversal on the spin, the wave number reversed, the bath's phase flip. -/
noncomputable def cpt : Op →* Op where
  toFun X k := Wu * thetaGrp (X (-k)) * Wu⁻¹
  map_one' := by funext k; simp
  map_mul' X Y := by funext k; simp only [Pi.mul_apply, _root_.map_mul]; group

/-- The travel, lifted to spin ⊗ bath, at every wave number. -/
noncomputable def travelOp : Op := fun k => liftSysUnitary ⟨TravelCPT.travel (k 0) (k 1) (k 2), travel_unit _ _ _⟩

/-- The read on axis `n`, the same at every site. -/
noncomputable def readOp (n : Read.Vec) (hn : Read.dot n n = 1) (θ : ℝ) : Op := fun _ => readUnitaryGrp n hn θ

theorem kron_transpose (A B : Matrix (Fin 2) (Fin 2) ℂ) : (kron A B)ᵀ = kron Aᵀ Bᵀ := by
  ext ⟨i, k⟩ ⟨j, l⟩; simp [kron]

theorem cpt_val (X : Op) (k : K3) : (cpt X k).1 = Wm * ((X (-k)).1).map star * Wmᴴ := by
  show (Wu * thetaGrp (X (-k)) * Wu⁻¹).1 = _
  rfl

/-- **`hF` at every wave number.** -/
theorem cpt_travel : cpt travelOp⁻¹ = travelOp := by
  funext k
  apply Subtype.ext
  rw [cpt_val]
  show Wm * (star (kron (TravelCPT.travel (-k 0) (-k 1) (-k 2)) 1)).map star * Wmᴴ =
    kron (TravelCPT.travel (k 0) (k 1) (k 2)) 1
  rw [Matrix.star_eq_conjTranspose, show ∀ X : Matrix SB SB ℂ, Xᴴ.map star = Xᵀ from
    fun X => thetaOp_conjTranspose_eq_transpose X, kron_transpose, Wm, kron_conjTranspose, kron_mul, kron_mul,
    Matrix.transpose_one, Matrix.mul_one, Zm_unit, travel_cpt_block]

theorem Ypauli (n : Read.Vec) : Ym * (ReadEdges.pauli n)ᵀ * Ymᴴ = -ReadEdges.pauli n := by
  ext i j; simp only [Matrix.mul_apply, Fin.sum_univ_two, Matrix.transpose_apply, Matrix.conjTranspose_apply]; fin_cases i <;> fin_cases j <;> simp [Ym, ReadEdges.pauli]

theorem Zsx : Zm * sigmaXᵀ * Zmᴴ = -sigmaX := by
  ext i j; simp only [Matrix.mul_apply, Fin.sum_univ_two, Matrix.transpose_apply, Matrix.conjTranspose_apply]; fin_cases i <;> fin_cases j <;> simp [Zm, sigmaX]

/-- **`hU` for every read axis and width**, colour's axis included. -/
theorem cpt_read (n : Read.Vec) (hn : Read.dot n n = 1) (θ : ℝ) : cpt (readOp n hn θ)⁻¹ = readOp n hn θ := by
  funext k
  apply Subtype.ext
  rw [cpt_val]
  show Wm * (star (readUnitary n θ)).map star * Wmᴴ = readUnitary n θ
  have hW : Wm * Wmᴴ = 1 := by
    rw [Wm, kron_conjTranspose, kron_mul, Ym_unit, Zm_unit, kron_one_one]
  have hG : Wm * (gen n)ᵀ * Wmᴴ = gen n := by
    rw [gen, kron_transpose, Wm, kron_conjTranspose, kron_mul, kron_mul, Ypauli, Zsx]
    ext ⟨i, a⟩ ⟨j, b⟩; simp [kron]
  rw [Matrix.star_eq_conjTranspose, show ∀ X : Matrix SB SB ℂ, Xᴴ.map star = Xᵀ from
    fun X => thetaOp_conjTranspose_eq_transpose X]
  unfold readUnitary
  rw [Matrix.transpose_sub, Matrix.transpose_smul, Matrix.transpose_smul, Matrix.transpose_one, Matrix.mul_sub,
    Matrix.sub_mul, Matrix.mul_smul, Matrix.mul_smul, Matrix.smul_mul, Matrix.smul_mul, Matrix.mul_one, hW, hG]

/-- **Antimatter's frame from the walk's own CPT, at every wave number, for the read on colour's axis.** -/
theorem antiparticle_frame_walk (θ : ℝ) :
    cpt (readOp ClosedGroup.colour ClosedGroup.colour_unit θ * travelOp)⁻¹
      = travelOp * readOp ClosedGroup.colour ClosedGroup.colour_unit θ :=
  Locks.antiparticle_frame cpt travelOp (readOp ClosedGroup.colour ClosedGroup.colour_unit θ) cpt_travel
    (cpt_read _ _ θ)

end CIRISHolon.WalkCPT
