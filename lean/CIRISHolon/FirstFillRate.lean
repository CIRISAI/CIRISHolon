/-
CIRISHolon.FirstFillRate: the walk's own write of the heaviest state at the first frame, against the rate
FIRST-FILL-1 asks (campaigns 117, 119; `conformance/omega/FIRST_FILL_RATE_NOTE.md`).

THE OBJECTS.
  * H0's frames (`FIRST_HEAT3_STAKE.md` H0; `FIRST_FILL1_STAKE.md` section 0): frame `n` from `t = 0`, `a` Planck times
    long, `T(n) = M_Pl / sqrt (2 h a n)`, in the radiation era `H = h T^2 / M_Pl`.
  * The write rule (`RipplesWrite`, ruled derived 2026-12-14): one frame writes a third; the first frame's record is whole
    at frame `9` at every tier (`RipplesWrite.frame_nine`). Tier one writes its thirds at frames `3, 6, 9`.
  * The heaviest state's occupation is such a record: holonomics (ruled 2026-12-13: a record is written whole into its
    cell at every scale), extended by the research lead on 2026-12-14 to a state's occupation: "Yes holonomics covers it".
  * FIRST-FILL-1's line G: a rate `Gamma = G H` at frame 1 growing as `T`; the empty state's deficit is
    `exp (-G (u - 1))` with `u = z / z_first = sqrt n`.
  * The bar's measure: the excess moves by the deficit weighted by the inverse decays, `D dz`, which at `z << 1` is
    `K z_first^3 sqrt n / 4 dn`. In `u = sqrt n` line G's weight is `2 u^2 exp (-G (u - 1)) du`.

PROVED.
  * `expansion_per_frame`        `H` times the frame's length is `1 / (2 n)`: the expansion at frame `n` per frame.
  * `expansion_first_frame`      at frame 1 it is `1/2`.
  * `write_whole_at_nine`        tier one's thirds, at frames `3, 6, 9`, make the whole at `RipplesWrite.beatEnd 1 = 9`.
  * `write_rate_over_expansion`  the write's mean rate, `1/9` a frame, over the expansion at frame 1: `2/9`.
  * `lineG_antideriv`, `lineG_one_value`, `lineG_partial_le`
                                 at `G = 1`, `F u = -2 exp (-(u - 1)) (u^2 + 2u + 2)` has derivative
                                 `2 u^2 exp (-(u - 1))`, `F 1 = -10`, and every partial weight `∫_1^b` is
                                 `F b + 10 ≤ 10`: line G at `G* = 1` carries the weight `10` (units `K z_first^3 / 4`).
  * `walk_deficit_closed`        the walk's write, deficit `1, 2/3, 1/3` on `[1,3], [3,6], [6,9]`, carries
                                 `16/3 + (2 sqrt 3 + 4 sqrt 6) / 3`.
  * `walk_deficit_window`        that is between `9.75` and `9.76`: `0.975` of what line G at `G* = 1` carries.
-/
import Mathlib.Analysis.SpecialFunctions.Integrals.Basic
import Mathlib.Analysis.SpecialFunctions.Integrals.Log
import Mathlib.Analysis.SpecialFunctions.Sqrt
import Mathlib.Analysis.SpecialFunctions.Pow.Real
import CIRISHolon.RipplesWrite

namespace CIRISHolon.FirstFillRate

open Real intervalIntegral

/-! ## The expansion per frame (H0) -/

/-- **The expansion per frame.** With `T = M / sqrt (2 h a n)` and `H = h T^2 / M`, `H` times the frame's length
`a / M` (`a` Planck times, `t_P = 1 / M`) is `1 / (2 n)`. -/
theorem expansion_per_frame (h a n M : ℝ) (hh : 0 < h) (ha : 0 < a) (hn : 0 < n) (hM : 0 < M) :
    (h * (M / Real.sqrt (2 * h * a * n)) ^ 2 / M) * (a / M) = 1 / (2 * n) := by
  have hpos : 0 ≤ 2 * h * a * n := by positivity
  rw [div_pow, Real.sq_sqrt hpos]
  field_simp

/-- **At the first frame the expansion is half a frame's worth.** -/
theorem expansion_first_frame (h a M : ℝ) (hh : 0 < h) (ha : 0 < a) (hM : 0 < M) :
    (h * (M / Real.sqrt (2 * h * a * 1)) ^ 2 / M) * (a / M) = 1 / 2 := by
  rw [expansion_per_frame h a 1 M hh ha one_pos hM]; norm_num

/-! ## The write -/

/-- **Whole at frame nine.** Tier one writes a third at each of its frames, `3, 6, 9`; three thirds make the whole at
the end of tier one's beat, frame `9` (`RipplesWrite.frame_nine`). -/
theorem write_whole_at_nine :
    RipplesWrite.beatEnd 1 = 9 ∧ (1 : ℝ) / 3 + 1 / 3 + 1 / 3 = 1 :=
  ⟨RipplesWrite.frame_nine, RipplesWrite.thirds_make_beat⟩

/-- **The write's mean rate against the expansion at frame 1.** The whole in nine frames is `1/9` a frame; over the
expansion's `1/2` a frame it is `2/9`. -/
theorem write_rate_over_expansion : ((1 : ℝ) / 9) / (1 / 2) = 2 / 9 := by norm_num

/-! ## Line G at `G* = 1`: its weight in the bar's measure -/

/-- The antiderivative of line G's weight at `G = 1`. -/
noncomputable def F (u : ℝ) : ℝ := -2 * Real.exp (-(u - 1)) * (u ^ 2 + 2 * u + 2)

