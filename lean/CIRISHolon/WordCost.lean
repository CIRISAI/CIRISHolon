/-
CIRISHolon.WordCost: what a held word costs, and when a closed set's cost is its count of words.

A word is held by a pump: each beat the walk turns it and reads it (`Contact.beat_contracts`), and
the pump then puts back the fraction `a` of what is missing. The rent of a beat is what the pump
adds. WORD-COST-4 (`conformance/unify/WORD_COST4_RESULTS.md`) read the rents of the sixteen words on
the kernel; this file is the algebra that read rests on.

  * `rent_is_throughput`  The rent of a beat is `a (1 - ρ) / (1 - a)`, with `ρ` the share the word
                          holds after the pump. A rent is the pump's throughput, never a property of
                          the word alone.
  * `cost_ratio`          So the cost of one set of words over another is
                          `Σ (1 - ρ) / Σ (1 - ρ)`: the pump's strength cancels, the shares stay.
  * `count_when_no_share` When no word holds a share, the ratio is the count of words over the count
                          of words.
  * `sixteen_over_three`  Sixteen words over three: `16 / 3`.
  * `weak_hold`           When every share lies between `0` and `ε`, the ratio lies between the
                          count times `1 - ε` and the count over `1 - ε`.
  * `weak_hold_abs`       The same as one bound: the ratio is within `count x ε / (1 - ε)` of the
                          count.
  * `weak_hold_limit`     As a limit: if every share is at most `c a`, the ratio tends to the count as
                          the pump `a` goes to nothing.
  * `two_frames_return`   A wave whose frame phase has cosine `+1` or `-1` is back after two frames.
                          Every corner of the walk is such a wave (`Forced.corner_phase`), so each of
                          the sixteen words is a pattern that returns by itself (`StraightLine.Step7`,
                          `counter`): it is the walk's own, and the walk holds it with no pump.
  * `spread_cost`         A word spread over modes pays for the weight it has on modes that turn.
                          With no weight on the free mode it pays one whole unit in the weak hold,
                          whatever its width.
  * `held_is_kept_sum`,
    `held_share_is_kept_sum`  The held state is the pump times the kept sum at `z = 1 - a`: the
                          share a word holds is `a S(1 - a)`, with `S(z) = Σ_t z^t n . Bᵗ n` the sum
                          the hand's loop carries (`HAND2_NOTE.md`). One function serves both.
  * `kept_sum_bounded`    A thing whose beat shortens it by `κ < 1` has a kept sum no longer than
                          `1 / (1 - κ)` at every `z` with `|z| ≤ 1`: the read bounds what a loop
                          can gather.
  * `free_kept_sum`       A thing its beat leaves alone has the kept sum `1 / (1 - z)`, without
                          bound as `z → 1`.
  * `pump_is_contact`,
    `held_is_contact_stationary`  A beat and then the pump is the mean of a beat in which a contact,
                          with chance `a`, makes the thing anew along `n`, and the held state is that
                          process at rest. The pump's strength is the rate of contacts.
  * `rent_per_pump`       For each unit of pump a turning word's rent lies between
                          `(1 - ε) / (1 - a)` and `1 / (1 - a)`: at first order in the rate of
                          contacts every turning word costs the same, one unit.
  * `held_share_le`       A word whose beat shortens it by the factor `κ < 1` holds, under the pump
                          `a`, a share at most `a / (1 - (1 - a) κ)`. As the pump weakens against
                          the loss `1 - κ`, the share goes to `0`, and with `weak_hold` the ratio
                          goes to the count.
  * `free_mode_held`,
    `free_mode_rent`      A word its beat leaves alone is held whole and pays nothing at any pump.
                          That is the one sharp mode at the origin (`Forced.origin_no_turn`), and why
                          two words alone at that mode read as free (`14 / 3`).

NOT IN THIS FILE. The size of `κ` for a word of the walk (a run: `a S(1 - a)` with `S` the hand's
kept sum, `engine/crates/holon-kernel-ref/examples/rho_from_sum.rs`), and what in the walk fixes the
pump's strength against the loss and the width a word is held over (campaign 139).
-/
import Mathlib.Analysis.InnerProductSpace.Basic
import Mathlib.Tactic

