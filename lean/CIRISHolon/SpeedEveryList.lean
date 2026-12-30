/-
CIRISHolon.SpeedEveryList: one speed limit for every list of sub-steps, in the group-velocity form
(original paper 4, Proposition `p:speed`, ledger row P4c; original paper 1, Proposition `p:comp`, row P1c).

A walk is a list of sub-steps, each a turn about one axis by its weight times the momentum on that axis. Its
half-trace is the real part of the product turn, and its quasi-energy is `ω = arccos` of the half-trace.

PROVED:

  * `turn_deriv`             the turn's derivative in one momentum is the turn times a pure-imaginary turn `p`,
                             `|p| ≤` the summed absolute weights on that axis.
  * `halfTrace_slope_sq_le`  `(∂_a F)² ≤ J_a² (1 - F²)` for every list with real weights, at every momentum.
  * `speed_le`               where `F² < 1`, `|∂ω/∂k_a| ≤ J_a`.
  * `speed_le_of_hasDerivAt` the same wherever `ω` has a derivative, `F² = 1` included (it is zero there).
  * `cut_speed_le`           the same for the spine's lists `StraightLine.wave`, natural sizes in half-cells.
  * `frame_sizeOn`, `beat_sizeOn`  the frame has two half-cells an axis, the beat six.
  * `axis_trace`, `cut_speed_attained`, `speed_attained`
                             on the axis the walk is one turn by the summed size, and where its sine is not zero
                             the slope of `ω` has absolute value exactly the summed size.
  * `speed_per_frame_le_one` a list of `N` cells on an axis has `|∂ω/∂k_a| / N ≤ 1`.
  * `component_bound`        on the inner-offset family, `|v₀| ≤ 1`, `|v₁| ≤ max 1 (2|d|)`, `|v₂| ≤ 1`.

The proof is the paper's, in turns in place of 2x2 matrices: each sub-step on the axis adds its weight along a turned
unit vector, and the slope of the half-trace is a scalar product with the imaginary part of the turn.
-/
import CIRISHolon.StraightLine
import CIRISHolon.HeldPatterns
import CIRISHolon.OffsetRigidity
import Mathlib.Analysis.SpecialFunctions.Trigonometric.InverseDeriv

namespace CIRISHolon.SpeedEveryList

open CIRISHolon.StraightLine CIRISHolon.HeldPatterns Real

noncomputable section

/-! ## 1. Lists with real weights -/

/-- A weighted sub-step: a turn about `axis` by `weight` times the momentum on that axis. -/
structure WStep where
  axis : Axis
  weight : ℝ

/-- The walk's turn at momentum `k`, the newest sub-step on the left (as `StraightLine.wave`). -/
def wturn (k : Axis → ℝ) : List WStep → Turn
  | [] => ⟨1, 0, 0, 0⟩
  | s :: l => tmul (wturn k l) (rot s.axis (s.weight * k s.axis))

/-- The summed absolute weights on one axis. -/
def weightOn (a : Axis) (l : List WStep) : ℝ := ((l.filter fun s => s.axis = a).map fun s => |s.weight|).sum

theorem weightOn_nil (a : Axis) : weightOn a [] = 0 := by simp [weightOn]

theorem weightOn_cons (a : Axis) (s : WStep) (l : List WStep) :
    weightOn a (s :: l) = (if s.axis = a then |s.weight| else 0) + weightOn a l := by
  by_cases h : s.axis = a <;> simp [weightOn, h]

theorem weightOn_nonneg (a : Axis) (l : List WStep) : 0 ≤ weightOn a l := by
  induction l with
  | nil => rw [weightOn_nil]
  | cons s l ih => rw [weightOn_cons]; split_ifs <;> positivity

theorem tnormSq_wturn (k : Axis → ℝ) (l : List WStep) : tnormSq (wturn k l) = 1 := by
  induction l with
  | nil => exact tnormSq_tone
  | cons s l ih => rw [wturn, tnormSq_tmul, ih, tnormSq_rot, one_mul]

/-! ## 2. The derivative of a turn -/

