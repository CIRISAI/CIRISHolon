/-
CIRISHolon.RipplesEpoch: which write the sky keeps, and the epoch it reads
(campaign 117; `conformance/omega/RIPPLES_EPOCH_NOTE.md`).

The record's statements this file stands on, each named on the theorem that uses it:
  * `WriteWhere.record_share_zero_width`: a record written along `n`, read on `n'` at width zero, keeps the share
    `(n . n')^2` from the first read on. Re-proved here on `Read.read` for the case the place's move gives,
    `n . n' = 0` (`PlaceMove.place_move_share`, `OwedPay.ripples_angle`: every move of the place has `c = 0`);
  * `RipplesJoin.join_size`, `old_share_variance`: after a change the size is `A_new + c^2 A_old`;
  * `RipplesJoin.holder_three` with the join note's step 3: a change at frame `t` writes on the tier whose frame is
    `t` and is whole one beat of that tier later, at frame `3 t`, in the Hubble holder of that frame, radius
    `2 (3 t) = 6 t` cells (H0: the Hubble radius is `2 n` cells at frame `n`; `RipplesWrite.shift_at_nine`);
  * PLACE-MOVE-1 (measured on the kernel): the place moves one class every `nu / eps` frames, `nu = 0.5129`; at
    `X_0` that is `24` frames.

