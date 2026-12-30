/-
CIRISHolon.HandEpoch: the hand's size against the frame, and the frame at which the place would stop
(campaigns 44 and 117; `conformance/omega/HAND_EPOCH_NOTE.md`).

The record's statements this file stands on, each named on the theorem that uses it:
  * `Whole.whole_of_sixteen`: the whole on the sixteen gives light's coupling squared `e2 = 3/16` (and a force's
    `1/2`); `ForceWholeCarry.no_run_on`, `b_zero`: it holds at every scale from the cell down to `M*` with no running;
  * the price is a slowing per unit of `e^2` (`LORENTZ3C_ROUTE_R.md`: `c_e - c_gamma = kappa alpha / pi`,
    `kappa = -4 pi^2 X`, so `c_e - c_gamma = -X e^2`), and the hand that gives the electron and light one speed is a
    turn of that size (step 10: a turn `eps` makes the top speed `1 + eps`);
  * HAND-5 (run): `X_0 = delta_f(1) = 0.0213699295377` per unit of `e^2`;
  * PLACE-MOVE-1 (run): the place moves every `nu / eps` frames, `nu = 0.5129`;
  * RIPPLES-EPOCH: a write at frame `t` is whole only with no move for `2 t` after it; the measured size puts the last
    move at `21330 < t < 21480` (the join's law) or `116.55 +- 0.41` (the first-frame law).

PROVED:

  * `hand_is_light_share`  Under the whole on the sixteen the hand is `(3/16) X`.
  * `hand_steady`          It is the same at every frame where the whole holds: no variable of it is the frame.
  * `hand_number`          At `X_0`: `0.0040068 < eps < 0.0040069`.
  * `gap_number`           The place moves every `128.00` to `128.01` frames.
  * `meets_iff`            `eps <= nu / (2 t)` exactly when `t <= nu / (2 eps)`.
  * `meets_frame`          At `X_0` the hand meets the bound at `64.00 < t < 64.01` frames and never after.
  * `steady_never_whole`   A place moving every `g > 0` frames from frame `g` keeps no whole write.
  * `fails_at_join_epoch`  At `t > 21330` the hand is more than `333` times `nu / (2 t)`.
  * `fails_below_meeting`  With `e2 >= 4 pi / 127.95` (the measured `alpha_em(M_Z)` as the floor of the running) it is
                           still more than `172` times.
  * `fails_at_first_law`   At `t >= 116.14` it is more than `1.8` times `nu / (2 t)`.
-/
import Mathlib.Tactic
import Mathlib.Analysis.Real.Pi.Bounds
import CIRISHolon.Whole

namespace CIRISHolon.HandEpoch

open Real

/-- **The hand is light's share of the price.** Under the whole on the sixteen (`Whole.whole_of_sixteen`) light's
coupling squared is `3/16`; the hand `e2 X` is then `(3/16) X`. -/
theorem hand_is_light_share (g2 e2 : ℚ) (X : ℝ)
    (hg : g2 * Whole.sumOver (fun _ t => t * t) = 1) (he : e2 * Whole.sumOver (fun q _ => q * q) = 1) :
    (e2 : ℝ) * X = 3 / 16 * X := by
  obtain ⟨_, h2, _⟩ := Whole.whole_of_sixteen g2 e2 hg he
  rw [h2]; push_cast; ring

/-- **The hand does not depend on the frame.** If the coupling and the price are the same at every frame of an
interval (`ForceWholeCarry.no_run_on`; `X` is a zone integral at one strength), so is the hand. -/
theorem hand_steady (I : Set ℝ) (e2 X : ℝ → ℝ) (he : ∀ t ∈ I, e2 t = 3 / 16) (c : ℝ) (hX : ∀ t ∈ I, X t = c)
    (t t' : ℝ) (ht : t ∈ I) (ht' : t' ∈ I) : e2 t * X t = e2 t' * X t' := by
  rw [he t ht, he t' ht', hX t ht, hX t' ht']

/-- At `X_0 = 0.0213699295377`, the hand `(3/16) X_0` lies in `(0.0040068, 0.0040069)`. -/
theorem hand_number : (0.0040068 : ℝ) < 3 / 16 * 0.0213699295377 ∧ 3 / 16 * (0.0213699295377 : ℝ) < 0.0040069 := by
  constructor <;> norm_num

/-- **The gap.** The place moves every `nu / eps = 128.00` to `128.01` frames. -/
theorem gap_number : (128.00 : ℝ) < 0.5129 / (3 / 16 * 0.0213699295377) ∧
    0.5129 / (3 / 16 * (0.0213699295377 : ℝ)) < 128.01 := by
  constructor
  · rw [lt_div_iff₀ (by norm_num)]; norm_num
  · rw [div_lt_iff₀ (by norm_num)]; norm_num

/-- `eps <= nu / (2 t)` exactly when `t <= nu / (2 eps)`. -/
theorem meets_iff (nu eps t : ℝ) (heps : 0 < eps) (ht : 0 < t) :
    eps ≤ nu / (2 * t) ↔ t ≤ nu / (2 * eps) := by
  rw [le_div_iff₀ (by positivity), le_div_iff₀ (by positivity)]
  constructor <;> intro h <;> linarith

/-- **The frame where the record's hand meets the bound:** `64.00 < nu / (2 eps) < 64.01`; past it, never. -/
theorem meets_frame : (64.00 : ℝ) < 0.5129 / (2 * (3 / 16 * 0.0213699295377)) ∧
    0.5129 / (2 * (3 / 16 * (0.0213699295377 : ℝ))) < 64.01 := by
  constructor
  · rw [lt_div_iff₀ (by norm_num)]; norm_num
  · rw [div_lt_iff₀ (by norm_num)]; norm_num

/-- **A steady place keeps no whole write.** Moves at `g + k g`, `g > 0`: move `k`'s write, whole at three times
its frame, is never whole before move `k + 1`. -/
theorem steady_never_whole (g : ℝ) (hg : 0 < g) (k : ℕ) :
    ¬ 3 * (g + k * g) ≤ g + (k + 1) * g := by
  have hk : (0 : ℝ) ≤ k := Nat.cast_nonneg k
  intro h; nlinarith

/-- **At the join's epoch the record's hand is more than `333` times the bound.** -/
theorem fails_at_join_epoch (t : ℝ) (ht : 21330 < t) :
    333 * (0.5129 / (2 * t)) < 3 / 16 * 0.0213699295377 := by
  have htp : 0 < t := by linarith
  have h1 : 0.5129 / (2 * t) < 0.5129 / (2 * 21330) :=
    div_lt_div_of_pos_left (by norm_num) (by norm_num) (by linarith)
  have h2 : 333 * ((0.5129 : ℝ) / (2 * 21330)) < 3 / 16 * 0.0213699295377 := by norm_num
  linarith

/-- **Below the meeting scale the coupling runs down, and the hand stays above `172` times the bound.** With
`e2 >= 4 pi / 127.95` (the measured `alpha_em(M_Z) = 1/127.95`, the floor of the running) and `X = X_0`. -/
theorem fails_below_meeting (e2 t : ℝ) (he : 4 * π / 127.95 ≤ e2) (ht : 21330 < t) :
    172 * (0.5129 / (2 * t)) < e2 * 0.0213699295377 := by
  have hp := Real.pi_gt_d4
  have h0 : (4 * 3.1415 / 127.95 : ℝ) < e2 := by
    have : (4 * 3.1415 / 127.95 : ℝ) < 4 * π / 127.95 := by
      apply div_lt_div_of_pos_right _ (by norm_num); linarith
    linarith
  have h1 : 0.5129 / (2 * t) < 0.5129 / (2 * 21330) :=
    div_lt_div_of_pos_left (by norm_num) (by norm_num) (by linarith)
  have h2 : 172 * ((0.5129 : ℝ) / (2 * 21330)) < (4 * 3.1415 / 127.95) * 0.0213699295377 := by norm_num
  nlinarith

/-- **At the first-frame law's frame the record's hand is more than `1.8` times the bound.** At `t >= 116.14`
(`116.55 - 0.41`). -/
theorem fails_at_first_law (t : ℝ) (ht : 116.14 ≤ t) :
    1.8 * (0.5129 / (2 * t)) < 3 / 16 * 0.0213699295377 := by
  have h1 : 0.5129 / (2 * t) ≤ 0.5129 / (2 * 116.14) :=
    div_le_div_of_nonneg_left (by norm_num) (by norm_num) (by linarith)
  have h2 : 1.8 * ((0.5129 : ℝ) / (2 * 116.14)) < 3 / 16 * 0.0213699295377 := by norm_num
  linarith

end CIRISHolon.HandEpoch
