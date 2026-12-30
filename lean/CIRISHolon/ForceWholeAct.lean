/-
CIRISHolon.ForceWholeAct: the force's act as one event on the sixteen, with its outcomes.

`ForceWhole.force_whole` gives a force's coupling squared as `1/2` from the chance's form and
one named hypothesis, `hone`: the chances over the complete sixteen add to one. This file
builds the act's outcomes from the rule the record's reads already use and finds what `hone`
is under it.

THE RULE TAKEN, and where the record states it.

  * One thing, one read: the read's two outcomes, kept and taken, with the branch weight as
    the chance. `ClosedGroup.lossChance` is "the weight of the read's other outcome,
    `(1 - n . R n) / 2`" (`ClosedGroup.lossChance_eq`); the kept outcome carries the rest.
    The two keep the whole between them (`branches_whole`; the matrix form is
    `SixSpin.read_keeps_trace`).
  * Two things that hold nothing between them: every joint number is a product
    (`Meeting.product`). The joint outcome weights of a pair are `(1 + a tz + b pz + a b zz) / 4`
    on the pair's own numbers, the same rule one level up (`pair_weights_whole`), and on a
    product pair they are the products of the single weights (`product_pair_weights`).
  * So the act on the sixteen, words that hold nothing between them, read once each: an
    outcome is the set of words taken, and its chance is the product of the words' branch
    weights (`outcomeWeight`). Nothing else is assumed.

PROVED.

  * `branches_whole`         One read: the taken and kept chances add to one.
  * `pair_weights_whole`     A pair's four joint outcome weights add to one, for every pair.
  * `product_pair_weights`   On a pair that holds nothing between them, each joint weight is
                             the product of the two single weights.
  * `act_whole`              On any finite closed set the outcomes' chances add to one: the
                             act is one event.
  * `miss_weight`            The chance the act takes no word is `prod_i (1 - p_i)`.
  * `only_weight`            The chance it takes word `i` and no other is
                             `p_i prod_{j != i} (1 - p_j)`.
  * `miss_pos`               With every chance below one, the act misses with chance above
                             zero: it does not always land.
  * `eight_carry`            Under the weak isospin the sixteen have eight words of `t^2 = 1/4`
                             and eight of `t = 0`; with the form, the eight carry the chance
                             `g2 / 4` each and the other eight none.
  * `hone_iff_eighth`        `hone` holds exactly when each of the eight is taken with `1/8`.
  * `eight_miss`, `eight_only`
                             On eight words of equal chance `p`: the act misses with
                             `(1 - p)^8` and lands on exactly one with `8 p (1 - p)^7`.
  * `eight_split`            The three kinds of outcome, none, exactly one, two or more, add
                             to one, and the third is a sum of non-negative terms.
  * `never_exactly_one`      For every chance in `[0, 1]`, `8 p (1 - p)^7 != 1`: the act never
                             lands on exactly one word with certainty.
  * `at_hone`                At `p = 1/8`: miss `(7/8)^8 = 5764801/16777216`, exactly one
                             `(7/8)^7 = 823543/2097152`.
  * `hone_is_count`          `hone` is the act's expected count of words taken: the sum of
                             the chances, `8 p`, equal to one.
  * `first_order_angle`      On colour's axis, the first-order whole `g2 = 1/2` holds exactly
                             when the act's angle squared is `3`.
  * `exact_whole_iff`        On colour's axis, the exact chances over the sixteen add to one
                             exactly when `sin^2 (theta / 4) = 3/16`.

THE ANSWER. Under the record's own rule the act is one event whose outcomes make one whole
(`act_whole`), and it can miss and can take more than one word (`miss_pos`,
`never_exactly_one`). So `hone` is not a property of the outcome measure: it is the statement
that the act takes one word per act on average (`hone_is_count`), a statement about the act's
strength. On colour's axis it fixes the act's angle: `theta^2 = 3` at first order
(`first_order_angle`), `sin^2 (theta / 4) = 3/16` exactly (`exact_whole_iff`). At `hone` the act
misses with `(7/8)^8 = 0.3436`.

NOT IN THIS FILE. A theorem fixing the act's angle. The record holds none; the strength of the
contact is the question campaign 44 carries for the hand.
-/
import Mathlib.Algebra.BigOperators.Ring.Finset
import Mathlib.Algebra.BigOperators.Ring.Multiset
import Mathlib.Algebra.BigOperators.Ring.List
import Mathlib.Algebra.BigOperators.Ring.Nat
import Mathlib.Tactic
import CIRISHolon.ForceWhole

