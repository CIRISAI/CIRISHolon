/-
TurnBranch: a turn that keeps the walk's half-turns of space is built on the centred branch (campaigns 131, 44).

The walk at a mode is a product of sub-steps, each a turn of the spin about one axis by its size times the mode's
angle along that axis. A half-turn of space about one axis sends the mode's angle to its negative along the other
two, and acts on the spin by a conjugation that sends each sub-step about those axes to its inverse.

A turned step reaches across cells, so its angle at a mode is taken on a branch: a choice, for each of the six
copies of a word, of the whole number of the copy. A window is six whole numbers in a row.

What is proved:

* `halfturn_keeps_walk`: if the angle on every axis is odd where the half-turn flips that axis, the walk at the
  half-turned mode is the walk conjugated by the half-turn. `halfturn_keeps_plain_walk`: the unturned walk always.
  `halfturn_keeps_turned_walk`: the walk turned by any fractions, when the branch is odd.
* `window_mem`: a window holds the six whole numbers from its start.
* `centred_windows_odd`: the 2 windows `-3 .. 2` and `-2 .. 3` are odd on every copy but the edge copy.
* `odd_window_is_centred`: a window that is odd off the edge copy is 1 of those 2.
* `handed_window`: the window `0 .. 5` is not odd.
* `edge_own_mirror`, `edge_two_images`, `windows_agree_off_edge`: the edge copy is its own mirror image, the 2
  centred windows give it `-3` and `3`, and they agree on the other 5 copies.
* `turn_odd_off_edge`: on a centred window the turn's angle at copy `-j` is minus its angle at copy `j`, off the edge.

Run on the beat's arithmetic at every mode of the boxes of 8, 15 and 21 (`conformance/unify/turn_branch/`): the
unturned beat keeps both half-turns to the bit, the centred copies `-2 .. 2` keep them within `1.65e-14`, the edge
copy and the window `0 .. 5` do not. MIRROR-1 read both branches on the kernel.
-/
import Mathlib

set_option linter.unusedSectionVars false

namespace CIRISHolon.TurnBranch

section Walk

variable {G : Type*} [Group G]

/-- The walk at a mode: the product of its sub-steps, each a turn about one axis by its size times the angle. -/
def walk (rot : Fin 3 → ℝ → G) (θ : Fin 3 → ℝ → ℝ) (steps : List (Fin 3 × ℝ)) (k : Fin 3 → ℝ) : G :=
  (steps.map (fun p => rot p.1 (p.2 * θ p.1 (k p.1)))).prod

/-- If the angle is odd wherever the half-turn flips an axis, the walk keeps the half-turn. -/
theorem halfturn_keeps_walk (rot : Fin 3 → ℝ → G) (h : G) (s : Fin 3 → ℝ)
    (hrot : ∀ a φ, h * rot a φ * h⁻¹ = rot a (s a * φ))
    (θ : Fin 3 → ℝ → ℝ) (hθ : ∀ a x, θ a (s a * x) = s a * θ a x)
    (steps : List (Fin 3 × ℝ)) (k : Fin 3 → ℝ) :
    h * walk rot θ steps k * h⁻¹ = walk rot θ steps (fun a => s a * k a) := by
  induction steps with
  | nil => simp [walk]
  | cons p ps ih =>
    unfold walk at ih ⊢
    rw [List.map_cons, List.prod_cons, List.map_cons, List.prod_cons, ← ih]
    have e : s p.1 * (p.2 * θ p.1 (k p.1)) = p.2 * θ p.1 (s p.1 * k p.1) := by
      rw [hθ]; ring
    rw [← e, ← hrot]
    group

/-- The unturned walk keeps every half-turn. -/
theorem halfturn_keeps_plain_walk (rot : Fin 3 → ℝ → G) (h : G) (s : Fin 3 → ℝ)
    (hrot : ∀ a φ, h * rot a φ * h⁻¹ = rot a (s a * φ)) (steps : List (Fin 3 × ℝ)) (k : Fin 3 → ℝ) :
    h * walk rot (fun _ x => x) steps k * h⁻¹ = walk rot (fun _ x => x) steps (fun a => s a * k a) :=
  halfturn_keeps_walk rot h s hrot (fun _ x => x) (fun _ _ => rfl) steps k

