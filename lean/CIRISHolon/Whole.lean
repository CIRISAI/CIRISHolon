/-
CIRISHolon.Whole: a closed set holds one whole.

The spine says one thing in four places. Three colours read together hold one whole beat
(`StraightLine.colours_make_a_whole`, step 3). Three copies share one read
(`ThirdShare.thirds_make_whole`). The read's kept and marked branches keep the whole between
them (`SixSpin.read_keeps_trace`). The complete sixteen is balanced in every charge
(`Locks.sixteen_balanced`).

This file writes the same sentence for couplings and counts what follows. If the squared
couplings that the members of a closed set hold of one act sum to one whole, then the
couplings are fixed by counts the spine already has: the three copies, and the sixteen's
sums of squared weak isospin and squared charge.

Everything here is finite and exact. That a coupling is such a share is the business of a
derivation and of runs (`conformance/unify/WHOLE.md`), not of this file.

PROVED.

  * `same_words`          The table used here is `Locks.sixteen`'s, row for row, in count
                          and charge, with each word's weak isospin beside it.
  * `isospin_sq`          The sixteen's squared weak isospin sums to `2`.
  * `charge_sq`           The sixteen's squared charge sums to `16/3` (`Locks.sixteen_charge_sq`).
  * `hyper_sq`, `hyper_isospin_cross`
                          The hypercharge is the charge less the isospin: its square sums to
                          `10/3`, and it is balanced against the isospin, so the charge's
                          sum is the two together.
  * `colour_sq`           Four of the eight rows are triplets of colour, and one colour
                          generator's squares on them sum to `2`.
  * `forces_alike`        With the unified measure, three fifths of the squared hypercharge,
                          every force has the same sum on the sixteen: `2`.
  * `weak_angle`          The isospin's sum over the charge's is `3/8`.
  * `whole_of_sixteen`    If the sixteen hold one whole of a force, the force's coupling
                          squared is `1/2`; if they hold one whole of light, light's is
                          `3/16`; and the two stand in the ratio `3/8`.
  * `whole_of_three`      If three copies, alike, hold one whole, each holds `1/3`.
  * `shares`              Together: the family's share over the force's is `2/3`, and one over
                          light's share is `16/3`, the sixteen's own sum.
  * `inverse_couplings`   As `4 pi` over the coupling squared: `8 pi`, `64 pi / 3`, `12 pi`.
  * `eight_pi_window`     `25.1327 < 8 pi < 25.1328`.

Credit: `sin^2 theta_W = 3/8` at unification is Georgi, Quinn and Weinberg (1974), from the
same sums; the sixteen as one home of a generation is Georgi, and Fritzsch and Minkowski
(1975). Convergent findings. The count of the whole is the walk's.
-/
import Mathlib.Analysis.Real.Pi.Bounds
import Mathlib.Tactic
import CIRISHolon.Locks
import CIRISHolon.ThirdShare

namespace CIRISHolon.Whole

open CIRISHolon

/-- The sixteen words of a generation as (how many, charge, weak isospin), in the order of
    `Locks.sixteen`: the quark doublet in three colours, the two antiquarks in three
    colours, the lepton doublet, the antielectron, the antineutrino. -/
def sixteenIso : List (ℚ × ℚ × ℚ) :=
  [(3, 2/3, 1/2), (3, -1/3, -1/2), (3, -2/3, 0), (3, 1/3, 0),
   (1, 0, 1/2), (1, -1, -1/2), (1, 1, 0), (1, 0, 0)]

/-- The table is `Locks.sixteen`'s, row for row, in count and charge. -/
theorem same_words :
    sixteenIso.map (fun w => (w.1, w.2.1)) = Locks.sixteen.map (fun w => (w.1, w.2.1)) := by
  simp [sixteenIso, Locks.sixteen]

/-- Sum over the sixteen of a function of charge and weak isospin. -/
def sumOver (f : ℚ → ℚ → ℚ) : ℚ := (sixteenIso.map fun w => w.1 * f w.2.1 w.2.2).sum

theorem words : sumOver (fun _ _ => 1) = 16 := by norm_num [sumOver, sixteenIso]

/-- The sixteen are balanced in weak isospin. -/
theorem isospin_balanced : sumOver (fun _ t => t) = 0 := by norm_num [sumOver, sixteenIso]

/-- The sixteen's squared weak isospin sums to two. -/
theorem isospin_sq : sumOver (fun _ t => t * t) = 2 := by norm_num [sumOver, sixteenIso]