theorem lineG_antideriv (u : ℝ) : HasDerivAt F (2 * u ^ 2 * Real.exp (-(u - 1))) u := by
  have h1 : HasDerivAt (fun u : ℝ => -(u - 1)) (-1) u := by
    simpa using ((hasDerivAt_id u).sub_const 1).fun_neg
  have h2 : HasDerivAt (fun u : ℝ => Real.exp (-(u - 1))) (Real.exp (-(u - 1)) * (-1)) u := h1.exp
  have h3 : HasDerivAt (fun u : ℝ => u ^ 2 + 2 * u + 2) (2 * u + 2) u := by
    have := ((hasDerivAt_pow 2 u).add ((hasDerivAt_id u).const_mul 2)).add_const 2
    simpa [mul_comm] using this
  have h4 := (h2.const_mul (-2)).mul h3
  unfold F
  refine h4.congr_deriv ?_
  ring

theorem lineG_one_value : F 1 = -10 := by
  unfold F; norm_num

theorem F_nonpos (u : ℝ) : F u ≤ 0 := by
  unfold F
  have he : 0 < Real.exp (-(u - 1)) := Real.exp_pos _
  have hq : 0 < u ^ 2 + 2 * u + 2 := by nlinarith [sq_nonneg (u + 1)]
  have : 0 < Real.exp (-(u - 1)) * (u ^ 2 + 2 * u + 2) := mul_pos he hq
  nlinarith

/-- **Line G at `G* = 1` carries at most `10`, and every partial weight is `F b + 10`.** -/
theorem lineG_partial_le (b : ℝ) :
    (∫ u in (1 : ℝ)..b, 2 * u ^ 2 * Real.exp (-(u - 1))) = F b + 10 ∧
    (∫ u in (1 : ℝ)..b, 2 * u ^ 2 * Real.exp (-(u - 1))) ≤ 10 := by
  have hint : (∫ u in (1 : ℝ)..b, 2 * u ^ 2 * Real.exp (-(u - 1))) = F b - F 1 := by
    apply integral_eq_sub_of_hasDerivAt (fun u _ => lineG_antideriv u)
    apply Continuous.intervalIntegrable
    fun_prop
  rw [hint, lineG_one_value]
  exact ⟨by ring, by linarith [F_nonpos b]⟩

/-! ## The walk's write: its weight in the same measure -/

/-- The weight of `sqrt n` over `[x, y]`, `n ≥ 0`. -/
theorem integral_sqrt' (x y : ℝ) :
    (∫ n in x..y, n ^ ((1 : ℝ) / 2)) = (y ^ ((1 : ℝ) / 2 + 1) - x ^ ((1 : ℝ) / 2 + 1)) / ((1 : ℝ) / 2 + 1) :=
  integral_rpow (Or.inl (by norm_num))

theorem rpow_three_halves (x : ℝ) (hx : 0 ≤ x) : x ^ ((1 : ℝ) / 2 + 1) = x * Real.sqrt x := by
  rw [Real.rpow_add' hx (by norm_num), Real.rpow_one, ← Real.sqrt_eq_rpow, mul_comm]

/-- The walk's write in the bar's measure (units `K z_first^3 / 4`): deficit `1` on `[1, 3]`, `2/3` on `[3, 6]`,
`1/3` on `[6, 9]`, zero after frame `9`. -/
noncomputable def walkDeficit : ℝ :=
  (∫ n in (1 : ℝ)..3, n ^ ((1 : ℝ) / 2)) + 2 / 3 * (∫ n in (3 : ℝ)..6, n ^ ((1 : ℝ) / 2)) +
    1 / 3 * (∫ n in (6 : ℝ)..9, n ^ ((1 : ℝ) / 2))

theorem sqrt_nine : Real.sqrt 9 = 3 := by
  rw [show (9 : ℝ) = 3 ^ 2 by norm_num, Real.sqrt_sq (by norm_num)]

theorem walk_deficit_closed :
    walkDeficit = 16 / 3 + (2 * Real.sqrt 3 + 4 * Real.sqrt 6) / 3 := by
  unfold walkDeficit
  rw [integral_sqrt', integral_sqrt', integral_sqrt']
  rw [rpow_three_halves 1 (by norm_num), rpow_three_halves 3 (by norm_num),
    rpow_three_halves 6 (by norm_num), rpow_three_halves 9 (by norm_num), sqrt_nine, Real.sqrt_one]
  ring

/-- **The walk's write carries `0.975` of line G's weight at `G* = 1`.** -/
theorem walk_deficit_window : 9.75 < walkDeficit ∧ walkDeficit < 9.76 := by
  rw [walk_deficit_closed]
  have h3 : (1.7320 : ℝ) < Real.sqrt 3 ∧ Real.sqrt 3 < 1.7321 := by
    constructor
    · rw [Real.lt_sqrt (by norm_num)]; norm_num
    · rw [Real.sqrt_lt' (by norm_num)]; norm_num
  have h6 : (2.4494 : ℝ) < Real.sqrt 6 ∧ Real.sqrt 6 < 2.4495 := by
    constructor
    · rw [Real.lt_sqrt (by norm_num)]; norm_num
    · rw [Real.sqrt_lt' (by norm_num)]; norm_num
  obtain ⟨a1, a2⟩ := h3
  obtain ⟨b1, b2⟩ := h6
  constructor <;> linarith

/-- **Less weight than line G at `G* = 1`.** -/
theorem walk_below_lineG_one : walkDeficit < 10 := by
  linarith [walk_deficit_window.2]

end CIRISHolon.FirstFillRate
