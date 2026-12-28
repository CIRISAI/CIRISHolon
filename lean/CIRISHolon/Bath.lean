/-
CIRISHolon.Bath — the bath's draw in the middle of the move, and why not at the step's end.

A walker on a spring is walked in steps of the length `t`. Its place is `x` and its
velocity is `v`. The spring is `w²`, the mass is 1 and the bath's temperature is
`V = kT/m`. A step has three kinds of parts: the kick, the move and the bath's draw.
Each part is a linear map of the place and the velocity, and the bath's draw adds a
draw of its own. So each part acts on the three second moments
`(a, b, c) = (⟨x²⟩, ⟨x v⟩, ⟨v²⟩)`, the moments. This file proves which moments a step
keeps with the bath's draw in the middle of the move, and which it keeps with the
bath's draw at the step's end.

* `draw_keeps` — the bath's draw changes nothing where the velocity holds the bath's
  temperature and does not go with the place.
* `mid_keeps` — for `w ≠ 0` a step with the bath's draw in the middle of the move
  keeps the moments `mid`, at every step `t` and every factor `e`.
* `mid_place` — the places at the step, where the kick falls, then hold the bath's
  temperature: their moment is `V/w²`.
* `mid_speed` — the velocity in the middle of the move holds the bath's temperature.
* `free_keeps` — for `w ≠ 0` and with no bath, the kick and the move keep the moments
  `(V/w², V t/2, V)`. The place and the half step's velocity hold one temperature.
* `end_moves` — the bath's draw at the step's end breaks those moments. It keeps them
  exactly where `e = 1` or `V t = 0`.
* `end_place` — for `t ≠ 0` and `e ≠ 1` the moments `(a, b, c)` that a step keeps with
  the bath's draw at its end have `a w² (2 (1 + e) − (w t)²) = (1 + e)² V`.
* `end_place_iff` — so for `w ≠ 0` and `V ≠ 0` too, their places hold the bath's
  temperature, `a = V/w²`, exactly where `1 − e² = (w t)²`.
* `end_misses` — off that one curve the bath's draw at the step's end draws the
  places at another temperature.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.LinearCombination
import Mathlib.Tactic.Ring

namespace CIRISHolon.Bath

/-! ### The parts of a step -/

/-- The kick: the velocity gains `−w² t x`. -/
def kick (w t : ℝ) : ℝ × ℝ × ℝ → ℝ × ℝ × ℝ
  | (a, b, c) => (a, b - w ^ 2 * t * a, c - 2 * w ^ 2 * t * b + w ^ 4 * t ^ 2 * a)

/-- The move: the place gains `h v`. -/
def move (h : ℝ) : ℝ × ℝ × ℝ → ℝ × ℝ × ℝ
  | (a, b, c) => (a + 2 * h * b + h ^ 2 * c, b + h * c, c)

/-- The bath's draw: the velocity becomes `e v` plus a draw of its own, of mean 0 and
    variance `(1 − e²) V`. -/
def draw (e V : ℝ) : ℝ × ℝ × ℝ → ℝ × ℝ × ℝ
  | (a, b, c) => (a, e * b, e ^ 2 * c + (1 - e ^ 2) * V)

/-- The moments in the middle of the move, before the bath's draw: the velocity holds
    the bath's temperature and does not go with the place. -/
noncomputable def mid (w t V : ℝ) : ℝ × ℝ × ℝ := (V / w ^ 2 * (1 - (w * t / 2) ^ 2), 0, V)

/-- A step with the bath's draw in the middle of the move. From the middle, before the
    draw, it goes round to the middle again: the bath's draw, half of the move, the
    kick and half of the move. -/
noncomputable def stepMid (w t e V : ℝ) (m : ℝ × ℝ × ℝ) : ℝ × ℝ × ℝ :=
  move (t / 2) (kick w t (move (t / 2) (draw e V m)))

/-- A step with the bath's draw at its end: the kick, the whole move and the bath's
    draw. -/
def stepEnd (w t e V : ℝ) (m : ℝ × ℝ × ℝ) : ℝ × ℝ × ℝ :=
  draw e V (move t (kick w t m))

/-! ### The bath's draw in the middle of the move -/

/-- **The bath's draw changes nothing where the velocity holds the bath's temperature
    and does not go with the place.** -/
theorem draw_keeps (e V a : ℝ) : draw e V (a, 0, V) = (a, 0, V) := by
  refine Prod.ext ?_ (Prod.ext ?_ ?_) <;> simp only [draw] <;> ring

/-- **With the bath's draw in the middle of the move a step keeps the moments `mid`**,
    at every step `t` and every factor `e`. -/
theorem mid_keeps {w : ℝ} (hw : w ≠ 0) (t e V : ℝ) :
    stepMid w t e V (mid w t V) = mid w t V := by
  refine Prod.ext ?_ (Prod.ext ?_ ?_) <;> simp only [stepMid, mid, draw, move, kick] <;>
    field_simp <;> ring

/-- **The places at the step hold the bath's temperature.** After the bath's draw and
    half of the move their moment is `V/w²`, at every step `t` and every factor `e`. -/
