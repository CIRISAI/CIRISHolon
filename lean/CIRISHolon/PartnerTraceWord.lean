import Mathlib

/-!
# The partner under the read: the spin trace commutes with the read (campaigns 88 and 136)

The carrier with mass (`CompoundKeep.lean`, HAND-7's carrier): `W = E · diag(U, U†) · E`, with the read's mix
`E = e ⊗ 1_spin`, `e = c - i s τ_x` acting on the word-and-mirror index alone (`c = cos(K_b / 2)`,
`s = sin(K_b / 2)`), and the walk's beat `U = a - i (b · σ)` in SU(2) (`a = cos ω`). The mirror is `U†`
(`walkU_adj`).

The walk's partner of a word is its spin-traced field (`LORENTZ2_STAKE.md`, section 1): its frame is
`K_W = (T + T†) / 2`, `T = tr_spin W`. The word's half-gap is read from `H = (W + W†) / 2`, whose
eigenvalues are the cosines of `W`'s eigenphases.

Theorems:
* `walkU_adj`, `walkU_trace`  The mirror's frame is `U†`, and `tr U = 2 a`.
* `partner_frame`             `K_W = 2 a (c² - s²) · 1`: the read's mix commutes with the spin trace.
* `word_frame`                `H = a (c² - s²) · 1`.
* `partner_eq_word`           `K_W` is twice the word's `H`, every mode, every strength.
* `partner_frame_cos`         With `c = cos(K_b/2)`, `s = sin(K_b/2)`, `a = cos ω`: `K_W = 2 cos ω cos K_b · 1`.
* `ratio_one`                 The partner's half-gap cosine `|κ| / 2` equals the word's `|h|`, so
                              `R = (1 - |κ|/2) / (1 - |h|) = 1` wherever the word is massive.

So any read that acts on the word-and-mirror index and is the identity on spin gives the partner its word's
mass, mode by mode (PARTNER-READ-1's forecast, `conformance/unify/PARTNER_TRACE.md`).
-/

namespace CIRISHolon.PartnerTraceWord

open Matrix Complex

noncomputable section

set_option maxHeartbeats 1000000

abbrev M2 := Matrix (Fin 2) (Fin 2) ℂ
abbrev M4 := Matrix (Fin 2 × Fin 2) (Fin 2 × Fin 2) ℂ

/-- The read's mix on the word-and-mirror index, `c - i s τ_x`. -/
def mixE (c s : ℝ) : M2 := !![(c : ℂ), -(s : ℂ) * I; -(s : ℂ) * I, (c : ℂ)]

/-- The walk's beat in SU(2) form, `a - i (b₁ σ₁ + b₂ σ₂ + b₃ σ₃)`. -/
def walkU (a b1 b2 b3 : ℝ) : M2 :=
  !![(a : ℂ) - (b3 : ℂ) * I, -(b2 : ℂ) - (b1 : ℂ) * I; (b2 : ℂ) - (b1 : ℂ) * I, (a : ℂ) + (b3 : ℂ) * I]

/-- `e ⊗ 1_spin` on the index `(block, spin)`. -/
def liftE (e : M2) : M4 := Matrix.of fun p q => e p.1 q.1 * (if p.2 = q.2 then 1 else 0)

/-- `diag(U, V)` on the index `(block, spin)`: block 0 the word, block 1 the mirror. -/
def blockD (U V : M2) : M4 := Matrix.of fun p q =>
  if p.1 = q.1 then (if p.1 = 0 then U p.2 q.2 else V p.2 q.2) else 0

/-- The carrier with the read in it, `W = E · diag(U, U†) · E`. -/
def carrier (c s a b1 b2 b3 : ℝ) : M4 :=
  liftE (mixE c s) * blockD (walkU a b1 b2 b3) (walkU a (-b1) (-b2) (-b3)) * liftE (mixE c s)

/-- The spin trace, a 2 by 2 matrix on the word-and-mirror index. -/
def trSpin (W : M4) : M2 := Matrix.of fun b b' => ∑ s, W (b, s) (b', s)

/-- Hermitian parts. -/
def herm2 (X : M2) : M2 := (1 / 2 : ℂ) • (X + Xᴴ)
def herm4 (X : M4) : M4 := (1 / 2 : ℂ) • (X + Xᴴ)

/-- The carrier's entry: `W_{(i,k),(j,l)} = e_{i0} e_{0j} U_{kl} + e_{i1} e_{1j} V_{kl}`. -/
theorem lift_mul_apply (e U V : M2) (i k j l : Fin 2) :
    (liftE e * blockD U V * liftE e) (i, k) (j, l) = e i 0 * e 0 j * U k l + e i 1 * e 1 j * V k l := by
  fin_cases k <;> fin_cases l <;>
    simp [Matrix.mul_apply, Fintype.sum_prod_type, Fin.sum_univ_two, liftE, blockD] <;> ring

/-- **The mirror's frame is the word's adjoint.** -/
theorem walkU_adj (a b1 b2 b3 : ℝ) : (walkU a b1 b2 b3)ᴴ = walkU a (-b1) (-b2) (-b3) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [walkU, conjTranspose_apply, Complex.ext_iff]

/-- **`tr U = 2 a`.** -/
theorem walkU_trace (a b1 b2 b3 : ℝ) : (walkU a b1 b2 b3).trace = 2 * (a : ℂ) := by
  simp [walkU, Matrix.trace, Fin.sum_univ_two]
  ring

/-- **The partner's frame: the read's mix commutes with the spin trace.** -/
theorem partner_frame (c s a b1 b2 b3 : ℝ) :
    herm2 (trSpin (carrier c s a b1 b2 b3)) = ((2 * a * (c ^ 2 - s ^ 2) : ℝ) : ℂ) • (1 : M2) := by
  ext i j
  simp only [herm2, trSpin, carrier, Matrix.smul_apply, Matrix.add_apply, conjTranspose_apply, of_apply, Fin.sum_univ_two,
    lift_mul_apply]
  fin_cases i <;> fin_cases j <;>
    simp [mixE, walkU, Complex.ext_iff, sq, Matrix.one_apply, Prod.ext_iff] <;> (try ring_nf) <;> (try simp)

/-- **The word's Hermitian part.** -/
theorem word_frame (c s a b1 b2 b3 : ℝ) :
    herm4 (carrier c s a b1 b2 b3) = ((a * (c ^ 2 - s ^ 2) : ℝ) : ℂ) • (1 : M4) := by
  ext ⟨i, k⟩ ⟨j, l⟩
  simp only [herm4, carrier, Matrix.smul_apply, Matrix.add_apply, conjTranspose_apply, lift_mul_apply]
  fin_cases i <;> fin_cases k <;> fin_cases j <;> fin_cases l <;>
    simp [mixE, walkU, Complex.ext_iff, sq, Matrix.one_apply, Prod.ext_iff] <;> (try ring_nf) <;> (try simp)

/-- **The partner's frame is twice the word's `H`, at every mode and every strength.** -/
theorem partner_eq_word (c s a b1 b2 b3 : ℝ) :
    ∃ h : ℝ, herm4 (carrier c s a b1 b2 b3) = (h : ℂ) • (1 : M4) ∧
      herm2 (trSpin (carrier c s a b1 b2 b3)) = ((2 * h : ℝ) : ℂ) • (1 : M2) :=
  ⟨a * (c ^ 2 - s ^ 2), word_frame c s a b1 b2 b3, by
    rw [partner_frame]; congr 2; ring⟩

/-- **At the read's own angle:** `K_W = 2 cos ω cos K_b · 1`. -/
theorem partner_frame_cos (Kb ω b1 b2 b3 : ℝ) :
    herm2 (trSpin (carrier (Real.cos (Kb / 2)) (Real.sin (Kb / 2)) (Real.cos ω) b1 b2 b3)) =
      ((2 * Real.cos ω * Real.cos Kb : ℝ) : ℂ) • (1 : M2) := by
  rw [partner_frame]
  congr 2
  have h1 := Real.cos_two_mul (Kb / 2)
  have h2 := Real.sin_sq_add_cos_sq (Kb / 2)
  rw [show 2 * (Kb / 2) = Kb by ring] at h1
  have h3 : Real.sin (Kb / 2) ^ 2 = 1 - Real.cos (Kb / 2) ^ 2 := by linarith
  rw [h1, h3]; ring

/-- **The ratio is one.** With the partner's eigenvalue `κ = 2 h` and the word's `h`, the half-gap
cosines agree, `|κ| / 2 = |h|`, and `R = (1 - |κ|/2) / (1 - |h|) = 1` wherever `|h| < 1`. -/
theorem ratio_one (h : ℝ) (hh : |h| < 1) : (1 - |2 * h| / 2) / (1 - |h|) = 1 := by
  have h2 : |2 * h| / 2 = |h| := by rw [abs_mul]; norm_num
  rw [h2]
  exact div_self (by linarith)

end

end CIRISHolon.PartnerTraceWord
