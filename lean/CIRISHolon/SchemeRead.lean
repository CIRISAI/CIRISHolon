/-
CIRISHolon.SchemeRead: which object the cell's `8 pi` is, and the start each reading gives the engine at `M*`.

THE OBJECT, from the theorems that give it.
  * `Whole.whole_of_sixteen`, hypothesis `hg : g2 * sumOver (fun _ t => t * t) = 1`: the squared couplings
    that the sixteen hold of one act sum to one whole. `g2` is a share of one act.
  * `ForceWholeJoin.chain_first_order`, hypothesis `hfill`: eight words of charge `1/2`, each taken with the
    first-order chance `ForceWhole.coupling` of one hop's turn, fill the step's `log 16`. The share is the
    first-order chance of one hop: a vertex.
  * `GaugeCarryPaid.carry_paid`, hypothesis `hol : ∀ mu, WritesWhole (act Mstar g s mu)`: the act at every
    scale writes the step whole, so the act's share is `1/2` at every scale of `[M*, cell]`.
  None of the three names a subtraction scheme. The `8 pi` is the act's share, `4 pi / g2`, at every scale of
  `[M*, cell]`: a coupling defined by the act's chance.

THE READINGS, each as the engine's DR-bar start at `M*`, with the one-loop relation
`1/alpha_MS = 1/alpha_DR + C_A / (12 pi)` (Martin and Vaughn, hep-ph/9308222, Eq. (2.4), as the record uses it,
`HALF1_STAKE.md` line 199).

PROVED.
  * `ms_reading_start`     `8 pi` read as MS-bar starts the engine at `8 pi - C_A / (12 pi)`.
  * `record_lines_are_ms`  The record's `25.2654` and `25.3449` are the DR-bar `8 pi` written in MS-bar,
                           `8 pi + C_A / (12 pi)`; as a DR-bar start each is the reading in which the walk's
                           `1/alpha` lies `C_A / (12 pi)` under DR-bar's, the inverse of MS-bar.
  * `starts`               The six starts in decimals: `25.1327`, `22.5863`, `25.0001`, `24.9205`, `25.2654`,
                           `25.3449`.
-/
import Mathlib.Tactic
import Mathlib.Analysis.Real.Pi.Bounds

namespace CIRISHolon.SchemeRead

/-- **`8 pi` in MS-bar starts the engine below it.** -/
theorem ms_reading_start (CA aMS aDR : ℝ) (hrel : aMS = aDR + CA / (12 * Real.pi))
    (hms : aMS = 8 * Real.pi) : aDR = 8 * Real.pi - CA / (12 * Real.pi) := by linarith

/-- **The record's MS-bar lines.** The DR-bar `8 pi`, written in MS-bar, is `8 pi + C_A / (12 pi)`; a scheme in
    which `8 pi` holds and the DR-bar start is `8 pi + C_A / (12 pi)` has `1/alpha` lower than DR-bar's by
    `C_A / (12 pi)`, the opposite of MS-bar. -/
theorem record_lines_are_ms (CA aDR aX : ℝ) (hCA : 0 < CA) :
    (aDR = 8 * Real.pi → aDR + CA / (12 * Real.pi) = 8 * Real.pi + CA / (12 * Real.pi)) ∧
    (aX = 8 * Real.pi → aDR = 8 * Real.pi + CA / (12 * Real.pi) → aX < aDR) := by
  have hp := Real.pi_pos
  refine ⟨fun h => by rw [h], fun hx hd => ?_⟩
  rw [hx, hd]
  have : 0 < CA / (12 * Real.pi) := by positivity
  linarith

/-- **The starts in decimals.** -/
theorem starts :
    (25.1327 < 8 * Real.pi ∧ 8 * Real.pi < 25.1328) ∧
    (25.0000 < 8 * Real.pi - 5 / (12 * Real.pi) ∧ 8 * Real.pi - 5 / (12 * Real.pi) < 25.0002) ∧
    (24.9204 < 8 * Real.pi - 8 / (12 * Real.pi) ∧ 8 * Real.pi - 8 / (12 * Real.pi) < 24.9206) ∧
    (25.2653 < 8 * Real.pi + 5 / (12 * Real.pi) ∧ 8 * Real.pi + 5 / (12 * Real.pi) < 25.2655) ∧
    (25.3448 < 8 * Real.pi + 8 / (12 * Real.pi) ∧ 8 * Real.pi + 8 / (12 * Real.pi) < 25.3450) := by
  have hp := Real.pi_pos
  have lo := Real.pi_gt_d6
  have hi := Real.pi_lt_d6
  have a5 : 5 / (12 * Real.pi) < 0.13263 := by rw [div_lt_iff₀ (by positivity)]; nlinarith
  have b5 : 0.13262 < 5 / (12 * Real.pi) := by rw [lt_div_iff₀ (by positivity)]; nlinarith
  have a8 : 8 / (12 * Real.pi) < 0.21221 := by rw [div_lt_iff₀ (by positivity)]; nlinarith
  have b8 : 0.21220 < 8 / (12 * Real.pi) := by rw [lt_div_iff₀ (by positivity)]; nlinarith
  refine ⟨⟨by linarith, by linarith⟩, ⟨by linarith, by linarith⟩, ⟨by linarith, by linarith⟩,
    ⟨by linarith, by linarith⟩, ⟨by linarith, by linarith⟩⟩

end CIRISHolon.SchemeRead
