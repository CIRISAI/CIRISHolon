/-
CIRISHolon.SixCopies: three classes and two parities, and the half a read does not touch.

Positions on the keystone's block are half-cells. Along the diagonal a place has a
sum `s = n1 + n2 + n3`, counted in half-cells, and a beat keeps `s mod 6`
(`conformance/unify/BREAK_RANK_ONE3_STAKE.md`, "Six copies"; run:
`BREAK_RANK_ONE3_RESULTS.md`, G-ZERO). Six is three times two: the class of
`ForcedThree` (`s mod 3`) and a parity (`s mod 2`). This file proves the count.

PROVED:

  * `six_is_three_and_two`      Keeping `s mod 6` is keeping the class and the parity.
  * `class_is_two_sectors`      A class of three is exactly two of the six sectors.
  * `two_sectors_opposite_parity`
                                The two sectors of a class have opposite parity.
  * `whole_step_keeps_sector`   On the keystone's walk a whole step moves six
                                half-cells and keeps the sector.
  * `half_step_keeps_class_flips_parity`
                                A half-step there moves three half-cells: it keeps the
                                class and flips the parity, so it carries a sector to
                                the other sector of its class.
  * `odd_places`                Of a beat's fifteen places, the sum is odd after steps
                                1, 4, 6, 9, 11 and 14: between a frame's two half-steps
                                along one axis.
  * `word_places_even`          The places where words are read, the frame starts 0, 5
                                and 10, are even.
  * `half_step_keeps_offset`    A half-step moves a site three half-cells either way
                                and the front three half-cells on: the site's sector
                                counted from the front is kept.
  * `on_front_stays_on_front`, `off_front_stays_off_front`
                                A site in the front's sector stays in it through a
                                half-step, and a site a half-step off stays a
                                half-step off.
  * `off_three_changes_class`   A hop that is not a multiple of three half-cells
                                changes the class: the one thing that moves weight
                                between classes.
  * `class_has_two`, `class_one_even_one_odd`
                                Each class holds two sectors, one even and one odd.
  * `class_half`                A vector spread evenly over a class has exactly half
                                its weight on each of its two sectors.
  * `plane_in_one_sector`       A plane sits in one sector, so in one parity.
  * `unread_half_untouched`     A read placed on one sector leaves alone every state
                                that vanishes there: the half of a class vector on
                                the other parity is not touched by that read.

The run: with the read on its plane, the heavy copy's class vector keeps `0.500000`
on the sector of the other parity after 512 beats, at 1,296 of 1,296 modes.

So the half a read does not touch is the half that sits a half-step off the read's
plane. A half-step moves every site and the plane together, so that half stays a
half-step off a read that rides the front, at every place of the beat. The read
that wears it is one whose plane is a half-step off the front.

NOT IN THIS FILE. The beat's own matrix on the block, which is what keeps `s mod 6`
(read on the kernel, to nine figures), and a read taken at an odd place, which is a
run.
-/
import CIRISHolon.OneClass
import Mathlib.Tactic

namespace CIRISHolon.SixCopies

/-- **Six is three and two.** Two sums agree mod 6 exactly when they agree in class
    (mod 3) and in parity (mod 2). -/
theorem six_is_three_and_two (a b : ℤ) : a % 6 = b % 6 ↔ a % 3 = b % 3 ∧ a % 2 = b % 2 := by
  omega

/-- **A class is two sectors.** -/
theorem class_is_two_sectors (n r : ℤ) :
    n % 3 = r % 3 ↔ n % 6 = r % 6 ∨ n % 6 = (r + 3) % 6 := by
  omega

/-- **The two sectors of a class have opposite parity.** -/
theorem two_sectors_opposite_parity (r : ℤ) : (r + 3) % 2 ≠ r % 2 := by
  omega

/-- **A whole step keeps the sector.** On the keystone's walk `U(3k)` every sub-step
    is three times as long: a whole step moves six half-cells. -/
theorem whole_step_keeps_sector (s m : ℤ) : (s + 6 * m) % 6 = s % 6 := by
  omega