namespace CIRISHolon.ForceWholeAct

open CIRISHolon CIRISHolon.Read

/-! ## Part 1. One read, two outcomes; two things, four. -/

/-- **One read keeps the whole between its two outcomes.** The taken chance is the branch
    weight `(1 - n . R n) / 2` (`ClosedGroup.lossChance_eq`); the kept chance is the rest. -/
theorem branches_whole (n : Vec) (hn : dot n n = 1) (a : Fin 3) (φ : ℝ) :
    ClosedGroup.lossChance n a φ + (1 + dot n (ClosedGroup.turnAbout a φ n)) / 2 = 1 := by
  rw [ClosedGroup.lossChance_eq n hn]; ring

/-- The joint outcome weight of a pair, outcomes `a, b = ±1` along the read's line. -/
noncomputable def jointWeight (q : Meeting.Pair) (a b : ℝ) : ℝ := (1 + a * q.tz + b * q.pz + a * b * q.zz) / 4

/-- **A pair's four joint weights add to one**, for every pair. -/
theorem pair_weights_whole (q : Meeting.Pair) :
    jointWeight q 1 1 + jointWeight q 1 (-1) + jointWeight q (-1) 1 + jointWeight q (-1) (-1) = 1 := by
  simp only [jointWeight]; ring

/-- **Two things that hold nothing between them:** each joint weight is the product of the two
    single weights `(1 + a tz) / 2` and `(1 + b pz) / 2`. -/
theorem product_pair_weights (tx ty tz px py pz a b : ℝ) :
    jointWeight (Meeting.product tx ty tz px py pz) a b = ((1 + a * tz) / 2) * ((1 + b * pz) / 2) := by
  simp only [jointWeight, Meeting.product]; ring

/-! ## Part 2. The act on a closed set: one event, its outcomes. -/

/-- The chance of one word's outcome: taken (`true`) with `p`, kept with `1 - p`. -/
noncomputable def branch (p : ℝ) : Bool → ℝ
  | true => p
  | false => 1 - p

/-- The chance of an outcome of the act: the set of words taken, read off as `ω`. -/
noncomputable def outcomeWeight {ι : Type*} [Fintype ι] (p : ι → ℝ) (ω : ι → Bool) : ℝ := ∏ i, branch (p i) (ω i)

theorem branch_add (p : ℝ) : branch p true + branch p false = 1 := by
  simp only [branch]; ring

theorem branch_sum (p : ℝ) : ∑ b : Bool, branch p b = 1 := by
  rw [Fintype.sum_bool]; exact branch_add p

/-- **The act is one event.** On any finite closed set, the outcomes' chances add to one. -/
theorem act_whole {ι : Type*} [Fintype ι] [DecidableEq ι] (p : ι → ℝ) :
    ∑ ω : ι → Bool, outcomeWeight p ω = 1 := by
  unfold outcomeWeight
  rw [← Fintype.prod_sum (fun i b => branch (p i) b)]
  exact Finset.prod_eq_one (fun i _ => branch_sum (p i))

/-- **The miss.** The chance the act takes no word is `prod_i (1 - p_i)`. -/
theorem miss_weight {ι : Type*} [Fintype ι] (p : ι → ℝ) :
    outcomeWeight p (fun _ => false) = ∏ i, (1 - p i) := by
  simp [outcomeWeight, branch]

/-- **Exactly one.** The chance the act takes word `i` and no other. -/
theorem only_weight {ι : Type*} [Fintype ι] [DecidableEq ι] (p : ι → ℝ) (i : ι) :
    outcomeWeight p (fun j => decide (j = i)) = p i * ∏ j ∈ Finset.univ.erase i, (1 - p j) := by
  unfold outcomeWeight
  rw [← Finset.mul_prod_erase Finset.univ _ (Finset.mem_univ i)]
  congr 1
  · simp [branch]
  · apply Finset.prod_congr rfl
    intro j hj
    have : j ≠ i := Finset.ne_of_mem_erase hj
    simp [branch, this]

/-- **The act does not always land.** With every chance below one, the miss has chance above
    zero. -/
theorem miss_pos {ι : Type*} [Fintype ι] (p : ι → ℝ) (h : ∀ i, p i < 1) :
    0 < outcomeWeight p (fun _ => false) := by
  rw [miss_weight]
  exact Finset.prod_pos (fun i _ => by linarith [h i])

