/-
CIRISHolon.JointArms — answers that pull on each other, taken all together.

A body answers the pull on it in a few ways. A water has three answers: its two O–H arms
and its angle. Every answer stands on a spring. Beside others at rest an answer is `p/k`,
the pull on it over its spring. But every answer adds to the pull on the others. In the
joint answer each one is the whole pull on it over its spring. Passes reach it: a pass
takes every answer anew from the answers before it. `SharedBit.joint` gives its energy.
This file proves that there is one joint answer, how near each pass stands to it, that no
answers have a lower energy, and what it takes for a law of pairs and triples to carry it.

* `one_answer` — under weak coupling there is exactly one joint answer. Weak says that
  answers of size 1 together add to a pull at most `c` times its spring, and `c < 1`.
* `passes_close` — from any start the `n`-th pass stands within `cⁿ D/(1 − c)` of it, at
  every answer. `D` is the most that the first pass changes an answer by.
* `rest_close` — so an answer beside others at rest misses the joint one by at most
  `c/(1 − c)` times the largest such answer.
* `binds_more` — no answers have a lower energy than the joint one, where the coupling is
  weak and two answers add alike to each other's pull.
* `binds_more_rest` — so the joint answer binds at least as much as the answers beside
  others at rest do, with what two share counted once.
* `carried` — a line on every body's words is the same line on the pairs and the triples.
  Each set's word is counted once, and there is no new sum.
* `carried_misses` — the law misses the whole by the sum of the bodies' own misses, no
  more and no less. Where none is larger than `r`, that is at most `r` a body.

No `sorry`, no new axiom, no `native_decide`.
-/
import CIRISHolon.SharedBit
import Mathlib.Topology.MetricSpace.Contracting

namespace CIRISHolon.JointArms

open Finset

/-! ### One joint answer, and the passes that reach it -/

section Answers

variable {ι : Type*} [Fintype ι] {k p : ι → ℝ} {K : ι → ι → ℝ} {c : ℝ}

/-- Weak coupling. `a` and `b` run over all the answers of all the bodies. `k a` is the
    spring that the answer of `a` stands on, and `K a b` is how much the answer of `b` adds
    to the pull on `a`. All the answers together, none larger than 1, add at most `c` times
    the spring of `a` to the pull on it, and `c < 1`. `K a a` counts with the others and
    need not be 0. -/
structure Weak (k : ι → ℝ) (K : ι → ι → ℝ) (c : ℝ) : Prop where
  nonneg : 0 ≤ c
  lt_one : c < 1
  spring : ∀ a, 0 < k a
  adds : ∀ a, ∑ b, |K a b| ≤ c * k a

/-- One pass. Every answer is taken anew: the pull `p a` beside others at rest and what the
    answers `x` before the pass add to it, over the spring. -/
noncomputable def pass (k p : ι → ℝ) (K : ι → ι → ℝ) (x : ι → ℝ) : ι → ℝ :=
  fun a => (p a + ∑ b, K a b * x b) / k a

