/-
CIRISHolon.Fast — slow motions on the lowest count of the fast ones.

A water's arms ring twenty times faster than the water turns. The kernel holds
the arms in their lowest count at every place of the slow bodies, and walks the
slow bodies on the energy of that count. This file proves what that energy is
to the whole, on any finite grid of slow places `X` with any finite set of fast
states `F`.

* `slow_never_negative` — the slow motion's own energy, a sum of squares of
  differences between places, is never negative.
* `length_moves_less`   — the length of a state differs between two places by no
  more than the state does.
* `floor`               — the energy of the whole, slow and fast together, is at
  least the energy of the slow bodies alone on the fast ones' lowest level. So
  the kernel's energy is a floor of the whole, and never over it.
* `held`                — a state whose fast part does not turn between places
  meets the floor exactly.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.BigOperators.Ring.Multiset
import Mathlib.Algebra.BigOperators.Ring.List
import Mathlib.Algebra.BigOperators.Ring.Nat
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Positivity
import Mathlib.Tactic.Ring

namespace CIRISHolon.Fast

open Finset

variable {X F : Type*} [Fintype X] [Fintype F]

/-- The slow motion's energy of a state `ψ`: between two places the state's
    difference, squared, by a weight `w x y` that grows as the slow body is
    light. -/
noncomputable def slow (w : X → X → ℝ) (ψ : X → F → ℝ) : ℝ :=
  ∑ x, ∑ y, w x y * ∑ f, (ψ x f - ψ y f) ^ 2

/-- The same for a slow body with nothing fast on it. -/
noncomputable def bare (w : X → X → ℝ) (n : X → ℝ) : ℝ :=
  ∑ x, ∑ y, w x y * (n x - n y) ^ 2

/-- The fast motions' energy, the slow bodies held at `x`. -/
noncomputable def fast (h : X → F → F → ℝ) (ψ : X → F → ℝ) : ℝ :=
  ∑ x, ∑ f, ∑ g, ψ x f * h x f g * ψ x g

theorem slow_never_negative (w : X → X → ℝ) (hw : ∀ x y, 0 ≤ w x y) (ψ : X → F → ℝ) :
    0 ≤ slow w ψ :=
  sum_nonneg fun x _ => sum_nonneg fun y _ =>
    mul_nonneg (hw x y) (sum_nonneg fun _ _ => sq_nonneg _)

/-- **A state's length moves by no more than the state.** `a` and `b` are the
    lengths, given by their squares. -/
theorem length_moves_less (u v : F → ℝ) (a b : ℝ) (ha : 0 ≤ a) (hb : 0 ≤ b)
    (hu : a ^ 2 = ∑ f, u f ^ 2) (hv : b ^ 2 = ∑ f, v f ^ 2) :
    (a - b) ^ 2 ≤ ∑ f, (u f - v f) ^ 2 := by
  have dot : ∑ f, u f * v f ≤ a * b := by
    have none (p q : F → ℝ) (hp : ∑ f, p f ^ 2 = 0) : ∑ f, p f * q f = 0 := by
      have z : ∀ f ∈ univ, p f ^ 2 = 0 := (sum_eq_zero_iff_of_nonneg fun f _ => sq_nonneg _).mp hp
      exact sum_eq_zero fun f hf => by rw [pow_eq_zero_iff two_ne_zero |>.mp (z f hf), zero_mul]
    rcases ha.eq_or_lt with a0 | apos
    · rw [none u v (by rw [← hu, ← a0]; ring), ← a0, zero_mul]
    rcases hb.eq_or_lt with b0 | bpos
    · have : ∑ f, u f * v f = ∑ f, v f * u f := sum_congr rfl fun f _ => mul_comm _ _
      rw [this, none v u (by rw [← hv, ← b0]; ring), ← b0, mul_zero]
    have sq : 0 ≤ ∑ f, (b * u f - a * v f) ^ 2 := sum_nonneg fun f _ => sq_nonneg _
    have open_ : ∑ f, (b * u f - a * v f) ^ 2
        = b ^ 2 * ∑ f, u f ^ 2 - 2 * (a * b) * ∑ f, u f * v f + a ^ 2 * ∑ f, v f ^ 2 := by
      rw [mul_sum, mul_sum, mul_sum, ← sum_sub_distrib, ← sum_add_distrib]
      exact sum_congr rfl fun f _ => by ring
    rw [open_, ← hu, ← hv] at sq
    have pos : 0 < a * b := mul_pos apos bpos
    by_contra lt
    push_neg at lt
    nlinarith
  have split : ∑ f, (u f - v f) ^ 2 = ∑ f, u f ^ 2 - 2 * ∑ f, u f * v f + ∑ f, v f ^ 2 := by
    rw [mul_sum, ← sum_sub_distrib, ← sum_add_distrib]
    exact sum_congr rfl fun f _ => by ring
  rw [split, ← hu, ← hv]
  nlinarith

/-- **The floor.** `e x` is a floor of the fast motions at `x`, their lowest
    level, and `n x` is the length of the state there. The whole has at least
    the energy of a slow body of amplitude `n` that walks on `e`. -/
theorem floor (w : X → X → ℝ) (hw : ∀ x y, 0 ≤ w x y) (h : X → F → F → ℝ) (e : X → ℝ)
    (he : ∀ x (φ : F → ℝ), e x * ∑ f, φ f ^ 2 ≤ ∑ f, ∑ g, φ f * h x f g * φ g)
    (ψ : X → F → ℝ) (n : X → ℝ) (hn : ∀ x, 0 ≤ n x) (hnn : ∀ x, n x ^ 2 = ∑ f, ψ x f ^ 2) :
    bare w n + ∑ x, e x * n x ^ 2 ≤ slow w ψ + fast h ψ := by
  apply add_le_add
  · exact sum_le_sum fun x _ => sum_le_sum fun y _ =>
      mul_le_mul_of_nonneg_left (length_moves_less _ _ _ _ (hn x) (hn y) (hnn x) (hnn y)) (hw x y)
  · refine sum_le_sum fun x _ => ?_
    rw [hnn x]
    exact he x (ψ x)

/-- **Where the fast state does not turn, the floor is met.** One fast state
    `φ` of length one that is the lowest at every place. -/
theorem held (w : X → X → ℝ) (h : X → F → F → ℝ) (e : X → ℝ) (φ : F → ℝ)
    (one : ∑ f, φ f ^ 2 = 1) (low : ∀ x, ∑ f, ∑ g, φ f * h x f g * φ g = e x) (n : X → ℝ) :
    slow w (fun x f => n x * φ f) + fast h (fun x f => n x * φ f)
      = bare w n + ∑ x, e x * n x ^ 2 := by
  unfold slow fast bare
  congr 1
  · refine sum_congr rfl fun x _ => sum_congr rfl fun y _ => ?_
    have : ∑ f, (n x * φ f - n y * φ f) ^ 2 = (n x - n y) ^ 2 * ∑ f, φ f ^ 2 := by
      rw [mul_sum]; exact sum_congr rfl fun f _ => by ring
    rw [this, one, mul_one]
  · refine sum_congr rfl fun x _ => ?_
    rw [← low x, sum_mul]
    refine sum_congr rfl fun f _ => ?_
    rw [sum_mul]
    exact sum_congr rfl fun g _ => by ring

end CIRISHolon.Fast