/-- A curve of turns has derivative `f'` at `x`, component by component. -/
def TDeriv (f : ℝ → Turn) (f' : Turn) (x : ℝ) : Prop :=
  HasDerivAt (fun y => (f y).re) f'.re x ∧ HasDerivAt (fun y => (f y).i) f'.i x ∧
    HasDerivAt (fun y => (f y).j) f'.j x ∧ HasDerivAt (fun y => (f y).k) f'.k x

/-- The sum of two turns, component by component. -/
def tadd (p q : Turn) : Turn := ⟨p.re + q.re, p.i + q.i, p.j + q.j, p.k + q.k⟩

theorem TDeriv.mul {f g : ℝ → Turn} {f' g' : Turn} {x : ℝ} (hf : TDeriv f f' x) (hg : TDeriv g g' x) :
    TDeriv (fun y => tmul (f y) (g y)) (tadd (tmul f' (g x)) (tmul (f x) g')) x := by
  obtain ⟨f0, f1, f2, f3⟩ := hf
  obtain ⟨g0, g1, g2, g3⟩ := hg
  refine ⟨?_, ?_, ?_, ?_⟩
  · exact ((((f0.mul g0).sub (f1.mul g1)).sub (f2.mul g2)).sub (f3.mul g3)).congr_deriv (by simp only [tadd, tmul]; ring)
  · exact ((((f0.mul g1).add (f1.mul g0)).add (f2.mul g3)).sub (f3.mul g2)).congr_deriv (by simp only [tadd, tmul]; ring)
  · exact ((((f0.mul g2).sub (f1.mul g3)).add (f2.mul g0)).add (f3.mul g1)).congr_deriv (by simp only [tadd, tmul]; ring)
  · exact ((((f0.mul g3).add (f1.mul g2)).sub (f2.mul g1)).add (f3.mul g0)).congr_deriv (by simp only [tadd, tmul]; ring)

/-- The pure-imaginary turn of length `w` along one axis. -/
def axisVec : Axis → ℝ → Turn
  | ⟨0, _⟩, w => ⟨0, w, 0, 0⟩
  | ⟨1, _⟩, w => ⟨0, 0, w, 0⟩
  | ⟨2, _⟩, w => ⟨0, 0, 0, w⟩

/-- Turning about one axis at rate `w`: the derivative is the turn times `w` along the axis. -/
theorem rot_deriv (a : Axis) (w x : ℝ) :
    TDeriv (fun y => rot a (w * y)) (tmul (rot a (w * x)) (axisVec a w)) x := by
  have hc : HasDerivAt (fun y => cos (w * y)) (-(sin (w * x) * w)) x := by
    simpa using ((hasDerivAt_id x).const_mul w).cos
  have hs : HasDerivAt (fun y => sin (w * y)) (cos (w * x) * w) x := by
    simpa using ((hasDerivAt_id x).const_mul w).sin
  have h0 : HasDerivAt (fun _ : ℝ => (0 : ℝ)) 0 x := hasDerivAt_const x 0
  match a with
  | ⟨0, _⟩ =>
    refine ⟨?_, ?_, ?_, ?_⟩ <;> simp only [rot, tmul, axisVec] <;>
      first | exact hc.congr_deriv (by ring) | exact hs.congr_deriv (by ring) | exact h0.congr_deriv (by ring)
  | ⟨1, _⟩ =>
    refine ⟨?_, ?_, ?_, ?_⟩ <;> simp only [rot, tmul, axisVec] <;>
      first | exact hc.congr_deriv (by ring) | exact hs.congr_deriv (by ring) | exact h0.congr_deriv (by ring)
  | ⟨2, _⟩ =>
    refine ⟨?_, ?_, ?_, ?_⟩ <;> simp only [rot, tmul, axisVec] <;>
      first | exact hc.congr_deriv (by ring) | exact hs.congr_deriv (by ring) | exact h0.congr_deriv (by ring)

/-- Conjugating a pure-imaginary turn by a unit turn keeps it pure imaginary. -/
theorem conj_re (r p : Turn) (hp : p.re = 0) : (tmul (tconj r) (tmul p r)).re = 0 := by
  simp only [tmul, tconj, hp]; ring

theorem tnormSq_tconj (r : Turn) : tnormSq (tconj r) = tnormSq r := by
  simp only [tnormSq, tconj]; ring

/-- Adding a length `w` along one axis: if `|p| ≤ J` then `|p + w e| ≤ |w| + J`. -/
theorem add_axisVec_le (a : Axis) (w J : ℝ) (p : Turn) (hJ : 0 ≤ J) (hp : p.re = 0) (h : tnormSq p ≤ J ^ 2) :
    (tadd p (axisVec a w)).re = 0 ∧ tnormSq (tadd p (axisVec a w)) ≤ (|w| + J) ^ 2 := by
  have key : ∀ c : ℝ, c ^ 2 ≤ J ^ 2 → 2 * (c * w) ≤ 2 * (|w| * J) := by
    intro c hc
    have h1 : |c| ≤ J := abs_le_of_sq_le_sq hc hJ
    have h2 : c * w ≤ |c| * |w| := by rw [← abs_mul]; exact le_abs_self _
    have h3 : |c| * |w| ≤ J * |w| := mul_le_mul_of_nonneg_right h1 (abs_nonneg w)
    linarith
  have hw : |w| ^ 2 = w ^ 2 := sq_abs w
  simp only [tnormSq, hp] at h
  match a with
  | ⟨0, _⟩ =>
    have := key p.i (by nlinarith [sq_nonneg p.j, sq_nonneg p.k])
    refine ⟨by simp [tadd, axisVec, hp], ?_⟩
    simp only [tnormSq, tadd, axisVec, hp]; nlinarith
  | ⟨1, _⟩ =>
    have := key p.j (by nlinarith [sq_nonneg p.i, sq_nonneg p.k])
    refine ⟨by simp [tadd, axisVec, hp], ?_⟩
    simp only [tnormSq, tadd, axisVec, hp]; nlinarith
  | ⟨2, _⟩ =>
    have := key p.k (by nlinarith [sq_nonneg p.j, sq_nonneg p.i])
    refine ⟨by simp [tadd, axisVec, hp], ?_⟩
    simp only [tnormSq, tadd, axisVec, hp]; nlinarith

/-- **The turn's derivative in one momentum** is the turn times a pure-imaginary turn no longer than the summed
    weights on that axis. -/
theorem turn_deriv (k : Axis → ℝ) (a : Axis) (l : List WStep) :
    ∃ p : Turn, p.re = 0 ∧ tnormSq p ≤ weightOn a l ^ 2 ∧
      TDeriv (fun x => wturn (Function.update k a x) l) (tmul (wturn k l) p) (k a) := by
  induction l with
  | nil =>
    refine ⟨⟨0, 0, 0, 0⟩, rfl, by simp [tnormSq, weightOn_nil], ?_⟩
    refine ⟨?_, ?_, ?_, ?_⟩ <;> simp only [wturn, tmul] <;>
      exact (hasDerivAt_const (k a) _).congr_deriv (by ring)
  | cons s l ih =>
    obtain ⟨p, hp, hn, hd⟩ := ih
    obtain ⟨b, w⟩ := s
    have hr1 : tnormSq (rot b (w * k b)) = 1 := tnormSq_rot b _
    have hn' : tnormSq (tmul (tconj (rot b (w * k b))) (tmul p (rot b (w * k b)))) ≤ weightOn a l ^ 2 := by
      rw [tnormSq_tmul, tnormSq_tmul, tnormSq_tconj, hr1]; linarith
    have hre := conj_re (rot b (w * k b)) p hp
    have hmove : tmul (tmul (wturn k l) (rot b (w * k b)))
        (tmul (tconj (rot b (w * k b))) (tmul p (rot b (w * k b))))
        = tmul (tmul (wturn k l) p) (rot b (w * k b)) := by
      rw [tmul_assoc, ← tmul_assoc (rot b _) (tconj _), tmul_tconj _ hr1, tone_tmul, tmul_assoc]
    by_cases hb : b = a
    · subst hb
      obtain ⟨h1, h2⟩ := add_axisVec_le b w _ _ (weightOn_nonneg b l) hre hn'
      refine ⟨_, h1, by rw [weightOn_cons]; simpa using h2, ?_⟩
      have h := hd.mul (rot_deriv b w (k b))
      have e : (fun x => wturn (Function.update k b x) (⟨b, w⟩ :: l))
          = fun x => tmul (wturn (Function.update k b x) l) (rot b (w * x)) := by
        funext x; simp only [wturn, Function.update_self]
      rw [e]
      convert h using 1
      simp only [Function.update_eq_self, wturn]
      rw [← hmove, ← tmul_assoc]
      ext <;> simp only [tmul, tadd] <;> ring
    · refine ⟨_, hre, by rw [weightOn_cons]; simpa [hb] using hn', ?_⟩
      have e : (fun x => wturn (Function.update k a x) (⟨b, w⟩ :: l))
          = fun x => tmul (wturn (Function.update k a x) l) (rot b (w * k b)) := by
        funext x; simp only [wturn, Function.update_of_ne hb]
      have hc : TDeriv (fun _ : ℝ => rot b (w * k b)) ⟨0, 0, 0, 0⟩ (k a) :=
        ⟨hasDerivAt_const _ _, hasDerivAt_const _ _, hasDerivAt_const _ _, hasDerivAt_const _ _⟩
      have h := hd.mul hc
      rw [e]
      convert h using 1
      simp only [wturn]
      rw [hmove]
      ext <;> simp only [tmul, tadd] <;> ring

/-! ## 3. The bound -/

/-- The half-trace's slope along an axis is bounded by the weights on it: `(∂_a F)² ≤ J_a² (1 - F²)`. -/
theorem halfTrace_slope_sq_le (l : List WStep) (k : Axis → ℝ) (a : Axis) :
    ∃ D : ℝ, HasDerivAt (fun x => (wturn (Function.update k a x) l).re) D (k a) ∧
      D ^ 2 ≤ weightOn a l ^ 2 * (1 - (wturn k l).re ^ 2) := by
  obtain ⟨p, hp, hn, hd⟩ := turn_deriv k a l
  refine ⟨_, hd.1, ?_⟩
  have hq := tnormSq_wturn k l
  simp only [tnormSq, hp] at hq hn
  generalize wturn k l = q at hq
  have e1 : 1 - q.re ^ 2 = q.i ^ 2 + q.j ^ 2 + q.k ^ 2 := by linarith
  have cs : (q.i * p.i + q.j * p.j + q.k * p.k) ^ 2
      ≤ (p.i ^ 2 + p.j ^ 2 + p.k ^ 2) * (q.i ^ 2 + q.j ^ 2 + q.k ^ 2) := by
    nlinarith [sq_nonneg (q.i * p.j - q.j * p.i), sq_nonneg (q.i * p.k - q.k * p.i),
      sq_nonneg (q.j * p.k - q.k * p.j)]
  have hm := mul_le_mul_of_nonneg_right (show p.i ^ 2 + p.j ^ 2 + p.k ^ 2 ≤ weightOn a l ^ 2 by linarith)
    (show 0 ≤ q.i ^ 2 + q.j ^ 2 + q.k ^ 2 by positivity)
  rw [e1]
  have e2 : (tmul q p).re ^ 2 = (q.i * p.i + q.j * p.j + q.k * p.k) ^ 2 := by
    simp only [tmul, hp]; ring
  rw [e2]
  exact cs.trans hm

/-- The quasi-energy's slope from the half-trace's: if `D² ≤ J² (1 - F²)` then `|∂ arccos F| ≤ J`. -/
theorem arccos_slope_le {f : ℝ → ℝ} {D J x : ℝ} (hf : HasDerivAt f D x) (hJ : 0 ≤ J)
    (hD : D ^ 2 ≤ J ^ 2 * (1 - f x ^ 2)) (h : f x ^ 2 < 1) :
    HasDerivAt (fun y => arccos (f y)) (-(1 / √(1 - f x ^ 2)) * D) x ∧ |-(1 / √(1 - f x ^ 2)) * D| ≤ J := by
  have h1 : f x ≠ -1 := by intro e; rw [e] at h; norm_num at h
  have h2 : f x ≠ 1 := by intro e; rw [e] at h; norm_num at h
  refine ⟨(hasDerivAt_arccos h1 h2).comp x hf, ?_⟩
  have hpos : 0 < 1 - f x ^ 2 := by linarith
  have hs : 0 < √(1 - f x ^ 2) := sqrt_pos.mpr hpos
  rw [abs_mul, abs_neg, abs_of_pos (by positivity), one_div, inv_mul_le_iff₀ hs]
  apply abs_le_of_sq_le_sq _ (by positivity)
  rw [mul_pow, sq_sqrt hpos.le]
  linarith

/-- **One speed limit for every list.** Where the half-trace is not `±1`, the quasi-energy's slope along axis `a`
    is at most the summed weights on `a`. -/
theorem speed_le (l : List WStep) (k : Axis → ℝ) (a : Axis) (h : (wturn k l).re ^ 2 < 1) :
    ∃ v : ℝ, HasDerivAt (fun x => Real.arccos ((wturn (Function.update k a x) l).re)) v (k a) ∧
      |v| ≤ weightOn a l := by
  obtain ⟨D, hD, hle⟩ := halfTrace_slope_sq_le l k a
  have e : (wturn (Function.update k a (k a)) l).re = (wturn k l).re := by rw [Function.update_eq_self]
  exact ⟨_, arccos_slope_le hD (weightOn_nonneg a l) (by rw [e]; exact hle) (by rw [e]; exact h)⟩

/-- **The limit wherever the quasi-energy has a slope**, the points `F = ±1` included: there `ω` is `0` or `π`, an
    end of its range, so a slope that exists is zero. -/
theorem speed_le_of_hasDerivAt (l : List WStep) (k : Axis → ℝ) (a : Axis) (v : ℝ)
    (hv : HasDerivAt (fun x => Real.arccos ((wturn (Function.update k a x) l).re)) v (k a)) :
    |v| ≤ weightOn a l := by
  by_cases h : (wturn k l).re ^ 2 < 1
  · obtain ⟨v', hv', hle⟩ := speed_le l k a h
    rwa [hv.unique hv']
  · have hv0 : v = 0 := by
      have hn : (wturn k l).re ^ 2 ≤ 1 := by
        have := tnormSq_wturn k l
        simp only [tnormSq] at this
        nlinarith [sq_nonneg (wturn k l).i, sq_nonneg (wturn k l).j, sq_nonneg (wturn k l).k]
      have h1 : (wturn k l).re ^ 2 = 1 := le_antisymm hn (not_lt.mp h)
      have hself : (wturn (Function.update k a (k a)) l).re = (wturn k l).re := by rw [Function.update_eq_self]
      rcases (show (wturn k l).re = 1 ∨ (wturn k l).re = -1 from by simpa using h1) with e | e
      · refine IsLocalMin.hasDerivAt_eq_zero (Filter.Eventually.of_forall fun y => ?_) hv
        simp only [hself, e, arccos_one]
        exact arccos_nonneg _
      · refine IsLocalMax.hasDerivAt_eq_zero (Filter.Eventually.of_forall fun y => ?_) hv
        simp only [hself, e, arccos_neg_one]
        exact arccos_le_pi _
    rw [hv0, abs_zero]; exact weightOn_nonneg a l

/-- A list of `N` cells on axis `a` moves at most one cell a frame along it. -/
theorem speed_per_frame_le_one (l : List WStep) (k : Axis → ℝ) (a : Axis) (N : ℝ) (hN : 0 < N)
    (hl : weightOn a l = N) (h : (wturn k l).re ^ 2 < 1) :
    ∃ v : ℝ, HasDerivAt (fun x => Real.arccos ((wturn (Function.update k a x) l).re)) v (k a) ∧ |v / N| ≤ 1 := by
  obtain ⟨v, hv, hle⟩ := speed_le l k a h
  refine ⟨v, hv, ?_⟩
  rw [abs_div, abs_of_pos hN, div_le_one hN, ← hl]; exact hle

/-! ## 4. The bound is attained on the axis -/

/-- The momentum `x` along axis `a`, and none along the others. -/
def onAxis (a : Axis) (x : ℝ) : Axis → ℝ := fun b => if b = a then x else 0

/-- On the axis a list with no negative weight on it is one turn by the summed weight. -/
theorem wturn_onAxis (l : List WStep) (a : Axis) (x : ℝ) (hl : ∀ s ∈ l, s.axis = a → 0 ≤ s.weight) :
    wturn (onAxis a x) l = rot a (weightOn a l * x) := by
  induction l with
  | nil => rw [weightOn_nil, zero_mul, rot_zero_angle]; rfl
  | cons s l ih =>
    rw [wturn, ih fun t ht => hl t (List.mem_cons_of_mem s ht), weightOn_cons]
    by_cases h : s.axis = a
    · rw [ite_eq_left h, abs_of_nonneg (hl s List.mem_cons_self h), h, rot_add]
      congr 1; simp only [onAxis, ite_true]; ring
    · have e : onAxis a x s.axis = 0 := ite_eq_right h
      rw [ite_eq_right h, e, mul_zero, rot_zero_angle, tmul_tone, zero_add]

theorem rot_re : ∀ (a : Axis) (θ : ℝ), (rot a θ).re = cos θ
  | ⟨0, _⟩, _ => rfl
  | ⟨1, _⟩, _ => rfl
  | ⟨2, _⟩, _ => rfl

theorem update_onAxis (a : Axis) (x y : ℝ) : Function.update (onAxis a x) a y = onAxis a y := by
  funext b
  by_cases h : b = a
  · subst h; simp [onAxis]
  · simp [onAxis, h]

/-- The slope of `arccos (cos (J y))` has absolute value `J` where `sin (J x) ≠ 0`. -/
theorem arccos_cos_slope (J x : ℝ) (hJ : 0 ≤ J) (hs : sin (J * x) ≠ 0) :
    ∃ v : ℝ, HasDerivAt (fun y => arccos (cos (J * y))) v x ∧ |v| = J := by
  have hd : HasDerivAt (fun y => cos (J * y)) (-(sin (J * x) * J)) x := by
    simpa using ((hasDerivAt_id x).const_mul J).cos
  have e : 1 - cos (J * x) ^ 2 = sin (J * x) ^ 2 := by linarith [sin_sq_add_cos_sq (J * x)]
  have hpos : 0 < sin (J * x) ^ 2 := by positivity
  have hlt : cos (J * x) ^ 2 < 1 := by linarith
  refine ⟨_, (arccos_slope_le hd hJ (by rw [e]; nlinarith) hlt).1, ?_⟩
  rw [e, sqrt_sq_eq_abs]
  have ha : |sin (J * x)| ≠ 0 := abs_ne_zero.mpr hs
  rw [abs_mul, abs_neg, abs_neg, abs_mul, abs_of_nonneg hJ, abs_div, abs_abs, abs_one]
  field_simp

/-- **The limit is attained on the axis**, for every list with no negative weight on it. -/
theorem speed_attained (l : List WStep) (a : Axis) (x : ℝ) (hl : ∀ s ∈ l, s.axis = a → 0 ≤ s.weight)
    (hs : sin (weightOn a l * x) ≠ 0) :
    ∃ v : ℝ, HasDerivAt (fun y => Real.arccos ((wturn (Function.update (onAxis a x) a y) l).re)) v (onAxis a x a) ∧
      |v| = weightOn a l := by
  have e : (fun y => Real.arccos ((wturn (Function.update (onAxis a x) a y) l).re))
      = fun y => arccos (cos (weightOn a l * y)) := by
    funext y; rw [update_onAxis, wturn_onAxis l a y hl, rot_re]
  have e2 : onAxis a x a = x := ite_eq_left rfl
  rw [e, e2]
  exact arccos_cos_slope _ x (weightOn_nonneg a l) hs

/-! ## 5. The spine's lists: natural sizes, half-cells -/

/-- The summed sizes on one axis, in half-cells. -/
def sizeOn (a : Axis) (l : List SubStep) : ℕ := ((l.filter fun s => s.axis = a).map fun s => s.size).sum

/-- A list of the spine as a weighted list. -/
def toW (l : List SubStep) : List WStep := l.map fun s => ⟨s.axis, s.size⟩

theorem wturn_toW (h : Axis → ℝ) (l : List SubStep) : wturn h (toW l) = wave h l := by
  induction l with
  | nil => rfl
  | cons s l ih =>
    show tmul (wturn h (toW l)) _ = tmul (wave h l) _
    rw [ih]; rfl

theorem weightOn_toW (a : Axis) (l : List SubStep) : weightOn a (toW l) = sizeOn a l := by
  induction l with
  | nil => simp [toW, weightOn, sizeOn]
  | cons s l ih =>
    show weightOn a (⟨s.axis, s.size⟩ :: toW l) = _
    rw [weightOn_cons, ih]
    by_cases h : s.axis = a <;> simp [sizeOn, h]

/-- **Nothing outruns the summed sizes**, for every list of sub-steps (every cut, every reading, every offset). -/
theorem cut_speed_le (l : List SubStep) (h : Axis → ℝ) (a : Axis) (hne : (wave h l).re ^ 2 < 1) :
    ∃ v : ℝ, HasDerivAt (fun x => Real.arccos ((wave (Function.update h a x) l).re)) v (h a) ∧
      |v| ≤ sizeOn a l := by
  have := speed_le (toW l) h a (by rwa [wturn_toW])
  simpa only [wturn_toW, weightOn_toW] using this

/-- Two half-cells on every axis: one cell a frame. -/
theorem frame_sizeOn (r : Fin 3) (a : Axis) : sizeOn a (frame r) = 2 := by
  fin_cases r <;> fin_cases a <;> rfl

/-- Three frames. -/
theorem beat_sizeOn (a : Axis) : sizeOn a beat = 6 := by
  fin_cases a <;> rfl

theorem toW_nonneg (l : List SubStep) (a : Axis) : ∀ s ∈ toW l, s.axis = a → 0 ≤ s.weight := by
  intro s hs _
  obtain ⟨t, _, rfl⟩ := List.mem_map.mp hs
  exact Nat.cast_nonneg _

/-- On the axis the walk is one turn by the summed size, so the bound is attained there. -/
theorem axis_trace (l : List SubStep) (a : Axis) (x : ℝ) :
    (wave (fun b => if b = a then x else 0) l).re = Real.cos ((sizeOn a l : ℝ) * x) := by
  have := wturn_onAxis (toW l) a x (toW_nonneg l a)
  rw [wturn_toW, weightOn_toW] at this
  show (wave (onAxis a x) l).re = _
  rw [this, rot_re]

/-- **The bound is attained**: at momentum `x` along axis `a` alone, where `sin (J x) ≠ 0`, the slope of the
    quasi-energy along `a` exists and has absolute value exactly the summed size `J`. -/
theorem cut_speed_attained (l : List SubStep) (a : Axis) (x : ℝ) (hs : Real.sin ((sizeOn a l : ℝ) * x) ≠ 0) :
    ∃ v : ℝ, HasDerivAt
        (fun y => Real.arccos ((wave (Function.update (fun b => if b = a then x else 0) a y) l).re)) v x ∧
      |v| = sizeOn a l := by
  have := speed_attained (toW l) a x (toW_nonneg l a) (by rwa [weightOn_toW])
  have e2 : onAxis a x a = x := ite_eq_left rfl
  simp only [wturn_toW, weightOn_toW, e2] at this
  exact this

/-! ## 6. The offset family, component by component -/

/-- The inner-offset frame as a weighted list, in cells. -/
def innerW (d : ℝ) : List WStep := [⟨0, 1 / 2⟩, ⟨1, 1 / 2 - d⟩, ⟨2, 1⟩, ⟨1, 1 / 2 + d⟩, ⟨0, 1 / 2⟩]

/-- It is `OffsetRigidity.innerFrame`. -/
theorem wturn_innerW (d : ℝ) (k : Axis → ℝ) :
    wturn k (innerW d) = OffsetRigidity.innerFrame d (k 0) (k 1) (k 2) := by
  have e : 1 / 2 * k 0 = k 0 / 2 := by ring
  show tmul (tmul (tmul (tmul (tmul tone _) _) _) _) _ = _
  simp only [OffsetRigidity.innerFrame, tone_tmul, tmul_assoc, one_mul, e]

theorem wturn_innerW_re (d : ℝ) (k : Axis → ℝ) :
    (wturn k (innerW d)).re = OffsetRigidity.F d (k 0) (k 1) (k 2) := by
  rw [wturn_innerW, OffsetRigidity.innerFrame_re]

/-- Its weights: one cell on the outer axis, `max 1 (2 |d|)` on the split one, one cell on the middle one. -/
theorem weightOn_innerW (d : ℝ) :
    weightOn 0 (innerW d) = 1 ∧ weightOn 1 (innerW d) = max 1 (2 * |d|) ∧ weightOn 2 (innerW d) = 1 := by
  refine ⟨?_, ?_, ?_⟩
  · simp [innerW, weightOn_cons, weightOn_nil]; norm_num
  · have e : weightOn 1 (innerW d) = |1 / 2 - d| + |1 / 2 + d| := by
      simp [innerW, weightOn_cons, weightOn_nil]
    rw [e]
    rcases abs_cases (1 / 2 - d) with h1 | h1 <;> rcases abs_cases (1 / 2 + d) with h2 | h2 <;>
      rcases abs_cases d with h3 | h3 <;> rcases max_cases 1 (2 * |d|) with h4 | h4 <;> linarith
  · simp [innerW, weightOn_cons, weightOn_nil]

/-- **Single components on the offset family**: where `F_d² < 1`, one cell a frame on the outer and the middle
    axis, `max 1 (2 |d|)` on the split one. -/
theorem component_bound (d k0 k1 k2 : ℝ) (h : OffsetRigidity.F d k0 k1 k2 ^ 2 < 1) :
    (∃ v, HasDerivAt (fun x => Real.arccos (OffsetRigidity.F d x k1 k2)) v k0 ∧ |v| ≤ 1) ∧
    (∃ v, HasDerivAt (fun y => Real.arccos (OffsetRigidity.F d k0 y k2)) v k1 ∧ |v| ≤ max 1 (2 * |d|)) ∧
    (∃ v, HasDerivAt (fun z => Real.arccos (OffsetRigidity.F d k0 k1 z)) v k2 ∧ |v| ≤ 1) := by
  obtain ⟨w0, w1, w2⟩ := weightOn_innerW d
  have hk : (wturn ![k0, k1, k2] (innerW d)).re ^ 2 < 1 := by rw [wturn_innerW_re]; exact h
  have s0 := speed_le (innerW d) ![k0, k1, k2] 0 hk
  have s1 := speed_le (innerW d) ![k0, k1, k2] 1 hk
  have s2 := speed_le (innerW d) ![k0, k1, k2] 2 hk
  rw [w0] at s0; rw [w1] at s1; rw [w2] at s2
  simp only [wturn_innerW_re] at s0 s1 s2
  refine ⟨?_, ?_, ?_⟩
  · simpa using s0
  · simpa using s1
  · simpa using s2

/-- In particular no component exceeds one cell a frame when `|d| ≤ 1/2`. -/
theorem component_bound_one (d k0 k1 k2 : ℝ) (hd : |d| ≤ 1 / 2) (h : OffsetRigidity.F d k0 k1 k2 ^ 2 < 1) :
    (∃ v, HasDerivAt (fun x => Real.arccos (OffsetRigidity.F d x k1 k2)) v k0 ∧ |v| ≤ 1) ∧
    (∃ v, HasDerivAt (fun y => Real.arccos (OffsetRigidity.F d k0 y k2)) v k1 ∧ |v| ≤ 1) ∧
    (∃ v, HasDerivAt (fun z => Real.arccos (OffsetRigidity.F d k0 k1 z)) v k2 ∧ |v| ≤ 1) := by
  have := component_bound d k0 k1 k2 h
  rwa [max_eq_left (by linarith)] at this

end

end CIRISHolon.SpeedEveryList
