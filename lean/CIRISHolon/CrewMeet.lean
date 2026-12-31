/-
# The meeting at every number of walkers

`GANTT.md`'s task A9b asks for the encounter from one relational rule at every occupancy: the pair generator with its
charge dependence, the lone-walker and off-site restrictions, and the term at occupancy three and above. ENCOUNTER-1
(`conformance/unify/A9B_ENCOUNTER1_STAKE.md`) read the rule at two walkers, and `LinkCrew.lean` holds what a rule has
to do at any number of walkers, with the rule itself left free. This file writes one rule on the crew's own states for
every number of walkers and proves what it is.

The rule, at a placement `X` of the walkers with their words `w`: on the line `C` each walker's spin has two values,
`+1` and `-1`. Every choice of a value for each walker is turned by the angle

    (1/2) Σ_{j ≠ k, X j = X k} g (w j) (w k) s_j s_k,

`g` the strength of a pair's two words; then every walker is read by its own reader bit at its word's angle `ϑ`
(`crewRuleOn`).

## PROVED

1. THE RESTRICTIONS. Where no two walkers share a site the meeting is the identity (`crewMeet_apart`) and the rule is
   every walker's own read (`crewRule_apart`). A walker alone is read and nothing else (`crewRule_lone`).
2. THE GENERATOR IS THE RECORD'S PAIR SUM. As a matrix the generator is half of `Paid5.encounter` of the pair
   generator, the pair's strength times the line on its two walkers' spins (`generator_pairs`), so it is
   `Paid5.Relational` (`generator_relational`). On at least as many sites as walkers, a relational generator that
   agrees with it at every placement with at most two on a site is this one at every placement
   (`generator_fixed_by_pairs`, by `Paid5.relational_unique`).
3. THE MEETING IS THE PAIRS' MEETINGS, IN ANY ORDER. Pair meetings commute (`pairM_comm`); a list of them is one sum
   over the choices (`pairs_prod`, `crewMeet_census`); one pair on a site inside any crew is that pair's meeting at
   the mean of its two strengths (`crewMeet_one_pair`); three on a site are the three pairs' meetings
   (`crewMeet_three`); strengths add (`crewMeet_add`).
4. THE ORDER OF THE MEETING AND THE READS IS NO CHOICE: the reads commute with the meeting (`crewRule_order`).
5. AT TWO WALKERS THE RULE IS ENCOUNTER-1's. On colour's axis with one read angle and one strength it is
   `LinkCrew.pairRule` (`crewRule_two`), so the walk of two of the record's walkers under it is
   `LinkMeet.torusEncounter`, on the torus of every side, in every field on its links and for every two tables of
   whole-number charges (`crew_two_is_encounter`).
6. ALIKE, THE TRANSFORMATION AND GAUSS, AT EVERY NUMBER. The rule commutes with every exchange of the walkers
   (`crewRule_alike`), so a state of its kind stays of its kind (`crew_kind_kept`); the walk under it passes the
   transformation (`crew_gauge`) and commutes with the Gauss constraint (`crew_commutes`).
7. THE LINE REVERSED. The meeting is the same (`crewMeet_neg`), and the whole rule is the same rule with the sign of
   every reader bit turned (`crewRule_neg`), at every number of walkers, every strength and every read angle. The
   set's reading on one site, `exp(-i κ A_1 ... A_n)` (`crewSetOn`, `crewSet_form`), takes the line's direction at an
   odd number (`crewSet_neg_odd`) and is the same at an even number (`crewSet_neg_even`).

## WHAT THIS DOES NOT GIVE

* The strength `g` of a pair's two words and the read angle `ϑ` of a word. Both are tables here and every statement
  holds for every table. The pair generator's charge dependence is A9b's and A10's.
* That the walk's rule is relational. 2 fixes the rule among relational rules, and
  `Paid5.low_occupancy_does_not_fix` shows the hypothesis is needed. Which reading at three is the walk's is QC, the
  research lead's.
* A ground at four from the line's reverse: by 7 it tells the set's reading from the pairs' at three and at every odd
  number, and at no even number.
* The exchange term of the record's full pair contact (`ContactDensity.eightContact`). The meeting here is the axis
  term, MEET-READ.
* The outputs of a beat at three walkers. Those are a run's (A9b-2).

## RELATIONAL

The thing is the crew: every walker with its spin and its reader bit, at its place, with its word. A walker meets
only walkers at its own site, two at a time, and is read only by its own bit. The line's reverse is taken up by the
reader bits and by nothing else.

## CREDIT

