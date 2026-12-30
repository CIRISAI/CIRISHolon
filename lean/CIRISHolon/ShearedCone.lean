/-
CIRISHolon.ShearedCone: the cones of the inner-offset family at the points of `π ℤ³`
(original paper 1, Proposition `p:cone`, ledger row P1e).

The half-trace `F_d` and the squared group speed `speedSq = |∇F_d|² / (1 - F_d²)` are `OffsetRigidity`'s, momenta per
cell. The paper's directions 1, 2, 3 are indices 0, 1, 2 here. At the point `π m`, with
`κ = (-1)^(m 1) sin (2 π d (m 1))` and `M = 1 + κ (E₀₂ + E₂₀)`:

PROVED, for every real `d` and every `m : Fin 3 → ℤ`:

  * `cone_limit`           along `k = π m + t q` with `qᵀ M q > 0`, `|v|² → qᵀ M² q / qᵀ M q` as `t → 0`, `t ≠ 0`.
  * `cone_nondegenerate`   along that line `F_d² < 1` for all small `t ≠ 0`, so the quotient is the squared speed.
  * `coneM_eigen`          `M` has eigenvalues `1 + κ`, `1`, `1 - κ`, on `(1, 0, 1)`, `(0, 1, 0)`, `(1, 0, -1)`.
  * `abs_kappa_le_one`, `coneM_nonneg`  `|κ| ≤ 1` and `qᵀ M q ≥ 0`.
  * `cone_bound`           the limit is at most `1 + |κ|`.
  * `cone_bound_attained`  at `q = (1, 0, sgn κ)` it is `1 + |κ|` (and `qᵀ M q > 0` there).
  * `speedSq_sup_ge`       so the squared speed comes above every number below `1 + |sin (2 π d n)|`, for every
                           integer `n`: the lower bound on the supremum.

The proof writes `sin (t x) = t x sinc (t x)`; then `t²` cancels exactly and both halves of the quotient are
continuous at `t = 0`.
-/
import CIRISHolon.OffsetRigidity
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Sinc
import Mathlib.LinearAlgebra.Matrix.Notation
import Mathlib.Basic.Sign.Basic

namespace CIRISHolon.ShearedCone

open CIRISHolon.OffsetRigidity Real Matrix

noncomputable section

/-- The shear at the point `π m`: `κ = (-1)^(m 1) sin (2 π d (m 1))`. -/
def kappa (d : ℝ) (m : Fin 3 → ℤ) : ℝ := (-1) ^ (m 1) * sin (2 * π * d * (m 1))

/-- `M = 1 + κ (E₀₂ + E₂₀)`. -/
def coneM (κ : ℝ) : Matrix (Fin 3) (Fin 3) ℝ := 1 + κ • (Matrix.single 0 2 1 + Matrix.single 2 0 1)

theorem coneM_eq (κ : ℝ) : coneM κ = !![1, 0, κ; 0, 1, 0; κ, 0, 1] := by
  ext i j; fin_cases i <;> fin_cases j <;> simp [coneM, Matrix.single]

/-- `qᵀ M q`. -/
def qMq (κ : ℝ) (q : Fin 3 → ℝ) : ℝ := q ⬝ᵥ (coneM κ *ᵥ q)

/-- `qᵀ M² q`. -/
def qMMq (κ : ℝ) (q : Fin 3 → ℝ) : ℝ := q ⬝ᵥ ((coneM κ ^ 2) *ᵥ q)

theorem qMq_eq (κ : ℝ) (q : Fin 3 → ℝ) : qMq κ q = q 0 ^ 2 + q 1 ^ 2 + q 2 ^ 2 + 2 * κ * q 0 * q 2 := by
  simp [qMq, coneM_eq, Matrix.mulVec, dotProduct, Fin.sum_univ_three]; ring

theorem qMMq_eq (κ : ℝ) (q : Fin 3 → ℝ) :
    qMMq κ q = (q 0 + κ * q 2) ^ 2 + q 1 ^ 2 + (q 2 + κ * q 0) ^ 2 := by
  simp [qMMq, coneM_eq, sq, Matrix.mulVec, dotProduct, Fin.sum_univ_three]; ring

