/-
CIRISHolon.RipplesJoin: the ripples' size from a change of the read's axis, by every site of the horizon
(campaign 117; `conformance/omega/RIPPLES_JOIN_NOTE.md`).

What the read gives at a change of its axis (`WriteWhere.lean`, `a5ae688c` on `lean/write-where-read-changes`):
  * no outcome is written for a state along the axis (`spread_zero_iff`, `still_read_writes_nothing`);
  * a site holding the old axis `n`, read on the new axis `n'`, has the outcome's spread
    `taken (1 - taken) = (1 - c) / 4` with `c = (n . n')^2` (from `taken n v = (1 - n . v) / 2`);
  * an older record keeps the share `c` along its own axis from the first read on at width zero
    (`record_share_zero_width`); only for `c = 0` does it vanish;
  * the change moves every site of the holder (`every_site_changes`).

The size with every bit of the holder `S` (nats) a read of one bit's share, at the change's spread:
`A = (1 - c) (1/4) ln 2 (y / ln 3)^2 / (4 ln 3 S)`. An older record at share `c` keeps `c` of its shift, an amplitude,
so it adds `c^2` times its own size.

Hypotheses, each named on its theorem:
  * `hM`: every site reads (`every_site_changes`): the holder's `S / ln 2` bits are each a read;
  * `hu`: a read is one bit of the holder's record: its shift is `ln 2 / (2 S)`;
  * `hq`: the outcome's spread at the change, `(1 - c) / 4` (`spread_at_change` below, the form of `WriteWhere.spread`);
  * `hshare`: an older record's shift kept at the share `c` (`WriteWhere.record_share_zero_width`);
  * `hcap`: the horizon's capacity, a quarter nat per Planck area, `pi r^2` nats at radius `r` Planck lengths;
  * `hy`: `64.02 ≤ y ≤ 64.05`, the pivot's count of scales with W-SHARP's centroid (`RipplesTilt.window_ns`).

PROVED:

  * `spread_at_change`     `((1 - d) / 2) (1 - (1 - d) / 2) = (1 - d^2) / 4`: with `c = d^2`, the spread is `(1 - c) / 4`.
  * `join_size`            Under `hM`, `hu`, `hq`: `size y q M u = (1 - c) (1/4) ln 2 (y / ln 3)^2 / (4 ln 3 S)`.
  * `old_share_variance`   Under `hshare`: an older record's shift `c u` has variance `c^2 (u^2 q)`.
  * `log3_window`          `1.0983 < ln 3 < 1.0989`, from `3^5 = 243` against `2^8 = 256`.
  * `join_coeff_window`    With `hy`: `133.5 < (1/4) ln 2 (y / ln 3)^2 / (4 ln 3) < 134.5`.
  * `holder_three`         Three times the radius holds nine times the capacity: `pi (3 r)^2 = 9 pi r^2`.
  * `join_flat`            One holder for every tier: each tier's variance is `j^2 (M u^2 q)`, and the tilt stays
                           `-2 / x` (`RipplesTilt.tilt_whole`).
  * `kurtosis_falls`       `M` independent reads: the standardized fourth cumulant is `(1 - 6q) / (M q)`, `-2 / M` at
                           `q = 1/4`.
  * `skew_sq_falls`        The squared standardized third cumulant of `M` reads is `k3^2 / (M q^3)`.
-/
import Mathlib.Tactic
import Mathlib.Data.Complex.ExponentialBounds
import CIRISHolon.RipplesTilt
import CIRISHolon.RipplesSize
import CIRISHolon.RipplesWrite

namespace CIRISHolon.RipplesJoin

open Real CIRISHolon.RipplesTilt CIRISHolon.RipplesSize

/-- **The spread at the change.** `taken = (1 - d) / 2` with `d = n . n'`: `taken (1 - taken) = (1 - d^2) / 4`. -/
theorem spread_at_change (d : ℝ) : ((1 - d) / 2) * (1 - (1 - d) / 2) = (1 - d ^ 2) / 4 := by ring

/-- **The size goes as `(1 - c) / S`.** Every site reads (`hM`), each read one bit's share (`hu`), at the change's
spread (`hq`). -/
theorem join_size (y S M u q c : ℝ) (hS : 0 < S) (hM : M = S / Real.log 2) (hu : u = Real.log 2 / (2 * S))
    (hq : q = (1 - c) / 4) :
    size y q M u = (1 - c) * ((1 / 4) * Real.log 2 * (y / Real.log 3) ^ 2 / (4 * Real.log 3 * S)) := by
  have hl : Real.log 3 ≠ 0 := (Real.log_pos (by norm_num)).ne'
  have h2 : Real.log 2 ≠ 0 := (Real.log_pos (by norm_num)).ne'
  subst hM; subst hu; subst hq
  unfold size; field_simp; ring

/-- **An older record at share `c`.** Its shift is kept as `c u` (`hshare`), so its variance is `c^2 (u^2 q)`. -/
theorem old_share_variance (c u u' q : ℝ) (hshare : u' = c * u) : u' ^ 2 * q = c ^ 2 * (u ^ 2 * q) := by
  subst hshare; ring