theorem mid_place {w : ℝ} (hw : w ≠ 0) (t e V : ℝ) :
    (move (t / 2) (draw e V (mid w t V))).1 = V / w ^ 2 := by
  simp only [mid, draw, move]
  field_simp
  ring

/-- The velocity in the middle of the move holds the bath's temperature. -/
theorem mid_speed (w t V : ℝ) : (mid w t V).2.2 = V := rfl

/-! ### No bath, and the bath's draw at the step's end -/

/-- **With no bath the kick and the move keep the moments `(V/w², V t/2, V)`.** The
    place and the half step's velocity hold one temperature. -/
theorem free_keeps {w : ℝ} (hw : w ≠ 0) (t V : ℝ) :
    move t (kick w t (V / w ^ 2, V * t / 2, V)) = (V / w ^ 2, V * t / 2, V) := by
  refine Prod.ext ?_ (Prod.ext ?_ ?_) <;> simp only [kick, move] <;> field_simp <;> ring

/-- **The bath's draw at the step's end breaks those moments unless it does nothing.**
    It keeps them exactly where `e = 1` or `V t = 0`. -/
theorem end_moves (e V t a : ℝ) :
    draw e V (a, V * t / 2, V) = (a, V * t / 2, V) ↔ e = 1 ∨ V * t = 0 := by
  have key : draw e V (a, V * t / 2, V) = (a, V * t / 2, V) ↔ (e - 1) * (V * t) = 0 := by
    simp only [draw, Prod.mk.injEq, true_and]
    constructor
    · rintro ⟨h, -⟩
      linear_combination 2 * h
    · intro h
      exact ⟨by linear_combination h / 2, by ring⟩
  rw [key, mul_eq_zero, sub_eq_zero]

/-- **The places that a step keeps with the bath's draw at its end.** Where it keeps
    the moments `(a, b, c)`, `a w² (2 (1 + e) − (w t)²) = (1 + e)² V`. -/
theorem end_place {w t e V a b c : ℝ} (ht : t ≠ 0) (he : e ≠ 1)
    (h : stepEnd w t e V (a, b, c) = (a, b, c)) :
    a * w ^ 2 * (2 * (1 + e) - (w * t) ^ 2) = (1 + e) ^ 2 * V := by
  simp only [stepEnd, kick, move, draw, Prod.mk.injEq] at h
  obtain ⟨h1, h2, h3⟩ := h
  -- `b₁` and `c₁` are the moments after the kick
  generalize hb : b - w ^ 2 * t * a = b₁ at h1 h2
  generalize hc : c - 2 * w ^ 2 * t * b + w ^ 4 * t ^ 2 * a = c₁ at h1 h2 h3
  have k1 : 2 * b₁ + t * c₁ = 0 := mul_left_cancel₀ ht (by linear_combination h1)
  have k2 : b = e * t * c₁ / 2 := by linear_combination e / 2 * k1 - h2
  have k3 : w ^ 2 * a = (1 + e) * c₁ / 2 :=
    mul_left_cancel₀ ht (by linear_combination k2 - k1 / 2 - hb)
  have k4 : c₁ * (1 + e - (w * t) ^ 2 / 2) = (1 + e) * V :=
    mul_left_cancel₀ (sub_ne_zero.2 he.symm)
      (by linear_combination w ^ 2 * t ^ 2 * k3 - 2 * w ^ 2 * t * k2 - h3 - hc)
  linear_combination (2 * (1 + e) - (w * t) ^ 2) * k3 + (1 + e) * k4

/-- **With the bath's draw at the step's end the places hold the bath's temperature on
    one curve only**: exactly where `1 − e² = (w t)²`. -/
theorem end_place_iff {w t e V a b c : ℝ} (hw : w ≠ 0) (ht : t ≠ 0) (he : e ≠ 1)
    (hV : V ≠ 0) (h : stepEnd w t e V (a, b, c) = (a, b, c)) :
    a = V / w ^ 2 ↔ 1 - e ^ 2 = (w * t) ^ 2 := by
  have k := end_place ht he h
  rw [eq_div_iff (pow_ne_zero 2 hw)]
  constructor
  · intro ha
    have k' : V * (2 * (1 + e) - (w * t) ^ 2) = V * (1 + e) ^ 2 := by
      linear_combination k - (2 * (1 + e) - (w * t) ^ 2) * ha
    linear_combination mul_left_cancel₀ hV k'
  · intro hc
    have he1 : 1 + e ≠ 0 := fun h0 => mul_ne_zero hw ht
      (pow_eq_zero_iff two_ne_zero |>.1 (by linear_combination (1 - e) * h0 - hc))
    exact mul_left_cancel₀ (pow_ne_zero 2 he1) (by linear_combination k - a * w ^ 2 * hc)

/-- Off that curve the bath's draw at the step's end draws the places at another
    temperature. -/
theorem end_misses {w t e V a b c : ℝ} (hw : w ≠ 0) (ht : t ≠ 0) (he : e ≠ 1)
    (hV : V ≠ 0) (h : stepEnd w t e V (a, b, c) = (a, b, c))
    (hc : 1 - e ^ 2 ≠ (w * t) ^ 2) : a ≠ V / w ^ 2 :=
  fun ha => hc ((end_place_iff hw ht he hV h).1 ha)

end CIRISHolon.Bath
