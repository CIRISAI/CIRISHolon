/-
# The many-walker program's tables are the rule of the meeting

`CrewMeet.lean` and `CrewReader.lean` give the walk of any number of walkers under the ruled meeting, and its form
with the readers in marks. A program that runs it holds the spins of all the walkers as one row of numbers and moves
it by tables: one table for each set of walkers that share a place. This file proves that such a program is the walk.

## PROVED

1. THE RULE IS ONE TABLE FOR EACH PLACE (`rule_by_places`). The table of a set of walkers is the rule of those walkers
   alone, all at one place, and it leaves the others' spins as they are (`table`). The rule at any places is the
   product of the tables of the walkers at each, in any order (`table_comm`), and a place with nobody costs nothing
   (`table_none`). There are never more places with somebody than walkers (`few_places`).
2. THE TABLE AS IT IS FORMED (`table_formed`). One choice of a sign for each walker of the set gives one number: each
   walker's read, turned by its mark and its sign, times each pair's meeting, each pair once. The table is the sum
   over the choices of that number times the entries of the two halves of the line.
3. A HOP IN A FIELD IS THE FREE HOP, THEN ONE TURN of the walker's own spin at its new place (`hop_then_turn`).
4. THE PROGRAM IS THE WALK IN MARKS (`program_is_walk`): at every number of walkers, on the torus of every side, in
   every field on its links, along every list of steps, for every table of angles, strengths and charges. On the
   record's line and beat it is `record_program`. Every step can have a law of its own, angles, strengths and marks
   (`program_each_law`): a table a frame, or marks a hop.
5. RUN BACK IT RETURNS THE START (`back_returns`): the same operations, last to first, with each table and each turn
   replaced by its mirror (`table_back`, `linkTurn_back`), each step by its own law (`back_each_law`).
6. PLACES TAKEN FROM ONE WALKER STAND FOR THE WHOLE BOX (`from_one_is_whole`). With no field on the links, a state at
   one total momentum needs no place of its own for that walker: where it hops, all the others move the other way, and
   each part is turned by the momentum's wave over the step (`hopFrom`).

## WHAT THIS DOES NOT GIVE

* Rounding. The numbers here are exact; a program's doubles are held to it by its own tests.
* 6 in a field on the links, which has places of its own.
* A strength. The reads' angles, the pairs' strengths and the charges are free tables here.

## RELATIONAL

The thing is the set of walkers that share a place. The program has no operation that knows a walker by itself: a read
is the table of a set of one, and a meeting the table of a set of more.

## CREDIT

The program's two operations and its store: `engine/kernel/SPEC_READER.md`. The rule: `CrewMeet.lean`. The readers in
marks: `CrewReader.lean`. The hop's turn by the links it crosses: `LinkCrew.lean`, after R. Peierls (1933) and K. G.
Wilson (1974). Two walkers' places taken as their distance and their common motion: the two-body reduction, on the
record in `ContactEndToEnd.lean`.
-/
import Mathlib
import CIRISHolon.CrewCurrent

namespace CIRISHolon.CrewTables

open Matrix Complex
open CIRISHolon.StraightLine (Axis SubStep beat)
open CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew CIRISHolon.CrewMeet
open CIRISHolon.CrewReader CIRISHolon.CrewRest

noncomputable section

/-! ## 1. One number for every choice of signs -/

/-- A read whose reader is in a mark, as one number on each half of the line. -/
theorem markRead_halves (C : Matrix (Fin 2) (Fin 2) ℂ) (θ : ℝ) (m : Bool) :
    markRead C θ m = ∑ e, turn (θ * (sg m * sg e)) • half C e := by
  have f : turn (θ * (sg m * sg false)) = (Real.cos θ : ℂ) - I * (Real.sin θ : ℂ) * ((sg m * sg false : ℝ) : ℂ) :=
    turn_pm θ _ (sg_mul_pm _ _)
  have t : turn (θ * (sg m * sg true)) = (Real.cos θ : ℂ) - I * (Real.sin θ : ℂ) * ((sg m * sg true : ℝ) : ℂ) :=
    turn_pm θ _ (sg_mul_pm _ _)
  have e : markRead C θ m = (Real.cos θ : ℂ) • (half C false + half C true)
      - (I * (Real.sin θ : ℂ) * ((sg m : ℝ) : ℂ))
        • (((sg false : ℝ) : ℂ) • half C false + ((sg true : ℝ) : ℂ) • half C true) := by
    rw [half_whole, half_line]
    rfl
  rw [Fintype.sum_bool, f, t, e]
  simp only [sg_false, sg_true]
  push_cast
  module

section Numbers

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι τ : Type} [DecidableEq τ]

