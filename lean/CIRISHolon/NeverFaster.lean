/-
# Nothing outruns a hop, and what slows a thing is a sum of squares

A walk carries a thing by hops. Between the hops the thing meets others: it is read, it turns, it swaps with another
walker. This file takes any beat made of hops and meetings, marks one walker of the thing, follows it along one axis,
and finds what the thing's speed is made of.

## PROVED

1. EVERY BEAT IS ONE OF THESE WALKS. A beat of hops and meetings, the meetings of any form, of any strength and
   anywhere between the hops, is a step whose parts carry the marked walker `0` to `N` places up from the lowest place
   it can reach. `N` is the sum of the hops' sizes, and the step keeps every length on every wave (`beat_walks`, from
   `hop_walks`, `meeting_walks` and `IsWalk.comp`).
2. A LEVEL'S SPEED IS HOW FAR THE STEP CARRIES IT. The rate at which a level's phase changes with its momentum is the
   mean of how far one step carries the marked walker (`level_speed`).
3. THE PRICE IS A SUM OF SQUARES. The highest place less the mean place is the sum, over the places, of the squared
   size of what the step leaves at that place or lower (`far_squares`, `price_squares`).
4. NEVER FASTER, AND LEVEL WITH THE HOPS ONLY WHERE NOTHING LAGS (`never_faster`, `top_iff`, `price_sign`).
5. NO MEETING BUYS THE PRICE BACK. A thing that keeps up with one that lags nowhere lags nowhere itself (`keeps_up`).
   A meeting added to a beat is one more meeting, so 1 to 4 hold with it in.
6. THE FIRST ORDER IS A SUM OF SQUARES TOO (`first_order`), and the parts that come from separate kinds of thing met
   add up and do not cancel (`kinds_add`).
7. WHAT DOES GIVE ONE SPEED. Where one exact map of the walk carries a thing's level into another's, the two have one
   phase on every wave, and one speed, whatever that speed is (`tied`, `tied_speed`).
8. ON THE RECORD'S BEAT. The record's hop on a wave is one of these hops (`record_hop`). Along every axis the fifteen
   sub-steps reach six cells from the lowest place to the highest: three cells a beat either way, one cell a frame
   (`record_reach`). So, whatever stands between its hops, what a level lacks of the highest place is the sum of six
   squares over six (`record_price`). Its speed is counted from the middle, so what it lacks of light's speed is twice
   that: six squares over three (`LightLine.short_eq`).

## WHAT THIS DOES NOT GIVE

* The sea. A level here is a state of length one: a thing of any finite number of walkers that holds together. A
  filled sea is no such state. Its first order is in `conformance/unify/ONE_SPEED_ASKS_NOTE.md`, section 2.
* That a thing which meets does lag. 4 says what a price of zero takes.
* The size of any price.

## RELATIONAL

The thing is followed by one of its walkers, and any one serves: where a thing holds together, every walker in it goes
at the thing's speed. A price is the part of the thing that its meetings leave behind. It is made by what it meets and
never bought back by what else it meets.

## CREDIT

No wave of the bare walk outruns one cell a frame: Cedzich, Joye, Werner and Werner (2024), on record as
`Tower.never_faster_than_one`. A walk's velocity as the rate of its phase: A. Kempf and R. Portugal (2009); A.
Ahlbrecht, H. Vogts, A. H. Werner and R. F. Werner (2011). The rate of a level from its own state: H. Hellmann (1937)
and R. P. Feynman (1939). What a unitary step carries across a cut, as a sum of squares: A. Kitaev (2006, the flow of
a unitary matrix); D. Gross, V. Nesme, H. Vogts and R. F. Werner (2012).
-/
import Mathlib
import CIRISHolon.StraightLine

namespace CIRISHolon.NeverFaster

open Finset
open scoped InnerProductSpace

noncomputable section

variable {E : Type*} [NormedAddCommGroup E] [InnerProductSpace ℂ E]

/-- The phase of one place, on a wave of momentum `K`. -/
def z (K : ℝ) : ℂ := Complex.exp (-(K * Complex.I))

/-- The part of the step that moves the marked walker `d` places up from the lowest place it can reach. -/
def part (C : ℕ → E →L[ℂ] E) (K : ℝ) (d : ℕ) (x : E) : E := z K ^ d • C d x

/-- One step on a wave of momentum `K`: the sum of its parts, `0` to `N` places up. -/
def step (N : ℕ) (C : ℕ → E →L[ℂ] E) (K : ℝ) (x : E) : E := ∑ d ∈ range (N + 1), part C K d x

/-- **A walk of reach `N`**: nothing moves more than `N` places, and the step keeps every length on every wave. -/
structure Walks (N : ℕ) (C : ℕ → E →L[ℂ] E) : Prop where
  reach : ∀ d, N < d → C d = 0
  keeps : ∀ (K : ℝ) (x : E), ‖step N C K x‖ = ‖x‖

/-- The mean of how far one step moves the marked walker. -/
def far (N : ℕ) (C : ℕ → E →L[ℂ] E) (K : ℝ) (x : E) : ℝ :=
  ∑ d ∈ range (N + 1), (d : ℝ) * (⟪step N C K x, part C K d x⟫_ℂ).re

/-- What one step leaves at place `j` or lower: the part of the thing that lags. -/
def lag (C : ℕ → E →L[ℂ] E) (K : ℝ) (j : ℕ) (x : E) : E := ∑ d ∈ range (j + 1), part C K d x

/-- What one step moves past place `j`. -/
def lead (N : ℕ) (C : ℕ → E →L[ℂ] E) (K : ℝ) (j : ℕ) (x : E) : E := ∑ d ∈ Ico (j + 1) (N + 1), part C K d x

theorem z_ne (K : ℝ) : z K ≠ 0 := Complex.exp_ne_zero _

theorem conj_z_mul (K : ℝ) : (starRingEnd ℂ) (z K) * z K = 1 := by
  unfold z
  rw [← Complex.exp_conj, ← Complex.exp_add]
  simp

/-- The unit circle holds more points than any polynomial has roots. -/
theorem circle_infinite (S : Set ℂ) (h : ∀ K : ℝ, z K ∈ S) : S.Infinite := by
  have h' : ∀ K : ℝ, Complex.exp (K * Complex.I) ∈ S := fun K => by
    have := h (-K)
    unfold z at this
    simpa using this
  have hsub : (fun t : ℝ => Complex.exp (t * Complex.I)) '' Set.Ioo 0 1 ⊆ S := by
    rintro _ ⟨K, _, rfl⟩; exact h' K
  refine Set.Infinite.mono hsub ((Set.Ioo_infinite (by norm_num : (0:ℝ) < 1)).image ?_)
  intro s hs t ht hst
  obtain ⟨n, hn⟩ := Complex.exp_eq_exp_iff_exists_int.mp hst
  have hre : s = t + n * (2 * Real.pi) := by
    have h6 := congrArg Complex.im hn
    simpa using h6
  have hp := Real.pi_gt_three
  have hlo : -1 < (n : ℝ) * (2 * Real.pi) := by linarith [hs.1, hs.2, ht.1, ht.2]
  have hhi : (n : ℝ) * (2 * Real.pi) < 1 := by linarith [hs.1, hs.2, ht.1, ht.2]
  have hn0 : n = 0 := by
    rcases lt_trichotomy n 0 with h0 | h0 | h0
    · have : (n : ℝ) ≤ -1 := by exact_mod_cast Int.le_sub_one_of_lt h0
      nlinarith
    · exact h0
    · have : (1 : ℝ) ≤ n := by exact_mod_cast h0
      nlinarith
  rw [hre, hn0]; simp