/-- The walk turned by the fractions `ε` on a branch `r` keeps the half-turn when the branch is odd. -/
theorem halfturn_keeps_turned_walk (rot : Fin 3 → ℝ → G) (h : G) (s : Fin 3 → ℝ)
    (hrot : ∀ a φ, h * rot a φ * h⁻¹ = rot a (s a * φ)) (ε : Fin 3 → ℝ) (r : Fin 3 → ℝ → ℝ)
    (hr : ∀ a x, r a (s a * x) = s a * r a x) (steps : List (Fin 3 × ℝ)) (k : Fin 3 → ℝ) :
    h * walk rot (fun a x => (1 + ε a) * r a x) steps k * h⁻¹
      = walk rot (fun a x => (1 + ε a) * r a x) steps (fun a => s a * k a) :=
  halfturn_keeps_walk rot h s hrot _ (fun a x => by rw [hr]; ring) steps k

end Walk

section Windows

/-- The window that starts at `m`: the whole number in `m .. m + 5` that stands for copy `j`. -/
def window (m : ℤ) (j : ZMod 6) : ℤ := m + ((j.val : ℤ) - m) % 6

/-- A window holds the six whole numbers from its start. -/
theorem window_mem (m : ℤ) (j : ZMod 6) : m ≤ window m j ∧ window m j < m + 6 := by
  unfold window
  constructor <;> omega

/-- A branch is odd off the edge copy when copy `-j` stands at minus copy `j`'s number, for every `j` but 3. -/
def OddOffEdge (r : ZMod 6 → ℤ) : Prop := ∀ j : ZMod 6, j ≠ 3 → r (-j) = -r j

/-- The 2 centred windows are odd off the edge copy. -/
theorem centred_windows_odd : OddOffEdge (window (-3)) ∧ OddOffEdge (window (-2)) := by
  unfold OddOffEdge
  constructor <;> decide

/-- The window `0 .. 5` is not odd. -/
theorem handed_window : ¬ OddOffEdge (window 0) := fun h =>
  absurd (h 1 (by decide)) (by decide)

/-- A window that is odd off the edge copy is 1 of the 2 centred windows. -/
theorem odd_window_is_centred (m : ℤ) (h : OddOffEdge (window m)) : m = -3 ∨ m = -2 := by
  have h0 := h 0 (by decide)
  rw [neg_zero] at h0
  have hz : window m 0 = 0 := by omega
  have hm := window_mem m 0
  rw [hz] at hm
  obtain ⟨h1, h2⟩ := hm
  have h3 : -5 ≤ m := by omega
  interval_cases m
  · exact absurd (h 1 (by decide)) (by decide)
  · exact absurd (h 2 (by decide)) (by decide)
  · left; rfl
  · right; rfl
  · exact absurd (h 2 (by decide)) (by decide)
  · exact absurd (h 1 (by decide)) (by decide)

/-- The edge copy is its own mirror image. -/
theorem edge_own_mirror : -(3 : ZMod 6) = 3 := by decide

/-- The 2 centred windows give the edge copy `-3` and `3`. -/
theorem edge_two_images : window (-3) 3 = -3 ∧ window (-2) 3 = 3 := by decide

/-- The 2 centred windows agree on the other 5 copies. -/
theorem windows_agree_off_edge : ∀ j : ZMod 6, j ≠ 3 → window (-3) j = window (-2) j := by decide

/-- On an odd branch the turn's angle at copy `-j` is minus its angle at copy `j`, off the edge copy. -/
theorem turn_odd_off_edge (r : ZMod 6 → ℤ) (h : OddOffEdge r) (ε : ℝ) (j : ZMod 6) (hj : j ≠ 3) :
    ε * (r (-j) : ℝ) = -(ε * (r j : ℝ)) := by
  rw [h j hj]
  push_cast
  ring

end Windows

end CIRISHolon.TurnBranch
