/-
CIRISHolon.RipplesTilt: the ripples' tilt under the whole on the ladder
(campaign 117; `conformance/omega/FIRST_RIPPLES_NOTE.md`).

**The whole on the ladder** (`wholeOnLadder`): a tier-`j` outcome shifts its block's curvature by `u` at each of the
`j` nested scales the block holds. It is holonomics (ruled by the research lead on 2026-12-13,
`conformance/unify/FORCE_WHOLE.md`: a record is written whole into its cell, at every scale) read on the ladder of
closed views, which the research lead ruled on 2026-12-14 lands as derived. Under it a tier-`j` block's shift is
`j u`, its variance `j^2` times one shift's, the spectrum per `ln k` goes as `(ln(1/k))^2`, and its log-slope is
`-2 / ln(1/k)`.

PROVED:

  * `whole_shift`       `j` equal shifts `u`, one for each scale of the block, sum to `j u`.
  * `wholeOnLadder_eq`  Under the whole on the ladder a tier-`j` block's shift is `j u`.
  * `whole_variance`    A two-outcome read of variance `q` scaled by `j u` has variance `j^2 (u^2 q)`: WHOLE.
  * `wholeOnLadder_variance` Under the whole on the ladder the block's variance is `j^2 (u^2 q)`.
  * `chain_variance`    `j` independent outcomes, one per scale, have variance `j (u^2 q)`: CHAIN.
  * `tier_to_log`       Per-tier variance `K j^p` with `j = x / ln 3` is `(K / (ln 3)^p) x^p` in `x = ln(1/k)`.
  * `log_slope`         `ln Δ = ln c + p ln(-l)` at `l = ln k = -x` has derivative `-p / x`: the tilt `-p / ln(1/k)`.
  * `log_running`       The tilt `p / l` has derivative `-p / x^2` at `l = -x`: the running `-p / ln^2(1/k)`.
  * `tilt_whole`        WHOLE (`p = 2`): tilt `-2 / x`, running `-2 / x^2`. `tilt_chain`: CHAIN (`p = 1`), `-1 / x`.
  * `tier_tilt`         The exact tier form: `-log_3` of the ratio of tier `j + 1`'s variance to tier `j`'s is
                        `-p ln(1 + 1/j) / ln 3`.
  * `ns_window`         With `62.40 ≤ x ≤ 62.42` (the record's `ln K1 = 62.411`), `0.9679 < 1 - 2/x < 0.9681`.
  * `running_window`    With the same `x`, `-5.14e-4 < -2/x^2 < -5.13e-4`.
  * `bern_var`, `bern_k3` The central moments of a two-outcome read with weight `p`: `p (1 - p)` and
                        `p (1 - p) (1 - 2p)`.
  * `window_tilt`       A tier window of centroid `mu` and spread `v` in `ln x` gives the period-averaged spectrum
                        `(N + mu)^2 + v` (`N = ln(1/k)`), whose slope in `N` is `2 (N + mu) / ((N + mu)^2 + v)`.
  * `window_ns`         With `64.02 ≤ N + mu ≤ 64.05` (W-SHARP's `mu = 1.6255` on `ln K1 = 62.411`) and
                        `0 ≤ v ≤ 1.2`, `0.9687 < 1 - 2 (N + mu) / ((N + mu)^2 + v) < 0.9689`.
  * `no_skew`           One bit written whole has weights a half each (`ReadWidth.weights_half`), so `q = 1/4` and
                        the third cumulant of a tier's step, scaled by `j u`, is zero.

The hypotheses each theorem uses are stated on it; the record constructs them as the note says: `x` is the
record's `ln K1`, the count of scales from the first frame's cell to the pivot, `mu` is W-SHARP's centroid (the
referee `engine/crates/holon-closure/tests/ripples_channel.rs`), and the width zero of `no_skew` is
`ReadWidth.one_bit_iff`'s one bit.
-/
import Mathlib.Tactic
import Mathlib.Analysis.SpecialFunctions.Log.Deriv
import CIRISHolon.ReadWidth

namespace CIRISHolon.RipplesTilt

open Real Finset

/-- **The whole at every scale.** One shift `u` written at each of the `j` scales sums to `j u`. -/
theorem whole_shift (j : ℕ) (u : ℝ) : ∑ _i ∈ range j, u = (j : ℝ) * u := by
  simp [sum_const, card_range, nsmul_eq_mul]

/-- **The whole on the ladder.** A tier-`j` outcome shifts its block's curvature by `u` at each of the `j` nested
scales the block holds: the block's shift is the sum of those `j` shifts. -/
def wholeOnLadder (j : ℕ) (u : ℝ) : ℝ := ∑ _i ∈ range j, u

/-- Under the whole on the ladder a tier-`j` block's shift is `j u`. -/
theorem wholeOnLadder_eq (j : ℕ) (u : ℝ) : wholeOnLadder j u = (j : ℝ) * u := whole_shift j u

/-- Under the whole on the ladder, a two-outcome read of variance `q` gives the block variance `j^2 (u^2 q)`. -/
theorem wholeOnLadder_variance (j : ℕ) (u q : ℝ) :
    (wholeOnLadder j u) ^ 2 * q = (j : ℝ) ^ 2 * (u ^ 2 * q) := by
  rw [wholeOnLadder_eq]; ring

/-- **WHOLE.** One outcome of variance `q`, written whole at `j` scales, has variance `j^2 (u^2 q)`. -/
theorem whole_variance (j : ℕ) (u q : ℝ) : ((j : ℝ) * u) ^ 2 * q = (j : ℝ) ^ 2 * (u ^ 2 * q) := by ring

/-- **CHAIN.** `j` independent outcomes, each of variance `u^2 q`, have variance `j (u^2 q)`. -/
theorem chain_variance (j : ℕ) (u q : ℝ) : ∑ _i ∈ range j, u ^ 2 * q = (j : ℝ) * (u ^ 2 * q) := by
  simp [sum_const, card_range, nsmul_eq_mul]

/-- **Tiers to the logarithm.** With `j = x / ln 3`, `K j^p = (K / (ln 3)^p) x^p`. -/
theorem tier_to_log (K x : ℝ) (p : ℕ) :
    K * (x / Real.log 3) ^ p = (K / (Real.log 3) ^ p) * x ^ p := by
  rw [div_pow]; ring

/-- **The tilt.** `ln Δ(l) = ln c + p ln(-l)` with `l = ln k`; at `l = -x`, `x = ln(1/k) > 0`, its slope is `-p/x`. -/
theorem log_slope (p c x : ℝ) (hx : 0 < x) :
    HasDerivAt (fun l : ℝ => Real.log c + p * Real.log (-l)) (-p / x) (-x) := by
  have hneg : HasDerivAt (fun l : ℝ => -l) (-1) (-x) := hasDerivAt_neg (-x)
  have hlog : HasDerivAt Real.log x⁻¹ (-(-x)) := by
    rw [neg_neg]; exact Real.hasDerivAt_log hx.ne'
  have hcomp := hlog.comp (-x) hneg
  have h2 := (hcomp.const_mul p).const_add (Real.log c)
  refine h2.congr_deriv ?_
  field_simp

/-- **The running.** The tilt `p / l` (which is `-p / x` at `l = -x`) has slope `-p / x^2`. -/
theorem log_running (p x : ℝ) (hx : 0 < x) :
    HasDerivAt (fun l : ℝ => p / l) (-p / x ^ 2) (-x) := by
  have h := (hasDerivAt_inv (show (-x : ℝ) ≠ 0 by linarith)).const_mul p
  have e : (fun l : ℝ => p / l) = fun y => p * y⁻¹ := by funext l; rw [div_eq_mul_inv]
  rw [e]
  convert h using 1
  rw [neg_sq]; field_simp

/-- **WHOLE's tilt and running.** `p = 2`: `-2/x` and `-2/x^2`. -/
theorem tilt_whole (c x : ℝ) (hx : 0 < x) :
    HasDerivAt (fun l : ℝ => Real.log c + 2 * Real.log (-l)) (-2 / x) (-x) ∧
    HasDerivAt (fun l : ℝ => 2 / l) (-2 / x ^ 2) (-x) :=
  ⟨log_slope 2 c x hx, log_running 2 x hx⟩

/-- **CHAIN's tilt.** `p = 1`: `-1/x`. -/
theorem tilt_chain (c x : ℝ) (hx : 0 < x) :
    HasDerivAt (fun l : ℝ => Real.log c + 1 * Real.log (-l)) (-1 / x) (-x) :=
  log_slope 1 c x hx

/-- **The exact tier form.** With per-tier variance `K j^p`, `K > 0`, `j > 0`:
`-log_3 (K (j+1)^p / (K j^p)) = -p ln(1 + 1/j) / ln 3`. -/
theorem tier_tilt (K j : ℝ) (p : ℕ) (hK : 0 < K) (hj : 0 < j) :
    -(Real.log (K * (j + 1) ^ p / (K * j ^ p)) / Real.log 3) =
      -((p : ℝ) * Real.log (1 + 1 / j) / Real.log 3) := by
  have hj1 : (0 : ℝ) < j + 1 := by linarith
  have hratio : K * (j + 1) ^ p / (K * j ^ p) = (1 + 1 / j) ^ p := by
    rw [one_add_div hj.ne', div_pow]
    field_simp
  rw [hratio, Real.log_pow]

/-- **The number.** With `62.40 ≤ x ≤ 62.42`, `0.9679 < 1 - 2/x < 0.9681`. -/
theorem ns_window (x : ℝ) (h1 : 62.40 ≤ x) (h2 : x ≤ 62.42) :
    0.9679 < 1 - 2 / x ∧ 1 - 2 / x < 0.9681 := by
  have hx : 0 < x := by linarith
  constructor
  · have : 2 / x < 0.0321 := by rw [div_lt_iff₀ hx]; nlinarith
    linarith
  · have : 0.0319 < 2 / x := by rw [lt_div_iff₀ hx]; nlinarith
    linarith

/-- **The running's number.** With `62.40 ≤ x ≤ 62.42`, `-5.14e-4 < -2/x^2 < -5.13e-4`. -/
theorem running_window (x : ℝ) (h1 : 62.40 ≤ x) (h2 : x ≤ 62.42) :
    -5.14e-4 < -2 / x ^ 2 ∧ -2 / x ^ 2 < -5.13e-4 := by
  have hx2 : 0 < x ^ 2 := by positivity
  have hlo : 3893.76 ≤ x ^ 2 := by nlinarith
  have hhi : x ^ 2 ≤ 3896.2564 := by nlinarith
  constructor
  · have : 2 / x ^ 2 < 5.14e-4 := by rw [div_lt_iff₀ hx2]; nlinarith
    rw [neg_div]; linarith
  · have : 5.13e-4 < 2 / x ^ 2 := by rw [lt_div_iff₀ hx2]; nlinarith
    rw [neg_div]; linarith

/-- **The window's tilt.** Under the whole on the ladder the period-averaged spectrum over a tier window of
centroid `mu` and spread `v` in `ln x` is proportional to `(N + mu)^2 + v`, `N = ln(1/k)`; its log-slope in `N`. -/
theorem window_tilt (mu v N : ℝ) (hv : 0 ≤ v) (hy : 0 < N + mu) :
    HasDerivAt (fun n : ℝ => Real.log ((n + mu) ^ 2 + v)) (2 * (N + mu) / ((N + mu) ^ 2 + v)) N := by
  have hpos : 0 < (N + mu) ^ 2 + v := by positivity
  have h1 : HasDerivAt (fun n : ℝ => (n + mu) ^ 2 + v) (2 * (N + mu)) N := by
    have := ((hasDerivAt_id N).add_const mu).pow 2
    refine (this.add_const v).congr_deriv ?_
    simp
  exact h1.log hpos.ne'

/-- **The number under W-SHARP.** With `64.02 ≤ y = N + mu ≤ 64.05` and `0 ≤ v ≤ 1.2`:
`0.9687 < 1 - 2 y / (y^2 + v) < 0.9689`. -/
theorem window_ns (y v : ℝ) (h1 : 64.02 ≤ y) (h2 : y ≤ 64.05) (hv0 : 0 ≤ v) (hv1 : v ≤ 1.2) :
    0.9687 < 1 - 2 * y / (y ^ 2 + v) ∧ 1 - 2 * y / (y ^ 2 + v) < 0.9689 := by
  have hd : 0 < y ^ 2 + v := by nlinarith
  constructor
  · have : 2 * y / (y ^ 2 + v) < 0.0313 := by rw [div_lt_iff₀ hd]; nlinarith
    linarith
  · have : 0.0311 < 2 * y / (y ^ 2 + v) := by rw [lt_div_iff₀ hd]; nlinarith
    linarith

/-- The second central moment of a two-outcome read with weight `p` on `1`. -/
theorem bern_var (p : ℝ) : p * (1 - p) ^ 2 + (1 - p) * (0 - p) ^ 2 = p * (1 - p) := by ring

/-- The third central moment of a two-outcome read with weight `p` on `1`. -/
theorem bern_k3 (p : ℝ) :
    p * (1 - p) ^ 3 + (1 - p) * (0 - p) ^ 3 = p * (1 - p) * (1 - 2 * p) := by ring

/-- **No skewness.** A read of width zero writes one bit whole: its weights are a half each
(`ReadWidth.weights_half`), so `q = 1/4`, and the third cumulant of a tier's step `j u (o - p)` is zero. -/
theorem no_skew (j : ℕ) (u : ℝ) :
    let p := (1 + (0 : ℝ)) / 2
    p * (1 - p) = 1 / 4 ∧ ((j : ℝ) * u) ^ 3 * (p * (1 - p) * (1 - 2 * p)) = 0 := by
  intro p
  have hp : p = 1 / 2 := (CIRISHolon.ReadWidth.weights_half 0 rfl).1
  rw [hp]; constructor <;> norm_num

end CIRISHolon.RipplesTilt