/-- The joint answer is the one that a pass leaves as it is. -/
lemma pass_fixed (h : Weak k K c) (x : ι → ℝ) :
    Function.IsFixedPt (pass k p K) x ↔ ∀ a, k a * x a = p a + ∑ b, K a b * x b := by
  rw [Function.IsFixedPt, funext_iff]
  refine forall_congr' fun a => ?_
  rw [pass, div_eq_iff (h.spring a).ne', mul_comm (x a), eq_comm]

/-- A pass brings any two starts to at most `c` times their distance from each other. -/
lemma pass_contracts (h : Weak k K c) (p : ι → ℝ) :
    ContractingWith ⟨c, h.nonneg⟩ (pass k p K) := by
  refine ⟨by exact_mod_cast h.lt_one, LipschitzWith.of_dist_le_mul fun x y => ?_⟩
  refine (dist_pi_le_iff (mul_nonneg h.nonneg dist_nonneg)).2 fun a => ?_
  have hk := h.spring a
  have h1 : pass k p K x a - pass k p K y a = (∑ b, K a b * (x b - y b)) / k a := by
    simp only [pass, mul_sub, sum_sub_distrib]
    ring
  rw [Real.dist_eq, h1, abs_div, abs_of_pos hk, div_le_iff₀ hk]
  calc |∑ b, K a b * (x b - y b)| ≤ ∑ b, |K a b * (x b - y b)| := abs_sum_le_sum_abs _ _
    _ ≤ ∑ b, |K a b| * dist x y := sum_le_sum fun b _ => by
        rw [abs_mul, ← Real.dist_eq]
        exact mul_le_mul_of_nonneg_left (dist_le_pi_dist x y b) (abs_nonneg _)
    _ = (∑ b, |K a b|) * dist x y := (sum_mul _ _ _).symm
    _ ≤ c * k a * dist x y := mul_le_mul_of_nonneg_right (h.adds a) dist_nonneg
    _ = c * dist x y * k a := by ring

/-- **Under weak coupling there is exactly one joint answer.** In it every spring times its
    answer is the whole pull: the pull beside others at rest and what all the answers add. -/
theorem one_answer (h : Weak k K c) (p : ι → ℝ) :
    ∃! x : ι → ℝ, ∀ a, k a * x a = p a + ∑ b, K a b * x b := by
  have hc := pass_contracts h p
  exact ⟨hc.fixedPoint, (pass_fixed h _).1 hc.fixedPoint_isFixedPt,
    fun y hy => hc.fixedPoint_unique ((pass_fixed h y).2 hy)⟩

/-- **The passes close on the joint answer by the factor `c` a pass.** No answer of the start
    `y` changes by more than `D` in the first pass. The `n`-th pass then stands within
    `cⁿ D/(1 − c)` of the joint answer `x`, at every answer and from any start. -/
theorem passes_close (h : Weak k K c) {x : ι → ℝ}
    (hx : ∀ a, k a * x a = p a + ∑ b, K a b * x b) (y : ι → ℝ) {D : ℝ}
    (hD : ∀ a, |pass k p K y a - y a| ≤ D) (n : ℕ) (a : ι) :
    |(pass k p K)^[n] y a - x a| ≤ c ^ n * D / (1 - c) := by
  have hc := pass_contracts h p
  have h1 : dist ((pass k p K)^[n] y) x ≤ dist y (pass k p K y) * c ^ n / (1 - c) := by
    rw [hc.fixedPoint_unique ((pass_fixed h x).2 hx)]
    exact hc.apriori_dist_iterate_fixedPoint_le y n
  have h2 : dist y (pass k p K y) ≤ D :=
    (dist_pi_le_iff ((abs_nonneg _).trans (hD a))).2 fun b => by
      rw [dist_comm, Real.dist_eq]
      exact hD b
  calc |(pass k p K)^[n] y a - x a| ≤ dist ((pass k p K)^[n] y) x := by
        rw [← Real.dist_eq]
        exact dist_le_pi_dist _ _ a
    _ ≤ dist y (pass k p K y) * c ^ n / (1 - c) := h1
    _ ≤ c ^ n * D / (1 - c) := by
        rw [mul_comm]
        exact div_le_div_of_nonneg_right
          (mul_le_mul_of_nonneg_left h2 (pow_nonneg h.nonneg n)) (sub_pos.2 h.lt_one).le

/-- **An answer beside others at rest misses the joint one by at most `c/(1 − c)` times the
    largest such answer.** These answers are `p b / k b`, and none is larger than `B`. They
    are the first pass from no answer at all. -/
theorem rest_close (h : Weak k K c) {x : ι → ℝ}
    (hx : ∀ a, k a * x a = p a + ∑ b, K a b * x b) {B : ℝ} (hB : ∀ b, |p b / k b| ≤ B)
    (a : ι) : |x a - p a / k a| ≤ c / (1 - c) * B := by
  have h1 := passes_close h hx 0 (D := B) (fun b => by simpa [pass] using hB b) 1 a
  simp only [Function.iterate_one, pass, Pi.zero_apply, mul_zero, sum_const_zero, add_zero,
    pow_one] at h1
  rw [abs_sub_comm]
  exact h1.trans_eq (by ring)

/-! ### No answers have a lower energy -/

/-- The energy of any answers `y`: what their springs cost, less the pulls beside others at
    rest times the answers, less what every two of them share, once. -/
noncomputable def energy (k p : ι → ℝ) (K : ι → ι → ℝ) (y : ι → ℝ) : ℝ :=
  ∑ a, k a * y a ^ 2 / 2 - ∑ a, p a * y a - 1 / 2 * ∑ a, ∑ b, K a b * (y a * y b)

/-- `SharedBit.joint` reads this energy at the joint answer: minus half of the pulls beside
    others at rest times the answers. -/
lemma energy_joint {x : ι → ℝ} (hx : ∀ a, k a * x a = p a + ∑ b, K a b * x b) :
    energy k p K x = -(1 / 2) * ∑ a, p a * x a :=
  SharedBit.joint k p x K hx

/-- The energy of any answers `y` stands above the joint one's by what the change `y − x`
    costs the springs, less what every two parts of it share, once. The pulls `p` drop
    out. -/
lemma energy_above (hK : ∀ a b, K a b = K b a) {x : ι → ℝ}
    (hx : ∀ a, k a * x a = p a + ∑ b, K a b * x b) (y : ι → ℝ) :
    energy k p K y - energy k p K x = 1 / 2 * ∑ a, k a * (y a - x a) ^ 2 -
      1 / 2 * ∑ a, ∑ b, K a b * ((y a - x a) * (y b - x b)) := by
  have h1 : ∑ a, k a * y a ^ 2 / 2 = ∑ a, k a * x a ^ 2 / 2 +
      ∑ a, k a * x a * (y a - x a) + 1 / 2 * ∑ a, k a * (y a - x a) ^ 2 := by
    rw [mul_sum, ← sum_add_distrib, ← sum_add_distrib]
    exact sum_congr rfl fun a _ => by ring
  have h2 : ∑ a, p a * y a = ∑ a, p a * x a + ∑ a, p a * (y a - x a) := by
    rw [← sum_add_distrib]
    exact sum_congr rfl fun a _ => by ring
  have h3 : ∑ a, ∑ b, K a b * (y a * y b) = ∑ a, ∑ b, K a b * (x a * x b) +
      ∑ a, ∑ b, K a b * ((y a - x a) * x b) + ∑ a, ∑ b, K a b * (x a * (y b - x b)) +
      ∑ a, ∑ b, K a b * ((y a - x a) * (y b - x b)) := by
    simp only [← sum_add_distrib]
    exact sum_congr rfl fun a _ => sum_congr rfl fun b _ => by ring
  -- the springs at the joint answer hold the whole pull
  have h4 : ∑ a, k a * x a * (y a - x a) =
      ∑ a, p a * (y a - x a) + ∑ a, ∑ b, K a b * ((y a - x a) * x b) := by
    rw [← sum_add_distrib]
    refine sum_congr rfl fun a _ => ?_
    rw [hx a, add_mul, sum_mul]
    congr 1
    exact sum_congr rfl fun b _ => by ring
  -- two answers add alike to each other's pull
  have h5 : ∑ a, ∑ b, K a b * (x a * (y b - x b)) =
      ∑ a, ∑ b, K a b * ((y a - x a) * x b) := by
    rw [sum_comm]
    exact sum_congr rfl fun a _ => sum_congr rfl fun b _ => by rw [hK b a]; ring
  rw [energy, energy]
  linear_combination h1 - h2 - h3 / 2 + h4 - h5 / 2

/-- Under weak coupling what any answers `d` share is at most `c` times what they cost their
    springs. -/
lemma shared_le (h : Weak k K c) (hK : ∀ a b, K a b = K b a) (d : ι → ℝ) :
    ∑ a, ∑ b, K a b * (d a * d b) ≤ c * ∑ a, k a * d a ^ 2 := by
  have h1 : ∀ a b, K a b * (d a * d b) ≤ |K a b| * d a ^ 2 / 2 + |K a b| * d b ^ 2 / 2 := by
    intro a b
    have hp : 0 ≤ |K a b| + K a b := by linarith [neg_abs_le (K a b)]
    have hm : 0 ≤ |K a b| - K a b := by linarith [le_abs_self (K a b)]
    linarith [mul_nonneg hp (sq_nonneg (d a - d b)), mul_nonneg hm (sq_nonneg (d a + d b))]
  have h2 : ∑ a, ∑ b, |K a b| * d b ^ 2 / 2 = ∑ a, ∑ b, |K a b| * d a ^ 2 / 2 := by
    rw [sum_comm]
    exact sum_congr rfl fun a _ => sum_congr rfl fun b _ => by rw [hK b a]
  calc ∑ a, ∑ b, K a b * (d a * d b)
      ≤ ∑ a, ∑ b, (|K a b| * d a ^ 2 / 2 + |K a b| * d b ^ 2 / 2) :=
        sum_le_sum fun a _ => sum_le_sum fun b _ => h1 a b
    _ = ∑ a, (∑ b, |K a b|) * d a ^ 2 := by
        simp only [sum_add_distrib]
        rw [h2, ← sum_add_distrib]
        refine sum_congr rfl fun a _ => ?_
        rw [← sum_add_distrib, sum_mul]
        exact sum_congr rfl fun b _ => by ring
    _ ≤ ∑ a, c * k a * d a ^ 2 :=
        sum_le_sum fun a _ => mul_le_mul_of_nonneg_right (h.adds a) (sq_nonneg _)
    _ = c * ∑ a, k a * d a ^ 2 := by
        rw [mul_sum]
        exact sum_congr rfl fun a _ => by ring

/-- **No answers have a lower energy than the joint one.** The coupling is weak, and an
    answer of `b` adds to the pull on `a` what the same answer of `a` adds to the pull on
    `b`. Any change from the joint answer then costs the springs at least what it shares. -/
theorem binds_more (h : Weak k K c) (hK : ∀ a b, K a b = K b a) {x : ι → ℝ}
    (hx : ∀ a, k a * x a = p a + ∑ b, K a b * x b) (y : ι → ℝ) :
    energy k p K x ≤ energy k p K y := by
  have h1 := energy_above hK hx y
  have h2 := shared_le h hK fun a => y a - x a
  have h3 : 0 ≤ ∑ a, k a * (y a - x a) ^ 2 :=
    sum_nonneg fun a _ => mul_nonneg (h.spring a).le (sq_nonneg _)
  linarith [mul_nonneg (sub_nonneg.2 h.lt_one.le) h3]

/-- **The joint answer binds at least as much as the answers beside others at rest do, with
    what two share counted once.** Those answers are `p a / k a`. The first sum is what each
    of them gives alone, and the second is what every two of them share. -/
theorem binds_more_rest (h : Weak k K c) (hK : ∀ a b, K a b = K b a) {x : ι → ℝ}
    (hx : ∀ a, k a * x a = p a + ∑ b, K a b * x b) :
    energy k p K x ≤ -(1 / 2) * ∑ a, p a ^ 2 / k a -
      1 / 2 * ∑ a, ∑ b, K a b * (p a / k a * (p b / k b)) := by
  refine (binds_more h hK hx fun a => p a / k a).trans_eq ?_
  have h1 : ∑ a, k a * (p a / k a) ^ 2 / 2 = 1 / 2 * ∑ a, p a ^ 2 / k a := by
    rw [mul_sum]
    refine sum_congr rfl fun a _ => ?_
    have hk := (h.spring a).ne'
    field_simp
    ring
  have h2 : ∑ a, p a * (p a / k a) = ∑ a, p a ^ 2 / k a :=
    sum_congr rfl fun a _ => by ring
  rw [energy, h1, h2]
  ring

end Answers

/-! ### A law of pairs and triples carries it -/

section Carried

variable {M : Type*} [Fintype M] [DecidableEq M] (P T : Finset (Finset M))
  (u v w : Finset M → M → ℝ) (c0 c1 c2 c3 : ℝ)

/-- Every body adds up its own parts of the words of the sets it stands in. Over all the
    bodies that is every set's whole word, once. -/
lemma words_once : ∑ m, ∑ S ∈ P with m ∈ S, u S m = ∑ S ∈ P, ∑ m ∈ S, u S m :=
  sum_comm' fun m S => by simp [and_comm]

/-- **A line on every body's words is the same line on the pairs and the triples.** `P` are
    the pairs and `T` the triples, any families of sets. `u S m`, `v S m` and `w S m` are the
    parts of the words of the set `S` that belong to its body `m`. Each set's word is counted
    once, so a law of pairs and triples carries the joint answer with no new sum. -/
theorem carried :
    ∑ m, (c0 + c1 * ∑ S ∈ P with m ∈ S, u S m + c2 * ∑ S ∈ T with m ∈ S, v S m +
        c3 * ∑ S ∈ T with m ∈ S, w S m) =
      c0 * Fintype.card M + c1 * ∑ S ∈ P, ∑ m ∈ S, u S m +
        c2 * ∑ S ∈ T, ∑ m ∈ S, v S m + c3 * ∑ S ∈ T, ∑ m ∈ S, w S m := by
  rw [sum_add_distrib, sum_add_distrib, sum_add_distrib, ← mul_sum, ← mul_sum, ← mul_sum,
    words_once, words_once, words_once, sum_const, card_univ, nsmul_eq_mul, mul_comm c0]

/-- The line on the words of the body `m`: the left side of `carried`, for one body. -/
def line (m : M) : ℝ :=
  c0 + c1 * ∑ S ∈ P with m ∈ S, u S m + c2 * ∑ S ∈ T with m ∈ S, v S m +
    c3 * ∑ S ∈ T with m ∈ S, w S m

/-- The law of pairs and triples: the right side of `carried`. -/
def law : ℝ :=
  c0 * Fintype.card M + c1 * ∑ S ∈ P, ∑ m ∈ S, u S m + c2 * ∑ S ∈ T, ∑ m ∈ S, v S m +
    c3 * ∑ S ∈ T, ∑ m ∈ S, w S m

/-- **The law misses the whole by the sum of the bodies' own misses, no more and no less.**
    `j m` is the body's own joint part, and the whole is their sum. A body's miss is its part
    less its line. Where no body's miss is larger than `r`, the law's is at most `r` a
    body. -/
theorem carried_misses (j : M → ℝ) :
    ∑ m, j m - law P T u v w c0 c1 c2 c3 = ∑ m, (j m - line P T u v w c0 c1 c2 c3 m) ∧
      ∀ r, (∀ m, |j m - line P T u v w c0 c1 c2 c3 m| ≤ r) →
        |∑ m, j m - law P T u v w c0 c1 c2 c3| ≤ r * Fintype.card M := by
  have h : ∑ m, j m - law P T u v w c0 c1 c2 c3 =
      ∑ m, (j m - line P T u v w c0 c1 c2 c3 m) := by
    rw [sum_sub_distrib, law, ← carried]
    rfl
  refine ⟨h, fun r hr => ?_⟩
  rw [h]
  calc |∑ m, (j m - line P T u v w c0 c1 c2 c3 m)|
      ≤ ∑ m, |j m - line P T u v w c0 c1 c2 c3 m| := abs_sum_le_sum_abs _ _
    _ ≤ ∑ _m : M, r := sum_le_sum fun m _ => hr m
    _ = r * Fintype.card M := by rw [sum_const, card_univ, nsmul_eq_mul, mul_comm]

end Carried

end CIRISHolon.JointArms