namespace CIRISHolon.WordCost

open Finset

/-- The pump. A beat leaves the share `r`; the pump adds the fraction `a` of what is missing. -/
def pumped (a r : ℝ) : ℝ := r + a * (1 - r)

/-- The rent of one beat: what the pump adds. -/
def rent (a r : ℝ) : ℝ := a * (1 - r)

/-- **The rent is the pump's throughput.** With `ρ = pumped a r` the share held after the pump,
the rent is `a (1 - ρ) / (1 - a)`. -/
theorem rent_is_throughput (a r : ℝ) (ha : a ≠ 1) :
    rent a r = a * (1 - pumped a r) / (1 - a) := by
  have h : (1 - a) ≠ 0 := sub_ne_zero.mpr (Ne.symm ha)
  unfold rent pumped
  field_simp
  ring

/-- **At first order in the pump every turning word costs the same.** With the share at most `ε`,
the rent for each unit of pump lies between `(1 - ε) / (1 - a)` and `1 / (1 - a)`; both go to `1`
with the pump. -/
theorem rent_per_pump (a ρ ε : ℝ) (ha0 : 0 < a) (ha1 : a < 1) (h0 : 0 ≤ ρ) (h1 : ρ ≤ ε) :
    (1 - ε) / (1 - a) ≤ (a * (1 - ρ) / (1 - a)) / a ∧
      (a * (1 - ρ) / (1 - a)) / a ≤ 1 / (1 - a) := by
  have h1a : 0 < 1 - a := sub_pos.mpr ha1
  have ha' : a ≠ 0 := ha0.ne'
  have h1a' : 1 - a ≠ 0 := h1a.ne'
  have e : (a * (1 - ρ) / (1 - a)) / a = (1 - ρ) / (1 - a) := by
    field_simp; ring
  rw [e]
  exact ⟨(div_le_div_iff_of_pos_right h1a).mpr (by linarith), (div_le_div_iff_of_pos_right h1a).mpr (by linarith)⟩

variable {ι : Type*}

/-- The cost of a set of words at the pump `a`: the sum of its words' rents, word `i` holding the
share `ρ i`. -/
noncomputable def cost (a : ℝ) (ρ : ι → ℝ) (S : Finset ι) : ℝ :=
  ∑ i ∈ S, a * (1 - ρ i) / (1 - a)

theorem cost_eq (a : ℝ) (ρ : ι → ℝ) (S : Finset ι) :
    cost a ρ S = a / (1 - a) * ∑ i ∈ S, (1 - ρ i) := by
  unfold cost
  rw [Finset.mul_sum]
  apply Finset.sum_congr rfl
  intro i _
  ring

/-- **The pump cancels in a ratio; the shares stay.** -/
theorem cost_ratio (a : ℝ) (ha0 : a ≠ 0) (ha1 : a ≠ 1) (ρ : ι → ℝ) (S P : Finset ι) :
    cost a ρ S / cost a ρ P = (∑ i ∈ S, (1 - ρ i)) / (∑ i ∈ P, (1 - ρ i)) := by
  rw [cost_eq, cost_eq]
  have h : a / (1 - a) ≠ 0 := div_ne_zero ha0 (sub_ne_zero.mpr (Ne.symm ha1))
  rw [mul_div_mul_left _ _ h]

/-- **With no share held, the ratio is the count of words.** -/
theorem count_when_no_share (a : ℝ) (ha0 : a ≠ 0) (ha1 : a ≠ 1) (ρ : ι → ℝ) (S P : Finset ι)
    (hS : ∀ i ∈ S, ρ i = 0) (hP : ∀ i ∈ P, ρ i = 0) :
    cost a ρ S / cost a ρ P = (S.card : ℝ) / P.card := by
  rw [cost_ratio a ha0 ha1]
  have one : ∀ T : Finset ι, (∀ i ∈ T, ρ i = 0) → ∑ i ∈ T, (1 - ρ i) = (T.card : ℝ) := by
    intro T hT
    have h1 : ∀ i ∈ T, (1 - ρ i) = (1 : ℝ) := fun i hi => by rw [hT i hi]; ring
    rw [Finset.sum_congr rfl h1]
    simp
  rw [one S hS, one P hP]

