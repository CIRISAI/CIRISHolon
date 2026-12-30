/-
CIRISHolon.Looks — the third look is the clock.

A law that is stepped looks at its force now and then, and takes the straight
line between two looks for what lies between them. This file says what that
leaves out, and that no two looks can tell it.

* `dropped` — a step twice as long loses exactly what the middle one of three
  looks adds: half a step times the first look less twice the middle one more
  the last. Nothing else is lost and nothing is rounded.
* `two_are_blind`, `no_rule_of_two` — whatever the two outer looks are, the
  middle one can add anything. No rule takes the two and returns the third.
* `on_the_line` — it adds nothing exactly when it lies on the line of the two.
* `by_parts` — the third look of a sum is the sum of the parts' own, so every
  part of a force has a clock of its own.
* `quarter` — on a curve of the second degree half the step has a quarter of it.
* `over_a_walk`, `within` — over a walk the losses add, and a budget on each
  look is a budget on the walk.
* `doublings` — a step doubled `d` times loses the sum of `d` thirds.
* `beat_turns_back` — a beat, in which the slow part acts at its two ends and
  the quick part at every step between, is walked back by turning the
  velocities. A clock of its own gives a part no arrow of time.
* `same_pairs`, `no_test_of_pairs` — the same for a coarse cell. Two laws of
  three looks give every pair of looks the same odds. In one the first look
  adds nothing to what the middle one says of the last; in the other it settles
  it. So no test on pairs of looks says that a coarse cell may keep its own
  time. It is the Logos of `CIRISOntology/Core/Third.lean`, read in time.

What it does not say: how large a third look is, nor at which step a walk
begins to heat. Those are read on the walk, `engine/kernel/briefs/LOOKS.md`.

No `sorry`, no new axiom, no `native_decide`.
-/
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.BigOperators.Ring.Multiset
import Mathlib.Algebra.BigOperators.Ring.List
import Mathlib.Algebra.BigOperators.Ring.Nat
import Mathlib.Algebra.Group.Conj
import Mathlib.Algebra.Order.BigOperators.Group.Finset
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Data.Real.Basic
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring
import CIRISHolon.Object

namespace CIRISHolon.Looks

open Finset CIRISHolon.Object

noncomputable section

/-- What the third look adds to two. -/
def third (a b c : ℝ) : ℝ := a - 2 * b + c

/-- The work of a step `2 τ` that takes the line between its two ends. -/
def two (τ a c : ℝ) : ℝ := τ * (a + c)

/-- The work of the same time in two steps of `τ`. -/
def three (τ a b c : ℝ) : ℝ := τ / 2 * (a + b) + τ / 2 * (b + c)

/-- **The longer step loses exactly the third look.** -/
theorem dropped (τ a b c : ℝ) : two τ a c = three τ a b c + τ / 2 * third a b c := by
  unfold two three third; ring

/-- Whatever the two outer looks are, the middle one can add anything. -/
theorem two_are_blind (a c d : ℝ) : ∃ b, third a b c = d :=
  ⟨(a + c - d) / 2, by unfold third; ring⟩

/-- In the words of `Object.lean`: the third look does not factor through the two outer ones. -/
theorem open_over_two :
    NonFactoring (fun (k : Bool) (l : ℝ × ℝ × ℝ) => if k then l.1 else l.2.2)
      (fun l : ℝ × ℝ × ℝ => third l.1 l.2.1 l.2.2) := by
  refine ⟨(0, 0, 0), (0, 1, 0), ?_, ?_⟩
  · intro k; cases k <;> simp
  · simp only [third]; norm_num

/-- **No rule of two looks returns the third.** -/
theorem no_rule_of_two : ¬ ∃ g : ℝ → ℝ → ℝ, ∀ a b c, third a b c = g a c := by
  rintro ⟨g, hg⟩
  have h0 := hg 0 0 0
  have h1 := hg 0 1 0
  rw [← h0] at h1
  unfold third at h1
  norm_num at h1

/-- The third look adds nothing exactly when it lies on the line of the two. -/
theorem on_the_line (a b c : ℝ) : third a b c = 0 ↔ b = (a + c) / 2 := by
  unfold third; constructor <;> intro h <;> linarith

/-- Every part of a force has a third look of its own, and they add. -/
theorem by_parts {κ : Type*} (s : Finset κ) (a b c : κ → ℝ) :
    third (∑ k ∈ s, a k) (∑ k ∈ s, b k) (∑ k ∈ s, c k) = ∑ k ∈ s, third (a k) (b k) (c k) := by
  simp only [third, sum_add_distrib, sum_sub_distrib, mul_sum]

/-- On a curve of the second degree the third look is twice the curve's bend
    times the square of the step. -/
theorem on_a_curve (A B C t τ : ℝ) :
    third (A * (t - τ) ^ 2 + B * (t - τ) + C) (A * t ^ 2 + B * t + C)
      (A * (t + τ) ^ 2 + B * (t + τ) + C) = 2 * A * τ ^ 2 := by
  unfold third; ring

/-- Half the step has a quarter of it. -/
theorem quarter (A τ : ℝ) : 2 * A * (τ / 2) ^ 2 = 1 / 4 * (2 * A * τ ^ 2) := by ring

/-- Over a walk the losses add. -/
theorem over_a_walk (τ : ℝ) (f : ℕ → ℝ) (m : ℕ) :
    ∑ i ∈ range m, two τ (f (2 * i)) (f (2 * i + 2))
      = ∑ i ∈ range m, three τ (f (2 * i)) (f (2 * i + 1)) (f (2 * i + 2))
        + ∑ i ∈ range m, τ / 2 * third (f (2 * i)) (f (2 * i + 1)) (f (2 * i + 2)) := by
  rw [← sum_add_distrib]
  exact sum_congr rfl fun i _ => dropped τ _ _ _