/-- The sixteen's squared charge sums to sixteen thirds, as in `Locks`. -/
theorem charge_sq : sumOver (fun q _ => q * q) = 16 / 3 := by norm_num [sumOver, sixteenIso]

/-- The hypercharge is the charge less the weak isospin; its square sums to ten thirds. -/
theorem hyper_sq : sumOver (fun q t => (q - t) * (q - t)) = 10 / 3 := by
  norm_num [sumOver, sixteenIso]

/-- The hypercharge is balanced against the isospin: the charge's sum is the two together. -/
theorem hyper_isospin_cross : sumOver (fun q t => (q - t) * t) = 0 := by
  norm_num [sumOver, sixteenIso]

/-- Four of the eight rows are triplets of colour. One colour generator reads a triplet as
    `1/2, -1/2, 0`, so its squares on the sixteen sum to two. -/
theorem colour_sq :
    ((sixteenIso.filter fun w => w.1 = 3).length : ℚ) * ((1 / 2) ^ 2 + (1 / 2) ^ 2 + 0 ^ 2) = 2 := by
  norm_num [sixteenIso, List.filter]

/-- **Every force has the same sum on the sixteen.** With the unified measure of the
    hypercharge, three fifths of its square, the hypercharge's sum is the isospin's: two. -/
theorem forces_alike :
    (3 / 5 : ℚ) * sumOver (fun q t => (q - t) * (q - t)) = sumOver (fun _ t => t * t) := by
  rw [hyper_sq, isospin_sq]; norm_num

/-- The weak angle where the forces are alike: the isospin's sum over the charge's. -/
theorem weak_angle : sumOver (fun _ t => t * t) / sumOver (fun q _ => q * q) = 3 / 8 := by
  rw [isospin_sq, charge_sq]; norm_num

/-- **The whole on the sixteen.** If the squared couplings of the sixteen words to one force
    sum to one whole, the force's coupling squared is a half. If their squared couplings to
    light sum to one whole, light's is three sixteenths. The two stand in the weak angle's
    ratio. -/
theorem whole_of_sixteen (g2 e2 : ℚ)
    (hg : g2 * sumOver (fun _ t => t * t) = 1) (he : e2 * sumOver (fun q _ => q * q) = 1) :
    g2 = 1 / 2 ∧ e2 = 3 / 16 ∧ e2 = g2 * (3 / 8) := by
  rw [isospin_sq] at hg
  rw [charge_sq] at he
  have h1 : g2 = 1 / 2 := by linarith
  have h2 : e2 = 3 / 16 := by linarith
  refine ⟨h1, h2, ?_⟩
  rw [h1, h2]; norm_num

/-- **The whole on three copies.** If three copies, alike, hold one whole, each holds a third
    (`ThirdShare.three_thirds_unit` is the same count with the coupling itself). -/
theorem whole_of_three (y2 : ℚ) (h : 3 * y2 = 1) : y2 = 1 / 3 := by linarith

/-- **The shares together.** The family's share over the force's is two thirds, and one over
    light's share is sixteen thirds, the sixteen's own sum. -/
theorem shares (g2 e2 y2 : ℚ)
    (hg : g2 * sumOver (fun _ t => t * t) = 1) (he : e2 * sumOver (fun q _ => q * q) = 1)
    (hy : 3 * y2 = 1) :
    y2 / g2 = 2 / 3 ∧ 1 / e2 = 16 / 3 := by
  obtain ⟨h1, h2, _⟩ := whole_of_sixteen g2 e2 hg he
  have h3 := whole_of_three y2 hy
  rw [h1, h2, h3]
  constructor <;> norm_num

/-- As `4 pi` over the coupling squared: `8 pi` for a force, `64 pi / 3` for light, `12 pi`
    for the family. -/
theorem inverse_couplings :
    4 * Real.pi / (1 / 2 : ℝ) = 8 * Real.pi ∧ 4 * Real.pi / (3 / 16 : ℝ) = 64 * Real.pi / 3 ∧
      4 * Real.pi / (1 / 3 : ℝ) = 12 * Real.pi := by
  refine ⟨by ring, by ring, by ring⟩

/-- `25.1327 < 8 pi < 25.1328`. -/
theorem eight_pi_window : (25.1327 : ℝ) < 8 * Real.pi ∧ 8 * Real.pi < (25.1328 : ℝ) := by
  have lo := Real.pi_gt_d6
  have hi := Real.pi_lt_d6
  constructor <;> linarith

end CIRISHolon.Whole