/-- **A half-step keeps the class and flips the parity.** On the keystone's walk a
    half-step moves three half-cells (`KEYSTONE1_STAKE.md`: "whose sub-steps move
    three half-cells"). -/
theorem half_step_keeps_class_flips_parity (s : ℤ) :
    (s + 3) % 3 = s % 3 ∧ (s + 3) % 2 ≠ s % 2 := by
  constructor <;> omega

/-- The hops of one frame of the keystone's walk, in half-cells: half, half, whole,
    half, half. -/
def frameHops : List ℕ := [3, 3, 6, 3, 3]

/-- The hops of a beat: three frames, fifteen steps. -/
def beatHops : List ℕ := frameHops ++ frameHops ++ frameHops

/-- The sum along the diagonal, in half-cells, after `p` steps of the beat. -/
def sumAfter (p : ℕ) : ℕ := (beatHops.take p).sum

/-- **Every place of the beat is in the read's class.** -/
theorem every_place_one_class : ∀ p : Fin 16, sumAfter p.val % 3 = 0 := by
  decide

/-- **The odd places.** The sum is odd exactly after steps 1, 4, 6, 9, 11 and 14:
    between a frame's two half-steps along one axis. -/
theorem odd_places : ∀ p : Fin 16,
    sumAfter p.val % 2 = 1 ↔ p.val ∈ [1, 4, 6, 9, 11, 14] := by
  decide

/-- **A half-step keeps a site's sector counted from the front.** The half-step moves
    a site three half-cells forward or back, by its spin, and the front three
    half-cells on. -/
theorem half_step_keeps_offset (s p : ℤ) :
    ((s + 3) - (p + 3)) % 6 = (s - p) % 6 ∧ ((s - 3) - (p + 3)) % 6 = (s - p) % 6 := by
  constructor <;> omega

/-- **On the front stays on the front.** -/
theorem on_front_stays_on_front (s p : ℤ) (h : (s - p) % 6 = 0) :
    ((s + 3) - (p + 3)) % 6 = 0 ∧ ((s - 3) - (p + 3)) % 6 = 0 := by
  constructor <;> omega

/-- **A half-step off the front stays a half-step off.** -/
theorem off_front_stays_off_front (s p : ℤ) (h : (s - p) % 6 = 3) :
    ((s + 3) - (p + 3)) % 6 = 3 ∧ ((s - 3) - (p + 3)) % 6 = 3 := by
  constructor <;> omega

/-- **The words' places are even.** A word is read at a frame's start: after 0, 5
    or 10 steps. -/
theorem word_places_even : sumAfter 0 % 2 = 0 ∧ sumAfter 5 % 2 = 0 ∧ sumAfter 10 % 2 = 0 := by
  decide

/-- **A hop off three changes the class.** -/
theorem off_three_changes_class (s h : ℤ) (hh : h % 3 ≠ 0) : (s + h) % 3 ≠ s % 3 := by
  omega

/-- The sectors of class `r`, among the six. -/
def classSectors (r : Fin 3) : Finset (Fin 6) := Finset.univ.filter fun x => x.val % 3 = r.val

/-- **Each class holds two sectors.** -/
theorem class_has_two : ∀ r : Fin 3, (classSectors r).card = 2 := by
  decide

/-- **One of them even, one odd.** -/
theorem class_one_even_one_odd : ∀ r : Fin 3,
    ((classSectors r).filter fun x => x.val % 2 = 0).card = 1 ∧
    ((classSectors r).filter fun x => x.val % 2 = 1).card = 1 := by
  decide

/-- **Half.** A vector spread evenly over a class has half its weight on each of
    its two sectors. -/
theorem class_half (r : Fin 3) : (1 : ℚ) / ((classSectors r).card : ℚ) = 1 / 2 := by
  rw [class_has_two r]
  norm_num

/-- **A plane sits in one sector.** Every place of a plane has the same sum, so the
    same class and the same parity. -/
theorem plane_in_one_sector (s : ℤ) (x y : ℤ × ℤ × ℤ)
    (hx : x.1 + x.2.1 + x.2.2 = s) (hy : y.1 + y.2.1 + y.2.2 = s) :
    (x.1 + x.2.1 + x.2.2) % 6 = (y.1 + y.2.1 + y.2.2) % 6 := by
  rw [hx, hy]

/-- **The unread half is untouched.** A read placed on one sector leaves alone
    every state that vanishes on that sector. -/
theorem unread_half_untouched {V : Type} [Zero V] (k : Fin 6 → V → V) (s0 : Fin 6)
    (hoff : ∀ x, x ≠ s0 → ∀ v, k x v = v) (h0 : ∀ x, k x 0 = 0)
    (ψ : Fin 6 → V) (hψ : ψ s0 = 0) : OneClass.onSite k ψ = ψ := by
  refine OneClass.untouched_off k {s0} (fun x hx v => hoff x (by simpa using hx) v) h0 ψ ?_
  intro x hx
  have : x = s0 := by simpa using hx
  rw [this, hψ]

end CIRISHolon.SixCopies