/-- **Sixteen words over three.** -/
theorem sixteen_over_three (a : ℝ) (ha0 : a ≠ 0) (ha1 : a ≠ 1) (ρ : ι → ℝ) (S P : Finset ι)
    (hS : ∀ i ∈ S, ρ i = 0) (hP : ∀ i ∈ P, ρ i = 0) (cS : S.card = 16) (cP : P.card = 3) :
    cost a ρ S / cost a ρ P = 16 / 3 := by
  rw [count_when_no_share a ha0 ha1 ρ S P hS hP, cS, cP]
  norm_num

/-- **The weak hold.** When every share lies in `[0, ε]` with `ε < 1`, the ratio lies between the
count times `1 - ε` and the count over `1 - ε`. -/
theorem weak_hold (a : ℝ) (ha0 : a ≠ 0) (ha1 : a ≠ 1) (ρ : ι → ℝ) (S P : Finset ι)
    (hPne : P.Nonempty) (ε : ℝ) (hε : ε < 1)
    (hS : ∀ i ∈ S, 0 ≤ ρ i ∧ ρ i ≤ ε) (hP : ∀ i ∈ P, 0 ≤ ρ i ∧ ρ i ≤ ε) :
    (S.card : ℝ) / P.card * (1 - ε) ≤ cost a ρ S / cost a ρ P ∧
      cost a ρ S / cost a ρ P ≤ (S.card : ℝ) / P.card / (1 - ε) := by
  rw [cost_ratio a ha0 ha1]
  have h1ε : 0 < 1 - ε := sub_pos.mpr hε
  have up : ∀ T : Finset ι, (∀ i ∈ T, 0 ≤ ρ i ∧ ρ i ≤ ε) → ∑ i ∈ T, (1 - ρ i) ≤ (T.card : ℝ) := by
    intro T hT
    have h := Finset.sum_le_card_nsmul T (fun i => 1 - ρ i) 1 (fun i hi => by show 1 - ρ i ≤ 1; linarith [(hT i hi).1])
    simpa using h
  have lo : ∀ T : Finset ι, (∀ i ∈ T, 0 ≤ ρ i ∧ ρ i ≤ ε) →
      (T.card : ℝ) * (1 - ε) ≤ ∑ i ∈ T, (1 - ρ i) := by
    intro T hT
    have h := Finset.card_nsmul_le_sum T (fun i => 1 - ρ i) (1 - ε)
      (fun i hi => by show 1 - ε ≤ 1 - ρ i; linarith [(hT i hi).2])
    simpa [nsmul_eq_mul] using h
  have hcP : (0 : ℝ) < P.card := by exact_mod_cast hPne.card_pos
  have hcP' : (P.card : ℝ) ≠ 0 := hcP.ne'
  have h1ε' : 1 - ε ≠ 0 := h1ε.ne'
  have hcS : (0 : ℝ) ≤ S.card := Nat.cast_nonneg _
  have hp : 0 < ∑ i ∈ P, (1 - ρ i) := lt_of_lt_of_le (mul_pos hcP h1ε) (lo P hP)
  constructor
  · rw [le_div_iff₀ hp]
    calc (S.card : ℝ) / P.card * (1 - ε) * ∑ i ∈ P, (1 - ρ i)
        ≤ (S.card : ℝ) / P.card * (1 - ε) * P.card :=
          mul_le_mul_of_nonneg_left (up P hP) (mul_nonneg (div_nonneg hcS hcP.le) h1ε.le)
      _ = (S.card : ℝ) * (1 - ε) := by field_simp
      _ ≤ ∑ i ∈ S, (1 - ρ i) := lo S hS
  · rw [div_le_iff₀ hp]
    calc ∑ i ∈ S, (1 - ρ i) ≤ (S.card : ℝ) := up S hS
      _ = (S.card : ℝ) / P.card / (1 - ε) * ((P.card : ℝ) * (1 - ε)) := by field_simp
      _ ≤ (S.card : ℝ) / P.card / (1 - ε) * ∑ i ∈ P, (1 - ρ i) :=
          mul_le_mul_of_nonneg_left (lo P hP) (div_nonneg (div_nonneg hcS hcP.le) h1ε.le)

