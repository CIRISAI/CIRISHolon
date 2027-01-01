/-
# Which state of the walkers rests

`CrewReader.lean` gives the beat on walkers that are alike: one reader is between them, it is read off at the beat's
end, and the next beat starts with a fresh one. This file takes that beat as a step on the walkers' places, words and
spins, in one state or in a mixture of states, and finds what is the same after the step as before it.

## PROVED

1. THE BEAT IS A MEAN OF TWO REVERSIBLE STEPS. Where the readers start as one and are read off at the end, the beat is
   the walk with every spin turning one way, at one weight, and the walk with every spin turning the other way, at the
   other (`beat_is_mean`). With a fresh reader the weights are one half each (`fresh_half`).
2. WHAT RESTS. With a fresh reader a state of the walkers is the same after the beat if and only if both of those walks
   leave it as it is (`rests_fresh_iff`). It is a fact of every mixture of reversible steps (`rests_iff`).
3. THE EVEN STATE RESTS. The even state of a kind is every state of that kind, each with one weight (`evenState`). It is
   the same after the beat (`even_rests`), and after any run of beats, each in its own field and along its own hops
   (`even_rests_run`): at every number of walkers from one up, on the torus of every side, and for every table of
   angles, strengths and charges. Every reversible step that keeps the kind leaves it as it is (`even_rests_step`).
4. IT ANSWERS NO PUSH. Whatever fields are put on the links, at whichever beats and however strong, every reading of the
   walkers' places, words and spins is what it is with no field (`no_answer`).
5. IT IS THERE, AND IT IS NOT STILL. It is there as soon as the kind has a state (`even_ne_zero`). For a walker alone it
   is every state with one weight (`even_lone`), and every reading that is not nothing has a spread in it
   (`lone_spread`).
6. ONE READER FOR EACH WORD. The even state rests there too, at any weights over the words' marks
   (`even_rests_by_word`).
7. A READER KEPT FOR GOOD. With one reader that is never read off, and the walkers in one of its marks, the beat is one
   reversible step, and what rests is what that one step leaves as it is (`rests_kept_iff`).
8. A MODE OF TWO STATES KEEPS ONLY ITS EVEN STATE. Where two steps on two states do not pass each other, what passes
   both is one weight for each of the two (`even_on_a_mode`).

## WHAT THIS DOES NOT GIVE

* Which other states of the walkers rest. 2 is that question in one line.
* How many beats a state takes to come to rest.
* A state that rests and answers a push. On the beat with a fresh reader it is none of the even states.

## RELATIONAL

The thing is a crew and the one reader between its walkers. A reader that is read off and made fresh at every beat turns
the crew one way or the other, half and half. The even state favours nothing: it stands through both, and a push finds
nothing in it to move.

## CREDIT

The beat and its reader: HAND-9 (`conformance/unify/HAND9_STAKE.md`). The mean of two walks is KEPT-READ-1's for one
walker (`conformance/unify/KEPT_READ1_STAKE.md`, "the even mixture of two walks") and `CrewReader.as_one_mean`'s for a
crew. That the even state is unchanged by every reversible step and has no answer to a small kick is the record's own
line for two labelled walkers: `conformance/unify/reader_explore/kinetic/REPORT.md`, section 5, item 5. That what rests
under such a mixture is what passes every step in it: A. Arias, A. Gheondea and S. Gudder (2002), D. W. Kribs (2003).
Mixtures of reversible steps that keep the even state: L. J. Landau and R. F. Streater (1993). The answer of a state at
rest to a push: R. Kubo (1957).
-/
import Mathlib
import CIRISHolon.CrewReader

namespace CIRISHolon.CrewRest

open Matrix Complex
open CIRISHolon.StraightLine CIRISHolon.LinkField CIRISHolon.LinkMeet CIRISHolon.LinkCrew CIRISHolon.CrewMeet
open CIRISHolon.CrewBeat CIRISHolon.CrewSectors CIRISHolon.CrewReader

noncomputable section

/-! ## 1. What rests under a mixture of reversible steps -/

section Mixture

variable {A I : Type} [Fintype A] [DecidableEq A] [Fintype I]

/-- The sum of the squared sizes of a matrix's entries. -/
def sizes (M : Matrix A A ℂ) : ℝ := ∑ t, ∑ s, ‖M s t‖ ^ 2

omit [DecidableEq A] in
theorem sizes_trace (M : Matrix A A ℂ) : ((sizes M : ℝ) : ℂ) = (Mᴴ * M).trace := by
  simp only [sizes, Matrix.trace, Matrix.diag_apply, Matrix.mul_apply, Matrix.conjTranspose_apply, Complex.ofReal_sum]
  refine Finset.sum_congr rfl fun t _ => Finset.sum_congr rfl fun s _ => ?_
  rw [Complex.star_def, Complex.conj_mul', Complex.ofReal_pow]

omit [DecidableEq A] in
theorem sizes_nonneg (M : Matrix A A ℂ) : 0 ≤ sizes M :=
  Finset.sum_nonneg fun _ _ => Finset.sum_nonneg fun _ _ => by positivity

omit [DecidableEq A] in
theorem of_sizes_zero (M : Matrix A A ℂ) (h : sizes M = 0) : M = 0 := by
  ext s t
  have h1 := (Finset.sum_eq_zero_iff_of_nonneg fun t _ => Finset.sum_nonneg fun s _ => by positivity).mp h t
    (Finset.mem_univ t)
  have h2 := (Finset.sum_eq_zero_iff_of_nonneg fun s _ => by positivity).mp h1 s (Finset.mem_univ s)
  simpa using h2

/-- A reversible step keeps the sizes. -/
theorem step_trace (U ρ : Matrix A A ℂ) (hU : Uᴴ * U = 1) :
    ((U * ρ * Uᴴ)ᴴ * (U * ρ * Uᴴ)).trace = (ρᴴ * ρ).trace := by
  have e : (U * ρ * Uᴴ)ᴴ * (U * ρ * Uᴴ) = U * (ρᴴ * ρ * Uᴴ) := by
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose]
    calc U * (ρᴴ * Uᴴ) * (U * ρ * Uᴴ) = U * ρᴴ * (Uᴴ * U) * ρ * Uᴴ := by simp only [Matrix.mul_assoc]
      _ = U * (ρᴴ * ρ * Uᴴ) := by rw [hU, Matrix.mul_one]; simp only [Matrix.mul_assoc]
  rw [e, Matrix.trace_mul_comm, Matrix.mul_assoc, hU, Matrix.mul_one]

/-- **WHAT RESTS UNDER A MIXTURE OF REVERSIBLE STEPS IS WHAT EVERY ONE OF THEM LEAVES AS IT IS**: each step is taken
    with a weight above zero, and the weights add up to one. -/
