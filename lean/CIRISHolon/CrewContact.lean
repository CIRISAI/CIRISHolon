/-
# The record's contact is the ruled meeting, at one strength for each kind

The record's contact kernels turn two walkers that share a site by `exp[-iθ (P + Q A₁A₂)]`: `P` the singlet of their
two spins, `A` a walker's spin along the line of the read, `Q` their charge, `θ = π/24`, after two hops of each five,
with no read. The ruled meeting (`CrewMeet.lean`) is `exp(-i g A₁A₂)`, with no singlet. This file finds what the first
is to the second. The exchange of two alike walkers brings one in the even kind and minus one in the signed kind. On
either kind the two are one operator, and the singlet counts as one unit of charge off the signed kind.

## PROVED

1. AT ONE PLACE (`contactOn_kind`). On a state in which the exchange of any two walkers at one place brings `e`, one
   or minus one, the record's contact is the ruled meeting at the strength `θ (Q - (1 - e) / 2)`: `θ Q` in the even
   kind, `θ (Q - 1)` in the signed kind. It holds at every number of walkers, for the sum over the pairs that share a
   site, on every line `C` whose square is one and whose trace is zero. The ruled meeting is the exponential of its
   own sum over the pairs (`meetOn_exp`).
2. ALONG THE WHOLE WALK (`contact_walk_kind`), on the torus of every side, in every field on the links that changes in
   any way, with a read and a contact of any strength at each sub-step: wherever all the walkers have one word, the
   walk with the record's contact is the ruled walk at that one strength. A state that is a sum of kinds goes part by
   part (`contact_walk`).
3. TWO WALKERS, WHATEVER THEIR STATE (`contact_walk_two`; on the record's line, at its own strength and after the hops
   of either of its schedules, `record_contact`): the walk with the contact is the ruled walk of the even part at
   `θ Q`, and the ruled walk of the signed part at `θ (Q - 1)`.
4. IN THE SIGNED KIND THE MEETING IS ONE NUMBER FOR EACH PAIR ON A SITE, whichever line is read (`meet_signed`), and
   so is the contact (`contact_signed`). A site holds two of one word there and no more
   (`CrewReader.most_two_of_a_word`). That is Hubbard's term, two on a site at one price.
5. ONE STRENGTH DOES NOT SERVE BOTH KINDS (`no_one_strength`): on two walkers at a site the contact is a ruled meeting
   at one strength, times any one number, only where `θ` is a whole number of turns. The record's is not
   (`record_no_one_strength`).
6. THE RECORD'S CONTACT HOLDS FOUR NUMBERS OF THE CHARGE RULE (`record_constants`). Where two things meet with `c`
   times the product of their charges (`CrewCharge.one_charge`), the contact is that rule at `c = π/16` and `-π/32` on
   two up quarks, even and signed, and at `-π/8` and `-π/2` on two down quarks. Two up quarks in the signed kind meet
   as two down quarks in the even kind (`up_signed_is_down_even`).

## WHAT THIS DOES NOT GIVE

* The ruled rule's own number. Each of the record's reads on a contact kernel is the ruled rule's form at another
  table of strengths, after two hops of five and with no read; what the reads give at the ruled table is the run of
  `GANTT.md`'s A14.
* A state of three or more walkers that is of neither kind, or one walker told apart from the rest: there the singlet
  of a pair is no number.
* Two walkers of two words at one place: the exchange that the kind speaks of moves the words too.
* Equal bits between two kernels. The two are equal as operators; a kernel's rounding is its own.

## RELATIONAL

The thing is the pair and what their exchange does. Two alike things at one place have nothing left to exchange but
their spins, so the exchange there is a number and the singlet is a number with it. What is left of the contact is a
product of the two spins along the line, which is the meeting.

## CREDIT

The record's contact and its two schedules: `conformance/unify/RCA_CONTACT_TIER_RESULTS.md`; its levels at a site, by
the total spin and the spin along the line: `ContactDensity.contact_phase`. The ruled meeting, its kinds and the walk
with no reader in it: `CrewMeet.lean`, `CrewSectors.lean`, `CrewReader.lean`; the links in time: `LinkTime.lean`. The
exchange of two spins as an operator: P. A. M. Dirac (1929). Products of contact terms read in another order: M. Fierz
(1937). One price for two on a site: J. Hubbard (1963). Two walkers with a turn where they share a site: A. Ahlbrecht,
A. Alberti, D. Meschede, V. B. Scholz, A. H. Werner and R. F. Werner (2012); a walk of fermions with an on-site turn:
C. Destri and H. J. de Vega (1987), A. Bisio, G. M. D'Ariano, P. Perinotti and A. Tosini (2018).
-/
import Mathlib
import CIRISHolon.CrewReader
import CIRISHolon.LinkTime
import CIRISHolon.ThreeAtSite

namespace CIRISHolon.CrewContact

open Matrix Complex
open CIRISHolon.StraightLine hiding sg turn
open CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew CIRISHolon.CrewMeet
open CIRISHolon.CrewBeat CIRISHolon.CrewSectors CIRISHolon.CrewReader

noncomputable section

/-! ## 1. At one place -/

section Spins

variable {κ : Type} [Fintype κ] [DecidableEq κ]

/-- A number for every choice of a value of the line for each walker, as a matrix on the walkers' spins. -/
def lines (C : Matrix (Fin 2) (Fin 2) ℂ) (f : (κ → Bool) → ℂ) : Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  ∑ ε : κ → Bool, f ε • tens fun k => half C (ε k)

theorem lines_add (C : Matrix (Fin 2) (Fin 2) ℂ) (f g : (κ → Bool) → ℂ) : lines C (f + g) = lines C f + lines C g := by
  simp only [lines, Pi.add_apply, add_smul, Finset.sum_add_distrib]

theorem lines_smul (C : Matrix (Fin 2) (Fin 2) ℂ) (c : ℂ) (f : (κ → Bool) → ℂ) : lines C (c • f) = c • lines C f := by
  simp only [lines, Pi.smul_apply, smul_eq_mul, Finset.smul_sum, smul_smul]

theorem lines_zero (C : Matrix (Fin 2) (Fin 2) ℂ) : lines C (0 : (κ → Bool) → ℂ) = 0 := by
  simp only [lines, Pi.zero_apply, zero_smul, Finset.sum_const_zero]

theorem lines_sum {α : Type} (C : Matrix (Fin 2) (Fin 2) ℂ) (s : Finset α) (F : α → (κ → Bool) → ℂ) :
    lines C (∑ a ∈ s, F a) = ∑ a ∈ s, lines C (F a) := by
  classical
  induction s using Finset.induction_on with
  | empty => rw [Finset.sum_empty, Finset.sum_empty, lines_zero]
  | insert a s ha ih => rw [Finset.sum_insert ha, Finset.sum_insert ha, lines_add, ih]

theorem lines_weights (C : Matrix (Fin 2) (Fin 2) ℂ) (w : κ → Bool → ℂ) :
    lines C (fun ε => ∏ k, w k (ε k)) = tens fun k => ∑ b, w k b • half C b := by
  ext s t
  simp only [lines, Matrix.sum_apply, Matrix.smul_apply, tens_apply, smul_eq_mul]
  rw [Fintype.prod_sum]
  exact Finset.sum_congr rfl fun ε _ => Finset.prod_mul_distrib.symm

theorem lines_one (C : Matrix (Fin 2) (Fin 2) ℂ) : lines C (1 : (κ → Bool) → ℂ) = 1 := by
  have h := lines_weights C (fun (_ : κ) (_ : Bool) => (1 : ℂ))
  simp only [Finset.prod_const_one, one_smul, Fintype.sum_bool] at h
  have e : (fun _ : κ => half C true + half C false) = fun _ : κ => (1 : Matrix (Fin 2) (Fin 2) ℂ) :=
    funext fun _ => (add_comm _ _).trans (half_whole C)
  show lines C (fun _ : κ → Bool => 1) = 1
  rw [h, e, tens_one]

