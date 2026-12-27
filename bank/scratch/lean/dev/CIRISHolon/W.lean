import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Data.Real.Sqrt
import Mathlib.Data.ZMod.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.LinearCombination
import CIRISHolon.Count
import CIRISHolon.Mean

namespace CIRISHolon.W

open Real Finset

/-- What starts at 0 and climbs after it lies over 0 after it. -/
theorem climbs {u u' : ℝ → ℝ} (h : ∀ t, HasDerivAt u (u' t) t) (h0 : u 0 = 0)
    (hu : ∀ t, 0 < t → 0 < u' t) : ∀ t, 0 < t → 0 < u t := by
  have hm : StrictMonoOn u (Set.Ici 0) := by
    apply strictMonoOn_of_deriv_pos (convex_Ici 0)
    · exact fun x _ => (h x).continuousAt.continuousWithinAt
    · intro x hx
      rw [interior_Ici] at hx
      rw [(h x).deriv]
      exact hu x hx
  intro t ht
  have := hm (Set.mem_Ici.2 le_rfl) (Set.mem_Ici.2 ht.le) ht
  rwa [h0] at this

/-- `sinh h` lies under `h cosh h`. -/
theorem sinh_lt_mul_cosh {h : ℝ} (hh : 0 < h) : sinh h < h * cosh h := by
  have hd : ∀ u : ℝ, HasDerivAt (fun u : ℝ => u * cosh u - sinh u) (u * sinh u) u := by
    intro u
    have := ((hasDerivAt_id u).mul (Real.hasDerivAt_cosh u)).sub (Real.hasDerivAt_sinh u)
    convert this using 1
    simp only [id]
    ring
  have := climbs hd (by simp) (fun t ht => mul_pos ht (sinh_pos_iff.2 ht)) h hh
  linarith

/-- A step of `stiffer_pos`: its slope lies over 0. -/
theorem stiffer_slope_pos {h : ℝ} (hh : 0 < h) :
    0 < h * (cosh h ^ 2 + sinh h ^ 2) + 2 * h - 3 * (sinh h * cosh h) := by
  have hd : ∀ u : ℝ, HasDerivAt
      (fun u : ℝ => u * (cosh u ^ 2 + sinh u ^ 2) + 2 * u - 3 * (sinh u * cosh u))
      (4 * sinh u * (u * cosh u - sinh u)) u := by
    intro u
    have c2 := (Real.hasDerivAt_cosh u).pow 2
    have s2 := (Real.hasDerivAt_sinh u).pow 2
    have a := (hasDerivAt_id u).mul (c2.add s2)
    have b := (hasDerivAt_id u).const_mul (2 : ℝ)
    have c := ((Real.hasDerivAt_sinh u).mul (Real.hasDerivAt_cosh u)).const_mul (3 : ℝ)
    convert (a.add b).sub c using 1
    simp only [id, Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one]
    linear_combination 2 * Real.cosh_sq u
  exact climbs hd (by simp) (fun t ht =>
    mul_pos (mul_pos (by norm_num) (sinh_pos_iff.2 ht)) (sub_pos.2 (sinh_lt_mul_cosh ht))) h hh

/-- `h sinh h cosh h + h²` lies over `2 sinh² h`. -/
theorem stiffer_pos {h : ℝ} (hh : 0 < h) : 0 < h * (sinh h * cosh h) + h ^ 2 - 2 * sinh h ^ 2 := by
  have hd : ∀ u : ℝ, HasDerivAt
      (fun u : ℝ => u * (sinh u * cosh u) + u ^ 2 - 2 * sinh u ^ 2)
      (u * (cosh u ^ 2 + sinh u ^ 2) + 2 * u - 3 * (sinh u * cosh u)) u := by
    intro u
    have a := (hasDerivAt_id u).mul ((Real.hasDerivAt_sinh u).mul (Real.hasDerivAt_cosh u))
    have b := (hasDerivAt_id u).pow 2
    have c := ((Real.hasDerivAt_sinh u).pow 2).const_mul (2 : ℝ)
    convert (a.add b).sub c using 1
    simp only [id, Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one]
    ring
  exact climbs hd (by simp) (fun t ht => stiffer_slope_pos ht) h hh

/-- `h cosh h` never passes `(1 + h²/3) sinh h`. -/
theorem cosh_le {h : ℝ} (hh : 0 ≤ h) : h * cosh h ≤ (1 + h ^ 2 / 3) * sinh h := by
  have hd : ∀ u : ℝ, HasDerivAt (fun u : ℝ => (1 + u ^ 2 / 3) * sinh u - u * cosh u)
      (u / 3 * (u * cosh u - sinh u)) u := by
    intro u
    have a := (((hasDerivAt_id u).pow 2).div_const (3 : ℝ)).const_add (1 : ℝ)
    have b := a.mul (Real.hasDerivAt_sinh u)
    have c := (hasDerivAt_id u).mul (Real.hasDerivAt_cosh u)
    convert b.sub c using 1
    simp only [id, Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one]
    ring
  have := Mean.grows hd (by simp) (fun u hu => by
    rcases hu.eq_or_lt with rfl | hu'
    · simp
    · exact mul_nonneg (by positivity) (sub_nonneg.2 (Count.sinh_le_mul_cosh hu'))) h hh
  linarith

/-- The count's width never passes its first order, `h²/3`. -/
theorem wider_le {h : ℝ} (hh : 0 < h) : Mean.wider h ≤ h ^ 2 / 3 := by
  have hs : 0 < sinh h := sinh_pos_iff.2 hh
  unfold Mean.wider
  rw [← mul_div_assoc, sub_le_iff_le_add, div_le_iff₀ hs]
  linarith [cosh_le hh.le]

/-- Twice the count's free energy less its width grows with `h`. -/
theorem short_grows : StrictMonoOn (fun h => 2 * Count.free h - Mean.wider h) (Set.Ioi 0) := by
  have hd : ∀ h : ℝ, 0 < h → HasDerivAt (fun h => 2 * Count.free h - Mean.wider h)
      (2 * ((Count.energy h - 1) / h) - (cosh h / sinh h - h / sinh h ^ 2)) h :=
    fun h hh => ((Count.free_slope hh).const_mul 2).sub (Mean.wider_slope hh)
  apply strictMonoOn_of_deriv_pos (convex_Ioi 0)
  · exact fun h hh => (hd h hh).continuousAt.continuousWithinAt
  · intro h hh
    rw [interior_Ioi] at hh
    rw [(hd h hh).deriv]
    have hh' : 0 < h := hh
    have hs : 0 < sinh h := sinh_pos_iff.2 hh'
    have e : 2 * ((Count.energy h - 1) / h) - (cosh h / sinh h - h / sinh h ^ 2)
        = (h * (sinh h * cosh h) + h ^ 2 - 2 * sinh h ^ 2) / (h * sinh h ^ 2) := by
      unfold Count.energy
      field_simp
      ring
    rw [e]
    exact div_pos (stiffer_pos hh') (by positivity)

/-- **The count's width lies under twice its free energy**, at every `h`. -/
theorem wider_lt_free {h : ℝ} (hh : 0 < h) : Mean.wider h < 2 * Count.free h := by
  have h2 : 0 < h / 2 := by positivity
  have step : 2 * Count.free (h / 2) - Mean.wider (h / 2) < 2 * Count.free h - Mean.wider h :=
    short_grows (Set.mem_Ioi.2 h2) (Set.mem_Ioi.2 hh) (by linarith)
  have base : 0 ≤ 2 * Count.free (h / 2) - Mean.wider (h / 2) := by
    by_contra hneg
    push_neg at hneg
    have t0 : 0 < min (h / 4) (min (-(2 * Count.free (h / 2) - Mean.wider (h / 2))) 1) :=
      lt_min (by positivity) (lt_min (by linarith) one_pos)
    have t1 := min_le_left (h / 4) (min (-(2 * Count.free (h / 2) - Mean.wider (h / 2))) 1)
    have t2 := (min_le_right (h / 4) (min (-(2 * Count.free (h / 2) - Mean.wider (h / 2))) 1)).trans
      (min_le_left _ _)
    have t3 := (min_le_right (h / 4) (min (-(2 * Count.free (h / 2) - Mean.wider (h / 2))) 1)).trans
      (min_le_right _ _)
    generalize min (h / 4) (min (-(2 * Count.free (h / 2) - Mean.wider (h / 2))) 1) = t at t0 t1 t2 t3
    have m : 2 * Count.free t - Mean.wider t < 2 * Count.free (h / 2) - Mean.wider (h / 2) :=
      short_grows (Set.mem_Ioi.2 t0) (Set.mem_Ioi.2 h2) (by linarith)
    have w := wider_le t0
    have f := Count.free_pos t0
    have q : t ^ 2 ≤ t := by nlinarith
    linarith
  linarith

/-- **The count's free energy over the spring falls as the spring grows.** `h²` goes as the spring. -/
theorem ratio_falls {a b : ℝ} (ha : 0 < a) (hab : a < b) :
    Count.free b / b ^ 2 < Count.free a / a ^ 2 := by
  have hd : ∀ h : ℝ, 0 < h → HasDerivAt (fun h => Count.free h / h ^ 2)
      (((Count.energy h - 1) / h * h ^ 2 - Count.free h * (2 * h)) / (h ^ 2) ^ 2) h := by
    intro h hh
    have := (Count.free_slope hh).div ((hasDerivAt_id h).pow 2) (pow_ne_zero 2 hh.ne')
    convert this using 1
    simp only [id, Nat.cast_ofNat, Nat.reduceSub, pow_one, mul_one]
  have hm : StrictAntiOn (fun h => Count.free h / h ^ 2) (Set.Ioi 0) := by
    apply strictAntiOn_of_deriv_neg (convex_Ioi 0)
    · exact fun h hh => (hd h hh).continuousAt.continuousWithinAt
    · intro h hh
      rw [interior_Ioi] at hh
      rw [(hd h hh).deriv]
      have hh' : 0 < h := hh
      have hw := wider_lt_free hh'
      have e : (Count.energy h - 1) / h * h ^ 2 = (Count.energy h - 1) * h := by
        field_simp
        ring
      have ew : Mean.wider h = Count.energy h - 1 := rfl
      rw [e]
      apply div_neg_of_neg_of_pos
      · nlinarith
      · positivity
  exact hm (Set.mem_Ioi.2 ha) (Set.mem_Ioi.2 (ha.trans hab)) hab

/-- **At every temperature the count's free energy of two summed springs is less than the sum of the two.** -/
theorem count_add_lt {x y : ℝ} (hx : 0 < x) (hy : 0 < y) :
    Count.free (√(x ^ 2 + y ^ 2)) < Count.free x + Count.free y := by
  have hz2 : 0 < x ^ 2 + y ^ 2 := by positivity
  have e : √(x ^ 2 + y ^ 2) ^ 2 = x ^ 2 + y ^ 2 := Real.sq_sqrt hz2.le
  have hxz : x < √(x ^ 2 + y ^ 2) := by
    rw [Real.lt_sqrt hx.le]
    nlinarith
  have hyz : y < √(x ^ 2 + y ^ 2) := by
    rw [Real.lt_sqrt hy.le]
    nlinarith
  have gx := ratio_falls hx hxz
  have gy := ratio_falls hy hyz
  rw [e, lt_div_iff₀ (by positivity)] at gx gy
  have hg : Count.free (√(x ^ 2 + y ^ 2)) / (x ^ 2 + y ^ 2) * (x ^ 2 + y ^ 2)
      = Count.free (√(x ^ 2 + y ^ 2)) := by
    field_simp
  linarith

/-- **At every temperature no table of pairs holds the count's free energy.** -/
theorem count_no_table {ι : Type*} (h : ι → ℝ) {i j : ι} (hij : i ≠ j) (hi : 0 < h i) (hj : 0 < h j) :
    ¬ ∃ w : ι → ℝ, ∀ s : Finset ι, Count.free (√(∑ n ∈ s, h n ^ 2)) = ∑ n ∈ s, w n := by
  classical
  rintro ⟨w, hw⟩
  have h1 := hw {i}
  have h2 := hw {j}
  have h3 := hw {i, j}
  rw [Finset.sum_singleton, Finset.sum_singleton, Real.sqrt_sq hi.le] at h1
  rw [Finset.sum_singleton, Finset.sum_singleton, Real.sqrt_sq hj.le] at h2
  rw [Finset.sum_pair hij, Finset.sum_pair hij] at h3
  linarith [count_add_lt hi hj]

/-- **A ring is a ring from three copies on.** In a ring of `n` copies the copy after a copy and the
    copy before it are two copies exactly when `n` is at least 3. -/
theorem ring_three {n : ℕ} (hn : 0 < n) : (∀ i : ZMod n, i + 1 ≠ i - 1) ↔ 3 ≤ n := by
  have key : (∀ i : ZMod n, i + 1 ≠ i - 1) ↔ ¬ n ∣ 2 := by
    rw [← ZMod.natCast_zmod_eq_zero_iff_dvd]
    constructor
    · intro h h2
      apply h 0
      have : (1 : ZMod n) + 1 = 0 := by
        rw [one_add_one_eq_two]
        exact_mod_cast h2
      linear_combination this
    · intro h i hi
      apply h
      have : (2 : ZMod n) = 0 := by linear_combination hi
      exact_mod_cast this
  rw [key]
  constructor
  · intro h
    by_contra hlt
    push_neg at hlt
    apply h
    interval_cases n <;> decide
  · intro h hd
    have := Nat.le_of_dvd (by norm_num) hd
    omega

end CIRISHolon.W