/-- **The weak hold, as one bound.** The ratio is within `count x ε / (1 - ε)` of the count. -/
theorem weak_hold_abs (a : ℝ) (ha0 : a ≠ 0) (ha1 : a ≠ 1) (ρ : ι → ℝ) (S P : Finset ι)
    (hPne : P.Nonempty) (ε : ℝ) (hε : ε < 1)
    (hS : ∀ i ∈ S, 0 ≤ ρ i ∧ ρ i ≤ ε) (hP : ∀ i ∈ P, 0 ≤ ρ i ∧ ρ i ≤ ε) :
    |cost a ρ S / cost a ρ P - (S.card : ℝ) / P.card| ≤ (S.card : ℝ) / P.card * (ε / (1 - ε)) := by
  obtain ⟨hlo, hhi⟩ := weak_hold a ha0 ha1 ρ S P hPne ε hε hS hP
  have h1ε : 0 < 1 - ε := sub_pos.mpr hε
  have h1ε' : 1 - ε ≠ 0 := h1ε.ne'
  have hc0 : (0 : ℝ) ≤ (S.card : ℝ) / P.card := div_nonneg (Nat.cast_nonneg _) (Nat.cast_nonneg _)
  have h2 : ε ≤ ε / (1 - ε) := by
    rw [le_div_iff₀ h1ε]
    nlinarith [sq_nonneg ε]
  have h3 : (S.card : ℝ) / P.card / (1 - ε) - (S.card : ℝ) / P.card
      = (S.card : ℝ) / P.card * (ε / (1 - ε)) := by
    field_simp; ring
  have h4 := mul_le_mul_of_nonneg_left h2 hc0
  rw [abs_le]
  constructor
  · nlinarith [hlo, h4]
  · linarith [hhi, h3]

open Filter Topology in
/-- **The weak hold, as a limit.** If every share is at most `c a`, the cost of `S` over `P` tends
to the count of words of `S` over the count of words of `P` as the pump goes to nothing. -/
theorem weak_hold_limit (ρ : ℝ → ι → ℝ) (S P : Finset ι) (hPne : P.Nonempty) (c : ℝ) (hc : 0 ≤ c)
    (hS : ∀ a, 0 < a → a < 1 → ∀ i ∈ S, 0 ≤ ρ a i ∧ ρ a i ≤ c * a)
    (hP : ∀ a, 0 < a → a < 1 → ∀ i ∈ P, 0 ≤ ρ a i ∧ ρ a i ≤ c * a) :
    Tendsto (fun a => cost a (ρ a) S / cost a (ρ a) P) (𝓝[>] 0) (𝓝 ((S.card : ℝ) / P.card)) := by
  rw [tendsto_iff_norm_sub_tendsto_zero]
  have hb : Tendsto (fun a : ℝ => (S.card : ℝ) / P.card * (c * a / (1 - c * a))) (𝓝[>] 0) (𝓝 0) := by
    have h0 : Tendsto (fun a : ℝ => (S.card : ℝ) / P.card * (c * a / (1 - c * a))) (𝓝 0)
        (𝓝 ((S.card : ℝ) / P.card * (c * 0 / (1 - c * 0)))) := by
      apply Tendsto.const_mul
      apply Tendsto.div
      · exact (continuous_const.mul continuous_id).tendsto 0
      · exact (continuous_const.sub (continuous_const.mul continuous_id)).tendsto 0
      · norm_num
    have h1 := h0.mono_left (nhdsWithin_le_nhds (s := Set.Ioi (0 : ℝ)))
    simpa using h1
  have hδ : (0 : ℝ) < 1 / (c + 1) := by positivity
  have hmem : Set.Ioo (0 : ℝ) (1 / (c + 1)) ∈ 𝓝[>] (0 : ℝ) :=
    Ioo_mem_nhdsWithin_Ioi ⟨le_refl 0, hδ⟩
  refine squeeze_zero' (Eventually.of_forall fun a => norm_nonneg _) ?_ hb
  filter_upwards [hmem] with a ha
  obtain ⟨ha0, haδ⟩ := ha
  have hc1 : (0 : ℝ) < c + 1 := by linarith
  have ha1 : a < 1 := by
    have : 1 / (c + 1) ≤ 1 := by rw [div_le_one hc1]; linarith
    linarith
  have hε : c * a < 1 := by
    have h2 : a * (c + 1) < 1 := by rwa [lt_div_iff₀ hc1] at haδ
    nlinarith
  rw [Real.norm_eq_abs]
  exact weak_hold_abs a ha0.ne' ha1.ne (ρ a) S P hPne (c * a) hε (hS a ha0 ha1) (hP a ha0 ha1)

