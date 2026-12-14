/-
CIRISHolon.PlaceMove: a move of the read's place by one class is a change of the read with `c = 0`.

The read on three copies sits on one class of sites (`OneClass`, `ThirdShare`); on the class `l` its rate is
`Locks.rate Γ l`, rank one, with heavy vector `v_l a = ω^(l a)` (`Locks.rate_class_vector`), `ω` the cube root
of unity (`Locks.omega`). A change of the read's axis from `n` to `n'` keeps of an older record the share
`c + e^m (1 - c)`, `c = (n . n')^2` (`WriteWhere.record_share`), and the ripples' size law adds the older record's
shift kept at share `c` (`RipplesJoin.old_share_variance`).

PROVED.

  1. Drift is bounded below.
  * `old_term`              The size is quadratic in the shift: a shift kept at share `c` gives `c^2` times the size.
  * `drift_excluded`        If the change has `c ≥ cos^2 d`, the older record (the record whole at frame `9`,
                            `RipplesWrite`) adds at least `cos^4 d` times its size; with its window
                            (`RipplesWrite.size_at_nine_window`, `y` in `[64.02, 64.05]`) and a total size at most a
                            bound `B`, `cos^4 d ≤ B / 5.7e-5`, and for `0 ≤ d ≤ pi/2`:
                            `d ≥ arccos ((B / 5.7e-5)^(1/4))`, the fourth root written `sqrt (sqrt _)`.

  2. The class vectors are orthogonal.
  * `omega_ne_one`, `omega_pow_eq_one_iff`  `ω^l = 1` exactly when `3 ∣ l`.
  * `class_sum_zero`        For `l` not `0` mod `3`, `Σ_a ω^(l a) = 0`.
  * `star_omega`            `conj ω = ω^2`.
  * `class_vectors_orthogonal`  For `l ≢ m` mod `3`, `Σ_a conj (ω^(l a)) ω^(m a) = 0`: Locks' class vectors
                            are mutually orthogonal, so the normalised overlap `c = |<v_l, v_m>|^2 / 9` is `0`.
  * `moved_read_takes_nothing`  The read at the class `m` takes nothing from the class `l`'s vector:
                            `(Locks.rate Γ m).mulVec v_l = 0` for `l ≢ m` mod `3`.

  3. The share at a place move.
  * `place_move_share`      `WriteWhere.record_share` at `c = 0`: the older record keeps `e^m`, and `0` from the
                            first read on at width zero; the new outcome's spread is the full `1/4`.
  * `real_class_axes`       On WriteWhere's real vectors: the class `0` axis (the colour axis) and the normalised
                            real part of the class `1` vector, `sqrt (2/3) (1, -1/2, -1/2)`, are unit and orthogonal;
                            so the move off class `0` is a change with `c = 0` in WriteWhere's own read.

  4. `place_move_is_c_zero` A move of the read's place by one class is a change with `c = 0`; the size is then
                            RipplesJoin's `(1 - 0)` times its coefficient over `S`, the coefficient in
                            `(133.5, 134.5)`, with no term from the older record.

The classes `1` and `2` are a conjugate pair: their vectors share one real plane, and the move between them is
`c = 0` for the Hermitian overlap (`class_vectors_orthogonal`), not for a real axis of WriteWhere's read.
-/
import Mathlib.Tactic
import Mathlib.RingTheory.RootsOfUnity.Complex
import CIRISHolon.Locks
import CIRISHolon.ThirdShare
import CIRISHolon.WriteWhere
import CIRISHolon.RipplesJoin
import CIRISHolon.ClosedGroup

namespace CIRISHolon.PlaceMove

open CIRISHolon Real

noncomputable section

/-! ## 1. Drift is bounded below -/

/-- **A shift kept at share `c` gives `c^2` times the size.** -/
theorem old_term (y q M u c : ℝ) :
    RipplesSize.size y q M (c * u) = c ^ 2 * RipplesSize.size y q M u := by
  unfold RipplesSize.size; ring

/-- **Drift excluded.** The size is the new outcome's part `A_new ≥ 0` plus the older record's, its shift kept at
    share `c` (`hsum`, RipplesJoin's law). If `c ≥ cos^2 d`, the older record's size is the record whole at frame
    `9` with `64.02 ≤ y ≤ 64.05`, and the total is at most `B`, then the older record adds at least `cos^4 d` times
    its size, `cos^4 d ≤ B / 5.7e-5`, and for `0 ≤ d ≤ pi/2`, `d ≥ arccos (sqrt (sqrt (B / 5.7e-5)))`. -/
theorem drift_excluded (y A Anew B c d : ℝ) (hy1 : 64.02 ≤ y) (hy2 : y ≤ 64.05) (hnew : 0 ≤ Anew)
    (hsum : A = Anew + RipplesSize.size y (1 / 4) 1 (c * (1 / (1152 * π))))
    (hc : Real.cos d ^ 2 ≤ c) (hB : A ≤ B) :
    Real.cos d ^ 4 * RipplesSize.size y (1 / 4) 1 (1 / (1152 * π))
        ≤ RipplesSize.size y (1 / 4) 1 (c * (1 / (1152 * π))) ∧
    Real.cos d ^ 4 ≤ B / 5.7e-5 ∧
    (0 ≤ d → d ≤ π / 2 → Real.arccos (Real.sqrt (Real.sqrt (B / 5.7e-5))) ≤ d) := by
  obtain ⟨hlo, _⟩ := RipplesWrite.size_at_nine_window y hy1 hy2
  set A9 := RipplesSize.size y (1 / 4) 1 (1 / (1152 * π)) with hA9
  have hold : RipplesSize.size y (1 / 4) 1 (c * (1 / (1152 * π))) = c ^ 2 * A9 := old_term _ _ _ _ _
  have hc0 : 0 ≤ Real.cos d ^ 2 := sq_nonneg _
  have hc4 : Real.cos d ^ 4 ≤ c ^ 2 := by
    have : (Real.cos d ^ 2) ^ 2 ≤ c ^ 2 := pow_le_pow_left₀ hc0 hc 2
    nlinarith [this]
  have hA9pos : 0 < A9 := by linarith
  have h1 : Real.cos d ^ 4 * A9 ≤ RipplesSize.size y (1 / 4) 1 (c * (1 / (1152 * π))) := by
    rw [hold]; exact mul_le_mul_of_nonneg_right hc4 hA9pos.le
  have h4 : 0 ≤ Real.cos d ^ 4 := by positivity
  have h2 : Real.cos d ^ 4 ≤ B / 5.7e-5 := by
    rw [le_div_iff₀ (by norm_num)]
    have : Real.cos d ^ 4 * 5.7e-5 ≤ Real.cos d ^ 4 * A9 := mul_le_mul_of_nonneg_left hlo.le h4
    linarith
  refine ⟨h1, h2, fun hd0 hd1 => ?_⟩
  have hq0 : 0 ≤ B / 5.7e-5 := le_trans h4 h2
  set t := Real.sqrt (Real.sqrt (B / 5.7e-5)) with ht
  have ht0 : 0 ≤ t := Real.sqrt_nonneg _
  have ht4 : t ^ 4 = B / 5.7e-5 := by
    have e1 : t ^ 2 = Real.sqrt (B / 5.7e-5) := Real.sq_sqrt (Real.sqrt_nonneg _)
    have e2 : Real.sqrt (B / 5.7e-5) ^ 2 = B / 5.7e-5 := Real.sq_sqrt hq0
    calc t ^ 4 = (t ^ 2) ^ 2 := by ring
      _ = B / 5.7e-5 := by rw [e1, e2]
  have hcos0 : 0 ≤ Real.cos d := Real.cos_nonneg_of_mem_Icc ⟨by linarith [Real.pi_pos], hd1⟩
  have hle : Real.cos d ≤ t := by
    by_contra hgt
    push_neg at hgt
    have : t ^ 4 < Real.cos d ^ 4 := pow_lt_pow_left₀ hgt ht0 (by norm_num)
    linarith
  have hmono := Real.monotone_arcsin hle
  rw [Real.arccos_eq_pi_div_two_sub_arcsin, ← Real.arccos_cos hd0 (by linarith [Real.pi_pos]),
    Real.arccos_eq_pi_div_two_sub_arcsin (Real.cos d)]
  linarith

/-! ## 2. The class vectors are orthogonal -/

theorem omega_primitive : IsPrimitiveRoot Locks.omega 3 := by
  have h := Complex.isPrimitiveRoot_exp 3 (by norm_num)
  have e : Locks.omega = Complex.exp (2 * ↑Real.pi * Complex.I / ((3 : ℕ) : ℂ)) := by
    unfold Locks.omega; push_cast; ring_nf
  rw [e]; exact h

theorem omega_pow_eq_one_iff (l : ℕ) : Locks.omega ^ l = 1 ↔ 3 ∣ l :=
  omega_primitive.pow_eq_one_iff_dvd l

theorem omega_ne_one : Locks.omega ≠ 1 := by
  intro h
  have := (omega_pow_eq_one_iff 1).mp (by rw [pow_one, h])
  omega

/-- **The class sum.** For `l` not `0` mod `3`, `Σ_a ω^(l a) = 0`. -/
theorem class_sum_zero (l : ℕ) (hl : ¬ 3 ∣ l) : ∑ a : Fin 3, Locks.omega ^ (l * a.val) = 0 := by
  rw [Fin.sum_univ_three]
  simp only [Fin.val_zero, Fin.val_one, Fin.val_two, mul_zero, pow_zero, mul_one]
  set x := Locks.omega ^ l with hx
  have hx3 : x ^ 3 = 1 := by rw [hx, ← pow_mul, mul_comm, pow_mul, Locks.omega_cube, one_pow]
  have hx1 : x ≠ 1 := fun h => hl ((omega_pow_eq_one_iff l).mp h)
  have h2 : Locks.omega ^ (l * 2) = x ^ 2 := by rw [hx, ← pow_mul]
  rw [h2]
  have hfac : (x - 1) * (1 + x + x ^ 2) = 0 := by
    have : (x - 1) * (1 + x + x ^ 2) = x ^ 3 - 1 := by ring
    rw [this, hx3, sub_self]
  rcases mul_eq_zero.mp hfac with h | h
  · exact absurd (sub_eq_zero.mp h) hx1
  · exact h

/-- `conj ω = ω^2`. -/
theorem star_omega : (starRingEnd ℂ) Locks.omega = Locks.omega ^ 2 := by
  have hn : Locks.omega * (starRingEnd ℂ) Locks.omega = 1 := by
    rw [Complex.mul_conj, ThirdShare.omega_normSq]; simp
  have h3 : Locks.omega * Locks.omega ^ 2 = 1 := by rw [← pow_succ', Locks.omega_cube]
  have hne : Locks.omega ≠ 0 := by
    intro h; have := Locks.omega_cube; rw [h] at this; norm_num at this
  exact mul_left_cancel₀ hne (hn.trans h3.symm)

/-- **The class vectors are orthogonal.** For `l ≢ m` mod `3`, `Σ_a conj (ω^(l a)) ω^(m a) = 0`. -/
theorem class_vectors_orthogonal (l m : ℕ) (hlm : ¬ 3 ∣ (2 * l + m)) :
    ∑ a : Fin 3, (starRingEnd ℂ) (Locks.omega ^ (l * a.val)) * Locks.omega ^ (m * a.val) = 0 := by
  have e : ∀ a : Fin 3, (starRingEnd ℂ) (Locks.omega ^ (l * a.val)) * Locks.omega ^ (m * a.val)
      = Locks.omega ^ ((2 * l + m) * a.val) := by
    intro a
    rw [map_pow, star_omega, ← pow_mul, ← pow_add]
    congr 1; ring
  simp_rw [e]
  exact class_sum_zero _ hlm

/-- `2 l + m ≡ m - l` mod `3`: the hypothesis of `class_vectors_orthogonal` is `l ≢ m`. -/
theorem orth_hyp_iff (l m : ℕ) : 3 ∣ (2 * l + m) ↔ l % 3 = m % 3 := by omega

/-- **The read at a moved place takes nothing.** For `l ≢ m` mod `3`, the read of class `m` sends the class `l`'s
    vector to zero. -/
theorem moved_read_takes_nothing (Γ : ℂ) (l m : ℕ) (hlm : l % 3 ≠ m % 3) :
    (Locks.rate Γ m).mulVec (fun a => Locks.omega ^ (l * a.val)) = 0 := by
  funext a
  rw [Matrix.mulVec, Matrix.dotProduct]
  simp only [Locks.rate, Matrix.of_apply, Pi.zero_apply]
  have hs : ∑ b : Fin 3, Locks.omega ^ ((2 * m + l) * b.val) = 0 :=
    class_sum_zero _ (by rw [orth_hyp_iff]; exact fun h => hlm h.symm)
  have e : ∀ b : Fin 3, Γ / 3 * Locks.omega ^ (m * a.val) * Locks.omega ^ (2 * m * b.val)
      * Locks.omega ^ (l * b.val)
      = Γ / 3 * Locks.omega ^ (m * a.val) * Locks.omega ^ ((2 * m + l) * b.val) := by
    intro b
    rw [mul_assoc (Γ / 3 * _), ← pow_add]
    congr 2; ring
  simp_rw [e]
  rw [← Finset.mul_sum, hs, mul_zero]

/-! ## 3. The share at a place move -/

/-- **The share at `c = 0`.** On WriteWhere's read, an older record along `n`, read `m` times along `n'` with
    `n . n' = 0`, keeps `e^m`, and `0` from the first read on at width zero; the new outcome's spread on it is `1/4`. -/
theorem place_move_share (n n' : Read.Vec) (hn : Read.dot n n = 1) (hn' : Read.dot n' n' = 1)
    (h0 : Read.dot n n' = 0) (e : ℝ) (m : ℕ) :
    Read.dot n ((Read.read n' e)^[m] n) = e ^ m ∧
    (1 ≤ m → Read.dot n ((Read.read n' 0)^[m] n) = 0) ∧
    WriteWhere.spread n' n = 1 / 4 := by
  refine ⟨?_, fun hm => ?_, ?_⟩
  · rw [WriteWhere.record_share n n' hn hn' e m, h0]; ring
  · rw [WriteWhere.record_share_zero_width n n' hn hn' m hm, h0]; ring
  · rw [WriteWhere.spread, WriteWhere.taken, WriteWhere.dot_comm, h0]; norm_num

/-- The normalised real part of the class `1` vector: `sqrt (2/3) (1, -1/2, -1/2)`. -/
def classOneReal : Read.Vec := fun a => Real.sqrt (2 / 3) * (if a = 0 then 1 else -1 / 2)

/-- **The real class axes.** The colour axis (class `0`) and the real part of class `1`, normalised, are unit and
    orthogonal. -/
theorem real_class_axes :
    Read.dot ClosedGroup.colour ClosedGroup.colour = 1 ∧
    Read.dot classOneReal classOneReal = 1 ∧ Read.dot ClosedGroup.colour classOneReal = 0 := by
  have h23 : Real.sqrt (2 / 3) ^ 2 = 2 / 3 := Real.sq_sqrt (by norm_num)
  refine ⟨ClosedGroup.colour_unit, ?_, ?_⟩
  · simp only [Read.dot, classOneReal]
    simp only [Fin.isValue, if_true, show (1 : Fin 3) ≠ 0 by decide, show (2 : Fin 3) ≠ 0 by decide,
      if_false]
    nlinarith [h23]
  · simp only [Read.dot, classOneReal, ClosedGroup.colour]
    simp only [Fin.isValue, if_true, show (1 : Fin 3) ≠ 0 by decide, show (2 : Fin 3) ≠ 0 by decide,
      if_false]
    ring

/-! ## 4. The closing theorem -/

/-- **A move of the read's place by one class is a change with `c = 0`.** The class vectors `l` and `l + 1` are
    orthogonal and the moved read takes nothing from the old one; on WriteWhere's real read the move off class `0`
    has `c = 0`, so the older record keeps nothing from the first read on at width zero; and the size is
    RipplesJoin's `(1 - 0)` times its coefficient over `S`, the coefficient in `(133.5, 134.5)`, with no term from
    the older record. -/
theorem place_move_is_c_zero (Γ : ℂ) (l : ℕ) (y S : ℝ) (hS : 0 < S) (hy1 : 64.02 ≤ y) (hy2 : y ≤ 64.05)
    (m : ℕ) (hm : 1 ≤ m) :
    ∑ a : Fin 3, (starRingEnd ℂ) (Locks.omega ^ (l * a.val)) * Locks.omega ^ ((l + 1) * a.val) = 0 ∧
    (Locks.rate Γ (l + 1)).mulVec (fun a => Locks.omega ^ (l * a.val)) = 0 ∧
    Read.dot ClosedGroup.colour ((Read.read classOneReal 0)^[m] ClosedGroup.colour) = 0 ∧
    RipplesSize.size y ((1 - 0) / 4) (S / Real.log 2) (Real.log 2 / (2 * S))
        + RipplesSize.size y (1 / 4) 1 (0 * (1 / (1152 * π)))
      = (1 - 0) * ((1 / 4) * Real.log 2 * (y / Real.log 3) ^ 2 / (4 * Real.log 3 * S)) ∧
    133.5 < (1 / 4) * Real.log 2 * (y / Real.log 3) ^ 2 / (4 * Real.log 3) ∧
    (1 / 4) * Real.log 2 * (y / Real.log 3) ^ 2 / (4 * Real.log 3) < 134.5 := by
  obtain ⟨hc, hc1, hc0⟩ := real_class_axes
  refine ⟨class_vectors_orthogonal l (l + 1) (by omega), moved_read_takes_nothing Γ l (l + 1) (by omega),
    (place_move_share _ _ hc hc1 hc0 0 m).2.1 hm, ?_, RipplesJoin.join_coeff_window y hy1 hy2⟩
  rw [old_term, RipplesJoin.join_size y S (S / Real.log 2) (Real.log 2 / (2 * S)) ((1 - 0) / 4) 0 hS rfl rfl rfl]
  ring

end

end CIRISHolon.PlaceMove