theorem rests_iff (p : I → ℝ) (hp : ∀ i, 0 < p i) (h1 : ∑ i, p i = 1) (U : I → Matrix A A ℂ)
    (hU : ∀ i, (U i)ᴴ * U i = 1) (ρ : Matrix A A ℂ) :
    (∑ i, ((p i : ℝ) : ℂ) • (U i * ρ * (U i)ᴴ)) = ρ ↔ ∀ i, U i * ρ = ρ * U i := by
  constructor
  · intro h
    have star_h : ∑ i, ((p i : ℝ) : ℂ) • (U i * ρ * (U i)ᴴ)ᴴ = ρᴴ := by
      conv_rhs => rw [← h]
      rw [Matrix.conjTranspose_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Matrix.conjTranspose_smul, Complex.star_def, Complex.conj_ofReal]
    have a1 : ∑ i, ((p i : ℝ) : ℂ) * (ρᴴ * (U i * ρ * (U i)ᴴ)).trace = (ρᴴ * ρ).trace := by
      conv_rhs => rw [← h, Matrix.mul_sum, Matrix.trace_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Matrix.mul_smul, Matrix.trace_smul, smul_eq_mul, h]
    have a2 : ∑ i, ((p i : ℝ) : ℂ) * ((U i * ρ * (U i)ᴴ)ᴴ * ρ).trace = (ρᴴ * ρ).trace := by
      conv_rhs => rw [← star_h, Matrix.sum_mul, Matrix.trace_sum]
      refine Finset.sum_congr rfl fun i _ => ?_
      rw [Matrix.smul_mul, Matrix.trace_smul, smul_eq_mul]
    have one : ∑ i, ((p i : ℝ) : ℂ) = 1 := by rw [← Complex.ofReal_sum, h1, Complex.ofReal_one]
    have total : ∑ i, p i * sizes (U i * ρ * (U i)ᴴ - ρ) = 0 := by
      apply Complex.ofReal_injective
      rw [Complex.ofReal_sum, Complex.ofReal_zero]
      have term : ∀ i, ((p i * sizes (U i * ρ * (U i)ᴴ - ρ) : ℝ) : ℂ)
          = ((p i : ℝ) : ℂ) * (ρᴴ * ρ).trace - ((p i : ℝ) : ℂ) * ((U i * ρ * (U i)ᴴ)ᴴ * ρ).trace
            - ((p i : ℝ) : ℂ) * (ρᴴ * (U i * ρ * (U i)ᴴ)).trace + ((p i : ℝ) : ℂ) * (ρᴴ * ρ).trace := fun i => by
        rw [Complex.ofReal_mul, sizes_trace, Matrix.conjTranspose_sub, Matrix.sub_mul, Matrix.mul_sub, Matrix.mul_sub,
          Matrix.trace_sub, Matrix.trace_sub, Matrix.trace_sub, step_trace _ _ (hU i)]
        ring
      simp only [term]
      rw [Finset.sum_add_distrib, Finset.sum_sub_distrib, Finset.sum_sub_distrib, a1, a2, ← Finset.sum_mul, one]
      ring
    intro i
    have h0 := (Finset.sum_eq_zero_iff_of_nonneg fun i _ => mul_nonneg (hp i).le (sizes_nonneg _)).mp total i
      (Finset.mem_univ i)
    have h2 := sub_eq_zero.mp (of_sizes_zero _ ((mul_eq_zero.mp h0).resolve_left (hp i).ne'))
    calc U i * ρ = U i * ρ * ((U i)ᴴ * U i) := by rw [hU i, Matrix.mul_one]
      _ = (U i * ρ * (U i)ᴴ) * U i := by simp only [Matrix.mul_assoc]
      _ = ρ * U i := by rw [h2]
  · intro h
    have e : ∀ i, U i * ρ * (U i)ᴴ = ρ := fun i => by
      rw [h i, Matrix.mul_assoc, _root_.mul_eq_one_comm.mp (hU i), Matrix.mul_one]
    simp only [e]
    rw [← Finset.sum_smul, ← Complex.ofReal_sum, h1, Complex.ofReal_one, one_smul]

/-- **A reversible step that keeps what a projector keeps leaves the projector as it is.** -/
theorem kept_projector (U P : Matrix A A ℂ) (hU : Uᴴ * U = 1) (hP : P * P = P) (hH : Pᴴ = P)
    (hK : P * (U * P) = U * P) : U * P * Uᴴ = P := by
  have pe : P * (U * P * Uᴴ) = U * P * Uᴴ := by rw [← Matrix.mul_assoc, hK]
  have eh : (U * P * Uᴴ)ᴴ = U * P * Uᴴ := by
    rw [Matrix.conjTranspose_mul, Matrix.conjTranspose_mul, Matrix.conjTranspose_conjTranspose, hH, Matrix.mul_assoc]
  have ep : U * P * Uᴴ * P = U * P * Uᴴ := by
    have h := congrArg Matrix.conjTranspose pe
    rwa [Matrix.conjTranspose_mul, eh, hH] at h
  have ee : U * P * Uᴴ * (U * P * Uᴴ) = U * P * Uᴴ := by
    calc U * P * Uᴴ * (U * P * Uᴴ) = U * P * (Uᴴ * U) * P * Uᴴ := by simp only [Matrix.mul_assoc]
      _ = U * (P * P) * Uᴴ := by rw [hU, Matrix.mul_one]; simp only [Matrix.mul_assoc]
      _ = U * P * Uᴴ := by rw [hP]
  have tr : (U * P * Uᴴ).trace = P.trace := by
    rw [Matrix.trace_mul_comm, ← Matrix.mul_assoc, hU, Matrix.one_mul]
  have z : sizes (U * P * Uᴴ - P) = 0 := by
    apply Complex.ofReal_injective
    rw [sizes_trace, Matrix.conjTranspose_sub, eh, hH, Matrix.sub_mul, Matrix.mul_sub, Matrix.mul_sub, ee, ep, pe, hP,
      Matrix.trace_sub, Matrix.trace_sub, Matrix.trace_sub, tr]
    simp
  exact sub_eq_zero.mp (of_sizes_zero _ z)

end Mixture

/-! ## 2. The walk with no reader keeps every product -/

section Products

/-- The turn of an angle has size one. -/
theorem turn_star (x : ℝ) : star (CrewMeet.turn x) * CrewMeet.turn x = 1 := by
  have h : ((Real.cos x : ℝ) : ℂ) ^ 2 + ((Real.sin x : ℝ) : ℂ) ^ 2 = 1 := by
    rw [← Complex.ofReal_pow, ← Complex.ofReal_pow, ← Complex.ofReal_add, Real.cos_sq_add_sin_sq, Complex.ofReal_one]
  simp only [CrewMeet.turn, star_sub, star_mul', Complex.star_def, Complex.conj_ofReal, Complex.conj_I]
  linear_combination h + (-(((Real.sin x : ℝ) : ℂ) ^ 2)) * Complex.I_sq

theorem half_herm (C : Matrix (Fin 2) (Fin 2) ℂ) (hH : Cᴴ = C) (b : Bool) : (half C b)ᴴ = half C b := by
  simp only [half, Matrix.conjTranspose_smul, Matrix.conjTranspose_add, Matrix.conjTranspose_one, hH,
    Complex.star_def, Complex.conj_ofReal, map_div₀, map_one, map_ofNat]

theorem markRead_unit (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (θ : ℝ) (m : Bool) :
    (markRead C θ m)ᴴ * markRead C θ m = 1 := by
  have h : ((Real.cos θ : ℝ) : ℂ) ^ 2 + ((Real.sin θ : ℝ) : ℂ) ^ 2 = 1 := by
    rw [← Complex.ofReal_pow, ← Complex.ofReal_pow, ← Complex.ofReal_add, Real.cos_sq_add_sin_sq, Complex.ofReal_one]
  have hs : ((CrewMeet.sg m : ℝ) : ℂ) ^ 2 = 1 := by
    rw [← Complex.ofReal_pow, sq, sg_sq, Complex.ofReal_one]
  have e : (markRead C θ m)ᴴ
      = ((Real.cos θ : ℝ) : ℂ) • 1 + (I * ((Real.sin θ : ℝ) : ℂ) * ((CrewMeet.sg m : ℝ) : ℂ)) • C := by
    simp only [markRead, Matrix.conjTranspose_sub, Matrix.conjTranspose_smul, Matrix.conjTranspose_one, hH, star_mul',
      Complex.star_def, Complex.conj_ofReal, Complex.conj_I, neg_mul, neg_smul, sub_neg_eq_add]
  rw [e, markRead]
  simp only [add_mul, mul_sub, Matrix.smul_mul, Matrix.mul_smul, Matrix.one_mul, Matrix.mul_one, hC, smul_smul]
  have f : ((Real.cos θ : ℝ) : ℂ) * ((Real.cos θ : ℝ) : ℂ) - (I * ((Real.sin θ : ℝ) : ℂ) * ((CrewMeet.sg m : ℝ) : ℂ))
      * (I * ((Real.sin θ : ℝ) : ℂ) * ((CrewMeet.sg m : ℝ) : ℂ)) = 1 := by
    linear_combination h - ((Real.sin θ : ℝ) : ℂ) ^ 2 * ((CrewMeet.sg m : ℝ) : ℂ) ^ 2 * Complex.I_sq
      + ((Real.sin θ : ℝ) : ℂ) ^ 2 * hs
  calc _ = (((Real.cos θ : ℝ) : ℂ) * ((Real.cos θ : ℝ) : ℂ) - (I * ((Real.sin θ : ℝ) : ℂ) * ((CrewMeet.sg m : ℝ) : ℂ))
      * (I * ((Real.sin θ : ℝ) : ℂ) * ((CrewMeet.sg m : ℝ) : ℂ))) • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by module
    _ = 1 := by rw [f, one_smul]

variable {κ : Type} [Fintype κ]

theorem tens_conj {σ : Type} (M : κ → Matrix σ σ ℂ) : (tens M)ᴴ = tens fun k => (M k)ᴴ := by
  ext s t
  simp only [Matrix.conjTranspose_apply, tens_apply]
  exact map_prod (starRingEnd ℂ) _ _

variable [DecidableEq κ]

/-- A number for every choice of a value of the line for each walker, as a matrix on the spins alone. -/
def lineSum (C : Matrix (Fin 2) (Fin 2) ℂ) (f : (κ → Bool) → ℂ) : Matrix (κ → Fin 2) (κ → Fin 2) ℂ :=
  ∑ ε : κ → Bool, f ε • tens fun k => half C (ε k)

theorem lineSum_one (C : Matrix (Fin 2) (Fin 2) ℂ) : lineSum C (fun _ : κ → Bool => 1) = 1 := by
  have h : lineSum C (fun _ : κ → Bool => 1) = tens fun _ : κ => ∑ b, half C b := by
    ext s t
    simp only [lineSum, Matrix.sum_apply, Matrix.smul_apply, tens_apply, smul_eq_mul, one_mul]
    rw [Fintype.prod_sum]
  rw [h]
  simp only [Fintype.sum_bool]
  have e : (fun _ : κ => half C true + half C false) = fun _ : κ => (1 : Matrix (Fin 2) (Fin 2) ℂ) :=
    funext fun _ => (add_comm _ _).trans (half_whole C)
  rw [e, tens_one]

theorem lineSum_mul (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (f g : (κ → Bool) → ℂ) :
    lineSum C f * lineSum C g = lineSum C fun ε => f ε * g ε := by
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
  unfold lineSum
  rw [Matrix.sum_mul]
  refine Finset.sum_congr rfl fun ε _ => ?_
  rw [Matrix.mul_sum, Finset.sum_eq_single ε]
  · rw [Matrix.smul_mul, Matrix.mul_smul, same, smul_smul]
  · intro ε' _ h
    rw [Matrix.smul_mul, Matrix.mul_smul, apart ε ε' h, smul_zero, smul_zero]
  · intro h
    exact absurd (Finset.mem_univ _) h

theorem lineSum_herm (C : Matrix (Fin 2) (Fin 2) ℂ) (hH : Cᴴ = C) (f : (κ → Bool) → ℂ) :
    (lineSum C f)ᴴ = lineSum C fun ε => star (f ε) := by
  unfold lineSum
  rw [Matrix.conjTranspose_sum]
  refine Finset.sum_congr rfl fun ε _ => ?_
  rw [Matrix.conjTranspose_smul, tens_conj]
  simp only [half_herm C hH]

/-- **The rule where every reader is in a mark is reversible**: its mirror undoes it. -/
theorem markRule_unit {τ ι : Type} [DecidableEq τ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C)
    (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (X : κ → τ) (w : κ → ι) :
    (markRule C ϑ g m X w)ᴴ * markRule C ϑ g m X w = 1 := by
  have reads : (tens fun k => markRead C (ϑ (w k)) (m k))ᴴ * (tens fun k => markRead C (ϑ (w k)) (m k)) = 1 := by
    rw [tens_conj, tens_mul]
    simp only [markRead_unit C hC hH]
    exact tens_one
  show ((tens fun k => markRead C (ϑ (w k)) (m k))
        * lineSum C fun ε => CrewMeet.turn (e2 (fun j k => g (w j) (w k)) X ε))ᴴ
      * ((tens fun k => markRead C (ϑ (w k)) (m k))
        * lineSum C fun ε => CrewMeet.turn (e2 (fun j k => g (w j) (w k)) X ε)) = 1
  rw [Matrix.conjTranspose_mul, Matrix.mul_assoc, ← Matrix.mul_assoc _ (tens _) (lineSum C _), reads, Matrix.one_mul,
    lineSum_herm C hH, lineSum_mul C hC]
  simp only [turn_star]
  exact lineSum_one C

/-- One walker's matrix, moved to the other side of a product. -/
theorem own_star {σ : Type} [Fintype σ] [DecidableEq σ] (k : κ) (M : Matrix σ σ ℂ) (v v' : (κ → σ) → ℂ) :
    star (own k M v) ⬝ᵥ v' = star v ⬝ᵥ own k Mᴴ v' := by
  rw [← tens_single, ← tens_single, Matrix.star_mulVec, ← Matrix.dotProduct_mulVec, tens_conj]
  congr 3
  funext j
  by_cases hj : j = k
  · subst hj
    rw [Function.update_self, Function.update_self]
  · rw [Function.update_of_ne hj, Function.update_of_ne hj, Matrix.conjTranspose_one]

/-- Two walkers' parts of one hop, one from behind and one from ahead, have no product between them. -/
theorem parts_product (k : κ) (P Q : Matrix (Fin 2) (Fin 2) ℂ) (hP : Pᴴ = P) (hQ : Qᴴ = Q) (pp : P * P = P)
    (qq : Q * Q = Q) (pq : P * Q = 0) (qp : Q * P = 0) (x y x' y' : (κ → Fin 2) → ℂ) :
    star (own k P x + own k Q y) ⬝ᵥ (own k P x' + own k Q y') = star x ⬝ᵥ own k P x' + star y ⬝ᵥ own k Q y' := by
  rw [star_add, add_dotProduct, dotProduct_add, dotProduct_add, own_star, own_star, own_star, own_star, hP, hQ,
    own_mul, own_mul, own_mul, own_mul, pp, qq, pq, qp, own_zero, own_zero, dotProduct_zero, dotProduct_zero, add_zero,
    zero_add]

theorem proj_herm (a : Axis) (b : Bool) : (Encounter.spinProj a b)ᴴ = Encounter.spinProj a b := by
  ext i j
  fin_cases a <;> cases b <;> fin_cases i <;> fin_cases j <;> norm_num [Encounter.spinProj, Encounter.pauli]

variable {ι G : Type} [Fintype ι] [AddCommGroup G] {n : ℕ} [NeZero n]

/-- The product of two states of the walkers' places, words and spins. -/
def product (Φ Ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : ℂ := ∑ X, ∑ w, star (Φ X w) ⬝ᵥ Ψ X w

omit [Fintype κ] [NeZero n] in
theorem tmove_back (a : Axis) (m : ℤ) (y : TSite n) : tmove a (-m) (tmove a m y) = y := by
  rw [tmove_tmove, add_neg_cancel, tmove_zero]

omit [Fintype κ] [NeZero n] in
theorem tmove_forth (a : Axis) (m : ℤ) (y : TSite n) : tmove a m (tmove a (-m) y) = y := by
  rw [tmove_tmove, neg_add_cancel, tmove_zero]

/-- One walker moved, as an exchange of the places. -/
def moveOne (a : Axis) (m : ℤ) (k : κ) : Places κ n ≃ Places κ n where
  toFun := fun X => Function.update X k (tmove a m (X k))
  invFun := fun X => Function.update X k (tmove a (-m) (X k))
  left_inv := fun X => by
    show Function.update (Function.update X k _) k (tmove a (-m) (Function.update X k (tmove a m (X k)) k)) = X
    rw [Function.update_self, Function.update_idem, tmove_back, Function.update_eq_self]
  right_inv := fun X => by
    show Function.update (Function.update X k _) k (tmove a m (Function.update X k (tmove a (-m) (X k)) k)) = X
    rw [Function.update_self, Function.update_idem, tmove_forth, Function.update_eq_self]

/-- **One walker's hop keeps every product**, in every field on the links. -/
theorem hop_product (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis)
    (m : ℕ) (k : κ) (Φ Ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    product (crewHop (wordCrew (spinsOnly κ) z q) u a m k Φ) (crewHop (wordCrew (spinsOnly κ) z q) u a m k Ψ)
      = product Φ Ψ := by
  have point : ∀ X w, star (crewHop (wordCrew (spinsOnly κ) z q) u a m k Φ X w)
        ⬝ᵥ crewHop (wordCrew (spinsOnly κ) z q) u a m k Ψ X w
      = star (Φ (moveOne a (-(m : ℤ)) k X) w) ⬝ᵥ own k (Encounter.spinProj a true) (Ψ (moveOne a (-(m : ℤ)) k X) w)
        + star (Φ (moveOne a (m : ℤ) k X) w) ⬝ᵥ own k (Encounter.spinProj a false) (Ψ (moveOne a (m : ℤ) k X) w) := by
    intro X w
    show star (own k (Encounter.spinProj a true) (z _ • Φ (moveOne a (-(m : ℤ)) k X) w)
          + own k (Encounter.spinProj a false) (z _ • Φ (moveOne a (m : ℤ) k X) w))
        ⬝ᵥ (own k (Encounter.spinProj a true) (z _ • Ψ (moveOne a (-(m : ℤ)) k X) w)
          + own k (Encounter.spinProj a false) (z _ • Ψ (moveOne a (m : ℤ) k X) w)) = _
    rw [parts_product k _ _ (proj_herm a true) (proj_herm a false) (spinProj_sq a true) (spinProj_sq a false)
      (spinProj_off a true) (spinProj_off a false)]
    have unit : ∀ (h : G) (M : Matrix (Fin 2) (Fin 2) ℂ) (v v' : (κ → Fin 2) → ℂ),
        star (z h • v) ⬝ᵥ own k M (z h • v') = star v ⬝ᵥ own k M v' := by
      intro h M v v'
      rw [own_smul, star_smul, smul_dotProduct, dotProduct_smul, smul_smul, hz, one_smul]
    rw [unit, unit]
  unfold product
  simp only [point]
  simp only [Finset.sum_add_distrib]
  rw [Equiv.sum_comp (moveOne a (-(m : ℤ)) k)
      fun X => ∑ w, star (Φ X w) ⬝ᵥ own k (Encounter.spinProj a true) (Ψ X w),
    Equiv.sum_comp (moveOne a (m : ℤ) k) fun X => ∑ w, star (Φ X w) ⬝ᵥ own k (Encounter.spinProj a false) (Ψ X w),
    ← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun X _ => ?_
  rw [← Finset.sum_add_distrib]
  refine Finset.sum_congr rfl fun w _ => ?_
  rw [← dotProduct_add, own_sum, spinProj_whole, own_one]

/-- Steps that each keep every product keep it along a list. -/
theorem fold_product {σ : Type} (T : σ → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ)
      → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ)) (h : ∀ s Φ Ψ, product (T s Φ) (T s Ψ) = product Φ Ψ) :
    ∀ (l : List σ) Φ Ψ, product (l.foldl (fun Φ s => T s Φ) Φ) (l.foldl (fun Φ s => T s Φ) Ψ) = product Φ Ψ
  | [], _, _ => rfl
  | s :: l, Φ, Ψ => (fold_product T h l (T s Φ) (T s Ψ)).trans (h s Φ Ψ)

/-- **THE WALK WITH NO READER KEEPS EVERY PRODUCT**, at every number of walkers, on the torus of every side, in every
    field on its links, for every table of angles, strengths and charges, and along every list of hops. -/
theorem walk_product (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (m : κ → Bool) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G)
    (l : List SubStep) (Φ Ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    product (markWalk C ϑ g m z q ks u l Φ) (markWalk C ϑ g m z q ks u l Ψ) = product Φ Ψ := by
  refine fold_product (crewStep (wordCrew (spinsOnly κ) z q) (wordwise fun X w v => markRule C ϑ g m X w *ᵥ v) ks u)
    (fun s Φ Ψ => ?_) l Φ Ψ
  have rule : ∀ Φ Ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ,
      product (crewRule (wordwise fun X w v => markRule C ϑ g m X w *ᵥ v) Φ)
        (crewRule (wordwise fun X w v => markRule C ϑ g m X w *ᵥ v) Ψ) = product Φ Ψ := by
    intro Φ Ψ
    refine Finset.sum_congr rfl fun X _ => Finset.sum_congr rfl fun w _ => ?_
    show star (markRule C ϑ g m X w *ᵥ Φ X w) ⬝ᵥ (markRule C ϑ g m X w *ᵥ Ψ X w) = _
    rw [Matrix.star_mulVec, ← Matrix.dotProduct_mulVec, Matrix.mulVec_mulVec, markRule_unit C hC hH, Matrix.one_mulVec]
  exact (rule _ _).trans (fold_product (fun k => crewHop (wordCrew (spinsOnly κ) z q) u s.axis s.size k)
    (fun k Φ Ψ => hop_product z hz q u _ _ k Φ Ψ) ks Φ Ψ)

end Products

/-! ## 3. The walk as one matrix -/

section AsMatrix

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [AddCommGroup G] {n : ℕ}

/-- A place, a word and a spin for each walker. -/
abbrev St (κ : Type) (n : ℕ) (ι : Type) := Places κ n × (κ → ι) × (κ → Fin 2)

/-- A state of the walkers as one list of numbers … -/
def flat (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : St κ n ι → ℂ := fun s => Φ s.1 s.2.1 s.2.2

/-- … and back. -/
def unflat (v : St κ n ι → ℂ) : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ := fun X w σ => v (X, w, σ)

omit [Fintype κ] [DecidableEq κ] in
theorem flat_unflat (v : St κ n ι → ℂ) : flat (unflat v) = v := rfl

/-- A map of the states that passes sums and numbers. -/
structure Linear (T : (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ)) :
    Prop where
  add : ∀ Φ Ψ, T (Φ + Ψ) = T Φ + T Ψ
  smul : ∀ (c : ℂ) Φ, T (c • Φ) = c • T Φ

/-- The walk of a sum is the sum of the walks, for every rule that passes sums. -/
theorem walk_sum {W : Type} [AddCommGroup W] [Module ℂ W] (S : Spins κ W) (z : AddChar G ℂ) (q : κ → ι → ℤ)
    (K₀ : Places κ n → (κ → ι) → W → W) (hK : ∀ X w v v', K₀ X w (v + v') = K₀ X w v + K₀ X w v') (ks : List κ)
    (u : TLinks n G) : ∀ (l : List SubStep) (Ψ Φ : Places κ n → (κ → ι) → W),
      crewWalk (wordCrew S z q) (wordwise K₀) ks u l (Ψ + Φ)
        = crewWalk (wordCrew S z q) (wordwise K₀) ks u l Ψ + crewWalk (wordCrew S z q) (wordwise K₀) ks u l Φ
  | [], _, _ => rfl
  | s :: l, Ψ, Φ => by
    have hop : ∀ k (Ψ Φ : Places κ n → (κ → ι) → W), crewHop (wordCrew S z q) u s.axis s.size k (Ψ + Φ)
        = crewHop (wordCrew S z q) u s.axis s.size k Ψ + crewHop (wordCrew S z q) u s.axis s.size k Φ := by
      intro k Ψ Φ
      funext X w
      show (S.spin k).up s.axis (z _ • (Ψ _ w + Φ _ w)) + (S.spin k).dn s.axis (z _ • (Ψ _ w + Φ _ w))
        = (_ + _) + (_ + _)
      rw [smul_add, smul_add, (S.spin k).up_add, (S.spin k).dn_add, add_add_add_comm]
      rfl
    have hops : ∀ (ks : List κ) (Ψ Φ : Places κ n → (κ → ι) → W),
        ks.foldl (fun Φ k => crewHop (wordCrew S z q) u s.axis s.size k Φ) (Ψ + Φ)
          = ks.foldl (fun Φ k => crewHop (wordCrew S z q) u s.axis s.size k Φ) Ψ
            + ks.foldl (fun Φ k => crewHop (wordCrew S z q) u s.axis s.size k Φ) Φ := by
      intro ks
      induction ks with
      | nil => exact fun _ _ => rfl
      | cons k ks ih =>
        intro Ψ Φ
        show ks.foldl _ (crewHop (wordCrew S z q) u s.axis s.size k (Ψ + Φ)) = _
        rw [hop, ih]
        rfl
    have step : crewStep (wordCrew S z q) (wordwise K₀) ks u s (Ψ + Φ)
        = crewStep (wordCrew S z q) (wordwise K₀) ks u s Ψ + crewStep (wordCrew S z q) (wordwise K₀) ks u s Φ := by
      show crewRule _ (ks.foldl _ (Ψ + Φ)) = _
      rw [hops]
      exact funext fun X => funext fun w => hK X w _ _
    show crewWalk (wordCrew S z q) (wordwise K₀) ks u l (crewStep (wordCrew S z q) (wordwise K₀) ks u s (Ψ + Φ)) = _
    rw [step, walk_sum S z q K₀ hK ks u l]
    rfl

theorem markWalk_linear (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (m : κ → Bool) (z : AddChar G ℂ)
    (q : κ → ι → ℤ) (ks : List κ) (u : TLinks n G) (l : List SubStep) : Linear (markWalk C ϑ g m z q ks u l) where
  add := walk_sum (spinsOnly κ) z q _ (fun _ _ v v' => Matrix.mulVec_add _ v v') ks u l
  smul := fun c Φ => walk_mark (spinsOnly κ) z q _ (fun _ _ c v => Matrix.mulVec_smul _ c v) ks u (fun _ _ => c) l
    (fun _ _ _ _ _ => ⟨rfl, rfl⟩) Φ

variable [Fintype ι] [DecidableEq ι] [NeZero n]

/-- **The matrix of a map of the states.** -/
def matrixOf (T : (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ)) :
    Matrix (St κ n ι) (St κ n ι) ℂ := fun s t => flat (T (unflat (Pi.single t 1))) s

theorem matrixOf_mulVec (T : (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ))
    (hT : Linear T) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : matrixOf T *ᵥ flat Φ = flat (T Φ) := by
  let L : (St κ n ι → ℂ) →ₗ[ℂ] (St κ n ι → ℂ) :=
    { toFun := fun v => flat (T (unflat v))
      map_add' := fun v v' => congrArg flat (hT.add (unflat v) (unflat v'))
      map_smul' := fun c v => congrArg flat (hT.smul c (unflat v)) }
  have e : matrixOf T = LinearMap.toMatrix' L := by
    ext s t
    rw [LinearMap.toMatrix'_apply]
    rfl
  rw [e, LinearMap.toMatrix'_mulVec]
  rfl

omit [DecidableEq ι] in
theorem product_flat (Φ Ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) : product Φ Ψ = star (flat Φ) ⬝ᵥ flat Ψ := by
  unfold product
  simp only [dotProduct, Fintype.sum_prod_type]
  rfl

/-- A map that keeps every product is reversible: its mirror undoes it. -/
theorem matrixOf_unit (T : (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ))
    (h : ∀ Φ Ψ, product (T Φ) (T Ψ) = product Φ Ψ) : (matrixOf T)ᴴ * matrixOf T = 1 := by
  ext s t
  have e : ((matrixOf T)ᴴ * matrixOf T) s t
      = star (flat (T (unflat (Pi.single s 1)))) ⬝ᵥ flat (T (unflat (Pi.single t 1))) := rfl
  rw [e, ← product_flat, h, product_flat]
  show star (Pi.single s (1 : ℂ)) ⬝ᵥ (Pi.single t (1 : ℂ) : St κ n ι → ℂ) = _
  rw [dotProduct_single, mul_one, Pi.star_apply, Matrix.one_apply, Pi.single_apply]
  by_cases hst : s = t
  · subst hst
    simp
  · rw [ite_eq_right (Ne.symm hst), ite_eq_right hst, star_zero]

theorem eq_of_mulVec {A : Type} [Fintype A] [DecidableEq A] (M N : Matrix A A ℂ) (h : ∀ v, M *ᵥ v = N *ᵥ v) :
    M = N := by
  ext s t
  have e := congrFun (h (Pi.single t 1)) s
  rwa [Matrix.mulVec_single_one, Matrix.mulVec_single_one] at e

end AsMatrix

/-! ## 4. The even state of a kind -/

section Even

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι : Type} {n : ℕ}

/-- A kind's number is its own mirror: it squares to one. -/
theorem kind_sq (χ : Equiv.Perm κ →* ℂ) (π : Equiv.Perm κ) : χ π * χ π = 1 := by
  refine Equiv.Perm.swap_induction_on π (by rw [map_one, mul_one]) fun f x y _ hf => ?_
  rw [map_mul, mul_mul_mul_comm, hf, mul_one, ← map_mul, Equiv.swap_mul_self, map_one]

theorem kind_inv (χ : Equiv.Perm κ →* ℂ) (π : Equiv.Perm κ) : χ π⁻¹ = χ π := by
  have h : χ π⁻¹ * χ π = 1 := by rw [← map_mul, inv_mul_cancel, map_one]
  calc χ π⁻¹ = χ π⁻¹ * (χ π * χ π) := by rw [kind_sq, mul_one]
    _ = χ π := by rw [← mul_assoc, h, one_mul]

theorem kind_star (χ : Equiv.Perm κ →* ℂ) (π : Equiv.Perm κ) : star (χ π) = χ π := by
  rcases mul_self_eq_one_iff.mp (kind_sq χ π) with h | h <;> rw [h] <;> simp

/-- The walkers exchanged: walker `k` takes the place, the word and the spin of walker `π k`. -/
def moved (π : Equiv.Perm κ) (s : St κ n ι) : St κ n ι := (s.1 ∘ π, s.2.1 ∘ π, s.2.2 ∘ π)

omit [Fintype κ] [DecidableEq κ] in
theorem moved_mul (π τ : Equiv.Perm κ) (s : St κ n ι) : moved π (moved τ s) = moved (τ * π) s := rfl

omit [Fintype κ] [DecidableEq κ] in
theorem moved_one (s : St κ n ι) : moved 1 s = s := rfl

omit [Fintype κ] [DecidableEq κ] in
theorem moved_iff (π : Equiv.Perm κ) (s t : St κ n ι) : moved π s = t ↔ moved π⁻¹ t = s := by
  constructor
  · rintro rfl
    rw [moved_mul, mul_inv_cancel, moved_one]
  · rintro rfl
    rw [moved_mul, inv_mul_cancel, moved_one]

variable [Fintype ι] [DecidableEq ι] [NeZero n]

/-- **THE EVEN STATE OF A KIND**, up to its size: every state of the kind, each with one weight. As a matrix it is the
    mean over the walkers' exchanges, each with the kind's number. -/
def evenState (χ : Equiv.Perm κ →* ℂ) : Matrix (St κ n ι) (St κ n ι) ℂ :=
  fun s t => (Fintype.card (Equiv.Perm κ) : ℂ)⁻¹ * ∑ π, χ π * if moved π s = t then 1 else 0

theorem even_mulVec (χ : Equiv.Perm κ →* ℂ) (v : St κ n ι → ℂ) (s : St κ n ι) :
    (evenState χ *ᵥ v) s = (Fintype.card (Equiv.Perm κ) : ℂ)⁻¹ * ∑ π, χ π * v (moved π s) := by
  show ∑ t, (Fintype.card (Equiv.Perm κ) : ℂ)⁻¹ * (∑ π, χ π * if moved π s = t then 1 else 0) * v t = _
  simp only [Finset.mul_sum, Finset.sum_mul]
  rw [Finset.sum_comm]
  refine Finset.sum_congr rfl fun π _ => ?_
  rw [Finset.sum_eq_single (moved π s)]
  · rw [ite_eq_left rfl, mul_one, mul_assoc]
  · intro t _ ht
    rw [ite_eq_right (Ne.symm ht), mul_zero, mul_zero, zero_mul]
  · exact fun h => absurd (Finset.mem_univ _) h

/-- A state of the kind is left as it is … -/
theorem even_of_kind (χ : Equiv.Perm κ →* ℂ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (h : KindOf χ Φ) :
    evenState χ *ᵥ flat Φ = flat Φ := by
  funext s
  rw [even_mulVec]
  have e : ∀ π : Equiv.Perm κ, χ π * flat Φ (moved π s) = flat Φ s := fun π => by
    show χ π * Φ (s.1 ∘ π) (s.2.1 ∘ π) (s.2.2 ∘ π) = Φ s.1 s.2.1 s.2.2
    rw [h π, ← mul_assoc, kind_sq, one_mul]
  simp only [e, Finset.sum_const, Finset.card_univ, nsmul_eq_mul]
  rw [← mul_assoc, inv_mul_cancel₀ (Nat.cast_ne_zero.mpr Fintype.card_ne_zero), one_mul]

/-- … every state is made one of the kind … -/
theorem even_kind (χ : Equiv.Perm κ →* ℂ) (v : St κ n ι → ℂ) : KindOf χ (unflat (evenState χ *ᵥ v)) := by
  intro τ X w σ
  show (evenState χ *ᵥ v) (moved τ (X, w, σ)) = χ τ * (evenState χ *ᵥ v) (X, w, σ)
  rw [even_mulVec, even_mulVec, mul_left_comm]
  refine congrArg _ ?_
  rw [Finset.mul_sum, ← Equiv.sum_comp (Equiv.mulLeft τ) fun π => χ τ * (χ π * v (moved π (X, w, σ)))]
  refine Finset.sum_congr rfl fun π _ => ?_
  show χ π * v (moved π (moved τ (X, w, σ))) = χ τ * (χ (τ * π) * v (moved (τ * π) (X, w, σ)))
  rw [moved_mul, map_mul, ← mul_assoc, ← mul_assoc, kind_sq, one_mul]

omit [Fintype ι] [NeZero n] in
/-- … and it is its own mirror. So it is the projector on the kind. -/
theorem even_herm (χ : Equiv.Perm κ →* ℂ) : (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ)ᴴ = evenState χ := by
  ext s t
  show star ((Fintype.card (Equiv.Perm κ) : ℂ)⁻¹ * ∑ π, χ π * if moved π t = s then 1 else 0)
    = (Fintype.card (Equiv.Perm κ) : ℂ)⁻¹ * ∑ π, χ π * if moved π s = t then 1 else 0
  rw [star_mul', star_inv₀, star_natCast, star_sum]
  refine congrArg _ ?_
  rw [← Equiv.sum_comp (Equiv.inv (Equiv.Perm κ)) fun π => χ π * if moved π s = t then 1 else 0]
  refine Finset.sum_congr rfl fun π _ => ?_
  show star (χ π * if moved π t = s then 1 else 0) = χ π⁻¹ * if moved π⁻¹ s = t then 1 else 0
  rw [star_mul', kind_star, kind_inv]
  refine congrArg _ ?_
  rw [if_congr (moved_iff π t s) rfl rfl]
  split_ifs <;> simp

theorem even_sq (χ : Equiv.Perm κ →* ℂ) :
    (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ) * evenState χ = evenState χ :=
  eq_of_mulVec _ _ fun v => by
    rw [← Matrix.mulVec_mulVec]
    have h := even_kind χ v
    generalize evenState χ *ᵥ v = x at h ⊢
    have e := even_of_kind χ _ h
    rwa [flat_unflat] at e

/-- **A reversible step that keeps a kind leaves its even state as it is.** -/
theorem even_rests_step (T : (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) → (Places κ n → (κ → ι) → (κ → Fin 2) → ℂ))
    (hT : Linear T) (hp : ∀ Φ Ψ, product (T Φ) (T Ψ) = product Φ Ψ) (χ : Equiv.Perm κ →* ℂ)
    (hk : ∀ Φ, KindOf χ Φ → KindOf χ (T Φ)) : matrixOf T * evenState χ * (matrixOf T)ᴴ = evenState χ := by
  refine kept_projector _ _ (matrixOf_unit T hp) (even_sq χ) (even_herm χ) (eq_of_mulVec _ _ fun v => ?_)
  rw [← Matrix.mulVec_mulVec, ← Matrix.mulVec_mulVec]
  have h := hk _ (even_kind χ v)
  generalize evenState χ *ᵥ v = x at h ⊢
  have e := matrixOf_mulVec T hT (unflat x)
  rw [flat_unflat] at e
  rw [e]
  exact even_of_kind χ _ h

/-- The even state of a kind is there as soon as the kind has a state. -/
theorem even_ne_zero (χ : Equiv.Perm κ →* ℂ) (Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) (h : KindOf χ Φ)
    (h0 : Φ ≠ 0) : (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ) ≠ 0 := by
  intro e
  have f := even_of_kind χ Φ h
  rw [e, Matrix.zero_mulVec] at f
  exact h0 (funext fun X => funext fun w => funext fun σ => (congrFun f (X, w, σ)).symm)

omit [NeZero n] [Fintype ι] in
/-- A walker alone: every one of its states, each with one weight. -/
theorem even_lone [Subsingleton κ] (χ : Equiv.Perm κ →* ℂ) : (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ) = 1 := by
  ext s t
  have one : ∀ π : Equiv.Perm κ, π = 1 := fun π => Subsingleton.elim π 1
  show (Fintype.card (Equiv.Perm κ) : ℂ)⁻¹ * ∑ π, χ π * (if moved π s = t then 1 else 0) = _
  have e : ∀ π : Equiv.Perm κ, χ π * (if moved π s = t then 1 else 0) = if s = t then 1 else 0 := fun π => by
    rw [one π, map_one, one_mul, moved_one]
  simp only [e, Finset.sum_const, Finset.card_univ, nsmul_eq_mul]
  rw [← mul_assoc, inv_mul_cancel₀ (Nat.cast_ne_zero.mpr Fintype.card_ne_zero), one_mul, Matrix.one_apply]

/-- **It is not still.** Alone in its even state a walker gives every reading a spread, the reading's own size: above
    zero for every reading that is not nothing. -/
theorem lone_spread [Subsingleton κ] (χ : Equiv.Perm κ →* ℂ) (A : Matrix (St κ n ι) (St κ n ι) ℂ) :
    (Aᴴ * A * evenState χ).trace = ((sizes A : ℝ) : ℂ) := by
  rw [even_lone, mul_one, sizes_trace]

variable {G : Type} [AddCommGroup G]

/-- **THE EVEN STATE RESTS UNDER THE WALK WITH NO READER**: at every number of walkers, on the torus of every side, in
    every field on its links, for every table of angles and strengths, and along every list of hops. -/
theorem even_rests_walk (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (u : TLinks n G) (l : List SubStep)
    (χ : Equiv.Perm κ →* ℂ) :
    matrixOf (markWalk C ϑ g (fun _ => false) z (fun _ => q) (everyone κ) u l) * evenState χ
        * (matrixOf (markWalk C ϑ g (fun _ => false) z (fun _ => q) (everyone κ) u l))ᴴ
      = (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ) :=
  even_rests_step _ (markWalk_linear C ϑ g _ z _ _ u l) (walk_product C hC hH ϑ g _ z hz _ _ u l) χ
    (alone_keeps C ϑ g z q u l χ)

end Even

/-! ## 5. The beat on the walkers, their readers read off -/

section Beat

variable {κ : Type} [Fintype κ] [DecidableEq κ] {ι G : Type} [Fintype ι] [DecidableEq ι] [AddCommGroup G] {n : ℕ}
  [NeZero n]

/-- What the walk leaves of the walkers where their readers start in the state `R` and are read off at the bits `r`. -/
def readPart (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (R : (κ → Bool) → ℂ) (u : TLinks n G) (l : List SubStep) (r : κ → Bool) : Matrix (St κ n ι) (St κ n ι) ℂ :=
  matrixOf fun Φ => left r (theWalk C ϑ g z (fun _ => q) (everyone κ) u l (withReaders Φ R))

/-- **The beat on the walkers**: the record's walk along the hops `l` in the field `u`, then the readers read off, on a
    state `ρ` of the walkers' places, words and spins, one state or a mixture. -/
def beatOn (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (R : (κ → Bool) → ℂ) (u : TLinks n G) (l : List SubStep) (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    Matrix (St κ n ι) (St κ n ι) ℂ :=
  ∑ r, readPart C ϑ g z q R u l r * ρ * (readPart C ϑ g z q R u l r)ᴴ

/-- The walk with no reader, every spin turning the way of the mark `b`, as one matrix. -/
def turning (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ) (b : Bool)
    (u : TLinks n G) (l : List SubStep) : Matrix (St κ n ι) (St κ n ι) ℂ :=
  matrixOf (markWalk C ϑ g (fun _ => b) z (fun _ => q) (everyone κ) u l)

omit [Fintype ι] [NeZero n] in
/-- The walk whose spins turn the other way is the walk at the angles reversed. -/
theorem turning_table (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (b : Bool) (u : TLinks n G) (l : List SubStep) :
    (turning C ϑ g z q b u l : Matrix (St κ n ι) (St κ n ι) ℂ)
      = turning C (fun i => CrewMeet.sg b * ϑ i) g z q false u l := by
  unfold turning
  exact congrArg matrixOf (funext fun Φ => marks_by_word C ϑ g (fun _ => b) z (fun _ => q) (everyone κ) u l Φ)

theorem turning_unit (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (b : Bool) (u : TLinks n G) (l : List SubStep) :
    (turning C ϑ g z q b u l : Matrix (St κ n ι) (St κ n ι) ℂ)ᴴ * turning C ϑ g z q b u l = 1 :=
  matrixOf_unit _ (walk_product C hC hH ϑ g _ z hz _ _ u l)

/-- The even state rests whichever way the spins turn. -/
theorem even_rests_turning (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (b : Bool) (u : TLinks n G) (l : List SubStep)
    (χ : Equiv.Perm κ →* ℂ) :
    turning C ϑ g z q b u l * evenState χ * (turning C ϑ g z q b u l)ᴴ
      = (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ) := by
  rw [turning_table]
  exact even_rests_walk C hC hH _ g z hz q u l χ

/-- The sign that the readers' bits `r` carry in the second mark, all of them together. -/
def flag (r : κ → Bool) : ℂ := ∏ k, markSign true (r k)

theorem flag_sq (r : κ → Bool) : flag r * flag r = 1 := by
  unfold flag
  rw [up_sign]
  split_ifs <;> norm_num

theorem flag_star (r : κ → Bool) : star (flag r) = flag r := by
  unfold flag
  rw [up_sign]
  split_ifs <;> simp

theorem flag_sum [Nonempty κ] : ∑ r : κ → Bool, flag r = 0 := by
  obtain ⟨k₀⟩ := ‹Nonempty κ›
  unfold flag
  rw [← Fintype.prod_sum fun (_ : κ) b => markSign true b]
  exact Finset.prod_eq_zero (Finset.mem_univ k₀) (by simp [markSign])

omit [Fintype ι] [NeZero n] in
/-- Where the readers start as one, what is left at each reading is a sum of the two walks with no reader. -/
theorem readPart_turnings (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (R : (κ → Bool) → ℂ) (c c' : ℂ) (hR : ∀ r, R r = c + c' * flag r) (u : TLinks n G) (l : List SubStep)
    (r : κ → Bool) :
    readPart C ϑ g z q R u l r
      = c • turning C ϑ g z q false u l + (c' * flag r) • turning C ϑ g z q true u l := by
  have out : ∀ Φ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ,
      left r (theWalk C ϑ g z (fun _ => q) (everyone κ) u l (withReaders Φ R))
        = c • markWalk C ϑ g (fun _ => false) z (fun _ => q) (everyone κ) u l Φ
          + (c' * flag r) • markWalk C ϑ g (fun _ => true) z (fun _ => q) (everyone κ) u l Φ := by
    intro Φ
    have e : withReaders Φ R = c • withReaders Φ (fun r => ∏ k, markSign ((fun _ => false) k) (r k))
        + c' • withReaders Φ fun r => ∏ k, markSign ((fun _ => true) k) (r k) := by
      funext X w s
      show Φ X w _ * R _ = c * (Φ X w _ * ∏ k, markSign false _) + c' * (Φ X w _ * flag _)
      rw [hR, down_sign]
      ring
    funext X w σ
    rw [e, theWalk_add, theWalk_smul, theWalk_smul, walk_inMarks, walk_inMarks]
    show c * (_ * ∏ k, markSign false (r k)) + c' * (_ * flag r) = c * _ + c' * flag r * _
    rw [down_sign]
    ring
  ext s t
  show flat (left r (theWalk C ϑ g z (fun _ => q) (everyone κ) u l (withReaders (unflat (Pi.single t 1)) R))) s = _
  rw [out]
  rfl

/-- **THE BEAT WITH ONE READER IS A MEAN OF TWO REVERSIBLE STEPS**: where the readers start as one and are read off at
    the end, the beat on the walkers is the walk with every spin turning one way, at one weight, and the walk with every
    spin turning the other way, at the other. -/
theorem beat_is_mean [Nonempty κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ)
    (q : ι → ℤ) (R : (κ → Bool) → ℂ) (c c' : ℂ) (hR : ∀ r, R r = c + c' * flag r) (u : TLinks n G) (l : List SubStep)
    (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    beatOn C ϑ g z q R u l ρ
      = ((Fintype.card (κ → Bool) : ℂ) * (c * star c))
            • (turning C ϑ g z q false u l * ρ * (turning C ϑ g z q false u l)ᴴ)
        + ((Fintype.card (κ → Bool) : ℂ) * (c' * star c'))
            • (turning C ϑ g z q true u l * ρ * (turning C ϑ g z q true u l)ᴴ) := by
  unfold beatOn
  simp only [readPart_turnings C ϑ g z q R c c' hR]
  generalize (turning C ϑ g z q false u l : Matrix (St κ n ι) (St κ n ι) ℂ) = U
  generalize (turning C ϑ g z q true u l : Matrix (St κ n ι) (St κ n ι) ℂ) = V
  have term : ∀ r : κ → Bool, (c • U + (c' * flag r) • V) * ρ * (c • U + (c' * flag r) • V)ᴴ
      = ((c * star c) • (U * ρ * Uᴴ) + (c' * star c') • (V * ρ * Vᴴ))
        + flag r • ((c * star c') • (U * ρ * Vᴴ) + (c' * star c) • (V * ρ * Uᴴ)) := by
    intro r
    rw [Matrix.conjTranspose_add, Matrix.conjTranspose_smul, Matrix.conjTranspose_smul, star_mul', flag_star]
    simp only [Matrix.add_mul, Matrix.mul_add, Matrix.smul_mul, Matrix.mul_smul, smul_smul, smul_add]
    have f : c' * flag r * (star c' * flag r) = c' * star c' := by
      linear_combination (c' * star c') * flag_sq r
    have f' : star c' * flag r * (c' * flag r) = c' * star c' := by
      linear_combination (c' * star c') * flag_sq r
    have a1 : star c' * flag r * c = flag r * (c * star c') := by ring
    have a2 : star c * (c' * flag r) = flag r * (c' * star c) := by ring
    have a3 : star c * c = c * star c := mul_comm _ _
    rw [f', a1, a2, a3]
    abel
  simp only [term]
  rw [Finset.sum_add_distrib, ← Finset.sum_smul, flag_sum, zero_smul, add_zero, Finset.sum_const, Finset.card_univ,
    ← Nat.cast_smul_eq_nsmul ℂ, smul_add, smul_smul, smul_smul]

/-! ## 6. What rests, and that the even state answers no push -/

omit [DecidableEq κ] in
/-- Readers as one are a sum of two: one number for every bit, and the second mark's sign times another. -/
theorem as_one_form [Nonempty κ] (R : (κ → Bool) → ℂ) (hR : AsOne R) : ∃ c c' : ℂ, ∀ r, R r = c + c' * flag r := by
  classical
  obtain ⟨c, c', h⟩ := as_one_two_marks R hR
  exact ⟨c, c', fun r => by rw [h r, down_sign, mul_one]; rfl⟩

/-- The two weights add up to the size of the readers' start. -/
theorem weights [Nonempty κ] (R : (κ → Bool) → ℂ) (c c' : ℂ) (hR : ∀ r, R r = c + c' * flag r) :
    (Fintype.card (κ → Bool) : ℂ) * (c * star c) + (Fintype.card (κ → Bool) : ℂ) * (c' * star c')
      = ((∑ r, ‖R r‖ ^ 2 : ℝ) : ℂ) := by
  have size : ∀ x : ℂ, ((‖x‖ ^ 2 : ℝ) : ℂ) = x * star x := fun x => by
    rw [Complex.star_def, Complex.mul_conj', Complex.ofReal_pow]
  have term : ∀ r : κ → Bool, ((‖R r‖ ^ 2 : ℝ) : ℂ)
      = (c * star c + c' * star c') + flag r * (c * star c' + c' * star c) := fun r => by
    rw [size, hR, star_add, star_mul', flag_star]
    linear_combination (c' * star c') * flag_sq r
  rw [Complex.ofReal_sum]
  simp only [term]
  rw [Finset.sum_add_distrib, ← Finset.sum_mul, flag_sum, zero_mul, add_zero, Finset.sum_const, Finset.card_univ,
    nsmul_eq_mul, mul_add]

/-- **THE EVEN STATE RESTS**: the walkers in the even state of a kind, their readers as one and then read off, are in
    that even state after the beat, in every field on the links. At every number of walkers from one up, on the torus of
    every side, for every table of angles, strengths and charges, and along every list of hops. -/
theorem even_rests [Nonempty κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (R : (κ → Bool) → ℂ)
    (hR : AsOne R) (h1 : ∑ r, ‖R r‖ ^ 2 = 1) (u : TLinks n G) (l : List SubStep) (χ : Equiv.Perm κ →* ℂ) :
    beatOn C ϑ g z q R u l (evenState χ) = (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ) := by
  obtain ⟨c, c', h⟩ := as_one_form R hR
  rw [beat_is_mean C ϑ g z q R c c' h, even_rests_turning C hC hH ϑ g z hz, even_rests_turning C hC hH ϑ g z hz,
    ← add_smul, weights R c c' h, h1, Complex.ofReal_one, one_smul]

/-- One beat's readers, its field and its hops. -/
abbrev BeatOf (κ : Type) (n : ℕ) (G : Type) := ((κ → Bool) → ℂ) × TLinks n G × List SubStep

/-- The same beat with no field on the links. -/
def still (b : BeatOf κ n G) : BeatOf κ n G := (b.1, fun _ _ => 0, b.2.2)

/-- Beats one after another, each with its own readers, in its own field and along its own hops. -/
def run (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (beats : List (BeatOf κ n G)) (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    Matrix (St κ n ι) (St κ n ι) ℂ :=
  beats.foldl (fun ρ b => beatOn C ϑ g z q b.1 b.2.1 b.2.2 ρ) ρ

/-- **… THROUGH ANY RUN OF BEATS, IN A FIELD THAT CHANGES FROM BEAT TO BEAT.** -/
theorem even_rests_run [Nonempty κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (χ : Equiv.Perm κ →* ℂ) :
    ∀ beats : List (BeatOf κ n G),
      (∀ b ∈ beats, AsOne b.1 ∧ ∑ r, ‖b.1 r‖ ^ 2 = 1) →
        run C ϑ g z q beats (evenState χ) = (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ)
  | [], _ => rfl
  | b :: beats, h => by
    have hb := h b List.mem_cons_self
    show run C ϑ g z q beats (beatOn C ϑ g z q b.1 b.2.1 b.2.2 (evenState χ)) = _
    rw [even_rests C hC hH ϑ g z hz q b.1 hb.1 hb.2]
    exact even_rests_run C hC hH ϑ g z hz q χ beats fun b' hb' => h b' (List.mem_cons_of_mem _ hb')

/-- **THE EVEN STATE ANSWERS NO PUSH**: whatever fields are put on the links, at whichever beats and however strong,
    every reading of the walkers' places, words and spins is what it is with no field at all. -/
theorem no_answer [Nonempty κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (χ : Equiv.Perm κ →* ℂ)
    (beats : List (BeatOf κ n G))
    (h : ∀ b ∈ beats, AsOne b.1 ∧ ∑ r, ‖b.1 r‖ ^ 2 = 1) (B : Matrix (St κ n ι) (St κ n ι) ℂ) :
    (B * run C ϑ g z q beats (evenState χ)).trace
      = (B * run C ϑ g z q (beats.map still) (evenState χ)).trace := by
  rw [even_rests_run C hC hH ϑ g z hz q χ beats h, even_rests_run C hC hH ϑ g z hz q χ _ fun b hb => by
    obtain ⟨b', hb', rfl⟩ := List.mem_map.mp hb
    exact h b' hb']

/-- **A fresh reader, one between the walkers**: as one, of size one, and nothing where an odd number of bits is up. -/
structure Fresh (R : (κ → Bool) → ℂ) : Prop where
  asOne : AsOne R
  size : ∑ r, ‖R r‖ ^ 2 = 1
  down : ∀ r, parity r ≠ 0 → R r = 0

/-- With a fresh reader the two ways to turn have one half each. -/
theorem fresh_half [Nonempty κ] (R : (κ → Bool) → ℂ) (hR : Fresh R) :
    ∃ c : ℂ, (∀ r, R r = c + c * flag r) ∧ (Fintype.card (κ → Bool) : ℂ) * (c * star c) = 1 / 2 := by
  obtain ⟨k₀⟩ := ‹Nonempty κ›
  have : Nonempty κ := ⟨k₀⟩
  have odd : parity (fun x : κ => decide (x = k₀)) ≠ 0 := by
    unfold parity
    simp
  obtain ⟨c, c', h⟩ := as_one_form R hR.asOne
  have h0 := hR.down _ odd
  have f : flag (fun x : κ => decide (x = k₀)) = -1 := by
    unfold flag
    rw [up_sign, ite_eq_right odd]
  rw [h, f] at h0
  have e : c' = c := by linear_combination -h0
  subst e
  refine ⟨c', h, ?_⟩
  have w := weights R c' c' h
  rw [hR.size, Complex.ofReal_one] at w
  linear_combination (1 / 2 : ℂ) * w

/-- **WHAT RESTS ON THE BEAT WITH A FRESH READER IS WHAT BOTH WAYS TO TURN LEAVE AS IT IS**: a state of the walkers, one
    or a mixture, is the same after the beat if and only if it passes the walk with every spin turning one way and the
    walk with every spin turning the other way. -/
theorem rests_fresh_iff [Nonempty κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (R : (κ → Bool) → ℂ)
    (hR : Fresh R) (u : TLinks n G) (l : List SubStep) (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    beatOn C ϑ g z q R u l ρ = ρ ↔ ∀ b, turning C ϑ g z q b u l * ρ = ρ * turning C ϑ g z q b u l := by
  obtain ⟨c, h, hc⟩ := fresh_half R hR
  rw [← rests_iff (fun _ : Bool => (1 / 2 : ℝ)) (fun _ => by norm_num) (by simp) (fun b => turning C ϑ g z q b u l)
    (fun b => turning_unit C hC hH ϑ g z hz q b u l) ρ, Fintype.sum_bool, beat_is_mean C ϑ g z q R c c h, hc, add_comm]
  norm_num

/-- The walk with no reader in which every spin turns the way of its own word's mark, as one matrix. -/
def turningByWord (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (μ : ι → Bool) (u : TLinks n G) (l : List SubStep) : Matrix (St κ n ι) (St κ n ι) ℂ :=
  matrixOf fun Φ => crewWalk (wordCrew (spinsOnly κ) z fun _ => q)
    (wordwise fun X w v => markRule C ϑ g (fun k => μ (w k)) X w *ᵥ v) (everyone κ) u l Φ

omit [Fintype ι] [NeZero n] in
theorem turningByWord_table (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ) (q : ι → ℤ)
    (μ : ι → Bool) (u : TLinks n G) (l : List SubStep) :
    (turningByWord C ϑ g z q μ u l : Matrix (St κ n ι) (St κ n ι) ℂ)
      = turning C (fun i => CrewMeet.sg (μ i) * ϑ i) g z q false u l := by
  unfold turningByWord turning
  exact congrArg matrixOf (funext fun Φ => marks_by_word C ϑ g μ z (fun _ => q) (everyone κ) u l Φ)

/-- **… AND WITH ONE READER FOR EACH WORD**: where every spin turns the way of its own word's mark, at any weights over
    the words' marks that add up to one, the even state of a kind is the same after the beat. -/
theorem even_rests_by_word (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (p : (ι → Bool) → ℂ) (h1 : ∑ μ, p μ = 1)
    (u : TLinks n G) (l : List SubStep) (χ : Equiv.Perm κ →* ℂ) :
    ∑ μ, p μ • (turningByWord C ϑ g z q μ u l * evenState χ * (turningByWord C ϑ g z q μ u l)ᴴ)
      = (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ) := by
  have e : ∀ μ : ι → Bool, turningByWord C ϑ g z q μ u l * evenState χ * (turningByWord C ϑ g z q μ u l)ᴴ
      = (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ) := fun μ => by
    rw [turningByWord_table]
    exact even_rests_turning C hC hH _ g z hz q false u l χ
  simp only [e]
  rw [← Finset.sum_smul, h1, one_smul]

/-- **WHAT RESTS WHERE THE READER IS KEPT FOR GOOD**: with one reader that is never read off, and the walkers in one of
    its marks, the beat is one reversible step, and what rests is what that one step leaves as it is. -/
theorem rests_kept_iff (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ) (g : ι → ι → ℝ)
    (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (b : Bool) (u : TLinks n G) (l : List SubStep)
    (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    turning C ϑ g z q b u l * ρ * (turning C ϑ g z q b u l)ᴴ = ρ
      ↔ turning C ϑ g z q b u l * ρ = ρ * turning C ϑ g z q b u l := by
  have h := rests_iff (fun _ : Unit => (1 : ℝ)) (fun _ => one_pos) (by simp) (fun _ => turning C ϑ g z q b u l)
    (fun _ => turning_unit C hC hH ϑ g z hz q b u l) ρ
  rw [Fintype.sum_unique, Complex.ofReal_one, one_smul] at h
  exact h.trans ⟨fun k => k (), fun k _ => k⟩

end Beat

/-- **A MODE OF TWO STATES KEEPS ONLY ITS EVEN STATE**: where two steps do not pass each other, what passes both is one
    weight for each of the two states. -/
theorem even_on_a_mode (A B X : Matrix (Fin 2) (Fin 2) ℂ) (hAB : A * B ≠ B * A) (hA : A * X = X * A)
    (hB : B * X = X * B) : X = X 0 0 • (1 : Matrix (Fin 2) (Fin 2) ℂ) := by
  have e : ∀ i j, (A * X) i j = (X * A) i j := fun i j => by rw [hA]
  have f : ∀ i j, (B * X) i j = (X * B) i j := fun i j => by rw [hB]
  have e00 := e 0 0
  have e01 := e 0 1
  have e10 := e 1 0
  have f00 := f 0 0
  have f01 := f 0 1
  have f10 := f 1 0
  simp only [Matrix.mul_apply, Fin.sum_univ_two] at e00 e01 e10 f00 f01 f10
  by_contra hX
  have out : ∀ c : ℂ, c * (X 0 0 - X 1 1) = 0 → c * X 0 1 = 0 → c * X 1 0 = 0 → c = 0 := by
    intro c h0 h1 h2
    by_contra hc
    have x0 := sub_eq_zero.mp ((mul_eq_zero.mp h0).resolve_left hc)
    have x1 := (mul_eq_zero.mp h1).resolve_left hc
    have x2 := (mul_eq_zero.mp h2).resolve_left hc
    refine hX ?_
    ext i j
    fin_cases i <;> fin_cases j <;> simp [x0, x1, x2]
  have c1 := out (A 0 1 * B 1 0 - B 0 1 * A 1 0) (by grind) (by grind) (by grind)
  have c2 := out ((A 0 0 - A 1 1) * B 0 1 - (B 0 0 - B 1 1) * A 0 1) (by grind) (by grind) (by grind)
  have c3 := out (A 1 0 * (B 0 0 - B 1 1) - B 1 0 * (A 0 0 - A 1 1)) (by grind) (by grind) (by grind)
  refine hAB ?_
  have g00 : (A * B) 0 0 = (B * A) 0 0 := by
    simp only [Matrix.mul_apply, Fin.sum_univ_two]
    linear_combination c1
  have g01 : (A * B) 0 1 = (B * A) 0 1 := by
    simp only [Matrix.mul_apply, Fin.sum_univ_two]
    linear_combination c2
  have g10 : (A * B) 1 0 = (B * A) 1 0 := by
    simp only [Matrix.mul_apply, Fin.sum_univ_two]
    linear_combination c3
  have g11 : (A * B) 1 1 = (B * A) 1 1 := by
    simp only [Matrix.mul_apply, Fin.sum_univ_two]
    linear_combination -c1
  ext i j
  fin_cases i <;> fin_cases j
  exacts [g00, g01, g10, g11]

/-! ## 7. False forms, each refused

Each is refused by Lean. -/

/- PLANTED FALSE (must fail): a step taken with no weight at all still has to leave alone what rests.
theorem rests_iff_planted {A I : Type} [Fintype A] [DecidableEq A] [Fintype I] (p : I → ℝ) (hp : ∀ i, 0 ≤ p i)
    (h1 : ∑ i, p i = 1) (U : I → Matrix A A ℂ) (hU : ∀ i, (U i)ᴴ * U i = 1) (ρ : Matrix A A ℂ) :
    (∑ i, ((p i : ℝ) : ℂ) • (U i * ρ * (U i)ᴴ)) = ρ ↔ ∀ i, U i * ρ = ρ * U i :=
  rests_iff p hp h1 U hU ρ
-/

/- PLANTED FALSE (must fail): a projector that is not its own mirror is left as it is too.
theorem kept_projector_planted {A : Type} [Fintype A] [DecidableEq A] (U P : Matrix A A ℂ) (hU : Uᴴ * U = 1)
    (hP : P * P = P) (hk : P * (U * P) = U * P) : U * P * Uᴴ = P :=
  kept_projector U P hU hP rfl hk
-/

/- PLANTED FALSE (must fail): a hop keeps every product with phases of any size on the links.
theorem hop_product_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [AddCommGroup G] {n : ℕ} [NeZero n]
    (z : AddChar G ℂ) (q : κ → ι → ℤ) (u : TLinks n G) (a : Axis) (m : ℕ) (k : κ)
    (Φ Ψ : Places κ n → (κ → ι) → (κ → Fin 2) → ℂ) :
    product (crewHop (wordCrew (spinsOnly κ) z q) u a m k Φ) (crewHop (wordCrew (spinsOnly κ) z q) u a m k Ψ)
      = product Φ Ψ :=
  hop_product z (fun h => by simp) q u a m k Φ Ψ
-/

/- PLANTED FALSE (must fail): the readers' signs add up to zero with no walker there.
theorem flag_sum_planted {κ : Type} [Fintype κ] [DecidableEq κ] : ∑ r : κ → Bool, flag r = 0 := flag_sum
-/

/- PLANTED FALSE (must fail): the beat with a fresh reader is one reversible step.
theorem beat_one_way_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] [Nonempty κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (ϑ : ι → ℝ) (g : ι → ι → ℝ) (z : AddChar G ℂ)
    (q : ι → ℤ) (R : (κ → Bool) → ℂ) (hR : Fresh R) (u : TLinks n G) (l : List SubStep)
    (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    beatOn C ϑ g z q R u l ρ = turning C ϑ g z q false u l * ρ * (turning C ϑ g z q false u l)ᴴ := by
  obtain ⟨c, h, hc⟩ := fresh_half R hR
  rw [beat_is_mean C ϑ g z q R c c h, hc]
-/

/- PLANTED FALSE (must fail): the even state rests at every start of the readers, the readers as one dropped.
theorem even_rests_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] [Nonempty κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (R : (κ → Bool) → ℂ)
    (h1 : ∑ r, ‖R r‖ ^ 2 = 1) (u : TLinks n G) (l : List SubStep) (χ : Equiv.Perm κ →* ℂ) :
    beatOn C ϑ g z q R u l (evenState χ) = (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ) :=
  even_rests C hC hH ϑ g z hz q R (fun _ _ h => congrArg R h) h1 u l χ
-/

/- PLANTED FALSE (must fail): no state of the walkers answers a push.
theorem no_answer_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] [Nonempty κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (χ : Equiv.Perm κ →* ℂ)
    (beats : List (BeatOf κ n G)) (h : ∀ b ∈ beats, AsOne b.1 ∧ ∑ r, ‖b.1 r‖ ^ 2 = 1)
    (B ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    (B * run C ϑ g z q beats ρ).trace = (B * run C ϑ g z q (beats.map still) ρ).trace := by
  rw [even_rests_run C hC hH ϑ g z hz q χ beats h]
-/

/- PLANTED FALSE (must fail): what one of the two ways to turn leaves as it is rests on the beat with a fresh reader.
theorem rests_fresh_planted {κ ι G : Type} [Fintype κ] [DecidableEq κ] [Fintype ι] [DecidableEq ι] [AddCommGroup G]
    {n : ℕ} [NeZero n] [Nonempty κ] (C : Matrix (Fin 2) (Fin 2) ℂ) (hC : C * C = 1) (hH : Cᴴ = C) (ϑ : ι → ℝ)
    (g : ι → ι → ℝ) (z : AddChar G ℂ) (hz : ∀ h, star (z h) * z h = 1) (q : ι → ℤ) (R : (κ → Bool) → ℂ)
    (hR : Fresh R) (u : TLinks n G) (l : List SubStep) (ρ : Matrix (St κ n ι) (St κ n ι) ℂ) :
    beatOn C ϑ g z q R u l ρ = ρ ↔ ∃ b, turning C ϑ g z q b u l * ρ = ρ * turning C ϑ g z q b u l :=
  rests_fresh_iff C hC hH ϑ g z hz q R hR u l ρ
-/

/- PLANTED FALSE (must fail): at every number of walkers the even state of a kind is every state with one weight.
theorem even_lone_planted {κ ι : Type} [Fintype κ] [DecidableEq κ] [DecidableEq ι] {n : ℕ} (χ : Equiv.Perm κ →* ℂ) :
    (evenState χ : Matrix (St κ n ι) (St κ n ι) ℂ) = 1 :=
  even_lone χ
-/

/- PLANTED FALSE (must fail): a mode of two states keeps only its even state under two steps that pass each other.
theorem even_on_a_mode_planted (A B X : Matrix (Fin 2) (Fin 2) ℂ) (hA : A * X = X * A) (hB : B * X = X * B) :
    X = X 0 0 • (1 : Matrix (Fin 2) (Fin 2) ℂ) :=
  even_on_a_mode A B X (by simp) hA hB
-/

end

end CIRISHolon.CrewRest