/-- **A corner's wave is back after two frames.** If the cosine of a wave's frame phase is `+1` or
`-1`, two frames turn it by a whole revolution. -/
theorem two_frames_return (θ : ℝ) (h : Real.cos θ = 1 ∨ Real.cos θ = -1) :
    Real.cos (2 * θ) = 1 ∧ Real.sin (2 * θ) = 0 := by
  have h4 : Real.cos θ ^ 2 = 1 := by rcases h with h | h <;> rw [h] <;> norm_num
  have h2 : Real.sin θ ^ 2 = 0 := by
    have h3 := Real.sin_sq_add_cos_sq θ
    linarith
  have hs : Real.sin θ = 0 := (pow_eq_zero_iff two_ne_zero).mp h2
  constructor
  · rw [Real.cos_two_mul, h4]; norm_num
  · rw [Real.sin_two_mul, hs]; ring

/-- The rent of a word spread over modes: mode `k` carries the weight `w k` of the word and holds
the share `ρ k`. -/
noncomputable def spreadRent {μ : Type*} (a : ℝ) (w ρ : μ → ℝ) (K : Finset μ) : ℝ :=
  ∑ k ∈ K, w k * (a * (1 - ρ k) / (1 - a))

/-- **A word pays for its weight on the modes that turn.** Let `F` be the word's free modes (held
whole) and `T` its turning modes, each holding a share in `[0, ε]`. The word's rent lies between
`a / (1 - a)` times `(1 - ε)` of its weight on `T` and `a / (1 - a)` times that weight. A word with
no free mode has the weight `1` on `T`: one whole unit in the weak hold, whatever its width. -/
theorem spread_cost {μ : Type*} (a : ℝ) (ha0 : 0 < a) (ha1 : a < 1) (w ρ : μ → ℝ) (F T : Finset μ)
    (ε : ℝ) (hF : ∀ k ∈ F, ρ k = 1) (hT : ∀ k ∈ T, 0 ≤ ρ k ∧ ρ k ≤ ε) (hw : ∀ k ∈ T, 0 ≤ w k) :
    a / (1 - a) * ((∑ k ∈ T, w k) * (1 - ε)) ≤ spreadRent a w ρ F + spreadRent a w ρ T ∧
      spreadRent a w ρ F + spreadRent a w ρ T ≤ a / (1 - a) * ∑ k ∈ T, w k := by
  have hc : 0 ≤ a / (1 - a) := div_nonneg ha0.le (sub_pos.mpr ha1).le
  have hFz : spreadRent a w ρ F = 0 := by
    unfold spreadRent
    apply Finset.sum_eq_zero
    intro k hk
    rw [hF k hk]
    ring
  have term : ∀ k, w k * (a * (1 - ρ k) / (1 - a)) = a / (1 - a) * (w k * (1 - ρ k)) := by
    intro k
    ring
  rw [hFz, zero_add]
  unfold spreadRent
  constructor
  · rw [Finset.sum_mul, Finset.mul_sum]
    apply Finset.sum_le_sum
    intro k hk
    rw [term k]
    exact mul_le_mul_of_nonneg_left
      (mul_le_mul_of_nonneg_left (by linarith [(hT k hk).2]) (hw k hk)) hc
  · rw [Finset.mul_sum]
    apply Finset.sum_le_sum
    intro k hk
    rw [term k]
    have h1 : w k * (1 - ρ k) ≤ w k := by
      have := mul_le_mul_of_nonneg_left (show 1 - ρ k ≤ 1 by linarith [(hT k hk).1]) (hw k hk)
      linarith
    exact mul_le_mul_of_nonneg_left h1 hc