/-- **`ln 3` to four places**, from `3^5 = 243` and `2^8 = 256`: `5 ln 3 = 8 ln 2 - ln (256/243)`. -/
theorem log3_window : 1.0983 < Real.log 3 ∧ Real.log 3 < 1.0989 := by
  have hsplit : 5 * Real.log 3 = 8 * Real.log 2 - Real.log (256 / 243) := by
    rw [Real.log_div (by norm_num) (by norm_num)]
    have h243 : Real.log 243 = 5 * Real.log 3 := by
      rw [show (243 : ℝ) = 3 ^ 5 by norm_num, Real.log_pow]; norm_num
    have h256 : Real.log 256 = 8 * Real.log 2 := by
      rw [show (256 : ℝ) = 2 ^ 8 by norm_num, Real.log_pow]; norm_num
    rw [h243, h256]; ring
  have hup : Real.log (256 / 243) ≤ 256 / 243 - 1 := Real.log_le_sub_one_of_pos (by norm_num)
  have hlo : 1 - (256 / 243 : ℝ)⁻¹ ≤ Real.log (256 / 243) := Real.one_sub_inv_le_log_of_pos (by norm_num)
  have l2a := Real.log_two_gt_d9
  have l2b := Real.log_two_lt_d9
  norm_num at hup hlo
  constructor <;> nlinarith

/-- **The coefficient.** With `64.02 ≤ y ≤ 64.05`: `133.5 < (1/4) ln 2 (y / ln 3)^2 / (4 ln 3) < 134.5`. -/
theorem join_coeff_window (y : ℝ) (hy1 : 64.02 ≤ y) (hy2 : y ≤ 64.05) :
    133.5 < (1 / 4) * Real.log 2 * (y / Real.log 3) ^ 2 / (4 * Real.log 3) ∧
    (1 / 4) * Real.log 2 * (y / Real.log 3) ^ 2 / (4 * Real.log 3) < 134.5 := by
  obtain ⟨l3a, l3b⟩ := log3_window
  have l2a := Real.log_two_gt_d9
  have l2b := Real.log_two_lt_d9
  have hL : 0 < Real.log 3 := by linarith
  have hform : (1 / 4) * Real.log 2 * (y / Real.log 3) ^ 2 / (4 * Real.log 3) =
      Real.log 2 * y ^ 2 / (16 * Real.log 3 ^ 3) := by
    field_simp; ring
  rw [hform]
  have hL3lo : 1.0983 ^ 3 < Real.log 3 ^ 3 := pow_lt_pow_left₀ l3a (by norm_num) (by norm_num)
  have hL3hi : Real.log 3 ^ 3 < 1.0989 ^ 3 := pow_lt_pow_left₀ l3b hL.le (by norm_num)
  have hd : 0 < 16 * Real.log 3 ^ 3 := by positivity
  have hy2lo : 64.02 ^ 2 ≤ y ^ 2 := by nlinarith
  have hy2hi : y ^ 2 ≤ 64.05 ^ 2 := by nlinarith
  constructor
  · rw [lt_div_iff₀ hd]; norm_num at hL3hi ⊢; nlinarith
  · rw [div_lt_iff₀ hd]; norm_num at hL3lo ⊢; nlinarith

/-- **Three times the radius, nine times the capacity** (`hcap`: a quarter nat per Planck area). -/
theorem holder_three (r : ℝ) (cap : ℝ → ℝ) (hcap : ∀ s, cap s = π * s ^ 2) :
    cap (3 * r) = 9 * cap r := by
  rw [hcap, hcap]; ring

/-- **One holder for every tier: the ladder stays flat.** -/
theorem join_flat (j : ℕ) (M u q c x : ℝ) (hx : 0 < x) :
    (wholeOnLadder j u) ^ 2 * (M * q) = (j : ℝ) ^ 2 * (M * u ^ 2 * q) ∧
    HasDerivAt (fun l : ℝ => Real.log c + 2 * Real.log (-l)) (-2 / x) (-x) := by
  refine ⟨?_, (tilt_whole c x hx).1⟩
  rw [wholeOnLadder_eq]; ring

/-- **The kurtosis falls as `1 / M`.** -/
theorem kurtosis_falls (M u q : ℝ) (hM : 0 < M) (hu : u ≠ 0) (hq : 0 < q) :
    M * (u ^ 4 * (q * (1 - 6 * q))) / (M * u ^ 2 * q) ^ 2 = (1 - 6 * q) / (M * q) ∧
    M * (u ^ 4 * ((1 / 4) * (1 - 6 * (1 / 4)))) / (M * u ^ 2 * (1 / 4)) ^ 2 = -2 / M := by
  constructor
  · field_simp; ring
  · field_simp; ring

/-- **The squared skewness falls as `1 / M`.** -/
theorem skew_sq_falls (M u q k3 : ℝ) (hM : 0 < M) (hu : u ≠ 0) (hq : 0 < q) :
    (M * u ^ 3 * k3) ^ 2 / (M * u ^ 2 * q) ^ 3 = k3 ^ 2 / (M * q ^ 3) := by
  field_simp; ring

end CIRISHolon.RipplesJoin
