/-
CIRISHolon.ReadEdges: two edges of the read's class, stated on their carriers.

`CIRISHolon.Read` proves what holds for every member of the class (twenty-two
theorems, cited by count). This file holds two statements the papers make about
where a member sits, kept apart so that count stands.

PROVED.

  * `read_rot_fixed_iff`  A read about a unit axis `n` that is not along `z`,
                          taken after a turn by `θ` about `z`, gives back `n`
                          exactly when `θ` is a whole number of turns (paper 8,
                          Thm (a) and (c)): a mode is left alone by the read
                          exactly when its turn closes. It holds for every keep.
  * `read_rot_shrinks`    Otherwise, for `e² < 1`, the read shrinks it below
                          length one (paper 8, Thm (a), second half).
  * `left_alone_iff_origin`
                          With the beat's turn `δ Φ(k)` and `30 δ < 2π`, the read
                          leaves its axis alone exactly at the origin of the zone.
  * `conj_pauli_iff`      The axis's matrix `n · σ` is fixed by complex
                          conjugation exactly when `n_y = 0` (paper 0, the
                          hypothesis of `Locks.antiparticle_frame`): the
                          antimatter order needs the axis in the real plane of
                          the Bloch ball.
  * `read_kraus`          The read with keep `2p - 1` is the channel with Kraus
                          operators `√p · 1` and `√(1-p) · (n · σ)` on the state:
                          a mixture of doing nothing and a reversible half-turn.
  * `kraus_bloch`         The same with Kraus weights `cos θ` and `sin θ`: keep
                          `cos 2θ`.
-/
import CIRISHolon.Read
import CIRISHolon.StraightLine
import Mathlib.Data.Complex.Basic
import Mathlib.LinearAlgebra.Matrix.Notation

namespace CIRISHolon.ReadEdges

open CIRISHolon.Read

/-! ## A mode is left alone exactly when its turn closes -/

/-- The turn by `θ` about the third axis. -/
noncomputable def rotZ (θ : ℝ) (v : Vec) : Vec
  | ⟨0, _⟩ => Real.cos θ * v 0 - Real.sin θ * v 1
  | ⟨1, _⟩ => Real.sin θ * v 0 + Real.cos θ * v 1
  | ⟨2, _⟩ => v 2

theorem rotZ_zero (θ : ℝ) (v : Vec) : rotZ θ v 0 = Real.cos θ * v 0 - Real.sin θ * v 1 := rfl
theorem rotZ_one (θ : ℝ) (v : Vec) : rotZ θ v 1 = Real.sin θ * v 0 + Real.cos θ * v 1 := rfl
theorem rotZ_two (θ : ℝ) (v : Vec) : rotZ θ v 2 = v 2 := rfl

/-- **The read gives back its axis after a turn exactly when the turn closes.** For a
    unit axis `n` not along the third axis and every keep `e`, the read of the turned
    axis is the axis exactly when `θ` is a whole number of turns. -/
theorem read_rot_fixed_iff (n : Vec) (hn : dot n n = 1) (h2 : n 2 ^ 2 < 1) (e θ : ℝ) :
    read n e (rotZ θ n) = n ↔ ∃ m : ℤ, (m : ℝ) * (2 * Real.pi) = θ := by
  rw [← Real.cos_eq_one_iff]
  constructor
  · intro h
    have hd := dot_read n hn e (rotZ θ n)
    rw [h, hn] at hd
    have hn' := hn
    simp only [dot, rotZ_zero, rotZ_one, rotZ_two] at hd hn'
    have hpos : n 0 * n 0 + n 1 * n 1 ≠ 0 := by nlinarith
    have hz : (Real.cos θ - 1) * (n 0 * n 0 + n 1 * n 1) = 0 := by
      linear_combination -hd - hn'
    have := (mul_eq_zero.mp hz).resolve_right hpos
    linarith
  · intro hc
    have hs2 : Real.sin θ ^ 2 = 0 := by nlinarith [Real.sin_sq_add_cos_sq θ]
    have hs : Real.sin θ = 0 := by simpa using hs2
    have hv : rotZ θ n = n := by
      funext i
      fin_cases i <;> simp [rotZ_zero, rotZ_one, rotZ_two, hc, hs]
    rw [hv]
    exact read_axis n hn e

/-- The length of a read vector: for unit `n` and unit `u`,
    `|read n e u|² = e² + (1 - e²) (n · u)²`. -/
theorem read_norm_sq (n u : Vec) (hn : dot n n = 1) (hu : dot u u = 1) (e : ℝ) :
    dot (read n e u) (read n e u) = e ^ 2 + (1 - e ^ 2) * dot n u ^ 2 := by
  simp only [dot, Read.read] at hn hu ⊢
  linear_combination e ^ 2 * hu
    + (1 - e) ^ 2 * (n 0 * u 0 + n 1 * u 1 + n 2 * u 2) ^ 2 * hn