/-- If a sum of powers is one power times a number on the whole circle, its other coefficients are zero. -/
theorem coeff_zero (N : ℕ) (g : ℕ → ℕ → ℂ) (c : ℂ)
    (h : ∀ K : ℝ, ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), g e d * z K ^ (N + d - e) = c * z K ^ N)
    (m : ℕ) (hm : 1 ≤ m) :
    ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), (if N + m = N + d - e then g e d else 0) = 0 := by
  classical
  obtain ⟨P, hP⟩ : ∃ P : Polynomial ℂ, P = (∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1),
    Polynomial.monomial (N + d - e) (g e d)) - Polynomial.monomial N c := ⟨_, rfl⟩
  have hroot : ∀ K : ℝ, z K ∈ {w : ℂ | P.IsRoot w} := by
    intro K
    have h1 := h K
    show P.eval (z K) = 0
    rw [hP]
    simp only [Polynomial.eval_sub, Polynomial.eval_finsetSum, Polynomial.eval_monomial]
    rw [h1, sub_self]
  have h0 : P = 0 := Polynomial.eq_zero_of_infinite_isRoot P (circle_infinite _ hroot)
  have hc : P.coeff (N + m) = 0 := by rw [h0]; simp
  rw [hP] at hc
  simp only [Polynomial.coeff_sub, Polynomial.finsetSum_coeff, Polynomial.coeff_monomial, Finsupp.single_apply] at hc
  have hne : ¬ (N + m = N) := by omega
  rw [ite_eq_right hne, sub_zero] at hc
  exact hc

/-- The coefficient at `m` is the sum over pairs that differ by `m`. -/
theorem pairs_at (N m : ℕ) (g : ℕ → ℕ → ℂ) (hg : ∀ e d, N < d → g e d = 0) :
    ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), (if N + m = N + d - e then g e d else 0)
      = ∑ e ∈ range (N + 1), g e (e + m) := by
  refine sum_congr rfl fun e he => ?_
  have hle : e ≤ N := Nat.lt_succ_iff.mp (mem_range.mp he)
  by_cases hem : e + m ≤ N
  · rw [sum_eq_single (e + m)]
    · rw [ite_eq_left (by omega)]
    · intro d hd hne
      rw [ite_eq_right (by omega)]
    · intro hnot; exact absurd (mem_range.mpr (by omega)) hnot
  · rw [hg e (e + m) (by omega)]
    refine sum_eq_zero fun d hd => ?_
    have := mem_range.mp hd
    rw [ite_eq_right (by omega)]

/-- Each part counted once for every place it passes. -/
theorem sum_tails {A : Type*} [AddCommMonoid A] (N : ℕ) (v : ℕ → A) :
    ∑ j ∈ range N, ∑ d ∈ Ico (j + 1) (N + 1), v d = ∑ d ∈ range (N + 1), d • v d := by
  rw [Finset.sum_comm' (t' := range (N + 1)) (s' := fun d => range d)
    (by intro j d; simp only [mem_range, mem_Ico]; omega)]
  refine sum_congr rfl fun d _ => ?_
  rw [sum_const, card_range]

/-- The front and the back of a walk, over every place to cut it, are orthogonal when summed. -/
theorem fronts_backs (N : ℕ) (G : ℕ → ℕ → ℂ) (hout : ∀ e d, N < d → G e d = 0)
    (h : ∀ m, 1 ≤ m → ∑ e ∈ range (N + 1), G e (e + m) = 0) :
    ∑ j ∈ range N, ∑ e ∈ range (j + 1), ∑ d ∈ Ico (j + 1) (N + 1), G e d = 0 := by
  rw [Finset.sum_comm' (t' := range N) (s' := fun e => Ico e N)
    (by intro j e; simp only [mem_range, mem_Ico]; omega)]
  have h1 : ∀ e ∈ range N, ∑ j ∈ Ico e N, ∑ d ∈ Ico (j + 1) (N + 1), G e d
      = ∑ i ∈ range N, ((i : ℂ) + 1) * G e (e + (i + 1)) := by
    intro e he
    have heN : e < N := mem_range.mp he
    rw [Finset.sum_comm' (t' := Ico (e + 1) (N + 1)) (s' := fun d => Ico e d)
      (by intro j d; simp only [mem_Ico]; omega)]
    rw [Finset.sum_Ico_eq_sum_range]
    have h2 : N + 1 - (e + 1) = N - e := by omega
    rw [h2]
    have h3 : ∀ i ∈ range (N - e), ∑ _j ∈ Ico e (e + 1 + i), G e (e + 1 + i) = ((i : ℂ) + 1) * G e (e + (i + 1)) := by
      intro i _
      rw [sum_const, Nat.card_Ico, nsmul_eq_mul]
      have e1 : e + 1 + i - e = i + 1 := by omega
      have e2 : e + 1 + i = e + (i + 1) := by omega
      rw [e1, e2]; push_cast; ring
    rw [sum_congr rfl h3]
    refine sum_subset (fun i hi => mem_range.mpr (by have := mem_range.mp hi; omega)) fun i _ hi2 => ?_
    have h4 : N - e ≤ i := by by_contra hc; exact hi2 (mem_range.mpr (by omega))
    rw [hout e (e + (i + 1)) (by omega), mul_zero]
  rw [sum_congr rfl h1, sum_comm]
  refine sum_eq_zero fun i _ => ?_
  rw [← mul_sum]
  have h5 := h (i + 1) (by omega)
  rw [sum_range_succ, hout N (N + (i + 1)) (by omega), add_zero] at h5
  rw [h5, mul_zero]