/-- A budget on every third look is a budget on the walk. -/
theorem within (τ ε : ℝ) (hτ : 0 ≤ τ) (f : ℕ → ℝ) (m : ℕ)
    (h : ∀ i < m, |third (f (2 * i)) (f (2 * i + 1)) (f (2 * i + 2))| ≤ ε) :
    |∑ i ∈ range m, two τ (f (2 * i)) (f (2 * i + 2))
      - ∑ i ∈ range m, three τ (f (2 * i)) (f (2 * i + 1)) (f (2 * i + 2))| ≤ m * (τ / 2 * ε) := by
  rw [over_a_walk, add_sub_cancel_left]
  refine (abs_sum_le_sum_abs _ _).trans ?_
  have key : ∀ i ∈ range m,
      |τ / 2 * third (f (2 * i)) (f (2 * i + 1)) (f (2 * i + 2))| ≤ τ / 2 * ε := by
    intro i hi
    rw [abs_mul, abs_of_nonneg (by linarith : (0 : ℝ) ≤ τ / 2)]
    exact mul_le_mul_of_nonneg_left (h i (mem_range.mp hi)) (by linarith)
  calc _ ≤ ∑ _i ∈ range m, τ / 2 * ε := sum_le_sum key
    _ = m * (τ / 2 * ε) := by rw [sum_const, card_range, nsmul_eq_mul]

/-- **The ledger of the clocks.** A step doubled `d` times loses the sum of what
    each doubling lost. -/
theorem doublings (W : ℕ → ℝ) (d : ℕ) : W d = W 0 + ∑ j ∈ range d, (W (j + 1) - W j) := by
  rw [sum_range_sub]; ring

end

/-! ### The beat walks back -/

section beat
variable {G : Type*} [Group G]

/-- What is turned back by `r`. -/
def TurnsBack (r g : G) : Prop := r * g * r = g⁻¹

theorem turns_pow {r g : G} (hr : r * r = 1) (h : TurnsBack r g) (k : ℕ) : TurnsBack r (g ^ k) := by
  have hr' : r⁻¹ = r := inv_eq_of_mul_eq_one_right hr
  have e : r * g * r⁻¹ = g⁻¹ := by rw [hr']; exact h
  unfold TurnsBack
  calc r * g ^ k * r = r * g ^ k * r⁻¹ := by rw [hr']
    _ = (r * g * r⁻¹) ^ k := by rw [conj_pow]
    _ = (g ^ k)⁻¹ := by rw [e, inv_pow]

theorem turns_between {r a b : G} (hr : r * r = 1) (ha : TurnsBack r a) (hb : TurnsBack r b) :
    TurnsBack r (a * b * a) := by
  unfold TurnsBack at *
  calc r * (a * b * a) * r = r * a * (r * r) * b * (r * r) * a * r := by
        rw [hr]; simp only [mul_assoc, one_mul]
    _ = (r * a * r) * (r * b * r) * (r * a * r) := by simp only [mul_assoc]
    _ = (a * b * a)⁻¹ := by rw [ha, hb, mul_inv_rev, mul_inv_rev, mul_assoc]

/-- **A beat walks back.** The slow part's half push, `k` steps of the quick
    part's half push, travel, half push, and the slow part's half push again. -/
theorem beat_turns_back {r slow quick travel : G} (hr : r * r = 1) (hs : TurnsBack r slow)
    (hq : TurnsBack r quick) (ht : TurnsBack r travel) (k : ℕ) :
    TurnsBack r (slow * (quick * travel * quick) ^ k * slow) :=
  turns_between hr hs (turns_pow hr (turns_between hr hq ht) k)

end beat

/-! ### A coarse cell's own time -/

/-- Three looks at a cell that holds one of two things: the odds of what they show. -/
abbrev Law := Bool → Bool → Bool → ℚ

/-- Three fair coins. -/
def coins : Law := fun _ _ _ => 1 / 8

/-- Any two of the looks are fair coins, and the three are bound. -/
def bound : Law := fun a b c => if c = xor a b then 1 / 4 else 0

/-- The cell keeps its own time: given the middle look, the first adds nothing
    to what is known of the last. -/
def OwnTime (p : Law) : Prop :=
  ∀ a b c, p a b c * ∑ x, ∑ z, p x b z = (∑ z, p a b z) * ∑ x, p x b c

/-- What the pairs of looks show. -/
def pairs (p : Law) : (Bool → Bool → ℚ) × (Bool → Bool → ℚ) × (Bool → Bool → ℚ) :=
  (fun a b => ∑ c, p a b c, fun b c => ∑ a, p a b c, fun a c => ∑ b, p a b c)

theorem same_pairs : pairs bound = pairs coins := by
  unfold pairs bound coins
  refine Prod.ext ?_ (Prod.ext ?_ ?_) <;> funext x y <;> cases x <;> cases y <;>
    simp [Fintype.sum_bool] <;> norm_num

theorem coins_own : OwnTime coins := by
  intro a b c; simp [coins, Fintype.sum_bool]; norm_num

theorem bound_not_own : ¬ OwnTime bound := by
  intro h
  have := h true true true
  simp [bound, Fintype.sum_bool] at this

/-- **No test on pairs of looks says that a cell may keep its own time.** -/
theorem no_test_of_pairs :
    ¬ ∃ test : (Bool → Bool → ℚ) × (Bool → Bool → ℚ) × (Bool → Bool → ℚ) → Prop,
        ∀ p : Law, OwnTime p ↔ test (pairs p) := by
  rintro ⟨test, h⟩
  exact bound_not_own ((h bound).mpr (same_pairs ▸ (h coins).mp coins_own))

end CIRISHolon.Looks