/-- **Otherwise the read shrinks it** (paper 8, Thm (a), second half). For a unit
    axis inclined to the third axis and a keep with `e² < 1`, the read of the turned
    axis is shorter than one whenever the turn does not close. -/
theorem read_rot_shrinks (n : Vec) (hn : dot n n = 1) (h2 : 0 < n 2 ^ 2)
    (h2' : n 2 ^ 2 < 1) (e θ : ℝ) (he : e ^ 2 < 1) (hθ : Real.cos θ ≠ 1) :
    dot (read n e (rotZ θ n)) (read n e (rotZ θ n)) < 1 := by
  have hn' := hn
  simp only [dot] at hn'
  have hsc := Real.sin_sq_add_cos_sq θ
  have hu : dot (rotZ θ n) (rotZ θ n) = 1 := by
    simp only [dot, rotZ_zero, rotZ_one, rotZ_two]
    linear_combination (n 0 * n 0 + n 1 * n 1) * hsc + hn'
  rw [read_norm_sq n (rotZ θ n) hn hu e]
  have hnu : dot n (rotZ θ n) = n 2 ^ 2 + Real.cos θ * (1 - n 2 ^ 2) := by
    simp only [dot, rotZ_zero, rotZ_one, rotZ_two]
    linear_combination Real.cos θ * hn'
  rw [hnu]
  have hc1 : Real.cos θ < 1 := lt_of_le_of_ne (Real.cos_le_one θ) hθ
  have hc2 : -1 ≤ Real.cos θ := Real.neg_one_le_cos θ
  have hx1 : n 2 ^ 2 + Real.cos θ * (1 - n 2 ^ 2) < 1 := by
    nlinarith [mul_pos (sub_pos.mpr hc1) (sub_pos.mpr h2')]
  have hx2 : -1 < n 2 ^ 2 + Real.cos θ * (1 - n 2 ^ 2) := by
    nlinarith [mul_nonneg (by linarith : (0 : ℝ) ≤ Real.cos θ + 1) (le_of_lt (sub_pos.mpr h2'))]
  have hx : (n 2 ^ 2 + Real.cos θ * (1 - n 2 ^ 2)) ^ 2 < 1 := by
    nlinarith [mul_pos (sub_pos.mpr hx1) (by linarith : (0 : ℝ) < n 2 ^ 2 + Real.cos θ * (1 - n 2 ^ 2) + 1)]
  nlinarith [mul_pos (sub_pos.mpr he) (sub_pos.mpr hx)]

/-- **The read leaves exactly one momentum alone, the origin** (paper 8, Thm (a) and
    (b) together). With the beat's turn `δ Φ(k)` and `δ` small enough that
    `30 δ < 2π` (so `δ Φ < 2π` everywhere, `Phi_le_thirty`), the read about an
    inclined axis gives back its axis exactly at the momenta where every cosine is
    one: the origin of the zone. -/
theorem left_alone_iff_origin (n : Vec) (hn : dot n n = 1) (h2 : n 2 ^ 2 < 1) (e δ : ℝ)
    (hδ : 0 < δ) (hδ' : δ * 30 < 2 * Real.pi) (k : StraightLine.Axis → ℝ) :
    read n e (rotZ (δ * StraightLine.Phi k) n) = n ↔ ∀ a, Real.cos (k a) = 1 := by
  rw [read_rot_fixed_iff n hn h2, ← StraightLine.Phi_eq_zero_iff]
  have h0 := StraightLine.Phi_nonneg k
  have h30 := StraightLine.Phi_le_thirty k
  have hpi := Real.pi_pos
  have hmul := mul_le_mul_of_nonneg_left h30 hδ.le
  have hlt : δ * StraightLine.Phi k < 2 * Real.pi := by linarith
  have hge : 0 ≤ δ * StraightLine.Phi k := mul_nonneg hδ.le h0
  constructor
  · rintro ⟨m, hm⟩
    have hm1 : (m : ℝ) < 1 := by
      by_contra hc
      push_neg at hc
      nlinarith
    have hm0 : (0 : ℝ) ≤ m := by
      by_contra hc
      push_neg at hc
      nlinarith
    have hmz : m = 0 := by
      have a : m < 1 := by exact_mod_cast hm1
      have b : 0 ≤ m := by exact_mod_cast hm0
      omega
    have hz : δ * StraightLine.Phi k = 0 := by rw [← hm, hmz]; simp
    exact (mul_eq_zero.mp hz).resolve_left hδ.ne'
  · intro hP
    exact ⟨0, by rw [hP]; simp⟩

/-! ## The antimatter order needs the axis in the real plane -/

/-- The axis's matrix `n · σ = n_x σ_x + n_y σ_y + n_z σ_z`. -/
noncomputable def pauli (n : Vec) : Matrix (Fin 2) (Fin 2) ℂ :=
  Matrix.of fun i j =>
    if i = 0 then (if j = 0 then (n 2 : ℂ) else (n 0 : ℂ) - (n 1 : ℂ) * Complex.I)
    else (if j = 0 then (n 0 : ℂ) + (n 1 : ℂ) * Complex.I else -(n 2 : ℂ))

/-- **Conjugation fixes the axis's matrix exactly when `n_y = 0`.** -/
theorem conj_pauli_iff (n : Vec) : (pauli n).map star = pauli n ↔ n 1 = 0 := by
  constructor
  · intro h
    have h01 := congrArg Complex.im (congrFun (congrFun h 0) 1)
    simp [pauli] at h01
    first | exact h01 | linarith
  · intro h
    ext i j
    fin_cases i <;> fin_cases j <;>
      first | simp [pauli, h] | (apply Complex.ext <;> simp [pauli, h])

/-! ## The read is a mixture of two reversible steps on the state -/

/-- The state with Bloch vector `v`, doubled: `1 + v · σ`. -/
noncomputable def bloch2 (v : Vec) : Matrix (Fin 2) (Fin 2) ℂ := 1 + pauli v

/-- **The Kraus form of the read** (paper 0, after Thm 1 (g)). Doing nothing with
    weight `p` and conjugating by the axis's matrix `n · σ` with weight `1 - p` sends
    the state of Bloch vector `v` to the state of Bloch vector `read n (2p - 1) v`:
    the read with keep `c² - s²` is the channel with Kraus operators `c · 1` and
    `s · (n · σ)`, `c² = p`, `s² = 1 - p`. -/
theorem read_kraus (n v : Vec) (hn : dot n n = 1) (p : ℝ) :
    (p : ℂ) • bloch2 v + ((1 - p : ℝ) : ℂ) • (pauli n * bloch2 v * pauli n)
      = bloch2 (read n (2 * p - 1) v) := by
  simp only [dot] at hn
  ext i j
  fin_cases i <;> fin_cases j
  · apply Complex.ext
    · simp [bloch2, pauli, Read.read, dot, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
        first | linear_combination ((1 - p) * (1 - v 2)) * hn | linear_combination (-((1 - p) * (1 - v 2))) * hn | ring
    · simp [bloch2, pauli, Read.read, dot, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
        first | exact Or.inr (by ring1) | ring1 | simp
  · apply Complex.ext
    · simp [bloch2, pauli, Read.read, dot, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
        first | linear_combination ((1 - p) * (-v 0)) * hn | linear_combination (-((1 - p) * (-v 0))) * hn | ring
    · simp [bloch2, pauli, Read.read, dot, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
        first | linear_combination ((1 - p) * v 1) * hn | linear_combination (-((1 - p) * v 1)) * hn | ring
  · apply Complex.ext
    · simp [bloch2, pauli, Read.read, dot, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
        first | linear_combination ((1 - p) * (-v 0)) * hn | linear_combination (-((1 - p) * (-v 0))) * hn | ring
    · simp [bloch2, pauli, Read.read, dot, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
        first | linear_combination ((1 - p) * (-v 1)) * hn | linear_combination (-((1 - p) * (-v 1))) * hn | ring
  · apply Complex.ext
    · simp [bloch2, pauli, Read.read, dot, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
        first | linear_combination ((1 - p) * (1 + v 2)) * hn | linear_combination (-((1 - p) * (1 + v 2))) * hn | ring
    · simp [bloch2, pauli, Read.read, dot, Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply] <;>
        first | exact Or.inr (by ring1) | ring1 | simp

/-- **The two Kraus weights as a turn** (paper 0, the qubit form): with Kraus
    operators `cos θ · 1` and `sin θ · (n · σ)`, the state's Bloch vector is read
    about `n` with keep `cos 2θ`. -/
theorem kraus_bloch (n v : Vec) (hn : dot n n = 1) (θ : ℝ) :
    ((Real.cos θ ^ 2 : ℝ) : ℂ) • bloch2 v
        + ((Real.sin θ ^ 2 : ℝ) : ℂ) • (pauli n * bloch2 v * pauli n)
      = bloch2 (read n (Real.cos (2 * θ)) v) := by
  rw [Real.sin_sq, Real.cos_two_mul]
  exact read_kraus n v hn (Real.cos θ ^ 2)

end CIRISHolon.ReadEdges