theorem lines_mul (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (f g : (κ → Bool) → ℂ) :
    lines C f * lines C g = lines C (f * g) := by
  have same : ∀ ε : κ → Bool, (tens fun k => half C (ε k)) * (tens fun k => half C (ε k))
      = tens fun k => half C (ε k) := by
    intro ε
    rw [tens_mul]
    exact congrArg tens (funext fun k => half_sq C hC (ε k))
  have apart : ∀ ε ε' : κ → Bool, ε' ≠ ε → (tens fun k => half C (ε k)) * (tens fun k => half C (ε' k)) = 0 := by
    intro ε ε' h
    rw [tens_mul]
    obtain ⟨k, hk⟩ := Function.ne_iff.mp h
    refine tens_eq_zero _ k ?_
    have e : ε' k = !ε k := by
      cases h1 : ε k <;> cases h2 : ε' k <;> simp_all
    show half C (ε k) * half C (ε' k) = 0
    rw [e]
    exact half_off C hC (ε k)
  unfold lines
  rw [Matrix.sum_mul]
  refine Finset.sum_congr rfl fun ε _ => ?_
  rw [Matrix.mul_sum, Finset.sum_eq_single ε]
  · rw [Matrix.smul_mul, Matrix.mul_smul, same, smul_smul]
    rfl
  · intro ε' _ h
    rw [Matrix.smul_mul, Matrix.mul_smul, apart ε ε' h, smul_zero, smul_zero]
  · intro h
    exact absurd (Finset.mem_univ ε) h

/-- The numbers of the choices, as matrices, with their sums and products. -/
def linesHom (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) :
    ((κ → Bool) → ℂ) →ₐ[ℂ] Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  AlgHom.ofLinearMap ⟨⟨lines C, lines_add C⟩, fun c f => lines_smul C c f⟩ (lines_one C)
    fun f g => (lines_mul C hC f g).symm

/-- The line on the spins of walkers `j` and `k` alone. -/
def onPair (C : Matrix (Fin 2) (Fin 2) ℂ) (j k : κ) : Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  tens fun i => if i = j ∨ i = k then C else 1

theorem lines_pair (C : Matrix (Fin 2) (Fin 2) ℂ) {j k : κ} (hjk : j ≠ k) :
    lines C (fun ε => ((sg (ε j) * sg (ε k) : ℝ) : ℂ)) = onPair C j k := by
  have h := lines_weights C (fun (i : κ) (b : Bool) => if i = j ∨ i = k then ((sg b : ℝ) : ℂ) else 1)
  have e1 : ∀ ε : κ → Bool,
      (∏ i, if i = j ∨ i = k then ((sg (ε i) : ℝ) : ℂ) else 1) = ((sg (ε j) * sg (ε k) : ℝ) : ℂ) := by
    intro ε
    have m : ∀ i, (if i = j ∨ i = k then ((sg (ε i) : ℝ) : ℂ) else 1)
        = if i ∈ ({j, k} : Finset κ) then ((sg (ε i) : ℝ) : ℂ) else 1 := by
      intro i
      simp only [Finset.mem_insert, Finset.mem_singleton]
    simp only [m]
    rw [Fintype.prod_ite_mem, Finset.prod_pair hjk, Complex.ofReal_mul]
  have e2' : (fun i : κ => ∑ b, (if i = j ∨ i = k then ((sg b : ℝ) : ℂ) else 1) • half C b)
      = fun i => if i = j ∨ i = k then C else 1 := by
    funext i
    by_cases hi : i = j ∨ i = k
    · simp only [hi, ite_true, Fintype.sum_bool]
      rw [add_comm]
      exact half_line C
    · simp only [hi, ite_false, one_smul, Fintype.sum_bool]
      rw [add_comm]
      exact half_whole C
  simp only [e1] at h
  rw [h, e2']
  rfl

/-! ### The record's contact -/

/-- The exchange of the spins of walkers `j` and `k`, and of nothing else of theirs. -/
def spinSwap (j k : κ) : Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  fun s t => if t = s ∘ Equiv.swap j k then 1 else 0

theorem spinSwap_mulVec (j k : κ) (v : (κ → Fin 2) → ℂ) : spinSwap j k *ᵥ v = fun s => v (s ∘ Equiv.swap j k) := by
  funext s
  show ∑ t, (if t = s ∘ Equiv.swap j k then (1 : ℂ) else 0) * v t = v (s ∘ Equiv.swap j k)
  rw [Finset.sum_eq_single (s ∘ Equiv.swap j k)]
  · rw [ite_eq_left rfl, one_mul]
  · intro t _ h
    rw [ite_eq_right h, zero_mul]
  · intro h
    exact absurd (Finset.mem_univ _) h

/-- **The singlet of two walkers' spins**: half of one less their exchange. -/
def singlet (j k : κ) : Matrix (κ → Fin 2) (κ → Fin 2) ℂ := (1 / 2 : ℂ) • (1 - spinSwap j k)

/-- **The record's pair contact**: the singlet, and the charge `Q` times the line on the two spins. -/
def pairContact (C : Matrix (Fin 2) (Fin 2) ℂ) (Q : κ → κ → ℝ) (j k : κ) : Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  singlet j k + ((Q j k : ℝ) : ℂ) • onPair C j k

variable {τ : Type} [DecidableEq τ]

/-- The record's contact summed over the pairs that share a site, each pair once. -/
def contactGen (C : Matrix (Fin 2) (Fin 2) ℂ) (Q : κ → κ → ℝ) (X : κ → τ) : Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  (1 / 2 : ℂ) • Paid5.encounter (pairContact C Q) X

/-- The line on the pairs that share a site, each pair once, with the strength `g j k`. -/
def meetGen (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ) (X : κ → τ) : Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  (1 / 2 : ℂ) • Paid5.encounter (fun j k => ((g j k : ℝ) : ℂ) • onPair C j k) X

/-- **The record's contact**, at the strength `θ`. -/
def contactOn (C : Matrix (Fin 2) (Fin 2) ℂ) (Q : κ → κ → ℝ) (θ : ℝ) (X : κ → τ) :
    Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  NormedSpace.exp ((-(I * (θ : ℂ))) • contactGen C Q X)

/-- **The ruled meeting** on the spins. -/
def meetOn (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ) (X : κ → τ) : Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  lines C fun ε => turn (e2 g X ε)

/-- The rule of the walk with no reader is the reads and this meeting. -/
theorem markRule_is {ι : Type} (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (X : κ → τ)
    (w : κ → ι) : markRule C ϑ g m X w
      = (tens fun k => markRead C (ϑ (w k)) (m k)) * meetOn C (fun j k => g (w j) (w k)) X := rfl

theorem meetGen_lines (C : Matrix (Fin 2) (Fin 2) ℂ) (g : κ → κ → ℝ) (X : κ → τ) :
    meetGen C g X = lines C fun ε => ((e2 g X ε : ℝ) : ℂ) := by
  have f : (fun ε => ((e2 g X ε : ℝ) : ℂ))
      = (1 / 2 : ℂ) • ∑ j, ∑ k, if j ≠ k ∧ X j = X k then
          ((g j k : ℝ) : ℂ) • (fun ε : κ → Bool => ((sg (ε j) * sg (ε k) : ℝ) : ℂ)) else 0 := by
    funext ε
    rw [e2_cast]
    simp only [Pi.smul_apply, smul_eq_mul, Finset.sum_apply]
    congr 1
    refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => ?_
    by_cases h : j ≠ k ∧ X j = X k
    · rw [ite_eq_left h, ite_eq_left h]
      rfl
    · rw [ite_eq_right h, ite_eq_right h]
      rfl
  rw [f, lines_smul, lines_sum]
  unfold meetGen Paid5.encounter
  congr 1
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [lines_sum]
  refine Finset.sum_congr rfl fun k _ => ?_
  by_cases h : j ≠ k ∧ X j = X k
  · rw [ite_eq_left h, ite_eq_left h, lines_smul, lines_pair C h.1]
  · rw [ite_eq_right h, ite_eq_right h, lines_zero]

theorem turn_is_exp (x : ℝ) : turn x = Complex.exp (-(I * (x : ℂ))) := by
  unfold turn
  rw [show -(I * (x : ℂ)) = ((-x : ℝ) : ℂ) * I by push_cast; ring, Complex.exp_mul_I, ← Complex.ofReal_cos,
    ← Complex.ofReal_sin, Real.cos_neg, Real.sin_neg]
  push_cast
  ring

/-- **The ruled meeting is the exponential of its generator**, for a line that squares to one. -/
theorem meetOn_exp (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (g : κ → κ → ℝ) (X : κ → τ) :
    meetOn C g X = NormedSpace.exp ((-I) • meetGen C g X) := by
  have cont : Continuous (linesHom (κ := κ) C hC) :=
    LinearMap.continuous_of_finiteDimensional (linesHom (κ := κ) C hC).toLinearMap
  have e : (fun ε : κ → Bool => turn (e2 g X ε))
      = NormedSpace.exp ((-I) • fun ε : κ → Bool => ((e2 g X ε : ℝ) : ℂ)) := by
    funext ε
    rw [Pi.coe_exp, turn_is_exp, Complex.exp_eq_exp_ℂ]
    congr 1
    show _ = -I * ((e2 g X ε : ℝ) : ℂ)
    ring
  have m : linesHom C hC (NormedSpace.exp ((-I) • fun ε : κ → Bool => ((e2 g X ε : ℝ) : ℂ)))
      = NormedSpace.exp (linesHom C hC ((-I) • fun ε : κ → Bool => ((e2 g X ε : ℝ) : ℂ))) := by
    open scoped Matrix.Norms.Operator in
    exact NormedSpace.map_exp (linesHom (κ := κ) C hC) cont _
  unfold meetOn
  rw [e, meetGen_lines]
  refine m.trans ?_
  rw [map_smul]
  rfl

/-! ### Two walkers' spins of one kind -/

/-- The exchange of walkers `j` and `k` brings the number `e` to the spins' state. -/
def PairOf (e : ℂ) (j k : κ) (v : (κ → Fin 2) → ℂ) : Prop := ∀ s, v (s ∘ Equiv.swap j k) = e * v s

theorem singlet_on {e : ℂ} {j k : κ} {v : (κ → Fin 2) → ℂ} (h : PairOf e j k v) :
    singlet j k *ᵥ v = ((1 - e) / 2) • v := by
  unfold singlet
  rw [Matrix.smul_mulVec, Matrix.sub_mulVec, Matrix.one_mulVec, spinSwap_mulVec]
  funext s
  show (1 / 2 : ℂ) * (v s - v (s ∘ Equiv.swap j k)) = (1 - e) / 2 * v s
  rw [h s]
  ring

/-- The line on two walkers is the line on one and then on the other. -/
theorem onPair_own (C : Matrix (Fin 2) (Fin 2) ℂ) {j k : κ} (hjk : j ≠ k) (v : (κ → Fin 2) → ℂ) :
    onPair C j k *ᵥ v = own j C (own k C v) := by
  have f : (fun i : κ => if i = j ∨ i = k then C else 1)
      = fun i => Function.update (fun _ : κ => (1 : Matrix (Fin 2) (Fin 2) ℂ)) j C i
          * Function.update (fun _ : κ => (1 : Matrix (Fin 2) (Fin 2) ℂ)) k C i := by
    funext i
    by_cases h1 : i = j
    · subst h1
      rw [Function.update_self, Function.update_of_ne hjk, mul_one, ite_eq_left (Or.inl rfl)]
    · by_cases h2 : i = k
      · subst h2
        rw [Function.update_self, Function.update_of_ne h1, one_mul, ite_eq_left (Or.inr rfl)]
      · rw [Function.update_of_ne h1, Function.update_of_ne h2, mul_one,
          ite_eq_right (not_or.mpr ⟨h1, h2⟩)]
  unfold onPair
  rw [f, ← tens_mul, ← Matrix.mulVec_mulVec, tens_single, tens_single]

omit [Fintype κ] in
/-- Two walkers' spins written at their places, and then exchanged. -/
theorem put_swap {j k : κ} (hjk : j ≠ k) (s : κ → Fin 2) (a b : Fin 2) :
    Function.update (Function.update s j a) k b ∘ Equiv.swap j k
      = Function.update (Function.update s j b) k a := by
  funext i
  show Function.update (Function.update s j a) k b (Equiv.swap j k i) = _
  by_cases h1 : i = j
  · subst h1
    rw [Equiv.swap_apply_left, Function.update_self, Function.update_of_ne hjk, Function.update_self]
  · by_cases h2 : i = k
    · subst h2
      rw [Equiv.swap_apply_right, Function.update_self, Function.update_of_ne (Ne.symm h1), Function.update_self]
    · rw [Equiv.swap_apply_of_ne_of_ne h1 h2, Function.update_of_ne h2, Function.update_of_ne h1,
        Function.update_of_ne h2, Function.update_of_ne h1]

/-- Two numbers in two slots that change sign when they are exchanged: the line on both slots multiplies them by its
    determinant. -/
theorem odd_slots (C : Matrix (Fin 2) (Fin 2) ℂ) (f : Fin 2 → Fin 2 → ℂ) (hf : ∀ a b, f a b = -1 * f b a)
    (x y : Fin 2) : ∑ a, C x a * ∑ b, C y b * f a b = C.det * f x y := by
  have h0 : f 0 0 = 0 := by linear_combination (1 / 2 : ℂ) * hf 0 0
  have h1 : f 1 1 = 0 := by linear_combination (1 / 2 : ℂ) * hf 1 1
  have h2 : f 1 0 = -1 * f 0 1 := hf 1 0
  rw [Matrix.det_fin_two]
  simp only [Fin.sum_univ_two, h0, h1, h2]
  fin_cases x <;> fin_cases y <;> simp only [Fin.zero_eta, Fin.mk_one, h0, h1, h2] <;> ring

/-- **On two spins whose exchange changes the sign, the line on both is the line's determinant**: minus one for a line
    that squares to one and has no trace. There is one such state of the two, the singlet. -/
theorem onPair_odd (C : Matrix (Fin 2) (Fin 2) ℂ) {j k : κ} (hjk : j ≠ k) {v : (κ → Fin 2) → ℂ}
    (h : PairOf (-1) j k v) : onPair C j k *ᵥ v = C.det • v := by
  rw [onPair_own C hjk]
  funext s
  have key := odd_slots C (fun a b => v (Function.update (Function.update s j a) k b))
    (fun a b => by rw [← put_swap hjk s b a, h]) (s j) (s k)
  have back : Function.update (Function.update s j (s j)) k (s k) = s := by
    rw [Function.update_eq_self, Function.update_eq_self]
  rw [back] at key
  refine Eq.trans (Finset.sum_congr rfl fun a _ => ?_) key
  show C (s j) a * own k C v (Function.update s j a) = C (s j) a * _
  refine congrArg _ (Finset.sum_congr rfl fun b _ => ?_)
  rw [Function.update_of_ne (Ne.symm hjk)]

/-! ### At one place: the contact on a kind is the ruled meeting -/

/-- A line that squares to one and has no trace has the determinant minus one. -/
theorem det_line (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0) : C.det = -1 := by
  have h00 := congrFun (congrFun hC 0) 0
  rw [Matrix.mul_apply, Fin.sum_univ_two, Matrix.one_apply_eq] at h00
  rw [Matrix.trace_fin_two] at ht
  rw [Matrix.det_fin_two]
  linear_combination (C 0 0) * ht - h00

/-- **The pair contact on two walkers whose exchange brings `e`**, one or minus one: the line alone, at the charge less
    the singlet's share. -/
theorem pairContact_kind (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0) (Q : κ → κ → ℝ) {e : ℝ}
    (he : e = 1 ∨ e = -1) {j k : κ} (hjk : j ≠ k) {v : (κ → Fin 2) → ℂ} (h : PairOf ((e : ℝ) : ℂ) j k v) :
    pairContact C Q j k *ᵥ v = ((Q j k - (1 - e) / 2 : ℝ) : ℂ) • onPair C j k *ᵥ v := by
  unfold pairContact
  rw [Matrix.add_mulVec, singlet_on h, Matrix.smul_mulVec]
  rcases he with rfl | rfl
  · funext s
    simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul]
    push_cast
    ring
  · rw [Complex.ofReal_neg, Complex.ofReal_one] at h
    rw [onPair_odd C hjk h, det_line C hC ht]
    funext s
    simp only [Pi.add_apply, Pi.smul_apply, smul_eq_mul]
    push_cast
    ring

/-- **A state of the spins is of a kind at the places `X`**: the exchange of any two walkers that share a site brings
    the number `e`. -/
def SiteKind (e : ℂ) (X : κ → τ) (v : (κ → Fin 2) → ℂ) : Prop := ∀ j k, j ≠ k → X j = X k → PairOf e j k v

theorem encounter_mulVec {m : Type} [Fintype m] (A : κ → κ → Matrix m m ℂ) (X : κ → τ) (v : m → ℂ) :
    Paid5.encounter A X *ᵥ v = Paid5.encounter (fun j k => A j k *ᵥ v) X := by
  unfold Paid5.encounter
  rw [Matrix.sum_mulVec]
  refine Finset.sum_congr rfl fun j _ => ?_
  rw [Matrix.sum_mulVec]
  refine Finset.sum_congr rfl fun k _ => ?_
  by_cases c : j ≠ k ∧ X j = X k
  · rw [ite_eq_left c, ite_eq_left c]
  · rw [ite_eq_right c, ite_eq_right c, Matrix.zero_mulVec]

theorem encounter_congr {A : Type} [AddCommGroup A] {f g : κ → κ → A} {X : κ → τ}
    (h : ∀ j k, j ≠ k → X j = X k → f j k = g j k) : Paid5.encounter f X = Paid5.encounter g X := by
  unfold Paid5.encounter
  refine Finset.sum_congr rfl fun j _ => Finset.sum_congr rfl fun k _ => ?_
  by_cases c : j ≠ k ∧ X j = X k
  · rw [ite_eq_left c, ite_eq_left c, h j k c.1 c.2]
  · rw [ite_eq_right c, ite_eq_right c]

/-- **The sum over the pairs on a state of a kind**: the record's contact is the line alone, at the charge less the
    singlet's share. -/
theorem contactGen_kind (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0) (Q : κ → κ → ℝ) {e : ℝ}
    (he : e = 1 ∨ e = -1) (X : κ → τ) {v : (κ → Fin 2) → ℂ} (h : SiteKind ((e : ℝ) : ℂ) X v) :
    contactGen C Q X *ᵥ v = meetGen C (fun j k => Q j k - (1 - e) / 2) X *ᵥ v := by
  unfold contactGen meetGen
  rw [Matrix.smul_mulVec, Matrix.smul_mulVec, encounter_mulVec, encounter_mulVec]
  refine congrArg _ (encounter_congr fun j k hjk hX => ?_)
  rw [Matrix.smul_mulVec]
  exact pairContact_kind C hC ht Q he hjk (h j k hjk hX)

theorem moved_lines (C : Matrix (Fin 2) (Fin 2) ℂ) (π : Equiv.Perm κ) (f : (κ → Bool) → ℂ) :
    moved π (lines C f) = lines C fun ε => f (ε ∘ π) := by
  ext s t
  show (∑ ε : κ → Bool, f ε • tens fun k => half C (ε k)) (s ∘ π) (t ∘ π)
    = (∑ ε : κ → Bool, f (ε ∘ π) • tens fun k => half C (ε k)) s t
  rw [Matrix.sum_apply, Matrix.sum_apply]
  refine Fintype.sum_equiv (Equiv.arrowCongr π (Equiv.refl Bool)) _ _ fun ε => ?_
  have e1 : (Equiv.arrowCongr π (Equiv.refl Bool)) ε ∘ π = ε := by
    funext k
    show ε (π.symm (π k)) = ε k
    rw [Equiv.symm_apply_apply]
  have e2 : (tens fun k => half C ((Equiv.arrowCongr π (Equiv.refl Bool)) ε k)) s t
      = (tens fun k => half C (ε k)) (s ∘ π) (t ∘ π) :=
    (congrFun (congrFun (moved_tens π fun k => half C (ε k)) s) t).symm
  show f ε * (tens fun k => half C (ε k)) (s ∘ π) (t ∘ π)
    = f ((Equiv.arrowCongr π (Equiv.refl Bool)) ε ∘ π)
      * (tens fun k => half C ((Equiv.arrowCongr π (Equiv.refl Bool)) ε k)) s t
  rw [e1, e2]

/-- A table of strengths that the exchange of two walkers at one site leaves as it is. -/
def SiteEven (g : κ → κ → ℝ) (X : κ → τ) : Prop :=
  ∀ j k, X j = X k → ∀ a b, g (Equiv.swap j k a) (Equiv.swap j k b) = g a b

/-- Whatever is read off the pairs' sum keeps the kind. -/
theorem lines_keeps (C : Matrix (Fin 2) (Fin 2) ℂ) {g : κ → κ → ℝ} {X : κ → τ} (hg : SiteEven g X) (F : ℝ → ℂ) {e : ℂ}
    {v : (κ → Fin 2) → ℂ} (h : SiteKind e X v) : SiteKind e X (lines C (fun ε => F (e2 g X ε)) *ᵥ v) := by
  intro j k hjk hX s
  have same : moved (Equiv.swap j k) (lines C fun ε => F (e2 g X ε)) = lines C fun ε => F (e2 g X ε) := by
    rw [moved_lines]
    congr 1
    funext ε
    have m := e2_moved (Equiv.swap j k) g X ε
    rw [swap_same X j k hX] at m
    have g' : (fun a b => g (Equiv.swap j k a) (Equiv.swap j k b)) = g := funext fun a => funext fun b => hg j k hX a b
    rw [g'] at m
    rw [m]
  rw [moved_mulVec, same]
  have hv : (fun r => v (r ∘ Equiv.swap j k)) = e • v := funext fun r => h j k hjk hX r
  rw [hv, Matrix.mulVec_smul]
  rfl

/-- Two matrices that agree on the states with a property, one of which keeps the property, have exponentials that
    agree there. -/
theorem exp_agree {m : Type} [Fintype m] [DecidableEq m] (A B : Matrix m m ℂ) (P : (m → ℂ) → Prop)
    (hB : ∀ v, P v → P (B *ᵥ v)) (hAB : ∀ v, P v → A *ᵥ v = B *ᵥ v) {v : m → ℂ} (hv : P v) :
    NormedSpace.exp A *ᵥ v = NormedSpace.exp B *ᵥ v := by
  have pow : ∀ (k : ℕ) (v : m → ℂ), P v → (A ^ k) *ᵥ v = (B ^ k) *ᵥ v := by
    intro k
    induction k with
    | zero => intro v _; rw [pow_zero, pow_zero]
    | succ k ih =>
      intro v hv
      rw [pow_succ, pow_succ, ← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec, hAB v hv, ih _ (hB v hv)]
  have on : ∀ M : Matrix m m ℂ, HasSum (fun k : ℕ => ((k.factorial : ℂ)⁻¹ • M ^ k) *ᵥ v) (NormedSpace.exp M *ᵥ v) := by
    intro M
    have h : HasSum (fun k : ℕ => (k.factorial : ℂ)⁻¹ • M ^ k) (NormedSpace.exp M) := by
      open scoped Matrix.Norms.Operator in
      exact NormedSpace.exp_series_hasSum_exp' M
    have cont : Continuous fun N : Matrix m m ℂ => N *ᵥ v := continuous_id.matrix_mulVec continuous_const
    exact h.map (AddMonoidHom.mk' (fun N : Matrix m m ℂ => N *ᵥ v) fun N N' => Matrix.add_mulVec N N' v) cont
  have same : (fun k : ℕ => ((k.factorial : ℂ)⁻¹ • A ^ k) *ᵥ v) = fun k : ℕ => ((k.factorial : ℂ)⁻¹ • B ^ k) *ᵥ v :=
    funext fun k => by rw [Matrix.smul_mulVec, Matrix.smul_mulVec, pow k v hv]
  have hA := on A
  rw [same] at hA
  exact hA.unique (on B)

theorem meetGen_smul (C : Matrix (Fin 2) (Fin 2) ℂ) (c : ℝ) (g : κ → κ → ℝ) (X : κ → τ) :
    meetGen C (fun j k => c * g j k) X = (c : ℂ) • meetGen C g X := by
  have e : (fun j k => ((c * g j k : ℝ) : ℂ) • onPair C j k)
      = fun j k => (c : ℂ) • (((g j k : ℝ) : ℂ) • onPair C j k) :=
    funext fun j => funext fun k => by rw [smul_smul, Complex.ofReal_mul]
  unfold meetGen
  rw [e, Paid5.encounter_smul, smul_comm]

/-- **AT ONE PLACE: ON A STATE OF A KIND THE RECORD'S CONTACT IS THE RULED MEETING**, at the contact's strength times
    the charge less the singlet's share. -/
theorem contactOn_kind (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0) (Q : κ → κ → ℝ) (θ : ℝ)
    {e : ℝ} (he : e = 1 ∨ e = -1) {X : κ → τ} (hQ : SiteEven Q X) {v : (κ → Fin 2) → ℂ}
    (h : SiteKind ((e : ℝ) : ℂ) X v) :
    contactOn C Q θ X *ᵥ v = meetOn C (fun j k => θ * (Q j k - (1 - e) / 2)) X *ᵥ v := by
  rw [meetOn_exp C hC]
  unfold contactOn
  refine exp_agree _ _ (SiteKind ((e : ℝ) : ℂ) X) ?_ ?_ h
  · intro v hv j k hjk hX s
    have even : SiteEven (fun j k => θ * (Q j k - (1 - e) / 2)) X := fun j k hX a b => by
      show θ * (Q _ _ - _) = θ * (Q a b - _)
      rw [hQ j k hX a b]
    have keep := lines_keeps C even (fun x => ((x : ℝ) : ℂ)) hv j k hjk hX s
    rw [meetGen_lines, Matrix.smul_mulVec]
    show -I * _ = _ * (-I * _)
    rw [keep]
    ring
  · intro v hv
    rw [Matrix.smul_mulVec, Matrix.smul_mulVec, contactGen_kind C hC ht Q he X hv, meetGen_smul, Matrix.smul_mulVec,
      smul_smul]
    congr 1
    ring

end Spins

/-! ## 2. Along the whole walk -/

section Walk

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [AddCommGroup G] {n : ℕ}

/-- **One sub-step of a walk whose rule and field change**: the hop, the reads' angles by word, the strength of the
    contact, the angles on the links, and the angles of the links in time. A read or a contact of strength zero is
    none. -/
structure Pulse (ι G : Type) (n : ℕ) where
  hop : SubStep
  read : ι → ℝ
  contact : ℝ
  links : TLinks n G
  times : TSite n → G

/-- The walkers with a spin each and no reader are alike. -/
def alike (κ : Type) [DecidableEq κ] : Alike (spinsOnly κ) :=
  ownAlike κ Encounter.spinProj spinProj_sq spinProj_off spinProj_whole

omit [Fintype κ] in
theorem kind_iff (ε : Equiv.Perm κ → ℂ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    OfKind (alike κ) ε Φ ↔ KindOf ε Φ :=
  ⟨fun h π X w σ => congrFun (congrFun (congrFun (h π) X) w) σ,
    fun h π => funext fun X => funext fun w => funext fun σ => h π X w σ⟩

/-- One sub-step under a rule `R` on the spins: every walker hops, the rule acts, and the links in time turn. -/
def pulseMoment (z : AddChar G ℂ) (q : ι → ℤ)
    (R : Places κ n → (κ → ι) → Matrix (κ → Fin 2) (κ → Fin 2) ℂ) (p : Pulse ι G n) :
    LinkTime.Moment κ ((κ → ι) → (κ → Fin 2) → ℂ) n G :=
  ⟨fun u => crewStep (wordCrew (spinsOnly κ) z fun _ => q) (wordwise fun X w v => R X w *ᵥ v) (everyone κ) u p.hop,
    p.links, p.times⟩

/-- **The walk with the record's contact**: after each hop the reads, and the contact at the charges `Q` of the two
    walkers' words. -/
def contactWalk (C : Matrix (Fin 2) (Fin 2) ℂ) (Q : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (l : List (Pulse ι G n)) :
    (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :=
  LinkTime.timeWalk (wordCrew (spinsOnly κ) z fun _ => q) (l.map fun p => pulseMoment z q (fun X w =>
    (tens fun k => markRead C (p.read (w k)) false) * contactOn C (fun j k => Q (w j) (w k)) p.contact X) p)

/-- **The ruled walk** with no reader in it: after each hop the reads and the meeting, at the pulse's strength times
    the table `g`. -/
def ruledWalk (C : Matrix (Fin 2) (Fin 2) ℂ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (l : List (Pulse ι G n)) :
    (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :=
  LinkTime.timeWalk (wordCrew (spinsOnly κ) z fun _ => q) (l.map fun p => pulseMoment z q
    (markRule C p.read (fun i j => p.contact * g i j) fun _ => false) p)

/-- Every walker's hop, and no rule after them. -/
def hopsAll (z : AddChar G ℂ) (q : ι → ℤ) (u : TLinks n G) (s : SubStep)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ :=
  (everyone κ).foldl (fun Φ k => crewHop (wordCrew (spinsOnly κ) z fun _ => q) u s.axis s.size k Φ) Φ

theorem hopsAll_kind (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ) (q : ι → ℤ) (u : TLinks n G) (s : SubStep)
    {Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ} (h : KindOf ε Φ) : KindOf ε (hopsAll z q u s Φ) :=
  (kind_iff ε _).mp (LinkTime.step_kind (alike κ) ε z q (fun _ v => v) (fun _ _ => rfl) (fun _ _ _ => rfl) s u Φ
    ((kind_iff ε Φ).mpr h))

/-- The hops at one set of words read the state at those words, and a sum goes through them. -/
theorem hopsAll_sum {α : Type} [Fintype α] (z : AddChar G ℂ) (q : ι → ℤ) (u : TLinks n G) (s : SubStep) (w : κ → ι)
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (Φs : α → Places κ n → (κ → ι) → (κ → Fin 2) → ℂ)
    (h : ∀ X, Φ X w = ∑ a, Φs a X w) (X : Places κ n) :
    hopsAll z q u s Φ X w = ∑ a, hopsAll z q u s (Φs a) X w := by
  have all : ∀ (ks : List κ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ)
      (Φs : α → Places κ n → (κ → ι) → (κ → Fin 2) → ℂ), (∀ X, Φ X w = ∑ a, Φs a X w) → ∀ X,
      ks.foldl (fun Φ k => crewHop (wordCrew (spinsOnly κ) z fun _ => q) u s.axis s.size k Φ) Φ X w
        = ∑ a, ks.foldl (fun Φ k => crewHop (wordCrew (spinsOnly κ) z fun _ => q) u s.axis s.size k Φ) (Φs a) X w := by
    intro ks
    induction ks with
    | nil => intro Φ Φs h X; exact h X
    | cons k ks ih =>
      intro Φ Φs h X
      refine ih _ (fun a => crewHop (wordCrew (spinsOnly κ) z fun _ => q) u s.axis s.size k (Φs a)) (fun X => ?_) X
      have up : ∀ F : α → (κ → Fin 2) → ℂ, ((spinsOnly κ).spin k).up s.axis (∑ a, F a)
          = ∑ a, ((spinsOnly κ).spin k).up s.axis (F a) := fun F =>
        map_sum (AddMonoidHom.mk' _ (((spinsOnly κ).spin k).up_add s.axis)) F Finset.univ
      have dn : ∀ F : α → (κ → Fin 2) → ℂ, ((spinsOnly κ).spin k).dn s.axis (∑ a, F a)
          = ∑ a, ((spinsOnly κ).spin k).dn s.axis (F a) := fun F =>
        map_sum (AddMonoidHom.mk' _ (((spinsOnly κ).spin k).dn_add s.axis)) F Finset.univ
      show ((spinsOnly κ).spin k).up s.axis (z _ • Φ _ w) + ((spinsOnly κ).spin k).dn s.axis (z _ • Φ _ w)
        = ∑ a, (((spinsOnly κ).spin k).up s.axis (z _ • Φs a _ w) + ((spinsOnly κ).spin k).dn s.axis (z _ • Φs a _ w))
      rw [h, h, Finset.smul_sum, Finset.smul_sum, up, dn, Finset.sum_add_distrib]
  exact all (everyone κ) Φ Φs h X

/-- The rule keeps the kind. -/
theorem ruled_kind (C : Matrix (Fin 2) (Fin 2) ℂ) (g : ι → ι → ℝ) (ε : Equiv.Perm κ → ℂ) (z : AddChar G ℂ) (q : ι → ℤ)
    (p : Pulse ι G n) {Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ} (h : KindOf ε Φ) :
    KindOf ε (LinkTime.momentStep (wordCrew (spinsOnly κ) z fun _ => q)
      (pulseMoment z q (markRule C p.read (fun i j => p.contact * g i j) fun _ => false) p) Φ) := by
  have step : KindOf ε (markWalk C p.read (fun i j => p.contact * g i j) (fun _ => false) z (fun _ => q) (everyone κ)
      p.links [p.hop] Φ) := alone_keeps C p.read _ z q p.links [p.hop] ε Φ h
  exact (kind_iff ε _).mp (LinkTime.gauge_kind (alike κ) ε z q p.times _ ((kind_iff ε _).mpr step))

/-- **THE RECORD'S CONTACT IS THE RULED MEETING, ONE STRENGTH A KIND.** Let a state of alike walkers be a sum of states
    each of a kind, in which the exchange of any two walkers brings `e a`, one or minus one. Then wherever all the
    walkers have one word the walk with the record's contact is the sum of the ruled walks of the parts, each at the
    charge less `(1 - e a) / 2`: the charge itself where the exchange brings one, and the charge less one where it
    brings minus one. At every number of walkers, on the torus of every side, in every field on the links that changes
    in any way, for a read and a contact of any strength at each sub-step. -/
theorem contact_walk {α : Type} [Fintype α] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0)
    (Q : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (i : ι) (e : α → ℝ) (he : ∀ a, e a = 1 ∨ e a = -1)
    (ε : α → Equiv.Perm κ → ℂ) (hε : ∀ a j k, j ≠ k → ε a (Equiv.swap j k) = ((e a : ℝ) : ℂ)) :
    ∀ (l : List (Pulse ι G n)) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ)
      (Φs : α → Places κ n → (κ → ι) → (κ → Fin 2) → ℂ), (∀ a, KindOf (ε a) (Φs a)) →
      (∀ X, Φ X (fun _ => i) = ∑ a, Φs a X fun _ => i) →
      ∀ X, contactWalk C Q z q l Φ X (fun _ => i)
        = ∑ a, ruledWalk C (fun i j => Q i j - (1 - e a) / 2) z q l (Φs a) X fun _ => i
  | [], _, _, _, h, X => h X
  | p :: l, Φ, Φs, hk, h, X => by
    refine contact_walk C hC ht Q z q i e he ε hε l _
      (fun a => LinkTime.momentStep (wordCrew (spinsOnly κ) z fun _ => q)
        (pulseMoment z q (markRule C p.read (fun i j => p.contact * (Q i j - (1 - e a) / 2)) fun _ => false) p) (Φs a))
      (fun a => ruled_kind C _ (ε a) z q p (hk a)) (fun X => ?_) X
    have hops := hopsAll_sum z q p.links p.hop (fun _ => i) Φ Φs h X
    have one : ∀ a, contactOn C (fun _ _ : κ => Q i i) p.contact X *ᵥ hopsAll z q p.links p.hop (Φs a) X (fun _ => i)
        = meetOn C (fun _ _ : κ => p.contact * (Q i i - (1 - e a) / 2)) X
          *ᵥ hopsAll z q p.links p.hop (Φs a) X (fun _ => i) := fun a =>
      contactOn_kind C hC ht (fun _ _ => Q i i) p.contact (he a) (fun _ _ _ _ _ => rfl) fun j k hjk hX s => by
        have k' := hopsAll_kind (ε a) z q p.links p.hop (hk a) (Equiv.swap j k) X (fun _ => i) s
        rw [swap_same X j k hX, hε a j k hjk] at k'
        exact k'
    show z _ • (((tens fun _ : κ => markRead C (p.read i) false) * contactOn C (fun _ _ : κ => Q i i) p.contact X)
        *ᵥ hopsAll z q p.links p.hop Φ X fun _ => i)
      = ∑ a, z _ • (((tens fun _ : κ => markRead C (p.read i) false)
          * meetOn C (fun _ _ : κ => p.contact * (Q i i - (1 - e a) / 2)) X)
        *ᵥ hopsAll z q p.links p.hop (Φs a) X fun _ => i)
    rw [hops, Matrix.mulVec_sum, Finset.smul_sum]
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [← Matrix.mulVec_mulVec, one a, Matrix.mulVec_mulVec]
    rfl

/-- **ON ONE KIND**: the walk with the record's contact is the ruled walk. -/
theorem contact_walk_kind (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0) (Q : ι → ι → ℝ)
    (z : AddChar G ℂ) (q : ι → ℤ) (i : ι) {e : ℝ} (he : e = 1 ∨ e = -1) (ε : Equiv.Perm κ → ℂ)
    (hε : ∀ j k, j ≠ k → ε (Equiv.swap j k) = ((e : ℝ) : ℂ)) (l : List (Pulse ι G n))
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (hΦ : KindOf ε Φ) (X : Places κ n) :
    contactWalk C Q z q l Φ X (fun _ => i) = ruledWalk C (fun i j => Q i j - (1 - e) / 2) z q l Φ X fun _ => i := by
  have h := contact_walk (α := Unit) C hC ht Q z q i (fun _ => e) (fun _ => he) (fun _ => ε) (fun _ => hε) l Φ
    (fun _ => Φ) (fun _ => hΦ) (fun X => by rw [Fintype.sum_unique]) X
  rwa [Fintype.sum_unique] at h

end Walk

/-! ## 3. Two walkers: always a sum of the two kinds -/

section Two

variable {ι G : Type} [AddCommGroup G] {n : ℕ}

/-- The part of two walkers' state in which their exchange brings `e`. -/
def twoPart (e : ℝ) (Φ : Places Bool n → (Bool → ι) → (Bool → Fin 2) → ℂ) :
    Places Bool n → (Bool → ι) → (Bool → Fin 2) → ℂ :=
  fun X w σ => (Φ X w σ + (e : ℂ) * Φ (X ∘ Equiv.boolNot) (w ∘ Equiv.boolNot) (σ ∘ Equiv.boolNot)) / 2

/-- The number that an exchange of two walkers brings: one for none, and `e`. -/
def twoKind (e : ℝ) (π : Equiv.Perm Bool) : ℂ := if π = 1 then 1 else (e : ℂ)

theorem twoPart_kind {e : ℝ} (he : e = 1 ∨ e = -1) (Φ : Places Bool n → (Bool → ι) → (Bool → Fin 2) → ℂ) :
    KindOf (twoKind e) (twoPart e Φ) := by
  have back : ∀ {β : Type} (f : Bool → β), (f ∘ Equiv.boolNot) ∘ Equiv.boolNot = f := fun f =>
    funext fun b => congrArg f (Bool.not_not b)
  have sq : ((e : ℝ) : ℂ) * ((e : ℝ) : ℂ) = 1 := by
    rw [← Complex.ofReal_mul]
    rcases he with rfl | rfl <;> norm_num
  intro π X w σ
  rcases perm_two π with rfl | rfl
  · show twoPart e Φ X w σ = twoKind e 1 * twoPart e Φ X w σ
    unfold twoKind
    rw [ite_eq_left rfl, one_mul]
  · unfold twoKind twoPart
    rw [ite_eq_right (by decide), back, back, back]
    linear_combination (-(Φ (X ∘ Equiv.boolNot) (w ∘ Equiv.boolNot) (σ ∘ Equiv.boolNot)) / 2) * sq

theorem two_parts (Φ : Places Bool n → (Bool → ι) → (Bool → Fin 2) → ℂ) (X : Places Bool n) (w : Bool → ι) :
    Φ X w = twoPart 1 Φ X w + twoPart (-1) Φ X w := by
  funext σ
  show Φ X w σ = (Φ X w σ + ((1 : ℝ) : ℂ) * _) / 2 + (Φ X w σ + ((-1 : ℝ) : ℂ) * _) / 2
  push_cast
  ring

/-- **TWO WALKERS, WHATEVER THEIR STATE**: where both have one word, the walk with the record's contact is the ruled
    walk of the even part at the charge, and the ruled walk of the signed part at the charge less one. -/
theorem contact_walk_two (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0) (Q : ι → ι → ℝ)
    (z : AddChar G ℂ) (q : ι → ℤ) (i : ι) (l : List (Pulse ι G n))
    (Φ : Places Bool n → (Bool → ι) → (Bool → Fin 2) → ℂ) (X : Places Bool n) :
    contactWalk C Q z q l Φ X (fun _ => i)
      = ruledWalk C Q z q l (twoPart 1 Φ) X (fun _ => i)
        + ruledWalk C (fun i j => Q i j - 1) z q l (twoPart (-1) Φ) X fun _ => i := by
  have he : ∀ a : Bool, sg a = 1 ∨ sg a = -1 := fun a => by cases a <;> simp [sg]
  have h := contact_walk C hC ht Q z q i sg he (fun a => twoKind (sg a))
    (fun a j k hjk => by
      have ne : Equiv.swap j k ≠ 1 := fun h => hjk (Equiv.swap_eq_one_iff.mp h)
      show (if Equiv.swap j k = 1 then (1 : ℂ) else _) = _
      rw [ite_eq_right ne]) l Φ (fun a => twoPart (sg a) Φ) (fun a => twoPart_kind (he a) Φ)
    (fun X => by rw [Fintype.sum_bool, sg_true, sg_false, add_comm]; exact two_parts Φ X _) X
  rw [Fintype.sum_bool, sg_true, sg_false, add_comm] at h
  have e1 : (fun i j => Q i j - (1 - (1 : ℝ)) / 2) = Q := funext fun i => funext fun j => by ring
  have e2 : (fun i j => Q i j - (1 - (-1 : ℝ)) / 2) = fun i j => Q i j - 1 := funext fun i => funext fun j => by ring
  rwa [e1, e2] at h

end Two

/-! ## 4. In the signed kind the meeting is one number for each pair -/

section Number

variable {κ τ : Type} [Fintype κ] [DecidableEq κ] [DecidableEq τ]

/-- The strengths of the pairs that share a site, each pair once. -/
def paired (g : κ → κ → ℝ) (X : κ → τ) : ℝ := Paid5.encounter g X / 2

/-- Where a matrix is a number on a state, its exponential is that number's. -/
theorem exp_number {m : Type} [Fintype m] [DecidableEq m] (A : Matrix m m ℂ) (c : ℂ) {v : m → ℂ}
    (h : A *ᵥ v = c • v) : NormedSpace.exp A *ᵥ v = Complex.exp c • v := by
  have one : NormedSpace.exp (Matrix.diagonal fun _ : m => c) = Matrix.diagonal fun _ : m => Complex.exp c := by
    rw [Matrix.exp_diagonal]
    congr 1
    funext i
    rw [Pi.coe_exp, Complex.exp_eq_exp_ℂ]
  have on : ∀ (d : ℂ) (v : m → ℂ), (Matrix.diagonal fun _ : m => d) *ᵥ v = d • v := fun d v => by
    funext i
    rw [Matrix.mulVec_diagonal]
    rfl
  rw [exp_agree A (Matrix.diagonal fun _ => c) (fun v => A *ᵥ v = c • v)
    (fun v hv => by rw [on, Matrix.mulVec_smul, hv]) (fun v hv => by rw [on, hv]) h, one, on]

/-- **Where the line on every pair that shares a site is minus one, the meeting is one number**: each pair's own
    strength, turned the other way. -/
theorem meet_number (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (g : κ → κ → ℝ) (X : κ → τ) {v : (κ → Fin 2) → ℂ}
    (h : ∀ j k, j ≠ k → X j = X k → onPair C j k *ᵥ v = (-1 : ℂ) • v) :
    meetOn C g X *ᵥ v = turn (-(paired g X)) • v := by
  have sum : Paid5.encounter (fun j k => (((g j k : ℝ) : ℂ) • onPair C j k) *ᵥ v) X
      = (-((Paid5.encounter g X : ℝ) : ℂ)) • v := by
    rw [encounter_congr (g := fun j k => (-((g j k : ℝ) : ℂ)) • v) fun j k hjk hX => by
      rw [Matrix.smul_mulVec, h j k hjk hX, smul_smul, mul_neg_one]]
    unfold Paid5.encounter
    push_cast
    rw [neg_smul, Finset.sum_smul, ← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun j _ => ?_
    rw [Finset.sum_smul, ← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl fun k _ => ?_
    by_cases c : j ≠ k ∧ X j = X k
    · rw [ite_eq_left c, ite_eq_left c, neg_smul]
    · rw [ite_eq_right c, ite_eq_right c, Complex.ofReal_zero, zero_smul, neg_zero]
  have gen : ((-I) • meetGen C g X) *ᵥ v = (-(I * ((-(paired g X) : ℝ) : ℂ))) • v := by
    unfold meetGen paired
    rw [Matrix.smul_mulVec, Matrix.smul_mulVec, encounter_mulVec, sum, smul_smul, smul_smul]
    congr 1
    push_cast
    ring
  rw [meetOn_exp C hC, exp_number _ _ gen, turn_is_exp]

/-- **IN THE SIGNED KIND THE MEETING OF ALIKE WALKERS IS ONE NUMBER FOR EACH PAIR ON A SITE, AND DOES NOT SEE WHICH
    LINE IS READ.** There the two spins are in the one state that the exchange turns over, the singlet. -/
theorem meet_signed (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0) (g : κ → κ → ℝ) (X : κ → τ)
    {v : (κ → Fin 2) → ℂ} (h : SiteKind (-1) X v) : meetOn C g X *ᵥ v = turn (-(paired g X)) • v :=
  meet_number C hC g X fun j k hjk hX => by rw [onPair_odd C hjk (h j k hjk hX), det_line C hC ht]

/-- And so is the record's contact, at the charge less one. -/
theorem contact_signed (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0) (Q : κ → κ → ℝ) (θ : ℝ)
    {X : κ → τ} (hQ : SiteEven Q X) {v : (κ → Fin 2) → ℂ} (h : SiteKind (-1) X v) :
    contactOn C Q θ X *ᵥ v = turn (-(paired (fun j k => θ * (Q j k - 1)) X)) • v := by
  have c : ((-1 : ℝ) : ℂ) = -1 := by push_cast; ring
  rw [contactOn_kind C hC ht Q θ (Or.inr rfl) hQ (by rw [c]; exact h), meet_signed C hC ht _ X h]
  have e : (fun j k => θ * (Q j k - (1 - (-1 : ℝ)) / 2)) = fun j k => θ * (Q j k - 1) :=
    funext fun j => funext fun k => by ring
  rw [e]

end Number

/-! ## 5. One strength does not serve both kinds -/

section Both

/-- Two spins in the state that their exchange turns over: the singlet. -/
def oddPair (σ : Bool → Fin 2) : ℂ := if σ true = σ false then 0 else if σ true = 0 then 1 else -1

/-- And the state that the line on the first spin makes of it, which the exchange keeps. -/
def evenPair (C : Matrix (Fin 2) (Fin 2) ℂ) : (Bool → Fin 2) → ℂ := own true C oddPair

/-- Two spins, one for each walker. -/
def spinsOf (a b : Fin 2) : Bool → Fin 2 := fun k => if k then a else b

theorem spinsOf_all (σ : Bool → Fin 2) : σ = spinsOf (σ true) (σ false) := funext fun k => by cases k <;> rfl

theorem spinsOf_swap (a b : Fin 2) : spinsOf a b ∘ Equiv.swap true false = spinsOf b a := by
  funext k
  cases k
  · show spinsOf a b (Equiv.swap true false false) = a
    rw [Equiv.swap_apply_right]
    rfl
  · show spinsOf a b (Equiv.swap true false true) = b
    rw [Equiv.swap_apply_left]
    rfl

theorem spinsOf_first (a b x : Fin 2) : Function.update (spinsOf a b) true x = spinsOf x b := by
  funext k
  cases k
  · exact Function.update_of_ne (by decide) _ _
  · exact Function.update_self _ _ _

theorem spinsOf_second (a b x : Fin 2) : Function.update (spinsOf a b) false x = spinsOf a x := by
  funext k
  cases k
  · exact Function.update_self _ _ _
  · exact Function.update_of_ne (by decide) _ _

theorem oddPair_at (a b : Fin 2) : oddPair (spinsOf a b) = if a = b then 0 else if a = 0 then 1 else -1 := rfl

theorem evenPair_at (C : Matrix (Fin 2) (Fin 2) ℂ) (a b : Fin 2) :
    evenPair C (spinsOf a b) = if b = 0 then -C a 1 else C a 0 := by
  show ∑ x, C a x * oddPair (Function.update (spinsOf a b) true x) = _
  simp only [spinsOf_first, oddPair_at, Fin.sum_univ_two]
  fin_cases b <;> simp

theorem pair_of_two {e : ℂ} {v : (Bool → Fin 2) → ℂ}
    (h : ∀ a b, v (spinsOf b a) = e * v (spinsOf a b)) (j k : Bool) (hjk : j ≠ k) : PairOf e j k v := by
  have one : PairOf e true false v := fun s => by rw [spinsOf_all s, spinsOf_swap]; exact h _ _
  cases j <;> cases k
  · exact absurd rfl hjk
  · intro s
    rw [Equiv.swap_comm]
    exact one s
  · exact one
  · exact absurd rfl hjk

theorem oddPair_kind (j k : Bool) (hjk : j ≠ k) : PairOf (-1) j k oddPair :=
  pair_of_two (fun a b => by
    rw [oddPair_at, oddPair_at]
    fin_cases a <;> fin_cases b <;> simp) j k hjk

theorem evenPair_kind (C : Matrix (Fin 2) (Fin 2) ℂ) (ht : C.trace = 0) (j k : Bool) (hjk : j ≠ k) :
    PairOf 1 j k (evenPair C) := by
  rw [Matrix.trace_fin_two] at ht
  refine pair_of_two (fun a b => ?_) j k hjk
  rw [evenPair_at, evenPair_at, one_mul]
  fin_cases a <;> fin_cases b <;> simp <;>
    first | linear_combination ht | linear_combination (-1 : ℂ) * ht

/-- The line on both spins is minus one on that state too. -/
theorem evenPair_line (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0) (j k : Bool) (hjk : j ≠ k) :
    onPair C j k *ᵥ evenPair C = (-1 : ℂ) • evenPair C := by
  have same : onPair C j k = onPair C true false := by
    unfold onPair
    congr 1
    funext i
    cases i <;> cases j <;> cases k <;> simp_all
  have two : own false C oddPair = (-1 : ℂ) • evenPair C := by
    rw [Matrix.trace_fin_two] at ht
    funext s
    rw [spinsOf_all s]
    show ∑ x, C (s false) x * oddPair (Function.update (spinsOf (s true) (s false)) false x)
      = -1 * evenPair C (spinsOf (s true) (s false))
    rw [evenPair_at]
    simp only [spinsOf_second, oddPair_at, Fin.sum_univ_two]
    generalize s true = a
    generalize s false = b
    fin_cases a <;> fin_cases b <;> simp <;>
      first | linear_combination ht | linear_combination (-1 : ℂ) * ht
  rw [same, onPair_own C (by decide)]
  unfold evenPair
  rw [own_comm false true (by decide), own_mul, hC, own_one]
  exact two

theorem oddPair_ne : oddPair ≠ 0 := fun h => by
  have h0 := congrFun h (spinsOf 0 1)
  rw [oddPair_at] at h0
  norm_num at h0

theorem evenPair_ne (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) : evenPair C ≠ 0 := fun h => by
  have h0 : own true C (evenPair C) = 0 := by
    rw [h]
    exact funext fun s => Finset.sum_eq_zero fun a _ => mul_zero _
  unfold evenPair at h0
  rw [own_mul, hC, own_one] at h0
  exact oddPair_ne h0

theorem paired_two {τ : Type} [DecidableEq τ] (x : ℝ) {X : Bool → τ} (hX : X true = X false) :
    paired (fun _ _ : Bool => x) X = x := by
  unfold paired Paid5.encounter
  simp only [Fintype.sum_bool]
  simp [hX]

theorem turn_ne (x : ℝ) : turn x ≠ 0 := fun h => by
  have e := turn_add x (-x)
  rw [add_neg_cancel, turn_zero, h, zero_mul] at e
  exact one_ne_zero e

/-- **ONE STRENGTH DOES NOT SERVE BOTH KINDS**: where two walkers share a site, the record's contact is a ruled meeting
    at one strength, or that meeting times one number, only where its own strength is a whole number of turns. -/
theorem no_one_strength {τ : Type} [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0)
    (Q θ : ℝ) (g : Bool → Bool → ℝ) (c : ℂ) {X : Bool → τ} (hX : X true = X false)
    (h : contactOn C (fun _ _ => Q) θ X = c • meetOn C g X) : turn θ = 1 := by
  have odd : SiteKind (-1) X oddPair := fun j k hjk _ => oddPair_kind j k hjk
  have even : SiteKind (((1 : ℝ) : ℝ) : ℂ) X (evenPair C) := fun j k hjk _ => by
    rw [Complex.ofReal_one]
    exact evenPair_kind C ht j k hjk
  have line : ∀ j k : Bool, j ≠ k → X j = X k → onPair C j k *ᵥ evenPair C = (-1 : ℂ) • evenPair C :=
    fun j k hjk _ => evenPair_line C hC ht j k hjk
  have h1 := contact_signed C hC ht (fun _ _ => Q) θ (fun _ _ _ _ _ => rfl) odd
  have h2 := contactOn_kind C hC ht (fun _ _ => Q) θ (Or.inl rfl) (fun _ _ _ _ _ => rfl) even
  rw [meet_number C hC _ X line] at h2
  rw [h, Matrix.smul_mulVec, meet_signed C hC ht g X odd, smul_smul, paired_two _ hX] at h1
  rw [h, Matrix.smul_mulVec, meet_number C hC g X line, smul_smul, paired_two _ hX] at h2
  have s1 := smul_left_injective ℂ oddPair_ne h1
  have s2 := smul_left_injective ℂ (evenPair_ne C hC) h2
  have e : turn (-(θ * (Q - 1))) = turn (-(θ * (Q - (1 - 1) / 2))) := s1.symm.trans s2
  rw [show -(θ * (Q - 1)) = -(θ * (Q - (1 - 1) / 2)) + θ by ring, turn_add] at e
  exact mul_left_cancel₀ (turn_ne _) (e.trans (mul_one _).symm)

end Both

/-! ## 6. On the record's own line and at its own strength -/

section Record

theorem colour_trace : Encounter.colour.trace = 0 := by
  simp [Encounter.colour, Encounter.pauli, Matrix.trace_fin_two]

/-- **The record's beat with a contact**: no read, and the contact at the strength `θ` after two of the five hops of
    each frame, `h` and `h'` counted from nought, on links that stand still. -/
def contactBeat {ι G : Type} [AddCommGroup G] {n : ℕ} (h h' : ℕ) (θ : ℝ) (u : TLinks n G) : List (Pulse ι G n) :=
  beat.zipIdx.map fun s => ⟨s.1, fun _ => 0, if s.2 % 5 = h ∨ s.2 % 5 = h' then θ else 0, u, 0⟩

/-- The charges of the up and the down word. -/
def upDown (b : Bool) : ℝ := if b then 2 / 3 else -1 / 3

/-- **THE RECORD'S TWO-WALKER CONTACT, ON ITS OWN LINE, AT ITS OWN STRENGTH**: for two up quarks or two down quarks, in
    any state, after the hops of either of its two schedules, it is the ruled walk of the even part at the charge and
    of the signed part at the charge less one. -/
theorem record_contact {G : Type} [AddCommGroup G] {n : ℕ} (h h' : ℕ) (z : AddChar G ℂ) (q : Bool → ℤ) (b : Bool)
    (u : TLinks n G) (Φ : Places Bool n → (Bool → Bool) → (Bool → Fin 2) → ℂ) (X : Places Bool n) :
    contactWalk Encounter.colour (fun b _ => upDown b) z q (contactBeat h h' (Real.pi / 24) u) Φ X (fun _ => b)
      = ruledWalk Encounter.colour (fun b _ => upDown b) z q (contactBeat h h' (Real.pi / 24) u) (twoPart 1 Φ) X
          (fun _ => b)
        + ruledWalk Encounter.colour (fun b _ => upDown b - 1) z q (contactBeat h h' (Real.pi / 24) u)
          (twoPart (-1) Φ) X fun _ => b :=
  contact_walk_two Encounter.colour ThreeAtSite.colour_mul_self colour_trace (fun b _ => upDown b) z q b _ Φ X

/-- **Two up quarks in the signed kind meet as two down quarks do in the even kind**: the singlet's unit is the step
    between the two charges. -/
theorem up_signed_is_down_even : upDown true - 1 = upDown false := by
  norm_num [upDown]

/-- **THE RECORD'S CONTACT HOLDS FOUR NUMBERS OF THE CHARGE RULE, NO TWO ALIKE.** Where two things meet with a strength
    `c` times the product of their charges, the record's contact is that rule on two up quarks at `c = pi / 16` in the
    even kind and `- pi / 32` in the signed kind, and on two down quarks at `- pi / 8` and `- pi / 2`. -/
theorem record_constants (c : ℝ) (b : Bool) :
    (Real.pi / 24 * upDown b = c * (upDown b * upDown b) ↔ c = if b then Real.pi / 16 else -(Real.pi / 8)) ∧
      (Real.pi / 24 * (upDown b - 1) = c * (upDown b * upDown b)
        ↔ c = if b then -(Real.pi / 32) else -(Real.pi / 2)) := by
  cases b
  · simp only [upDown, Bool.false_eq_true, ite_false]
    constructor <;> constructor <;> intro h <;> linarith
  · simp only [upDown, ite_true]
    constructor <;> constructor <;> intro h <;> linarith

theorem turn_im (x : ℝ) : (turn x).im = -Real.sin x := by
  unfold turn
  rw [Complex.sub_im, Complex.ofReal_im, Complex.mul_im, Complex.I_re, Complex.I_im, Complex.ofReal_re,
    Complex.ofReal_im]
  ring

/-- No one strength serves the record's contact: a twenty-fourth of a half turn is not a whole turn. -/
theorem record_no_one_strength {τ : Type} [DecidableEq τ] (Q : ℝ) (g : Bool → Bool → ℝ) (c : ℂ) {X : Bool → τ}
    (hX : X true = X false) :
    contactOn Encounter.colour (fun _ _ => Q) (Real.pi / 24) X ≠ c • meetOn Encounter.colour g X := fun h => by
  have t := no_one_strength Encounter.colour ThreeAtSite.colour_mul_self colour_trace Q (Real.pi / 24) g c hX h
  have im := congrArg Complex.im t
  rw [turn_im, Complex.one_im] at im
  have pos : 0 < Real.sin (Real.pi / 24) :=
    Real.sin_pos_of_pos_of_lt_pi (by positivity) (by linarith [Real.pi_pos])
  linarith

end Record

/-! ## Planted false forms: each is refused -/

/- PLANTED FALSE (must fail): in the signed kind the contact meets at the charge itself.
theorem contactOn_kind_planted {κ τ : Type} [Fintype κ] [DecidableEq κ] [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ)
    (hC : C * C = 1) (ht : C.trace = 0) (Q : κ → κ → ℝ) (θ : ℝ) {X : κ → τ} (hQ : SiteEven Q X) {v : (κ → Fin 2) → ℂ}
    (h : SiteKind (((-1 : ℝ) : ℝ) : ℂ) X v) :
    contactOn C Q θ X *ᵥ v = meetOn C (fun j k => θ * (Q j k - (1 - 1) / 2)) X *ᵥ v :=
  by with_reducible exact contactOn_kind C hC ht Q θ (Or.inr rfl) hQ h
-/

/- PLANTED FALSE (must fail): in the even kind the contact meets at the charge less one.
theorem contact_even_planted {κ τ : Type} [Fintype κ] [DecidableEq κ] [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ)
    (hC : C * C = 1) (ht : C.trace = 0) (Q : κ → κ → ℝ) (θ : ℝ) {X : κ → τ} (hQ : SiteEven Q X) {v : (κ → Fin 2) → ℂ}
    (h : SiteKind (((1 : ℝ) : ℝ) : ℂ) X v) :
    contactOn C Q θ X *ᵥ v = meetOn C (fun j k => θ * (Q j k - (1 - -1) / 2)) X *ᵥ v :=
  by with_reducible exact contactOn_kind C hC ht Q θ (Or.inl rfl) hQ h
-/

/- PLANTED FALSE (must fail): on a line with no trace condition the two spins of the singlet are opposite.
theorem det_line_planted (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) : C.det = -1 :=
  det_line C hC (by simp)
-/

/- PLANTED FALSE (must fail): the contact is the ruled meeting at the charge on every state of two walkers.
theorem contact_any_planted {ι G : Type} [AddCommGroup G] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1)
    (ht : C.trace = 0) (Q : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (i : ι) (l : List (Pulse ι G n))
    (Φ : Places Bool n → (Bool → ι) → (Bool → Fin 2) → ℂ) (X : Places Bool n) :
    contactWalk C Q z q l Φ X (fun _ => i) = ruledWalk C Q z q l Φ X fun _ => i :=
  contact_walk_two C hC ht Q z q i l Φ X
-/

/- PLANTED FALSE (must fail): the even part at the charge less one, and the signed part at the charge.
theorem contact_walk_two_planted {ι G : Type} [AddCommGroup G] {n : ℕ} (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1)
    (ht : C.trace = 0) (Q : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (i : ι) (l : List (Pulse ι G n))
    (Φ : Places Bool n → (Bool → ι) → (Bool → Fin 2) → ℂ) (X : Places Bool n) : contactWalk C Q z q l Φ X (fun _ => i)
      = ruledWalk C (fun i j => Q i j - 1) z q l (twoPart 1 Φ) X (fun _ => i)
        + ruledWalk C Q z q l (twoPart (-1) Φ) X fun _ => i :=
  by with_reducible exact contact_walk_two C hC ht Q z q i l Φ X
-/

/- PLANTED FALSE (must fail): the two walks are one wherever the walkers stand, whatever their words.
theorem contact_words_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [AddCommGroup G] {n : ℕ}
    (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (ht : C.trace = 0) (Q : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (w : κ → ι) {e : ℝ} (he : e = 1 ∨ e = -1) (ε : Equiv.Perm κ → ℂ)
    (hε : ∀ j k, j ≠ k → ε (Equiv.swap j k) = ((e : ℝ) : ℂ)) (l : List (Pulse ι G n))
    (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (hΦ : KindOf ε Φ) (X : Places κ n) :
    contactWalk C Q z q l Φ X w = ruledWalk C (fun i j => Q i j - (1 - e) / 2) z q l Φ X w :=
  contact_walk_kind C hC ht Q z q (w _) he ε hε l Φ hΦ X
-/

/- PLANTED FALSE (must fail): the signed kind's number counts each pair twice.
theorem meet_signed_planted {κ τ : Type} [Fintype κ] [DecidableEq κ] [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ)
    (hC : C * C = 1) (ht : C.trace = 0) (g : κ → κ → ℝ) (X : κ → τ) {v : (κ → Fin 2) → ℂ} (h : SiteKind (-1) X v) :
    meetOn C g X *ᵥ v = turn (-(Paid5.encounter g X)) • v :=
  by with_reducible exact meet_signed C hC ht g X h
-/

/- PLANTED FALSE (must fail): the meeting is one number for each pair in the even kind too.
theorem meet_even_planted {κ τ : Type} [Fintype κ] [DecidableEq κ] [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ)
    (hC : C * C = 1) (ht : C.trace = 0) (g : κ → κ → ℝ) (X : κ → τ) {v : (κ → Fin 2) → ℂ} (h : SiteKind 1 X v) :
    meetOn C g X *ᵥ v = turn (-(paired g X)) • v :=
  meet_signed C hC ht g X h
-/

/- PLANTED FALSE (must fail): one strength serves both kinds at a contact of no strength alone.
theorem no_one_strength_planted {τ : Type} [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1)
    (ht : C.trace = 0) (Q θ : ℝ) (g : Bool → Bool → ℝ) (c : ℂ) {X : Bool → τ} (hX : X true = X false)
    (h : contactOn C (fun _ _ => Q) θ X = c • meetOn C g X) : θ = 0 :=
  no_one_strength C hC ht Q θ g c hX h
-/

/- PLANTED FALSE (must fail): the up quarks' two numbers are the down quarks'.
theorem record_constants_planted (c : ℝ) (b : Bool) :
    (Real.pi / 24 * upDown b = c * (upDown b * upDown b) ↔ c = if b then -(Real.pi / 8) else Real.pi / 16) := by
  cases b
  · simp only [upDown, Bool.false_eq_true, ite_false]
    constructor <;> intro h <;> linarith
  · simp only [upDown, ite_true]
    constructor <;> intro h <;> linarith
-/

end

end CIRISHolon.CrewContact