/-- **The mean of how far, as a sum of squares.** -/
theorem far_split (N : ℕ) (v : ℕ → E) (hout : ∀ d, N < d → v d = 0)
    (h : ∀ m, 1 ≤ m → ∑ e ∈ range (N + 1), ⟪v e, v (e + m)⟫_ℂ = 0) :
    (∑ d ∈ range (N + 1), (d : ℝ) * (⟪∑ e ∈ range (N + 1), v e, v d⟫_ℂ).re
        = ∑ j ∈ range N, ‖∑ d ∈ Ico (j + 1) (N + 1), v d‖ ^ 2) ∧
    ((N : ℝ) * ‖∑ e ∈ range (N + 1), v e‖ ^ 2 - ∑ d ∈ range (N + 1), (d : ℝ) * (⟪∑ e ∈ range (N + 1), v e, v d⟫_ℂ).re
        = ∑ j ∈ range N, ‖∑ d ∈ range (j + 1), v d‖ ^ 2) := by
  set S := ∑ e ∈ range (N + 1), v e with hS
  have hcut : ∀ j ∈ range N, S = (∑ d ∈ range (j + 1), v d) + ∑ d ∈ Ico (j + 1) (N + 1), v d := by
    intro j hj
    rw [hS, Finset.sum_range_add_sum_Ico _ (by have := mem_range.mp hj; omega)]
  have hX : ∑ j ∈ range N, (⟪∑ d ∈ range (j + 1), v d, ∑ d ∈ Ico (j + 1) (N + 1), v d⟫_ℂ).re = 0 := by
    have h0 := fronts_backs N (fun e d => ⟪v e, v d⟫_ℂ) (fun e d hd => by simp [hout d hd]) h
    have h1 := congrArg Complex.re h0
    rw [Complex.re_sum, Complex.zero_re] at h1
    rw [← h1]
    refine sum_congr rfl fun j _ => ?_
    rw [sum_inner]
    simp only [inner_sum]
  have hL : ∑ d ∈ range (N + 1), (d : ℝ) * (⟪S, v d⟫_ℂ).re
      = ∑ j ∈ range N, (⟪S, ∑ d ∈ Ico (j + 1) (N + 1), v d⟫_ℂ).re := by
    have h2 := sum_tails N (fun d => (⟪S, v d⟫_ℂ).re)
    simp only [nsmul_eq_mul] at h2
    rw [← h2]
    refine sum_congr rfl fun j _ => ?_
    rw [inner_sum, Complex.re_sum]
  have hsq : ∀ x : E, (⟪x, x⟫_ℂ).re = ‖x‖ ^ 2 := fun x => by
    have := inner_self_eq_norm_sq (𝕜 := ℂ) x
    simpa using this
  constructor
  · rw [hL]
    have h3 : ∀ j ∈ range N, (⟪S, ∑ d ∈ Ico (j + 1) (N + 1), v d⟫_ℂ).re
        = (⟪∑ d ∈ range (j + 1), v d, ∑ d ∈ Ico (j + 1) (N + 1), v d⟫_ℂ).re + ‖∑ d ∈ Ico (j + 1) (N + 1), v d‖ ^ 2 := by
      intro j hj
      conv_lhs => rw [hcut j hj]
      rw [inner_add_left, Complex.add_re, hsq]
    rw [sum_congr rfl h3, sum_add_distrib, hX, zero_add]
  · rw [hL]
    have h4 : (N : ℝ) * ‖S‖ ^ 2 = ∑ _j ∈ range N, ‖S‖ ^ 2 := by rw [sum_const, card_range, nsmul_eq_mul]
    rw [h4, ← sum_sub_distrib]
    have h5 : ∀ j ∈ range N, ‖S‖ ^ 2 - (⟪S, ∑ d ∈ Ico (j + 1) (N + 1), v d⟫_ℂ).re
        = ‖∑ d ∈ range (j + 1), v d‖ ^ 2 + (⟪∑ d ∈ range (j + 1), v d, ∑ d ∈ Ico (j + 1) (N + 1), v d⟫_ℂ).re := by
      intro j hj
      set a := ∑ d ∈ range (j + 1), v d
      set b := ∑ d ∈ Ico (j + 1) (N + 1), v d
      have hab : S = a + b := hcut j hj
      have hsym : (⟪b, a⟫_ℂ).re = (⟪a, b⟫_ℂ).re := by
        rw [← inner_conj_symm a b, Complex.conj_re]
      rw [← hsq S, hab, inner_add_left, inner_add_right, inner_add_right, inner_add_left]
      simp only [Complex.add_re]
      rw [hsq a, hsq b, hsym]; ring
    rw [sum_congr rfl h5, sum_add_distrib, hX, add_zero]

/-- **Parts that differ by `m` places are orthogonal when summed**, for every `m` above zero. -/
theorem cross_zero {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) (m : ℕ) (hm : 1 ≤ m) :
    ∑ e ∈ range (N + 1), ⟪part C K e x, part C K (e + m) x⟫_ℂ = 0 := by
  have h1 : ∀ K : ℝ, ∑ e ∈ range (N + 1), ∑ d ∈ range (N + 1), ⟪C e x, C d x⟫_ℂ * z K ^ (N + d - e)
      = (‖x‖ : ℂ) ^ 2 * z K ^ N := by
    intro K
    have h2 : ⟪step N C K x, step N C K x⟫_ℂ = (‖x‖ : ℂ) ^ 2 := by
      rw [inner_self_eq_norm_sq_to_K, h.keeps K x]; rfl
    rw [← h2]
    unfold step part
    rw [sum_inner, sum_mul]
    refine sum_congr rfl fun e he => ?_
    rw [inner_sum, sum_mul]
    refine sum_congr rfl fun d _ => ?_
    rw [inner_smul_left, inner_smul_right, map_pow]
    obtain ⟨r, hr⟩ := Nat.exists_eq_add_of_le (Nat.lt_succ_iff.mp (mem_range.mp he))
    have e1 : N + d - e = r + d := by omega
    have e2 : (starRingEnd ℂ) (z K) ^ e * z K ^ N = z K ^ r := by
      rw [hr, pow_add, ← mul_assoc, ← mul_pow, conj_z_mul, one_pow, one_mul]
    rw [e1, pow_add, ← e2]; ring
  have h3 := coeff_zero N (fun e d => ⟪C e x, C d x⟫_ℂ) _ h1 m hm
  rw [pairs_at N m _ (fun e d hd => by rw [h.reach d hd]; simp)] at h3
  have h4 : ∀ e ∈ range (N + 1), ⟪part C K e x, part C K (e + m) x⟫_ℂ = z K ^ m * ⟪C e x, C (e + m) x⟫_ℂ := by
    intro e _
    unfold part
    rw [inner_smul_left, inner_smul_right, map_pow, pow_add]
    have : (starRingEnd ℂ) (z K) ^ e * z K ^ e = 1 := by rw [← mul_pow, conj_z_mul, one_pow]
    linear_combination (z K ^ m * ⟪C e x, C (e + m) x⟫_ℂ) * this
  rw [sum_congr rfl h4, ← mul_sum, h3, mul_zero]

/-- **How far, as a sum of squares**: the mean place reached is the sum, over every place, of the size of what the
step moves past it; and the top place less the mean is the sum of the sizes of what the step leaves behind it. -/
theorem far_squares {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) :
    far N C K x = ∑ j ∈ range N, ‖lead N C K j x‖ ^ 2 ∧
    N * ‖x‖ ^ 2 - far N C K x = ∑ j ∈ range N, ‖lag C K j x‖ ^ 2 := by
  have h1 := far_split N (fun d => part C K d x) (fun d hd => by simp [part, h.reach d hd]) (cross_zero h K x)
  have h2 : ‖∑ e ∈ range (N + 1), part C K e x‖ = ‖x‖ := h.keeps K x
  rw [h2] at h1
  exact h1

/-- **Never faster than the hops.** -/
theorem never_faster {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) : far N C K x ≤ N * ‖x‖ ^ 2 := by
  have h1 := (far_squares h K x).2
  have h2 : 0 ≤ ∑ j ∈ range N, ‖lag C K j x‖ ^ 2 := sum_nonneg fun j _ => sq_nonneg _
  linarith

