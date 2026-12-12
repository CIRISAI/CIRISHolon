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
  * `whole_frame_keeps_sector`  A frame's span, six half-cells, keeps the sector.
  * `half_frame_keeps_class_flips_parity`
                                Half a frame's span, three half-cells, keeps the class
                                and flips the parity: it carries a sector to the other
                                sector of its class.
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

NOT IN THIS FILE. The beat's own matrix on the block, which is what keeps `s mod 6`
(read on the kernel, to nine figures), and which thing of the record the second
parity is.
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

/-- **A whole frame keeps the sector.** A frame's hops total three cells
    (`ForcedThree.frame_spans_three_cells`), six half-cells. -/
theorem whole_frame_keeps_sector (s m : ℤ) : (s + 6 * m) % 6 = s % 6 := by
  omega

/-- **Half a frame's span keeps the class and flips the parity.** -/
theorem half_frame_keeps_class_flips_parity (s : ℤ) :
    (s + 3) % 3 = s % 3 ∧ (s + 3) % 2 ≠ s % 2 := by
  constructor <;> omega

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
