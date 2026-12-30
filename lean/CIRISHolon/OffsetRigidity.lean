/-
CIRISHolon.OffsetRigidity: moving the split of the frame (DISC-01, DISC-01-outer; paper I, DISC-01; original
paper 1, eq. v2 and the outer offset).

The frame of `StraightLine` is five sub-steps `a b c b a` with angles `k₀/2, k₁/2, k₂, k₁/2, k₀/2` on the
quaternion turns `StraightLine.rot` (momenta per cell). Split the two inner hops into angles `(1/2 - d) k₁`
(first) and `(1/2 + d) k₁` (after the middle hop), or the two outer hops into `(1/2 + η) k₀` (first) and
`(1/2 - η) k₀` (last).

PROVED:

  * `innerFrame_re`          the inner-offset frame's half-trace is
                             `F_d = c₀ c₁ c₂ - s₀ s₂ sin (2 d k₁)` (multiplying the five turns).
  * `hasDerivAt_F0`, `hasDerivAt_F1`, `hasDerivAt_F2`
                             `dF0`, `dF1`, `dF2` are the partial derivatives of `F_d`.
  * `inner_offset_rigidity`  **every nonzero inner displacement violates the unit bound**: for every real
                             `d ≠ 0` there is a real momentum with `F_d² < 1` at which the squared group speed
                             `|∇F_d|² / (1 - F_d²)` exceeds one. The momentum is explicit:
                             `k = (u, t, u)`, `t = d / (1 + 2 d²)`, `u = min 1 (B/8)`, where at `(u, t, u)`
                             `|∇F|² - (1 - F²) = sin² u (B(t) + sin² u R(t))` with `B ≥ d t > 0`, `R ≥ -4`.
  * `outerFrame_conj`        **the outer offset conjugates the whole product**: the outer-offset frame is
                             `R U R⁻¹` with `U` the symmetric frame (any inner offset `d`) and `R` the turn by
                             `-η k₀` about axis 0.
  * `outer_offset_conjugate` so it changes no eigenphase: the half-trace (and the norm) is that of `U`, for all
                             `η`, `d`, `k`.

Scope. The squared group speed is the quotient `|∇F|² / (1 - F²)`, as in `OffsetWalk.speed_bound`; the identity
`|∇ω|² = |∇F|²/(1 - F²)` for `ω = arccos F` is the chain rule and is not restated. The paper's expansion
`1 + 8 d k₁k₂k₃/|k|² + O(|k|²)` is not stated: the violation is proved directly at an explicit momentum
near zero, for every real `d ≠ 0` (rational or not), on real momenta. The equality set at `d = 0` is
`OffsetWalk.speed_eq_one_iff` (DISC-01-equality).
-/
import CIRISHolon.StraightLine
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Bounds
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Analysis.Real.Pi.Bounds

namespace CIRISHolon.OffsetRigidity

open CIRISHolon.StraightLine Real

noncomputable section

/-- The frame with the inner split moved by `d`, in time order `a, b₋, c, b₊, a` (newest on the left). -/
def innerFrame (d k0 k1 k2 : ℝ) : Turn :=
  tmul (rot 0 (k0 / 2)) (tmul (rot 1 ((1 / 2 + d) * k1)) (tmul (rot 2 k2)
    (tmul (rot 1 ((1 / 2 - d) * k1)) (rot 0 (k0 / 2)))))

/-- The half-trace `F_d`. -/
def F (d k0 k1 k2 : ℝ) : ℝ := cos k0 * cos k1 * cos k2 - sin k0 * sin k2 * sin (2 * d * k1)