/-- **Top speed only where nothing lags**: the mean is the top place exactly when no part of the thing is left at any
lower place. -/
theorem top_iff {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) :
    far N C K x = N * ‖x‖ ^ 2 ↔ ∀ d, d < N → C d x = 0 := by
  have h1 := (far_squares h K x).2
  constructor
  · intro he
    have h2 : ∑ j ∈ range N, ‖lag C K j x‖ ^ 2 = 0 := by rw [← h1, he]; ring
    have h3 : ∀ j ∈ range N, ‖lag C K j x‖ ^ 2 = 0 := (sum_eq_zero_iff_of_nonneg fun j _ => sq_nonneg _).mp h2
    have h4 : ∀ j, j < N → lag C K j x = 0 := fun j hj => by
      have := h3 j (mem_range.mpr hj)
      exact norm_eq_zero.mp (pow_eq_zero_iff two_ne_zero |>.mp this)
    have h5 : ∀ d, d < N → part C K d x = 0 := by
      intro d hd
      cases d with
      | zero => have := h4 0 hd; simpa [lag] using this
      | succ d =>
        have a := h4 (d + 1) hd
        have b := h4 d (by omega)
        unfold lag at a b
        rw [sum_range_succ, b, zero_add] at a
        exact a
    intro d hd
    have := h5 d hd
    unfold part at this
    exact (smul_eq_zero.mp this).resolve_left (pow_ne_zero _ (z_ne K))
  · intro h0
    have h2 : ∑ j ∈ range N, ‖lag C K j x‖ ^ 2 = 0 := by
      refine sum_eq_zero fun j hj => ?_
      have h3 : lag C K j x = 0 := by
        refine sum_eq_zero fun d hd => ?_
        have := mem_range.mp hd
        have := mem_range.mp hj
        unfold part
        rw [h0 d (by omega), smul_zero]
      rw [h3]; simp
    linarith