/-- **The number of one choice of signs**: each walker's read, turned by its mark and its sign, and the meeting of the
pairs that share a place. -/
def num (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (X : κ → τ) (w : κ → ι) (ε : κ → Bool) : ℂ :=
  (∏ k, turn (ϑ (w k) * (sg (m k) * sg (ε k)))) * turn (e2 (fun j k => g (w j) (w k)) X ε)

/-- The reads of all the walkers, as one number for every choice of signs. -/
theorem reads_lineSum (C : Matrix (Fin 2) (Fin 2) ℂ) (θs : κ → ℝ) (m : κ → Bool) :
    (tens fun k => markRead C (θs k) (m k)) = lineSum C fun ε => ∏ k, turn (θs k * (sg (m k) * sg (ε k))) := by
  ext s t
  simp only [markRead_halves, lineSum, Matrix.sum_apply, Matrix.smul_apply, tens_apply, smul_eq_mul]
  rw [Fintype.prod_sum]
  exact Finset.sum_congr rfl fun ε _ => Finset.prod_mul_distrib

/-- **The rule is a sum over the choices of a sign for each walker**, each choice at one number. -/
theorem markRule_num (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (X : κ → τ) (w : κ → ι) : markRule C ϑ g m X w = lineSum C (num ϑ g m X w) := by
  show (tens fun k => markRead C (ϑ (w k)) (m k))
    * (lineSum C fun ε => turn (e2 (fun j k => g (w j) (w k)) X ε)) = _
  rw [reads_lineSum C (fun k => ϑ (w k)) m, lineSum_mul C hC]
  rfl

end Numbers

/-! ## 2. The table of a set of walkers -/

section Tables

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι τ : Type} [DecidableEq τ]

/-- **The rule of the walkers of a set alone**, all of them at one place. -/
def alone (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (w : κ → ι) (S : Finset κ) :
    Matrix ({k // k ∈ S} → Fin 2) ({k // k ∈ S} → Fin 2) ℂ :=
  markRule C ϑ g (fun k => m k.1) (fun _ => ()) (fun k => w k.1)

/-- **The table of a set of walkers**: on their spins the rule of those walkers alone, and the others' spins left as
they are. Lanes that differ outside the set hold nothing. -/
def table (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (w : κ → ι) (S : Finset κ) :
    Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  fun s t => if ∀ k : {k // ¬ k ∈ S}, s k.1 = t k.1
    then alone C ϑ g m w S (fun k => s k.1) (fun k => t k.1) else 0

/-- The number of one choice of signs of the walkers of a set, all at one place. -/
def setNum (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (w : κ → ι) (S : Finset κ) (ε : κ → Bool) : ℂ :=
  num ϑ g (fun k : {k // k ∈ S} => m k.1) (fun _ => ()) (fun k => w k.1) fun k => ε k.1

/-- A sum over every choice, in which one factor knows only the walkers of a set, is the sum over that set's choices
times, for every other walker, the sum over its own two. -/
theorem choices_split (S : Finset κ) (F : ({k // k ∈ S} → Bool) → ℂ) (h : κ → Bool → ℂ) :
    ∑ ε : κ → Bool, F (fun k => ε k.1) * ∏ k, h k (ε k)
      = (∑ e : {k // k ∈ S} → Bool, F e * ∏ k : {k // k ∈ S}, h k.1 (e k))
        * ∏ k : {k // ¬ k ∈ S}, ∑ b, h k.1 b := by
  rw [← Equiv.sum_comp (Equiv.piEquivPiSubtypeProd (fun k => k ∈ S) fun _ => Bool).symm, Fintype.sum_prod_type,
    Finset.sum_mul]
  refine Finset.sum_congr rfl fun e _ => ?_
  rw [Fintype.prod_sum, Finset.mul_sum]
  refine Finset.sum_congr rfl fun e' _ => ?_
  have on : ∀ k : {k // k ∈ S},
      (Equiv.piEquivPiSubtypeProd (fun k => k ∈ S) fun _ => Bool).symm (e, e') k.1 = e k := fun k => by
    simp [Equiv.piEquivPiSubtypeProd, k.2]
  have off : ∀ k : {k // ¬ k ∈ S},
      (Equiv.piEquivPiSubtypeProd (fun k => k ∈ S) fun _ => Bool).symm (e, e') k.1 = e' k := fun k => by
    simp [Equiv.piEquivPiSubtypeProd, k.2]
  rw [← Fintype.prod_subtype_mul_prod_subtype (fun k => k ∈ S), mul_assoc]
  simp only [on, off]
  congr!

/-- The two halves of the line on one walker's spin, together. -/
theorem halves_at (C : Matrix (Fin 2) (Fin 2) ℂ) (a b : Fin 2) :
    ∑ e : Bool, half C e a b = if a = b then 1 else 0 := by
  have h := congrFun (congrFun (half_whole C) a) b
  rw [Matrix.add_apply, Matrix.one_apply] at h
  rw [Fintype.sum_bool, add_comm]
  exact h

/-- **A table is a sum over the choices of a sign for each walker**, in which the walkers outside the set count for
nothing. -/
theorem table_num (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (w : κ → ι) (S : Finset κ) : table C ϑ g m w S = lineSum C (setNum ϑ g m w S) := by
  ext s t
  have r : lineSum C (setNum ϑ g m w S) s t
      = ∑ ε : κ → Bool, setNum ϑ g m w S ε * ∏ k, half C (ε k) (s k) (t k) := by
    simp only [lineSum, Matrix.sum_apply, Matrix.smul_apply, tens_apply, smul_eq_mul]
  have l : alone C ϑ g m w S (fun k => s k.1) (fun k => t k.1)
      = ∑ e : {k // k ∈ S} → Bool, num ϑ g (fun k : {k // k ∈ S} => m k.1) (fun _ => ()) (fun k => w k.1) e
          * ∏ k : {k // k ∈ S}, half C (e k) (s k.1) (t k.1) := by
    unfold alone
    rw [markRule_num C hC]
    simp only [lineSum, Matrix.sum_apply, Matrix.smul_apply, tens_apply, smul_eq_mul]
  have c := choices_split S (num ϑ g (fun k : {k // k ∈ S} => m k.1) (fun _ => ()) fun k => w k.1)
    fun k b => half C b (s k) (t k)
  have d : (∏ k : {k // ¬ k ∈ S}, ∑ b, half C b (s k.1) (t k.1))
      = if ∀ k : {k // ¬ k ∈ S}, s k.1 = t k.1 then 1 else 0 :=
    (Finset.prod_congr rfl fun k _ => halves_at C (s k.1) (t k.1)).trans Fintype.prod_boole
  rw [r]
  refine Eq.trans ?_ c.symm
  rw [← l, d]
  show (if _ then _ else _) = _
  by_cases h : ∀ k : {k // ¬ k ∈ S}, s k.1 = t k.1
  · rw [ite_eq_left h, ite_eq_left h, mul_one]
  · rw [ite_eq_right h, ite_eq_right h, mul_zero]

/-- The walkers at the place `p`. -/
def atPlace (X : κ → τ) (p : τ) : Finset κ := Finset.univ.filter fun k => X k = p

omit [DecidableEq κ] in
theorem turn_sum (T : Finset τ) (f : τ → ℝ) : ∏ p ∈ T, turn (f p) = turn (∑ p ∈ T, f p) := by
  induction T using Finset.induction_on with
  | empty => simp [turn_zero]
  | insert a T ha ih => rw [Finset.prod_insert ha, Finset.sum_insert ha, turn_add, ih]

omit [Fintype κ] in
/-- A set's number, its walkers counted inside the crew. -/
theorem setNum_is (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (w : κ → ι) (S : Finset κ) (ε : κ → Bool) :
    setNum ϑ g m w S ε = (∏ k ∈ S, turn (ϑ (w k) * (sg (m k) * sg (ε k))))
      * turn ((∑ j ∈ S, ∑ k ∈ S, if j ≠ k then g (w j) (w k) * (sg (ε j) * sg (ε k)) else 0) / 2) := by
  have r : (∏ k : {k // k ∈ S}, turn (ϑ (w k.1) * (sg (m k.1) * sg (ε k.1))))
      = ∏ k ∈ S, turn (ϑ (w k) * (sg (m k) * sg (ε k))) :=
    Finset.prod_coe_sort S fun k => turn (ϑ (w k) * (sg (m k) * sg (ε k)))
  have s : (∑ j : {k // k ∈ S}, ∑ k : {k // k ∈ S},
        if j ≠ k ∧ () = () then g (w j.1) (w k.1) * (sg (ε j.1) * sg (ε k.1)) else 0)
      = ∑ j ∈ S, ∑ k ∈ S, if j ≠ k then g (w j) (w k) * (sg (ε j) * sg (ε k)) else 0 := by
    rw [← Finset.sum_coe_sort S]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [← Finset.sum_coe_sort S]
    refine Finset.sum_congr rfl fun k _ => ?_
    refine if_congr ?_ rfl rfl
    rw [and_iff_left rfl]
    exact not_congr Subtype.ext_iff
  unfold setNum num e2
  rw [r, s]

/-- The pairs counted place by place are the pairs that share a place. -/
theorem pairs_by_places (f : κ → κ → ℝ) (X : κ → τ) (T : Finset τ) (cov : ∀ k, X k ∈ T) :
    (∑ p ∈ T, ∑ j ∈ atPlace X p, ∑ k ∈ atPlace X p, if j ≠ k then f j k else 0)
      = ∑ j, ∑ k, if j ≠ k ∧ X j = X k then f j k else 0 := by
  have one : ∀ p, (∑ j ∈ atPlace X p, ∑ k ∈ atPlace X p, if j ≠ k then f j k else 0)
      = ∑ j ∈ atPlace X p, ∑ k, if j ≠ k ∧ X j = X k then f j k else 0 := by
    intro p
    refine Finset.sum_congr rfl fun j hj => ?_
    have hjp : X j = p := (Finset.mem_filter.mp hj).2
    unfold atPlace
    rw [Finset.sum_filter]
    refine Finset.sum_congr rfl fun k _ => ?_
    by_cases hk : X k = p
    · by_cases hjk : j ≠ k
      · rw [ite_eq_left hk, ite_eq_left hjk, ite_eq_left ⟨hjk, hjp.trans hk.symm⟩]
      · rw [ite_eq_left hk, ite_eq_right hjk, ite_eq_right fun h => hjk h.1]
    · rw [ite_eq_right hk, ite_eq_right fun h => hk (h.2.symm.trans hjp)]
  rw [Finset.sum_congr rfl fun p _ => one p]
  exact Finset.sum_fiberwise_of_maps_to (fun k _ => cov k) fun j => ∑ k, if j ≠ k ∧ X j = X k then f j k else 0

/-- The places' numbers, one after another, are the crew's number. -/
theorem nums_by_places (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (X : κ → τ) (w : κ → ι) (ps : List τ)
    (hn : ps.Nodup) (hc : ∀ k, X k ∈ ps) (ε : κ → Bool) :
    (ps.map fun p => setNum ϑ g m w (atPlace X p) ε).prod = num ϑ g m X w ε := by
  have cov : ∀ k, X k ∈ ps.toFinset := fun k => List.mem_toFinset.mpr (hc k)
  rw [← List.prod_toFinset _ hn, Finset.prod_congr rfl fun p _ => setNum_is ϑ g m w (atPlace X p) ε,
    Finset.prod_mul_distrib, turn_sum, ← Finset.sum_div,
    pairs_by_places (fun j k => g (w j) (w k) * (sg (ε j) * sg (ε k))) X ps.toFinset cov]
  exact congrArg (· * _) (Finset.prod_fiberwise_of_maps_to (fun k _ => cov k) fun k =>
    turn (ϑ (w k) * (sg (m k) * sg (ε k))))

/-- Tables one after another multiply their numbers. -/
theorem tables_prod (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (w : κ → ι) : ∀ Ss : List (Finset κ),
    (Ss.map fun S => table C ϑ g m w S).prod = lineSum C fun ε => (Ss.map fun S => setNum ϑ g m w S ε).prod
  | [] => (lineSum_one C).symm
  | S :: Ss => by
    rw [List.map_cons, List.prod_cons, tables_prod C hC ϑ g m w Ss, table_num C hC, lineSum_mul C hC]
    rfl

/-- **THE RULE IS THE PRODUCT, OVER THE PLACES, OF THE TABLES**: of the rule of the walkers at each place, alone. At
every number of walkers, for any list of places that holds each walker's place once, in any order. -/
theorem rule_by_places (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (X : κ → τ) (w : κ → ι) (ps : List τ) (hn : ps.Nodup) (hc : ∀ k, X k ∈ ps) :
    markRule C ϑ g m X w = (ps.map fun p => table C ϑ g m w (atPlace X p)).prod := by
  have h := tables_prod C hC ϑ g m w (ps.map (atPlace X))
  rw [List.map_map] at h
  refine ((markRule_num C hC ϑ g m X w).trans ?_).trans h.symm
  congr 1
  funext ε
  rw [List.map_map]
  exact (nums_by_places ϑ g m X w ps hn hc ε).symm

/-- **The order of two tables is no choice.** -/
theorem table_comm (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (w : κ → ι) (S T : Finset κ) :
    table C ϑ g m w S * table C ϑ g m w T = table C ϑ g m w T * table C ϑ g m w S := by
  rw [table_num C hC, table_num C hC, lineSum_mul C hC, lineSum_mul C hC]
  exact congrArg (lineSum C) (funext fun ε => mul_comm _ _)

/-- **A table of nobody does nothing**: a place in the list at which no walker stands costs nothing. -/
theorem table_none (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (w : κ → ι) : table C ϑ g m w ∅ = 1 := by
  rw [table_num C hC]
  have h : setNum ϑ g m w (∅ : Finset κ) = fun _ => 1 := by
    funext ε
    rw [setNum_is]
    simp [turn_zero]
  rw [h]
  exact lineSum_one C

theorem num_star (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (X : κ → τ) (w : κ → ι) (ε : κ → Bool) :
    star (num ϑ g m X w ε) * num ϑ g m X w ε = 1 := by
  unfold num
  rw [star_mul', star_prod, mul_mul_mul_comm, ← Finset.prod_mul_distrib, turn_star, mul_one]
  exact Finset.prod_eq_one fun k _ => turn_star _

/-- **The table of the way back is the mirror of the table**: turned over its diagonal, with the sign of each
imaginary part changed, it undoes the table. -/
theorem table_back (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (w : κ → ι) (S : Finset κ) : (table C ϑ g m w S)ᴴ * table C ϑ g m w S = 1 := by
  rw [table_num C hC, lineSum_herm C hH, lineSum_mul C hC]
  have h : (fun ε => star (setNum ϑ g m w S ε) * setNum ϑ g m w S ε) = fun _ : κ → Bool => 1 :=
    funext fun ε => num_star ϑ g _ _ _ _
  rw [h]
  exact lineSum_one C

omit [Fintype κ] in
/-- Pairs counted once in an order: for a strength that is the same both ways round. -/
theorem pairs_ordered [LinearOrder κ] (f : κ → κ → ℝ) (hf : ∀ j k, f j k = f k j) (S : Finset κ) :
    turn ((∑ j ∈ S, ∑ k ∈ S, if j ≠ k then f j k else 0) / 2)
      = ∏ j ∈ S, ∏ k ∈ S, if j < k then turn (f j k) else 1 := by
  have two : (∑ j ∈ S, ∑ k ∈ S, if j ≠ k then f j k else 0)
      = (∑ j ∈ S, ∑ k ∈ S, if j < k then f j k else 0) + ∑ j ∈ S, ∑ k ∈ S, if j < k then f j k else 0 := by
    conv_rhs =>
      rhs
      rw [Finset.sum_comm]
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun k _ => ?_
    rcases lt_trichotomy j k with h | h | h
    · rw [ite_eq_left h.ne, ite_eq_left h, ite_eq_right (not_lt.mpr h.le), add_zero]
    · subst h
      simp
    · rw [ite_eq_left h.ne', ite_eq_right (not_lt.mpr h.le), ite_eq_left h, zero_add, hf]
  rw [two, add_self_div_two, ← turn_sum]
  refine Finset.prod_congr rfl fun j _ => ?_
  rw [← turn_sum]
  refine Finset.prod_congr rfl fun k _ => ?_
  by_cases h : j < k
  · rw [ite_eq_left h, ite_eq_left h]
  · rw [ite_eq_right h, ite_eq_right h, turn_zero]

/-- **THE TABLE AS THE PROGRAM FORMS IT**: for each choice of a sign for each walker of the set, each walker's read,
turned by its mark and its sign, times each pair's meeting, each pair once, times the entries of the two halves of the
line; the sum over the choices, and nothing where a lane outside the set differs. -/
theorem table_formed [LinearOrder κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (hg : ∀ i i', g i i' = g i' i) (m : κ → Bool) (w : κ → ι) (S : Finset κ) (s t : κ → Fin 2) :
    table C ϑ g m w S s t = if ∀ k : {k // ¬ k ∈ S}, s k.1 = t k.1 then
      ∑ e : {k // k ∈ S} → Bool,
        ((∏ k : {k // k ∈ S}, turn (ϑ (w k.1) * (sg (m k.1) * sg (e k))))
          * ∏ j : {k // k ∈ S}, ∏ k : {k // k ∈ S},
              if j.1 < k.1 then turn (g (w j.1) (w k.1) * (sg (e j) * sg (e k))) else 1)
          * ∏ k : {k // k ∈ S}, half C (e k) (s k.1) (t k.1) else 0 := by
  show (if _ then _ else _) = _
  refine if_congr Iff.rfl ?_ rfl
  unfold alone
  rw [markRule_num C hC]
  simp only [lineSum, Matrix.sum_apply, Matrix.smul_apply, tens_apply, smul_eq_mul]
  refine Finset.sum_congr rfl fun e _ => ?_
  congr 1
  unfold num e2
  congr 1
  have h := pairs_ordered (κ := {k // k ∈ S}) (fun j k => g (w j.1) (w k.1) * (sg (e j) * sg (e k)))
    (fun j k => by rw [hg, mul_comm (sg (e j))]) Finset.univ
  simp only [and_true]
  exact h

end Tables

/-! ## 3. A hop in a field -/

section Program

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [AddCommGroup G] {n : ℕ}

/-- **A hop with no field in it**: one walker's two parts, one moved `m` places one way and one the other. -/
def freeHop (a : Axis) (m : ℕ) (k : κ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    Places κ n → (κ → ι) → (κ → Fin 2) → ℂ :=
  fun X w => own k (Encounter.spinProj a true) (Φ (Function.update X k (tmove a (-(m : ℤ)) (X k))) w)
    + own k (Encounter.spinProj a false) (Φ (Function.update X k (tmove a (m : ℤ) (X k))) w)

/-- **The turn of a walker's spin at its new place**: each part by the walker's charge times the links it came by. -/
def linkTurn (z : AddChar G ℂ) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ) (X : Places κ n)
    (w : κ → ι) : Matrix (Fin 2) (Fin 2) ℂ :=
  z (q k (w k) • talong u a m (tmove a (-(m : ℤ)) (X k))) • Encounter.spinProj a true
    + z (q k (w k) • -(talong u a m (X k))) • Encounter.spinProj a false

/-- **A HOP IN A FIELD IS THE FREE HOP AND THEN A TURN OF THE WALKER'S OWN SPIN AT ITS NEW PLACE.** -/
theorem hop_then_turn (z : AddChar G ℂ) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    crewHop (wordCrew (spinsOnly κ) z q) u a m k Φ
      = fun X w => own k (linkTurn z q u a m k X w) (freeHop a m k Φ X w) := by
  funext X w
  show own k (Encounter.spinProj a true)
        (z (total q w (Pi.single k (talong u a m (tmove a (-(m : ℤ)) (X k))))) • Φ _ w)
      + own k (Encounter.spinProj a false) (z (total q w (Pi.single k (-(talong u a m (X k))))) • Φ _ w)
    = own k (linkTurn z q u a m k X w) (own k (Encounter.spinProj a true) _ + own k (Encounter.spinProj a false) _)
  have up : linkTurn z q u a m k X w * Encounter.spinProj a true
      = z (q k (w k) • talong u a m (tmove a (-(m : ℤ)) (X k))) • Encounter.spinProj a true := by
    unfold linkTurn
    rw [Matrix.add_mul, Matrix.smul_mul, Matrix.smul_mul, spinProj_sq, show Encounter.spinProj a false
      * Encounter.spinProj a true = 0 from spinProj_off a false, smul_zero, add_zero]
  have dn : linkTurn z q u a m k X w * Encounter.spinProj a false
      = z (q k (w k) • -(talong u a m (X k))) • Encounter.spinProj a false := by
    unfold linkTurn
    rw [Matrix.add_mul, Matrix.smul_mul, Matrix.smul_mul, spinProj_sq, show Encounter.spinProj a true
      * Encounter.spinProj a false = 0 from spinProj_off a true, smul_zero, zero_add]
  have sm : ∀ (c : ℂ) (M : Matrix (Fin 2) (Fin 2) ℂ) (v : (κ → Fin 2) → ℂ), own k (c • M) v = own k M (c • v) :=
    fun c M v => by
      rw [own_smul]
      funext s
      show ∑ t, c * M (s k) t * v _ = c * ∑ t, M (s k) t * v _
      rw [Finset.mul_sum]
      exact Finset.sum_congr rfl fun t _ => mul_assoc _ _ _
  rw [own_add, own_mul, own_mul, up, dn, sm, sm, total_single, total_single]

/-- **One walker's hop in the program**: its two parts moved, and then its spin turned at its new place. -/
def programHop (z : AddChar G ℂ) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ :=
  fun X w => own k (linkTurn z q u a m k X w) (freeHop a m k Φ X w)

/-- **One step of the program**: every walker's hop in turn, and then the tables of the places, one after another. -/
def programStep (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (ps : Places κ n → List (TSite n)) (s : SubStep)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ :=
  fun X w => ((ps X).map fun p => table C ϑ g m w (atPlace X p)).prod
    *ᵥ ks.foldl (fun Φ k => programHop z q u s.axis s.size k Φ) Φ X w

/-- **One step of the program is one step of the walk**, whatever that step's angles, strengths and marks. -/
theorem program_step (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (z : AddChar G ℂ) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (ps : Places κ n → List (TSite n))
    (hn : ∀ X, (ps X).Nodup) (hc : ∀ X k, X k ∈ ps X) (s : SubStep) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    programStep C ϑ g m z q ks u ps s Φ
      = crewStep (wordCrew (spinsOnly κ) z q) (wordwise fun X w v => markRule C ϑ g m X w *ᵥ v) ks u s Φ := by
  have hop : ∀ (a : Axis) (w : ℕ), (fun (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) k => programHop z q u a w k Φ)
      = fun Φ k => crewHop (wordCrew (spinsOnly κ) z q) u a w k Φ := fun a w =>
    funext fun Φ => funext fun k => (hop_then_turn z q u a w k Φ).symm
  funext X w
  unfold programStep
  rw [hop, ← rule_by_places C hC ϑ g m X w (ps X) (hn X) (hc X)]
  rfl

/-- **THE PROGRAM IS THE WALK IN MARKS**, along every list of steps, the beat's fifteen among them: at every number of
walkers, on the torus of every side, in every field on its links, for every table of angles, strengths and charges,
and for every way of listing the places that holds each walker's place once. -/
theorem program_is_walk (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool)
    (z : AddChar G ℂ) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (ps : Places κ n → List (TSite n))
    (hn : ∀ X, (ps X).Nodup) (hc : ∀ X k, X k ∈ ps X) (l : List SubStep)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    l.foldl (fun Φ s => programStep C ϑ g m z q ks u ps s Φ) Φ = markWalk C ϑ g m z q ks u l Φ := by
  rw [funext fun Φ => funext fun s => program_step C hC ϑ g m z q ks u ps hn hc s Φ]
  rfl

/-- What one step is run with: the step, the words' angles, the pairs' strengths and the readers' marks. -/
abbrev StepLaw (κ ι : Type) := SubStep × (ι → ℝ) × (ι → ι → ℝ) × (κ → Bool)

/-- **AND SO WITH A LAW OF ITS OWN FOR EVERY STEP.** A table a frame is such a list, its fifteen steps in three runs of
five, and so are marks a hop, which a reader made fresh after every hop is summed over. -/
theorem program_each_law (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (ks : List κ) (u : TLinks n G) (ps : Places κ n → List (TSite n)) (hn : ∀ X, (ps X).Nodup) (hc : ∀ X k, X k ∈ ps X)
    (l : List (StepLaw κ ι)) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    l.foldl (fun Φ s => programStep C s.2.1 s.2.2.1 s.2.2.2 z q ks u ps s.1 Φ) Φ
      = l.foldl (fun Φ s => crewStep (wordCrew (spinsOnly κ) z q)
          (wordwise fun X w v => markRule C s.2.1 s.2.2.1 s.2.2.2 X w *ᵥ v) ks u s.1 Φ) Φ := by
  rw [funext fun Φ => funext fun s : StepLaw κ ι => program_step C hC s.2.1 s.2.2.1 s.2.2.2 z q ks u ps hn hc s.1 Φ]

/-- Steps that all take one law are the walk in marks. -/
theorem each_law_one (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    (l.map fun s => ((s, ϑ, g, m) : StepLaw κ ι)).foldl (fun Φ s => crewStep (wordCrew (spinsOnly κ) z q)
        (wordwise fun X w v => markRule C s.2.1 s.2.2.1 s.2.2.2 X w *ᵥ v) ks u s.1 Φ) Φ
      = markWalk C ϑ g m z q ks u l Φ := by
  rw [List.foldl_map]
  rfl

/-! ## 4. The way back -/

/-- The free hop run back: each part moved the other way. -/
def freeBack (a : Axis) (m : ℕ) (k : κ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    Places κ n → (κ → ι) → (κ → Fin 2) → ℂ :=
  fun X w => own k (Encounter.spinProj a true) (Φ (Function.update X k (tmove a (m : ℤ) (X k))) w)
    + own k (Encounter.spinProj a false) (Φ (Function.update X k (tmove a (-(m : ℤ)) (X k))) w)

omit [Fintype κ] in
theorem freeBack_undoes (a : Axis) (m : ℕ) (k : κ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    freeBack a m k (freeHop a m k Φ) = Φ := by
  funext X w
  have there : tmove a (-(m : ℤ)) (tmove a (m : ℤ) (X k)) = X k := by rw [tmove_tmove, add_neg_cancel, tmove_zero]
  have here : tmove a (m : ℤ) (tmove a (-(m : ℤ)) (X k)) = X k := by rw [tmove_tmove, neg_add_cancel, tmove_zero]
  have o : Encounter.spinProj a true * Encounter.spinProj a false = 0 := spinProj_off a true
  have o' : Encounter.spinProj a false * Encounter.spinProj a true = 0 := spinProj_off a false
  simp only [freeBack, freeHop, Function.update_self, Function.update_idem, there, here, Function.update_eq_self]
  rw [own_add, own_add, own_mul, own_mul, own_mul, own_mul, spinProj_sq, spinProj_sq, o, o', own_zero, own_zero,
    add_zero, zero_add, own_sum, spinProj_whole, own_one]

omit [Fintype κ] [DecidableEq κ] in
/-- The mirror of a walker's turn in a field undoes it, where every number of the field has length one. -/
theorem linkTurn_back (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis)
    (m : ℕ) (k : κ) (X : Places κ n) (w : κ → ι) :
    (linkTurn z q u a m k X w)ᴴ * linkTurn z q u a m k X w = 1 := by
  have o : Encounter.spinProj a true * Encounter.spinProj a false = 0 := spinProj_off a true
  have o' : Encounter.spinProj a false * Encounter.spinProj a true = 0 := spinProj_off a false
  unfold linkTurn
  rw [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_smul, proj_herm, proj_herm]
  simp only [Matrix.add_mul, Matrix.mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul, spinProj_sq, o, o', hz,
    smul_zero, add_zero, zero_add, one_smul, mul_comm (z _) (star (z _))]
  exact spinProj_whole a

/-- One walker's hop of the program run back: its turn undone, and then its two parts moved back. -/
def programHopBack (z : AddChar G ℂ) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ :=
  freeBack a m k fun X w => own k (linkTurn z q u a m k X w)ᴴ (Φ X w)

omit [Fintype κ] in
theorem programHopBack_undoes (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G)
    (a : Axis) (m : ℕ) (k : κ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    programHopBack z q u a m k (programHop z q u a m k Φ) = Φ := by
  have h : (fun X w => own k (linkTurn z q u a m k X w)ᴴ (programHop z q u a m k Φ X w)) = freeHop a m k Φ := by
    funext X w
    unfold programHop
    rw [own_mul, linkTurn_back z hz, own_one]
  unfold programHopBack
  rw [h]
  exact freeBack_undoes a m k Φ

/-- One step of the program run back: the mirrors of the tables, and then every walker's hop back, last to first. -/
def programStepBack (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (ps : Places κ n → List (TSite n)) (s : SubStep)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ :=
  ks.reverse.foldl (fun Φ k => programHopBack z q u s.axis s.size k Φ) fun X w =>
    ((ps X).reverse.map fun p => (table C ϑ g m w (atPlace X p))ᴴ).prod *ᵥ Φ X w

/-- Steps undone one by one from the last are undone together. -/
theorem fold_back {A σ : Type} (f b : σ → A → A) (h : ∀ s x, b s (f s x) = x) :
    ∀ (l : List σ) (x : A), l.reverse.foldl (fun y s => b s y) (l.foldl (fun y s => f s y) x) = x
  | [], _ => rfl
  | s :: l, x => by
    rw [List.reverse_cons, List.foldl_append]
    show b s (l.reverse.foldl (fun y s => b s y) (l.foldl (fun y s => f s y) (f s x))) = x
    rw [fold_back f b h l (f s x), h]

theorem tables_back (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (w : κ → ι) (X : Places κ n) : ∀ ps : List (TSite n),
    (ps.reverse.map fun p => (table C ϑ g m w (atPlace X p))ᴴ).prod
      * (ps.map fun p => table C ϑ g m w (atPlace X p)).prod = 1
  | [] => by simp
  | p :: ps => by
    rw [List.reverse_cons, List.map_append, List.prod_append]
    simp only [List.map_cons, List.map_nil, List.prod_cons, List.prod_nil, mul_one]
    rw [Matrix.mul_assoc, ← Matrix.mul_assoc _ (table C ϑ g m w (atPlace X p)), table_back C hC hH, Matrix.one_mul,
      tables_back C hC hH ϑ g m w X ps]

/-- One step undone. -/
theorem step_back (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G)
    (ps : Places κ n → List (TSite n)) (s : SubStep) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    programStepBack C ϑ g m z q ks u ps s (programStep C ϑ g m z q ks u ps s Φ) = Φ := by
  unfold programStepBack programStep
  have h : (fun X w => ((ps X).reverse.map fun p => (table C ϑ g m w (atPlace X p))ᴴ).prod
        *ᵥ (((ps X).map fun p => table C ϑ g m w (atPlace X p)).prod
          *ᵥ ks.foldl (fun Φ k => programHop z q u s.axis s.size k Φ) Φ X w))
      = ks.foldl (fun Φ k => programHop z q u s.axis s.size k Φ) Φ := by
    funext X w
    rw [Matrix.mulVec_mulVec, tables_back C hC hH, Matrix.one_mulVec]
  rw [h]
  exact fold_back (programHop z q u s.axis s.size) (programHopBack z q u s.axis s.size)
    (fun k Φ => programHopBack_undoes z hz q u s.axis s.size k Φ) ks Φ

/-- **THE PROGRAM RUN BACK RETURNS THE START**: the same operations, last to first, with the mirrors of the tables and
of the turns, along every list of steps and in every field. -/
theorem back_returns (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G)
    (ps : Places κ n → List (TSite n)) (l : List SubStep) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    l.reverse.foldl (fun Φ s => programStepBack C ϑ g m z q ks u ps s Φ)
      (l.foldl (fun Φ s => programStep C ϑ g m z q ks u ps s Φ) Φ) = Φ :=
  fold_back (programStep C ϑ g m z q ks u ps) (programStepBack C ϑ g m z q ks u ps)
    (fun s Φ => step_back C hC hH ϑ g m z hz q ks u ps s Φ) l Φ

/-- And so with a law of its own for every step: each step is undone by its own. -/
theorem back_each_law (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (z : AddChar G ℂ)
    (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G)
    (ps : Places κ n → List (TSite n)) (l : List (StepLaw κ ι)) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    l.reverse.foldl (fun Φ s => programStepBack C s.2.1 s.2.2.1 s.2.2.2 z q ks u ps s.1 Φ)
      (l.foldl (fun Φ s => programStep C s.2.1 s.2.2.1 s.2.2.2 z q ks u ps s.1 Φ) Φ) = Φ :=
  fold_back (fun s : StepLaw κ ι => programStep C s.2.1 s.2.2.1 s.2.2.2 z q ks u ps s.1)
    (fun s => programStepBack C s.2.1 s.2.2.1 s.2.2.2 z q ks u ps s.1)
    (fun s Φ => step_back C hC hH s.2.1 s.2.2.1 s.2.2.2 z hz q ks u ps s.1 Φ) l Φ

omit [DecidableEq κ] in
/-- There is such a list of places, with no more places in it than walkers: so four walkers take four tables at most.
-/
theorem few_places (X : Places κ n) :
    ∃ ps : List (TSite n), ps.Nodup ∧ (∀ k, X k ∈ ps) ∧ ps.length ≤ Fintype.card κ := by
  classical
  refine ⟨(Finset.univ.image X).toList, Finset.nodup_toList _, fun k => ?_, ?_⟩
  · exact Finset.mem_toList.mpr (Finset.mem_image_of_mem X (Finset.mem_univ k))
  · rw [Finset.length_toList]
    exact Finset.card_image_le

/-- **The record's program**, on colour's line, in a field of angles: along the beat's fifteen hops it is the walk in
marks, and run back it returns the start. -/
theorem record_program (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n ℝ)
    (ps : Places κ n → List (TSite n)) (hn : ∀ X, (ps X).Nodup) (hc : ∀ X k, X k ∈ ps X)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    beat.foldl (fun Φ s => programStep Encounter.colour ϑ g m phaseChar q ks u ps s Φ) Φ
        = markWalk Encounter.colour ϑ g m phaseChar q ks u beat Φ
      ∧ beat.reverse.foldl (fun Φ s => programStepBack Encounter.colour ϑ g m phaseChar q ks u ps s Φ)
          (markWalk Encounter.colour ϑ g m phaseChar q ks u beat Φ) = Φ := by
  have h := program_is_walk Encounter.colour ThreeAtSite.colour_mul_self ϑ g m phaseChar q ks u ps hn hc beat Φ
  refine ⟨h, ?_⟩
  rw [← h]
  exact back_returns _ ThreeAtSite.colour_mul_self CrewSignal.colour_herm ϑ g m phaseChar CrewCurrent.phase_star q ks u
    ps beat Φ

end Program

/-! ## 5. Places taken from one walker -/

section Relative

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι : Type} {n : ℕ}

/-- The places of the walkers as they stand from the walker `o`. -/
def fromOne (o : κ) (X : Places κ n) : Places κ n := fun k => X k - X o

/-- **What a state on places from `o` stands for in the whole box**: the state at one total momentum, whose wave is
`χ`. -/
def wholeBox (χ : AddChar (TSite n) ℂ) (o : κ) (ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    Places κ n → (κ → ι) → (κ → Fin 2) → ℂ :=
  fun X w => χ (X o) • ψ (fromOne o X) w

/-- Every walker but `o` moved by `m` along `a`. -/
def othersMoved (o : κ) (a : Axis) (m : ℤ) (Y : Places κ n) : Places κ n :=
  fun k => if k = o then Y k else tmove a m (Y k)

/-- **A hop on places from `o`**: a walker that is not `o` hops as it does in the box; where `o` hops, all the others
move the other way, and each part is turned by the wave over `o`'s own step. -/
def hopFrom (χ : AddChar (TSite n) ℂ) (o : κ) (a : Axis) (m : ℕ) (k : κ)
    (ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ :=
  if k = o then fun Y w =>
    own o (Encounter.spinProj a true) (χ (tmove a (-(m : ℤ)) 0) • ψ (othersMoved o a (m : ℤ) Y) w)
      + own o (Encounter.spinProj a false) (χ (tmove a (m : ℤ) 0) • ψ (othersMoved o a (-(m : ℤ)) Y) w)
  else freeHop a m k ψ

omit [Fintype κ] in
theorem fromOne_other (o k : κ) (hk : k ≠ o) (X : Places κ n) (a : Axis) (m : ℤ) :
    fromOne o (Function.update X k (tmove a m (X k)))
      = Function.update (fromOne o X) k (tmove a m (fromOne o X k)) := by
  funext j
  unfold fromOne
  rw [Function.update_of_ne (Ne.symm hk)]
  by_cases hj : j = k
  · subst hj
    rw [Function.update_self, Function.update_self]
    unfold tmove
    abel
  · rw [Function.update_of_ne hj, Function.update_of_ne hj]

omit [Fintype κ] in
theorem fromOne_self (o : κ) (X : Places κ n) (a : Axis) (m : ℤ) :
    fromOne o (Function.update X o (tmove a m (X o))) = othersMoved o a (-m) (fromOne o X) := by
  funext j
  unfold fromOne othersMoved
  rw [Function.update_self]
  by_cases hj : j = o
  · subst hj
    rw [Function.update_self, ite_eq_left rfl, sub_self]
    exact (sub_self _).symm
  · rw [Function.update_of_ne hj, ite_eq_right hj]
    unfold tmove
    rw [Int.cast_neg, Pi.single_neg, sub_add_eq_sub_sub]
    exact sub_eq_add_neg _ _

omit [Fintype κ] in
theorem wave_step (χ : AddChar (TSite n) ℂ) (a : Axis) (m : ℤ) (y : TSite n) :
    χ (tmove a m y) = χ y * χ (tmove a m 0) := by
  unfold tmove
  rw [AddChar.map_add_eq_mul, AddChar.map_add_eq_mul, AddChar.map_zero_eq_one, one_mul]

omit [Fintype κ] in
/-- **A hop of the whole box is the hop on places from `o`**, at every total momentum. -/
theorem hop_from_one (χ : AddChar (TSite n) ℂ) (o : κ) (a : Axis) (m : ℕ) (k : κ)
    (ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    freeHop a m k (wholeBox χ o ψ) = wholeBox χ o (hopFrom χ o a m k ψ) := by
  funext X w
  by_cases hk : k = o
  · subst hk
    unfold hopFrom
    rw [ite_eq_left rfl]
    simp only [freeHop, wholeBox, fromOne_self, Function.update_self, neg_neg]
    rw [wave_step χ a (-(m : ℤ)), wave_step χ a (m : ℤ), smul_add, ← own_smul, ← own_smul, smul_smul, smul_smul]
  · unfold hopFrom
    rw [ite_eq_right hk]
    simp only [freeHop, wholeBox, fromOne_other o k hk, Function.update_of_ne (Ne.symm hk)]
    rw [smul_add, ← own_smul, ← own_smul]

/-- The rule asks only which walkers share a place, so it is the same on places from `o`. -/
theorem rule_from_one (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (o : κ)
    (X : Places κ n) (w : κ → ι) : markRule C ϑ g m (fromOne o X) w = markRule C ϑ g m X w := by
  have same : ∀ j k, fromOne o X j = fromOne o X k ↔ X j = X k := fun j k => sub_left_inj
  unfold markRule e2
  simp only [same]

omit [Fintype κ] in
/-- With no field on the links the program's hop is the free hop. -/
theorem no_field_hop {G : Type} [AddCommGroup G] (z : AddChar G ℂ) (q : κ → ι → ℤ) (a : Axis) (m : ℕ) (k : κ)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : programHop z q (0 : TLinks n G) a m k Φ = freeHop a m k Φ := by
  have t : ∀ y, talong (0 : TLinks n G) a m y = 0 := fun y => Finset.sum_eq_zero fun _ _ => rfl
  funext X w
  unfold programHop linkTurn
  rw [t, t, neg_zero, smul_zero, AddChar.map_zero_eq_one, one_smul, one_smul, spinProj_whole, own_one]

/-- **PLACES FROM ONE WALKER STAND FOR THE WHOLE BOX**, at every total momentum and along every list of steps: with no
field on the links the walk of the state they stand for is what their own walk stands for. -/
theorem from_one_is_whole {G : Type} [AddCommGroup G] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (q : κ → ι → ℤ) (ks : List κ) (χ : AddChar (TSite n) ℂ) (o : κ) :
    ∀ (l : List SubStep) (ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ),
    markWalk C ϑ g m z q ks (0 : TLinks n G) l (wholeBox χ o ψ)
      = wholeBox χ o (l.foldl (fun ψ s => fun Y w => markRule C ϑ g m Y w
          *ᵥ ks.foldl (fun ψ k => hopFrom χ o s.axis s.size k ψ) ψ Y w) ψ) := by
  intro l ψ
  refine (fold_passes (wholeBox χ o) (fun (s : SubStep) ψ => fun Y w => markRule C ϑ g m Y w
      *ᵥ ks.foldl (fun ψ k => hopFrom χ o s.axis s.size k ψ) ψ Y w)
    (fun s Φ => crewStep (wordCrew (spinsOnly κ) z q) (wordwise fun X w v => markRule C ϑ g m X w *ᵥ v) ks
      (0 : TLinks n G) s Φ) (fun s ψ => ?_) l ψ)
  have hop : ∀ k Φ, crewHop (wordCrew (spinsOnly κ) z q) (0 : TLinks n G) s.axis s.size k Φ
      = freeHop s.axis s.size k Φ := fun k Φ =>
    (hop_then_turn z q 0 s.axis s.size k Φ).trans (no_field_hop z q s.axis s.size k Φ)
  have hops := fold_passes (wholeBox χ o) (fun k (ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) =>
      hopFrom χ o s.axis s.size k ψ)
    (fun k Φ => crewHop (wordCrew (spinsOnly κ) z q) (0 : TLinks n G) s.axis s.size k Φ)
    (fun k ψ => (hop k _).trans (hop_from_one χ o s.axis s.size k ψ)) ks ψ
  funext X w
  show markRule C ϑ g m X w
      *ᵥ ks.foldl (fun Φ k => crewHop (wordCrew (spinsOnly κ) z q) (0 : TLinks n G) s.axis s.size k Φ)
        (wholeBox χ o ψ) X w = χ (X o) • (markRule C ϑ g m (fromOne o X) w *ᵥ _)
  rw [hops, rule_from_one]
  exact Matrix.mulVec_smul _ _ _

end Relative

/- PLANTED FALSE (must fail): a place counted twice in the list costs nothing.
theorem rule_by_places_planted {κ ι τ : Type} [Fintype κ] [DecidableEq κ] [DecidableEq τ]
    (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (X : κ → τ) (w : κ → ι)
    (ps : List τ) (hn : ps.Nodup) (hc : ∀ k, X k ∈ ps) :
    markRule C ϑ g m X w = ((ps ++ ps).map fun p => table C ϑ g m w (atPlace X p)).prod := by
  with_reducible exact rule_by_places C hC ϑ g m X w ps hn hc
-/

/- PLANTED FALSE (must fail): a table holds something in lanes that differ outside its set.
theorem table_formed_planted {κ ι : Type} [Fintype κ] [LinearOrder κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1)
    (ϑ : ι → ℝ) (g : ι → ι → ℝ) (hg : ∀ i i', g i i' = g i' i) (m : κ → Bool) (w : κ → ι) (S : Finset κ)
    (s t : κ → Fin 2) :
    table C ϑ g m w S s t = alone C ϑ g m w S (fun k => s k.1) (fun k => t k.1) := by
  with_reducible exact table_formed C hC ϑ g hg m w S s t
-/

/- PLANTED FALSE (must fail): the turn at the old place is the turn at the new one.
theorem hop_then_turn_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup G] {n : ℕ} (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    crewHop (wordCrew (spinsOnly κ) z q) u a m k Φ
      = freeHop a m k fun X w => own k (linkTurn z q u a m k X w) (Φ X w) := by
  with_reducible exact hop_then_turn z q u a m k Φ
-/

/- PLANTED FALSE (must fail): the tables of the way back are the tables of the way there.
theorem table_back_planted {κ ι : Type} [Fintype κ] [DecidableEq κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1)
    (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (w : κ → ι) (S : Finset κ) :
    table C ϑ g m w S * table C ϑ g m w S = 1 := by
  with_reducible exact table_back C hC hH ϑ g m w S
-/

/- PLANTED FALSE (must fail): a reader's mark turned over leaves the program as it is.
theorem program_is_walk_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup G] {n : ℕ}
    (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (ps : Places κ n → List (TSite n)) (hn : ∀ X, (ps X).Nodup)
    (hc : ∀ X k, X k ∈ ps X) (l : List SubStep) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    l.foldl (fun Φ s => programStep C ϑ g m z q ks u ps s Φ) Φ = markWalk C ϑ g (fun k => !m k) z q ks u l Φ := by
  with_reducible exact program_is_walk C hC ϑ g m z q ks u ps hn hc l Φ
-/

/- PLANTED FALSE (must fail): with a law for every step, the readers' marks turned over at each leave it as it is.
theorem program_each_law_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup G] {n : ℕ}
    (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (z : AddChar G ℂ) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G)
    (ps : Places κ n → List (TSite n)) (hn : ∀ X, (ps X).Nodup) (hc : ∀ X k, X k ∈ ps X) (l : List (StepLaw κ ι))
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    l.foldl (fun Φ s => programStep C s.2.1 s.2.2.1 s.2.2.2 z q ks u ps s.1 Φ) Φ
      = l.foldl (fun Φ s => crewStep (wordCrew (spinsOnly κ) z q)
          (wordwise fun X w v => markRule C s.2.1 s.2.2.1 (fun k => !s.2.2.2 k) X w *ᵥ v) ks u s.1 Φ) Φ := by
  with_reducible exact program_each_law C hC z q ks u ps hn hc l Φ
-/

/- PLANTED FALSE (must fail): laws run back in the order they came return the start.
theorem back_each_law_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup G] {n : ℕ}
    (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (z : AddChar G ℂ)
    (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G)
    (ps : Places κ n → List (TSite n)) (l : List (StepLaw κ ι)) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    l.foldl (fun Φ s => programStepBack C s.2.1 s.2.2.1 s.2.2.2 z q ks u ps s.1 Φ)
      (l.foldl (fun Φ s => programStep C s.2.1 s.2.2.1 s.2.2.2 z q ks u ps s.1 Φ) Φ) = Φ := by
  with_reducible exact back_each_law C hC hH z hz q ks u ps l Φ
-/

/- PLANTED FALSE (must fail): where the walker that the places are taken from hops, the others stay.
theorem hop_from_one_planted {κ ι : Type} [Fintype κ] [DecidableEq κ] {n : ℕ} (χ : AddChar (TSite n) ℂ) (o : κ)
    (a : Axis) (m : ℕ) (k : κ) (ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    freeHop a m k (wholeBox χ o ψ) = wholeBox χ o (freeHop a m k ψ) := by
  with_reducible exact hop_from_one χ o a m k ψ
-/

end

end CIRISHolon.CrewTables