/-- **The inner-offset frame's half-trace.** -/
theorem innerFrame_re (d k0 k1 k2 : ℝ) : (innerFrame d k0 k1 k2).re = F d k0 k1 k2 := by
  have e1 : k1 = (1 / 2 - d) * k1 + (1 / 2 + d) * k1 := by ring
  have e2 : 2 * d * k1 = (1 / 2 + d) * k1 - (1 / 2 - d) * k1 := by ring
  have e0 : k0 = 2 * (k0 / 2) := by ring
  simp only [innerFrame, F, tmul, rot_zero, rot_one, rot_two]
  rw [e2]
  conv_rhs => rw [e0]; arg 1; arg 1; arg 2; rw [e1]
  rw [cos_add, sin_sub, cos_two_mul', sin_two_mul]
  ring

/-- The partial derivatives of `F_d`. -/
def dF0 (d k0 k1 k2 : ℝ) : ℝ := -(sin k0 * cos k1 * cos k2) - cos k0 * sin k2 * sin (2 * d * k1)
def dF1 (d k0 k1 k2 : ℝ) : ℝ := -(cos k0 * sin k1 * cos k2) - 2 * d * sin k0 * sin k2 * cos (2 * d * k1)
def dF2 (d k0 k1 k2 : ℝ) : ℝ := -(cos k0 * cos k1 * sin k2) - sin k0 * cos k2 * sin (2 * d * k1)

theorem hasDerivAt_F0 (d k0 k1 k2 : ℝ) : HasDerivAt (fun x => F d x k1 k2) (dF0 d k0 k1 k2) k0 := by
  have h := ((hasDerivAt_cos k0).mul_const (cos k1 * cos k2)).sub
    ((hasDerivAt_sin k0).mul_const (sin k2 * sin (2 * d * k1)))
  have e : (fun x => F d x k1 k2) = fun x => cos x * (cos k1 * cos k2) - sin x * (sin k2 * sin (2 * d * k1)) := by
    funext x; simp only [F]; ring
  rw [e]; convert h using 1; simp only [dF0]; ring

theorem hasDerivAt_F1 (d k0 k1 k2 : ℝ) : HasDerivAt (fun y => F d k0 y k2) (dF1 d k0 k1 k2) k1 := by
  have hs : HasDerivAt (fun y => sin (2 * d * y)) (cos (2 * d * k1) * (2 * d)) k1 := by
    have := ((hasDerivAt_id k1).const_mul (2 * d)).sin
    simpa using this
  have h := ((hasDerivAt_cos k1).const_mul (cos k0) |>.mul_const (cos k2)).sub
    (hs.const_mul (sin k0 * sin k2))
  have e : (fun y => F d k0 y k2) = fun y => cos k0 * cos y * cos k2 - sin k0 * sin k2 * sin (2 * d * y) := by
    funext y; simp only [F]
  rw [e]; convert h using 1; simp only [dF1]; ring

theorem hasDerivAt_F2 (d k0 k1 k2 : ℝ) : HasDerivAt (fun z => F d k0 k1 z) (dF2 d k0 k1 k2) k2 := by
  have h := ((hasDerivAt_cos k2).const_mul (cos k0 * cos k1)).sub
    ((hasDerivAt_sin k2).const_mul (sin k0 * sin (2 * d * k1)))
  have e : (fun z => F d k0 k1 z) = fun z => cos k0 * cos k1 * cos z - sin k0 * sin (2 * d * k1) * sin z := by
    funext z; simp only [F]; ring
  rw [e]; convert h using 1; simp only [dF2]; ring

/-- The squared group speed of the inner-offset frame. -/
def speedSq (d k0 k1 k2 : ℝ) : ℝ :=
  (dF0 d k0 k1 k2 ^ 2 + dF1 d k0 k1 k2 ^ 2 + dF2 d k0 k1 k2 ^ 2) / (1 - F d k0 k1 k2 ^ 2)

/-- The leading bracket along `(u, t, u)`. -/
def Bt (d t : ℝ) : ℝ :=
  -2 * sin t ^ 2 + 2 * cos t * sin (2 * d * t) + 2 * sin (2 * d * t) ^ 2 + 4 * d * sin t * cos (2 * d * t)

/-- The remainder bracket along `(u, t, u)`. -/
def Rt (d t : ℝ) : ℝ :=
  2 * sin t ^ 2 - 1 - 2 * cos t * sin (2 * d * t) - sin (2 * d * t) ^ 2 - 4 * d * sin t * cos (2 * d * t)
    + 4 * d ^ 2 * cos (2 * d * t) ^ 2

/-- The exact identity along `(u, t, u)`. -/
theorem excess_identity (d u t : ℝ) :
    dF0 d u t u ^ 2 + dF1 d u t u ^ 2 + dF2 d u t u ^ 2 - (1 - F d u t u ^ 2)
      = sin u ^ 2 * (Bt d t + sin u ^ 2 * Rt d t) := by
  simp only [dF0, dF1, dF2, F, Bt, Rt]
  have hu := sin_sq_add_cos_sq u
  have ht := sin_sq_add_cos_sq t
  have hc := sin_sq_add_cos_sq (2 * d * t)
  set su := sin u; set cu := cos u; set st := sin t; set ct := cos t
  set S := sin (2 * d * t); set C := cos (2 * d * t)
  linear_combination (4 * C * d * st * su ^ 2 + 2 * S ^ 2 * su ^ 2 + 2 * S * ct * su ^ 2 + ct ^ 2 * cu ^ 2
      + ct ^ 2 * su ^ 2 + ct ^ 2 + cu ^ 2 * st ^ 2 - st ^ 2 * su ^ 2 + st ^ 2) * hu
    + (-(su - 1) * (su + 1) * (su ^ 2 + 1)) * ht

theorem Rt_ge (d t : ℝ) : -4 ≤ Rt d t := by
  simp only [Rt]
  nlinarith [sq_nonneg (2 * d * cos (2 * d * t) - sin t), sq_nonneg (cos t + sin (2 * d * t)),
    sin_sq_add_cos_sq t, sin_sq_add_cos_sq (2 * d * t), sq_nonneg (sin t), sq_nonneg (cos (2 * d * t))]

theorem cube_le {x : ℝ} (h0 : 0 < x) (h1 : x ≤ 1) : x ^ 3 ≤ x := by
  have h2 : x ^ 2 ≤ 1 := by nlinarith
  have := mul_le_mul_of_nonneg_left h2 h0.le
  nlinarith

theorem sin_ge_three_quarters {x : ℝ} (h0 : 0 < x) (h1 : x ≤ 1) : 3 / 4 * x ≤ sin x := by
  have := sin_gt_sub_cube h0 h1
  have := cube_le h0 h1
  linarith

/-- `d sin t ≥ (3/4) d t` when `0 < d t` and `|t| ≤ 1`. -/
theorem d_sin_ge (d t : ℝ) (hdt : 0 < d * t) (ht1 : t ^ 2 < 1) : 3 / 4 * (d * t) ≤ d * sin t := by
  rcases lt_or_gt_of_ne (show d ≠ 0 by rintro rfl; simp at hdt) with hneg | hpos
  · have htn : t < 0 := by
      by_contra h; push_neg at h; nlinarith
    have h := sin_ge_three_quarters (x := -t) (by linarith) (by nlinarith)
    rw [sin_neg] at h
    nlinarith
  · have htp : 0 < t := by
      by_contra h; push_neg at h; nlinarith
    have h := sin_ge_three_quarters (x := t) htp (by nlinarith)
    nlinarith

theorem Bt_ge (d t : ℝ) (hdt0 : 0 < d * t) (hdt1 : 2 * (d * t) < 1) (htt : t ^ 2 ≤ d * t)
    (ht1 : t ^ 2 < 1) : d * t ≤ Bt d t := by
  have hct : 1 / 2 ≤ cos t := by nlinarith [one_sub_sq_div_two_le_cos (x := t)]
  have hx2 : (2 * d * t) ^ 2 < 1 := by nlinarith
  have hcC : 1 / 2 ≤ cos (2 * d * t) := by nlinarith [one_sub_sq_div_two_le_cos (x := 2 * d * t)]
  have hS : 3 / 4 * (2 * d * t) ≤ sin (2 * d * t) := sin_ge_three_quarters (by linarith) (by linarith)
  have hds := d_sin_ge d t hdt0 ht1
  have hst : sin t ^ 2 ≤ t ^ 2 := sin_sq_le_sq
  have hS0 : 0 ≤ sin (2 * d * t) := by linarith
  have a1 : sin (2 * d * t) ≤ 2 * cos t * sin (2 * d * t) := by nlinarith
  have hds0 : 0 ≤ d * sin t := by linarith
  have a2 : 3 / 2 * (d * t) ≤ 4 * (d * sin t) * cos (2 * d * t) := by nlinarith
  have a3 : 0 ≤ 2 * sin (2 * d * t) ^ 2 := by positivity
  have e : Bt d t = -2 * sin t ^ 2 + 2 * cos t * sin (2 * d * t) + 2 * sin (2 * d * t) ^ 2
      + 4 * (d * sin t) * cos (2 * d * t) := by simp only [Bt]; ring
  rw [e]
  linarith

/-- The facts about `t = d / (1 + 2 d²)`. -/
theorem t_facts (d : ℝ) (hd : d ≠ 0) :
    0 < d * (d / (1 + 2 * d ^ 2)) ∧ 2 * (d * (d / (1 + 2 * d ^ 2))) < 1 ∧
    (d / (1 + 2 * d ^ 2)) ^ 2 ≤ d * (d / (1 + 2 * d ^ 2)) ∧ (d / (1 + 2 * d ^ 2)) ^ 2 < 1 := by
  have hden : 0 < 1 + 2 * d ^ 2 := by positivity
  have hd2 : 0 < d ^ 2 := by positivity
  have hdt : d * (d / (1 + 2 * d ^ 2)) = d ^ 2 / (1 + 2 * d ^ 2) := by ring
  have hdt0 : 0 < d ^ 2 / (1 + 2 * d ^ 2) := by positivity
  have hlt : d ^ 2 / (1 + 2 * d ^ 2) < 1 / 2 := by
    rw [div_lt_iff₀ hden]; linarith
  have htt : (d / (1 + 2 * d ^ 2)) ^ 2 = d ^ 2 / (1 + 2 * d ^ 2) / (1 + 2 * d ^ 2) := by
    rw [div_div, div_pow, sq (1 + 2 * d ^ 2)]
  have hle : d ^ 2 / (1 + 2 * d ^ 2) / (1 + 2 * d ^ 2) ≤ d ^ 2 / (1 + 2 * d ^ 2) :=
    div_le_self hdt0.le (by nlinarith)
  rw [hdt, htt]
  exact ⟨hdt0, by linarith, hle, by linarith⟩

/-- `|F| < 1` at `(u, t, u)` for `0 < u ≤ 1` and `0 < |t| < 1`. -/
theorem F_sq_lt (d u t : ℝ) (hu0 : 0 < u) (hu1 : u ≤ 1) (ht0 : t ≠ 0) (ht1 : t ^ 2 < 1) :
    F d u t u ^ 2 < 1 := by
  have hpi := pi_gt_three
  have hsu0 : 0 < sin u := sin_pos_of_pos_of_lt_pi hu0 (by linarith)
  have hcu0 : 0 < cos u := cos_pos_of_mem_Ioo ⟨by linarith, by linarith⟩
  have hct1 : cos t < 1 := by
    have hne : cos t ≠ 1 := by
      rw [Ne, cos_eq_one_iff_of_lt_of_lt (by nlinarith) (by nlinarith)]
      exact ht0
    exact lt_of_le_of_ne (cos_le_one t) hne
  have hct0 : 0 < cos t := by nlinarith [one_sub_sq_div_two_le_cos (x := t)]
  have hS1 := abs_le.mp (abs_sin_le_one (2 * d * t))
  have hpq := sin_sq_add_cos_sq u
  have hP0 : 0 < cos u ^ 2 := by positivity
  have hQ0 : 0 < sin u ^ 2 := by positivity
  have e : F d u t u = cos u ^ 2 * cos t - sin u ^ 2 * sin (2 * d * t) := by simp only [F]; ring
  have a1 : cos u ^ 2 * cos t < cos u ^ 2 := by
    have := mul_lt_mul_of_pos_left hct1 hP0; linarith
  have a2 : 0 < cos u ^ 2 * cos t := mul_pos hP0 hct0
  have a3 : -(sin u ^ 2) ≤ sin u ^ 2 * sin (2 * d * t) := by
    have := mul_le_mul_of_nonneg_left hS1.1 hQ0.le; linarith
  have a4 : sin u ^ 2 * sin (2 * d * t) ≤ sin u ^ 2 := by
    have := mul_le_mul_of_nonneg_left hS1.2 hQ0.le; linarith
  have up : F d u t u < 1 := by rw [e]; linarith
  have lo : -1 < F d u t u := by rw [e]; linarith
  have := mul_pos (sub_pos.mpr up) (show 0 < 1 + F d u t u by linarith)
  nlinarith

/-- The excess is positive at `(u, t, u)` once `sin² u ≤ B/8`. -/
theorem excess_pos (d u t : ℝ) (hQ0 : 0 < sin u ^ 2) (hQ : sin u ^ 2 ≤ Bt d t / 8) :
    0 < dF0 d u t u ^ 2 + dF1 d u t u ^ 2 + dF2 d u t u ^ 2 - (1 - F d u t u ^ 2) := by
  rw [excess_identity]
  apply mul_pos hQ0
  have hR := Rt_ge d t
  have : -(4 * sin u ^ 2) ≤ sin u ^ 2 * Rt d t := by
    have := mul_le_mul_of_nonneg_left hR hQ0.le; linarith
  linarith

/-- **Offset rigidity.** Every nonzero inner displacement violates the unit group-speed bound. -/
theorem inner_offset_rigidity (d : ℝ) (hd : d ≠ 0) :
    ∃ k0 k1 k2 : ℝ, F d k0 k1 k2 ^ 2 < 1 ∧ 1 < speedSq d k0 k1 k2 := by
  obtain ⟨hdt0, hdt1, htt2, htt⟩ := t_facts d hd
  have hB := Bt_ge _ _ hdt0 hdt1 htt2 htt
  have hB0 : 0 < Bt d (d / (1 + 2 * d ^ 2)) := lt_of_lt_of_le hdt0 hB
  have hu0 : 0 < min 1 (Bt d (d / (1 + 2 * d ^ 2)) / 8) := lt_min one_pos (by positivity)
  have hu1 : min 1 (Bt d (d / (1 + 2 * d ^ 2)) / 8) ≤ 1 := min_le_left _ _
  have huB : min 1 (Bt d (d / (1 + 2 * d ^ 2)) / 8) ≤ Bt d (d / (1 + 2 * d ^ 2)) / 8 := min_le_right _ _
  generalize min 1 (Bt d (d / (1 + 2 * d ^ 2)) / 8) = u at hu0 hu1 huB
  generalize d / (1 + 2 * d ^ 2) = t at hdt0 hdt1 htt2 htt hB hB0 huB
  have hsu0 : 0 < sin u := sin_pos_of_pos_of_lt_pi hu0 (by linarith [pi_gt_three])
  have hsu1 : sin u ≤ u := sin_le hu0.le
  have hQ : sin u ^ 2 ≤ Bt d t / 8 := by
    have : sin u ^ 2 ≤ u ^ 2 := pow_le_pow_left₀ hsu0.le hsu1 2
    nlinarith
  have hQ0 : 0 < sin u ^ 2 := by positivity
  have hexc := excess_pos d u t hQ0 hQ
  have htne : t ≠ 0 := by rintro rfl; simp at hdt0
  have hFlt := F_sq_lt d u t hu0 hu1 htne htt
  refine ⟨u, t, u, hFlt, ?_⟩
  unfold speedSq
  rw [lt_div_iff₀ (by linarith)]
  linarith

/-- The frame with the outer split moved by `η` (and the inner split by `d`). -/
def outerFrame (η d k0 k1 k2 : ℝ) : Turn :=
  tmul (rot 0 ((1 / 2 - η) * k0)) (tmul (rot 1 ((1 / 2 + d) * k1)) (tmul (rot 2 k2)
    (tmul (rot 1 ((1 / 2 - d) * k1)) (rot 0 ((1 / 2 + η) * k0)))))

/-- **The outer offset conjugates the whole product** by the turn `-η k₀` about axis 0. -/
theorem outerFrame_conj (η d k0 k1 k2 : ℝ) :
    outerFrame η d k0 k1 k2 =
      tmul (tmul (rot 0 (-(η * k0))) (innerFrame d k0 k1 k2)) (rot 0 (η * k0)) := by
  have h1 : rot 0 ((1 / 2 - η) * k0) = tmul (rot 0 (-(η * k0))) (rot 0 (k0 / 2)) := by
    rw [rot_add]; congr 1; ring
  have h2 : rot 0 ((1 / 2 + η) * k0) = tmul (rot 0 (k0 / 2)) (rot 0 (η * k0)) := by
    rw [rot_add]; congr 1; ring
  unfold outerFrame innerFrame
  rw [h1, h2]
  simp only [tmul_assoc]

/-- **So the outer offset changes no eigenphase**: the half-trace and the norm are the symmetric frame's. -/
theorem outer_offset_conjugate (η d k0 k1 k2 : ℝ) :
    (outerFrame η d k0 k1 k2).re = (innerFrame d k0 k1 k2).re ∧
    (outerFrame η 0 k0 k1 k2).re = cos k0 * cos k1 * cos k2 := by
  have key : ∀ (θ : ℝ) (q : Turn), (tmul (tmul (rot 0 (-θ)) q) (rot 0 θ)).re = q.re := by
    intro θ q
    simp only [tmul, rot_zero, cos_neg, sin_neg]
    have := sin_sq_add_cos_sq θ
    linear_combination q.re * this
  constructor
  · rw [outerFrame_conj, key]
  · rw [outerFrame_conj, key, innerFrame_re]; simp [F]

end

end CIRISHolon.OffsetRigidity