The read and the meeting at two walkers: ENCOUNTER-1 (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`), on HAND-9's read.
The crew, its exchange, the kind and what a rule has to do: `LinkCrew.lean`. The pair sum, `Relational` and its
uniqueness: `Paid5.lean`. The pairs' meeting on one site is an Ising coupling of the spins there along one line, and
its form as a sum over the line's choices is that coupling's diagonal form.
-/
import Mathlib
import CIRISHolon.LinkCrew
import CIRISHolon.EncounterCurrent
import CIRISHolon.AxisSign
import CIRISHolon.Paid5

namespace CIRISHolon.CrewMeet

open Matrix Complex
open CIRISHolon.StraightLine CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew

/-! ## 1. One matrix on each walker's own state, all at once -/

/-- One matrix on each walker's own state, all at once: an entry is the product of the walkers' entries. -/
def tens {κ σ : Type} [Fintype κ] (M : κ → Matrix σ σ ℂ) : Matrix (κ → σ) (κ → σ) ℂ :=
  fun s t => ∏ k, M k (s k) (t k)

theorem tens_apply {κ σ : Type} [Fintype κ] (M : κ → Matrix σ σ ℂ) (s t : κ → σ) :
    tens M s t = ∏ k, M k (s k) (t k) := rfl

theorem tens_mul {κ σ : Type} [Fintype κ] [DecidableEq κ] [Fintype σ] (M N : κ → Matrix σ σ ℂ) :
    tens M * tens N = tens fun k => M k * N k := by
  ext s u
  simp only [Matrix.mul_apply, tens_apply]
  rw [Fintype.prod_sum]
  exact Finset.sum_congr rfl fun t _ => Finset.prod_mul_distrib.symm

theorem tens_one {κ σ : Type} [Fintype κ] [DecidableEq σ] : tens (fun _ : κ => (1 : Matrix σ σ ℂ)) = 1 := by
  ext s t
  simp only [tens_apply, Matrix.one_apply]
  rw [Fintype.prod_boole]
  exact if_congr funext_iff.symm rfl rfl

theorem tens_eq_zero {κ σ : Type} [Fintype κ] (M : κ → Matrix σ σ ℂ) (k : κ) (h : M k = 0) : tens M = 0 := by
  ext s t
  exact Finset.prod_eq_zero (Finset.mem_univ k) (by rw [h]; rfl)

/-! ## 2. The line's two projectors on a walker's spin, and the sums over every choice of them -/

/-- The value a choice carries: `false` is `+1`, `true` is `-1`. -/
def sg (b : Bool) : ℝ := if b then -1 else 1

theorem sg_false : sg false = 1 := by simp [sg]
theorem sg_true : sg true = -1 := by simp [sg]
theorem sg_not (b : Bool) : sg (!b) = - sg b := by cases b <;> simp [sg]
theorem sg_sq (b : Bool) : sg b * sg b = 1 := by cases b <;> simp [sg]

/-- The projector on the line `C`'s value `sg b`, on a walker's spin. -/
noncomputable def half (C : Matrix (Fin 2) (Fin 2) ℂ) (b : Bool) : Matrix (Fin 2) (Fin 2) ℂ :=
  (1 / 2 : ℂ) • (1 + ((sg b : ℝ) : ℂ) • C)

theorem half_whole (C : Matrix (Fin 2) (Fin 2) ℂ) : half C false + half C true = 1 := by
  simp only [half, sg_false, sg_true, Complex.ofReal_one, Complex.ofReal_neg]
  module

theorem half_line (C : Matrix (Fin 2) (Fin 2) ℂ) :
    ((sg false : ℝ) : ℂ) • half C false + ((sg true : ℝ) : ℂ) • half C true = C := by
  simp only [half, sg_false, sg_true, Complex.ofReal_one, Complex.ofReal_neg]
  module

theorem half_sq (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (b : Bool) : half C b * half C b = half C b := by
  cases b
  · simp only [half, sg_false, Complex.ofReal_one, Matrix.smul_mul, Matrix.mul_smul, mul_add, add_mul, mul_one,
      one_mul, hC, smul_smul, smul_add]
    module
  · simp only [half, sg_true, Complex.ofReal_neg, Complex.ofReal_one, Matrix.smul_mul, Matrix.mul_smul, mul_add,
      add_mul, mul_one, one_mul, hC, smul_smul, smul_add]
    module

theorem half_off (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (b : Bool) : half C b * half C (!b) = 0 := by
  cases b
  · simp only [half, Bool.not_false, sg_false, sg_true, Complex.ofReal_neg, Complex.ofReal_one, Matrix.smul_mul,
      Matrix.mul_smul, mul_add, add_mul, mul_one, one_mul, hC, smul_smul, smul_add]
    module
  · simp only [half, Bool.not_true, sg_false, sg_true, Complex.ofReal_neg, Complex.ofReal_one, Matrix.smul_mul,
      Matrix.mul_smul, mul_add, add_mul, mul_one, one_mul, hC, smul_smul, smul_add]
    module

theorem half_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (b : Bool) : half (-C) b = half C (!b) := by
  simp only [half, sg_not, Complex.ofReal_neg, smul_neg, neg_smul]

/-- The same projector with the walker's reader bit left as it is. -/
noncomputable def projOn (C : Matrix (Fin 2) (Fin 2) ℂ) (b : Bool) : Matrix SR SR ℂ :=
  Matrix.blockDiagonal fun _ : Bool => half C b

/-- The line on a walker's spin, its reader bit left as it is. -/
def lineR (C : Matrix (Fin 2) (Fin 2) ℂ) : Matrix SR SR ℂ := Matrix.blockDiagonal fun _ : Bool => C

theorem projOn_whole (C : Matrix (Fin 2) (Fin 2) ℂ) : projOn C false + projOn C true = 1 := by
  unfold projOn
  rw [← Matrix.blockDiagonal_add]
  exact (congrArg Matrix.blockDiagonal (funext fun _ => half_whole C)).trans Matrix.blockDiagonal_one

theorem projOn_line (C : Matrix (Fin 2) (Fin 2) ℂ) :
    ((sg false : ℝ) : ℂ) • projOn C false + ((sg true : ℝ) : ℂ) • projOn C true = lineR C := by
  unfold projOn lineR
  rw [← Matrix.blockDiagonal_smul, ← Matrix.blockDiagonal_smul, ← Matrix.blockDiagonal_add]
  exact congrArg Matrix.blockDiagonal (funext fun _ => half_line C)

theorem projOn_sq (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (b : Bool) :
    projOn C b * projOn C b = projOn C b := by
  unfold projOn
  rw [← Matrix.blockDiagonal_mul]
  exact congrArg Matrix.blockDiagonal (funext fun _ => half_sq C hC b)

theorem projOn_off (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (b : Bool) :
    projOn C b * projOn C (!b) = 0 := by
  unfold projOn
  rw [← Matrix.blockDiagonal_mul]
  exact (congrArg Matrix.blockDiagonal (funext fun _ => half_off C hC b)).trans Matrix.blockDiagonal_zero

theorem projOn_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (b : Bool) : projOn (-C) b = projOn C (!b) := by
  unfold projOn
  exact congrArg Matrix.blockDiagonal (funext fun _ => half_neg C b)

section Spec

variable {κ : Type} [Fintype κ] [DecidableEq κ]

/-- A number for every choice of a value of the line for each walker, as a matrix on the walkers' spins and bits. -/
noncomputable def spec (C : Matrix (Fin 2) (Fin 2) ℂ) (f : (κ → Bool) → ℂ) : Matrix (κ → SR) (κ → SR) ℂ :=
  ∑ ε : κ → Bool, f ε • tens fun k => projOn C (ε k)

theorem spec_add (C : Matrix (Fin 2) (Fin 2) ℂ) (f g : (κ → Bool) → ℂ) :
    spec C (fun ε => f ε + g ε) = spec C f + spec C g := by
  simp only [spec, add_smul, Finset.sum_add_distrib]

theorem spec_sub (C : Matrix (Fin 2) (Fin 2) ℂ) (f g : (κ → Bool) → ℂ) :
    spec C (fun ε => f ε - g ε) = spec C f - spec C g := by
  simp only [spec, sub_smul, Finset.sum_sub_distrib]

theorem spec_smul (C : Matrix (Fin 2) (Fin 2) ℂ) (c : ℂ) (f : (κ → Bool) → ℂ) :
    spec C (fun ε => c * f ε) = c • spec C f := by
  simp only [spec, Finset.smul_sum, smul_smul]

theorem spec_zero (C : Matrix (Fin 2) (Fin 2) ℂ) : spec C (fun _ : κ → Bool => 0) = 0 := by
  simp only [spec, zero_smul, Finset.sum_const_zero]

theorem spec_sum {α : Type} (C : Matrix (Fin 2) (Fin 2) ℂ) (s : Finset α) (F : α → (κ → Bool) → ℂ) :
    spec C (fun ε => ∑ a ∈ s, F a ε) = ∑ a ∈ s, spec C (F a) := by
  simp only [spec, Finset.sum_smul]
  exact Finset.sum_comm

theorem spec_ite (C : Matrix (Fin 2) (Fin 2) ℂ) (p : Prop) [Decidable p] (f : (κ → Bool) → ℂ) :
    spec C (fun ε => if p then f ε else 0) = if p then spec C f else 0 := by
  by_cases h : p
  · simp only [h, ite_true]
  · simp only [h, ite_false, spec_zero]

/-- **A product of one weight for each walker**: the sum over every choice is one matrix on each walker's own state. -/
theorem spec_weights (C : Matrix (Fin 2) (Fin 2) ℂ) (w : κ → Bool → ℂ) :
    spec C (fun ε => ∏ k, w k (ε k)) = tens fun k => ∑ b, w k b • projOn C b := by
  ext s t
  simp only [spec, Matrix.sum_apply, Matrix.smul_apply, tens_apply, smul_eq_mul]
  rw [Fintype.prod_sum]
  exact Finset.sum_congr rfl fun ε _ => Finset.prod_mul_distrib.symm

/-- **The choices are whole**: with the number `1` for every choice the matrix is the identity. -/
theorem spec_one (C : Matrix (Fin 2) (Fin 2) ℂ) : spec C (fun _ : κ → Bool => 1) = 1 := by
  have h := spec_weights C (fun (_ : κ) (_ : Bool) => (1 : ℂ))
  simp only [Finset.prod_const_one, one_smul, Fintype.sum_bool] at h
  rw [h]
  have e : (fun _ : κ => projOn C true + projOn C false) = fun _ : κ => (1 : Matrix SR SR ℂ) :=
    funext fun _ => (add_comm _ _).trans (projOn_whole C)
  rw [e, tens_one]

/-- **The choices are apart**, for a line that squares to one: the product of two of the matrices is the matrix of
    the products. -/
theorem spec_mul (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (f g : (κ → Bool) → ℂ) :
    spec C f * spec C g = spec C fun ε => f ε * g ε := by
  have same : ∀ ε : κ → Bool, (tens fun k => projOn C (ε k)) * (tens fun k => projOn C (ε k))
      = tens fun k => projOn C (ε k) := by
    intro ε
    rw [tens_mul]
    exact congrArg tens (funext fun k => projOn_sq C hC (ε k))
  have apart : ∀ ε ε' : κ → Bool, ε' ≠ ε → (tens fun k => projOn C (ε k)) * (tens fun k => projOn C (ε' k)) = 0 := by
    intro ε ε' h
    rw [tens_mul]
    obtain ⟨k, hk⟩ := Function.ne_iff.mp h
    refine tens_eq_zero _ k ?_
    have e : ε' k = !ε k := by
      cases h1 : ε k <;> cases h2 : ε' k <;> simp_all
    show projOn C (ε k) * projOn C (ε' k) = 0
    rw [e]
    exact projOn_off C hC (ε k)
  unfold spec
  rw [Matrix.sum_mul]
  refine Finset.sum_congr rfl fun ε _ => ?_
  rw [Matrix.mul_sum, Finset.sum_eq_single ε]
  · rw [Matrix.smul_mul, Matrix.mul_smul, same, smul_smul]
  · intro ε' _ h
    rw [Matrix.smul_mul, Matrix.mul_smul, apart ε ε' h, smul_zero, smul_zero]
  · intro h
    exact absurd (Finset.mem_univ _) h

/-- **The line reversed**: every choice is turned over. -/
theorem spec_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (f : (κ → Bool) → ℂ) :
    spec (-C) f = spec C fun ε => f fun k => !ε k := by
  simp only [spec, projOn_neg]
  refine Fintype.sum_equiv (Equiv.piCongrRight fun _ : κ => Equiv.boolNot) _ _ fun ε => ?_
  have e : (fun k => !(Equiv.piCongrRight (fun _ : κ => Equiv.boolNot)) ε k) = ε := by
    funext k
    show (!(!ε k)) = ε k
    exact Bool.not_not _
  show f ε • _ = f (fun k => !(Equiv.piCongrRight (fun _ : κ => Equiv.boolNot)) ε k) • _
  rw [e]
  rfl

/-- So a number that is the same for a choice and for the choice turned over gives one matrix for the line and its
    reverse. -/
theorem spec_blind (C : Matrix (Fin 2) (Fin 2) ℂ) (f : (κ → Bool) → ℂ) (hf : ∀ ε, f (fun k => !ε k) = f ε) :
    spec (-C) f = spec C f := by
  rw [spec_neg]
  exact congrArg (spec C) (funext hf)

end Spec

/-! ## 3. The turn of an angle -/

/-- The number `cos x - i sin x`. -/
noncomputable def turn (x : ℝ) : ℂ := (Real.cos x : ℂ) - I * (Real.sin x : ℂ)

theorem turn_zero : turn 0 = 1 := by simp [turn]

theorem turn_add (x y : ℝ) : turn (x + y) = turn x * turn y := by
  simp only [turn, Real.cos_add, Real.sin_add, Complex.ofReal_sub, Complex.ofReal_add, Complex.ofReal_mul]
  linear_combination (-((Real.sin x : ℂ) * (Real.sin y : ℂ))) * Complex.I_sq

theorem turn_pm (κ₀ s : ℝ) (hs : s = 1 ∨ s = -1) :
    turn (κ₀ * s) = (Real.cos κ₀ : ℂ) - I * (Real.sin κ₀ : ℂ) * (s : ℂ) := by
  rcases hs with rfl | rfl
  · simp [turn]
  · simp [turn]

theorem sg_pm (b : Bool) : sg b = 1 ∨ sg b = -1 := by cases b <;> simp [sg]

theorem sg_mul_pm (b b' : Bool) : sg b * sg b' = 1 ∨ sg b * sg b' = -1 := by cases b <;> cases b' <;> simp [sg]

/-! ## 4. The meeting at every number of walkers -/

section Meet

variable {κ : Type} [Fintype κ] [DecidableEq κ] {τ : Type} [DecidableEq τ]

/-- The pairs that share a site, each counted once, with the pair's strength and the product of its two values. -/
noncomputable def e2 (g : κ → κ → ℝ) (X : κ → τ) (ε : κ → Bool) : ℝ :=
  (∑ j, ∑ k, if j ≠ k ∧ X j = X k then g j k * (sg (ε j) * sg (ε k)) else 0) / 2

/-- **THE MEETING AT EVERY NUMBER OF WALKERS**, on the line `C`, with the strength `g j k` for walkers `j` and `k`:
    where the walkers stand at `X`, each choice of a value of the line for every walker is turned by the sum, over the
    pairs that share a site, of the pair's strength times the product of its two values. -/
noncomputable def crewMeetOn (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ) (X : κ → τ) :
    Matrix (κ → SR) (κ → SR) ℂ :=
  spec C fun ε => turn (e2 g X ε)

omit [Fintype κ] in
theorem e2_apart_term (g : κ → κ → ℝ) (X : κ → τ) (hX : Function.Injective X) (ε : κ → Bool) (j k : κ) :
    (if j ≠ k ∧ X j = X k then g j k * (sg (ε j) * sg (ε k)) else 0) = 0 :=
  ite_eq_right_iff.mpr fun h => absurd (hX h.2) h.1

theorem e2_apart (g : κ → κ → ℝ) (X : κ → τ) (hX : Function.Injective X) (ε : κ → Bool) : e2 g X ε = 0 := by
  simp only [e2, e2_apart_term g X hX, Finset.sum_const_zero, zero_div]

/-- **THE OFF-SITE AND LONE RESTRICTIONS**: where no two walkers share a site the meeting does nothing, at every
    strength. A walker alone in the crew is such a case. -/
theorem crewMeet_apart (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ) (X : κ → τ) (hX : Function.Injective X) :
    crewMeetOn C g X = 1 := by
  unfold crewMeetOn
  simp only [e2_apart g X hX, turn_zero]
  exact spec_one C

theorem e2_zero (X : κ → τ) (ε : κ → Bool) : e2 (fun _ _ : κ => (0 : ℝ)) X ε = 0 := by
  simp only [e2, zero_mul, ite_self, Finset.sum_const_zero, zero_div]

theorem crewMeet_zero (C : Matrix (Fin 2) (Fin 2) ℂ) (X : κ → τ) : crewMeetOn C (fun _ _ : κ => (0 : ℝ)) X = 1 := by
  unfold crewMeetOn
  simp only [e2_zero, turn_zero]
  exact spec_one C

theorem e2_add (g g' : κ → κ → ℝ) (X : κ → τ) (ε : κ → Bool) :
    e2 (fun j k => g j k + g' j k) X ε = e2 g X ε + e2 g' X ε := by
  unfold e2
  rw [← add_div, ← Finset.sum_add_distrib]
  congr 1
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun k _ => ?_
  split_ifs
  · ring
  · ring

/-- The meetings at two tables of strengths, one after the other, are the meeting at their sum. -/
theorem crewMeet_add (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (g g' : κ → κ → ℝ) (X : κ → τ) :
    crewMeetOn C (fun j k => g j k + g' j k) X = crewMeetOn C g X * crewMeetOn C g' X := by
  unfold crewMeetOn
  rw [spec_mul C hC]
  exact congrArg (spec C) (funext fun ε => by rw [e2_add, turn_add])

theorem e2_not (g : κ → κ → ℝ) (X : κ → τ) (ε : κ → Bool) : e2 g X (fun k => !ε k) = e2 g X ε := by
  simp only [e2, sg_not, neg_mul_neg]

/-- **ON THE LINE REVERSED THE MEETING IS THE SAME, AT EVERY NUMBER OF WALKERS AND EVERY STRENGTH.** -/
theorem crewMeet_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ) (X : κ → τ) :
    crewMeetOn (-C) g X = crewMeetOn C g X :=
  spec_blind C _ fun ε => by rw [e2_not]

end Meet

/-! ## 5. The meeting's generator is the pairs' sum, and the meeting is the pairs' meetings one after another -/

section Pairs

variable {κ : Type} [Fintype κ] [DecidableEq κ] {τ : Type} [DecidableEq τ]

/-- The line on the spins of walkers `j` and `k`, every other walker left as it is. -/
def pairFam (C : Matrix (Fin 2) (Fin 2) ℂ) (j k : κ) : κ → Matrix SR SR ℂ :=
  fun i => if i = j ∨ i = k then lineR C else 1

/-- The product of two walkers' values, over every choice, is the line on those two walkers' spins. -/
theorem spec_pair (C : Matrix (Fin 2) (Fin 2) ℂ) {j k : κ} (hjk : j ≠ k) :
    spec C (fun ε => ((sg (ε j) * sg (ε k) : ℝ) : ℂ)) = tens (pairFam C j k) := by
  have h := spec_weights C (fun (i : κ) (b : Bool) => if i = j ∨ i = k then ((sg b : ℝ) : ℂ) else 1)
  have e1 : ∀ ε : κ → Bool,
      (∏ i, if i = j ∨ i = k then ((sg (ε i) : ℝ) : ℂ) else 1) = ((sg (ε j) * sg (ε k) : ℝ) : ℂ) := by
    intro ε
    have m : ∀ i, (if i = j ∨ i = k then ((sg (ε i) : ℝ) : ℂ) else 1)
        = if i ∈ ({j, k} : Finset κ) then ((sg (ε i) : ℝ) : ℂ) else 1 := by
      intro i
      simp only [Finset.mem_insert, Finset.mem_singleton]
    simp only [m]
    rw [Fintype.prod_ite_mem, Finset.prod_pair hjk, Complex.ofReal_mul]
  have e2' : (fun i : κ => ∑ b, (if i = j ∨ i = k then ((sg b : ℝ) : ℂ) else 1) • projOn C b) = pairFam C j k := by
    funext i
    by_cases hi : i = j ∨ i = k
    · simp only [hi, ite_true, Fintype.sum_bool, pairFam]
      rw [add_comm]
      exact projOn_line C
    · simp only [hi, ite_false, one_smul, Fintype.sum_bool, pairFam]
      rw [add_comm]
      exact projOn_whole C
  simp only [e1] at h
  rw [h, e2']

theorem e2_cast (g : κ → κ → ℝ) (X : κ → τ) (ε : κ → Bool) : ((e2 g X ε : ℝ) : ℂ)
    = (1 / 2 : ℂ) * ∑ j, ∑ k,
        if j ≠ k ∧ X j = X k then ((g j k : ℝ) : ℂ) * ((sg (ε j) * sg (ε k) : ℝ) : ℂ) else 0 := by
  simp only [e2, Complex.ofReal_div, Complex.ofReal_sum, apply_ite Complex.ofReal, Complex.ofReal_zero,
    Complex.ofReal_ofNat, Complex.ofReal_mul]
  ring

/-- **THE MEETING'S GENERATOR IS PAIR-ADDITIVE**: the number that the meeting turns each choice by is, as a matrix,
    half of `Paid5.encounter` of the pair generator, the pair's strength times the line on its two walkers' spins.
    `Paid5.encounter` counts each pair twice, once in each order. So the generator is `Paid5.Relational`. -/
theorem generator_pairs (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ) (X : κ → τ) :
    spec C (fun ε => ((e2 g X ε : ℝ) : ℂ))
      = (1 / 2 : ℂ) • Paid5.encounter (fun j k => ((g j k : ℝ) : ℂ) • tens (pairFam C j k)) X := by
  simp only [e2_cast]
  rw [spec_smul, spec_sum]
  unfold Paid5.encounter
  congr 1
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [spec_sum]
  refine Finset.sum_congr rfl fun k _ => ?_
  rw [spec_ite]
  by_cases hc : j ≠ k ∧ X j = X k
  · have ht : (j ≠ k ∧ X j = X k) = True := eq_true hc
    simp only [ht, ite_true]
    rw [spec_smul, spec_pair C hc.1]
  · simp only [hc, ite_false]

/-- **THE GENERATOR IS RELATIONAL**, in the record's own sense: one pair generator's encounter. -/
theorem generator_relational (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ) :
    Paid5.Relational (fun X : κ → τ => spec C fun ε => ((e2 g X ε : ℝ) : ℂ)) :=
  ⟨fun j k => (1 / 2 : ℂ) • (((g j k : ℝ) : ℂ) • tens (pairFam C j k)), fun X => by
    rw [Paid5.encounter_smul]
    exact generator_pairs C g X⟩

/-- **AMONG RELATIONAL RULES, WHAT TWO WALKERS DO FIXES THE RULE AT EVERY OCCUPANCY**: on at least as many sites as
    walkers, a relational generator that agrees with this one at every placement with at most two on a site is this
    one at every placement. -/
theorem generator_fixed_by_pairs [LinearOrder κ] (e : κ ↪ τ) (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ)
    (R : (κ → τ) → Matrix (κ → SR) (κ → SR) ℂ) (hR : Paid5.Relational R)
    (hlow : ∀ X, Paid5.MaxOcc X 2 → R X = spec C fun ε => ((e2 g X ε : ℝ) : ℂ)) :
    R = fun X => spec C fun ε => ((e2 g X ε : ℝ) : ℂ) :=
  Paid5.relational_unique e R _ hR (generator_relational C g) hlow

/-- One pair's meeting `exp(-i κ₀ C C)` on two walkers of the crew, written as ENCOUNTER-1 writes it. -/
noncomputable def pairM (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ) (j k : κ) : Matrix (κ → SR) (κ → SR) ℂ :=
  (Real.cos κ₀ : ℂ) • 1 - (I * (Real.sin κ₀ : ℂ)) • tens (pairFam C j k)

theorem pairM_spec (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ) {j k : κ} (hjk : j ≠ k) :
    pairM C κ₀ j k = spec C fun ε => turn (κ₀ * (sg (ε j) * sg (ε k))) := by
  have h : ∀ ε : κ → Bool, turn (κ₀ * (sg (ε j) * sg (ε k)))
      = (Real.cos κ₀ : ℂ) * 1 - (I * (Real.sin κ₀ : ℂ)) * ((sg (ε j) * sg (ε k) : ℝ) : ℂ) := by
    intro ε
    rw [turn_pm κ₀ _ (sg_mul_pm _ _), mul_one]
  simp only [h]
  rw [spec_sub, spec_smul, spec_smul, spec_one, spec_pair C hjk]
  rfl

/-- **THE ORDER IN WHICH PAIRS MEET IS NO CHOICE**: two pairs' meetings commute, at any two strengths. -/
theorem pairM_comm (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (κ₀ κ₁ : ℝ) {j k j' k' : κ} (h : j ≠ k)
    (h' : j' ≠ k') : pairM C κ₀ j k * pairM C κ₁ j' k' = pairM C κ₁ j' k' * pairM C κ₀ j k := by
  rw [pairM_spec C κ₀ h, pairM_spec C κ₁ h', spec_mul C hC, spec_mul C hC]
  exact congrArg (spec C) (funext fun ε => mul_comm _ _)

/-- Any list of pairs, each at its own strength, meeting one after another: the choices are turned by the sum over
    the list. -/
theorem pairs_prod (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (h : κ × κ → ℝ) :
    ∀ l : List (κ × κ), (∀ p ∈ l, p.1 ≠ p.2) →
      (l.map fun p => pairM C (h p) p.1 p.2).prod
        = spec C fun ε => turn ((l.map fun p => h p * (sg (ε p.1) * sg (ε p.2))).sum)
  | [], _ => by
      simp only [List.map_nil, List.prod_nil, List.sum_nil, turn_zero]
      exact (spec_one C).symm
  | p :: l, hl => by
      rw [List.map_cons, List.prod_cons, pairs_prod C hC h l (fun q hq => hl q (List.mem_cons_of_mem _ hq)),
        pairM_spec C (h p) (hl p List.mem_cons_self), spec_mul C hC]
      exact congrArg (spec C) (funext fun ε => by rw [List.map_cons, List.sum_cons, turn_add])

/-- **THE MEETING IS THE PAIRS' MEETINGS, ONE AFTER ANOTHER**, for any list of pairs and strengths whose sum is the
    count `e2`: a list that holds each pair sharing a site once, at the pair's strength, is such a list. -/
theorem crewMeet_census (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (g : κ → κ → ℝ) (X : κ → τ)
    (h : κ × κ → ℝ) (l : List (κ × κ)) (hl : ∀ p ∈ l, p.1 ≠ p.2)
    (hsum : ∀ ε : κ → Bool, (l.map fun p => h p * (sg (ε p.1) * sg (ε p.2))).sum = e2 g X ε) :
    crewMeetOn C g X = (l.map fun p => pairM C (h p) p.1 p.2).prod := by
  rw [pairs_prod C hC h l hl]
  unfold crewMeetOn
  exact congrArg (spec C) (funext fun ε => by rw [hsum])

end Pairs

/-! ## 6. One pair on a site, three on a site, and the set's reading -/

section Cases

variable {κ : Type} [Fintype κ] [DecidableEq κ] {τ : Type} [DecidableEq τ]

/-- **WHERE ONE PAIR SHARES A SITE THE MEETING IS THAT PAIR'S**, whoever else is in the crew and wherever they stand
    apart: the meeting of two among any number, at the mean of the pair's two strengths. -/
theorem crewMeet_one_pair (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ) (X : κ → τ) {j k : κ} (hjk : j ≠ k)
    (h : ∀ a b, a ≠ b → (X a = X b ↔ (a = j ∧ b = k) ∨ (a = k ∧ b = j))) :
    crewMeetOn C g X = pairM C ((g j k + g k j) / 2) j k := by
  rw [pairM_spec C _ hjk]
  unfold crewMeetOn
  refine congrArg (spec C) (funext fun ε => ?_)
  have cond : ∀ a b, (a ≠ b ∧ X a = X b) ↔ (a, b) ∈ ({(j, k), (k, j)} : Finset (κ × κ)) := by
    intro a b
    simp only [Finset.mem_insert, Finset.mem_singleton, Prod.mk.injEq]
    constructor
    · rintro ⟨hab, hX⟩
      exact (h a b hab).mp hX
    · intro hm
      have hab : a ≠ b := by
        rcases hm with ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩
        · exact hjk
        · exact hjk.symm
      exact ⟨hab, (h a b hab).mpr hm⟩
  have hne : ((j, k) : κ × κ) ≠ (k, j) := fun e => hjk (congrArg Prod.fst e)
  have key : e2 g X ε = (g j k + g k j) / 2 * (sg (ε j) * sg (ε k)) := by
    unfold e2
    simp only [cond]
    rw [← Fintype.sum_prod_type' (f := fun a b => if (a, b) ∈ ({(j, k), (k, j)} : Finset (κ × κ))
      then g a b * (sg (ε a) * sg (ε b)) else 0)]
    simp only [Prod.mk.eta]
    rw [Fintype.sum_ite_mem, Finset.sum_pair hne]
    ring
  rw [key]

omit [Fintype κ] [DecidableEq κ] in
theorem e2_three (g : Fin 3 → Fin 3 → ℝ) (X : Fin 3 → τ) (hX : ∀ j k, X j = X k) (ε : Fin 3 → Bool) :
    e2 g X ε = (g 0 1 + g 1 0) / 2 * (sg (ε 0) * sg (ε 1)) + (g 0 2 + g 2 0) / 2 * (sg (ε 0) * sg (ε 2))
      + (g 1 2 + g 2 1) / 2 * (sg (ε 1) * sg (ε 2)) := by
  have t : ∀ j k, (X j = X k) = True := fun j k => eq_true (hX j k)
  simp only [e2, t, and_true, Fin.sum_univ_three, ne_eq, Fin.reduceEq, not_true_eq_false, not_false_eq_true,
    ite_true, ite_false]
  ring

omit [Fintype κ] [DecidableEq κ] in
/-- **THREE ON A SITE: THE PAIRS' READING.** The meeting is the three pairs' meetings, one after another, each at the
    mean of its two strengths. -/
theorem crewMeet_three (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (g : Fin 3 → Fin 3 → ℝ) (X : Fin 3 → τ)
    (hX : ∀ j k, X j = X k) :
    crewMeetOn C g X = pairM C ((g 0 1 + g 1 0) / 2) 0 1 * pairM C ((g 0 2 + g 2 0) / 2) 0 2
      * pairM C ((g 1 2 + g 2 1) / 2) 1 2 := by
  rw [pairM_spec C _ (by decide : (0 : Fin 3) ≠ 1), pairM_spec C _ (by decide : (0 : Fin 3) ≠ 2),
    pairM_spec C _ (by decide : (1 : Fin 3) ≠ 2), spec_mul C hC, spec_mul C hC]
  unfold crewMeetOn
  refine congrArg (spec C) (funext fun ε => ?_)
  rw [e2_three g X hX, ← turn_add, ← turn_add]

/-- **THE SET'S READING** at any number of walkers on one site, `exp(-i κ₀ C C ⋯ C)`: each choice is turned by `κ₀` times
    the product of all the walkers' values. -/
noncomputable def crewSetOn (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ) : Matrix (κ → SR) (κ → SR) ℂ :=
  spec C fun ε => turn (κ₀ * ∏ k, sg (ε k))

omit [DecidableEq κ] in
theorem prod_sg_pm (ε : κ → Bool) : (∏ k, sg (ε k)) = 1 ∨ (∏ k, sg (ε k)) = -1 := by
  refine Finset.prod_induction _ (fun x : ℝ => x = 1 ∨ x = -1) ?_ (Or.inl rfl) fun k _ => sg_pm (ε k)
  rintro a b (rfl | rfl) (rfl | rfl) <;> simp

/-- The set's reading as ENCOUNTER-1's stake writes it: the cosine, and the sine times the line on every spin. -/
theorem crewSet_form (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ) :
    crewSetOn (κ := κ) C κ₀ = (Real.cos κ₀ : ℂ) • 1 - (I * (Real.sin κ₀ : ℂ)) • tens fun _ : κ => lineR C := by
  have h : ∀ ε : κ → Bool, turn (κ₀ * ∏ k, sg (ε k))
      = (Real.cos κ₀ : ℂ) * 1 - (I * (Real.sin κ₀ : ℂ)) * ∏ k, ((sg (ε k) : ℝ) : ℂ) := by
    intro ε
    rw [turn_pm κ₀ _ (prod_sg_pm ε), mul_one, Complex.ofReal_prod]
  have w := spec_weights (κ := κ) C (fun (_ : κ) (b : Bool) => ((sg b : ℝ) : ℂ))
  have e : (fun _ : κ => ∑ b, ((sg b : ℝ) : ℂ) • projOn C b) = fun _ : κ => lineR C := by
    funext _
    rw [Fintype.sum_bool, add_comm]
    exact projOn_line C
  rw [e] at w
  unfold crewSetOn
  simp only [h]
  rw [spec_sub, spec_smul, spec_smul, spec_one, w]

omit [DecidableEq κ] in
theorem prod_sg_not (ε : κ → Bool) : (∏ k, sg (!ε k)) = (-1) ^ Fintype.card κ * ∏ k, sg (ε k) := by
  simp only [sg_not]
  rw [Finset.prod_neg, Finset.card_univ]

/-- **THE SET'S READING AT AN ODD NUMBER ON A SITE TAKES THE LINE'S DIRECTION**: on the line reversed it is the set's
    reading with its angle reversed. Three on a site is the first such case. -/
theorem crewSet_neg_odd (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ) (h : Odd (Fintype.card κ)) :
    crewSetOn (κ := κ) (-C) κ₀ = crewSetOn C (-κ₀) := by
  unfold crewSetOn
  rw [spec_neg]
  refine congrArg (spec C) (funext fun ε => ?_)
  rw [prod_sg_not, h.neg_one_pow, neg_one_mul, mul_neg, neg_mul]

/-- **AT AN EVEN NUMBER ON A SITE IT DOES NOT**: on the line reversed the set's reading is the same. Four on a site is
    such a case, so the line's reverse tells the set's reading from the pairs' at three and not at four. -/
theorem crewSet_neg_even (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ) (h : Even (Fintype.card κ)) :
    crewSetOn (κ := κ) (-C) κ₀ = crewSetOn C κ₀ := by
  unfold crewSetOn
  rw [spec_neg]
  refine congrArg (spec C) (funext fun ε => ?_)
  rw [prod_sg_not, h.neg_one_pow, one_mul]

end Cases

/-! ## 7. The reads, the rule, and the rule on the line reversed -/

/-- The line on a walker's spin with its reader bit turned over: `C ⊗ σ_x`. -/
def flipR (C : Matrix (Fin 2) (Fin 2) ℂ) : Matrix SR SR ℂ := fun p q => if q.2 = !p.2 then C p.1 q.1 else 0

/-- A walker's read on the line `C` by its own reader bit, `cos θ - i sin θ C ⊗ σ_x`: ENCOUNTER-1's read. -/
noncomputable def readR (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) : Matrix SR SR ℂ :=
  (Real.cos θ : ℂ) • 1 - (I * (Real.sin θ : ℂ)) • flipR C

/-- The sign of a walker's reader bit. -/
noncomputable def bitZ : Matrix SR SR ℂ := Matrix.diagonal fun p : SR => ((sg p.2 : ℝ) : ℂ)

theorem bitZ_sq : bitZ * bitZ = 1 := by
  unfold bitZ
  rw [Matrix.diagonal_mul_diagonal]
  have h : (fun p : SR => ((sg p.2 : ℝ) : ℂ) * ((sg p.2 : ℝ) : ℂ)) = fun _ => 1 := by
    funext p
    rw [← Complex.ofReal_mul, sg_sq, Complex.ofReal_one]
  rw [h, Matrix.diagonal_one]

theorem bitZ_flipR (C : Matrix (Fin 2) (Fin 2) ℂ) : bitZ * flipR C * bitZ = - flipR C := by
  ext p q
  unfold bitZ
  rw [Matrix.mul_diagonal, Matrix.diagonal_mul, Matrix.neg_apply]
  by_cases h : q.2 = !p.2
  · have e : ((sg q.2 : ℝ) : ℂ) = - ((sg p.2 : ℝ) : ℂ) := by rw [h, sg_not, Complex.ofReal_neg]
    have s : ((sg p.2 : ℝ) : ℂ) * ((sg p.2 : ℝ) : ℂ) = 1 := by rw [← Complex.ofReal_mul, sg_sq, Complex.ofReal_one]
    rw [show flipR C p q = C p.1 q.1 from ite_eq_left h, e]
    linear_combination (-(C p.1 q.1)) * s
  · rw [show flipR C p q = 0 from ite_eq_right h, mul_zero, zero_mul, neg_zero]

theorem bitZ_block (M : Bool → Matrix (Fin 2) (Fin 2) ℂ) :
    bitZ * Matrix.blockDiagonal M = Matrix.blockDiagonal M * bitZ := by
  ext p q
  unfold bitZ
  rw [Matrix.diagonal_mul, Matrix.mul_diagonal]
  obtain ⟨i, b⟩ := p
  obtain ⟨j, b'⟩ := q
  rw [Matrix.blockDiagonal_apply]
  by_cases h : b = b'
  · subst h
    exact mul_comm _ _
  · rw [ite_eq_right h, mul_zero, zero_mul]

theorem flipR_neg (C : Matrix (Fin 2) (Fin 2) ℂ) : flipR (-C) = - flipR C := by
  ext p q
  rw [Matrix.neg_apply]
  by_cases h : q.2 = !p.2
  · rw [show flipR (-C) p q = (-C) p.1 q.1 from ite_eq_left h, show flipR C p q = C p.1 q.1 from ite_eq_left h]
    rfl
  · rw [show flipR (-C) p q = 0 from ite_eq_right h, show flipR C p q = 0 from ite_eq_right h, neg_zero]

/-- **A walker's read on the line reversed is its read with the sign of its reader bit turned.** -/
theorem readR_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) : readR (-C) θ = bitZ * readR C θ * bitZ := by
  simp only [readR, flipR_neg, Matrix.mul_sub, Matrix.sub_mul, Matrix.mul_smul, Matrix.smul_mul, Matrix.mul_one,
    bitZ_sq, bitZ_flipR]

theorem flipR_mul_block (C H : Matrix (Fin 2) (Fin 2) ℂ) :
    flipR C * Matrix.blockDiagonal (fun _ : Bool => H) = flipR (C * H) := by
  ext p q
  obtain ⟨i, b⟩ := p
  obtain ⟨j, b'⟩ := q
  cases b <;> cases b' <;>
    simp [flipR, Matrix.mul_apply, Matrix.blockDiagonal_apply, Fintype.sum_prod_type]

theorem block_mul_flipR (C H : Matrix (Fin 2) (Fin 2) ℂ) :
    Matrix.blockDiagonal (fun _ : Bool => H) * flipR C = flipR (H * C) := by
  ext p q
  obtain ⟨i, b⟩ := p
  obtain ⟨j, b'⟩ := q
  cases b <;> cases b' <;>
    simp [flipR, Matrix.mul_apply, Matrix.blockDiagonal_apply, Fintype.sum_prod_type]

theorem half_comm (C : Matrix (Fin 2) (Fin 2) ℂ) (b : Bool) : C * half C b = half C b * C := by
  simp only [half, Matrix.mul_smul, Matrix.smul_mul, mul_add, add_mul, mul_one, one_mul]

theorem flipR_projOn (C : Matrix (Fin 2) (Fin 2) ℂ) (b : Bool) : flipR C * projOn C b = projOn C b * flipR C := by
  unfold projOn
  rw [flipR_mul_block, block_mul_flipR, half_comm]

/-- A walker's read commutes with the line's projectors on its spin. -/
theorem readR_projOn (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) (b : Bool) :
    readR C θ * projOn C b = projOn C b * readR C θ := by
  simp only [readR, Matrix.sub_mul, Matrix.mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul,
    Matrix.mul_one, flipR_projOn]

section Rule

variable {κ : Type} [Fintype κ] [DecidableEq κ] {τ : Type} [DecidableEq τ] {ι : Type}

/-- **THE RULE AT EVERY NUMBER OF WALKERS**, for walkers at the places `X` carrying the words `w`: the meeting, at the
    strength `g` of each pair's two words, then every walker's read by its own reader bit, at the angle `ϑ` of its
    word. -/
noncomputable def crewRuleOn (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (X : κ → τ) (w : κ → ι) :
    Matrix (κ → SR) (κ → SR) ℂ :=
  tens (fun k => readR C (ϑ (w k))) * crewMeetOn C (fun j k => g (w j) (w k)) X

theorem tens_bitZ_spec (C : Matrix (Fin 2) (Fin 2) ℂ) (f : (κ → Bool) → ℂ) :
    tens (fun _ : κ => bitZ) * spec C f = spec C f * tens (fun _ : κ => bitZ) := by
  unfold spec
  rw [Matrix.mul_sum, Matrix.sum_mul]
  refine Finset.sum_congr rfl fun ε _ => ?_
  rw [Matrix.mul_smul, Matrix.smul_mul, tens_mul, tens_mul]
  exact congrArg (fun M => f ε • tens M) (funext fun k => bitZ_block fun _ => half C (ε k))

/-- **ON THE LINE REVERSED THE WHOLE RULE IS THE SAME RULE, WITH THE SIGN OF EVERY READER BIT TURNED**, at every number
    of walkers, every strength and every read angle. Nothing the walkers do tells the line from its reverse. -/
theorem crewRule_neg (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (X : κ → τ) (w : κ → ι) :
    crewRuleOn (-C) ϑ g X w
      = tens (fun _ : κ => bitZ) * crewRuleOn C ϑ g X w * tens (fun _ : κ => bitZ) := by
  unfold crewRuleOn
  rw [crewMeet_neg]
  have r : (fun k => readR (-C) (ϑ (w k))) = fun k => bitZ * readR C (ϑ (w k)) * bitZ :=
    funext fun k => readR_neg C _
  have t : tens (fun k => bitZ * readR C (ϑ (w k)) * bitZ)
      = tens (fun _ : κ => bitZ) * tens (fun k => readR C (ϑ (w k))) * tens (fun _ : κ => bitZ) := by
    rw [tens_mul, tens_mul]
  have c : tens (fun _ : κ => bitZ) * crewMeetOn C (fun j k => g (w j) (w k)) X
      = crewMeetOn C (fun j k => g (w j) (w k)) X * tens (fun _ : κ => bitZ) := tens_bitZ_spec C _
  rw [r, t, Matrix.mul_assoc _ (tens fun _ : κ => bitZ), c]
  simp only [Matrix.mul_assoc]

theorem reads_spec (C : Matrix (Fin 2) (Fin 2) ℂ) (θs : κ → ℝ) (f : (κ → Bool) → ℂ) :
    tens (fun k => readR C (θs k)) * spec C f = spec C f * tens (fun k => readR C (θs k)) := by
  unfold spec
  rw [Matrix.mul_sum, Matrix.sum_mul]
  refine Finset.sum_congr rfl fun ε _ => ?_
  rw [Matrix.mul_smul, Matrix.smul_mul, tens_mul, tens_mul]
  exact congrArg (fun M => f ε • tens M) (funext fun k => readR_projOn C (θs k) (ε k))

/-- **THE ORDER OF THE MEETING AND THE READS IS NO CHOICE**, at every number of walkers: the reads then the meeting is
    the meeting then the reads. -/
theorem crewRule_order (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (X : κ → τ) (w : κ → ι) :
    crewRuleOn C ϑ g X w
      = crewMeetOn C (fun j k => g (w j) (w k)) X * tens (fun k => readR C (ϑ (w k))) :=
  reads_spec C (fun k => ϑ (w k)) _

/-- **WALKERS APART ARE EACH READ ALONE**: where no two share a site the rule is every walker's own read and nothing
    else. -/
theorem crewRule_apart (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (X : κ → τ) (w : κ → ι)
    (hX : Function.Injective X) : crewRuleOn C ϑ g X w = tens fun k => readR C (ϑ (w k)) := by
  unfold crewRuleOn
  rw [crewMeet_apart C _ X hX, Matrix.mul_one]

/-- **THE LONE RESTRICTION**: a walker alone is read by its own reader bit, and nothing else. -/
theorem crewRule_lone [Subsingleton κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (X : κ → τ)
    (w : κ → ι) : crewRuleOn C ϑ g X w = tens fun k => readR C (ϑ (w k)) :=
  crewRule_apart C ϑ g X w fun a b _ => Subsingleton.elim a b

end Rule

/-! ## 8. The same matrices as the record's own operators -/

section Own

variable {κ : Type} [Fintype κ] [DecidableEq κ]

/-- A matrix on one walker's own state and nothing on the rest is the crew's `own`. -/
theorem tens_single {σ : Type} [Fintype σ] [DecidableEq σ] (k : κ) (M : Matrix σ σ ℂ) (v : (κ → σ) → ℂ) :
    tens (Function.update (fun _ : κ => (1 : Matrix σ σ ℂ)) k M) *ᵥ v = own k M v := by
  funext s
  show ∑ t, tens (Function.update (fun _ : κ => (1 : Matrix σ σ ℂ)) k M) s t * v t
    = ∑ a, M (s k) a * v (Function.update s k a)
  have entry : ∀ t : κ → σ, tens (Function.update (fun _ : κ => (1 : Matrix σ σ ℂ)) k M) s t
      = if t = Function.update s k (t k) then M (s k) (t k) else 0 := by
    intro t
    rw [tens_apply, ← Finset.mul_prod_erase Finset.univ _ (Finset.mem_univ k), Function.update_self]
    by_cases h : ∀ i ∈ Finset.univ.erase k, s i = t i
    · have e : t = Function.update s k (t k) := by
        funext i
        by_cases hi : i = k
        · rw [hi, Function.update_self]
        · rw [Function.update_of_ne hi]
          exact (h i (Finset.mem_erase.mpr ⟨hi, Finset.mem_univ i⟩)).symm
      have one : ∏ i ∈ Finset.univ.erase k,
          (Function.update (fun _ : κ => (1 : Matrix σ σ ℂ)) k M) i (s i) (t i) = 1 :=
        Finset.prod_eq_one fun i hi => by
          rw [Function.update_of_ne (Finset.ne_of_mem_erase hi), Matrix.one_apply, ite_eq_left (h i hi)]
      rw [one, ite_eq_left e, mul_one]
    · have e : ¬ t = Function.update s k (t k) := by
        intro e
        apply h
        intro i hi
        rw [e, Function.update_of_ne (Finset.ne_of_mem_erase hi)]
      obtain ⟨i, hi, hne⟩ : ∃ i ∈ Finset.univ.erase k, s i ≠ t i := by
        by_contra hc
        exact h fun i hi => by_contra fun hne => hc ⟨i, hi, hne⟩
      have zero : ∏ i ∈ Finset.univ.erase k,
          (Function.update (fun _ : κ => (1 : Matrix σ σ ℂ)) k M) i (s i) (t i) = 0 :=
        Finset.prod_eq_zero hi (by
          rw [Function.update_of_ne (Finset.ne_of_mem_erase hi), Matrix.one_apply, ite_eq_right hne])
      rw [zero, ite_eq_right e, mul_zero]
  simp only [entry]
  have rhs : ∀ a : σ, M (s k) a * v (Function.update s k a)
      = ∑ t : κ → σ, if t = Function.update s k a then M (s k) a * v t else 0 := by
    intro a
    rw [Finset.sum_ite_eq' Finset.univ (Function.update s k a) (fun t => M (s k) a * v t),
      ite_eq_left (Finset.mem_univ _)]
  simp only [rhs]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun t _ => ?_
  by_cases h : t = Function.update s k (t k)
  · rw [ite_eq_left h, Finset.sum_eq_single (t k)]
    · rw [ite_eq_left h]
    · intro a _ ha
      refine ite_eq_right fun e => ha ?_
      rw [e, Function.update_self]
    · intro h'
      exact absurd (Finset.mem_univ _) h'
  · rw [ite_eq_right h, zero_mul]
    refine (Finset.sum_eq_zero fun a _ => ite_eq_right fun e => h ?_).symm
    rw [e, Function.update_self]

/-- **The pair generator is the record's**: the line on two walkers' spins is `LinkCrew.own` on the one and on the
    other. -/
theorem tens_pairFam (C : Matrix (Fin 2) (Fin 2) ℂ) {j k : κ} (hjk : j ≠ k) (v : (κ → SR) → ℂ) :
    tens (pairFam C j k) *ᵥ v = own j (lineR C) (own k (lineR C) v) := by
  have e : tens (pairFam C j k) = tens (Function.update (fun _ : κ => (1 : Matrix SR SR ℂ)) j (lineR C))
      * tens (Function.update (fun _ : κ => (1 : Matrix SR SR ℂ)) k (lineR C)) := by
    rw [tens_mul]
    refine congrArg tens (funext fun i => ?_)
    unfold pairFam
    by_cases hj : i = j
    · rw [hj, ite_eq_left (Or.inl rfl), Function.update_self, Function.update_of_ne hjk, mul_one]
    · by_cases hk : i = k
      · rw [hk, ite_eq_left (Or.inr rfl), Function.update_of_ne hjk.symm, Function.update_self, one_mul]
      · rw [ite_eq_right (not_or.mpr ⟨hj, hk⟩), Function.update_of_ne hj, Function.update_of_ne hk, mul_one]
  rw [e, ← Matrix.mulVec_mulVec, tens_single, tens_single]

end Own

/-! ## 9. Two walkers: the rule is ENCOUNTER-1's -/

theorem tens_two (M : Bool → Matrix SR SR ℂ) (v : (Bool → SR) → ℂ) :
    tens M *ᵥ v = own true (M true) (own false (M false) v) := by
  have e : tens M = tens (Function.update (fun _ : Bool => (1 : Matrix SR SR ℂ)) true (M true))
      * tens (Function.update (fun _ : Bool => (1 : Matrix SR SR ℂ)) false (M false)) := by
    rw [tens_mul]
    refine congrArg tens (funext fun i => ?_)
    cases i
    · rw [Function.update_of_ne (by decide : false ≠ true), Function.update_self, one_mul]
    · rw [Function.update_self, Function.update_of_ne (by decide : true ≠ false), mul_one]
  rw [e, ← Matrix.mulVec_mulVec, tens_single, tens_single]

theorem own_matrix_smul {κ σ : Type} [DecidableEq κ] [Fintype σ] (k : κ) (c : ℂ) (M : Matrix σ σ ℂ)
    (v : (κ → σ) → ℂ) : own k (c • M) v = c • own k M v := by
  funext s
  simp only [own, Matrix.smul_apply, smul_eq_mul, Pi.smul_apply, Finset.mul_sum, mul_assoc]

theorem own_matrix_sub {κ σ : Type} [DecidableEq κ] [Fintype σ] (k : κ) (M N : Matrix σ σ ℂ)
    (v : (κ → σ) → ℂ) : own k (M - N) v = own k M v - own k N v := by
  funext s
  simp only [own, Matrix.sub_apply, Pi.sub_apply, sub_mul, Finset.sum_sub_distrib]

theorem asPair_line_true (M : Matrix (Fin 2) (Fin 2) ℂ) (v : (Bool → SR) → ℂ) :
    asPair (own true (lineR M) v) = spin1 M (asPair v) := by
  funext p
  show ∑ t : Fin 2 × Bool, (Matrix.blockDiagonal fun _ : Bool => M) p.1 t
      * v (Function.update (fun b : Bool => if b then p.1 else p.2) true t)
    = ∑ t : Fin 2, M p.1.1 t * v fun b : Bool => if b then (t, p.1.2) else p.2
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun t _ => ?_
  rw [Finset.sum_eq_single p.1.2 (fun k _ hk => by
      rw [Matrix.blockDiagonal_apply, ite_eq_right (Ne.symm hk), zero_mul]) (fun h => absurd (Finset.mem_univ _) h),
    Matrix.blockDiagonal_apply, ite_eq_left rfl]
  congr 2
  funext c
  cases c <;> rfl

theorem asPair_line_false (M : Matrix (Fin 2) (Fin 2) ℂ) (v : (Bool → SR) → ℂ) :
    asPair (own false (lineR M) v) = spin2 M (asPair v) := by
  funext p
  show ∑ t : Fin 2 × Bool, (Matrix.blockDiagonal fun _ : Bool => M) p.2 t
      * v (Function.update (fun b : Bool => if b then p.1 else p.2) false t)
    = ∑ t : Fin 2, M p.2.1 t * v fun b : Bool => if b then p.1 else (t, p.2.2)
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun t _ => ?_
  rw [Finset.sum_eq_single p.2.2 (fun k _ hk => by
      rw [Matrix.blockDiagonal_apply, ite_eq_right (Ne.symm hk), zero_mul]) (fun h => absurd (Finset.mem_univ _) h),
    Matrix.blockDiagonal_apply, ite_eq_left rfl]
  congr 2
  funext c
  cases c <;> rfl

theorem asPair_flip_true (C : Matrix (Fin 2) (Fin 2) ℂ) (v : (Bool → SR) → ℂ) :
    asPair (own true (flipR C) v) = spin1 C (flip1 (asPair v)) := by
  funext p
  show ∑ t : Fin 2 × Bool, (if t.2 = !p.1.2 then C p.1.1 t.1 else 0)
      * v (Function.update (fun b : Bool => if b then p.1 else p.2) true t)
    = ∑ t : Fin 2, C p.1.1 t * v fun b : Bool => if b then (t, !p.1.2) else p.2
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun t _ => ?_
  rw [Finset.sum_eq_single (!p.1.2) (fun k _ hk => by rw [ite_eq_right hk, zero_mul])
    (fun h => absurd (Finset.mem_univ _) h), ite_eq_left rfl]
  congr 2
  funext c
  cases c <;> rfl

theorem asPair_flip_false (C : Matrix (Fin 2) (Fin 2) ℂ) (v : (Bool → SR) → ℂ) :
    asPair (own false (flipR C) v) = spin2 C (flip2 (asPair v)) := by
  funext p
  show ∑ t : Fin 2 × Bool, (if t.2 = !p.2.2 then C p.2.1 t.1 else 0)
      * v (Function.update (fun b : Bool => if b then p.1 else p.2) false t)
    = ∑ t : Fin 2, C p.2.1 t * v fun b : Bool => if b then p.1 else (t, !p.2.2)
  rw [Fintype.sum_prod_type]
  refine Finset.sum_congr rfl fun t _ => ?_
  rw [Finset.sum_eq_single (!p.2.2) (fun k _ hk => by rw [ite_eq_right hk, zero_mul])
    (fun h => absurd (Finset.mem_univ _) h), ite_eq_left rfl]
  congr 2
  funext c
  cases c <;> rfl

/-- The first walker's read is ENCOUNTER-1's, on any line. -/
theorem asPair_read_true (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) (v : (Bool → SR) → ℂ) :
    asPair (own true (readR C θ) v)
      = (Real.cos θ : ℂ) • asPair v - (I * (Real.sin θ : ℂ)) • spin1 C (flip1 (asPair v)) := by
  unfold readR
  rw [own_matrix_sub, own_matrix_smul, own_matrix_smul, own_one, ← asPair_flip_true]
  rfl

/-- And the second walker's. -/
theorem asPair_read_false (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) (v : (Bool → SR) → ℂ) :
    asPair (own false (readR C θ) v)
      = (Real.cos θ : ℂ) • asPair v - (I * (Real.sin θ : ℂ)) • spin2 C (flip2 (asPair v)) := by
  unfold readR
  rw [own_matrix_sub, own_matrix_smul, own_matrix_smul, own_one, ← asPair_flip_false]
  rfl

/-- The pair's meeting on two walkers is ENCOUNTER-1's, on any line. -/
theorem asPair_pairM (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ) (v : (Bool → SR) → ℂ) :
    asPair (pairM C κ₀ true false *ᵥ v)
      = (Real.cos κ₀ : ℂ) • asPair v - (I * (Real.sin κ₀ : ℂ)) • spin1 C (spin2 C (asPair v)) := by
  unfold pairM
  rw [Matrix.sub_mulVec, Matrix.smul_mulVec, Matrix.smul_mulVec, Matrix.one_mulVec,
    tens_pairFam C (by decide : true ≠ false), ← asPair_line_false, ← asPair_line_true]
  rfl

/-- **AT TWO WALKERS THE RULE IS ENCOUNTER-1's**: with one read angle and one strength, on colour's axis, the rule is
    `LinkCrew.pairRule`. So by `LinkCrew.record_pair` the walk of two of the record's walkers under it is
    `LinkMeet.torusEncounter`. -/
theorem crewRule_two {ι : Type} {n : ℕ} (θ κ₀ : ℝ) :
    (fun (X : Places Bool n) (w : Bool → ι) (v : (Bool → SR) → ℂ) =>
        crewRuleOn Encounter.colour (fun _ : ι => θ) (fun _ _ : ι => κ₀) X w *ᵥ v) = pairRule θ κ₀ := by
  funext X w v s
  have pt : ∀ u : (Bool → SR) → ℂ, u s = asPair u (s true, s false) := fun u =>
    congrArg u (funext fun b => by cases b <;> rfl)
  refine (pt _).trans ?_
  show _ = encounterAt (decide (X true = X false)) θ κ₀ (asPair v) (s true, s false)
  refine congrFun ?_ (s true, s false)
  unfold crewRuleOn
  rw [← Matrix.mulVec_mulVec, tens_two, asPair_read_true, asPair_read_false]
  by_cases hX : X true = X false
  · have m : crewMeetOn Encounter.colour (fun _ _ : Bool => κ₀) X = pairM Encounter.colour κ₀ true false := by
      rw [crewMeet_one_pair Encounter.colour (fun _ _ : Bool => κ₀) X (by decide : true ≠ false)
        (fun a b hab => by cases a <;> cases b <;> simp_all [eq_comm])]
      congr 1
      ring
    rw [m, asPair_pairM, decide_eq_true hX]
    rfl
  · have inj : Function.Injective X := by
      intro a b hab
      cases a <;> cases b
      · rfl
      · exact absurd hab.symm hX
      · exact absurd hab hX
      · rfl
    rw [crewMeet_apart Encounter.colour _ X inj, Matrix.one_mulVec, decide_eq_false hX]
    rfl

/-- **SO THE WALK OF TWO OF THE RECORD'S WALKERS UNDER THE RULE IS ENCOUNTER-1's**, on the torus of every side, in every
    field on its links and for every two tables of whole-number charges: it is `LinkMeet.torusEncounter`. -/
theorem crew_two_is_encounter {ι G : Type} [AddCommGroup G] {n : ℕ} (θ κ₀ : ℝ) (z : AddChar G ℂ)
    (q : Bool → ι → ℤ) (u : TLinks n G) (l : List SubStep)
    (Φ : TSite n → TSite n → (Bool → ι) → (Bool → SR) → ℂ) :
    (fun X w => asPair (crewWalk (wordCrew (recordSpins Bool) z q)
        (wordwise fun (X : Places Bool n) (w : Bool → ι) (v : (Bool → SR) → ℂ) =>
          crewRuleOn Encounter.colour (fun _ : ι => θ) (fun _ _ : ι => κ₀) X w *ᵥ v)
        [true, false] u l (fun X => Φ (X true) (X false)) X w))
      = fun X => torusEncounter θ κ₀ (WordCurrent.wordCharge walker1 (number1 z) fun w : Bool → ι => q true (w true))
          (WordCurrent.wordCharge walker2 (number2 z) fun w : Bool → ι => q false (w false)) u l
          (fun y₁ y₂ w => asPair (Φ y₁ y₂ w)) (X true) (X false) := by
  rw [crewRule_two θ κ₀]
  exact record_pair θ κ₀ z q u l Φ

/-! ## 10. The rule treats the walkers alike, passes the transformation and commutes with Gauss -/

section Alike

variable {κ : Type} [Fintype κ] [DecidableEq κ]

/-- A matrix with every walker's state moved by an exchange of the walkers. -/
def moved {σ : Type} (π : Equiv.Perm κ) (A : Matrix (κ → σ) (κ → σ) ℂ) : Matrix (κ → σ) (κ → σ) ℂ :=
  fun s t => A (s ∘ π) (t ∘ π)

theorem moved_mul {σ : Type} [Fintype σ] (π : Equiv.Perm κ) (A B : Matrix (κ → σ) (κ → σ) ℂ) :
    moved π (A * B) = moved π A * moved π B := by
  ext s t
  show ∑ r, A (s ∘ π) r * B r (t ∘ π) = ∑ r, A (s ∘ π) (r ∘ π) * B (r ∘ π) (t ∘ π)
  exact (Equiv.sum_comp (Equiv.arrowCongr π.symm (Equiv.refl σ)) fun r => A (s ∘ π) r * B r (t ∘ π)).symm

theorem moved_mulVec {σ : Type} [Fintype σ] (π : Equiv.Perm κ) (A : Matrix (κ → σ) (κ → σ) ℂ) (u : (κ → σ) → ℂ)
    (s : κ → σ) : (A *ᵥ u) (s ∘ π) = (moved π A *ᵥ fun r => u (r ∘ π)) s := by
  show ∑ r, A (s ∘ π) r * u r = ∑ r, A (s ∘ π) (r ∘ π) * u (r ∘ π)
  exact (Equiv.sum_comp (Equiv.arrowCongr π.symm (Equiv.refl σ)) fun r => A (s ∘ π) r * u r).symm

omit [DecidableEq κ] in
theorem moved_tens {σ : Type} (π : Equiv.Perm κ) (M : κ → Matrix σ σ ℂ) :
    moved π (tens M) = tens fun k => M (π.symm k) := by
  ext s t
  show ∏ k, M k (s (π k)) (t (π k)) = ∏ k, M (π.symm k) (s k) (t k)
  refine Fintype.prod_equiv π _ _ fun k => ?_
  rw [Equiv.symm_apply_apply]

theorem moved_spec (C : Matrix (Fin 2) (Fin 2) ℂ) (π : Equiv.Perm κ) (f : (κ → Bool) → ℂ) :
    moved π (spec C f) = spec C fun ε => f (ε ∘ π) := by
  ext s t
  show (∑ ε : κ → Bool, f ε • tens fun k => projOn C (ε k)) (s ∘ π) (t ∘ π)
    = (∑ ε : κ → Bool, f (ε ∘ π) • tens fun k => projOn C (ε k)) s t
  rw [Matrix.sum_apply, Matrix.sum_apply]
  refine Fintype.sum_equiv (Equiv.arrowCongr π (Equiv.refl Bool)) _ _ fun ε => ?_
  have e1 : (Equiv.arrowCongr π (Equiv.refl Bool)) ε ∘ π = ε := by
    funext k
    show ε (π.symm (π k)) = ε k
    rw [Equiv.symm_apply_apply]
  have e2 : (tens fun k => projOn C ((Equiv.arrowCongr π (Equiv.refl Bool)) ε k)) s t
      = (tens fun k => projOn C (ε k)) (s ∘ π) (t ∘ π) :=
    (congrFun (congrFun (moved_tens π fun k => projOn C (ε k)) s) t).symm
  show f ε * (tens fun k => projOn C (ε k)) (s ∘ π) (t ∘ π)
    = f ((Equiv.arrowCongr π (Equiv.refl Bool)) ε ∘ π)
      * (tens fun k => projOn C ((Equiv.arrowCongr π (Equiv.refl Bool)) ε k)) s t
  rw [e1, e2]

theorem e2_moved {τ : Type} [DecidableEq τ] (π : Equiv.Perm κ) (g : κ → κ → ℝ) (X : κ → τ) (ε : κ → Bool) :
    e2 (fun j k => g (π j) (π k)) (X ∘ π) (ε ∘ π) = e2 g X ε := by
  unfold e2
  congr 1
  refine Fintype.sum_equiv π _ _ fun j => ?_
  refine Fintype.sum_equiv π _ _ fun k => ?_
  simp only [Function.comp_apply, ne_eq, EmbeddingLike.apply_eq_iff_eq]

theorem moved_crewMeet {τ : Type} [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ) (π : Equiv.Perm κ)
    (g : κ → κ → ℝ) (X : κ → τ) :
    moved π (crewMeetOn C (fun j k => g (π j) (π k)) (X ∘ π)) = crewMeetOn C g X := by
  unfold crewMeetOn
  rw [moved_spec]
  exact congrArg (spec C) (funext fun ε => by rw [e2_moved])

/-- **The rule with the walkers exchanged is the rule**: at the places and words moved by an exchange, the rule is
    the same matrix with every walker's state moved by it. -/
theorem moved_crewRule {τ ι : Type} [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ) (π : Equiv.Perm κ)
    (ϑ : ι → ℝ) (g : ι → ι → ℝ) (X : κ → τ) (w : κ → ι) :
    moved π (crewRuleOn C ϑ g (X ∘ π) (w ∘ π)) = crewRuleOn C ϑ g X w := by
  unfold crewRuleOn
  rw [moved_mul, moved_tens]
  have m : moved π (crewMeetOn C (fun j k => g ((w ∘ π) j) ((w ∘ π) k)) (X ∘ π))
      = crewMeetOn C (fun j k => g (w j) (w k)) X := moved_crewMeet C π (fun j k => g (w j) (w k)) X
  rw [m]
  simp only [Function.comp_apply, Equiv.apply_symm_apply]

/-- **THE RULE TREATS THE WALKERS ALIKE, AT EVERY NUMBER OF THEM**: it commutes with every exchange of the record's
    walkers. -/
theorem crewRule_alike {ι : Type} {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (π : Equiv.Perm κ) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    exchange (recordAlike κ) π (crewRule (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) Ψ)
      = crewRule (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) (exchange (recordAlike κ) π Ψ) := by
  funext X w s
  show (crewRuleOn C ϑ g (X ∘ π) (w ∘ π) *ᵥ Ψ (X ∘ π) (w ∘ π)) (s ∘ π)
    = (crewRuleOn C ϑ g X w *ᵥ fun r => Ψ (X ∘ π) (w ∘ π) (r ∘ π)) s
  rw [moved_mulVec, moved_crewRule]

/-- **A STATE OF ANY NUMBER OF THE RECORD'S WALKERS STAYS OF ITS KIND** under the rule, where one table of whole-number
    charges serves them all: on the torus of every side, in every field on its links, at every read angle and every
    strength of a pair's two words. -/
theorem crew_kind_kept {ι G : Type} [AddCommGroup G] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (ε : Equiv.Perm κ → ℂ) (u : TLinks n G) (l : List SubStep)
    (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) (hΨ : OfKind (recordAlike κ) ε Ψ) :
    OfKind (recordAlike κ) ε (crewWalk (wordCrew (recordSpins κ) z fun _ => q)
      (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) (everyone κ) u l Ψ) :=
  kind_kept (recordAlike κ) z q ε _ (crewRule_alike C ϑ g)
    (fun X c v => funext fun w => Matrix.mulVec_smul (crewRuleOn C ϑ g X w) c (v w)) u l Ψ hΨ

/-- **THE WALK UNDER THE RULE PASSES THE TRANSFORMATION**, for any number of the record's walkers, each with its own
    table of whole-number charges. -/
theorem crew_gauge {ι G : Type} [AddCommGroup G] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : κ → ι → ℤ) (ks : List κ) (gt : TSite n → G) (u : TLinks n G)
    (l : List SubStep) (Ψ : Places κ n → (κ → ι) → (κ → SR) → ℂ) :
    crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) ks (tgauge gt u) l
        (fun X w => z (∑ k, q k (w k) • gt (X k)) • Ψ X w)
      = fun X w => z (∑ k, q k (w k) • gt (X k))
          • crewWalk (wordCrew (recordSpins κ) z q) (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) ks u l Ψ X w :=
  record_gauge z q (fun X w => crewRuleOn C ϑ g X w) ks gt u l Ψ

/-- **AND IT COMMUTES WITH THE GAUSS CONSTRAINT.** -/
theorem crew_commutes {ι A : Type} [AddCommGroup A] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (q : κ → ι → A) (χ : (TSite n → A) → ℂ) (ks : List κ) (l : List SubStep)
    (Ψ : CAmp κ n A ι ((κ → SR) → ℂ)) :
    l.foldl (fun Φ s => crewFluxStep (recordSpins κ) q (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) ks s Φ)
        (crewMul q χ Ψ)
      = crewMul q χ (l.foldl (fun Φ s =>
          crewFluxStep (recordSpins κ) q (wordwise fun X w v => crewRuleOn C ϑ g X w *ᵥ v) ks s Φ) Ψ) :=
  record_commutes q (fun X w => crewRuleOn C ϑ g X w) χ ks l Ψ

end Alike

/-! ## 11. Planted false forms

Each is refused by Lean. -/

/- PLANTED FALSE (must fail): walkers on one site claimed to pass with no meeting, the hypothesis that no two share a
   site dropped, by `crewMeet_apart`'s own steps.
theorem crewMeet_apart_planted {κ τ : Type} [Fintype κ] [DecidableEq κ] [DecidableEq τ]
    (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ) (X : κ → τ) : crewMeetOn C g X = 1 := by
  unfold crewMeetOn
  simp only [e2_apart g X, turn_zero]
  exact spec_one C
-/

/- PLANTED FALSE (must fail): strengths claimed to add on every matrix, the line's square dropped, by
   `crewMeet_add`'s own steps.
theorem crewMeet_add_planted {κ τ : Type} [Fintype κ] [DecidableEq κ] [DecidableEq τ]
    (C : Matrix (Fin 2) (Fin 2) ℂ) (g g' : κ → κ → ℝ) (X : κ → τ) :
    crewMeetOn C (fun j k => g j k + g' j k) X = crewMeetOn C g X * crewMeetOn C g' X := by
  unfold crewMeetOn
  rw [spec_mul C]
  exact congrArg (spec C) (funext fun ε => by rw [e2_add, turn_add])
-/

/- PLANTED FALSE (must fail): the rule at every occupancy claimed fixed by what two walkers do, the hypothesis
   `Paid5.Relational` dropped.
theorem generator_fixed_planted {κ τ : Type} [Fintype κ] [DecidableEq κ] [DecidableEq τ] [LinearOrder κ]
    (e : κ ↪ τ) (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ) (R : (κ → τ) → Matrix (κ → SR) (κ → SR) ℂ)
    (hlow : ∀ X, Paid5.MaxOcc X 2 → R X = spec C fun ε => ((e2 g X ε : ℝ) : ℂ)) :
    R = fun X => spec C fun ε => ((e2 g X ε : ℝ) : ℂ) :=
  generator_fixed_by_pairs e C g R hlow
-/

/- PLANTED FALSE (must fail): three on a site claimed to be two pairs' meetings, the third pair dropped, by
   `crewMeet_three` itself.
theorem crewMeet_three_planted {τ : Type} [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1)
    (g : Fin 3 → Fin 3 → ℝ) (X : Fin 3 → τ) (hX : ∀ j k, X j = X k) :
    crewMeetOn C g X = pairM C ((g 0 1 + g 1 0) / 2) 0 1 * pairM C ((g 0 2 + g 2 0) / 2) 0 2 := by
  rw [crewMeet_three C hC g X hX]
-/

/- PLANTED FALSE (must fail): the set's reading at an odd number claimed the same on the line reversed, by
   `crewSet_neg_even`'s own steps.
theorem crewSet_neg_planted {κ : Type} [Fintype κ] [DecidableEq κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (κ₀ : ℝ)
    (h : Odd (Fintype.card κ)) : crewSetOn (κ := κ) (-C) κ₀ = crewSetOn C κ₀ := by
  unfold crewSetOn
  rw [spec_neg]
  refine congrArg (spec C) (funext fun ε => ?_)
  rw [prod_sg_not, h.neg_one_pow, one_mul]
-/

/- PLANTED FALSE (must fail): the whole rule claimed the same on the line reversed with no sign on the reader bits,
   by `crewRule_neg`'s first steps.
theorem crewRule_neg_planted {κ τ ι : Type} [Fintype κ] [DecidableEq κ] [DecidableEq τ]
    (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (X : κ → τ) (w : κ → ι) :
    crewRuleOn (-C) ϑ g X w = crewRuleOn C ϑ g X w := by
  unfold crewRuleOn
  rw [crewMeet_neg]
-/

/- PLANTED FALSE (must fail): the rule at two walkers claimed ENCOUNTER-1's at twice the strength, by `crewRule_two`
   itself.
theorem crewRule_two_planted {ι : Type} {n : ℕ} (θ κ₀ : ℝ) :
    (fun (X : Places Bool n) (w : Bool → ι) (v : (Bool → SR) → ℂ) =>
        crewRuleOn Encounter.colour (fun _ : ι => θ) (fun _ _ : ι => κ₀) X w *ᵥ v) = pairRule θ (2 * κ₀) := by
  rw [crewRule_two θ κ₀]
-/

end CIRISHolon.CrewMeet