section Held


variable {E : Type*} [NormedAddCommGroup E] [InnerProductSpace ℝ E]

/-- The held state `f` of a word `n` under the beat `M` and the pump `a` is what one beat and one
pump return to itself: `f = (1 - a) M f + a n`. If the beat shortens `f` by the factor `κ < 1`,
the held state is no longer than `a / (1 - (1 - a) κ)`. -/
theorem held_norm_le (M : E → E) (n f : E) (a κ : ℝ) (ha0 : 0 ≤ a) (ha1 : a ≤ 1) (hκ0 : 0 ≤ κ)
    (hκ : κ < 1) (hn : ‖n‖ = 1) (hM : ‖M f‖ ≤ κ * ‖f‖) (hf : f = (1 - a) • M f + a • n) :
    ‖f‖ ≤ a / (1 - (1 - a) * κ) := by
  have h1a : 0 ≤ 1 - a := sub_nonneg.mpr ha1
  have h1 : ‖f‖ ≤ (1 - a) * (κ * ‖f‖) + a := by
    calc ‖f‖ = ‖(1 - a) • M f + a • n‖ := congrArg norm hf
      _ ≤ ‖(1 - a) • M f‖ + ‖a • n‖ := norm_add_le _ _
      _ = (1 - a) * ‖M f‖ + a := by
          rw [norm_smul, norm_smul, hn, Real.norm_of_nonneg h1a, Real.norm_of_nonneg ha0, mul_one]
      _ ≤ (1 - a) * (κ * ‖f‖) + a := add_le_add_right (mul_le_mul_of_nonneg_left hM h1a) a
  have hden : 0 < 1 - (1 - a) * κ := by nlinarith [mul_nonneg ha0 hκ0]
  rw [le_div_iff₀ hden]
  nlinarith [h1]

/-- **A word that turns holds little under a weak pump.** Its share `⟪n, f⟫` is at most
`a / (1 - (1 - a) κ)`, which is at most `a / (1 - κ)`. -/
theorem held_share_le (M : E → E) (n f : E) (a κ : ℝ) (ha0 : 0 ≤ a) (ha1 : a ≤ 1) (hκ0 : 0 ≤ κ)
    (hκ : κ < 1) (hn : ‖n‖ = 1) (hM : ‖M f‖ ≤ κ * ‖f‖) (hf : f = (1 - a) • M f + a • n) :
    @inner ℝ E _ (n) (f) ≤ a / (1 - (1 - a) * κ) := by
  have h := held_norm_le M n f a κ ha0 ha1 hκ0 hκ hn hM hf
  calc @inner ℝ E _ (n) (f) ≤ ‖n‖ * ‖f‖ := real_inner_le_norm n f
    _ = ‖f‖ := by rw [hn, one_mul]
    _ ≤ a / (1 - (1 - a) * κ) := h

/-- **The free mode is held whole.** A word its beat leaves alone is its own held state at every
pump. -/
theorem free_mode_held (M : E → E) (n : E) (a : ℝ) (hM : M n = n) :
    n = (1 - a) • M n + a • n := by
  rw [hM, ← add_smul, sub_add_cancel, one_smul]

/-- One beat with contacts: with chance `a` a contact makes the thing anew along `n`; otherwise the
walk carries it by its beat `M`. This is the mean state after the beat. -/
def contactBeat (M : E → E) (n : E) (a : ℝ) (f : E) : E := a • n + (1 - a) • M f