/-! ## Part 3. The sixteen under the weak isospin. -/

/-- The sixteen's words with nonzero isospin: eight, each with `t^2 = 1/4`; the other eight
    have `t = 0`. Counted on `Whole.sixteenIso`. -/
theorem eight_carry :
    ((Whole.sixteenIso.filter fun w => w.2.2 ≠ 0).map (·.1)).sum = 8 ∧
    ((Whole.sixteenIso.filter fun w => w.2.2 = 0).map (·.1)).sum = 8 ∧
    (∀ w ∈ Whole.sixteenIso, w.2.2 ≠ 0 → w.2.2 * w.2.2 = 1 / 4) := by
  refine ⟨by norm_num [Whole.sixteenIso, List.filter], by norm_num [Whole.sixteenIso, List.filter], ?_⟩
  intro w hw h
  simp only [Whole.sixteenIso, List.mem_cons, List.mem_nil_iff, or_false] at hw
  rcases hw with h1 | h1 | h1 | h1 | h1 | h1 | h1 | h1 <;> subst h1 <;>
    first | (norm_num at h; done) | norm_num

/-- **`hone` is a chance of one eighth.** With the form `g2 t^2`, each of the eight carries
    `g2 / 4`, and the whole holds exactly when that chance is `1/8`. -/
theorem hone_iff_eighth (g2 : ℚ) (p : ℚ → ℚ → ℚ) (hform : ∀ q t, p q t = g2 * (t * t)) :
    Whole.sumOver p = 1 ↔ g2 / 4 = 1 / 8 := by
  have hp : p = fun q t => g2 * (t * t) := by funext q t; exact hform q t
  rw [hp, ForceWhole.sumOver_form, Whole.isospin_sq]
  constructor <;> intro h <;> linarith

/-- On eight words of equal chance `p`, the miss is `(1 - p)^8`. -/
theorem eight_miss (p : ℝ) : outcomeWeight (fun _ : Fin 8 => p) (fun _ => false) = (1 - p) ^ 8 := by
  rw [miss_weight]; simp

/-- On eight words of equal chance `p`, landing on exactly one, summed over which one, is
    `8 p (1 - p)^7`. -/
theorem eight_only (p : ℝ) :
    ∑ i : Fin 8, outcomeWeight (fun _ : Fin 8 => p) (fun j => decide (j = i)) = 8 * p * (1 - p) ^ 7 := by
  simp only [only_weight, Finset.prod_const, Finset.card_erase_of_mem (Finset.mem_univ _),
    Finset.card_univ, Fintype.card_fin]
  simp
  ring

/-- **None, exactly one, two or more.** With `q = 1 - p`, the three add to one, and the third
    is a sum of non-negative terms. -/
theorem eight_split (p : ℝ) (h0 : 0 ≤ p) (h1 : p ≤ 1) :
    (1 - p) ^ 8 + 8 * p * (1 - p) ^ 7
      + (28 * p ^ 2 * (1 - p) ^ 6 + 56 * p ^ 3 * (1 - p) ^ 5 + 70 * p ^ 4 * (1 - p) ^ 4
        + 56 * p ^ 5 * (1 - p) ^ 3 + 28 * p ^ 6 * (1 - p) ^ 2 + 8 * p ^ 7 * (1 - p) + p ^ 8) = 1 ∧
    0 ≤ 28 * p ^ 2 * (1 - p) ^ 6 + 56 * p ^ 3 * (1 - p) ^ 5 + 70 * p ^ 4 * (1 - p) ^ 4
        + 56 * p ^ 5 * (1 - p) ^ 3 + 28 * p ^ 6 * (1 - p) ^ 2 + 8 * p ^ 7 * (1 - p) + p ^ 8 := by
  have hq : 0 ≤ 1 - p := by linarith
  refine ⟨by ring, by positivity⟩

/-- **The act never lands on exactly one word with certainty.** For every chance in `[0, 1]`. -/
theorem never_exactly_one (p : ℝ) (h0 : 0 ≤ p) (h1 : p ≤ 1) : 8 * p * (1 - p) ^ 7 ≠ 1 := by
  intro h
  obtain ⟨hs, hr⟩ := eight_split p h0 h1
  have hq : 0 ≤ 1 - p := by linarith
  have h8 : (1 - p) ^ 8 = 0 := by
    have : 0 ≤ (1 - p) ^ 8 := by positivity
    linarith
  have hz : 1 - p = 0 := pow_eq_zero_iff (by norm_num) |>.mp h8
  rw [hz] at h
  norm_num at h

