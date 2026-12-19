/-
CIRISHolon.DerivedBars: the bar on the hand's difference `d = delta_gamma - delta_f`, derived from the ripples' ask,
and the cell, window and bracket rules that follow from it (`conformance/unify/DERIVED_BARS.md`).

UNCHECKED HERE. Lean is not installed on the machine this file was written on. Owed:
`lake env lean CIRISHolon/DerivedBars.lean`, run from `lean/` on a machine with Lean. No `sorry`, no new axiom.

The record's statements this file stands on, each named on the theorem that uses it:
  * `RipplesEpoch.hand_at_epoch`, `hand_at_epoch_number`, `epoch_window`: a whole last write at frame `t` asks the hand
    `eps <= nu / (2 t)`, `nu = 0.5129` (PLACE-MOVE-1, run), with the last move at `21330 < t < 21480` (the measured
    size of the ripples, `2.099e-9`);
  * `HandEpoch` (header) and `EndToEnd.link_hand`: the hand is light's coupling squared, `3/16` at every scale at and
    above the breaking scale, times the price difference: `(3/16) d`;
  * `EndToEnd.diff_hand_window`, `slopeD_pos`, `lamStar`: on F0, `d` linear on `[0.90, 0.95]` with slope `slopeD`.

PROVED (unchecked here):
  * `barB_num`        The derived bar `B = (16/3) nu / (2 * 21480)` lies in `(6.367e-5, 6.368e-5)`: `3.18` times
                      HAND-6's `b = 2e-5`.
  * `hand_meets`      `|d| <= B` gives the hand `(3/16) |d| <= nu / (2 t)` at every frame `t` up to `21480`: the whole
                      last write at every epoch the ripples allow.
  * `hand_fails_edge` `|d| > B` fails it at the window's edge `t = 21480`: `B` is the largest bar that holds on the
                      whole window.
  * `b_inside`        HAND-6's `b = 2e-5` is inside `B`: a ONE-SPEED read under `b` is one under `B`.
  * `one_speed_cell`, `sign_cell`, `apart_cell`
                      A read `r` within `e` of the true `d`: `|r| + e <= B` gives `|d| <= B`; `r > e` gives `d > 0`;
                      `|r| > B + e` gives `|d| > B`.
  * `window_F0`       On F0 the cell `|d| <= B` is the strength window `|l - lambda*| <= B / slopeD`, and that window
                      lies in `(1.931e-4, 1.934e-4)`: line R's `w` and line B's inner cell are one set.
  * `mid_within`      A zero in a bracket of width at most `2 w` lies within `w` of the bracket's middle.
-/
import Mathlib.Tactic
import CIRISHolon.EndToEnd

namespace CIRISHolon.DerivedBars

open CIRISHolon.EndToEnd

noncomputable section

/-- PLACE-MOVE-1's frames per class at unit hand. -/
def nu : ℝ := 0.5129
/-- The upper edge of the last move's frame window (`RipplesEpoch.epoch_window`). -/
def tHi : ℝ := 21480
/-- Light's coupling squared at and above the breaking scale (`EndToEnd.link_hand`). -/
def share : ℝ := 3 / 16
/-- **The derived bar** on `d`: the hand `share * |d|` meets the ripples' `nu / (2 t)` at every `t <= tHi`. -/
def barB : ℝ := nu / (2 * tHi) / share

theorem share_pos : 0 < share := by unfold share; norm_num

theorem barB_num : 6.367e-5 < barB ∧ barB < 6.368e-5 := by
  unfold barB nu tHi share; constructor <;> norm_num

theorem share_barB : share * barB = nu / (2 * tHi) := by
  unfold barB share nu tHi; norm_num

/-- `|d| <= B` meets the whole last write at every frame up to the window's edge. -/
theorem hand_meets (d t : ℝ) (ht0 : 0 < t) (ht : t ≤ tHi) (hd : |d| ≤ barB) :
    share * |d| ≤ nu / (2 * t) := by
  have h1 : share * |d| ≤ share * barB := mul_le_mul_of_nonneg_left hd share_pos.le
  have h3 : nu / (2 * tHi) ≤ nu / (2 * t) :=
    div_le_div_of_nonneg_left (by unfold nu; norm_num) (by linarith) (by linarith)
  rw [share_barB] at h1
  linarith

/-- `|d| > B` fails it at the window's edge. -/
theorem hand_fails_edge (d : ℝ) (hd : barB < |d|) : nu / (2 * tHi) < share * |d| := by
  have h1 : share * barB < share * |d| := mul_lt_mul_of_pos_left hd share_pos
  rw [share_barB] at h1
  exact h1

/-- HAND-6's bar is inside the derived one. -/
theorem b_inside : (2e-5 : ℝ) < barB := by linarith [barB_num.1]

/-- The inner cell, carried with the read's error. -/
theorem one_speed_cell (d r e B : ℝ) (he : |r - d| ≤ e) (hr : |r| + e ≤ B) : |d| ≤ B := by
  have h := abs_sub_abs_le_abs_sub d r
  rw [abs_sub_comm] at he
  linarith

/-- A sign, carried with the read's error. -/
theorem sign_cell (d r e : ℝ) (he : |r - d| ≤ e) (hr : e < r) : 0 < d := by
  have h := (abs_le.mp he).2
  linarith

/-- Apart, carried with the read's error. -/
theorem apart_cell (d r e B : ℝ) (he : |r - d| ≤ e) (hr : B + e < |r|) : B < |d| := by
  have h := abs_sub_abs_le_abs_sub r d
  linarith

/-- **Line B's inner cell is line R's window, on F0.** -/
theorem window_F0 (l : ℝ) :
    (|dLin l| ≤ barB ↔ |l - lamStar| ≤ barB / slopeD) ∧
    (1.931e-4 < barB / slopeD ∧ barB / slopeD < 1.934e-4) := by
  have hk := slopeD_pos
  have hb := barB_num
  have hs : (0 : ℝ) < slopeD := by linarith [hk.1]
  refine ⟨?_, ?_, ?_⟩
  · have h := diff_hand_window 1 barB l one_pos
    simpa using h
  · rw [lt_div_iff₀ hs]; nlinarith
  · rw [div_lt_iff₀ hs]; nlinarith

/-- A zero in a bracket `[a, a + D]`, `D <= 2 w`, lies within `w` of the middle. -/
theorem mid_within (a D w z : ℝ) (hz1 : a ≤ z) (hz2 : z ≤ a + D) (hD : D ≤ 2 * w) :
    |(a + D / 2) - z| ≤ w := by
  rw [abs_le]; constructor <;> linarith

end

end CIRISHolon.DerivedBars