PROVED:

  * `share_zero_width`    One zero-width read on `n'` takes a state's share along `n` to `(n' . v)(n . n')`.
  * `move_kills`          A record along `n`, read `m ≥ 1` times on an orthogonal axis at width zero, keeps share `0`.
  * `kept_is_last`        After the `(k+1)`-th move the size standing is that move's write, whatever stood before.
  * `kept_is_last_c`      The same with the change's `c` named: at `c = 0` nothing older is kept.
  * `whole_before_next`   A write at `t` is whole before the next move at `t'` exactly when `t' - t ≥ 2 t`.
  * `steady_whole_iff`    Moves at `t0 + k g`: move `k`'s write is whole before move `k + 1` exactly when
                          `2 (t0 + k g) ≤ g`.
  * `steady_never_whole`  With the first move one gap after the start (`t0 = g`, PLACE-MOVE-1), no move's write is ever
                          whole before the next: a steady place keeps no whole record.
  * `x0_gap_short`        At `X_0` the gap is `24` frames; a write at frame `t ≥ 13` needs more than `24`.
  * `epoch_window`        The kept size `C / (pi a^2 (3 t)^2)` with `133.5 < C < 134.5`, `a^2 = 16 ln 2 / 9`, equal to
                          the measured `2.099e-9`, puts the last move at `21330 < t < 21480` frames.
  * `hand_at_epoch`       The last move's write is whole only if the gap after it, `nu / eps`, is at least `2 t`:
                          `eps ≤ nu / (2 t)`; at `nu = 0.5129`, `t > 21330`: `eps < 1.21e-5`.
-/
import Mathlib.Tactic
import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.Real.Pi.Bounds
import CIRISHolon.Read

namespace CIRISHolon.RipplesEpoch

open Real CIRISHolon.Read

/-! ## 1. A move of the place kills what was written before it -/

/-- One zero-width read on `n'` takes any state's share along `n` to `(n' . v) (n . n')`. -/
theorem share_zero_width (n n' v : Vec) : dot n (read n' 0 v) = dot n' v * dot n n' := by
  simp only [Read.read, Read.dot]; ring

/-- **A move kills the older record.** A record along `n`, read `m ≥ 1` times on an axis orthogonal to `n` at width
zero, keeps share `0` along `n` (`WriteWhere.record_share_zero_width` at `c = 0`). -/
theorem move_kills (n n' : Vec) (hc : dot n n' = 0) (m : ℕ) (hm : 1 ≤ m) :
    dot n ((read n' 0)^[m] n) = 0 := by
  obtain ⟨k, rfl⟩ : ∃ k, m = k + 1 := ⟨m - 1, by omega⟩
  rw [Function.iterate_succ_apply', share_zero_width, hc, mul_zero]

/-! ## 2. The size standing after a run of moves -/

/-- The size standing after `k` moves at frames `t 0, t 1, ...`, each a change with share `c`: the new write `A (t k)`
plus `c^2` times what stood (`RipplesJoin.join_size`, `old_share_variance`). `A0` is what stood before the first move
(the first frame's record). -/
def standing (A : ℝ → ℝ) (c A0 : ℝ) (t : ℕ → ℝ) : ℕ → ℝ
  | 0 => A0
  | k + 1 => A (t k) + c ^ 2 * standing A c A0 t k

/-- **The kept write is the last move's.** With every move at `c = 0`, the size standing after move `k` is that
move's write, whatever stood before it. -/
theorem kept_is_last (A : ℝ → ℝ) (A0 : ℝ) (t : ℕ → ℝ) (k : ℕ) :
    standing A 0 A0 t (k + 1) = A (t k) := by
  simp [standing]

/-- The same with the share named: at `c = 0`, nothing older is kept. -/
theorem kept_is_last_c (A : ℝ → ℝ) (c A0 : ℝ) (t : ℕ → ℝ) (k : ℕ) (hc : c = 0) :
    standing A c A0 t (k + 1) = A (t k) := by
  subst hc; exact kept_is_last A A0 t k

/-! ## 3. When a move's write is whole -/

/-- The frame at which a write made at frame `t` is whole: one beat of the tier whose frame is `t` (join note,
step 3; `RipplesJoin.holder_three`). -/
def wholeAt (t : ℝ) : ℝ := 3 * t

/-- **Whole before the next move** exactly when the gap is at least twice the move's frame. -/
theorem whole_before_next (t t' : ℝ) : wholeAt t ≤ t' ↔ 2 * t ≤ t' - t := by
  unfold wholeAt; constructor <;> intro h <;> linarith

/-- **A steady place.** Moves at `t0 + k g`: move `k`'s write is whole before move `k + 1` exactly when
`2 (t0 + k g) ≤ g`. -/
theorem steady_whole_iff (t0 g : ℝ) (k : ℕ) :
    wholeAt (t0 + k * g) ≤ t0 + (k + 1) * g ↔ 2 * (t0 + k * g) ≤ g := by
  unfold wholeAt; constructor <;> intro h <;> linarith

/-- **A steady place keeps no whole record.** With the first move one gap after the start (`t0 = g > 0`), no move's
write is whole before the next move overwrites it. -/
theorem steady_never_whole (g : ℝ) (hg : 0 < g) (k : ℕ) :
    ¬ wholeAt (g + k * g) ≤ g + (k + 1) * g := by
  rw [steady_whole_iff]
  have hk : (0 : ℝ) ≤ k := Nat.cast_nonneg k
  nlinarith

/-- **At `X_0` the gap is short.** The gap is `24` frames; a write at frame `t ≥ 13` needs a gap over `24`. -/
theorem x0_gap_short (t : ℝ) (ht : 13 ≤ t) : ¬ (2 * t ≤ 24) := by
  intro h; linarith

/-! ## 4. The epoch the measured size reads -/

/-- **The epoch.** The kept write's size at frame `t`, `C / (pi a^2 (3 t)^2)` (`RipplesJoin.join_size` at `c = 0`,
holder radius `2 (3 t) = 6 t` cells of `a` Planck lengths, the Hubble radius at the whole frame `3 t`, `a^2 = 16 ln 2 / 9`), with the coefficient `133.5 < C < 134.5`
(`RipplesJoin.join_coeff_window`), equal to the measured `2.099e-9`, puts the last move at `21330 < t < 21480`. -/
theorem epoch_window (t C a2 : ℝ) (ht : 0 < t) (ha : a2 = 16 * Real.log 2 / 9)
    (hC1 : 133.5 < C) (hC2 : C < 134.5) (hA : C / (π * a2 * (6 * t) ^ 2) = 2.099e-9) :
    21330 < t ∧ t < 21480 := by
  have l2a := Real.log_two_gt_d9
  have l2b := Real.log_two_lt_d9
  have p1 := Real.pi_gt_d4
  have p2 := Real.pi_lt_d4
  have ha1 : 1.2322 < a2 := by rw [ha]; linarith
  have ha2 : a2 < 1.2323 := by rw [ha]; linarith
  have hpa1 : 3.1415 * 1.2322 < π * a2 := by nlinarith
  have hpa2 : π * a2 < 3.1416 * 1.2323 := by nlinarith
  have hden : 0 < π * a2 * (6 * t) ^ 2 := by positivity
  have hCeq : C = 2.099e-9 * (π * a2 * (6 * t) ^ 2) := by
    rw [div_eq_iff hden.ne'] at hA; linarith
  have ht2 : 0 < t ^ 2 := by positivity
  have hform : C = (2.099e-9 * 36) * (π * a2) * t ^ 2 := by rw [hCeq]; ring
  constructor
  · by_contra h
    push_neg at h
    have h2 : t ^ 2 ≤ 21330 ^ 2 := by nlinarith
    have : C < (2.099e-9 * 36) * (3.1416 * 1.2323) * 21330 ^ 2 := by
      rw [hform]
      have : (π * a2) * t ^ 2 < (3.1416 * 1.2323) * 21330 ^ 2 := by nlinarith
      nlinarith
    norm_num at this; linarith
  · by_contra h
    push_neg at h
    have h2 : 21480 ^ 2 ≤ t ^ 2 := by nlinarith
    have hP0 : (0 : ℝ) ≤ π * a2 := by linarith
    have hm : (3.1415 * 1.2322) * 21480 ^ 2 < (π * a2) * t ^ 2 :=
      calc (3.1415 * 1.2322) * 21480 ^ 2 < (π * a2) * 21480 ^ 2 :=
            mul_lt_mul_of_pos_right hpa1 (by norm_num)
        _ ≤ (π * a2) * t ^ 2 := mul_le_mul_of_nonneg_left h2 hP0
    have : (2.099e-9 * 36) * (3.1415 * 1.2322) * 21480 ^ 2 < C := by
      rw [hform, mul_assoc, mul_assoc (2.099e-9 * 36)]
      exact mul_lt_mul_of_pos_left hm (by norm_num)
    norm_num at this; linarith

/-- **The hand at the epoch.** The place moves every `nu / eps` frames (PLACE-MOVE-1). The last move's write, at
frame `t`, is whole only if the gap after it is at least `2 t`: exactly when `eps ≤ nu / (2 t)`. -/
theorem hand_at_epoch (nu eps t : ℝ) (heps : 0 < eps) (ht : 0 < t) :
    2 * t ≤ nu / eps ↔ eps ≤ nu / (2 * t) := by
  rw [le_div_iff₀ heps, le_div_iff₀ (by positivity)]
  constructor <;> intro h <;> linarith

/-- **The number.** At `nu = 0.5129` and `t > 21330`, a whole last write asks `eps < 1.21e-5`. -/
theorem hand_at_epoch_number (eps t : ℝ) (heps : 0 < eps) (ht : 21330 < t)
    (hwhole : 2 * t ≤ 0.5129 / eps) : eps < 1.21e-5 := by
  have h := (hand_at_epoch 0.5129 eps t heps (by linarith)).1 hwhole
  have : 0.5129 / (2 * t) < 0.5129 / (2 * 21330) := by
    apply div_lt_div_of_pos_left (by norm_num) (by norm_num) (by linarith)
  have h3 : (0.5129 : ℝ) / (2 * 21330) < 1.21e-5 := by norm_num
  linarith

end CIRISHolon.RipplesEpoch