/-- The eigenvalues of `M`: `1 + κ`, `1` and `1 - κ`. -/
theorem coneM_eigen (κ : ℝ) :
    coneM κ *ᵥ ![1, 0, 1] = (1 + κ) • ![1, 0, 1] ∧ coneM κ *ᵥ ![0, 1, 0] = (1 : ℝ) • ![0, 1, 0] ∧
    coneM κ *ᵥ ![1, 0, -1] = (1 - κ) • ![1, 0, -1] := by
  refine ⟨?_, ?_, ?_⟩ <;> ext i <;> fin_cases i <;>
    simp [coneM_eq, Matrix.mulVec, dotProduct, Fin.sum_univ_three] <;> ring

theorem neg_one_zpow_sq (n : ℤ) : ((-1 : ℝ) ^ n) ^ 2 = 1 := by
  rw [← zpow_natCast, ← zpow_mul, mul_comm, zpow_mul]; norm_num

theorem abs_neg_one_zpow' (n : ℤ) : |(-1 : ℝ) ^ n| = 1 := by
  rw [← sq_eq_sq₀ (abs_nonneg _) zero_le_one, sq_abs, neg_one_zpow_sq, one_pow]

theorem abs_kappa (d : ℝ) (m : Fin 3 → ℤ) : |kappa d m| = |sin (2 * π * d * (m 1))| := by
  rw [kappa, abs_mul, abs_neg_one_zpow', one_mul]

theorem abs_kappa_le_one (d : ℝ) (m : Fin 3 → ℤ) : |kappa d m| ≤ 1 := by
  rw [abs_kappa]; exact abs_sin_le_one _

/-- `M` is positive semidefinite, as `|κ| ≤ 1`. -/
theorem coneM_nonneg (κ : ℝ) (hκ : |κ| ≤ 1) (q : Fin 3 → ℝ) : 0 ≤ qMq κ q := by
  rw [qMq_eq]
  obtain ⟨h1, h2⟩ := abs_le.mp hκ
  nlinarith [mul_nonneg (show 0 ≤ 1 + κ by linarith) (sq_nonneg (q 0 + q 2)),
    mul_nonneg (show 0 ≤ 1 - κ by linarith) (sq_nonneg (q 0 - q 2)), sq_nonneg (q 1)]

/-! ## The quotient near `π m` -/

/-- `sin (t x) / t`, filled in at `t = 0`. -/
def u (x t : ℝ) : ℝ := x * sinc (t * x)

theorem sin_eq_mul_u (x t : ℝ) : sin (t * x) = t * u x t := by
  unfold u
  by_cases h : t * x = 0
  · rw [h, sin_zero, sinc_zero]; linarith
  · rw [sinc_of_ne_zero h, ← mul_assoc, mul_div_assoc', mul_div_cancel_left₀ _ h]

theorem continuous_u (x : ℝ) : Continuous (u x) := by
  unfold u; exact continuous_const.mul (continuous_sinc.comp (continuous_id.mul continuous_const))

theorem u_zero (x : ℝ) : u x 0 = x := by simp [u]

/-- `(-1)^(m 1) sin (2 d k₁)` along the line. -/
def sh (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) (t : ℝ) : ℝ := (-1) ^ (m 1) * sin (2 * d * (π * m 1 + t * q 1))

/-- `|∇F|² / t²` along the line. -/
def num (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) (t : ℝ) : ℝ :=
  (u (q 0) t * cos (t * q 1) * cos (t * q 2) + sh d m q t * cos (t * q 0) * u (q 2) t) ^ 2
  + (cos (t * q 0) * u (q 1) t * cos (t * q 2)
      + 2 * d * (-1) ^ (m 1) * t * u (q 0) t * u (q 2) t * cos (2 * d * (π * m 1 + t * q 1))) ^ 2
  + (cos (t * q 0) * cos (t * q 1) * u (q 2) t + sh d m q t * u (q 0) t * cos (t * q 2)) ^ 2

/-- `(1 - F²) / t²` along the line. -/
def den (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) (t : ℝ) : ℝ :=
  u (q 0) t ^ 2 + u (q 1) t ^ 2 + u (q 2) t ^ 2
  - t ^ 2 * (u (q 0) t ^ 2 * u (q 1) t ^ 2 + u (q 0) t ^ 2 * u (q 2) t ^ 2 + u (q 1) t ^ 2 * u (q 2) t ^ 2)
  + t ^ 4 * (u (q 0) t ^ 2 * u (q 1) t ^ 2 * u (q 2) t ^ 2)
  + 2 * (cos (t * q 0) * cos (t * q 1) * cos (t * q 2)) * sh d m q t * u (q 0) t * u (q 2) t
  - t ^ 2 * (sh d m q t ^ 2 * u (q 0) t ^ 2 * u (q 2) t ^ 2)

theorem continuous_sh (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) : Continuous (sh d m q) := by
  unfold sh; fun_prop

theorem continuous_num (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) : Continuous (num d m q) := by
  have h0 := continuous_u (q 0); have h1 := continuous_u (q 1); have h2 := continuous_u (q 2)
  have h3 := continuous_sh d m q
  unfold num; fun_prop

theorem continuous_den (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) : Continuous (den d m q) := by
  have h0 := continuous_u (q 0); have h1 := continuous_u (q 1); have h2 := continuous_u (q 2)
  have h3 := continuous_sh d m q
  unfold den; fun_prop

theorem sh_zero (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) : sh d m q 0 = kappa d m := by
  simp only [sh, kappa, zero_mul, add_zero]; congr 2; ring

theorem num_zero (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) : num d m q 0 = qMMq (kappa d m) q := by
  rw [qMMq_eq]; simp only [num, u_zero, sh_zero, zero_mul, cos_zero]; ring

theorem den_zero (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) : den d m q 0 = qMq (kappa d m) q := by
  rw [qMq_eq]; simp only [den, u_zero, sh_zero, zero_mul, cos_zero]; ring

theorem cos_shift (n : ℤ) (x : ℝ) : cos (π * n + x) = (-1) ^ n * cos x := by
  rw [← cos_add_int_mul_pi]; congr 1; ring

theorem sin_shift (n : ℤ) (x : ℝ) : sin (π * n + x) = (-1) ^ n * sin x := by
  rw [← sin_add_int_mul_pi]; congr 1; ring

/-- `1 - F² = t² den`. -/
theorem one_sub_F_sq (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) (t : ℝ) :
    1 - F d (π * m 0 + t * q 0) (π * m 1 + t * q 1) (π * m 2 + t * q 2) ^ 2 = t ^ 2 * den d m q t := by
  have e0 := neg_one_zpow_sq (m 0); have e1 := neg_one_zpow_sq (m 1); have e2 := neg_one_zpow_sq (m 2)
  have c0 := cos_sq' (t * q 0); have c1 := cos_sq' (t * q 1); have c2 := cos_sq' (t * q 2)
  simp only [F, den, sh, cos_shift, sin_shift]
  rw [sin_eq_mul_u] at c0 c1 c2
  generalize sin (2 * d * (π * m 1 + t * q 1)) = S
  simp only [sin_eq_mul_u]
  generalize ((-1 : ℝ) ^ m 0) = a at *; generalize ((-1 : ℝ) ^ m 1) = b at *; generalize ((-1 : ℝ) ^ m 2) = c at *
  generalize cos (t * q 0) = x at *; generalize cos (t * q 1) = y at *; generalize cos (t * q 2) = z at *
  generalize u (q 0) t = p at *; generalize u (q 1) t = r at *; generalize u (q 2) t = s at *
  have k : (a * x * (b * y) * (c * z) - a * (t * p) * (c * (t * s)) * S) ^ 2
      = x ^ 2 * y ^ 2 * z ^ 2 - 2 * (x * y * z) * (b * S) * (t * p) * (t * s)
        + (b * S) ^ 2 * (t * p) ^ 2 * (t * s) ^ 2 := by
    have ha : a ^ 2 * c ^ 2 = 1 := by rw [e0, e2, one_mul]
    have : (a * x * (b * y) * (c * z) - a * (t * p) * (c * (t * s)) * S) ^ 2
        = a ^ 2 * c ^ 2 * (b ^ 2 * (x ^ 2 * y ^ 2 * z ^ 2) - 2 * (x * y * z) * (b * S) * (t * p) * (t * s)
          + S ^ 2 * (t * p) ^ 2 * (t * s) ^ 2) := by ring
    rw [this, ha, mul_pow b S, e1]; ring
  rw [k, c0, c1, c2]; ring

/-- `|∇F|² = t² num`. -/
theorem grad_sq (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) (t : ℝ) :
    dF0 d (π * m 0 + t * q 0) (π * m 1 + t * q 1) (π * m 2 + t * q 2) ^ 2
      + dF1 d (π * m 0 + t * q 0) (π * m 1 + t * q 1) (π * m 2 + t * q 2) ^ 2
      + dF2 d (π * m 0 + t * q 0) (π * m 1 + t * q 1) (π * m 2 + t * q 2) ^ 2 = t ^ 2 * num d m q t := by
  have e0 := neg_one_zpow_sq (m 0); have e1 := neg_one_zpow_sq (m 1); have e2 := neg_one_zpow_sq (m 2)
  simp only [dF0, dF1, dF2, num, sh, cos_shift, sin_shift]
  generalize sin (2 * d * (π * m 1 + t * q 1)) = S
  simp only [sin_eq_mul_u]
  generalize cos (2 * d * (π * m 1 + t * q 1)) = C
  generalize ((-1 : ℝ) ^ m 0) = a at *; generalize ((-1 : ℝ) ^ m 1) = b at *; generalize ((-1 : ℝ) ^ m 2) = c at *
  generalize cos (t * q 0) = x at *; generalize cos (t * q 1) = y at *; generalize cos (t * q 2) = z at *
  generalize u (q 0) t = p at *; generalize u (q 1) t = r at *; generalize u (q 2) t = s at *
  have ha : a ^ 2 * c ^ 2 = 1 := by rw [e0, e2, one_mul]
  have g : ∀ X Y : ℝ, (-(a * b * c * X) - a * c * Y) ^ 2 = (X + b * Y) ^ 2 := by
    intro X Y
    linear_combination (b * X + Y) ^ 2 * ha + (X ^ 2 - Y ^ 2) * e1
  have g0 := g (t * (p * y * z)) (t * (x * s * S))
  have g1 := g (t * (x * r * z)) (t * (2 * d * t * p * s * C))
  have g2 := g (t * (x * y * s)) (t * (p * z * S))
  linear_combination g0 + g1 + g2

/-- **The cone at `π m`**: along `k = π m + t q` with `qᵀ M q > 0` the squared speed tends to `qᵀ M² q / qᵀ M q`. -/
theorem cone_limit (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) (hq : 0 < qMq (kappa d m) q) :
    Filter.Tendsto (fun t => speedSq d (π * m 0 + t * q 0) (π * m 1 + t * q 1) (π * m 2 + t * q 2))
      (nhdsWithin 0 {0}ᶜ) (nhds (qMMq (kappa d m) q / qMq (kappa d m) q)) := by
  have h : Filter.Tendsto (fun t => num d m q t / den d m q t) (nhds 0)
      (nhds (qMMq (kappa d m) q / qMq (kappa d m) q)) := by
    rw [← num_zero, ← den_zero]
    exact (continuous_num d m q).continuousAt.div (continuous_den d m q).continuousAt (by rw [den_zero]; exact hq.ne')
  refine (h.mono_left nhdsWithin_le_nhds).congr' ?_
  filter_upwards [self_mem_nhdsWithin] with t ht
  have ht2 : t ^ 2 ≠ 0 := pow_ne_zero 2 ht
  rw [speedSq, grad_sq, one_sub_F_sq, mul_div_mul_left _ _ ht2]

/-- Along that line the half-trace is not `±1` for small `t ≠ 0`, so the quotient is the squared speed. -/
theorem cone_nondegenerate (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) (hq : 0 < qMq (kappa d m) q) :
    ∀ᶠ t in nhdsWithin 0 {0}ᶜ, F d (π * m 0 + t * q 0) (π * m 1 + t * q 1) (π * m 2 + t * q 2) ^ 2 < 1 := by
  have h : ∀ᶠ t in nhds (0 : ℝ), 0 < den d m q t :=
    (continuous_den d m q).continuousAt.eventually (lt_mem_nhds (by rw [den_zero]; exact hq))
  filter_upwards [self_mem_nhdsWithin, h.filter_mono nhdsWithin_le_nhds] with t ht hd
  have ht2 : 0 < t ^ 2 := by have : t ≠ 0 := ht; positivity
  have := one_sub_F_sq d m q t
  have := mul_pos ht2 hd
  linarith

/-- **The limit is at most `1 + |κ|`.** -/
theorem cone_bound (d : ℝ) (m : Fin 3 → ℤ) (q : Fin 3 → ℝ) (hq : 0 < qMq (kappa d m) q) :
    qMMq (kappa d m) q / qMq (kappa d m) q ≤ 1 + |kappa d m| := by
  have hκ := abs_kappa_le_one d m
  rw [div_le_iff₀ hq, qMMq_eq, qMq_eq]
  generalize kappa d m = κ at *
  have key : ∀ A B C : ℝ, 0 ≤ κ → κ ≤ 1 →
      (A + κ * C) ^ 2 + B ^ 2 + (C + κ * A) ^ 2 ≤ (1 + κ) * (A ^ 2 + B ^ 2 + C ^ 2 + 2 * κ * A * C) := by
    intro A B C h0 h1
    nlinarith [mul_nonneg h0 (sq_nonneg B), mul_nonneg (mul_nonneg h0 (sub_nonneg.mpr h1)) (sq_nonneg (A - C))]
  have key' : ∀ A B C : ℝ, κ ≤ 0 → -1 ≤ κ →
      (A + κ * C) ^ 2 + B ^ 2 + (C + κ * A) ^ 2 ≤ (1 - κ) * (A ^ 2 + B ^ 2 + C ^ 2 + 2 * κ * A * C) := by
    intro A B C h0 h1
    nlinarith [mul_nonneg (neg_nonneg.mpr h0) (sq_nonneg B),
      mul_nonneg (mul_nonneg (neg_nonneg.mpr h0) (show 0 ≤ 1 + κ by linarith)) (sq_nonneg (A + C))]
  rcases abs_cases κ with ⟨h, h0⟩ | ⟨h, h0⟩
  · rw [h] at hκ ⊢; exact key _ _ _ h0 hκ
  · rw [h] at hκ ⊢; exact key' _ _ _ h0.le (by linarith)

/-- **The bound is attained** in the direction `(1, 0, sgn κ)`. -/
theorem cone_bound_attained (d : ℝ) (m : Fin 3 → ℤ) :
    0 < qMq (kappa d m) ![1, 0, (SignType.sign (kappa d m) : ℝ)] ∧
    qMMq (kappa d m) ![1, 0, (SignType.sign (kappa d m) : ℝ)]
      / qMq (kappa d m) ![1, 0, (SignType.sign (kappa d m) : ℝ)] = 1 + |kappa d m| := by
  generalize kappa d m = κ
  rw [qMMq_eq, qMq_eq]
  rcases lt_trichotomy κ 0 with h | h | h
  · have hp : 0 < 2 - 2 * κ := by linarith
    simp only [sign_neg h, abs_of_neg h]
    simp
    refine ⟨by linarith, ?_⟩
    rw [div_eq_iff (by linarith)]; ring
  · subst h; simp
  · simp only [sign_pos h, abs_of_pos h]
    simp
    refine ⟨by linarith, ?_⟩
    rw [div_eq_iff (by linarith)]; ring

/-- **The lower bound on the largest speed**: for every integer `n` the squared speed comes above every number below
    `1 + |sin (2 π d n)|`, at momenta where the half-trace is not `±1`. -/
theorem speedSq_sup_ge (d : ℝ) (n : ℤ) (c : ℝ) (hc : c < 1 + |sin (2 * π * d * n)|) :
    ∃ k0 k1 k2 : ℝ, F d k0 k1 k2 ^ 2 < 1 ∧ c < speedSq d k0 k1 k2 := by
  obtain ⟨hq, he⟩ := cone_bound_attained d ![0, n, 0]
  have hlim := cone_limit d ![0, n, 0] _ hq
  rw [he, abs_kappa] at hlim
  have h1 := hlim.eventually (lt_mem_nhds (show c < _ from hc))
  obtain ⟨t, h, h'⟩ := ((cone_nondegenerate d ![0, n, 0] _ hq).and h1).exists
  exact ⟨_, _, _, h, h'⟩

end

end CIRISHolon.ShearedCone