/-- **The pump is the contact.** A beat and then the pump `f ← f + a (n - f)` is the mean of a beat
in which a contact, with chance `a`, makes the thing anew. -/
theorem pump_is_contact (M : E → E) (n : E) (a : ℝ) (f : E) :
    M f + a • (n - M f) = contactBeat M n a f := by
  unfold contactBeat
  rw [smul_sub, sub_smul, one_smul]
  abel

/-- The held state is the contact process at rest. -/
theorem held_is_contact_stationary (M : E → E) (n f : E) (a : ℝ)
    (hf : f = (1 - a) • M f + a • n) : contactBeat M n a f = f :=
  (add_comm _ _).trans hf.symm

/-- **The held state is the pump times the kept sum.** If `g` is the kept sum at `z = 1 - a`,
`g = n + z B g` (that is, `g = Σ_t z^t Bᵗ n`), then `a g` is the held state. -/
theorem held_is_kept_sum (B : E →ₗ[ℝ] E) (n g : E) (a : ℝ) (hg : g = n + (1 - a) • B g) :
    a • g = (1 - a) • B (a • g) + a • n := by
  rw [map_smul]
  conv_lhs => rw [hg]
  rw [smul_add, smul_smul, smul_smul, mul_comm a (1 - a)]
  exact add_comm _ _

/-- So the share a word holds is `a S(1 - a)`, with `S = ⟪n, g⟫` the kept sum read on the word. -/
theorem held_share_is_kept_sum (n g : E) (a : ℝ) : @inner ℝ E _ (n) (a • g) = a * @inner ℝ E _ (n) (g) :=
  real_inner_smul_right n g a

end Held

section KeptSum

variable {𝕜 F : Type*} [NormedField 𝕜] [NormedAddCommGroup F] [NormedSpace 𝕜 F]

/-- **The read bounds the kept sum.** A thing whose beat shortens its kept sum by the factor
`κ < 1` gathers no more than `1 / (1 - κ)`, at every `z` with `‖z‖ ≤ 1`. -/
theorem kept_sum_bounded (B : F → F) (n g : F) (z : 𝕜) (κ : ℝ) (hz : ‖z‖ ≤ 1) (hκ : κ < 1)
    (hn : ‖n‖ = 1) (hB : ‖B g‖ ≤ κ * ‖g‖) (hg : g = n + z • B g) : ‖g‖ ≤ 1 / (1 - κ) := by
  have h1 : ‖g‖ ≤ 1 + κ * ‖g‖ := by
    calc ‖g‖ = ‖n + z • B g‖ := congrArg norm hg
      _ ≤ ‖n‖ + ‖z • B g‖ := norm_add_le _ _
      _ = 1 + ‖z‖ * ‖B g‖ := by rw [hn, norm_smul]
      _ ≤ 1 + 1 * (κ * ‖g‖) := by
          have := mul_le_mul hz hB (norm_nonneg _) zero_le_one
          linarith
      _ = 1 + κ * ‖g‖ := by ring
  have hden : 0 < 1 - κ := sub_pos.mpr hκ
  rw [le_div_iff₀ hden]
  nlinarith [h1]

/-- **The free mode gathers without bound.** A thing its beat leaves alone has the kept sum
`(1 - z)⁻¹ n`. -/
theorem free_kept_sum (B : F →ₗ[𝕜] F) (n : F) (z : 𝕜) (hz : z ≠ 1) (hB : B n = n) :
    (1 - z)⁻¹ • n = n + z • B ((1 - z)⁻¹ • n) := by
  have h : (1 - z) ≠ 0 := sub_ne_zero.mpr (Ne.symm hz)
  have h2 : n + (z * (1 - z)⁻¹) • n = (1 + z * (1 - z)⁻¹) • n := by rw [add_smul, one_smul]
  rw [map_smul, hB, smul_smul, h2]
  congr 1
  field_simp

end KeptSum

/-- **The free mode pays nothing.** Held whole, the rent is zero at every pump. -/
theorem free_mode_rent (a : ℝ) : rent a 1 = 0 := by simp [rent]

end CIRISHolon.WordCost