/-- **At `hone`.** Each of the eight at `1/8`: the act misses with `(7/8)^8` and lands on exactly
    one with `(7/8)^7`. -/
theorem at_hone :
    (1 - (1 / 8 : ℝ)) ^ 8 = 5764801 / 16777216 ∧ 8 * (1 / 8 : ℝ) * (1 - 1 / 8) ^ 7 = 823543 / 2097152 ∧
    (0.3436 : ℝ) < 5764801 / 16777216 ∧ (5764801 / 16777216 : ℝ) < 0.3437 := by
  norm_num

/-- **`hone` is the expected count.** Each word's chance of being taken is its marginal over the
    act's outcomes; the sum of the eight marginals, `8 p`, is the act's expected count of words
    taken, and `hone` sets it to one. -/
theorem hone_is_count (p : ℝ) (i : Fin 8) :
    ∑ ω : Fin 8 → Bool, (if ω i then outcomeWeight (fun _ : Fin 8 => p) ω else 0) = p ∧
    (8 * p = 1 ↔ p = 1 / 8) := by
  refine ⟨?_, by constructor <;> intro h <;> linarith⟩
  have key : ∀ ω : Fin 8 → Bool, (if ω i then outcomeWeight (fun _ : Fin 8 => p) ω else 0)
      = ∏ j, (if j = i then (if ω j then p else 0) else branch p (ω j)) := by
    intro ω
    unfold outcomeWeight
    rw [← Finset.mul_prod_erase Finset.univ _ (Finset.mem_univ i),
      ← Finset.mul_prod_erase Finset.univ (fun j => if j = i then (if ω j then p else 0)
        else branch p (ω j)) (Finset.mem_univ i)]
    have e : ∏ j ∈ Finset.univ.erase i, branch p (ω j)
        = ∏ j ∈ Finset.univ.erase i, (if j = i then (if ω j then p else 0) else branch p (ω j)) := by
      apply Finset.prod_congr rfl
      intro j hj
      simp [Finset.ne_of_mem_erase hj]
    rw [← e]
    cases h : ω i <;> simp [branch, h]
  simp_rw [key]
  rw [← Fintype.prod_sum (fun j b => if j = i then (if b then p else 0) else branch p b)]
  rw [← Finset.mul_prod_erase Finset.univ _ (Finset.mem_univ i)]
  have e2 : ∏ j ∈ Finset.univ.erase i,
      ∑ b : Bool, (if j = i then (if b then p else 0) else branch p b) = 1 := by
    apply Finset.prod_eq_one
    intro j hj
    simp only [Finset.ne_of_mem_erase hj, if_false]
    exact branch_sum p
  rw [e2]
  simp

/-! ## Part 4. What `hone` fixes: the act's angle. -/

/-- **First order.** On colour's axis `g2 = theta^2 / 6`, and the whole `g2 = 1/2` holds exactly
    when `theta^2 = 3`. -/
theorem first_order_angle (a : Fin 3) (θ : ℝ) :
    ForceWhole.coupling ClosedGroup.colour a θ = 1 / 2 ↔ θ ^ 2 = 3 := by
  rw [ForceWhole.colour_coupling]
  constructor <;> intro h <;> linarith

/-- **Exactly.** On colour's axis, with charges `± 1/2` on the eight and `0` on the rest, the
    exact chances over the sixteen add to `(16/3) sin^2 (theta / 4)`, and to one exactly when
    `sin^2 (theta / 4) = 3/16`. -/
theorem exact_whole_iff (a : Fin 3) (θ : ℝ) :
    8 * ClosedGroup.lossChance ClosedGroup.colour a (θ * (1 / 2))
        + 8 * ClosedGroup.lossChance ClosedGroup.colour a (θ * 0)
      = 16 / 3 * Real.sin (θ / 4) ^ 2 ∧
    (16 / 3 * Real.sin (θ / 4) ^ 2 = 1 ↔ Real.sin (θ / 4) ^ 2 = 3 / 16) := by
  refine ⟨?_, by constructor <;> intro h <;> linarith⟩
  rw [ForceWhole.chance_exact, ForceWhole.chance_exact, ClosedGroup.colour_sq,
    show θ * (1 / 2) / 2 = θ / 4 by ring, show θ * 0 / 2 = 0 by ring, Real.sin_zero]
  ring

end CIRISHolon.ForceWholeAct