/-- The phase's rate of change along a phase that changes with `K`. -/
theorem z_deriv {ω : ℝ → ℝ} {ω' K : ℝ} (hω : HasDerivAt ω ω' K) :
    HasDerivAt (fun k : ℝ => z (ω k)) (-(Complex.I * ω') * z (ω K)) K := by
  have h2 : HasDerivAt (fun k : ℝ => -((ω k : ℂ) * Complex.I)) (-((ω' : ℂ) * Complex.I)) K :=
    (hω.ofReal_comp.mul_const Complex.I).neg
  have h3 := h2.cexp
  refine h3.congr_deriv ?_
  unfold z; ring

theorem z_pow (k : ℝ) (d : ℕ) : z k ^ d = z ((d : ℝ) * k) := by
  unfold z
  rw [← Complex.exp_natCast_mul]
  congr 1
  push_cast
  ring

theorem z_pow_deriv (K : ℝ) (d : ℕ) : HasDerivAt (fun k : ℝ => z k ^ d) (-(Complex.I * d) * z K ^ d) K := by
  have h1 : (fun k : ℝ => z k ^ d) = fun k : ℝ => z ((d : ℝ) * k) := funext fun k => z_pow k d
  rw [h1, z_pow K d]
  have h2 : HasDerivAt (fun k : ℝ => (d : ℝ) * k) (d : ℝ) K := by simpa using (hasDerivAt_id K).const_mul (d : ℝ)
  have h3 := z_deriv h2
  simpa using h3

theorem part_deriv (C : ℕ → E →L[ℂ] E) {ψ : ℝ → E} {ψ' : E} {K : ℝ} (hψ : HasDerivAt ψ ψ' K) (d : ℕ) :
    HasDerivAt (fun k => part C k d (ψ k)) (part C K d ψ' - Complex.I • ((d : ℂ) • part C K d (ψ K))) K := by
  have h5 : HasDerivAt (fun k => C d (ψ k)) (C d ψ') K :=
    ((C d).restrictScalars ℝ).hasFDerivAt.comp_hasDerivAt K hψ
  have h6 := (z_pow_deriv K d).smul h5
  refine h6.congr_deriv ?_
  unfold part
  rw [smul_smul, smul_smul, sub_eq_add_neg, ← neg_smul]
  congr 2
  ring

/-- The step's own rate of change in `K`, on a state that changes with `K`. -/
theorem step_deriv {N : ℕ} {C : ℕ → E →L[ℂ] E} {ψ : ℝ → E} {ψ' : E} {K : ℝ} (hψ : HasDerivAt ψ ψ' K) :
    HasDerivAt (fun k => step N C k (ψ k))
      (step N C K ψ' - Complex.I • ∑ d ∈ range (N + 1), (d : ℂ) • part C K d (ψ K)) K := by
  have h7 := HasDerivAt.fun_sum (u := range (N + 1)) fun d _ => part_deriv C hψ d
  refine h7.congr_deriv ?_
  rw [sum_sub_distrib, ← smul_sum]
  rfl

/-- The step keeps every inner product. -/
theorem step_inner {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (a b : E) :
    ⟪step N C K a, step N C K b⟫_ℂ = ⟪a, b⟫_ℂ := by
  let L : E →ₗ[ℂ] E :=
    { toFun := step N C K
      map_add' := fun a b => by simp [step, part, sum_add_distrib]
      map_smul' := fun c a => by
        simp only [step, part, map_smul, RingHom.id_apply, smul_sum]
        exact sum_congr rfl fun d _ => smul_comm _ _ _ }
  let Li : E →ₗᵢ[ℂ] E := ⟨L, h.keeps K⟩
  exact Li.inner_map_map a b

/-- **A level's speed is how far the step moves it.** If the state `ψ K` is a level of the step at every `K`, with
phase `ω K`, then the phase's rate of change in `K`, which is the speed of a packet made of these states, is the mean
of how far one step moves the marked walker. -/
theorem level_speed {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) {ψ : ℝ → E} {ω : ℝ → ℝ} {ψ' : E} {ω' K : ℝ}
    (hψ : HasDerivAt ψ ψ' K) (hω : HasDerivAt ω ω' K) (hone : ‖ψ K‖ = 1)
    (hlev : ∀ k, step N C k (ψ k) = z (ω k) • ψ k) : ω' = far N C K (ψ K) := by
  have h4 := (z_deriv hω).smul hψ
  have h5 : HasDerivAt (fun k => step N C k (ψ k)) (z (ω K) • ψ' + (-(Complex.I * ω') * z (ω K)) • ψ K) K :=
    h4.congr_of_eventuallyEq (Filter.Eventually.of_forall hlev)
  have h6 := (step_deriv (N := N) (C := C) hψ).unique h5
  have h7 := congrArg (fun v => ⟪step N C K (ψ K), v⟫_ℂ) h6
  set S := ∑ d ∈ range (N + 1), (d : ℂ) • part C K d (ψ K) with hS
  simp only [inner_sub_right, inner_add_right, inner_smul_right] at h7
  rw [step_inner h] at h7
  have hzz := conj_z_mul (ω K)
  have h8 : ⟪step N C K (ψ K), ψ'⟫_ℂ = (starRingEnd ℂ) (z (ω K)) * ⟪ψ K, ψ'⟫_ℂ := by rw [hlev K, inner_smul_left]
  have h9 : ⟪step N C K (ψ K), ψ K⟫_ℂ = (starRingEnd ℂ) (z (ω K)) := by
    rw [hlev K, inner_smul_left, inner_self_eq_norm_sq_to_K, hone]; simp
  rw [h8, h9] at h7
  have h10 : ⟪step N C K (ψ K), S⟫_ℂ = ω' := by
    refine mul_left_cancel₀ Complex.I_ne_zero ?_
    linear_combination -h7 + (Complex.I * ω' - ⟪ψ K, ψ'⟫_ℂ) * hzz
  have h11 := congrArg Complex.re h10
  rw [hS, inner_sum, Complex.re_sum, Complex.ofReal_re] at h11
  rw [← h11]
  unfold far
  refine sum_congr rfl fun d _ => ?_
  rw [inner_smul_right]
  simp [Complex.mul_re]

/-! ## Every beat of hops and meetings is such a walk -/

/-- A step that is a walk of reach `N`. -/
def IsWalk (N : ℕ) (U : ℝ → E → E) : Prop := ∃ C : ℕ → E →L[ℂ] E, Walks N C ∧ ∀ K x, U K x = step N C K x

/-- **A meeting is a walk of reach zero**: anything that keeps every length and moves the marked walker nowhere. -/
theorem meeting_walks (G : E →L[ℂ] E) (hG : ∀ x, ‖G x‖ = ‖x‖) : IsWalk 0 fun _ x => G x := by
  refine ⟨fun d => if d = 0 then G else 0, ⟨fun d hd => by simp [show d ≠ 0 by omega], fun K x => ?_⟩, fun K x => ?_⟩
  · simp [step, part, hG]
  · simp [step, part]

/-- **A hop of weight `w` is a walk of reach `w`**: one part of the thing stays at the lower place, the other part
moves `w` places up, and the two parts are orthogonal. -/
theorem hop_walks (P Q : E →L[ℂ] E) (w : ℕ) (hw : 1 ≤ w) (hsum : ∀ x, P x + Q x = x) (horth : ∀ x y, ⟪P x, Q y⟫_ℂ = 0) :
    IsWalk w fun K x => P x + z K ^ w • Q x := by
  have hst : ∀ (K : ℝ) (x : E), step w (fun d => if d = 0 then P else if d = w then Q else 0) K x
      = P x + z K ^ w • Q x := by
    intro K x
    unfold step part
    rw [sum_range_succ, sum_eq_single_of_mem 0 (mem_range.mpr (by omega))]
    · simp [show w ≠ 0 by omega]
    · intro d hd hne
      have := mem_range.mp hd
      simp [hne, show d ≠ w by omega]
  refine ⟨_, ⟨fun d hd => by simp [show d ≠ 0 by omega, show d ≠ w by omega], fun K x => ?_⟩, fun K x => (hst K x).symm⟩
  rw [hst]
  have hz : ‖z K ^ w‖ = 1 := by
    have h1 : ‖z K‖ = 1 := by
      have := conj_z_mul K
      rw [mul_comm, Complex.mul_conj, Complex.normSq_eq_norm_sq] at this
      have h2 : ‖z K‖ ^ 2 = 1 := by exact_mod_cast this
      exact (pow_eq_one_iff_of_nonneg (norm_nonneg _) two_ne_zero).mp h2
    rw [norm_pow, h1, one_pow]
  have h1 : ‖P x + z K ^ w • Q x‖ ^ 2 = ‖P x‖ ^ 2 + ‖Q x‖ ^ 2 := by
    have h2 := norm_add_sq (𝕜 := ℂ) (P x) (z K ^ w • Q x)
    rw [inner_smul_right, horth, mul_zero, norm_smul, hz, one_mul] at h2
    simpa using h2
  have h3 : ‖x‖ ^ 2 = ‖P x‖ ^ 2 + ‖Q x‖ ^ 2 := by
    have h2 := norm_add_sq (𝕜 := ℂ) (P x) (Q x)
    rw [horth, hsum] at h2
    simpa using h2
  exact (sq_eq_sq₀ (norm_nonneg _) (norm_nonneg _)).mp (h1.trans h3.symm)

omit [InnerProductSpace ℂ E] in
/-- A sum over the ways to split `d` in two, over all `d`, is the sum over the two parts. -/
theorem conv_sum (f : ℕ → ℕ → E) (A B : ℕ) (ha : ∀ a b, A < a → f a b = 0) (hb : ∀ a b, B < b → f a b = 0) :
    ∑ d ∈ range (A + B + 1), ∑ p ∈ antidiagonal d, f p.1 p.2 = ∑ a ∈ range (A + 1), ∑ b ∈ range (B + 1), f a b := by
  rw [Finset.sum_sigma', ← Finset.sum_product']
  symm
  refine Finset.sum_of_injOn (fun p : ℕ × ℕ => ⟨p.1 + p.2, p⟩) ?_ ?_ ?_ ?_
  · rintro ⟨a, b⟩ _ ⟨a', b'⟩ _ h
    simpa using (congrArg Sigma.snd h : _)
  · rintro ⟨a, b⟩ h
    simp only [coe_product, Set.mem_prod, mem_coe, mem_range] at h
    simp only [coe_sigma, Set.mem_sigma_iff, mem_coe, mem_range, HasAntidiagonal.mem_antidiagonal, and_true]
    omega
  · rintro ⟨d, a, b⟩ h hn
    simp only [mem_sigma, mem_range, HasAntidiagonal.mem_antidiagonal] at h
    by_cases h1 : A < a
    · exact ha a b h1
    · by_cases h2 : B < b
      · exact hb a b h2
      · exact absurd ⟨(a, b), by simp only [coe_product, Set.mem_prod, mem_coe, mem_range]; omega, by
          obtain ⟨_, h3⟩ := h; subst h3; rfl⟩ hn
  · intro p _; rfl

/-- **One move after another is a walk, and the reaches add.** -/
theorem IsWalk.comp {A B : ℕ} {V U : ℝ → E → E} (hV : IsWalk A V) (hU : IsWalk B U) :
    IsWalk (A + B) fun K x => V K (U K x) := by
  obtain ⟨D, hD, hVD⟩ := hV
  obtain ⟨C, hC, hUC⟩ := hU
  have hst : ∀ (K : ℝ) (x : E),
      step (A + B) (fun d => ∑ p ∈ antidiagonal d, (D p.1).comp (C p.2)) K x = step A D K (step B C K x) := by
    intro K x
    have h1 : ∀ d ∈ range (A + B + 1), part (fun d => ∑ p ∈ antidiagonal d, (D p.1).comp (C p.2)) K d x
        = ∑ p ∈ antidiagonal d, part D K p.1 (part C K p.2 x) := by
      intro d _
      unfold part
      rw [show (∑ p ∈ antidiagonal d, (D p.1).comp (C p.2)) x = ∑ p ∈ antidiagonal d, (D p.1) ((C p.2) x) by simp,
      smul_sum]
      refine sum_congr rfl fun p hp => ?_
      rw [← HasAntidiagonal.mem_antidiagonal.mp hp, map_smul, smul_smul, ← pow_add]
    unfold step
    rw [sum_congr rfl h1, conv_sum (fun a b => part D K a (part C K b x))]
    · refine sum_congr rfl fun a _ => ?_
      unfold part
      rw [map_sum, smul_sum]
    · intro a b ha; simp [part, hD.reach a ha]
    · intro a b hb; simp [part, hC.reach b hb]
  refine ⟨fun d => ∑ p ∈ antidiagonal d, (D p.1).comp (C p.2), ⟨fun d hd => ?_, fun K x => ?_⟩, fun K x => ?_⟩
  · refine sum_eq_zero fun p hp => ?_
    have := HasAntidiagonal.mem_antidiagonal.mp hp
    by_cases h1 : A < p.1
    · rw [hD.reach _ h1]; simp
    · rw [hC.reach p.2 (by omega)]; simp
  · rw [hst, hD.keeps, hC.keeps]
  · rw [hst, ← hUC, ← hVD]

/-- One move of a beat: a meeting of any form, or a hop of a weight. -/
inductive Move (E : Type*) [NormedAddCommGroup E] [InnerProductSpace ℂ E]
  | meet (G : E →L[ℂ] E) (hG : ∀ x, ‖G x‖ = ‖x‖)
  | hop (P Q : E →L[ℂ] E) (w : ℕ) (hw : 1 ≤ w) (hsum : ∀ x, P x + Q x = x) (horth : ∀ x y, ⟪P x, Q y⟫_ℂ = 0)

/-- How many places a move can carry the marked walker. -/
def Move.weight : Move E → ℕ
  | .meet _ _ => 0
  | .hop _ _ w _ _ _ => w

/-- What a move does on a wave of momentum `K`. -/
def Move.act : Move E → ℝ → E → E
  | .meet G _, _, x => G x
  | .hop P Q w _ _ _, K, x => P x + z K ^ w • Q x

/-- A beat: its moves one after another, the first of the list first. -/
def beat (l : List (Move E)) (K : ℝ) (x : E) : E := l.foldl (fun y m => m.act K y) x

/-- **Every beat of hops and meetings is a walk whose reach is the sum of its hops' weights.** The meetings are of any
form and any strength and stand anywhere between the hops. -/
theorem beat_walks (l : List (Move E)) : IsWalk (l.map Move.weight).sum (beat l) := by
  induction l with
  | nil => exact meeting_walks (ContinuousLinearMap.id ℂ E) fun x => rfl
  | cons m l ih =>
    have hm : IsWalk m.weight m.act := by
      cases m with
      | meet G hG => exact meeting_walks G hG
      | hop P Q w hw hsum horth => exact hop_walks P Q w hw hsum horth
    have h := ih.comp hm
    rw [List.map_cons, List.sum_cons, add_comm]
    exact h

/-! ## What slowness is made of -/

/-- **What a thing lacks of the top place**, as a share of it, for a state of length one. The places are counted from
the lowest. A beat that reaches as far down as up has light's speed halfway up, and what the thing lacks of that speed
is twice this. -/
def price (N : ℕ) (C : ℕ → E →L[ℂ] E) (K : ℝ) (x : E) : ℝ := 1 - far N C K x / N

/-- **A price is a sum of squares**: what lags at each place, over the number of places. -/
theorem price_squares {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) (hx : ‖x‖ = 1) :
    price N C K x = (∑ j ∈ range N, ‖lag C K j x‖ ^ 2) / N := by
  have h1 := (far_squares h K x).2
  have hN' : (N : ℝ) ≠ 0 := by exact_mod_cast (by omega : N ≠ 0)
  rw [hx, one_pow, mul_one] at h1
  unfold price
  rw [← h1]
  field_simp

/-- **No price is below zero, and it is zero only where nothing lags.** -/
theorem price_sign {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) (hx : ‖x‖ = 1) :
    0 ≤ price N C K x ∧ (price N C K x = 0 ↔ ∀ d, d < N → C d x = 0) := by
  have hN' : (0 : ℝ) < N := by exact_mod_cast (by omega : 0 < N)
  have h1 : far N C K x ≤ N := by have := never_faster h K x; rwa [hx, one_pow, mul_one] at this
  constructor
  · unfold price
    have : far N C K x / N ≤ 1 := (div_le_one hN').mpr h1
    linarith
  · rw [← top_iff h K x, hx, one_pow, mul_one]
    unfold price
    constructor
    · intro h2
      have h3 : far N C K x / N = 1 := by linarith
      exact (div_eq_one_iff_eq hN'.ne').mp h3
    · intro h2
      rw [h2, div_self hN'.ne', sub_self]

/-- **A thing that keeps up with one that lags nowhere lags nowhere itself.** The two walks are of any two kinds, with
any meetings, and share the top place. -/
theorem keeps_up {E' : Type*} [NormedAddCommGroup E'] [InnerProductSpace ℂ E'] {N : ℕ}
    {C : ℕ → E →L[ℂ] E} {C' : ℕ → E' →L[ℂ] E'} (h : Walks N C) (h' : Walks N C') (K K' : ℝ) (x : E) (y : E')
    (hx : ‖x‖ = 1) (hy : ‖y‖ = 1) (htop : ∀ d, d < N → C' d y = 0) (hone : far N C K x = far N C' K' y) :
    ∀ d, d < N → C d x = 0 := by
  have h1 := (top_iff h' K' y).mpr htop
  rw [hy] at h1
  refine (top_iff h K x).mp ?_
  rw [hone, h1, hx]

/-- **The first order of a price is a sum of squares too.** If at strength zero nothing lags, and each lagging part
changes with the strength `g` at the rate `v j`, then the sum of squares over `g ^ 2` tends to the sum of the squares
of the rates. So no first-order part of a price is below zero, and it is zero only where no lagging part starts. -/
theorem first_order (N : ℕ) (L : ℕ → ℝ → E) (v : ℕ → E) (h0 : ∀ j, L j 0 = 0) (hd : ∀ j, HasDerivAt (L j) (v j) 0) :
    Filter.Tendsto (fun g : ℝ => (∑ j ∈ range N, ‖L j g‖ ^ 2) / g ^ 2) (nhdsWithin 0 {0}ᶜ)
      (nhds (∑ j ∈ range N, ‖v j‖ ^ 2)) := by
  have h1 : ∀ j, Filter.Tendsto (fun g : ℝ => ‖g⁻¹ • L j g‖ ^ 2) (nhdsWithin 0 {0}ᶜ) (nhds (‖v j‖ ^ 2)) := by
    intro j
    have h2 := hasDerivAt_iff_tendsto_slope.mp (hd j)
    have h3 : Filter.Tendsto (fun g : ℝ => g⁻¹ • L j g) (nhdsWithin 0 {0}ᶜ) (nhds (v j)) := by
      refine h2.congr fun g => ?_
      simp [slope_def_module, h0 j]
    exact (h3.norm).pow 2
  have h4 := tendsto_finsetSum (range N) fun j _ => h1 j
  refine h4.congr' ?_
  filter_upwards [self_mem_nhdsWithin] with g hg
  have hg' : g ≠ 0 := hg
  rw [sum_div]
  refine sum_congr rfl fun j _ => ?_
  rw [norm_smul, mul_pow, norm_inv, Real.norm_eq_abs, inv_pow, sq_abs]
  field_simp

/-- **Prices of separate kinds add and do not cancel.** If the lagging part is made of pieces that are orthogonal to
one another, one for each kind of thing met, its square is the sum of the pieces' own squares. -/
theorem kinds_add {ι : Type*} (s : Finset ι) (p : ι → E) (horth : ∀ i ∈ s, ∀ j ∈ s, i ≠ j → ⟪p i, p j⟫_ℂ = 0) :
    ‖∑ i ∈ s, p i‖ ^ 2 = ∑ i ∈ s, ‖p i‖ ^ 2 := by
  classical
  induction s using Finset.induction_on with
  | empty => simp
  | insert a s ha ih =>
    have h1 : ⟪p a, ∑ i ∈ s, p i⟫_ℂ = 0 := by
      rw [inner_sum]
      exact sum_eq_zero fun j hj => horth a (mem_insert_self _ _) j (mem_insert_of_mem hj) fun h => ha (h ▸ hj)
    have h2 := norm_add_sq (𝕜 := ℂ) (p a) (∑ i ∈ s, p i)
    rw [h1] at h2
    rw [sum_insert ha, sum_insert ha, h2,
      ih fun i hi j hj => horth i (mem_insert_of_mem hi) j (mem_insert_of_mem hj)]
    simp

/-! ## What does give one speed -/

/-- **Two things tied by the walk itself have one phase on every wave.** If one map carries the first thing's step to
the second's, and carries the first thing's level to a state of the second that is not zero, the two levels have one
phase. The map is exact: it holds with every meeting in. -/
theorem tied {E' : Type*} [NormedAddCommGroup E'] [InnerProductSpace ℂ E'] {N : ℕ} {C : ℕ → E →L[ℂ] E}
    {C' : ℕ → E' →L[ℂ] E'} (S : E →L[ℂ] E') (K : ℝ) (hS : ∀ x, S (step N C K x) = step N C' K (S x)) {x : E} {a b : ℝ}
    (hx : step N C K x = z a • x) (hy : step N C' K (S x) = z b • S x) (h0 : S x ≠ 0) : z a = z b := by
  have h1 := hS x
  rw [hx, hy, map_smul] at h1
  have h2 : (z a - z b) • S x = 0 := by rw [sub_smul, h1, sub_self]
  exact sub_eq_zero.mp ((smul_eq_zero.mp h2).resolve_right h0)

/-- **So they have one speed**, whatever that speed is: two phases that agree on every wave change at one rate. -/
theorem tied_speed {a b : ℝ → ℝ} {a' b' K : ℝ} (ha : HasDerivAt a a' K) (hb : HasDerivAt b b' K)
    (h : ∀ k, z (a k) = z (b k)) : a' = b' := by
  have h1 := z_deriv ha
  have h2 := z_deriv hb
  have h3 : (fun k => z (a k)) = fun k => z (b k) := funext h
  rw [h3] at h1
  have h4 := h1.unique h2
  rw [h K] at h4
  have h5 := mul_right_cancel₀ (z_ne _) h4
  have h6 := mul_left_cancel₀ Complex.I_ne_zero (neg_injective h5)
  exact_mod_cast h6

/-! ## The record's beat -/

open CIRISHolon.StraightLine (Axis SubStep Site Spin move)

/-- **The record's hop on a wave is such a hop.** On a wave of momentum `K` along axis `a`, half a cell a half-cell,
the hop of `n` half-cells turns the spin as `P + z^n Q`, with `P` the part that goes back and `Q` the part that goes
forward, once the phase of the lowest place is taken out. Lowest to highest is `2 n` half-cells, which is `n` cells.
-/
theorem record_hop {V : Type} [AddCommGroup V] [Module ℂ V] (S : Spin V) (a : Axis) (n : ℕ) (K : ℝ)
    (hu : ∀ (c : ℂ) v, S.up a (c • v) = c • S.up a v) (hd : ∀ (c : ℂ) v, S.dn a (c • v) = c • S.dn a v) (v : V)
    (x : Site) : StraightLine.hop S a n (fun y => Complex.exp (K * y a / 2 * Complex.I) • v) x
      = Complex.exp (K * (x a + n) / 2 * Complex.I) • (S.dn a v + z K ^ n • S.up a v) := by
  have h1 : ((move a (-(n : ℤ)) x a : ℤ) : ℂ) = x a - n := by simp [move, sub_eq_add_neg]
  have h2 : ((move a (n : ℤ) x a : ℤ) : ℂ) = x a + n := by simp [move]
  have h3 : Complex.exp (K * (x a - n) / 2 * Complex.I) = Complex.exp (K * (x a + n) / 2 * Complex.I) * z K ^ n := by
    rw [z_pow, z, ← Complex.exp_add]
    congr 1
    push_cast
    ring
  have h4 : StraightLine.hop S a n (fun y => Complex.exp (K * y a / 2 * Complex.I) • v) x
      = Complex.exp (K * (x a - n) / 2 * Complex.I) • S.up a v
        + Complex.exp (K * (x a + n) / 2 * Complex.I) • S.dn a v := by
    simp only [StraightLine.hop, hu, hd, h1, h2]
  rw [h4, h3, smul_add, smul_smul, add_comm]

/-- A meeting: anything that keeps every length and moves the marked walker nowhere. Another walker's hop is one. -/
structure Meeting (E : Type*) [NormedAddCommGroup E] [InnerProductSpace ℂ E] where
  G : E →L[ℂ] E
  keeps : ∀ x, ‖G x‖ = ‖x‖

/-- The marked walker's two halves along an axis: the part that goes back and the part that goes forward. -/
structure Halves (E : Type*) [NormedAddCommGroup E] [InnerProductSpace ℂ E] where
  P : E →L[ℂ] E
  Q : E →L[ℂ] E
  whole : ∀ x, P x + Q x = x
  apart : ∀ x y, ⟪P x, Q y⟫_ℂ = 0

/-- A list of sub-steps seen along axis `a`: the marked walker's hops on `a` are hops, its hops on the other axes move
it nowhere on `a`, and after each sub-step stands a meeting of any form, `met i`, its own at every place of the list.
-/
def along (a : Axis) (H : Halves E) (other : SubStep → Meeting E) (met : ℕ → Meeting E) :
    ℕ → List SubStep → List (Move E)
  | _, [] => []
  | i, s :: l => (if h : s.axis = a ∧ 1 ≤ s.size then Move.hop H.P H.Q s.size h.2 H.whole H.apart
      else Move.meet (other s).G (other s).keeps) :: Move.meet (met i).G (met i).keeps :: along a H other met (i + 1) l

/-- The reach along an axis is the sum of the sizes of the sub-steps on it. -/
theorem along_reach (a : Axis) (H : Halves E) (other : SubStep → Meeting E) (met : ℕ → Meeting E) (i : ℕ)
    (l : List SubStep) :
    ((along a H other met i l).map Move.weight).sum = ((l.filter fun s => s.axis = a).map SubStep.size).sum := by
  induction l generalizing i with
  | nil => rfl
  | cons s l ih =>
    simp only [along, List.map_cons, List.sum_cons, ih]
    by_cases h1 : s.axis = a
    · by_cases h2 : 1 ≤ s.size
      · simp [h1, h2, Move.weight]
      · have h3 : s.size = 0 := by omega
        simp [h1, h3, Move.weight]
    · simp [h1, Move.weight]

/-- **Six cells from the lowest place to the highest, on every axis**: three cells a beat either way, one cell a
frame. -/
theorem record_reach (a : Axis) : ((StraightLine.beat.filter fun s => s.axis = a).map SubStep.size).sum = 6 := by
  fin_cases a <;> decide

/-- **Nothing on the record's beat outruns a hop, whatever it meets.** Along every axis, with a meeting of any form
and any strength after every one of the fifteen sub-steps, the beat is a walk of reach six. So what a level lacks of
the highest place is the sum of six squares over six. It is never below zero, and it is zero only where no part of the
thing is left behind. -/
theorem record_price (a : Axis) (H : Halves E) (other : SubStep → Meeting E) (met : ℕ → Meeting E) :
    ∃ C : ℕ → E →L[ℂ] E, (∀ K x, NeverFaster.beat (along a H other met 0 StraightLine.beat) K x = step 6 C K x) ∧
      Walks 6 C ∧ ∀ (K : ℝ) (x : E), ‖x‖ = 1 →
        price 6 C K x = (∑ j ∈ range 6, ‖lag C K j x‖ ^ 2) / 6 ∧ 0 ≤ price 6 C K x ∧
        (price 6 C K x = 0 ↔ ∀ d, d < 6 → C d x = 0) := by
  have h := beat_walks (along a H other met 0 StraightLine.beat)
  rw [along_reach, record_reach] at h
  obtain ⟨C, hC, hU⟩ := h
  refine ⟨C, hU, hC, fun K x hx => ⟨?_, price_sign (by norm_num) hC K x hx⟩⟩
  exact_mod_cast price_squares (by norm_num) hC K x hx

/-! ## Planted false forms -/

/- PLANTED FALSE (must fail): nothing outruns the hops where the step does not keep its lengths.
theorem lengths_planted {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : ∀ d, N < d → C d = 0) (K : ℝ) (x : E) :
    far N C K x ≤ N * ‖x‖ ^ 2 :=
  never_faster ⟨h, fun _ _ => by with_reducible rfl⟩ K x
-/

/- PLANTED FALSE (must fail): a thing goes at top speed as soon as nothing of it is left at the lowest place.
theorem lowest_planted {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E) :
    far N C K x = N * ‖x‖ ^ 2 ↔ C 0 x = 0 :=
  by with_reducible exact top_iff h K x
-/

/- PLANTED FALSE (must fail): the rate of a level's phase is its mean reach whatever the state's length.
theorem length_planted {N : ℕ} {C : ℕ → E →L[ℂ] E} (h : Walks N C) {ψ : ℝ → E} {ω : ℝ → ℝ} {ψ' : E} {ω' K : ℝ}
    (hψ : HasDerivAt ψ ψ' K) (hω : HasDerivAt ω ω' K) (hlev : ∀ k, step N C k (ψ k) = z (ω k) • ψ k) :
    ω' = far N C K (ψ K) :=
  level_speed h hψ hω (by simp) hlev
-/

/- PLANTED FALSE (must fail): a price is zero only where nothing is left at the highest place either.
theorem nothing_left_planted {N : ℕ} (hN : 1 ≤ N) {C : ℕ → E →L[ℂ] E} (h : Walks N C) (K : ℝ) (x : E)
    (hx : ‖x‖ = 1) : 0 ≤ price N C K x ∧ (price N C K x = 0 ↔ ∀ d, d ≤ N → C d x = 0) :=
  by with_reducible exact price_sign hN h K x hx
-/

/- PLANTED FALSE (must fail): a thing that goes at another's speed lags nowhere, whatever the other does.
theorem any_pace_planted {E' : Type*} [NormedAddCommGroup E'] [InnerProductSpace ℂ E'] {N : ℕ}
    {C : ℕ → E →L[ℂ] E} {C' : ℕ → E' →L[ℂ] E'} (h : Walks N C) (h' : Walks N C') (K K' : ℝ) (x : E) (y : E')
    (hx : ‖x‖ = 1) (hy : ‖y‖ = 1) (hone : far N C K x = far N C' K' y) : ∀ d, d < N → C d x = 0 :=
  keeps_up h h' K K' x y hx hy (fun d hd => by simp) hone
-/

/- PLANTED FALSE (must fail): a price that is there before the strength is turned on has a first order.
theorem started_planted (N : ℕ) (L : ℕ → ℝ → E) (v : ℕ → E) (hd : ∀ j, HasDerivAt (L j) (v j) 0) :
    Filter.Tendsto (fun g : ℝ => (∑ j ∈ range N, ‖L j g‖ ^ 2) / g ^ 2) (nhdsWithin 0 {0}ᶜ)
      (nhds (∑ j ∈ range N, ‖v j‖ ^ 2)) :=
  first_order N L v (fun j => by simp) hd
-/

/- PLANTED FALSE (must fail): parts that are not separate add their squares too.
theorem mixed_planted {ι : Type*} (s : Finset ι) (p : ι → E) : ‖∑ i ∈ s, p i‖ ^ 2 = ∑ i ∈ s, ‖p i‖ ^ 2 :=
  kinds_add s p (fun i _ j _ _ => by simp)
-/

/- PLANTED FALSE (must fail): two things whose phases agree on one wave have one speed.
theorem one_wave_planted {a b : ℝ → ℝ} {a' b' K : ℝ} (ha : HasDerivAt a a' K) (hb : HasDerivAt b b' K)
    (h : z (a K) = z (b K)) : a' = b' :=
  tied_speed ha hb (fun _ => by with_reducible exact h)
-/

/- PLANTED FALSE (must fail): a map that carries the first thing's level to nothing ties the two.
theorem lost_planted {E' : Type*} [NormedAddCommGroup E'] [InnerProductSpace ℂ E'] {N : ℕ} {C : ℕ → E →L[ℂ] E}
    {C' : ℕ → E' →L[ℂ] E'} (S : E →L[ℂ] E') (K : ℝ) (hS : ∀ x, S (step N C K x) = step N C' K (S x)) {x : E}
    {a b : ℝ} (hx : step N C K x = z a • x) (hy : step N C' K (S x) = z b • S x) : z a = z b :=
  tied S K hS hx hy (by simp)
-/

/- PLANTED FALSE (must fail): the beat reaches five cells along an axis from the lowest place to the highest.
theorem reach_planted (a : Axis) : ((StraightLine.beat.filter fun s => s.axis = a).map SubStep.size).sum = 5 := by
  fin_cases a <;> decide
-/

/- PLANTED FALSE (must fail): five places' squares make the record's price.
theorem five_planted (a : Axis) (H : Halves E) (other : SubStep → Meeting E) (met : ℕ → Meeting E) :
    ∃ C : ℕ → E →L[ℂ] E, (∀ K x, NeverFaster.beat (along a H other met 0 StraightLine.beat) K x = step 6 C K x) ∧
      Walks 6 C ∧ ∀ (K : ℝ) (x : E), ‖x‖ = 1 →
        price 6 C K x = (∑ j ∈ range 5, ‖lag C K j x‖ ^ 2) / 6 ∧ 0 ≤ price 6 C K x ∧
        (price 6 C K x = 0 ↔ ∀ d, d < 6 → C d x = 0) :=
  by with_reducible exact record_price a H other met
-/

end

end CIRISHolon.NeverFaster
